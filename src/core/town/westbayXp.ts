// What Westbay adds to the town's titles (docs/town.md §53, owner 2026-12-22: "Tính luôn"). Nothing new is stored: it is
// worked out from what is kept there already (town-city: the scenes heard, town-jobs: the jobs done), so what was heard
// before this rule counts too, it syncs with those two, and it can only grow (their merges keep the best).
//
// Like every point towards a title it is a game score, never a measurement of listening.

import { KEYS, STORAGE_PREFIX } from '../storage';
import { parseTownCity, type TownCity } from './city';
import type { JobGrade } from './job';
import { parseTownJobs, type TownJobs } from './jobProgress';

/** A question of a scene answered right: as a line of an episode understood (the scene was heard whole before it). */
export const XP_SCENE_ANSWER = 2;
/** A job by its best grade: a clean one is about five things caught. */
export const XP_JOB: Readonly<Record<JobGrade, number>> = { broken: 0, messy: 5, clean: 10 };

export function westbayXpOf(city: Pick<TownCity, 'heard'>, jobs: Pick<TownJobs, 'done'>): number {
  let xp = 0;
  for (const h of Object.values(city.heard)) xp += XP_SCENE_ANSWER * h.best;
  for (const j of Object.values(jobs.done)) xp += XP_JOB[j.best];
  return xp;
}

let rawCity: string | null | undefined;
let rawJobs: string | null | undefined;
let value = 0;

function parsed(raw: string | null): unknown {
  try {
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

/** The points of what is stored now. Read again only when either value changed; never throws. */
export function westbayXp(): number {
  try {
    const c = window.localStorage.getItem(STORAGE_PREFIX + KEYS.townCity);
    const j = window.localStorage.getItem(STORAGE_PREFIX + KEYS.townJobs);
    if (c !== rawCity || j !== rawJobs) {
      value = westbayXpOf(parseTownCity(parsed(c)), parseTownJobs(parsed(j)));
      rawCity = c;
      rawJobs = j;
    }
    return value;
  } catch {
    return 0;
  }
}
