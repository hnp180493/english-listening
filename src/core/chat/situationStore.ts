// IO of the situations got through (./situations): the record, and the xu of the first time (a game score, an untuned guess:
// what one question of a Westbay scene pays, for each thing to get done). No friendship points: this is a stranger's errand.

import { useSyncExternalStore } from 'react';
import { KEYS } from '../storage';
import { CITY_XU } from '../town/city';
import { gameResetAtNow } from '../town/gameReset';
import { addEarned } from '../town/progress';
import { commitTown, loadTownProgress, townDevice } from '../town/store';
import { emptySituations, mergeSituations, parseSituations, withFinished, type SituationStore } from './situations';
import { box } from './store';

const store = box<SituationStore>(KEYS.situations, parseSituations, mergeSituations, emptySituations);

export const loadSituations = (): SituationStore => store.load();

/** Live record; re-renders on every change. */
export function useSituations(): SituationStore {
  return useSyncExternalStore(store.subscribe, store.load, store.load);
}

/** Everything of a situation was got done. Returns the xu it paid (0: it had paid before). */
export function finishSituation(id: string, steps: number, hint: boolean, now: number = Date.now()): number {
  const r = withFinished(store.load(), id, hint, now, gameResetAtNow());
  store.write(r.store);
  if (!r.pays) return 0;
  const xu = steps * CITY_XU;
  commitTown(addEarned(loadTownProgress(), townDevice(), xu), now);
  return xu;
}
