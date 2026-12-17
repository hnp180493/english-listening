// The golden episode as the game reads it NOW (docs/town.md §45): the invitation's state for a resident from the stores
// (points, finished, mood, the game clock) and how the two stand. The rules are in ./gold, pure.

import { GOLD_EPISODES, goldEpisodeOf } from '../../data/gold';
import { friendPoints } from './friendship';
import { goldRelation, goldStatus, type GoldRelation, type GoldStatus } from './gold';
import { loadTownLife } from './lifeStore';
import { moodNow } from './moodStore';
import { episodeProgress } from './progress';
import { gameMinutes } from './sky';
import { loadTownProgress } from './store';
import { goldWorldPick } from './goldLines';
import type { GoldWorldLine, StoryEpisode } from './story';

export interface GoldNow {
  episode: StoryEpisode;
  status: GoldStatus;
  rel: GoldRelation;
}

/** The invitation of `placeId` now, or null when the person has no golden episode. */
export function goldNow(placeId: string, now: number = Date.now()): GoldNow | null {
  const episode = goldEpisodeOf(placeId);
  if (!episode) return null;
  const progress = loadTownProgress();
  const status = goldStatus(episode, {
    points: friendPoints(progress, placeId, now),
    finished: (episodeProgress(progress, episode.id)?.stage ?? 0) >= 1,
    started: (episodeProgress(progress, episode.id)?.firstGist ?? 0) !== 0,
    upset: moodNow(placeId, now).decline !== null,
    minute: gameMinutes(now),
  });
  return { episode, status, rel: goldRelation(loadTownLife(), placeId, now) };
}

/** Who has a golden key over their head now: the invitation is open (2000 points, the evening window, not upset, not heard). */
export function goldKeys(placeIds: readonly string[], now: number = Date.now()): string[] {
  return placeIds.filter((id) => goldNow(id, now)?.status.status === 'open');
}

/** A word the golden episodes left in the world, when the learner stops by `placeId` (useGreeting): in their own voice, from a clip. */
export function goldGreetingNow(placeId: string, plays: (id: string) => number, now: number = Date.now()): GoldWorldLine | null {
  const progress = loadTownProgress();
  const finished = new Set(GOLD_EPISODES.filter((e) => (episodeProgress(progress, e.id)?.stage ?? 0) >= 1).map((e) => e.id));
  return goldWorldPick(GOLD_EPISODES, finished, placeId, plays, Math.floor(now / 1000));
}
