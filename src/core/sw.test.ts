import { afterEach, describe, expect, it, vi } from 'vitest';
import { compactAudioManifest } from '../../scripts/compactManifest.mjs';

// public/sw.js is a classic worker script, not a module: it is evaluated here in a sandbox with a stub `self`
// and `caches`, and its top-level functions are read from the sandbox.
/* eslint-disable @typescript-eslint/no-explicit-any */
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFile } = await nodeModule('node:fs/promises');
const vm = await nodeModule('node:vm');

const SCOPE = 'https://app.example/';
const MANIFEST_URL = SCOPE + 'audio/manifest.json';
const COMPACT_URL = SCOPE + 'audio/clips.json';
const META = 'nghe-noi-am-audio-meta';
const CLIPS_PREFIX = 'nghe-noi-am-audio-c-';

class MemCache {
  map = new Map<string, Response>();
  fetcher: (url: string) => Promise<Response>;
  constructor(fetcher: (url: string) => Promise<Response> = async () => new Response('')) {
    this.fetcher = fetcher;
  }
  /** Like the real Cache: a URL or a request (keyed by its URL). */
  async match(req: string | { url: string }): Promise<Response | undefined> {
    const r = this.map.get(typeof req === 'string' ? req : req.url);
    return r ? r.clone() : undefined;
  }
  /** Like Cache.put: an existing entry is replaced and moves to the end of keys(). */
  async put(req: string | { url: string }, res: Response): Promise<void> {
    const url = typeof req === 'string' ? req : req.url;
    this.map.delete(url);
    this.map.set(url, res);
  }
  async keys(): Promise<{ url: string }[]> {
    return [...this.map.keys()].map((url) => ({ url }));
  }
  async add(url: string): Promise<void> {
    const res = await this.fetcher(url);
    if (!res.ok) throw new Error('add failed');
    await this.put(url, res);
  }
  async delete(r: { url: string }): Promise<boolean> {
    return this.map.delete(r.url);
  }
}

async function loadSw(fetchImpl: (url: string) => Promise<Response>, build?: { id: string; assets: string[]; lazy?: string[] }, shared?: Map<string, MemCache>) {
  let src: string = await readFile(new URL('../../public/sw.js', import.meta.url), 'utf8');
  // a stamped build (what vite.config.ts writes into the copy in dist/)
  if (build) src = src.replace("const BUILD = { id: '', assets: [], lazy: [] };", () => 'const BUILD = ' + JSON.stringify(build) + ';');
  // (`shared`: the caches an earlier worker left, for a deploy after a deploy)
  const stores = shared ?? new Map<string, MemCache>();
  const handlers: Record<string, (e: any) => void> = {};
  const ctx: any = {
    self: {
      registration: { scope: SCOPE },
      location: { origin: new URL(SCOPE).origin },
      clients: { claim: async () => undefined },
      skipWaiting: async () => undefined,
      addEventListener: (t: string, fn: any) => (handlers[t] = fn),
    },
    caches: {
      open: async (name: string) => {
        if (!stores.has(name)) stores.set(name, new MemCache(fetchImpl));
        return stores.get(name);
      },
      keys: async () => [...stores.keys()],
      match: async (url: string) => {
        for (const c of stores.values()) {
          const r = await c.match(url);
          if (r) return r;
        }
        return undefined;
      },
      delete: async (name: string) => stores.delete(name),
    },
    fetch: (input: any) => fetchImpl(typeof input === 'string' ? input : input.url),
    // through globalThis at call time, so vi.useFakeTimers() applies inside the sandbox too
    setTimeout: (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => globalThis.clearTimeout(id),
    URL,
    Response,
    Headers,
    Blob,
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  /** Runs the worker's fetch handler for a GET; resolves with what it answered (undefined = not handled). */
  const dispatch = async (url: string, headers: Record<string, string> = {}, { wait = true, mode = 'no-cors' } = {}): Promise<Response | undefined> => {
    let answer: Promise<Response> | undefined;
    const waits: Promise<unknown>[] = [];
    handlers.fetch({
      request: { url, method: 'GET', mode, headers: new Headers(headers) },
      respondWith: (p: Promise<Response>) => (answer = p),
      waitUntil: (p: Promise<unknown>) => waits.push(p),
    });
    const res = answer ? await answer : undefined;
    if (wait) await Promise.all(waits);
    return res;
  };
  const install = async () => {
    const waits: Promise<unknown>[] = [];
    handlers.install({ waitUntil: (p: Promise<unknown>) => waits.push(p) });
    await Promise.all(waits);
  };
  const activate = async () => {
    const waits: Promise<unknown>[] = [];
    handlers.activate({ waitUntil: (p: Promise<unknown>) => waits.push(p) });
    await Promise.all(waits);
  };
  /** The clip caches (one per manifest generation). */
  const clipStores = () => [...stores.entries()].filter(([k]) => k.startsWith(CLIPS_PREFIX));
  return { ctx, stores, dispatch, install, activate, clipStores };
}

const bytes = (n: number) => Uint8Array.from({ length: n }, (_, i) => i % 251);
const clipResponse = () => new Response(bytes(1000), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
// Node's fetch Response has type 'default'; the worker stores only same-origin ('basic') answers.
const basic = (r: Response) => Object.defineProperty(r, 'type', { value: 'basic' });
const manifestResponse = (body: unknown) => basic(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));

afterEach(() => {
  vi.useRealTimers();
});

describe('service worker: the static lesson pages', () => {
  const PAGE = SCOPE + 'bai-hoc/noi-am/';
  const html = (s: string) => basic(new Response(s, { status: 200, headers: { 'Content-Type': 'text/html' } }));
  const nav = { mode: 'navigate' };

  it('come from the network, then from their own copy when offline; the app is never put in their place', async () => {
    let online = true;
    const sw = await loadSw(async (url) => {
      if (!online) throw new Error('offline');
      return html(url === SCOPE ? 'app' : 'page ' + url);
    });
    expect(await (await sw.dispatch(SCOPE, {}, nav))!.text()).toBe('app');
    expect(await (await sw.dispatch(PAGE, {}, nav))!.text()).toBe('page ' + PAGE);
    online = false;
    expect(await (await sw.dispatch(PAGE + '?fbclid=1', {}, nav))!.text()).toBe('page ' + PAGE);
    const never = (await sw.dispatch(SCOPE + 'bai-hoc/nuot-am/', {}, nav))!;
    expect(never.status).toBe(503);
    expect(await never.text()).toContain('ngoại tuyến');
    // the app itself still opens offline, and reading a page did not replace its shell
    expect(await (await sw.dispatch(SCOPE + '?utm=1', {}, nav))!.text()).toBe('app');
  });

  it('a missing page is passed on as it is, and not kept', async () => {
    const sw = await loadSw(async () => basic(new Response('no such page', { status: 404 })));
    expect((await sw.dispatch(PAGE, {}, nav))!.status).toBe(404);
    expect([...sw.stores.values()].some((c) => [...c.map.keys()].includes(PAGE))).toBe(false);
  });
});

describe('service worker: shipped clips', () => {
  it('parseRange reads one bytes range, clamps the end, and refuses what cannot be served', async () => {
    const { ctx } = await loadSw(async () => new Response(''));
    const p = ctx.parseRange;
    expect(p('bytes=0-', 1000)).toEqual({ start: 0, end: 999 });
    expect(p('bytes=0-1', 1000)).toEqual({ start: 0, end: 1 });
    expect(p('bytes=500-5000', 1000)).toEqual({ start: 500, end: 999 });
    expect(p('bytes=-100', 1000)).toEqual({ start: 900, end: 999 });
    expect(p('bytes=1000-', 1000)).toBe('unsatisfiable');
    expect(p('bytes=5-2', 1000)).toBe('unsatisfiable');
    expect(p('bytes=0-1,5-9', 1000)).toBeNull(); // multi-range: the whole file
    expect(p('items=0-1', 1000)).toBeNull();
  });

  it('answers a Range request with a 206 cut from the whole file, first fetched and then cached', async () => {
    let fetches = 0;
    const seen: string[] = [];
    const { dispatch, clipStores } = await loadSw(async (url) => {
      fetches++;
      seen.push(url);
      return basic(clipResponse());
    });
    const url = SCOPE + 'audio/abc123.mp3';
    // Safari's first probe
    let res = (await dispatch(url, { range: 'bytes=0-1' }))!;
    expect(res.status).toBe(206);
    expect(res.headers.get('Content-Range')).toBe('bytes 0-1/1000');
    expect(res.headers.get('Content-Length')).toBe('2');
    expect([...new Uint8Array(await res.arrayBuffer())]).toEqual([0, 1]);
    // stored whole (200), so the next ranges come from the cache
    expect(clipStores()).toHaveLength(1);
    const stored = await clipStores()[0][1].match(url);
    expect(stored?.status).toBe(200);
    res = (await dispatch(url, { range: 'bytes=990-' }))!;
    expect(res.status).toBe(206);
    expect(res.headers.get('Content-Range')).toBe('bytes 990-999/1000');
    expect(new Uint8Array(await res.arrayBuffer()).length).toBe(10);
    // no Range header: the whole stored 200
    res = (await dispatch(url))!;
    expect(res.status).toBe(200);
    expect((await res.arrayBuffer()).byteLength).toBe(1000);
    res = (await dispatch(url, { range: 'bytes=2000-' }))!;
    expect(res.status).toBe(416);
    expect(fetches).toBe(1);
    expect(seen).toEqual([url]);
  });

  it('keeps audio/manifest.json in its own cache (survives deploys) and serves it offline', async () => {
    let online = true;
    const { stores, dispatch } = await loadSw(async () => {
      if (!online) throw new TypeError('offline');
      return manifestResponse({ clips: {} });
    });
    expect((await dispatch(MANIFEST_URL))!.status).toBe(200);
    expect(await stores.get(META)!.match(MANIFEST_URL)).toBeDefined();
    online = false;
    const res = (await dispatch(MANIFEST_URL))!;
    expect(await res.text()).toBe('{"clips":{}}');
  });

  it('a stalled network: the cached manifest answers after AUDIO_MANIFEST_NETWORK_TIMEOUT_MS, and the late copy still lands in the cache', async () => {
    let stalled: ((r: Response) => void) | null = null;
    let first = true;
    const { stores, dispatch } = await loadSw(() => {
      if (first) {
        first = false;
        return Promise.resolve(manifestResponse({ generatedAt: 'old', clips: {} }));
      }
      return new Promise<Response>((r) => (stalled = r));
    });
    await dispatch(MANIFEST_URL);
    vi.useFakeTimers();
    const p = dispatch(MANIFEST_URL, {}, { wait: false });
    let answered: Response | undefined;
    void p.then((r) => (answered = r));
    await vi.advanceTimersByTimeAsync(3000 - 100);
    expect(answered).toBeUndefined(); // network first
    await vi.advanceTimersByTimeAsync(200);
    expect(answered).toBeDefined();
    expect(answered!.headers.get('X-NNA-Manifest')).toBe('cached'); // the app asks again later
    expect(JSON.parse(await answered!.text()).generatedAt).toBe('old');
    stalled!(manifestResponse({ generatedAt: 'new', clips: {} }));
    await vi.advanceTimersByTimeAsync(0);
    vi.useRealTimers();
    await new Promise((r) => setTimeout(r, 0));
    expect(JSON.parse(await (await stores.get(META)!.match(MANIFEST_URL))!.text()).generatedAt).toBe('new');
  });

  it('a server error on the manifest gets the cached copy; with no cached copy it waits for the network', async () => {
    let status = 200;
    const { dispatch } = await loadSw(async () => (status === 200 ? manifestResponse({ clips: { k: 'k.mp3' } }) : basic(new Response('', { status }))));
    status = 503;
    expect((await dispatch(MANIFEST_URL))!.status).toBe(503); // nothing cached yet: the network's answer
    status = 200;
    await dispatch(MANIFEST_URL);
    status = 503;
    const res = (await dispatch(MANIFEST_URL))!;
    expect(res.status).toBe(200);
    expect(JSON.parse(await res.text()).clips.k).toBe('k.mp3');
  });

  it("the clip cache follows the manifest's generatedAt: regenerated clips under the same key are fetched again", async () => {
    let gen = 'gen1';
    let clipFetches = 0;
    const { dispatch, clipStores, stores } = await loadSw(async (url) => {
      if (url.endsWith('manifest.json')) return manifestResponse({ generatedAt: gen, styleVersion: 3, clips: {} });
      clipFetches++;
      return basic(clipResponse());
    });
    const clip = SCOPE + 'audio/same-key.mp3';
    await dispatch(MANIFEST_URL);
    await dispatch(clip);
    await dispatch(clip);
    expect(clipFetches).toBe(1);
    expect(clipStores().map(([k]) => k)).toEqual([CLIPS_PREFIX + 'gen1']);
    gen = '2026-11-08T10:00:00.000Z';
    await dispatch(MANIFEST_URL);
    expect(clipStores()).toEqual([]); // the older cache is dropped
    await dispatch(clip);
    expect(clipFetches).toBe(2);
    expect(clipStores().map(([k]) => k)).toEqual([CLIPS_PREFIX + '20261108T100000000Z']);
    // the worker restarts (memory lost): it still knows the current clip cache
    expect(await (await stores.get(META)!.match(SCOPE + 'audio/__clip-cache-name'))!.text()).toBe(CLIPS_PREFIX + '20261108T100000000Z');
  });

  it('a new manifest keeps the clips whose entry did not change; a remade clip (new duration) is fetched again', async () => {
    let manifest: unknown = { generatedAt: 'g1', clips: { k1: { f: 'a.mp3', d: 1000, src: 'town', v: 'Puck' }, k2: { f: 'b.mp3', d: 2000 }, k3: 'c.mp3' } };
    const fetched: string[] = [];
    const { dispatch, clipStores } = await loadSw(async (url) => {
      if (url.endsWith('manifest.json')) return manifestResponse(manifest);
      fetched.push(url.slice(url.lastIndexOf('/') + 1));
      return basic(clipResponse());
    });
    await dispatch(MANIFEST_URL);
    for (const f of ['a.mp3', 'b.mp3', 'c.mp3', 'gone.mp3']) await dispatch(SCOPE + 'audio/' + f);
    expect(fetched).toEqual(['a.mp3', 'b.mp3', 'c.mp3', 'gone.mp3']);
    // a push: b was remade (new duration), a moved to another first source (same clip), gone left the manifest
    manifest = { generatedAt: 'g2', clips: { k1: { f: 'a.mp3', d: 1000, src: 'city', v: 'Puck' }, k2: { f: 'b.mp3', d: 2100 }, k3: 'c.mp3' } };
    await dispatch(MANIFEST_URL);
    expect(clipStores().map(([k]) => k)).toEqual([CLIPS_PREFIX + 'g2']);
    expect([...clipStores()[0][1].map.keys()]).toEqual([SCOPE + 'audio/a.mp3', SCOPE + 'audio/c.mp3']);
    fetched.length = 0;
    for (const f of ['a.mp3', 'b.mp3', 'c.mp3']) expect((await dispatch(SCOPE + 'audio/' + f))!.status).toBe(200);
    expect(fetched).toEqual(['b.mp3']);
  });

  it('two requests for a clip on its way share one network fetch (the next lines fetched ahead, then played)', async () => {
    let fetches = 0;
    let arrive!: () => void;
    const { dispatch } = await loadSw(
      (url) =>
        new Promise<Response>((r) => {
          fetches++;
          arrive = () => r(basic(clipResponse()));
          void url;
        }),
    );
    const url = SCOPE + 'audio/slow.mp3';
    const warm = dispatch(url);
    const play = dispatch(url, { range: 'bytes=0-' });
    await new Promise((r) => setTimeout(r, 0));
    expect(fetches).toBe(1);
    arrive();
    const [a, b] = await Promise.all([warm, play]);
    expect(a!.status).toBe(200);
    expect((await a!.arrayBuffer()).byteLength).toBe(1000);
    expect(b!.status).toBe(206);
    expect(new Uint8Array(await b!.arrayBuffer()).length).toBe(1000);
    // stored: the next request is the cache's
    expect((await dispatch(url))!.status).toBe(200);
    expect(fetches).toBe(1);
  });

  it('audioCacheNameFor: generatedAt, else styleVersion / version, sanitized', async () => {
    const { ctx } = await loadSw(async () => new Response(''));
    expect(ctx.audioCacheNameFor({ generatedAt: '2026-11-07T01:02:03Z', styleVersion: 3 })).toBe(CLIPS_PREFIX + '20261107T010203Z');
    expect(ctx.audioCacheNameFor({ styleVersion: 3 })).toBe(CLIPS_PREFIX + '3');
    expect(ctx.audioCacheNameFor({ version: '../x' })).toBe(CLIPS_PREFIX + 'x');
    expect(ctx.audioCacheNameFor(null)).toBe(CLIPS_PREFIX + 'none');
  });

  it('the least recently played clip is dropped first; the manifest never counts', async () => {
    const { ctx, dispatch, clipStores } = await loadSw(async () => basic(clipResponse()));
    const cache = await ctx.currentAudioCache();
    await cache.put(MANIFEST_URL, new Response('{}'));
    for (let i = 0; i < 400; i++) await cache.put(`${SCOPE}audio/c${i}.mp3`, new Response('x'));
    // c0 is played again (from the cache): it becomes the most recent
    expect((await dispatch(`${SCOPE}audio/c0.mp3`))!.status).toBe(200);
    // a new clip is fetched: one has to go, and it is c1, not c0
    await dispatch(`${SCOPE}audio/new.mp3`);
    const keys = [...clipStores()[0][1].map.keys()];
    expect(keys.filter((k) => k.endsWith('.mp3')).length).toBe(400);
    expect(keys).toContain(`${SCOPE}audio/c0.mp3`);
    expect(keys).not.toContain(`${SCOPE}audio/c1.mp3`);
    expect(keys).toContain(`${SCOPE}audio/new.mp3`);
    expect(keys).toContain(MANIFEST_URL);
  });

  it('activate moves the clips and manifest of the old single audio cache into the new caches', async () => {
    const { ctx, stores, activate, clipStores } = await loadSw(async () => new Response(''));
    const legacy = await ctx.caches.open('nghe-noi-am-audio-v1');
    await legacy.put(MANIFEST_URL, new Response(JSON.stringify({ generatedAt: 'g7', clips: {} })));
    await legacy.put(`${SCOPE}audio/a.mp3`, new Response('a'));
    await legacy.put(`${SCOPE}audio/b.mp3`, new Response('b'));
    const old = await ctx.caches.open('nghe-noi-am-v1.3.0');
    await old.put(SCOPE, new Response('shell'));
    await activate();
    expect(stores.has('nghe-noi-am-audio-v1')).toBe(false);
    // an old deploy's cache: kept the first time the deploys are recorded (their order unknown), dropped after
    expect(stores.has('nghe-noi-am-v1.3.0')).toBe(true);
    expect(await stores.get(META)!.match(MANIFEST_URL)).toBeDefined();
    expect(clipStores().map(([k]) => k)).toEqual([CLIPS_PREFIX + 'g7']);
    expect([...clipStores()[0][1].map.keys()]).toEqual([`${SCOPE}audio/a.mp3`, `${SCOPE}audio/b.mp3`]);
  });
});

describe('service worker: the short manifest (audio/clips.json)', () => {
  const full = (generatedAt: string, d: Record<string, number>) => ({
    version: 1,
    styleVersion: 3,
    generatedAt,
    clips: Object.fromEntries(Object.entries(d).map(([k, ms]) => [k, { f: k + '.mp3', d: ms, src: 'town', v: 'Puck' }])),
  });
  const clip = (k: string, d: number) => SCOPE + 'audio/' + k + '.mp3?v=' + d;
  /** The site of a deploy: both manifests of `now.m` (etag when given), every clip; counts what was asked. */
  function site(m: ReturnType<typeof full>) {
    const now = { m, online: true, etag: '', compact: true };
    const asked: string[] = [];
    const fetchImpl = async (url: string) => {
      if (!now.online) throw new TypeError('offline');
      asked.push(url.slice(SCOPE.length));
      if (url === COMPACT_URL && !now.compact) return basic(new Response('', { status: 404 }));
      if (url !== COMPACT_URL && url !== MANIFEST_URL) return basic(clipResponse());
      const res = manifestResponse(url === COMPACT_URL ? compactAudioManifest(now.m) : now.m);
      if (now.etag) res.headers.set('ETag', now.etag);
      return res;
    };
    return { now, asked, fetchImpl };
  }

  it('the update: the first clips.json carries over the clips kept under the old manifest.json', async () => {
    const shared = new Map<string, MemCache>();
    const s = site(full('g1', { a: 1000, b: 2000 }));
    const before = await loadSw(s.fetchImpl, undefined, shared);
    await before.dispatch(MANIFEST_URL);
    await before.dispatch(clip('a', 1000));
    await before.dispatch(clip('b', 2000));
    // the new worker; the new deploy also made b again
    s.now.m = full('g2', { a: 1000, b: 2100, c: 500 });
    const sw = await loadSw(s.fetchImpl, undefined, shared);
    expect((await (await sw.dispatch(COMPACT_URL))!.json()).k).toBe('a b c');
    expect(sw.clipStores().map(([k]) => k)).toEqual([CLIPS_PREFIX + 'g2']);
    expect([...sw.clipStores()[0][1].map.keys()]).toEqual([clip('a', 1000)]);
    // and from one clips.json to the next, a worker restart between
    s.now.m = full('g3', { a: 1000, c: 500 });
    const later = await loadSw(s.fetchImpl, undefined, shared);
    await later.dispatch(COMPACT_URL);
    expect(later.clipStores().map(([k, c]) => [k, [...c.map.keys()]])).toEqual([[CLIPS_PREFIX + 'g3', [clip('a', 1000)]]]);
  });

  it('offline right after the update: the kept manifest.json answers for clips.json, marked, and its clips play', async () => {
    const shared = new Map<string, MemCache>();
    const s = site(full('g1', { a: 1000 }));
    const before = await loadSw(s.fetchImpl, undefined, shared);
    await before.dispatch(MANIFEST_URL);
    await before.dispatch(clip('a', 1000));
    s.now.online = false;
    const sw = await loadSw(s.fetchImpl, undefined, shared);
    const res = (await sw.dispatch(COMPACT_URL))!;
    expect(res.headers.get('X-NNA-Manifest')).toBe('cached');
    expect((await res.json()).clips.a.f).toBe('a.mp3');
    expect((await sw.dispatch(clip('a', 1000)))!.status).toBe(200);
  });

  it('an old tab offline is never given the short form', async () => {
    const s = site(full('g1', { a: 1000 }));
    const sw = await loadSw(s.fetchImpl);
    await sw.dispatch(COMPACT_URL);
    s.now.online = false;
    await expect(sw.dispatch(MANIFEST_URL)).rejects.toThrow('offline');
    expect((await (await sw.dispatch(COMPACT_URL))!.json()).k).toBe('a');
  });

  it('both files name the same clip cache: tabs of two deploys do not empty it for each other', async () => {
    const s = site(full('g1', { a: 1000 }));
    const sw = await loadSw(s.fetchImpl);
    await sw.dispatch(COMPACT_URL);
    await sw.dispatch(clip('a', 1000));
    await sw.dispatch(MANIFEST_URL);
    await sw.dispatch(COMPACT_URL);
    expect(sw.clipStores().map(([k, c]) => [k, c.map.size])).toEqual([[CLIPS_PREFIX + 'g1', 1]]);
    // the old tab brings the new manifest first: the clip is compared with the copy its cache was named after
    s.now.m = full('g2', { a: 1000 });
    await sw.dispatch(MANIFEST_URL);
    expect(sw.clipStores().map(([k, c]) => [k, c.map.size])).toEqual([[CLIPS_PREFIX + 'g2', 1]]);
    s.now.m = full('g3', { a: 1000 });
    await sw.dispatch(COMPACT_URL); // its own kept copy is g1, manifest.json's is g2
    expect(sw.clipStores().map(([k, c]) => [k, c.map.size])).toEqual([[CLIPS_PREFIX + 'g3', 1]]);
  });

  it('a missing clips.json is passed on as a 404, so the app asks for manifest.json', async () => {
    const s = site(full('g1', { a: 1000 }));
    const sw = await loadSw(s.fetchImpl);
    await sw.dispatch(MANIFEST_URL);
    s.now.compact = false;
    expect((await sw.dispatch(COMPACT_URL))!.status).toBe(404);
  });

  it('the same ETag: neither stored nor read again; another ETag, or no clip cache name yet: all of it', async () => {
    const s = site(full('g1', { a: 1000 }));
    s.now.etag = 'W/"1"';
    const sw = await loadSw(s.fetchImpl);
    await sw.dispatch(COMPACT_URL);
    const meta = sw.stores.get(META)!;
    const put = vi.spyOn(meta, 'put');
    expect((await (await sw.dispatch(COMPACT_URL))!.json()).k).toBe('a'); // the page still gets its answer
    expect(put).not.toHaveBeenCalled();
    // the name was lost (cut short): done again though the file is the same
    await meta.delete({ url: SCOPE + 'audio/__clip-cache-name' });
    await sw.dispatch(COMPACT_URL);
    expect(put).toHaveBeenCalledTimes(2);
    s.now.etag = 'W/"2"';
    s.now.m = full('g2', { a: 1000 });
    await sw.dispatch(COMPACT_URL);
    expect(await (await meta.match(SCOPE + 'audio/__clip-cache-name'))!.text()).toBe(CLIPS_PREFIX + 'g2');
  });

  it('a new manifest whose adoption was cut short is adopted at the next load, its clips carried over', async () => {
    const shared = new Map<string, MemCache>();
    const s = site(full('g1', { a: 1000 }));
    s.now.etag = 'W/"1"';
    const sw = await loadSw(s.fetchImpl, undefined, shared);
    await sw.dispatch(COMPACT_URL);
    await sw.dispatch(clip('a', 1000));
    s.now.etag = 'W/"2"';
    s.now.m = full('g2', { a: 1000 });
    const put = vi.spyOn(shared.get(META)!, 'put').mockRejectedValueOnce(new Error('worker stopped'));
    await sw.dispatch(COMPACT_URL);
    put.mockRestore();
    expect((await (await shared.get(META)!.match(COMPACT_URL))!.json()).generatedAt).toBe('g1');
    const next = await loadSw(s.fetchImpl, undefined, shared);
    await next.dispatch(COMPACT_URL);
    expect(next.clipStores().map(([k, c]) => [k, c.map.size])).toEqual([[CLIPS_PREFIX + 'g2', 1]]);
  });
});

describe('service worker: build assets', () => {
  const BUILD = { id: 'b2', assets: ['assets/index-N.js', 'assets/town-N.js'], lazy: ['assets/three-N.js'] };
  const ok = (body: string) => basic(new Response(body, { status: 200, headers: { 'Content-Type': 'text/plain' } }));
  const shell = () => basic(new Response('<script type="module" src="/assets/index-N.js"></script>', { status: 200, headers: { 'Content-Type': 'text/html' } }));

  it('install precaches every chunk but three.js; a file an older deploy stored is copied, not downloaded', async () => {
    const fetched: string[] = [];
    const { ctx, stores, install } = await loadSw(async (url) => {
      fetched.push(url);
      return url === SCOPE ? shell() : ok(url);
    }, BUILD);
    const older = await ctx.caches.open('nghe-noi-am-v1.5.0-b1');
    await older.put(`${SCOPE}assets/town-N.js`, ok('old copy'));
    await install();
    const cache = [...stores.entries()].find(([k]) => k.endsWith('-b2'))![1];
    const keys = [...cache.map.keys()];
    expect(keys).toContain(`${SCOPE}assets/index-N.js`);
    expect(keys).toContain(`${SCOPE}assets/town-N.js`);
    expect(keys).not.toContain(`${SCOPE}assets/three-N.js`);
    expect(fetched).not.toContain(`${SCOPE}assets/three-N.js`);
    expect(fetched).not.toContain(`${SCOPE}assets/town-N.js`);
    expect(fetched).toContain(`${SCOPE}assets/index-N.js`);
  });

  it('three.js comes along from an older deploy that cached it (no download), and pruning keeps it', async () => {
    const fetched: string[] = [];
    const { ctx, stores, install } = await loadSw(async (url) => {
      fetched.push(url);
      return url === SCOPE ? shell() : ok(url);
    }, BUILD);
    const older = await ctx.caches.open('nghe-noi-am-v1.6.0-b1');
    await older.put(`${SCOPE}assets/three-N.js`, ok('three'));
    await install();
    const cache = [...stores.entries()].find(([k]) => k.endsWith('-b2'))![1];
    expect([...cache.map.keys()]).toContain(`${SCOPE}assets/three-N.js`);
    expect(fetched).not.toContain(`${SCOPE}assets/three-N.js`);
  });

  it("activate drops the town's old picture cache, keeps the clips, and (first record) the older deploy's cache", async () => {
    const { stores, activate } = await loadSw(async (url) => ok(url), BUILD);
    stores.set('nghe-noi-am-art', new MemCache());
    stores.set('nghe-noi-am-v1.5.0-b1', new MemCache());
    stores.set(CLIPS_PREFIX + 'g7', new MemCache());
    await activate();
    expect(stores.has('nghe-noi-am-art')).toBe(false);
    expect(stores.has('nghe-noi-am-v1.5.0-b1')).toBe(true);
    expect(stores.has(CLIPS_PREFIX + 'g7')).toBe(true);
  });

  // Owner, 2026-11-29: "This page couldn't load" on Ôn tập's Start after a deploy: the new worker had dropped the
  // previous deploy's cache, and the tab still running that deploy asked for its lazy chunks (gone from the server).
  it('deploy after deploy: the one just before is kept (a tab still running it finds its chunks), older ones dropped', async () => {
    const shared = new Map<string, MemCache>();
    const gone = async (url: string) => (url.includes('-A.js') ? new Response('', { status: 404 }) : ok(url));
    const a = await loadSw(async (url) => ok(url), { id: 'bA', assets: ['assets/review-A.js'] }, shared);
    await a.install();
    await a.activate();
    const b = await loadSw(gone, { id: 'bB', assets: ['assets/review-B.js'] }, shared);
    await b.install();
    await b.activate();
    const names = () => [...shared.keys()].filter((k) => /-b[ABC]$/.test(k));
    expect(names().sort()).toEqual(['nghe-noi-am-v1.11.0-bA', 'nghe-noi-am-v1.11.0-bB']);
    // the old tab's lazy chunk: the server has it no more, the kept cache answers
    const res = await b.dispatch(`${SCOPE}assets/review-A.js`);
    expect(res?.status).toBe(200);
    const c = await loadSw(gone, { id: 'bC', assets: ['assets/review-C.js'] }, shared);
    await c.install();
    await c.activate();
    expect(names().sort()).toEqual(['nghe-noi-am-v1.11.0-bB', 'nghe-noi-am-v1.11.0-bC']);
  });
});
