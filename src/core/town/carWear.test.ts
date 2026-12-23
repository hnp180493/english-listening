// A car's durability in Westbay (./carWear.ts, ./carWearStore.ts, accident.ts hospitalCrash): force → damage,
// damage → look and speed, repair and tow costs, and when the learner still goes to the hospital.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX, isDeviceLocalKey } from '../storage';
import { GARAGE } from '../../data/townGarage';
import { ACCIDENT_CAR_TOP, hospitalCrash, onlyScolded } from './accident';
import {
  BLACK_SMOKE_BELOW,
  DAMAGE_MAX_ONE_HIT,
  DENT_BELOW,
  DURABILITY_MAX,
  LIGHT_SPEED,
  MIN_SPEED_SCALE,
  TOW_DURABILITY,
  TOW_FEE,
  WHITE_SMOKE_BELOW,
  afterDamage,
  damageFor,
  impactOf,
  isDurable,
  isWrecked,
  repairCost,
  smokeOf,
  speedScale,
  towFee,
  wearNotice,
  wearStage,
  wornSpeed,
} from './carWear';

describe('force → damage', () => {
  it('a scrape costs nothing, a hit costs by the speed above LIGHT_SPEED, harder head-on, capped', () => {
    expect(impactOf(LIGHT_SPEED - 0.1)).toBe('scrape');
    expect(impactOf(LIGHT_SPEED + 0.1)).toBe('hit');
    expect(damageFor(1.9, true)).toBe(0);
    expect(damageFor(LIGHT_SPEED, true)).toBe(0);
    expect(damageFor(7, false)).toBe(21);
    expect(damageFor(7, true)).toBeGreaterThan(damageFor(7, false));
    expect(damageFor(5, false)).toBeLessThan(damageFor(8, false));
    expect(damageFor(30, true)).toBe(DAMAGE_MAX_ONE_HIT);
    expect(damageFor(Number.NaN, true)).toBe(0);
  });

  it('one hit never wrecks a new car, two hard ones can', () => {
    const one = afterDamage(DURABILITY_MAX, damageFor(12, true));
    expect(one).toBeGreaterThan(0);
    expect(afterDamage(one, damageFor(12, true))).toBe(0);
  });

  it('durability stays in 0..100', () => {
    expect(afterDamage(10, 50)).toBe(0);
    expect(afterDamage(150, 0)).toBe(DURABILITY_MAX);
    expect(afterDamage(50, -5)).toBe(50);
  });
});

describe('damage → how the car looks and drives', () => {
  it('the stages and the smoke', () => {
    expect(wearStage(DURABILITY_MAX)).toBe('new');
    expect(wearStage(DENT_BELOW)).toBe('new');
    expect(wearStage(DENT_BELOW - 1)).toBe('dented');
    expect(wearStage(WHITE_SMOKE_BELOW - 1)).toBe('smoking');
    expect(wearStage(BLACK_SMOKE_BELOW - 1)).toBe('failing');
    expect(wearStage(0)).toBe('wrecked');
    expect(smokeOf(DENT_BELOW - 1)).toBe('none');
    expect(smokeOf(WHITE_SMOKE_BELOW - 1)).toBe('white');
    expect(smokeOf(BLACK_SMOKE_BELOW - 1)).toBe('black');
    expect(smokeOf(0)).toBe('black');
  });

  it('a worn car is slower, smoothly, never below MIN_SPEED_SCALE while it runs, none when wrecked', () => {
    expect(speedScale(DURABILITY_MAX)).toBe(1);
    expect(speedScale(DENT_BELOW)).toBe(1);
    expect(speedScale(DENT_BELOW - 1)).toBeLessThan(1);
    expect(speedScale(DENT_BELOW - 1)).toBeGreaterThan(speedScale(30));
    expect(speedScale(1)).toBeGreaterThanOrEqual(MIN_SPEED_SCALE);
    expect(speedScale(0)).toBe(0);
    expect(wornSpeed(10, 100)).toBe(10);
    expect(wornSpeed(10, 35)).toBeCloseTo(10 * (MIN_SPEED_SCALE + (1 - MIN_SPEED_SCALE) * 0.5), 6);
    expect(isWrecked(0)).toBe(true);
    expect(isWrecked(1)).toBe(false);
  });

  it('only cars wear', () => {
    expect(isDurable('car')).toBe(true);
    expect(isDurable('sportscar')).toBe(true);
    for (const k of ['bike', 'scooter', 'horse', 'motorbike'] as const) expect(isDurable(k)).toBe(false);
  });
});

describe('what is said when the car gets worse', () => {
  it('one line per new stage, nothing inside the same stage', () => {
    expect(wearNotice(100, 90)).toBeNull();
    expect(wearNotice(100, 60)).toContain('móp');
    expect(wearNotice(60, 45)).toBeNull();
    expect(wearNotice(60, 30)).toContain('khói');
    expect(wearNotice(30, 10)).toContain('sắp hỏng');
    expect(wearNotice(10, 0)).toContain('chết máy');
    expect(wearNotice(100, 0)).toContain('chết máy');
  });
});

describe('repair and tow', () => {
  it('the repair costs by the points missing and the car\'s price; nothing to fix costs nothing', () => {
    expect(repairCost(DURABILITY_MAX, 600)).toBe(0);
    expect(repairCost(50, 600)).toBe(25);
    expect(repairCost(0, 600)).toBe(50);
    expect(repairCost(50, 1000)).toBeGreaterThan(repairCost(50, 600));
    expect(repairCost(99, 600)).toBe(1);
    expect(repairCost(60, 600)).toBeGreaterThan(repairCost(80, 600));
  });

  it('the tow is TOW_FEE, never more than the balance, and brings a running car back', () => {
    expect(towFee(500)).toBe(TOW_FEE);
    expect(towFee(7)).toBe(7);
    expect(towFee(-3)).toBe(0);
    expect(TOW_DURABILITY).toBeGreaterThan(0);
    expect(TOW_DURABILITY).toBeLessThan(DENT_BELOW);
  });
});

describe('when the learner still goes to the hospital', () => {
  const top = 10.4;
  it('a bike never', () => {
    expect(hospitalCrash({ riding: true, kind: 'bike', speed: 12, top: 5.6, headOn: true })).toBe(false);
  });
  it('a scooter or a motorbike: a hard crash, as before', () => {
    for (const kind of ['scooter', 'motorbike'] as const) {
      expect(hospitalCrash({ riding: true, kind, speed: 7, top: 9, headOn: false })).toBe(true);
      expect(hospitalCrash({ riding: true, kind, speed: 6.9, top: 9, headOn: true })).toBe(false);
    }
  });
  it('a horse never, however fast or head-on: only a scolding (owner, 2026-12-23)', () => {
    for (const speed of [7, 7.2, 8.8, 12])
      for (const headOn of [true, false]) expect(hospitalCrash({ riding: true, kind: 'horse', speed, top: 8.8, headOn })).toBe(false);
    expect(onlyScolded('horse')).toBe(true);
    for (const kind of ['bike', 'scooter', 'motorbike', 'car', 'sportscar'] as const) expect(onlyScolded(kind), kind).toBe(false);
    expect(onlyScolded(null)).toBe(false);
  });
  it('a car: a hard glancing crash, or a head-on at 9 tiles/s, is only damage', () => {
    expect(hospitalCrash({ riding: true, kind: 'car', speed: 9, top, headOn: false })).toBe(false);
    expect(hospitalCrash({ riding: true, kind: 'car', speed: 9, top, headOn: true })).toBe(false);
    expect(hospitalCrash({ riding: true, kind: 'car', speed: top, top, headOn: false })).toBe(false);
  });
  it('a car head-on at nearly its top speed: rare, the hospital', () => {
    expect(hospitalCrash({ riding: true, kind: 'car', speed: top * ACCIDENT_CAR_TOP, top, headOn: true })).toBe(true);
    expect(hospitalCrash({ riding: true, kind: 'sportscar', speed: 12, top: 12, headOn: true })).toBe(true);
  });
  it('on foot never', () => {
    expect(hospitalCrash({ riding: false, kind: 'car', speed: 12, top, headOn: true })).toBe(false);
  });
  it('the garage\'s own cars are the durable kinds, and the wrecking speed is reachable only near their top', () => {
    for (const g of GARAGE.filter((x) => isDurable(x.kind))) expect(g.speed * ACCIDENT_CAR_TOP).toBeLessThan(g.speed);
  });
});

describe('the own cars\' wear, stored on this browser', () => {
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
    const wear = await import('./carWearStore');
    const store = await import('./store');
    const economy = await import('./economy');
    const progress = await import('./progress');
    return { wear, store, economy, progress };
  }

  it('is device-local: never synced or backed up', () => {
    expect(isDeviceLocalKey(KEYS.carWear)).toBe(true);
  });

  it('a car with no entry is new; wear is remembered; new again is forgotten', async () => {
    const { wear } = await fresh();
    expect(wear.carDurability('garage-convertible')).toBe(DURABILITY_MAX);
    wear.setCarDurability('garage-convertible', 42);
    expect(wear.carDurability('garage-convertible')).toBe(42);
    wear.setCarDurability('garage-convertible', 100);
    expect(map.get(P + KEYS.carWear)).toBe('{}');
  });

  it('a damaged stored value is repaired on read', async () => {
    const { wear } = await fresh();
    map.set(P + KEYS.carWear, JSON.stringify({ a: 'x', b: -5, c: 500, d: 12.4 }));
    expect(wear.carDurability('a')).toBe(DURABILITY_MAX);
    expect(wear.carDurability('b')).toBe(0);
    expect(wear.carDurability('c')).toBe(DURABILITY_MAX);
    expect(wear.carDurability('d')).toBe(12);
  });

  it('repair pays by the damage and makes it new; too poor: nothing paid', async () => {
    const { wear, store, economy, progress } = await fresh();
    wear.setCarDurability('garage-convertible', 50);
    expect(wear.repairCar('garage-convertible', 600)).toEqual({ ok: false, cost: 25 });
    expect(wear.carDurability('garage-convertible')).toBe(50);
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 40), 1);
    expect(wear.repairCar('garage-convertible', 600)).toEqual({ ok: true, cost: 25 });
    expect(economy.balance(store.loadTownProgress())).toBe(15);
    expect(wear.carDurability('garage-convertible')).toBe(DURABILITY_MAX);
    // nothing to fix: nothing paid
    expect(wear.repairCar('garage-convertible', 600)).toEqual({ ok: false, cost: 0 });
    expect(economy.balance(store.loadTownProgress())).toBe(15);
  });

  it('a tow of a wreck: the fee (never more than the balance), the car back running', async () => {
    const { wear, store, economy, progress } = await fresh();
    wear.setCarDurability('garage-supercar', 0);
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 12), 1);
    expect(wear.towCar('garage-supercar')).toEqual({ fee: 12 });
    expect(economy.balance(store.loadTownProgress())).toBe(0);
    expect(wear.carDurability('garage-supercar')).toBe(TOW_DURABILITY);
    // a car worn but running is not made worse by a tow
    wear.setCarDurability('garage-supercar', 90);
    wear.towCar('garage-supercar');
    expect(wear.carDurability('garage-supercar')).toBe(90);
  });

  it('a light bump leaves a scratch (kept, at most SCRATCH_MAX), the garage charges for it and clears it with the rest', async () => {
    const { wear, store, economy, progress } = await fresh();
    expect(wear.carScratches('garage-convertible')).toBe(0);
    for (let i = 0; i < 5; i++) wear.setCarScratches('garage-convertible', wear.carScratches('garage-convertible') + 1);
    expect(wear.carScratches('garage-convertible')).toBe(3);
    expect(wear.carDurability('garage-convertible')).toBe(DURABILITY_MAX);
    // scratches alone cost SCRATCH_XU each; the dents add to it
    expect(repairCost(DURABILITY_MAX, 600, 3)).toBe(9);
    expect(repairCost(50, 600, 2)).toBe(25 + 6);
    expect(repairCost(DURABILITY_MAX, 600, 0)).toBe(0);
    store.commitTown(progress.addEarned(store.loadTownProgress(), DEVICE, 20), 1);
    expect(wear.repairCar('garage-convertible', 600)).toEqual({ ok: true, cost: 9 });
    expect(wear.carScratches('garage-convertible')).toBe(0);
    expect(economy.balance(store.loadTownProgress())).toBe(11);
  });
});
