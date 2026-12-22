// "Nói và viết" (docs/progress-report.md §8): nothing before there is data, nothing concluded from little, no claim beyond
// what the counts say.
import { describe, expect, it } from 'vitest';
import { addDays } from '../listening';
import { emptyNotes } from './notes';
import { emptyProduced, withTurn, withVerdict, type ProducedStore } from './produced';
import { buildReport } from '../progressReport';
import { buildProducedReport, chanceOf, enoughProduced, firstProducedDay, producedInsight, shareChange, shareOf, vsText, type ProducedReportInput } from './producedReport';
import { emptySituations, withFinished } from './situations';
import type { ChatMistake, MistakeCat, WritingNote } from './types';

const FROM = '2026-11-30';
const TO = '2026-12-22';
const PREV = { from: '2026-11-07', to: '2026-11-29' };
const err = (cat: MistakeCat): ChatMistake => ({ wrong: 'a', right: 'b', cat, kind: 'error', why: '' });
/** `n` turns on a day, `bad` of them with one error of `cat`. */
function turns(s: ProducedStore, day: string, n: number, bad: number, o: { cat?: MistakeCat; side?: 'text' | 'face'; words?: number; judged?: boolean } = {}): ProducedStore {
  const side = o.side ?? 'text';
  for (let i = 0; i < n; i++) {
    s = withTurn(s, 'd-aaaa', day, side, Array(o.words ?? 6).fill('word').join(' '));
    if (o.judged !== false) s = withVerdict(s, 'd-aaaa', day, side, i < bad ? [err(o.cat ?? 'tense')] : []);
  }
  return s;
}
const build = (o: Partial<ProducedReportInput>) =>
  buildProducedReport({ produced: emptyProduced(), notes: emptyNotes(), situations: emptySituations(), from: FROM, to: TO, prev: PREV, buckets: [0, 1, 2, 3].map((k) => ({ key: addDays(FROM, 7 * k), end: addDays(FROM, 7 * k + 6), label: String(k), rangeLabel: String(k), isCurrent: k === 3 })), ...o });

describe('the numbers', () => {
  it('nothing: empty, and no line', () => {
    const r = build({});
    expect(r.empty).toBe(true);
    expect(producedInsight(r, FROM)).toBeNull();
  });
  it('under 20 judged turns: counts, no share, no line; a turn nobody judged is a turn and no more', () => {
    let s = turns(emptyProduced(), '2026-12-01', 19, 4);
    s = turns(s, '2026-12-02', 30, 0, { side: 'face', judged: false });
    const r = build({ produced: s });
    expect(r).toMatchObject({ empty: false, turns: 49, pct: null, vs: null });
    expect(r.sum).toMatchObject({ text: 19, face: 30, judged: 19, clean: 15 });
    expect(producedInsight(r, FROM)).toBeNull();
    expect(enoughProduced(s, new Date('2026-12-22T10:00:00').getTime())).toBe(false);
  });
  it('from 20: the share, by week, the kinds', () => {
    let s = turns(emptyProduced(), '2026-12-01', 20, 5);
    s = turns(s, '2026-12-15', 20, 10, { cat: 'article' });
    s = turns(s, '2026-11-01', 9, 9);
    const r = build({ produced: s });
    expect(r.pct).toBe(63);
    expect(r.buckets.map((b) => b.pct)).toEqual([75, null, 50, null]);
    expect(r.kinds.map((k) => [k.cat, k.n, k.change])).toEqual([['article', 10, null], ['tense', 5, null]]);
    expect(producedInsight(r, FROM)).toContain('63%');
    expect(producedInsight(r, FROM)).toContain('có thể sai');
    expect(enoughProduced(s, new Date('2026-12-22T10:00:00').getTime())).toBe(true);
  });
  it('old mistakes and situations of the period only', () => {
    const at = (d: string) => new Date(`${d}T12:00:00`).getTime();
    const note: WritingNote = { id: 'n-1', at: at('2026-11-20'), who: 'park', text: 'x', fixed: 'y', mistakes: [err('tense')], back: [{ at: at('2026-11-25'), ok: true }, { at: at(TO), ok: true }, { at: at('2026-12-10'), ok: true, ai: true }, { at: at(FROM), ok: false }] };
    let sit = withFinished(emptySituations(), 'st-tess-1', false, at('2026-12-05'), 0).store;
    sit = withFinished(sit, 'st-jun-1', true, at('2026-12-06'), 0).store;
    sit = withFinished(sit, 'st-jun-2', true, at('2026-11-06'), 0).store;
    const r = build({ notes: { version: 1, notes: [note] }, situations: sit });
    expect(r).toMatchObject({ empty: false, old: { ok: 1, seen: 1, again: 1 }, situations: { done: 2, unaided: 1 } });
  });
});

describe('against the period before', () => {
  it('said now, typed before: no fair comparison, and no kind has a direction', () => {
    const s = turns(turns(emptyProduced(), '2026-12-01', 60, 2, { cat: 'spelling', side: 'face' }), '2026-11-10', 60, 40, { cat: 'spelling' });
    const r = build({ produced: s });
    expect(vsText(r)).toContain('nói trực tiếp nhiều hơn');
    expect(r.kinds.every((k) => k.change === null)).toBe(true);
  });
  it('spelling is held against what was typed alone', () => {
    let s = turns(turns(emptyProduced(), '2026-12-01', 40, 20, { cat: 'spelling' }), '2026-12-02', 40, 0, { side: 'face' });
    s = turns(turns(s, '2026-11-10', 50, 25, { cat: 'spelling' }), '2026-11-11', 30, 0, { side: 'face' });
    expect(build({ produced: s }).kinds.find((k) => k.cat === 'spelling')).toMatchObject({ change: 'same', rates: { now: 50, before: 50 } });
  });
  it('8 in 200 and then 0 in 20 is no change; 40 in 100 and then 0 in 100 is, and is named first', () => {
    const few = turns(turns(emptyProduced(), '2026-12-01', 20, 0), '2026-11-10', 200, 8);
    expect(build({ produced: few }).kinds.filter((k) => k.change === 'down')).toEqual([]);
    let s = turns(turns(emptyProduced(), '2026-12-01', 100, 0), '2026-11-10', 100, 40);
    for (const cat of ['article', 'plural', 'preposition', 'word-order', 'word-choice', 'grammar'] as const) s = withVerdict(s, 'd-aaaa', '2026-12-01', 'text', [err(cat)]);
    expect(build({ produced: s }).kinds[0]).toMatchObject({ cat: 'tense', n: 0, change: 'down' });
  });
  it('a kind whose rate never changed is called up or down in at most 1 of 100 periods, whatever the sizes', () => {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const draw = (n: number, p: number) => Array.from({ length: n }, rnd).filter((x) => x < p).length;
    for (const [a, b] of [[20, 200], [200, 20], [40, 40], [30, 300]]) {
      for (const p of [0.04, 0.1, 0.3]) {
        let called = 0;
        for (let i = 0; i < 1500; i++) if (chanceOf(draw(a, p), a, draw(b, p), b) < 0.005) called++;
        expect(called / 1500, `${a} ${b} ${p}`).toBeLessThanOrEqual(0.01);
      }
    }
    // (exact: a zero is no proof by itself)
    expect(chanceOf(0, 20, 8, 200)).toBeGreaterThan(0.4);
    expect(chanceOf(0, 100, 40, 100)).toBeLessThan(1e-9);
  });
  it('said only beyond chance, and only with 20 judged turns on both sides', () => {
    const now = turns(emptyProduced(), '2026-12-01', 60, 12);
    expect(build({ produced: turns(now, '2026-11-10', 19, 19) }).vs).toBeNull();
    expect(build({ produced: turns(now, '2026-11-10', 60, 15) }).vs?.change).toBe('same');
    expect(build({ produced: turns(now, '2026-11-10', 60, 40) }).vs?.change).toBe('up');
    expect(build({ produced: turns(now, '2026-11-10', 60, 40), prev: null }).vs).toBeNull();
  });
  it('much shorter turns: the comparison says it is no fair one, and no kind is called better', () => {
    const s = turns(turns(emptyProduced(), '2026-12-01', 60, 3, { words: 3 }), '2026-11-10', 60, 40, { words: 9 });
    const r = build({ produced: s });
    expect(vsText(r)).toContain('ngắn hơn');
    // (the card reads the same rows)
    expect(r.kinds.every((k) => k.change === null && k.rates === null)).toBe(true);
    expect(producedInsight(r, FROM)).not.toContain('có vẻ giảm');
  });
  it('a kind going down is said with "có vẻ" and its rates; a small one is only counted', () => {
    const s = turns(turns(emptyProduced(), '2026-12-01', 100, 5, { cat: 'article' }), '2026-11-10', 100, 40, { cat: 'article' });
    const r = build({ produced: turns(s, '2026-12-02', 3, 3, { cat: 'plural' }) });
    expect(r.kinds.find((k) => k.cat === 'article')).toMatchObject({ change: 'down', rates: { now: 5, before: 40 } });
    expect(r.kinds.find((k) => k.cat === 'plural')).toMatchObject({ n: 3, change: null, rates: null });
    expect(producedInsight(r, FROM)).toMatch(/có vẻ giảm: 40 → 5 lượt/);
  });
  it('a learner who does not change is called better or worse in at most 1 of 10 comparisons', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const n of [20, 40, 100]) {
      for (const p of [0.5, 0.7, 0.9]) {
        const draw = () => ({ judged: n, clean: Array.from({ length: n }, rnd).filter((x) => x < p).length });
        let called = 0;
        for (let i = 0; i < 1000; i++) if (shareChange(draw(), draw()) !== 'same') called++;
        expect(called / 1000, `${n} ${p}`).toBeLessThanOrEqual(0.1);
      }
    }
  });
});

it('"Tất cả" reaches back to the first turn, for a learner who did nothing else', () => {
  const s = turns(emptyProduced(), '2026-08-05', 2, 0);
  const r = buildReport({ log: [], checkups: [], history: { version: 1, base: null, devices: {} }, settings: { listenGoal: 0 }, now: new Date(`${TO}T10:00:00`).getTime(), period: 'all', firstDay: firstProducedDay(s) });
  expect(r.overview.fromDay).toBe('2026-08-03');
  expect(firstProducedDay(emptyProduced())).toBeNull();
});

it('no word of a level, of fluency or of natives, whatever the data', () => {
  for (const [bad, before] of [[0, 60], [60, 0], [30, 30]]) {
    const r = build({ produced: turns(turns(emptyProduced(), '2026-12-01', 60, bad), '2026-11-10', 60, before) });
    expect(producedInsight(r, 'all')).not.toMatch(/bản ngữ|trôi chảy|lưu loát|trình độ|giỏi|xu\b|tim/i);
  }
});

it('100% only when every turn was clean, 0% only when none was', () => {
  expect([shareOf(199, 200), shareOf(200, 200), shareOf(1, 300), shareOf(0, 20)]).toEqual([99, 100, 1, 0]);
  const r = build({ produced: turns(emptyProduced(), '2026-12-01', 200, 1) });
  expect(producedInsight(r, FROM)).toContain('99% số lượt được chấm (199/200)');
});

it('says from which day it counts, once the period reaches back past it', () => {
  const s = turns(emptyProduced(), '2026-12-05', 25, 3);
  expect(build({ produced: s }).since).toBe('2026-12-05');
  expect(producedInsight(build({ produced: s, prev: null }), 'all')).toContain('Từ 05/12');
  expect(build({ produced: turns(s, '2026-11-10', 1, 0) }).since).toBeNull();
});

it('the link at the end of a talk looks at the same days as "4 tuần" of the report', () => {
  const now = new Date(`${TO}T10:00:00`).getTime();
  const from = buildReport({ log: [], checkups: [], history: { version: 1, base: null, devices: {} }, settings: { listenGoal: 0 }, now, period: '4w' }).overview.fromDay;
  expect(from).toBe(FROM);
  expect(enoughProduced(turns(emptyProduced(), FROM, 20, 0), now)).toBe(true);
  expect(enoughProduced(turns(emptyProduced(), addDays(FROM, -1), 20, 0), now)).toBe(false);
});
