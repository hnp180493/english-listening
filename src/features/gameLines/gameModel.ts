// "Câu trong game" (#/review?view=game): the lines of the town and Westbay the learner missed in the game, kept apart from
// Ôn tập (core/review/constants GAME_KINDS, owner 2026-12-19). Pure: what the page counts and which lines a round takes.

import type { CardId, ReviewEntry } from '../../core/review/types';

/** Lines in one round of practice. */
export const GAME_ROUND_SIZE = 10;

export interface GameLinesCount {
  /** Lines kept (suspended ones and lines whose content is gone are not entries). */
  total: number;
  /** Of them, due now by their schedule (the ones worth practising first). */
  due: number;
  /** When the next line falls due, null when none is waiting. */
  nextAt: number | null;
}

export function countGameLines(entries: readonly Pick<ReviewEntry, 'availableAt'>[], now: number): GameLinesCount {
  let due = 0;
  let nextAt: number | null = null;
  for (const e of entries) {
    if (e.availableAt <= now) due++;
    else if (nextAt === null || e.availableAt < nextAt) nextAt = e.availableAt;
  }
  return { total: entries.length, due, nextAt };
}

/**
 * The next round: due lines first (longest due first), then the others (soonest due first), so a round never waits
 * on the schedule. Lines practised earlier on this visit (`done`) come after every other line; lines the page cannot
 * render (`usable` false) are left out. Stable: ties keep the id order.
 */
export function gameRound(
  entries: readonly Pick<ReviewEntry, 'id' | 'availableAt'>[],
  now: number,
  opts: { usable?: (id: CardId) => boolean; done?: ReadonlySet<CardId>; size?: number } = {},
): CardId[] {
  const { usable, done, size = GAME_ROUND_SIZE } = opts;
  const rank = (e: Pick<ReviewEntry, 'id' | 'availableAt'>) => (done?.has(e.id) ? 2 : e.availableAt <= now ? 0 : 1);
  return entries
    .filter((e) => !usable || usable(e.id))
    .slice()
    .sort((a, b) => rank(a) - rank(b) || a.availableAt - b.availableAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, Math.max(0, size))
    .map((e) => e.id);
}
