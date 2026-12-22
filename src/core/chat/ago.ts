// How long ago something was, as the model hears it (owner 2026-12-22: "went on a date 2 days ago" beside "35 game days ago":
// two clocks in one prompt). ONE clock: the story's game days (core/town/storyClock), the days the town and the people live by.
// A note may be about the learner's own life (an exam on Friday), so it also says the real days once a whole one has gone by. Pure.
import { storyDaysOld } from '../town/storyClock';

const REAL_DAY = 86_400_000;

/** Whole game days as words: "today", "1 game day ago", "3 game days ago". */
export const gameAgo = (days: number): string => (days <= 0 ? 'today' : days === 1 ? '1 game day ago' : `${days} game days ago`);

/** The same for something at the real time `at`. */
export const gameAgoAt = (at: number, now: number): string => gameAgo(storyDaysOld(at, now));

/** A note's age: game days, and the learner's real days when there is a whole one. */
export function noteAgo(at: number, now: number): string {
  const real = Math.floor((now - at) / REAL_DAY);
  return real < 1 ? gameAgoAt(at, now) : `${gameAgoAt(at, now)}, ${real} real ${real === 1 ? 'day' : 'days'}`;
}
