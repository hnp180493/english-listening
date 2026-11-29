// "Nhà riêng" (owner, 2026-11-29: "làm nhà riêng cho người chơi luôn đi"; docs/town.md "Nhà riêng"): the learner's own
// house in the town, its rules, pure. The house and everything put in it are store items of the town (data/townHome.ts,
// ./economy townItem kind 'home'): bought once with xu, kept in town-progress `bought` on every machine. No key of its
// own: what it lets the learner do is counted from what was bought, who is in it from the book of life (./life) and the
// game's hour, and the one guest a day from the day's set `heard` of town-progress (`home-guest-<place id>`).
//
// It locks nothing: everything it offers is something the town already has (a bed: the hideout's sleep; the wardrobe;
// Bay FM; the tape of lines missed; a street talk with a guest; married life's daily talk with the family at the table).
// A game's place to live, never a measure of anything.

import { HOME_ID, HOME_ITEMS, homeItem, type HomeItem, type HomeUse } from '../../data/townHome';
import { townPlace } from '../../data/town';
import { custodyToday } from './drama';
import { kidsOf, relationsOf, type TownLife } from './life';
import { townDay, type TownProgress } from './progress';
import { saturdayGuest } from './westbayVisit';

/** The house is the learner's. */
export function ownsHome(bought: readonly string[]): boolean {
  return bought.includes(HOME_ID);
}

/** What has been put in the house (none without the house), in the panel's order. */
export function homeItemsOwned(bought: readonly string[]): HomeItem[] {
  return ownsHome(bought) ? HOME_ITEMS.filter((i) => bought.includes(i.id)) : [];
}

/** What the things in the house let the learner do. */
export function homeUses(bought: readonly string[]): Set<HomeUse> {
  return new Set(homeItemsOwned(bought).flatMap((i) => i.uses));
}

export type HomeBuyRefusal = 'unknown' | 'no-house' | 'owned';

/** Whether a thing for the house can be bought now (xu aside: the store checks the balance). */
export function homeBuyCheck(bought: readonly string[], id: string): { ok: true } | { ok: false; reason: HomeBuyRefusal } {
  if (!homeItem(id)) return { ok: false, reason: 'unknown' };
  if (!ownsHome(bought)) return { ok: false, reason: 'no-house' };
  if (bought.includes(id)) return { ok: false, reason: 'owned' };
  return { ok: true };
}

// ───────────────────────── who is at home ─────────────────────────

/** The game's evening starts at 18:00 and the night ends at 7:00: a spouse of the town is home then (a guess). */
export const HOME_EVENING = 18;
export const HOME_MORNING = 7;

/** The game's hour is evening or night (a spouse who works by day is home). */
export const homeTime = (hour: number): boolean => hour >= HOME_EVENING || hour < HOME_MORNING;

export interface AtHome {
  /** The spouse in the room (a town resident's place id, or a Westbay spouse down for the Saturday), or null. */
  spouse: string | null;
  /** The children in the room (their ids): those not with the other parent today. */
  kids: string[];
  /** Married now (not living apart): the wedding photo is on the wall. */
  married: boolean;
}

/**
 * Who is at home with the learner now (`hour`: the game's hour). A spouse of the town in the evening and at night
 * (by day they are at work, as before); a spouse of Westbay on the evening of their Saturday down (./westbayVisit);
 * nobody while living apart or after a divorce. Children are at home unless it is the other parent's day.
 */
export function atHome(life: TownLife, now: number, hour: number): AtHome {
  const u = relationsOf(life, now).current;
  const married = !!u && u.stage === 'married';
  let spouse: string | null = null;
  if (married && u && homeTime(hour)) {
    if (townPlace(u.who)) spouse = u.who;
    else if (saturdayGuest(life, now) === u.who) spouse = u.who;
  }
  const kids = kidsOf(life)
    .filter((k) => custodyToday(life, k.id, now) !== 'with-ex')
    .map((k) => k.id);
  return { spouse, kids, married };
}

// ───────────────────────── a guest a day ─────────────────────────

/** Hearts a resident needs to be asked round (a guess: the same as asking a friend up to Westbay). */
export const GUEST_HEARTS = 3;
/** The mark of the day's guest in the day's set `heard`. */
export const GUEST_MARK = 'home-guest-';

/** The resident asked round today (on any browser), or null. */
export function guestToday(progress: TownProgress, now: number): string | null {
  const bucket = progress.daily[townDay(now)] ?? {};
  for (const c of Object.values(bucket)) for (const id of c.heard ?? []) if (id.startsWith(GUEST_MARK)) return id.slice(GUEST_MARK.length);
  return null;
}

/**
 * Who can be asked round today: town residents from GUEST_HEARTS hearts, never the spouse (they live here), and nobody
 * once today's guest has been (one a day). `hearts`: the friendship hearts with a resident.
 */
export function guestsWelcome(progress: TownProgress, life: TownLife, now: number, hearts: (placeId: string) => number, residents: readonly string[]): string[] {
  if (!ownsHome(progress.bought) || guestToday(progress, now)) return [];
  const partner = relationsOf(life, now).current?.who ?? null;
  return residents.filter((id) => id !== partner && hearts(id) >= GUEST_HEARTS);
}
