// The block on a resident now, read from the stored mood and the game's clock (the shell's and the Sổ tay's one reading).

import { declineUntil } from '../../core/town/affection';
import { episodeBlock, type EpisodeBlock } from '../../core/town/episodeBlock';
import type { TownLife } from '../../core/town/life';
import { liveMaxClock } from '../../core/town/maxClock';
import { upsetNow } from './upset';

export function blockFor(life: TownLife, who: string, now: number = Date.now()): EpisodeBlock | null {
  const why = upsetNow(who, now);
  return episodeBlock(life, who, now, liveMaxClock(now), why, why === 'distance' ? Number(declineUntil(life, who, why, now)) : null);
}
