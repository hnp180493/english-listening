// The golden episode (docs/town.md §45): what opens it, which version of it the learner gets, which lines are there.
// Pure: the store and the page read the game and pass it in.
//
//   - 10 golden hearts: FRIEND_MAX_POINTS (2000) friendship points with the resident, not upset with the learner (Max
//     alone is asked even when angry: owner, 2026-12-17), not finished before.
//   - one evening window of the game clock per person (`GoldMeta.window`, game minutes; past midnight allowed).
//   - four versions by how the two stand: friend, dating / engaged / married, ex. `rel:lover` = the three together.

import { clockMinutes } from './clockMath';
import { FRIEND_MAX_POINTS } from './friendship';
import { relationsOf, type TownLife } from './life';
import type { GoldRelation } from './goldLines';
import type { StoryEpisode } from './story';

export const GOLD_POINTS = FRIEND_MAX_POINTS;

/** Max is asked while he is angry (owner, 2026-12-17: "Max được mời kể cả khi đang giận"). */
export const GOLD_ASKED_ANGRY: ReadonlySet<string> = new Set(['phone']);

export { GOLD_RELATIONS, relationFacts } from './goldLines';
export type { GoldRelation };

/**
 * How the learner stands with `placeId` now: a union going on (dating, engaged, married), a separated couple and the last
 * one over both count as ex (nobody says "Hello, wife" to someone they live apart from), else friend.
 */
export function goldRelation(life: TownLife, placeId: string, now: number): GoldRelation {
  const rel = relationsOf(life, now);
  const on = rel.active.find((u) => u.who === placeId && u.stage !== 'separated');
  if (on) return on.stage === 'engaged' ? 'engaged' : on.stage === 'married' ? 'married' : 'dating';
  return rel.unions.some((u) => u.who === placeId && (u.stage === 'over' || u.stage === 'separated')) ? 'ex' : 'friend';
}

/** Is the game's time of day (minutes, 0..1440) inside the window? A window may run past midnight. */
export function inGoldWindow(minute: number, window: readonly [number, number]): boolean {
  const [from, to] = window;
  const m = ((minute % 1440) + 1440) % 1440;
  return from <= to ? m >= from && m < to : m >= from || m < to;
}

export const goldMinuteOf = (gameMs: number): number => clockMinutes(gameMs);

export type GoldStatus =
  | { status: 'locked' } // fewer than 2000 points
  | { status: 'done' }
  | { status: 'upset' }
  | { status: 'shut'; when: string }
  | { status: 'open' };

export interface GoldInput {
  points: number;
  finished: boolean;
  /** Begun and left in the middle (its gist answered): it goes on whatever the hour (a game hour is two real minutes). */
  started?: boolean;
  /** The resident would turn the learner away now (mood). */
  upset: boolean;
  /** Minutes of the game day. */
  minute: number;
}

/** Where the invitation stands. A finished episode is 'done' whatever else; `admin` skips the points, the mood and the window. */
export function goldStatus(episode: Pick<StoryEpisode, 'placeId' | 'gold'>, i: GoldInput, admin = false): GoldStatus {
  if (!episode.gold) return { status: 'locked' };
  if (i.finished && !admin) return { status: 'done' };
  if (admin) return { status: 'open' };
  if (i.points < GOLD_POINTS) return { status: 'locked' };
  if (i.started) return { status: 'open' };
  if (i.upset && !GOLD_ASKED_ANGRY.has(episode.placeId)) return { status: 'upset' };
  return inGoldWindow(i.minute, episode.gold.window) ? { status: 'open' } : { status: 'shut', when: episode.gold.when };
}

export { goldKnown, goldLines, lineThere } from './goldLines';
