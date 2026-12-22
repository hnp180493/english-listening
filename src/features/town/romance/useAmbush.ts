// The ones dated at the same time do not wait for "Hẹn hò & gia đình" to be opened (owner, 2026-12-16, as in Stardew's
// group event): once the town has talked (core/town/drama confrontNow), they stop the learner in the street, in free play,
// on foot, when at least one of them is out on this map. The page opens the panel with `ambushFocus(who)`, which begins
// the scene by itself (./LovePanel). Run away from (the panel closed before the end), they come again a while later.

import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { confrontNow } from '../../../core/town/drama';
import type { TownLife } from '../../../core/town/life';
import type { PlaceId } from '../../../data/townWorld';
import type { TownStageHandle } from '../engine/stage';
import { fightView } from '../streets/fightStore';

const PREFIX = 'confront:';
/** The panel's `focus` that begins the group scene with `who` at once. */
export const ambushFocus = (who: string): string => PREFIX + who;
/** Who that is, or null for an ordinary focus. */
export const ambushOf = (focus: string | null | undefined): string | null => (focus?.startsWith(PREFIX) ? focus.slice(PREFIX.length) : null);

/** Free play this long (ms) before they come: never on top of a panel just closed, or of an arrival. */
export const AMBUSH_CALM_MS = 4000;
/** Run away from, they come again this much later. */
export const AMBUSH_AGAIN_MS = 5 * 60_000;

/** May they come now? `last`: when they last did on this visit (0: never). Pure. */
export function mayAmbush(calm: number, last: number, now: number): boolean {
  return calm >= AMBUSH_CALM_MS && (last === 0 || now - last >= AMBUSH_AGAIN_MS);
}

/** When they last came, on this visit to the app (the town and Westbay are two pages). */
let lastCame = 0;

export function useAmbush(life: TownLife, stage: RefObject<TownStageHandle | null>, free: boolean, onCome: (who: string) => void): void {
  const come = useRef(onCome);
  useEffect(() => {
    come.current = onCome;
  }, [onCome]);
  // two or more dated at all: the only books worth asking about every second
  const several = useMemo(() => Object.values(life.events).filter((e) => e.kind === 'dating').length > 1, [life]);
  useEffect(() => {
    if (!free || !several) return;
    const since = Date.now();
    const t = window.setInterval(() => {
      const st = stage.current;
      const now = Date.now();
      if (!st || document.hidden || !mayAmbush(now - since, lastCame, now)) return;
      if (fightView() || st.rideState().riding || st.mapSnapshot()?.away !== false) return;
      const host = confrontNow(life, now)?.find((id) => st.distanceTo?.(id) != null);
      if (!host) return;
      lastCame = now;
      window.clearInterval(t);
      st.emote('player', 'question');
      st.emote(host as PlaceId, 'frown');
      come.current(host);
    }, 1000);
    return () => window.clearInterval(t);
  }, [free, several, life, stage]);
}

/** The ground the learner stands on, to begin a group scene right there through a short dip to dark; null with no world. */
export function rightHere(st: TownStageHandle): { kind: 'tile'; x: number; y: number } | null {
  const p = st.mapSnapshot()?.player;
  return p ? { kind: 'tile', x: p.x, y: p.y } : null;
}

/**
 * The others of a courtship scene come and stand by the one courted: `rivals` have it out with them (the ones dated at
 * once, Max), else `guests` (whoever else speaks on a date) face the two. True when somebody was asked for: end it with
 * endListen, and they go back to their day.
 */
export function comeRound(st: Pick<TownStageHandle, 'joinTalk'>, host: PlaceId, rivals?: readonly string[], guests?: readonly string[]): boolean {
  if (rivals?.length) st.joinTalk(host, rivals as PlaceId[], true);
  else if (guests?.length) st.joinTalk(host, guests as PlaceId[]);
  else return false;
  return true;
}
