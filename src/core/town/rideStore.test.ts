// The terms of a parked vehicle against the stored progress (./rideStore.ts), on a fake localStorage: a rent paid like a
// fine (never below zero), "took it today" in the daily set `heard`, the friendship lost once a day.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

const NOW = new Date(2026, 10, 29, 12, 0).getTime();
const TODAY = '2026-11-29';
const P = STORAGE_PREFIX;
const TOWN = P + 'town-progress';
const DEVICE = 'd-test0001';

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

afterEach(() => vi.unstubAllGlobals());

async function fresh() {
  vi.resetModules();
  const ride = await import('./rideStore');
  const store = await import('./store');
  const economy = await import('./economy');
  const progress = await import('./progress');
  const friendship = await import('./friendship');
  return { ride, store, economy, progress, friendship };
}

describe('renting, taking', () => {
  it('a rent takes 5 xu; with fewer it takes nothing', async () => {
    const { ride, store, economy, progress } = await fresh();
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 7), NOW);
    expect(ride.rideTermsNow('station', false, NOW)).toMatchObject({ main: 'rent', can: true });
    expect(ride.payRent(NOW)).toBe(true);
    expect(economy.balance(store.loadTownProgress())).toBe(2);
    expect(ride.rideTermsNow('station', false, NOW)).toEqual({ main: 'rent', can: false, why: 'xu', take: true });
    expect(ride.payRent(NOW)).toBe(false);
    expect(economy.balance(store.loadTownProgress())).toBe(2);
  });

  it('taken in front of a friend: friendship lost once a day, and no more lending that day', async () => {
    const { ride, store, friendship } = await fresh();
    // three hearts with Sam
    store.commitTown(friendship.addFriendPoints(store.loadTownProgress(), 'station', 300, DEVICE).progress, NOW);
    expect(ride.rideTermsNow('station', false, NOW).main).toBe('borrow');
    const first = ride.noteTake('station', false, true, NOW);
    expect(first).toMatchObject({ shout: true, friendLoss: 10, note: true });
    expect(friendship.friendPoints(store.loadTownProgress(), 'station', NOW)).toBe(290);
    expect(JSON.parse(map.get(TOWN)!).daily[TODAY][DEVICE].heard).toContain('ride-took-station');
    expect(ride.tookToday('station', NOW)).toBe(true);
    expect(ride.rideTermsNow('station', false, NOW)).toMatchObject({ main: 'rent', why: 'took' });
    // again the same day: a shout, nothing more lost
    expect(ride.noteTake('station', false, true, NOW + 60_000)).toMatchObject({ shout: true, friendLoss: 0 });
    expect(friendship.friendPoints(store.loadTownProgress(), 'station', NOW)).toBe(290);
    // the next day they lend it again
    const tomorrow = NOW + 24 * 3600_000;
    expect(ride.rideTermsNow('station', false, tomorrow).main).toBe('borrow');
  });

  it('taken unseen in the town: nothing written', async () => {
    const { ride } = await fresh();
    expect(ride.noteTake('school', false, false, NOW)).toMatchObject({ shout: false, friendLoss: 0, note: false });
    expect(map.has(TOWN)).toBe(false);
  });
});
