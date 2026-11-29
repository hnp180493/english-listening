// A tab opened on an older deploy asks for a lazy chunk the newer deploy removed (owner, 2026-11-29: the FOR SALE lot
// threw the town into "This page couldn't load" on the site, after a day of deploys): the app reloads itself ONCE, the
// address kept, instead of showing the card; the new index.html names the new chunks (the service worker serves pages
// network-first, and a reload asks the network with `cache: no-cache`). Shown the card all the same when it just
// reloaded for this and failed again (no loop), or when the learner is really offline.

/** sessionStorage: when the app last reloaded itself for a stale chunk (ms). */
export const STALE_RELOAD_KEY = 'nna-stale-reload';
/** Not twice within this long. */
export const STALE_RELOAD_WINDOW_MS = 30_000;

/** Whether to reload for this failure: a chunk that failed to load, online, and no such reload just before. */
export function shouldReloadForChunk(o: { chunk: boolean; online: boolean; lastReload: number | null; now: number }): boolean {
  if (!o.chunk || !o.online) return false;
  return o.lastReload === null || o.now - o.lastReload > STALE_RELOAD_WINDOW_MS || o.now < o.lastReload;
}

/** When it last reloaded itself (null: not this session); undefined when session storage is unavailable. */
function lastReload(): number | null | undefined {
  try {
    const v = Number(window.sessionStorage.getItem(STALE_RELOAD_KEY));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return undefined;
  }
}

/** Whether a reload would happen now for a failure that is (`chunk`) or is not a failed chunk. Pure of side effects. */
export function wouldReloadForChunk(chunk: boolean): boolean {
  const online = typeof navigator === 'undefined' || navigator.onLine !== false;
  const last = lastReload();
  // without session storage there is no mark against a loop: never reload by itself then
  if (last === undefined) return false;
  return shouldReloadForChunk({ chunk, online, lastReload: last, now: Date.now() });
}

/** Reload now (the address kept) when wouldReloadForChunk says so; true when it did. */
export function reloadForChunk(chunk: boolean): boolean {
  if (!wouldReloadForChunk(chunk)) return false;
  try {
    window.sessionStorage.setItem(STALE_RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
