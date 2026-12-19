import { describe, expect, it } from 'vitest';
import type { DayAgg } from '../history';
import { emptyTownProgress, earnedTotal, parseTownProgress } from './progress';
import { isSettled, lanternCount, payStudy, STUDY_DAILY_XU, studyOwed, studyPaidToday, studyRight } from './study';

const dev = 'd-abcd1234';
const ok = (n: number, extra: Partial<DayAgg['mod']> = {}): DayAgg => ({ mod: { dictation: { n: n + 2, ok: n }, ...extra } });

describe('study pays the town', () => {
  it('counts only the pages that pay', () => {
    expect(studyRight({ mod: { dictation: { n: 5, ok: 3 }, pairs: { n: 2, ok: 2 }, town: { n: 9, ok: 9 }, shadowing: { n: 4, ok: 4 } } })).toBe(5);
    expect(studyRight(undefined)).toBe(0);
  });

  it('pays today as it goes, never twice', () => {
    const today = '2026-12-20';
    let p = emptyTownProgress();
    const first = studyOwed(p, dev, { [today]: ok(4) }, today);
    expect(first).toEqual([{ day: today, xu: 4 }]);
    p = payStudy(p, dev, first, today);
    expect(earnedTotal(p)).toBe(4);
    expect(studyPaidToday(p, dev, today)).toBe(4);
    expect(studyOwed(p, dev, { [today]: ok(4) }, today)).toEqual([]);
    const more = studyOwed(p, dev, { [today]: ok(10) }, today);
    expect(more).toEqual([{ day: today, xu: 6 }]);
    p = payStudy(p, dev, more, today);
    expect(earnedTotal(p)).toBe(10);
  });

  it('caps a day', () => {
    const today = '2026-12-20';
    expect(studyOwed(emptyTownProgress(), dev, { [today]: ok(80) }, today)).toEqual([{ day: today, xu: STUDY_DAILY_XU }]);
  });

  it('settles an earlier day once, for what was left', () => {
    const d1 = '2026-12-19';
    const today = '2026-12-20';
    let p = payStudy(emptyTownProgress(), dev, [{ day: d1, xu: 3 }], d1);
    const owed = studyOwed(p, dev, { [d1]: ok(8), [today]: ok(0) }, today);
    expect(owed).toEqual([{ day: d1, xu: 5 }]);
    p = payStudy(p, dev, owed, today);
    expect(isSettled(p, dev, d1)).toBe(true);
    expect(earnedTotal(p)).toBe(8);
    expect(studyOwed(p, dev, { [d1]: ok(20) }, today)).toEqual([]);
    // the marks survive a round trip through storage
    expect(studyOwed(parseTownProgress(JSON.parse(JSON.stringify(p))), dev, { [d1]: ok(20) }, today)).toEqual([]);
  });

  it('never pays the days before it came in, nor before `from`, nor too far back', () => {
    const today = '2026-12-19';
    expect(studyOwed(emptyTownProgress(), dev, { '2026-12-17': ok(5) }, today)).toEqual([]);
    expect(studyOwed(emptyTownProgress(), dev, { '2026-12-18': ok(5) }, today, '2026-12-19')).toEqual([]);
    expect(studyOwed(emptyTownProgress(), dev, { '2026-12-18': ok(5) }, '2027-01-10')).toEqual([]);
  });

  it('lights a lantern per day of study, capped', () => {
    const days = new Map<string, DayAgg>([
      ['2026-12-20', ok(1)],
      ['2026-12-19', ok(0)],
      ['2026-12-10', ok(2)],
      ['2026-11-01', ok(2)],
    ]);
    expect(lanternCount(days, '2026-12-20')).toBe(2);
    const many = new Map<string, DayAgg>(Array.from({ length: 14 }, (_, i) => [`2026-12-${String(i + 1).padStart(2, '0')}`, ok(1)]));
    expect(lanternCount(many, '2026-12-14')).toBe(12);
  });
});
