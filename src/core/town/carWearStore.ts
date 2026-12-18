// The durability of the learner's OWN cars (data/townGarage.ts), kept on this browser (KEYS.carWear, device-local: no
// merger needed, never synced or backed up; "Chơi lại thị trấn từ đầu" clears it). A car with no entry is new. A
// borrowed, rented or taken car keeps its wear only in memory while it stands in the street (three/scene/engine3d.ts).
// Repair and tow pay like the hospital fee: a fine in the town's progress (./progress addFine).

import { KEYS, loadJSON, saveJSON } from '../storage';
import { DURABILITY_MAX, SCRATCH_MAX, TOW_DURABILITY, repairCost, towFee } from './carWear';
import { balance } from './economy';
import { addFine } from './progress';
import { commitTown, loadTownProgress, townDevice } from './store';

type Wear = Record<string, number>;

// (read each frame by the 3D stage: kept for half a second, and dropped at once by every write here)
let cache: { at: number; wear: Wear } | null = null;
const read = (): Wear => {
  const now = Date.now();
  if (cache && now - cache.at < 500) return cache.wear;
  const w = loadJSON<Wear>(KEYS.carWear, {});
  const out: Wear = {};
  for (const [id, d] of Object.entries(w)) if (typeof d === 'number' && Number.isFinite(d)) out[id] = Math.max(0, Math.min(DURABILITY_MAX, Math.round(d)));
  cache = { at: now, wear: out };
  return out;
};

let version = 0;
/** Changes each time a wear is written (for useSyncExternalStore). */
export const carWearVersion = (): number => version;
const listeners = new Set<() => void>();
export const subscribeCarWear = (f: () => void): (() => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

/** The own car's durability (new when never hurt). */
export const carDurability = (id: string): number => read()[id] ?? DURABILITY_MAX;

/** The scratches of an own car (0..SCRATCH_MAX). */
export function carScratches(id: string): number {
  const v = loadJSON<Wear>(KEYS.carScratch, {})[id];
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(SCRATCH_MAX, Math.floor(v))) : 0;
}

export function setCarScratches(id: string, n: number): void {
  const w = { ...loadJSON<Wear>(KEYS.carScratch, {}) };
  const c = Math.max(0, Math.min(SCRATCH_MAX, Math.floor(n)));
  if (c <= 0) delete w[id];
  else w[id] = c;
  saveJSON(KEYS.carScratch, w);
  version += 1;
  listeners.forEach((f) => f());
}

/** Remember it (a car back to new is forgotten). */
export function setCarDurability(id: string, durability: number): void {
  const w = { ...read() };
  const d = Math.max(0, Math.min(DURABILITY_MAX, Math.round(durability)));
  if (d >= DURABILITY_MAX) delete w[id];
  else w[id] = d;
  saveJSON(KEYS.carWear, w);
  cache = null;
  version += 1;
  listeners.forEach((f) => f());
}

/** The garage mends the car: pays `repairCost` and makes it new. False (nothing paid) when it is new or the learner is short. */
export function repairCar(id: string, price: number, now: number = Date.now()): { ok: boolean; cost: number } {
  const progress = loadTownProgress();
  const cost = repairCost(carDurability(id), price, carScratches(id));
  if (cost <= 0 || balance(progress) < cost) return { ok: false, cost };
  commitTown(addFine(progress, townDevice(), cost), now);
  setCarScratches(id, 0);
  setCarDurability(id, DURABILITY_MAX);
  return { ok: true, cost };
}

/** A tow for a wreck: the fee (never more than the balance) and the car comes back running, beaten up (TOW_DURABILITY). */
export function towCar(id: string, now: number = Date.now()): { fee: number } {
  const progress = loadTownProgress();
  const fee = towFee(balance(progress));
  if (fee > 0) commitTown(addFine(progress, townDevice(), fee), now);
  setCarDurability(id, Math.max(carDurability(id), TOW_DURABILITY));
  return { fee };
}
