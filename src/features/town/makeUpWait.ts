// How long somebody stays cross after a wrong word on the make-up card (./MakeUp.tsx, docs/mood.md §5). It counts on
// the story's clock (core/town/storyClock.ts), so a sleep moves it on: a new story day (a sleep across midnight, or the
// game's midnight) ends it at once, and otherwise it lasts WAIT_DAYS of a game day. It had been ten REAL minutes, so a
// sleep did nothing and the card said only "leave them alone for a while" (owner 2026-12-21: "Tao ngủ qua ngày rồi mà
// sao vẫn không cho làm lành?"). Kept in memory while the app is open, as before.

import { GAME_DAY_MS, GAME_HOUR_MS } from '../../core/town/clockMath';
import { storyDay, storyDays } from '../../core/town/storyClock';

/** The wait in story days: the old ten minutes of real play (16 to 17 hours of the game). */
export const WAIT_DAYS = (10 * 60_000) / GAME_DAY_MS;
/** The wait in whole game hours, as the card says it. */
export const WAIT_HOURS = Math.ceil((WAIT_DAYS * GAME_DAY_MS) / GAME_HOUR_MS);

const waits = new Map<string, number>();

/** A wrong word was said to `who` at the real time `at`. */
export function startMakeUpWait(who: string, at: number = Date.now()): void {
  waits.set(who, at);
}

/** Game hours `who` still wants to be left alone (at least 1), or null when they will listen. */
export function makeUpWaitHours(who: string, now: number = Date.now()): number | null {
  const at = waits.get(who);
  if (at === undefined) return null;
  const gone = storyDays(at, now);
  if (storyDay(now) !== storyDay(at) || gone >= WAIT_DAYS) {
    waits.delete(who);
    return null;
  }
  return Math.max(1, Math.ceil((WAIT_DAYS - gone) * 24));
}

/** Tests. */
export function resetMakeUpWaitsForTests(): void {
  waits.clear();
}
