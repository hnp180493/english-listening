// A spouse of Westbay comes down to the town on Saturdays (docs/marriage-plan.md §7 "Sống ở đâu": "Thứ Bảy vợ/chồng
// xuống thị trấn bằng xe số 9"): on the learner's own Saturday, while married (not living apart, no filing waiting),
// they stand about on the plaza by the fountain, named, in their Westbay look and browser voice; the day's talk is then
// in person, and married life's scenes can be played with them there (./romance RomanceFacts.present). Married to a
// town resident, or to nobody: the town is as before. Pure.

import { townPlace } from '../../data/town';
import type { Tile, WorldPlace } from '../../data/townWorld';
import { cityPerson } from './cityPeople';
import { relationsOf, type TownLife } from './life';
import { weekdayOf } from './drama';
import { storyDay } from './storyClock';

/** Saturday (Date#getDay) of the story's calendar (./storyClock: one every seven game days). */
export const VISIT_WEEKDAY = 6;

/** Where they stand about (the plaza, east of the fountain) and where they step out of sight (the bus stop's door). */
export const VISIT_SPOT: Tile = { x: 40, y: 31 };
export const VISIT_DOOR: Tile = { x: 56, y: 50 };

/** The Westbay spouse down in the town now (their Westbay id), or null. */
export function saturdayGuest(life: TownLife, now: number): string | null {
  if (weekdayOf(storyDay(now)) !== VISIT_WEEKDAY) return null;
  const u = relationsOf(life, now).current;
  if (!u || u.stage !== 'married' || u.filed) return null;
  if (townPlace(u.who) || !cityPerson(u.who)) return null;
  return u.who;
}

/**
 * The spouse of Westbay the learner is married to (any day), or null: the one the town's world keeps as a guest for the
 * whole visit of the page, here on Saturdays and away (not drawn, in nobody's way) on the other days, so the day can
 * change without the 3D town being built again (QA NEW-H1, 2026-11-29).
 */
export function westbaySpouse(life: TownLife, now: number): string | null {
  const u = relationsOf(life, now).current;
  if (!u || u.stage !== 'married' || townPlace(u.who) || !cityPerson(u.who)) return null;
  return u.who;
}

/** Them as a guest of the town's world (TownWorld.guests: no footprint, a spot and a door); `away` at first or not. */
export function visitPlace(id: string, away = false): WorldPlace {
  const name = cityPerson(id)?.name ?? '';
  return { id: id as WorldPlace['id'], name: 'Westbay', resident: name, x: VISIT_SPOT.x, y: VISIT_SPOT.y, w: 0, d: 0, face: 'y', door: VISIT_DOOR, spot: VISIT_SPOT, stay: true, ...(away ? { away: true } : {}) };
}
