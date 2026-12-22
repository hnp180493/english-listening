#!/usr/bin/env node
/**
 * The residents' drawn portraits with a transparent background: a person standing over the 3D town (the talk panel)
 * instead of in a card. Reads public/portraits/<name>.webp (made by scripts/portraits.mjs, never changed here) and writes
 * public/portraits/cut/<name>.webp, the same size and the same grid, so a cell is found the same way
 * (src/features/town/portraitSheet.ts), and src/features/town/portraitCuts.ts, the list the app reads.
 *
 * No pixel of the drawing is redrawn. Each cell on its own (nothing comes over from the next cell):
 *   1. the ground's colour, a value per block of the cell (it is only nearly flat), from its border inwards;
 *   2. a flood from the border over what has that colour, through gaps wider than 2 × `gap` + 1 px only, so it does not
 *      run through a break in the outline into a cheek that has nearly the ground's colour;
 *   3. pockets of ground enclosed by the drawing (between hair and collar): big enough and very close to the ground;
 *   4. the soft edge: going inwards from the ground while the colour still moves away from it, each pixel's share of
 *      ground is taken out of its colour and becomes its transparency. It stops at the outline, so nothing behind it
 *      becomes see-through.
 * What a cell needs otherwise is in OPTIONS; cells that still look wrong are in SKIP (the app shows them in the card).
 *
 *   node scripts/portraits-cut.mjs             (what changed: the source picture or its options)
 *   node scripts/portraits-cut.mjs --only cafe,cafe-hard
 *   node scripts/portraits-cut.mjs --force     (all again)
 *   node scripts/portraits-cut.mjs --out "D:\x" (pictures into another folder, the list not written: a trial)
 *   node scripts/portraits-cut.mjs --list-only (only write the list again)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openBrowser } from './portraits.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = join(ROOT, 'public', 'portraits');
const CUT_DIR = join(SRC_DIR, 'cut');
const LIST_FILE = join(ROOT, 'src', 'features', 'town', 'portraitCuts.ts');
/** The drawing's own quality (the transparency is kept whole). */
const QUALITY = 0.7;
/** Raise it when the way of cutting changes: every sheet is then made again. */
const RECIPE = 1;

/** What a cell is cut with when OPTIONS says nothing. */
const DEFAULTS = {
  /** How far from the ground's colour (RGB distance) still counts as ground. */
  lo: 26,
  /** Half the width of the narrowest gap the flood goes through (px). */
  gap: 1,
  /** How far still counts as ground for sure: this goes on into the narrow ends of a gap. */
  sure: 22,
  /** How many px of soft edge at most. */
  ring: 4,
  /** Enclosed ground is taken out when its mean colour is at most this far from the ground (0: never). */
  pocket: 10,
  /** …and it is at least this many px big. */
  pocketMin: 16,
  /** No pocket has its middle in this box: eyes, glasses, teeth, tears. */
  face: [112, 100, 275, 222],
  /** Pockets only with their middle in one of these boxes (null: anywhere). Not the shine along a shoulder or an apron. */
  only: null,
  /** The ground may show a pale four-pointed star here (a mark the drawing tool leaves in the sheet's last cell). */
  star: null,
  /** Boxes [x0, y0, x1, y1] (px in the cell) no ground is taken from. */
  keep: [],
  /** Boxes [x0, y0, x1, y1, how far (else `clearLo`)] where shaded ground goes too, enclosed or not: beside the neck, under
   *  a raised arm. */
  clear: [],
  clearLo: 30,
};

const STAR = [212, 212, 288, 292];

/** Zoe: pink hair on pink; the shine in the hair is the ground's colour, what shows between curls and neck is a bit paler. */
const NECK = [85, 205, 300, 285];
const ARM = [255, 140, 345, 262];
const ZOE = { lo: 15, sure: 8, pocket: 13, face: [0, 0, 0, 0], only: [NECK], cells: { 8: { only: [NECK, ARM] } } };

/** A smaller face box: ground shows right beside the neck. */
const FACE = [118, 100, 262, 200];
/** The same for a cell where it shows beside the ear too. */
const FACE_8 = [118, 100, 250, 180];
/** Pockets among the hair and beside the neck only: the shine along the shoulders, lapels and apron has the ground's colour. */
const UPPER = [[40, 40, 344, 275]];

/** Lily from the front: paler ground between the loose strands and the rest of the hair, on both sides. */
const LILY = { pocket: 14, clear: [[285, 150, 360, 275, 32], [40, 190, 95, 285, 32]] };

/** Sheet → options for all its cells; `cells` → options for one (index left to right, top to bottom). */
const OPTIONS = {
  // skin and shirt have nearly the ground's beige
  pete: { lo: 16, sure: 5, pocket: 5, star: null },
  // pink hair on pink
  fay: { lo: 13, sure: 6, pocket: 4, cells: { 8: { star: [310, 310, 376, 374] } } },
  cinema: { ...ZOE, cells: { 8: { only: [NECK, ARM], star: null }, 14: { pocket: 6 } } },
  'cinema-front': ZOE,
  'cinema-hard': { ...ZOE, cells: { 2: { pocket: 6 } } },
  'cinema-date': { ...ZOE, cells: { ...ZOE.cells, 6: { only: [[85, 205, 300, 262]] }, 7: { only: [[85, 205, 300, 262]] } } },
  'cinema-date-front': ZOE,
  'cinema-home': ZOE,
  'cinema-home-front': { ...ZOE, cells: { 6: { pocket: 8 } } },
  // a veil that is nearly the ground's colour: only the ground itself, whatever is behind the veil stays
  'cinema-wedding': { lo: 16, sure: 9, pocket: 0 },
  'cinema-wedding-front': { lo: 9, sure: 5, pocket: 0 },
  // light blue clothes on light blue
  hana: { lo: 12, sure: 6, pocket: 4 },
  osei: { lo: 12, sure: 6, pocket: 0, star: null, cells: { 8: { pocket: 3, only: [[255, 140, 345, 245]] } } },
  clinic: { only: UPPER, cells: { 8: { clear: [[238, 195, 310, 270, 38]] } } },
  'clinic-date-front': { face: FACE },
  'clinic-wedding-front': { face: FACE },
  'clinic-home': { lo: 14, sure: 7, pocket: 5, clear: [[280, 60, 384, 255], [235, 185, 285, 262]], cells: { 7: { clear: [[60, 60, 110, 240]] }, 8: { lo: 9, sure: 5, clear: [[40, 60, 95, 240]] } } },
  // the raised lilac sleeve on lilac
  'friend-home': { lo: 14, sure: 7, clear: [[70, 100, 125, 235], [272, 100, 325, 235]], cells: { 8: { clear: [[255, 120, 325, 235]] } } },
  'friend-date': { cells: { 8: { face: FACE_8 } } },
  'friend-date-front': { face: FACE, cells: { 8: { face: FACE_8 } } },
  'friend-wedding-front': { face: FACE },
  // the shine in the hair
  tess: { lo: 14, sure: 7, pocket: 3, star: null, face: [80, 40, 275, 222] },
  'tess-hard': { lo: 14, sure: 7, pocket: 3, face: [80, 40, 275, 222] },
  home: { pocket: 4, cells: { 8: { clear: [[85, 205, 118, 275], [118, 245, 135, 275], [135, 258, 150, 275]] } } },
  frank: { pocket: 5, star: null },
  // white collar and cuffs in the shade on light grey
  whitlock: { lo: 16, sure: 7, pocket: 3, star: null, only: UPPER },
  // yellow and orange clothes on yellow, mint on mint
  rico: { lo: 16, sure: 8, pocket: 5, only: UPPER },
  'rico-hard': { lo: 16, sure: 8, pocket: 5, only: UPPER },
  school: { lo: 16, sure: 8, only: UPPER },
  'school-hard': { lo: 16, sure: 8, only: UPPER },
  sol: { lo: 16, sure: 8, only: [[30, 40, 360, 312]] },
  nora: { only: UPPER },
  iris: { face: FACE, cells: { 8: { face: FACE_8, star: null, clear: [[235, 180, 285, 250, 25], [247, 225, 268, 247, 50]] } } },
  cafe: { only: UPPER },
  'cafe-date': { pocket: 11, face: FACE },
  'cafe-date-front': { face: FACE },
  // a paler glow is drawn round her
  'office-wedding-front': { lo: 50, sure: 46, cells: { 8: { clear: [[40, 200, 165, 285, 70]] } } },
  // ground in the shade: among the hair, beside the neck, under a raised arm
  odile: { pocket: 16, cells: { 8: { pocket: 24, clear: [[50, 190, 150, 275, 45], [0, 330, 90, 384, 45]] } } },
  'amira-hard': { pocket: 13.5, clear: [[285, 180, 325, 262, 40]] },
  bridget: { pocket: 12, face: FACE },
  finch: { face: FACE },
  poppy: { face: FACE, cells: { 6: { keep: [[240, 130, 284, 200]] } } },
  nell: { pocket: 13, pocketMin: 10 },
  vivian: { pocket: 13, clear: [[295, 180, 350, 280, 35], [40, 180, 85, 280, 35]] },
  okafor: { cells: { 8: { clear: [[80, 200, 140, 275, 45]] } } },
  yuki: { cells: { 8: { clear: [[60, 190, 180, 300, 42]] } } },
  'park-front': LILY,
  'park-date-front': LILY,
  'park-home-front': LILY,
};

/** Cells that are cut badly and must not be used. */
const SKIP = {};

/** Sheets that cannot be cut acceptably at all. */
const LEAVE_OUT = new Set([]);

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 10);

function optionsOf(name, cell) {
  const { cells, ...sheet } = OPTIONS[name] ?? {};
  return { ...DEFAULTS, ...(cell === 8 && !name.includes('-') ? { star: STAR } : {}), ...sheet, ...cells?.[cell] };
}

/** Runs in the page: cuts every cell of the picture; `opts` has one entry per cell. */
async function cutSheet(b64, opts, quality) {
  const im = new Image();
  im.src = `data:image/webp;base64,${b64}`;
  await im.decode();
  const S = im.width / 3;
  const rows = Math.round(im.height / S);
  const out = document.createElement('canvas');
  out.width = im.width;
  out.height = im.height;
  const ox = out.getContext('2d');
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true });
  const notes = [];
  for (let cell = 0; cell < rows * 3; cell++) {
    const cx = (cell % 3) * S;
    const cy = Math.floor(cell / 3) * S;
    x.clearRect(0, 0, S, S);
    x.drawImage(im, cx, cy, S, S, 0, 0, S, S);
    const I = x.getImageData(0, 0, S, S);
    notes.push(cutCell(I.data, S, opts[cell]));
    x.putImageData(I, 0, 0);
    ox.drawImage(c, cx, cy);
  }
  return JSON.stringify({ S, rows, notes, url: out.toDataURL('image/webp', quality) });
}

/** Runs in the page: one cell's pixels `d` (S × S, RGBA), changed in place. */
function cutCell(d, S, o) {
  const N = S * S;
  const EDGE = 5;
  const inBox = (boxes, i) => boxes.some(([x0, y0, x1, y1]) => i % S >= x0 && i % S < x1 && i / S >= y0 && i / S < y1);
  const median = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  // 1. the ground: first one colour (the median of the frame), then a value per block
  const frame = [];
  for (let i = EDGE + 1; i < S - EDGE; i += 3) frame.push([i, EDGE + 1], [EDGE + 1, (i * 0.6) | 0], [S - EDGE - 2, (i * 0.5) | 0]);
  const flat = [0, 1, 2].map((k) => median(frame.map(([X, Y]) => d[(Y * S + X) * 4 + k])));
  const B = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) B[i * 3 + k] = flat[k];
  const dist = (i) => Math.hypot(d[i * 4] - B[i * 3], d[i * 4 + 1] - B[i * 3 + 1], d[i * 4 + 2] - B[i * 3 + 2]);
  /** Ground with the pale star over it: a little white mixed in. */
  const starred = (i) => {
    if (!o.star || !inBox([o.star], i)) return false;
    let dot = 0;
    let len = 0;
    for (let k = 0; k < 3; k++) {
      dot += (d[i * 4 + k] - B[i * 3 + k]) * (255 - B[i * 3 + k]);
      len += (255 - B[i * 3 + k]) ** 2;
    }
    const t = dot / len;
    return t > 0 && t < 0.42 && Math.hypot(...[0, 1, 2].map((k) => d[i * 4 + k] - B[i * 3 + k] - t * (255 - B[i * 3 + k]))) < 9;
  };
  const cleared = (i) => o.clear.some((b) => inBox([b], i) && dist(i) < (b[4] ?? o.clearLo));
  const flood = (lo) => {
    const near = new Uint8Array(N);
    for (let i = 0; i < N; i++) if ((dist(i) < lo || starred(i) || cleared(i)) && !inBox(o.keep, i)) near[i] = 1;
    // a light line of the old gutter along the cell's edge counts as what is just inside it
    for (let t = 0; t < S; t++)
      for (let e = EDGE - 1; e >= 0; e--)
        for (const [i, j] of [[e * S + t, (e + 1) * S + t], [t * S + e, t * S + e + 1], [t * S + S - 1 - e, t * S + S - 2 - e], [(S - 1 - e) * S + t, (S - 2 - e) * S + t]])
          if (near[j] && dist(i) < 70) near[i] = 1;
    // where a (2 gap + 1)² square of ground fits
    const g = o.gap;
    const core = new Uint8Array(N);
    for (let Y = 0; Y < S; Y++)
      for (let X = 0; X < S; X++) {
        let ok = 1;
        for (let b = Math.max(0, Y - g); ok && b <= Math.min(S - 1, Y + g); b++)
          for (let a = Math.max(0, X - g); a <= Math.min(S - 1, X + g); a++)
            if (!near[b * S + a]) {
              ok = 0;
              break;
            }
        core[Y * S + X] = ok;
      }
    const st = new Uint8Array(N);
    const q = [];
    const push = (i) => {
      if (core[i] && !st[i]) {
        st[i] = 1;
        q.push(i);
      }
    };
    for (let i = 0; i < S; i++) {
      push(i);
      push(i * S);
      push(i * S + S - 1);
    }
    while (q.length) {
      const j = q.pop();
      const X = j % S;
      if (X) push(j - 1);
      if (X < S - 1) push(j + 1);
      if (j >= S) push(j - S);
      if (j < N - S) push(j + S);
    }
    grow(st, near, g + 1);
    // the narrow ends of a gap between strands: only what is the ground's colour for sure
    const sure = near.map((v, i) => (v && (dist(i) < o.sure || starred(i) || cleared(i)) ? 1 : 0));
    grow(st, sure, 40);
    grow(st, near, 1);
    return { st, near };
  };
  /** Adds the pixels of `near` beside `st`, `n` steps. */
  const grow = (st, near, n) => {
    for (let r = 0; r < n; r++) {
      const add = [];
      for (let i = 0; i < N; i++) {
        if (st[i] || !near[i]) continue;
        const X = i % S;
        if ((X && st[i - 1]) || (X < S - 1 && st[i + 1]) || (i >= S && st[i - S]) || (i < N - S && st[i + S])) add.push(i);
      }
      for (const i of add) st[i] = 1;
    }
  };
  const BL = 24;
  const n = Math.ceil(S / BL);
  const localGround = (st) => {
    const sum = new Float64Array(n * n * 4);
    for (let i = 0; i < N; i++) {
      if (!st[i] || i % S < EDGE || i % S >= S - EDGE) continue;
      const b = (Math.floor(Math.floor(i / S) / BL) * n + Math.floor((i % S) / BL)) * 4;
      for (let k = 0; k < 3; k++) sum[b + k] += d[i * 4 + k];
      sum[b + 3]++;
    }
    let v = Array.from({ length: n * n }, (_, b) => (sum[b * 4 + 3] > 60 ? [0, 1, 2].map((k) => sum[b * 4 + k] / sum[b * 4 + 3]) : null));
    // blocks without ground take their neighbours' mean, from the outside in
    for (let r = 0; r < n * 2 && v.includes(null); r++)
      v = v.map((c, b) => {
        if (c) return c;
        const near = [];
        for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = (b % n) + a;
          const Y = Math.floor(b / n) + e;
          if (X >= 0 && Y >= 0 && X < n && Y < n && v[Y * n + X]) near.push(v[Y * n + X]);
        }
        return near.length ? [0, 1, 2].map((k) => near.reduce((s, m) => s + m[k], 0) / near.length) : null;
      });
    for (let i = 0; i < N; i++) {
      const fx = Math.min(n - 1, Math.max(0, (i % S) / BL - 0.5));
      const fy = Math.min(n - 1, Math.max(0, Math.floor(i / S) / BL - 0.5));
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const x1 = Math.min(n - 1, x0 + 1);
      const y1 = Math.min(n - 1, y0 + 1);
      const u = fx - x0;
      const w = fy - y0;
      for (let k = 0; k < 3; k++) {
        const at = (Y, X) => (v[Y * n + X] ?? flat)[k];
        B[i * 3 + k] = (at(y0, x0) * (1 - u) + at(y0, x1) * u) * (1 - w) + (at(y1, x0) * (1 - u) + at(y1, x1) * u) * w;
      }
    }
  };
  // 2. the flood, twice: the second time against the ground's own local colour
  localGround(flood(o.lo).st);
  const { st, near } = flood(o.lo);
  // 3. pockets, and bits of the drawing that hang alone in the ground (a neighbour's shoulder, a mark)
  const parts = (test) => {
    const seen = new Uint8Array(N);
    const list = [];
    for (let i = 0; i < N; i++) {
      if (seen[i] || !test(i)) continue;
      const g = [i];
      seen[i] = 1;
      for (let h = 0; h < g.length; h++) {
        const j = g[h];
        const X = j % S;
        for (const k of [X ? j - 1 : -1, X < S - 1 ? j + 1 : -1, j - S, j + S])
          if (k >= 0 && k < N && !seen[k] && test(k)) {
            seen[k] = 1;
            g.push(k);
          }
      }
      list.push(g);
    }
    return list;
  };
  const where = (g) => {
    let sx = 0;
    let sy = 0;
    for (const i of g) {
      sx += i % S;
      sy += Math.floor(i / S);
    }
    return `${Math.round(sx / g.length)},${Math.round(sy / g.length)}`;
  };
  const pockets = [];
  const seenPockets = [];
  const pocketLo = Math.min(o.lo, Math.max(12, o.pocket * 1.5));
  for (const g of parts((i) => !st[i] && (dist(i) < pocketLo || starred(i)) && !inBox(o.keep, i))) {
    if (g.length < o.pocketMin) continue;
    const mean = Math.hypot(...[0, 1, 2].map((k) => g.reduce((s, i) => s + d[i * 4 + k] - B[i * 3 + k], 0) / g.length));
    const at = where(g);
    const [mx, my] = at.split(',').map(Number);
    const holds = (boxes) => boxes.some(([x0, y0, x1, y1]) => mx >= x0 && mx < x1 && my >= y0 && my < y1);
    const note = `${at} n${g.length} d${mean.toFixed(1)}`;
    if ((mean > o.pocket && !starred(g[0])) || (o.only && !holds(o.only)) || holds([o.face])) {
      seenPockets.push(note);
      continue;
    }
    pockets.push(note);
    for (const i of g) st[i] = 2;
  }
  const inPocket = Uint8Array.from(st, (v) => (v === 2 ? 1 : 0));
  if (pockets.length) {
    grow(inPocket, near, 2);
    for (let i = 0; i < N; i++) if (inPocket[i]) st[i] = 1;
  }
  if (o.clear.length) for (let i = 0; i < N; i++) if (cleared(i)) st[i] = 1;
  const bits = [];
  const solid = parts((i) => !st[i]).sort((a, b) => b.length - a.length);
  for (const g of solid.slice(1)) {
    const far = g.reduce((s, i) => s + dist(i), 0) / g.length;
    const line = g.every((i) => i < 6 * S) || g.every((i) => i >= (S - 6) * S) || g.every((i) => i % S < 6) || g.every((i) => i % S >= S - 6);
    if (g.length >= 90 && far > 45 && !line) {
      bits.push(`${where(g)} n${g.length} d${far.toFixed(0)}`);
      continue;
    }
    for (const i of g) st[i] = 1;
  }
  // under the star the ground is a little paler: the edge there is measured from that
  if (o.star) {
    const pale = Float32Array.from(B);
    for (let i = 0; i < N; i++) {
      if (!inBox([o.star], i)) continue;
      const sum = [0, 0, 0];
      let n = 0;
      for (let b = -4; b <= 4; b++)
        for (let a = -4; a <= 4; a++) {
          const k = i + b * S + a;
          if (st[k] && (dist(k) < o.lo || starred(k))) {
            for (let m = 0; m < 3; m++) sum[m] += d[k * 4 + m];
            n++;
          }
        }
      if (n) for (let m = 0; m < 3; m++) pale[i * 3 + m] = sum[m] / n;
    }
    B.set(pale);
  }
  // 4. the soft edge
  const A = new Float32Array(N).fill(1);
  const F = new Map();
  const share = new Map();
  for (let i = 0; i < N; i++) if (st[i]) A[i] = 0;
  let edge = [];
  const layer = Uint8Array.from(st);
  const beside = (i) => {
    const X = i % S;
    return [X ? i - 1 : -1, X < S - 1 ? i + 1 : -1, i >= S ? i - S : -1, i < N - S ? i + S : -1].filter((k) => k >= 0);
  };
  for (let i = 0; i < N; i++) if (st[i]) edge.push(i);
  for (let r = 0; r < o.ring; r++) {
    const next = [];
    for (const j of edge)
      for (const i of beside(j)) {
        if (layer[i]) continue;
        layer[i] = 1;
        const here = dist(i);
        // the drawing's own colour here: the pixel farthest from the ground close by, further in
        let best = i;
        let far = here;
        const X = i % S;
        const Y = Math.floor(i / S);
        for (let b = Math.max(0, Y - 3); b <= Math.min(S - 1, Y + 3); b++)
          for (let a = Math.max(0, X - 3); a <= Math.min(S - 1, X + 3); a++) {
            const k = b * S + a;
            const v = dist(k);
            if (!st[k] && v > far) {
              far = v;
              best = k;
            }
          }
        let dot = 0;
        let len = 0;
        for (let k = 0; k < 3; k++) {
          const f = d[best * 4 + k] - B[i * 3 + k];
          dot += (d[i * 4 + k] - B[i * 3 + k]) * f;
          len += f * f;
        }
        const a = len < 200 ? 1 : Math.max(0, Math.min(1, dot / len));
        share.set(i, [a, best]);
        // the outline is reached, or already behind it (less of it again): solid from here on
        if (a > 0.85 || (A[j] > 0.2 && a < A[j] + 0.03)) continue;
        A[i] = a;
        F.set(i, best);
        next.push(i);
      }
    edge = next;
  }
  // a lone solid pixel or two in the soft edge is not the drawing
  for (const g of parts((i) => A[i] === 1))
    if (g.length < 8)
      for (const i of g)
        if (share.has(i)) {
          A[i] = share.get(i)[0];
          F.set(i, share.get(i)[1]);
        }
  const solidColour = new Map();
  for (const [i, f] of F) solidColour.set(i, [d[f * 4], d[f * 4 + 1], d[f * 4 + 2]]);
  for (let i = 0; i < N; i++) {
    const a = A[i];
    const f = solidColour.get(i);
    if (f && a > 0)
      for (let k = 0; k < 3; k++) {
        const own = Math.max(0, Math.min(255, (d[i * 4 + k] - (1 - a) * B[i * 3 + k]) / a));
        // the less of the drawing is in the pixel, the less its own colour can be told: the outline's instead
        const w = Math.max(0, Math.min(1, (a - 0.4) * 2));
        d[i * 4 + k] = own * w + f[k] * (1 - w);
      }
    d[i * 4 + 3] = Math.round(a * 255);
  }
  return { bg: flat.join(','), pockets, seenPockets, bits };
}

/** What the list file says now: sheet → { v, from }. */
function readList() {
  const list = {};
  if (!existsSync(LIST_FILE)) return list;
  for (const m of readFileSync(LIST_FILE, 'utf8').matchAll(/^ {2}'?([a-z0-9-]+)'?: \{ v: '([0-9a-f]+)'.*\/\/ (\S+)$/gm)) list[m[1]] = { v: m[2], from: m[3] };
  return list;
}

function writeList(list) {
  const lines = Object.keys(list)
    .filter((name) => !LEAVE_OUT.has(name) && existsSync(join(CUT_DIR, `${name}.webp`)))
    .sort()
    .map((name) => {
      const skip = SKIP[name]?.length ? `, skip: [${SKIP[name].join(', ')}]` : '';
      return `  ${/^[a-z0-9]+$/.test(name) ? name : `'${name}'`}: { v: '${list[name].v}'${skip} }, // ${list[name].from}`;
    });
  writeFileSync(
    LIST_FILE,
    `// Written by scripts/portraits-cut.mjs: the portrait sheets that also exist with a transparent background,
// public/portraits/cut/<name>.webp, the same size and grid as public/portraits/<name>.webp (portraitSheet.ts finds the
// cell). \`v\` is a hash of the cut file (a new one is fetched again); \`skip\` are the cells (left to right, top to bottom
// over the whole picture) that came out wrong and must not be used. A sheet that is not here has no usable cut. The
// comment after each line says what it was made from (source picture + options). Not edited by hand.

export const PORTRAIT_CUTS: Readonly<Record<string, { readonly v: string; readonly skip?: readonly number[] }>> = {
${lines.join('\n')}
};
`,
  );
  return lines.length;
}

async function main() {
  const trial = arg('out');
  const outDir = trial ?? CUT_DIR;
  const only = arg('only')?.split(',');
  const force = process.argv.includes('--force') || !!trial;
  mkdirSync(outDir, { recursive: true });
  const list = readList();
  const names = readdirSync(SRC_DIR).filter((f) => f.endsWith('.webp')).map((f) => basename(f, '.webp')).sort();
  for (const name of only ?? []) if (!names.includes(name)) throw new Error(`Không có tấm ${name}.webp trong public/portraits.`);
  if (!trial)
    for (const f of readdirSync(CUT_DIR))
      if (f.endsWith('.webp') && (!names.includes(basename(f, '.webp')) || LEAVE_OUT.has(basename(f, '.webp')))) unlinkSync(join(CUT_DIR, f));
  const todo = [];
  for (const name of names) {
    if ((only && !only.includes(name)) || LEAVE_OUT.has(name) || process.argv.includes('--list-only')) continue;
    const src = readFileSync(join(SRC_DIR, `${name}.webp`));
    const from = `${hash(src)}+${hash(JSON.stringify([RECIPE, QUALITY, DEFAULTS, OPTIONS[name] ?? {}])).slice(0, 6)}`;
    if (force || list[name]?.from !== from || !existsSync(join(outDir, `${name}.webp`))) todo.push({ name, src, from });
  }
  if (todo.length) {
    const browser = await openBrowser();
    try {
      await browser.run(`${cutCell};${cutSheet};window.cutSheet=cutSheet;window.cutCell=cutCell;1`);
      for (const { name, src, from } of todo) {
        const opts = Array.from({ length: 27 }, (_, i) => optionsOf(name, i));
        const r = JSON.parse(await browser.run(`cutSheet(${JSON.stringify(src.toString('base64'))}, ${JSON.stringify(opts)}, ${QUALITY})`));
        const webp = Buffer.from(r.url.split(',')[1], 'base64');
        writeFileSync(join(outDir, `${name}.webp`), webp);
        list[name] = { v: hash(webp), from };
        console.log(`${name}: ${r.rows * 3} ô, ${Math.round(webp.length / 1024)} KB`);
        if (process.argv.includes('--notes'))
          r.notes.forEach((c, i) => {
            const say = [c.pockets.length ? `hốc ${c.pockets.join(' | ')}` : '', c.seenPockets.length ? `bỏ qua ${c.seenPockets.join(' | ')}` : '', c.bits.length ? `rời ${c.bits.join(' | ')}` : ''].filter(Boolean);
            if (say.length) console.log(`   ${i}: ${say.join('; ')}`);
          });
        // written as it goes: a run that is cut off keeps what it made
        if (!trial) writeList(list);
      }
    } finally {
      await browser.close();
    }
  }
  if (trial) return;
  const n = writeList(list);
  const bytes = readdirSync(CUT_DIR).reduce((s, f) => s + statSync(join(CUT_DIR, f)).size, 0);
  console.log(`${todo.length} tấm vừa cắt; danh sách ${n} tấm, ${(bytes / 1048576).toFixed(1)} MB trong public/portraits/cut.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
