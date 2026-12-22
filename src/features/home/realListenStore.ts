// This browser's copy of Hôm nay's real-speech suggestion (core/realListen.ts), KEYS.realListen, device-local: which
// piece today, the ones before it, and when the learner left for YouGlish and came back.
import { useSyncExternalStore } from 'react';
import { cameBack, sanitizeState, type RealListenState } from '../../core/realListen';
import { KEYS, loadJSON, saveJSON, STORAGE_PREFIX } from '../../core/storage';

let session: RealListenState | null = null; // only while the last write failed (storage blocked or full)
let cacheRaw: string | null | undefined;
let cache: RealListenState = sanitizeState(null);
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.realListen);
  } catch {
    return null;
  }
}

/** Stable identity while unchanged (a useSyncExternalStore snapshot). */
export function getRealListen(): RealListenState {
  if (session) return session;
  const raw = readRaw();
  if (raw !== cacheRaw) {
    cache = sanitizeState(loadJSON<unknown>(KEYS.realListen, null));
    cacheRaw = raw;
  }
  return cache;
}

export function saveRealListen(next: RealListenState): void {
  if (next === getRealListen()) return;
  session = saveJSON(KEYS.realListen, next) ? null : next;
  listeners.forEach((fn) => fn());
}

/**
 * The return from a page opened in another tab. Only a real absence counts: this page hidden (or another window in
 * front), then back. Installed once, not per mount: the learner may come back while another page of the app is open.
 */
let left = false;
function watchReturn(): void {
  const leave = () => {
    left = true;
  };
  const back = () => {
    if (!left || document.visibilityState !== 'visible') return;
    left = false;
    saveRealListen(cameBack(getRealListen(), Date.now()));
  };
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? leave() : back()));
  window.addEventListener('blur', leave);
  window.addEventListener('focus', back);
  // the phone dropped this tab meanwhile and loads it again now: this is the return
  saveRealListen(cameBack(getRealListen(), Date.now()));
}

let watching = false;
function subscribe(fn: () => void): () => void {
  if (!watching) {
    watching = true;
    watchReturn();
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useRealListenState(): RealListenState {
  return useSyncExternalStore(subscribe, getRealListen, getRealListen);
}
