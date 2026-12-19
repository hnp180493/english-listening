// IO of "Chuỗi ngày và thời tiết" (./studySky): today's lean of the weather, read from the stats and the daily goal.
// The sky is read every frame, so the answer is kept for STUDY_SKY_CACHE_MS (and dropped at once when the stats or the
// settings are written).

import { todayProgress } from '../goals';
import { getSettings } from '../settings';
import { loadStats } from '../stats';
import { KEYS, onAppWrite } from '../storage';
import { townDay } from './progress';
import { streakOf, studySkyOf, type StudySky } from './studySky';

export const STUDY_SKY_CACHE_MS = 30_000;

export interface StudySkyToday {
  day: string;
  lean: StudySky;
  goalDone: boolean;
  /** Days of study in a row (today included once there is some). */
  streak: number;
}

const cache: { at: number; value: StudySkyToday | null } = { at: -Infinity, value: null };
let hooked = false;

function hook(): void {
  if (hooked) return;
  hooked = true;
  onAppWrite((key) => {
    if (key === KEYS.stats || key === KEYS.settings || key === '*') cache.at = -Infinity;
  });
}

/** Today's study and the weather it leans to. Never throws. */
export function studySkyToday(now: number = Date.now()): StudySkyToday {
  hook();
  const day = townDay(now);
  if (cache.value && cache.value.day === day && now - cache.at < STUDY_SKY_CACHE_MS && now >= cache.at) return cache.value;
  let value: StudySkyToday = { day, lean: null, goalDone: false, streak: 0 };
  try {
    const stats = loadStats();
    const activeDays = Array.isArray(stats.activeDays) ? stats.activeDays : [];
    const goalDone = todayProgress(stats, now, getSettings().dailyGoal).done;
    value = { day, lean: studySkyOf(day, { goalDone, activeDays }), goalDone, streak: streakOf(day, activeDays) };
  } catch {
    // no storage: the day's own weather
  }
  cache.at = now;
  cache.value = value;
  return value;
}

/** How a day's weather is leaned: only today's is (earlier days keep the weather they had). */
export function studyLeanOn(day: string, now: number = Date.now()): StudySky {
  return day === townDay(now) ? studySkyToday(now).lean : null;
}
