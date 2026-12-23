import { describe, expect, it } from 'vitest';
import { SENTENCES } from '../data/sentences';
import { bestEver, daysLeftInWeek, emptyWeekly, mergeWeeklyStores, parseWeekly, tierOf, weekBest, weeklyScore, weeklySentences, weekOf, WEEKLY_SIZE, WEEKS_KEEP, withRun } from './weekly';

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();

describe('the weekly challenge', () => {
  it('starts each week on Monday', () => {
    expect(weekOf(at(2026, 12, 18))).toBe('2026-12-14'); // Friday
    expect(weekOf(at(2026, 12, 14, 0))).toBe('2026-12-14'); // Monday
    expect(weekOf(at(2026, 12, 20, 23))).toBe('2026-12-14'); // Sunday
    expect(weekOf(at(2027, 1, 1))).toBe('2026-12-28');
    expect(daysLeftInWeek(at(2026, 12, 14))).toBe(7);
    expect(daysLeftInWeek(at(2026, 12, 20))).toBe(1);
  });

  it('picks the same hard sentences for a week, others the next week', () => {
    const a = weeklySentences(SENTENCES, '2026-12-14');
    expect(a).toHaveLength(WEEKLY_SIZE);
    expect(new Set(a.map((s) => s.id)).size).toBe(WEEKLY_SIZE);
    expect(a.every((s) => s.level === 3)).toBe(true);
    expect(weeklySentences(SENTENCES, '2026-12-14').map((s) => s.id)).toEqual(a.map((s) => s.id));
    expect(weeklySentences(SENTENCES, '2026-12-21').map((s) => s.id)).not.toEqual(a.map((s) => s.id));
  });

  it('scores a run', () => {
    expect(weeklyScore(Array.from({ length: 8 }, () => ({ score: 1, firstListen: true })))).toBe(100);
    expect(weeklyScore(Array.from({ length: 8 }, () => ({ score: 1, firstListen: false })))).toBe(85);
    expect(weeklyScore([{ score: 0.5, firstListen: false }], 1)).toBe(35);
    expect(weeklyScore([])).toBe(0);
    expect(weeklyScore([{ score: Number.NaN, firstListen: true }], 1)).toBe(0);
  });

  it('keeps the best of each week, and the statue goes by the best ever', () => {
    let s = withRun(emptyWeekly(), '2026-12-14', 60, 5);
    s = withRun(s, '2026-12-14', 40, 6);
    expect(weekBest(s, '2026-12-14')).toBe(60);
    s = withRun(s, '2026-12-14', 92, 7);
    expect(weekBest(s, '2026-12-14')).toBe(92);
    s = withRun(s, '2026-12-21', 50, 8);
    expect(bestEver(s)).toBe(92);
    expect(tierOf(bestEver(s))).toBe('gold');
    expect(tierOf(75)).toBe('silver');
    expect(tierOf(10)).toBe('bronze');
    expect(tierOf(bestEver(emptyWeekly()))).toBeNull();
  });

  it('the best week ever outlives the newest 26, so the statue never steps down', () => {
    let s = withRun(emptyWeekly(), weekOf(at(2026, 1, 5)), 95, 1);
    for (let i = 1; i <= 40; i++) s = withRun(s, weekOf(at(2026, 1, 5 + 7 * i)), 72, 1 + i);
    expect(tierOf(bestEver(s))).toBe('gold');
    expect(Object.keys(s.weeks)).toHaveLength(WEEKS_KEEP + 1);
    expect(parseWeekly(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(mergeWeeklyStores(s, emptyWeekly())).toEqual(s);
  });

  it('reads what it wrote, drops junk, and merges both ways alike', () => {
    const s = parseWeekly({ weeks: { '2026-12-14': { best: 140, at: 5 }, bad: { best: 3, at: 1 }, '2026-12-07': { best: 'x', at: 2 } } });
    expect(s.weeks).toEqual({ '2026-12-14': { best: 100, at: 5 } });
    const a = parseWeekly({ weeks: { '2026-12-14': { best: 70, at: 9 } } });
    const b = parseWeekly({ weeks: { '2026-12-14': { best: 70, at: 3 }, '2026-12-07': { best: 20, at: 1 } } });
    expect(mergeWeeklyStores(a, b)).toEqual(mergeWeeklyStores(b, a));
    expect(mergeWeeklyStores(a, b).weeks['2026-12-14']).toEqual({ best: 70, at: 3 });
  });
});
