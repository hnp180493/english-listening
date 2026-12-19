import { afterEach, describe, expect, it } from 'vitest';
import { GAME_DAY_MS } from './clockMath';
import { townDay } from './progress';
import {
  emptyStoryLedger,
  indexLabel,
  labelIndex,
  lastIdx,
  ledgerClock,
  mergeStoryLedgers,
  parseStoryLedger,
  REAL_CLOCK,
  realDay,
  setStoryClock,
  steadyLedger,
  STORY_KEEP_DAYS,
  storyDay,
  storyDays,
  withGameDay,
  type StoryLedger,
} from './storyClock';

const G = GAME_DAY_MS;
const A = 'd-aaaa0001';
const B = 'd-bbbb0002';
/** Real noon of one calendar date; its game day and the game midnight after it. */
const noon = new Date(2026, 11, 19, 12).getTime();
const idx0 = Math.floor(noon / G);
const next = (idx0 + 1) * G;
const after = (day: string, n: number) => indexLabel(labelIndex(day) + n);

afterEach(() => setStoryClock(null));

describe('the clock the rules read', () => {
  it('is the real calendar until one is installed', () => {
    expect(storyDay(noon)).toBe(townDay(noon));
    expect(storyDays(noon, noon + 86_400_000)).toBe(1);
    expect(REAL_CLOCK.start('2026-12-19')).toBe(new Date(2026, 11, 19).getTime());
  });

  it('labels round-trip', () => {
    for (const day of ['1999-12-31', '2026-02-28', '2028-02-29', '2027-01-01']) expect(indexLabel(labelIndex(day))).toBe(day);
  });
});

describe('the ledger: a day per game day, from the first machine that counts', () => {
  it('before the first start the real date; the first counted day is the next one; then one more each time a game day begins', () => {
    const one = withGameDay(emptyStoryLedger(), A, idx0, noon);
    const c1 = ledgerClock(one);
    expect(c1.day(noon - 3 * 86_400_000)).toBe(realDay(noon - 3 * 86_400_000));
    expect(c1.day(noon - 1)).toBe(realDay(noon));
    // (game days before the ledger were never written: its first day is a new day to all before it, owner 2026-12-19)
    expect(c1.day(noon)).toBe(after(realDay(noon), 1));
    expect(c1.start(after(realDay(noon), 1))).toBe(noon);
    expect(c1.days(noon - 3_600_000, noon + 60_000)).toBeGreaterThan(0);
    // the game clock stands still (away from the town): no day is written, none passes
    expect(c1.day(noon + 86_400_000)).toBe(after(realDay(noon), 1));
    const two = withGameDay(one, A, idx0 + 1, next);
    const c2 = ledgerClock(two);
    expect(c2.day(next - 1)).toBe(after(realDay(noon), 1));
    expect(c2.day(next)).toBe(after(realDay(noon), 2));
    // still the same real date, a story day later
    expect(realDay(next)).toBe(realDay(noon));
  });

  it("a sleep across the game's midnight is a new day at once; a clock that goes back writes nothing", () => {
    const one = withGameDay(emptyStoryLedger(), A, idx0, noon);
    const slept = withGameDay(one, A, idx0 + 1, noon + 60_000);
    expect(ledgerClock(slept).day(noon + 60_000)).toBe(after(realDay(noon), 2));
    // the sleep's shift ends and the clock shows the day before again, then that day comes round: nothing new
    expect(withGameDay(slept, A, idx0, noon + 120_000)).toBe(slept);
    expect(withGameDay(slept, A, idx0 + 1, next)).toBe(slept);
    // the day after that is the next one
    expect(ledgerClock(withGameDay(slept, A, idx0 + 2, next + G)).day(next + G)).toBe(after(realDay(noon), 3));
  });

  it('counts days as numbers, knows when a day began, and guesses (never in the past) when one has not', () => {
    const c = ledgerClock(steadyLedger(noon, next + 3 * G));
    expect(c.days(next, next + 2 * G)).toBeCloseTo(2, 5);
    expect(c.days(next + G / 2, next + 2 * G)).toBeCloseTo(1.5, 5);
    const d1 = c.day(next + G);
    expect(c.start(d1)).toBe(next + G);
    expect(c.start(after(d1, 10))).toBeNull();
    // passed: the exact time; ahead: a guess after now at the game's pace
    expect(c.after(next, 1, next + 3 * G)).toBe(next + G);
    const now = next + 3 * G + G / 4;
    const guess = c.after(next + 3 * G, 1, now);
    expect(guess).toBeGreaterThan(now);
    expect(guess).toBeCloseTo(next + 4 * G, -3);
  });

  it("two machines: a day begun on either is a day on both, and a merge never moves a time's day back", () => {
    const a = steadyLedger(noon, next + 5 * G, G, A);
    let b = withGameDay(emptyStoryLedger(), B, 7, next + G / 3);
    b = withGameDay(b, B, 8, next + 2 * G + G / 3);
    const both = mergeStoryLedgers(a, b);
    const ca = ledgerClock(a);
    const cab = ledgerClock(both);
    for (let t = noon; t < next + 6 * G; t += G / 7) expect(cab.day(t) >= ca.day(t)).toBe(true);
    // A's five days and B's one written day
    expect(labelIndex(cab.day(next + 5 * G)) - labelIndex(ca.day(next + 5 * G))).toBe(1);
  });

  it('keeps the newest STORY_KEEP_DAYS days listed, and still counts the ones before them', () => {
    const total = STORY_KEEP_DAYS + 40;
    const until = next + (total - 1) * G;
    const ledger = steadyLedger(noon, until);
    const dev = Object.values(ledger.dev)[0];
    expect(Object.keys(dev.at)).toHaveLength(STORY_KEEP_DAYS);
    expect(lastIdx(dev)).toBe(idx0 + total);
    const c = ledgerClock(ledger);
    expect(labelIndex(c.day(until)) - labelIndex(realDay(noon))).toBe(total + 1);
    // an old time the list no longer holds reads later than it was, never earlier
    const full: StoryLedger = { v: 1, dev: { [A]: { from: noon, base: idx0, at: Object.fromEntries(Array.from({ length: total }, (_, i) => [String(idx0 + 1 + i), next + i * G])) } } };
    const exact = ledgerClock(full);
    for (const t of [next + G, next + 30 * G, until - 5 * G, until]) expect(c.day(t) >= exact.day(t)).toBe(true);
    expect(c.day(until)).toBe(exact.day(until));
  });

  it('reads anything broken as nothing', () => {
    for (const junk of [null, 'x', [], { dev: [] }, { dev: { BAD: { from: 1, base: 1, at: {} } } }, { dev: { [A]: { from: -1, base: 2, at: {} } } }]) expect(parseStoryLedger(junk)).toEqual(emptyStoryLedger());
    const cleaned = parseStoryLedger({ v: 1, dev: { [A]: { from: noon, base: 5, at: { '6': noon + 1, '4': noon, x: 3, '7': 'no', __proto__: 1 } } } });
    expect(cleaned.dev[A].at).toEqual({ '6': noon + 1 });
    expect(parseStoryLedger(cleaned)).toEqual(cleaned);
  });
});
