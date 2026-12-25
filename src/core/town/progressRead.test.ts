// The town's progress as Home reads it (./progressRead) and as the town writes it (./store) are one state: what a write,
// a failed save, another tab or a restore did is seen from both.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { addEarned, emptyTownProgress } from './progress';

const TOWN = STORAGE_PREFIX + KEYS.town;
const DEVICE = 'd-test0001';
let map: Map<string, string>;
let full: boolean;

beforeEach(() => {
  vi.resetModules();
  full = false;
  map = new Map([[STORAGE_PREFIX + KEYS.deviceId, JSON.stringify(DEVICE)]]);
  const localStorage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new Error('QuotaExceededError');
      map.set(k, v);
    },
    removeItem: (k: string) => void map.delete(k),
  };
  vi.stubGlobal('window', { localStorage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

it('a write, another tab, a failed save and a reload are seen by both', async () => {
  const read = await import('./progressRead');
  const store = await import('./store');
  const xu = () => read.loadTownProgress().earned[DEVICE] ?? 0;
  expect(xu()).toBe(0);
  const start = read.loadTownProgress();
  expect(read.loadTownProgress()).toBe(start);

  store.commitTown(addEarned(start, DEVICE, 5));
  expect(xu()).toBe(5);
  expect(store.loadTownProgress()).toBe(read.loadTownProgress());

  // another tab wrote: no event, only the stored string changed
  map.set(TOWN, JSON.stringify(addEarned(emptyTownProgress(), DEVICE, 9)));
  expect(xu()).toBe(9);

  full = true;
  expect(store.commitTown(addEarned(read.loadTownProgress(), DEVICE, 3)).saved).toBe(false);
  expect(xu()).toBe(12);
  // … kept beside what another tab saves meanwhile
  map.set(TOWN, JSON.stringify(addEarned(emptyTownProgress(), 'd-other001', 4)));
  expect(read.loadTownProgress().earned).toMatchObject({ [DEVICE]: 12, 'd-other001': 4 });

  store.reloadTown();
  expect(read.loadTownProgress().earned).toEqual({ 'd-other001': 4 });
  map.delete(TOWN);
  expect(xu()).toBe(0);
});
