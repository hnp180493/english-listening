/**
 * The study-spots packs (docs/audio.md "study-spots packs"), without a model or a WAV: the nine packs made on
 * 2026-12-23 as measured numbers (spot-cut.fixture.json). Run: npm run audio:test (node --test).
 */
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { bundleAnalysis } from './audio-lib.mjs'
import { BUNDLE_SEP, bundleRequest, packBundles, run } from './generate-audio.mjs'
import { heardAlone, heardExactly, isSpotClip, loneShortOk, loudRuns, placeSpots, SPOT_PAUSE_MS, SPOT_STYLE_EXTRA, spotPiece, unchainSpots } from './spot-cut.mjs'

const { packs, packs2 } = JSON.parse(await readFile(new URL('./spot-cut.fixture.json', import.meta.url), 'utf8'))
const heard = (list) => list.map(([w, s, e]) => ({ w, s, e }))
const said = (text) => heard(text.split(' ').map((w, i) => [w, i, i + 1]))
const pack = (n) => packs[n - 1]
const placed = (p, words) => placeSpots(p.texts, p.runs, heard(words)).flatMap((x, i) => (x.by === 'words' ? [i + 1] : []))

describe('the nine packs of 2026-12-23', () => {
  // the lines that are on the tape as lines of their own, by both models and by the loudness
  const whole = [[5], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4, 5], [1], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3]]
  test('small.en places exactly the 33 lines said whole; base.en never another', () => {
    packs.forEach((p, i) => {
      assert.deepEqual(placed(p, p.small), whole[i], p.pack)
      assert.ok(placed(p, p.base).every((l) => whole[i].includes(l)), p.pack)
    })
    assert.equal(whole.flat().length, 33)
  })

  test('two lines read as one sentence give neither: "Turn it off" is not "Turn, it" nor "it, off"', () => {
    const got = placeSpots(pack(1).texts, pack(1).runs, heard(pack(1).small))
    for (const i of [0, 1, 2, 3]) assert.ok(got[i].why, pack(1).texts[i])
  })

  test('a line that was never said is not made of its neighbours ("eat, yet", "her, about")', () => {
    assert.ok(placeSpots(pack(2).texts, pack(2).runs, heard(pack(2).small))[4].why)
    assert.ok(placeSpots(pack(3).texts, pack(3).runs, heard(pack(3).small))[4].why)
  })

  test('a pause inside a line longer than the pause between lines does not matter (pack 6: "Get, … in")', () => {
    const p = pack(6)
    const got = placeSpots(p.texts, p.runs, heard(p.small))
    const quiets = (x) => p.runs.slice(x.from + 1, x.to).map((r, i) => r[0] - p.runs[x.from + i][1])
    assert.ok(Math.max(...quiets(got[2])) > 170, 'the pause inside "Get, in"')
    assert.ok(p.runs[got[4].from][0] - p.runs[got[3].to - 1][1] < 110, 'the pause after "not, at"')
  })

  test('pack 9, "found his Salt … and": five neat groups, but the last two fall when they are heard alone', () => {
    const p = pack(9)
    const got = placeSpots(p.texts, p.runs, heard(p.small))
    assert.deepEqual(got.map((x) => x.by), ['words', 'words', 'words', 'rank', 'rank'])
    assert.equal(heardAlone('found, his', said('Found his salt?'), said('Found his')), false, 'a word more in either ear is a wrong cut')
    assert.equal(heardAlone('Salt, and', said('And...'), said('And')), false)
  })
})

describe('packs of 2026-12-24, 0.7–1.8 s between the words of a line', () => {
  const got = (time) => {
    const p = packs2.find((x) => x.pack.includes(time))
    return placeSpots(p.texts, p.runs, heard(p.small))
  }
  test('refused whole before ("có hai chỗ"), counted off now: one group of speech for each of the 11 words', () => {
    const x = got('T08-26-09')
    assert.deepEqual(x.map((l) => l.by), Array(5).fill('count'))
    assert.deepEqual(x.map((l) => l.to), [...x.slice(1).map((l) => l.from), packs2.find((p) => p.pack.includes('T08-26-09')).runs.length], 'nothing between the lines is left over')
  })
  test('two words said together somewhere: the best way to share them out, by Whisper and the quiets', () => {
    for (const t of ['T08-29-19', 'T08-40-04']) assert.deepEqual(got(t).map((l) => l.by), Array(5).fill('words'), t)
  })
  test('still refused: two lines run together ("Don\'t worry deserve it"), and quiets that tell nothing', () => {
    assert.deepEqual(got('T08-29-12').map((l) => !!l.by), [true, true, false, false, true])
    assert.deepEqual(got('T08-47-18').map((l) => !!l.by), [false, false, false, true, true])
  })
})

describe('placing', () => {
  const runs = [[0, 30], [80, 110], [300, 330], [380, 410]]
  test('Whisper missed a word: the group is only proposed when the line ends stand clear', () => {
    const words = heard([['Turn', 0, 0.3], ['Did', 3, 3.3], ['you', 3.8, 4.1]])
    assert.deepEqual(placeSpots(['Turn, it', 'Did, you'], runs, words).map((x) => x.by), ['rank', 'words'])
    // three groups for four words, all as far apart: nothing says which line has the two words said together
    const even = [[0, 60], [180, 240], [360, 420]]
    assert.ok(placeSpots(['Turn, it', 'Did, you'], even, heard([['Turn', 0, 0.3]])).every((x) => x.why))
  })
  test('too little speech for its letters is a dropped word, whatever Whisper wrote', () => {
    const got = placeSpots(['something, else', 'Did, you'], [[0, 30], [300, 330], [380, 410]], heard([['something', 0, 0.2], ['else', 0.2, 0.3], ['Did', 3, 3.3], ['you', 3.8, 4.1]]))
    assert.match(got[0].why, /thiếu chữ/)
    assert.equal(got[1].by, 'words')
  })
  test('words Whisper invents after the last line are no words of the pack', () => {
    const words = heard([['Turn', 0, 0.3], ['it', 0.8, 1.1], ['Did', 3, 3.3], ['you', 3.8, 4.1], ['Thanks', 8, 8.3]])
    assert.deepEqual(placeSpots(['Turn, it', 'Did, you'], runs, words).map((x) => x.by), ['words', 'words'])
  })
  test('one group of speech for every word: counted off, whatever the quiets and whatever Whisper missed', () => {
    const even = [[0, 30], [150, 180], [300, 330], [450, 480]]
    const got = placeSpots(['Turn, it', 'Did, you'], even, heard([['Turn', 0, 0.3]]))
    assert.deepEqual(got, [{ from: 0, to: 2, by: 'count' }, { from: 2, to: 4, by: 'count' }])
  })
  test('a line Whisper wrote wrong is what lies between its placed neighbours', () => {
    // "Did you" said together, so the words cannot be counted; the quiets are too even to rank
    const five = [[0, 30], [130, 160], [280, 340], [460, 490], [590, 620]]
    const got = placeSpots(['Turn, it', 'Did, you', 'Last, night'], five, heard([['Turn', 0, 0.3], ['it', 1.3, 1.6], ['Dijon', 2.8, 3.4], ['last', 4.6, 4.9], ['night', 5.9, 6.2]]))
    assert.deepEqual(got.map((x) => x.by), ['words', 'between', 'words'])
  })
  test('a whole list said twice is not placed: neither reading is better', () => {
    const twice = [[0, 30], [80, 110], [300, 330], [380, 410], [600, 630], [680, 710], [900, 930], [980, 1010]]
    const words = heard(['Turn', 'it', 'Did', 'you', 'Turn', 'it', 'Did', 'you'].map((w, i) => [w, twice[i][0] / 100, twice[i][1] / 100]))
    assert.ok(placeSpots(['Turn, it', 'Did, you'], twice, words).every((x) => /hai chỗ/.test(x.why)))
  })
  test('nothing heard, nothing said', () => {
    assert.ok(placeSpots(['a, b'], [], []).every((x) => x.why))
  })
  test('heard alone: spelling and same-sound words are forgiven, other words are not', () => {
    assert.ok(heardExactly('him, a', said('Hymn -uh')))
    assert.ok(heardExactly('him, a', said('Him, ah.')))
    assert.ok(heardExactly("Don't, you", said("Don't you?")))
    assert.ok(heardExactly("Don't, forget", said("DON 'T. FORGET.")))
    assert.ok(heardExactly('email, I', said('E -mail I')))
    assert.ok(!heardExactly('an, online', said('and online.')))
    assert.ok(!heardExactly('Turn, it', said('Turn')))
    assert.ok(!heardExactly('it, off', said('it of')))
  })
})

test('a piece keeps its words and loses only the middle of a long pause', () => {
  const SR = 24000
  const tone = (sec) => Int16Array.from({ length: SR * sec }, (_, i) => Math.round(9000 * Math.sin((2 * Math.PI * 220 * i) / SR)))
  const cat = (...a) => Int16Array.from(a.flatMap((x) => [...x]))
  const quiet = (sec) => new Int16Array(SR * sec)
  const pcm = cat(quiet(0.5), tone(0.4), quiet(1.8), tone(0.3), quiet(2), tone(0.4), quiet(0.4), tone(0.3), quiet(0.5))
  const an = bundleAnalysis(pcm, SR, ['Get, in', 'not, at'])
  const runs = loudRuns(an)
  assert.equal(runs.length, 4)
  const ms = (x) => Math.round((x.length / SR) * 1000)
  const long = spotPiece(pcm, SR, an, runs, { from: 0, to: 2 })
  assert.ok(Math.abs(ms(long) - (400 + SPOT_PAUSE_MS + 300 + 240)) <= 30, `${ms(long)} ms`)
  assert.equal(loudRuns(bundleAnalysis(long, SR, ['Get, in'])).length, 2)
  assert.ok(Math.abs(ms(spotPiece(pcm, SR, an, runs, { from: 2, to: 4 })) - (400 + 400 + 300 + 240)) <= 30, 'a short pause stays as it was')
})

describe('asking for a pack', () => {
  const spot = (text, ref) => ({ key: `${ref}-${text}`, text, style: 'careful', source: 'study-spots', sources: ['study-spots'], refs: [`study-spots:${ref}#a1`], ref: `${ref}#a1` })
  const chained = [spot('Turn, it', 's1'), spot('it, off', 's1'), spot('Pick, it', 's2'), spot('it, up', 's2'), spot('Did, you', 's3'), spot('eat, yet', 's3'), spot('Last, night', 's4'), spot('Is, he', 's5')]
  test('no two lines of one sentence in a pack, no word shared with the line before; nothing lost', () => {
    const got = packBundles(chained, 4)
    assert.deepEqual(got.flat().map((c) => c.key).sort(), chained.map((c) => c.key).sort())
    for (const p of got) {
      assert.equal(new Set(p.map((c) => c.ref)).size, p.length)
      p.slice(1).forEach((c, i) => assert.ok(!c.text.split(', ').some((w) => p[i].text.split(', ').includes(w)), `${p[i].text} | ${c.text}`))
    }
    assert.equal(unchainSpots([spot('a, b', 's1'), spot('b, c', 's1')], 5).length, 2, 'when nothing fits, the line goes in anyway')
  })
  test('its own style and a full stop after each line; other packs are asked for as before and never mixed in', () => {
    const plain = { key: 'p', text: 'going, to', style: 'careful', source: 'chunk', sources: ['chunk'], ref: 'c1' }
    assert.ok(!isSpotClip(plain))
    const got = packBundles([...chained.slice(0, 2), plain], 5)
    assert.equal(got.length, 2)
    const req = bundleRequest(chained.slice(0, 2))
    assert.equal(req.text, `Turn, it.${BUNDLE_SEP}it, off.`)
    assert.ok(req.style.endsWith(SPOT_STYLE_EXTRA))
    assert.ok(!bundleRequest([plain, plain]).style.includes(SPOT_STYLE_EXTRA))
    assert.equal(bundleRequest([chained[0]]).text, 'Turn, it')
  })
})

test('without Whisper a study-spots pack is never cut by silence: it waits where it is', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'nna-spot-test-'))
  try {
    const { audioKey, AUDIO_VOICE } = (await (await import('./audio-lib.mjs')).loadAppModules()).key
    const texts = ['Turn, it', 'Did, you']
    const clips = texts.map((text, i) => ({ key: audioKey('careful', text), text, mode: 'careful', source: 'study-spots', ref: `s${i}#a1`, part: 'careful', sources: ['study-spots'], refs: [], browserOnly: false }))
    await writeFile(join(dir, 'inv.json'), JSON.stringify({ voice: AUDIO_VOICE, clips }))
    // two tones with a clear quiet: the silence splitter would be sure of it
    const SR = 24000
    const pcm = Int16Array.from({ length: SR * 3.4 }, (_, i) => ((i > SR * 0.2 && i < SR * 0.9) || (i > SR * 2.5 && i < SR * 3.2) ? Math.round(9000 * Math.sin((2 * Math.PI * 220 * i) / SR)) : 0))
    const wav = Buffer.alloc(44 + pcm.length * 2)
    wav.write('RIFF', 0); wav.writeUInt32LE(36 + pcm.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16)
    wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34)
    wav.write('data', 36); wav.writeUInt32LE(pcm.length * 2, 40)
    pcm.forEach((v, i) => wav.writeInt16LE(v, 44 + i * 2))
    const waiting = join(dir, 'work', 'packs')
    await mkdir(waiting, { recursive: true })
    await writeFile(join(waiting, 'p1.wav'), wav)
    await writeFile(join(waiting, 'p1.json'), JSON.stringify({ keys: clips.map((c) => c.key), texts }))
    const args = ['--inventory', join(dir, 'inv.json'), '--out', join(dir, 'out'), '--work', join(dir, 'work')]
    const env = { WHISPER_PYTHON: 'no-such-python-for-tests', WHISPER_MODELS_DIR: join(dir, 'models') }
    assert.equal(await run([...args, '--cut-packs'], env), 0)
    assert.deepEqual((await readdir(join(dir, 'out'))).filter((f) => f.endsWith('.mp3')), [])
    assert.deepEqual((await readdir(waiting)).filter((f) => f.startsWith('p1')).sort(), ['p1.json', 'p1.wav'])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

describe('a word or two alone in a pack (2026-12-25)', () => {
  test('six of the seven refused tapes hold just the line; the "Yay!" with another sound before it does not', () => {
    for (const [text, runs, ok] of [
      ['No!', [[1, 92]], true],
      ['Oh.', [[30, 72], [90, 91]], true],
      ['Yay!', [[0, 21], [30, 102]], false],
      ['Yay!', [[0, 130]], true],
      ['Oh.', [[28, 83]], true],
      ['One. Two.', [[0, 69], [180, 237]], true],
      ['Yes.', [[26, 91]], true],
    ])
      assert.equal(loneShortOk(text, runs), ok, `${text} ${JSON.stringify(runs)}`)
  })
  test('not a stuck sound, not a longer line; the words heard still have to be the line', () => {
    assert.ok(!loneShortOk('Oh.', [[0, 200]]))
    assert.ok(!loneShortOk('Whaddaya think of the new guy?', [[0, 96]]))
    const w = (t) => said(t)
    assert.ok(heardAlone('One. Two.', w('1, 2,')))
    assert.ok(!heardAlone('Oh.', w('Oh, no.'), w('Oh.')))
  })
  test("aisle and isle are I'll; Ben is not been, and is not an", () => {
    assert.ok(heardExactly("her, I'll", said('her aisle.')) && heardExactly("her, I'll", said('Her. Isle.')))
    assert.ok(!heardExactly('been, up', said('Ben, up.')))
    assert.ok(!heardExactly('an, old', said('and old.')))
  })
})
