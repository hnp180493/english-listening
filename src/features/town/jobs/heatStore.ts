// The heat (core/town/heat.ts), shared by the jobs and the pill that shows it. Kept on this browser across a reload
// (device-local KEYS.townHeat, core/town/jobSaves.ts: cooled by the time away; QA BUG-06): read on first use.
import { useSyncExternalStore } from 'react';
import { KEYS, loadJSON, saveJSON } from '../../../core/storage';
import { heatFromSaved } from '../../../core/town/jobSaves';

let heat: number | null = null;
const listeners = new Set<() => void>();

export function getHeat(): number {
  if (heat === null) heat = heatFromSaved(loadJSON<unknown>(KEYS.townHeat, null), Date.now());
  return heat;
}

export function setHeat(next: number): void {
  if (next === getHeat()) return;
  heat = next;
  saveJSON(KEYS.townHeat, { heat: next, at: Date.now() });
  listeners.forEach((fn) => fn());
}

export function useHeat(): number {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getHeat,
    getHeat,
  );
}
