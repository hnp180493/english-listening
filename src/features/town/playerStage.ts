// Who the learner is on a stage: what they wear and who follows them (Tủ đồ), their own character (docs/town.md §15)
// and their children old enough to walk. The city's page reads it here; the town's page has the same lines inline
// (TownPage.tsx, with what only the town shows: the farm, the projects).

import { useEffect, useMemo, useState } from 'react';
import { useTownGame } from '../../core/town/gameStore';
import { kidsOut } from '../../core/town/home';
import { useTownLife } from '../../core/town/lifeStore';
import type { StageKid, StageState } from './engine/sim';
import { castLook, profileLook, setPlayerLook } from './three/chars/looks';

export function usePlayerOnStage(): Pick<StageState, 'look' | 'body' | 'playerName' | 'kids'> {
  const game = useTownGame();
  const hat = game.look.hat?.id;
  const outfit = game.look.outfit?.id;
  const pet = game.look.pet?.id;
  const look = useMemo(() => ({ hat, outfit, pet }), [hat, outfit, pet]);
  const life = useTownLife();
  const profile = life.profile;
  // set while rendering (it only changes a module's look, idempotent): the stage, a child, applies its state before
  // this page's effects
  const body = useMemo(() => {
    const l = profile ? profileLook(profile) : null;
    setPlayerLook(l);
    return l ? JSON.stringify(l) : '';
  }, [profile]);
  // the children who are with the learner today (core/town/home.ts kidsOut: after a divorce too, on their days; the hair
  // of the parent each was born to), read again every minute as the town's page does
  const [minute, setMinute] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setMinute(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const kidsKey = profile ? kidsOut(life, minute).map((k) => `${k.id}:${k.toddler ? 't' : 'c'}:${k.parent ?? ''}`).join(',') : '';
  const kids = useMemo<StageKid[]>(() => {
    if (!kidsKey || !profile) return [];
    return kidsKey.split(',').map((row, i) => {
      const [id, age, parent] = row.split(':');
      const other = parent ? castLook(parent).hair.color : profile.hairColor;
      return { id, skin: profile.skin, hair: i % 2 === 0 ? other : profile.hairColor, toddler: age === 't' };
    });
  }, [kidsKey, profile]);
  return useMemo(() => ({ look, body, playerName: profile?.name, kids }), [look, body, profile?.name, kids]);
}
