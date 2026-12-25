import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  _resetAudioManifestForTests,
  AUDIO_COMPACT_URL,
  AUDIO_MANIFEST_URL,
  clipEngine,
  clipFileFor,
  clipsDisabled,
  clipUrl,
  loadAudioManifest,
  manifestClipsFrom,
  CLIPS_RETRY_MS,
  hasShippedClip,
  MANIFEST_RETRY_MS,
  MANIFEST_TIMEOUT_MS,
  manifestUnavailable,
  parseAudioManifest,
  peekAudioManifest,
  preloadAudioManifest,
  MANIFEST_REFRESH_MS,
  reportClipFailure,
  reportClipSlow,
  reportClipSuccess,
  SLOW_DISABLE_AFTER,
  STATIC_DISABLE_AFTER,
  type LoadNote,
} from './audioManifest';
import { compactAudioManifest } from '../../scripts/compactManifest.mjs';

afterEach(() => {
  _resetAudioManifestForTests();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('parseAudioManifest', () => {
  it('reads the shapes the generator may write', () => {
    const want = new Map([
      ['k1', 'k1.mp3'],
      ['k2', 'k2.mp3'],
    ]);
    expect(parseAudioManifest({ clips: { k1: 'k1.mp3', k2: { f: 'k2.mp3', mode: 'careful', text: 'x' } } })).toEqual(want);
    expect(parseAudioManifest({ version: 1, clips: [{ key: 'k1', f: 'k1.mp3' }, { k: 'k2', file: 'audio/k2.mp3' }] })).toEqual(want);
    expect(parseAudioManifest({ k1: 'k1.mp3', k2: { path: 'k2.mp3' } })).toEqual(want);
  });

  it('skips unsafe or broken entries; non-manifests are empty', () => {
    const m = parseAudioManifest({ clips: { a: '../secret.mp3', b: 'https://x.test/b.mp3', c: 'c.exe', 'd/e': 'd.mp3', f: 42, ok: 'ok.mp3' } });
    expect([...m]).toEqual([['ok', 'ok.mp3']]);
    for (const bad of [null, undefined, 'x', 3, [], { clips: 'nope' }]) expect(parseAudioManifest(bad).size).toBe(0);
  });

  it("knows the clips made with Kokoro (eng: 'kokoro'); every other clip is Gemini", () => {
    const m = parseAudioManifest({
      clips: { k1: { f: 'k1.mp3', v: 'Puck', eng: 'kokoro' }, k2: { f: 'k2.mp3', v: 'Puck' }, k3: 'k3.mp3', k4: { f: 'k4.mp3', eng: 'other' } },
    });
    expect(clipEngine(m, 'k1')).toBe('kokoro');
    for (const k of ['k2', 'k3', 'k4', 'nope']) expect(clipEngine(m, k)).toBe('gemini');
    expect(clipEngine(new Map([['k1', 'k1.mp3']]), 'k1')).toBe('gemini');
  });

  it('clip URL is relative to the page; its version is the duration, so a clip made again gets a new URL', () => {
    expect(clipUrl('k1.mp3')).toBe('audio/k1.mp3');
    parseAudioManifest({ clips: { a: { f: 'cv1.mp3', d: 1008 } } });
    expect(clipUrl('cv1.mp3')).toBe('audio/cv1.mp3?v=1008');
    parseAudioManifest({ clips: { a: { f: 'cv1.mp3', d: 1311.6 } } });
    expect(clipUrl('cv1.mp3')).toBe('audio/cv1.mp3?v=1312');
  });
});

describe('loading', () => {
  it('outside a page (no document) and with no loader: empty at once, no fetch', () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    expect(peekAudioManifest()?.size).toBe(0);
    expect(f).not.toHaveBeenCalled();
  });

  it('loads once, lazily', async () => {
    const loader = vi.fn(async () => ({ clips: { k: 'k.mp3' } }));
    _resetAudioManifestForTests(loader);
    expect(peekAudioManifest()).toBeNull();
    expect(loader).not.toHaveBeenCalled();
    const [a, b] = await Promise.all([loadAudioManifest(), loadAudioManifest()]);
    expect(a).toBe(b);
    expect(a?.get('k')).toBe('k.mp3');
    await loadAudioManifest();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(peekAudioManifest()).toBe(a);
  });

  it('an absent manifest (loader gives null) is remembered as empty, not asked for again', async () => {
    const loader = vi.fn(async () => null);
    _resetAudioManifestForTests(loader);
    expect((await loadAudioManifest())?.size).toBe(0);
    expect((await loadAudioManifest())?.size).toBe(0);
    expect(peekAudioManifest()?.size).toBe(0);
    expect(manifestUnavailable()).toBe(false); // absent is known (no clip anywhere), not unknown
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('a passing failure (loader throws) is UNKNOWN (null, not empty), and is asked for again after MANIFEST_RETRY_MS', async () => {
    let t = 1_000_000;
    const now = vi.spyOn(Date, 'now').mockImplementation(() => t);
    try {
      let fail = true;
      const loader = vi.fn(async () => {
        if (fail) throw new TypeError('Failed to fetch');
        return { clips: { k: 'k.mp3' } };
      });
      _resetAudioManifestForTests(loader);
      expect(await loadAudioManifest()).toBeNull();
      // within the back-off: unknown at once (not empty: any text may have a clip), no new request
      expect(peekAudioManifest()).toBeNull();
      expect(manifestUnavailable()).toBe(true);
      expect(await loadAudioManifest()).toBeNull();
      expect(loader).toHaveBeenCalledTimes(1);
      fail = false;
      t += MANIFEST_RETRY_MS + 1;
      expect(peekAudioManifest()).toBeNull(); // still unknown, but the next playback waits for the retry
      expect(manifestUnavailable()).toBe(false);
      expect((await loadAudioManifest())?.get('k')).toBe('k.mp3');
      expect(loader).toHaveBeenCalledTimes(2);
      expect(peekAudioManifest()?.get('k')).toBe('k.mp3');
    } finally {
      now.mockRestore();
    }
  });

  it('a loader that throws synchronously is retried too', async () => {
    let t = 5_000_000;
    const now = vi.spyOn(Date, 'now').mockImplementation(() => t);
    try {
      let calls = 0;
      _resetAudioManifestForTests(() => {
        calls++;
        if (calls === 1) throw new Error('boom');
        return Promise.resolve({ clips: { k: 'k.mp3' } });
      });
      expect(await loadAudioManifest()).toBeNull();
      t += MANIFEST_RETRY_MS + 1;
      expect((await loadAudioManifest())?.get('k')).toBe('k.mp3');
    } finally {
      now.mockRestore();
    }
  });

  it('default loader: the inline element of the portable build wins over fetch', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    vi.stubGlobal('document', {
      getElementById: (id: string) => (id === 'nna-audio-manifest' ? { textContent: '{"clips":{"k":"k.mp3"}}' } : null),
    });
    _resetAudioManifestForTests();
    expect((await loadAudioManifest())?.get('k')).toBe('k.mp3');
    expect(f).not.toHaveBeenCalled();
  });

  it('default loader: fetches audio/manifest.json; a 404 gives an empty one, a 5xx or network error an unknown one', async () => {
    vi.stubGlobal('document', { getElementById: () => null });
    const f = vi.fn(async (url: string) => {
      void url;
      return { ok: true, json: async () => ({ clips: { k: 'k.mp3' } }) };
    });
    vi.stubGlobal('fetch', f);
    _resetAudioManifestForTests();
    expect((await loadAudioManifest())?.get('k')).toBe('k.mp3');
    expect(f.mock.calls[0][0]).toBe('audio/manifest.json');

    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) })));
    _resetAudioManifestForTests();
    expect((await loadAudioManifest())?.size).toBe(0);
    expect(peekAudioManifest()?.size).toBe(0); // absent: remembered

    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })));
    _resetAudioManifestForTests();
    expect(await loadAudioManifest()).toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))));
    _resetAudioManifestForTests();
    expect(await loadAudioManifest()).toBeNull();

    // the body cut off by the timeout or the network: unknown (retried), not "broken for good"
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => Promise.reject(new TypeError('network error')) })));
    _resetAudioManifestForTests();
    expect(await loadAudioManifest()).toBeNull();
    expect(manifestUnavailable()).toBe(true);
    // a body that is not JSON: absent for good
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => Promise.reject(new SyntaxError('bad json')) })));
    _resetAudioManifestForTests();
    expect((await loadAudioManifest())?.size).toBe(0);
  });

  it('default loader: the fetch gives up after MANIFEST_TIMEOUT_MS (a slow network is a passing failure)', async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal('document', { getElementById: () => null });
      vi.stubGlobal(
        'fetch',
        vi.fn(
          (_url: string, init: { signal: AbortSignal }) =>
            new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))),
        ),
      );
      _resetAudioManifestForTests();
      const p = loadAudioManifest();
      await vi.advanceTimersByTimeAsync(MANIFEST_TIMEOUT_MS - 100);
      let settled = false;
      void p.then(() => (settled = true));
      await vi.advanceTimersByTimeAsync(0);
      expect(settled).toBe(false); // still loading at 4 s and well beyond: the playback does not wait for it
      await vi.advanceTimersByTimeAsync(200);
      expect(await p).toBeNull();
      expect(manifestUnavailable()).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('preloadAudioManifest starts the load once (app start), so the first playback finds it known', async () => {
    const loader = vi.fn(async () => ({ clips: { k: 'k.mp3' } }));
    _resetAudioManifestForTests(loader);
    preloadAudioManifest();
    preloadAudioManifest();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(peekAudioManifest()?.get('k')).toBe('k.mp3');
  });

  it('default loader on file:// without an inline manifest does not fetch', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    vi.stubGlobal('document', { getElementById: () => null });
    vi.stubGlobal('location', { protocol: 'file:' });
    _resetAudioManifestForTests();
    expect((await loadAudioManifest())?.size).toBe(0);
    expect(f).not.toHaveBeenCalled();
  });
});

describe('the short manifest of the web build (audio/clips.json)', () => {
  const FULL = {
    version: 1,
    styleVersion: 3,
    generatedAt: '2026-12-24T11:48:12.100Z',
    clips: {
      sa: { f: 'sa.mp3', d: 1008, src: 'dictation' },
      sb: { f: 'sb.mp3', d: 1311.6, src: 'city-scenes', v: 'Puck', eng: 'kokoro' },
      sc: { f: 'sc.mp3', src: 'city-scenes', v: 'Puck' },
    },
  };
  const compact = compactAudioManifest(FULL);
  const json = (body: unknown, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { headers });
  /** A served production build, with these answers by address (undefined = 404). */
  const serve = (files: Record<string, () => Response | undefined>) => {
    vi.stubEnv('PROD', true);
    vi.stubGlobal('document', { getElementById: () => null });
    const f = vi.fn(async (url: string) => files[url]?.() ?? new Response('', { status: 404 }));
    vi.stubGlobal('fetch', f);
    _resetAudioManifestForTests();
    return f;
  };

  it('says all the app reads: files, versions, engines, clips per source', async () => {
    const f = serve({ [AUDIO_COMPACT_URL]: () => json(compact) });
    const m = (await loadAudioManifest())!;
    expect(f.mock.calls.map((c) => c[0])).toEqual([AUDIO_COMPACT_URL]);
    expect(m.size).toBe(3);
    expect([m.get('sa'), m.get('sb'), m.get('sc'), m.get('nope')]).toEqual(['sa.mp3', 'sb.mp3', 'sc.mp3', undefined]);
    expect([hasShippedClip(m, 'sa'), hasShippedClip(m, 'nope'), hasShippedClip(m, '')]).toEqual([true, false, false]);
    expect(['sa.mp3', 'sb.mp3', 'sc.mp3'].map(clipUrl)).toEqual(['audio/sa.mp3?v=1008', 'audio/sb.mp3?v=1312', 'audio/sc.mp3']);
    expect([clipEngine(m, 'sa'), clipEngine(m, 'sb')]).toEqual(['gemini', 'kokoro']);
    expect([manifestClipsFrom(m, ['city-scenes']), manifestClipsFrom(m, ['dictation', 'town'])]).toEqual([2, 1]);
  });

  it('not there (404, or a server that answers with its index page): the whole manifest is read', async () => {
    for (const missing of [() => undefined, () => new Response('<!doctype html>')]) {
      const f = serve({ [AUDIO_COMPACT_URL]: missing, [AUDIO_MANIFEST_URL]: () => json(FULL) });
      expect((await loadAudioManifest())?.get('sb')).toBe('sb.mp3');
      expect(f.mock.calls.map((c) => c[0])).toEqual([AUDIO_COMPACT_URL, AUDIO_MANIFEST_URL]);
    }
  });

  it('a server error is a passing failure, not a reason to ask for the whole one', async () => {
    const f = serve({ [AUDIO_COMPACT_URL]: () => new Response('', { status: 503 }), [AUDIO_MANIFEST_URL]: () => json(FULL) });
    expect(await loadAudioManifest()).toBeNull();
    expect(manifestUnavailable()).toBe(true);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('the worker answers with the whole manifest it kept from before the update; the short one replaces it later', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }); // (a Response is read with setImmediate)
    try {
      let kept = true;
      serve({ [AUDIO_COMPACT_URL]: () => (kept ? json({ clips: { sa: { f: 'sa.mp3', d: 900 } } }, { 'X-NNA-Manifest': 'cached' }) : json(compact)) });
      expect((await loadAudioManifest())?.size).toBe(1);
      expect(clipUrl('sa.mp3')).toBe('audio/sa.mp3?v=900');
      kept = false;
      await vi.advanceTimersByTimeAsync(MANIFEST_REFRESH_MS + 10);
      vi.useRealTimers();
      await vi.waitFor(() => expect(peekAudioManifest()?.size).toBe(3));
      expect(clipUrl('sa.mp3')).toBe('audio/sa.mp3?v=1008');
    } finally {
      vi.useRealTimers();
    }
  });

  it('an empty one lists nothing; the build stops on a file that is not <key>.mp3', async () => {
    serve({ [AUDIO_COMPACT_URL]: () => json(compactAudioManifest({ clips: {} })) });
    const m = (await loadAudioManifest())!;
    expect([m.size, m.has('')]).toEqual([0, false]);
    expect(() => compactAudioManifest({ clips: { k: { f: 'other.mp3', d: 1 } } })).toThrow(/clips\.json/);
    expect(() => compactAudioManifest({ clips: { 'a b': { f: 'a b.mp3', d: 1 } } })).toThrow();
  });
});

describe("the service worker's cached copy (the network stalled) is asked for again", () => {
  it('a stale copy is used at once and replaced by the newer one MANIFEST_REFRESH_MS later', async () => {
    vi.useFakeTimers();
    try {
      let n = 0;
      const loader = vi.fn(async (note: LoadNote) => {
        n++;
        if (n === 1) {
          note.stale();
          return { clips: { old: 'old.mp3' } };
        }
        return { clips: { old: 'old.mp3', added: 'added.mp3' } };
      });
      _resetAudioManifestForTests(loader);
      const first = await loadAudioManifest();
      expect(first?.has('added')).toBe(false);
      await vi.advanceTimersByTimeAsync(MANIFEST_REFRESH_MS + 10);
      expect(loader).toHaveBeenCalledTimes(2);
      expect(peekAudioManifest()?.get('added')).toBe('added.mp3');
      // a fresh copy is not asked for again
      await vi.advanceTimersByTimeAsync(MANIFEST_REFRESH_MS * 3);
      expect(loader).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('a refresh that fails keeps the copy in use; a network that stays stalled is not asked forever', async () => {
    vi.useFakeTimers();
    try {
      let n = 0;
      const loader = vi.fn(async (note: LoadNote) => {
        n++;
        if (n === 2) throw new TypeError('Failed to fetch');
        note.stale();
        return { clips: { k: 'k.mp3' } };
      });
      _resetAudioManifestForTests(loader);
      await loadAudioManifest();
      for (let i = 0; i < 6; i++) await vi.advanceTimersByTimeAsync(MANIFEST_REFRESH_MS + 10);
      expect(peekAudioManifest()?.get('k')).toBe('k.mp3');
      expect(loader.mock.calls.length).toBeLessThanOrEqual(4);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('failure memory', () => {
  const m = new Map([
    ['a', 'a.mp3'],
    ['b', 'b.mp3'],
    ['c', 'c.mp3'],
  ]);

  it('a failed file is skipped for a while; a success resets the run', () => {
    expect(clipFileFor(m, 'a')).toBe('a.mp3');
    reportClipFailure('a.mp3');
    expect(clipFileFor(m, 'a')).toBeNull();
    reportClipSuccess();
    reportClipFailure('b.mp3');
    expect(clipsDisabled()).toBe(STATIC_DISABLE_AFTER <= 1);
    expect(clipFileFor(m, 'c')).toBe('c.mp3');
    expect(clipFileFor(m, 'zzz')).toBeNull();
  });

  it('a slow clip is not a failed one: that file is not skipped, and only SLOW_DISABLE_AFTER in a row turn clips off', () => {
    let t = 5_000_000;
    const now = vi.spyOn(Date, 'now').mockImplementation(() => t);
    try {
      for (let i = 0; i < SLOW_DISABLE_AFTER - 1; i++) expect(reportClipSlow()).toBe(false);
      expect(clipsDisabled()).toBe(false);
      expect(clipFileFor(m, 'a')).toBe('a.mp3');
      // a clip played between: the run starts over
      reportClipSuccess();
      for (let i = 0; i < SLOW_DISABLE_AFTER - 1; i++) expect(reportClipSlow()).toBe(false);
      expect(clipsDisabled()).toBe(false);
      // a stalled network: every playback would wait in vain
      expect(reportClipSlow()).toBe(true);
      expect(clipsDisabled()).toBe(true);
      t += CLIPS_RETRY_MS + 1;
      expect(clipsDisabled()).toBe(false);
      expect(reportClipSlow()).toBe(false); // the run was used up: one more slow clip is just that
    } finally {
      now.mockRestore();
    }
  });

  it('failures in a row (missing folder) turn clips off for CLIPS_RETRY_MS, then they are tried again', () => {
    let t = 9_000_000;
    const now = vi.spyOn(Date, 'now').mockImplementation(() => t);
    try {
      const turnedOff: boolean[] = [];
      for (let i = 0; i < STATIC_DISABLE_AFTER; i++) turnedOff.push(reportClipFailure(`f${i}.mp3`));
      expect(turnedOff.at(-1)).toBe(true); // reported once, for the notice
      expect(clipsDisabled()).toBe(true);
      expect(clipFileFor(m, 'c')).toBeNull();
      expect(hasShippedClip(m, 'c')).toBe(true); // still a shipped text: never worth a paid request
      t += CLIPS_RETRY_MS + 1;
      expect(clipsDisabled()).toBe(false);
      expect(clipFileFor(m, 'c')).toBe('c.mp3');
      // still failing: one more failure turns them off again at once
      expect(reportClipFailure('c.mp3')).toBe(true);
      expect(clipsDisabled()).toBe(true);
      // a file that failed alone is tried again after CLIPS_RETRY_MS too
      t += CLIPS_RETRY_MS + 1;
      reportClipSuccess();
      expect(clipFileFor(m, 'c')).toBe('c.mp3');
    } finally {
      now.mockRestore();
    }
  });
});
