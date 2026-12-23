// A car's durability in Westbay (owner, 2026-12-18: "đụng nhẹ tí là phải đi bệnh viện, gta cũng phải móp xe … mới vậy").
// Like a car game: the CAR takes the hit, the driver usually does not. A crash costs the car durability by how hard it
// hit (the speed into the thing, harder head-on); a light scrape costs nothing. A worn car shows it (dents, white then
// black smoke) and is slower; at 0 the engine dies and the learner steps out. Repair at the garage, a tow for the
// wreck. No explosion, no fire, no injury in a car (Westbay stays non-violent). The hospital is for a fall off a
// scooter or a motorbike (a horse never: only a scolding), and (rarely) a car at its top speed head-on (./accident.ts hospitalAfter).
// Pure: ./carWearStore.ts keeps the learner's own cars' wear; the 3D side draws it (three/scene/carWear3d.ts).
// Every number is a guess (AGENTS.md §9).

import type { VehicleKind } from '../../data/townWorld';

/** A new car. */
export const DURABILITY_MAX = 100;
/** Only these wear: a scooter, a horse or a bike has no panels (what its rider takes: ./accident.ts). */
export const DURABLE_KINDS: readonly VehicleKind[] = ['car', 'sportscar'];
export const isDurable = (kind: VehicleKind): boolean => DURABLE_KINDS.includes(kind);

/** Hitting something slower than this (tiles/s) is a scrape: a bump, a small shake, no damage. */
export const LIGHT_SPEED = 4;
/** Durability lost per tile/s of speed above LIGHT_SPEED. */
export const DAMAGE_PER_SPEED = 7;
/** A head-on hit costs this much more than a glancing one. */
export const HEAD_ON_FACTOR = 1.5;
/** One hit never costs more than this: a wreck takes two hard ones, never one. */
export const DAMAGE_MAX_ONE_HIT = 60;

/** Below this the car is dented (and slower). */
export const DENT_BELOW = 70;
/** Below this white smoke rises from the bonnet. */
export const WHITE_SMOKE_BELOW = 40;
/** Below this the smoke is black. */
export const BLACK_SMOKE_BELOW = 15;
/** The top speed a car still above 0 keeps at the very worst (a share of its top speed). */
export const MIN_SPEED_SCALE = 0.6;

/** The garage's repair: xu for each point of durability, for a car of price 600 (dearer cars cost more to fix). */
export const REPAIR_XU_PER_POINT = 0.5;
export const REPAIR_PRICE_BASE = 600;
/** A tow brings a wreck to the garage for this (never more than the learner has: nobody is left stranded). */
/** A light bump (under LIGHT_SPEED) leaves a scratch, up to this many on the paint; no durability lost. */
export const SCRATCH_MAX = 3;
/** The garage asks this much per scratch (on top of the dents). */
export const SCRATCH_XU = 3;
export const TOW_FEE = 30;
/** A towed car comes back with this much durability: running, but beaten up (the garage mends the rest). */
export const TOW_DURABILITY = 40;

export type WearStage = 'new' | 'dented' | 'smoking' | 'failing' | 'wrecked';
export type Impact = 'scrape' | 'hit';

/** How a crash at `speed` (tiles/s) lands: a scrape (no damage) or a hit. */
export const impactOf = (speed: number): Impact => (speed < LIGHT_SPEED ? 'scrape' : 'hit');

/** Durability a crash costs: 0 for a scrape, by the speed above LIGHT_SPEED, more head-on, capped for one hit. */
export function damageFor(speed: number, headOn: boolean): number {
  if (!(speed > LIGHT_SPEED)) return 0;
  const raw = (speed - LIGHT_SPEED) * DAMAGE_PER_SPEED * (headOn ? HEAD_ON_FACTOR : 1);
  return Math.min(DAMAGE_MAX_ONE_HIT, Math.round(raw));
}

const clampDur = (d: number): number => Math.max(0, Math.min(DURABILITY_MAX, Number.isFinite(d) ? Math.round(d) : DURABILITY_MAX));

/** Durability after a hit. */
export const afterDamage = (durability: number, damage: number): number => clampDur(clampDur(durability) - Math.max(0, damage));

/** What the car looks like at this durability. */
export function wearStage(durability: number): WearStage {
  const d = clampDur(durability);
  if (d <= 0) return 'wrecked';
  if (d < BLACK_SMOKE_BELOW) return 'failing';
  if (d < WHITE_SMOKE_BELOW) return 'smoking';
  if (d < DENT_BELOW) return 'dented';
  return 'new';
}

/** The smoke: none, white (lower) or black (near the end). No flames anywhere. */
export function smokeOf(durability: number): 'none' | 'white' | 'black' {
  const s = wearStage(durability);
  return s === 'smoking' ? 'white' : s === 'failing' || s === 'wrecked' ? 'black' : 'none';
}

/** The share of its top speed a car keeps: all of it while barely worn, down to MIN_SPEED_SCALE, and none when wrecked. */
export function speedScale(durability: number): number {
  const d = clampDur(durability);
  if (d <= 0) return 0;
  if (d >= DENT_BELOW) return 1;
  return MIN_SPEED_SCALE + (1 - MIN_SPEED_SCALE) * (d / DENT_BELOW);
}

/** The pace a worn car is driven at. */
export const wornSpeed = (top: number, durability: number): number => top * speedScale(durability);

/** What the garage asks to make the car new: for the points missing, by the car's price. 0 = nothing to fix. */
export function repairCost(durability: number, price: number, scratches = 0): number {
  const missing = DURABILITY_MAX - clampDur(durability);
  const marks = Math.max(0, Math.min(SCRATCH_MAX, Math.floor(scratches)));
  if (missing <= 0 && marks <= 0) return 0;
  const k = Math.max(0.3, (Number.isFinite(price) ? price : REPAIR_PRICE_BASE) / REPAIR_PRICE_BASE);
  return Math.max(1, Math.ceil(missing * REPAIR_XU_PER_POINT * k) + marks * SCRATCH_XU);
}

/** What a tow costs the learner: TOW_FEE, never more than the balance. */
export const towFee = (balance: number): number => Math.max(0, Math.min(TOW_FEE, Math.floor(balance)));

/** The learner's car cannot be driven. */
export const isWrecked = (durability: number): boolean => clampDur(durability) <= 0;

/** What a hit looks like when the learner can be hurt too: the kind, the speed, the kind's top speed, head-on or glancing. */
export interface CrashIn {
  kind: VehicleKind;
  speed: number;
  /** The vehicle's own top speed (tiles/s, new). */
  top: number;
  headOn: boolean;
}

/**
 * The one line said when a hit moves the car into a worse stage (Vietnamese; the page runs it through tr()), or null when
 * the stage is the same. Said over the learner, short.
 */
export function wearNotice(before: number, after: number): string | null {
  const a = wearStage(after);
  if (a === wearStage(before)) return null;
  if (a === 'wrecked') return 'Xe chết máy. Bạn bước ra: gọi xe cứu hộ kéo về gara.';
  if (a === 'failing') return 'Xe sắp hỏng máy!';
  if (a === 'smoking') return 'Xe bốc khói, chạy chậm lại.';
  if (a === 'dented') return 'Xe bị móp.';
  return null;
}
