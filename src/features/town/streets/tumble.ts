// The tumble after a hard crash in Westbay (core/town/accident.ts the rules, core/town/accidentStore.ts the writes;
// docs/town.md §28 "A tumble and the hospital"): ./streetsWorld.ts reports a car or a thing of the street hit while
// riding; the page says when the learner is free for it (no job, no panel, no stop, no passenger: `setTumbleFree`);
// a tumble is written to the day at once and its beat on the street (./TumblePanel.tsx) waits here, in memory, until
// it is shown. Nothing else is kept: the visit owed is the day's note.

import { useSyncExternalStore } from 'react';
import { hardCrash } from '../../../core/town/accident';
import { crashNow } from '../../../core/town/accidentStore';
import { FIGHT_VARIANT, HOSPITAL_VARIANTS } from '../../../data/city/hospital';

export interface TumbleBeat {
  key: number;
  variant: string;
}

let beat: TumbleBeat | null = null;
let keys = 0;
let free: (() => boolean) | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

/** The page says when a tumble may happen (null: it left; none then). */
export function setTumbleFree(fn: (() => boolean) | null): void {
  free = fn;
}

/**
 * A car or a thing of the street was hit while riding at `speed` (tiles/s). A tumble or not (the rules); one is noted
 * for the day and its beat set. `roll` for tests.
 */
export function reportCrash(riding: boolean, speed: number, roll: number = Math.random(), hurts: boolean = hardCrash({ riding, speed })): TumbleBeat | null {
  // `hurts`: the rider could be hurt by this crash (core/town/accident.ts hospitalCrash: a car takes the damage instead)
  if (!free || beat || !riding || !hurts) return null;
  const variant = crashNow(HOSPITAL_VARIANTS, { busy: !free(), roll });
  if (!variant) return null;
  beat = { key: ++keys, variant };
  emit();
  return beat;
}

/**
 * The learner was beaten in a street fight (./fight.ts): always the hospital (a black eye: data/city/hospital.ts
 * FIGHT_VARIANT), unless a visit is owed already or something else holds the learner.
 */
export function reportBeating(): TumbleBeat | null {
  if (!free || beat) return null;
  const variant = crashNow([FIGHT_VARIANT], { busy: !free(), roll: 0 });
  if (!variant) return null;
  beat = { key: ++keys, variant };
  emit();
  return beat;
}

/** The beat was shown and closed. */
export function clearTumble(): void {
  if (!beat) return;
  beat = null;
  emit();
}

export const tumbleNow = (): TumbleBeat | null => beat;

function subscribe(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** The beat waiting to be shown, if any. */
export function useTumble(): TumbleBeat | null {
  return useSyncExternalStore(subscribe, tumbleNow, tumbleNow);
}
