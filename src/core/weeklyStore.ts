// IO of "Thử thách tuần" (./weekly): KEYS.weekly (synced), its hook, and the call that records a finished run.

import { useSyncExternalStore } from 'react';
import { KEYS, loadJSON, onAppWrite, saveJSON, STORAGE_PREFIX } from './storage';
import { emptyWeekly, mergeWeeklyStores, parseWeekly, withRun, type WeeklyStore } from './weekly';

/** Set only while the last write failed: this session's runs live here. */
let session: WeeklyStore | null = null;
let cacheRaw: string | null | undefined;
let cacheSession: WeeklyStore | null = null;
let cacheValue: WeeklyStore = emptyWeekly();
const EMPTY = emptyWeekly();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.weekly);
  } catch {
    return null;
  }
}

/** The stored bests (plus this session's unsaved run). Stable while nothing changed. */
export function loadWeekly(): WeeklyStore {
  const raw = readRaw();
  if (raw !== cacheRaw || session !== cacheSession) {
    const stored = parseWeekly(loadJSON<unknown>(KEYS.weekly, null));
    cacheValue = session ? mergeWeeklyStores(session, stored) : stored;
    cacheRaw = raw;
    cacheSession = session;
  }
  return cacheValue;
}

function subscribe(fn: () => void): () => void {
  const off = onAppWrite((key) => {
    if (key === KEYS.weekly || key === '*') fn();
  });
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_PREFIX + KEYS.weekly) fn();
  };
  try {
    window.addEventListener('storage', onStorage);
  } catch {
    // no DOM (tests)
  }
  return () => {
    off();
    try {
      window.removeEventListener('storage', onStorage);
    } catch {
      // no DOM
    }
  };
}

/** Live bests; re-renders on every change (this tab, another tab, account sync). */
export function useWeekly(): WeeklyStore {
  return useSyncExternalStore(subscribe, loadWeekly, () => EMPTY);
}

/**
 * A run of the challenge of `week` (the week whose sentences were played, even when it ends after Sunday midnight) was
 * finished with `score`: kept if it beats that week's best. Returns the store.
 */
export function recordWeeklyRun(score: number, week: string, now: number = Date.now()): WeeklyStore {
  const before = loadWeekly();
  const next = withRun(before, week, score, now);
  if (next === before) return before;
  const saved = saveJSON(KEYS.weekly, next);
  session = saved ? null : next;
  return loadWeekly();
}
