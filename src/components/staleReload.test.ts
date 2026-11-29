// A tab of an older deploy asks for a lazy chunk a newer deploy removed (owner, 2026-11-29, the FOR SALE lot on the
// site): the app reloads itself once instead of the "couldn't load" card; never offline, never twice in 30 seconds.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { reloadForChunk, shouldReloadForChunk, STALE_RELOAD_KEY, STALE_RELOAD_WINDOW_MS } from './staleReload';

const now = 1_800_000_000_000;

describe('reload for a stale chunk (shouldReloadForChunk)', () => {
  it('a failed chunk, online, no reload before: reload', () => {
    expect(shouldReloadForChunk({ chunk: true, online: true, lastReload: null, now })).toBe(true);
  });
  it('not for another error, not offline (the card says to connect)', () => {
    expect(shouldReloadForChunk({ chunk: false, online: true, lastReload: null, now })).toBe(false);
    expect(shouldReloadForChunk({ chunk: true, online: false, lastReload: null, now })).toBe(false);
  });
  it('not again within 30 seconds of the last one (the card then: no loop); again after', () => {
    expect(shouldReloadForChunk({ chunk: true, online: true, lastReload: now - 5_000, now })).toBe(false);
    expect(shouldReloadForChunk({ chunk: true, online: true, lastReload: now - STALE_RELOAD_WINDOW_MS - 1, now })).toBe(true);
    // a clock set back: the mark is from the future, it does not hold
    expect(shouldReloadForChunk({ chunk: true, online: true, lastReload: now + 60_000, now })).toBe(true);
  });
});

describe('reloadForChunk in a page', () => {
  afterEach(() => vi.unstubAllGlobals());
  const page = (session: Map<string, string> | null) => {
    const reload = vi.fn();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('window', {
      location: { reload },
      sessionStorage: session
        ? { getItem: (k: string) => session.get(k) ?? null, setItem: (k: string, v: string) => void session.set(k, v) }
        : {
            getItem: () => {
              throw new Error('blocked');
            },
            setItem: () => {
              throw new Error('blocked');
            },
          },
    });
    return reload;
  };

  it('reloads once and marks it; a second failure right after shows the card', () => {
    const session = new Map<string, string>();
    const reload = page(session);
    expect(reloadForChunk(true)).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(session.has(STALE_RELOAD_KEY)).toBe(true);
    expect(reloadForChunk(true)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('without session storage (no mark against a loop): never by itself', () => {
    const reload = page(null);
    expect(reloadForChunk(true)).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
