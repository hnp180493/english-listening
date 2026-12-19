// "Âm thanh khi chấm bài" (docs/motivation.md §4): a short, soft sound when a sentence is checked, and on a miss the
// spot that was missed played again, slowly, in connected speech. On by default; this browser only (KEYS.practiceFeel,
// device-local: a sound is about the machine's speakers, not the learner).

import { useSyncExternalStore } from 'react';
import { KEYS, loadJSON, onAppWrite, saveJSON } from './storage';

/** True unless the learner turned it off on this browser. */
export function feelOn(): boolean {
  return loadJSON<unknown>(KEYS.practiceFeel, true) !== false;
}

export function setFeel(on: boolean): void {
  saveJSON(KEYS.practiceFeel, on);
}

function subscribe(fn: () => void): () => void {
  return onAppWrite((key) => {
    if (key === KEYS.practiceFeel || key === '*') fn();
  });
}

export function useFeel(): boolean {
  return useSyncExternalStore(subscribe, feelOn, () => true);
}

/** How long after the check's own sound the missed spot is played again (ms): the sound ends first. */
export const FEEL_REPLAY_MS = 650;
