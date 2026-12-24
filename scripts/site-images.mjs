#!/usr/bin/env node
/**
 * Draws the pictures the web needs as PNG, from code (docs/seo.md): the share picture a link shows on Zalo, Facebook…
 * and the icons for what does not read SVG (iOS home screen, some launchers). They are committed: run this again only
 * after changing public/icon.svg, public/icon-maskable.svg or the picture below.
 *
 *   node scripts/site-images.mjs            -> public/og-image.png, apple-touch-icon.png, icon-192/512.png, icon-maskable-512.png
 *
 * Headless Microsoft Edge (or Chrome) over its debugging protocol, as scripts/town-shot.mjs. Colours: src/index.css.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beGentle, guardBrowser, NO_RELAUNCH } from './gentle.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'public')
const FONTS = join(ROOT, 'node_modules', '@fontsource', 'be-vietnam-pro', 'files')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const font = (subset, weight) =>
  `@font-face{font-family:BVP;font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(FONTS, `be-vietnam-pro-${subset}-${weight}-normal.woff2`)).toString('base64')}) format('woff2');${subset === 'vietnamese' ? 'unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB' : ''}}`
const FACE = ['latin', 'vietnamese'].flatMap((s) => [500, 600].map((w) => font(s, w))).join('')

const svg = (name) => readFileSync(join(PUBLIC, name), 'utf8')
const icon = (name, size) => `<!doctype html><style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg(name)}`

/** The app's own way of showing a sentence: the letters that join, and how it is said. */
const tie = (text, color) => `<span class="tie" style="--c:${color}">${text}<svg viewBox="0 0 100 26" preserveAspectRatio="none"><path d="M3 2Q50 38 97 2" vector-effect="non-scaling-stroke"/></svg></span>`
const SHARE = `<!doctype html><html lang="vi"><meta charset="utf-8"><style>${FACE}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;padding:64px 76px;background:#f6f2ec;color:#30222a;font-family:BVP;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:20px;font-size:38px;font-weight:600;letter-spacing:-.01em}
.brand svg{width:68px;height:68px}
.en{margin-top:44px;font-size:164px;font-weight:500;letter-spacing:-.035em;line-height:1.1}
.tie{position:relative;display:inline-block;white-space:pre;color:var(--c)}
.tie svg{position:absolute;top:calc(100% - .16em);left:10%;width:80%;height:.2em;overflow:visible;fill:none;stroke:var(--c);stroke-width:7;stroke-linecap:round}
.said{margin-top:38px;font-size:78px;font-weight:500;letter-spacing:-.02em;line-height:1.1}
.said i{font-style:normal}
.what{margin-top:auto;font-size:36px;font-weight:500;color:#6b565b}
</style><body>
<div class="brand">${svg('icon.svg')}Daily Listening</div>
<p class="en">Pic${tie('k i', '#2261a5')}${tie('t u', '#803200')}p.</p>
<p class="said">pi-<i style="color:#2261a5">k</i>i-<i style="color:#803200">d</i>up</p>
<p class="what">Luyện nghe tiếng Anh: nối âm, nuốt âm, gonna, wanna</p>
</body></html>`

const JOBS = [
  { file: 'og-image.png', width: 1200, height: 630, html: SHARE },
  // iOS cuts the corners itself and shows transparency as black: the full square
  { file: 'apple-touch-icon.png', width: 180, height: 180, html: icon('icon-maskable.svg', 180) },
  { file: 'icon-192.png', width: 192, height: 192, html: icon('icon.svg', 192) },
  { file: 'icon-512.png', width: 512, height: 512, html: icon('icon.svg', 512) },
  { file: 'icon-maskable-512.png', width: 512, height: 512, html: icon('icon-maskable.svg', 512) },
]

const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p))
if (!exe) throw new Error('không thấy Edge / Chrome')
const profile = mkdtempSync(join(tmpdir(), 'nna-site-images-'))
const port = 9650 + Math.floor(Math.random() * 100)
beGentle()
const proc = spawn(exe, ['--headless=new', NO_RELAUNCH, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
guardBrowser(proc, { maxMin: 3 })
let ws
try {
  let wsUrl = null
  for (let i = 0; i < 100 && !wsUrl; i++) {
    wsUrl = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null, () => null)
    if (!wsUrl) await sleep(150)
  }
  if (!wsUrl) throw new Error('trình duyệt không mở được')
  ws = new WebSocket(wsUrl)
  await new Promise((ok, bad) => ((ws.onopen = ok), (ws.onerror = bad)))
  let n = 0
  const waiting = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    waiting.get(m.id)?.(m)
    waiting.delete(m.id)
  }
  const send = (method, params = {}) =>
    new Promise((ok, bad) => {
      waiting.set(++n, (m) => (m.error ? bad(new Error(m.error.message)) : ok(m.result)))
      ws.send(JSON.stringify({ id: n, method, params }))
    })
  await send('Page.enable')
  const { frameTree } = await send('Page.getFrameTree')
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
  for (const j of JOBS) {
    await send('Emulation.setDeviceMetricsOverride', { width: j.width, height: j.height, deviceScaleFactor: 1, mobile: false })
    await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: j.html })
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => r(1))))', awaitPromise: true })
    const { data } = await send('Page.captureScreenshot', { format: 'png' })
    const png = Buffer.from(data, 'base64')
    writeFileSync(join(PUBLIC, j.file), png)
    console.log(`${j.file}: ${(png.length / 1024).toFixed(1)} KB`)
  }
  await Promise.race([send('Browser.close'), sleep(2000)])
} finally {
  ws?.close()
  proc.kill()
  await sleep(500)
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 })
  } catch {
    // Windows still holds it
  }
}
