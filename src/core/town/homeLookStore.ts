// IO of how the learner arranged their house (./homeLook.ts; the synced key `town-home`): read it, keep it, follow it
// live (this tab, another tab, account sync). Buying a wall or a floor goes through the town's xu store like any thing
// for the house (./homeStore buyHomeItem: town-progress `bought`).

import { useSyncExternalStore } from 'react';
import { KEYS, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { emptyTownHome, mergeTownHome, parseTownHome, type TownHome } from './homeLook';

const listeners = new Set<() => void>();

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.townHome);
  } catch {
    return null;
  }
}
let cacheRaw: string | null | undefined;
let cacheValue: TownHome = emptyTownHome();
/** A change this session could not save (storage full): still shown, merged over what is stored. */
let session: TownHome | null = null;
let cacheSession: TownHome | null = null;

function notify(): void {
  for (const fn of [...listeners]) {
    try {
      fn();
    } catch {
      // a listener must never break a write
    }
  }
}

/** The stored arrangement (empty: the house as built). Stable while nothing changed. */
export function loadTownHome(): TownHome {
  const raw = readStored();
  if (raw !== cacheRaw || session !== cacheSession) {
    let parsed: unknown = null;
    try {
      parsed = raw == null ? null : JSON.parse(raw);
    } catch {
      parsed = null;
    }
    const stored = parseTownHome(parsed);
    cacheValue = session ? mergeTownHome(session, stored) : stored;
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
      if (key !== KEYS.townHome && key !== '*') return;
      if (key === '*') {
        session = null;
        cacheRaw = undefined;
      }
      notify();
    });
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === null || e.key === STORAGE_PREFIX + KEYS.townHome) notify();
      });
    } catch {
      // no DOM (tests)
    }
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Keep a new arrangement (the whole value: it carries its own change time). */
export function saveTownHome(next: TownHome): boolean {
  const saved = saveJSON(KEYS.townHome, next);
  session = saved ? null : next;
  notify();
  return saved;
}

/** Live arrangement; re-renders on every change. */
export function useTownHome(): TownHome {
  return useSyncExternalStore(subscribe, loadTownHome, loadTownHome);
}
