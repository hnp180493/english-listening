#!/usr/bin/env node
/**
 * A scripted run of "Nói chuyện với Tess" (docs/chat.md §16) with a FAKE AI on 127.0.0.1 and a fake key: opens the talk at
 * Tess's cart, says two lines, shows the words, closes, looks at "Xem lại". Takes a picture of each step and prints what was asked
 * of the AI, what was spoken and what was stored. About 40 s. Nothing leaves the machine; nothing is heard.
 *
 *   npm run dev                                        (in another terminal)
 *   node scripts/talk-run.mjs <out folder> --w 375 --h 812 --lang en --scheme dark --tag phone
 *   … --who pete                                     somebody else to talk with (features/chat/access.ts TALK_PLACES)
 *   … --url http://127.0.0.1:5173                      the dev server
 *   … --flags flat,noai,partner,early                  the list without 3D; no AI set up; an ex whose own text is due
 *                                                      (none may come meanwhile); closed while the answer is still coming
 *   … --situation st-tess-1                            that "Tình huống" instead of talking freely (with whoever it belongs to):
 *                                                      the list, a hint, two steps, the rest, what was paid and stored
 *   … --flags numbers                                enough turns counted yesterday: the talk ends with a link to the report
 *   … --flags old | again                              an error of last week comes back: the second line uses it rightly, or
 *                                                      gets it wrong again (its card is due then)
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beGentle, guardBrowser, NO_RELAUNCH } from './gentle.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : d;
};
const OUT = args[0];
if (!OUT || OUT.startsWith('--')) throw new Error('node scripts/talk-run.mjs <out folder> …');
const W = +opt('w', 1600);
const H = +opt('h', 900);
const lang = opt('lang', 'vi');
const scheme = opt('scheme', 'light');
const tag = opt('tag', 'talk');
const URL_BASE = opt('url', 'http://localhost:5173');
const flags = opt('flags', '').split(',');
const early = flags.includes('early');
const again = flags.includes('again');
const back = again || flags.includes('old');
const situation = opt('situation', '');
// (a situation belongs to somebody)
const who = situation ? situation.split('-')[1] : opt('who', 'tess');
const NAME = who === 'okafor' ? 'Mrs Okafor' : who[0].toUpperCase() + who.slice(1);
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
if (!exe) throw new Error('no Edge / Chrome');
const profile = mkdtempSync(join(tmpdir(), 'nna-talk-'));
const DONE = new Error('done');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });
const LINE2 = back && !again ? 'Yesterday I went to work late.' : 'Yesterday I go to work late.';
const hits = [];
const replies = [
  { reaction: 'none', reply: 'One flat white coming up, love! Busy morning, or are you hiding from it?', mood: 'happy', forgive: 'no', memory: { notes: [{ ref: 'new', kind: 'fact', text: 'They like coffee in the morning.', weight: 2 }], summary: '', story: '' }, photo: '' },
  { reaction: 'none', reply: "Late again? Tell your boss it was my fault, that queue's a monster.", mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '' },
];
// (the second request of a "Gửi": what the learner said, looked over)
const found = [
  { fixed: 'Hi Tess, I want to drink coffee today.', mistakes: [{ wrong: 'I want drink', right: 'I want to drink', cat: 'grammar', kind: 'error', why: 'Sau "want" phải có "to" trước động từ.' }] },
  { fixed: 'Yesterday I went to work late.', mistakes: [{ wrong: 'I go', right: 'I went', cat: 'tense', kind: 'error', why: 'Chuyện hôm qua thì dùng quá khứ.' }] },
];
const mock = http.createServer((q, s) => {
  s.setHeader('access-control-allow-origin', '*'); s.setHeader('access-control-allow-headers', '*');
  if (q.method === 'OPTIONS') return s.end();
  let b = ''; q.on('data', (d) => (b += d)); q.on('end', async () => {
    const body = b ? JSON.parse(b) : {};
    const review = /You check the English of/.test(b);
    const old = /ALSO \(\\"old\\"\)/.test(b);
    hits.push({ path: q.url, review, stream: body.stream, turns: body.messages?.length, face: /talking face to face|standing at your/i.test(b), here: /WHY .* IS HERE NOW/.test(b), quiet: /ONE QUIET THING/.test(b), old, text: /You are texting/.test(b) });
    if (!q.url.endsWith('/chat/completions')) { s.statusCode = 404; return s.end('{}'); }
    const n = hits.filter((h) => h.path.endsWith('/chat/completions') && h.review === review).length;
    if (review && n === 1 && flags.includes('missed')) { await sleep(1200); s.statusCode = 400; return s.end('{}'); }
    // (what the message got done: its own words are the proof the app wants)
    const steps = review ? [...JSON.stringify(body.messages ?? '').matchAll(/ {2}- \\"([a-z]+)\\":/g)].map((m) => m[1]) : [];
    const words = n === 1 ? 'I want drink coffee' : LINE2.replace(/\.$/, '');
    const extra = { ...(steps.length ? { done: (n === 1 ? steps.slice(0, 1) : steps).map((id) => ({ id, words })) } : {}), ...(old ? { old: n > 1 ? { result: again ? 'wrong' : 'right', words: again ? 'I go' : 'I went' } : { result: 'no', words: '' } } : {}) };
    const r0 = (review ? found : replies)[Math.min(n, 2) - 1];
    const txt = JSON.stringify(review ? { ...(back && n > 1 && !again ? { fixed: LINE2, mistakes: [] } : r0), ...extra } : r0);
    s.setHeader('content-type', 'text/event-stream');
    await sleep(1800);
    for (let i = 0; i < txt.length; i += 60) { s.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: txt.slice(i, i + 60) } }] })}\n\n`); await sleep(early ? 400 : 40); }
    s.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`); s.end();
  });
});
await new Promise((r) => mock.listen(0, '127.0.0.1', r));
const api = `http://127.0.0.1:${mock.address().port}/v1`;
const at = Date.now() - 86400000 * 3;
const h = { at, best: 2, times: 1, last: Date.now() };
const P = 'nghe-noi-am:';
const ai = { v: 1, providers: [{ id: 'm', kind: 'openai-compatible', label: 'Mock', apiKey: 'fake-key', baseUrl: api, model: 'mock-1', ttsModel: 'mock-tts', ttsVoice: 'x' }], defaultTextProvider: 'm', defaultTtsProvider: 'm' };
// (Lily, an ex from long ago: she texts by herself too, and does not walk beside the player as a partner does; her time is made
// due below, once the talk is open)
const old = at - 60 * 86400000;
const partner = { [P + 'town-life']: { version: 2, profile: null, court: { park: { dating: old } }, events: { [`dating-park-${old}`]: { kind: 'dating', who: 'park', at: old }, [`broke-up-park-${old + 86400000}`]: { kind: 'broke-up', who: 'park', at: old + 86400000, o: 'you' } }, kids: {}, choices: {}, talked: {}, seen: [] } };
const seed = { [P + 'town-progress']: { version: 1, bought: ['home', 'cafe', 'station'], earned: { 'd-aaaa0001': 400 } }, [P + 'town-city']: { version: 1, first: at, heard: { 'ct-rico-1': h, [`ct-${who}-1`]: h } }, [P + 'settings']: { lang, changedAt: 1 }, [P + 'voice-ai']: true, ...(flags.includes('partner') ? partner : {}), ...(back ? { [P + 'writing-notes']: { version: 1, notes: [{ id: 'old-1', at: Date.now() - 6 * 86400000, who: 'park', text: 'Last night I go to bed at two.', fixed: 'Last night I went to bed at two.', mistakes: [{ wrong: 'I go', right: 'I went', cat: 'tense', kind: 'error', why: 'Chuyện tối qua thì dùng quá khứ.' }] }] } } : {}), ...(flags.includes('numbers') ? { [P + 'chat-days']: { version: 1, devices: { 'd-aaaa0001': { [new Date(Date.now() - 86400000).toLocaleDateString('en-CA')]: { face: { n: 24, judged: 24, bad: 6, words: 150, cats: { tense: 6 } } } } } } } : {}), ...(flags.includes('noai') ? {} : { 'nghe-noi-am-device:ai-config': ai }) };
const INIT = `(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.clear(); const s = ${JSON.stringify(seed)}; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }
 window.__said = []; const o = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__said.push([u.text, u.voice && u.voice.name]); o(u); }; })()`;
beGentle();
const port = 9960 + Math.floor(Math.random() * 30);
const proc = spawn(exe, ['--headless=new', NO_RELAUNCH, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--enable-gpu', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
guardBrowser(proc, { maxMin: 6 });
let ws;
try {
  let u; for (let i = 0; i < 100 && !u; i++) { try { u = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} if (!u) await sleep(150); }
  ws = new WebSocket(u); await new Promise((r) => (ws.onopen = r));
  let n = 0; const wait = new Map(); const logs = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description ?? '').slice(0, 300)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERR ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)); const w = wait.get(m.id); if (w) { wait.delete(m.id); if (m.error) w[1](new Error(m.error.message)); else w[0](m.result); } };
  const send = (method, params = {}) => new Promise((a, b) => { const id = ++n; wait.set(id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'x'); return r.result.value; };
  const until = async (x, ms, what) => { const t = Date.now(); while (Date.now() - t < ms) { if (await run(x)) return true; await sleep(250); } console.log('TIMEOUT', what); return false; };
  const shot = async (name) => { await run(`document.querySelector('.soft-slow-close')?.click()`); await sleep(250); const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${OUT}/${tag}-${name}.png`, Buffer.from(r.data, 'base64')); };
  const key = async (k, code, mods = 0, text) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, modifiers: mods, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ' ': 32 }[k], ...(text ? { text } : {}) }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, modifiers: mods }); };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: INIT });
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 500 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
  const flat = flags.includes('flat');
  await send('Page.navigate', { url: `${URL_BASE}/#/town?at=city${flat ? '' : '&r=soft'}` });
  // (always the morning: Tess is at her cart, and every run looks the same)
  await until(`document.readyState === 'complete' && !!document.querySelector('nav')`, 20000, 'page');
  await run(`import('/src/core/town/gameClock.ts').then((c) => void c.sleepUntil('morning'))`);
  await send('Page.reload'); await sleep(1500);
  const start = Date.now();
  // (beside them, on the side with the fewest people: whoever stands nearer takes the button)
  const beside = () => run(`(async () => { const { walkable } = await import('/src/core/town/map.ts'); const s = window.__town3d.sim, r = s.residents.get('${who}'); if (!r) return 'none'; const near = (x, y) => Math.min(9, ...[...s.residents].filter(([id]) => id !== '${who}').map(([, o]) => Math.hypot(o.x - x, o.y - y))); const spots = [[0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: r.x + a, y: r.y + b })).filter((p) => walkable({ x: Math.floor(p.x), y: Math.floor(p.y) }, s.world)).sort((a, b) => near(b.x, b.y) - near(a.x, a.y)); s.placePlayer(spots[0] ?? { x: r.x, y: r.y }, Math.PI); return [r.x, r.y]; })()`);
  let besideThem = async () => {};
  if (!flat) {
    await until(`!!window.__town3d && !!document.querySelector('.town-hud') && !document.querySelector('.town-loading')`, 60000, 'town up');
    await sleep(4000);
    besideThem = beside;
    await besideThem();
    await run(`[...document.querySelectorAll('.town-stage button[aria-label]')].find((b) => /Đóng gợi ý|Dismiss|Bỏ qua/.test(b.getAttribute('aria-label')))?.click()`);
  } else await until(`!!document.querySelector('.city-flat-list')`, 40000, 'flat list');
  const btn = `[...document.querySelectorAll('button')].find((b) => /^Bắt chuyện với ${NAME}|^Start a chat with ${NAME}/.test(b.getAttribute('aria-label') || b.textContent))`;
  // (they may be out for a walk, past other things that offer themselves: go along, a few times)
  let there = await until(`!!${btn}`, flags.includes('noai') ? 6000 : 8000, 'talk button');
  for (let i = 0; i < 6 && !there && !flags.includes('noai'); i++) { await besideThem(); there = await until(`!!${btn}`, 5000, 'talk button'); }
  console.log('talk button', there, 'after', Date.now() - start, 'voices', await run('speechSynthesis.getVoices().filter(v=>/^en/.test(v.lang)).length'));
  await sleep(1000); await shot('1-loi-vao');
  if (!there) throw new Error('no way in');
  for (let i = 0; i < 8 && !(await run(`(() => { const b = ${btn}; b?.click(); return !!b; })()`)); i++) { await besideThem(); await until(`!!${btn}`, 5000, 'talk button again'); }
  await until(`!!document.querySelector('.talk')`, 40000, 'panel');
  await sleep(2500); await shot('2-mo-bang');
  await run(`(${situation ? `[...document.querySelectorAll('.talk-door .list-row')][${+situation.split('-')[2] - 1}]` : `document.querySelector('.talk-free .btn-primary')`}).click()`);
  await until(`!!document.querySelector('.talk .chat-field')`, 5000, 'talk');
  await sleep(500); await shot('2b-vao-chuyen');
  await key('/', 'Slash', 2); await sleep(400); await shot('2c-goi-y');
  const due = () => run(`(async () => { const c = await import('/src/core/town/gameClock.ts'), p = await import('/src/core/chat/partnerText.ts'); p.setPartnerNext('park', c.gameNow() - 1); return p.loadPartnerSchedule(); })()`);
  if (flags.includes('partner')) {
    await due();
    await sleep(12000);
    console.log('partner texts asked for while the talk is open:', hits.length);
  }
  const say = async (t) => { await run(`document.querySelector('.talk .chat-field').focus()`); await send('Input.insertText', { text: t }); await key('Enter', 'Enter', 0, '\r'); };
  await say('Hi Tess, I want drink coffee today.');
  if (early) {
    // her words have begun: X. The turn finishes unseen, its review after it: its note and memory stay
    await sleep(2700);
    await key('Escape', 'Escape'); await sleep(200); await key('Escape', 'Escape'); await sleep(500);
    const gone = await run(`!document.querySelector('.talk')`);
    const at0 = await run(`(localStorage.getItem('${P}writing-notes') || '').length`);
    await sleep(9000);
    console.log(JSON.stringify({ gone, notesAtClose: at0, notes: await run(`(JSON.parse(localStorage.getItem('${P}writing-notes') || '{}').notes || []).map((n) => [n.fixed, n.said])`), memory: await run(`!!localStorage.getItem('${P}chat-memory')`), said: await run('window.__said'), hits, logs }));
    throw DONE;
  }
  await sleep(700); await shot('3-dang-nghi');
  await until(`!!document.querySelector('.talk-theirs')`, 15000, 'answer 1');
  const hidden = await run(`!document.querySelector('.talk').innerText.includes('flat white')`);
  await shot('4-nghe-an-chu');
  await until(`document.querySelector('.talk-now').getAttribute('aria-busy') === 'false'`, 15000, 'turn 1 over');
  await sleep(6500); if (situation || flags.includes('missed')) await shot('4b-da-soi');
  const before = await run('window.__said.length');
  await key(' ', 'Space', 2); await sleep(800);
  const after = await run('window.__said.length');
  await say(LINE2);
  await sleep(300);
  await until(`!!document.querySelector('.talk-theirs') && document.querySelector('.talk-now').getAttribute('aria-busy') === 'false'`, 15000, 'answer 2');
  await run(`[...document.querySelectorAll('.talk button')].find((b) => /Hiện chữ|Show text/.test(b.textContent))?.click()`);
  await sleep(500); await shot('5-hien-chu');
  if (situation) { await sleep(4000); await shot('5b-xong'); }
  const facts = await run(`(() => { const d = document.documentElement; return { hscroll: d.scrollWidth > d.clientWidth, primaries: [...document.querySelectorAll('.btn-primary')].filter((b) => b.offsetParent).length, small: [...document.querySelectorAll('.talk *')].filter((e) => e.childElementCount === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.className) }; })()`);
  const dialog = await run(`document.querySelector('[role=dialog]').getAttribute('aria-label')`);
  // (Esc from the empty box closes the talk)
  await run(`document.querySelector('.talk .chat-field').focus()`); await key('Escape', 'Escape');
  await until(`!!document.querySelector('.talk-review')`, 5000, 'review');
  await sleep(500); await shot('6-xem-lai');
  const store = await run(`(() => { const g = (k) => JSON.parse(localStorage.getItem('${P}' + k) || 'null'); return { threads: g('chat-threads'), notes: (g('writing-notes')?.notes || []).map((n) => n.who + ': ' + n.fixed), memory: JSON.stringify(g('chat-memory'))?.slice(0, 200), situations: g('talk-situations'), back: (g('writing-notes')?.notes || []).filter((n) => n.back).map((n) => [n.id, n.back]), cards: Object.values(g('review-cards')?.cards ?? {}).map((c) => [c.id, c.due - Date.now(), c.lastGrade]), days: g('chat-days'), town: (({ earned, friends }) => ({ earned, friends }))(g('town-progress') ?? {}) }; })()`);
  await key('Escape', 'Escape'); await sleep(800);
  const closed = await run(`!document.querySelector('.talk')`);
  console.log(JSON.stringify({ hidden, replayKey: [before, after], facts, dialog, closed, said: await run('window.__said'), store, hits, logs }, null, 1), 'ms', Date.now() - start);
  if (flags.includes('partner')) {
    const n = hits.length;
    await sleep(13000);
    console.log('partner texts asked for after it:', hits.length - n);
  }
  await Promise.race([send('Browser.close'), sleep(2000)]);
} catch (e) { if (e !== DONE) process.exitCode = 1; if (e !== DONE) console.log('FAIL', e.message, JSON.stringify(hits)); } finally { try { ws?.close(); } catch {} proc.kill(); mock.close(); mock.closeAllConnections?.(); await sleep(1200); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {} process.exit(process.exitCode ?? 0); }
