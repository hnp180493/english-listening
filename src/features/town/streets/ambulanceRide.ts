// The ambulance ride after a tumble, in memory (./ambulance.ts the motion). The page asks to board; the streets layer
// drives; the page opens the hospital visit when the ride arrives. A reload forgets it.

import { useSyncExternalStore } from 'react';

export type RideAsk = 'none' | 'board' | 'arrived';

let ask: RideAsk = 'none';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

/** "Tới bệnh viện": the ambulance, once beside the learner, carries them to the door. */
export function boardAmbulance(): void {
  if (ask === 'board') return;
  ask = 'board';
  emit();
}

export const ambulanceAsk = (): RideAsk => ask;

/** The streets layer says the ride reached the hospital. */
export function ambulanceArrived(): void {
  if (ask !== 'board') return;
  ask = 'arrived';
  emit();
}

/** The page took the arrival (or the page left). */
export function clearAmbulanceAsk(): void {
  if (ask === 'none') return;
  ask = 'none';
  emit();
}

function subscribe(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function useAmbulanceAsk(): RideAsk {
  return useSyncExternalStore(subscribe, ambulanceAsk, ambulanceAsk);
}
