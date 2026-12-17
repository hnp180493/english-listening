#!/usr/bin/env node
/**
 * Frames a second at three fixed spots (the town square, the busy market street, Westbay's office downtown), in Edge on
 * this machine's own WebGL: ANGLE on Direct3D 11, which on a machine without a graphics card is "Microsoft Basic
 * Render Driver" (WARP, drawn by the CPU: the owner's work machine). Not SwiftShader: that is another renderer with
 * other numbers. The renderer's name is printed with every number (UNMASKED_RENDERER_WEBGL).
 *
 *   node scripts/town-fps.mjs --label before                builds dist-probe/ if missing, then measures
 *   node scripts/town-fps.mjs --build --label after         builds dist-probe/ again first
 *   … --tier auto|low|…                                     "Đồ họa" set before the page loads (default auto)
 *   … --w 1280 --h 720 --secs 12 --warm 8                   the window; seconds counted per spot; seconds let settle first
 *   … --headed                                              a visible window instead of headless
 *   … --shots <folder>                                      a picture of each spot, <folder>/<label>-<spot>.png
 *   … --tris                                                where the triangles are (the scene's top children), per spot
 *   … --dist <abs folder> --src <checkout>                  build and measure another checkout (the "before")
 *
 * Same probe build as scripts/town-perf.mjs (VITE_TOWN_PROBE=1: `?r=soft` and window.__town3d in a production build).
 * The engine is left as it plays (its own step down on slow frames included): the number is what a person would get.
 * Counted: requestAnimationFrame callbacks of the page over the window (the compositor holds them back while the
 * GPU process, here the CPU, is still drawing). Writes .perf/fps-<label>.json.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { guardBrowser } from './gentle.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : d;
};
const has = (n) => args.includes('--' + n);
const LABEL = opt('label', 'run');
const SECS = +opt('secs', 12);
const WARM = +opt('warm', 8);
const W = +opt('w', 1280);
const H = +opt('h', 720);
const PORT = +opt('port', 4189);
const TIER = opt('tier', 'auto');
const SRC = opt('src', '.');
const DIST = opt('dist', 'dist-probe');
const SHOTS = opt('shots', '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (has('build') || !existsSync(join(DIST, 'index.html'))) {
  console.log('building', DIST, '(VITE_TOWN_PROBE=1) …');
  const r = spawnSync('npx', ['vite', 'build', '--outDir', DIST, '--emptyOutDir', '--logLevel', 'warn'], { stdio: 'inherit', shell: true, cwd: SRC, env: { ...process.env, VITE_TOWN_PROBE: '1' } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const base = `http://localhost:${PORT}/`;
try {
  await fetch(base);
  console.error(`port ${PORT} is in use: stop it or pass --port`);
  process.exit(1);
} catch {
  // free
}
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--outDir', DIST, '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
let up = false;
for (let i = 0; i < 80 && !up; i++) {
  try {
    up = (await fetch(base)).ok;
  } catch {
    // not up yet
  }
  if (!up) await sleep(250);
}
if (!up) {
  server.kill();
  throw new Error('vite preview did not start');
}

const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => existsSync(p));
if (!exe) throw new Error('no Edge');

/** The spots: tiles of the town (data/townWorld.ts) and of Westbay (data/cityWorld.ts). */
const PLACES = [
  { kind: 'town', hash: '#/town?r=soft', spots: [{ id: 'town-square', x: 38, y: 36, look: -Math.PI / 2 }, { id: 'town-market-street', x: 43, y: 22, look: Math.PI }] },
  { kind: 'city', hash: '#/town?at=city&r=soft', spots: [{ id: 'westbay-downtown', x: 49, y: 13, look: 0 }] },
];

async function place(p) {
  const profile = mkdtempSync(join(tmpdir(), 'nna-fps-'));
  const port = 9750 + Math.floor(Math.random() * 150);
  const flags = [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W},${H}`, '--mute-audio', 'about:blank'];
  const proc = spawn(exe, has('headed') ? flags : ['--headless=new', '--enable-gpu', '--hide-scrollbars', ...flags], { stdio: 'ignore' });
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
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300));
      const w = waiting.get(m.id);
      if (!w) return;
      waiting.delete(m.id);
      if (m.error) w.reject(new Error(m.error.message));
      else w.resolve(m.result);
    };
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++n;
        const timer = setTimeout(() => reject(new Error(`${method} did not answer in 90 s`)), 90000);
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
    await send('Network.setBypassServiceWorker', { bypass: true }).catch(() => {});
    if (!has('headed')) await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: base + '#/' });
    await sleep(2500);
    await run(`localStorage.setItem('nghe-noi-am-device:admin', '1'); for (const k of ['nghe-noi-am:', 'nghe-noi-am-admin:']) localStorage.setItem(k + 'graphics', ${JSON.stringify(JSON.stringify(TIER))}); true`);
    await send('Page.navigate', { url: base + '?perf=1' + p.hash });
    const t0 = Date.now();
    let ok = false;
    while (Date.now() - t0 < 180000) {
      await sleep(1000);
      ok = await run(`!!(window.__town3d && window.__town3d.statistics && window.__town3d.statistics.ready)`).catch(() => false);
      if (ok) break;
    }
    if (!ok) throw new Error(p.kind + ': the 3D stage never showed');
    const gl = await run(`(() => { try { const g = window.__town3d.renderer.getContext(); const x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?'; } catch { return '?'; } })()`);
    console.log(`  ${p.kind} showed after ${((Date.now() - t0) / 1000).toFixed(1)} s on ${gl}`);
    const out = [];
    for (const s of p.spots) {
      await run(`(() => { const e = window.__town3d; e.sim.placePlayer({ x: ${s.x} + 0.5, y: ${s.y} + 0.5 }, ${s.look}); return true; })()`);
      await sleep(WARM * 1000);
      const r = await run(`new Promise((done) => {
        const e = window.__town3d;
        let frames = 0, worst = 0, last = performance.now();
        const from = last;
        const tick = (now) => { frames++; worst = Math.max(worst, now - last); last = now; if (now - from < ${SECS * 1000}) requestAnimationFrame(tick); else done({ fps: +(frames / ((now - from) / 1000)).toFixed(1), worstMs: Math.round(worst), engineFps: +(e.statistics.fps || 0).toFixed(1), calls: e.statistics.calls, tris: e.statistics.triangles, pixelRatio: e.statistics.pixelRatio, shadows: e.statistics.shadows, canvas: e.renderer.domElement.width + 'x' + e.renderer.domElement.height, level: e.gfx ? e.gfx.level : '?' }); };
        requestAnimationFrame(tick);
      })`);
      if (SHOTS) {
        mkdirSync(SHOTS, { recursive: true });
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(SHOTS, `${LABEL}-${s.id}.png`), Buffer.from(shot.data, 'base64'));
      }
      if (has('tris')) {
        r.tris_by = await run(`(() => { const e = window.__town3d; const rows = []; const vis = (m) => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; }; const tri = (o) => { let t = 0; o.traverse((m) => { if (m.isMesh && vis(m)) { const g = m.geometry; const n = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0); t += n * (m.isInstancedMesh ? m.count : 1); } }); return Math.round(t); }; for (const c of e.scene.children.length ? e.scene.children : []) rows.push([c.name || c.type, tri(c)]); rows.sort((a, b) => b[1] - a[1]); return rows.slice(0, 12); })()`).catch((err) => 'ERR ' + err.message.slice(0, 100));
        console.log('    triangles by top child:', JSON.stringify(r.tris_by));
      }
      console.log(`    ${s.id}: ${r.fps} fps (engine ${r.engineFps}), worst frame ${r.worstMs} ms, level ${r.level}, canvas ${r.canvas} (pr ${r.pixelRatio}), calls ${r.calls}, tris ${r.tris}, shadows ${r.shadows}`);
      out.push({ spot: s.id, gl, ...r });
    }
    if (errors.length) console.log('    errors:', errors.slice(0, 4));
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

const all = [];
try {
  for (const p of PLACES) {
    console.log(`${p.kind} (${TIER}, ${W}x${H}${has('headed') ? ', headed' : ''}) …`);
    all.push(...(await place(p)));
  }
} finally {
  server.kill();
}
mkdirSync('.perf', { recursive: true });
writeFileSync(join('.perf', `fps-${LABEL}.json`), JSON.stringify({ label: LABEL, tier: TIER, window: `${W}x${H}`, headed: has('headed'), spots: all }, null, 1));
console.log(all.map((r) => `${r.spot.padEnd(20)} ${String(r.fps).padStart(5)} fps  ${r.level}  ${r.canvas}`).join('\n'));
