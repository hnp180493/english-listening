// The terms of a vehicle parked about (docs/town.md §7 "Riding"; owner, 2026-11-29: "mấy cái xe này vẫn cho trộm thoải
// mái hả?"). Each has a keeper (data/townWorld.ts, data/cityWorld.ts `vehicles[].keeper`; none for the farm's horse and
// the hire scooters). Three ways on:
//   - borrow, free: a friend of the keeper (2 hearts in the town, met in Westbay), and not today after taking it;
//   - rent: RIDE_RENT_XU a ride, never more than the balance (the button says why when there is not enough);
//   - take it: nothing paid, and only a vehicle somebody keeps. A keeper who sees it (within KEEPER_SEES tiles) shouts one line (heard, not scored); in the
//     town that costs TAKE_FRIEND_LOSS friendship once a day per keeper and they lend it no more that day; in Westbay
//     the heat goes up TAKE_HEAT_SEEN (TAKE_HEAT_UNSEEN unseen, a city notices). Unseen in the town: nobody knows.
// Nobody keeps it (the hire scooters, the farm's horse: owner, 2026-12-10, "sửa lỗ hổng xe máy cho thuê đi"): locked to
// its dock, a rent only, no "Lấy luôn" (taking it cost nothing ever, so renting was pointless).
// Got off, any of them stays where it stands. The learner's own vehicles (the garage) and the admin sandbox: free.
// Pure: the numbers are guesses until real play.

/** Xu for one ride on a vehicle not lent to the learner. */
export const RIDE_RENT_XU = 5;
/** Hearts with a town keeper from which they lend theirs for nothing. */
export const BORROW_HEARTS = 2;
/** Friendship lost with a town keeper who saw their vehicle taken (once a day per keeper). */
export const TAKE_FRIEND_LOSS = 10;
/** How far a keeper sees their vehicle (tiles). */
export const KEEPER_SEES = 8;
/** Westbay's heat for a vehicle taken in front of its keeper, and unseen. */
export const TAKE_HEAT_SEEN = 3;
export const TAKE_HEAT_UNSEEN = 1;

/** The daily-set id (town-progress `heard`) for "took `keeper`'s vehicle today". */
export const tookId = (keeper: string): string => `ride-took-${keeper}`;

export interface RideTermsIn {
  /** Who keeps it, or null (nobody: rent or take). */
  keeper: string | null;
  /** In Westbay (met counts there, hearts in the town). */
  city: boolean;
  /** Hearts with the keeper (town). */
  hearts: number;
  /** The keeper was met (Westbay: one of their scenes heard). */
  met: boolean;
  /** The learner took this keeper's vehicle today (they lend it no more today). */
  tookToday: boolean;
  /** Xu the learner can spend. */
  balance: number;
  /** The admin sandbox: everything is lent. */
  admin?: boolean;
}

export interface RideTerms {
  /** The one main way on. */
  main: 'borrow' | 'rent';
  /** A rent can be paid now (always true for a borrow). */
  can: boolean;
  /** Why it is a rent, or cannot be paid: a friend who lends it no more today ('took'), too few xu ('xu'). */
  why: 'xu' | 'took' | null;
  /** "Lấy luôn" is offered beside the rent: only when somebody keeps it (a hire vehicle is locked to its dock). */
  take: boolean;
}

export function rideTerms(i: RideTermsIn): RideTerms {
  // admin: free borrow AND "Lấy luôn" when somebody keeps it (owner sandbox still wants to try steal)
  if (i.admin) return { main: 'borrow', can: true, why: null, take: i.keeper !== null };
  const friend = i.keeper !== null && (i.city ? i.met : i.hearts >= BORROW_HEARTS);
  if (friend && !i.tookToday) return { main: 'borrow', can: true, why: null, take: false };
  const can = i.balance >= RIDE_RENT_XU;
  return { main: 'rent', can, why: friend && i.tookToday ? 'took' : !can ? 'xu' : null, take: i.keeper !== null };
}

export interface TakeIn {
  keeper: string | null;
  city: boolean;
  /** The keeper is out and within KEEPER_SEES tiles. */
  sees: boolean;
  tookToday: boolean;
}

export interface TakeOutcome {
  /** The keeper shouts their line. */
  shout: boolean;
  /** Friendship points lost with the keeper (town). */
  friendLoss: number;
  /** Heat added (Westbay). */
  heat: number;
  /** Note "took it today" (the keeper lends it no more today). */
  note: boolean;
}

export function takeOutcome(i: TakeIn): TakeOutcome {
  const seen = i.keeper !== null && i.sees;
  if (i.city) return { shout: seen, friendLoss: 0, heat: seen ? TAKE_HEAT_SEEN : TAKE_HEAT_UNSEEN, note: seen };
  if (!seen) return { shout: false, friendLoss: 0, heat: 0, note: false };
  return { shout: true, friendLoss: i.tookToday ? 0 : TAKE_FRIEND_LOSS, heat: 0, note: !i.tookToday };
}

/** Whether a keeper at `k` sees a vehicle at `at` (both in tiles), when they are out at all. */
export function keeperSees(k: { x: number; y: number } | null, at: { x: number; y: number }): boolean {
  return !!k && Math.hypot(k.x - at.x, k.y - at.y) <= KEEPER_SEES;
}
