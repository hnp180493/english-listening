/**
 * The packs of the second voice's study groups (docs/audio.md "study-pairs and study-phrases packs"), as measured
 * numbers of three trial packs of 2026-12-25 (study-cut.fixture.json). Run: npm run audio:test (node --test).
 */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, test } from 'node:test'
import { bundleLineProblems, packBundles } from './generate-audio.mjs'
import { partPairs, placeByQuiet, shortPaceOk } from './study-cut.mjs'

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
  test('the pairs pack holds three of its five lines: nothing is placed', () => assert.ok(place(pairs).why))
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
