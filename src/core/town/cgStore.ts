// IO of the event CGs (./cg, docs/portraits/cg.md): KEYS.townCg (synced), its hook, and the call that records a CG
// seen in its scene.

import { useSyncExternalStore } from 'react';
import { KEYS, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { emptyTownCg, mergeTownCg, parseTownCg, withCgSeen, type TownCg } from './cgSeen';

let session: TownCg | null = null;
let cacheRaw: string | null | undefined;
let cacheSession: TownCg | null = null;
let cacheValue: TownCg = emptyTownCg();
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.townCg);
  } catch {
    return null;
  }
}

function notify(): void {
  for (const fn of [...listeners]) {
    try {
      fn();
    } catch {
      // a listener must never break a write
    }
  }
}

/** The CGs seen (plus this session's unsaved ones after a failed save). Stable while nothing changed. */
export function loadTownCg(): TownCg {
  const raw = readRaw();
  if (raw !== cacheRaw || session !== cacheSession) {
    let parsed: unknown = null;
    try {
      parsed = raw == null ? null : JSON.parse(raw);
    } catch {
      parsed = null;
    }
    const stored = parseTownCg(parsed);
    cacheValue = session ? mergeTownCg(session, stored) : stored;
    cacheRaw = raw;
    cacheSession = session;
  }
  return cacheValue;
}

let hooked = false;
function subscribe(fn: () => void): () => void {
  if (!hooked) {
    hooked = true;
    onAppWrite((key) => {
      if (key !== KEYS.townCg && key !== '*') return;
      if (key === '*') {
        session = null;
        cacheRaw = undefined;
      }
      notify();
    });
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === null || e.key === STORAGE_PREFIX + KEYS.townCg) notify();
      });
    } catch {
      // no DOM (tests)
    }
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Live CGs seen; re-renders on every change (this tab, another tab, account sync). */
export function useTownCg(): TownCg {
  return useSyncExternalStore(subscribe, loadTownCg, loadTownCg);
}

/** A CG came up in its scene: written down once (the first time). */
export function markCgSeen(id: string, now: number = Date.now()): void {
  const before = loadTownCg();
  const next = withCgSeen(before, id, now);
  if (next === before) return;
  const saved = saveJSON(KEYS.townCg, next);
  session = saved ? null : next;
  notify();
}
