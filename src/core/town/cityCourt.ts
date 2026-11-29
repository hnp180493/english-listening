// Friendship with Westbay's people who can be courted (docs/marriage-plan.md §7, M4 wiring): as with a town resident,
// every point comes from LISTENING to them (core/town/friendship): a scene of Westbay that is theirs (`at`) or that they
// speak in pays them when it is heard to its end. Pure; core/town/cityStore writes it.
//
//   heard the first time                                   +60  (as a town episode heard through)
//   … every question right at the first try                +30  (as a town episode's gist right first)
//   a due re-listen (city.ts relistenAt) with half right   +10  (as a town re-listen)
//   the first scene of theirs a day with half right         +20  (a town quick chat +15 and the day's hello +5; the
//                                                                 daily set `bond` of town-progress, once per person)
//
// With the gifts given in Westbay (a loved one +80) that makes 8 hearts in about the time it takes with a town resident
// (a week or two of play); every number is a guess until somebody plays it.

import { befriendable } from './friendship';
import type { CityResult } from './city';
import type { CityScene } from './cityTypes';
import { townPlace } from '../../data/town';

export const CITY_COURT_POINTS = { first: 60, allRight: 30, again: 10, daily: 20 } as const;

/** The courtable Westbay people a scene is about: its host and whoever speaks in it (never a town resident). */
export function courtedIn(scene: Pick<CityScene, 'at' | 'lines'>): string[] {
  const ids = new Set([scene.at, ...scene.lines.map((l) => l.who)]);
  return [...ids].filter((id) => befriendable(id) && !townPlace(id)).sort();
}

export interface CourtShare {
  /** Points for each person, by id (only those with points). */
  points: Record<string, number>;
  /** The people whose once-a-day share was paid now (to add to the day's set `bond`). */
  daily: string[];
}

/**
 * What hearing `scene` to its end gives the courtable people in it. `first`: it was never heard before; `due`: a
 * re-listen that was due; `paidToday(id)`: their share of the day was already paid (on any browser).
 */
export function courtShare(scene: Pick<CityScene, 'at' | 'lines'>, result: CityResult, when: { first: boolean; due: boolean }, paidToday: (id: string) => boolean): CourtShare {
  const asked = Math.max(0, result.asked);
  const right = Math.max(0, Math.min(asked, result.right));
  const half = asked === 0 || right * 2 >= asked;
  const points: Record<string, number> = {};
  const daily: string[] = [];
  for (const id of courtedIn(scene)) {
    let n = 0;
    if (when.first) n += CITY_COURT_POINTS.first + (asked > 0 && right === asked ? CITY_COURT_POINTS.allRight : 0);
    else if (when.due && half) n += CITY_COURT_POINTS.again;
    if (half && !paidToday(id)) {
      n += CITY_COURT_POINTS.daily;
      daily.push(id);
    }
    if (n > 0) points[id] = n;
  }
  return { points, daily };
}
