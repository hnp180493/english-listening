// Read access to the stored dictation progress (KEYS.dictation). The maths is in progress.ts, which stays pure.

import { KEYS, STORAGE_PREFIX } from '../storage';
import { sanitizeProgress, type ProgressMap } from './progress';

/** Stored dictation progress (empty when missing or unreadable). */
export function loadProgress(): ProgressMap {
  return loadProgressOr({});
}

/**
 * Stored dictation progress, read fresh so a write builds on what another tab (or a backup restore / wipe)
 * left there. Falls back to `fallback` only when storage itself cannot be read.
 */
export function loadProgressOr(fallback: ProgressMap): ProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + KEYS.dictation);
    return raw == null ? {} : sanitizeProgress(JSON.parse(raw));
  } catch {
    return fallback;
  }
}
