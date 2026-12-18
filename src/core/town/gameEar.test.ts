// "Trong game: nghe 1 lần là đúng" (./gameEar.ts): what counts as a first listen, first meetings only, the two voices
// apart, the level kept, totals by days, and a merge that never counts a browser's facts twice.
import { describe, expect, it } from 'vitest';
import { earOk, earPct, earTotals, emptyGameEar, mergeGameEar, noteEar, noteTownAnswer, parseGameEar, townByDay, townOk, townPhenomena, townTotals, type EarFact, type TownAnswer } from './gameEar';

const DEV = 'd-aaaa1111';
const f = (voice: 'browser' | 'clip', right: boolean, plays: number): EarFact => ({ voice, right, plays });

describe('game ear: what counts', () => {
  it('right after exactly one hearing, at the normal speed', () => {
    expect(earOk(f('browser', true, 1), true)).toBe(true);
    expect(earOk(f('browser', true, 2), true)).toBe(false);
    expect(earOk(f('browser', false, 1), true)).toBe(false);
    expect(earOk(f('browser', true, 1), false)).toBe(false);
  });

  it('a job met for the first time: its facts heard, by voice; a fact never heard is not measured', () => {
    const r = noteEar(emptyGameEar(), DEV, '2026-11-27', { id: 'job-ferry', at: 5, facts: [f('browser', true, 1), f('browser', true, 3), f('clip', false, 1), f('clip', true, 0)] }, { normalSpeed: true });
    expect(r.counted).toBe(true);
    expect(r.store.met['job-ferry']).toBe(5);
    expect(r.store.devices[DEV]['2026-11-27']).toEqual({ browser: { n: 2, ok: 1 }, clip: { n: 1, ok: 0 } });
  });

  it('a job met again, or finished before the store existed: not counted', () => {
    const a = noteEar(emptyGameEar(), DEV, '2026-11-27', { id: 'job-ferry', at: 5, facts: [f('browser', true, 1)] }, { normalSpeed: true }).store;
    const again = noteEar(a, DEV, '2026-11-28', { id: 'job-ferry', at: 9, facts: [f('browser', true, 1)] }, { normalSpeed: true });
    expect(again.counted).toBe(false);
    expect(again.store).toBe(a);
    const old = noteEar(emptyGameEar(), DEV, '2026-11-27', { id: 'job-half5', at: 5, seenBefore: true, facts: [f('browser', true, 1)] }, { normalSpeed: true });
    expect(old.counted).toBe(false);
    expect(old.store.devices).toEqual({});
  });

  it('a slower speed: measured, never right; a level kept when the game gives one', () => {
    const r = noteEar(emptyGameEar(), DEV, '2026-11-27', { id: 'dc-12', at: 5, facts: [f('browser', true, 1)] }, { normalSpeed: false, level: 2 });
    expect(r.store.devices[DEV]['2026-11-27']).toEqual({ browser: { n: 1, ok: 0 }, lv: { '2': { n: 1, ok: 0 } } });
  });

  it('totals between two days, both browsers together, percentages', () => {
    let s = emptyGameEar();
    s = noteEar(s, DEV, '2026-11-01', { id: 'dc-1', at: 1, facts: [f('browser', true, 1)] }, { normalSpeed: true }).store;
    s = noteEar(s, 'd-bbbb2222', '2026-11-20', { id: 'dc-2', at: 2, facts: [f('browser', false, 1), f('clip', true, 1)] }, { normalSpeed: true }).store;
    expect(earTotals(s)).toEqual({ browser: { n: 2, ok: 1 }, clip: { n: 1, ok: 1 } });
    expect(earTotals(s, '2026-11-10')).toEqual({ browser: { n: 1, ok: 0 }, clip: { n: 1, ok: 1 } });
    expect(earPct({ n: 3, ok: 2 })).toBe(67);
    expect(earPct({ n: 0, ok: 0 })).toBeNull();
  });
});

describe('game ear: stored and merged', () => {
  it('junk is dropped piece by piece', () => {
    const s = parseGameEar({ met: { 'job-ferry': 5, 'Bad Id': 3, __proto__: 1, 'dc-3': 'x' }, devices: { 'd-aaaa1111': { '2026-11-27': { browser: { n: 3, ok: 9 }, clip: 'x', lv: { '2': { n: 1, ok: 1 }, x: { n: 1 } } }, bad: {} }, BAD: {} } });
    expect(s.met).toEqual({ 'job-ferry': 5 });
    expect(s.devices).toEqual({ 'd-aaaa1111': { '2026-11-27': { browser: { n: 3, ok: 3 }, lv: { '2': { n: 1, ok: 1 } } } } });
    expect(parseGameEar('junk')).toEqual(emptyGameEar());
  });

  it('two copies of the same browser merge by the max: a fact is never counted twice', () => {
    const a = noteEar(emptyGameEar(), DEV, '2026-11-27', { id: 'dc-1', at: 10, facts: [f('browser', true, 1)] }, { normalSpeed: true }).store;
    const b = noteEar(a, DEV, '2026-11-27', { id: 'dc-2', at: 20, facts: [f('browser', true, 1)] }, { normalSpeed: true }).store;
    const m = mergeGameEar(a, b);
    expect(earTotals(m).browser).toEqual({ n: 2, ok: 2 });
    expect(mergeGameEar(b, a)).toEqual(m);
    expect(mergeGameEar(m, m)).toEqual(m);
    // the earlier first meeting wins
    const later = { ...a, met: { 'dc-1': 30 } };
    expect(mergeGameEar(a, later).met['dc-1']).toBe(10);
  });
});

const ans = (o: Partial<TownAnswer> = {}): TownAnswer => ({ area: 'talk', right: true, normal: 1, slow: 0, ...o });

describe('town answers: what counts', () => {
  it('right after exactly one normal-speed play at the normal speed', () => {
    expect(townOk(ans(), true)).toBe(true);
    expect(townOk(ans({ normal: 2 }), true)).toBe(false);
    expect(townOk(ans({ slow: 1 }), true)).toBe(false);
    expect(townOk(ans({ right: false }), true)).toBe(false);
    expect(townOk(ans(), false)).toBe(false);
  });

  it('is recorded by area, with wrong / 3+ plays / slow, and by phenomenon', () => {
    let s = emptyGameEar();
    s = noteTownAnswer(s, DEV, '2026-12-01', ans({ phenomena: ['linking', 'flap-t', 'linking'] }), { normalSpeed: true });
    s = noteTownAnswer(s, DEV, '2026-12-01', ans({ right: false, normal: 1, slow: 2, phenomena: ['linking'] }), { normalSpeed: true });
    s = noteTownAnswer(s, DEV, '2026-12-01', ans({ area: 'cafe', normal: 3 }), { normalSpeed: true });
    expect(s.devices[DEV]['2026-12-01'].town).toEqual({
      talk: { n: 2, ok: 1, wrong: 1, many: 1, slow: 1, ch: 0 },
      cafe: { n: 1, ok: 0, wrong: 0, many: 1, slow: 0, ch: 0 },
    });
    expect(s.devices[DEV]['2026-12-01'].ph).toEqual({ linking: { n: 2, ok: 1 }, 'flap-t': { n: 1, ok: 1 } });
  });

  it('a slower speed is measured and never right; an answer with no play, a bad area or a bad day changes nothing', () => {
    const slow = noteTownAnswer(emptyGameEar(), DEV, '2026-12-01', ans(), { normalSpeed: false });
    expect(slow.devices[DEV]['2026-12-01'].town?.talk).toEqual({ n: 1, ok: 0, wrong: 0, many: 0, slow: 0, ch: 0 });
    const s = emptyGameEar();
    expect(noteTownAnswer(s, DEV, '2026-12-01', ans({ normal: 0 }), { normalSpeed: true })).toBe(s);
    expect(noteTownAnswer(s, DEV, '2026-12-01', ans({ area: 'job' as never }), { normalSpeed: true })).toBe(s);
    expect(noteTownAnswer(s, DEV, 'tomorrow', ans(), { normalSpeed: true })).toBe(s);
    expect(noteTownAnswer(s, 'BAD', '2026-12-01', ans(), { normalSpeed: true })).toBe(s);
  });

  it('totals, days and phenomena between two days; the jobs and calls are untouched', () => {
    let s = noteEar(emptyGameEar(), DEV, '2026-12-01', { id: 'dc-1', at: 1, facts: [f('browser', true, 1)] }, { normalSpeed: true }).store;
    s = noteTownAnswer(s, DEV, '2026-12-01', ans({ phenomena: ['linking'] }), { normalSpeed: true });
    s = noteTownAnswer(s, 'd-bbbb2222', '2026-12-08', ans({ area: 'episode', right: false }), { normalSpeed: true });
    expect(earTotals(s)).toEqual({ browser: { n: 1, ok: 1 }, clip: { n: 0, ok: 0 } });
    const t = townTotals(s);
    expect(t.all).toEqual({ n: 2, ok: 1, wrong: 1, many: 0, slow: 0, ch: 0 });
    expect(t.episode.n).toBe(1);
    expect(townTotals(s, '2026-12-05').all.n).toBe(1);
    expect(townByDay(s)).toEqual([{ day: '2026-12-01', n: 1, ok: 1 }, { day: '2026-12-08', n: 1, ok: 0 }]);
    expect(townPhenomena(s)).toEqual({ linking: { n: 1, ok: 1 } });
  });

  it('the chance of a lucky guess is summed per answer: a choice of 3 adds a third, typed and served add none', () => {
    let s = noteTownAnswer(emptyGameEar(), DEV, '2026-12-01', ans({ chance: 1 / 3 }), { normalSpeed: true });
    s = noteTownAnswer(s, DEV, '2026-12-01', ans({ chance: 1 / 3, right: false }), { normalSpeed: true });
    s = noteTownAnswer(s, DEV, '2026-12-01', ans({}), { normalSpeed: true });
    expect(townTotals(s).talk).toMatchObject({ n: 3, ch: 666 });
  });

  it('junk is dropped; two copies of a browser merge by the max, never counted twice', () => {
    const p = parseGameEar({ devices: { [DEV]: { '2026-12-01': { town: { talk: { n: 2, ok: 5, wrong: 9, many: 1, slow: 0, ch: 99999 }, nope: { n: 1 } }, ph: { linking: { n: 1, ok: 1 }, bad: { n: 4 } } } } } });
    expect(p.devices[DEV]['2026-12-01']).toEqual({ town: { talk: { n: 2, ok: 2, wrong: 2, many: 1, slow: 0, ch: 2000 } }, ph: { linking: { n: 1, ok: 1 } } });
    const a = noteTownAnswer(emptyGameEar(), DEV, '2026-12-01', ans(), { normalSpeed: true });
    const b = noteTownAnswer(a, DEV, '2026-12-01', ans({ right: false }), { normalSpeed: true });
    expect(mergeGameEar(a, b)).toEqual(b);
    expect(mergeGameEar(b, a)).toEqual(b);
    expect(mergeGameEar(b, b)).toEqual(b);
  });
});
