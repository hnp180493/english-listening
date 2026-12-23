// A job drives the learner somewhere by itself (a `ride` step: ./useCityJob.tsx), on the stage's own click walk. That walk
// can be dropped on the way without a word: getting off the vehicle (a crash, a wreck), the ambulance, a warp from the
// map all put the player somewhere, and the walk's `then` never runs. The job must not wait for ever then: they are
// sent on from where they stand (on foot if need be).

import type { TownStageHandle, TravelTarget } from '../engine/stage';

/** How often the walk is looked at (ms). */
const LOOK_EVERY_MS = 250;
/** Walks sent before a dip to dark puts them there instead. */
const WALKS = 3;

export interface Carry {
  stage: () => Pick<TownStageHandle, 'travelTo' | 'mapSnapshot'> | null;
  target: TravelTarget;
  /** The run still goes on (given up: nobody is sent anywhere any more). */
  alive: () => boolean;
  /** Something else has the learner now (a panel, the map, the ambulance): not sent on yet. */
  held: () => boolean;
}

/** Settles once they are there; at once when there is no way at all, or no stage; and when the run is given up. */
export function carry({ stage, target, alive, held }: Carry): Promise<void> {
  return new Promise((res) => {
    let sent = 0;
    const done = () => {
      clearInterval(id);
      res();
    };
    const send = () => {
      const st = stage();
      const walk = sent++ < WALKS;
      if (!st || (!st.travelTo(target, walk ? 'walk' : 'warp', done) && !st.travelTo(target, walk ? 'warp' : 'walk', done))) done();
    };
    const id = setInterval(() => {
      if (!alive()) return done();
      // (no snapshot: the 3D stage is gone; asked again it says there is no way, and the job goes on)
      const s = stage()?.mapSnapshot();
      if (s?.away || s?.goal || held()) return;
      send();
    }, LOOK_EVERY_MS);
    send();
  });
}
