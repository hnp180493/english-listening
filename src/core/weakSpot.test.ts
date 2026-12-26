import { describe, expect, it } from 'vitest';
import { dailyPlan, FOCUS_TARGET, type PlanInput } from './goals';
import type { Attempt } from './stats';
import { weakSpot, wordDays } from './weakSpot';

const NOW = new Date(2026, 11, 26, 15).getTime();
const DAY = 86_400_000;
const att = (itemId: string, over: Partial<Attempt> = {}): Attempt => ({
  at: NOW - DAY,
  module: 'dictation',
  itemId,
  correct: false,
  seen: ['h-dropping'],
  missed: ['h-dropping'],
  words: ['him'],
  lost: ['him'],
  ...over,
});
const stats = (attempts: Attempt[], by: Record<string, { seen: number; missed: number }> = {}) => ({ attempts, byPhenomenon: by, activeDays: [] }) as never;
const missed3 = [att('a'), att('b'), att('c')];

describe('what is heard worst lately', () => {
  it('names the word missed in three sentences, and the sound change of all time while recent sentences are few', () => {
    const w = weakSpot(stats(missed3, { linking: { seen: 10, missed: 6 } }), NOW);
    expect(w.word).toEqual({ word: 'him', sentences: 3, lost: 3, days: 2 });
    expect(w.sound).toMatchObject({ phenomenon: 'linking', missed: 6, seen: 10, recent: false });
  });

  it('the last 28 days before the record since the start', () => {
    const many = Array.from({ length: 12 }, (_, i) => att(`s${i}`, i < 5 ? {} : { missed: [], lost: [] }));
    const w = weakSpot(stats(many, { linking: { seen: 100, missed: 90 } }), NOW);
    expect(w.sound).toMatchObject({ phenomenon: 'h-dropping', missed: 5, seen: 12, recent: true });
  });

  it('a sound heard well lately is not called weak for its old misses', () => {
    const well = Array.from({ length: 12 }, (_, i) => att(`s${i}`, { missed: [], lost: [] }));
    expect(weakSpot(stats(well, { 'h-dropping': { seen: 100, missed: 50 } }), NOW).sound).toBeNull();
    expect(weakSpot(stats(well, { 'h-dropping': { seen: 100, missed: 50 }, linking: { seen: 10, missed: 2 } }), NOW).sound?.phenomenon).toBe('linking');
  });

  it('stays through the day also when the store is full', () => {
    const old = Array.from({ length: 997 }, (_, i) => att(`o${i % 300}`, { at: NOW - 2 * DAY + i, words: ['to'], lost: [], missed: [] }));
    const full = [...missed3.map((a) => ({ ...a, at: NOW - 3 * DAY })), ...old];
    const later = [...full, ...Array.from({ length: 150 }, (_, i) => att(`n${i}`, { at: NOW }))].slice(-1000);
    expect(weakSpot(stats(later), NOW)).toEqual(weakSpot(stats(full), NOW));
  });

  it('does not move with what is done today', () => {
    const today = Array.from({ length: 5 }, (_, i) => att(`t${i}`, { at: NOW, lost: [], missed: [] }));
    const before = weakSpot(stats(missed3), NOW);
    expect(weakSpot(stats([...missed3, ...today, att('a', { at: NOW, lost: [] })]), NOW)).toEqual(before);
    expect(weakSpot(stats(today.map((a) => ({ ...a, lost: ['him'] }))), NOW).word).toBeNull();
  });

  it('survives an empty store', () => {
    expect(weakSpot(null, NOW)).toEqual({ word: null, sound: null });
  });

  it('a week of the town leaves it as it was', () => {
    const game = Array.from({ length: 900 }, (_, i) => att(`g${i}`, { module: 'town', at: NOW - DAY + i, seen: [], missed: [], words: undefined, lost: undefined }));
    expect(weakSpot(stats([...missed3, ...game]), NOW)).toEqual(weakSpot(stats(missed3), NOW));
  });

  it('says how many days it was really told from', () => {
    const at = (daysAgo: number, over: Partial<Attempt> = {}) => att(`d${daysAgo}`, { at: NOW - daysAgo * DAY, ...over });
    const missed = [at(13), at(5), at(4)];
    expect(weakSpot(stats(missed), NOW).word?.days).toBe(14);
    expect(weakSpot(stats([at(40), at(30), ...missed]), NOW).word?.days).toBe(28);
    // answers of before 2026-12-26 know the sounds missed, not the words
    const old = Array.from({ length: 12 }, (_, i) => at(27 - i, { words: undefined, lost: undefined }));
    const w = weakSpot(stats([...old, at(5), at(4), at(3)]), NOW);
    expect(w.word?.days).toBe(6);
    expect(w.sound).toMatchObject({ recent: true, days: 28 });
    // more answers in ten days than are looked at
    const busy = Array.from({ length: 1000 }, (_, i) => att(`m${i}`, { at: NOW - 10 * DAY + i * 600_000 }));
    expect(weakSpot(stats(busy), NOW).sound?.days).toBeLessThan(11);
    expect(wordDays(missed, NOW)).toBe(14);
    expect(wordDays([], NOW)).toBe(28);
  });
});

describe('its row on Hôm nay', () => {
  const plan = (attempts: Attempt[], by = {}) => {
    const s = stats(attempts, by);
    const input: PlanInput = { now: NOW, stats: s, drill: { due: 0, newAvailable: 0, learned: 0 }, lessons: [], lessonProgress: {}, weak: weakSpot(s, NOW) };
    return dailyPlan(input).find((i) => i.id === 'focus');
  };

  it('names the word and opens its sentences', () => {
    const row = plan(missed3)!;
    expect(row.title).toBe('Luyện chữ hay nghe sót: “him”');
    expect(row.detail).toBe('2 ngày qua sót ở 3/3 câu · Chép chính tả 5 câu (0/5)');
    expect(row).toMatchObject({ route: 'dictation', params: { word: 'him' }, done: false });
  });

  it('counts different sentences with the word, whatever came out of them', () => {
    const today = Array.from({ length: FOCUS_TARGET }, (_, i) => att(`t${i}`, { at: NOW, lost: undefined, told: 'him' }));
    expect(plan([...missed3, ...today.slice(1), today[1]])).toMatchObject({ done: false, detail: expect.stringContaining('(4/5)') });
    expect(plan([...missed3, ...today.map((a) => ({ ...a, light: true }))])!.done).toBe(false); // "Chịu"
    expect(plan([...missed3, ...today])).toMatchObject({ done: true, detail: 'Đã chép 5 câu có “him” hôm nay' });
  });

  it('no word yet: the sound change, as before', () => {
    expect(plan([], { linking: { seen: 10, missed: 6 } })!.detail).toMatch(/^Bạn nghe sót 60% · /);
    expect(plan([])).toBeUndefined();
  });
});
