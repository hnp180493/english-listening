// A tab opened on an older deploy asks for a lazy chunk the newer deploy removed (owner, 2026-11-29: the FOR SALE lot
// threw the town into "This page couldn't load" on the site, after a day of deploys): the app reloads itself ONCE, the
// address kept, instead of showing the card; the new index.html names the new chunks (the service worker serves pages
// network-first, and a reload asks the network with `cache: no-cache`). Shown the card all the same when it just
// reloaded for this and failed again (no loop), or when the learner is really offline.
//
// Only a failure that reached a page's boundary (PageBoundary) may reload, never one its caller handles (Vite's
// `vite:preloadError` fires for every failed import(), the avatars' and the dictionaries' too, which fall back on
// purpose: a reload there lost a job run on a flaky network, 2026-12-04). And when the failed file's address is known,
// the server is asked first (HEAD, never cached): only a 404 / 410, the file really gone, reloads; a file still there or
// an unanswered check means the network, and the card says so.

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

/**
 * The address of the file a chunk error names, resolved against `base` (Chromium: "Failed to fetch dynamically imported
 * module: https://…/x.js", Firefox likewise, Vite: "Unable to preload CSS for /assets/x.css"); null when the message
 * names none (Safari) or it is of another origin than `base`.
 */
export function chunkUrlOf(error: unknown, base: string): string | null {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const m = /(?:https?:\/\/|\/)[^\s'"()<>]+?\.(?:m?js|css)(?:\?[^\s'"()<>]*)?(?=$|[\s'"()<>,;])/i.exec(message);
  if (!m) return null;
  try {
    const url = new URL(m[0], base);
    const origin = new URL(base).origin;
    if (origin === 'null' || url.origin !== origin) return null;
    return url.href;
  } catch {
    return null;
  }
}

/** What the server says of a failed chunk: 'gone' (404 / 410), 'present' (any other answer), 'failed' (no answer). */
export type ChunkCheck = 'gone' | 'present' | 'failed';

/** The answer's status read as a ChunkCheck. */
export function chunkCheckOf(status: number): ChunkCheck {
  return status === 404 || status === 410 ? 'gone' : 'present';
}

/** Asks the server (HEAD, not from any cache) whether the chunk at `url` is still there; never longer than `timeoutMs`. */
export async function checkChunk(url: string, fetcher: typeof fetch = fetch, timeoutMs = 4000): Promise<ChunkCheck> {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<ChunkCheck>((resolve) => {
      timer = setTimeout(() => {
        ctrl?.abort();
        resolve('failed');
      }, timeoutMs);
    });
    const asked = fetcher(url, { method: 'HEAD', cache: 'no-store', signal: ctrl?.signal }).then(
      (r) => chunkCheckOf(r.status),
      (): ChunkCheck => 'failed',
    );
    return await Promise.race([asked, timeout]);
  } catch {
    return 'failed';
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Whether a chunk failure a page's boundary caught is a stale deploy worth a reload: the file is known gone, or its
 * address is unknown (`check` null: Safari names none; the page is lost to the card either way). A file still there
 * or a check without an answer is the network: the card, no reload.
 */
export function staleByCheck(check: ChunkCheck | null): boolean {
  return check === null || check === 'gone';
}

/**
 * For a chunk error a page's boundary caught: asks the server when the file's address is known, then reloads (once,
 * see reloadForChunk) when it is a stale deploy. Resolves true when it reloaded; false = show the card.
 */
export async function reloadIfChunkGone(error: unknown, fetcher: typeof fetch = fetch): Promise<boolean> {
  if (!wouldReloadForChunk(true)) return false;
  let url: string | null = null;
  try {
    url = chunkUrlOf(error, window.location.href);
  } catch {
    url = null;
  }
  const check = url ? await checkChunk(url, fetcher) : null;
  if (!staleByCheck(check)) return false;
  return reloadForChunk(true);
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
