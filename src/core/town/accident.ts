// A light accident in Westbay, and the visit to the hospital it leads to (owner-approved, 2026-12-10; docs/town.md §28
// "A tumble and the hospital"). Westbay stays non-violent: no blood, no game over, nobody else hurt. A hard crash
// while riding fast (a car or a thing of the street hit: the offences the streets already notice, streets/
// streetsWorld.ts; a wall cannot be hit, the sim brakes before it) SOMETIMES means the learner takes a tumble:
// scraped hands, a sore wrist. Then one short beat on the street (a passer-by), and the hospital is THE quest: Dr Osei
// looks at it and gives his advice, Nell explains the medicine, a small fee is paid at the desk. Listening is the point
// (data/city/hospital.ts: the variants and their questions).
//
// Only riding at ACCIDENT_SPEED or more (a bike never: 5.6), and never while a visit is still owed: hurt, the learner
// cannot ride until the hospital saw them (CityPage). A hard crash is always the tumble (owner, 2026-12-12: a loud
// crash that sent nobody to the hospital), and not only once a day any more: after the visit the next hard crash is one
// again (owner, 2026-12-12: "tào lao vậy?"). The town has none: it has no traffic to crash into, and Kim's clinic is
// for the town's own stories. Stored in the day's `heard` set of town-progress (`hurt-<variant>`, then HEALED_ID; a
// later tumble `hurt-<n>-<variant>`, its visit `hospital-seen-<n>`), like the once-a-day rules: no new key, synced as
// the set is, gone with the day.
// 2026-12-18: a CAR takes the damage instead (./carWear.ts: durability, dents, smoke, garage, tow); the hospital stays for
// a scooter or a motorbike, and for a car head-on at nearly its top speed (hospitalCrash).
// 2026-12-23: a horse NEVER hurts its rider in Westbay (owner: "cưỡi ngựa ở thành phố thì không bị chấn thương chỉ bị
// chửi"): whatever it hits, somebody shouts (data/city/horseShouts.ts) and that is all (onlyScolded).
// Pure: ./accidentStore.ts reads and writes; features/town/streets the trigger; the numbers are guesses.

import type { VehicleKind } from '../../data/townWorld';
import { isDurable } from './carWear';

/** Riding at least this fast (tiles/s) when it happens: a scooter (7.8), a motorbike; a bike (5.6) never. */
export const ACCIDENT_SPEED = 7;
/** A hard crash that day is the tumble. Kept so the roll still reads the same way (a roll is in [0, 1)). */
export const TUMBLE_CHANCE = 1;
/** The hospital's fee (xu): small, and never more than the learner has. */
export const HOSPITAL_FEE = 10;
/** Xu for each question on the advice answered right. */
export const HOSPITAL_XU = 2;

/**
 * The day's note that the learner took a tumble (the variant they got). The first of the day is `hurt-<variant>`, a later
 * one `hurt-<n>-<variant>` (owner, 2026-12-12: once a day was "tào lao"; a set keeps one of each id, so they are counted).
 */
export const hurtId = (variant: string, nth = 1): string => (nth <= 1 ? `hurt-${variant}` : `hurt-${nth}-${variant}`);
/** The day's note that the hospital saw them: `hospital-seen` for the first visit, `hospital-seen-<n>` for a later one. */
export const HEALED_ID = 'hospital-seen';
export const healedId = (nth = 1): string => (nth <= 1 ? HEALED_ID : `${HEALED_ID}-${nth}`);

const isHurt = (id: string): boolean => id.startsWith('hurt-');
const isHealed = (id: string): boolean => id === HEALED_ID || id.startsWith(`${HEALED_ID}-`);

/** Tumbles taken today, and visits made. */
export function tumbleCounts(today: readonly string[]): { hurt: number; healed: number } {
  return { hurt: today.filter(isHurt).length, healed: today.filter(isHealed).length };
}

/** A crash hard enough to fall off: a car or a thing of the street hit while riding at ACCIDENT_SPEED or more. */
export function hardCrash(c: { riding: boolean; speed: number }): boolean {
  return c.riding && c.speed >= ACCIDENT_SPEED;
}

/** A car at this share of its own top speed or more, head-on, can still hurt the learner (rare: ACCIDENT_CAR_TOP). */
export const ACCIDENT_CAR_TOP = 0.95;

/** A ride whose crashes in Westbay cost nothing but a scolding: no hospital, no police heat (owner, 2026-12-23). */
export const onlyScolded = (kind: VehicleKind | null | undefined): boolean => kind === 'horse';

/**
 * Whether a crash can send the learner to the hospital (owner, 2026-12-18: a car takes the damage, the driver usually does
 * not; ./carWear.ts). A scooter or a motorbike: today's rule, a hard crash (hardCrash, ACCIDENT_SPEED). A car or a sports
 * car: only head-on at nearly its top speed. A bike never (it never reaches ACCIDENT_SPEED), a horse never (onlyScolded).
 */
export function hospitalCrash(c: { riding: boolean; kind: VehicleKind; speed: number; top: number; headOn: boolean }): boolean {
  if (!c.riding) return false;
  if (c.kind === 'bike' || onlyScolded(c.kind)) return false;
  if (isDurable(c.kind)) return c.headOn && c.top > 0 && c.speed >= c.top * ACCIDENT_CAR_TOP;
  return hardCrash(c);
}

export interface TumbleIn {
  /** The crash was hard (hardCrash). */
  hard: boolean;
  /** The day's notes (`heard` of today, every device). */
  today: readonly string[];
  /** Something else holds the learner (a job, a panel, a stop, a passenger): no tumble now. */
  busy: boolean;
  /** A number in [0, 1). */
  roll: number;
}

/** Whether this crash is a tumble: a hard one, nothing else holding the learner, no visit still owed. */
export function tumbles(i: TumbleIn): boolean {
  if (!i.hard || i.busy) return false;
  if (owedVisit(i.today)) return false;
  return i.roll < TUMBLE_CHANCE;
}

/** The visit owed today: the variant of today's tumble, until the hospital saw them; null = none. */
export function owedVisit(today: readonly string[]): string | null {
  const { hurt, healed } = tumbleCounts(today);
  if (hurt <= healed) return null;
  // the latest tumble: hurt-<hurt>-<variant> (or hurt-<variant> for the first)
  const want = `hurt-${hurt}-`;
  const last = hurt > 1 ? today.find((id) => id.startsWith(want)) : today.find((id) => isHurt(id) && !/^hurt-\d+-/.test(id));
  if (last) return hurt > 1 ? last.slice(want.length) : last.slice('hurt-'.length);
  const any = today.find(isHurt)!;
  return any.replace(/^hurt-(\d+-)?/, '');
}

/**
 * Which of `variants` a tumble is: the first of the day one a day in turn (two days running never the same), by the
 * day's date; a later one that day the next in turn.
 */
export function variantFor(day: string, variants: readonly string[], nth = 1): string {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  const k = (Number.isFinite(n) ? n : 0) + Math.max(0, nth - 1);
  const i = ((k % variants.length) + variants.length) % variants.length;
  return variants[i];
}

/** What the visit costs and pays: the fee (never more than the balance) and xu for the advice heard right. */
export function visitBill(balance: number, right: number): { fee: number; xu: number } {
  return { fee: Math.max(0, Math.min(HOSPITAL_FEE, Math.floor(balance))), xu: Math.max(0, right) * HOSPITAL_XU };
}
