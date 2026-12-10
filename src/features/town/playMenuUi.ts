// The "Chơi" menu opening bit by bit (core/town/playMenu, docs/town.md §10b): the page's hook over the stores, and
// what opening a tile or putting off its card writes to this browser's memory (./townUi `menu`).

import { useEffect, useMemo } from 'react';
import { ADMIN } from '../../core/admin';
import { useTownCafe } from '../../core/town/cafeStore';
import { useTownCases } from '../../core/town/casesStore';
import { useTownCg } from '../../core/town/cgStore';
import { balance } from '../../core/town/economy';
import { useTownLife } from '../../core/town/lifeStore';
import { isPlayTile, menuShown, menuUsed, nextTour, PLAY_TILES, playFacts, playOpenNow, playRule, settleMenu, tourAnswered, type PlayTile } from '../../core/town/playMenu';
import { useTownProgress } from '../../core/town/store';
import { tl } from '../../i18n';
import { ACTIVITIES, type ActivityId } from './activities/types';
import { getTownUi, setTownUi, useTownUi } from './townUi';

/** An activity was opened, whatever the way in (the menu, its card, another panel, a link, its spot in the world). */
export function notePlayUsed(id: ActivityId): void {
  if (!isPlayTile(id)) return;
  const m = getTownUi().menu;
  const next = menuUsed(m, id);
  if (next !== m) setTownUi({ menu: next });
}

/** Its card was put off ("Để sau"): no card again, the dot stays until the tile is opened. */
export function notePlayLater(id: PlayTile): void {
  const m = getTownUi().menu;
  const next = tourAnswered(m, id);
  if (next !== m) setTownUi({ menu: next });
}

export interface PlayMenu {
  /** The tiles the menu shows (open now or ever seen open here; all of them in the admin sandbox). */
  shown: readonly PlayTile[];
  /** Tiles never opened since they opened: a dot. */
  fresh: readonly PlayTile[];
  /** Tiles still to come. */
  waiting: number;
  /** The tour card waiting first, if any. */
  tour: PlayTile | null;
  /** The one line a locked activity says (a link to it): its name and when it opens. */
  lockedLine: (id: ActivityId) => string | null;
}

/** The menu now, read from the stores; what newly opened is written to this browser's memory (a dot and a card). */
export function usePlayMenu(cards: number, now: number): PlayMenu {
  const progress = useTownProgress();
  const cafe = useTownCafe();
  const cases = useTownCases();
  const cg = useTownCg();
  const life = useTownLife();
  const memory = useTownUi().menu;
  const xu = balance(progress);
  const open = useMemo(() => (ADMIN ? [...PLAY_TILES] : playOpenNow(playFacts({ progress, cafe, cases, cg, life, cards, balance: xu, now }))), [progress, cafe, cases, cg, life, cards, xu, now]);
  const key = open.join(',');
  useEffect(() => {
    const m = getTownUi().menu;
    const next = settleMenu(m, key ? (key.split(',') as PlayTile[]) : []);
    if (next !== m) setTownUi({ menu: next });
  }, [key]);
  const shown = useMemo(() => menuShown(memory, open, ADMIN), [memory, open]);
  return {
    shown,
    fresh: memory.fresh.filter((id) => shown.includes(id)),
    waiting: PLAY_TILES.length - shown.length,
    tour: nextTour(memory, shown),
    lockedLine: (id) => {
      if (!isPlayTile(id) || shown.includes(id)) return null;
      const name = ACTIVITIES.find((a) => a.id === id)?.name ?? id;
      return tl`${name} chưa mở. ${playRule(id).when()}`;
    },
  };
}

