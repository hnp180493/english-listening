// IO of the situations got through (./situations): the record. What the first time pays is ./situationPay, apart: Tiến độ
// reads this file, and paying needs the town's store with all of its stories.

import { useSyncExternalStore } from 'react';
import { KEYS } from '../storage';
import { emptySituations, mergeSituations, parseSituations, withFinished, type SituationStore } from './situations';
import { box } from './store';

const store = box<SituationStore>(KEYS.situations, parseSituations, mergeSituations, emptySituations);

export const loadSituations = (): SituationStore => store.load();

/** Live record; re-renders on every change. */
export function useSituations(): SituationStore {
  return useSyncExternalStore(store.subscribe, store.load, store.load);
}

/** Written down as got through (./situations withFinished). True when this time pays: ./situationPay, the only caller. */
export function recordFinished(id: string, hint: boolean, now: number, townReset: number): boolean {
  const r = withFinished(store.load(), id, hint, now, townReset);
  store.write(r.store);
  return r.pays;
}
