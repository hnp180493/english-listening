// The shipped clips (public/audio, or <portable folder>/audio): which (mode, text) has a file. Gemini clips, plus some
// Westbay people's made with Kokoro (entry `eng: 'kokoro'`, see clipEngine).
//
// public/audio/manifest.json is written by the generator together with the .mp3 files. Keys come from
// audioKey() (./audioKey), so the playback router finds a clip with nothing but the exact text it is about
// to speak. Served builds fetch the manifest once: the web build's short copy of it, audio/clips.json (keys and
// durations: scripts/compactManifest.mjs), else manifest.json itself (dev server, no short copy). The portable
// single-file build cannot fetch on file://, so scripts/build-portable.mjs inlines the manifest into the HTML as
// <script type="application/json" id="nna-audio-manifest">; the clips themselves still load from the
// "audio" folder next to the HTML through an <audio> element, which file:// allows.
//
// Served builds start loading the manifest at app start (preloadAudioManifest in main.tsx), else on the first playback.
//
// Every failure is quiet: no manifest, a broken one, a missing folder or file → the old routes play. A manifest that
// is absent (404, broken JSON, file:// without the inline copy) is remembered as empty for the session: no text has a
// clip. One that failed to load for a passing reason (network error, timeout, 5xx) is UNKNOWN, not empty: the router
// then assumes any text may have a clip and never pays for it (browser voice); it is asked for again after
// MANIFEST_RETRY_MS. A clip file that fails to load is skipped for CLIPS_RETRY_MS, and after STATIC_DISABLE_AFTER
// failures in a row (folder missing, network down) every clip is skipped for CLIPS_RETRY_MS, then tried again.
// A clip that is only SLOW (tts.ts gave up waiting for it) is not a failure: GitHub Pages answers a clip its edge has
// not cached yet in 0.5–15 s (measured 2026-12-10, after a day of deploys), and that file is still on its way into the
// cache. Only SLOW_DISABLE_AFTER slow clips in a row, with none playing between, skip every clip for a while.
// The service worker answers the manifest from its cached copy when the network stalls (public/sw.js) and says so in
// MANIFEST_STALE_HEADER: that copy may predate today's clips, so it is asked for again after MANIFEST_REFRESH_MS.

import { audioFileName } from './audioKey';

/** Id of the inline JSON element of the portable build (scripts/portableAudio.mjs uses the same id). */
export const AUDIO_MANIFEST_ELEMENT_ID = 'nna-audio-manifest';
/** Folder of the clips, relative to the page (public/audio → /audio/ in dev and dist). */
export const AUDIO_DIR = 'audio/';
/** URL of the whole manifest, relative to the page. */
export const AUDIO_MANIFEST_URL = AUDIO_DIR + 'manifest.json';
/** Its short copy, written by the web build only (vite.config.ts compactClips). */
export const AUDIO_COMPACT_URL = AUDIO_DIR + 'clips.json';
/**
 * The manifest fetch itself gives up after this long (~380 KB: a slow phone network needs several seconds). A
 * playback does not wait that long: it waits MANIFEST_WAIT_MS (tts.ts) and plays the browser voice meanwhile.
 */
export const MANIFEST_TIMEOUT_MS = 30_000;
/** After a passing failure (network, timeout, 5xx) the manifest is asked for again after this long. */
export const MANIFEST_RETRY_MS = 30_000;
/** Clip files that fail to load in a row before every clip is skipped for CLIPS_RETRY_MS. */
export const STATIC_DISABLE_AFTER = 2;
/** A clip file that failed, or every clip after STATIC_DISABLE_AFTER failures in a row, is tried again after this long. */
export const CLIPS_RETRY_MS = 2 * 60_000;
/** Clips that were too slow to start, in a row with none playing between, before every clip is skipped for CLIPS_RETRY_MS. */
export const SLOW_DISABLE_AFTER = 3;
/** Header the service worker adds when it answers the manifest from its cached copy (public/sw.js, same name). */
export const MANIFEST_STALE_HEADER = 'X-NNA-Manifest';
/** A manifest the service worker answered from its cache is asked for again after this long (its network copy has landed). */
export const MANIFEST_REFRESH_MS = 20_000;
/** At most this many such refreshes per session (a network that stays stalled keeps the cached copy). */
const MANIFEST_REFRESHES_MAX = 3;

/** key → file name (inside AUDIO_DIR). */
export type AudioManifest = Pick<ReadonlyMap<string, string>, 'get' | 'has' | 'size'>;

const FILE_RE = /^[A-Za-z0-9_-]{1,64}\.(?:mp3|m4a|aac|ogg|opus|wav)$/;
const KEY_RE = /^[A-Za-z0-9_-]{1,64}$/;

function fileOf(entry: unknown): string | null {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') {
    const e = entry as Record<string, unknown>;
    for (const f of ['f', 'file', 'path']) if (typeof e[f] === 'string') return e[f] as string;
  }
  return null;
}

/** Per manifest: how many of its clips each first source has (the generator writes `src`; core/audioInventory ClipSource). */
const SOURCES = new WeakMap<AudioManifest, Record<string, number>>();
const SRC_RE = /^[a-z][a-z-]{0,23}$/;
/** Per manifest: keys of the clips made with Kokoro (entry `eng: 'kokoro'`, scripts/generate-kokoro-westbay.mjs). */
const KOKORO = new WeakMap<AudioManifest, Set<string>>();

/** The TTS engine that made a shipped clip: 'kokoro' when its entry says so, else 'gemini' (every other clip). */
export type ClipEngine = 'gemini' | 'kokoro';

/**
 * file → its entry's duration (ms), the clip's version in its URL (clipUrl). A clip made again (a bad cut redone) keeps
 * its file name, but its duration moves, so its URL does too: Cloudflare and the browser may keep a clip for a long
 * time (docs/custom-domain.md) without ever playing an old cut.
 */
const VERSIONS = new Map<string, string>();

function add(out: Map<string, string>, key: unknown, entry: unknown, sources?: Record<string, number>, kokoro?: Set<string>): void {
  const file = fileOf(entry);
  if (typeof key !== 'string' || !KEY_RE.test(key) || !file) return;
  const name = file.startsWith(AUDIO_DIR) ? file.slice(AUDIO_DIR.length) : file;
  if (!FILE_RE.test(name)) return; // plain file names only: nothing outside the audio folder
  const e = entry && typeof entry === 'object' ? (entry as Record<string, unknown>) : undefined;
  if (sources && !out.has(key)) {
    const src = e?.src;
    if (typeof src === 'string' && SRC_RE.test(src)) sources[src] = (sources[src] ?? 0) + 1;
  }
  if (kokoro) {
    if (e?.eng === 'kokoro') kokoro.add(key);
    else kokoro.delete(key);
  }
  const d = e?.d;
  if (typeof d === 'number' && Number.isFinite(d) && d > 0) VERSIONS.set(name, String(Math.round(d)));
  out.set(key, name);
}

/** Which engine made the shipped clip of this key ('gemini' when the manifest does not say, or has no such clip). */
export function clipEngine(m: AudioManifest, key: string): ClipEngine {
  return KOKORO.get(m)?.has(key) ? 'kokoro' : 'gemini';
}

/** Clips of the manifest whose first source is one of `sources` (Westbay's groups, for the city's voice setting). */
export function manifestClipsFrom(m: AudioManifest, sources: readonly string[]): number {
  const counts = SOURCES.get(m);
  return counts ? sources.reduce((n, x) => n + (counts[x] ?? 0), 0) : 0;
}

/**
 * Reads a manifest in any of the shapes the generator may write: `{ clips: { key: "f.mp3" | { f } } }`,
 * `{ clips: [{ key, f }] }`, or a bare `{ key: "f.mp3" | { f } }` map. Unusable entries are skipped;
 * anything that is not a manifest gives an empty one. Never throws.
 */
export function parseAudioManifest(json: unknown): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  const sources: Record<string, number> = {};
  const kokoro = new Set<string>();
  SOURCES.set(out, sources);
  KOKORO.set(out, kokoro);
  try {
    if (!json || typeof json !== 'object' || Array.isArray(json)) return out;
    const root = json as Record<string, unknown>;
    const clips = root.clips ?? root.files ?? root.items;
    if (Array.isArray(clips)) {
      for (const c of clips) if (c && typeof c === 'object') add(out, (c as Record<string, unknown>).key ?? (c as Record<string, unknown>).k, c, sources, kokoro);
    } else if (clips && typeof clips === 'object') {
      for (const [k, v] of Object.entries(clips)) add(out, k, v, sources, kokoro);
    } else {
      for (const [k, v] of Object.entries(root)) add(out, k, v, sources, kokoro);
    }
  } catch {
    out.clear();
    SOURCES.set(out, {});
    KOKORO.set(out, new Set());
  }
  return out;
}

/** The short manifest: key → duration (0 = not known); every file is `<key>.mp3`, its name made when it is asked for. */
class CompactManifest implements AudioManifest {
  readonly durations: ReadonlyMap<string, number>;
  constructor(durations: ReadonlyMap<string, number>) {
    this.durations = durations;
  }
  get size(): number {
    return this.durations.size;
  }
  has(key: string): boolean {
    return this.durations.has(key);
  }
  get(key: string): string | undefined {
    return this.durations.has(key) ? audioFileName(key) : undefined;
  }
}

/**
 * The manifest a load brought, in either form: the short one of the web build (scripts/compactManifest.mjs), or any
 * shape parseAudioManifest reads (the service worker may answer a request for the short one with the whole one it kept
 * from before). The names in the short one need no check: they are looked up by audioKey, never listed.
 */
export function readAudioManifest(json: unknown): AudioManifest {
  const c = json as { k?: unknown; d?: unknown; src?: unknown; eng?: unknown } | null;
  if (!c || typeof c !== 'object' || typeof c.k !== 'string' || !Array.isArray(c.d)) {
    return parseAudioManifest(json);
  }
  const keys = c.k ? c.k.split(' ') : [];
  const durations = new Map<string, number>();
  for (let i = 0; i < keys.length; i++) durations.set(keys[i], Number(c.d[i]) || 0);
  const m = new CompactManifest(durations);
  SOURCES.set(m, c.src && typeof c.src === 'object' ? (c.src as Record<string, number>) : {});
  KOKORO.set(m, new Set(Array.isArray(c.eng) ? (c.eng as string[]) : []));
  return m;
}

/** The version in a clip's URL: from the short manifest when that one is in use, else VERSIONS. */
function clipVersion(file: string): string | undefined {
  const d = manifest instanceof CompactManifest ? manifest.durations.get(file.slice(0, file.lastIndexOf('.'))) : undefined;
  if (d !== undefined) return d > 0 ? String(Math.round(d)) : undefined;
  return VERSIONS.get(file);
}

/** URL of a clip file, relative to the page ("audio/<f>?v=<duration>"; no version on file://, the portable file). */
export function clipUrl(file: string): string {
  const v = clipVersion(file);
  const onDisk = typeof location !== 'undefined' && location.protocol === 'file:';
  return AUDIO_DIR + file + (v && !onDisk ? `?v=${v}` : '');
}

// ───────────────────────────────────────────── loading (once per session)

/** What a loader may tell about the copy it returns: `stale()` = an older cached copy (the network stalled). */
export interface LoadNote {
  stale: () => void;
}
type Loader = (note: LoadNote) => Promise<unknown>;

let manifest: AudioManifest | null = null;
let loading: Promise<AudioManifest | null> | null = null;
/** After a passing failure: until this time the manifest is unknown (not asked for), then it is asked for again. */
let retryAt = 0;
let loaderOverride: Loader | null = null;
/** file → time until which it is skipped. */
const failedFiles = new Map<string, number>();
let failuresInRow = 0;
let slowInRow = 0;
/** Every clip is skipped until this time (0 = clips on). */
let disabledUntil = 0;
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let refreshes = 0;

/** The manifest inlined into the page (portable build), or undefined when there is none. */
function inlineManifest(): unknown {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return undefined;
  const el = document.getElementById(AUDIO_MANIFEST_ELEMENT_ID);
  if (!el?.textContent) return undefined;
  try {
    return JSON.parse(el.textContent) as unknown;
  } catch {
    return null; // broken inline copy: absent for good
  }
}

/**
 * Inline element, else fetch. Resolves with null when there is no manifest to be had (remembered); throws on a
 * passing failure (network, timeout, server error), which is retried later.
 */
async function defaultLoader(note: LoadNote): Promise<unknown> {
  const inline = inlineManifest();
  if (inline !== undefined) return inline;
  if (typeof location !== 'undefined' && location.protocol === 'file:') return null; // file:// cannot fetch
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => ctrl?.abort(), MANIFEST_TIMEOUT_MS);
  const ask = async (url: string): Promise<unknown> => {
    const res = await fetch(url, { signal: ctrl?.signal, cache: 'no-cache' });
    if (res.status === 404 || res.status === 410) return null;
    if (!res.ok) throw new Error(`manifest HTTP ${res.status}`);
    if (res.headers?.get?.(MANIFEST_STALE_HEADER)) note.stale();
    try {
      return (await res.json()) as unknown;
    } catch (e) {
      // cut off while the body was arriving (timeout, network): a passing failure, asked for again later
      if (ctrl?.signal.aborted || (e instanceof Error && (e.name === 'AbortError' || e.name === 'TypeError'))) throw e;
      return null; // not JSON: a broken manifest stays broken
    }
  };
  try {
    // no short copy there (or a server that answers a missing file with its index page): the whole manifest
    const short = import.meta.env.PROD ? await ask(AUDIO_COMPACT_URL) : null;
    return short ?? (await ask(AUDIO_MANIFEST_URL));
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The manifest when it is known (loaded, or known to be absent: empty), else null: not loaded yet, or UNKNOWN after a
 * passing failure (see manifestUnavailable). Outside a page (tests, no `document`) and without a test loader it is
 * empty at once.
 */
export function peekAudioManifest(): AudioManifest | null {
  if (manifest) return manifest;
  if (!loaderOverride && typeof document === 'undefined') {
    manifest = new Map();
    return manifest;
  }
  return null;
}

/**
 * True while the manifest is unknown after a passing failure (network, timeout, 5xx) and not asked for again yet
 * (MANIFEST_RETRY_MS). Any text may have a clip then: playback must not pay for it, and need not wait either.
 */
export function manifestUnavailable(): boolean {
  return !manifest && retryAt > 0 && Date.now() < retryAt;
}

/**
 * Loads the manifest (inline element, else fetch), once per session when it loads or is absent (absent = empty).
 * Resolves with null when it is UNKNOWN: a passing failure (the loader throws) is not remembered, so a playback after
 * MANIFEST_RETRY_MS asks again; within that time it resolves null at once without asking.
 */
export function loadAudioManifest(): Promise<AudioManifest | null> {
  const known = peekAudioManifest();
  if (known) return Promise.resolve(known);
  if (manifestUnavailable()) return Promise.resolve(null);
  loading ??= (async () => {
    await undefined; // a loader that throws at once still lands in the catch below after `loading` is set
    try {
      let stale = false;
      const parsed = readAudioManifest(await (loaderOverride ?? defaultLoader)({ stale: () => (stale = true) }));
      manifest = parsed;
      retryAt = 0;
      if (stale) refreshLater();
      return parsed;
    } catch {
      retryAt = Date.now() + MANIFEST_RETRY_MS;
      return null;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/**
 * The manifest in use is the service worker's cached copy (the network stalled): ask again in a while and use the
 * newer copy when it comes, so clips added since that copy was stored are found this session too. Quiet: a failure
 * keeps the copy in use.
 */
function refreshLater(): void {
  if (refreshTimer !== undefined || refreshes >= MANIFEST_REFRESHES_MAX) return;
  refreshes++;
  refreshTimer = setTimeout(() => {
    refreshTimer = undefined;
    void (async () => {
      try {
        let stale = false;
        const parsed = readAudioManifest(await (loaderOverride ?? defaultLoader)({ stale: () => (stale = true) }));
        if (parsed.size > 0 || !manifest?.size) manifest = parsed;
        if (stale) refreshLater();
      } catch {
        // a passing failure: the copy in use stays
      }
    })();
  }, MANIFEST_REFRESH_MS);
}

/** Starts loading the manifest early (app start), so the first playback rarely waits for it. Never throws. */
export function preloadAudioManifest(): void {
  try {
    void loadAudioManifest();
  } catch {
    // optional
  }
}

/** True when the manifest lists a clip for this key (whether or not that file is playable right now). */
export function hasShippedClip(m: AudioManifest, key: string): boolean {
  return m.has(key);
}

/** File of the shipped clip for this key, unless clips are off for now or this file failed recently. */
export function clipFileFor(m: AudioManifest, key: string): string | null {
  if (clipsDisabled()) return null;
  const f = m.get(key);
  if (!f) return null;
  const until = failedFiles.get(f);
  if (until !== undefined) {
    if (Date.now() < until) return null;
    failedFiles.delete(f);
  }
  return f;
}

/**
 * A clip file did not load or play: skip it for CLIPS_RETRY_MS; STATIC_DISABLE_AFTER in a row → skip every clip for
 * CLIPS_RETRY_MS. Returns true when this failure turned the clips off.
 */
export function reportClipFailure(file: string): boolean {
  const now = Date.now();
  failedFiles.set(file, now + CLIPS_RETRY_MS);
  failuresInRow++;
  // after a pause the run is kept: one more failure turns the clips off again at once (the folder is still missing)
  if (failuresInRow >= STATIC_DISABLE_AFTER && !clipsDisabled()) {
    disabledUntil = now + CLIPS_RETRY_MS;
    return true;
  }
  return false;
}

/**
 * A clip did not start within tts.ts's wait (slow network, a file the server's edge has not cached yet): NOT a failure
 * of that file, which is still on its way into the cache and is not skipped. SLOW_DISABLE_AFTER in a row with none
 * playing between (a stalled network: every playback would wait in vain) skip every clip for CLIPS_RETRY_MS. Returns
 * true when this one turned the clips off.
 */
export function reportClipSlow(): boolean {
  slowInRow++;
  if (slowInRow >= SLOW_DISABLE_AFTER && !clipsDisabled()) {
    disabledUntil = Date.now() + CLIPS_RETRY_MS;
    slowInRow = 0;
    return true;
  }
  return false;
}

/** A clip played: the folder is there, a later single failure is just that file. */
export function reportClipSuccess(): void {
  failuresInRow = 0;
  slowInRow = 0;
}

/** True while every shipped clip is skipped after failures in a row (for CLIPS_RETRY_MS, then they are tried again). */
export function clipsDisabled(): boolean {
  return disabledUntil > 0 && Date.now() < disabledUntil;
}

/** Test hook: forget everything; `loader` replaces the inline/fetch loader (null = default). */
export function _resetAudioManifestForTests(loader: Loader | null = null): void {
  manifest = null;
  loading = null;
  retryAt = 0;
  loaderOverride = loader;
  failedFiles.clear();
  failuresInRow = 0;
  slowInRow = 0;
  disabledUntil = 0;
  clearTimeout(refreshTimer);
  refreshTimer = undefined;
  refreshes = 0;
}
