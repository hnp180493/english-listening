// The wedding anniversary noted across a DST change (QA 2026-11-29 NEW-M4): the day heard ("the day after tomorrow")
// was written as townDay(now + 2 × 24 h), a day off when a 25-hour day lay between (just after midnight before the
// autumn change), so the day noted never matched the anniversary and its scene never came. Checked in a time zone with
// DST, like core/listening.dst.test.ts. Fake localStorage and Date.
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

// The app tsconfig has no Node types: reach process.env through globalThis.
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const prevTZ = env.TZ;
env.TZ = 'America/New_York';
afterAll(() => {
  if (prevTZ === undefined) delete env.TZ;
  else env.TZ = prevTZ;
});
const hasDst = () => new Date(2026, 0, 15).getTimezoneOffset() !== new Date(2026, 6, 15).getTimezoneOffset();

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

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
  map.set(P + KEYS.deviceId, JSON.stringify(DEVICE));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('the anniversary noted across DST (America/New_York)', () => {
  // the clocks go back on Sunday 1 November 2026; married Monday 26 October, so the week's anniversary is Monday 2
  // November; told on Saturday 31 October just after midnight ("the day after tomorrow")
  it.skipIf(!hasDst())('the day after tomorrow is Monday, not the long Sunday', async () => {
    const wed = new Date(2026, 9, 26, 10).getTime();
    const told = new Date(2026, 9, 31, 0, 30).getTime();
    const dayOf = new Date(2026, 10, 2, 9).getTime();
    vi.useFakeTimers({ now: wed - 86400000, toFake: ['Date'] });
    vi.resetModules();
    const store = await import('./lifeStore');
    const { withStep } = await import('./life');
    const { anniversaryNow } = await import('./drama');
    const { saveJSON } = await import('../storage');
    store.saveProfile(ME, wed - 86400000);
    saveJSON(KEYS.townLife, withStep(withStep(store.loadTownLife(), 'cafe', 'dating', wed - 86400000), 'cafe', 'married', wed));
    vi.setSystemTime(told);
    const tell = store.townRomanceSteps('cafe', told).find((s) => s.kind === 'anniv-tell')!;
    expect(tell).toMatchObject({ ready: true, anniv: { n: 7, day: '2026-11-02', offset: 2 } });
    expect(store.finishDrama(tell, { ok: true, hits: [], notes: { anniv: { value: 'day-after', right: true } } }, told).ok).toBe(true);
    // the day itself shows (noted 2026-11-01 before the fix: no scene)
    expect(anniversaryNow(store.loadTownLife(), dayOf).today).toEqual({ n: 7, day: '2026-11-02' });
  });
});
