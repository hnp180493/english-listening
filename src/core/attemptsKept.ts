// Which answers the `stats` key keeps: the same for a new answer (core/stats) and for two machines' lists (core/syncMerge).
//
// 1,000 in all; when they are full the town's go first, down to a few of the latest, then the oldest of the study pages. By
// time alone, a week of Thị trấn pushed the study answers out, and "28 ngày qua" was told from the fourteen days left
// (2026-12-26). The number stays what it was: a list of 1,000 is how every build, also an older one on another machine, knows
// that something was dropped from it.
//
// Pure.

export const MAX_ATTEMPTS = 1000;
/** Of the town, once the list is full. */
export const GAME_KEPT = 200;

interface Answer {
  at: number;
  module?: unknown;
}

const isGame = (a: Answer): boolean => a.module === 'town';

/** `attempts` (oldest first) as they are kept. */
export function keepRecent<T extends Answer>(attempts: readonly T[]): T[] {
  const over = attempts.length - MAX_ATTEMPTS;
  if (over <= 0) return [...attempts];
  let games = Math.min(over, Math.max(0, attempts.filter(isGame).length - GAME_KEPT));
  let study = over - games;
  return attempts.filter((a) => (isGame(a) ? games-- <= 0 : study-- <= 0));
}

/** The time from which a list still has every study answer; what is older may have been dropped from it (its counters have it). */
export function keptFrom(attempts: readonly Answer[]): number {
  if (attempts.length < MAX_ATTEMPTS) return -Infinity;
  const study = attempts.filter((a) => !isGame(a));
  return (study.length > 0 ? study : attempts).reduce((min, a) => Math.min(min, a.at), Infinity);
}
