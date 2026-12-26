// What the learner hears worst lately, for Hôm nay: a small word when one is sure enough (core/dictation/heardWords), and
// a sound change. Told from the days BEFORE today, so the row and its count do not change while they are being done.

import { weakWords, type WeakWord } from './dictation/heardWords';
import { cleanAttempts, weakestRate, type StatsLike } from './goals';
import { daysBetween } from './listening';
import { MIN_SENTENCES, RECENT_DAYS, recentMisses, weakLately } from './realListen';
import { localDay, type Attempt } from './stats';
import type { Phenomenon } from './types';

export interface WeakSound {
  phenomenon: Phenomenon;
  missed: number;
  seen: number;
  rate: number; // 0..1
  /** Of the last `days`, in sentences; false = not enough of them yet, so every time it was met since the start. */
  recent: boolean;
  days: number;
}

export interface WeakSpot {
  word: (WeakWord & { days: number }) | null;
  sound: WeakSound | null;
}

/** How many of the last RECENT_DAYS `told` (oldest first) reaches back over, today included: "14 ngày qua". */
function daysTold(told: readonly Attempt[], now: number): number {
  const first = told[0];
  return first ? Math.min(RECENT_DAYS, Math.max(1, daysBetween(localDay(first.at), localDay(now)) + 1)) : RECENT_DAYS;
}

const studied = (attempts: unknown): Attempt[] => cleanAttempts(attempts).filter((a) => a.module !== 'town');

/** … for "Chữ hay nghe sót": answers from before 2026-12-26 say nothing about the small words. */
export const wordDays = (attempts: unknown, now: number): number => daysTold(studied(attempts).filter((a) => a.lost), now);

/**
 * Study answers looked at, of the 800 to 1,000 kept (core/attemptsKept): each answer of today pushes the oldest one out, and what was
 * told in the morning would change by the evening. The oldest are left out from the start, so a day of 200 answers moves nothing.
 */
const LOOKED_AT = 600;

export function weakSpot(stats: StatsLike | null | undefined, now: number): WeakSpot {
  const today = localDay(now);
  const before = studied(stats?.attempts)
    .filter((a) => localDay(a.at) !== today)
    .slice(-LOOKED_AT);
  const word = weakWords(before, now)[0];
  return { word: word ? { ...word, days: wordDays(before, now) } : null, sound: weakSound(before, stats, now) };
}

function weakSound(before: readonly Attempt[], stats: StatsLike | null | undefined, now: number): WeakSound | null {
  const p = weakLately(before, now)[0];
  const rows = recentMisses(before, now);
  const lately = p && rows.find((r) => r.phenomenon === p);
  if (lately) return { phenomenon: p, missed: lately.missed, seen: lately.sentences, rate: lately.rate, recent: true, days: daysTold(before, now) };
  // met often lately and mostly heard: its old misses are history
  const fine = new Set(rows.filter((r) => r.sentences >= MIN_SENTENCES).map((r) => r.phenomenon));
  const old = Object.entries(stats?.byPhenomenon ?? {}).filter(([k]) => !fine.has(k as Phenomenon));
  const w = weakestRate({ byPhenomenon: Object.fromEntries(old) } as StatsLike);
  return w && { ...w, recent: false, days: RECENT_DAYS };
}
