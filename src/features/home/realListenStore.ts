// This browser's copy of Hôm nay's real-speech suggestion (core/realListen.ts), KEYS.realListen, device-local: which
// piece today, the ones before it, and when the learner left for YouGlish and came back.
//
// Only this file writes it, and every change is a function of the state stored NOW (`updateRealListen`): what a page
// rendered a moment ago never replaces something newer, such as the return the watcher below has just recorded.
import { useSyncExternalStore } from 'react';
import { cameBack, leftApp, sanitizeState, type RealListenState } from '../../core/realListen';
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

/** The only writer: `change` gets the newest state and returns it unchanged (the same object) for "nothing to write". */
export function updateRealListen(change: (newest: RealListenState) => RealListenState): void {
  const newest = getRealListen();
  const next = change(newest);
  if (next === newest) return;
  session = saveJSON(KEYS.realListen, next) ? null : next;
  listeners.forEach((fn) => fn());
}

/**
 * Leaving the app after YouGlish was opened, and the return. Both are stored as they happen: a phone may drop this tab
 * while it is out of sight.
 */
function watchAbsence(): void {
  const leave = (at: number) => updateRealListen((s) => leftApp(s, at));
  const back = () => {
    if (document.visibilityState === 'visible') updateRealListen((s) => cameBack(s, Date.now()));
  };
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? leave(Date.now()) : back()));
  window.addEventListener('blur', () => {
    // a click into a player embedded in the app (an iframe) blurs the window too, but the page keeps the focus
    const at = Date.now();
    setTimeout(() => {
      if (!document.hasFocus()) leave(at);
    }, 0);
  });
  window.addEventListener('focus', back);
  // the tab was dropped meanwhile and loads again now: this is the return
  back();
}

// When the app starts, whatever page it opens on, and before anything renders: a return seen only once Hôm nay is
// shown would count the practice before that as time away.
if (typeof window !== 'undefined' && typeof document !== 'undefined') watchAbsence();

export function subscribeRealListen(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useRealListenState(): RealListenState {
  return useSyncExternalStore(subscribeRealListen, getRealListen, getRealListen);
}
