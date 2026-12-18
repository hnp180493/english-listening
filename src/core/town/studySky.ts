// "Chuỗi ngày và thời tiết" (docs/motivation.md §3): the town's weather follows the learner's study streak, gently.
// - Today's daily goal met (core/goals todayProgress: the lessons and practice pages, never the town's own game):
//   the sun comes out and stays for the rest of the day.
// - Yesterday missed (an earlier day of study, none yesterday) and today's goal not met yet: a rainy day, never a
//   storm. Meeting today's goal clears it at once.
// - Otherwise the day's own weather (./world weatherOf), as before.
// Pure: the IO (reading the stats and the goal, cached) is ./studySkyStore.

import { daysBefore } from './progress';
import type { SkyNow } from './sky';
import type { Weather } from './sceneTypes';

export type StudySky = 'sun' | 'rain' | null;

export interface StudyDay {
  /** Today's daily goal is met. */
  goalDone: boolean;
  /** Local days with any study (core/stats activeDays: the town's game does not add to it). */
  activeDays: readonly string[];
}

/** How today's study leans the weather (null: it does not). */
export function studySkyOf(today: string, s: StudyDay): StudySky {
  if (s.goalDone) return 'sun';
  const yesterday = daysBefore(today, 1);
  const days = new Set(s.activeDays);
  if (days.has(yesterday)) return null;
  const earlier = s.activeDays.some((d) => d < yesterday);
  return earlier ? 'rain' : null;
}

/** The day's weather leaned by study. */
export function leanWeather(base: Weather, lean: StudySky): Weather {
  return lean === 'sun' ? 'clear' : lean === 'rain' ? 'rain' : base;
}

/** The sky now, kept to what the lean promises: clear skies after the goal, rain without thunder on a missed day. */
export function pinSky(s: SkyNow, lean: StudySky): SkyNow {
  if (lean === 'sun') {
    return { ...s, sky: 'clear', mix: { cloud: Math.min(s.mix.cloud, 0.15), rain: 0, storm: 0, wind: Math.min(s.mix.wind, 0.2) } };
  }
  if (lean === 'rain') {
    const sky = s.sky === 'storm' ? 'rain' : s.sky;
    return { ...s, sky, mix: { ...s.mix, storm: 0, wind: Math.min(s.mix.wind, 0.5) } };
  }
  return s;
}

/** Consecutive days of study ending today (or yesterday when nothing yet today): core/stats currentStreak, by days. */
export function streakOf(today: string, activeDays: readonly string[]): number {
  const days = new Set(activeDays);
  let d = days.has(today) ? today : daysBefore(today, 1);
  let n = 0;
  while (days.has(d)) {
    n += 1;
    d = daysBefore(d, 1);
  }
  return n;
}
