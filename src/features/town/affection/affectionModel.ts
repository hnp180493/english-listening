// Who the "Thân mật" wheel is for (./AffectionWheel.tsx) and the key that opens it.

import { useEffect, useRef, useState, type RefObject } from 'react';
import type { TownStageHandle } from '../engine/stage';
import { affectionTarget, type AffectionWho } from '../../../core/town/affection';
import type { TownLife } from '../../../core/town/life';
import { blockingOpen, isTypingTarget } from '../stageKeys';

/** Somebody the wheel can be for, with the name it shows. */
export interface AffectionPerson {
  who: AffectionWho;
  name: string;
}

/**
 * Who has a wheel now: the partner when the player stands beside them (`near`), and the children walking with the
 * player (`kids`: StageState.kids ids). Empty: no wheel.
 */
export function affectionPeople(life: TownLife, near: string | null, nearName: string, kids: readonly { id: string }[], now: number): AffectionPerson[] {
  const out: AffectionPerson[] = [];
  if (near) {
    const t = affectionTarget(life, near, now);
    if (t?.kind === 'partner') out.push({ who: t, name: nearName });
  }
  for (const k of kids) {
    const t = affectionTarget(life, k.id, now);
    if (t?.kind === 'kid') out.push({ who: t, name: life.kids[k.id]?.name ?? '' });
  }
  return out;
}

/** How near the partner must stand for the wheel (tiles between the two; a talk's reach). */
export const AFFECTION_REACH = 1.3;

/**
 * Which of `ids` (the ones the learner is with) stands within AFFECTION_REACH of the player now, the nearest, or null.
 * Read from the stage a few times a second (the one beside the player is not always the "near" one: a bench or the
 * café's radio next to them takes the main button).
 */
export function usePartnerNear(stage: RefObject<TownStageHandle | null>, ids: readonly string[], enabled: boolean): string | null {
  const [near, setNear] = useState<string | null>(null);
  const key = ids.join(',');
  useEffect(() => {
    if (!enabled || !key) return;
    const list = key.split(',');
    const look = () => {
      let best: string | null = null;
      let bestD = AFFECTION_REACH;
      for (const id of list) {
        const d = stage.current?.distanceTo?.(id);
        if (d != null && d < bestD) {
          best = id;
          bestD = d;
        }
      }
      setNear(best);
    };
    const t = window.setInterval(look, 400);
    return () => {
      window.clearInterval(t);
      setNear(null);
    };
  }, [stage, key, enabled]);
  return enabled ? near : null;
}

/** The key that opens the wheel (and closes it): Q, when the keyboard is on the stage. */
export function useAffectionKey(enabled: boolean, toggle: () => void): void {
  const fn = useRef(toggle);
  useEffect(() => {
    fn.current = toggle;
  }, [toggle]);
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      // Q (F until 2026-12-19: F opens "Chơi" now, owner "dời vòng âu yếm sang Q")
      if (e.code !== 'KeyQ' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (isTypingTarget(t) || blockingOpen()) return;
      e.preventDefault();
      fn.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
