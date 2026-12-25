#!/usr/bin/env node
/**
 * Generates the shipped Gemini clips ONCE: every clip in the audio inventory (src/core/audioInventory.ts) that is
 * not in public/audio yet is spoken by Gemini TTS (model + voice Kore from src/core/ai/defaults.ts, the request
 * body from the app's own buildGeminiTtsBody, style per mode from src/core/playback.ts), checked, trimmed of
 * edge silence, encoded to MP3 (pure JS, no ffmpeg) and listed in public/audio/manifest.json. docs/audio.md.
 * A clip with a speaker of its own ("Thị trấn" story lines: inventory `voice` / `accent`, src/core/town/voices.ts) is
 * spoken in that Gemini voice, with the accent appended to its style (audioInventory.clipStyle), in sequential and
 * batch mode alike (each batch request carries its own voice).
 *
 *   GEMINI_API_KEY=… npm run audio:generate                      batch API (default; half price, no per-minute limit)
 *   GEMINI_API_KEY=… npm run audio:generate -- --mode sequential  one request at a time, ≤ --rpm per minute
 *   npm run audio:generate -- --dry-run                           counts, estimated time and size; no key needed
 *   … -- --source town-scenes   the town residents' lines in the overheard talks and evening events;
 *   … -- --source city-jobs[,city-dispatch]   also Westbay's optional groups (src/core/town/westbayLines.ts);
 *   … -- --source all                         every optional group. Without --source an ordinary run neither makes
 *                                             them nor counts them as missing (the browser's voice plays meanwhile);
 *                                             --dry-run still prints each group's clips, characters, minutes, voices.
 *
 * Options: --limit N · --only dictation,lesson,… (clip sources) · --part main,careful,plain,… · --rpm 10 ·
 *   --who rico,marcus   Westbay people (cityVoices ids): only their missing clips (with --source … / all) ·
 *   --bundle N          sequential only: pack up to N same-voice/same-style lines into ONE TTS request, force a
 *                       long pause between them, split on silence, keep a pack only when cut count + ms/char + pace
 *                       (no line faster than the shipped clips: BUNDLE_MIN_MS_PER_CHAR) match. Default with --bundle:
 *                       **halt on the first pack that cuts/checks wrong** (exit 5), write <work>/bundle-halt.wav +
 *                       bundle-halt.json so the owner can listen before any more RPD is spent. Continue only after
 *                       they say so. `--no-halt-on-pack-fail` then allows per-pack fallback / more packs.
 *                       Free tier (~10 RPD/key): `--bundle 4 --limit 10 --concurrency 1` (fewer packs left unsure than at 5).
 *   --no-halt-on-pack-fail  with --bundle: do not stop on a bad pack; fallback one-by-one if fallback on
 *   --raw               with --bundle: only SPEAK. Each pack's whole reply is saved to <work>/packs/<stamp>-<voice>.wav +
 *                       .json, nothing is cut, no clip or manifest is written, nothing falls back one by one; lines
 *                       of a pack still waiting there are never asked for again (owner 2026-12-04: one session
 *                       generates, another cuts). Then:
 *   --cut-packs         no key, no request: cut every pack waiting in <work>/packs (audio-lib planBundleSplit + the
 *                       pace checks), write the clips and the manifest, move the pack to packs/done/, or, when it
 *                       cannot be cut surely, to packs/left/ (its lines are missing again for the next --raw run).
 *                       A pack the silence splitter refuses goes to a local Whisper (faster-whisper, CPU; `--no-whisper`
 *                       = off, `--whisper-model base.en`): cut where it heard each line end, only when every line's
 *                       words match (docs/audio.md "Whisper rescue"). `--from-left`: cut packs/left again.
 *                       `--per-line`: Whisper path only, keep each line it heard surely AND in pace and leave the rest of the
 *                       pack in packs/left (default: all or nothing). `--packs a,b`: only packs whose name has a piece.
 *                       `--dry-run`: say what would be cut, write and move nothing.
 *   --solo-after N      with --bundle (default 2, 0 = off): a line whose pack was refused N times (packs/left) is asked
 *                       for alone, one request, no pause rule: a line with full stops inside ("Right. Of course.") is
 *                       refused in every pack, its own pauses look like the gaps between lines (owner 2026-12-09).
 *   --keys k1,k2        remake exactly these clips (inventory keys), each alone in its own request: the current
 *                       <out>/<key>.mp3 and <work>/wav/<key>.wav move to <work>/replaced/<key>.<time>.* first (renamed,
 *                       never deleted) and move back when no new clip comes. Not with --bundle / --raw / --cut-packs /
 *                       --only / --part / --who / --source. Always one request per clip (sequential, never the Batch API).
 *   --concurrency 2 · --batch-size 50 · --poll 30 (seconds) · --kbps 40 · --no-trim · --no-fallback ·
 *   --no-keep-wav · --skip-browser-only · --prune · --model <id> · --out <dir> · --work <dir> · --inventory <file.json>
 *
 * Resumable: clips already in --out that are valid MP3s are kept; batch jobs already submitted are remembered in
 * <work>/batches.json (written BEFORE each create call) and collected instead of paid for twice. A create call with
 * no clear answer (timeout, 5xx) is never retried blindly: the job is looked up by its display name. A finished job
 * whose results cannot be read stays in batches.json for the next run. Only clips a readable job returned with an
 * error (or bad audio) are retried one by one at full price (--no-fallback: never). Progress goes to
 * <work>/generate.log, clips that failed twice to <work>/failed.json.
 * The key is read from GEMINI_API_KEY only, sent only in the x-goog-api-key header, and never printed or written.
 * GEMINI_BASE_URL may point at a local mock server (127.0.0.1 / localhost) for tests; any other host is refused.
 *
 * Exit codes: 0 done · 1 error · 2 daily quota reached (run again tomorrow) · 3 some clips failed ·
 *   4 batch jobs still pending or unreadable (run again later; nothing is paid twice) ·
 *   5 bundle pack failed cut/check — owner reviews <work>/bundle-halt.* before gen continues · 130 interrupted.
 */
import { appendFile, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'
import {
  DEFAULT_KBPS,
  DEFAULT_OUT_DIR,
  DEFAULT_WORK_DIR,
  MANIFEST_VERSION,
  MPEG2_KBPS,
  bundleAnalysis,
  createLimiter,
  encodeMp3,
  estimateSeconds,
  formatBytes,
  formatDuration,
  importApp,
  isMain,
  loadAppModules,
  mp3Bytes,
  parseWav,
  pcm16,
  quotaIds,
  readJson,
  redact,
  resolveBaseUrl,
  retryAfterMs,
  retryDelayMs,
  msPerCharOk,
  packEndsAbruptly,
  padRegions,
  scanMp3,
  sleep,
  splitBundleSpeech,
  splitBundleSpeechFromWords,
  toMono,
  WHISPER_MODEL,
  whisperWords,
  tooLong,
  trimSilence,
  writeFileAtomic,
  writeJsonAtomic,
} from './audio-lib.mjs'
import { heardAlone, heardExactly, heardMore, isLoneShort, isSpotClip, loneShortOk, loudRuns, placeSpots, SPOT_STYLE_EXTRA, spotLine, spotPiece, unchainSpots } from './spot-cut.mjs'
import { isPairClip, isPhraseClip, isStudyTalk, partPairs, partPhrases, placeByQuiet, shortPaceOk, STUDY_MIN_MS_PER_CHAR } from './study-cut.mjs'
import { WHISPER_LINE_SIM } from './whisper-align.mjs'

/** Joiner inside a bundled TTS text (blank lines; style asks for ~2 s silence — not spoken as "dot"). */
export const BUNDLE_SEP = '\n\n\n\n'
/** Soft cap on spoken characters in one bundled request (under reported ~3.6k TTS limits). */
export const BUNDLE_MAX_CHARS = 2800
/**
 * Appended to the clip's style so the model leaves long gaps the splitter can find, without rushing each line
 * (owner 2026-12-03: a first live pack spoke ~2× faster than the same lines generated one-by-one; a soft reminder
 * still left sentence 1 at ~0.5× the solo clip — spell the rule out hard). Breaths and sighs are welcome again (owner
 * 2026-12-10, "mắc gì xoá, đang sinh động": Lily's "Yeah, I'm fine. Just a long day, I guess." lost the sigh its solo
 * clip had when the 2026-12-03 rule asked for "no breath noise"); the splitter gives a breath to its line
 * (audio-lib findBreaths / attachBreaths). Not part of any clip key: it changes only clips made from now on.
 */
export const BUNDLE_STYLE_EXTRA =
  'CRITICAL pace rule: speak EACH sentence at the exact same speed and duration you would use if that sentence were ' +
  'the ONLY line in this request. Never speed up, never compress, never hurry to finish the list. Prefer a hair ' +
  'slower than rushing. The long silence between sentences does NOT mean the sentences themselves should be short. ' +
  'Between sentences: pause for two full seconds, with no words and no filler sounds. Each sentence itself is acted ' +
  'exactly as it would be if it were said alone, breathing included: where its feeling calls for it, a natural ' +
  'breath or a sigh before or inside the sentence is welcome (a tired or sad line may start with a soft sigh). Speak ' +
  'each sentence exactly once. Do not add numbers, labels, or commentary.'

/** Most useful clips first, so --limit (or a run cut short) covers the main buttons before segments. */
const PART_ORDER = ['main', 'careful', 'plain', 'annotation', 'step', 'segment', 'chunk']
const REQUEST_TIMEOUT_MS = 90_000
/** Polling a finished inline batch returns all of its audio as base64 in one body (tens of MB): give it time. */
const POLL_TIMEOUT_MS = 10 * 60_000
const DOWNLOAD_TIMEOUT_MS = 10 * 60_000
/** Pages of GET /batches read when looking for a job whose create call got no clear answer. */
const LIST_MAX_PAGES = 20
const MAX_RATE_RETRIES = 12
const MAX_SERVER_RETRIES = 4
const MANIFEST_FLUSH_EVERY = 10
/** A "*.tmp" file younger than this may belong to another run at work in the same folders (a --cut-packs run). */
const TEMP_MIN_AGE_MS = 5 * 60_000

class DailyQuotaError extends Error {}
/** First --bundle pack failed verification; stop so the owner can listen before more RPD is spent. */
class BundleHaltError extends Error {
  constructor(message, { why, pack, wavPath, jsonPath } = {}) {
    super(message)
    this.why = why
    this.pack = pack
    this.wavPath = wavPath
    this.jsonPath = jsonPath
  }
}
class FatalError extends Error {}

// ───────────────────────────────────────────── args

export function parseArgs(argv) {
  const o = {
    mode: 'batch',
    limit: Infinity,
    only: null,
    /** Remake exactly these clips, each alone (the current file moved aside, never deleted). */
    keys: null,
    part: null,
    dryRun: false,
    rpm: 10,
    concurrency: 2,
    batchSize: 50,
    pollSec: 30,
    kbps: DEFAULT_KBPS,
    trim: true,
    keepWav: true,
    fallback: true,
    includeBrowserOnly: true,
    prune: false,
    model: null,
    out: DEFAULT_OUT_DIR,
    work: DEFAULT_WORK_DIR,
    inventory: null,
    maxWaitHours: 48,
    source: null,
    who: null,
    bundle: 0,
    /** With --bundle: stop on first bad pack (owner review). Set false via --no-halt-on-pack-fail. */
    haltOnPackFail: null,
    /** With --bundle: only speak, save each whole reply to <work>/packs for --cut-packs. */
    raw: false,
    /** Cut the packs waiting in <work>/packs (no key, no request). */
    cutPacks: false,
    /** With --bundle: a line refused this many times in packs/left goes alone (0 = never). */
    soloAfter: SOLO_AFTER_REFUSALS,
    /** With --cut-packs: a pack the silence splitter refuses is cut where a local Whisper heard the lines end. */
    whisper: true,
    whisperModel: WHISPER_MODEL,
    /** With --cut-packs: cut the packs in packs/left again (the Whisper rescue). */
    fromLeft: false,
    /** With --cut-packs: keep the lines Whisper heard surely and in pace of a pack, and leave the rest (--per-line). */
    perLine: false,
    /** With --cut-packs: only the packs whose file name has one of these pieces in it (--packs). */
    packs: null,
  }
  const val = (i, a) => {
    const v = argv[i]
    if (v === undefined || v.startsWith('--')) throw new Error(`Thiếu giá trị sau ${a}`)
    return v
  }
  const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    switch (a) {
      case '--mode': o.mode = val(++i, a); break
      case '--sequential': o.mode = 'sequential'; break
      case '--limit': o.limit = Number(val(++i, a)); break
      case '--only': o.only = list(val(++i, a)); break
      case '--keys': o.keys = list(val(++i, a)); break
      case '--source': case '--with': o.source = list(val(++i, a)); break
      case '--who': o.who = list(val(++i, a)).map((x) => x.toLowerCase()); break
      case '--part': o.part = list(val(++i, a)); break
      case '--bundle': o.bundle = Number(val(++i, a)); break
      case '--dry-run': o.dryRun = true; break
      // nothing new is paid for: no new batch jobs and no one-by-one retries of clips a batch failed
      case '--collect-only': o.collectOnly = true; o.fallback = false; break
      case '--rpm': o.rpm = Number(val(++i, a)); break
      case '--concurrency': o.concurrency = Number(val(++i, a)); break
      case '--batch-size': o.batchSize = Number(val(++i, a)); break
      case '--poll': o.pollSec = Number(val(++i, a)); break
      case '--kbps': o.kbps = Number(val(++i, a)); break
      case '--no-trim': o.trim = false; break
      case '--no-keep-wav': o.keepWav = false; break
      case '--no-fallback': o.fallback = false; break
      case '--no-halt-on-pack-fail': o.haltOnPackFail = false; break
      case '--raw': o.raw = true; break
      case '--cut-packs': o.cutPacks = true; break
      case '--solo-after': o.soloAfter = Number(val(++i, a)); break
      case '--whisper': o.whisper = true; break
      case '--no-whisper': o.whisper = false; break
      case '--whisper-model': o.whisperModel = val(++i, a); break
      case '--from-left': o.fromLeft = true; break
      case '--per-line': o.perLine = true; break
      case '--packs': o.packs = val(++i, a).split(',').map((x) => x.trim()).filter(Boolean); break
      case '--include-browser-only': o.includeBrowserOnly = true; break
      case '--skip-browser-only': o.includeBrowserOnly = false; break
      case '--prune': o.prune = true; break
      case '--model': o.model = val(++i, a); break
      case '--out': o.out = val(++i, a); break
      case '--work': o.work = val(++i, a); break
      case '--inventory': o.inventory = val(++i, a); break
      case '--max-wait-hours': o.maxWaitHours = Number(val(++i, a)); break
      default: throw new Error(`Tham số không hợp lệ: ${a} (xem đầu file scripts/generate-audio.mjs)`)
    }
  }
  if (o.mode !== 'batch' && o.mode !== 'sequential') throw new Error('--mode phải là batch hoặc sequential')
  if (!(o.limit > 0)) throw new Error('--limit phải > 0')
  if (!(o.rpm > 0) || !(o.concurrency >= 1) || !(o.batchSize >= 1) || !(o.pollSec > 0)) throw new Error('--rpm/--concurrency/--batch-size/--poll phải > 0')
  if (!Number.isFinite(o.bundle) || o.bundle < 0 || (o.bundle > 0 && o.bundle < 2)) {
    throw new Error('--bundle phải là 0 (tắt) hoặc ≥ 2')
  }
  if (o.bundle >= 2 && o.mode === 'batch') {
    o.mode = 'sequential' // one pack = one generateContent; Batch API still pays per item
  }
  if (!(Number.isInteger(o.soloAfter) && o.soloAfter >= 0)) throw new Error('--solo-after phải là số nguyên ≥ 0 (0 = tắt)')
  if (o.raw && !(o.bundle >= 2)) throw new Error('--raw chỉ đi với --bundle N (N ≥ 2)')
  if (o.raw && o.cutPacks) throw new Error('--raw (chỉ tạo) và --cut-packs (chỉ cắt) là hai lần chạy riêng')
  if (o.fromLeft && !o.cutPacks) throw new Error('--from-left chỉ đi với --cut-packs')
  if ((o.perLine || o.packs) && !o.cutPacks) throw new Error('--per-line / --packs chỉ đi với --cut-packs')
  if (o.keys) {
    if (!o.keys.length) throw new Error('--keys cần ít nhất một key')
    for (const k of o.keys) if (!/^[0-9a-z]{1,16}$/.test(k)) throw new Error(`--keys: "${k}" không phải key của clip`)
    if (o.bundle || o.raw || o.cutPacks) throw new Error('--keys làm lại từng clip một mình: không đi với --bundle / --raw / --cut-packs')
    if (o.only || o.part || o.who || o.source) throw new Error('--keys chọn đúng các clip đó: không đi với --only / --part / --who / --source')
    o.keys = [...new Set(o.keys)]
    // one request per clip, answered at once: a batch job left pending would find the old file back in place
    o.mode = 'sequential'
  }
  // a raw run cuts nothing, so it has nothing to halt on or fall back from
  if (o.raw) {
    o.haltOnPackFail = false
    o.fallback = false
  }
  // Default ON with --bundle: first lệch cut stops the run for owner review (2026-12-03).
  if (o.haltOnPackFail === null) o.haltOnPackFail = o.bundle >= 2
  if (!MPEG2_KBPS.includes(o.kbps)) throw new Error(`--kbps phải là một trong ${MPEG2_KBPS.join(', ')}`)
  const abs = (p) => (isAbsolute(p) ? p : resolve(process.cwd(), p))
  o.out = abs(o.out)
  o.work = abs(o.work)
  if (o.inventory) o.inventory = abs(o.inventory)
  return o
}

/**
 * Group key: same Gemini voice + style (accent already baked into style) so one TTS call can speak the pack. The
 * study-spots lines are packed only with each other: they are asked for and cut their own way (spot-cut.mjs).
 */
export function bundleGroupKey(clip) {
  return `${clip.voice || ''}\0${clip.style || ''}${isSpotClip(clip) ? '\0spots' : ''}`
}

/**
 * Times a line's pack was refused before it is asked for alone (--solo-after). Measured 2026-12-09 on packs/left: of
 * 98 lines still missing, 20 had been refused 3–5 times, all with full stops inside ("Right. Of course. That's what I
 * thought."): the splitter sees two cuts as likely and refuses again, so every new pack of theirs was a request lost.
 */
export const SOLO_AFTER_REFUSALS = 2

/**
 * Keys refused at least `after` times, from the .json of the refused packs (packs/left: `keys` each). 0 = none.
 */
export function refusedKeys(metas, after = SOLO_AFTER_REFUSALS) {
  const out = new Set()
  if (!(after > 0)) return out
  const n = new Map()
  for (const m of metas) for (const k of new Set(m?.keys ?? [])) n.set(k, (n.get(k) ?? 0) + 1)
  for (const [k, c] of n) if (c >= after) out.add(k)
  return out
}

/**
 * Pack missing clips into same-voice bundles of at most `size` lines / `maxChars` spoken characters. Keys in `solo`
 * (refusedKeys) go alone, one pack each.
 */
export function packBundles(clips, size, maxChars = BUNDLE_MAX_CHARS, solo = null) {
  if (!(size >= 2)) return clips.map((c) => [c])
  const groups = new Map()
  for (const c of clips) {
    const k = bundleGroupKey(c)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k).push(c)
  }
  const packs = []
  for (const list of groups.values()) {
    let cur = []
    let chars = 0
    const flush = () => {
      if (cur.length) packs.push(cur)
      cur = []
      chars = 0
    }
    // lines cut from one sentence never side by side: the voice would read the sentence (spot-cut.mjs unchainSpots)
    const alone = list.filter((c) => solo?.has(c.key))
    // and the two sentences of a pair in different packs: the voice leaves out the twin (study-cut.mjs partPairs)
    const arrange = isSpotClip(list[0]) ? unchainSpots : list.some(isPairClip) ? partPairs : list.some(isPhraseClip) ? partPhrases : null
    const ordered = arrange ? [...alone, ...arrange(list.filter((c) => !solo?.has(c.key)), size)] : list
    for (const c of ordered) {
      if (solo?.has(c.key)) {
        packs.push([c])
        continue
      }
      const sep = cur.length ? BUNDLE_SEP.length : 0
      const next = chars + sep + c.text.length
      if (cur.length && (cur.length >= size || next > maxChars)) flush()
      if (!cur.length && c.text.length > maxChars) {
        packs.push([c]) // single oversize line: one request, no friends
        continue
      }
      cur.push(c)
      chars += (cur.length > 1 ? BUNDLE_SEP.length : 0) + c.text.length
    }
    flush()
  }
  // packs in the order of their first line (the clips come sorted by play order: playOrder), so a --limit run makes
  // the earliest lines of every voice first instead of every line of the first voice met
  const pos = new Map(clips.map((c, i) => [c, i]))
  return packs.sort((a, b) => pos.get(a[0]) - pos.get(b[0]))
}

/**
 * Voices whose clips come before everything else (voice + accent, as the inventory carries them): a speaker whose voice
 * changed, or whose route is being burned first, in this order (an earlier entry's clips before a later one's):
 * - Zoe, 2026-12-09 (owner: "generate bundle thì ưu tiên zoe"): CAST_VOICES.cinema Zephyr, no accent;
 * - Priya, 2026-12-10 (owner: "Ưu tiên Priya", right after Zoe): CITY_VOICES.priya, Achernar with her own note. The
 *   note is matched whole, so Lily, Shona, Iris, Nell… (Achernar with other notes) are not pulled forward.
 * Remove an entry once that voice has no clip missing.
 */
export const FIRST_VOICES = [
  { voice: 'Zephyr' },
  {
    voice: 'Achernar',
    accent:
      'brisk, clear mid-low voice of an operations manager in her thirties, crisp on the stressed word, warmer and slower when she drops the office tone, with a light British accent',
  },
]

/** Westbay's optional groups in the order a learner meets them (the town and the app come before all of them). */
export const PLAY_GROUPS = ['town-scenes', 'cafe-reactions', 'cafe-menu', 'city-scenes', 'city-jobs', 'city-dispatch', 'city-shifts', 'city-radio', 'city-romance', 'city-scanner']

/**
 * Owner, 2026-12-05: "generate bundle nhớ ưu tiên theo thứ tự chơi, thị trấn trước rồi mới đến thành phố". Sorts
 * clips in the order a learner hears them: the town and the app first (required clips), then Westbay's groups in
 * PLAY_GROUPS order; inside a group the earlier episode / chapter first (the number before the line number in a ref
 * like `square-1-01` or `ct-rico-1-3`: every resident's episode 1 before anybody's episode 2), then the main
 * playback before the careful and smaller parts, then the inventory's own order (the jobs are listed in story order).
 */
export function playOrder(clips, optional, firstVoices = FIRST_VOICES) {
  // rank by place in FIRST_VOICES (Zoe 0, Priya 1 …), everyone else after them
  const first = (c) => {
    const i = firstVoices.findIndex((v) => v.voice === c.voice && (v.accent ?? '') === (c.accent ?? ''))
    return i < 0 ? firstVoices.length : i
  }
  const groupRank = (c) => {
    const groups = optionalGroupsOf(c, optional)
    if (!groups.length) return 0
    return 1 + Math.min(...groups.map((g) => (PLAY_GROUPS.includes(g) ? PLAY_GROUPS.indexOf(g) : PLAY_GROUPS.length)))
  }
  const episode = (c) => {
    const m = /-(\d+)-\d+$/.exec(String(c.ref ?? '').split('#')[0])
    return m ? Number(m[1]) : 0
  }
  const part = (c) => {
    const i = PART_ORDER.indexOf(c.part)
    return i < 0 ? PART_ORDER.length : i
  }
  return clips
    .map((c, i) => ({ c, i, k: [first(c), groupRank(c), episode(c), part(c)] }))
    .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2] || a.k[3] - b.k[3] || a.i - b.i)
    .map((x) => x.c)
}

/**
 * Spoken text + style for one pack (≥2 clips). No seconds per sentence: the targets tried on 2026-12-03 (rough
 * estimate × 1.35) asked for slower than the shipped clips themselves (see BUNDLE_MIN_MS_PER_CHAR).
 */
export function bundleRequest(clips) {
  // one line alone (--solo-after): asked for as a clip made alone is, without the pause rule of a pack
  if (clips.length === 1) return { text: clips[0].text, style: clips[0].style }
  if (clips.every(isSpotClip)) return { text: clips.map((c) => spotLine(c.text)).join(BUNDLE_SEP), style: `${clips[0].style} ${SPOT_STYLE_EXTRA}`.trim() }
  return {
    text: clips.map((c) => c.text).join(BUNDLE_SEP),
    style: `${clips[0].style} ${BUNDLE_STYLE_EXTRA}`.trim(),
  }
}

/** Silence kept round each cut of a pack: the same 120 ms trimSilence keeps round a clip made alone. */
export const BUNDLE_PAD_MS = 120

/**
 * A cut faster than this (ms per character, its 2 × 120 ms pad included, as the manifest's `d` is) is a rushed line.
 * Measured 2026-12-04 on 10,448 shipped one-by-one Gemini clips (connected, 20+ characters): 2.2 % are under 45,
 * 0.3 % under 40, 0.1 % under 38, the fastest 31. At 45 about one pack of 5 in 10 halted on a line spoken at a normal
 * pace (Sadachbia "A guy in a grey suit leftid on my back seat." at 44.6); 40 still stops a really rushed line. A cut
 * that drops a clause is the splitter's to catch (audio-lib planBundleSplit), not this floor's.
 * The earlier floor (75 % of estimate × 1.35) refused 86 % of the town's shipped clips and 93 % of Westbay's.
 */
export const BUNDLE_MIN_MS_PER_CHAR = 40

// ───────────────────────────────────────────── Westbay's optional groups

/** The optional groups a clip belongs to (all its sources optional), or [] for a required clip. */
export function optionalGroupsOf(c, optional) {
  const srcs = c.sources ?? [c.source]
  return srcs.every((x) => optional.includes(x)) ? srcs : []
}

/**
 * The clips to make: every required clip missing, and an optional one (Westbay's groups) only when its group was asked
 * for (`--source <group>` / `all`, or named in `--only`).
 */
export function chooseMissing(absent, optional, source, only) {
  const asked = new Set(source?.includes('all') ? optional : [...(source ?? []), ...(only ?? [])].filter((x) => optional.includes(x)))
  return absent.filter((c) => {
    const groups = optionalGroupsOf(c, optional)
    return groups.length === 0 || groups.some((g) => asked.has(g))
  })
}

/**
 * Fingerprint of a speaker for --who: Gemini voice name + normalised accent (same as audioKey's voice part inputs).
 * Two Westbay people may share a Gemini voice name but differ by accent note.
 */
export function speakerFp(voice, accent, normalizeAccent) {
  if (!voice) return null
  return `${String(voice).trim()}|${normalizeAccent(accent)}`
}

/**
 * Keep only clips whose (voice, accent) matches one of the Westbay people in `who` (cityVoices / CITY_VOICES ids).
 */
export function filterMissingByWho(missing, who, cityVoices, normalizeAccent) {
  if (!who?.length) return missing
  const want = new Set()
  for (const id of who) {
    const cv = cityVoices[id]
    if (!cv?.voice) throw new Error(`--who ${id}: không có trong CITY_VOICES (id kiểu rico, marcus, jun…)`)
    want.add(speakerFp(cv.voice, cv.accent, normalizeAccent))
  }
  return missing.filter((c) => c.voice && want.has(speakerFp(c.voice, c.accent, normalizeAccent)))
}

/** Dry run: each optional group's clips still to make, characters, estimated minutes and voices (asked for or not). */
export function optionalReport(absent, optional, source, rpm = 10) {
  if (!optional.length) return []
  const asked = source?.includes('all') ? new Set(optional) : new Set(source ?? [])
  const lines = ['Nhóm tự chọn (phần học, Westbay, quầy cà phê; chỉ tạo khi có --source <nhóm> hoặc --source all; chưa có clip thì giọng trình duyệt):']
  for (const g of optional) {
    const mine = absent.filter((c) => optionalGroupsOf(c, optional)[0] === g)
    const chars = mine.reduce((n, c) => n + c.text.length, 0)
    const sec = mine.reduce((n, c) => n + estimateSeconds(c.text, c.mode), 0)
    const voices = {}
    for (const c of mine) {
      const v = c.voice ? `${c.voice}${c.accent ? ` (${c.accent})` : ''}` : 'Kore'
      voices[v] = (voices[v] ?? 0) + 1
    }
    lines.push(
      `  ${g.padEnd(14)}${String(mine.length).padStart(6)} clip ${String(chars).padStart(7)} ký tự  ~${Math.round(sec / 60)} phút âm thanh` +
        `  (tuần tự ${rpm}/phút: ~${formatDuration((mine.length * 60) / rpm)})${asked.has(g) ? '  [đang chọn]' : ''}`,
    )
    const byName = {}
    for (const [k, n] of Object.entries(voices)) {
      const name = k.split(' (')[0]
      byName[name] = (byName[name] ?? 0) + n
    }
    if (mine.length) lines.push(`      giọng: ${Object.entries(byName).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`)
  }
  return lines
}

// ───────────────────────────────────────────── generator

export async function run(argv, env = process.env) {
  const opts = parseArgs(argv)
  const app = await loadAppModules()
  const apiKey = (env.GEMINI_API_KEY ?? '').trim()
  await mkdir(opts.work, { recursive: true })
  const logFile = join(opts.work, 'generate.log')
  const log = async (msg) => {
    const line = redact(msg, apiKey)
    console.log(line)
    await appendFile(logFile, `${new Date().toISOString()} ${line}\n`).catch(() => undefined)
  }

  const g = app.defaults.PROVIDER_DEFAULTS.gemini
  const model = app.gemini.geminiModelId(opts.model || g.ttsModel)
  const voiceName = g.ttsVoice
  if (opts.model && opts.model !== g.ttsModel) await log(`Chú ý: --model ${model} khác mặc định ${g.ttsModel}.`)

  // inventory: the current one (built from the TS sources) or a JSON file; every key re-checked with audioKey
  const inv = opts.inventory ? await readJson(opts.inventory, null) : app.inventory.buildAudioInventory()
  if (!inv || !Array.isArray(inv.clips)) throw new Error(`Không đọc được inventory ${opts.inventory ?? ''}`)
  if (inv.voice && inv.voice !== app.key.AUDIO_VOICE) throw new Error(`Inventory cho giọng ${inv.voice}, app dùng ${app.key.AUDIO_VOICE}`)
  const all = new Map()
  for (const raw of inv.clips) {
    const c = clipWithVoice(app, raw)
    if (app.key.audioKey(c.mode, c.text, clipVoiceOf(c)) !== c.key) throw new Error(`Inventory cũ: key ${c.key} không khớp "${c.text}" (chạy lại npm run audio:inventory)`)
    all.set(c.key, c)
  }
  const wanted = [...all.values()].filter((c) => opts.includeBrowserOnly || !c.browserOnly)

  if (opts.keys) {
    const unknown = opts.keys.filter((k) => !all.has(k))
    if (unknown.length) throw new Error(`--keys: không có trong inventory: ${unknown.join(', ')}`)
  }

  // what is already there (valid MP3 named <key>.mp3); the manifest is rebuilt from the files
  if (!opts.dryRun) {
    await mkdir(opts.out, { recursive: true })
    // temp files of an earlier run that was cut short mid-write (never shipped: Vite would copy them into dist)
    const removed = (await removeTempFiles(opts.out)) + (await removeTempFiles(opts.work)) + (await removeTempFiles(join(opts.work, 'wav')))
    if (removed) await log(`Xóa ${removed} file tạm còn sót từ lần chạy trước.`)
  }
  const manifestPath = join(opts.out, 'manifest.json')
  const old = await readJson(manifestPath, null)
  const oldClips = old && typeof old.clips === 'object' && old.clips ? old.clips : {}
  // --keys: each chosen clip's file (and its kept WAV) moves to <work>/replaced/ first, renamed, never deleted, so the
  // run sees it missing and asks for it alone; a key that gets no new clip has its files moved back (restoreReplaced).
  // Moved only just before the first request: a run stopped while it still reads the clips (~45 s) has moved nothing
  if (opts.keys && !opts.dryRun) {
    if (!apiKey) throw new Error('--keys: thiếu GEMINI_API_KEY, không dời file nào.')
    resolveBaseUrl(env.GEMINI_BASE_URL, g.baseUrl)
  }
  let replaced = new Map()
  /** --keys asked for again but not remade (their old file is back): still counted as failed in the exit code */
  const notRemade = new Set()
  const restoreReplaced = async () => {
    for (const [k, r] of replaced) {
      if (clips[k]) continue
      notRemade.add(k)
      for (const m of r.moved) await rename(m.to, m.from).catch(() => undefined)
      // listed again the way the scan below lists a file it finds (the old manifest may not have had it)
      const f = `${k}.mp3`
      const scan = r.moved.some((m) => m.from.endsWith(f)) ? scanMp3(new Uint8Array(await readFile(join(opts.out, f)).catch(() => new Uint8Array()))) : null
      if (scan?.ok) clips[k] = keepEngine(manifestEntry(all.get(k), f, clipDuration(r.entry, scan.durationMs)), r.entry)
      await log(`--keys: ${k} không có clip mới, trả file cũ về chỗ.`)
    }
    replaced.clear()
  }
  // lines in a pack still waiting to be cut (<work>/packs, from a --raw run) are not asked for again. Read before the
  // clips: a --cut-packs run may work meanwhile, and it writes a pack's clips before it moves the pack to packs/done, so
  // a pack it cuts during this start is seen here or as clips below (the other way round it was seen in neither).
  // Read again after the clips (~45 s): another --raw run may have saved a pack meanwhile
  const packsDir = join(opts.work, 'packs')
  const waitingKeys = new Set()
  const readWaiting = async () => {
    for (const f of (await readdir(packsDir).catch(() => [])).filter((x) => x.endsWith('.json'))) {
      const meta = await readJson(join(packsDir, f), null)
      for (const k of meta?.keys ?? []) waitingKeys.add(k)
    }
  }
  if (opts.raw) await readWaiting()
  const files = new Set((await readdir(opts.out).catch(() => [])).filter((f) => f.endsWith('.mp3')))
  const clips = {}
  let presentBytes = 0
  let presentEst = 0
  /** a file put over an old one by hand (its entry gets the file's own duration): a new manifest stamp */
  let redated = false
  const stale = []
  for (const f of files) {
    const key = f.slice(0, -4)
    const c = all.get(key)
    if (!c) {
      stale.push(f)
      continue
    }
    const bytes = new Uint8Array(await readFile(join(opts.out, f)))
    const scan = scanMp3(bytes)
    if (!scan.ok) {
      await log(`Bỏ file hỏng ${f}: ${scan.error}`)
      continue
    }
    const d = clipDuration(oldClips[key], scan.durationMs)
    if (Number.isFinite(oldClips[key]?.d) && d !== oldClips[key].d) redated = true
    clips[key] = keepEngine(manifestEntry(c, f, d), oldClips[key])
    presentBytes += bytes.length
    presentEst += estimateSeconds(c.text, c.mode)
  }
  if (stale.length) {
    if (opts.prune && !opts.dryRun) {
      for (const f of stale) await unlink(join(opts.out, f)).catch(() => undefined)
      await log(`Đã xóa ${stale.length} clip không còn trong inventory (--prune).`)
    } else {
      await log(`${stale.length} file .mp3 không còn trong inventory (không đưa vào manifest; --prune để xóa).`)
    }
  }

  const optional = app.inventory.OPTIONAL_CLIP_SOURCES ?? []
  for (const x of opts.source ?? []) if (x !== 'all' && !optional.includes(x)) throw new Error(`--source ${x}: không có nhóm này (có: ${optional.join(', ')}, all)`)
  const absent = wanted.filter((c) => !clips[c.key])
  let missing = chooseMissing(absent, optional, opts.source, opts.only)
  if (opts.only) missing = missing.filter((c) => (c.sources ?? [c.source]).some((s) => opts.only.includes(s)))
  if (opts.part) missing = missing.filter((c) => opts.part.includes(c.part))
  if (opts.who?.length) {
    const { CITY_VOICES } = await importApp('/src/core/town/cityVoices.ts')
    missing = filterMissingByWho(missing, opts.who, CITY_VOICES, app.key.normalizeAccent)
    await log(`--who ${opts.who.join(',')}: ${missing.length} clip còn thiếu của họ`)
  }
  if (opts.keys) missing = opts.keys.map((k) => all.get(k))
  if (opts.raw) await readWaiting()
  if (waitingKeys.size) {
    missing = missing.filter((c) => !waitingKeys.has(c.key))
    await log(`${waitingKeys.size} câu đang nằm trong gói chờ cắt (${packsDir}): không tạo lại.`)
  }
  // lines refused again and again in packs (packs/left) are asked for alone (--solo-after)
  let solo = null
  if (opts.bundle >= 2 && opts.soloAfter > 0) {
    const leftDir = join(packsDir, 'left')
    const metas = []
    for (const f of (await readdir(leftDir).catch(() => [])).filter((x) => x.endsWith('.json'))) metas.push(await readJson(join(leftDir, f), null))
    solo = refusedKeys(metas, opts.soloAfter)
    const n = missing.filter((c) => solo.has(c.key)).length
    if (n) await log(`${n} câu bị trả về ≥ ${opts.soloAfter} lần (packs/left): tạo lẻ, mỗi câu một yêu cầu.`)
  }
  missing = playOrder(missing, optional)
  // a study-spots pack is kept only after Whisper heard each piece again, which only --cut-packs does
  if (opts.bundle >= 2 && !opts.raw && missing.some(isSpotClip)) {
    await log(`${missing.filter(isSpotClip).length} câu study-spots: gói của nhóm này chỉ tạo với --raw rồi --cut-packs, lần chạy này bỏ qua.`)
    missing = missing.filter((c) => !isSpotClip(c))
  }
  // With --bundle, --limit caps TTS requests (packs) later; without it, --limit still caps clips.
  if (Number.isFinite(opts.limit) && !(opts.bundle >= 2)) missing = missing.slice(0, opts.limit)

  /** Keys whose .mp3 this run wrote (and still keeps): a pack undone leaves this set too. */
  const writtenNow = new Set()
  const runStamp = new Date().toISOString()
  // one manifest write at a time (workers, the final flush and Ctrl+C may ask together)
  let manifestChain = Promise.resolve()
  const writeManifest = () => {
    manifestChain = manifestChain.catch(() => undefined).then(writeManifestNow)
    return manifestChain
  }
  const writeManifestNow = async () => {
    const sorted = Object.fromEntries(Object.keys(clips).sort().map((k) => [k, clips[k]]))
    await writeJsonAtomic(
      manifestPath,
      {
        version: MANIFEST_VERSION,
        voice: app.key.AUDIO_VOICE,
        styleVersion: app.key.AUDIO_STYLE_VERSION,
        model,
        voiceName,
        format: { codec: 'mp3', kbps: opts.kbps, sampleRate: 24000, channels: 1 },
        // the service worker names the learners' clip cache after it: a new value only when the clips changed
        generatedAt: manifestStamp(old, sorted, writtenNow.size > 0 || redated, runStamp),
        clips: sorted,
      },
      false,
    )
  }

  const wavDir = join(opts.work, 'wav')
  const failedPath = join(opts.work, 'failed.json')
  const failed = await readJson(failedPath, {})
  for (const k of Object.keys(failed)) if (clips[k] || !all.has(k)) delete failed[k]
  let sinceFlush = 0
  let made = 0
  const stats = { requests: 0, rateLimited: 0, serverErrors: 0, invalid: 0 }

  /** Decodes, checks, trims and encodes one clip; saves it on success. Returns null or the problem. */
  const accept = async (clip, inline) => {
    const problem = await saveAudio(app, opts, clip, inline, async (mp3, d, wavBytes) => {
      await writeFileAtomic(join(opts.out, `${clip.key}.mp3`), mp3)
      // the raw clip is kept (not shipped): a later re-encode (bitrate, trim) costs no request
      if (opts.keepWav && !inline.bytes) await writeFileAtomic(join(wavDir, `${clip.key}.wav`), wavBytes)
      clips[clip.key] = manifestEntry(clip, `${clip.key}.mp3`, d)
      writtenNow.add(clip.key)
      delete failed[clip.key]
      made++
      if (++sinceFlush >= MANIFEST_FLUSH_EVERY) {
        sinceFlush = 0
        await writeManifest()
      }
    })
    if (problem) stats.invalid++
    return problem
  }

  /**
   * A pack is all or nothing: removes what this run wrote for `keys` (the .mp3 and its manifest entry; a pack's lines
   * had no clip before, and a cut never keeps a WAV). Returns how many were removed.
   */
  const undoWritten = async (keys) => {
    let n = 0
    for (const k of keys) {
      if (!writtenNow.has(k)) continue
      writtenNow.delete(k)
      delete clips[k]
      await unlink(join(opts.out, `${k}.mp3`)).catch(() => undefined)
      made = Math.max(0, made - 1)
      n++
    }
    if (n) await writeManifest()
    return n
  }

  // clips whose raw WAV was kept by an earlier run: re-encoded without any request
  const keptWav = new Set((await readdir(wavDir).catch(() => [])).filter((f) => f.endsWith('.wav')).map((f) => f.slice(0, -4)))
  // (--keys asks for a new take: its kept WAV is the old one)
  const reusable = opts.keys ? [] : missing.filter((c) => keptWav.has(c.key))

  // ── summary / dry run
  const estSec = missing.reduce((s, c) => s + estimateSeconds(c.text, c.mode), 0)
  const perEstSec = Object.keys(clips).length >= 10 && presentEst > 0 ? presentBytes / presentEst : null
  const estBytes = perEstSec ? Math.round(estSec * perEstSec) : mp3Bytes(estSec, opts.kbps)
  const chars = missing.reduce((n, c) => n + c.text.length, 0)
  await log(
    `Inventory ${all.size} clip (${wanted.length} cần đóng gói${opts.includeBrowserOnly ? '' : `, bỏ ${all.size - wanted.length} browserOnly`}); ` +
      `đã có ${Object.keys(clips).length} (${formatBytes(presentBytes)}); còn tạo ${missing.length} clip, ${chars} ký tự` +
      (reusable.length ? ` (${reusable.length} mã hóa lại từ WAV đã giữ, không gọi API).` : '.'),
  )
  const bundlePacksPreview = opts.bundle >= 2 ? packBundles(missing, opts.bundle, BUNDLE_MAX_CHARS, solo) : null
  const requestCount = bundlePacksPreview
    ? Number.isFinite(opts.limit)
      ? Math.min(bundlePacksPreview.length, opts.limit)
      : bundlePacksPreview.length
    : missing.length
  await log(
    `Ước lượng: ~${formatDuration(estSec)} âm thanh, ~${formatBytes(estBytes)} MP3 ${opts.kbps} kbps` +
      (perEstSec ? ' (theo các clip đã có)' : ' (chưa có clip thật để so)') +
      `; tuần tự ở ${opts.rpm} yêu cầu/phút: ~${formatDuration((requestCount * 60) / opts.rpm)}; ` +
      `batch: ${Math.ceil(missing.length / opts.batchSize)} job × ${opts.batchSize}, Google hẹn ≤ 24 giờ (thường nhanh hơn), nửa giá.` +
      (bundlePacksPreview
        ? ` --bundle ${opts.bundle}: ${bundlePacksPreview.length} gói` +
          (Number.isFinite(opts.limit) ? ` (chạy ${requestCount} gói vì --limit)` : '') +
          `, ~${Math.round(missing.length / Math.max(1, bundlePacksPreview.length))} câu/gói.`
        : ''),
  )
  if (opts.dryRun && !opts.cutPacks) {
    const by = {}
    const byVoice = {}
    for (const c of missing) {
      by[c.source] = (by[c.source] ?? 0) + 1
      const v = c.voice ? `${c.voice}${c.accent ? ` (${c.accent})` : ''}` : voiceName
      byVoice[v] ??= { clips: 0, chars: 0 }
      byVoice[v].clips++
      byVoice[v].chars += c.text.length
    }
    await log(`Còn tạo theo nguồn: ${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ') || 'không có'}`)
    await log(`Còn tạo theo giọng: ${Object.entries(byVoice).map(([k, v]) => `${k} ${v.clips} clip/${v.chars} ký tự`).join(', ') || 'không có'}`)
    // the order the lines would be asked for: each FIRST_VOICES entry's place, then the first lines
    const isVoice = (v, c) => v.voice === c.voice && (v.accent ?? '') === (c.accent ?? '')
    for (const v of FIRST_VOICES) {
      const at = missing.flatMap((c, i) => (isVoice(v, c) ? [i + 1] : []))
      const groups = {}
      for (const i of at) groups[missing[i - 1].source] = (groups[missing[i - 1].source] ?? 0) + 1
      await log(
        `Ưu tiên ${v.voice}${v.accent ? ` (${v.accent.slice(0, 40)}…)` : ''}: ${at.length} câu` +
          (at.length ? ` (#${at[0]}–#${at.at(-1)}; ${Object.entries(groups).map(([k, n]) => `${k} ${n}`).join(', ')})` : ''),
      )
    }
    await log(`Thứ tự tạo, ${Math.min(10, missing.length)} câu đầu:`)
    for (const [i, c] of missing.slice(0, 10).entries()) await log(`  ${i + 1}. ${c.voice ?? voiceName} ${c.source} ${c.ref ?? ''} "${c.text}"`)
    // With --who, report the filtered set (otherwise the group table still lists everybody else's missing clips).
    for (const line of optionalReport(opts.who?.length ? missing : absent, optional, opts.source, opts.rpm)) await log(line)
    return 0
  }

  // ── --cut-packs: cut the whole replies a --raw run saved (no key, no request). The silence splitter first; a pack it
  // refuses goes to a local Whisper (--whisper, on by default) that tells where each line ends (docs/audio.md
  // "Whisper rescue"). --from-left cuts the packs already in packs/left again. --dry-run says what it would do and
  // writes nothing, moves nothing.
  if (opts.cutPacks) {
    const fromDir = opts.fromLeft ? join(packsDir, 'left') : packsDir
    const names = (await readdir(fromDir).catch(() => []))
      .filter((f) => f.endsWith('.json') && (!opts.packs || opts.packs.some((x) => f.includes(x))))
      .sort()
    if (!names.length) {
      await log(`Không có gói nào chờ cắt trong ${fromDir}.`)
      return 0
    }
    const dry = opts.dryRun
    const moveTo = async (sub, base) => {
      if (dry || join(packsDir, sub) === fromDir) return
      await mkdir(join(packsDir, sub), { recursive: true })
      for (const ext of ['.wav', '.json']) await rename(join(fromDir, base + ext), join(packsDir, sub, base + ext)).catch(() => undefined)
    }
    const readPack = async (base) => {
      const wav = parseWav(new Uint8Array(await readFile(join(fromDir, `${base}.wav`)).catch(() => new Uint8Array())))
      if (!wav || wav.bitsPerSample !== 16) return null
      return { samples: toMono(pcm16(wav.data), wav.channels), sampleRate: wav.sampleRate }
    }
    let packsKept = 0
    let packsLeft = 0
    let packsPartial = 0
    let linesMade = 0
    let rescued = 0
    const offHeard = []
    const leave = async (name, base, meta, lines, why) => {
      packsLeft++
      if (!dry) {
        await writeJsonAtomic(join(fromDir, name), { ...meta, why, cutAt: new Date().toISOString() })
        await moveTo('left', base)
      }
      await log(`[cắt] ${base}: để lại ${lines.length} câu — ${why}`)
    }
    /** Write the clips of a pack cut surely (all or nothing), then move it to packs/done. */
    const keep = async (name, base, meta, lines, parts, sampleRate, how, only = null) => {
      if (dry) {
        if (only && lines.some((c, i) => !only.has(i) && !clips[c.key])) packsPartial++
        else packsKept++
        linesMade += lines.filter((c, i) => (!only || only.has(i)) && !clips[c.key]).length
        await log(`[cắt thử] ${base}: sẽ ghi ${only ? `${lines.filter((c, i) => only.has(i) && !clips[c.key]).length}/${lines.length}` : lines.length} câu (${how})`)
        return true
      }
      let problem = null
      const wrote = []
      for (let i = 0; i < lines.length && !problem; i++) {
        if (clips[lines[i].key] || (only && !only.has(i))) continue
        const wavBytes = app.wav.pcmToWav(int16ToBytes(parts[i]), { sampleRate, channels: 1, bitsPerSample: 16 })
        problem = await accept(lines[i], { bytes: wavBytes })
        if (problem) problem = `câu ${i + 1}: ${problem}`
        else wrote.push(lines[i].key)
      }
      if (problem) {
        // all or nothing: the lines of this pack already written go too, so the pack can be spoken again whole
        const undone = await undoWritten(wrote)
        await leave(name, base, meta, lines, `${problem}${undone ? ` (gỡ ${undone} clip đã ghi của gói)` : ''}`)
        return false
      }
      linesMade += wrote.length
      if (only && lines.some((c) => !clips[c.key])) {
        // per line: the doubtful lines are still missing, so the pack stays in packs/left (or goes there), with what was
        // taken from it; a later --raw asks only for the lines still without a clip
        packsPartial++
        const rest = lines.flatMap((c, i) => (clips[c.key] ? [] : [i + 1]))
        await writeJsonAtomic(join(fromDir, name), { ...meta, partial: { cutBy: how, keys: wrote, left: rest, at: new Date().toISOString() } })
        await moveTo('left', base)
        await log(`[cắt] ${base}: ghi ${wrote.length}/${lines.length} câu (${how}), để lại câu ${rest.join(', ')}`)
        return true
      }
      packsKept++
      // a pack cut by Whisper says so; one rescued from packs/left keeps its old reason, for the record
      if (how.startsWith('Whisper') || opts.fromLeft) {
        const { why: leftWhy, ...rest } = meta
        await writeJsonAtomic(join(fromDir, name), { ...rest, cutBy: how, ...(leftWhy ? { leftWhy } : {}), cutAt: new Date().toISOString() })
      }
      await mkdir(join(packsDir, 'done'), { recursive: true })
      for (const ext of ['.wav', '.json']) await rename(join(fromDir, base + ext), join(packsDir, 'done', base + ext)).catch(() => undefined)
      await log(`[cắt] ${base}: ghi ${lines.length} câu (${how})`)
      return true
    }
    /** packs the silence splitter refused, for Whisper: { name, base, meta, lines, why } */
    const unsure = []
    /** packs of study-spots lines: never cut by silence (spot-cut.mjs says why) */
    const spots = []
    for (const name of names) {
      const base = name.slice(0, -'.json'.length)
      const meta = await readJson(join(fromDir, name), null)
      const lines = (meta?.keys ?? []).map((k) => all.get(k))
      if (!lines.length || lines.some((c) => !c)) {
        await leave(name, base, meta, lines, 'gói không khớp inventory hiện tại (câu đã đổi chữ?)')
        continue
      }
      const pcm = await readPack(base)
      if (!pcm) {
        await leave(name, base, meta, lines, 'không đọc được WAV của gói')
        continue
      }
      if (lines.every(isSpotClip)) {
        spots.push({ name, base, meta, lines })
        continue
      }
      const parts = splitBundleSpeech(pcm.samples, pcm.sampleRate, lines.map((c) => c.text), { padMs: BUNDLE_PAD_MS })
      const why =
        parts.why ??
        (parts.length !== lines.length ? `cắt ra ${parts.length} đoạn, cần ${lines.length}` : null) ??
        (bundleLineProblems(lines, parts, pcm.sampleRate, { abruptEnd: packEndsAbruptly(pcm.samples, pcm.sampleRate) }).filter(Boolean).join('; ') || null)
      if (why) unsure.push({ name, base, meta, lines, why })
      else await keep(name, base, meta, lines, parts, pcm.sampleRate, `im lặng, chênh ${parts.plan?.margin?.toFixed(2) ?? '–'}`)
    }
    let heard = null
    if (unsure.length && opts.whisper) {
      await log(`Whisper (${opts.whisperModel}, chạy trên máy này) nghe ${unsure.length} gói bộ cắt theo chỗ lặng không chắc…`)
      const t0 = Date.now()
      try {
        heard = await whisperWords(
          unsure.map((u) => ({ id: u.base, wav: join(fromDir, `${u.base}.wav`) })),
          { model: opts.whisperModel, python: env.WHISPER_PYTHON || undefined, modelsDir: env.WHISPER_MODELS_DIR || undefined },
        )
        await log(`Whisper xong ${heard.size}/${unsure.length} gói trong ${Math.round((Date.now() - t0) / 1000)} giây.`)
      } catch (e) {
        await log(`Không chạy được Whisper, các gói này để lại như cũ: ${e.message}`)
      }
    }
    // a one-line pack of a word or two ("Oh.", "Yay!"): slow for its letters, so what two models hear in it decides
    const lone = unsure.filter((u) => u.lines.length === 1 && isLoneShort(u.lines[0].text) && heard?.get(u.base))
    const loneAgain = lone.filter((u) => !heardExactly(u.lines[0].text, heard.get(u.base)) && !heardMore(u.lines[0].text, heard.get(u.base)))
    let loneSecond = new Map()
    if (loneAgain.length) {
      loneSecond = await whisperWords(
        loneAgain.map((u) => ({ id: u.base, wav: join(fromDir, `${u.base}.wav`) })),
        { model: opts.whisperModel === 'base.en' ? WHISPER_MODEL : 'base.en', python: env.WHISPER_PYTHON || undefined, modelsDir: env.WHISPER_MODELS_DIR || undefined },
      ).catch(() => new Map())
    }
    for (const u of unsure) {
      const words = heard?.get(u.base)
      if (!words) {
        await leave(u.name, u.base, u.meta, u.lines, u.why)
        continue
      }
      const pcm = await readPack(u.base)
      const texts = u.lines.map((c) => c.text)
      const abruptEnd = packEndsAbruptly(pcm.samples, pcm.sampleRate)
      if (lone.includes(u) && !abruptEnd) {
        const { text } = u.lines[0]
        const an = bundleAnalysis(pcm.samples, pcm.sampleRate, texts)
        const cut = splitBundleSpeech(pcm.samples, pcm.sampleRate, texts, { padMs: BUNDLE_PAD_MS })
        const ms = cut.length === 1 ? (cut[0].length / pcm.sampleRate) * 1000 : 0
        // only the too-slow side: a line too fast for its letters is refused below as before
        if (an && ms > 150 * text.length && loneShortOk(text, loudRuns(an), an.frameMs) && heardAlone(text, words, loneSecond.get(u.base))) {
          if (await keep(u.name, u.base, { ...u.meta, why: u.meta.why ?? u.why }, u.lines, cut, pcm.sampleRate, 'Whisper, câu một hai từ nghe đúng chữ')) rescued++
          continue
        }
      }
      // the second voice's phrases and sentences: a lone "gonna" fits neither the pack's pace nor Whisper's spelling. Cut at the clear quiets, each
      // stretch checked by the words heard in it (study-cut.mjs); what does not pass goes the usual way below
      if (u.lines.every(isStudyTalk)) {
        const an = bundleAnalysis(pcm.samples, pcm.sampleRate, texts)
        const place = placeByQuiet(texts, an, words)
        if (place.cuts) {
          const bounds = an.toBounds(place.cuts)
          const pieces = padRegions(pcm.samples, pcm.sampleRate, bounds, BUNDLE_PAD_MS)
          const stats = an.lineStats(bounds)
          // a line Gemini left out has no piece; the abrupt end belongs to whatever line comes last on the tape
          const cut = place.runOf.map((r) => (r < 0 ? null : pieces[r]))
          const wrong = place.runOf.map((r, i) =>
            r < 0
              ? `câu ${i + 1}: không có trên băng`
              : abruptEnd && r === pieces.length - 1
                ? `câu ${i + 1} kết thúc cụt (gói dừng giữa tiếng, không có đuôi lặng)`
                : (bundleLineProblems([u.lines[i]], Object.assign([pieces[r]], { plan: { lines: [stats[r]] } }), pcm.sampleRate, { shortPhrases: true, minMsPerChar: STUDY_MIN_MS_PER_CHAR })[0]?.replace(/^câu 1/, `câu ${i + 1}`) ?? null),
          )
          const doubt = u.lines.flatMap((_, i) => (place.runOf[i] < 0 ? [wrong[i]] : !place.trusted[i] ? [`câu ${i + 1}: nghe "${place.heard[i]}"`] : wrong[i] ? [wrong[i]] : []))
          const sure = new Set(u.lines.flatMap((_, i) => (place.trusted[i] && !wrong[i] ? [i] : [])))
          if (!doubt.length || (opts.perLine && [...sure].some((i) => !clips[u.lines[i].key]))) {
            const how = `Whisper, từng cụm giữa các chỗ lặng rõ${doubt.length ? `; bỏ ${doubt.join('; ')}` : ''}`
            if (await keep(u.name, u.base, { ...u.meta, why: u.meta.why ?? u.why }, u.lines, cut, pcm.sampleRate, how, doubt.length ? sure : null)) rescued++
            continue
          }
        }
      }
      const parts = splitBundleSpeechFromWords(pcm.samples, pcm.sampleRate, texts, words, { padMs: BUNDLE_PAD_MS, partial: opts.perLine })
      const al = parts.plan?.whisper
      // where Whisper heard other words than the line: maybe Gemini read it wrong. Listed, never cut.
      const off = (al?.lines ?? []).flatMap((l, i) => (l.first >= 0 && l.sim < WHISPER_LINE_SIM ? [`câu ${i + 1} "${texts[i]}" → nghe "${l.heard}"`] : []))
      for (const o of off) {
        offHeard.push(`${u.base}: ${o}`)
        await log(`  [Whisper nghe khác chữ] ${u.base}: ${o}`)
      }
      const probs = parts.why ? [] : bundleLineProblems(u.lines, parts, pcm.sampleRate, { abruptEnd })
      const trusted = parts.plan?.trusted
      const unsureLines = trusted ? trusted.flatMap((t, i) => (t ? [] : [i + 1])) : []
      const why = parts.why ?? (unsureLines.length ? `Whisper không chắc câu ${unsureLines.join(', ')}` : null) ?? (probs.filter(Boolean).join('; ') || null)
      // --per-line: the lines Whisper heard surely (and whose break quiets are clear) and in pace are written, the others wait
      const only = new Set(trusted && !parts.why ? u.lines.flatMap((_, i) => (trusted[i] && !probs[i] ? [i] : [])) : [])
      if (why && opts.perLine && only.size) {
        const doubt = u.lines.flatMap((_, i) => (only.has(i) ? [] : [`câu ${i + 1}: ${!trusted[i] ? 'Whisper không chắc' : probs[i]}`]))
        if (await keep(u.name, u.base, { ...u.meta, why: `${u.why} | ${why}`, ...(off.length ? { heardOff: off } : {}) }, u.lines, parts, pcm.sampleRate, `Whisper từng câu, khớp ≥ ${Math.min(...[...only].map((i) => al.lines[i].sim)).toFixed(2)}; bỏ ${doubt.join('; ')}`, only)) rescued++
        continue
      }
      if (why) {
        await leave(u.name, u.base, { ...u.meta, ...(off.length ? { heardOff: off } : {}) }, u.lines, `${u.why} | ${why}`)
        continue
      }
      if (await keep(u.name, u.base, { ...u.meta, why: u.meta.why ?? u.why }, u.lines, parts, pcm.sampleRate, `Whisper, khớp ≥ ${Math.min(...al.lines.map((l) => l.sim)).toFixed(2)}`)) rescued++
    }
    // study-spots: each line where Whisper heard exactly its words between two long quiets, then each piece heard again
    // alone (a second model when the first does not write the line): kept only when it says the line and nothing else
    if (spots.length) {
      const dir = await mkdtemp(join(tmpdir(), 'nna-spots-'))
      const hear = (jobs, model) => whisperWords(jobs, { model, python: env.WHISPER_PYTHON || undefined, modelsDir: env.WHISPER_MODELS_DIR || undefined })
      try {
        if (!opts.whisper) throw new Error('chạy với --no-whisper')
        await log(`Whisper (${opts.whisperModel}) nghe ${spots.length} gói study-spots, rồi nghe lại từng mảnh…`)
        const whole = await hear(spots.map((u) => ({ id: u.base, wav: join(fromDir, `${u.base}.wav`) })), opts.whisperModel)
        const jobs = []
        for (const u of spots) {
          const texts = u.lines.map((c) => c.text)
          const pcm = await readPack(u.base)
          const an = bundleAnalysis(pcm.samples, pcm.sampleRate, texts)
          const runs = an ? loudRuns(an) : []
          u.sampleRate = pcm.sampleRate
          u.places = placeSpots(texts, runs, whole.get(u.base))
          // Gemini stopped in the middle of a sound: the last piece has no tail
          if (packEndsAbruptly(pcm.samples, pcm.sampleRate)) u.places = u.places.map((p) => (p.by && p.to === runs.length ? { why: 'gói dừng giữa tiếng, câu cuối cụt' } : p))
          u.parts = u.places.map((p) => (p.by ? spotPiece(pcm.samples, pcm.sampleRate, an, runs, p, { padMs: BUNDLE_PAD_MS }) : null))
          for (const [i, part] of u.parts.entries()) {
            if (!part || clips[u.lines[i].key]) continue // (a line cut from this pack before is not heard again)
            const wav = join(dir, `${jobs.length}.wav`)
            await writeFileAtomic(wav, app.wav.pcmToWav(int16ToBytes(part), { sampleRate: pcm.sampleRate, channels: 1, bitsPerSample: 16 }))
            jobs.push({ id: `${u.base}#${i}`, wav, text: texts[i] })
          }
        }
        const first = await hear(jobs, opts.whisperModel)
        const again = jobs.filter((j) => !heardExactly(j.text, first.get(j.id)) && !heardMore(j.text, first.get(j.id)))
        const second = await hear(again, opts.whisperModel === 'base.en' ? WHISPER_MODEL : 'base.en')
        const said = (words) => (words ?? []).map((x) => x.w).join(' ')
        for (const u of spots) {
          const off = []
          const doubt = u.places.map((p, i) => {
            if (clips[u.lines[i].key]) return null
            if (!p.by) return p.why
            const id = `${u.base}#${i}`
            if (heardAlone(u.lines[i].text, first.get(id), second.get(id))) return null
            off.push(`câu ${i + 1} "${u.lines[i].text}" → nghe "${[first, second].map((h) => said(h.get(id))).filter(Boolean).join('" / "')}"`)
            return 'nghe lại một mình không ra đúng chữ'
          })
          for (const o of off) {
            offHeard.push(`${u.base}: ${o}`)
            await log(`  [Whisper nghe khác chữ] ${u.base}: ${o}`)
          }
          const why = doubt.flatMap((d, i) => (d ? [`câu ${i + 1} "${u.lines[i].text}": ${d}`] : [])).join('; ')
          const only = new Set(doubt.flatMap((d, i) => (d ? [] : [i])))
          const meta = { ...u.meta, ...(why ? { why } : {}), ...(off.length ? { heardOff: off } : {}) }
          if (why && !(opts.perLine && only.size)) await leave(u.name, u.base, meta, u.lines, why)
          else await keep(u.name, u.base, meta, u.lines, u.parts, u.sampleRate, `Whisper nghe cả gói rồi nghe lại từng câu${why ? `; bỏ ${why}` : ''}`, why ? only : null)
        }
      } catch (e) {
        // nothing is known against these packs: they wait where they are, not counted as refused
        packsLeft += spots.length
        await log(`${spots.length} gói study-spots cần Whisper để cắt, vẫn chờ trong ${fromDir}: ${e.message}`)
      } finally {
        await rm(dir, { recursive: true, force: true }).catch(() => undefined)
      }
    }
    if (!dry) await writeManifest()
    await log(
      `${dry ? 'Cắt thử (không ghi, không dời gì)' : 'Cắt xong'}: ${packsKept} gói giữ (${rescued} nhờ Whisper)${packsPartial ? `, ${packsPartial} gói lấy một phần câu` : ''}, ${packsLeft} gói để lại${offHeard.length ? `, ${offHeard.length} câu Whisper nghe khác chữ (có thể Gemini đọc sai: nghe lại, không cắt)` : ''}; ${dry ? 'sẽ ghi' : 'ghi'} ${linesMade} clip.`,
    )
    return 0
  }

  if (reusable.length) {
    let n = 0
    for (const c of reusable) {
      const problem = await accept(c, { bytes: new Uint8Array(await readFile(join(wavDir, `${c.key}.wav`))) })
      if (problem) await log(`  WAV giữ lại của ${c.key} không dùng được: ${problem}`)
      else n++
    }
    missing = missing.filter((c) => !clips[c.key])
    await log(`Mã hóa lại ${n} clip từ WAV đã giữ (không gọi API).`)
  }
  // a --raw run writes no manifest (a --cut-packs run may be listing clips meanwhile), unless it re-encoded some just now
  const rebuildManifest = async () => {
    if (!opts.raw || writtenNow.size) await writeManifest()
  }
  if (missing.length === 0) {
    await rebuildManifest()
    await log('Không còn clip nào cần tạo.')
    return 0
  }
  // before the key is asked for: a run without one still lists the files it found
  await rebuildManifest()
  if (!apiKey) throw new FatalError('Thiếu GEMINI_API_KEY trong biến môi trường (không bao giờ ghi key vào file).')
  const baseUrl = resolveBaseUrl(env.GEMINI_BASE_URL, g.baseUrl)
  const limiter = createLimiter({ rpm: opts.rpm, concurrency: opts.concurrency })
  /**
   * One HTTP call through the limiter, with RetryInfo-aware waits on 429 and backoff on 5xx / network errors.
   * `retry: false` (a call that is not idempotent: creating a batch job) returns a network error, timeout or 5xx at
   * once as { __error, status, ambiguous: true }: the server may have acted on it. A 429 is always safe to retry.
   */
  const call = async (method, url, body, { retry = true, timeoutMs = REQUEST_TIMEOUT_MS } = {}) => {
    let rate = 0
    let server = 0
    for (;;) {
      const release = await limiter.acquire()
      let res
      let json
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeoutMs)
      try {
        stats.requests++
        res = await fetch(url, {
          method,
          headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: ctrl.signal,
        })
        const text = await res.text()
        try {
          json = text ? JSON.parse(text) : {}
        } catch {
          json = { raw: text.slice(0, 300) }
        }
      } catch (e) {
        res = null
        json = { error: { message: e?.name === 'AbortError' ? 'hết thời gian chờ' : String(e?.message ?? e) } }
      } finally {
        clearTimeout(timer)
        release()
      }
      if (res && res.ok) return json
      const status = res?.status ?? 0
      const msg = redact(json?.error?.message ?? json?.raw ?? '', apiKey)
      if (status === 429 || json?.error?.status === 'RESOURCE_EXHAUSTED') {
        stats.rateLimited++
        if (app.gemini.geminiQuotaIsDaily(quotaIds(json), msg)) throw new DailyQuotaError(`Hết hạn mức trong ngày: ${msg}`)
        if (++rate > MAX_RATE_RETRIES) return { __error: `429 quá nhiều lần: ${msg}`, status }
        const wait = retryAfterMs(res?.headers) ?? retryDelayMs(json) ?? Math.min(60_000, 5_000 * 2 ** (rate - 1))
        await log(`429 (giới hạn mỗi phút), đợi ${(wait / 1000).toFixed(1)} giây rồi thử lại.`)
        limiter.pauseUntil(Date.now() + wait + 250)
        continue
      }
      if (status === 0 || status >= 500) {
        stats.serverErrors++
        if (!retry) return { __error: `lỗi máy chủ/mạng ${status}: ${msg}`, status, ambiguous: true }
        if (++server > MAX_SERVER_RETRIES) return { __error: `lỗi máy chủ/mạng ${status}: ${msg}`, status }
        await sleep(Math.min(30_000, 2_000 * 2 ** (server - 1)))
        continue
      }
      const reasons = (json?.error?.details ?? []).map((d) => d?.reason).filter(Boolean)
      if (status === 401 || status === 403 || reasons.includes('API_KEY_INVALID')) throw new FatalError(`Key bị từ chối (${status}): ${msg}`)
      return { __error: `${status}: ${msg}`, status }
    }
  }

  const ttsUrl = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`
  const requestFor = (clip) => ttsRequestFor(app, model, voiceName, clip)

  /** Sequential: each clip at most twice (a bad clip is asked for again once), then recorded as failed. */
  const sequential = async (list) => {
    await log(`Tạo tuần tự ${list.length} clip (${opts.rpm} yêu cầu/phút, ${opts.concurrency} song song).`)
    const queue = [...list]
    let done = 0
    let halt = false // a fatal error / daily quota in one worker stops the others before their next clip
    const worker = async () => {
      try {
        await work()
      } catch (e) {
        halt = true
        throw e
      }
    }
    const work = async () => {
      for (let clip = queue.shift(); clip && !halt; clip = queue.shift()) {
        let problem = null
        for (let attempt = 1; attempt <= 2; attempt++) {
          const json = await call('POST', ttsUrl, requestFor(clip))
          if (json.__error) {
            problem = json.__error
            if (json.status === 404) throw new FatalError(`Model ${model} không có (404): ${problem}`)
            if (json.status === 400) break // the same request would fail again
            continue
          }
          problem = await accept(clip, firstInline(json))
          if (!problem) break
          await log(`  clip ${clip.key} lần ${attempt}: ${problem}`)
        }
        done++
        if (problem) {
          failed[clip.key] = { text: clip.text, mode: clip.mode, ...voiceFields(clip), source: clip.source, error: problem, at: new Date().toISOString() }
          await log(`[${done}/${list.length}] LỖI ${clip.key}${clip.voice ? ` [${clip.voice}]` : ''} "${clip.text}": ${problem}`)
        } else {
          await log(`[${done}/${list.length}] ok ${clip.key}${clip.voice ? ` [${clip.voice}]` : ''} ${(clips[clip.key].d / 1000).toFixed(1)}s "${clip.text}"`)
        }
      }
    }
    // every worker finishes the clip it is on (paid for) before a fatal error / daily quota is reported
    const settled = await Promise.allSettled(Array.from({ length: Math.min(opts.concurrency, list.length) }, worker))
    const failure = settled.find((s) => s.status === 'rejected')
    if (failure) throw failure.reason
  }

  /**
   * Owner asked (2026-12-03): on a lệch cut, STOP and leave listen files — do not burn more RPD until they OK.
   * Writes <work>/bundle-halt.wav (whole pack) + halt-1.wav… (each cut the splitter made) + bundle-halt.json.
   * Owner must hear the CUTS (not only the joined take) to judge truncation / wrong boundaries.
   */
  const haltPack = async (pack, why, samples, sampleRate, cuts) => {
    const wavPath = join(opts.work, 'bundle-halt.wav')
    const jsonPath = join(opts.work, 'bundle-halt.json')
    /** @type {{ file: string, ms: number, text: string, key?: string }[]} */
    const cutMeta = []
    if (samples && sampleRate) {
      const wavBytes = app.wav.pcmToWav(int16ToBytes(samples), {
        sampleRate,
        channels: 1,
        bitsPerSample: 16,
      })
      await writeFileAtomic(wavPath, wavBytes)
      // a refused split still leaves its best guess (`.guess`), so the owner can hear where it would have cut
      const pieces =
        Array.isArray(cuts) && cuts.length
          ? cuts
          : cuts?.guess?.length
            ? cuts.guess
            : splitBundleSpeech(
              samples,
              sampleRate,
              pack.map((c) => c.text),
              { padMs: BUNDLE_PAD_MS },
            )
      for (let i = 0; i < pieces.length; i++) {
        const file = `halt-${i + 1}.wav`
        const ms = Math.round((pieces[i].length / sampleRate) * 1000)
        await writeFileAtomic(
          join(opts.work, file),
          app.wav.pcmToWav(int16ToBytes(pieces[i]), { sampleRate, channels: 1, bitsPerSample: 16 }),
        )
        cutMeta.push({
          file,
          ms,
          text: pack[i]?.text ?? `(đoạn thừa ${i + 1})`,
          key: pack[i]?.key,
        })
      }
    }
    await writeJsonAtomic(jsonPath, {
      at: new Date().toISOString(),
      why,
      voice: pack[0]?.voice || voiceName,
      parts: pack.map((c) => ({ key: c.key, text: c.text, mode: c.mode, source: c.source })),
      cuts: cutMeta,
      listen: samples && sampleRate ? 'bundle-halt.wav' : null,
      next:
        'Nghe từng halt-N.wav (cắt thật), không chỉ bundle-halt.wav; nếu OK cắt/sửa, bảo agent chạy tiếp (--no-halt-on-pack-fail hoặc chỉnh --bundle).',
    })
    await log(
      `DỪNG bundle: ${why}. Đã ghi ${jsonPath}` +
        (samples && sampleRate
          ? ` + ${wavPath} + ${cutMeta.length} cắt halt-N.wav — nghe TỪNG CẮT rồi bảo tiếp, đừng gen thêm.`
          : ' (không có WAV).'),
    )
    throw new BundleHaltError(`Bundle lệch — chờ owner nghe: ${why}`, { why, pack, wavPath, jsonPath })
  }

  /**
   * With --bundle, TTS requests this run may still send (--limit): packs, the halves of a refused pack and a fallback's
   * one-by-one lines all count; what does not fit waits for the next run.
   */
  let budget = opts.bundle >= 2 && Number.isFinite(opts.limit) ? opts.limit : Infinity

  /** When halt is off: fall back that pack's lines now (still inside today's RPD), never queue more dead packs first. */
  const fallbackPack = async (pack, done, packsLen, why) => {
    if (!opts.fallback) return pack
    // one request a line, within what --limit leaves; the rest wait for the next run
    const retry = pack.filter((c) => !clips[c.key]).slice(0, Math.max(0, budget))
    budget -= retry.length
    await log(
      `[${done}/${packsLen}] gói bỏ (${pack.length} câu): ${why} → fallback ngay ${retry.length} clip từng cái` +
        (retry.length < pack.length ? ` (--limit: ${pack.length - retry.length} để lần sau).` : '.'),
    )
    if (retry.length) await sequential(retry)
    return null
  }

  /**
   * Lines nothing wrong was shipped for (a split refused as unsure, a pack with a line out of pace): with the bundle
   * default (halt on), they are left for the next run, where they are packed with other lines; no stop, no one-by-one
   * request (owner 2026-12-04: the stops came every few dozen clips and the cuts themselves were right).
   * With --no-halt-on-pack-fail they fall back one by one as before.
   */
  const skipOrFallback = async (lines, done, packsLen, why) => {
    if (!opts.haltOnPackFail) return fallbackPack(lines, done, packsLen, why)
    await log(`[${done}/${packsLen}] để lần sau ${lines.length} câu: ${why} (không ghi clip nào sai, không dừng).`)
    return null
  }

  const onPackFail = async (pack, done, packsLen, why, samples, sampleRate, cuts) => {
    if (opts.haltOnPackFail) {
      await haltPack(pack, why, samples, sampleRate, cuts)
    }
    return fallbackPack(pack, done, packsLen, why)
  }

  const bundled = async (packs) => {
    await log(
      `Tạo gộp ${packs.length} gói (≤${opts.bundle} câu/gói, ${opts.rpm} yêu cầu/phút): cắt silence + kiểm ms/ký tự` +
        (opts.haltOnPackFail ? '; gói lệch → DỪNG chờ owner nghe.' : opts.fallback ? '; gói lệch → fallback ngay.' : '.') ,
    )
    const bad = []
    let done = 0
    // a pack whose split was refused comes back once as two halves (halves are never halved again)
    const queue = packs.map((p) => ({ pack: p, half: false }))
    let total = packs.length
    while (queue.length) {
      if (budget <= 0) {
        const lines = queue.reduce((n, q) => n + q.pack.length, 0)
        await log(`--limit ${opts.limit} yêu cầu đã dùng hết: để lần sau ${queue.length} gói (${lines} câu).`)
        break
      }
      const { pack, half } = queue.shift()
      done++
      budget--
      if (pack.length === 1 && !opts.raw) {
        await sequential(pack)
        continue
      }
      const req = bundleRequest(pack)
      const body = ttsRequestFor(app, model, voiceName, { ...pack[0], text: req.text, style: req.style })
      const json = await call('POST', ttsUrl, body)
      if (json.__error) {
        if (json.status === 404) throw new FatalError(`Model ${model} không có (404): ${json.__error}`)
        // API / quota errors: don't sequential-fallback (would just hit the same wall); surface as bad.
        if (json.status === 429 || /quota|rate limit/i.test(String(json.__error))) {
          await log(`[${done}/${total}] gói LỖI API (${pack.length} câu, ${pack[0].voice || voiceName}): ${json.__error}`)
          bad.push(pack)
          continue
        }
        const left = await onPackFail(pack, done, total, `LỖI API: ${json.__error}`, null, null)
        if (left) bad.push(left)
        continue
      }
      const inline = firstInline(json)
      const decoded = decodeInlinePcm(app, inline)
      if (decoded.error) {
        const left = await onPackFail(pack, done, total, `decode lỗi: ${decoded.error}`, null, null)
        if (left) bad.push(left)
        continue
      }
      if (opts.raw) {
        // only speak: the whole reply waits in <work>/packs for --cut-packs (the .json last, so a pack is never seen
        // half written)
        await mkdir(packsDir, { recursive: true })
        const base = `${new Date().toISOString().replace(/[:.]/g, '-')}-${pack[0].voice || voiceName}-${done}`
        await writeFileAtomic(
          join(packsDir, `${base}.wav`),
          app.wav.pcmToWav(int16ToBytes(decoded.samples), { sampleRate: decoded.sampleRate, channels: 1, bitsPerSample: 16 }),
        )
        await writeJsonAtomic(join(packsDir, `${base}.json`), {
          at: new Date().toISOString(),
          voice: pack[0].voice || voiceName,
          keys: pack.map((c) => c.key),
          texts: pack.map((c) => c.text),
        })
        await log(`[${done}/${total}] lưu gói ${pack.length} câu → packs/${base} (chờ cắt)`)
        continue
      }
      // Gemini leaves 0.5–2 s between sentences and a pause inside a sentence can be as long: the boundaries are
      // chosen together and the split is refused when it could go two ways (audio-lib planBundleSplit).
      const parts = splitBundleSpeech(
        decoded.samples,
        decoded.sampleRate,
        pack.map((c) => c.text),
        { padMs: BUNDLE_PAD_MS },
      )
      if (parts.why) {
        stats.invalid++
        // a refused split shipped nothing wrong: no halt. Try the lines again as two smaller packs (fewer, so
        // usually longer and clearer quiets between them), once; a refused half goes one by one.
        if (!half && pack.length >= 4) {
          // the halves go first, each one request of --limit's; a half that does not fit waits for the next run
          const mid = Math.ceil(pack.length / 2)
          queue.unshift({ pack: pack.slice(0, mid), half: true }, { pack: pack.slice(mid), half: true })
          total += 2
          await log(`[${done}/${total}] gói ${pack.length} câu không cắt chắc được (${parts.why}) → thử lại thành 2 gói ${mid} + ${pack.length - mid} câu.`)
          continue
        }
        const left = await skipOrFallback(pack, done, total, `${pack.length} câu — ${parts.why}`)
        if (left) bad.push(left)
        continue
      }
      if (parts.length !== pack.length) {
        stats.invalid++
        const left = await onPackFail(pack, done, total, `${parts.length} đoạn / ${pack.length} câu`, decoded.samples, decoded.sampleRate, parts)
        if (left) bad.push(left)
        continue
      }
      // a line out of pace casts doubt on its neighbours' boundaries too: the whole pack waits for the next run
      const problems = bundleLineProblems(pack, parts, decoded.sampleRate, { abruptEnd: packEndsAbruptly(decoded.samples, decoded.sampleRate) })
      if (problems.some(Boolean)) {
        stats.invalid++
        const left = await skipOrFallback(pack, done, total, problems.filter(Boolean).join('; '))
        if (left) bad.push(left)
        continue
      }
      let packOk = true
      for (let i = 0; i < pack.length; i++) {
        const clip = pack[i]
        const wavBytes = app.wav.pcmToWav(int16ToBytes(parts[i]), {
          sampleRate: decoded.sampleRate,
          channels: 1,
          bitsPerSample: 16,
        })
        const problem = await accept(clip, { bytes: wavBytes })
        if (problem) {
          packOk = false
          // all or nothing: the lines of this pack already written this attempt go too (file and manifest entry),
          // else the next run, which lists the clips from the files, would ship them
          const undone = await undoWritten(pack.slice(0, i).map((c) => c.key))
          await log(`  cắt ${i + 1}/${pack.length} ${clip.key}: ${problem}${undone ? ` (gỡ ${undone} clip đã ghi của gói)` : ''}`)
          const left = await onPackFail(
            pack,
            done,
            total,
            `accept fail câu ${i + 1}: ${problem}`,
            decoded.samples,
            decoded.sampleRate,
            parts,
          )
          if (left) bad.push(left)
          break
        }
      }
      if (packOk) {
        const keys = pack.map((c) => c.key).join(',')
        await log(
          `[${done}/${total}] ok gói ${pack.length} câu [${pack[0].voice || voiceName}] ${keys.slice(0, 80)}${keys.length > 80 ? '…' : ''}`,
        )
      }
    }
    return bad
  }

  /**
   * Batch API: submit jobs of --batch-size, remember them, poll, collect. Returns { retry, waiting }: `retry` = clips
   * worth one direct (full-price) request now (a readable job returned them with an error or bad audio, or no job
   * could be created for them); `waiting` = clips in jobs still pending, unreadable or of unknown fate, which the next
   * run collects (never paid for again).
   */
  const batch = async (list) => {
    const statePath = join(opts.work, 'batches.json')
    const state = await readJson(statePath, { jobs: [] })
    if (!Array.isArray(state.jobs)) state.jobs = []
    const saveState = () => writeJsonAtomic(statePath, state)
    const retryKeys = new Set()
    /** Jobs that finished but whose results this run could not read: left for the next run. */
    const stuck = new Set()

    /** GET /batches, every page (bounded): null when the list cannot be read. */
    const listJobs = async () => {
      const out = []
      let token = ''
      for (let page = 0; page < LIST_MAX_PAGES; page++) {
        const res = await call('GET', `${baseUrl}/batches?pageSize=100${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`)
        if (res.__error) return null
        const items = res.operations ?? res.batches ?? []
        if (Array.isArray(items)) out.push(...items)
        token = typeof res.nextPageToken === 'string' ? res.nextPageToken : ''
        if (!token) break
      }
      return out
    }
    /** Fills in the name of a job whose create call got no clear answer, by its display name. */
    const adopt = async (job) => {
      const all = await listJobs()
      if (!all) return 'unknown'
      const hit = all.find((op) => batchDisplayName(op) === job.displayName)
      if (!hit || typeof hit.name !== 'string') return 'absent'
      job.name = hit.name
      delete job.submitting
      job.state = batchState(hit) || job.state
      await saveState()
      await log(`Tìm thấy batch job ${hit.name} (${job.displayName}) đã được tạo: lấy kết quả, không gửi lại.`)
      return 'found'
    }

    // jobs whose create call was cut short (Ctrl+C, timeout, 5xx) in an earlier run
    for (const job of state.jobs.filter((j) => j.submitting && !j.collected)) {
      const r = await adopt(job)
      if (r === 'absent') {
        state.jobs = state.jobs.filter((j) => j !== job)
        await saveState()
        await log(`Batch ${job.displayName} chưa từng được tạo: gửi lại các clip của nó.`)
      } else if (r === 'unknown') {
        await log(`Chưa kiểm tra được batch ${job.displayName} (không đọc được danh sách batch): để lần chạy sau, không gửi lại.`)
      }
    }

    const pending = new Set(state.jobs.filter((j) => !j.collected).flatMap((j) => j.clips.map((c) => c.key)))
    // --collect-only: only fetch the results of jobs already sent (already paid for); send nothing new
    const toSubmit = opts.collectOnly ? [] : list.filter((c) => !pending.has(c.key))
    if (pending.size) await log(`Còn ${state.jobs.filter((j) => !j.collected).length} batch job đã gửi trước đó: lấy kết quả, không gửi lại.`)
    if (opts.collectOnly) await log('--collect-only: không gửi batch mới, chỉ lấy kết quả các batch đã gửi.')
    const createUrl = `${baseUrl}/models/${encodeURIComponent(model)}:batchGenerateContent`
    for (let i = 0; i < toSubmit.length; i += opts.batchSize) {
      const part = toSubmit.slice(i, i + opts.batchSize)
      const displayName = `nna-audio-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${i / opts.batchSize}`
      // recorded BEFORE the call: a run cut short during it finds the job again by this name
      const job = { name: null, displayName, submitting: true, createdAt: new Date().toISOString(), state: 'SUBMITTING', collected: false, clips: part.map((c) => ({ key: c.key, text: c.text, mode: c.mode, ...voiceFields(c) })) }
      state.jobs.push(job)
      await saveState()
      const body = {
        batch: {
          display_name: displayName,
          input_config: { requests: { requests: part.map((c) => ({ request: requestFor(c), metadata: { key: c.key } })) } },
        },
      }
      const res = await call('POST', createUrl, body, { retry: false })
      if (!res.__error && typeof res.name === 'string') {
        job.name = res.name
        delete job.submitting
        job.state = batchState(res) || 'PENDING'
        await saveState()
        await log(`Đã gửi batch job ${res.name} (${part.length} clip).`)
        continue
      }
      if (res.ambiguous) {
        // the job may exist (and be billed): never resubmit blindly
        const r = await adopt(job)
        if (r === 'found') continue
        if (r === 'absent') {
          state.jobs = state.jobs.filter((j) => j !== job)
          await saveState()
          await log(`Tạo batch job không rõ kết quả (${res.__error}) và không thấy job nào tên ${displayName}: dừng gửi, chạy lại sau.`)
        } else {
          await log(
            `Tạo batch job không rõ kết quả (${res.__error}). Đã ghi ${displayName} vào batches.json; lần chạy sau sẽ tìm lại, không gửi lại. ` +
              'Có thể kiểm tra danh sách batch trong AI Studio.',
          )
        }
        break
      }
      // a clear refusal (4xx, or no job name): nothing was created
      state.jobs = state.jobs.filter((j) => j !== job)
      await saveState()
      await log(`Không tạo được batch job (${res.__error ?? 'không có name'}): các clip còn lại tạo từng cái${opts.fallback ? '' : ' (--no-fallback: bỏ qua)'}.`)
      for (const c of toSubmit.slice(i)) retryKeys.add(c.key)
      break
    }

    const deadline = Date.now() + opts.maxWaitHours * 3600_000
    for (;;) {
      const open = state.jobs.filter((j) => !j.collected && j.name && !stuck.has(j.name))
      if (open.length === 0) break
      for (const job of open) {
        const op = await call('GET', `${baseUrl}/${job.name}`, undefined, { timeoutMs: POLL_TIMEOUT_MS })
        if (op.__error) {
          await log(`Không đọc được ${job.name}: ${op.__error}`)
          if (op.status === 404) {
            job.collected = true
            job.state = 'NOT_FOUND'
            await saveState()
          }
          continue
        }
        const st = batchState(op)
        if (st !== job.state) await log(`${job.name}: ${st || '?'}`)
        job.state = st
        if (/SUCCEEDED$/.test(st)) {
          let entries = inlinedResponses(op)
          if (!entries) {
            const file = responsesFile(op)
            entries = file ? await downloadResults(baseUrl, file, apiKey) : null
          }
          const jobKeys = new Set(job.clips.map((c) => c.key))
          const keyOf = (e, i) => e?.metadata?.key ?? e?.key ?? job.clips[i]?.key
          if (!entries || !entries.some((e, i) => jobKeys.has(keyOf(e, i)))) {
            // finished and paid for, but nothing readable: keep it for the next run (fix the parser, run again)
            stuck.add(job.name)
            await saveState()
            await log(
              `${job.name} xong nhưng không đọc được kết quả (khóa: ${describeShape(op)}). Job vẫn ở batches.json; ` +
                'lần chạy sau lấy lại, không tạo lại các clip này.',
            )
            continue
          }
          let ok = 0
          for (let i = 0; i < entries.length; i++) {
            const e = entries[i]
            const key = keyOf(e, i)
            const clip = all.get(key)
            if (!clip || clips[key]) continue
            if (e?.error || !e?.response) {
              retryKeys.add(key)
              await log(`  ${job.name} ${key}: ${redact(e?.error?.message ?? 'không có response', apiKey)}`)
              continue
            }
            const problem = await accept(clip, firstInline(e.response))
            if (problem) {
              retryKeys.add(key)
              await log(`  ${job.name} ${key}: ${problem}`)
            } else ok++
          }
          // a clip of the job missing from its results counts like a per-request error
          for (const k of jobKeys) if (!clips[k] && all.has(k)) retryKeys.add(k)
          job.collected = true
          job.collectedAt = new Date().toISOString()
          await saveState()
          await writeManifest()
          await log(`${job.name}: lấy được ${ok}/${job.clips.length} clip.`)
        } else if (/(FAILED|CANCELLED|EXPIRED)$/.test(st) || op.error) {
          job.collected = true
          await saveState()
          await log(`${job.name} kết thúc không thành công (${st || redact(op.error?.message ?? '', apiKey)}): lần chạy sau gửi lại các clip này theo batch.`)
        }
      }
      if (state.jobs.every((j) => j.collected || !j.name || stuck.has(j.name))) break
      if (Date.now() > deadline) {
        await log(`Đã chờ quá ${opts.maxWaitHours} giờ; chạy lại lệnh này sau để lấy kết quả (các job vẫn được nhớ, không gửi lại).`)
        break
      }
      await sleep(opts.pollSec * 1000)
    }
    const waitingKeys = new Set(state.jobs.filter((j) => !j.collected).flatMap((j) => j.clips.map((c) => c.key)))
    return {
      retry: list.filter((c) => !clips[c.key] && retryKeys.has(c.key) && !waitingKeys.has(c.key)),
      waiting: list.filter((c) => !clips[c.key] && waitingKeys.has(c.key)).length,
    }
  }

  let stopping = false
  const onSigint = () => {
    if (stopping) process.exit(130)
    stopping = true
    void (async () => {
      await restoreReplaced().catch(() => undefined)
      if (!opts.raw) await writeManifest().catch(() => undefined)
      await writeJsonAtomic(failedPath, failed).catch(() => undefined)
      await log(opts.raw ? 'Dừng (Ctrl+C). Các gói đã lưu vẫn còn; chạy lại để tiếp tục.' : 'Dừng (Ctrl+C). Manifest đã lưu; chạy lại để tiếp tục.')
      process.exit(130)
    })()
  }
  process.on('SIGINT', onSigint)

  let code = 0
  let waiting = 0
  try {
    if (opts.keys) {
      replaced = await moveReplaced(opts, oldClips, log)
      for (const [k, r] of replaced) if (r.moved.some((m) => m.from.endsWith('.mp3'))) delete clips[k]
      await writeManifest()
    }
    if (opts.bundle >= 2) {
      // --limit caps requests inside bundled() (halves and fallbacks count too), not the packs listed here
      const bad = await bundled(packBundles(missing, opts.bundle, BUNDLE_MAX_CHARS, solo))
      // Fallback already ran per pack inside bundled(); anything left is --no-fallback or a hard API wall.
      for (const c of bad.flat()) {
        if (clips[c.key]) continue
        failed[c.key] ??= {
          text: c.text,
          mode: c.mode,
          ...voiceFields(c),
          source: c.source,
          error: 'gói bundle không cắt/kiểm được',
          at: new Date().toISOString(),
        }
      }
    } else if (opts.mode === 'batch') {
      const { retry, waiting: w } = await batch(missing)
      waiting = w
      if (waiting) await log(`${waiting} clip đang chờ batch job (chưa xong hoặc chưa đọc được kết quả): chạy lại lệnh này sau để lấy, không trả tiền lại.`)
      if (retry.length && opts.fallback) {
        await log(`${retry.length} clip batch trả về lỗi: thử lại từng cái (giá thường, mỗi clip tối đa 2 lần).`)
        await sequential(retry)
      } else if (retry.length) {
        for (const c of retry) failed[c.key] ??= { text: c.text, mode: c.mode, ...voiceFields(c), source: c.source, error: 'batch không trả về clip hợp lệ', at: new Date().toISOString() }
      }
    } else {
      await sequential(missing)
    }
  } catch (e) {
    if (e instanceof DailyQuotaError) {
      await log(`${e.message}. Chạy lại vào ngày mai: các clip đã tạo được giữ lại.`)
      code = 2
    } else if (e instanceof BundleHaltError) {
      code = 5
    } else if (e instanceof FatalError) {
      await log(`Dừng: ${e.message}`)
      code = 1
    } else {
      throw e
    }
  } finally {
    process.off('SIGINT', onSigint)
    await restoreReplaced()
    if (!opts.raw) await writeManifest()
    await writeJsonAtomic(failedPath, failed)
  }
  const nFailed = missing.filter((c) => !clips[c.key] || notRemade.has(c.key)).length
  const total = Object.values(clips).length
  await log(
    `Xong: tạo ${made} clip; manifest có ${total}/${wanted.length}; lỗi ${nFailed}. ` +
      `Yêu cầu ${stats.requests}, 429 ${stats.rateLimited}, lỗi máy chủ ${stats.serverErrors}, clip không đạt ${stats.invalid}.`,
  )
  if (code === 0 && nFailed > waiting) code = 3
  else if (code === 0 && waiting > 0) code = 4
  return code
}

// ───────────────────────────────────────────── voices

/** { voice, accent } of a clip with a speaker of its own ("Thị trấn"), for audioKey; undefined = the default voice. */
export function clipVoiceOf(clip) {
  return clip.voice ? { voice: clip.voice, accent: clip.accent } : undefined
}

/** The voice fields to keep with a clip in batches.json / failed.json (none for the default voice). */
function voiceFields(clip) {
  return clip.voice ? { voice: clip.voice, ...(clip.accent ? { accent: clip.accent } : {}) } : {}
}

/** Manifest entry of a clip: { f, d, src }, plus v (the speaker's Gemini voice) for a clip with one (the app ignores it). */
function manifestEntry(clip, f, d) {
  return clip.voice ? { f, d, src: clip.source, v: clip.voice } : { f, d, src: clip.source }
}

/**
 * A rebuilt entry keeps the engine mark of the old one (`eng: 'kokoro'`, written by generate-kokoro-westbay.mjs: the
 * app names that voice by it). A clip this script makes is Gemini and has none.
 */
export function keepEngine(entry, oldEntry) {
  const eng = oldEntry && typeof oldEntry === 'object' ? oldEntry.eng : undefined
  return typeof eng === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(eng) ? { ...entry, eng } : entry
}

/** A listed duration and its file's differ by a few frames at most (measured 2026-12-23 on 35,223 clips: ≤ 75 ms). */
const SAME_TAKE_MS = 100

/**
 * The duration to list for a clip file already there: the old entry's while it fits the file, else the file's own. The
 * app asks for `<key>.mp3?v=<d>` (audioManifest.clipUrl), so another take under the old duration would keep the old URL
 * and every cached copy of the old take.
 */
function clipDuration(oldEntry, fileMs) {
  return Number.isFinite(oldEntry?.d) && Math.abs(fileMs - oldEntry.d) <= SAME_TAKE_MS ? oldEntry.d : fileMs
}

/** "key=file" of every clip, sorted: what a learner's clip cache holds. */
function clipSet(clips) {
  const fileOf = (e) => (typeof e === 'string' ? e : e && typeof e === 'object' ? e.f : undefined)
  return Object.keys(clips ?? {})
    .sort()
    .map((k) => `${k}=${fileOf(clips[k]) ?? ''}`)
    .join('\n')
}

/**
 * `generatedAt` of a manifest written now: the old one unless the clips changed (a file written this run, or another
 * set of keys / files). public/sw.js names the clip cache after it, so a new value drops every learner's cached clips.
 */
export function manifestStamp(oldManifest, clips, wroteFiles, now) {
  const prev = oldManifest && typeof oldManifest === 'object' ? oldManifest.generatedAt : undefined
  if (typeof prev !== 'string' || !prev || wroteFiles) return now
  const oldClips = oldManifest.clips && typeof oldManifest.clips === 'object' ? oldManifest.clips : {}
  return clipSet(oldClips) === clipSet(clips) ? prev : now
}

/**
 * An inventory clip ready for generation: its voice checked against the Gemini prebuilt voices (an unknown name would
 * fail every request, so it stops the run before any is sent) and written as Gemini spells it, its accent normalised,
 * its style the one the app sends for that mode and accent (audioInventory.clipStyle).
 */
export function clipWithVoice(app, c) {
  const out = { ...c }
  delete out.voice
  delete out.accent
  if (c.voice) {
    const known = app.defaults.GEMINI_VOICES.find((v) => v.toLowerCase() === String(c.voice).trim().toLowerCase())
    if (!known) throw new Error(`Giọng "${c.voice}" của clip ${c.key} không phải giọng Gemini có sẵn (src/core/ai/defaults.ts GEMINI_VOICES)`)
    const accent = app.key.normalizeAccent(c.accent)
    if (!app.key.isDefaultClipVoice({ voice: known, accent })) {
      out.voice = known
      if (accent) out.accent = accent
    }
  }
  out.style = app.inventory.clipStyle(c.mode, out.accent)
  return out
}

/** The generateContent body for one clip: its own voice (else `defaultVoice`, Kore) and its style (accent included). */
export function ttsRequestFor(app, model, defaultVoice, clip) {
  return app.gemini.buildGeminiTtsBody(model, clip.voice || defaultVoice, { text: clip.text, style: clip.style })
}

/** PCM bytes (little-endian) from mono Int16 samples. */
export function int16ToBytes(samples) {
  const out = new Uint8Array(samples.length * 2)
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i]
    out[i * 2] = v & 0xff
    out[i * 2 + 1] = (v >> 8) & 0xff
  }
  return out
}

/** Decode one Gemini inline audio (or { bytes } WAV) to mono Int16 + sampleRate, or { error }. */
export function decodeInlinePcm(app, inline) {
  if (!inline || inline.error) return { error: inline?.error ?? 'không có âm thanh' }
  let bytes = inline.bytes
  if (!bytes) {
    try {
      bytes = app.wav.base64ToBytes(inline.data)
    } catch {
      return { error: 'base64 hỏng' }
    }
  }
  let fmt
  let data
  if (app.wav.isWav(bytes)) {
    const w = parseWav(bytes)
    if (!w || w.format !== 1) return { error: 'WAV không đọc được' }
    fmt = { sampleRate: w.sampleRate, channels: w.channels, bitsPerSample: w.bitsPerSample }
    data = w.data
  } else {
    fmt = app.wav.parsePcmMime(inline.mimeType)
    data = bytes
  }
  if (fmt.bitsPerSample !== 16) return { error: `PCM ${fmt.bitsPerSample}-bit chưa hỗ trợ` }
  if (fmt.sampleRate > 24000 || fmt.sampleRate < 8000) return { error: `sample rate ${fmt.sampleRate} ngoài 8–24 kHz` }
  return { samples: toMono(pcm16(data), fmt.channels), sampleRate: fmt.sampleRate }
}

/**
 * Why a silence-split of a bundled reply cannot be kept (wrong count, ms/char out of range, or a line faster than
 * the shipped clips: BUNDLE_MIN_MS_PER_CHAR), or null. Cuts are measured with their pad (BUNDLE_PAD_MS).
 */
export function checkBundleCuts(clips, parts, sampleRate) {
  if (parts.length !== clips.length) return `cắt ra ${parts.length} đoạn, cần ${clips.length}`
  return bundleLineProblems(clips, parts, sampleRate).find(Boolean) ?? null
}

/**
 * Per line of a confidently split pack: why that one cut cannot be kept (pace / length), or null. A breath or sigh the
 * splitter gave the line (`parts.plan.lines[i].breathMs`) is not words: it does not count in the line's pace, so a sigh
 * neither makes a line "too slow" nor hides a rushed one.
 */
export function bundleLineProblems(clips, parts, sampleRate, { abruptEnd = false, shortPhrases = false, minMsPerChar = BUNDLE_MIN_MS_PER_CHAR } = {}) {
  return clips.map((clip, i) => {
    // the pack's own last line, when Gemini stopped in the middle of a sound (the owner heard Max's S8 cut short): left
    if (abruptEnd && i === clips.length - 1) return `câu ${i + 1} kết thúc cụt (gói dừng giữa tiếng, không có đuôi lặng)`
    const ms = Math.round((parts[i].length / sampleRate) * 1000) - (parts.plan?.lines?.[i]?.breathMs ?? 0)
    // a phrase of a word or two is long for its letters, the more so with the pad of both ends ("cuz": 180 ms each)
    const shortOk = shortPhrases && ms >= minMsPerChar * clip.text.length && shortPaceOk(ms - 2 * BUNDLE_PAD_MS, clip.text)
    if (!shortOk && !msPerCharOk(ms, clip.text)) return `câu ${i + 1} ${ms} ms / ${clip.text.length} ký tự (ngoài 35–150 ms/ký tự)`
    const minMs = Math.round(minMsPerChar * clip.text.length)
    if (ms < minMs) return `câu ${i + 1} quá nhanh (${ms} ms < ${minMs} ms, nhanh hơn clip đã ship)`
    return null
  })
}

/**
 * --keys (not a dry run): moves each chosen clip's .mp3 (and its kept WAV, which a later run would otherwise re-encode
 * instead of asking) to <work>/replaced/<key>.<time>.mp3|.wav: renamed, never deleted (owner: old clips are kept, a voice
 * may be rolled back). run() has checked the key and base URL first: a run that cannot ask for anything moves nothing.
 * Returns key → { moved: [{ from, to }], entry: the old manifest entry }.
 */
async function moveReplaced(opts, oldClips, log) {
  const out = new Map()
  const dir = join(opts.work, 'replaced')
  await mkdir(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  for (const k of opts.keys) {
    const moved = []
    for (const [from, ext] of [[join(opts.out, `${k}.mp3`), 'mp3'], [join(opts.work, 'wav', `${k}.wav`), 'wav']]) {
      const to = join(dir, `${k}.${stamp}.${ext}`)
      if (await rename(from, to).then(() => true, () => false)) moved.push({ from, to })
    }
    out.set(k, { moved, entry: oldClips[k] ?? null })
    await log(`--keys: ${k} ${moved.length ? `dời ${moved.map((m) => m.to).join(', ')}` : 'chưa có file, tạo mới'}; tạo lại một mình.`)
  }
  return out
}

// ───────────────────────────────────────────── responses

/** { data, mimeType } of the first audio part of a GenerateContentResponse, or a reason it has none. */
export function firstInline(res) {
  const cand = res?.candidates?.[0]
  const part = cand?.content?.parts?.find((p) => p?.inlineData?.data)
  if (part) return { data: part.inlineData.data, mimeType: part.inlineData.mimeType }
  const why = res?.promptFeedback?.blockReason ? `bị chặn (${res.promptFeedback.blockReason})` : `không có âm thanh (finishReason=${cand?.finishReason ?? '?'})`
  return { error: why }
}

/** Batch state wherever the API puts it (Operation.metadata.state, or the batch itself). */
export function batchState(op) {
  return String(op?.metadata?.state ?? op?.state ?? op?.batch?.state ?? op?.response?.state ?? '')
}

/** The inline responses of a finished batch, wherever the API puts them; null when there are none. */
export function inlinedResponses(op) {
  const candidates = [
    op?.response?.inlinedResponses?.inlinedResponses,
    op?.response?.inlinedResponses,
    op?.response?.output?.inlinedResponses?.inlinedResponses,
    op?.metadata?.output?.inlinedResponses?.inlinedResponses,
    op?.output?.inlinedResponses?.inlinedResponses,
    op?.dest?.inlinedResponses?.inlinedResponses,
    op?.dest?.inlinedResponses,
  ]
  return candidates.find((c) => Array.isArray(c)) ?? null
}

/** Name of the results file of a file-output batch ("files/…"), or null. */
export function responsesFile(op) {
  const f = op?.response?.responsesFile ?? op?.dest?.fileName ?? op?.metadata?.output?.responsesFile ?? op?.output?.responsesFile
  return typeof f === 'string' && f ? f : null
}

/** Display name of a batch in a GET /batches listing or a batch resource, wherever the API puts it. */
export function batchDisplayName(op) {
  const v = op?.metadata?.displayName ?? op?.metadata?.display_name ?? op?.displayName ?? op?.display_name ?? op?.batch?.displayName ?? op?.batch?.display_name
  return typeof v === 'string' ? v : null
}

/** The field names of a response (two levels, no values), for a log line when results cannot be found in it. */
export function describeShape(op) {
  if (!op || typeof op !== 'object') return typeof op
  return Object.keys(op)
    .map((k) => (op[k] && typeof op[k] === 'object' && !Array.isArray(op[k]) ? `${k}{${Object.keys(op[k]).join(',')}}` : k))
    .join(', ')
}

/**
 * Removes "*.tmp" files (left by a write cut short) directly in `dir`; returns how many. A recent one stays: another
 * run may be about to rename it (the next run removes it if it was left).
 */
export async function removeTempFiles(dir, now = Date.now()) {
  let n = 0
  for (const f of await readdir(dir).catch(() => [])) {
    if (!f.endsWith('.tmp')) continue
    const s = await stat(join(dir, f)).catch(() => null)
    if (!s || now - s.mtimeMs < TEMP_MIN_AGE_MS) continue
    await unlink(join(dir, f)).then(
      () => n++,
      () => undefined,
    )
  }
  return n
}

/**
 * Downloads a JSONL results file: one { key, response } or { key, error } per line. null when it cannot be read
 * now (error status, network, timeout): the job is kept and read again on a later run, never regenerated.
 */
async function downloadResults(baseUrl, file, apiKey) {
  const u = new URL(baseUrl)
  const url = `${u.origin}/download${u.pathname}/${file}:download?alt=media`
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), DOWNLOAD_TIMEOUT_MS)
  try {
    const res = await fetch(url, { headers: { 'x-goog-api-key': apiKey }, signal: ctrl.signal })
    if (!res.ok) return null
    return (await res.text())
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => {
        try {
          return JSON.parse(l)
        } catch {
          return null
        }
      })
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Turns one TTS answer into a shipped MP3: PCM (or WAV) → the app's clipProblem check (empty / too short) and a
 * too-long check → mono → edge silence trimmed → MP3 → frame scan. Calls save(mp3, durationMs) when it is good;
 * returns null, or the reason it is not. `inline` is { data (base64), mimeType } from Gemini, or { bytes } of a kept WAV.
 */
export async function saveAudio(app, opts, clip, inline, save) {
  if (!inline || inline.error) return inline?.error ?? 'không có âm thanh'
  let bytes = inline.bytes
  if (!bytes) {
    try {
      bytes = app.wav.base64ToBytes(inline.data)
    } catch {
      return 'base64 hỏng'
    }
  }
  let fmt
  let data
  if (app.wav.isWav(bytes)) {
    const w = parseWav(bytes)
    if (!w || w.format !== 1) return 'WAV không đọc được'
    fmt = { sampleRate: w.sampleRate, channels: w.channels, bitsPerSample: w.bitsPerSample }
    data = w.data
  } else {
    fmt = app.wav.parsePcmMime(inline.mimeType)
    data = bytes
  }
  if (fmt.bitsPerSample !== 16) return `PCM ${fmt.bitsPerSample}-bit chưa hỗ trợ`
  if (fmt.sampleRate > 24000 || fmt.sampleRate < 8000) return `sample rate ${fmt.sampleRate} ngoài 8–24 kHz`
  const wavBytes = app.wav.pcmToWav(data, fmt)
  const bad = await app.client.clipProblem({ audio: new Blob([wavBytes]), mime: 'audio/wav' }, clip.text)
  if (bad) return bad
  const sec = app.wav.wavDurationSec(wavBytes) ?? 0
  if (tooLong(sec, clip.text)) return `đoạn âm thanh dài bất thường (${sec.toFixed(1)} giây)`
  const mono = toMono(pcm16(data), fmt.channels)
  const samples = opts.trim ? trimSilence(mono, fmt.sampleRate) : mono
  const mp3 = encodeMp3(samples, fmt.sampleRate, opts.kbps)
  const scan = scanMp3(mp3)
  if (!scan.ok) return `MP3 hỏng: ${scan.error}`
  const durationMs = Math.round((samples.length / fmt.sampleRate) * 1000)
  if (Math.abs(scan.durationMs - durationMs) > 250) return `MP3 dài ${scan.durationMs} ms, PCM ${durationMs} ms`
  await save(mp3, durationMs, wavBytes)
  return null
}

if (isMain(import.meta.url)) {
  run(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((e) => {
      console.error(`[audio:generate] Lỗi: ${redact(e?.message ?? e, process.env.GEMINI_API_KEY)}`)
      process.exit(1)
    })
}
