// What the learner hears worst lately, for Hôm nay: a small word when one is sure enough (core/dictation/heardWords), and
// a sound change. Told from the days BEFORE today, so the row and its count do not change while they are being done.

import { weakWords, type WeakWord } from './dictation/heardWords';
import { cleanAttempts, weakestRate, type StatsLike } from './goals';
import { MIN_SENTENCES, recentMisses, weakLately } from './realListen';
import { localDay } from './stats';
import type { Phenomenon } from './types';

export interface WeakSound {
  phenomenon: Phenomenon;
  missed: number;
  seen: number;
  rate: number; // 0..1
  /** Of the last 28 days, in sentences; false = not enough of them yet, so every time it was met since the start. */
  recent: boolean;
}

export interface WeakSpot {
  word: WeakWord | null;
  sound: WeakSound | null;
}

/**
 * Attempts looked at, of the 1,000 kept (core/stats): each answer of today pushes the oldest one out, and what was told in
 * the morning would change by the evening. The 200 oldest are left out from the start, so a day of 200 answers moves nothing.
 */
const LOOKED_AT = 800;

export function weakSpot(stats: StatsLike | null | undefined, now: number): WeakSpot {
  const today = localDay(now);
  const before = cleanAttempts(stats?.attempts)
    .filter((a) => localDay(a.at) !== today)
    .slice(-LOOKED_AT);
  return { word: weakWords(before, now)[0] ?? null, sound: weakSound(before, stats, now) };
}

function weakSound(before: unknown, stats: StatsLike | null | undefined, now: number): WeakSound | null {
  const p = weakLately(before, now)[0];
  const rows = recentMisses(before, now);
  const lately = p && rows.find((r) => r.phenomenon === p);
  if (lately) return { phenomenon: p, missed: lately.missed, seen: lately.sentences, rate: lately.rate, recent: true };
  // met often lately and mostly heard: its old misses are history
  const fine = new Set(rows.filter((r) => r.sentences >= MIN_SENTENCES).map((r) => r.phenomenon));
  const old = Object.entries(stats?.byPhenomenon ?? {}).filter(([k]) => !fine.has(k as Phenomenon));
  const w = weakestRate({ byPhenomenon: Object.fromEntries(old) } as StatsLike);
  return w && { ...w, recent: false };
}
