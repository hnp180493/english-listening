/* Daily Listening — service worker (offline support).
 * - Navigations: network-first, falling back to the cached app shell (index.html).
 * - Navigations to the static lesson pages /bai-hoc/ (src/site, docs/seo.md): network-first, falling back to the copy of
 *   that very page read before, never to the app: they are pages of their own.
 * - Same-origin build assets under /assets/ (hashed file names): cache-first. (The town is drawn in 3D in code: it
 *   has no pictures. The cache of sprite pictures earlier versions kept, 'nghe-noi-am-art', is deleted on activate.)
 * - Shipped Gemini clips /audio/*.mp3 (file names are content keys, src/core/audioKey.ts): cache-first in their
 *   own cache, on first play only (never precached: there are hundreds), at most AUDIO_MAX_ENTRIES, the least
 *   recently played dropped first (a clip served from the cache moves to the end). That cache survives deploys,
 *   but its name comes from the manifest's generatedAt (else styleVersion / version): clips regenerated under the
 *   same key (re-encoded, remade) are fetched again after the new manifest is seen. The clips whose manifest entry
 *   did not change (same file, duration, engine; the voice is part of the file's name) are carried into the new cache,
 *   and the older clip cache is dropped (2026-12-10: every audio push emptied the cache, and GitHub Pages took up to 15 s for a clip its edge
 *   had not cached: the town sat on its loading label and fell back to the browser voice). Requests for one clip
 *   while it is on its way share one network fetch (the app fetches the next lines ahead while the <audio> element
 *   asks for the line it plays). A Range request (Safari asks for media in ranges and refuses a plain 200 from a
 *   service worker) gets a 206 cut from the whole stored file.
 *   /audio/manifest.json: network-first with a short timeout (AUDIO_MANIFEST_NETWORK_TIMEOUT_MS: a stalled network
 *   answers from the cache instead of hanging, marked with AUDIO_MANIFEST_STALE_HEADER so the app asks again later;
 *   the network copy still lands in the cache), kept in its own small cache (not the per-deploy cache), so an
 *   offline session after an update still finds the clips it stored.
 *   /audio/clips.json, the short copy of it the app asks for since v1.11.0 (scripts/compactManifest.mjs): the same
 *   rules, its own entry in that cache. manifest.json stays for tabs of an earlier deploy; while no clips.json is kept,
 *   its cached copy answers for it (the app reads both), so the update itself costs no clip and works offline. A copy
 *   with the ETag of the kept one is neither stored nor read again.
 * - Other same-origin GETs (icons, manifest): network-first with cache fallback.
 * - Cross-origin requests (YouTube, fonts, speech services…) are never touched or cached.
 *
 * The app is code-split: index.html only references the entry JS/CSS, every page except Home is a
 * lazy chunk. So the build (swBuildManifest plugin in vite.config.ts) stamps BUILD below with every
 * emitted /assets/ file and an id derived from their hashed names:
 * - install precaches BUILD.assets, so every page works offline after the first
 *   visit, even pages never opened online; a file an earlier
 *   deploy already stored is copied from that cache instead of being downloaded again;
 * - BUILD.lazy (what only the town / Westbay, the admin sandbox or English mode load: three.js, the avatars, the
 *   town's panels…, several MB; vite.config.ts splitPrecache) is NOT downloaded at install: each file is
 *   cached on first use by the /assets/ cache-first rule, and copied into the new deploy's cache when an
 *   earlier one has it (unchanged between deploys). So the town needs one online visit (and each of its panels
 *   one opening) before it works offline, and a learner who never opens it never downloads it;
 * - the cache name includes the build id, so each deploy gets a fresh cache; activate keeps the deploy just before
 *   (DEPLOYS_KEPT) and drops older ones. A tab still running the previous deploy's code (open across a deploy)
 *   asks for that deploy's lazy chunks, which the server no longer has: /assets/ files are served from ANY kept
 *   deploy cache (a hashed name is its content), so that tab keeps working (owner, 2026-11-29: "This page couldn't
 *   load" on Start in Ôn tập and on the town's FOR SALE lot after a day of deploys). The app also reloads itself once
 *   when a chunk fails all the same (src/components/staleReload.ts);
 * - navigations are fetched with `cache: 'no-cache'`: GitHub Pages serves index.html with max-age=600, and an
 *   index.html from the HTTP cache would name chunks a newer deploy removed.
 * Unstamped (dev / a copy of this file outside a build), it falls back to the files index.html
 * references; lazy chunks are then cached at runtime by the /assets/ cache-first rule as pages are
 * visited, and an offline visit to a page never opened shows PageBoundary's "chưa tải được" card.
 * Bump VERSION when this file's caching logic changes.
 */
// @build-manifest-start (replaced at build time — keep these markers)
const BUILD = { id: '', assets: [], lazy: [] };
// @build-manifest-end
const VERSION = 'v1.11.0';
const CACHE_PREFIX = 'nghe-noi-am-';
const CACHE = CACHE_PREFIX + VERSION + (BUILD.id ? '-' + BUILD.id : '');
/** The manifest (and the name of the clip cache it maps to). */
const AUDIO_META_CACHE = CACHE_PREFIX + 'audio-meta';
/** Clip caches: AUDIO_CLIPS_PREFIX + a tag from the manifest (audioCacheNameFor). */
const AUDIO_CLIPS_PREFIX = CACHE_PREFIX + 'audio-c-';
/** The deploy caches activated, oldest first (a JSON list in AUDIO_META_CACHE): the last DEPLOYS_KEPT are kept. */
const DEPLOYS_URL = new URL('./__deploys__', self.registration.scope).href;
const DEPLOYS_KEPT = 2;
/** The single clip cache of earlier versions (manifest + clips), migrated on activate. */
const LEGACY_AUDIO_CACHE = CACHE_PREFIX + 'audio-v1';
const AUDIO_MAX_ENTRIES = 400;
/** The manifest is asked from the network first; past this, a cached copy answers (the fetch keeps going into the cache). */
const AUDIO_MANIFEST_NETWORK_TIMEOUT_MS = 3000;
/** Header on a manifest answered from the cache (src/core/audioManifest.ts MANIFEST_STALE_HEADER: the app asks again). */
const AUDIO_MANIFEST_STALE_HEADER = 'X-NNA-Manifest';
/** A clip played again within this time is not moved again (Safari asks for one clip in several ranges). */
const AUDIO_TOUCH_MIN_MS = 60_000;
const AUDIO_FILE_RE = /\.(?:mp3|m4a|aac|ogg|opus|wav)$/i;
const AUDIO_MANIFEST_NAME = 'manifest.json';
/** The short copy of the manifest the web build writes. */
const AUDIO_COMPACT_NAME = 'clips.json';

const SCOPE_URL = new URL(self.registration.scope);
const SHELL_URL = new URL('./', SCOPE_URL).href; // index.html served at the scope root
const ASSETS_PATH = new URL('./assets/', SCOPE_URL).pathname;
const AUDIO_PATH = new URL('./audio/', SCOPE_URL).pathname;
// the town's VRoid avatars (public/vrm/<id>.vrm?v=N, 2-3 MB each; src/data/townVrm.ts VRM_VERSION): cache-first in
// a cache of their own that survives deploys; a new version of somebody's file replaces the old copy
const VRM_PATH = new URL('./vrm/', SCOPE_URL).pathname;
const VRM_CACHE = CACHE_PREFIX + 'vrm';
/** The static lesson pages (src/site/config.ts PAGES_DIR). */
const PAGES_PATH = new URL('./bai-hoc/', SCOPE_URL).pathname;
const AUDIO_MANIFEST_URL = new URL('./audio/' + AUDIO_MANIFEST_NAME, SCOPE_URL).href;
const AUDIO_COMPACT_URL = new URL('./audio/' + AUDIO_COMPACT_NAME, SCOPE_URL).href;
/** Synthetic entry of AUDIO_META_CACHE: the clip cache name of the current manifest. */
const AUDIO_TAG_URL = new URL('./audio/__clip-cache-name', SCOPE_URL).href;
const PRECACHE = ['./', './manifest.webmanifest', './icon.svg', './icon-maskable.svg'].map((p) => new URL(p, SCOPE_URL).href);

/** Hashed build files referenced by index.html, so the app works offline after the first visit. */
async function shellAssets(html) {
  const urls = new Set();
  const re = /(?:src|href)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const u = new URL(m[1], SCOPE_URL);
    if (u.origin === SCOPE_URL.origin && u.pathname.startsWith(ASSETS_PATH)) urls.add(u.href);
  }
  return [...urls];
}

/** Every /assets/ file of this build: the stamped list, plus whatever the shell references. */
async function buildAssets(html) {
  const urls = new Set(await shellAssets(html));
  for (const a of BUILD.assets) urls.add(new URL(a, SCOPE_URL).href);
  return [...urls];
}

/** This build's files cached only on first use (BUILD.lazy). */
function lazyAssets() {
  return (BUILD.lazy || []).map((a) => new URL(a, SCOPE_URL).href);
}

/**
 * Drop cached /assets/ files that this build does not contain (an older deploy's bundles stored in
 * this same cache). Only when the build is stamped: without the list, lazy chunks cached at runtime
 * are not referenced by index.html and would be wrongly deleted.
 */
async function pruneAssets(cache, html) {
  if (!BUILD.id) return;
  const keep = new Set([...(await buildAssets(html)), ...lazyAssets()]);
  const reqs = await cache.keys();
  await Promise.all(
    reqs.filter((r) => new URL(r.url).pathname.startsWith(ASSETS_PATH) && !keep.has(r.url)).map((r) => cache.delete(r)),
  );
}

/**
 * Put one hashed build file into the new cache: copied from any older cache that has it (the same name means the
 * same content), else downloaded.
 */
async function storeAsset(cache, url) {
  const old = await caches.match(url);
  if (old) return cache.put(url, old);
  return cache.add(url);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        PRECACHE.map((url) =>
          fetch(url, { cache: 'no-cache' })
            .then(async (res) => {
              if (!res.ok) return;
              if (url === SHELL_URL) {
                const html = await res.clone().text();
                const assets = await buildAssets(html);
                await Promise.all(assets.map((a) => storeAsset(cache, a).catch(() => undefined)));
                // a lazy file an earlier deploy stored (same name, same content) comes along; else it waits for its first use
                await Promise.all(
                  lazyAssets().map(async (a) => {
                    const old = await caches.match(a).catch(() => undefined);
                    if (old) await cache.put(a, old).catch(() => undefined);
                  }),
                );
                await cache.put(url, res);
                await pruneAssets(cache, html);
                return;
              }
              await cache.put(url, res);
            })
            .catch(() => undefined),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await migrateLegacyAudio().catch(() => undefined);
      // the deploys activated so far, oldest first; this one last. The previous one is kept for tabs still running it
      const meta = await caches.open(AUDIO_META_CACHE);
      let order = [];
      try {
        const res = await meta.match(DEPLOYS_URL);
        const list = res ? await res.json() : null;
        if (Array.isArray(list)) order = list.filter((k) => typeof k === 'string');
      } catch {
        order = [];
      }
      // the first time this record is kept, the older deploy caches are not known in order: none is dropped this once
      const known = order.length > 0;
      order = [...order.filter((k) => k !== CACHE), CACHE].slice(-DEPLOYS_KEPT);
      await meta.put(DEPLOYS_URL, new Response(JSON.stringify(order), { headers: { 'Content-Type': 'application/json' } })).catch(() => undefined);
      const keys = await caches.keys();
      await Promise.all(
        keys
          // an older deploy's cache (all but the last DEPLOYS_KEPT), the old single clip cache, the town's old picture
          // cache ('nghe-noi-am-art')
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE && k !== AUDIO_META_CACHE && k !== VRM_CACHE && !k.startsWith(AUDIO_CLIPS_PREFIX))
          .filter((k) => !order.includes(k) && (known || !k.startsWith(CACHE_PREFIX + 'v')))
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

/** Only the app page itself may replace the cached shell (not e.g. /manifest.webmanifest opened in a tab). */
function isShellResponse(request, res) {
  if (!res.ok || res.type !== 'basic') return false;
  if (!(res.headers.get('Content-Type') || '').includes('text/html')) return false;
  const path = new URL(request.url).pathname;
  return path === SCOPE_URL.pathname || path === new URL('./index.html', SCOPE_URL).pathname;
}

async function networkFirstNavigation(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  try {
    // never index.html from the HTTP cache (GitHub Pages: max-age=600): it would name chunks a newer deploy removed.
    // By its URL: a navigation's own Request cannot be copied with options (Chrome throws); redirect 'manual' as a
    // navigation's, so a redirect goes back to the browser as one
    const res = await fetch(request.url, { cache: 'no-cache', credentials: 'include', redirect: 'manual' });
    if (isShellResponse(request, res)) {
      const copy = res.clone();
      // Keep the worker alive until the shell is stored and stale hashed assets are pruned.
      event.waitUntil(
        (async () => {
          const html = await copy.clone().text();
          await cache.put(SHELL_URL, copy);
          await pruneAssets(cache, html);
        })().catch(() => undefined),
      );
    }
    return res;
  } catch {
    const cached = (await cache.match(SHELL_URL)) || (await cache.match(request, { ignoreSearch: true }));
    if (cached) return cached;
    return new Response(
      '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ngoại tuyến · Daily Listening</title><body style="font-family:system-ui,sans-serif;padding:24px;max-width:520px;margin:auto"><h1>Bạn đang ngoại tuyến</h1><p>Hãy kết nối mạng và tải lại trang. Sau lần mở đầu tiên, Daily Listening sẽ dùng được cả khi không có mạng.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }
}

/** A static lesson page: the network, else the copy kept when it was last read; the app is never put in its place. */
async function lessonPage(event) {
  // one copy per page, whatever a shared link carries after the `?`
  const { origin, pathname } = new URL(event.request.url);
  const page = origin + pathname;
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(event.request.url, { cache: 'no-cache', credentials: 'include', redirect: 'manual' });
    if (res.ok && res.type === 'basic') event.waitUntil(cache.put(page, res.clone()).catch(() => undefined));
    return res;
  } catch {
    const cached = await caches.match(page);
    if (cached) return cached;
    return new Response(
      '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ngoại tuyến</title><body style="font-family:system-ui,sans-serif;padding:24px;max-width:520px;margin:auto"><h1>Bạn đang ngoại tuyến</h1><p>Trang này chưa mở lần nào nên máy chưa có sẵn. Có mạng rồi hãy tải lại.</p><p><a href="' + SHELL_URL + '">Mở app</a>, các bài học trong app vẫn dùng được khi không có mạng.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }
}

/** An avatar: the cached copy of exactly this address (its ?v= included); a fresh one replaces older copies of the file. */
async function vrmCacheFirst(request) {
  const cache = await caches.open(VRM_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok && res.type === 'basic') {
    const path = new URL(request.url).pathname;
    const copy = res.clone();
    cache
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => new URL(k.url).pathname === path).map((k) => cache.delete(k))))
      .then(() => cache.put(request, copy))
      .catch(() => undefined);
  }
  return res;
}

/**
 * A hashed build file: this deploy's cache, then any kept deploy's (the same name is the same content: a tab still
 * running the previous deploy finds its lazy chunks there), then the network (stored in this deploy's cache).
 */
async function assetFirst(request) {
  const cache = await caches.open(CACHE);
  // ignoreVary: a module script is asked with an Origin header, the precache stored its copy without one, and a server
  // answering "Vary: Origin" (vite preview; GitHub Pages varies on Accept-Encoding) made every match miss, so a chunk
  // only an older deploy has was asked from the network and failed (seen 2026-11-29). A hashed name is its content.
  const cached = (await cache.match(request, { ignoreVary: true })) || (await caches.match(request, { ignoreVary: true }));
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok && res.type === 'basic') cache.put(request, res.clone()).catch(() => undefined);
  return res;
}

/**
 * Name of the clip cache for a manifest: its generatedAt, else styleVersion / version. A regenerated manifest gets a
 * fresh clip cache, so a clip remade under the same key is not served stale forever.
 */
function audioCacheNameFor(manifest) {
  let tag = '';
  if (manifest && typeof manifest === 'object') {
    const v = manifest.generatedAt ?? manifest.styleVersion ?? manifest.version;
    if (v !== undefined && v !== null) tag = String(v);
  }
  return AUDIO_CLIPS_PREFIX + (tag.replace(/[^A-Za-z0-9]/g, '').slice(0, 40) || 'none');
}

let audioCacheName = null;

/** The clip cache of the manifest seen last (remembered in AUDIO_META_CACHE across worker restarts). */
async function currentAudioCache() {
  if (!audioCacheName) {
    const meta = await caches.open(AUDIO_META_CACHE);
    const stored = await meta.match(AUDIO_TAG_URL);
    const name = stored ? (await stored.text()).trim() : '';
    audioCacheName = name.startsWith(AUDIO_CLIPS_PREFIX) ? name : audioCacheNameFor(null);
  }
  return caches.open(audioCacheName);
}

/**
 * file name → what says the clip is the same one (duration, engine), for the clips of a manifest that are in `files`.
 * Reads both forms (manifest.json, clips.json) into the same signature: a clip is carried over from one to the other. The
 * voice is in the key, so in the file name; `src` (the first place that plays it) moves when content is added, the clip
 * does not.
 */
function clipSignatures(manifest, files) {
  const out = new Map();
  if (!manifest || typeof manifest !== 'object') return out;
  const add = (f, d, eng) => out.set(f, (typeof d === 'number' && d > 0 ? d : 0) + (eng === 'kokoro' ? ' kokoro' : ''));
  if (typeof manifest.k === 'string' && Array.isArray(manifest.d)) {
    const kokoro = new Set(Array.isArray(manifest.eng) ? manifest.eng : []);
    manifest.k.split(' ').forEach((key, i) => {
      const f = key + '.mp3';
      if (files.has(f)) add(f, manifest.d[i], kokoro.has(key) ? 'kokoro' : null);
    });
    return out;
  }
  const clips = manifest.clips;
  if (!clips || typeof clips !== 'object' || Array.isArray(clips)) return out;
  for (const entry of Object.values(clips)) {
    const e = typeof entry === 'string' ? { f: entry } : entry && typeof entry === 'object' ? entry : null;
    if (e && files.has(e.f)) add(e.f, e.d, e.eng);
  }
  return out;
}

const clipFileOf = (url) => {
  const path = new URL(url).pathname;
  return path.slice(path.lastIndexOf('/') + 1);
};

/** The clips of `from` whose manifest entry is the same in `next` as in `prev` are copied into `to`, oldest first. */
async function carryClips(fromName, toName, prev, next) {
  if (!(await caches.keys()).includes(fromName)) return;
  const from = await caches.open(fromName);
  const kept = (await from.keys()).filter((r) => AUDIO_FILE_RE.test(new URL(r.url).pathname));
  const files = new Set(kept.map((r) => clipFileOf(r.url)));
  const before = clipSignatures(prev, files);
  const after = clipSignatures(next, files);
  if (!before.size || !after.size) return;
  const to = await caches.open(toName);
  for (const r of kept) {
    const f = clipFileOf(r.url);
    const sig = before.get(f);
    if (sig === undefined || sig !== after.get(f)) continue;
    const res = await from.match(r.url);
    if (res) await to.put(r.url, res);
  }
}

/**
 * The manifest kept in AUDIO_META_CACHE that the clip cache `cacheName` was named after: the first of `urls` that names
 * it, else the first there is (null when none).
 */
async function keptManifest(meta, urls, cacheName) {
  let first = null;
  for (const url of urls) {
    try {
      const res = await meta.match(url);
      const json = res ? await res.json() : null;
      if (json && audioCacheNameFor(json) === cacheName) return json;
      first = first ?? json;
    } catch {
      // not JSON: as if it were not there
    }
  }
  return first;
}

/**
 * A manifest came from the network: switch to its clip cache, carry over the clips that did not change since the
 * manifest kept before it (`prevUrls`: where to look in AUDIO_META_CACHE), and drop the clip caches of older manifests.
 */
async function adoptManifest(res, prevUrls = []) {
  let json = null;
  try {
    json = await res.json();
  } catch {
    return;
  }
  const name = audioCacheNameFor(json);
  const meta = await caches.open(AUDIO_META_CACHE);
  const stored = await meta.match(AUDIO_TAG_URL);
  const was = audioCacheName ?? (stored ? (await stored.text()).trim() : '');
  if (was && was !== name && was.startsWith(AUDIO_CLIPS_PREFIX)) {
    const prev = await keptManifest(meta, prevUrls, was);
    if (prev) await carryClips(was, name, prev, json).catch(() => undefined);
  }
  await meta.put(AUDIO_TAG_URL, new Response(name, { headers: { 'Content-Type': 'text/plain' } }));
  audioCacheName = name;
  const keys = await caches.keys();
  await Promise.all(keys.filter((k) => k.startsWith(AUDIO_CLIPS_PREFIX) && k !== name).map((k) => caches.delete(k)));
}

/** Earlier versions kept the manifest and the clips in one cache: move them to the new caches once. */
async function migrateLegacyAudio() {
  const keys = await caches.keys();
  if (!keys.includes(LEGACY_AUDIO_CACHE)) return;
  const old = await caches.open(LEGACY_AUDIO_CACHE);
  const meta = await caches.open(AUDIO_META_CACHE);
  const manifest = await old.match(AUDIO_MANIFEST_URL);
  if (manifest && !(await meta.match(AUDIO_MANIFEST_URL))) {
    const forTag = manifest.clone();
    await meta.put(AUDIO_MANIFEST_URL, manifest);
    await adoptManifest(forTag);
  }
  const target = await currentAudioCache();
  for (const r of await old.keys()) {
    if (!AUDIO_FILE_RE.test(new URL(r.url).pathname)) continue;
    const res = await old.match(r.url);
    if (res) await target.put(r.url, res);
  }
  await caches.delete(LEGACY_AUDIO_CACHE);
}

/** url → when it was last moved to the end of the clip cache (least recently used goes first). */
const audioTouched = new Map();

/** A clip served from the cache moves to the end of its list (Cache.put of an existing key re-appends it). */
async function touchAudio(cache, url, res) {
  const now = Date.now();
  const last = audioTouched.get(url);
  if (last !== undefined && now - last < AUDIO_TOUCH_MIN_MS) return;
  audioTouched.set(url, now);
  if (audioTouched.size > AUDIO_MAX_ENTRIES * 2) audioTouched.clear();
  await cache.put(url, res);
}

/** Drops the least recently used clips beyond AUDIO_MAX_ENTRIES (cache.keys() lists them oldest first). */
async function trimAudio(cache) {
  const reqs = (await cache.keys()).filter((r) => AUDIO_FILE_RE.test(new URL(r.url).pathname));
  const extra = reqs.length - AUDIO_MAX_ENTRIES;
  if (extra > 0) await Promise.all(reqs.slice(0, extra).map((r) => cache.delete(r)));
}

/**
 * The byte range a "Range: bytes=…" header asks for in a body of `size` bytes: { start, end } (end inclusive),
 * null when it is not one usable range (answer with the whole file), or 'unsatisfiable' (answer 416).
 */
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header || '').trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start;
  let end;
  if (m[1] === '') {
    const suffix = Number(m[2]); // "bytes=-500": the last 500 bytes
    if (suffix === 0) return 'unsatisfiable';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || end < start) return 'unsatisfiable';
  return { start, end };
}

/**
 * Answers a media request from a whole clip: a 206 with the asked-for bytes when the request carries a Range
 * header (Safari plays media from a service worker only that way), else the whole 200 as it is.
 */
async function rangeAware(request, full) {
  const header = request.headers.get('range');
  if (!header) return full;
  const blob = await full.blob();
  const type = full.headers.get('Content-Type') || 'audio/mpeg';
  const r = parseRange(header, blob.size);
  if (r === null) {
    return new Response(blob, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(blob.size), 'Accept-Ranges': 'bytes' } });
  }
  if (r === 'unsatisfiable') return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } });
  return new Response(blob.slice(r.start, r.end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': type,
      'Content-Length': String(r.end - r.start + 1),
      'Content-Range': 'bytes ' + r.start + '-' + r.end + '/' + blob.size,
      'Accept-Ranges': 'bytes',
    },
  });
}

/** url → the network fetch of a clip on its way (its Response is never read itself: each answer is a clone). */
const audioInflight = new Map();

/**
 * One network fetch of a clip, shared by every request for it until it is stored: resolves with the Response as soon
 * as it arrives; `stored` settles once a 200 is in the cache (or it was not stored).
 */
function fetchClipOnce(url, cache) {
  let flight = audioInflight.get(url);
  if (flight) return flight;
  const res = fetch(url, { credentials: 'same-origin' });
  const stored = res
    .then((r) => (r.ok && r.status === 200 && r.type === 'basic' ? cache.put(url, r.clone()).then(() => trimAudio(cache)) : undefined))
    .catch(() => undefined)
    .finally(() => {
      if (audioInflight.get(url) === flight) audioInflight.delete(url);
    });
  flight = { res, stored };
  audioInflight.set(url, flight);
  return flight;
}

/**
 * A shipped clip: from the audio cache, else fetched whole (no Range header: a 206 cannot be cached) and stored
 * for next time; a fetch already on its way is joined. Either way a Range request gets a 206 cut from the whole
 * file (rangeAware).
 */
async function audioCacheFirst(event) {
  const url = event.request.url;
  const cache = await currentAudioCache();
  const cached = await cache.match(url);
  if (cached) {
    event.waitUntil(touchAudio(cache, url, cached.clone()).catch(() => undefined));
    return rangeAware(event.request, cached);
  }
  const flight = fetchClipOnce(url, cache);
  event.waitUntil(flight.stored);
  const net = await flight.res;
  if (net.ok && net.status === 200 && net.type === 'basic') return rangeAware(event.request, net.clone());
  return net.clone();
}

/**
 * The clip manifest (clips.json, or manifest.json for a tab of an earlier deploy): network-first, kept in
 * AUDIO_META_CACHE so it outlives the per-deploy cache. A network that has not answered within
 * AUDIO_MANIFEST_NETWORK_TIMEOUT_MS (stalled, very slow) or fails gets the cached copy instead; the fetch still finishes
 * into the cache. Without a cached copy it waits for the network.
 */
async function audioManifestNetworkFirst(event, url) {
  const { request } = event;
  const meta = await caches.open(AUDIO_META_CACHE);
  const own = await meta.match(url);
  const tagged = !!(await meta.match(AUDIO_TAG_URL));
  // never the other way round: an earlier deploy's tab cannot read the short form
  const cached = own || (url === AUDIO_COMPACT_URL ? await meta.match(AUDIO_MANIFEST_URL) : undefined);
  let storing = Promise.resolve();
  const network = fetch(request).then((res) => {
    if (res.ok && res.status === 200 && res.type === 'basic') {
      const etag = res.headers.get('ETag');
      if (tagged && own && etag && own.headers.get('ETag') === etag) return res; // the copy already kept and adopted
      const forCache = res.clone();
      const forTag = res.clone();
      storing = (async () => {
        // stored last: a worker stopped half-way keeps the older copy (and its ETag), so the next load does it all again
        await adoptManifest(forTag, url === AUDIO_COMPACT_URL ? [AUDIO_COMPACT_URL, AUDIO_MANIFEST_URL] : [AUDIO_MANIFEST_URL, AUDIO_COMPACT_URL]);
        await meta.put(url, forCache);
      })().catch(() => undefined);
    }
    return res;
  });
  event.waitUntil(network.then(() => storing, () => undefined));
  if (!cached) return network;
  // the cached copy, marked: it may predate clips added since, so the app asks again once the network copy is in
  const stale = () => {
    const headers = new Headers(cached.headers);
    headers.set(AUDIO_MANIFEST_STALE_HEADER, 'cached');
    return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers });
  };
  return new Promise((resolve) => {
    let settled = false;
    const answer = (res) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(res);
    };
    const timer = setTimeout(() => answer(stale()), AUDIO_MANIFEST_NETWORK_TIMEOUT_MS);
    network.then(
      // a server error gets the cached copy; a 404 / 410 (no clips any more) is passed on as it is
      (res) => answer(res.ok || res.status === 404 || res.status === 410 ? res : stale()),
      () => answer(stale()),
    );
  });
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res.ok && res.type === 'basic') cache.put(request, res.clone()).catch(() => undefined);
    return res;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // never cache cross-origin (YouTube, etc.)
  if (!url.href.startsWith(SCOPE_URL.href)) return;

  if (request.mode === 'navigate' && (url.pathname + '/').startsWith(PAGES_PATH)) {
    event.respondWith(lessonPage(event));
  } else if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(event));
  } else if (url.pathname.startsWith(ASSETS_PATH)) {
    event.respondWith(assetFirst(request));
  } else if (url.pathname.startsWith(AUDIO_PATH) && AUDIO_FILE_RE.test(url.pathname)) {
    event.respondWith(audioCacheFirst(event));
  } else if (url.pathname.startsWith(VRM_PATH) && url.pathname.endsWith('.vrm')) {
    event.respondWith(vrmCacheFirst(request));
  } else if (url.pathname === AUDIO_PATH + AUDIO_COMPACT_NAME) {
    event.respondWith(audioManifestNetworkFirst(event, AUDIO_COMPACT_URL));
  } else if (url.pathname === AUDIO_PATH + AUDIO_MANIFEST_NAME) {
    event.respondWith(audioManifestNetworkFirst(event, AUDIO_MANIFEST_URL));
  } else if (url.pathname === new URL('./sw.js', SCOPE_URL).pathname) {
    // let the browser handle its own update checks
  } else {
    event.respondWith(networkFirst(request));
  }
});
