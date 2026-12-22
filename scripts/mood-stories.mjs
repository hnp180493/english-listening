#!/usr/bin/env node
/**
 * Plays the main stories of the moods (docs/mood.md) end to end: the app's dev server on its own port, a fake Gemini
 * server on this machine (a fake key: no provider is ever called) and headless Edge with one throwaway profile. Each step
 * is checked; pictures go to the folder given.
 *
 *   node scripts/mood-stories.mjs <folder for the pictures> [--only quarrel,away,rude,warm,looks,voice-phone,voice-desktop,voice-off,voice-guard,admin] [--3d]
 *
 * quarrel  a quarrel in the town → the chat is already cross → a lazy sorry fails (even when the model forgives it) → a
 *          real apology → the town talks again
 * away     not seen for days → missing the learner, in the list and in the text they send first
 * rude     a bad text → turned away, the making-up sheet, a cold customer at the counter, no hug
 * warm     warm texts → glad in the town
 * looks    the admin's control, the chat in light / dark, 375px, English
 * voice-phone, voice-desktop   a voice message (docs/chat.md §15): recording, playing, heard, its words shown
 * voice-off   not opened: the list, a reload, then turned off and a browser with no voice
 * voice-guard   the mic and a voice message never together; English voices that load late
 * --3d     the signs over the heads, on the software renderer (slow)
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer as http } from 'node:http';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';
import { beGentle, guardBrowser } from './gentle.mjs';

beGentle();

const args = process.argv.slice(2);
const OUT = resolve(args[0] ?? '.mood');
const onlyAt = args.indexOf('--only');
const ONLY = onlyAt >= 0 ? args[onlyAt + 1].split(',') : null;
const WITH3D = args.includes('--3d');
const PORT = 5187;
const AI = 5188;
const BASE = `http://localhost:${PORT}/`;
const FAKE_KEY = 'mock-key-not-real';
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);

// ───────────────────────── the fake AI ─────────────────────────
const asked = [];
const VOICE_LINE = "Well, I'm gonna be stuck here till six. What are you up to tonight?";
let delay = 300;
function answer(system, said) {
  const line = (reply, mood, forgive = 'no') => ({ reply, mood, forgive });
  if (said.startsWith('(cue')) return line("Hey stranger. The café is way too quiet without you, when are you coming by?", 'wistful');
  if (/stupid|shut up/i.test(said)) return line('Wow. Okay.', 'angry');
  // (this model forgives anything: the app must not)
  if (/^sorry\W*$/i.test(said)) return line('Sure.', 'pout', 'yes');
  if (/sorry|my fault/i.test(said)) return line('...Okay.\nThank you for saying that. I was really hurt.', 'relieved', 'yes');
  if (/coffee|smile|miss/i.test(said)) return line("Haha stop it\nyou're making me smile in front of customers", 'laugh');
  return line(/HOW YOU FEEL/.test(system) && /(angry|jealous|hurt|sulking)/.test(system.split('HOW YOU FEEL')[1].slice(0, 300)) ? 'Fine.' : 'Hi you!', 'neutral');
}
const ai = http((req, res) => {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  if (req.method === 'OPTIONS') return res.writeHead(204, cors).end();
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', async () => {
    const b = JSON.parse(body || '{}');
    const text = (c) => (c?.parts ?? []).map((p) => p.text ?? '').join('');
    const system = text(b.systemInstruction ?? b.system_instruction);
    const said = text(b.contents?.[b.contents.length - 1]);
    asked.push({ system, said, url: req.url });
    await sleep(delay);
    // a voice message, piece by piece in the JSON shape (docs/chat.md §15)
    if (/"voice": true or false/.test(system)) {
      const out = JSON.stringify({ reaction: 'none', voice: true, reply: VOICE_LINE, mood: 'happy', forgive: 'no', review: { mistakes: [], fixed: said }, memory: { notes: [], summary: '', story: '' }, photo: '' });
      res.writeHead(200, { ...cors, 'content-type': 'text/event-stream' });
      for (let i = 0; i < out.length; i += 24) {
        res.write(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: out.slice(i, i + 24) }] }, ...(i + 24 >= out.length ? { finishReason: 'STOP' } : {}) }] })}\r\n\r\n`);
        await sleep(200);
      }
      return res.end();
    }
    const a = answer(system, said);
    const out = `${a.reply}\n@@REVIEW@@\n${JSON.stringify({ mood: a.mood, forgive: a.forgive, review: { fixed: said, mistakes: [] }, memory: { notes: [], summary: '' } })}`;
    const payload = { candidates: [{ content: { role: 'model', parts: [{ text: out }] }, finishReason: 'STOP' }], usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1 } };
    if (req.url.includes('stream')) res.writeHead(200, { ...cors, 'content-type': 'text/event-stream' }).end(`data: ${JSON.stringify(payload)}\r\n\r\n`);
    else res.writeHead(200, { ...cors, 'content-type': 'application/json' }).end(JSON.stringify(payload));
  });
});
await new Promise((r) => ai.listen(AI, '127.0.0.1', r));

// ───────────────────────── the app ─────────────────────────
const profile = join(OUT, '.profile');
rmSync(profile, { recursive: true, force: true });
const vite = await createServer({ root: resolve('.'), logLevel: 'error', cacheDir: join(OUT, '.vite'), server: { port: PORT, strictPort: true, hmr: false, watch: null, fs: { strict: false } } });
await vite.listen();
log('app up');

// ───────────────────────── the browser ─────────────────────────
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => existsSync(p));
const dbg = 9787;
const edge = spawn(exe, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${profile}`, '--no-first-run', '--edge-skip-compat-layer-relaunch', '--disable-extensions', '--enable-gpu', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
guardBrowser(edge);
let failures = 0;
let closeBrowser = async () => {};
try {
  let url = null;
  for (let i = 0; i < 240 && !url; i++) {
    try {
      url = (await (await fetch(`http://127.0.0.1:${dbg}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
    } catch {
      // not up yet
    }
    if (!url) await sleep(500);
  }
  const ws = new WebSocket(url);
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
  let n = 0;
  const waiting = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 400));
    if (m.method === 'Page.javascriptDialogOpening') void cdp('Page.handleJavaScriptDialog', { accept: true });
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    if (m.error) w.reject(new Error(m.error.message));
    else w.resolve(m.result);
  };
  const cdp = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++n;
      waiting.set(id, { resolve: res, reject: rej });
      ws.send(JSON.stringify({ id, method, params }));
      // (a page left in the middle of a call never answers it)
      setTimeout(() => waiting.delete(id) && rej(new Error(`no answer: ${method}`)), 120_000);
    });
  const run = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${expression} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  closeBrowser = () => Promise.race([cdp('Browser.close'), sleep(5000)]);
  await cdp('Runtime.enable');
  await cdp('Page.enable');
  const view = async (w, h, scheme = 'light') => {
    await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
  };
  const shot = async (name) => {
    await sleep(900);
    const s = await cdp('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(OUT, name + '.png'), Buffer.from(s.data, 'base64'));
    log('picture', name);
  };
  const until = async (what, expression, ms = 240_000) => {
    const end = Date.now() + ms;
    for (;;) {
      const v = await run(`return ${expression}`).catch(() => null);
      if (v) return v;
      if (Date.now() > end) throw new Error(`never: ${what}; the page says: ${await run('return document.body.innerText.slice(0, 600)').catch(() => '?')}`);
      await sleep(400);
    }
  };
  const check = (what, ok, got) => {
    if (!ok) failures += 1;
    log(ok ? 'ok  ' : 'FAIL', what, ok ? '' : JSON.stringify(got));
  };
  const go = async (hash) => {
    await cdp('Page.navigate', { url: 'about:blank' });
    await sleep(400);
    await cdp('Page.navigate', { url: BASE + hash });
  };
  const click = async (what, expression) => {
    await until(what, `!!(${expression})`);
    await run(`(${expression}).click()`);
  };
  const row = (name) => `[...document.querySelectorAll('.town-flat-row')].find((b) => b.textContent.includes('${name}'))`;
  const mood = (who) => run(`const m = await import('/src/core/town/moodStore.ts'); return m.moodNow('${who}');`);
  const say = async (text) => {
    const before = asked.length;
    await run(`const f = document.querySelector('.chat-field'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(f, ${JSON.stringify(text)}); f.dispatchEvent(new Event('input', { bubbles: true }));`);
    await sleep(250);
    await run(`document.querySelector('.chat-send').click()`);
    return before;
  };
  const answered = async () => {
    await sleep(600);
    return until('the answer', `!document.querySelector('.chat-log[aria-busy="true"]') && !document.querySelector('.is-live, .chat-typing')`);
  };
  const openChat = async (name, extra = '') => {
    await go(`#/town?r=flat&activity=chat${extra}`);
    await click('the person in the list', `[...document.querySelectorAll('.chat-contact')].find((b) => b.textContent.includes('${name}'))`);
    await until('the chat', `!!document.querySelector('.chat-field')`);
  };
  const line = () => run(`return document.querySelector('.chat-head-mood')?.textContent ?? ''`);

  /** The saved game: together with Emma since five days ago, close to everybody, the café built. */
  const seed = async (o = {}) => {
    if (!(await run(`return location.origin === ${JSON.stringify(BASE.slice(0, -1))}`))) await go('#/settings');
    await until('the app', `!!document.querySelector('#root')?.childElementCount`);
    await run(`
      const o = ${JSON.stringify(o)};
      const DAY = 86400000, now = Date.now();
      const [L, F, P, S, M, A] = await Promise.all(['/src/core/town/life.ts', '/src/core/town/friendship.ts', '/src/core/town/progress.ts', '/src/core/storage.ts', '/src/data/town.ts', '/src/core/ai/config.ts'].map((p) => import(p)));
      const pre = S.STORAGE_PREFIX;
      for (const k of Object.keys(localStorage)) if (k.startsWith(pre)) localStorage.removeItem(k);
      let life = L.withProfile(L.emptyTownLife(), { gender: 'male', name: 'Nam', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, now - 40 * DAY);
      const steps = ['dating', 'date1', 'date2', 'date3', 'engaged', 'married'];
      for (const [i, s] of steps.entries()) { life = L.withStep(life, 'cafe', s, now - (30 - i) * DAY); if (s === (o.stage ?? 'date3')) break; }
      for (let d = 9; d >= 0; d--) life = L.withSeen(life, P.townDay(now - d * DAY));
      if (!o.away) life = L.withTalked(life, P.townDay(now - DAY), 'affection:cafe');
      for (const e of o.events ?? []) life = L.withEvent(life, { ...e, at: now - (e.ago ?? 0) });
      let town = P.emptyTownProgress();
      const dev = 'd-mock0001';
      for (const p of M.TOWN_PLACES) town = F.addFriendPoints(town, p.id, p.id === 'cafe' ? 980 : 830, dev).progress;
      town = { ...town, bought: M.TOWN_PLACES.map((p) => p.id) };
      const met = M.TOWN_PLACES.map((p) => p.id).filter((id) => !(o.away && id === 'cafe'));
      for (const d of [0, 1]) town = P.updateDaily(town, P.townDay(now - d * DAY), dev, (c) => ({ ...c, met }), false);
      const set = (k, v) => localStorage.setItem(pre + k, JSON.stringify(v));
      set(S.KEYS.townLife, life);
      set(S.KEYS.town, town);
      set(S.KEYS.deviceId, dev);
      set(S.KEYS.townUi, { welcomed: true, sound: false, greet: false });
      set(S.KEYS.settings, { lang: o.lang ?? 'vi' });
      if (o.texts) set(S.KEYS.chatThreads, { version: 1, threads: Object.fromEntries(Object.entries(o.texts).map(([who, list]) => [who, { cleared: 0, msgs: list.map(([from, text, mood], i) => ({ id: 'msg-' + i, at: now - (list.length - i) * 60000, from, text, ...(mood ? { mood } : {}) })) }])) });
      if (o.schedule) set(S.KEYS.chatPartnerNext, o.schedule);
      A.saveAiConfig({ v: 1, providers: [A.createProviderConfig('gemini', { id: 'gemini', apiKey: '${FAKE_KEY}', baseUrl: 'http://127.0.0.1:${AI}/v1beta' })], defaultTextProvider: 'gemini' });
      return true;`);
  };
  const story = async (name, fn) => {
    if (ONLY && !ONLY.includes(name)) return;
    log('──', name);
    try {
      await fn();
    } catch (e) {
      failures += 1;
      log('FAIL', name, e.message);
      await shot('fail-' + name).catch(() => {});
    }
  };

  await view(1280, 860);
  await go('#/settings');
  await until('the app', `!!document.querySelector('#root')?.childElementCount`, 600_000);

  await story('quarrel', async () => {
    await seed({ stage: 'married', events: [{ kind: 'jealous', who: 'cafe', other: 'friend', o: 'gift', ago: 3600_000 }] });
    await go('#/town?r=flat');
    await click('Emma', row('Emma'));
    await until('turned away', `/Còn chuyện chưa nói xong/.test(document.body.innerText) || !!document.querySelector('.town-love')`);
    check('the town turns the learner away and opens the quarrel', await until('the quarrel', `!!document.querySelector('.mood-line')`), '');
    await shot('quarrel-1-town');
    await openChat('Emma');
    check('the chat is already cross, with the reason', /Đang ghen: bạn tặng quà cho Mia/.test(await line()), await line());
    let k = await say('Hi! How is the café today?');
    await answered(k);
    check('the model was told', asked.at(-1).system.includes('You are clearly jealous') && asked.at(-1).system.includes('gave Mia a present'), asked.at(-1).system.slice(-2500));
    k = await say('sorry');
    await sleep(1500);
    await shot('quarrel-2-seen');
    await answered(k);
    check('a lazy sorry does not mend it, though the model said yes', (await mood('cafe')).decline === 'quarrel', await mood('cafe'));
    k = await say("I'm sorry I gave Mia a gift and said nothing to you. I should have told you first.");
    await answered(k);
    await until('made up', `/hai người đã làm lành/.test(document.querySelector('.chat-head-mood')?.textContent ?? '')`, 20_000).catch(() => null);
    check('a real apology does', (await mood('cafe')).why === 'made-up' && /làm lành/.test(await line()), [await mood('cafe'), await line()]);
    await shot('quarrel-3-made-up');
    await go('#/town?r=flat');
    await click('Emma', row('Emma'));
    check('warm in the town: they talk', await until('a talk', `!!document.querySelector('.town-talk')`), '');
    check('one request a message', asked.filter((a) => !a.said.startsWith('(cue')).length === 3, asked.length);
  });

  await story('away', async () => {
    await seed({ stage: 'date3', away: true, schedule: { cafe: 1 }, texts: {} });
    const n0 = asked.length;
    await go('#/town?r=flat&activity=chat');
    await until('the list', `!!document.querySelector('.chat-contact')`);
    const m = await mood('cafe');
    check('misses the learner', m.mood === 'missing' && m.strength === 3, m);
    check('the list says so', await until('the word', `/Đang nhớ bạn/.test(document.querySelector('.chat-contact-mood')?.textContent ?? '')`, 20_000), '');
    await until('their text', `/Hey stranger/.test(document.body.innerText)`, 60_000);
    check('texts first, one request, told why', asked.length === n0 + 1 && /missing them/.test(asked.at(-1).system), asked.slice(n0).map((a) => a.said));
    await shot('away-1-list');
  });

  await story('rude', async () => {
    await seed({ stage: 'date3' });
    await openChat('Emma');
    await answered(await say('You are stupid, leave me alone.'));
    await answered(await say('Just shut up already.'));
    check('angry over the texts', /Đang giận: mấy tin nhắn vừa rồi/.test(await line()), await line());
    await shot('rude-1-chat');
    const hug = await run(`const [a, l, r, m] = await Promise.all(['/src/core/town/affection.ts', '/src/core/town/lifeStore.ts', '/src/core/town/romance.ts', '/src/core/town/moodStore.ts'].map((p) => import(p))); const life = l.loadTownLife(), now = Date.now(); return a.declineOf(life, a.affectionTarget(life, 'cafe', now), 'hug', now, r.marriedLife(life, now), m.moodNow('cafe').decline === 'texts');`);
    check('no hug', hug === 'texts', hug);
    await go('#/town?r=flat');
    await click('Emma', row('Emma'));
    await until('the making-up sheet', `!!document.querySelector('.mood-options')`);
    await shot('rude-2-make-up');
    const lists = await run(`const d = await import('/src/data/townMakeUp.ts'); return Object.values(d.MAKE_UP).flat(2).map((o) => [o.kind, o.text]);`);
    const pick = async (kind) => {
      const texts = JSON.stringify(lists.filter(([x]) => x === kind).map(([, t]) => t));
      await click(kind, `[...document.querySelectorAll('.mood-options button')].find((b) => ${texts}.includes(b.textContent.trim()))`);
      await sleep(500);
    };
    await pick('lazy');
    check('a lazy sorry in person does not help', (await mood('cafe')).decline === 'texts', '');
    await shot('rude-3-lazy');
    // (they want to be left alone for a while now: a reload stands for it)
    await go('#/town?r=flat');
    await click('Emma', row('Emma'));
    await pick('right');
    check('a serious anger asks for more', (await mood('cafe')).decline === 'texts', '');
    await pick('right');
    check('made up without any AI', (await mood('cafe')).why === 'made-up', await mood('cafe'));
    await shot('rude-4-mended');
    // a whole town that heard the learner's texts: whoever comes to the counter is cold
    const ids = await run(`return (await import('/src/data/town.ts')).TOWN_PLACES.map((p) => p.id)`);
    await seed({ stage: 'date3', texts: Object.fromEntries(ids.map((id) => [id, [['me', 'shut up'], ['them', 'Wow.', 'angry'], ['me', 'whatever'], ['them', 'Fine.', 'angry']]])) });
    await go('#/town?r=flat&activity=cafe');
    await click('open the counter', `[...document.querySelectorAll('button')].find((b) => /Mở quầy/.test(b.textContent))`);
    await until('a customer', `!!document.querySelector('.town-cafe-guest')`);
    check('a cold customer', await until('the line', `/cộc|đùa câu nào|nhìn xuống đất/.test(document.querySelector('.town-cafe-guest')?.textContent ?? '')`, 20_000), '');
    await shot('rude-5-counter');
  });

  await story('warm', async () => {
    await seed({ stage: 'date3' });
    await openChat('Emma');
    await answered(await say('I had your coffee today and it made me smile'));
    await answered(await say('I miss you already'));
    const m = await mood('cafe');
    check('glad', (m.mood === 'love' || m.mood === 'happy') && m.strength === 2, m);
    await shot('warm-1-chat');
    const fx = await run(`const [e, m] = await Promise.all([import('/src/core/town/moodEffects.ts'), import('/src/core/town/moodStore.ts')]); const x = m.moodNow('cafe'); return [e.hugFactor(x), e.patienceFactor(x), e.moodSign(x), e.isGlad(x)];`);
    check('the day’s hug counts twice, a patient customer, a heart over the head, a better date', JSON.stringify(fx) === '[2,1.25,"love",true]', fx);
    await go('#/town?r=flat&activity=journal');
    await click('Emma in the Sổ tay', `[...document.querySelectorAll('.town-journal-row')].find((b) => b.textContent.includes('Emma'))`);
    await until('the line', `!!document.querySelector('.mood-line')`);
    await shot('warm-2-journal');
  });

  await story('looks', async () => {
    const texts = {
      cafe: [['me', 'Good morning! Did you sleep well?'], ['them', 'Like a rock. The first croissants are already gone though', 'happy'], ['me', 'You always forget me. Shut up about croissants.'], ['them', 'Excuse me?', 'surprised'], ['them', 'Wow. Okay.', 'angry'], ['me', 'whatever'], ['them', 'Fine.', 'angry']],
      park: [['me', 'Your drawing made my day'], ['them', "Really? I was so nervous about it", 'flustered'], ['me', 'It is beautiful, like you said it would be'], ['them', 'Okay now I am smiling at my phone', 'happy']],
    };
    for (const [tag, w, h, scheme, lang] of [
      ['desktop-dark', 1280, 860, 'dark', 'vi'],
      ['phone-light', 375, 812, 'light', 'vi'],
      ['phone-dark-en', 375, 812, 'dark', 'en'],
    ]) {
      await view(w, h, scheme);
      await seed({ stage: 'date3', lang, texts });
      await go('#/town?r=flat&activity=chat');
      await until('the list', `!!document.querySelector('.chat-contact-mood')`);
      await shot(`list-${tag}`);
      await click('Emma', `[...document.querySelectorAll('.chat-contact')].find((b) => b.textContent.includes('Emma'))`);
      await until('the chat', `!!document.querySelector('.chat-head-mood')`);
      const wide = await run('return document.documentElement.scrollWidth - innerWidth');
      check(`${tag}: nothing wider than the page`, wide <= 0, wide);
      await shot(`thread-${tag}`);
      if (w < 400) {
        await go('#/town?r=flat');
        await click('Emma', row('Emma'));
        await until('the sheet', `!!document.querySelector('.mood-options')`);
        await shot(`makeup-${tag}`);
      }
    }
    await view(1280, 860);
  });

  // (only the voices installed here: the online ones would send the line to their service)
  const onlyLocal = () =>
    cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'const all = speechSynthesis.getVoices.bind(speechSynthesis); speechSynthesis.getVoices = () => all().filter((v) => v.localService);' });
  const stuckHere = `document.body.innerHTML.includes('stuck here')`;
  // (a real press: the browser speaks only after one, never after a click() of a script)
  const press = async (selector) => {
    const at = await run(`const e = [...document.querySelectorAll(${JSON.stringify(selector)})].at(-1); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 };`);
    for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, ...at, button: 'left', clickCount: 1 });
  };
  // the voice messages: the looks (a story each for the phone and the desktop), then what is not opened
  const voiceLooks = async (looks) => {
    const texts = { cafe: [['me', 'Good morning! Did you sleep well?'], ['them', 'Like a rock. The first croissants are already gone though', 'happy']] };
    const words = stuckHere;
    const local = await onlyLocal();
    for (const [tag, w, h, scheme, lang] of looks) {
      await view(w, h, scheme);
      await seed({ stage: 'date3', lang, texts });
      await openChat('Emma');
      log('voices here:', await run(`return speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en')).map((v) => v.name).join(', ')`));
      const n0 = asked.length;
      // (the dice of the code: always)
      await run(`Math.random = () => 0; window.__leak = false; new MutationObserver(() => { if (${words}) window.__leak = true; }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true });`);
      await say('Good! How is your morning going?');
      await until('recording', `!!document.querySelector('.chat-typing svg')`, 20_000);
      await shot(`voice-1-recording-${tag}`);
      await until('the voice message', `!!document.querySelector('.chat-voice-play')`, 20_000);
      check(`${tag}: no way to the words yet`, !(await run(`return !!document.querySelector('.chat-voice-more')`)), '');
      await shot(`voice-2-new-${tag}`);
      await press('.chat-voice-play');
      await until('it plays', `!!document.querySelector('.chat-voice-bubble.is-playing')`, 10_000);
      await shot(`voice-3-playing-${tag}`);
      await until('heard', `!!document.querySelector('.chat-voice-more')`, 40_000);
      await shot(`voice-4-heard-${tag}`);
      check(`${tag}: the words were never in the page`, !(await run('return window.__leak')), '');
      const wide = await run('return document.documentElement.scrollWidth - innerWidth');
      check(`${tag}: nothing wider than the page`, wide <= 0, wide);
      await press('.chat-voice-more button');
      await until('the words', words, 5000);
      check(`${tag}: a normal bubble now, the focus kept`, await run(`return !document.querySelector('.chat-voice-play') && !!document.querySelector('.chat-them-body .is-pickable') && !!document.activeElement.closest('.chat-voice-more')`), '');
      await shot(`voice-5-shown-${tag}`);
      check(`${tag}: one request`, asked.length === n0 + 1, asked.length - n0);
      const kept = await run(`const s = await import('/src/core/chat/store.ts'); return s.loadChatThreads().threads.cafe.msgs.at(-1).voice.open > 0`);
      check(`${tag}: kept as shown`, kept, kept);
    }
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: local.identifier });
    await view(1280, 860);
  };
  await story('voice-phone', () =>
    voiceLooks([
      ['phone-dark-en', 375, 812, 'dark', 'en'],
      ['phone-light-vi', 375, 812, 'light', 'vi'],
    ]),
  );
  await story('voice-desktop', () => voiceLooks([['desktop-dark-vi', 1280, 860, 'dark', 'vi']]));

  await story('voice-off', async () => {
    const words = stuckHere;
    const local = await onlyLocal();
    // a message not opened, seen from the list, after a reload; then turned off: its words are there
    const open = [['me', 'hi'], ['them', 'Hey you', 'happy']];
    await view(375, 812, 'dark');
    await seed({ stage: 'date3', lang: 'en', texts: { cafe: open } });
    await run(`const s = await import('/src/core/chat/store.ts'); s.appendMessages('cafe', [{ id: 'voice-1', at: Date.now(), from: 'them', text: ${JSON.stringify(VOICE_LINE)}, mood: 'happy', voice: { open: 0 } }]);`);
    await go('#/town?r=flat&activity=chat');
    await until('the list', `!!document.querySelector('.chat-voice-switch')`);
    check('the list does not say the words', /Voice message/.test(await run(`return document.querySelector('.chat-contact').textContent`)) && !(await run(`return ${words}`)), '');
    await run(`document.querySelector('.chat-voice-switch').scrollIntoView({ block: 'end' })`);
    await shot('voice-6-list');
    await openChat('Emma');
    check('after a reload it still waits', await run(`return !!document.querySelector('.chat-voice-play') && !${words}`), '');
    await run(`const v = await import('/src/features/chat/voiceOn.ts'); v.setVoiceMessagesOn(false);`);
    await until('turned off: the words', words, 5000);
    const n1 = asked.length;
    await run('Math.random = () => 0');
    await answered(await say('how is it going'));
    check('turned off: asked as before', asked.length === n1 + 1 && !/voice message/i.test(asked.at(-1).system), '');
    // no voice at all: text, and never offered
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: local.identifier });
    const none = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(speechSynthesis, "getVoices", { value: () => [] });' });
    await seed({ stage: 'date3', texts: { cafe: open } });
    await run(`const s = await import('/src/core/chat/store.ts'); s.appendMessages('cafe', [{ id: 'voice-1', at: Date.now(), from: 'them', text: ${JSON.stringify(VOICE_LINE)}, mood: 'happy', voice: { open: 0 } }]);`);
    await openChat('Emma');
    await until('no voice: the words', words, 8000);
    await run('Math.random = () => 0');
    await answered(await say('how is it going'));
    check('no voice: never offered', !/voice message/i.test(asked.at(-1).system), '');
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: none.identifier });
    await view(1280, 860);
  });

  await story('voice-guard', async () => {
    const words = stuckHere;
    const waiting = [{ id: 'aaa-1', at: 5, from: 'them', text: 'Hey you', mood: 'happy' }, { id: 'voice-1', at: 6, from: 'them', text: VOICE_LINE, mood: 'happy', voice: { open: 0 } }];
    const start = async () => {
      await seed({ stage: 'date3', lang: 'en', texts: {} });
      await run(`const s = await import('/src/core/chat/store.ts'); s.appendMessages('cafe', ${JSON.stringify(waiting)});`);
      await openChat('Emma');
    };
    const opened = () => run(`const s = await import('/src/core/chat/store.ts'); return s.loadChatThreads().threads.cafe.msgs.find((m) => m.id === 'voice-1').voice.open`);
    const hearing = () => run(`return { mic: !!document.querySelector('.chat-mic.is-on'), said: speechSynthesis.speaking, on: window.__mic }`);
    await view(375, 812, 'dark');
    // the mic (a fake recognizer: nothing is recorded) and a voice message are never on together
    const local = await onlyLocal();
    const fake = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.__mic = 0; window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { window.__mic = 1; setTimeout(() => this.onstart?.({}), 0); } stop() { window.__mic = 0; setTimeout(() => this.onend?.({}), 0); } abort() { this.stop(); } };` });
    await start();
    const micStops = async (what) => {
      await press('.chat-mic');
      await until('the mic is on', `!!document.querySelector('.chat-mic.is-on') && window.__mic === 1`, 5000);
      const h = await hearing();
      check(`the mic stops ${what}`, !h.said, JSON.stringify(h));
    };
    const playStops = async (what, selector) => {
      await press(selector);
      await until('it speaks', 'speechSynthesis.speaking', 8000);
      const h = await hearing();
      check(`${what} turns the mic off`, !h.mic && !h.on, JSON.stringify(h));
    };
    await press('.chat-voice-play');
    await until('it plays', 'speechSynthesis.speaking', 10_000);
    await micStops('a voice message');
    await sleep(600);
    check('stopped by the mic is not a listen', await run(`return !document.querySelector('.chat-voice-more') && !document.querySelector('.is-playing') && !${words}`), '');
    await playStops('▶', '.chat-voice-play');
    await until('heard', `!!document.querySelector('.chat-voice-more')`, 40_000);
    await micStops('nothing');
    await playStops('Slow', '.chat-voice-more .play-btn');
    await micStops('Slow');
    await press('.chat-voice-more > .btn:last-child');
    await until('the words', words, 5000);
    await playStops('Word by word', '.chat-voice-more .play-btn');
    await micStops('Word by word');
    await playStops('▶ of a text', '.chat-say');
    await run('speechSynthesis.cancel()');
    check('nothing written into the box', (await run(`return document.querySelector('.chat-field').value`)) === '', '');
    for (const x of [local, fake]) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: x.identifier });
    // a browser that names a Vietnamese voice first and its English ones later
    const staged = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `const all = speechSynthesis.getVoices.bind(speechSynthesis); window.__all = false; speechSynthesis.getVoices = () => (window.__all ? all().filter((v) => v.localService) : [{ name: 'An', lang: 'vi-VN', localService: true, voiceURI: 'An' }]); window.__name = () => { window.__all = true; speechSynthesis.dispatchEvent(new Event('voiceschanged')); };` });
    await start();
    check('only a Vietnamese voice yet: it waits, no words', await run(`return !!document.querySelector('.chat-voice-play') && !${words}`), '');
    await run('window.__name()');
    await sleep(4000);
    check('the English ones came: still a voice message, not opened', (await run(`return !!document.querySelector('.chat-voice-play') && !${words}`)) && (await opened()) === 0, '');
    await start();
    await until('none came: its words', words, 10_000);
    await sleep(500);
    check('no voice here: shown, not stored as opened', (await opened()) === 0, await opened());
    await run('window.__name()');
    await sleep(500);
    check('a voice that comes late does not take the words back', await run(`return ${words}`), '');
    await openChat('Emma');
    await run('window.__name()');
    check('the next time it can be listened to', await run(`return !!document.querySelector('.chat-voice-play') && !${words}`), '');
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: staged.identifier });
    await view(1280, 860);
  });

  await story('admin', async () => {
    await run(`(await import('/src/core/admin.ts')).setAdmin(true)`);
    await go('#/town?r=flat');
    await click('the settings pill', `[...document.querySelectorAll('.town button, [class*="town-"] button')].find((b) => /Cài đặt/.test((b.ariaLabel ?? '') + b.title))`);
    const by = (text) => `[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === '${text}')`;
    await click('set a mood', by('Đặt'));
    await until('it is set', `!!document.querySelector('.mood-admin-why')`);
    await run(`document.querySelector('.mood-admin-why').scrollIntoView({ block: 'center' })`);
    await shot('admin-1');
    await run(`(await import('/src/core/admin.ts')).setAdmin(false)`);
  });

  if (WITH3D) {
    await story('3d', async () => {
      await seed({ stage: 'date3', texts: { cafe: [['me', 'x'], ['them', 'Haha', 'laugh'], ['me', 'x'], ['them', 'Aw', 'love']], park: [['me', 'shut up'], ['them', 'Wow.', 'angry'], ['me', 'whatever'], ['them', 'Fine.', 'angry']] } });
      await go('#/town?r=soft');
      await until('the 3D town', `!!window.__town3d`, 600_000);
      await sleep(60_000);
      for (const who of ['park', 'cafe']) {
        await run(`const s = window.__town3d.sim, r = s.residents.get('${who}'); s.placePlayer({ x: r.x - 1.3, y: r.y - 1.3 }, Math.PI * 0.25); return true;`);
        await sleep(30_000);
        await shot('3d-' + who);
      }
    });
  }
  if (errors.length) {
    failures += errors.length;
    log('errors in the page:\n' + errors.slice(0, 10).join('\n'));
  }
} catch (e) {
  failures += 1;
  log('FAIL', e.stack);
} finally {
  // (Edge starts a process of its own and the one spawned here ends: it is closed through its own door)
  await closeBrowser().catch(() => {});
  edge.kill();
  await vite.close();
  ai.close();
  await sleep(3000);
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 500 });
  } catch (e) {
    log('the browser profile is still there, delete it by hand:', profile, e.code);
  }
  log(failures ? `${failures} FAILED` : 'every story as it should be');
  process.exit(failures ? 1 : 0);
}
