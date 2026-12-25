/**
 * Helpers for the shipped-audio tooling (scripts/audio-inventory.mjs, scripts/generate-audio.mjs; docs/audio.md):
 * loading the app's TypeScript modules through Vite's module runner, WAV/PCM parsing, MP3 encoding (pure JS,
 * @breezystack/lamejs: no ffmpeg needed) and MP3 frame scanning for validation, the manifest, a request limiter,
 * and key redaction. Node 24, ESM. Nothing here ever prints or stores an API key.
 */
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Mp3Encoder } from '@breezystack/lamejs'
import { spawn } from 'node:child_process'
import { alignWordsToLines, trustedLines } from './whisper-align.mjs'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** Where clips and manifest.json go (served as /audio/ by Vite, copied next to the portable HTML). */
export const DEFAULT_OUT_DIR = join(ROOT, 'public', 'audio')
/** Generator state (inventory.json, generate.log, failed.json, batches.json). Not shipped. */
export const DEFAULT_WORK_DIR = join(ROOT, '.audio-gen')
export const MANIFEST_VERSION = 1
/** MP3 bitrate (MPEG-2 Layer III at 24 kHz mono): 40 kbps is clean for one voice, ~5 kB per second of speech. */
export const DEFAULT_KBPS = 40
/** Allowed MPEG-2 Layer III bitrates at 24 kHz. */
export const MPEG2_KBPS = [8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]

/** True when the module with this import.meta.url is the script node was started with. */
export function isMain(metaUrl) {
  return !!process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === metaUrl
}

// ───────────────────────────────────────────── app modules (TypeScript) through Vite

let runnerImportFn = null

/** Imports one of the app's TS modules (e.g. '/src/core/audioInventory.ts') with Vite's module runner. No server, no port. */
export async function importApp(id) {
  if (!runnerImportFn) ({ runnerImport: runnerImportFn } = await import('vite'))
  const { module } = await runnerImportFn(id, { configFile: false, root: ROOT, logLevel: 'error', server: { hmr: false, ws: false } })
  return module
}

let appModules = null

/** The app modules the generator needs, loaded once per process. */
export function loadAppModules() {
  appModules ??= loadAppModulesNow()
  return appModules
}

async function loadAppModulesNow() {
  const [inventory, key, wav, defaults, gemini, client] = await Promise.all([
    importApp('/src/core/audioInventory.ts'),
    importApp('/src/core/audioKey.ts'),
    importApp('/src/core/ai/wav.ts'),
    importApp('/src/core/ai/defaults.ts'),
    importApp('/src/core/ai/providers/gemini.ts'),
    importApp('/src/core/ai/client.ts'),
  ])
  return { inventory, key, wav, defaults, gemini, client }
}

// ───────────────────────────────────────────── secrets

/** Replaces every occurrence of `secret` (and anything that looks like a Google key) in a string. */
export function redact(text, secret) {
  let s = String(text ?? '')
  if (secret && secret.length >= 6) s = s.split(secret).join('[key]')
  return s.replace(/AIza[0-9A-Za-z_-]{35,}/g, '[key]').replace(/AQ\.[0-9A-Za-z_-]{20,}/g, '[key]')
}

/**
 * The Gemini base URL to use: the official one, or an override that points at this machine only (a local mock
 * server). Any other override is refused, so the key can never be sent to an unexpected host.
 */
export function resolveBaseUrl(override, official) {
  const raw = (override ?? '').trim()
  if (!raw) return official.replace(/\/+$/, '')
  let u
  try {
    u = new URL(raw)
  } catch {
    throw new Error(`GEMINI_BASE_URL không hợp lệ: ${raw}`)
  }
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname)
  const officialHost = new URL(official).hostname
  if (!(local && (u.protocol === 'http:' || u.protocol === 'https:')) && !(u.protocol === 'https:' && u.hostname === officialHost)) {
    throw new Error(`GEMINI_BASE_URL chỉ được trỏ tới ${officialHost} hoặc máy này (127.0.0.1 / localhost), không phải ${u.hostname}`)
  }
  return raw.replace(/\/+$/, '')
}

// ───────────────────────────────────────────── PCM / WAV

/** PCM 16-bit little-endian bytes → Int16Array (copy, so the alignment is right). */
export function pcm16(bytes) {
  const n = Math.floor(bytes.length / 2)
  const out = new Int16Array(n)
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  for (let i = 0; i < n; i++) out[i] = v.getInt16(i * 2, true)
  return out
}

/** Reads a PCM WAV: { sampleRate, channels, bitsPerSample, data (Uint8Array of the data chunk) } or null. */
export function parseWav(bytes) {
  if (bytes.length < 12) return null
  const tag = (o) => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3])
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let fmt = null
  let off = 12
  while (off + 8 <= bytes.length) {
    const id = tag(off)
    const size = v.getUint32(off + 4, true)
    const body = off + 8
    if (id === 'fmt ' && body + 16 <= bytes.length) {
      fmt = { format: v.getUint16(body, true), channels: v.getUint16(body + 2, true), sampleRate: v.getUint32(body + 4, true), bitsPerSample: v.getUint16(body + 14, true) }
    } else if (id === 'data' && fmt) {
      const len = size === 0 || size === 0xffffffff || body + size > bytes.length ? bytes.length - body : size
      return { ...fmt, data: bytes.subarray(body, body + len) }
    }
    off = body + size + (size % 2)
  }
  return null
}

/** Mono 16-bit samples from interleaved PCM (channels averaged). */
export function toMono(samples, channels) {
  if (channels <= 1) return samples
  const n = Math.floor(samples.length / channels)
  const out = new Int16Array(n)
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let c = 0; c < channels; c++) s += samples[i * channels + c]
    out[i] = Math.round(s / channels)
  }
  return out
}

/**
 * Cuts leading/trailing near-silence (|sample| < threshold), keeping `padMs` of it on each side so a soft first
 * or last consonant is never clipped. Returns the samples unchanged when the clip is all silence.
 */
export function trimSilence(samples, sampleRate, { threshold = 300, padMs = 120 } = {}) {
  let a = 0
  let b = samples.length - 1
  while (a <= b && Math.abs(samples[a]) < threshold) a++
  while (b >= a && Math.abs(samples[b]) < threshold) b--
  if (a > b) return samples
  const pad = Math.round((padMs / 1000) * sampleRate)
  return samples.subarray(Math.max(0, a - pad), Math.min(samples.length, b + 1 + pad))
}

/**
 * Splits mono PCM on long near-silence gaps (for --bundle: one TTS reply holding several sentences with forced
 * pauses). Returns speech regions in order (each still including a little edge silence). Empty when nothing speaks.
 * `minSilenceMs` must sit under the pause the prompt asks for (≈2 s) and above natural gaps inside a sentence.
 * `padMs` keeps that much of the quiet round each cut (never past half the gap to its neighbour), like trimSilence
 * does for a clip made alone, so a soft first or last sound is not clipped and lengths compare with the solo clips.
 */
export function splitOnLongSilence(samples, sampleRate, { threshold = 300, minSilenceMs = 700, minSpeechMs = 80, padMs = 0 } = {}) {
  const regions = speechRegions(samples, sampleRate, { threshold, minSilenceMs, minSpeechMs })
  return padRegions(samples, sampleRate, regions, padMs)
}

/**
 * Split a bundled TTS reply into exactly `texts.length` clips (`planBundleSplit`), each padded with `padMs` of the
 * quiet round it. Refused (empty array, with a Vietnamese reason in `.why`) when the reply cannot be cut with
 * confidence: better one request lost than a clip that says the wrong words.
 */
export function splitBundleSpeech(samples, sampleRate, texts, { padMs = 0, ...opts } = {}) {
  const plan = planBundleSplit(samples, sampleRate, texts, opts)
  if (!plan.bounds) {
    const guess = plan.guess ? padRegions(samples, sampleRate, plan.guess, padMs) : []
    return Object.assign([], { why: plan.why, plan, guess })
  }
  return Object.assign(padRegions(samples, sampleRate, plan.bounds, padMs), { plan })
}

/**
 * How much worse the next-best cut must score before a split is trusted (see planBundleSplit). Set 2026-12-04 on packs
 * rebuilt from 3,467 shipped solo clips (15 voices) joined by quiets of known length, 400 packs a row: with 1–2 s
 * between lines (the live pack had 1.0–2.0 s) 5 lines 366 right / 0 wrong / 34 refused, 20 lines 278 / 0 / 122; with
 * 0.5–0.9 s, 5 lines 213 / 6 / 181. The splitter it replaced cut 34 % of the 1–2 s packs of 5 wrong, 85 % of those of 20.
 */
export const BUNDLE_SPLIT_MARGIN = 1.2

/**
 * Where the sentences of a bundled TTS reply end (2026-12-04 rewrite). Gemini does not keep the long pause the prompt
 * asks for between sentences (measured 1.0–2.0 s on a live pack, ~0.5–0.8 s on others) and a pause inside a sentence
 * can be as long (0.9 s after "The box stays under the desk."), so neither a fixed silence floor nor a split of the
 * speech by character share is safe.
 *
 * On a 10 ms loudness envelope, every quiet stretch of `minGapMs` or more inside the speech is a candidate boundary.
 * The k − 1 boundaries are chosen together (dynamic programming) to minimise
 *   Σ lines  A · ln(ms per character of the line / the pack's ms per character)²   (each line at the pack's pace)
 * + Σ chosen B · ln(longest gap / this gap)                                        (sentence breaks are long quiets)
 * + Σ lines  D · (quiet stretches inside the line beyond its inner punctuation marks)
 * Pace is counted on voiced frames only (a line's own pauses vary far more than its words). A wrong boundary moves a
 * clause from one line to the next, which halves one line's pace and stretches the next, and leaves a pause with no
 * mark inside the receiving line; natural differences in pace between lines cost far less. Then the same search runs once with each chosen boundary
 * forbidden: the best of those is the runner-up. When it scores within `margin` of the winner, the reply could be cut
 * two ways and the split is refused rather than guessed.
 * Returns { bounds: [[startSample, endSample)…] | null, why?, cost, runnerUp, margin, lines: [{ms, msPerChar}] }.
 */
export function planBundleSplit(
  samples,
  sampleRate,
  texts,
  { margin = BUNDLE_SPLIT_MARGIN, A = 4, B = 2, D = 1, paceLo = 0.55, paceHi = 1.8, ...rest } = {},
) {
  const k = texts?.length ?? 0
  const none = (why) => ({ bounds: null, why, cost: null, runnerUp: null, margin: null, lines: [] })
  if (k < 1) return none('không có câu nào')
  const an = bundleAnalysis(samples, sampleRate, texts, rest)
  if (!an) return none('không có tiếng')
  const { hop, frames, loud, f0, f1, gaps, breaths, chars, lineStats } = an
  if (k === 1) {
    const [[a, b]] = attachBreaths([[f0, f1]], breaths)
    const bounds = Object.assign([[a * hop, b * hop]], { breathFrames: [f0 - a + (b - f1)] })
    return { bounds, cost: 0, runnerUp: null, margin: null, lines: lineStats(bounds) }
  }
  if (gaps.length < k - 1) return none(`chỉ nghe ra ${gaps.length + 1} đoạn nói, cần ${k}`)
  const lens = gaps.map(([a, b]) => b - a)
  const longest = Math.max(...lens)
  // pace on VOICED time only (loud frames): a line's own pauses ("Anyway. Night.") vary far more than its words do
  const voiced = new Int32Array(frames + 1)
  for (let f = 0; f < frames; f++) voiced[f + 1] = voiced[f] + (loud(f) ? 1 : 0)
  const totalChars = chars.reduce((s, x) => s + x, 0)
  const pace = Math.max(1, voiced[f1] - voiced[f0]) / totalChars // the pack's voiced frames per character
  // a pause inside a line belongs at its punctuation: more quiet stretches than marks inside it = a stolen clause
  const marks = texts.map((t) => (String(t ?? '').trim().match(/[,.;:!?…—–]+(?=\s)/g) || []).length)
  const lineCost = (a, b, i, inside) =>
    A * Math.log(Math.max(1, voiced[b] - voiced[a]) / chars[i] / pace) ** 2 + D * Math.max(0, inside - marks[i])
  const gapCost = (g) => B * Math.log(longest / lens[g])
  const G = gaps.length
  // best[c][g]: lines 0..c placed, line c ends at gap g (the boundary after it); line 0 starts at f0
  const solve = (forbidden) => {
    const best = Array.from({ length: k - 1 }, () => new Float64Array(G).fill(Infinity))
    const from = Array.from({ length: k - 1 }, () => new Int32Array(G).fill(-1))
    for (let g = 0; g < G; g++) if (!forbidden.has(g)) best[0][g] = lineCost(f0, gaps[g][0], 0, g) + gapCost(g)
    for (let c = 1; c < k - 1; c++) {
      for (let g = c; g < G; g++) {
        if (forbidden.has(g)) continue
        for (let p = c - 1; p < g; p++) {
          if (best[c - 1][p] === Infinity) continue
          const v = best[c - 1][p] + lineCost(gaps[p][1], gaps[g][0], c, g - p - 1) + gapCost(g)
          if (v < best[c][g]) {
            best[c][g] = v
            from[c][g] = p
          }
        }
      }
    }
    let cost = Infinity
    let end = -1
    for (let g = k - 2; g < G; g++) {
      if (best[k - 2][g] === Infinity) continue
      const v = best[k - 2][g] + lineCost(gaps[g][1], f1, k - 1, G - 1 - g)
      if (v < cost) {
        cost = v
        end = g
      }
    }
    if (end < 0) return null
    const chosen = [end]
    for (let c = k - 2; c > 0; c--) chosen.unshift(from[c][chosen[0]])
    return { cost, chosen }
  }
  const win = solve(new Set())
  if (!win) return none(`không chia được thành ${k} câu`)
  let second = null
  for (const g of win.chosen) {
    const alt = solve(new Set([g]))
    if (alt && (!second || alt.cost < second.cost)) second = alt
  }
  const runnerUp = second ? second.cost : Infinity
  const toBounds = (chosen) => an.toBounds(chosen.map((g) => gaps[g]))
  const bounds = toBounds(win.chosen)
  const gotMargin = runnerUp - win.cost
  const plan = {
    bounds,
    cost: win.cost,
    runnerUp: Number.isFinite(runnerUp) ? runnerUp : null,
    margin: gotMargin,
    lines: lineStats(bounds),
    // the runner-up's own cut, so a refused pack can be heard both ways
    alt: second ? toBounds(second.chosen) : null,
  }
  if (gotMargin < margin) {
    // the best guess is kept as `guess` so a halted pack can still be listened to cut by cut
    return { ...plan, bounds: null, guess: bounds, why: `cắt được hai cách gần ngang nhau (chênh ${gotMargin.toFixed(2)} < ${margin}), không đoán` }
  }
  // even the best cut leaves a line far off the pack's pace: the take itself is off (a clause skipped, said twice,
  // or a boundary that no quiet shows), so no line of it is trusted. Live Schedar pack 2026-12-04: lines at 127
  // and 30 ms per character, "sure" by margin, wrong.
  for (let i = 0; i < k; i++) {
    const a = i === 0 ? f0 : gaps[win.chosen[i - 1]][1]
    const b = i === k - 1 ? f1 : gaps[win.chosen[i]][0]
    const ratio = (voiced[b] - voiced[a]) / chars[i] / pace
    if (ratio < paceLo || ratio > paceHi) {
      return { ...plan, bounds: null, guess: bounds, why: `câu ${i + 1} ${ratio < 1 ? 'ngắn' : 'dài'} bất thường so với cả gói (×${ratio.toFixed(2)} nhịp), không tin cả gói` }
    }
  }
  return plan
}

/** A pack whose last 10 ms is louder than this under its peak was cut off by Gemini mid-sound (2026-12-18: 3 of 2,156 packs, none of the 592 clips of 008695f8). */
export const ABRUPT_END_DB = -34

/**
 * How far under the pack's peak its last 10 ms is (dB, negative): a reply that fades out ends near -50, one the model
 * stopped mid-word ends near -25. Null for a pack with no speech. `packEndsAbruptly` is the yes / no.
 */
export function packEndLevelDb(samples, sampleRate, { ms = 10 } = {}) {
  const n = Math.max(1, Math.round((ms / 1000) * sampleRate))
  if (samples.length < n * 2) return null
  let peak = 0
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]))
  if (peak < 1) return null
  let q = 0
  for (let i = samples.length - n; i < samples.length; i++) q += samples[i] * samples[i]
  return 20 * Math.log10(Math.sqrt(q / n) / peak + 1e-9)
}

export function packEndsAbruptly(samples, sampleRate, limitDb = ABRUPT_END_DB) {
  const db = packEndLevelDb(samples, sampleRate)
  return db != null && db > limitDb
}

/**
 * The loudness analysis planBundleSplit and planBundleSplitFromWords share: a 10 ms envelope, its quiet line, the
 * breaths, the speech's first and last loud frame, every quiet stretch of `minGapMs` or more inside the speech
 * (`gaps`, [first quiet frame, first loud frame after it)), and `toBounds(cuts)`: the lines' samples when they break at
 * these quiet stretches, with the breaths given to their lines and the edges widened like trimSilence's. Null when
 * there is no speech.
 */
export function bundleAnalysis(samples, sampleRate, texts, { minGapMs = 250, frameMs = 10, edge = 300, reachMs = 300, breathMs = BREATH_MAX_MS, breathDb = BREATH_BELOW_DB } = {}) {
  const hop = Math.max(1, Math.round((frameMs / 1000) * sampleRate))
  const frames = Math.floor(samples.length / hop)
  if (frames < 2) return null
  const env = new Float64Array(frames)
  for (let f = 0; f < frames; f++) {
    let q = 0
    for (let j = f * hop; j < (f + 1) * hop; j++) q += samples[j] * samples[j]
    env[f] = 20 * Math.log10(Math.sqrt(q / hop) / 32768 + 1e-9)
  }
  // quiet = 33 dB under the loud end of this reply (never above −35 dBFS): follows the take's own level
  const sorted = Float64Array.from(env).sort()
  const loudRef = sorted[Math.floor(sorted.length * 0.95)]
  const thr = Math.min(-35, loudRef - 33)
  const minGap = Math.max(1, Math.round(minGapMs / frameMs))
  // a breath or a sigh alone in a quiet stretch (owner 2026-12-10, "mắc gì xoá, đang sinh động"): not speech for the
  // cut, so it is never a line nor splits the quiet round it into two candidate boundaries; toBounds gives it to the
  // nearer line (a breath before a line belongs to that line)
  const breaths = findBreaths(env, thr, loudRef, { minGap, maxFrames: Math.round(breathMs / frameMs), belowDb: breathDb })
  const isBreath = new Uint8Array(frames)
  for (const [a, b] of breaths) isBreath.fill(1, a, b)
  const loud = (f) => env[f] >= thr && !isBreath[f]
  let f0 = 0
  while (f0 < frames && !loud(f0)) f0++
  let f1 = frames
  while (f1 > f0 && !loud(f1 - 1)) f1--
  if (f0 >= f1) return null
  /** quiet stretches inside the speech: [first quiet frame, first loud frame after it) */
  const gaps = []
  for (let f = f0; f < f1; ) {
    if (loud(f)) {
      f++
      continue
    }
    let g = f
    while (g < f1 && !loud(g)) g++
    if (g - f >= minGap) gaps.push([f, g])
    f = g
  }
  const chars = texts.map((t) => Math.max(1, String(t ?? '').length))
  const lineStats = (bounds) =>
    bounds.map(([a, b], i) => ({
      ms: Math.round(((b - a) / sampleRate) * 1000),
      msPerChar: Math.round(((b - a) / sampleRate) * 1000 / chars[i]),
      // the breath (and the quiet up to the words) this line was given: not words, so not counted in its pace
      breathMs: (bounds.breathFrames?.[i] ?? 0) * frameMs,
    }))
  // edges like trimSilence's (first / last sample at or over `edge`), so a soft last consonant under the envelope's
  // quiet line is kept; never more than `reachMs` past the envelope's edge nor past the middle of the gap
  const reach = Math.round((reachMs / 1000) * sampleRate)
  /** [first, end) samples of each line when the lines break at these quiet stretches ([first, end) frames each) */
  const toBounds = (cuts) => {
    const fb = []
    let start = f0
    for (const [a, b] of cuts) {
      fb.push([start, a])
      start = b
    }
    fb.push([start, f1])
    const withBreaths = attachBreaths(fb, breaths)
    const out = withBreaths.map(([a, b]) => [a * hop, b * hop])
    out.breathFrames = withBreaths.map(([a, b], i) => fb[i][0] - a + (b - fb[i][1]))
    for (let i = 0; i < out.length; i++) {
      const lo = i > 0 ? Math.ceil((out[i - 1][1] + out[i][0]) / 2) : 0
      const hi = i < out.length - 1 ? Math.floor((out[i][1] + out[i + 1][0]) / 2) : samples.length
      let [a, b] = out[i]
      for (let j = Math.max(lo, a - reach); j < a; j++) if (Math.abs(samples[j]) >= edge) { a = j; break }
      for (let j = Math.min(hi, b + reach) - 1; j >= b; j--) if (Math.abs(samples[j]) >= edge) { b = j + 1; break }
      out[i] = [a, b]
    }
    return out
  }
  return { hop, frames, frameMs, env, thr, loudRef, minGap, loud, f0, f1, gaps, breaths, chars, lineStats, toBounds }
}

/**
 * The Whisper tie-break (docs/audio.md "Whisper rescue"): a pack the silence splitter refuses is cut where a local
 * Whisper heard one line end and the next begin. `words`: [{ w, s, e, p }] from scripts/whisper_words_worker.py.
 * The words are aligned to the lines (whisper-align.mjs alignWordsToLines; refused unless every line and every break
 * matches well); each break is then snapped to the longest quiet (≥ `minQuietMs`) between the end of the line's
 * next-to-last word and the start of the next line's second word (± `snapMs`) that ends after the line's last word
 * starts and begins before the next line's first word ends. A second quiet there at least `rivalShare` as long is a
 * guess: refused. The cut then goes through bundleAnalysis's
 * toBounds (breaths, edges), as a silence cut does. Not a pace check: the caller's per-line checks still run.
 * Returns { bounds | null, why?, lines, whisper: the alignment }.
 */
export function planBundleSplitFromWords(samples, sampleRate, texts, words, { snapMs = 200, minQuietMs = 60, rivalShare = 0.6, partial = false, ...rest } = {}) {
  const k = texts?.length ?? 0
  const none = (why, whisper = null) => ({ bounds: null, why, lines: [], whisper })
  if (k < 1) return none('không có câu nào')
  const an = bundleAnalysis(samples, sampleRate, texts, rest)
  if (!an) return none('không có tiếng')
  const al = alignWordsToLines(texts, words ?? [])
  // partial: a pack where only SOME lines are heard surely is cut for those lines (`trusted` in the result); the rest
  // are left. Without it (the default) one doubtful line refuses the whole pack.
  const sure = partial ? trustedLines(al) : al.ok ? texts.map(() => true) : null
  if (!sure || !sure.some(Boolean)) return none(`Whisper: ${al.why}`, al)
  const { frameMs, loud, f0, f1 } = an
  const toFrame = (sec) => Math.round((sec * 1000) / frameMs)
  const minQuiet = Math.max(1, Math.round(minQuietMs / frameMs))
  const runs = []
  for (let f = f0; f < f1; ) {
    if (loud(f)) {
      f++
      continue
    }
    let g = f
    while (g < f1 && !loud(g)) g++
    if (g - f >= minQuiet) runs.push([f, g])
    f = g
  }
  const cuts = []
  const breakWhy = []
  for (let i = 0; i < k - 1; i++) {
    const { first: aFirst, last: aLast } = al.lines[i]
    const { first: bFirst, last: bLast } = al.lines[i + 1]
    const lastWord = words[aLast]
    const firstWord = words[bFirst]
    // the reach of the break: from the end of the line's next-to-last word to the start of the next line's second
    // word (± snapMs), never before the previous break. Not from the edge words alone: Whisper can stretch one of them
    // over the quiet ("and" at 11.68–13.38 s) or place it 0.3 s early, and then only a short dip inside a word is left.
    const snap = toFrame(snapMs / 1000)
    const lo = Math.max(toFrame(aLast > aFirst ? words[aLast - 1].e : lastWord.s) - snap, cuts.length ? cuts[cuts.length - 1][1] : f0)
    const hi = toFrame(bLast > bFirst ? words[bFirst + 1].s : firstWord.e) + snap
    // and the quiet must end after the line's last word starts and begin before the next line's first word ends: a
    // pause inside the line, before its last word ("Again? … Not tonight."), is not the break
    const near = runs
      .filter(([a, b]) => a >= lo && b <= hi && b > toFrame(lastWord.s) && a < toFrame(firstWord.e))
      .sort((x, y) => y[1] - y[0] - (x[1] - x[0]))
    const refuse = !near.length
      ? `Whisper: không có chỗ lặng nào ở chỗ ngắt sau câu ${i + 1} (${al.breaks[i].end.toFixed(2)}–${al.breaks[i].start.toFixed(2)} s)`
      : near.length > 1 && near[1][1] - near[1][0] >= rivalShare * (near[0][1] - near[0][0])
        ? `Whisper: hai chỗ lặng gần ngang nhau ở chỗ ngắt sau câu ${i + 1}, không đoán`
        : null
    if (refuse && !partial) return none(refuse, al)
    if (refuse) {
      // a break nobody can place: the two lines round it are left, and a stand-in cut keeps the other lines' edges put
      sure[i] = false
      sure[i + 1] = false
      const prevEnd = cuts.length ? cuts[cuts.length - 1][1] : f0
      const mid = Math.min(Math.max(toFrame((al.breaks[i].end + al.breaks[i].start) / 2), prevEnd), f1 - 2)
      cuts.push([mid, mid + 1])
      breakWhy.push(refuse)
      continue
    }
    cuts.push(near[0])
  }
  if (!sure.some(Boolean)) return none(breakWhy[0] ?? `Whisper: ${al.why}`, al)
  const bounds = an.toBounds(cuts)
  return { bounds, lines: an.lineStats(bounds), whisper: al, cuts, ...(partial ? { trusted: sure, breakWhy } : {}) }
}

/** splitBundleSpeech with the Whisper tie-break (planBundleSplitFromWords): clips, or [] with `.why`. */
export function splitBundleSpeechFromWords(samples, sampleRate, texts, words, { padMs = 0, ...opts } = {}) {
  const plan = planBundleSplitFromWords(samples, sampleRate, texts, words, opts)
  if (!plan.bounds) return Object.assign([], { why: plan.why, plan })
  return Object.assign(padRegions(samples, sampleRate, plan.bounds, padMs), { plan })
}

/**
 * The Whisper model the rescue uses (faster-whisper name; docs/audio.md "Whisper rescue"). small.en over base.en
 * (2026-12-10, 192 real packs): its word times are closer (base.en once stretched a word over a 1.2 s quiet), it
 * rescues more and flags fewer lines falsely; ~3.9 s a pack against ~1.3 s on this CPU.
 */
export const WHISPER_MODEL = 'small.en'
/** Where the model is downloaded once and kept (outside git). */
export const WHISPER_MODELS_DIR = join(ROOT, '.assets-try', 'whisper-models')

/**
 * Words with times for each WAV, from a local Whisper (scripts/whisper_words_worker.py: faster-whisper, CPU, int8; the
 * model loads once for all). `jobs`: [{ id, wav }]. Resolves to Map id → [{ w, s, e, p }] (a file Whisper could not
 * read is missing from it); rejects when Python or faster-whisper is not there. `onRow(row)` sees each result as it
 * comes. Python from WHISPER_PYTHON (default `python`), the models from WHISPER_MODELS_DIR.
 */
export async function whisperWords(jobs, { model = WHISPER_MODEL, modelsDir = process.env.WHISPER_MODELS_DIR || WHISPER_MODELS_DIR, python = process.env.WHISPER_PYTHON || 'python', jobsFile, onRow } = {}) {
  const out = new Map()
  if (!jobs.length) return out
  const file = jobsFile ?? join(modelsDir, `jobs-${process.pid}-${Date.now()}.json`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(jobs))
  const args = ['-I', join(ROOT, 'scripts', 'whisper_words_worker.py'), '--jobs', file, '--model', model, '--models-dir', modelsDir]
  try {
    await new Promise((res, rej) => {
      const child = spawn(python, args, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, HF_HUB_DISABLE_SYMLINKS_WARNING: '1' } })
      let buf = ''
      let err = ''
      child.stdout.setEncoding('utf8')
      child.stdout.on('data', (d) => {
        buf += d
        let nl
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim()
          buf = buf.slice(nl + 1)
          if (!line) continue
          let row
          try {
            row = JSON.parse(line)
          } catch {
            continue
          }
          if (row.ok) out.set(row.id, row.words)
          onRow?.(row)
        }
      })
      child.stderr.on('data', (d) => (err = (err + d).slice(-4000)))
      child.on('error', (e) => rej(new Error(`không chạy được ${python}: ${e.message}`)))
      child.on('close', (code) =>
        code === 0 ? res() : rej(new Error(`Whisper dừng (mã ${code}). Cài: python -m pip install faster-whisper\n${err.trim().split('\n').slice(-3).join('\n')}`)),
      )
    })
  } finally {
    if (!jobsFile) await unlink(file).catch(() => undefined)
  }
  return out
}

/** A breath or a sigh is at most this long (ms) … */
export const BREATH_MAX_MS = 900
/** … and peaks at least this far (dB) under the loud end of the take (its 95th percentile frame): words never do. */
export const BREATH_BELOW_DB = 18

/**
 * Breaths and sighs on a loudness envelope (dBFS frames): each sound with at least `minGap` frames of quiet (< `thr`)
 * on both sides (dips shorter than that belong to the sound), at most `maxFrames` long and peaking `belowDb` or more
 * under `loudRef`. Returns their [first, end) frames in order. A soft word said alone would pass too: the cut then
 * misses a line and the pack is refused, never cut wrong.
 */
export function findBreaths(env, thr, loudRef, { minGap, maxFrames, belowDb }) {
  const out = []
  const n = env.length
  for (let f = 0; f < n; ) {
    if (env[f] < thr) {
      f++
      continue
    }
    const a = f
    let b = f
    let peak = -Infinity
    let g = f
    while (g < n) {
      if (env[g] >= thr) {
        peak = Math.max(peak, env[g])
        b = ++g
        continue
      }
      let h = g
      while (h < n && env[h] < thr) h++
      if (h - g >= minGap || h >= n) break
      g = h
    }
    if (b - a <= maxFrames && peak < loudRef - belowDb) out.push([a, b])
    f = b
  }
  return out
}

/**
 * Lines' [first, end) frames of words with each breath outside them given to the nearer line: to the next line when the
 * quiet after the breath is no longer than the quiet before it (a breath taken before speaking), else to the line
 * before (a sigh after it); one before the first line goes to it, one after the last to the last. New arrays.
 */
export function attachBreaths(lines, breaths) {
  const out = lines.map(([a, b]) => [a, b])
  if (!out.length) return out
  for (const [a, b] of breaths) {
    if (out.some(([s, e]) => a >= s && b <= e)) continue
    const i = out.findIndex(([s]) => s >= b)
    if (i === -1) out[out.length - 1][1] = Math.max(out[out.length - 1][1], b)
    else if (i === 0) out[0][0] = Math.min(out[0][0], a)
    else if (out[i][0] - b <= a - out[i - 1][1]) out[i][0] = Math.min(out[i][0], a)
    else out[i - 1][1] = Math.max(out[i - 1][1], b)
  }
  return out
}

/** Apply edge pad between neighbouring speech regions (same rule as splitOnLongSilence). */
export function padRegions(samples, sampleRate, regions, padMs) {
  const pad = Math.round((Math.max(0, padMs) / 1000) * sampleRate)
  return regions.map(([a, b], i) => {
    const lo = i > 0 ? Math.ceil((regions[i - 1][1] + a) / 2) : 0
    const hi = i < regions.length - 1 ? Math.floor((b + regions[i + 1][0]) / 2) : samples.length
    return samples.subarray(Math.max(lo, a - pad), Math.min(hi, b + pad))
  })
}

/**
 * Spoken clauses in one pack line (`.?!` endings). A line like
 * "Mrs Lam is Mei's neighbour. Lass weeker bank ranger." is 2 — Gemini often pauses between them as long as
 * between pack lines, so the fine split makes 2 regions that must stay in THIS line (owner 2026-12-04: cut 2 only
 * kept the first clause when duration-only partition stole the second).
 */
export function clauseCount(text) {
  const n = (String(text ?? '').match(/[.!?]+(?:\s|$)/g) || []).length
  return Math.max(1, n)
}

/**
 * Contiguous partition of fine speech regions into `texts.length` groups: minimise Σ|actual − expected| seconds,
 * expected ∝ character count. When a line has several clauses and there are enough regions, each line keeps at
 * least that many regions (so a mid-line pause cannot donate its second clause to the next pack sentence).
 * Returns [start,end) bounds in sample indices, or null.
 */
export function partitionRegionsByDuration(regions, texts, sampleRate) {
  const n = regions.length
  const k = texts.length
  if (n < k || k < 1) return null
  const pref = [0]
  for (const [a, b] of regions) pref.push(pref[pref.length - 1] + (b - a) / sampleRate)
  const span = (i, j) => pref[j] - pref[i]
  const weights = texts.map((t) => Math.max(1, String(t ?? '').length))
  const wSum = weights.reduce((a, b) => a + b, 0)
  const total = pref[n]
  const expect = weights.map((w) => (total * w) / wSum)
  const minRegs = texts.map((t) => clauseCount(t))
  const minSum = minRegs.reduce((a, b) => a + b, 0)
  // Only enforce clause minima when the fine split actually produced enough blobs; otherwise duration-only.
  const useMin = minSum <= n
  const needAfter = Array(k + 1).fill(0)
  if (useMin) {
    for (let c = k - 1; c >= 0; c--) needAfter[c] = needAfter[c + 1] + minRegs[c]
  } else {
    for (let c = 0; c < k; c++) needAfter[c] = k - c
  }
  const INF = 1e18
  const best = Array.from({ length: n + 1 }, () => Array(k + 1).fill(INF))
  const cut = Array.from({ length: n + 1 }, () => Array(k + 1).fill(-1))
  best[0][0] = 0
  for (let c = 1; c <= k; c++) {
    const want = useMin ? minRegs[c - 1] : 1
    for (let r = c; r <= n; r++) {
      for (let prev = c - 1; prev < r; prev++) {
        const take = r - prev
        if (take < want) continue
        if (n - r < needAfter[c]) continue
        const cost = best[prev][c - 1] + Math.abs(span(prev, r) - expect[c - 1])
        if (cost < best[r][c]) {
          best[r][c] = cost
          cut[r][c] = prev
        }
      }
    }
  }
  if (!(best[n][k] < INF / 2)) return null
  const bounds = []
  let r = n
  for (let c = k; c >= 1; c--) {
    const prev = cut[r][c]
    bounds.push([regions[prev][0], regions[r - 1][1]])
    r = prev
  }
  bounds.reverse()
  return bounds
}

/** [start, end) of each speech region split on long quiet (see splitOnLongSilence). */
function speechRegions(samples, sampleRate, { threshold, minSilenceMs, minSpeechMs }) {
  const minSil = Math.max(1, Math.round((minSilenceMs / 1000) * sampleRate))
  const minSp = Math.max(1, Math.round((minSpeechMs / 1000) * sampleRate))
  const parts = []
  let i = 0
  const n = samples.length
  while (i < n) {
    while (i < n && Math.abs(samples[i]) < threshold) i++
    if (i >= n) break
    const start = i
    let speechEnd = i
    while (i < n) {
      if (Math.abs(samples[i]) >= threshold) {
        speechEnd = i + 1
        i++
        continue
      }
      let j = i
      while (j < n && Math.abs(samples[j]) < threshold) j++
      if (j - i >= minSil || j >= n) {
        i = j
        break
      }
      speechEnd = j
      i = j
    }
    if (speechEnd - start >= minSp) parts.push([start, speechEnd])
  }
  return parts
}

/**
 * Duration-vs-character gate for a cut from a bundled TTS reply. Existing Gemini clips sit roughly 49–94 ms/char;
 * the window is wider so a slightly slow/fast sentence still passes, while a skipped or stuck run fails the pack.
 * Upper 150: joined-pack listening once looked "fine" at ~127; per-cut ear-check (2026-12-04) still uses this ceiling
 * only as a stuck-run guard — real truncation is caught by BUNDLE_MIN_MS_PER_CHAR + clause-aware partition.
 */
export function msPerCharOk(durationMs, text, { min = 35, max = 150 } = {}) {
  const chars = Math.max(1, String(text ?? '').length)
  const rate = durationMs / chars
  return rate >= min && rate <= max
}

// ───────────────────────────────────────────── MP3

/** Encodes mono 16-bit samples to a CBR MP3 (MPEG-2 Layer III at 24 kHz). */
export function encodeMp3(samples, sampleRate, kbps = DEFAULT_KBPS) {
  const enc = new Mp3Encoder(1, sampleRate, kbps)
  const parts = []
  const BLOCK = 1152
  for (let i = 0; i < samples.length; i += BLOCK) {
    const b = enc.encodeBuffer(samples.subarray(i, i + BLOCK))
    if (b.length) parts.push(Uint8Array.from(b))
  }
  const tail = enc.flush()
  if (tail.length) parts.push(Uint8Array.from(tail))
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

const BITRATES = {
  1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], // MPEG-1 Layer III
  2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], // MPEG-2 / 2.5 Layer III
}
const SAMPLE_RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] }

/** Parses the MPEG audio frame header at `off` (Layer III only), or null. */
export function mp3FrameAt(bytes, off) {
  if (off + 4 > bytes.length) return null
  const b1 = bytes[off + 1]
  const b2 = bytes[off + 2]
  if (bytes[off] !== 0xff || (b1 & 0xe0) !== 0xe0) return null
  const ver = (b1 >> 3) & 3 // 3 = MPEG-1, 2 = MPEG-2, 0 = MPEG-2.5, 1 reserved
  const layer = (b1 >> 1) & 3 // 1 = Layer III
  if (ver === 1 || layer !== 1) return null
  const brIdx = b2 >> 4
  const srIdx = (b2 >> 2) & 3
  if (brIdx === 0 || brIdx === 15 || srIdx === 3) return null
  const kbps = BITRATES[ver === 3 ? 1 : 2][brIdx]
  const sampleRate = SAMPLE_RATES[ver][srIdx]
  const padding = (b2 >> 1) & 1
  const samples = ver === 3 ? 1152 : 576
  const length = Math.floor(((samples / 8) * kbps * 1000) / sampleRate) + padding
  return { kbps, sampleRate, samples, length, mpeg: ver === 3 ? 1 : ver === 2 ? 2 : 2.5 }
}

/**
 * Walks an MP3 frame by frame. Valid = starts with a frame sync (after an optional ID3v2 tag), every frame
 * header chains to the next, and the walk ends at the end of the file (an ID3v1 tag allowed).
 * Returns { ok, frames, durationMs, sampleRate, kbps, error? }.
 */
export function scanMp3(bytes) {
  let off = 0
  if (bytes.length >= 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    off = 10 + ((bytes[6] & 0x7f) << 21) + ((bytes[7] & 0x7f) << 14) + ((bytes[8] & 0x7f) << 7) + (bytes[9] & 0x7f)
  }
  let frames = 0
  let samples = 0
  let first = null
  while (off < bytes.length) {
    const f = mp3FrameAt(bytes, off)
    if (!f) {
      const rest = bytes.length - off
      if (rest === 128 && bytes[off] === 0x54 && bytes[off + 1] === 0x41 && bytes[off + 2] === 0x47) break // ID3v1 "TAG"
      return { ok: false, frames, durationMs: 0, error: `không có frame MP3 ở byte ${off}` }
    }
    if (!first) first = f
    else if (f.sampleRate !== first.sampleRate) return { ok: false, frames, durationMs: 0, error: 'sample rate đổi giữa chừng' }
    if (off + f.length > bytes.length) return { ok: false, frames, durationMs: 0, error: 'frame cuối bị cụt' }
    frames++
    samples += f.samples
    off += f.length
  }
  if (!first || frames === 0) return { ok: false, frames: 0, durationMs: 0, error: 'không có frame MP3' }
  return { ok: true, frames, durationMs: Math.round((samples / first.sampleRate) * 1000), sampleRate: first.sampleRate, kbps: first.kbps }
}

// ───────────────────────────────────────────── estimates

const words = (s) => s.split(/\s+/).filter(Boolean).length

/** Rough clip length without audio: ~0.4 s per word plus ~0.3 s of edges (calibrated later from real clips). */
export function estimateSeconds(text, mode) {
  return words(text) * (mode === 'careful' ? 0.5 : 0.38) + 0.3
}

/** Bytes of an MP3 of `seconds` at `kbps` (CBR). */
export function mp3Bytes(seconds, kbps) {
  return Math.round((seconds * kbps * 1000) / 8)
}

/**
 * Plausible duration for a clip of `text` (on top of the app's clipProblem lower bound): a run-away generation
 * (long silence, repeated words) lasts far longer than the words need.
 */
export function tooLong(seconds, text) {
  return seconds > 4 + 1.2 * words(text)
}

export function formatBytes(n) {
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`
  if (n >= 1024) return `${(n / 1024).toFixed(1)} kB`
  return `${n} B`
}

export function formatDuration(sec) {
  if (sec < 90) return `${Math.round(sec)} giây`
  if (sec < 5400) return `${Math.round(sec / 60)} phút`
  return `${(sec / 3600).toFixed(1)} giờ`
}

// ───────────────────────────────────────────── files

export async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return fallback
  }
}

/** A temp name next to `path`, unique per call: two writes of one file in one process never share it. */
let tmpSeq = 0
export function tmpNameFor(path) {
  return `${path}.${process.pid}.${++tmpSeq}.${Math.random().toString(36).slice(2, 8)}.tmp`
}

/** Windows refuses a rename onto a file that something else holds open for a moment (antivirus, the search indexer,
 * an editor): EPERM / EACCES / EBUSY. Retry with a growing pause (about 6 s in all) before giving up. */
const RENAME_RETRY_CODES = new Set(['EPERM', 'EACCES', 'EBUSY'])
export async function renameRetry(from, to, tries = 12) {
  for (let i = 0; ; i++) {
    try {
      await rename(from, to)
      return
    } catch (e) {
      if (i + 1 >= tries || !RENAME_RETRY_CODES.has(e?.code)) throw e
      await new Promise((r) => setTimeout(r, Math.min(1000, 40 * 2 ** i)))
    }
  }
}

/** Writes JSON atomically (temp file + rename), so a crash never leaves half a manifest. */
export async function writeJsonAtomic(path, value, pretty = true) {
  await mkdir(dirname(path), { recursive: true })
  const tmp = tmpNameFor(path)
  try {
    await writeFile(tmp, JSON.stringify(value, null, pretty ? 2 : 0) + '\n')
    await renameRetry(tmp, path)
  } catch (e) {
    await unlink(tmp).catch(() => undefined)
    throw e
  }
}

export async function writeFileAtomic(path, bytes) {
  await mkdir(dirname(path), { recursive: true })
  const tmp = tmpNameFor(path)
  try {
    await writeFile(tmp, bytes)
    await renameRetry(tmp, path)
  } catch (e) {
    await unlink(tmp).catch(() => undefined)
    throw e
  }
}

// ───────────────────────────────────────────── rate limit

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
export { sleep }

/**
 * Spaces request starts at least 60/rpm seconds apart, with at most `concurrency` in flight; pauseUntil() holds
 * every later start (a 429 with RetryInfo). acquire() resolves with a release function.
 */
export function createLimiter({ rpm, concurrency = 2, now = () => Date.now() }) {
  const gap = 60_000 / Math.max(0.1, rpm)
  let nextStart = 0
  let inFlight = 0
  let pausedUntil = 0
  const waiters = []
  const pump = async () => {
    // one waiter at a time decides its start time
    while (waiters.length && inFlight < concurrency) {
      const w = waiters.shift()
      inFlight++
      const t = Math.max(nextStart, pausedUntil, now())
      nextStart = t + gap
      const wait = t - now()
      if (wait > 0) await sleep(wait)
      // a pause set while sleeping moves this start too
      while (pausedUntil > now()) await sleep(pausedUntil - now())
      w(() => {
        inFlight--
        void pump()
      })
    }
  }
  return {
    acquire() {
      return new Promise((resolveAcquire) => {
        waiters.push(resolveAcquire)
        void pump()
      })
    },
    pauseUntil(t) {
      pausedUntil = Math.max(pausedUntil, t)
      nextStart = Math.max(nextStart, t)
    },
    get gapMs() {
      return gap
    },
  }
}

// ───────────────────────────────────────────── Gemini error details

/** RetryInfo.retryDelay ("37s", "1.5s") of a google.rpc error body, in ms. */
export function retryDelayMs(body) {
  const details = body?.error?.details
  if (!Array.isArray(details)) return undefined
  for (const d of details) {
    const m = typeof d?.retryDelay === 'string' ? /^(\d+(?:\.\d+)?)s$/.exec(d.retryDelay.trim()) : null
    if (m) return Math.round(Number(m[1]) * 1000)
  }
  return undefined
}

/** QuotaFailure quotaIds of a google.rpc error body. */
export function quotaIds(body) {
  const out = []
  for (const d of body?.error?.details ?? []) for (const v of d?.violations ?? []) if (typeof v?.quotaId === 'string') out.push(v.quotaId)
  return out
}

/** Retry-After header (seconds or HTTP date) in ms. */
export function retryAfterMs(headers) {
  const v = headers?.get?.('retry-after')
  if (!v) return undefined
  const s = Number(v)
  if (Number.isFinite(s)) return Math.max(0, s * 1000)
  const t = Date.parse(v)
  return Number.isFinite(t) ? Math.max(0, t - Date.now()) : undefined
}
