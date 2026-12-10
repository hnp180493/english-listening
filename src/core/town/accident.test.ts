// A tumble in Westbay and the visit it leads to (./accident.ts the rules, ./accidentStore.ts the writes; docs/town.md
// §28 "A tumble and the hospital"): only riding fast, at most once a day, never while busy; the visit owed until the
// hospital saw the learner; a fee never above what they have.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { RIDES } from '../../features/town/three/scene/vehicles3d';
import { ACCIDENT_SPEED, HEALED_ID, HOSPITAL_FEE, HOSPITAL_XU, hardCrash, hurtId, owedVisit, TUMBLE_CHANCE, tumbles, variantFor, visitBill } from './accident';

const V = ['wrist', 'knee', 'head', 'hand'];

describe('the rules', () => {
  it('a hard crash: riding, from ACCIDENT_SPEED (a scooter, a horse, a car; never a bike, never on foot)', () => {
    expect(hardCrash({ riding: true, speed: ACCIDENT_SPEED })).toBe(true);
    expect(hardCrash({ riding: true, speed: ACCIDENT_SPEED - 0.1 })).toBe(false);
    expect(hardCrash({ riding: false, speed: 20 })).toBe(false);
    expect(RIDES.bike.speed).toBeLessThan(ACCIDENT_SPEED);
    for (const k of ['scooter', 'horse', 'car'] as const) expect(RIDES[k].speed, k).toBeGreaterThanOrEqual(ACCIDENT_SPEED);
  });

  it('a tumble: one roll in three, at most once a day, never while busy', () => {
    const free = { hard: true, today: [] as string[], busy: false };
    expect(tumbles({ ...free, roll: TUMBLE_CHANCE - 0.01 })).toBe(true);
    expect(tumbles({ ...free, roll: TUMBLE_CHANCE })).toBe(false);
    expect(tumbles({ ...free, hard: false, roll: 0 })).toBe(false);
    expect(tumbles({ ...free, busy: true, roll: 0 })).toBe(false);
    // already today (healed or not): no second one
    expect(tumbles({ ...free, today: [hurtId('knee')], roll: 0 })).toBe(false);
    expect(tumbles({ ...free, today: [hurtId('knee'), HEALED_ID], roll: 0 })).toBe(false);
    // a note of something else today changes nothing
    expect(tumbles({ ...free, today: ['ride-took-rico', 'cx-gianna-1'], roll: 0 })).toBe(true);
  });

  it('the visit is owed from the tumble until the hospital saw the learner; the next day nothing is owed', () => {
    expect(owedVisit([])).toBeNull();
    expect(owedVisit(['ct-rico-1', hurtId('head')])).toBe('head');
    expect(owedVisit([hurtId('head'), HEALED_ID])).toBeNull();
  });

  it('a variant a day: two days running never the same, all four within four days', () => {
    const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
    const got = days.map((d) => variantFor(d, V));
    for (let i = 1; i < got.length; i++) expect(got[i]).not.toBe(got[i - 1]);
    expect(new Set(got.slice(0, 4))).toEqual(new Set(V));
    expect(V).toContain(variantFor('not a day', V));
  });

  it('the bill: the fee never more than the balance; xu for each answer right', () => {
    expect(visitBill(100, 3)).toEqual({ fee: HOSPITAL_FEE, xu: 3 * HOSPITAL_XU });
    expect(visitBill(4, 0)).toEqual({ fee: 4, xu: 0 });
    expect(visitBill(0, 2)).toEqual({ fee: 0, xu: 2 * HOSPITAL_XU });
    expect(visitBill(-3, -1)).toEqual({ fee: 0, xu: 0 });
  });
});

// ── through the stored progress, on a fake localStorage ──
const NOW = new Date(2026, 11, 10, 12, 0).getTime();
const P = STORAGE_PREFIX;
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
  const acc = await import('./accidentStore');
  const store = await import('./store');
  const economy = await import('./economy');
  const progress = await import('./progress');
  const tumble = await import('../../features/town/streets/tumble');
  return { acc, store, economy, progress, tumble };
}

describe('the tumble and the visit, stored', () => {
  it('a crash noted once a day; the visit owed, then paid: xu for the advice, the fee never below zero', async () => {
    const { acc, store, economy, progress } = await fresh();
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 30), NOW);
    expect(acc.crashNow(V, { busy: false, roll: 0.9 }, NOW)).toBeNull();
    expect(acc.crashNow(V, { busy: true, roll: 0 }, NOW)).toBeNull();
    const v = acc.crashNow(V, { busy: false, roll: 0 }, NOW);
    expect(V).toContain(v);
    expect(acc.visitOwed(store.loadTownProgress(), NOW)).toBe(v);
    // a second crash the same day: nothing
    expect(acc.crashNow(V, { busy: false, roll: 0 }, NOW)).toBeNull();
    // the next day: nothing owed (it healed)
    expect(acc.visitOwed(store.loadTownProgress(), NOW + 86_400_000)).toBeNull();
    const bill = acc.finishVisit(2, NOW);
    expect(bill).toEqual({ fee: HOSPITAL_FEE, xu: 2 * HOSPITAL_XU });
    expect(economy.balance(store.loadTownProgress())).toBe(30 + 2 * HOSPITAL_XU - HOSPITAL_FEE);
    expect(acc.visitOwed(store.loadTownProgress(), NOW)).toBeNull();
    // once only
    expect(acc.finishVisit(3, NOW)).toEqual({ fee: 0, xu: 0 });
  });

  it('with only a few xu, the fee is what is left', async () => {
    const { acc, store, economy, progress } = await fresh();
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 3), NOW);
    acc.crashNow(V, { busy: false, roll: 0 }, NOW);
    expect(acc.finishVisit(0, NOW)).toEqual({ fee: 3, xu: 0 });
    expect(economy.balance(store.loadTownProgress())).toBe(0);
  });

  it('the trigger: a hard crash while the page says the learner is free; its beat waits until shown', async () => {
    const { tumble, acc, store } = await fresh();
    // no page: nothing
    expect(tumble.reportCrash(true, 12, 0)).toBeNull();
    tumble.setTumbleFree(() => true);
    // too slow, or on foot: nothing
    expect(tumble.reportCrash(true, ACCIDENT_SPEED - 1, 0)).toBeNull();
    expect(tumble.reportCrash(false, 12, 0)).toBeNull();
    const beat = tumble.reportCrash(true, 12, 0);
    expect(beat).not.toBeNull();
    expect(tumble.tumbleNow()).toEqual(beat);
    expect(acc.visitOwed(store.loadTownProgress())).toBe(beat!.variant);
    tumble.clearTumble();
    expect(tumble.tumbleNow()).toBeNull();
    // once a day
    expect(tumble.reportCrash(true, 12, 0)).toBeNull();
    tumble.setTumbleFree(null);
  });
});
