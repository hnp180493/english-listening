// The town growing with the xu earned (core/town/grow.ts, docs/town.md §48): the page's hook. It says how far the
// stage draws the town (StageState grown / risen), and when a step reached is not yet watched on this browser and the
// learner is free (no talk, no panel), it has the stage raise it (the camera goes over, it comes up out of the ground)
// and then names it in a toast. The first look of a browser takes in silently what is there.

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { firstGrowLook, freshSteps, GROW_STEPS, growDrawn, grownSteps, growSeen, growTold, nextGrowStep, untoldCitySteps, type GrowWorld } from '../../core/town/grow';
import { tl, tr } from '../../i18n';
import type { TownStageHandle } from './engine/stage';
import { getTownUi, setTownUi, useTownUi } from './townUi';

/** How long the learner is left in peace first (ms): not on the frame the town shows or a panel closes. */
const CALM_MS = 1500;

export interface TownGrowth {
  /** StageState.grown: the steps drawn now. */
  grown: number;
  /** StageState.risen: the steps drawn together (fixed for the visit; later ones are drawn apart, to rise). */
  risen: number;
}

/** The names of some steps, one after another ("A, B"). */
export const growNames = (steps: readonly number[]): string => steps.map((k) => tr(GROW_STEPS[k - 1].name)).join(', ');

/** What the toast says once steps came up here; the next step, if any, as a goal. */
function grownLine(world: GrowWorld, steps: readonly number[], earned: number): string {
  const names = growNames(steps);
  const said = world === 'city' ? tl`Westbay vừa mọc thêm: ${names}!` : tl`Thị trấn vừa có thêm: ${names}!`;
  const next = nextGrowStep(earned);
  return next ? `${said} ${tl`Mốc sau: ${tr(next.name)} (${next.at} xu kiếm được).`}` : said;
}

/**
 * The town's growth on this page. `free`: nothing in the way of a showing (the stage is ready, no talk or panel).
 * `cityOpen`: the village may mention Westbay's new steps (the bus goes there). `onShown`: the toast and its delay in
 * seconds (the stage's wait until the thing appears).
 */
export function useTownGrow(world: GrowWorld, earned: number, free: boolean, stage: RefObject<TownStageHandle | null>, onShown: (line: string, wait: number) => void, cityOpen = false): TownGrowth {
  const memory = useTownUi().grow;
  const grown = grownSteps(earned);
  // drawn together: what this browser had already watched when the page opened (a first look: all there is)
  const [risen] = useState(() => {
    const m = getTownUi().grow;
    return firstGrowLook(m) ? grown : Math.max(0, Math.min(m[world], grown));
  });
  // a first look takes in silently what is there (both worlds)
  useEffect(() => {
    const m = getTownUi().grow;
    if (firstGrowLook(m)) setTownUi({ grow: growSeen(m, world, grown) });
  }, [world, grown]);
  const fresh = useMemo(() => freshSteps(memory, world, grown), [memory, world, grown]);
  const untold = useMemo(() => (world === 'town' && cityOpen ? untoldCitySteps(memory, grown) : []), [memory, world, grown, cityOpen]);
  const said = useRef(onShown);
  useEffect(() => {
    said.current = onShown;
  }, [onShown]);
  const freshKey = fresh.join(',');
  const untoldKey = untold.join(',');
  useEffect(() => {
    if (!free || (!freshKey && !untoldKey)) return;
    const t = window.setTimeout(() => {
      const m = getTownUi().grow;
      const now = freshSteps(m, world, grown);
      if (now.length > 0) {
        // the stage first (it holds the new pieces under the ground), then the state that draws them
        const wait = stage.current?.grow?.(now) ?? 0;
        setTownUi({ grow: growSeen(m, world, grown) });
        said.current(grownLine(world, now, earned), wait);
        return;
      }
      const city = world === 'town' && cityOpen ? untoldCitySteps(m, grown) : [];
      if (city.length > 0) {
        setTownUi({ grow: growTold(m, grown) });
        said.current(tl`Westbay vừa mọc thêm: ${growNames(city)}. Đi xe buýt số 9 lên xem nhé!`, 0);
      }
    }, CALM_MS);
    return () => window.clearTimeout(t);
  }, [free, freshKey, untoldKey, world, grown, earned, stage, cityOpen]);
  return { grown: growDrawn(memory, world, grown), risen };
}
