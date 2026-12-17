#!/usr/bin/env node
/**
 * The residents' drawn portraits (docs/portrait-prompts.md): ONE picture per resident, nine faces in a 3 × 3 grid, and
 * for a heroine more sheets of nine (Lily: docs/portraits/lily-2.md, lily-3.md) stacked under the first.
 *
 * Takes what the owner made in a free AI chat from portraits-src/ (any of png / jpg / jpeg / webp):
 *   - <name>-nang.png  the "cảm xúc nặng" sheet (HARD_LAYOUT, nine faces that do not smile): its own picture
 *                      public/portraits/<placeId>-hard.webp, aligned to the first sheet (docs/portraits/VE-THEM.md);
 *                      <name>-nang-khoc.png (…-nang-<mood>) mends one face of it;
 *   - <name>.png       a grid of nine faces (found by the white gutters between the panels), or one plain picture
 *                      (no gutters found: it becomes the neutral face); <name>-1.png is the same;
 *   - <name>-2.png, <name>-3.png   the second and third sheets of nine (SHEET_LAYOUT's cells 9–17, 18–26);
 *   - <name>-luoi.png  a grid for sure: cut where the gutters are, else in three equal parts each way (<name>-2-luoi…);
 *   - <name>-cuoi.png, -buon, -ngai, -ngac, -camdong, -doi, -suynghi, -lolang (or a mood's own name, e.g. -cry): one
 *                      face, put in its cell over the resident's picture as it is (to mend one face without drawing all
 *                      nine again).
 * and makes public/portraits/<placeId>.webp: the cells side by side with no gutters, CELL px each, three to a row, in
 * the order of SHEET_LAYOUT (src/features/town/portraitSheet.ts reads the same order; a test checks they match): one
 * sheet = 3 rows, two = 6, three = 9. A sheet given replaces that sheet's nine cells; the others stay as the picture
 * had them. With more than one sheet every face is brought to the same place, size and background (`alignCells`,
 * `shiftBackground`: the chat never draws two sheets alike), so a face of sheet 3 sits where one of sheet 1 does; one
 * sheet is left exactly as cut. An empty cell (one flat colour) is left out of the list. It writes
 * src/features/town/portraitFiles.ts (each picture's hash, rows and the moods drawn in it) and removes the
 * one-file-per-face pictures of earlier versions (<placeId>-happy.webp …).
 *
 * The pictures are drawn on a canvas in headless Microsoft Edge (or Chrome) over its debugging protocol: no image
 * library to install. A throwaway browser profile in the system's temp folder is deleted afterwards.
 *
 *   npm run portraits                      (from portraits-src/)
 *   npm run portraits -- --from "D:\x"     (from another folder)
 *   npm run portraits -- --list-only       (only write the list again from public/portraits, colours measured anew)
 *   npm run portraits -- --out "D:\y"      (pictures and the list into another folder: a trial that leaves the app as it is)
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { beGentle, guardBrowser, NO_RELAUNCH } from './gentle.mjs';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let OUT_DIR = join(ROOT, 'public', 'portraits');
let LIST_FILE = join(ROOT, 'src', 'features', 'town', 'portraitFiles.ts');
/** One face in the picture (px): about what a chat draws in a cell of a 1024 px grid. */
const CELL = 384;
const QUALITY = 0.86;

/**
 * The cells, left to right, top to bottom, sheet after sheet (the same order as portraitSheet.ts SHEET_LAYOUT, from
 * core/town/faceMood.ts FACE_MOODS): nine to a sheet.
 */
export const SHEET_LAYOUT = [
  // sheet 1, every resident
  'neutral', 'happy', 'sad', 'love', 'surprised', 'moved', 'pout', 'thinking', 'worried',
  // sheet 2 (<name>-2.png)
  'laugh', 'tease', 'flustered', 'cry', 'angry', 'scared', 'excited', 'determined', 'relieved',
  // sheet 3 (<name>-3.png)
  'gentle', 'wistful', 'sleepy', 'proud', 'serious', 'confused', 'sorry', 'nervous', 'hurt',
];
/**
 * The "cảm xúc nặng" sheet (docs/portraits/VE-THEM.md, <name>-nang.png): nine faces none of which smiles, a picture of its
 * own (public/portraits/<placeId>-hard.webp, 3 rows), aligned to the person's first sheet. Its cells, left to right, top
 * to bottom (the same order as portraitSheet.ts HARD_LAYOUT; a test checks they match). They stand in for the older cells
 * of the same moods (the grinning 'worried', Lily's 'hurt' / 'sorry', Zoe's 'nervous').
 */
export const HARD_LAYOUT = ['angry', 'cry', 'scared', 'serious', 'sorry', 'hurt', 'worried', 'nervous', 'gentle'];
/** Words in a file name that say it is the hard sheet ("emma-nang.png", "emma-hard.png"; "nặng" loses its marks). */
const HARD_WORDS = new Set(['nang', 'hard']);
/** Faces on one sheet. */
const PER_SHEET = 9;
const SHEETS = SHEET_LAYOUT.length / PER_SHEET;

/** Resident name (as in the file name) → place id (data/town.ts TOWN_PLACES). */
export const RESIDENTS = {
  leo: 'square',
  emma: 'cafe',
  mia: 'friend',
  grace: 'home',
  ben: 'shop',
  sarah: 'office',
  daniel: 'school',
  sam: 'station',
  kim: 'clinic',
  zoe: 'cinema',
  max: 'phone',
  lily: 'park',
  tom: 'board',
};
const PLACE_IDS = new Set(Object.values(RESIDENTS));

/**
 * Westbay's people (data/cityWorld.ts CITY_PLACE_IDS; prompts in docs/portraits/westbay/): the file name is their id,
 * which is also their place id in the city ("rico.png" → public/portraits/rico.webp). A title before it is allowed
 * ("Mrs-Okafor.png", "dr osei.png"). Their pictures may sit in a folder of their own, <from>/westbay/.
 */
export const CITY_PEOPLE = ['okafor', 'pete', 'tess', 'rico', 'nora', 'theo', 'frank', 'poppy', 'gianna', 'hal', 'amira', 'jonah', 'bo', 'dana', 'iris', 'wren', 'claire', 'kit', 'priya', 'whitlock', 'vivian', 'hana', 'colin', 'dev', 'osei', 'bridget', 'adeyemi', 'finch', 'yuki', 'nell', 'jun', 'marcus', 'fay', 'odile', 'gus', 'mei', 'sol'];
const CITY_IDS = new Set(CITY_PEOPLE);
const TITLES = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'captain', 'cap']);

/** A word in the file name → the mood of one face (portraitSheet.ts PortraitMood). */
const MOODS = {
  cuoi: 'happy',
  happy: 'happy',
  smile: 'happy',
  buon: 'sad',
  sad: 'sad',
  ngai: 'love',
  thich: 'love',
  love: 'love',
  ngac: 'surprised',
  surprised: 'surprised',
  camdong: 'moved',
  moved: 'moved',
  doi: 'pout',
  pout: 'pout',
  suynghi: 'thinking',
  thinking: 'thinking',
  lolang: 'worried',
  worried: 'worried',
  // sheets 2 and 3 (docs/portrait-prompts.md): a Vietnamese word, or the mood's own name (added below)
  cuoito: 'laugh',
  treu: 'tease',
  nhaymat: 'tease',
  lungtung: 'flustered',
  khoc: 'cry',
  gian: 'angry',
  so: 'scared',
  hamho: 'excited',
  quyettam: 'determined',
  nheonhom: 'relieved',
  diudang: 'gentle',
  bangkhuang: 'wistful',
  buonngu: 'sleepy',
  tuhao: 'proud',
  nghiemtuc: 'serious',
  khohieu: 'confused',
  xinloi: 'sorry',
  hoihop: 'nervous',
  tonthuong: 'hurt',
};
for (const m of SHEET_LAYOUT) MOODS[m] = m;
const GRID_WORDS = new Set(['luoi', 'grid', 'sheet']);

/**
 * Outfits other than the everyday one (core/town/outfit.ts OUTFITS): each one sheet of the nine base faces, in its own
 * picture (public/portraits/<placeId>-<outfit>.webp). A word in the file name → the outfit ("lily-work.png").
 */
export const OUTFITS = ['work', 'run', 'date', 'home', 'wedding'];
/** Words that say a sheet is drawn facing the viewer (core/town/outfit.ts Pose 'front'); "-1.1", "-2.1" say it too. */
const FRONT_WORDS = new Set(['front', 'thang', 'nhinthang', 'chinhdien']);
const OUTFIT_WORDS = { work: 'work', congso: 'work', dilam: 'work', run: 'run', chay: 'run', chaybo: 'run', date: 'date', henho: 'date', home: 'home', onha: 'home', wedding: 'wedding', aocuoi: 'wedding', codau: 'wedding' };
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

/**
 * "Zoe.PNG" → { id: 'cinema', kind: 'auto' }, "zoe-luoi.png" → { kind: 'grid' }, "Emma-Cười.PNG" → { id: 'cafe',
 * kind: 'cell', mood: 'happy' }; a place id works as the name too ("cafe-happy.webp", the earlier one-face files).
 * A sheet's number after the name: "lily-2.png" → { id: 'park', kind: 'auto', sheet: 2 } (`sheet` only from 2:
 * "lily-1.png" is "lily.png"). null for a name that is not one of the residents.
 */
export function parseName(file) {
  if (!EXT.has(extname(file).toLowerCase())) return null;
  const base = file
    .slice(0, -extname(file).length)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
  const words = base.split(/[-_ ]+/);
  if (words.length > 1 && TITLES.has(words[0]) && CITY_IDS.has(words[1])) words.shift();
  const [name, ...rest] = words;
  const id = Object.hasOwn(RESIDENTS, name) ? RESIDENTS[name] : PLACE_IDS.has(name) || CITY_IDS.has(name) ? name : null;
  if (!id) return null;
  // the hard sheet ("emma-nang"), or one face of it ("emma-nang-khoc"): its own picture, three-quarter view, one sheet
  const hardAt = rest.findIndex((w) => HARD_WORDS.has(w));
  const hard = hardAt >= 0;
  if (hard) rest.splice(hardAt, 1);
  // an outfit ("lily-work", "lily-ao-cuoi"): one sheet of the base nine; its words are taken out before the rest is read
  let outfit = null;
  for (let a = 0; a < rest.length && !outfit; a++)
    for (let b = rest.length; b > a && !outfit; b--) {
      const w = rest.slice(a, b).join('');
      if (Object.hasOwn(OUTFIT_WORDS, w)) {
        outfit = OUTFIT_WORDS[w];
        rest.splice(a, b - a);
      }
    }
  // facing the viewer: "lily-1.1", "lily-date-1.1" (the sheet's number, then ".1"), or a word ("lily-thang")
  let front = false;
  for (let k = rest.length - 1; k >= 0; k--) {
    const m = /^([1-9]).1$/.exec(rest[k]);
    if (m) {
      rest[k] = m[1];
      front = true;
    } else if (FRONT_WORDS.has(rest[k])) {
      rest.splice(k, 1);
      front = true;
    }
  }
  const nt = rest.join('');
  if (!front && FRONT_WORDS.has(nt)) front = true;
  if (hard && (outfit || front)) return null;
  const dressed = { ...(outfit ? { outfit } : {}), ...(front ? { front: true } : {}), ...(hard ? { hard: true } : {}) };
  // a mood of two words is written either way ("lily-cuoi-to", "lily-cuoito")
  const mood = [rest.join(''), ...rest].map((w) => (Object.hasOwn(MOODS, w) ? MOODS[w] : null)).find(Boolean);
  if (mood && !rest.some((w) => GRID_WORDS.has(w))) {
    // an outfit has only the base nine
    if (outfit && SHEET_LAYOUT.indexOf(mood) >= PER_SHEET) return null;
    // the hard sheet has its nine only
    if (hard && !HARD_LAYOUT.includes(mood)) return null;
    return { id, kind: 'cell', mood, ...dressed };
  }
  const n = Number(rest.find((w) => /^[1-9]$/.test(w)) ?? 1);
  if (n > SHEETS || ((outfit || hard) && n > 1)) return null;
  const sheet = n > 1 ? { sheet: n } : {};
  return { id, kind: rest.some((w) => GRID_WORDS.has(w)) ? 'grid' : 'auto', ...sheet, ...dressed };
}

/**
 * Where the head is in one face (cell px): `px` is RGBA of a picture `stride` px wide, the cell a `size` square at
 * (x0, y0), `bg` its background [r, g, b]. Drawn = far from the background (hair, skin, line art). `top` = the first
 * row with a little drawn in it (the top of the hair, a headband); `cx` and `w` = the middle and the width of what is
 * drawn a little lower (4–14% of the cell under the top: the crown of the head, where hands never are), the median of
 * those rows. The outer 6% each side is left out (only a panel border or hair running off the side is there). null
 * when nothing like a head is found.
 */
export function measureFace(px, stride, x0, y0, size, bg) {
  const med = (xs) => {
    const s = [...xs].sort((a, b) => a - b);
    return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  };
  const xa = Math.round(size * 0.06);
  const xb = Math.round(size * 0.94);
  const need = Math.max(3, Math.round((xb - xa) * 0.015));
  const far = (x, y) => {
    const k = ((y0 + y) * stride + x0 + x) * 4;
    return Math.max(Math.abs(px[k] - bg[0]), Math.abs(px[k + 1] - bg[1]), Math.abs(px[k + 2] - bg[2]));
  };
  const span = (y, edge = 40) => {
    let n = 0;
    let l = -1;
    let r = -1;
    for (let x = xa; x < xb; x++) {
      if (far(x, y) < edge) continue;
      n++;
      if (l < 0) l = x;
      r = x;
    }
    return n >= need ? [l, r] : null;
  };
  let top = -1;
  for (let y = 0; y < size * 0.7 && top < 0; y++) if (span(y)) top = y;
  if (top < 0) return null;
  const ya = top + Math.round(size * 0.04);
  const yb = Math.min(size - 1, top + Math.round(size * 0.14));
  // the width at half the hair's contrast with the sky: a soft (blurred, scaled) edge reads the same as a sharp one
  // (at a low threshold a softer drawing measured several per cent wider)
  const d = [];
  for (let y = ya; y <= yb; y += 2) for (let x = xa; x < xb; x += 2) d.push(far(x, y));
  d.sort((a, b) => a - b);
  const edge = Math.max(40, 0.5 * (d[Math.floor(d.length * 0.9)] ?? 0));
  const ls = [];
  const rs = [];
  for (let y = ya; y <= yb; y++) {
    const s = span(y, edge);
    if (!s) continue;
    ls.push(s[0]);
    rs.push(s[1]);
  }
  if (!ls.length) return null;
  const l = med(ls);
  const r = med(rs);
  if (r - l < size * 0.08) return null;
  return { top, cx: (l + r) / 2, w: r - l };
}

/**
 * How each face is moved so all of a person's faces match (cells of `perSheet`, `size` px): `metrics[i]` is
 * measureFace's of cell i (null: empty, or nothing found). Each sheet is scaled so its heads are as wide as the
 * reference sheet's (the first one measured; medians over the sheet's faces; at most 0.8–1.25×: past that the
 * measuring is wrong, not the drawing) and moved so its median head top and middle land on the reference's. A face
 * off its own sheet's median by more than 2.5% of the cell (and less than 8%: further, the measuring is wrong) is
 * moved by its own measure (only with `own`: on the faces as cut; measured again after a move, a face's own measure is
 * no longer a drawing's drift). `sized(sheet)` false: that sheet is only moved, not scaled (its size is matched picture to
 * picture after: an outfit's, whose hair or headband can be another shape). Returns per cell { k, dx, dy }: the cell drawn at (dx, dy) relative to its own corner,
 * `k` × its size; { k: 1, dx: 0, dy: 0 } leaves it as it is.
 */
export function alignCells(metrics, size, perSheet = 9, own = true, sized = () => true) {
  const med = (xs) => {
    const s = [...xs].sort((a, b) => a - b);
    return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  };
  const sheets = Math.ceil(metrics.length / perSheet);
  const stats = [];
  for (let s = 0; s < sheets; s++) {
    const ms = metrics.slice(s * perSheet, (s + 1) * perSheet).filter(Boolean);
    stats.push(ms.length ? { top: med(ms.map((m) => m.top)), cx: med(ms.map((m) => m.cx)), w: med(ms.map((m) => m.w)) } : null);
  }
  const ref = stats.find(Boolean);
  const still = { k: 1, dx: 0, dy: 0 };
  return metrics.map((m, i) => {
    const st = stats[Math.floor(i / perSheet)];
    if (!ref || !st) return still;
    // (a sheet whose size the pictures themselves settle, matchScale, keeps its size here)
    let k = sized(Math.floor(i / perSheet)) ? Math.min(1.25, Math.max(0.8, ref.w / st.w)) : 1;
    if (Math.abs(k - 1) < 0.015) k = 1;
    const mine = (a, b) => {
      const d = Math.abs(a - b);
      return own && d > size * 0.025 && d < size * 0.08 ? a : b;
    };
    const top = m ? mine(m.top, st.top) : st.top;
    const cx = m ? mine(m.cx, st.cx) : st.cx;
    const dx = ref.cx - cx * k;
    const dy = ref.top - top * k;
    if (k === 1 && Math.abs(dx) < 1 && Math.abs(dy) < 1) return still;
    return { k, dx: Math.round(dx * 10) / 10, dy: Math.round(dy * 10) / 10 };
  });
}

/**
 * How much smaller (< 1) or larger the head in cell b is than in cell a, once both heads' tops and middles are at
 * `anchor` ({ cx, top }, cell px): the scale about the anchor at which b's picture of the head best matches a's
 * (least squared difference of brightness over the head: from its top down 45% of the cell, the middle 70% across;
 * 1 ± `span` (0.06; an outfit's sheet, the same nine faces in the same order as the first sheet: 0.25), in steps of
 * 0.01, b free to sit up to 3 px off; wider for two different faces, they find false matches). The width measure (measureFace) reads a soft edge a
 * little narrow, more so on a softer drawing (up to about 7% seen); this puts those per cent right. Two different faces of one
 * person match well enough at the hair, the outline and the eyes; a sheet takes the median over its faces.
 */
export function matchScale(px, stride, a, b, size, anchor, span = 0.06) {
  const lum = (x0, y0, x, y) => {
    const k = ((y0 + y) * stride + x0 + x) * 4;
    return 0.3 * px[k] + 0.59 * px[k + 1] + 0.11 * px[k + 2];
  };
  const xa = Math.round(size * 0.15);
  const xb = Math.round(size * 0.85);
  const ya = Math.max(0, Math.round(anchor.top));
  const yb = Math.min(size, Math.round(anchor.top + size * 0.45));
  const step = Math.max(1, Math.round(size / 128));
  let best = { s: 1, e: Infinity };
  // coarse (every 2%, b 0 or 3 px off), then fine round the best (every 1%, every px up to 3 off)
  const scales = (from, to, by) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => Math.round((from + i * by) * 1000) / 1000);
  const fit = (list, shifts) => {
    for (const s of list)
    for (const dy of shifts)
      for (const dx of shifts) {
        let e = 0;
        let n = 0;
        for (let y = ya; y < yb; y += step)
          for (let x = xa; x < xb; x += step) {
            const bx = Math.round(anchor.cx + (x - anchor.cx) * s + dx);
            const by = Math.round(anchor.top + (y - anchor.top) * s + dy);
            if (bx < 0 || by < 0 || bx >= size || by >= size) continue;
            const d = lum(a[0], a[1], x, y) - lum(b[0], b[1], bx, by);
            e += d * d;
            n++;
          }
        if (n && e / n < best.e) best = { s, e: e / n };
      }
  };
  fit(scales(1 - span, 1 + span, 0.02), [-3, 0, 3]);
  const c = best.s;
  fit(scales(Math.max(1 - span, c - 0.02), Math.min(1 + span, c + 0.02), 0.01), [-3, -2, -1, 0, 1, 2, 3]);
  return best.s;
}

/**
 * Bring a face's background to another colour, in place: the cell a `size` square at (x0, y0) of RGBA `px` (`stride`
 * px wide). Pixels near `from` (within `near` in every channel) move all the way by (to − from), up to 2 × `near`
 * less and less (an edge of hair against the sky keeps its line), further ones not at all. Nothing is done when the
 * two are within 3 of each other.
 */
export function shiftBackground(px, stride, x0, y0, size, from, to, near = 28) {
  const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  if (Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) <= 3) return;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = ((y0 + y) * stride + x0 + x) * 4;
      const dist = Math.max(Math.abs(px[k] - from[0]), Math.abs(px[k + 1] - from[1]), Math.abs(px[k + 2] - from[2]));
      const w = dist <= near ? 1 : dist >= 2 * near ? 0 : (2 * near - dist) / near;
      if (w <= 0) continue;
      for (let c = 0; c < 3; c++) px[k + c] = Math.max(0, Math.min(255, Math.round(px[k + c] + d[c] * w)));
    }
}

/**
 * Where the panels are along one side of a grid: `gap[i]` = line i (a row or a column) is all gutter. Three runs of
 * panel lines, each about a third of the side (25–40%: three panels with thin gutters, not three people standing in a
 * wide background), give the three [start, end) spans; anything else is null.
 */
export function panelSpans(gap) {
  const n = gap.length;
  const runs = [];
  let start = -1;
  for (let i = 0; i <= n; i++) {
    const inPanel = i < n && !gap[i];
    if (inPanel && start < 0) start = i;
    if (!inPanel && start >= 0) {
      if (i - start >= n * 0.12) runs.push([start, i]);
      start = -1;
    }
  }
  return runs.length === 3 && runs.every(([a, b]) => b - a >= n * 0.25 && b - a <= n * 0.4) ? runs : null;
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

function browserPath() {
  const env = process.env;
  const list = [
    join(env['ProgramFiles(x86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
    join(env.ProgramFiles ?? 'C:/Program Files', 'Microsoft/Edge/Application/msedge.exe'),
    join(env.ProgramFiles ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
    join(env.LOCALAPPDATA ?? '', 'Google/Chrome/Application/chrome.exe'),
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/microsoft-edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  return list.find((p) => p && existsSync(p)) ?? null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** A headless browser page to draw on: { run(expression) → value, close() }. */
export async function openBrowser() {
  const exe = browserPath();
  if (!exe) throw new Error('Không tìm thấy Microsoft Edge hay Google Chrome để đổi ảnh.');
  const profile = mkdtempSync(join(tmpdir(), 'nna-portraits-'));
  const port = 9400 + Math.floor(Math.random() * 400);
  beGentle();
  const proc = spawn(exe, ['--headless=new', NO_RELAUNCH, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  guardBrowser(proc);
  let url = null;
  for (let i = 0; i < 100 && !url; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      url = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
    } catch {
      // not up yet
    }
    if (!url) await sleep(150);
  }
  if (!url) throw new Error('Trình duyệt không mở được.');
  const ws = new WebSocket(url);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let n = 0;
  const waiting = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    if (m.error) w.reject(new Error(m.error.message));
    else w.resolve(m.result);
  };
  const send = (method, params) =>
    new Promise((resolve, reject) => {
      const id = ++n;
      waiting.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  // the blank page can still be loading a moment after the browser starts: what is set on it before then is lost
  // ("Execution context was destroyed"); wait until it answers twice in a row
  for (let i = 0, ok = 0; i < 20 && ok < 2; i++) {
    try {
      await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
      ok++;
    } catch {
      ok = 0;
    }
    await sleep(150);
  }
  return {
    async run(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async close() {
      try {
        await send('Browser.close', {});
      } catch {
        // already gone
      }
      ws.close();
      proc.kill();
      await sleep(400);
      // the browser can hold its files a moment longer on Windows: a profile left in the temp folder is no failure
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
      } catch {
        console.log(`  (chưa xóa được thư mục tạm ${profile}; Windows sẽ dọn sau)`);
      }
    },
  };
}

/**
 * The page-side drawing of one resident's pictures, `rows` rows of three cells in all (the everyday picture's rows, then
 * three for each outfit's sheet: drawn and aligned together, written as `files`). `ops` in order: { kind: 'base', src,
 * row } (a picture as it is, its top at that row), { kind: 'auto' | 'grid', src, sheet } (a grid of nine into sheet
 * `sheet` (0, 1, 2), or for 'auto' one plain picture when no grid is found: that sheet's first face; the sheet's nine
 * cells are cleared first), { kind: 'cell', src, cell } (one face). `fns` = the sources of panelSpans, measureFace,
 * alignCells, shiftBackground. With `align` every face is brought to the same place, size and background (more than one
 * sheet). Returns { url (WebP data URL), filled (cells drawn and not one flat colour), found ('grid' | 'split' |
 * 'single' per op), bg (each cell's background colour), moved (cells moved or scaled by the alignment), and per file
 * of `files` ({ row0, rows }) its WebP data URL (only with `encode`) and lift }.
 */
const DRAW = `async (ops, cellPx, rows, quality, fns, align, files, encode) => {
  const panelSpans = eval('(' + fns.panelSpans + ')');
  const measureFace = eval('(' + fns.measureFace + ')');
  const alignCells = eval('(' + fns.alignCells + ')');
  const shiftBackground = eval('(' + fns.shiftBackground + ')');
  const matchScale = eval('(' + fns.matchScale + ')');
  const load = async (src) => { const img = new Image(); img.src = src; await img.decode(); return img; };
  const cells = rows * 3;
  const sheet = document.createElement('canvas');
  sheet.width = cellPx * 3;
  sheet.height = cellPx * rows;
  const g = sheet.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  const found = [];
  const corner = (i) => [(i % 3) * cellPx, Math.floor(i / 3) * cellPx];
  // one face cut from (x, y, w, h) of img into cell i: a square, the top kept (never the top of the head lost)
  const put = (img, x, y, w, h, i) => {
    const side = Math.min(w, h);
    const sx = x + (w - side) / 2;
    const sy = h > w ? y + (h - side) * 0.12 : y;
    const [cx, cy] = corner(i);
    g.clearRect(cx, cy, cellPx, cellPx);
    g.drawImage(img, sx, sy, side, side, cx, cy, cellPx, cellPx);
  };
  // the gutters: lines (rows or columns) of the outer margin's colour from end to end
  const grid = (img) => {
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cg = c.getContext('2d', { willReadFrequently: true });
    cg.drawImage(img, 0, 0);
    const d = cg.getImageData(0, 0, w, h).data;
    let br = 0, bg = 0, bb = 0;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const k = (y * w + x) * 4; br += d[k]; bg += d[k + 1]; bb += d[k + 2]; }
    br /= 16; bg /= 16; bb /= 16;
    const spans = (gutter) => {
      const rws = new Array(h), cols = new Array(w);
      for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x++) if (gutter((y * w + x) * 4)) n++; rws[y] = n >= w * 0.97; }
      for (let x = 0; x < w; x++) { let n = 0; for (let y = 0; y < h; y++) if (gutter((y * w + x) * 4)) n++; cols[x] = n >= h * 0.97; }
      const r = panelSpans(rws), q = panelSpans(cols);
      return r && q ? { rows: r, cols: q } : null;
    };
    // the gutters are white or nearly: light and without colour, unlike the soft backgrounds. Failing that, the
    // colour of the outer margin, but only when the corner IS a margin (light and pale): with no margin the corner is
    // a panel's background, and lines of only background would pass for gutters round the people
    const pale = (r, g, b) => Math.min(r, g, b) >= 215 && Math.max(r, g, b) - Math.min(r, g, b) <= 30;
    return (
      spans((k) => Math.min(d[k], d[k + 1], d[k + 2]) >= 228 && Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2]) <= 20) ??
      (pale(br, bg, bb) ? spans((k) => Math.max(Math.abs(d[k] - br), Math.abs(d[k + 1] - bg), Math.abs(d[k + 2] - bb)) <= 24) : null)
    );
  };
  for (const op of ops) {
    const img = await load(op.src);
    const w = img.naturalWidth, h = img.naturalHeight;
    if (op.kind === 'base') {
      // as it is, three cells wide, from its row down (an older picture of fewer rows fills the top of its place)
      g.drawImage(img, 0, (op.row ?? 0) * cellPx, sheet.width, (sheet.width * h) / w);
      found.push('base');
    } else if (op.kind === 'cell') {
      put(img, 0, 0, w, h, op.cell);
      found.push('single');
    } else {
      const first = (op.sheet ?? 0) * 9;
      let spans = grid(img);
      if (!spans && op.kind === 'grid') {
        const t = (n) => [[0, n / 3], [n / 3, (2 * n) / 3], [(2 * n) / 3, n]];
        spans = { rows: t(h), cols: t(w), split: true };
      }
      // this sheet's nine are drawn anew
      g.clearRect(0, Math.floor(first / 3) * cellPx, sheet.width, cellPx * 3);
      if (!spans) {
        put(img, 0, 0, w, h, first);
        found.push('single');
        continue;
      }
      for (let i = 0; i < 9; i++) {
        const [y0, y1] = spans.rows[Math.floor(i / 3)], [x0, x1] = spans.cols[i % 3];
        // a little inside the panel: no gutter edge or panel border in the face
        const ix = Math.max(2, (x1 - x0) * 0.006), iy = Math.max(2, (y1 - y0) * 0.006);
        put(img, x0 + ix, y0 + iy, x1 - x0 - 2 * ix, y1 - y0 - 2 * iy, first + i);
      }
      found.push(spans.split ? 'split' : 'grid');
    }
  }
  // a cell of one flat colour (the chat left it empty) is not a face
  const filled = [];
  let px = g.getImageData(0, 0, sheet.width, sheet.height).data;
  for (let i = 0; i < cells; i++) {
    const [cx, cy] = corner(i);
    let n = 0, s = 0, s2 = 0, alpha = 0;
    for (let y = cy + 8; y < cy + cellPx - 8; y += 4) for (let x = cx + 8; x < cx + cellPx - 8; x += 4) {
      const k = (y * sheet.width + x) * 4;
      const l = 0.299 * px[k] + 0.587 * px[k + 1] + 0.114 * px[k + 2];
      s += l; s2 += l * l; n++; alpha += px[k + 3];
    }
    const sd = Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2));
    if (alpha / n > 200 && sd > 6) filled.push(i);
  }
  // each face's background colour: the middle of three corners' colours, so a lock of hair in one does not count
  const bgOf = (i) => {
    const [cx, cy] = corner(i);
    const spots = [[6, 6], [cellPx - 12, 6], [6, cellPx / 2]].map(([x0, y0]) => {
      const c = [0, 0, 0];
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const k = ((cy + y0 + y) * sheet.width + cx + x0 + x) * 4; c[0] += px[k]; c[1] += px[k + 1]; c[2] += px[k + 2]; }
      return c.map((v) => v / 36);
    });
    return [0, 1, 2].map((j) => spots.map((s) => s[j]).sort((a, b) => a - b)[1]);
  };
  const moved = [];
  if (align && filled.length) {
    // every face to the same place and size (alignCells), then the same background colour as the first one's. Twice:
    // a head is measured a set depth under its top, so a much smaller one is measured a little wide; measured again
    // once it is near the right size, what is left is put right too. Then each later sheet's size is matched to the
    // first one's picture by picture (matchScale, the median over its faces), about the first sheet's head. All the
    // moves are drawn as one, from the picture as cut.
    const colours = new Map(filled.map((i) => [i, bgOf(i)]));
    const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
    // the last step's plan: each later sheet scaled about the first sheet's head
    // (only faces of one pose are matched picture to picture: a three-quarter face and a front one never match; each
    // pose's sheets are sized to the first sheet of that pose)
    const frontSheet = (s) => !!files.find((f) => s * 3 >= f.row0 && s * 3 < f.row0 + f.rows)?.front;
    // an outfit's sheet has the first sheet's nine faces in the same order: face against the same face, a wide search
    const same = (s) => !!files.find((f) => s * 3 >= f.row0 && s * 3 < f.row0 + f.rows)?.outfit;
    const refine = (metrics) => {
      const plan = Array.from({ length: cells }, () => ({ k: 1, dx: 0, dy: 0 }));
      for (const pose of [false, true]) {
      const sheets = Array.from({ length: rows / 3 }, (_, s) => s).filter((s) => frontSheet(s) === pose);
      const refSheet = sheets.find((s) => filled.some((i) => Math.floor(i / 9) === s));
      if (refSheet === undefined) continue;
      const ref = metrics.slice(refSheet * 9, refSheet * 9 + 9).filter(Boolean);
      if (!ref.length) continue;
      const anchor = { cx: med(ref.map((m) => m.cx)), top: med(ref.map((m) => m.top)) };
      for (const s of sheets) {
        if (s <= refSheet) continue;
        const pairs = [];
        for (let j = 0; j < 9; j++) if (filled.includes(refSheet * 9 + j) && filled.includes(s * 9 + j)) pairs.push(matchScale(px, sheet.width, corner(refSheet * 9 + j), corner(s * 9 + j), cellPx, anchor, same(s) ? 0.25 : 0.06));
        if (!pairs.length) continue;
        const k = 1 / med(pairs);
        if (Math.abs(k - 1) < 0.008) continue;
        for (let j = 0; j < 9; j++) plan[s * 9 + j] = { k, dx: anchor.cx * (1 - k), dy: anchor.top * (1 - k) };
      }
      }
      return plan;
    };
    const orig = document.createElement('canvas');
    orig.width = sheet.width;
    orig.height = sheet.height;
    orig.getContext('2d').drawImage(sheet, 0, 0);
    const total = new Map(filled.map((i) => [i, { k: 1, dx: 0, dy: 0 }]));
    for (let pass = 0; pass < 3; pass++) {
      const metrics = Array.from({ length: cells }, (_, i) => (colours.has(i) ? measureFace(px, sheet.width, corner(i)[0], corner(i)[1], cellPx, colours.get(i)) : null));
      const plan = pass < 2 ? alignCells(metrics, cellPx, 9, pass === 0, (s) => !same(s)) : refine(metrics);
      let any = false;
      for (const i of filled) {
        const p = plan[i];
        if (p.k === 1 && p.dx === 0 && p.dy === 0) continue;
        const t = total.get(i);
        total.set(i, { k: t.k * p.k, dx: t.dx * p.k + p.dx, dy: t.dy * p.k + p.dy });
        any = true;
      }
      if (!any) continue;
      for (const i of filled) {
        const t = total.get(i);
        const [cx, cy] = corner(i);
        // moves that came to (almost) nothing in all: the face as cut (a picture aligned before stays as it was)
        if (Math.abs(t.k - 1) < 0.006 && Math.abs(t.dx) < 0.75 && Math.abs(t.dy) < 0.75) {
          if (moved.includes(i)) {
            g.clearRect(cx, cy, cellPx, cellPx);
            g.drawImage(orig, cx, cy, cellPx, cellPx, cx, cy, cellPx, cellPx);
            moved.splice(moved.indexOf(i), 1);
          }
          continue;
        }
        const c = colours.get(i);
        g.save();
        g.beginPath();
        g.rect(cx, cy, cellPx, cellPx);
        g.clip();
        // what the move uncovers: the face's own background
        g.fillStyle = 'rgb(' + c.map(Math.round).join(',') + ')';
        g.fillRect(cx, cy, cellPx, cellPx);
        g.drawImage(orig, cx, cy, cellPx, cellPx, cx + t.dx, cy + t.dy, cellPx * t.k, cellPx * t.k);
        // made smaller, the picture ends above the cell's bottom: the body goes on down (its last rows stretched)
        // rather than stopping short over a strip of sky
        const end = t.dy + cellPx * t.k;
        if (end < cellPx - 0.5) g.drawImage(orig, cx, cy + cellPx - 2, cellPx, 2, cx + t.dx, cy + end - 0.5, cellPx * t.k, cellPx - end + 1);
        g.restore();
        if (!moved.includes(i)) moved.push(i);
      }
      px = g.getImageData(0, 0, sheet.width, sheet.height).data;
    }
    const img = g.getImageData(0, 0, sheet.width, sheet.height);
    const ref = colours.get(filled[0]);
    for (const i of filled) shiftBackground(img.data, sheet.width, corner(i)[0], corner(i)[1], cellPx, colours.get(i), ref);
    g.putImageData(img, 0, 0);
    px = img.data;
  }
  const hex = (v) => Math.round(v).toString(16).padStart(2, '0');
  const bg = Array.from({ length: cells }, (_, i) => (filled.includes(i) ? '#' + bgOf(i).map(hex).join('') : ''));
  // how far a round frame moves the picture down (part of the frame) so the whole head of the first face drawn is
  // inside the circle (radius 0.47, a hair inside the frame's ring): every drawn pixel of the upper half that a
  // circle can hold at all (not hair running off the side) must be in it. Measured on one face: the head is the same
  // in all of them, and the face must not jump between moods.
  const liftOf = (first) => {
  let lift = 0;
  if (first !== undefined) {
    const [cx, cy] = corner(first);
    const [br, bgg, bb] = [1, 3, 5].map((j) => parseInt(bg[first].slice(j, j + 2), 16));
    const R2 = 0.47 * 0.47;
    // drawn = far from the background (hair, skin, line art); a background that darkens toward the panel's edge, or
    // the panel's own thin border, is not. The outer 6% each side is left out: only a border or hair running off the
    // side is there, which no circle holds.
    for (let y = 0; y < cellPx * 0.55; y += 2) for (let x = Math.round(cellPx * 0.06); x < cellPx * 0.94; x += 2) {
      const k = ((cy + y) * sheet.width + cx + x) * 4;
      if (Math.max(Math.abs(px[k] - br), Math.abs(px[k + 1] - bgg), Math.abs(px[k + 2] - bb)) < 40) continue;
      const dx = x / cellPx - 0.5;
      if (dx * dx >= R2) continue;
      lift = Math.max(lift, 0.5 - Math.sqrt(R2 - dx * dx) - y / cellPx);
    }
    lift = Math.round(Math.min(0.15, lift) * 1000) / 1000;
  }
  return lift;
  };
  const out = files.map((f) => {
    const lift = liftOf(filled.find((i) => i >= f.row0 * 3 && i < (f.row0 + f.rows) * 3));
    if (!encode) return { url: '', lift };
    const c = document.createElement('canvas');
    c.width = sheet.width;
    c.height = f.rows * cellPx;
    c.getContext('2d').drawImage(sheet, 0, f.row0 * cellPx, sheet.width, c.height, 0, 0, sheet.width, c.height);
    return { url: c.toDataURL('image/webp', quality), lift };
  });
  return { filled, found, bg, moved, files: out };
}`;

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const dataUrl = (file) => `data:${MIME[extname(file).toLowerCase()]};base64,${readFileSync(file).toString('base64')}`;

/** The list as it is now (portraitFiles.ts): { placeId: { v, has, bg, lift, rows } }; {} when missing or of an older kind. */
function readList() {
  try {
    const m = /PORTRAIT_SHEETS[^=]*=\s*(\{[\s\S]*\});/.exec(readFileSync(LIST_FILE, 'utf8'));
    return m ? JSON.parse(m[1]) : {};
  } catch {
    return {};
  }
}

/**
 * A look's picture: public/portraits/<placeId>.webp (everyday, three-quarter view), <placeId>-front.webp (everyday,
 * facing the viewer), <placeId>-<outfit>.webp, <placeId>-<outfit>-front.webp.
 */
const pictureOf = (id, outfit = null, front = false, hard = false) => join(OUT_DIR, `${id}${outfit ? `-${outfit}` : ''}${front ? '-front' : ''}${hard ? '-hard' : ''}.webp`);
/** The moods a file's cells hold, in order: the hard sheet's own nine, else SHEET_LAYOUT's. */
const layoutOf = (f) => (f.hard ? HARD_LAYOUT : SHEET_LAYOUT);
const hashOf = (file) => createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 10);
const POSES = [false, true];

/** A look's entry in the list as it was: { v, has, bg, lift, rows } or undefined. */
function lookOf(entry, outfit, front, hard = false) {
  if (!entry) return undefined;
  if (hard) return entry.hard;
  if (!outfit) return front ? entry.front : entry;
  const o = entry.outfits?.[outfit];
  return front ? o?.front : o?.side;
}

/**
 * The pictures in public/portraits → the list file the app imports. `updates[id]` = what this run measured, per look
 * ({ side, front, outfits: { <outfit>: { side, front } } }, each { has, bg, lift, rows }); the rest is the list as it
 * was. A picture no longer on disk leaves the list.
 */
function writeList(updates = {}) {
  const before = readList();
  const list = {};
  const pic = (id, outfit, front, now, hard = false) => {
    const was = lookOf(before[id], outfit, front, hard) ?? {};
    const file = pictureOf(id, outfit, front, hard);
    const e = { ...was, ...(now ?? {}) };
    if (!existsSync(file) || !e.has?.length) return null;
    const rows = e.rows ?? 3;
    return { v: hashOf(file), has: e.has, ...(e.bg ? { bg: e.bg } : {}), ...(e.lift !== undefined ? { lift: e.lift } : {}), ...(rows > 3 ? { rows } : {}) };
  };
  for (const id of [...PLACE_IDS, ...CITY_IDS].sort()) {
    const now = updates[id] ?? {};
    const side = pic(id, null, false, now.side);
    if (!side) continue;
    const front = pic(id, null, true, now.front);
    const outfits = {};
    for (const o of OUTFITS) {
      const s = pic(id, o, false, now.outfits?.[o]?.side);
      const f = pic(id, o, true, now.outfits?.[o]?.front);
      if (s || f) outfits[o] = { ...(s ? { side: s } : {}), ...(f ? { front: f } : {}) };
    }
    const hard = pic(id, null, false, now.hard, true);
    list[id] = { ...side, ...(front ? { front } : {}), ...(Object.keys(outfits).length ? { outfits } : {}), ...(hard ? { hard } : {}) };
  }
  const body = Object.entries(list)
    .map(([id, e]) => `  ${JSON.stringify(id)}: ${JSON.stringify(e).replace(/,/g, ', ').replace(/:/g, ': ')}`)
    .join(',\n');
  writeFileSync(
    LIST_FILE,
    `// Written by scripts/portraits.mjs (npm run portraits): each resident's drawn portraits, one 3 × 3 grid of faces in
// public/portraits/<placeId>.webp (docs/portrait-prompts.md), more sheets of nine under it for a heroine ("rows": 3 a
// sheet), with a hash of the file (a new picture is fetched again) and the moods drawn in it (portraitSheet.ts
// SHEET_LAYOUT gives each one's cell), with each face's background colour and how far a round frame moves the picture
// down so the whole head is inside the circle (a part of the frame; the gap above is filled with that colour); the same
// facing the viewer ("front": <placeId>-front.webp) and in other outfits ("outfits": the nine base faces each, side
// <placeId>-<outfit>.webp, front <placeId>-<outfit>-front.webp), and the hard sheet ("hard": nine faces that do not smile,
// <placeId>-hard.webp, portraitSheet.ts HARD_LAYOUT). Not edited by hand.

import type { SheetEntry } from './portraitSheet';

export const PORTRAIT_SHEETS: Readonly<Record<string, SheetEntry>> = {${body ? `\n${body}\n` : ''}};
`,
  );
  return list;
}

/** The one-file-per-face pictures of earlier versions (<placeId>-happy.webp …) of this resident (never an outfit's). */
function removeOldFaces(id) {
  const old = new Set(SHEET_LAYOUT.slice(0, PER_SHEET));
  for (const f of readdirSync(OUT_DIR)) {
    const m = new RegExp(`^${id}-([a-z]+)\\.webp$`).exec(f);
    if (m && old.has(m[1])) unlinkSync(join(OUT_DIR, f));
  }
}

/**
 * One person's pictures drawn in the page (DRAW): `rows` rows of faces in all, written as `files` ({ row0, rows,
 * front }); `align` brings all the faces to one place, size and colour.
 */
function draw(page, ops, rows, align, files, encode = true) {
  const fns = { panelSpans: panelSpans.toString(), measureFace: measureFace.toString(), alignCells: alignCells.toString(), shiftBackground: shiftBackground.toString(), matchScale: matchScale.toString() };
  return page.run(`window.__draw(${JSON.stringify(ops)}, ${CELL}, ${rows}, ${QUALITY}, ${JSON.stringify(fns)}, ${align}, ${JSON.stringify(files)}, ${encode})`);
}

/**
 * Where one person's pictures sit in the page's canvas, one after another: everyday three-quarter (`rows.side` rows, 3
 * a sheet), everyday facing the viewer (`rows.front`, 0 = none), then each outfit's three-quarter and front sheet that
 * is drawn (`outfits`: { <outfit>: { side, front } } booleans), in OUTFITS order, then the hard sheet (`hard`).
 */
export function canvasPlan(rows, outfits = {}, hard = false) {
  const files = [{ outfit: null, front: false, rows: rows.side }];
  if (rows.front) files.push({ outfit: null, front: true, rows: rows.front });
  for (const o of OUTFITS) for (const front of POSES) if (outfits[o]?.[front ? 'front' : 'side']) files.push({ outfit: o, front, rows: 3 });
  // the hard sheet last: three more rows
  if (hard) files.push({ outfit: null, front: false, hard: true, rows: 3 });
  let row0 = 0;
  for (const f of files) {
    f.row0 = row0;
    row0 += f.rows;
  }
  return { files, rows: row0 };
}

/** The list again from the pictures already in public/portraits (their faces' background colours measured anew). */
async function listOnly() {
  const before = readList();
  const updates = {};
  const page = await openBrowser();
  try {
    await page.run(`window.__draw = ${DRAW}; true`);
    for (const id of Object.keys(before)) {
      const has = (o, front) => !!lookOf(before[id], o, front) && existsSync(pictureOf(id, o, front));
      if (!has(null, false)) continue;
      const worn = Object.fromEntries(OUTFITS.map((o) => [o, { side: has(o, false), front: has(o, true) }]));
      const hasHard = !!before[id].hard && existsSync(pictureOf(id, null, false, true));
      const plan = canvasPlan({ side: before[id].rows ?? 3, front: has(null, true) ? (before[id].front.rows ?? 3) : 0 }, worn, hasHard);
      const ops = plan.files.map((f) => ({ kind: 'base', src: dataUrl(pictureOf(id, f.outfit, f.front, f.hard)), row: f.row0 }));
      const out = await draw(page, ops, plan.rows, false, plan.files, false);
      const u = { outfits: {} };
      plan.files.forEach((f, k) => {
        const look = lookOf(before[id], f.outfit, f.front, f.hard);
        const e = { bg: out.bg.slice(f.row0 * 3, (f.row0 + f.rows) * 3).map((c, j) => (look.has.includes(layoutOf(f)[j]) ? c : '')), lift: out.files[k].lift };
        if (f.hard) u.hard = e;
        else if (!f.outfit) u[f.front ? 'front' : 'side'] = e;
        else (u.outfits[f.outfit] ??= {})[f.front ? 'front' : 'side'] = e;
      });
      updates[id] = u;
    }
  } finally {
    await page.close();
  }
  console.log(writeList(updates));
}

async function main() {
  const out = arg('out', null);
  if (out) {
    OUT_DIR = out;
    LIST_FILE = join(out, 'portraitFiles.ts');
  }
  if (process.argv.includes('--list-only')) {
    await listOnly();
    return;
  }
  const from = arg('from', join(ROOT, 'portraits-src'));
  if (!existsSync(from)) {
    console.error(`Chưa có thư mục ${from}. Bỏ ảnh vào đó (docs/portrait-prompts.md) rồi chạy lại.`);
    process.exit(1);
  }
  /** placeId → its files: the grids / plain pictures first, then the single faces. */
  const people = new Map();
  const skipped = [];
  // the folder itself, and Westbay's people in <from>/westbay/ (docs/portraits/westbay/README.md)
  const westbay = join(from, 'westbay');
  const files = [...readdirSync(from).map((f) => ({ dir: from, f })), ...(existsSync(westbay) ? readdirSync(westbay).map((f) => ({ dir: westbay, f })) : [])];
  for (const { dir, f } of files.sort((a, b) => a.f.localeCompare(b.f))) {
    const p = parseName(f);
    if (!p) {
      if (EXT.has(extname(f).toLowerCase())) skipped.push(f);
      continue;
    }
    const jobs = people.get(p.id) ?? [];
    jobs.push({ file: join(dir, f), name: f, ...p });
    people.set(p.id, jobs);
  }
  if (!people.size) {
    console.error(`Không thấy ảnh nào đặt tên đúng trong ${from} (ví dụ zoe.png: một ảnh lưới 9 vẻ mặt).`);
    process.exit(1);
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const before = readList();
  const updates = {};
  const page = await openBrowser();
  try {
    await page.run(`window.__draw = ${DRAW}; true`);
    for (const [id, jobs] of people) {
      // the sheets first (everyday in order, three-quarter then front, then the outfits), then the single faces over them
      const order = (j) => (j.kind === 'cell' ? 99 : j.hard ? 50 : (j.outfit ? 10 + OUTFITS.indexOf(j.outfit) * 2 : (j.sheet ?? 1)) + (j.front ? 0.5 : 0));
      jobs.sort((a, b) => order(a) - order(b));
      const was = before[id];
      // the pictures as they are under what is new: a sheet given replaces only its own nine, a face only its cell
      const base = !!was && existsSync(pictureOf(id));
      const kept = (o, front, hard = false) => base && !!lookOf(was, o, front, hard) && existsSync(pictureOf(id, o, front, hard));
      const cellOf = (j) => (j.hard ? HARD_LAYOUT : SHEET_LAYOUT).indexOf(j.mood);
      const rowsFor = (front) => {
        const mine = jobs.filter((j) => !j.outfit && !j.hard && !!j.front === front);
        const had = kept(null, front) ? (lookOf(was, null, front).rows ?? 3) : 0;
        const need = mine.map((j) => (j.kind === 'cell' ? 3 * Math.ceil((cellOf(j) + 1) / PER_SHEET) : 3 * (j.sheet ?? 1)));
        return Math.max(had, ...need, front ? 0 : 3);
      };
      const worn = Object.fromEntries(OUTFITS.map((o) => [o, { side: kept(o, false) || jobs.some((j) => j.outfit === o && !j.front), front: kept(o, true) || jobs.some((j) => j.outfit === o && j.front) }]));
      const plan = canvasPlan({ side: rowsFor(false), front: rowsFor(true) }, worn, kept(null, false, true) || jobs.some((j) => j.hard));
      const fileOf = (outfit, front, hard) => plan.files.find((f) => f.outfit === (outfit ?? null) && f.front === !!front && !!f.hard === !!hard);
      const ops = [];
      for (const f of plan.files) if (kept(f.outfit, f.front, f.hard)) ops.push({ kind: 'base', src: dataUrl(pictureOf(id, f.outfit, f.front, f.hard)), row: f.row0 });
      const bases = ops.length;
      // a job's cells in the canvas
      const cellsOf = (j) => {
        const row0 = fileOf(j.outfit, j.front, j.hard).row0;
        if (j.kind === 'cell') return [row0 * 3 + cellOf(j)];
        const first = row0 * 3 + ((j.sheet ?? 1) - 1) * PER_SHEET;
        return Array.from({ length: PER_SHEET }, (_, k) => first + k);
      };
      for (const j of jobs) {
        const [first] = cellsOf(j);
        ops.push({ kind: j.kind, src: dataUrl(j.file), cell: first, sheet: Math.floor(first / PER_SHEET) });
      }
      // one sheet alone stays exactly as cut; more are brought to the first one's place, size and colour
      const out = await draw(page, ops, plan.rows, plan.rows > 3, plan.files);
      if (!out?.files?.every((f) => f.url.startsWith('data:image/webp'))) throw new Error(`Không đổi được ảnh của ${id}`);
      const filled = new Set(out.filled);
      const redrawn = new Set(jobs.flatMap(cellsOf));
      const moved = new Set(out.moved);
      const how = out.found.slice(bases).map((f, i) => {
        const j = jobs[i];
        const what = `${j.hard ? 'tấm cảm xúc nặng' : j.outfit ? `trang phục ${j.outfit}` : `tấm ${j.sheet ?? 1}`}${j.front ? ', nhìn thẳng' : ''}`;
        return `${j.name}: ${f === 'grid' ? `lưới 3×3, ${what}` : f === 'split' ? `lưới ${what} (chia đều 3 phần, không thấy đường kẻ)` : `một mặt, ${what}`}`;
      });
      const update = { outfits: {} };
      let wrote = 0;
      plan.files.forEach((f, k) => {
        const file = pictureOf(id, f.outfit, f.front, f.hard);
        const prev = lookOf(was, f.outfit, f.front, f.hard);
        const layout = layoutOf(f);
        const range = Array.from({ length: f.rows * 3 }, (_, j) => f.row0 * 3 + j);
        // the base keeps the moods it had where nothing new was drawn
        const has = layout.slice(0, f.rows * 3).filter((m, j) => filled.has(range[j]) || (kept(f.outfit, f.front, f.hard) && prev?.has?.includes(m) && !redrawn.has(range[j])));
        // a picture nothing new was drawn in and nothing moved stays the file it was (no WebP saved over again)
        const touched = range.some((i) => redrawn.has(i) || moved.has(i)) || !existsSync(file);
        if (!has.length || !touched) return;
        if (!f.outfit && !f.front && !f.hard) removeOldFaces(id);
        const bytes = Buffer.from(out.files[k].url.split(',')[1], 'base64');
        writeFileSync(file, bytes);
        wrote++;
        const e = { has, bg: range.map((i, j) => (has.includes(layout[j]) ? out.bg[i] : '')), lift: out.files[k].lift, rows: f.rows };
        const pose = f.front ? 'front' : 'side';
        if (f.hard) update.hard = e;
        else if (f.outfit) (update.outfits[f.outfit] ??= {})[pose] = e;
        else update[pose] = e;
        const empty = layout.slice(0, f.rows * 3).filter((m) => !has.includes(m));
        console.log(`  ${file.split(/[\\/]/).pop()}  ${(bytes.length / 1024).toFixed(0)} kB  ${has.length}/${f.rows * 3} vẻ mặt${empty.length ? ` (thiếu: ${empty.join(', ')})` : ''}`);
      });
      for (const line of how) console.log(`      ${line}`);
      if (!wrote) {
        console.log(`  ${id}: không có gì mới`);
        continue;
      }
      if (!base && !update.side) console.log(`  ${id}: chưa có ảnh thường nhìn nghiêng (${id}.webp): vẽ tấm đó trước, các ảnh khác mới dùng được`);
      updates[id] = update;
      if (plan.rows > 3) console.log(`      ${plan.rows / 3} tấm, canh cho khớp tấm đầu: ${out.moved.length} mặt được dời / đổi cỡ`);
    }
  } finally {
    await page.close();
  }
  const list = writeList(updates);
  const ids = Object.keys(list);
  console.log(`Xong. Có ảnh vẽ: ${ids.filter((id) => PLACE_IDS.has(id)).length}/13 người thị trấn, ${ids.filter((id) => CITY_IDS.has(id)).length}/${CITY_IDS.size} người Westbay.`);
  if (skipped.length) console.log(`Bỏ qua (tên không khớp người nào): ${skipped.join(', ')}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
