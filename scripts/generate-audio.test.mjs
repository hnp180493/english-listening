/**
 * End-to-end test of scripts/generate-audio.mjs against a LOCAL mock Gemini server (node:http on 127.0.0.1,
 * synthetic PCM). Never calls the real API; the key is a fake. Run: npm run audio:test (node --test).
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, renameSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { after, before, describe, test } from 'node:test'
import { attachBreaths, createLimiter, encodeMp3, findBreaths, importApp, loadAppModules, msPerCharOk, packEndLevelDb, packEndsAbruptly, parseWav, partitionRegionsByDuration, planBundleSplit, redact, resolveBaseUrl, scanMp3, splitBundleSpeech, splitOnLongSilence, tmpNameFor, trimSilence, writeJsonAtomic } from './audio-lib.mjs'
import {
  BUNDLE_SEP,
  BUNDLE_STYLE_EXTRA,
  batchState,
  bundleLineProblems,
  bundleRequest,
  refusedKeys,
  checkBundleCuts,
  chooseMissing,
  clipWithVoice,
  filterMissingByWho,
  inlinedResponses,
  keepEngine,
  manifestStamp,
  optionalReport,
  packBundles,
  playOrder,
  FIRST_VOICES,
  parseArgs,
  removeTempFiles,
  run,
  ttsRequestFor,
} from './generate-audio.mjs'

const FAKE_KEY = 'AIzaFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAK' // fake, shaped like a key so redaction is exercised
const SR = 24000
const TONE_PER_WORD = 0.25
const EDGE = 0.15

const words = (t) => t.split(/\s+/).filter(Boolean).length

function toneBuf(sec) {
  const n = Math.max(1, Math.round(sec * SR))
  const buf = Buffer.alloc(n * 2)
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(9000 * Math.sin((2 * Math.PI * 220 * i) / SR)), i * 2)
  return buf
}

/** Synthetic Gemini PCM for `text`: silence, a tone of 0.25 s per word, silence ("SHORTCLIP" → 50 ms only). */
function synthPcm(text) {
  // Bundled request: 2 s gaps (live style prompt); splitter floor 1100 ms keeps mid-sentence pauses glued.
  // "NOSPLIT" in a line → one continuous tone (forces cut-count fail / halt).
  if (text.includes(BUNDLE_SEP)) {
    const chunks = text
      .split(BUNDLE_SEP)
      .map((s) => s.replace(/^Say the following in [^:]+:\s*/i, '').trim())
      .filter(Boolean)
    if (chunks.some((c) => /NOSPLIT/i.test(c))) {
      return toneBuf(Math.max(2.4, chunks.reduce((n, c) => n + c.length * 0.1, 0)))
    }
    const gap = Buffer.alloc(Math.round(2.0 * SR) * 2)
    const parts = []
    for (let i = 0; i < chunks.length; i++) {
      if (i) parts.push(gap)
      // ~100 ms/char: passes ms/char and the bundled solo-pace floor (style targets ~estimate×1.35)
      parts.push(toneBuf(Math.max(0.8, chunks[i].length * 0.1)))
    }
    // a reply that ends in a quiet tail, as Gemini's do (a pack that stops mid-sound is refused: packEndsAbruptly);
    // "CUTOFF" in a line → no tail, the reply stops in the middle of the sound
    if (!chunks.some((c) => /CUTOFF/.test(c))) parts.push(Buffer.alloc(Math.round(0.3 * SR) * 2))
    return Buffer.concat(parts)
  }
  const tone = text.includes('SHORTCLIP') ? 0.05 : TONE_PER_WORD * words(text)
  const edge = text.includes('SHORTCLIP') ? 0 : EDGE
  const n = Math.round((tone + 2 * edge) * SR)
  const buf = Buffer.alloc(n * 2)
  const a = Math.round(edge * SR)
  const b = a + Math.round(tone * SR)
  for (let i = a; i < b; i++) buf.writeInt16LE(Math.round(9000 * Math.sin((2 * Math.PI * 220 * i) / SR)), i * 2)
  return buf
}

function ttsResponse(text) {
  return {
    candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data: synthPcm(text).toString('base64') } }] }, finishReason: 'STOP' }],
  }
}

/** Mock of generateContent + batchGenerateContent + batches/{id}. */
function startMock() {
  const m = { calls: [], dailyNext: false, rateLimitNext: 0, batchErrorIndex: -1, createFailAfter: false, unreadablePolls: 0, duringRequest: null, jobs: new Map(), keysSeen: new Set() }
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', async () => {
      const send = (status, json) => {
        res.writeHead(status, { 'content-type': 'application/json' })
        res.end(JSON.stringify(json))
      }
      m.keysSeen.add(req.headers['x-goog-api-key'])
      if (req.headers['x-goog-api-key'] !== FAKE_KEY) return send(403, { error: { code: 403, message: 'bad key' } })
      const url = new URL(req.url, 'http://127.0.0.1')
      const parsed = body ? JSON.parse(body) : null
      m.calls.push({ method: req.method, path: url.pathname, body: parsed })
      if (req.method === 'POST' && url.pathname.endsWith(':generateContent')) {
        if (m.dailyNext) {
          return send(429, {
            error: {
              code: 429,
              status: 'RESOURCE_EXHAUSTED',
              message: 'You exceeded your current quota',
              details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel' }] }],
            },
          })
        }
        if (m.rateLimitNext > 0) {
          m.rateLimitNext--
          return send(429, {
            error: {
              code: 429,
              status: 'RESOURCE_EXHAUSTED',
              message: 'You exceeded your current quota',
              details: [
                { '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerMinutePerProjectPerModel' }] },
                { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '0.3s' },
              ],
            },
          })
        }
        // what another run does in the same folders while this one waits for its answer
        if (m.duringRequest) await m.duringRequest()
        return send(200, ttsResponse(parsed.contents[0].parts[0].text))
      }
      if (req.method === 'POST' && url.pathname.endsWith(':batchGenerateContent')) {
        const name = `batches/job${m.jobs.size + 1}`
        m.jobs.set(name, { polls: 0, requests: parsed.batch.input_config.requests.requests, displayName: parsed.batch.display_name })
        // the job is created, but the answer is lost (5xx / proxy timeout)
        if (m.createFailAfter) return send(503, { error: { code: 503, message: 'upstream timeout' } })
        return send(200, { name, metadata: { '@type': 'type.googleapis.com/google.ai.generativelanguage.v1beta.GenerateContentBatch', state: 'BATCH_STATE_PENDING' } })
      }
      const job = req.method === 'GET' && m.jobs.get(url.pathname.replace(/^\/v1beta\//, ''))
      if (job) {
        job.polls++
        if (job.polls < 2) return send(200, { name: url.pathname, metadata: { state: 'BATCH_STATE_RUNNING' } })
        if (m.unreadablePolls > 0) {
          // finished, but the results sit where the parser does not look
          m.unreadablePolls--
          return send(200, { name: url.pathname, metadata: { state: 'BATCH_STATE_SUCCEEDED' }, done: true, response: { somewhereElse: { items: [] } } })
        }
        const inlined = job.requests.map((r, i) =>
          i === m.batchErrorIndex
            ? { error: { code: 500, message: 'internal' }, metadata: r.metadata }
            : { response: ttsResponse(r.request.contents[0].parts[0].text), metadata: r.metadata },
        )
        return send(200, { name: url.pathname, metadata: { state: 'BATCH_STATE_SUCCEEDED' }, done: true, response: { inlinedResponses: { inlinedResponses: inlined } } })
      }
      if (req.method === 'GET' && url.pathname === '/v1beta/batches') {
        return send(200, { operations: [...m.jobs.entries()].map(([name, j]) => ({ name, metadata: { displayName: j.displayName, state: 'BATCH_STATE_RUNNING' } })) })
      }
      send(404, { error: { code: 404, message: `no route ${req.method} ${url.pathname}` } })
    })
  })
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ m, server, base: `http://127.0.0.1:${server.address().port}/v1beta` })))
}

let mock
let dir
let audioKey
let styles
let voice
const genCalls = () => mock.m.calls.filter((c) => c.path.endsWith(':generateContent')).length

/** A fixture inventory of `n` clips with real audioKey keys. */
async function fixture(name, texts) {
  const clips = texts.map((text, i) => {
    const mode = i % 3 === 2 ? 'careful' : 'connected'
    return { key: audioKey(mode, text), text, mode, source: i % 2 ? 'lesson' : 'dictation', ref: `t${i}`, part: mode === 'careful' ? 'careful' : 'main', sources: [i % 2 ? 'lesson' : 'dictation'], refs: [], browserOnly: false }
  })
  const path = join(dir, `${name}.json`)
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  return { path, clips }
}

const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const textsFor = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix} ${NUMBERS.slice(0, (i % 6) + 1).join(' ')} ${i}`)

function args(inv, out, work, extra = []) {
  return ['--inventory', inv, '--out', out, '--work', work, '--rpm', '6000', '--concurrency', '3', '--poll', '0.05', ...extra]
}
// no Whisper in these runs (a Python that does not exist): a pack the silence splitter refuses stays left, as without it
const env = () => ({ GEMINI_API_KEY: FAKE_KEY, GEMINI_BASE_URL: mock.base, WHISPER_PYTHON: 'no-such-python-for-tests' })

async function readManifest(out) {
  return JSON.parse(await readFile(join(out, 'manifest.json'), 'utf8'))
}

/** Every clip: a valid MP3, duration ≈ the synthetic tone + kept edges, listed in the manifest. */
async function checkClips(out, clips) {
  const man = await readManifest(out)
  assert.equal(man.voice, voice)
  assert.equal(man.version, 1)
  assert.ok(man.model && man.voiceName === 'Kore')
  for (const c of clips) {
    const entry = man.clips[c.key]
    assert.ok(entry, `manifest has ${c.key}`)
    assert.equal(entry.f, `${c.key}.mp3`)
    assert.equal(entry.src, c.source)
    const bytes = new Uint8Array(await readFile(join(out, entry.f)))
    assert.equal(bytes[0], 0xff, 'starts with a frame sync')
    const scan = scanMp3(bytes)
    assert.ok(scan.ok, scan.error)
    assert.equal(scan.sampleRate, 24000)
    assert.equal(scan.kbps, 40)
    const expected = (TONE_PER_WORD * words(c.text) + 2 * 0.12) * 1000 // trimSilence keeps 120 ms each side
    assert.ok(Math.abs(entry.d - expected) < 40, `d ${entry.d} ≈ ${expected}`)
    assert.ok(Math.abs(scan.durationMs - entry.d) < 250, `mp3 ${scan.durationMs} ≈ ${entry.d}`)
  }
  return man
}

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'nna-audio-test-'))
  mock = await startMock()
  ;({ audioKey, AUDIO_VOICE: voice } = await importApp('/src/core/audioKey.ts'))
  styles = await importApp('/src/core/playback.ts')
})

after(async () => {
  mock?.server.close()
  if (dir) await rm(dir, { recursive: true, force: true })
})

describe('generate-audio (mock Gemini on 127.0.0.1)', () => {
  test('refuses to run without GEMINI_API_KEY, and refuses a non-local base URL override', async () => {
    const { path } = await fixture('nokey', ['Hello there my friend'])
    await assert.rejects(run(args(path, join(dir, 'nokey-out'), join(dir, 'nokey-work')), {}), /GEMINI_API_KEY/)
    await assert.rejects(
      run(args(path, join(dir, 'nokey-out'), join(dir, 'nokey-work')), { GEMINI_API_KEY: FAKE_KEY, GEMINI_BASE_URL: 'https://example.com/v1beta' }),
      /GEMINI_BASE_URL/,
    )
    assert.equal(mock.m.calls.length, 0)
  })

  test('dry run: counts only, no request, nothing written to --out', async () => {
    const { path } = await fixture('dry', textsFor('Dry', 5))
    const out = join(dir, 'dry-out')
    assert.equal(await run([...args(path, out, join(dir, 'dry-work')), '--dry-run'], {}), 0)
    await assert.rejects(readdir(out))
    assert.equal(mock.m.calls.length, 0)
  })

  test('sequential: 20 clips with two 429s (RetryInfo), valid MP3s + manifest, then resume', async () => {
    const { path, clips } = await fixture('seq', textsFor('Sequential clip', 20))
    const out = join(dir, 'seq-out')
    const work = join(dir, 'seq-work')
    mock.m.rateLimitNext = 2
    const t0 = Date.now()
    assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
    assert.ok(Date.now() - t0 >= 300, 'waited for RetryInfo.retryDelay')
    assert.equal(genCalls(), 22, '20 clips + 2 rate-limited retries')
    await checkClips(out, clips)
    // the app's request body: style per mode in parts[].speechMetadata, voice Kore
    const bodies = mock.m.calls.filter((c) => c.path.endsWith(':generateContent')).map((c) => c.body)
    for (const b of bodies) {
      const part = b.contents[0].parts[0]
      const clip = clips.find((c) => c.text === part.text)
      assert.equal(part.speechMetadata.style, clip.mode === 'careful' ? styles.CAREFUL_STYLE : styles.CONNECTED_STYLE)
      assert.equal(b.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, 'Kore')
    }
    const logText = await readFile(join(work, 'generate.log'), 'utf8')
    assert.match(logText, /429/)
    assert.ok(!logText.includes(FAKE_KEY), 'the key never reaches the log')
    assert.deepEqual(JSON.parse(await readFile(join(work, 'failed.json'), 'utf8')), {})

    // resume: nothing to do
    const before1 = genCalls()
    assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
    assert.equal(genCalls(), before1)
    // one file deleted and one corrupted: re-encoded from the kept WAVs, no request (and no key needed)
    await rm(join(out, `${clips[0].key}.mp3`))
    await writeFile(join(out, `${clips[1].key}.mp3`), Buffer.from('not an mp3 at all'))
    assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), {}), 0)
    assert.equal(genCalls(), before1)
    await checkClips(out, clips)
    // MP3 and WAV both gone: that clip is asked for again, only that one
    await rm(join(out, `${clips[2].key}.mp3`))
    await rm(join(work, 'wav', `${clips[2].key}.wav`))
    assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
    assert.equal(genCalls(), before1 + 1)
    await checkClips(out, clips)
  })

  test('--limit and a clip that is too short: retried once, then recorded as failed (exit 3)', async () => {
    const texts = ['SHORTCLIP this one is broken', ...textsFor('Limited', 6)]
    const { path, clips } = await fixture('limit', texts)
    const out = join(dir, 'limit-out')
    const work = join(dir, 'limit-work')
    const before1 = genCalls()
    assert.equal(await run(args(path, out, work, ['--mode', 'sequential', '--limit', '4']), env()), 3)
    assert.equal(genCalls() - before1, 5, 'broken clip asked twice + 3 good ones')
    const failed = JSON.parse(await readFile(join(work, 'failed.json'), 'utf8'))
    assert.deepEqual(Object.keys(failed), [clips[0].key])
    assert.match(failed[clips[0].key].error, /ngắn/)
    const man = await readManifest(out)
    assert.equal(Object.keys(man.clips).length, 3)
    assert.ok(!man.clips[clips[0].key])
  })

  test('batch: one job, polled until it succeeds; a per-request error falls back to a direct request', async () => {
    const { path, clips } = await fixture('batch', textsFor('Batch clip', 10))
    const out = join(dir, 'batch-out')
    const work = join(dir, 'batch-work')
    mock.m.batchErrorIndex = 3
    const gen0 = genCalls()
    assert.equal(await run(args(path, out, work, ['--batch-size', '50']), env()), 0)
    assert.equal(mock.m.jobs.size, 1)
    const [job] = [...mock.m.jobs.values()]
    assert.equal(job.requests.length, 10)
    assert.ok(job.polls >= 2)
    assert.ok(job.requests.every((r) => r.metadata.key && r.request.generationConfig.responseModalities[0] === 'AUDIO'))
    assert.equal(genCalls() - gen0, 1, 'only the failed request is sent again')
    await checkClips(out, clips)
    const state = JSON.parse(await readFile(join(work, 'batches.json'), 'utf8'))
    assert.equal(state.jobs.length, 1)
    assert.ok(state.jobs[0].collected)
    // resume: the collected job is not polled again, nothing new is sent
    const calls = mock.m.calls.length
    assert.equal(await run(args(path, out, work), env()), 0)
    assert.equal(mock.m.calls.length, calls)
    mock.m.batchErrorIndex = -1
  })

  test('batch resume: a job submitted by a run that was cut short is collected, not submitted again', async () => {
    const { path, clips } = await fixture('resume', textsFor('Resumed batch', 4))
    const out = join(dir, 'resume-out')
    const work = join(dir, 'resume-work')
    // simulate the interrupted run: the job exists on the server and in batches.json, no clip on disk yet
    const requests = clips.map((c) => ({ request: { contents: [{ role: 'user', parts: [{ text: c.text }] }] }, metadata: { key: c.key } }))
    const name = `batches/job${mock.m.jobs.size + 1}`
    mock.m.jobs.set(name, { polls: 0, requests })
    await writeJsonAtomic(join(work, 'batches.json'), {
      jobs: [{ name, createdAt: new Date().toISOString(), state: 'BATCH_STATE_PENDING', collected: false, clips: clips.map((c) => ({ key: c.key, text: c.text, mode: c.mode })) }],
    })
    const jobs0 = mock.m.jobs.size
    assert.equal(await run(args(path, out, work), env()), 0)
    assert.equal(mock.m.jobs.size, jobs0, 'no new job')
    await checkClips(out, clips)
  })

  test('batch: a finished job whose results cannot be read is kept, never regenerated at full price (exit 4); the next run collects it', async () => {
    const { path, clips } = await fixture('unreadable', textsFor('Unreadable batch', 5))
    const out = join(dir, 'unreadable-out')
    const work = join(dir, 'unreadable-work')
    const gen0 = genCalls()
    const jobs0 = mock.m.jobs.size
    mock.m.unreadablePolls = 1
    try {
      assert.equal(await run(args(path, out, work), env()), 4)
    } finally {
      mock.m.unreadablePolls = 0
    }
    assert.equal(genCalls(), gen0, 'no direct (full-price) request for the clips of the unreadable job')
    assert.equal(mock.m.jobs.size, jobs0 + 1)
    let state = JSON.parse(await readFile(join(work, 'batches.json'), 'utf8'))
    assert.equal(state.jobs.length, 1)
    assert.equal(state.jobs[0].collected, false, 'still to collect')
    assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /không đọc được kết quả \(khóa: .*response\{somewhereElse\}/)
    // next run (parser fixed / shape readable): the same job is collected, no new job, no direct request
    assert.equal(await run(args(path, out, work), env()), 0)
    assert.equal(mock.m.jobs.size, jobs0 + 1, 'no new job')
    assert.equal(genCalls(), gen0)
    await checkClips(out, clips)
    state = JSON.parse(await readFile(join(work, 'batches.json'), 'utf8'))
    assert.ok(state.jobs[0].collected)
  })

  test('batch: a create call with a lost answer (5xx) is not resubmitted; the job is found by its display name', async () => {
    const { path, clips } = await fixture('ambiguous', textsFor('Ambiguous create', 4))
    const out = join(dir, 'ambiguous-out')
    const work = join(dir, 'ambiguous-work')
    const creates = () => mock.m.calls.filter((c) => c.path.endsWith(':batchGenerateContent')).length
    const c0 = creates()
    const gen0 = genCalls()
    mock.m.createFailAfter = true
    try {
      assert.equal(await run(args(path, out, work), env()), 0)
    } finally {
      mock.m.createFailAfter = false
    }
    assert.equal(creates() - c0, 1, 'one create call: no retry of a call the server may have acted on')
    assert.equal(genCalls(), gen0)
    await checkClips(out, clips)
    const state = JSON.parse(await readFile(join(work, 'batches.json'), 'utf8'))
    assert.equal(state.jobs.length, 1)
    assert.ok(state.jobs[0].name && state.jobs[0].collected && !state.jobs[0].submitting)
  })

  test('batch: a create cut short by an earlier run (recorded, never created) is dropped and submitted again', async () => {
    const { path, clips } = await fixture('cutshort', textsFor('Cut short', 3))
    const out = join(dir, 'cutshort-out')
    const work = join(dir, 'cutshort-work')
    await writeJsonAtomic(join(work, 'batches.json'), {
      jobs: [{ name: null, displayName: 'nna-audio-never-created', submitting: true, collected: false, state: 'SUBMITTING', clips: clips.map((c) => ({ key: c.key, text: c.text, mode: c.mode })) }],
    })
    const jobs0 = mock.m.jobs.size
    assert.equal(await run(args(path, out, work), env()), 0)
    assert.equal(mock.m.jobs.size, jobs0 + 1, 'submitted once, after the listing showed no such job')
    await checkClips(out, clips)
    const state = JSON.parse(await readFile(join(work, 'batches.json'), 'utf8'))
    assert.equal(state.jobs.length, 1)
    assert.notEqual(state.jobs[0].displayName, 'nna-audio-never-created')
  })

  test('temp files left by a run cut short mid-write are removed; parallel writes of one file never collide', async () => {
    const { path, clips } = await fixture('tmp', textsFor('Temp files', 3))
    const out = join(dir, 'tmp-out')
    const work = join(dir, 'tmp-work')
    await mkdir(out, { recursive: true })
    for (const [f, text] of [['manifest.json.1234.tmp', '{'], [`${clips[0].key}.mp3.1234.tmp`, 'half']]) {
      await writeFile(join(out, f), text)
      await utimes(join(out, f), new Date('2026-01-01T00:00:00Z'), new Date('2026-01-01T00:00:00Z'))
    }
    assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
    const files = await readdir(out)
    assert.ok(!files.some((f) => f.endsWith('.tmp')), files.join(', '))
    await checkClips(out, clips)
    // two writes of one file never share a temp name (the generator also serializes its manifest writes)
    const names = new Set(Array.from({ length: 50 }, () => tmpNameFor(join(out, 'manifest.json'))))
    assert.equal(names.size, 50)
  })

  test('a temp file another run is writing right now is not removed', async () => {
    const at = Date.parse('2026-01-01T12:00:00Z')
    const folder = join(dir, 'tmp-age')
    await mkdir(folder, { recursive: true })
    for (const [f, minutes] of [['left.mp3.1.tmp', 60], ['writing.mp3.2.tmp', 0], ['old.mp3', 60]]) {
      await writeFile(join(folder, f), 'x')
      await utimes(join(folder, f), new Date(at - minutes * 60_000), new Date(at - minutes * 60_000))
    }
    assert.equal(await removeTempFiles(folder, at), 1)
    assert.deepEqual((await readdir(folder)).sort(), ['old.mp3', 'writing.mp3.2.tmp'])
    assert.equal(await removeTempFiles(join(dir, 'no-such-folder'), at), 0)
  })

  test('daily quota: stops at once with exit 2, keeps what exists', async () => {
    const { path } = await fixture('daily', textsFor('Daily quota', 5))
    const work = join(dir, 'daily-work')
    mock.m.dailyNext = true
    const gen0 = genCalls()
    try {
      assert.equal(await run(args(path, join(dir, 'daily-out'), work, ['--mode', 'sequential', '--concurrency', '1']), env()), 2)
    } finally {
      mock.m.dailyNext = false
    }
    assert.equal(genCalls() - gen0, 1, 'no retry after a per-day quota error')
    assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /ngày mai/)
  })

  test('speakers of their own: each request (sequential and batch) carries the clip\'s voice and accent style', async () => {
    const app = await loadAppModules()
    const grace = { voice: 'Gacrux', accent: 'light British accent' }
    const lines = [
      { text: 'Lovely to see you again dear', mode: 'connected', voice: grace },
      { text: 'Lovely to see you again dear', mode: 'careful', voice: grace },
      { text: 'What can I get you today', mode: 'connected', voice: { voice: 'Puck' } },
      { text: 'Same words in the app voice', mode: 'connected', voice: undefined },
      { text: 'Sarah talks like the app', mode: 'connected', voice: { voice: 'Kore' } },
    ]
    const clips = lines.map((l, i) => ({
      key: audioKey(l.mode, l.text, l.voice),
      text: l.text,
      mode: l.mode,
      ...(l.voice && l.voice.voice !== 'Kore' ? { voice: l.voice.voice } : {}),
      ...(l.voice?.accent ? { accent: l.voice.accent } : {}),
      source: 'town',
      ref: `v${i}`,
      part: l.mode === 'careful' ? 'careful' : 'main',
      sources: ['town'],
      refs: [],
      browserOnly: false,
    }))
    // pure: the body the generator would send (no network)
    const ready = clips.map((c) => clipWithVoice(app, c))
    const bodies = ready.map((c) => ttsRequestFor(app, 'gemini-3.8-flash-tts', 'Kore', c))
    const voiceOf = (b) => b.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName
    const styleOf = (b) => b.contents[0].parts[0].speechMetadata.style
    assert.deepEqual(bodies.map(voiceOf), ['Gacrux', 'Gacrux', 'Puck', 'Kore', 'Kore'])
    assert.equal(styleOf(bodies[0]), `${styles.CONNECTED_STYLE.replace(/American English/g, 'English')}, spoken with a light British accent`)
    assert.equal(styleOf(bodies[1]), `${styles.CAREFUL_STYLE.replace(/American English/g, 'English')}, spoken with a light British accent`)
    assert.equal(styleOf(bodies[2]), styles.CONNECTED_STYLE)
    assert.equal(styleOf(bodies[3]), styles.CONNECTED_STYLE)
    // an inventory with an unknown voice stops before any request
    assert.throws(() => clipWithVoice(app, { ...clips[2], voice: 'Nobody' }), /Nobody/)
    // a clip whose key was made for another voice is refused (stale inventory)
    const badPath = join(dir, 'voices-bad.json')
    await writeFile(badPath, JSON.stringify({ voice, styleVersion: 1, clips: [{ ...clips[2], voice: 'Charon' }] }))
    await assert.rejects(run(args(badPath, join(dir, 'vbad-out'), join(dir, 'vbad-work'), ['--dry-run']), {}), /không khớp/)

    const path = join(dir, 'voices.json')
    await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
    // batch: one job, every request with its own voice
    const out = join(dir, 'voices-out')
    const work = join(dir, 'voices-work')
    const jobs0 = mock.m.jobs.size
    assert.equal(await run(args(path, out, work), env()), 0)
    assert.equal(mock.m.jobs.size, jobs0 + 1)
    const job = [...mock.m.jobs.values()].at(-1)
    const sent = Object.fromEntries(job.requests.map((r) => [r.metadata.key, voiceOf(r.request)]))
    assert.deepEqual(clips.map((c) => sent[c.key]), ['Gacrux', 'Gacrux', 'Puck', 'Kore', 'Kore'])
    const man = await checkClips(out, clips)
    assert.equal(man.clips[clips[0].key].v, 'Gacrux')
    assert.equal(man.clips[clips[3].key].v, undefined)
    const state = JSON.parse(await readFile(join(work, 'batches.json'), 'utf8'))
    assert.deepEqual(state.jobs[0].clips[0], { key: clips[0].key, text: clips[0].text, mode: 'connected', voice: 'Gacrux', accent: 'light British accent' })
    // sequential: the same voices
    const seqOut = join(dir, 'voices-seq-out')
    const gen0 = mock.m.calls.length
    assert.equal(await run(args(path, seqOut, join(dir, 'voices-seq-work'), ['--mode', 'sequential']), env()), 0)
    const seqVoices = mock.m.calls.slice(gen0).filter((c) => c.path.endsWith(':generateContent')).map((c) => [c.body.contents[0].parts[0].text, voiceOf(c.body)])
    assert.equal(seqVoices.length, clips.length)
    for (const [text, v] of seqVoices) assert.ok(['Gacrux', 'Puck', 'Kore'].includes(v), `${text}: ${v}`)
    assert.ok(seqVoices.some(([t, v]) => t === 'What can I get you today' && v === 'Puck'))
  })

  test('only the fake key was ever sent', () => {
    assert.deepEqual([...mock.m.keysSeen], [FAKE_KEY])
  })
})

describe('audio-lib', () => {
  test('MP3 encode → frame scan; truncated or foreign data is rejected', () => {
    const s = new Int16Array(SR) // 1 s
    for (let i = 0; i < s.length; i++) s[i] = Math.round(5000 * Math.sin((2 * Math.PI * 300 * i) / SR))
    const mp3 = encodeMp3(s, SR, 40)
    const scan = scanMp3(mp3)
    assert.ok(scan.ok)
    assert.ok(Math.abs(scan.durationMs - 1000) < 120, String(scan.durationMs))
    assert.ok(mp3.length > 4000 && mp3.length < 6500, `~5 kB/s at 40 kbps, got ${mp3.length}`)
    assert.equal(scanMp3(mp3.subarray(0, mp3.length - 10)).ok, false)
    assert.equal(scanMp3(new Uint8Array([1, 2, 3, 4, 5])).ok, false)
  })

  test('trimSilence keeps a pad around the sound; all-silence is left alone', () => {
    const s = new Int16Array(SR)
    for (let i = 12000; i < 14400; i++) s[i] = 5000
    const t = trimSilence(s, SR, { padMs: 100 })
    assert.equal(t.length, 2400 + 2 * 2400)
    assert.equal(trimSilence(new Int16Array(100), SR).length, 100)
  })

  test('splitBundleSpeech partitions short mid-sentence gaps into the expected sentence count', () => {
    // Like the live Westbay halt pack: inter- and mid-sentence quiet both ~0.7 s → fixed high floor under-splits.
    const tone = (sec) => {
      const s = new Int16Array(Math.round(sec * SR))
      s.fill(8000)
      return s
    }
    const quiet = (sec) => new Int16Array(Math.round(sec * SR))
    // ~15–20 chars each so 0.9 s of tone lands near 50–70 ms/char (gate is 35–150)
    const texts = [
      'alpha line here ok',
      'bravo spoken words',
      'charlie next phrase',
      'delta another bit',
      'echo final sentence',
    ]
    const chunks = []
    for (let i = 0; i < texts.length; i++) {
      if (i) chunks.push(quiet(0.75))
      chunks.push(tone(0.45), quiet(0.55), tone(0.45))
    }
    const joined = new Int16Array(chunks.reduce((n, c) => n + c.length, 0))
    let at = 0
    for (const c of chunks) {
      joined.set(c, at)
      at += c.length
    }
    assert.equal(splitOnLongSilence(joined, SR, { minSilenceMs: 1100 }).length, 1, 'fixed high floor under-splits')
    const parts = splitBundleSpeech(joined, SR, texts, { minSilenceMs: 280, padMs: 120 })
    assert.equal(parts.length, 5)
    for (let i = 0; i < 5; i++) {
      const ms = Math.round((parts[i].length / SR) * 1000)
      assert.ok(msPerCharOk(ms, texts[i]), `line ${i + 1} ${ms} ms`)
    }
    assert.equal(partitionRegionsByDuration([[0, 10], [20, 30]], ['a', 'b', 'c'], SR), null)
  })

  test('splitBundleSpeech keeps both clauses of a two-sentence pack line together', () => {
    // Live failure: "Mrs Lam…. Lass weeker…" paused like a pack boundary; duration-only DP gave cut 2 only the first clause.
    const tone = (sec) => {
      const s = new Int16Array(Math.round(sec * SR))
      s.fill(8000)
      return s
    }
    const quiet = (sec) => new Int16Array(Math.round(sec * SR))
    const texts = [
      'Six, Mei. I am nodda fishing boat.',
      "Mrs Lam is Mei's neighbour. Lass weeker bank ranger.",
      'Well, her bank. A very polite young man said so.',
    ]
    // 1+2+2 clause blobs with ~0.7 s gaps (same as between pack lines)
    const seq = [
      tone(1.0),
      quiet(0.7),
      tone(0.9),
      quiet(0.7),
      tone(0.9),
      quiet(0.7),
      tone(0.8),
      quiet(0.7),
      tone(0.9),
    ]
    const joined = new Int16Array(seq.reduce((n, c) => n + c.length, 0))
    let at = 0
    for (const c of seq) {
      joined.set(c, at)
      at += c.length
    }
    const parts = splitBundleSpeech(joined, SR, texts, { minSilenceMs: 280, padMs: 120 })
    assert.equal(parts.length, 3)
    // line 2 must cover BOTH clause tones (~0.9+0.9s plus pads/gaps), not a single ~0.9s blob
    const ms2 = Math.round((parts[1].length / SR) * 1000)
    assert.ok(ms2 > 1600, `line 2 should keep both clauses, got ${ms2} ms`)
    assert.ok(msPerCharOk(ms2, texts[1]), `line 2 ${ms2} ms`)
  })

  test('splitBundleSpeech refuses a reply that could be cut two ways instead of guessing', () => {
    const tone = (sec) => new Int16Array(Math.round(sec * SR)).fill(8000)
    const quiet = (sec) => new Int16Array(Math.round(sec * SR))
    // three equal blobs, equal quiets, two equal lines: [1][2 3] and [1 2][3] are mirror images
    const seq = [tone(0.8), quiet(0.6), tone(0.8), quiet(0.6), tone(0.8)]
    const joined = new Int16Array(seq.reduce((n, c) => n + c.length, 0))
    let at = 0
    for (const c of seq) {
      joined.set(c, at)
      at += c.length
    }
    const parts = splitBundleSpeech(joined, SR, ['one two three four five', 'six seven eight nine ten'], { padMs: 120 })
    assert.equal(parts.length, 0)
    assert.match(parts.why, /hai cách/)
    // fewer quiet stretches than lines: said plainly
    const short = splitBundleSpeech(tone(1), SR, ['a b c', 'd e f'])
    assert.equal(short.length, 0)
    assert.match(short.why, /1 đoạn nói, cần 2/)
  })

  test('a breath or a sigh in the quiet between pack lines goes to its line and never makes a cut', () => {
    const tone = (sec, amp = 8000) => new Int16Array(Math.round(sec * SR)).fill(amp)
    const quiet = (sec) => new Int16Array(Math.round(sec * SR))
    const cat = (...xs) => {
      const all = new Int16Array(xs.reduce((n, x) => n + x.length, 0))
      let at = 0
      for (const x of xs) {
        all.set(x, at)
        at += x.length
      }
      return all
    }
    const texts = ['alpha line here ok', "Yeah, I'm fine. Just a long day.", 'echo final sentence']
    // ~2 s between lines, as the pack prompt asks; line 2 starts with a soft breath and ends with a sigh, each with
    // a quiet stretch of its own on both sides (the old cutter saw two more "lines" and four candidate gaps)
    const pcm = cat(tone(1.0), quiet(1.3), tone(0.4, 600), quiet(0.3), tone(1.7), quiet(0.3), tone(0.5, 500), quiet(1.2), tone(1.05))
    const plan = planBundleSplit(pcm, SR, texts)
    assert.ok(plan.bounds, plan.why)
    assert.equal(plan.bounds.length, 3)
    const s = (sec) => Math.round(sec * SR)
    assert.deepEqual(plan.bounds[0], [0, s(1.0)])
    assert.deepEqual(plan.bounds[1], [s(2.3), s(5.5)], 'the breath before line 2 and the sigh after it are its own')
    assert.deepEqual(plan.bounds[2], [s(6.7), pcm.length])
    assert.deepEqual(plan.lines.map((l) => l.breathMs), [0, 1500, 0])
    // the cut clips pass the pace check: the breath is not counted as words
    const parts = splitBundleSpeech(pcm, SR, texts, { padMs: 120 })
    assert.equal(parts.length, 3)
    assert.deepEqual(bundleLineProblems(texts.map((text) => ({ text })), parts, SR), [null, null, null])
  })

  test('a pack Gemini stopped in the middle of a sound is told apart from one that fades out (Max S8, 2026-12-18)', () => {
    const tone = (sec, amp = 8000) => new Int16Array(Math.round(sec * SR)).fill(amp)
    const quiet = (sec) => new Int16Array(Math.round(sec * SR))
    const cat = (...xs) => {
      const all = new Int16Array(xs.reduce((n, x) => n + x.length, 0))
      let at = 0
      for (const x of xs) {
        all.set(x, at)
        at += x.length
      }
      return all
    }
    const fades = cat(tone(1), quiet(1.2), tone(1), quiet(0.05))
    const cutOff = cat(tone(1), quiet(1.2), tone(1))
    assert.equal(packEndsAbruptly(fades, SR), false)
    assert.equal(packEndsAbruptly(cutOff, SR), true)
    assert.ok(packEndLevelDb(cutOff, SR) > -1)
    assert.equal(packEndLevelDb(new Int16Array(10), SR), null, 'no speech or too short: no verdict')
    // only the pack's last line is blamed; the others keep their cut
    const texts = ['alpha line here ok', 'echo final sentence']
    const parts = splitBundleSpeech(cutOff, SR, texts, { padMs: 120 })
    assert.equal(parts.length, 2)
    const probs = bundleLineProblems(texts.map((text) => ({ text })), parts, SR, { abruptEnd: true })
    assert.equal(probs[0], null)
    assert.match(probs[1], /kết thúc cụt/)
    assert.deepEqual(bundleLineProblems(texts.map((text) => ({ text })), parts, SR), [null, null])
  })

  test('breath detection never turns an uncertain pack into a cut: a soft line or a two-way pack is still refused', () => {
    const tone = (sec, amp = 8000) => new Int16Array(Math.round(sec * SR)).fill(amp)
    const quiet = (sec) => new Int16Array(Math.round(sec * SR))
    const cat = (...xs) => {
      const all = new Int16Array(xs.reduce((n, x) => n + x.length, 0))
      let at = 0
      for (const x of xs) {
        all.set(x, at)
        at += x.length
      }
      return all
    }
    // a whole line said as softly as a breath is taken for one: a line short, the pack is refused (halt), not mis-cut
    const soft = splitBundleSpeech(cat(tone(1.2), quiet(0.8), tone(0.3, 600), quiet(0.8), tone(1.2)), SR, ['one two three', 'ok', 'four five six'])
    assert.equal(soft.length, 0)
    assert.match(soft.why, /2 đoạn nói, cần 3/)
    // the mirror-image pack stays refused with a breath in one of its quiets
    const twoWay = cat(tone(0.8), quiet(0.3), tone(0.3, 500), quiet(0.3), tone(0.8), quiet(0.6), tone(0.8))
    const parts = splitBundleSpeech(twoWay, SR, ['one two three four five', 'six seven eight nine ten'], { padMs: 120 })
    assert.equal(parts.length, 0)
    assert.match(parts.why, /hai cách/)
  })

  test('findBreaths and attachBreaths (pure)', () => {
    const env = (...runs) => Float64Array.from(runs.flatMap(([db, n]) => Array(n).fill(db)))
    const opts = { minGap: 25, maxFrames: 90, belowDb: 18 }
    // breath (30..50); a word; a soft sound too long for a breath; a soft sound with a short dip inside (one breath)
    const e = env([-90, 30], [-35, 20], [-90, 30], [-12, 50], [-90, 30], [-36, 100], [-90, 30], [-35, 10], [-90, 5], [-35, 10], [-90, 30])
    assert.deepEqual(findBreaths(e, -45, -12, opts), [[30, 50], [290, 315]])
    const lines = [[10, 20], [50, 60]]
    assert.deepEqual(attachBreaths(lines, [[2, 5]]), [[2, 20], [50, 60]], 'before the first line: its own')
    assert.deepEqual(attachBreaths(lines, [[22, 25]]), [[10, 25], [50, 60]], 'nearer the line before: a sigh after it')
    assert.deepEqual(attachBreaths(lines, [[44, 47]]), [[10, 20], [44, 60]], 'nearer the next line: a breath before it')
    assert.deepEqual(attachBreaths(lines, [[34, 36]]), [[10, 20], [34, 60]], 'halfway: the next line')
    assert.deepEqual(attachBreaths(lines, [[62, 64]]), [[10, 20], [50, 64]], 'after the last line: its own')
    assert.deepEqual(attachBreaths(lines, [[12, 14]]), lines, 'inside a line: nothing moves')
    assert.deepEqual(lines, [[10, 20], [50, 60]], 'the input is not changed')
  })

  test('the pack prompt keeps silence between lines but welcomes breaths and sighs inside them', () => {
    assert.match(BUNDLE_STYLE_EXTRA, /two full seconds/)
    assert.match(BUNDLE_STYLE_EXTRA, /sigh/)
    assert.doesNotMatch(BUNDLE_STYLE_EXTRA, /no breath/i)
  })

  test('splitOnLongSilence finds tones separated by ≥700 ms quiet', () => {
    const tone = (n) => {
      const a = new Int16Array(n)
      a.fill(8000)
      return a
    }
    const gap = new Int16Array(SR) // 1 s silence
    const lens = [4800, 3600, 2400]
    const joined = new Int16Array(lens.reduce((n, L) => n + L, 0) + 2 * gap.length)
    let at = 0
    for (let k = 0; k < lens.length; k++) {
      if (k) {
        joined.set(gap, at)
        at += gap.length
      }
      joined.set(tone(lens[k]), at)
      at += lens[k]
    }
    const parts = splitOnLongSilence(joined, SR, { minSilenceMs: 700, minSpeechMs: 80 })
    assert.equal(parts.length, 3)
    assert.equal(parts[0].length, 4800)
    assert.equal(parts[1].length, 3600)
    assert.equal(parts[2].length, 2400)
    // padMs: 120 ms (2880 samples) of quiet kept each side, never past the clip's ends
    const padded = splitOnLongSilence(joined, SR, { minSilenceMs: 700, minSpeechMs: 80, padMs: 120 })
    assert.deepEqual(padded.map((p) => p.length), [4800 + 2880, 3600 + 2 * 2880, 2400 + 2880])
    // a pad wider than half the gap stops at the middle, so two cuts never share a sample
    const wide = splitOnLongSilence(joined, SR, { minSilenceMs: 700, minSpeechMs: 80, padMs: 900 })
    assert.equal(wide.reduce((n, p) => n + p.length, 0), joined.length)
    assert.equal(msPerCharOk(600, 'abcdefghij'), true) // 60 ms/char
    assert.equal(msPerCharOk(200, 'abcdefghij'), false)
  })

  test('parseWav reads the data chunk', async () => {
    const wav = (await importApp('/src/core/ai/wav.ts')).pcmToWav(new Uint8Array([1, 0, 2, 0]))
    const w = parseWav(wav)
    assert.equal(w.sampleRate, 24000)
    assert.equal(w.data.length, 4)
  })

  test('redact and base URL guard', () => {
    assert.equal(redact(`x ${FAKE_KEY} y`, FAKE_KEY), 'x [key] y')
    assert.equal(redact('k AIzaSyA1234567890123456789012345678901234 k', ''), 'k [key] k')
    const official = 'https://generativelanguage.googleapis.com/v1beta'
    assert.equal(resolveBaseUrl('', official), official)
    assert.equal(resolveBaseUrl('http://127.0.0.1:9/v1beta/', official), 'http://127.0.0.1:9/v1beta')
    assert.throws(() => resolveBaseUrl('http://generativelanguage.googleapis.com/v1beta', official))
    assert.throws(() => resolveBaseUrl('https://evil.test/v1beta', official))
  })

  test('limiter spaces starts and honours pauseUntil', async () => {
    const l = createLimiter({ rpm: 600, concurrency: 1 }) // 100 ms apart
    const t0 = Date.now()
    const starts = []
    for (let i = 0; i < 3; i++) {
      const release = await l.acquire()
      starts.push(Date.now() - t0)
      release()
    }
    assert.ok(starts[2] >= 190, String(starts))
    l.pauseUntil(Date.now() + 200)
    const t1 = Date.now()
    ;(await l.acquire())()
    assert.ok(Date.now() - t1 >= 190)
  })

  test('batch response shapes', () => {
    assert.equal(batchState({ metadata: { state: 'BATCH_STATE_SUCCEEDED' } }), 'BATCH_STATE_SUCCEEDED')
    assert.equal(batchState({ state: 'JOB_STATE_RUNNING' }), 'JOB_STATE_RUNNING')
    assert.deepEqual(inlinedResponses({ response: { inlinedResponses: { inlinedResponses: [1] } } }), [1])
    assert.deepEqual(inlinedResponses({ dest: { inlinedResponses: [2] } }), [2])
    assert.equal(inlinedResponses({ response: {} }), null)
  })
})

test('renameRetry retries a Windows-style EPERM and then succeeds', async () => {
  const { renameRetry } = await import('./audio-lib.mjs')
  const { mkdtemp, writeFile: wf, readFile: rf, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join: j } = await import('node:path')
  const dir = await mkdtemp(j(tmpdir(), 'rr-'))
  const from = j(dir, 'a.tmp')
  const to = j(dir, 'a.json')
  await wf(from, '{"ok":true}')
  await renameRetry(from, to)
  assert.equal(await rf(to, 'utf8'), '{"ok":true}')
  await assert.rejects(renameRetry(j(dir, 'missing.tmp'), to, 3), { code: 'ENOENT' })
  await rm(dir, { recursive: true, force: true })
})

test("Westbay's optional groups: made only when asked for (--source), counted by group in a dry run", () => {
  const optional = ['city-scenes', 'city-jobs']
  const clips = [
    { key: 'a', text: 'A town line.', mode: 'connected', source: 'town' },
    { key: 'b', text: 'A job line said by Rico.', mode: 'connected', source: 'city-jobs', voice: 'Sadachbia' },
    { key: 'c', text: 'A scene line.', mode: 'connected', source: 'city-scenes', voice: 'Aoede' },
    // a clip a required source shares is required
    { key: 'd', text: 'Shared.', mode: 'connected', source: 'town', sources: ['town', 'city-jobs'] },
  ]
  const keys = (list) => list.map((c) => c.key).sort().join('')
  assert.equal(keys(chooseMissing(clips, optional, null, null)), 'ad')
  assert.equal(keys(chooseMissing(clips, optional, ['city-jobs'], null)), 'abd')
  assert.equal(keys(chooseMissing(clips, optional, ['all'], null)), 'abcd')
  assert.equal(keys(chooseMissing(clips, optional, null, ['city-scenes'])), 'acd')
  assert.deepEqual(parseArgs(['--source', 'city-jobs,city-dispatch']).source, ['city-jobs', 'city-dispatch'])
  assert.deepEqual(parseArgs(['--with', 'all']).source, ['all'])
  assert.deepEqual(parseArgs(['--who', 'Rico,marcus']).who, ['rico', 'marcus'])
  const report = optionalReport(clips, optional, ['city-jobs']).join(' / ')
  assert.match(report, /city-scenes\s+1 clip/)
  assert.match(report, /city-jobs\s+1 clip.*\[đang chọn\]/)
  assert.match(report, /Sadachbia 1/)
})

test('--who keeps only clips of those Westbay people (voice + accent)', () => {
  const norm = (a) => (typeof a === 'string' ? a.replace(/\s+/g, ' ').trim() : '')
  const cityVoices = {
    rico: { voice: 'Sadachbia', accent: 'quick taxi' },
    nora: { voice: 'Aoede', accent: 'warm florist' },
    fay: { voice: 'Aoede', accent: 'breezy tickets' },
  }
  const missing = [
    { key: '1', voice: 'Sadachbia', accent: 'quick taxi' },
    { key: '2', voice: 'Aoede', accent: 'warm florist' },
    { key: '3', voice: 'Aoede', accent: 'breezy tickets' },
    { key: '4', voice: 'Kore' },
  ]
  assert.deepEqual(
    filterMissingByWho(missing, ['rico'], cityVoices, norm).map((c) => c.key),
    ['1'],
  )
  assert.deepEqual(
    filterMissingByWho(missing, ['nora', 'fay'], cityVoices, norm).map((c) => c.key).sort(),
    ['2', '3'],
  )
  assert.throws(() => filterMissingByWho(missing, ['nope'], cityVoices, norm), /CITY_VOICES/)
})

test('play order: the town first, then Westbay group by group, episode 1 before 2; packs follow their first line', () => {
  const optional = ['city-scenes', 'city-jobs', 'city-dispatch', 'city-shifts', 'city-romance', 'city-radio']
  const c = (key, source, ref, part = 'main', voice = 'V') => ({ key, source, sources: [source], ref, part, voice, style: 's', text: key })
  const list = [
    c('romance', 'city-romance', 'rico-confess#0'),
    c('job', 'city-jobs', 'job-m2-01'),
    c('rico2', 'city-scenes', 'ct-rico-2-1'),
    c('nora1', 'city-scenes', 'ct-nora-1-1'),
    c('rico1', 'city-scenes', 'ct-rico-1-1'),
    c('townCareful', 'town', 'square-1-01', 'careful'),
    c('town2', 'town', 'square-2-01'),
    c('town1', 'town', 'cafe-1-03'),
  ]
  const order = playOrder(list, optional).map((x) => x.key)
  assert.deepEqual(order, ['town1', 'townCareful', 'town2', 'nora1', 'rico1', 'rico2', 'job', 'romance'])
  // packs: the earliest lines of every voice first, not every line of the first voice met
  const v = (key, voice) => c(key, 'city-scenes', `ct-x-${key.slice(-1)}-1`, 'main', voice)
  const packs = packBundles(playOrder([v('a1', 'A'), v('a2', 'A'), v('a3', 'A'), v('a4', 'A'), v('b1', 'B'), v('b2', 'B')], optional), 2)
  assert.deepEqual(packs.map((p) => p.map((x) => x.key).join('+')), ['a1+a2', 'b1+b2', 'a3+a4'])
  // a voice remade (FIRST_VOICES) comes before everything, even the town's episode 1
  assert.deepEqual(FIRST_VOICES.map((v) => v.voice), ['Zephyr', 'Achernar'])
  const zoe = { ...c('zoe', undefined, 'cinema-3-01', 'main', 'Zephyr') }
  const first = playOrder([c('town1', undefined, 'cafe-1-01', 'main', 'Aoede'), zoe], optional)
  assert.deepEqual(first.map((x) => x.key), ['zoe', 'town1'])
  // Priya (Achernar + her own note) right after Zoe, even her romance lines before the town; Lily and Shona
  // (Achernar, other notes) keep their usual place
  const achernar = (key, source, ref, accent) => ({ ...c(key, source, ref, 'main', 'Achernar'), accent })
  const priya = achernar('priya', 'city-romance', 'priya-confess#0', FIRST_VOICES[1].accent)
  const lily = achernar('lily', undefined, 'park-1-02', 'sweet, soft voice of a young woman')
  const shona = achernar('shona', 'city-scenes', 'ct-shona-1-1', 'careful, quiet, low voice of a personal assistant')
  const ranked = playOrder([shona, lily, priya, c('town1', undefined, 'cafe-1-01', 'main', 'Aoede'), zoe], optional)
  assert.deepEqual(ranked.map((x) => x.key), ['zoe', 'priya', 'lily', 'town1', 'shona'])
})

test("FIRST_VOICES' Priya is her CITY_VOICES voice and note, exactly as the inventory carries it", async () => {
  const { CITY_VOICES } = await importApp('/src/core/town/cityVoices.ts')
  const { normalizeAccent } = await importApp('/src/core/audioKey.ts')
  assert.equal(FIRST_VOICES[1].voice, CITY_VOICES.priya.voice)
  assert.equal(FIRST_VOICES[1].accent, normalizeAccent(CITY_VOICES.priya.accent))
  // nobody else shares that voice and note
  const same = Object.entries(CITY_VOICES).filter(([, v]) => v.voice === FIRST_VOICES[1].voice && normalizeAccent(v.accent) === FIRST_VOICES[1].accent)
  assert.deepEqual(same.map(([k]) => k), ['priya'])
})

test('--bundle packs by voice+style; --limit caps packs; batch mode becomes sequential', () => {
  assert.equal(parseArgs(['--bundle', '30', '--mode', 'batch']).mode, 'sequential')
  assert.equal(parseArgs(['--bundle', '30']).bundle, 30)
  assert.equal(parseArgs(['--bundle', '5']).haltOnPackFail, true, 'bundle defaults to halt for owner review')
  assert.equal(parseArgs(['--bundle', '5', '--no-halt-on-pack-fail']).haltOnPackFail, false)
  assert.equal(parseArgs([]).haltOnPackFail, false, 'no bundle → halt off')
  assert.throws(() => parseArgs(['--bundle', '1']), /--bundle/)
  const same = (n, voice, style) =>
    Array.from({ length: n }, (_, i) => ({ key: `${voice}${i}`, text: `Hello line number ${i} please`, voice, style }))
  const packs = packBundles([...same(5, 'Rasalgethi', 's1'), ...same(3, 'Puck', 's1')], 3)
  assert.equal(packs.length, 3) // 2+1 for Rasalgethi, 1 for Puck
  assert.deepEqual(
    packs.map((p) => p.length).sort((a, b) => b - a),
    [3, 2, 3].sort((a, b) => b - a),
  )
  const clips = same(2, 'Kore', 's')
  const cut = (msPerChar, c) => new Int16Array(Math.round((msPerChar / 1000) * c.text.length * SR))
  // median (68) and brisk end (48) pass; ~40 is under the shipped floor (truncated second clause, owner 2026-12-04)
  assert.equal(checkBundleCuts(clips, [cut(68, clips[0]), cut(68, clips[1])], SR), null)
  assert.equal(checkBundleCuts(clips, [cut(48, clips[0]), cut(48, clips[1])], SR), null)
  assert.match(checkBundleCuts(clips, [cut(68, clips[0])], SR), /cắt ra 1/)
  // 44.6 ms/char (the Sadachbia line that halted a pack at the old floor of 45) passes; 37 is rushed
  assert.equal(checkBundleCuts(clips, [cut(44.6, clips[0]), cut(68, clips[1])], SR), null)
  assert.match(checkBundleCuts(clips, [cut(37, clips[0]), cut(68, clips[1])], SR), /câu 1 quá nhanh/)
})

test('--bundle: one generateContent yields three MP3s (same voice)', async () => {
  const texts = [
    'Bundle pack line alpha hello friends today',
    'Bundle pack line beta please listen carefully',
    'Bundle pack line gamma another spoken sentence',
  ]
  const clips = texts.map((text, i) => ({
    key: audioKey('connected', text),
    text,
    mode: 'connected',
    source: 'dictation',
    ref: `b${i}`,
    part: 'main',
    sources: ['dictation'],
    refs: [],
    browserOnly: false,
  }))
  const path = join(dir, 'bundle-inv.json')
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  const out = join(dir, 'bundle-out')
  const work = join(dir, 'bundle-work')
  const before = genCalls()
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '5', '--limit', '1', '--concurrency', '1']), env()), 0)
  assert.equal(genCalls() - before, 1, 'one TTS request for the whole pack')
  const man = await readManifest(out)
  for (const c of clips) {
    assert.ok(man.clips[c.key], c.key)
    const scan = scanMp3(new Uint8Array(await readFile(join(out, `${c.key}.mp3`))))
    assert.ok(scan.ok, scan.error)
  }
  const body = mock.m.calls.filter((c) => c.path.endsWith(':generateContent')).at(-1).body
  const spoken = body.contents[0].parts[0].text
  assert.ok(spoken.includes(BUNDLE_SEP))
  assert.ok(spoken.includes(texts[0]) && spoken.includes(texts[2]))
  assert.match(body.contents[0].parts[0].speechMetadata.style, /two full seconds/i)
  assert.match(body.contents[0].parts[0].speechMetadata.style, /CRITICAL pace|Never speed up|exact same speed/i)
  // no seconds per sentence: they asked for slower than the shipped clips
  assert.doesNotMatch(body.contents[0].parts[0].speechMetadata.style, /Aim for|seconds;/)
})

test('--bundle: a split it cannot be sure of is retried as two halves, then left for the next run (no halt)', async () => {
  const texts = [
    'Halves line one NOSPLIT so this half cannot be cut',
    'Halves line two stays with line one in its half',
    'Halves line three is in the half that cuts cleanly',
    'Halves line four is in the half that cuts cleanly too',
  ]
  const clips = texts.map((text, i) => ({
    key: audioKey('connected', text),
    text,
    mode: 'connected',
    source: 'dictation',
    ref: `hv${i}`,
    part: 'main',
    sources: ['dictation'],
    refs: [],
    browserOnly: false,
  }))
  const path = join(dir, 'halves-inv.json')
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  const out = join(dir, 'halves-out')
  const work = join(dir, 'halves-work')
  const before = genCalls()
  const code = await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '5', '--limit', '3', '--concurrency', '1']), env())
  assert.notEqual(code, 5, 'no halt')
  assert.equal(genCalls() - before, 3, 'the pack of 4, then its two halves; nothing one by one')
  assert.ok(!existsSync(join(work, 'bundle-halt.json')))
  const man = await readManifest(out)
  assert.ok(!man.clips?.[clips[0].key] && !man.clips?.[clips[1].key], 'the unsure half writes nothing')
  assert.ok(man.clips[clips[2].key] && man.clips[clips[3].key], 'the clean half is kept')
})

test('--bundle --raw only speaks (packs wait in <work>/packs); --cut-packs cuts them with no key', async () => {
  const texts = [
    'Raw pack line one about the harbour and the boats',
    'Raw pack line two about the market on Saturday',
    'Raw pack line three NOSPLIT so this pack cannot be cut',
    'Raw pack line four waits in the same unsure pack',
  ]
  const clips = texts.map((text, i) => ({
    key: audioKey('connected', text),
    text,
    mode: 'connected',
    source: 'dictation',
    ref: `rw${i}`,
    part: 'main',
    sources: ['dictation'],
    refs: [],
    browserOnly: false,
  }))
  const path = join(dir, 'raw-inv.json')
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  const out = join(dir, 'raw-out')
  const work = join(dir, 'raw-work')
  const before = genCalls()
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1']), env())
  assert.equal(genCalls() - before, 2, 'two packs of two, one request each')
  assert.deepEqual(await readdir(out), [], 'a raw run writes no clip and no manifest')
  const waiting = (await readdir(join(work, 'packs'))).filter((f) => f.endsWith('.json'))
  assert.equal(waiting.length, 2)
  // a second raw run does not ask again for lines waiting to be cut
  const again = genCalls()
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1']), env())
  assert.equal(genCalls() - again, 0)
  // cutting needs no key and makes no request
  const cut = genCalls()
  assert.equal(await run(args(path, out, work, ['--cut-packs']), { ...env(), GEMINI_API_KEY: '' }), 0)
  assert.equal(genCalls() - cut, 0)
  const man = await readManifest(out)
  assert.ok(man.clips[clips[0].key] && man.clips[clips[1].key], 'the clean pack is cut and kept')
  assert.ok(!man.clips[clips[2].key] && !man.clips[clips[3].key], 'the unsure pack writes nothing')
  assert.equal((await readdir(join(work, 'packs', 'done'))).filter((f) => f.endsWith('.json')).length, 1)
  assert.equal((await readdir(join(work, 'packs', 'left'))).filter((f) => f.endsWith('.json')).length, 1)
  // the silence splitter refused it, so Whisper was asked; with no Python to run it the pack stays left as before
  assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /Không chạy được Whisper, các gói này để lại như cũ/)
  // its lines are missing again for the next raw run
  const next = genCalls()
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1']), env())
  assert.equal(genCalls() - next, 1)
  assert.throws(() => parseArgs(['--raw']), /--bundle/)
})

test('--raw: a run waiting for its answer never drops the clips a --cut-packs run lists meanwhile', async () => {
  const { path, out, work } = await connectedInv('rawcut', [
    'Raw and cut line one is about the harbour',
    'Raw and cut line two is about the market',
    'Raw and cut line three is about the garden',
    'Raw and cut line four is about the station',
  ])
  const raw = args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--limit', '1', '--concurrency', '1'])
  await run(raw, env())
  let cut = null
  mock.m.duringRequest = async () => {
    mock.m.duringRequest = null
    await run(args(path, out, work, ['--cut-packs']), { ...env(), GEMINI_API_KEY: '' })
    cut = await readManifest(out)
  }
  await run(raw, env())
  assert.equal(Object.keys(cut.clips).length, 2)
  assert.deepEqual(await readManifest(out), cut)
})

test('--raw: a pack that --cut-packs cuts while the run is still reading the clips is not asked for again', async (t) => {
  const { path, clips, out, work } = await connectedInv('rawscan', ['Raw scan line one is about the harbour', 'Raw scan line two is about the market'])
  const raw = args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1'])
  await run(raw, env())
  assert.equal((await readdir(join(work, 'packs'))).length, 2, 'one pack waits: its .wav and .json')
  // a file of no line: the run says so when it has read the clips, and that is when the whole cut (another process) happens
  await writeFile(join(out, 'no-line.mp3'), 'x')
  const print = console.log
  let cuts = 0
  t.mock.method(console, 'log', (line) => {
    print(line)
    if (cuts || !/không còn trong inventory/.test(line)) return
    cuts++
    execFileSync(process.execPath, [fileURLToPath(new URL('./generate-audio.mjs', import.meta.url)), ...args(path, out, work, ['--cut-packs'])], {
      env: { ...process.env, ...env(), GEMINI_API_KEY: '' },
      stdio: 'ignore',
    })
  })
  const before = genCalls()
  await run(raw, env())
  assert.equal(cuts, 1)
  assert.equal(genCalls() - before, 0, 'its lines are not requested a second time')
  const man = await readManifest(out)
  assert.ok(man.clips[clips[0].key] && man.clips[clips[1].key], 'the pack was cut and kept')
})

test('--raw: a pack another --raw run saves while the run is still reading the clips is not asked for again', async (t) => {
  const { path, out, work } = await connectedInv('rawtwo', ['Raw two line one is about the harbour', 'Raw two line two is about the market'])
  const raw = args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1'])
  await run(raw, env())
  // the other run's pack: out of sight at the start, in its place when the run has read the clips (it says so then, for
  // the file of no line)
  const packs = join(work, 'packs')
  const aside = join(work, 'packs-aside')
  renameSync(packs, aside)
  await writeFile(join(out, 'no-line.mp3'), 'x')
  const print = console.log
  let saved = 0
  t.mock.method(console, 'log', (line) => {
    print(line)
    if (saved || !/không còn trong inventory/.test(line)) return
    saved++
    renameSync(aside, packs)
  })
  const before = genCalls()
  await run(raw, env())
  assert.equal(saved, 1)
  assert.equal(genCalls() - before, 0, 'its lines are not requested a second time')
  assert.equal((await readdir(packs)).length, 2, 'still the one pack: its .wav and .json')
})

test('--solo-after: a line refused twice in packs is asked for alone, without the pause rule, and cuts', async () => {
  const { path, clips, out, work } = await connectedInv('solo', [
    'Solo line one NOSPLIT. Right. Of course.',
    'Solo line two sits in the same unsure pack',
  ])
  const raw = ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1']
  const cut = async () => assert.equal(await run(args(path, out, work, ['--cut-packs']), { ...env(), GEMINI_API_KEY: '' }), 0)
  for (let i = 0; i < 2; i++) {
    const before = genCalls()
    await run(args(path, out, work, raw), env())
    assert.equal(genCalls() - before, 1, 'still one pack of two before the second refusal')
    await cut()
  }
  assert.equal((await readdir(join(work, 'packs', 'left'))).filter((f) => f.endsWith('.json')).length, 2)
  const before = mock.m.calls.length
  await run(args(path, out, work, raw), env())
  const sent = mock.m.calls.slice(before).filter((c) => c.path.endsWith(':generateContent'))
  assert.equal(sent.length, 2, 'each line alone')
  for (const b of sent.map((c) => c.body)) {
    const part = b.contents[0].parts[0]
    assert.ok(!part.text.includes(BUNDLE_SEP))
    assert.equal(part.speechMetadata.style, styles.CONNECTED_STYLE, 'the style of a clip made alone, no pause rule')
  }
  await cut()
  const man = await readManifest(out)
  assert.ok(man.clips[clips[0].key] && man.clips[clips[1].key], 'both lines cut from their own replies')
  assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /2 câu bị trả về ≥ 2 lần \(packs\/left\): tạo lẻ/)
  // --solo-after 0: never alone
  assert.equal(parseArgs(['--bundle', '4', '--solo-after', '0']).soloAfter, 0)
  assert.equal(parseArgs(['--bundle', '4']).soloAfter, 2)
  assert.throws(() => parseArgs(['--bundle', '4', '--solo-after', '-1']), /--solo-after/)
})

test('refusedKeys counts the packs a key was refused in; packBundles puts those keys alone', () => {
  const metas = [{ keys: ['a', 'b'] }, { keys: ['a', 'c'] }, { keys: ['a', 'a'] }, null]
  assert.deepEqual([...refusedKeys(metas, 2)].sort(), ['a'])
  assert.deepEqual([...refusedKeys(metas, 1)].sort(), ['a', 'b', 'c'])
  assert.equal(refusedKeys(metas, 0).size, 0)
  const c = (key) => ({ key, text: `Line ${key} here`, voice: 'Puck', style: 's' })
  const packs = packBundles([c('a'), c('b'), c('c'), c('d')], 4, undefined, new Set(['b']))
  assert.deepEqual(packs.map((p) => p.map((x) => x.key).join('+')), ['a+c+d', 'b'])
  assert.deepEqual(bundleRequest([c('b')]), { text: 'Line b here', style: 's' })
  assert.notEqual(bundleRequest([c('a'), c('b')]).style, 's')
})

test('--bundle: a count it cannot match (fewer quiets than lines) is left for later, nothing written', async () => {
  const texts = ['First line about NOSPLIT bundle halt check now', 'Second line should not be generated solo']
  const clips = texts.map((text, i) => ({
    key: audioKey('connected', text),
    text,
    mode: 'connected',
    source: 'dictation',
    ref: `h${i}`,
    part: 'main',
    sources: ['dictation'],
    refs: [],
    browserOnly: false,
  }))
  const path = join(dir, 'halt-inv.json')
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  const out = join(dir, 'halt-out')
  const work = join(dir, 'halt-work')
  const before = genCalls()
  const code = await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '5', '--limit', '1', '--concurrency', '1']), env())
  assert.notEqual(code, 5, 'no halt')
  assert.equal(genCalls() - before, 1, 'one pack request — no solo fallback')
  assert.ok(!existsSync(join(work, 'bundle-halt.json')))
  const man = await readManifest(out)
  assert.equal(Object.keys(man.clips || {}).length, 0)
})

test('--bundle --no-halt-on-pack-fail: lệch cut falls back one-by-one', async () => {
  const texts = ['NOSPLIT fallback pack line alpha hello friends', 'NOSPLIT fallback pack line beta listen up']
  const clips = texts.map((text, i) => ({
    key: audioKey('connected', text),
    text,
    mode: 'connected',
    source: 'dictation',
    ref: `f${i}`,
    part: 'main',
    sources: ['dictation'],
    refs: [],
    browserOnly: false,
  }))
  const path = join(dir, 'fb-inv.json')
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  const out = join(dir, 'fb-out')
  const work = join(dir, 'fb-work')
  const before = genCalls()
  assert.equal(
    await run(
      args(path, out, work, [
        '--mode',
        'sequential',
        '--bundle',
        '5',
        '--concurrency',
        '1',
        '--no-halt-on-pack-fail',
      ]),
      env(),
    ),
    0,
  )
  assert.equal(genCalls() - before, 3, '1 dead pack + 2 solo')
  const man = await readManifest(out)
  for (const c of clips) assert.ok(man.clips[c.key], c.key)
})

/** An inventory of connected clips (default voice) for `texts`, written as `<name>-inv.json`. */
async function connectedInv(name, texts) {
  const clips = texts.map((text, i) => ({
    key: audioKey('connected', text),
    text,
    mode: 'connected',
    source: 'dictation',
    ref: `${name}${i}`,
    part: 'main',
    sources: ['dictation'],
    refs: [],
    browserOnly: false,
  }))
  const path = join(dir, `${name}-inv.json`)
  await writeFile(path, JSON.stringify({ voice, styleVersion: 1, clips }))
  return { path, clips, out: join(dir, `${name}-out`), work: join(dir, `${name}-work`) }
}

// One "word" of 61 letters: the mock speaks it for ~6 s, a pace the splitter accepts (~100 ms a letter) but longer than
// a one-word line may be (audio-lib tooLong: 4 + 1.2 s a word), so the cut is refused when it is written.
const TOO_LONG = 'Supercalifragilisticexpialidociousandextraordinarilylongwords'

test('--bundle: a pack refused at its second cut keeps nothing, files included (all or nothing)', async () => {
  const { path, clips, out, work } = await connectedInv('undo', [
    'Undo pack line one is a perfectly ordinary sentence',
    TOO_LONG,
    'Undo pack line three never gets as far as the disk',
  ])
  const code = await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '5', '--concurrency', '1']), env())
  assert.equal(code, 5, 'a cut refused when written still halts for the owner')
  const files = (await readdir(out)).filter((f) => f.endsWith('.mp3'))
  assert.deepEqual(files, [], 'the first line, written before the second was refused, is removed')
  assert.equal(Object.keys((await readManifest(out)).clips).length, 0)
  assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /gỡ 1 clip đã ghi của gói/)
  // the next run, which lists the clips from the files, asks for the whole pack again
  const before = genCalls()
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '5', '--concurrency', '1', '--dry-run']), env())
  assert.equal(genCalls(), before)
  const counts = [...(await readFile(join(work, 'generate.log'), 'utf8')).matchAll(/đã có (\d+) .*?còn tạo (\d+) clip/g)]
  assert.deepEqual(counts.at(-1).slice(1), ['0', String(clips.length)])
})

test('--bundle: a reply that stops in the middle of a sound is left for the next run, as in --cut-packs', async () => {
  const { path, out, work } = await connectedInv('cutoff', ['Cut off pack line one is an ordinary sentence', 'Cut off pack line two CUTOFF ends too soon'])
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--concurrency', '1']), env())
  assert.deepEqual((await readdir(out)).filter((f) => f.endsWith('.mp3')), [])
  assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /để lần sau 2 câu: câu 2 kết thúc cụt/)
})

test('--cut-packs: a pack refused at its second cut keeps nothing and goes to packs/left', async () => {
  const { path, out, work } = await connectedInv('cutundo', ['Cut undo line one is a perfectly ordinary sentence', TOO_LONG])
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--raw', '--concurrency', '1']), env())
  assert.equal(await run(args(path, out, work, ['--cut-packs']), { ...env(), GEMINI_API_KEY: '' }), 0)
  assert.deepEqual((await readdir(out)).filter((f) => f.endsWith('.mp3')), [])
  assert.equal(Object.keys((await readManifest(out)).clips).length, 0)
  const left = (await readdir(join(work, 'packs', 'left'))).filter((f) => f.endsWith('.json'))
  assert.equal(left.length, 1)
  assert.match(JSON.parse(await readFile(join(work, 'packs', 'left', left[0]), 'utf8')).why, /câu 2/)
})

test('--cut-packs: the Whisper flags', async () => {
  assert.equal(parseArgs(['--cut-packs']).whisper, true, 'on by default')
  assert.equal(parseArgs(['--cut-packs', '--no-whisper']).whisper, false)
  assert.equal(parseArgs(['--cut-packs', '--whisper-model', 'small.en']).whisperModel, 'small.en')
  assert.equal(parseArgs(['--cut-packs', '--from-left']).fromLeft, true)
  assert.throws(() => parseArgs(['--from-left']), /--cut-packs/)
})

test('--bundle --limit caps every TTS request, the halves of a refused pack included', async () => {
  const { path, clips, out, work } = await connectedInv('cap', [
    'Cap line one NOSPLIT so this half cannot be cut',
    'Cap line two stays with line one in its half',
    'Cap line three is in the half that cuts cleanly',
    'Cap line four is in the half that cuts cleanly too',
  ])
  const before = genCalls()
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '5', '--limit', '2', '--concurrency', '1']), env())
  assert.equal(genCalls() - before, 2, 'the pack of 4 and its first half; the second half waits')
  assert.equal(Object.keys((await readManifest(out)).clips).length, 0)
  assert.match(await readFile(join(work, 'generate.log'), 'utf8'), /--limit 2 yêu cầu đã dùng hết: để lần sau 1 gói \(2 câu\)/)
  // the next run, packs of two and room for two: the NOSPLIT pair is left again, the clean pair is made
  await run(args(path, out, work, ['--mode', 'sequential', '--bundle', '2', '--limit', '2', '--concurrency', '1']), env())
  assert.equal(genCalls() - before, 4)
  const man = await readManifest(out)
  assert.ok(!man.clips[clips[0].key] && !man.clips[clips[1].key])
  assert.ok(man.clips[clips[2].key] && man.clips[clips[3].key])
})

test('--keys: parse rules', () => {
  const o = parseArgs(['--keys', 'abc1,abc1,xyz'])
  assert.deepEqual(o.keys, ['abc1', 'xyz'])
  assert.equal(o.mode, 'sequential', 'never the Batch API')
  assert.throws(() => parseArgs(['--keys', 'abc', '--bundle', '5']), /--bundle/)
  assert.throws(() => parseArgs(['--keys', 'abc', '--cut-packs']), /--cut-packs/)
  assert.throws(() => parseArgs(['--keys', 'abc', '--who', 'lily']), /--who/)
  assert.throws(() => parseArgs(['--keys', 'Bad.mp3']), /không phải key/)
})

test('--keys: remakes the chosen clip alone; the old file is moved aside, never deleted, and moved back on failure', async () => {
  const texts = [...textsFor('Keys clip', 3), 'SHORTCLIP keys broken']
  const { path, clips, out, work } = await connectedInv('keys', texts)
  const good = clips.slice(0, 3)
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 3, 'the broken one fails')
  const k = good[1].key
  const oldBytes = await readFile(join(out, `${k}.mp3`))
  // no key / unknown key: refused before anything moves
  await assert.rejects(run(args(path, out, work, ['--keys', k]), {}), /GEMINI_API_KEY/)
  await assert.rejects(run(args(path, out, work, ['--keys', 'zzzzzz']), env()), /không có trong inventory/)
  assert.ok(existsSync(join(out, `${k}.mp3`)))
  assert.ok(!existsSync(join(work, 'replaced')))

  const before1 = genCalls()
  assert.equal(await run(args(path, out, work, ['--keys', k]), env()), 0)
  assert.equal(genCalls() - before1, 1, 'one request, that clip only')
  const part = mock.m.calls.filter((c) => c.path.endsWith(':generateContent')).at(-1).body.contents[0].parts[0]
  assert.equal(part.text, good[1].text)
  assert.doesNotMatch(part.speechMetadata.style, /two full seconds/, 'alone, no pack rule')
  const moved = await readdir(join(work, 'replaced'))
  assert.deepEqual(moved.map((f) => f.replace(/\..*\./, '.')).sort(), [`${k}.mp3`, `${k}.wav`])
  assert.deepEqual(await readFile(join(work, 'replaced', moved.find((f) => f.endsWith('.mp3')))), oldBytes)
  assert.ok(scanMp3(new Uint8Array(await readFile(join(out, `${k}.mp3`)))).ok)
  assert.deepEqual(Object.keys((await readManifest(out)).clips).sort(), good.map((c) => c.key).sort())

  // a clip whose remake fails: its old file comes back, in place and in the manifest (exit 3 as for any failed clip)
  const broken = clips[3].key
  await writeFile(join(out, `${broken}.mp3`), oldBytes)
  assert.equal(await run(args(path, out, work, ['--keys', broken]), env()), 3)
  assert.deepEqual(await readFile(join(out, `${broken}.mp3`)), oldBytes)
  assert.ok((await readManifest(out)).clips[broken])
  assert.equal((await readdir(join(work, 'replaced'))).filter((f) => f.startsWith(broken)).length, 0)
})

test('--keys: the chosen files stay in place until everything before the first request has gone well', async () => {
  const { path, clips, out, work } = await connectedInv('keyscan', textsFor('Keys scan', 2))
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
  // the read of the clips stops half way (here: a folder where a clip should be), as a Ctrl+C there would
  await rm(join(out, `${clips[1].key}.mp3`))
  await mkdir(join(out, `${clips[1].key}.mp3`))
  await assert.rejects(run(args(path, out, work, ['--keys', clips[0].key]), env()))
  assert.ok(existsSync(join(out, `${clips[0].key}.mp3`)))
  assert.ok(!existsSync(join(work, 'replaced')))
})

test('a clip file put over the old one is listed with its own duration, without a key and with other clips missing', async () => {
  const { path, clips, out, work } = await connectedInv('redate', textsFor('Redate clip', 2))
  const file = join(out, `${clips[0].key}.mp3`)
  const pcm = (sec) => {
    const b = toneBuf(sec)
    return new Int16Array(b.buffer, b.byteOffset, b.length / 2)
  }
  const noKey = () => assert.rejects(run(args(path, out, work, ['--mode', 'sequential']), {}), /GEMINI_API_KEY/)
  await mkdir(out)
  await writeFile(file, encodeMp3(pcm(0.8), SR, 40))
  await noKey()
  const first = await readManifest(out)
  assert.equal(first.clips[clips[0].key].f, `${clips[0].key}.mp3`, 'the files are listed before the run stops for want of a key')
  // the few ms an encoder adds are not another take: the listed duration (the clip's URL) stays
  first.clips[clips[0].key].d -= 60
  await writeFile(join(out, 'manifest.json'), JSON.stringify(first))
  await noKey()
  assert.deepEqual(await readManifest(out), first)
  await writeFile(file, encodeMp3(pcm(2.4), SR, 40))
  await noKey()
  const second = await readManifest(out)
  assert.ok(Math.abs(second.clips[clips[0].key].d - 2400) < 100, `d ${second.clips[clips[0].key].d}`)
  assert.notEqual(second.generatedAt, first.generatedAt)
})

test('manifest generatedAt changes only when the clips do (the service worker names its cache after it)', async () => {
  const { path, clips, out, work } = await connectedInv('stamp', textsFor('Stamp clip', 3))
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
  const first = await readManifest(out)
  await new Promise((r) => setTimeout(r, 5))
  // nothing to make: same stamp (with and without a key)
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
  assert.equal((await readManifest(out)).generatedAt, first.generatedAt)
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), {}), 0)
  assert.equal((await readManifest(out)).generatedAt, first.generatedAt)
  // a clip re-made (re-encoded from its kept WAV): a new stamp
  await rm(join(out, `${clips[0].key}.mp3`))
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), {}), 0)
  const second = await readManifest(out)
  assert.notEqual(second.generatedAt, first.generatedAt)
  assert.deepEqual(Object.keys(second.clips).sort(), clips.map((c) => c.key).sort())
})

test('manifestStamp and keepEngine (pure)', () => {
  const old = { generatedAt: 'T0', clips: { a: { f: 'a.mp3', d: 1 }, b: 'b.mp3' } }
  assert.equal(manifestStamp(old, { b: { f: 'b.mp3' }, a: { f: 'a.mp3', d: 2 } }, false, 'T1'), 'T0', 'same keys and files')
  assert.equal(manifestStamp(old, { a: { f: 'a.mp3' } }, false, 'T1'), 'T1', 'a clip gone')
  assert.equal(manifestStamp(old, { ...old.clips, c: { f: 'c.mp3' } }, false, 'T1'), 'T1', 'a clip added')
  assert.equal(manifestStamp(old, { a: { f: 'a.m4a' }, b: 'b.mp3' }, false, 'T1'), 'T1', 'another file')
  assert.equal(manifestStamp(old, old.clips, true, 'T1'), 'T1', 'a file written this run')
  assert.equal(manifestStamp(null, {}, false, 'T1'), 'T1')
  assert.equal(manifestStamp({ clips: {} }, {}, false, 'T1'), 'T1', 'no stamp before')
  const e = { f: 'a.mp3', d: 1, src: 'city-scenes', v: 'Puck' }
  assert.deepEqual(keepEngine(e, { ...e, eng: 'kokoro' }), { ...e, eng: 'kokoro' })
  assert.deepEqual(keepEngine(e, e), e)
  assert.deepEqual(keepEngine(e, 'a.mp3'), e)
  assert.deepEqual(keepEngine(e, { eng: '../x' }), e)
})

test('a rebuilt manifest keeps the Kokoro mark of a clip', async () => {
  const { path, clips, out, work } = await connectedInv('eng', textsFor('Engine clip', 2))
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), env()), 0)
  const man = await readManifest(out)
  man.clips[clips[0].key].eng = 'kokoro'
  await writeFile(join(out, 'manifest.json'), JSON.stringify(man))
  assert.equal(await run(args(path, out, work, ['--mode', 'sequential']), {}), 0)
  const again = await readManifest(out)
  assert.equal(again.clips[clips[0].key].eng, 'kokoro')
  assert.equal(again.clips[clips[1].key].eng, undefined)
  assert.equal(again.generatedAt, man.generatedAt, 'a mark is not a new clip')
})
