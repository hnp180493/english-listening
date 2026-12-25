// The end of a situation: written down (./situationStore), and the xu of the first time (a game score, an untuned guess:
// what one question of a Westbay scene pays, for each thing to get done). No friendship points: this is a stranger's errand.

import { CITY_XU } from '../town/city';
import { gameResetAtNow } from '../town/gameReset';
import { addEarned } from '../town/progress';
import { commitTown, loadTownProgress, townDevice } from '../town/store';
import { recordFinished } from './situationStore';

/** Everything of a situation was got done. Returns the xu it paid (0: it had paid before). */
export function finishSituation(id: string, steps: number, hint: boolean, now: number = Date.now()): number {
  if (!recordFinished(id, hint, now, gameResetAtNow())) return 0;
  const xu = steps * CITY_XU;
  commitTown(addEarned(loadTownProgress(), townDevice(), xu), now);
  return xu;
}
