// Max's public scene through the store (docs/town.md §43): written once, at the end, with the choices under their keys, the
// scene heard, and what the picks make happen (Zoe leaves, the promise to tell her); refused when it is not due. Fake localStorage.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const DAY = 86400000;
const T = new Date(2026, 11, 1, 9).getTime();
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
afterEach(() => vi.unstubAllGlobals());

async function fresh() {
  vi.resetModules();
  const life = await import('./life');
  const store = await import('./lifeStore');
  const rom = await import('./romance');
  return { life, store, rom };
}

/** Zoe dating since T (date 1 done), Emma since T + 1000; the machine saw both long ago (the stamps), so S8 is due. */
async function seed() {
  const m = await fresh();
  let life = m.life.withProfile(m.life.emptyTownLife(), ME, T);
  life = m.life.withStep(life, 'cinema', 'dating', T);
  life = m.life.withStep(life, 'cinema', 'date1', T + 500);
  life = m.life.withStep(life, 'cafe', 'dating', T + 1000);
  map.set(P + KEYS.townLife, JSON.stringify(life));
  const stamps: Record<string, number> = {};
  for (const [id] of Object.entries(life.events)) stamps[id] = 0;
  map.set(P + KEYS.maxStamps, JSON.stringify(stamps));
  return m;
}
const S8 = 'cinema-max-8';

describe('the public scene through the store', { timeout: 60_000 }, () => {
  it('is refused when it is not due (nobody else dated yet)', async () => {
    const m = await fresh();
    let life = m.life.withProfile(m.life.emptyTownLife(), ME, T);
    life = m.life.withStep(life, 'cinema', 'dating', T);
    map.set(P + KEYS.townLife, JSON.stringify(life));
    const step = m.rom.maxStep(life, 's8', T + 3 * DAY, null);
    expect(m.store.finishMaxScene(step, [{ key: S8, id: 'cinema-max-8-a', points: 0 }], T + 3 * DAY).ok).toBe(false);
  });

  it('B (deny, punched): written once with the picks, Zoe leaves, nothing "confronted"', async () => {
    const { store, life: L, rom } = await seed();
    const now = T + 3 * DAY;
    const step = rom.maxStep(store.loadTownLife(), 's8', now, 'cafe');
    expect(step.heard).toBe(S8);
    const r = store.finishMaxScene(step, [{ key: S8, id: 'cinema-max-8-b', points: -20 }], now);
    expect(r.ok).toBe(true);
    const life = store.loadTownLife();
    expect(life.choices[S8]?.o).toBe('cinema-max-8-b');
    const events = Object.values(life.events);
    expect(events.some((e) => e.kind === 'scene' && e.who === 'cinema' && e.o === S8 && e.at === now)).toBe(true);
    expect(events.some((e) => e.kind === 'broke-up' && e.who === 'cinema' && e.o === 'them')).toBe(true);
    expect(events.some((e) => e.kind === 'scene' && e.o === 'zoe-left-exposed' && e.other === 'cafe')).toBe(true);
    expect(events.some((e) => e.kind === 'confronted')).toBe(false);
    // Emma is still dated, Zoe is not
    expect(L.relationsOf(life, now + 1000).active.map((u) => u.who)).toEqual(['cafe']);
    // played again: refused (the scene was heard)
    expect(store.finishMaxScene(step, [{ key: S8, id: 'cinema-max-8-a', points: 10 }], now + 5000).ok).toBe(false);
  });

  it('A then "tonight": the promise is written for the right night, with the other one', async () => {
    const { store, rom } = await seed();
    const now = T + 3 * DAY;
    const step = rom.maxStep(store.loadTownLife(), 's8', now, 'cafe');
    const ok = store.finishMaxScene(
      step,
      [
        { key: S8, id: 'cinema-max-8-a', points: 10 },
        { key: `${S8}:a`, id: 'cinema-max-8-a2', points: 5 },
      ],
      now,
    );
    expect(ok.ok).toBe(true);
    const events = Object.values(store.loadTownLife().events);
    expect(events.find((e) => e.o === 'max-a2')?.other).toBe('cafe');
    expect(events.some((e) => e.kind === 'broke-up' && e.who === 'cinema')).toBe(false);
  });

  it('ten o\'clock at the door: a scene begun in time counts however slowly it is read; one begun too late does not', async () => {
    const { store, rom } = await seed();
    const { gameNow } = await import('./gameClock');
    const { a2Pending } = await import('./maxDrama');
    const { liveMaxClock } = await import('./maxClock');
    const now = T + 3 * DAY;
    const s8 = rom.maxStep(store.loadTownLife(), 's8', now, 'cafe');
    const promise = [
      { key: S8, id: 'cinema-max-8-a', points: 10 },
      { key: `${S8}:a`, id: 'cinema-max-8-a2', points: 5 },
    ];
    expect(store.finishMaxScene(s8, promise, now).ok).toBe(true);
    const due = a2Pending(store.loadTownLife(), liveMaxClock(now))!.due;
    const ten = Math.ceil(now + due - gameNow(now)); // the real time it is ten in the game
    const door = rom.maxStep(store.loadTownLife(), 'door', ten, 'cafe');
    const end = ten + 5 * 60_000; // five real minutes later: long past the window
    expect(store.finishMaxScene(door, [], end).ok).toBe(false);
    expect(store.finishMaxScene(door, [], end, gameNow(ten + 60_000)).ok).toBe(false);
    expect(store.finishMaxScene(door, [], end, gameNow(ten)).ok).toBe(true);
    expect(store.finishMaxScene(door, [], end + 1000, gameNow(ten)).ok).toBe(false); // once
  });
});
