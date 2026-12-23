// Bay FM is true of the world (docs/town.md §25): what the bulletin says of the sky, now and later, is what the town's own
// sky (./skyNow) is at that time, on a day leaned by study too (docs/motivation.md §3). Fake localStorage and clock.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { GAME_DAY_MS } from './clockMath';
import { townDay } from './progress';

const DAY = 86400000;
const START = new Date(2026, 10, 20, 1).getTime();

let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  map.set(STORAGE_PREFIX + KEYS.deviceId, JSON.stringify('d-test0001'));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
  vi.useFakeTimers({ now: START });
  vi.resetModules();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('the sky Bay FM names', () => {
  it.each([
    ['the own weather of the day', null],
    ['rain after a day missed', 'rain'],
    ['the sun once the goal is met', 'sun'],
  ] as const)('is the town\'s: %s', { timeout: 60_000 }, async (_what, lean) => {
    const { studySkyToday } = await import('./studySkyStore');
    const study = await import('./studySky');
    if (lean) vi.spyOn(study, 'studySkyOf').mockReturnValue(lean);
    const { liveBulletin } = await import('./radioStore');
    const { skyNow } = await import('./skyNow');
    const wrong: string[] = [];
    let changes = 0;
    for (let d = 0; d < 5; d++) {
      for (let i = 0; i < 40; i++) {
        const t = START + d * DAY + (i * GAME_DAY_MS) / 7;
        vi.setSystemTime(t);
        expect(studySkyToday(t).lean).toBe(lean);
        const f = liveBulletin(t).forecast;
        if (f.now !== skyNow(t).sky) wrong.push(`now ${new Date(t).toISOString()}`);
        // (past midnight the next day's own weather is all that is known)
        for (const c of f.changes) {
          if (townDay(c.at) !== townDay(t)) continue;
          changes++;
          if (skyNow(c.at).sky !== c.sky) wrong.push(`later ${new Date(c.at).toISOString()}`);
        }
      }
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    if (lean !== 'sun') expect(changes).toBeGreaterThan(0);
  });
});
