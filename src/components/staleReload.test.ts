// A tab of an older deploy asks for a lazy chunk a newer deploy removed (owner, 2026-11-29, the FOR SALE lot on the
// site): the app reloads itself once instead of the "couldn't load" card; never offline, never twice in 30 seconds.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  checkChunk,
  chunkCheckOf,
  chunkUrlOf,
  reloadForChunk,
  reloadIfChunkGone,
  shouldReloadForChunk,
  staleByCheck,
  STALE_RELOAD_KEY,
  STALE_RELOAD_WINDOW_MS,
} from './staleReload';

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

  it('a mark that cannot be written: no reload, so the boundary shows its card (not a blank page)', () => {
    const reload = vi.fn();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('window', {
      location: { reload },
      sessionStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error('quota');
        },
      },
    });
    expect(reloadForChunk(true)).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('the failed file named by the error (chunkUrlOf)', () => {
  const base = 'https://example.github.io/english-listening/#/town?at=city';
  it('Chromium / Firefox: the full address in the message', () => {
    const e = new TypeError('Failed to fetch dynamically imported module: https://example.github.io/english-listening/assets/TownRoute-abc123.js');
    expect(chunkUrlOf(e, base)).toBe('https://example.github.io/english-listening/assets/TownRoute-abc123.js');
    const f = new TypeError('error loading dynamically imported module: https://example.github.io/english-listening/assets/vrm-x.js');
    expect(chunkUrlOf(f, base)).toBe('https://example.github.io/english-listening/assets/vrm-x.js');
  });
  it("Vite's CSS preload: a path, resolved against the page", () => {
    const e = new Error('Unable to preload CSS for /english-listening/assets/TownRoute-abc.css');
    expect(chunkUrlOf(e, base)).toBe('https://example.github.io/english-listening/assets/TownRoute-abc.css');
  });
  it('Safari names no file; another origin or a page from disk is never asked', () => {
    expect(chunkUrlOf(new TypeError('Importing a module script failed.'), base)).toBeNull();
    expect(chunkUrlOf(new TypeError('Failed to fetch dynamically imported module: https://other.example/a.js'), base)).toBeNull();
    expect(chunkUrlOf(new TypeError('Failed to fetch dynamically imported module: file:///C:/x/a.js'), 'file:///C:/x/app.html')).toBeNull();
    expect(chunkUrlOf('not an error', base)).toBeNull();
  });
});

describe('asking the server (checkChunk, staleByCheck)', () => {
  const answer = (status: number) => vi.fn(async () => ({ status }) as Response) as unknown as typeof fetch;
  it('404 / 410 = gone; any other answer = still there', () => {
    expect(chunkCheckOf(404)).toBe('gone');
    expect(chunkCheckOf(410)).toBe('gone');
    expect(chunkCheckOf(200)).toBe('present');
    expect(chunkCheckOf(503)).toBe('present');
  });
  it('asks with HEAD, past every cache', async () => {
    const f = answer(404);
    expect(await checkChunk('https://a.test/assets/x.js', f)).toBe('gone');
    expect(f).toHaveBeenCalledWith('https://a.test/assets/x.js', expect.objectContaining({ method: 'HEAD', cache: 'no-store' }));
    expect(await checkChunk('https://a.test/assets/x.js', answer(200))).toBe('present');
  });
  it('no answer (network down) or too slow: failed', async () => {
    const down = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;
    expect(await checkChunk('https://a.test/x.js', down)).toBe('failed');
    const never = vi.fn(() => new Promise<Response>(() => {})) as unknown as typeof fetch;
    expect(await checkChunk('https://a.test/x.js', never, 10)).toBe('failed');
  });
  it('reload only for a file gone, or one whose address is unknown; never for the network', () => {
    expect(staleByCheck('gone')).toBe(true);
    expect(staleByCheck(null)).toBe(true);
    expect(staleByCheck('present')).toBe(false);
    expect(staleByCheck('failed')).toBe(false);
  });
});

describe('reloadIfChunkGone in a page', () => {
  afterEach(() => vi.unstubAllGlobals());
  const page = () => {
    const reload = vi.fn();
    const session = new Map<string, string>();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('window', {
      location: { reload, href: 'https://a.test/app/#/town' },
      sessionStorage: { getItem: (k: string) => session.get(k) ?? null, setItem: (k: string, v: string) => void session.set(k, v) },
    });
    return reload;
  };
  const err = new TypeError('Failed to fetch dynamically imported module: https://a.test/app/assets/TownRoute-1.js');
  const answer = (status: number) => vi.fn(async () => ({ status }) as Response) as unknown as typeof fetch;

  it('the file still on the server (a flaky network): no reload', async () => {
    const reload = page();
    expect(await reloadIfChunkGone(err, answer(200))).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
  it('the check gets no answer: no reload', async () => {
    const reload = page();
    const down = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;
    expect(await reloadIfChunkGone(err, down)).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
  it('the file gone from the new deploy: reloads once', async () => {
    const reload = page();
    expect(await reloadIfChunkGone(err, answer(404))).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(await reloadIfChunkGone(err, answer(404))).toBe(false);
  });
  it('no address in the message (Safari): reloads without asking', async () => {
    const reload = page();
    const f = answer(200);
    expect(await reloadIfChunkGone(new TypeError('Importing a module script failed.'), f)).toBe(true);
    expect(f).not.toHaveBeenCalled();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
