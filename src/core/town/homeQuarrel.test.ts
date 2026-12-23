// Led by the hand into the learner's house, unasked (owner, 2026-12-16; 2026-12-18: "chưa là vợ thì dắt vào nhà là
// drama"): the quarrel at the door, the cold day and the apology before any other date when they walked out; again any
// other day until they are married, but never twice a day and never while the last one is unmended.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

const P = STORAGE_PREFIX;
const DAY = 86400000;
const T = new Date(2026, 10, 2, 9).getTime();
const D = T + 5 * DAY;
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const stayed = { ok: true, hits: [], notes: {} };
const left = { ok: false, hits: ['home-left'], notes: {} };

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
  map.set(P + KEYS.deviceId, JSON.stringify('d-test0001'));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

/** Dating `who` since T, one date done. */
async function dating(who: string) {
  vi.resetModules();
  const life = await import('./life');
  const store = await import('./lifeStore');
  const romance = await import('./romance');
  const affection = await import('./affection');
  let book = life.withProfile(life.emptyTownLife(), ME, T);
  book = life.withStep(life.withStep(book, who, 'dating', T), who, 'date1', T + DAY);
  map.set(P + KEYS.townLife, JSON.stringify(book));
  const hug = (now: number) => affection.declineOf(store.loadTownLife(), { kind: 'partner', who, stage: 'dating', filed: false }, 'hug', now, null);
  return { store, romance, hug };
}

describe('led home by the hand while dating', { timeout: 60_000 }, () => {
  it('made up at the door: she stays, the dates go on, and it never comes again', async () => {
    const { store, romance, hug } = await dating('park');
    const q = romance.homeQuarrelStep(store.loadTownLife(), 'park', D);
    expect(q).toMatchObject({ kind: 'quarrel', cause: 'home', ready: true });
    // it starts at the house's door only
    expect(store.townRomanceSteps('park', D).some((s) => s.kind === 'quarrel')).toBe(false);
    const r = store.finishDrama(q!, stayed, D);
    expect(r.ok).toBe(true);
    expect(r.points).toBeGreaterThan(0);
    expect(store.finishDrama(q!, stayed, D + 1000).ok).toBe(false);
    // not twice the same day; the next day it comes again (owner: every time until married)
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', D + 1000)).toBeNull();
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', D + DAY)).toMatchObject({ kind: 'quarrel', cause: 'home' });
    expect(store.townRomanceSteps('park', D + 1000)[0]).toMatchObject({ kind: 'date', ready: true });
    expect(hug(D + 1000)).toBeNull();
  });

  it('walked out: no date that day, the cold scene the next day, then the apology, then dates again', async () => {
    const { store, romance, hug } = await dating('park');
    expect(store.finishDrama(romance.homeQuarrelStep(store.loadTownLife(), 'park', D)!, left, D)).toMatchObject({ ok: true, points: 0 });
    const same = store.townRomanceSteps('park', D + 1000);
    expect(same.map((s) => s.kind)).toEqual(['cold', 'break-up']);
    expect(same[0]).toMatchObject({ ready: false, need: 'Để Lily nguôi đã, mai hãy tìm' });
    expect(hug(D + 1000)).toBe('cold');
    const n = D + DAY;
    const cold = store.townRomanceSteps('park', n)[0];
    expect(cold).toMatchObject({ kind: 'cold', cause: 'home', ready: true });
    expect(store.finishDrama(cold, stayed, n).ok).toBe(true);
    const sorry = store.townRomanceSteps('park', n + 1000)[0];
    expect(sorry).toMatchObject({ kind: 'apology', cause: 'home', ready: true });
    expect(store.finishDrama(sorry, stayed, n + 1000).ok).toBe(true);
    expect(store.townRomanceSteps('park', n + 2000)[0]).toMatchObject({ kind: 'date', ready: true });
    expect(hug(n + 2000)).toBeNull();
    // mended and another day: led in again, the quarrel again
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', n + DAY)).toMatchObject({ kind: 'quarrel', cause: 'home' });
  });

  it('an apology that did not go well still ends it: dates again, and led in another day, the quarrel again', async () => {
    const { store, romance } = await dating('park');
    store.finishDrama(romance.homeQuarrelStep(store.loadTownLife(), 'park', D)!, left, D);
    const n = D + DAY;
    // never while the last one is unmended
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', n)).toBeNull();
    store.finishDrama(store.townRomanceSteps('park', n)[0], stayed, n);
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', n + 500)).toBeNull();
    store.finishDrama(store.townRomanceSteps('park', n + 1000)[0], { ok: false, hits: ['x'], notes: {} }, n + 1000);
    expect(store.townRomanceSteps('park', n + 2000)[0]).toMatchObject({ kind: 'date', ready: true });
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', n + DAY)).toMatchObject({ kind: 'quarrel', cause: 'home' });
  });

  it('everybody of the town has their own scene; nobody not dated, nobody of Westbay', async () => {
    const { store, romance } = await dating('cafe');
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'cafe', D)).toMatchObject({ cause: 'home', drama: { id: 'cafe-quarrel-home' } });
    expect(romance.homeQuarrelStep(store.loadTownLife(), 'park', D)).toBeNull();
    const { SUITORS } = await import('../../data/romance');
    const { CITY_SUITORS } = await import('../../data/city/romance');
    const { dramaPackOf } = await import('../../data/romance/drama');
    expect(SUITORS.filter((s) => !dramaPackOf(s.placeId)?.home).map((s) => s.placeId)).toEqual([]);
    expect(CITY_SUITORS.filter((s) => dramaPackOf(s.placeId)?.home).map((s) => s.placeId)).toEqual([]);
  });
});
