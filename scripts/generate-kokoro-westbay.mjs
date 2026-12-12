#!/usr/bin/env node
/**
 * Free Kokoro clips for Westbay people who share a Gemini voice (unique Kokoro per person).
 * Writes public/audio/<audioKey>.mp3 + updates manifest — same keys the app already looks up.
 * Does NOT change Cài đặt / voiceEngine. People still on unique Gemini: use npm run audio:generate.
 *
 *   node scripts/generate-kokoro-westbay.mjs --dry-run
 *   node scripts/generate-kokoro-westbay.mjs
 *   node scripts/generate-kokoro-westbay.mjs --limit 20
 *   node scripts/generate-kokoro-westbay.mjs --who marcus,kit   (only these people's missing clips)
 *   node scripts/generate-kokoro-westbay.mjs --assets ../../../.assets-try   (from a worktree: the main checkout's)
 *   node scripts/generate-kokoro-westbay.mjs --mark   (no speaking: marks `eng: 'kokoro'` on the manifest entries of
 *                                                     clips this script made, i.e. those with a WAV in its work folder)
 */
import { spawn } from 'node:child_process'
import { appendFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import {
  DEFAULT_KBPS,
  DEFAULT_OUT_DIR,
  MANIFEST_VERSION,
  ROOT,
  encodeMp3,
  formatBytes,
  importApp,
  isMain,
  loadAppModules,
  parseWav,
  pcm16,
  readJson,
  scanMp3,
  toMono,
  trimSilence,
  writeFileAtomic,
  writeJsonAtomic,
} from './audio-lib.mjs'
import { chooseMissing, clipWithVoice, manifestStamp } from './generate-audio.mjs'

/** Manifest mark of a Kokoro clip (generate-audio.mjs keepEngine keeps it; the app names the voice "Kokoro"). */
export const KOKORO_ENG = 'kokoro'

// the map, the models and the work folder live outside git, in a checkout's .assets-try (a worktree has none:
// --assets <main checkout>/.assets-try)
let MAP_PATH, MODEL, VOICES, WORK
function setAssets(dir) {
  MAP_PATH = join(dir, 'tts-trial/westbayUniqueVoices.json')
  MODEL = join(dir, 'tts-trial/kokoro-models/kokoro-v1.0.int8.onnx')
  VOICES = join(dir, 'tts-trial/kokoro-models/voices-v1.0.bin')
  WORK = join(dir, 'tts-trial/kokoro-work')
}
setAssets(join(ROOT, '.assets-try'))

function parseArgs(argv) {
  const o = { dryRun: false, mark: false, limit: Infinity, out: DEFAULT_OUT_DIR, kbps: DEFAULT_KBPS, batch: 250, who: null }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dry-run') o.dryRun = true
    else if (a === '--mark') o.mark = true
    else if (a === '--limit') o.limit = Number(argv[++i])
    else if (a === '--out') o.out = resolve(argv[++i])
    else if (a === '--kbps') o.kbps = Number(argv[++i])
    else if (a === '--batch') o.batch = Number(argv[++i])
    else if (a === '--assets') setAssets(resolve(argv[++i]))
    else if (a === '--who') o.who = new Set(argv[++i].split(',').map((x) => x.trim()).filter(Boolean))
    else throw new Error(`Unknown arg ${a}`)
  }
  return o
}

function voiceFp(voice, accent, normalizeAccent) {
  return `${String(voice).trim()}|${normalizeAccent(accent)}`
}

function runPython(args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn('python', args, { stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.on('data', (d) => process.stdout.write(d))
    child.stderr.on('data', (d) => process.stderr.write(d))
    child.on('error', reject)
    child.on('close', (code) => resolvePromise(code ?? 1))
  })
}

async function duMp3(dir) {
  const files = await readdir(dir)
  let n = 0
  for (const f of files) {
    if (!f.endsWith('.mp3')) continue
    n += (await readFile(join(dir, f))).byteLength
  }
  return n
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv)
  if (opts.mark) return markKokoro(opts)
  const mapDoc = JSON.parse(await readFile(MAP_PATH, 'utf8'))
  const people = mapDoc.people
  const kokoroPeople = Object.entries(people).filter(([, r]) => r.engine === 'kokoro')
  if (!kokoroPeople.length) throw new Error('no kokoro people in map')
  const fingerprints = Array.isArray(mapDoc.fingerprints) ? mapDoc.fingerprints : []
  const fpIds = new Set(fingerprints.map((r) => r.id))
  for (const id of opts.who ?? []) {
    if (people[id]?.engine === 'kokoro' || fpIds.has(id)) continue
    throw new Error(`--who ${id}: not a Kokoro person or fingerprint in the map`)
  }

  // a Kokoro voice is one person's, unless the map says two people who never speak together share it (`sharesWith`
  // on either row: picked against the scenes, jobs, events and radio, 2026-12-10)
  const byVoice = new Map()
  for (const [id, r] of kokoroPeople) byVoice.set(r.voice, [...(byVoice.get(r.voice) ?? []), id])
  for (const [voice, ids] of byVoice)
    for (const a of ids)
      for (const b of ids) {
        if (a >= b) continue
        const ok = (people[a].sharesWith ?? []).includes(b) || (people[b].sharesWith ?? []).includes(a)
        if (!ok) throw new Error(`kokoro voice ${voice} used by ${a} and ${b} (no sharesWith)`)
      }

  const app = await loadAppModules()
  const { CITY_VOICES } = await importApp('/src/core/town/cityVoices.ts')

  const fpTo = new Map()
  for (const [id, row] of kokoroPeople) {
    const cv = CITY_VOICES[id]
    if (!cv) throw new Error(`CITY_VOICES missing ${id}`)
    const fp = voiceFp(cv.voice, cv.accent, app.key.normalizeAccent)
    if (fpTo.has(fp)) throw new Error(`voice+accent collision: ${fpTo.get(fp).id} vs ${id}`)
    fpTo.set(fp, { id, kokoro: row.voice })
  }
  // anonymous customers / dispatch callers: no CITY_VOICES id, keyed by the Gemini voice + manner note the clip already uses
  for (const row of fingerprints) {
    if (!row?.id || !row.voice || !row.kokoro) throw new Error(`fingerprint row thiếu id/voice/kokoro`)
    const fp = voiceFp(row.voice, row.accent, app.key.normalizeAccent)
    if (fpTo.has(fp)) throw new Error(`voice+accent collision: ${fpTo.get(fp).id} vs ${row.id}`)
    fpTo.set(fp, { id: row.id, kokoro: row.kokoro })
  }

  const inv = app.inventory.buildAudioInventory()
  const optional = app.inventory.OPTIONAL_CLIP_SOURCES ?? []
  const all = new Map()
  for (const raw of inv.clips) {
    const c = clipWithVoice(app, raw)
    const v = c.voice ? { voice: c.voice, accent: c.accent } : null
    if (app.key.audioKey(c.mode, c.text, v) !== c.key) throw new Error(`key mismatch ${c.key}`)
    all.set(c.key, c)
  }

  const files = new Set((await readdir(opts.out).catch(() => [])).filter((f) => f.endsWith('.mp3')))
  const absent = [...all.values()].filter((c) => !files.has(`${c.key}.mp3`))
  const westbayMissing = chooseMissing(absent, optional, ['all'], null)

  const jobs = []
  const byPerson = {}
  for (const c of westbayMissing) {
    if (!c.voice) continue
    const who = fpTo.get(voiceFp(c.voice, c.accent, app.key.normalizeAccent))
    if (!who || (opts.who && !opts.who.has(who.id))) continue
    jobs.push({
      key: c.key,
      text: c.text,
      voice: who.kokoro,
      wav: join(WORK, 'wav', `${c.key}.wav`),
      person: who.id,
      source: c.source,
    })
    byPerson[who.id] = (byPerson[who.id] ?? 0) + 1
  }
  jobs.sort((a, b) => a.person.localeCompare(b.person) || a.key.localeCompare(b.key))
  const todo = Number.isFinite(opts.limit) ? jobs.slice(0, opts.limit) : jobs

  const chars = todo.reduce((n, j) => n + j.text.length, 0)
  console.log(`Kokoro Westbay: ${kokoroPeople.length} người · thiếu ${jobs.length} clip · chạy ${todo.length} · ${chars} ký tự`)
  const kokoroOf = (id) => people[id]?.voice ?? fingerprints.find((r) => r.id === id)?.kokoro ?? '?'
  for (const [id, n] of Object.entries(byPerson).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${id.padEnd(28)} ${String(n).padStart(5)}  → ${kokoroOf(id)}`)
  }
  if (opts.dryRun) {
    console.log('(dry-run, không ghi file)')
    return 0
  }
  if (!todo.length) {
    console.log('Không còn clip thiếu cho người Kokoro.')
    return 0
  }

  await mkdir(join(WORK, 'wav'), { recursive: true })
  await mkdir(opts.out, { recursive: true })
  const logPath = join(WORK, 'generate.log')
  const log = async (m) => {
    console.log(m)
    await appendFile(logPath, `${new Date().toISOString()} ${m}\n`).catch(() => {})
  }

  const old = await readJson(join(opts.out, 'manifest.json'), null)
  const clips = old?.clips && typeof old.clips === 'object' ? { ...old.clips } : {}

  let done = 0
  let failed = 0
  let wroteAny = false
  const runStamp = new Date().toISOString()
  for (let i = 0; i < todo.length; i += opts.batch) {
    const batch = todo.slice(i, i + opts.batch)
    const jobsFile = join(WORK, `jobs-${i}.json`)
    await writeFile(jobsFile, JSON.stringify(batch.map(({ key, text, voice, wav }) => ({ key, text, voice, wav }))), 'utf8')
    await log(`Kokoro batch ${Math.floor(i / opts.batch) + 1}: ${batch.length} clip (${done}/${todo.length} xong)`)
    const code = await runPython([
      join(ROOT, 'scripts/kokoro_tts_worker.py'),
      '--model',
      MODEL,
      '--voices',
      VOICES,
      '--jobs',
      jobsFile,
      '--progress',
      join(WORK, 'progress.jsonl'),
    ])
    if (code !== 0) throw new Error(`kokoro worker exit ${code}`)

    for (const job of batch) {
      try {
        const wavBytes = new Uint8Array(await readFile(job.wav))
        const wav = parseWav(wavBytes)
        if (!wav) throw new Error('bad wav')
        let samples = toMono(pcm16(wav.data), wav.channels)
        samples = trimSilence(samples, wav.sampleRate)
        const mp3 = encodeMp3(samples, wav.sampleRate, opts.kbps)
        const scan = scanMp3(mp3)
        if (!scan.ok) throw new Error(scan.error || 'bad mp3')
        const f = `${job.key}.mp3`
        await writeFileAtomic(join(opts.out, f), mp3)
        const invClip = all.get(job.key)
        clips[job.key] = invClip?.voice
          ? { f, d: scan.durationMs, src: invClip.source, v: invClip.voice, eng: KOKORO_ENG }
          : { f, d: scan.durationMs, src: invClip?.source ?? 'city-scenes', eng: KOKORO_ENG }
        wroteAny = true
        done++
      } catch (e) {
        failed++
        await log(`FAIL ${job.key} (${job.person}): ${e.message || e}`)
      }
    }
    const sorted = Object.fromEntries(Object.keys(clips).sort().map((k) => [k, clips[k]]))
    await writeJsonAtomic(
      join(opts.out, 'manifest.json'),
      {
        version: MANIFEST_VERSION,
        voice: old?.voice ?? app.key.AUDIO_VOICE,
        styleVersion: app.key.AUDIO_STYLE_VERSION,
        model: old?.model ?? 'kokoro-v1.0.int8',
        voiceName: old?.voiceName ?? 'kokoro-mixed',
        format: old?.format ?? { codec: 'mp3', kbps: opts.kbps, sampleRate: 24000, channels: 1 },
        generatedAt: manifestStamp(old, sorted, wroteAny, runStamp),
        clips: sorted,
      },
      false,
    )
    await log(`Manifest flush · done ${done} · fail ${failed} · audio ${formatBytes(await duMp3(opts.out))}`)
  }

  await log(`Xong Kokoro Westbay: ${done} clip, ${failed} lỗi`)
  return failed ? 3 : 0
}

/**
 * --mark: `eng: 'kokoro'` on the manifest entries of the clips this script made (a WAV in its work folder under the
 * clip's key, and the .mp3 still there). Nothing is spoken; the clips and generatedAt stay as they are.
 */
async function markKokoro(opts) {
  const path = join(opts.out, 'manifest.json')
  const man = await readJson(path, null)
  if (!man?.clips || typeof man.clips !== 'object') throw new Error(`Không đọc được ${path}`)
  const made = new Set((await readdir(join(WORK, 'wav')).catch(() => [])).filter((f) => f.endsWith('.wav')).map((f) => f.slice(0, -4)))
  const files = new Set((await readdir(opts.out).catch(() => [])).filter((f) => f.endsWith('.mp3')))
  let marked = 0
  let already = 0
  for (const [key, e] of Object.entries(man.clips)) {
    if (!made.has(key) || !e || typeof e !== 'object' || !files.has(e.f)) continue
    if (e.eng === KOKORO_ENG) already++
    else {
      man.clips[key] = { ...e, eng: KOKORO_ENG }
      marked++
    }
  }
  console.log(`Kokoro --mark: ${made.size} WAV Kokoro; đánh dấu ${marked} clip, đã có dấu ${already}.`)
  if (marked) await writeJsonAtomic(path, { ...man, generatedAt: manifestStamp(man, man.clips, false, new Date().toISOString()) }, false)
  return 0
}

if (isMain(import.meta.url)) {
  main()
    .then((code) => process.exit(code))
    .catch((e) => {
      console.error(e)
      process.exit(1)
    })
}
