#!/usr/bin/env node
/**
 * How fast the app opens and how its study pages move, against a PRODUCTION build in headless Edge (docs/performance.md).
 * The 3D town's frames have a script of their own (scripts/town-perf.mjs); this one covers the rest.
 *
 *   node scripts/app-perf.mjs --dist dist-probe/base --label base            every part, 5 runs each
 *   … --parts load,nav,type,idle,audio,town                                  only these
 *   … --runs 5                                                               runs per part
 *   … --cpu 4                                                                CPU slowed this many times (4 = a mid-range phone, roughly)
 *   … --seed .perf/heavy.json                                                a long-time learner's localStorage (scripts/perf-seed.mjs); "none" = a new learner only
 *   … --town-visits 1                                                        only the first of the town part's four visits
 *   … --town-net 10                                                          the `town` part on a line of this many Mbit/s (a first visit)
 *   … --profile                                                              also a CPU profile of a load and of the page changes (.perf/<label>-*.cpuprofile)
 *
 * The build: `node scripts/town-perf.mjs --build --build-only --dist <abs folder>` (the shipped code + ?r=soft).
 * Files are sent gzipped, as GitHub Pages / Cloudflare send them; the network is slowed to 1.6 Mbit/s with 150 ms a
 * request (Lighthouse's "slow 4G") for `load` and `audio`, not slowed for the others (the service worker has the files
 * by then). One browser, one throwaway profile, a private context per run, all closed at the end.
 *
 * Parts:
 *   load    `#/` with nothing cached, for a new and for a long-time learner: first paint, the page shown, blocked time,
 *           script time, kB sent before the page shows and in all
 *   nav     from page to page with the long-time learner's data: time to the page's heading, longest task, React commits,
 *           files; each page visited twice
 *   type    Chép chính tả: a key's cost while typing, the first check of a page load, and the four after it
 *   idle    main-thread time over 10 s of a page left alone
 *   audio   a ▶ clicked as soon as the page shows: ms until a clip sounds
 *   town    the 3D town opened and left four times: time to open, JS heap after a collection each time. With --town-net
 *           the line is that slow, 50 ms a request, and the avatars go gzipped as the live site sends them: the first
 *           opening is a first visit's (kB: what it fetched), the later ones have the browser's cache
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { beGentle, guardBrowser, NO_RELAUNCH } from './gentle.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : d;
};
const DIST = opt('dist', 'dist-probe');
const LABEL = opt('label', 'run');
const RUNS = +opt('runs', 5);
const CPU = +opt('cpu', 4);
const PORT = +opt('port', 4190);
const PARTS = opt('parts', 'load,nav,type,idle,audio,town').split(',');
const SEED = opt('seed', '.perf/heavy.json');
const TOWN_NET = +opt('town-net', 0);
const TOWN_VISITS = +opt('town-visits', 4);
const PROFILE = args.includes('--profile');
const heavy = SEED !== 'none' && existsSync(SEED) ? JSON.parse(readFileSync(SEED, 'utf8')) : null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
beGentle();
mkdirSync('.perf', { recursive: true });

// ── the server: the build, public/ for what the build leaves out, gzip as the live site ──
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };
const packed = new Map();
const base = `http://localhost:${PORT}/`;
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, base).pathname)).replace(/^[\\/]+/, '') || 'index.html';
  const file = path.startsWith('..') ? undefined : [join(DIST, path), join('public', path)].find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return void res.writeHead(404).end();
  let body = packed.get(file);
  const zip = (TOWN_NET ? /\.(html|js|css|json|svg|webmanifest|vrm)$/ : /\.(html|js|css|json|svg|webmanifest)$/).test(file);
  if (!body) {
    body = readFileSync(file);
    if (zip) body = gzipSync(body);
    packed.set(file, body);
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'content-length': body.length, 'cache-control': 'max-age=14400', ...(zip ? { 'content-encoding': 'gzip' } : {}) });
  res.end(body);
});
await new Promise((ok, no) => {
  server.once('error', (e) => no(new Error(`port ${PORT}: ${e.message} (pass --port)`)));
  server.listen(PORT, ok);
});

// ── the browser ──
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
if (!exe) throw new Error('no Edge / Chrome');
const profile = mkdtempSync(join(tmpdir(), 'nna-app-perf-'));
const debug = 9760 + Math.floor(Math.random() * 100);
const proc = spawn(exe, ['--headless=new', NO_RELAUNCH, `--remote-debugging-port=${debug}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--enable-gpu', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--hide-scrollbars', '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
guardBrowser(proc, { maxMin: 30 });

let ws;
let n = 0;
const waiting = new Map();
const onEvent = new Map(); // sessionId → handler
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++n;
    const timer = setTimeout(() => (waiting.delete(id), reject(new Error(`${method} did not answer in 90 s`))), 90000);
    waiting.set(id, { resolve: (v) => (clearTimeout(timer), resolve(v)), reject: (e) => (clearTimeout(timer), reject(e)) });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}

/** Runs before the page's own scripts: what is counted, and the learner's data. */
const INIT = (seed) => `(() => {
  ${seed ? `if (!localStorage.getItem('perf-seeded')) { const d = ${JSON.stringify(seed)}; for (const k in d) localStorage.setItem(k, d[k]); localStorage.setItem('perf-seeded', '1'); }` : ''}
  const P = (window.__perf = { long: [], commits: 0, rendered: 0, events: [], shown: 0, playing: [], lcp: 0, dom: 0 });
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { isDisabled: false, supportsFiber: true, renderers: new Map(), inject() { return 1; }, onScheduleFiberRoot() {}, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {}, setStrictMode() {}, onCommitFiberRoot() { P.commits++; } };
  const see = (type, fn, o = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...o }); } catch {} };
  see('longtask', (e) => P.long.push([e.startTime, e.duration]));
  see('largest-contentful-paint', (e) => (P.lcp = e.startTime));
  see('event', (e) => P.events.push([e.name, e.startTime, e.duration, e.processingEnd - e.processingStart]), { durationThreshold: 16 });
  const look = () => { if (!P.shown && document.querySelector('main h1')) { P.shown = performance.now(); } };
  new MutationObserver(look).observe(document, { childList: true, subtree: true });
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { this.addEventListener('playing', () => (this.currentSrc || this.src).includes('/audio/') && P.playing.push(performance.now()), { once: true }); return play.apply(this, a); };
})();`;

/** A private page: its own storage and cache, thrown away after. `net`: slow 4G (true), or a line of so many Mbit/s. */
async function withPage({ seed = null, net = false, cpu = CPU, w = 1280, h = 800 }, fn) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, width: w, height: h });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  const files = new Map();
  const page = {
    s,
    files,
    errors: [],
    async run(expression) {
      const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async until(expression, ms = 60000) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        if (await page.run(expression).catch(() => false)) return true;
        await sleep(100);
      }
      return false;
    },
    /** The page's heading is there (25 s at most, or the run stops saying why). */
    async shown() {
      if (!(await page.until('window.__perf && __perf.shown > 0', 25000))) throw new Error('the page never showed: ' + page.errors.join('; '));
    },
    /** ScriptDuration, TaskDuration (s) so far. */
    async metrics() {
      const { metrics } = await s('Performance.getMetrics');
      return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
    },
  };
  onEvent.set(sessionId, (m) => {
    if (m.method === 'Network.requestWillBeSent') files.set(m.params.requestId, { url: m.params.request.url, kb: 0, start: m.params.timestamp });
    else if (m.method === 'Network.loadingFinished') {
      const f = files.get(m.params.requestId);
      if (f) Object.assign(f, { kb: m.params.encodedDataLength / 1000, end: m.params.timestamp });
    } else if (m.method === 'Runtime.exceptionThrown') page.errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300));
  });
  try {
    await s('Runtime.enable');
    await s('Page.enable');
    await s('Network.enable');
    await s('Performance.enable');
    // the service worker is not under this page's limit: with one, everything it answers would come at full speed
    if (net) await s('Network.setBypassServiceWorker', { bypass: true });
    if (typeof net === 'number') await s('Network.emulateNetworkConditions', { offline: false, latency: 50, downloadThroughput: ((net * 1e6) / 8) | 0, uploadThroughput: ((net * 1e6) / 16) | 0 });
    else if (net) await s('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8) | 0, uploadThroughput: (750e3 / 8) | 0 });
    if (cpu > 1) await s('Emulation.setCPUThrottlingRate', { rate: cpu });
    await s('Page.addScriptToEvaluateOnNewDocument', { source: INIT(seed) });
    return await fn(page);
  } finally {
    onEvent.delete(sessionId);
    await send('Target.disposeBrowserContext', { browserContextId }).catch(() => undefined);
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN;
};
/** Rows of the same numbers → "median (min–max)" of each. */
function sum(rows) {
  const out = {};
  for (const k of Object.keys(rows[0] ?? {})) {
    const v = rows.map((r) => r[k]).filter((x) => typeof x === 'number');
    out[k] = { med: +median(v).toFixed(1), min: +Math.min(...v).toFixed(1), max: +Math.max(...v).toFixed(1) };
  }
  return out;
}
const show = (name, o) => console.log(`  ${name.padEnd(26)} ` + Object.entries(o).map(([k, v]) => `${k} ${v.med} (${v.min}–${v.max})`).join(' · '));
const report = { label: LABEL, cpu: CPU, runs: RUNS };

async function profiled(page, name, fn) {
  if (!PROFILE) return fn();
  await page.s('Profiler.enable');
  await page.s('Profiler.setSamplingInterval', { interval: 300 });
  await page.s('Profiler.start');
  const r = await fn();
  const { profile: p } = await page.s('Profiler.stop');
  writeFileSync(`.perf/${LABEL}-${name}.cpuprofile`, JSON.stringify(p));
  return r;
}

const PARTS_RUN = {
  async load() {
    report.load = {};
    for (const [who, seed] of [['new', null], ['heavy', heavy]]) {
      if (who === 'heavy' && !heavy) continue;
      const rows = [];
      for (let i = 0; i < RUNS; i++) {
        rows.push(
          await withPage({ seed, net: true }, (page) =>
            profiled(page, `load-${who}`, async () => {
              await page.s('Page.navigate', { url: base + '#/' });
              await page.shown();
              // until nothing is on its way any more (the audio manifest comes after the page)
              let quiet = 0;
              for (let k = 0; k < 100 && quiet < 4; k++) {
                await sleep(250);
                quiet = [...page.files.values()].some((f) => !f.end && f.url.startsWith(base) && !f.url.endsWith('sw.js')) ? 0 : quiet + 1;
              }
              const p = await page.run(`(() => { const f = performance.getEntriesByName('first-contentful-paint')[0]; return { ...__perf, fcp: f ? f.startTime : 0 }; })()`);
              const m = await page.metrics();
              const all = [...page.files.values()].filter((f) => f.url.startsWith(base));
              const t0 = Math.min(...all.map((f) => f.start));
              const before = all.filter((f) => f.end && (f.end - t0) * 1000 < p.shown + 50);
              const kb = (xs) => xs.reduce((a, f) => a + f.kb, 0);
              return { shownMs: p.shown, fcpMs: p.fcp, lcpMs: p.lcp, blockedMs: p.long.reduce((a, [, d]) => a + Math.max(0, d - 50), 0), longestMs: Math.max(0, ...p.long.map((x) => x[1])), scriptMs: m.ScriptDuration * 1000, jsKB: kb(all.filter((f) => f.url.endsWith('.js'))), beforeKB: kb(before), allKB: kb(all), files: all.length, heapMB: m.JSHeapUsedSize / 1e6 };
            }),
          ),
        );
      }
      report.load[who] = sum(rows);
      show('load ' + who, report.load[who]);
    }
  },

  async nav() {
    const PAGES = ['review', 'lessons', 'lessons?course=connected', 'dictation', 'drill', 'drill?view=list', 'pairs', 'shadowing', 'media', 'stats', 'stats?view=report', 'listening', 'decoder', 'settings', ''];
    const rows = {};
    for (let i = 0; i < RUNS; i++) {
      await withPage({ seed: heavy }, (page) =>
        profiled(page, 'nav', async () => {
          await page.s('Page.navigate', { url: base + '#/' });
          await page.shown();
          await sleep(1500);
          for (const visit of ['1st', '2nd']) {
            for (const id of PAGES) {
              const before = page.files.size;
              const r = await page.run(`(async () => {
                const P = window.__perf; const c0 = P.commits; const t0 = performance.now();
                const old = document.querySelector('main h1');
                location.hash = '#/${id}';
                const frame = () => new Promise((r) => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }));
                await frame();
                for (let k = 0; k < 600; k++) { const h = document.querySelector('main h1'); if (h && !document.querySelector('.shell-loading') && (h !== old || k > 20)) break; await frame(); }
                const ms = performance.now() - t0;
                await new Promise((r) => setTimeout(r, 700));
                const long = P.long.filter(([at, d]) => at + d > t0).map((x) => x[1]);
                return { ms, longest: Math.max(0, ...long), blocked: long.reduce((a, d) => a + Math.max(0, d - 50), 0), commits: P.commits - c0 };
              })()`);
              (rows[`${visit} #/${id}`] ??= []).push({ ...r, files: page.files.size - before });
            }
          }
          if (page.errors.length) console.log('  errors: ' + page.errors.join(' | '));
        }),
      );
    }
    report.nav = {};
    for (const k in rows) show(k, (report.nav[k] = sum(rows[k])));
  },

  async type() {
    const rows = [];
    for (let i = 0; i < RUNS; i++) {
      rows.push(
        await withPage({ seed: heavy }, async (page) => {
          await page.s('Page.navigate', { url: base + '#/dictation' });
          await page.shown();
          await sleep(800);
          // (the list first, then its one button: the first field that takes text is the answer)
          if (!(await page.run(`!!document.querySelector('main textarea')`))) await page.run(`document.querySelector('main .btn-primary')?.click()`);
          const ok = await page.until(`!!document.querySelector('main textarea, main input[type=text]')`, 8000);
          if (!ok) throw new Error('type: no answer field');
          await page.run(`(document.querySelector('main textarea, main input[type=text]').focus(), __perf.events.length = 0, true)`);
          return profiled(page, 'type', async () => {
            const m0 = await page.metrics();
            const text = 'i want to go there with them';
            for (const c of text) {
              await page.s('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c });
              await page.s('Input.dispatchKeyEvent', { type: 'keyUp', key: c });
              await sleep(30);
            }
            const m1 = await page.metrics();
            // the first check of a page load warms everything up; the four after it are what a learner practising meets
            const enter = async () => {
              await page.s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
              await page.s('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
            };
            const check = async () => {
              await page.run('__perf.long.length = 0, true');
              const before = await page.metrics();
              await enter();
              await sleep(1500);
              const now = await page.metrics();
              return { task: (now.TaskDuration - before.TaskDuration) * 1000, long: await page.run('Math.max(0, ...__perf.long.map((x) => x[1]))') };
            };
            const first = await check();
            const next = [];
            for (let k = 0; k < 4; k++) {
              await enter(); // the next sentence
              await sleep(900);
              await page.s('Input.insertText', { text });
              await sleep(200);
              if (!(await page.run(`!!document.querySelector('main textarea, main input[type=text]')?.value`))) throw new Error('type: the next sentence did not take the answer');
              next.push(await check());
            }
            return { keyMs: ((m1.TaskDuration - m0.TaskDuration) * 1000) / text.length, firstTaskMs: first.task, firstLongMs: first.long, nextTaskMs: median(next.map((x) => x.task)), nextLongMs: median(next.map((x) => x.long)) };
          });
        }),
      );
    }
    show('type', (report.type = sum(rows)));
  },

  async idle() {
    report.idle = {};
    for (const id of ['', 'review', 'dictation', 'stats']) {
      const rows = [];
      for (let i = 0; i < Math.min(2, RUNS); i++)
        rows.push(
          await withPage({ seed: heavy }, async (page) => {
            await page.s('Page.navigate', { url: base + '#/' + id });
            await page.shown();
            await sleep(4000);
            const a = await page.metrics();
            const c = await page.run('__perf.commits');
            await sleep(10000);
            const b = await page.metrics();
            return { taskMs: (b.TaskDuration - a.TaskDuration) * 1000, scriptMs: (b.ScriptDuration - a.ScriptDuration) * 1000, commits: (await page.run('__perf.commits')) - c };
          }),
        );
      show('idle #/' + id, (report.idle['#/' + id] = sum(rows)));
    }
  },

  async audio() {
    const rows = [];
    for (let i = 0; i < RUNS; i++)
      rows.push(
        await withPage({ net: true }, async (page) => {
          await page.s('Page.navigate', { url: base + '#/' });
          await page.shown();
          const click = async () => {
            const at = await page.run(`(() => { const b = [...document.querySelectorAll('main button')].find((x) => /nghe/i.test(x.textContent + (x.getAttribute('aria-label') || ''))); if (!b) return 0; __perf.playing.length = 0; b.click(); return performance.now(); })()`);
            if (!at) throw new Error('audio: no ▶ on the page');
            await page.until('__perf.playing.length > 0', 20000);
            return (await page.run('__perf.playing[0] ?? NaN')) - at;
          };
          const first = await click();
          await sleep(4000);
          const again = await click();
          const mf = [...page.files.values()].find((f) => /audio\/(manifest|clips)\.json/.test(f.url));
          return { firstMs: first, againMs: again, manifestKB: mf?.kb ?? 0, manifestMs: mf?.end ? (mf.end - mf.start) * 1000 : NaN };
        }),
      );
    show('audio', (report.audio = sum(rows)));
  },

  async town() {
    report.town = await withPage({ seed: heavy, cpu: 1, w: 960, h: 600, net: TOWN_NET || false }, async (page) => {
      const rows = [];
      await page.s('Page.navigate', { url: base + '#/' });
      await page.shown();
      await sleep(1500);
      // (on a slow line: what the home page still fetches is not the town's)
      const busy = () => [...page.files.values()].some((f) => !f.end && f.url.startsWith(base) && !f.url.endsWith('sw.js'));
      for (let k = 0, quiet = 0; TOWN_NET && k < 240 && quiet < 4; k++) {
        await sleep(250);
        quiet = busy() ? 0 : quiet + 1;
      }
      const heap = async () => {
        await page.s('HeapProfiler.collectGarbage');
        await sleep(300);
        await page.s('HeapProfiler.collectGarbage');
        const m = await page.metrics();
        return { heapMB: +(m.JSHeapUsedSize / 1e6).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners };
      };
      rows.push({ step: 'home', ...(await heap()) });
      for (let i = 1; i <= TOWN_VISITS; i++) {
        const t0 = Date.now();
        const had = new Set(page.files.keys());
        await page.run(`location.hash = '#/town?r=soft${i === 4 ? '&at=city' : ''}'`);
        const ok = await page.until('!!(window.__town3d && window.__town3d.statistics && window.__town3d.statistics.ready)', 90000);
        const openS = +((Date.now() - t0) / 1000).toFixed(1);
        // (what had come by the time it showed)
        const fetched = TOWN_NET ? { kB: Math.round([...page.files].reduce((a, [id, f]) => a + (had.has(id) ? 0 : f.kb), 0)) } : {};
        await sleep(4000);
        const info = await page.run('(() => { const i = window.__town3d.renderer.info; return { geo: i.memory.geometries, tex: i.memory.textures }; })()').catch(() => ({}));
        await page.run(`location.hash = '#/'`);
        await sleep(2500);
        rows.push({ step: i === 4 ? 'Westbay, left' : `town ${i}, left`, ok, openS, ...fetched, ...info, ...(await heap()) });
      }
      if (page.errors.length) console.log('  errors: ' + page.errors.join(' | '));
      return rows;
    });
    console.table(report.town);
  },
};

try {
  let wsUrl = null;
  for (let i = 0; i < 100 && !wsUrl; i++) {
    wsUrl = await fetch(`http://127.0.0.1:${debug}/json/version`)
      .then((r) => r.json())
      .then((v) => v.webSocketDebuggerUrl)
      .catch(() => null);
    if (!wsUrl) await sleep(150);
  }
  if (!wsUrl) throw new Error('browser did not start');
  ws = new WebSocket(wsUrl);
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id) {
      const w = waiting.get(m.id);
      waiting.delete(m.id);
      if (w && m.error) w.reject(new Error(m.error.message));
      else if (w) w.resolve(m.result);
    } else if (m.sessionId) onEvent.get(m.sessionId)?.(m);
  };
  console.log(`${LABEL}: ${DIST}, CPU ÷${CPU}, ${RUNS} runs, median (min–max)${heavy ? '' : ', no heavy data'}`);
  for (const p of PARTS) {
    if (!PARTS_RUN[p]) throw new Error('no part ' + p);
    await PARTS_RUN[p]();
  }
  writeFileSync(`.perf/${LABEL}-app.json`, JSON.stringify(report, null, 1));
} finally {
  await send('Browser.close').catch(() => undefined);
  proc.kill();
  server.close();
  for (let i = 0; i < 20; i++) {
    try {
      rmSync(profile, { recursive: true, force: true });
      break;
    } catch {
      await sleep(300);
    }
  }
}
process.exit(process.exitCode ?? 0);
