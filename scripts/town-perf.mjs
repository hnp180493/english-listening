#!/usr/bin/env node
/**
 * Where the town's time goes: a scripted walk through the 3D town and through Westbay in headless Edge, against a
 * PRODUCTION build, with what each frame cost on the main thread written down (docs/town.md §38).
 *
 *   node scripts/town-perf.mjs --label before          builds dist-probe/ if missing, then walks both
 *   node scripts/town-perf.mjs --build --label after   builds dist-probe/ again first (after a change)
 *   … --only town | --only city                        one of the two walks
 *   … --secs 60                                        how long each walk lasts after the town shows
 *   … --tier low|medium|high|ultra|auto                "Đồ họa" (core/town/graphics.ts) set before the page loads (default: as stored, auto)
 *   … --w 960 --h 600                                  the window
 *   … --build --build-only                             make the build and stop
 *   … --from 2026-12-22T03:00:00Z | now                the moment the page's clock starts at (the game's hour, its weather and who is
 *                                                      out all hang on it) and, with it, the same random numbers: two builds meet the
 *                                                      same town. Default: the moment above; now = the real clock, real chance
 *   … --src <checkout> --dist <abs folder>             build and walk another checkout (the "before" of a change)
 *   … --adaptive                                       let the engine step its detail down during the walk (held by
 *                                                      default: on a software renderer it always steps down, and
 *                                                      switching shadows off recompiles every shader, in both builds)
 *   … --names                                          build unminified (function names in long frames and --alloc)
 *   … --cpu                                            sample the CPU over the walk (V8 profiler); print the top functions by self and inclusive time;
 *                                                      the whole profile goes to .perf/<label>-<walk>.cpuprofile
 *   … --alloc                                          sample the JS allocations over the walk; print the top places
 *
 * The build is `vite build` with VITE_TOWN_PROBE=1 into dist-probe/ (src/features/town/three/probe.ts): the shipped
 * code, plus `?r=soft` (draw on the software renderer: this machine has no graphics card) and the engine on
 * window.__town3d. Served by a small server of this script. The admin sandbox is on (everybody about) and the service worker is kept
 * out (its precache would look like loads mid-walk).
 *
 * Measured, from the moment the town shows (the loading card gone):
 *   - each frame's main-thread time, split: sim.update, the people (syncPeople), town.update, renderer.render (the
 *     submission of the draw calls: on a software renderer the drawing itself happens in the GPU process), the 2D
 *     overlay, the sky canvas;
 *   - long tasks (> 50 ms) and long animation frames with the scripts that ran in them;
 *   - garbage collections (a trace of the v8 GC events) and the JS heap growth per frame (allocation rate);
 *   - renderer.info: draw calls, triangles, geometries, textures, programs, and every program compiled after the
 *     town showed (with the step of the walk it happened in);
 *   - React commits per second (a stand-in devtools hook; works in a production build);
 *   - scripts, avatars (.vrm), models (.glb) and pictures fetched after the town showed.
 * GPU time is NOT measured: a software renderer says nothing of a real graphics card.
 *
 * Writes .perf/<label>-<walk>.json and prints a summary.
 */
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { guardBrowser, NO_RELAUNCH } from './gentle.mjs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : d;
};
const has = (n) => args.includes('--' + n);
const LABEL = opt('label', 'run');
const SECS = +opt('secs', 60);
const W = +opt('w', 960);
const H = +opt('h', 600);
const PORT = +opt('port', 4188);
const ONLY = opt('only', '');
const TIER = opt('tier', '');
// --src <folder>: build another checkout (e.g. a worktree of the commit before a change) into --dist (absolute)
const SRC = opt('src', '.');
const DIST = opt('dist', 'dist-probe');
const FROM = opt('from', '2026-12-22T03:00:00Z');
const NAMES = has('names');
const ALLOC = has('alloc');
const CPU = has('cpu');
const ADAPTIVE = has('adaptive');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── the probe build ──
// (public/ is not copied: 35,000 clips, a minute each time and half a gigabyte a build. The little server below reads
// what the build does not have from public/ itself. Only sw.js is needed by the build's own plugin.)
if (has('build') || !existsSync(join(DIST, 'index.html'))) {
  const out = resolve(SRC, DIST);
  console.log('building', out, '(VITE_TOWN_PROBE=1)', SRC === '.' ? '' : 'from ' + SRC);
  rmSync(join(out, 'assets'), { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  copyFileSync(join(SRC, 'public', 'sw.js'), join(out, 'sw.js'));
  const config = { logLevel: 'warn', build: { outDir: out, emptyOutDir: false, copyPublicDir: false, ...(NAMES ? { minify: false } : {}) } };
  const code = `import('vite').then((v) => v.build(${JSON.stringify(config)})).catch((e) => { console.error(e); process.exit(1); })`;
  const r = spawnSync(process.execPath, ['-e', code], { stdio: 'inherit', cwd: SRC, env: { ...process.env, VITE_TOWN_PROBE: '1' } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
if (has('build-only')) process.exit(0);

const base = `http://localhost:${PORT}/`;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, base).pathname)).replace(/^[\\/]+/, '') || 'index.html';
  const file = path.startsWith('..') ? undefined : [join(DIST, path), join(SRC, 'public', path)].find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return void res.writeHead(404).end();
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'max-age=3600' });
  createReadStream(file).pipe(res);
});
await new Promise((ok, no) => {
  server.once('error', (e) => no(new Error(`port ${PORT}: ${e.message} (another run? pass --port)`)));
  server.listen(PORT, ok);
});

// Runs before the page's own scripts: a React devtools hook that counts commits, the long-task observers, no service
// worker. (A production React calls the hook's onCommitFiberRoot on every commit.)
const INIT = `(() => {
  if (${JSON.stringify(FROM)} !== 'now') {
    const RealDate = Date;
    const off = RealDate.parse(${JSON.stringify(FROM)}) - RealDate.now();
    const now = () => RealDate.now() + off;
    window.Date = new Proxy(RealDate, { construct: (D, a) => (a.length ? new D(...a) : new D(now())), get: (D, k) => (k === 'now' ? now : D[k]) });
    let seed = 20261222;
    Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const P = (window.__perf = { commits: [], longTasks: [], loafs: [], marks: [] });
  let id = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    isDisabled: false, supportsFiber: true, renderers: new Map(),
    inject(r) { id++; this.renderers.set(id, r); return id; },
    onScheduleFiberRoot() {}, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {}, setStrictMode() {},
    onCommitFiberRoot(_id, root) {
      // how many components ran this commit (PerformedWork = 1 in the fiber flags)
      let n = 0, top = null;
      const stack = [root.current];
      let guard = 0;
      while (stack.length && guard++ < 20000) {
        const f = stack.pop();
        if (f.flags & 1 && typeof f.type === 'function') { n++; if (!top) top = f.type.displayName || f.type.name || '?'; }
        if (f.child) stack.push(f.child);
        if (f.sibling) stack.push(f.sibling);
      }
      P.commits.push({ at: performance.now(), n, top });
    },
  };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) P.longTasks.push({ at: e.startTime, ms: e.duration }); }).observe({ type: 'longtask', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (e.duration < 50) continue;
        P.loafs.push({ at: e.startTime, ms: e.duration, block: e.blockingDuration, render: e.renderStart ? e.startTime + e.duration - e.renderStart : 0,
          scripts: (e.scripts || []).map((s) => ({ ms: Math.round(s.duration), inv: String(s.invoker || '').slice(0, 80), fn: s.sourceFunctionName || '', src: String(s.sourceURL || '').split('/').pop() + ':' + (s.sourceCharPosition ?? '') })).sort((a, b) => b.ms - a.ms).slice(0, 4) });
      }
    }).observe({ type: 'long-animation-frame', buffered: true });
  } catch {}
})();`;

// Put into the page once the engine is up: every frame's parts timed (the engine's own methods wrapped).
const PROBE = `(() => {
  const e = window.__town3d; const P = window.__perf;
  if (!e || P.frames) return false;
  P.frames = [];
  P.programs = [];
  // the detail held where it is now: the slow-frame step down off (setQuality; setDetail in a build of 5c737a03)
  if (!${ADAPTIVE}) for (const k of ['setQuality', 'setDetail']) if (typeof e[k] === 'function') e[k] = () => {};
  P.step = 'start';
  const r = e.renderer;
  const cur = { sim: 0, people: 0, town: 0, render: 0, overlay: 0, sky: 0, extras: 0 };
  // the JS heap's growth inside each part (precise memory info: --enable-precise-memory-info), a GC inside it aside
  const kb = { sim: 0, people: 0, town: 0, render: 0, overlay: 0, sky: 0, extras: 0 };
  P.kb = { sim: 0, people: 0, town: 0, render: 0, overlay: 0, sky: 0, extras: 0, other: 0 };
  const mem = performance.memory;
  const wrap = (obj, name, key) => {
    const f = obj[name];
    if (typeof f !== 'function') return;
    obj[name] = function (...a) {
      const t = performance.now(); const h = mem ? mem.usedJSHeapSize : 0;
      try { return f.apply(this, a); } finally { cur[key] += performance.now() - t; const d = mem ? mem.usedJSHeapSize - h : 0; if (d > 0) kb[key] += d; }
    };
  };
  wrap(e.sim, 'update', 'sim');
  wrap(e, 'syncPeople', 'people');
  wrap(e.town, 'update', 'town');
  wrap(r, 'render', 'render');
  wrap(e, 'drawOverlay', 'overlay');
  wrap(e, 'drawSky', 'sky');
  // (Westbay's traffic, its drivers and the police: engine3d addExtra)
  const wrapped = new WeakSet();
  const wrapExtras = () => {
    for (const x of e.extras ?? []) if (!wrapped.has(x)) { wrapped.add(x); wrap(x, 'update', 'extras'); }
  };
  let progs = r.info.programs ? r.info.programs.length : 0;
  const f0 = e.frame;
  e.frame = (now) => {
    for (const k in cur) { cur[k] = 0; kb[k] = 0; }
    // (added again whenever its page renders anew)
    wrapExtras();
    const t = performance.now();
    const h0 = mem ? mem.usedJSHeapSize : 0;
    f0(now);
    const ms = performance.now() - t;
    const all = mem ? Math.max(0, mem.usedJSHeapSize - h0) : 0;
    let parts = 0;
    for (const k in kb) { P.kb[k] += kb[k]; parts += kb[k]; }
    P.kb.other += Math.max(0, all - parts);
    const i = r.info;
    const np = i.programs ? i.programs.length : 0;
    if (np > progs) {
      // which materials the new programs were made for (what the scene drawn holds; a shadow pass's own depth
      // materials are not in it: those read "?")
      const fresh = new Set(i.programs.slice(progs));
      const who = new Map();
      (e.room ? e.room.scene : e.town.scene).traverse((o) => {
        const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        for (const m of ms) {
          const pr = r.properties.get(m).currentProgram;
          if (pr && fresh.has(pr) && !who.has(pr)) { let path = o.name || ''; let q = o.parent; for (let k = 0; q && k < 4; k++, q = q.parent) path = (q.name || '·') + '/' + path; who.set(pr, m.type + (m.name ? ' ' + m.name : '') + ' @' + path); }
        }
      });
      P.programs.push({ at: t, n: np - progs, step: P.step, ms: Math.round(ms), room: !!e.room, names: [...fresh].map((x) => who.get(x) ?? '? ' + String(x.cacheKey ?? '').slice(0, 60)) });
    }
    progs = np;
    P.frames.push({ at: t, ms, sim: cur.sim, people: cur.people, town: cur.town, render: cur.render, overlay: cur.overlay, sky: cur.sky, extras: cur.extras,
      heap: performance.memory ? performance.memory.usedJSHeapSize : 0, calls: i.render.calls, tris: i.render.triangles,
      geo: i.memory.geometries, tex: i.memory.textures, progs: np, room: !!e.room, step: P.step });
  };
  P.readyAt = performance.now();
  return true;
})()`;

const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
if (!exe) throw new Error('no Edge / Chrome');

async function walk(kind) {
  const profile = mkdtempSync(join(tmpdir(), 'nna-perf-'));
  const port = 9600 + Math.floor(Math.random() * 150);
  const proc = spawn(
    exe,
    ['--headless=new', NO_RELAUNCH, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--enable-gpu', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-precise-memory-info', `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio', 'about:blank'],
    { stdio: 'ignore' },
  );
  guardBrowser(proc, { maxMin: 60 });
  let ws;
  try {
    let wsUrl = null;
    for (let i = 0; i < 100 && !wsUrl; i++) {
      try {
        wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
      } catch {
        // not up yet
      }
      if (!wsUrl) await sleep(150);
    }
    if (!wsUrl) throw new Error('browser did not start');
    ws = new WebSocket(wsUrl);
    await new Promise((r, j) => {
      ws.onopen = r;
      ws.onerror = j;
    });
    let n = 0;
    const waiting = new Map();
    const errors = [];
    const fetched = [];
    const gcs = [];
    let syncTs = null;
    let traceDone = null;
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300));
      if (m.method === 'Network.requestWillBeSent') fetched.push({ wall: m.params.wallTime, url: m.params.request.url });
      if (m.method === 'Tracing.dataCollected') {
        for (const t of m.params.value) {
          if (t.name === 'MinorGC' || t.name === 'MajorGC') gcs.push({ ts: t.ts, ms: (t.dur ?? 0) / 1000, kind: t.name });
          else if (t.name === 'TimeStamp' && t.args?.data?.message === 'perf-sync') syncTs = t.ts;
        }
      }
      if (m.method === 'Tracing.tracingComplete') traceDone?.();
      const w = waiting.get(m.id);
      if (!w) return;
      waiting.delete(m.id);
      if (m.error) w.reject(new Error(m.error.message));
      else w.resolve(m.result);
    };
    // (every call answers within 90 s, or the walk fails saying which: a hang is never silent)
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++n;
        const timer = setTimeout(() => {
          waiting.delete(id);
          reject(new Error(`${method} did not answer in 90 s`));
        }, 90000);
        waiting.set(id, { resolve: (v) => (clearTimeout(timer), resolve(v)), reject: (e) => (clearTimeout(timer), reject(e)) });
        ws.send(JSON.stringify({ id, method, params }));
      });
    const run = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Network.enable');
    // (the service worker's precache is its own target, not these requests; the page's own fetches skip it)
    await send('Network.setBypassServiceWorker', { bypass: true });
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    // the admin sandbox (everything open, everybody about) and "Đồ họa", set on the app's origin first
    await send('Page.navigate', { url: base + '#/' });
    await sleep(2500);
    const tierJs = TIER ? `for (const p of ['nghe-noi-am:', 'nghe-noi-am-admin:']) localStorage.setItem(p + 'graphics', ${JSON.stringify(JSON.stringify(TIER))});` : '';
    await run(`localStorage.setItem('nghe-noi-am-device:admin', '1'); ${tierJs} true`);
    await send('Page.addScriptToEvaluateOnNewDocument', { source: INIT });
    const hash = kind === 'city' ? '#/town?at=city&r=soft' : '#/town?r=soft';
    await send('Page.navigate', { url: base + '?perf=1' + hash }); // (a new document: the init script runs)
    // the town shows once its loading card is gone (engine ready)
    const t0 = Date.now();
    let ok = false;
    while (Date.now() - t0 < 180000) {
      await sleep(1000);
      ok = await run(`!!(window.__town3d && window.__town3d.statistics && window.__town3d.statistics.ready)`).catch(() => false);
      if (ok) break;
    }
    if (!ok) throw new Error(kind + ': the town never showed');
    const bootS = (Date.now() - t0) / 1000;
    console.log(`  ${kind} showed after ${bootS} s`);
    await run(PROBE);
    if (ALLOC) {
      await send('HeapProfiler.enable');
      await send('HeapProfiler.startSampling', { samplingInterval: 16384, includeObjectsCollectedByMinorGC: true });
    }
    if (CPU) {
      await send('Profiler.enable');
      await send('Profiler.setSamplingInterval', { interval: 400 });
      await send('Profiler.start');
    }
    if (!ALLOC && !CPU) await send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-v8.gc', transferMode: 'ReportEvents' });
    await sleep(300);
    const syncPage = await run(`(console.timeStamp('perf-sync'), performance.now())`);
    const wallAt = await run(`Date.now()`);
    void wallAt;
    const netStart = fetched.length;
    const startWall = Date.now();
    const step = (s) => run(`window.__perf.step = ${JSON.stringify(s)}; window.__perf.marks.push({ at: performance.now(), s: ${JSON.stringify(s)} }); true`);
    const at = (s) => sleep(Math.max(0, startWall + s * 1000 - Date.now()));
    const E = (js) => run(`(() => { const e = window.__town3d; ${js} })()`).catch((err) => 'ERR ' + err.message.slice(0, 120));
    const log = [];
    const did = async (s, js) => {
      await step(s);
      const r = await E(js);
      log.push(`${((Date.now() - startWall) / 1000).toFixed(1)}s ${s}: ${JSON.stringify(r)}`);
      console.log('  ' + log.at(-1));
    };
    // the walk, the same for every run (seconds after the town showed, scaled to --secs)
    const k = SECS / 60;
    const residents = `[...e.sim.residents.values()].filter((r) => !r.hidden).map((r) => ({ id: r.id, d: Math.hypot(r.x - e.sim.player.x, r.y - e.sim.player.y) })).sort((a, b) => a.d - b.d)`;
    await step('idle');
    await at(3 * k);
    await did('walk-far', `const rs = ${residents}; const r = rs[Math.floor(rs.length * 0.7)] || rs[rs.length - 1]; return r ? (e.walkTo(r.id) && r.id) : 'nobody';`);
    await at(13 * k);
    await did('keys', `e.key('KeyW', true); return true;`);
    await at(17 * k);
    await did('keys-turn', `e.key('KeyD', true); return true;`);
    await at(20 * k);
    await did('keys-run', `e.key('KeyD', false); e.key('ShiftLeft', true); return true;`);
    await at(24 * k);
    await did('talk-panel', `e.key('KeyW', false); e.key('ShiftLeft', false); const rs = ${residents}; const r = rs[0]; if (!r || !e.cb.onTalk) return 'no talk'; e.cb.onTalk(r.id, true); return r.id;`);
    await at(30 * k);
    await step('talk-close');
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await E(`e.endTalk(); return true;`);
    await at(33 * k);
    await did('room', `const rs = ${residents}; for (const r of rs) { if (e.talkAt(r.id, { kind: 'inside', room: r.id }, { instant: true }, () => {})) return r.id; } return 'no room';`);
    await at(36 * k);
    await step('in-room');
    await at(41 * k);
    await did('room-out', `e.endTalk(); return true;`);
    await at(44 * k);
    await did('ride', `const p = e.sim.player; const rides = e.rides.map((r, i) => ({ i, d: Math.hypot(r.x - p.x, r.y - p.y), r })).filter((x) => !x.r.own).sort((a, b) => a.d - b.d); const x = rides[0]; if (!x) return 'no ride'; e.sim.placePlayer({ x: x.r.x + 0.9, y: x.r.y }, 0); return x.r.kind;`);
    await at(45 * k);
    await did('ride-on', `const on = e.toggleRide(true); e.key('KeyW', true); return on;`);
    await at(49 * k);
    await did('ride-turn', `e.key('KeyA', true); return true;`);
    await at(52 * k);
    await did('ride-off', `e.key('KeyA', false); e.key('KeyW', false); return e.toggleRide(true);`);
    await at(54 * k);
    await did('walk-far-2', `const rs = ${residents}; const r = rs[rs.length - 1]; return r ? (e.walkTo(r.id) && r.id) : 'nobody';`);
    await at(SECS);
    await step('end');
    const P = await run(`(() => { const P = window.__perf; return { kb: P.kb, frames: P.frames, programs: P.programs, commits: P.commits, longTasks: P.longTasks, loafs: P.loafs, marks: P.marks, readyAt: P.readyAt, stats: window.__town3d.statistics, parallelCompile: window.__town3d.renderer.extensions.has('KHR_parallel_shader_compile'), info: { programs: window.__town3d.renderer.info.programs.length, geo: window.__town3d.renderer.info.memory.geometries, tex: window.__town3d.renderer.info.memory.textures }, dpr: window.devicePixelRatio, gl: (() => { try { const g = window.__town3d.renderer.getContext(); const x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?'; } catch { return '?'; } })() }; })()`);
    let allocTop = null;
    if (ALLOC) {
      const { profile } = await send('HeapProfiler.stopSampling');
      const self = new Map();
      const total = { b: 0 };
      const walkNode = (node, path) => {
        const cf = node.callFrame;
        const name = `${cf.functionName || '(anon)'} ${cf.url.split('/').pop()}:${cf.lineNumber + 1}`;
        const own = node.selfSize;
        total.b += own;
        if (own) {
          const key = name + '  <  ' + path.slice(-3).reverse().join(' < ');
          self.set(key, (self.get(key) ?? 0) + own);
        }
        for (const c of node.children) walkNode(c, [...path, cf.functionName || '(anon)']);
      };
      walkNode(profile.head, []);
      allocTop = { totalMb: +(total.b / 1048576).toFixed(1), top: [...self].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, b]) => `${(b / 1048576).toFixed(1)} MB  ${k}`) };
    }
    let cpuTop = null;
    if (CPU) {
      const { profile } = await send('Profiler.stop');
      // (the whole profile too: Edge's Performance panel opens it)
      mkdirSync('.perf', { recursive: true });
      writeFileSync(join('.perf', `${LABEL}-${kind}.cpuprofile`), JSON.stringify(profile));
      const byId = new Map(profile.nodes.map((n) => [n.id, n]));
      const parent = new Map();
      for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
      const self = new Map();
      const incl = new Map();
      const label = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
      let total = 0;
      profile.samples.forEach((id, i) => {
        const dt = (profile.timeDeltas[i] ?? 0) / 1000;
        total += dt;
        const n = byId.get(id);
        if (!n) return;
        const k = label(n);
        self.set(k, (self.get(k) ?? 0) + dt);
        const seen = new Set();
        for (let q = id; q !== undefined; q = parent.get(q)) {
          const kk = label(byId.get(q));
          if (seen.has(kk)) continue;
          seen.add(kk);
          incl.set(kk, (incl.get(kk) ?? 0) + dt);
        }
      });
      const top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([n, ms]) => `${ms.toFixed(0)} ms  ${n}`);
      // The hitches one by one: stretches of 50 ms or more with no idle sample between, and what ran in each (the
      // functions of the app on the stack longest). Two tasks with no gap between them read as one stretch.
      const stretches = [];
      let cur = null;
      profile.samples.forEach((id, i) => {
        const dt = (profile.timeDeltas[i + 1] ?? 0) / 1000;
        const name = byId.get(id)?.callFrame.functionName;
        if (name === '(idle)' || name === '(program)') {
          if (name === '(idle)' || dt > 2) cur = null;
          return;
        }
        if (!cur) stretches.push((cur = { ms: 0, by: new Map() }));
        cur.ms += dt;
        const seen = new Set();
        for (let q = id; q !== undefined; q = parent.get(q)) {
          const kk = label(byId.get(q));
          if (seen.has(kk) || /^\((root|anon)/.test(kk)) continue;
          seen.add(kk);
          cur.by.set(kk, (cur.by.get(kk) ?? 0) + dt);
        }
      });
      const hitches = stretches.filter((x) => x.ms >= 50).sort((a, b) => b.ms - a.ms);
      cpuTop = {
        totalMs: Math.round(total),
        self: top(self, 60),
        inclusive: top(incl, 140),
        hitches: { count: hitches.length, over100: hitches.filter((h) => h.ms >= 100).length, totalMs: Math.round(hitches.reduce((a, h) => a + h.ms, 0)), worst: hitches.slice(0, 40).map((h) => ({ ms: Math.round(h.ms), top: top(h.by, 14) })) },
      };
    }
    const traced = new Promise((r) => (traceDone = r));
    if (!ALLOC && !CPU) await send('Tracing.end');
    else traceDone?.();
    await Promise.race([traced, sleep(20000)]);
    const from = P.readyAt;
    const end = P.marks.find((m) => m.s === 'end')?.at ?? Infinity;
    const inWalk = (x) => x.at >= from && x.at <= end;
    const mins = (end - from) / 60000;
    const frames = P.frames.filter(inWalk);
    // GC: trace µs → page ms through the sync stamp
    const gcList = syncTs === null ? [] : gcs.map((g) => ({ at: syncPage + (g.ts - syncTs) / 1000, ms: g.ms, kind: g.kind })).filter(inWalk);
    const stepAt = (t) => [...P.marks].reverse().find((m) => m.at <= t)?.s ?? '?';
    const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
    const pct = (a, q) => {
      const s = [...a].sort((x, y) => x - y);
      return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0;
    };
    let alloc = 0;
    for (let i = 1; i < frames.length; i++) alloc += Math.max(0, frames[i].heap - frames[i - 1].heap);
    const avg = (key) => +(sum(frames, (f) => f[key]) / Math.max(1, frames.length)).toFixed(2);
    const network = fetched.slice(netStart).map((f) => ({ t: +(f.wall * 1000 - startWall).toFixed(0), url: f.url.replace(base, '').split('?')[0] })).filter((f) => !/^data:|^blob:/.test(f.url));
    const kindOf = (u) => (/\.js$/.test(u) ? 'js' : /\.vrm$/.test(u) ? 'vrm' : /\.glb$/.test(u) ? 'glb' : /\.(mp3|wav|ogg)$/.test(u) ? 'audio' : /\.(png|jpe?g|webp|avif)$/.test(u) ? 'image' : 'other');
    const byKind = {};
    for (const f of network) byKind[kindOf(f.url)] = (byKind[kindOf(f.url)] ?? 0) + 1;
    const commitsIn = P.commits.filter(inWalk);
    const commitTop = {};
    for (const c of commitsIn) commitTop[c.top ?? '?'] = (commitTop[c.top ?? '?'] ?? 0) + 1;
    const longIn = P.longTasks.filter(inWalk);
    const out = {
      label: LABEL,
      walk: kind,
      tier: TIER || 'stored',
      window: `${W}x${H}`,
      gl: P.gl,
      parallelCompile: P.parallelCompile,
      detailHeld: !ADAPTIVE,
      bootSeconds: bootS,
      minutes: +mins.toFixed(2),
      frames: frames.length,
      fps: +(frames.length / ((end - from) / 1000)).toFixed(2),
      frameCpuMs: { avg: avg('ms'), p50: +pct(frames.map((f) => f.ms), 0.5).toFixed(2), p95: +pct(frames.map((f) => f.ms), 0.95).toFixed(2), max: +Math.max(0, ...frames.map((f) => f.ms)).toFixed(1) },
      partsAllocKbPerFrame: Object.fromEntries(Object.entries(P.kb).map(([k, v]) => [k, +(v / 1024 / Math.max(1, frames.length)).toFixed(1)])),
      partsAvgMs: { sim: avg('sim'), people: avg('people'), town: avg('town'), render: avg('render'), overlay: avg('overlay'), sky: avg('sky'), extras: avg('extras') },
      framesOver: { '16ms': frames.filter((f) => f.ms > 16).length, '33ms': frames.filter((f) => f.ms > 33).length, '50ms': frames.filter((f) => f.ms > 50).length },
      worstFrames: [...frames].sort((a, b) => b.ms - a.ms).slice(0, 8).map((f) => ({ ms: +f.ms.toFixed(1), step: f.step, sim: +f.sim.toFixed(1), people: +f.people.toFixed(1), town: +f.town.toFixed(1), render: +f.render.toFixed(1), overlay: +f.overlay.toFixed(1), extras: +f.extras.toFixed(1) })),
      longTasksPerMin: +(longIn.length / mins).toFixed(1),
      longTasks: longIn.map((l) => ({ ms: Math.round(l.ms), step: stepAt(l.at) })),
      longFrames: P.loafs.filter(inWalk).sort((a, b) => b.ms - a.ms).slice(0, 10).map((l) => ({ ms: Math.round(l.ms), step: stepAt(l.at), scripts: l.scripts })),
      gc: { perMin: +(gcList.length / mins).toFixed(1), minor: gcList.filter((g) => g.kind === 'MinorGC').length, major: gcList.filter((g) => g.kind === 'MajorGC').length, totalMs: +sum(gcList, (g) => g.ms).toFixed(1), over5ms: gcList.filter((g) => g.ms > 5).map((g) => ({ ms: +g.ms.toFixed(1), kind: g.kind, step: stepAt(g.at) })) },
      heap: { allocKbPerFrame: +(alloc / 1024 / Math.max(1, frames.length)).toFixed(1), allocMbPerMin: +(alloc / 1048576 / mins).toFixed(1), endMb: +((frames.at(-1)?.heap ?? 0) / 1048576).toFixed(1) },
      draw: { callsAvg: avg('calls'), callsMax: Math.max(0, ...frames.map((f) => f.calls)), trisAvg: Math.round(avg('tris')), geometriesEnd: P.info.geo, texturesEnd: P.info.tex, programsEnd: P.info.programs },
      programsMidWalk: { count: sum(P.programs.filter(inWalk), (p) => p.n), events: P.programs.filter(inWalk).map((p) => ({ n: p.n, step: p.step, frameMs: p.ms, room: p.room, names: p.names })) },
      react: { commitsPerSec: +(commitsIn.length / ((end - from) / 1000)).toFixed(2), commits: commitsIn.length, componentsPerCommitAvg: +(sum(commitsIn, (c) => c.n) / Math.max(1, commitsIn.length)).toFixed(1), firstComponent: commitTop },
      fetchedMidWalk: { byKind, list: network.filter((f) => kindOf(f.url) !== 'audio').slice(0, 40) },
      steps: log,
      alloc: allocTop,
      cpu: cpuTop,
      engineStats: P.stats,
      errors: errors.slice(0, 8),
    };
    mkdirSync('.perf', { recursive: true });
    writeFileSync(join('.perf', `${LABEL}-${kind}.json`), JSON.stringify(out, null, 1));
    return out;
  } finally {
    try {
      ws?.close();
    } catch {
      // closed
    }
    proc.kill();
    await sleep(600);
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 });
    } catch {
      // Windows still holds it
    }
  }
}

const results = [];
try {
  for (const kind of ['town', 'city']) {
    if (ONLY && ONLY !== kind) continue;
    console.log(`walking ${kind} for ${SECS}s …`);
    const r = await walk(kind);
    results.push(r);
    console.log(
      `${kind}: boot ${r.bootSeconds}s, ${r.frames} frames (${r.fps} fps on ${r.gl}); frame cpu avg ${r.frameCpuMs.avg} p95 ${r.frameCpuMs.p95} max ${r.frameCpuMs.max} ms; parts ${JSON.stringify(r.partsAvgMs)}\n` +
        `  long tasks/min ${r.longTasksPerMin}; GC/min ${r.gc.perMin} (${r.gc.totalMs} ms, ${r.gc.over5ms.length} over 5 ms); alloc ${r.heap.allocKbPerFrame} kB/frame; calls ${r.draw.callsAvg} avg / ${r.draw.callsMax} max, tris ${r.draw.trisAvg}; programs mid-walk ${r.programsMidWalk.count}; React ${r.react.commitsPerSec}/s; fetched ${JSON.stringify(r.fetchedMidWalk.byKind)}`,
    );
    if (r.errors.length) console.log('  errors:', r.errors);
    if (r.cpu) console.log(`  cpu profile (${r.cpu.totalMs} ms sampled)\n  -- self:\n   ${r.cpu.self.slice(0, 35).join('\n   ')}\n  -- inclusive:\n   ${r.cpu.inclusive.slice(0, 45).join('\n   ')}\n  -- hitches (50 ms or more): ${r.cpu.hitches.count}, ${r.cpu.hitches.totalMs} ms in all`);
    if (r.alloc) console.log(`  allocations (sampled, ${r.alloc.totalMb} MB):\n   ${r.alloc.top.slice(0, 25).join('\n   ')}`);
  }
} finally {
  server.close();
  server.closeAllConnections();
}
