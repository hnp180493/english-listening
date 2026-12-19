import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GAME_DAY_MS, GAME_HOUR_MS } from './clockMath';
import { homeAngerNewDay, stampHomeQuarrel } from './maxClock';
import { setShiftForTests } from './gameClock';
import { townDay } from './progress';
import { KEYS, saveJSON } from '../storage';

// the stamps live in storage: a small one for the test
beforeEach(() => {
  const mem = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
  });
});
afterEach(() => {
  setShiftForTests(null);
  saveJSON(KEYS.maxStamps, {});
  vi.unstubAllGlobals();
});

// a real time on one calendar date, early in a game day (owner 2026-12-19: "qua ngày mới rồi sao vẫn không nói được?")
const base = (): number => {
  const noon = new Date(2026, 11, 19, 12, 0, 0).getTime();
  return Math.floor(noon / GAME_DAY_MS) * GAME_DAY_MS + GAME_HOUR_MS;
};

describe('a quarrel at home ends its "tomorrow" on a new game day too', () => {
  it('the same game day waits; the next game day (same real date) does not', () => {
    const at = base();
    stampHomeQuarrel(at, at);
    expect(homeAngerNewDay(at, at + 2 * GAME_HOUR_MS)).toBe(false);
    const next = at + GAME_DAY_MS;
    expect(townDay(next)).toBe(townDay(at));
    expect(homeAngerNewDay(at, next)).toBe(true);
  });

  it('a new real date still counts, stamped or not', () => {
    const at = base();
    expect(homeAngerNewDay(at, at + 24 * 3600 * 1000)).toBe(true);
  });

  it('an older quarrel read for the first time counts from that read', () => {
    const at = base();
    const read = at + 3 * GAME_HOUR_MS;
    expect(homeAngerNewDay(at, read)).toBe(false);
    expect(homeAngerNewDay(at, read + GAME_DAY_MS)).toBe(true);
  });
});
