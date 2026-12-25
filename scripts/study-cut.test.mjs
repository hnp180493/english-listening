/**
 * The packs of the second voice's study groups (docs/audio.md "study-pairs and study-phrases packs"), as measured
 * numbers of three trial packs of 2026-12-25 (study-cut.fixture.json). Run: npm run audio:test (node --test).
 */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, test } from 'node:test'
import { bundleLineProblems, packBundles } from './generate-audio.mjs'
import { partPairs, partPhrases, placeByQuiet, shortPaceOk, STUDY_MIN_MS_PER_CHAR } from './study-cut.mjs'

const packs = JSON.parse(await readFile(new URL('./study-cut.fixture.json', import.meta.url), 'utf8'))
const byName = (s) => packs.find((p) => p.name.includes(s))
const [pairs, gonna, gotta] = [byName('T11-08-07'), byName('T11-09-07'), byName('T11-10-13')]
const place = (p, texts = p.texts, words = p.words) => placeByQuiet(texts, p.an, words)

describe('phrases cut at the clear quiets', () => {
  test('the refused pack ("gonna" heard as "Genna") and the one silence cut: all five lines, at the same quiets', () => {
    for (const p of [gonna, gotta]) {
      const got = place(p)
      assert.deepEqual(got.trusted, [true, true, true, true, true], p.name)
      assert.deepEqual(got.cuts, p.an.gaps)
    }
  })
  test('a pack with two of its five lines left out: the three that are there, each on its own stretch', () => {
    const got = place(pairs)
    assert.deepEqual(got.trusted, [true, false, true, true, false])
    assert.deepEqual(got.runOf, [0, -1, 1, 2, -1])
  })
  test('two neighbours the other way round are never taken', () => {
    for (const p of [gonna, gotta]) {
      for (let i = 0; i < 4; i++) {
        const texts = [...p.texts]
        ;[texts[i], texts[i + 1]] = [texts[i + 1], texts[i]]
        const { trusted = [] } = place(p, texts)
        assert.ok(!trusted[i] && !trusted[i + 1], `${p.name} ${i}`)
      }
    }
  })
  test('"gonna" left out and the next sentence broken in two: neither is taken', () => {
    const words = gonna.words.map((x, i) => (i ? x : { ...x, w: "I'm gonna" })).filter((x, i) => i !== 1 && i !== 2)
    const { trusted } = place(gonna, gonna.texts, words)
    assert.ok(!trusted[0] && !trusted[1])
  })
  test('quiets of nearly one length are not chosen between', () => {
    const an = { ...gonna.an, gaps: [...gonna.an.gaps, [560, 630]] }
    assert.match(placeByQuiet(gonna.texts, an, gonna.words).why, /gần bằng nhau/)
  })
})

test('a very short phrase may be slow for its letters, a stuck one may not; other packs keep the old limit', () => {
  const sr = 1000
  const cut = (ms) => Object.assign([new Int16Array(ms + 240)], { plan: null })
  const cuz = [{ text: 'cuz' }]
  assert.ok(bundleLineProblems(cuz, cut(300), sr)[0])
  assert.equal(bundleLineProblems(cuz, cut(300), sr, { shortPhrases: true })[0], null)
  assert.ok(bundleLineProblems(cuz, cut(900), sr, { shortPhrases: true })[0])
  assert.ok(!shortPaceOk(300, 'Do yuh wanna grab some lunch?'))
})

describe('pairs apart', () => {
  const clip = (id, o) => ({ key: `${id}#${o}`, text: `${id} ${o}`, mode: 'plain', source: 'study-pairs', sources: ['study-pairs'], ref: `${id}#${o}`, refs: [`study-pairs:${id}#${o}`], voice: 'Fenrir' })
  const clips = Array.from({ length: 12 }, (_, i) => [clip(`can-${i}`, 0), clip(`can-${i}`, 1)]).flat()
  test('no pack holds both sentences of a pair, no line is lost, no pack is added', () => {
    const got = packBundles(clips, 5)
    assert.equal(got.length, 5)
    assert.deepEqual(got.flat().map((c) => c.key).sort(), clips.map((c) => c.key).sort())
    for (const p of got) assert.equal(new Set(p.map((c) => c.ref.split('#')[0])).size, p.length)
  })
  test('only twins left: the line still goes in', () => assert.equal(partPairs(clips.slice(0, 2), 5).length, 2))
})

describe('a phrase Gemini left out ("dunno", 2026-12-25)', () => {
  const dunno = byName('T11-35-04')
  test('the four lines on the tape are placed, the one that is not has no stretch', () => {
    const got = place(dunno)
    assert.deepEqual(got.runOf, [0, 1, 2, -1, 3])
    assert.deepEqual(got.trusted, [true, true, true, false, true])
  })
  test('half a sentence is not the sentence, and its neighbour is not taken either', () => {
    const words = dunno.words.filter((x) => !['big', 'deal.'].includes(x.w))
    assert.deepEqual(place(dunno, dunno.texts, words).trusted, [true, false, false, false, false])
  })
  test('stretches in another order than the lines: nothing is placed', () => assert.ok(place(dunno, [...dunno.texts].reverse()).why))
  test('a phrase and its example go in different packs, phrases and sentences in turn', () => {
    const clip = (id, text) => ({ key: id + text, text, sources: ['study-phrases'], refs: [`study-phrases:${id}`] })
    const clips = Array.from({ length: 10 }, (_, i) => [clip(`c${i}`, 'dunno'), clip(`c${i}#example`, 'I dunno where he went.')]).flat()
    const out = partPhrases(clips, 5)
    assert.equal(new Set(out).size, 20)
    for (let i = 0; i < 15; i += 5) {
      const ids = out.slice(i, i + 5).map((c) => c.refs[0].split('#')[0])
      assert.equal(new Set(ids).size, 5)
    }
    assert.notEqual(out[0].text, out[1].text)
  })
})

test("the second voice's pace floor is every other cut's (40 ms a letter); a lower one only where it is asked for", () => {
  const line = [{ text: 'x'.repeat(40) }]
  const cut = (ms) => Object.assign([new Int16Array(ms)], { plan: null })
  const at = (ms, o) => bundleLineProblems(line, cut(ms), 1000, o)[0]
  assert.ok(at(1550) && !at(1600))
  assert.equal(STUDY_MIN_MS_PER_CHAR, 40)
  assert.ok(at(1550, { minMsPerChar: STUDY_MIN_MS_PER_CHAR }) && !at(1600, { minMsPerChar: STUDY_MIN_MS_PER_CHAR }))
  assert.equal(at(1550, { minMsPerChar: 38 }), null)
  assert.ok(at(1500, { minMsPerChar: 38 }))
})
