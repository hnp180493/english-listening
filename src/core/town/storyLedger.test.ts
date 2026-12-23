// The app's side of the story's days (./storyLedger.ts, docs/town.md §48): the ledger read at the app's start is read
// again after the account sync wrote a newer one into storage.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { GAME_DAY_MS } from './clockMath';

const STORY = STORAGE_PREFIX + KEYS.storyDays;
const HERE = 'd-bbbbbbbb';
const THERE = 'd-aaaaaaaa';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('the story days the boot sync brought', () => {
  it.each([true, false])('stay when the next game day is written, and are read at once when told (told: %s)', async (told) => {
    const map = new Map<string, string>([[STORAGE_PREFIX + KEYS.deviceId, JSON.stringify(HERE)]]);
    const storage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) };
    vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {}, setInterval: () => 0 });
    vi.resetModules();
    const { emptyStoryLedger, mergeStoryLedgers, parseStoryLedger, setStoryClock, steadyLedger, storyDay, withGameDay } = await import('./storyClock');
    const { installStoryClock, reloadStoryDays, tickStoryDays } = await import('./storyLedger');
    const now = Date.now();
    // the game day this browser is still on was written on an earlier visit: the start has nothing to write
    const mine = withGameDay(emptyStoryLedger(), HERE, Math.floor(now / GAME_DAY_MS), now - 60_000);
    map.set(STORY, JSON.stringify(mine));
    installStoryClock();
    const before = storyDay(now);
    // cloudSync writes the merged ledger straight into storage; main.tsx then reloads it
    map.set(STORY, JSON.stringify(mergeStoryLedgers(mine, steadyLedger(now - 5 * GAME_DAY_MS, now, GAME_DAY_MS, THERE))));
    // (a sync that lands later tells nobody)
    if (told) {
      reloadStoryDays();
      expect(storyDay(now) > before).toBe(true);
    }
    tickStoryDays(now + 1.5 * GAME_DAY_MS);
    const after = parseStoryLedger(JSON.parse(map.get(STORY)!));
    setStoryClock(null);
    expect(Object.keys(after.dev).sort()).toEqual([THERE, HERE]);
  });
});
