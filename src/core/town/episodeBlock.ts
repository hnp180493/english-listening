// A resident whose episodes the learner cannot take now (they refuse to talk): the game must never point at them.
// Max's shop is shut to the learner after S8 (./maxDrama maxShopNow), and somebody who asked for days apart (core/town/affection
// 'distance') takes no episode until they pass. One pure rule, read by the guide, the main button, the map, the Sổ tay and
// the episode list (the shell applies it to the overview: `blockOverview`). A made-up-able upset (cold, quarrel, texts) is
// NOT a block, except on the day it cannot be made up yet ('tomorrow': a date that went badly, a fight at the learner's
// house, today): the talk opens the making up, which is something the learner can do.

import { GAME_DAY_MS } from './clockMath';
import { declineUntil, type DeclineWhy } from './affection';
import type { TownLife } from './life';
import { MAX, maxClosedDaysLeft, maxShopNow, type MaxClock } from './maxDrama';
import type { PlaceView, TownOverview } from './overview';

export interface EpisodeBlock {
  why: 'shop' | 'distance';
  /**
   * Whole game days still to wait, or null when it is not known (it ends with something the learner does). The shop's:
   * at least 1; the distance's: the days to go as the HUD counts them, 0 on the day it ends.
   */
  days: number | null;
}

/** Game days left of a wait that ends at `left` ms from now, as a whole number, never below 1. */
export const wholeDays = (leftMs: number): number => Math.max(1, Math.ceil(leftMs / GAME_DAY_MS));

/**
 * Why `who`'s episodes cannot be taken now, or null. `decline` is the person's mood decline (features/town/upset upsetNow),
 * `distanceDays` how many days of distance remain when it is 'distance' (core/town/affection declineUntil).
 */
export function episodeBlock(life: TownLife, who: string, now: number, clock: MaxClock, decline: DeclineWhy | null = null, distanceDays: number | null = null): EpisodeBlock | null {
  if (who === MAX && maxShopNow(life, now, clock).kind === 'closed') {
    const left = maxClosedDaysLeft(life, clock);
    return { why: 'shop', days: left === null ? null : wholeDays(left) };
  }
  if (decline === 'cold' && declineUntil(life, who, decline, now) === 'tomorrow') return { why: 'distance', days: 0 };
  if (decline === 'distance') return { why: 'distance', days: distanceDays };
  return null;
}

/**
 * The overview with every blocked resident's episode taken out: no episode, no home or friend wait, and `blocked` says
 * why. So nothing built from the overview (the suggested resident, the main button, the quests, the map's badge, the
 * flat list) can point at an episode the learner cannot take.
 */
export function blockOverview(overview: TownOverview, blockOf: (placeId: string) => EpisodeBlock | null): TownOverview {
  let any = false;
  const places = overview.places.map((p): PlaceView => {
    const blocked = blockOf(p.place.id);
    if (!blocked) return p;
    any = true;
    return { ...p, episode: p.episode?.mode === 'relisten' ? p.episode : null, homeEpisode: null, friendEpisode: null, blocked };
  });
  return any ? { ...overview, places } : overview;
}
