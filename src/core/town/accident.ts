// A light accident in Westbay, and the visit to the hospital it leads to (owner-approved, 2026-12-10; docs/town.md §28
// "A tumble and the hospital"). Westbay stays non-violent: no blood, no game over, nobody else hurt. A hard crash
// while riding fast (a car or a thing of the street hit: the offences the streets already notice, streets/
// streetsWorld.ts; a wall cannot be hit, the sim brakes before it) SOMETIMES means the learner takes a tumble:
// scraped hands, a sore wrist. Then one short beat on the street (a passer-by), and the hospital is THE quest: Dr Osei
// looks at it and gives his advice, Nell explains the medicine, a small fee is paid at the desk. Listening is the point
// (data/city/hospital.ts: the variants and their questions).
//
// Rare enough not to nag: only riding at ACCIDENT_SPEED or more (a bike never: 5.6), one roll in TUMBLE_CHANCE, at most
// once a real day, never while a visit is still owed. The town has none: it has no traffic to crash into, and Kim's
// clinic is for the town's own stories. Stored in the day's `heard` set of town-progress (`hurt-<variant>`, then
// HEALED_ID), like the other once-a-day rules: no new key, synced as the set is, gone with the day (it healed).
// Pure: ./accidentStore.ts reads and writes; features/town/streets the trigger; the numbers are guesses.

/** Riding at least this fast (tiles/s) when it happens: a scooter (7.8), a horse (7.2), a car; a bike (5.6) never. */
export const ACCIDENT_SPEED = 7;
/** One crash in this many is a tumble. */
export const TUMBLE_CHANCE = 1 / 3;
/** The hospital's fee (xu): small, and never more than the learner has. */
export const HOSPITAL_FEE = 10;
/** Xu for each question on the advice answered right. */
export const HOSPITAL_XU = 2;

/** The day's note that the learner took a tumble (the variant they got). */
export const hurtId = (variant: string): string => `hurt-${variant}`;
/** The day's note that the hospital saw them. */
export const HEALED_ID = 'hospital-seen';

/** A crash hard enough to fall off: a car or a thing of the street hit while riding at ACCIDENT_SPEED or more. */
export function hardCrash(c: { riding: boolean; speed: number }): boolean {
  return c.riding && c.speed >= ACCIDENT_SPEED;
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

/** Whether this crash is today's tumble. */
export function tumbles(i: TumbleIn): boolean {
  if (!i.hard || i.busy) return false;
  if (i.today.some((id) => id.startsWith('hurt-'))) return false;
  return i.roll < TUMBLE_CHANCE;
}

/** The visit owed today: the variant of today's tumble, until the hospital saw them; null = none. */
export function owedVisit(today: readonly string[]): string | null {
  if (today.includes(HEALED_ID)) return null;
  const hurt = today.find((id) => id.startsWith('hurt-'));
  return hurt ? hurt.slice('hurt-'.length) : null;
}

/** Which of `variants` today's tumble is: one a day in turn (two days running never the same), by the day's date. */
export function variantFor(day: string, variants: readonly string[]): string {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  const i = Number.isFinite(n) ? ((n % variants.length) + variants.length) % variants.length : 0;
  return variants[i];
}

/** What the visit costs and pays: the fee (never more than the balance) and xu for the advice heard right. */
export function visitBill(balance: number, right: number): { fee: number; xu: number } {
  return { fee: Math.max(0, Math.min(HOSPITAL_FEE, Math.floor(balance))), xu: Math.max(0, right) * HOSPITAL_XU };
}
