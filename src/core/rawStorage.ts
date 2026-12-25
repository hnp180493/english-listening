// The stored string itself, for a store that keeps its last parse: the string is read and compared on every call, so a
// write by another tab, account sync, a restore or a clear is seen as before; only the same text is not parsed twice.

import { notifyWrite, STORAGE_PREFIX } from './storage';

/** The stored text of a key; null when it is missing or unreadable. */
export function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key);
  } catch {
    return null;
  }
}

/** JSON of a stored text; null when there is none or it is broken (as loadJSON with a null fallback). */
export function parseRaw(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** saveJSON for a text already made. False when the write failed. */
export function saveRaw(key: string, raw: string): boolean {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, raw);
  } catch {
    return false;
  }
  notifyWrite(key);
  return true;
}
