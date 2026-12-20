#!/usr/bin/env node
/**
 * A visual check of the 3D town in a real browser (docs/town.md §50): a set of pictures of the village and Westbay at
 * dawn, noon, dusk and night, the square's lanterns and statue, a step of the town rising (§49), and a flicker test of
 * the night lights. Made for checking a change to the town's look before it reaches the site.
 *
 *   npm run dev                                   (in another terminal)
 *   npm run look                                  every shot into .look/<date-time>/
 *   npm run look -- --only night,flicker          some of them (groups: day, night, square, flicker, grow, young; ride
 *                                                 only when asked: the white horse ridden, close up)
 *   npm run look -- --worlds town                 one world (town = the village, city = Westbay)
 *   npm run look -- --only flicker --still        the flicker test with the wind, waves and idle motion held (what
 *                                                 still flips then is a real flicker, not trees swaying)
 *   npm run look -- --out .look/before            a folder of your own (compare two runs side by side)
 *   … --gfx medium                                 the graphics level (default high; "min" is what a CPU gets)
 *   … --chrome /path/to/chrome                     a browser of your own (also env CHROME_PATH)
 *
 * The browser: Edge or Chrome on Windows (the graphics card, as scripts/town-shot.mjs), otherwise CHROME_PATH or a
 * Chromium on the PATH, drawn on SwiftShader (the CPU: slow, ~1 frame a second at 1280×720, but every pixel is real
 * WebGL 2). Nothing in the learner's data is touched: a throwaway profile, seeded through the dev server's own modules
 * (an old player: every place built, xu for the whole town, 12 days of study, a gold statue), deleted after.
 *
 * What it writes: one PNG per shot; `flicker-*.png`, a heat map of the pixels whose light went up and down again and
 * again over a still camera (white = steady, red = flips), and `report.json` with each sequence's numbers; and
 * `grow-*.png`, a contact sheet of the rise; `town-young-*.png`, the village at noon for a learner who has earned only a
 * little (0, 45, 125 xu: how much of it has grown, §49). A pixel that flips in more than half the frames while nothing moves there
 * is a flicker to look at; people walking and the sea's waves give a few flips, spread out.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { beGentle, guardBrowser, NO_RELAUNCH } from './gentle.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : d;
};
const BASE = opt('base', 'http://localhost:5173').replace(/\/$/, '');
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const OUT = resolve(opt('out', join('.look', stamp)));
const STILL = process.argv.includes('--still');
const ONLY = new Set(opt('only', 'day,night,square,flicker,grow,young').split(','));
const WORLDS = opt('worlds', 'town,city').split(',').filter((w) => w === 'town' || w === 'city');
const GFX = opt('gfx', 'high');
const W = +opt('w', 1280);
const H = +opt('h', 720);
const FRAMES = +opt('frames', 12);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ───────────────────────── the browser ─────────────────────────

const WIN = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
function findBrowser() {
  const own = opt('chrome', process.env.CHROME_PATH);
  if (own) return own;
  const win = WIN.find((p) => existsSync(p));
  if (win) return win;
  for (const name of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'microsoft-edge']) {
    const r = spawnSync('which', [name], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
  }
  throw new Error('no browser: pass --chrome <path> or set CHROME_PATH');
}
const exe = findBrowser();
const onWindows = process.platform === 'win32';
// a graphics card on Windows (ANGLE on Direct3D 11); elsewhere SwiftShader, the same WebGL 2 drawn by the CPU
const GL = onWindows ? ['--enable-gpu', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--in-process-gpu', '--no-sandbox'];

mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'nna-look-'));
const port = 9800 + Math.floor(Math.random() * 150);
beGentle();
const proc = spawn(exe, ['--headless=new', NO_RELAUNCH, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', ...GL, `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
guardBrowser(proc, { maxMin: 60 });

let ws;
const report = { base: BASE, gfx: GFX, size: [W, H], renderer: '', shots: [], flicker: [], grow: [], errors: [] };
try {
  let wsUrl = null;
  for (let i = 0; i < 200 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      wsUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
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
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') report.errors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
    if (m.method === 'Runtime.exceptionThrown') report.errors.push('exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 400));
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    if (m.error) w.reject(new Error(m.error.message));
    else w.resolve(m.result);
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++n;
      waiting.set(id, { resolve: res, reject: rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const shoot = async () => (await send('Page.captureScreenshot', { format: 'png' })).data;
  const save = (name, b64) => {
    writeFileSync(join(OUT, name + '.png'), Buffer.from(b64, 'base64'));
    console.log('  ' + name + '.png');
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  // the stage alone, filling the window: the page's own panels and buttons hidden (the 2D overlay of names and dust
  // stays: it is part of the picture; so does the passing message, which names what a step of the town brought)
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(
      '.town-stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-height:none!important;z-index:2147483000!important;border-radius:0!important;margin:0!important}.town-stage>:not(canvas):not(.town-toast){display:none!important}.town-toast{display:flex!important;position:fixed!important;top:68px!important;left:0!important;right:0!important;z-index:2147483001!important}',
    )}; document.head.appendChild(s); });`,
  });

  /** The page's own modules (the dev server serves them), so the seed is written by the app's code, not copied here. */
  const seed = async (o) => {
    await send('Page.navigate', { url: BASE + '/#/settings' });
    await sleep(2500);
    return run(`(async () => {
      const o = ${JSON.stringify(o)};
      const [st, pr, data, city, ui, hist] = await Promise.all(['/src/core/storage.ts', '/src/core/town/progress.ts', '/src/data/town.ts', '/src/core/town/city.ts', '/src/features/town/townUi.ts', '/src/core/history.ts'].map((m) => import(m)));
      for (const k of Object.keys(localStorage)) if (k.startsWith(st.STORAGE_PREFIX)) localStorage.removeItem(k);
      const device = hist.deviceId();
      let p = { ...pr.emptyTownProgress(), bought: [...data.TOWN_PLACES.map((x) => x.id), ...data.TOWN_DECORATIONS.map((x) => x.id)] };
      p = pr.addEarned(p, device, o.earned);
      st.saveJSON(st.KEYS.town, p);
      st.saveJSON(st.KEYS.townCity, { ...city.emptyTownCity(), first: Date.now() - 864e5 });
      st.saveJSON(st.KEYS.graphics, o.gfx);
      // a day of study for each of the last 12 days: the square's lanterns (core/town/study.ts lanternCount)
      const days = {};
      for (let i = 0; i < 12; i++) { const d = new Date(Date.now() - i * 864e5); days[d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')] = { mod: { dictation: { n: 6, ok: 5 } } }; }
      st.saveJSON(st.KEYS.history, { ...hist.emptyHistory(), devices: { [device]: days } });
      // a weekly challenge of 92: the gold statue (core/weekly.ts tierOf)
      const wk = await import('/src/core/weekly.ts');
      st.saveJSON(st.KEYS.weekly, { ...wk.emptyWeekly(), weeks: { [wk.weekOf(Date.now())]: { best: 92, at: Date.now() } } });
      ui.setTownUi({ welcomed: true, greet: false, homeHint: true, sound: false, grow: o.grow });
      return { device, earned: pr.earnedTotal(p) };
    })()`);
  };

  /** Into a world, the stage up and its first frame drawn; the hour held (engine3d.ts debugSky). */
  const enter = async (at) => {
    await send('Page.navigate', { url: BASE + '/#/town?r=soft' + (at === 'city' ? '&at=city' : '') });
    for (let i = 0; i < 240; i++) {
      await sleep(500);
      const ok = await run(`!!(window.__town3d && window.__town3d.statistics.ready)`).catch(() => false);
      if (ok) break;
    }
    if (!report.renderer)
      report.renderer = await run(`(() => { const g = document.createElement('canvas').getContext('webgl2'); const d = g && g.getExtension('WEBGL_debug_renderer_info'); return g ? String(g.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : 'none'; })()`);
    await sleep(3000);
  };
  /** Wait until the engine has drawn `k` more frames (a slow renderer takes a second each). */
  const frames = (k) => run(`new Promise((ok) => { const e = window.__town3d; const f0 = e.frameCount(); const t0 = performance.now(); const tick = () => (e.frameCount() - f0 >= ${k} || performance.now() - t0 > 60000 ? ok(e.frameCount() - f0) : setTimeout(tick, 50)); tick(); })`);
  const hour = async (h) => {
    await run(`window.__town3d.debugSky(${h}, 'clear')`);
    await frames(4);
  };
  const view = async (v) => {
    await run(`(() => { const e = window.__town3d; e.setCinema(false); e.setOverview(false); ${v === 'wide' ? 'e.setOverview(true);' : v === 'cinema' ? 'e.setCinema(true);' : ''} })()`);
    await frames(v === 'street' ? 4 : 10);
    await sleep(1500);
    await settle();
  };
  /**
   * Wait until the camera has stopped gliding (the move between the views eases over some seconds, and a slow renderer
   * draws few frames in them): a flicker test on a moving camera counts every edge as a flicker.
   */
  const settle = () => run(`new Promise((ok) => { const e = window.__town3d, c = e.camera; if (!c) { ok(-1); return; } let last = c.position.clone(), still = 0, n = 0, f = e.frameCount(); const t0 = performance.now(); const tick = () => { if (e.frameCount() === f) { setTimeout(tick, 50); return; } f = e.frameCount(); n++; const d = c.position.distanceTo(last); last = c.position.clone(); still = d < 0.002 ? still + 1 : 0; if (still >= 3 || n > 60 || performance.now() - t0 > 90000) ok(n); else setTimeout(tick, 50); }; tick(); })`);
  const stats = () => run(`(() => { const s = window.__town3d.statistics; return { calls: s.calls, triangles: s.triangles, fps: Math.round(s.fps * 10) / 10, pixelRatio: s.pixelRatio, shadows: s.shadows, level: window.__town3d.gfxLevel() }; })()`);
  const HOURS = [
    ['dawn', 5.9],
    ['noon', 12.5],
    ['dusk', 18.4],
    ['night', 21.5],
  ];

  /**
   * A still camera over `count` frames: each pixel's light, frame to frame; a flip is a rise followed by a fall (or the
   * other way) bigger than a few levels. The heat map and the share of pixels that flip in most frames.
   */
  const flicker = async (name, count) => {
    // Westbay's cinema view sways on its own once left alone a few seconds (engine3d aim, CITY_SWAY): keep it touched
    // so it holds still while the frames are taken, then let it go
    await run(`(() => { const e = window.__town3d; clearInterval(window.__lookHold); window.__lookHold = setInterval(() => { if (e.cinema) e.cinema.touched = e.t;${STILL ? ' e.still = true;' : ''} }, 50); })()`);
    await settle();
    const shots = [];
    for (let i = 0; i < count; i++) {
      await frames(1);
      shots.push(await shoot());
    }
    await run(`clearInterval(window.__lookHold)`);
    const r = await run(`(async () => {
      const srcs = ${JSON.stringify(shots.map((s) => 'data:image/png;base64,' + s))};
      const imgs = await Promise.all(srcs.map((s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; })));
      const w = imgs[0].width, h = imgs[0].height, n = w * h;
      const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
      const lum = imgs.map((im) => { x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data; const L = new Float32Array(n); for (let i = 0; i < n; i++) L[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]; return L; });
      const T = 6, flips = new Uint8Array(n), means = lum.map((L) => { let s = 0; for (let i = 0; i < n; i++) s += L[i]; return s / n; });
      for (let i = 0; i < n; i++) { let last = 0; for (let f = 1; f < lum.length; f++) { const d = lum[f][i] - lum[f - 1][i]; if (Math.abs(d) < T) continue; const s = Math.sign(d); if (last && s !== last) flips[i]++; last = s; } }
      const most = Math.max(2, Math.floor((lum.length - 2) / 2));
      let busy = 0; const out = x.createImageData(w, h);
      for (let i = 0; i < n; i++) { const k = Math.min(1, flips[i] / most); if (flips[i] >= most) busy++; const g = lum[0][i] * 0.35 + 140; out.data[i * 4] = g + (255 - g) * k; out.data[i * 4 + 1] = g * (1 - k); out.data[i * 4 + 2] = g * (1 - k); out.data[i * 4 + 3] = 255; }
      x.putImageData(out, 0, 0);
      const blob = await c.convertToBlob({ type: 'image/png' });
      const b64 = btoa(Array.from(new Uint8Array(await blob.arrayBuffer()), (b) => String.fromCharCode(b)).join(''));
      let jump = 0; for (let f = 1; f < means.length; f++) jump = Math.max(jump, Math.abs(means[f] - means[f - 1]));
      return { map: b64, flickerShare: busy / n, flickerPixels: busy, meanJump: Math.round(jump * 100) / 100, frames: lum.length };
    })()`);
    save(name, r.map);
    save(name + '-frame', shots[shots.length - 1]);
    const { map: _map, ...nums } = r;
    report.flicker.push({ name, ...nums });
    console.log('  ' + JSON.stringify(nums));
  };

  /** A sheet of the frames, `cols` across (half size each). */
  const sheet = async (name, shots, cols = 4) => {
    const b64 = await run(`(async () => {
      const srcs = ${JSON.stringify(shots.map((s) => 'data:image/png;base64,' + s))};
      const imgs = await Promise.all(srcs.map((s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; })));
      const w = Math.round(imgs[0].width / 2), h = Math.round(imgs[0].height / 2), cols = ${cols}, rows = Math.ceil(imgs.length / cols);
      const c = new OffscreenCanvas(w * cols, h * rows), x = c.getContext('2d');
      imgs.forEach((im, i) => { x.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h); x.fillStyle = '#000a'; x.fillRect((i % cols) * w, Math.floor(i / cols) * h, 34, 20); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(String(i + 1), (i % cols) * w + 6, Math.floor(i / cols) * h + 15); });
      const blob = await c.convertToBlob({ type: 'image/png' });
      return btoa(Array.from(new Uint8Array(await blob.arrayBuffer()), (b) => String.fromCharCode(b)).join(''));
    })()`);
    save(name, b64);
  };

  const ALL = 99_999;
  // every step watched (core/town/grow.ts GROW_STEPS: 20 of them since the village grows in corners, memory v2)
  const whole = { town: 20, city: 20, told: 20, v: 2 };
  for (const world of WORLDS) {
    const need = ['day', 'night', 'square', 'flicker'].some((g) => ONLY.has(g) && !(g === 'square' && world === 'city'));
    if (!need) continue;
    console.log(world === 'city' ? 'Westbay' : 'the village');
    console.log('  seed', JSON.stringify(await seed({ earned: ALL, gfx: GFX, grow: whole })));
    await enter(world);
    const wide = world === 'city' ? 'cinema' : 'wide';
    for (const [label, h] of HOURS) {
      if (!ONLY.has(label === 'night' ? 'night' : 'day')) continue;
      await hour(h);
      await view(wide);
      const s = await stats();
      save(`${world}-${label}-wide`, await shoot());
      await view('street');
      save(`${world}-${label}-street`, await shoot());
      report.shots.push({ world, label, ...s });
    }
    if (world === 'town' && ONLY.has('square')) {
      // on the square south of the fountain, the camera pulled back a little: the fountain, the lanterns over it and
      // the statue at its edge
      for (const [label, h] of [HOURS[1], HOURS[3]]) {
        await run(`(() => { const e = window.__town3d; return e.restoreSpot({ x: 38.5, y: 38.5, heading: Math.PI, yaw: e.streetSpot()?.yaw ?? 0, zoom: 2.2 }); })()`);
        await hour(h);
        await view('street');
        save(`town-square-${label}`, await shoot());
      }
      // the pond in the park west of the square (lilies, ducks): its water at dusk and at night
      const pond = await run(`Promise.race([new Promise((ok) => setTimeout(() => ok(null), 8000)), (async () => { const e = window.__town3d; for (const at of [{ x: 23.5, y: 32.5 }, { x: 24.5, y: 33.5 }, { x: 28.5, y: 31.5 }, { x: 29.5, y: 27.5 }]) { const done = await new Promise((ok) => { if (!e.warpPlayer(at, Math.PI, () => ok(true))) ok(false); }); if (done) return at; } return null; })()])`);
      if (pond) {
        // at night from four sides: the night sea's city streaks once spilled onto it, seen only looking towards the
        // middle of the town (owner 2026-12-19)
        await hour(HOURS[3][1]);
        for (const [side, yaw] of [['n', 0], ['e', Math.PI / 2], ['s', Math.PI], ['w', -Math.PI / 2]]) {
          await run(`(() => { const e = window.__town3d; return e.restoreSpot({ x: ${pond.x}, y: ${pond.y}, heading: 0, yaw: ${yaw}, zoom: 1.4 }); })()`);
          await view('street');
          save(`town-pond-night-${side}`, await shoot());
        }
      } else report.errors.push('pond: no spot to stand on near it');
    }
    if (ONLY.has('flicker')) {
      await hour(21.5);
      await view(wide);
      await flicker(`flicker-${world}-wide`, FRAMES);
      await view('street');
      await flicker(`flicker-${world}-street`, FRAMES);
    }
  }

  if (ONLY.has('young') && WORLDS.includes('town')) {
    // the village of a learner who has earned only a little: a first look in this browser (nothing rises), at noon
    for (const earned of [0, 45, 125]) {
      console.log('young: ' + earned + ' xu');
      await seed({ earned, gfx: GFX, grow: { town: -1, city: -1, told: -1, v: 2 } });
      await enter('town');
      await hour(HOURS[1][1]);
      await view('wide');
      save(`town-young-${earned}-wide`, await shoot());
    }
  }

  if (ONLY.has('grow')) {
    // a step reached but not watched in this browser: the village's market (20 xu: its stalls, lanterns and trees),
    // Westbay's station district (60)
    for (const [world, earned, seen] of [
      ['town', 20, 3],
      ['city', 60, 6],
    ]) {
      if (!WORLDS.includes(world)) continue;
      console.log('grow: ' + world);
      await seed({ earned, gfx: GFX, grow: { town: seen, city: seen, told: seen, v: 2 } });
      await send('Page.navigate', { url: BASE + '/#/town?r=soft' + (world === 'city' ? '&at=city' : '') });
      // from the first frame on: the town waits 1.5 s with the learner free, then the camera goes and the step rises
      const shots = [];
      const t0 = Date.now();
      let up = false;
      let toastShot = null;
      while (Date.now() - t0 < 240_000 && shots.length < 16) {
        await sleep(toastShot ? 400 : 100);
        if (!up) up = await run(`!!(window.__town3d && window.__town3d.statistics.ready)`).catch(() => false);
        if (!up) continue;
        if (!shots.length) {
          await run(`window.__town3d.debugSky(10.5, 'clear')`);
          // the message that names what rose (TownToast) is up only for a reading time, shorter than a frame or two of a slow
          // renderer: note each one as it comes and hold it as the pointer would (TownToast), so a frame can catch it
          await run(`(() => { window.__toasts = []; const t0 = performance.now(); const seen = new Set(); new MutationObserver(() => { const now = new Set(); for (const el of document.querySelectorAll('.town-toast-box')) { const t = el.textContent || ''; now.add(t); if (!seen.has(t)) { seen.add(t); window.__toasts.push({ text: t, at: Math.round(performance.now() - t0), gone: null }); el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); } } for (const m of window.__toasts) if (m.gone === null && !now.has(m.text)) m.gone = Math.round(performance.now() - t0); }).observe(document.body, { childList: true, subtree: true, characterData: true }); })()`);
        }
        // (a slow renderer takes a few seconds a frame: the message is caught the moment it is there, in a picture of its own)
        if (!toastShot && (await run(`!!document.querySelector('.town-toast-box')`))) toastShot = await shoot();
        await frames(1);
        shots.push(await shoot());
        if (!toastShot && (await run(`!!document.querySelector('.town-toast-box')`))) toastShot = await shoot();
      }
      await run(`(() => { const el = document.querySelector('.town-toast-box'); if (el) el.dispatchEvent(new PointerEvent('pointerout', { bubbles: true })); })()`);
      await sheet(`grow-${world}`, shots);
      save(`grow-${world}-end`, shots[shots.length - 1]);
      if (toastShot) save(`grow-${world}-message`, toastShot);
      const toasts = await run(`window.__toasts || []`);
      for (const t of toasts) console.log(`  message from ${(t.at / 1000).toFixed(1)} s to ${t.gone === null ? 'the end' : (t.gone / 1000).toFixed(1) + ' s'}: ${t.text}`);
      report.grow.push({ world, frames: shots.length, messages: toasts });
    }
  }

  if (ONLY.has('ride')) {
    // riding the white horse (owner 2026-12-19: the reins through its neck, "bug tè le"): standing from four sides
    // close up, then a contact sheet of a canter across the square, getting off and on again
    console.log('ride: the white horse');
    await seed({ earned: ALL, gfx: GFX, grow: whole });
    await enter('town');
    await hour(10.5);
    const spot = { x: 38.5, y: 41.5 };
    const at = (yaw, zoom) => run(`(() => { const e = window.__town3d; return e.restoreSpot({ x: ${spot.x}, y: ${spot.y}, heading: 0, yaw: ${yaw}, zoom: ${zoom} }); })()`);
    await at(0, 0.3);
    const up = await run(`window.__town3d.summonRide('garage-whitehorse', 'horse', 3, 8.8)`);
    if (!up) report.errors.push('ride: the horse did not come');
    await frames(4);
    // (seen from behind, the camera stood in a tree here: from behind, a corner further out)
    // rider-right/left: close behind the rider's shoulder, the owner's view when the reins looked crossed over the neck
    for (const [side, yaw, zoom] of [['left', Math.PI / 2, 0.28], ['right', -Math.PI / 2, 0.28], ['head-on', 0, 0.28], ['behind', (3 * Math.PI) / 4, 0.4], ['corner', Math.PI / 4, 0.45], ['rider-right', Math.PI * 0.85, 0.24], ['rider-left', -Math.PI * 0.85, 0.24]]) {
      await at(yaw, zoom);
      await frames(4);
      await settle();
      save(`ride-stand-${side}`, await shoot());
    }
    // a canter: the key held, a frame shot after each drawn frame (a slow renderer: the sim steps 0.05 s a frame)
    await at(Math.PI / 2, 0.32);
    await frames(3);
    await run(`window.__town3d.key('ArrowLeft', true)`);
    const shots = [];
    for (let i = 0; i < 12; i++) {
      await frames(1);
      shots.push(await shoot());
    }
    await run(`window.__town3d.key('ArrowLeft', false)`);
    await sheet('ride-canter', shots);
    // off and on again
    await frames(6);
    await run(`window.__town3d.toggleRide(true)`);
    await frames(6);
    save('ride-off', await shoot());
    await run(`window.__town3d.toggleRide(true)`);
    await frames(6);
    save('ride-on-again', await shoot());
  }

  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log('renderer: ' + report.renderer);
  if (report.errors.length) console.log('console errors:\n' + report.errors.slice(0, 12).join('\n'));
  console.log('written to ' + OUT);
  try {
    await Promise.race([send('Browser.close'), sleep(2000)]);
  } catch {
    // gone
  }
} catch (e) {
  if (report.errors.length) console.error('console errors:\n' + report.errors.slice(0, 12).join('\n'));
  throw e;
} finally {
  try {
    ws?.close();
  } catch {
    // closed
  }
  proc.kill();
  await sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 });
  } catch {
    // Windows still holds it
  }
}
