// The reading half of ./store: the town's stored progress and this session's copy of it, nothing else. Home, Chép chính
// tả and Tiến độ read the progress from here: ./store brings every story of the town and Westbay with it, about 800 kB
// to download before the first screen (src/entryGraph.test.ts keeps it so). Do not import content here.

import { KEYS, STORAGE_PREFIX } from '../storage';
import { emptyTownProgress, mergeTownProgress, parseTownProgress, type TownProgress } from './progress';

/** Set only while the last save failed (blocked or full storage): this session's progress lives here. */
let session: TownProgress | null = null;
let cacheRaw: string | null | undefined;
let cacheSession: TownProgress | null = null;
let cacheValue: TownProgress = emptyTownProgress();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.town);
  } catch {
    return null;
  }
}

/**
 * The progress now in storage (plus this session's unsaved changes after a failed save). Stable identity while
 * nothing changed: safe as a useSyncExternalStore snapshot.
 */
export function loadTownProgress(): TownProgress {
  const raw = readRaw();
  if (raw !== cacheRaw || session !== cacheSession) {
    let parsed: unknown = null;
    try {
      parsed = raw == null ? null : JSON.parse(raw);
    } catch {
      parsed = null;
    }
    const stored = parseTownProgress(parsed);
    // another tab may have saved since the failed write: what it has is kept (same rule as the sync merge)
    cacheValue = session ? mergeTownProgress(session, stored) : stored;
    cacheRaw = raw;
    cacheSession = session;
  }
  return cacheValue;
}

/** For ./store only: what a failed save left to this session, null after a save that worked. */
export function keepTownSession(progress: TownProgress | null): void {
  session = progress;
}

/** For ./store only: the next read parses what is stored again. */
export function forgetTownCache(): void {
  cacheRaw = undefined;
}
