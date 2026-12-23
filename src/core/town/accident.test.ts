// A tumble in Westbay and the visit it leads to (./accident.ts the rules, ./accidentStore.ts the writes; docs/town.md
// §28 "A tumble and the hospital"): only riding fast, never while busy or while a visit is owed; the visit owed until the
// hospital saw the learner; a fee never above what they have.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { RIDES } from '../../features/town/three/scene/vehicles3d';
import { ACCIDENT_SPEED, HEALED_ID, healedId, HOSPITAL_FEE, HOSPITAL_XU, hardCrash, hurtId, owedVisit, TUMBLE_CHANCE, tumbleCounts, tumbles, variantFor, visitBill } from './accident';

const V = ['wrist', 'knee', 'head', 'hand'];

describe('the rules', () => {
  it('a hard crash: riding, from ACCIDENT_SPEED (a scooter, a horse, a car; never a bike, never on foot)', () => {
    expect(hardCrash({ riding: true, speed: ACCIDENT_SPEED })).toBe(true);
    expect(hardCrash({ riding: true, speed: ACCIDENT_SPEED - 0.1 })).toBe(false);
    expect(hardCrash({ riding: false, speed: 20 })).toBe(false);
    expect(RIDES.bike.speed).toBeLessThan(ACCIDENT_SPEED);
    for (const k of ['scooter', 'horse', 'car'] as const) expect(RIDES[k].speed, k).toBeGreaterThanOrEqual(ACCIDENT_SPEED);
  });

  it('a tumble: a hard crash, never while busy or while a visit is owed; again after the visit', () => {
    const free = { hard: true, today: [] as string[], busy: false };
    expect(tumbles({ ...free, roll: 0.99 })).toBe(true);
    expect(tumbles({ ...free, roll: TUMBLE_CHANCE })).toBe(false);
    expect(tumbles({ ...free, hard: false, roll: 0 })).toBe(false);
    expect(tumbles({ ...free, busy: true, roll: 0 })).toBe(false);
    // hurt and not seen yet: no second one
    expect(tumbles({ ...free, today: [hurtId('knee')], roll: 0 })).toBe(false);
    // seen at the hospital: the next hard crash is a tumble again (owner, 2026-12-12: once a day was "tào lao")
    expect(tumbles({ ...free, today: [hurtId('knee'), HEALED_ID], roll: 0 })).toBe(true);
    expect(tumbles({ ...free, today: [hurtId('knee'), HEALED_ID, hurtId('head', 2)], roll: 0 })).toBe(false);
    expect(tumbles({ ...free, today: [hurtId('knee'), HEALED_ID, hurtId('head', 2), healedId(2)], roll: 0 })).toBe(true);
    // a note of something else today changes nothing
    expect(tumbles({ ...free, today: ['ride-took-rico', 'cx-gianna-1'], roll: 0 })).toBe(true);
  });

  it('the visit is owed from the tumble until the hospital saw the learner; the next day nothing is owed', () => {
    expect(owedVisit([])).toBeNull();
    expect(owedVisit(['ct-rico-1', hurtId('head')])).toBe('head');
    expect(owedVisit([hurtId('head'), HEALED_ID])).toBeNull();
    // a later tumble that day: its own variant owed, until its own visit
    expect(owedVisit([hurtId('head'), HEALED_ID, hurtId('hand', 2)])).toBe('hand');
    expect(owedVisit([hurtId('head'), HEALED_ID, hurtId('hand', 2), healedId(2)])).toBeNull();
    expect(owedVisit([hurtId('head'), HEALED_ID, hurtId('hand', 2), healedId(2), hurtId('knee', 3)])).toBe('knee');
    expect(tumbleCounts([hurtId('head'), HEALED_ID, hurtId('hand', 2), 'cx-1'])).toEqual({ hurt: 2, healed: 1 });
    expect(healedId(1)).toBe(HEALED_ID);
  });

  it('a variant a day: two days running never the same, all four within four days', () => {
    const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
    const got = days.map((d) => variantFor(d, V));
    for (let i = 1; i < got.length; i++) expect(got[i]).not.toBe(got[i - 1]);
    expect(new Set(got.slice(0, 4))).toEqual(new Set(V));
    expect(V).toContain(variantFor('not a day', V));
    // a second tumble the same day is the next one in turn
    expect(variantFor('2026-12-12', V, 2)).not.toBe(variantFor('2026-12-12', V));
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
  it('a crash noted; the visit owed, then paid: xu for the advice, the fee never below zero; then the next crash counts', async () => {
    const { acc, store, economy, progress } = await fresh();
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 30), NOW);
    expect(acc.crashNow(V, { busy: true, roll: 0 }, NOW)).toBeNull();
    // a hard crash is the day's tumble, whatever the roll
    const v = acc.crashNow(V, { busy: false, roll: 0.9 }, NOW);
    expect(V).toContain(v);
    expect(acc.visitOwed(store.loadTownProgress(), NOW)).toBe(v);
    // a second crash while the visit is owed: nothing
    expect(acc.crashNow(V, { busy: false, roll: 0 }, NOW)).toBeNull();
    // the next day: nothing owed (it healed)
    expect(acc.visitOwed(store.loadTownProgress(), NOW + 86_400_000)).toBeNull();
    const bill = acc.finishVisit(2, NOW);
    expect(bill).toEqual({ fee: HOSPITAL_FEE, xu: 2 * HOSPITAL_XU });
    expect(economy.balance(store.loadTownProgress())).toBe(30 + 2 * HOSPITAL_XU - HOSPITAL_FEE);
    expect(acc.visitOwed(store.loadTownProgress(), NOW)).toBeNull();
    // once only
    expect(acc.finishVisit(3, NOW)).toEqual({ fee: 0, xu: 0 });
    // seen: the next hard crash that day is a tumble again, another variant, owed until its own visit
    const v2 = acc.crashNow(V, { busy: false, roll: 0 }, NOW);
    expect(V).toContain(v2);
    expect(v2).not.toBe(v);
    expect(acc.visitOwed(store.loadTownProgress(), NOW)).toBe(v2);
    expect(acc.finishVisit(0, NOW).fee).toBe(HOSPITAL_FEE);
    expect(acc.visitOwed(store.loadTownProgress(), NOW)).toBeNull();
  });

  it('with only a few xu, the fee is what is left', async () => {
    const { acc, store, economy, progress } = await fresh();
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 3), NOW);
    acc.crashNow(V, { busy: false, roll: 0 }, NOW);
    expect(acc.finishVisit(0, NOW)).toEqual({ fee: 3, xu: 0 });
    expect(economy.balance(store.loadTownProgress())).toBe(0);
  });

  it('a visit that ran past midnight is billed and paid as the visit it was when it opened, once', async () => {
    const before = new Date(2026, 11, 10, 23, 58).getTime();
    const after = new Date(2026, 11, 11, 0, 1).getTime();
    const { acc, store, economy, progress } = await fresh();
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 30), before);
    acc.crashNow(V, { busy: false, roll: 0 }, before);
    expect(acc.finishVisit(2, after, before)).toEqual({ fee: HOSPITAL_FEE, xu: 2 * HOSPITAL_XU });
    expect(economy.balance(store.loadTownProgress())).toBe(30 + 2 * HOSPITAL_XU - HOSPITAL_FEE);
    expect(acc.visitOwed(store.loadTownProgress(), before)).toBeNull();
    expect(acc.finishVisit(2, after, before)).toEqual({ fee: 0, xu: 0 });
    // the new day starts with nothing noted: its own crash is its first tumble
    expect(acc.crashNow(V, { busy: false, roll: 0 }, after)).not.toBeNull();
    expect(acc.finishVisit(1, after + 1000, after)).toEqual({ fee: HOSPITAL_FEE, xu: HOSPITAL_XU });
  });

  it('a visit left open for days is healed by then: nothing billed, and the days since keep their counts', async () => {
    const { acc, store, progress } = await fresh();
    acc.crashNow(V, { busy: false, roll: 0 }, NOW);
    const later = NOW + 2 * 86_400_000;
    const day = progress.townDay(later);
    store.commitTown(progress.updateDaily(store.loadTownProgress(), day, DEVICE, (d) => ({ ...d, heard: ['x'] }), false), later);
    expect(acc.finishVisit(2, later, NOW)).toEqual({ fee: 0, xu: 0 });
    expect(store.loadTownProgress().daily[day]?.[DEVICE]?.heard).toEqual(['x']);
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
    // not again while the visit is owed
    expect(tumble.reportCrash(true, 12, 0)).toBeNull();
    tumble.setTumbleFree(null);
  });
});
