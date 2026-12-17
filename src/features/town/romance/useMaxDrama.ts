// Max's drama (core/town/maxDrama, docs/town.md §43): the scenes that come to the learner in the street, in free play, on foot
// (the warning at the cinema's door, Max coming for them in public, the ten o'clock promise, Zoe's message after three
// days), as the ones dated at once do (./useAmbush). The page opens the panel with `maxFocus(key, …)`, which begins the scene
// by itself (./LovePanel). Quiet settlings (a promise whose other one is no longer dated) are written with no scene.

import { useEffect, useRef, type RefObject } from 'react';
import type { TownLife } from '../../../core/town/life';
import { writeMaxSilent } from '../../../core/town/lifeStore';
import { liveMaxClock, stampSeen } from '../../../core/town/maxClock';
import { maxTick, otherOf, tenIsTomorrow, type MaxPlayKey } from '../../../core/town/maxDrama';
import type { PlaceId } from '../../../data/townWorld';
import type { TownStageHandle } from '../engine/stage';
import { fightView } from '../streets/fightStore';
import { mayAmbush } from './useAmbush';

const PREFIX = 'max:';
/** The panel's `focus` that begins a scene of Max's drama at once (`key`, whether S8 is for tomorrow night, who {other} is). */
export const maxFocus = (key: MaxPlayKey, late = false, other: string | null = null): string => `${PREFIX}${key}${late ? '+late' : ''}${other ? '@' + other : ''}`;
/** What a focus asks for, or null for an ordinary focus. */
export function maxOf(focus: string | null | undefined): { key: MaxPlayKey; late: boolean; other: string | null } | null {
  if (!focus?.startsWith(PREFIX)) return null;
  const [head, other] = focus.slice(PREFIX.length).split('@');
  const late = head.endsWith('+late');
  const key = (late ? head.slice(0, -5) : head) as MaxPlayKey;
  return key ? { key, late, other: other || null } : null;
}

/** When a scene of the drama last came, on this visit to the app. */
let lastCame = 0;

export function useMaxDrama(life: TownLife, stage: RefObject<TownStageHandle | null>, free: boolean, atDoor: boolean, onCome: (key: MaxPlayKey, late: boolean, other: string | null) => void): void {
  const come = useRef(onCome);
  const door = useRef(atDoor);
  useEffect(() => {
    come.current = onCome;
    door.current = atDoor;
  }, [onCome, atDoor]);
  const hasZoe = Object.values(life.events).some((e) => e.kind === 'dating' && e.who === 'cinema');
  useEffect(() => {
    if (!free || !hasZoe) return;
    const since = Date.now();
    const t = window.setInterval(() => {
      const st = stage.current;
      const now = Date.now();
      if (!st || document.hidden) return;
      if (fightView() || st.rideState().riding || st.mapSnapshot()?.away !== false) return;
      stampSeen(life, now);
      const clock = liveMaxClock(now, door.current);
      const tick = maxTick(life, now, clock);
      if (!tick) return;
      if (tick.silent) {
        writeMaxSilent(tick.silent, now);
        return;
      }
      if (!tick.scene || !mayAmbush(now - since, lastCame, now)) return;
      lastCame = now;
      window.clearInterval(t);
      st.emote('player', 'question');
      st.emote((tick.scene === 'door' || tick.scene === 'lobby' || tick.scene === 'msg3' ? 'cinema' : 'phone') as PlaceId, 'frown');
      come.current(tick.scene, tick.scene === 's8' && tenIsTomorrow(clock.game), tick.scene === 's8' || tick.scene === 's8v2' ? otherOf(life, now) : null);
    }, 1000);
    return () => window.clearInterval(t);
  }, [free, hasZoe, life, stage]);
}
