// "Nói và viết" (docs/progress-report.md §8): nothing before there is data, nothing concluded from little, no claim beyond
// what the counts say.
import { describe, expect, it } from 'vitest';
import { addDays } from '../listening';
import { emptyNotes } from './notes';
import { emptyProduced, withTurn, type ProducedStore } from './produced';
import { buildReport } from '../progressReport';
import { buildProducedReport, enoughProduced, firstProducedDay, producedInsight, shareChange, vsText, type ProducedReportInput } from './producedReport';
import { emptySituations, withFinished } from './situations';
import type { ChatMistake, MistakeCat, WritingNote } from './types';

const FROM = '2026-11-30';
const TO = '2026-12-22';
const PREV = { from: '2026-11-07', to: '2026-11-29' };
const err = (cat: MistakeCat): ChatMistake => ({ wrong: 'a', right: 'b', cat, kind: 'error', why: '' });
/** `n` turns on a day, `bad` of them with one error of `cat`. */
function turns(s: ProducedStore, day: string, n: number, bad: number, o: { cat?: MistakeCat; side?: 'text' | 'face'; words?: number; judged?: boolean } = {}): ProducedStore {
  for (let i = 0; i < n; i++) s = withTurn(s, 'd-aaaa', day, { side: o.side ?? 'text', text: Array(o.words ?? 6).fill('word').join(' '), mistakes: o.judged === false ? null : i < bad ? [err(o.cat ?? 'tense')] : [] });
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
    const note: WritingNote = { id: 'n-1', at: at('2026-11-20'), who: 'park', text: 'x', fixed: 'y', mistakes: [err('tense')], back: [{ at: at('2026-11-25'), ok: true }, { at: at(TO), ok: true }, { at: at(FROM), ok: false }] };
    let sit = withFinished(emptySituations(), 'st-tess-1', false, at('2026-12-05'), 0).store;
    sit = withFinished(sit, 'st-jun-1', true, at('2026-12-06'), 0).store;
    sit = withFinished(sit, 'st-jun-2', true, at('2026-11-06'), 0).store;
    const r = build({ notes: { version: 1, notes: [note] }, situations: sit });
    expect(r).toMatchObject({ empty: false, old: { ok: 1, again: 1 }, situations: { done: 2, unaided: 1 } });
  });
});

describe('against the period before', () => {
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
    expect(producedInsight(r, FROM)).not.toContain('có vẻ giảm');
  });
  it('a kind going down is said with "có vẻ" and its rates; a small one is only counted', () => {
    const s = turns(turns(emptyProduced(), '2026-12-01', 100, 5, { cat: 'article' }), '2026-11-10', 100, 40, { cat: 'article' });
    const r = build({ produced: turns(s, '2026-12-02', 3, 3, { cat: 'plural' }) });
    expect(r.kinds.find((k) => k.cat === 'article')).toMatchObject({ change: 'down', rates: { now: 5, before: 40 } });
    expect(r.kinds.find((k) => k.cat === 'plural')).toMatchObject({ n: 3, change: null, rates: null });
    expect(producedInsight(r, FROM)).toMatch(/có vẻ giảm: 40 → 5/);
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
