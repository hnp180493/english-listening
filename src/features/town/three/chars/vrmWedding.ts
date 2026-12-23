// The wedding's clothes on a VRoid avatar (docs/town.md §15 "What the two wear"; owner, 2026-11-29: "cưới thì cô dâu
// phải mặc đầm cô dâu, chú rể mặc vét"; 2026-12-10, of the first version: "xấu dã man vậy?").
//
// Everything here is SKINNED to the avatar's own bones, not hung rigid on one bone: a sleeve or a trouser leg is a
// copy of the avatar's own arm or leg pushed out along its normals, so it bends at the elbow and the knee exactly as
// the body does; a bodice or a jacket is the torso measured ring by ring (a convex hull of each slice: cloth bridges
// the hollows) and weighted along the spine. The skirt and the veil have a few bones of their own under the hips and
// the chest, turned each frame by a spring and by the thighs (no geometry is touched after it is built):
//
//   - the bride: a ball gown. A satin bodice with a pearl trim, seams and lacing at the back, over a lace yoke to the
//     neck with long lace sleeves; a champagne sash with a bow at the back; a full skirt from the waist to the floor in
//     soft vertical folds with a lace hem and a short train, and a sheer glittering tulle over it. A tulle veil, sheer
//     with a lace border, from a comb at the back of the head down over the hair (long hair and twin tails included)
//     and over the skirt, with a small pearl tiara over the crown. Sways when she walks, swings when she stops. That is
//     the learner's; each bride has her own (brideFor: Zoe and Lily copy their drawn wedding portraits, the others
//     their wedding picture's written brief): the neckline, the sleeves, the skirt's shape, the veil, what is in her
//     hair or round her neck.
//   - the groom: a tailored suit (each groom his own colour, by who he is): a jacket to below the seat, open in a V
//     at the top with lapels and at the front below its one button, a white shirt with a collar, a waistcoat or not,
//     a bow tie or a long tie, a boutonnière on the left lapel and a pocket square; sleeves over white cuffs, trousers
//     with a pressed crease, black shoes.
//
// Shaded with MToon like the avatar, but with a soft warm shade colour so the folds of the white read; the cloth's
// detail (lace, seams, glitter) is painted once on small canvases shared by everyone.
//
// The clothes go on mid-pose (dressWedding is called while the avatar moves), so everything is measured on the body
// as it stood at rest: the bind pose of its meshes and the bones of RestRig, read when the avatar was put on.

import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Matrix3,
  Matrix4,
  Quaternion,
  RepeatWrapping,
  SkinnedMesh,
  Skeleton,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type Object3D,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MToonMaterial, type VRM, type VRMHumanBoneName } from '@pixiv/three-vrm';
import { keepForStages } from './materials';
import type { BodyMeasures, Dressed, RestRig } from './vrmGarments';
import { folds, type WeddingRole } from './wedding';

export { folds };

/* ------------------------------------------------------------------------------------------------------------------ */
/* Pure shapes (tested in ./vrmWedding.test.ts)                                                                       */
/* ------------------------------------------------------------------------------------------------------------------ */

export const TAU = Math.PI * 2;


/** Ken Perlin's smoothstep. */
export function smooth(a: number, b: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a || 1e-9)));
  return t * t * (3 - 2 * t);
}

/**
 * A body measured ring by ring: at `rows` heights from y0 to y1, the middle of the slice front to back (cz) and how far
 * the cloth over it reaches at `cols` angles round it (r; angle 0 at the front, +z, then towards +x).
 */
export interface RadialTable {
  y0: number;
  y1: number;
  rows: number;
  cols: number;
  cz: Float32Array;
  r: Float32Array;
}

/** Andrew's monotone chain: the convex hull of 2D points, counter-clockwise. */
function hull(pts: [number, number][]): [number, number][] {
  if (pts.length < 3) return pts.slice();
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: [number, number][] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}

/** How far from the origin a ray at angle `a` (0 = +z, towards +x) meets a convex polygon of (x, z) points. */
function rayHull(poly: readonly [number, number][], a: number): number {
  const dx = Math.sin(a);
  const dz = Math.cos(a);
  let best = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i];
    const [bx, bz] = poly[(i + 1) % poly.length];
    // origin + t·d = a + s·(b − a)
    const ex = bx - ax;
    const ez = bz - az;
    const den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = (ax * ez - az * ex) / den;
    const s = (ax * dz - az * dx) / den;
    if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.max(best, t);
  }
  return best;
}

/**
 * Measure points (x, y, z arrays of `n`) ring by ring: each ring the hull of its angular bins' outer points (the 90th
 * percentile of each bin, so a stray vertex does not count), the way cloth bridges a hollow; empty rings take a
 * neighbour's, and the rings are smoothed a little up and down.
 */
export function radialTable(px: ArrayLike<number>, py: ArrayLike<number>, pz: ArrayLike<number>, n: number, y0: number, y1: number, rows: number, cols: number): RadialTable {
  const step = (y1 - y0) / Math.max(1, rows - 1);
  const win = step * 0.75;
  const cz = new Float32Array(rows).fill(NaN);
  const front = new Float32Array(rows).fill(-Infinity);
  const back = new Float32Array(rows).fill(Infinity);
  for (let i = 0; i < n; i++) {
    const k = (py[i] - y0) / step;
    for (let j = Math.max(0, Math.ceil(k - 0.75)); j <= Math.min(rows - 1, Math.floor(k + 0.75)); j++) {
      if (Math.abs(py[i] - (y0 + j * step)) > win) continue;
      front[j] = Math.max(front[j], pz[i]);
      back[j] = Math.min(back[j], pz[i]);
    }
  }
  for (let j = 0; j < rows; j++) if (Number.isFinite(front[j])) cz[j] = (front[j] + back[j]) / 2;
  fillRows(cz, 1);
  const r = new Float32Array(rows * cols).fill(NaN);
  const bins: number[][] = Array.from({ length: cols }, () => []);
  for (let j = 0; j < rows; j++) {
    if (!Number.isFinite(cz[j])) continue;
    for (const b of bins) b.length = 0;
    const yj = y0 + j * step;
    for (let i = 0; i < n; i++) {
      if (Math.abs(py[i] - yj) > win) continue;
      const x = px[i];
      const z = pz[i] - cz[j];
      const a = Math.atan2(x, z);
      const k = Math.round((((a % TAU) + TAU) % TAU) / TAU * cols) % cols;
      bins[k].push(Math.hypot(x, z));
    }
    const outer: [number, number][] = [];
    for (let k = 0; k < cols; k++) {
      const b = bins[k];
      if (!b.length) continue;
      b.sort((u, v) => u - v);
      const d = b[Math.floor(0.9 * (b.length - 1))];
      const a = (k / cols) * TAU;
      outer.push([Math.sin(a) * d, Math.cos(a) * d]);
    }
    if (outer.length < 3) continue;
    const poly = hull(outer);
    for (let k = 0; k < cols; k++) r[j * cols + k] = rayHull(poly, (k / cols) * TAU);
  }
  // rows nothing fell in: a neighbour's
  for (let j = 0; j < rows; j++) {
    if (Number.isFinite(r[j * cols])) continue;
    let near = -1;
    for (let d = 1; d < rows && near < 0; d++) {
      if (j - d >= 0 && Number.isFinite(r[(j - d) * cols])) near = j - d;
      else if (j + d < rows && Number.isFinite(r[(j + d) * cols])) near = j + d;
    }
    for (let k = 0; k < cols; k++) r[j * cols + k] = near >= 0 ? r[near * cols + k] : 0.1;
  }
  // a little smoothing up and down (a ring is never a ridge of its own)
  const s = r.slice();
  for (let j = 1; j < rows - 1; j++) for (let k = 0; k < cols; k++) s[j * cols + k] = (r[(j - 1) * cols + k] + 2 * r[j * cols + k] + r[(j + 1) * cols + k]) / 4;
  return { y0, y1, rows, cols, cz, r: s };
}

/** Fill NaNs of a column of numbers from the nearest finite one (`def` when none). */
function fillRows(a: Float32Array, def: number): void {
  for (let j = 0; j < a.length; j++) {
    if (Number.isFinite(a[j])) continue;
    let v = NaN;
    for (let d = 1; d < a.length && !Number.isFinite(v); d++) v = Number.isFinite(a[j - d]) ? a[j - d] : a[j + d];
    a[j] = Number.isFinite(v) ? v : def;
  }
}

/** A table's middle (z) at a height. */
export function tableCz(t: RadialTable, y: number): number {
  const f = Math.max(0, Math.min(t.rows - 1, ((y - t.y0) / (t.y1 - t.y0 || 1)) * (t.rows - 1)));
  const j = Math.min(t.rows - 2, Math.floor(f));
  const u = f - j;
  return t.rows < 2 ? t.cz[0] : t.cz[j] * (1 - u) + t.cz[j + 1] * u;
}

/** A table's reach at a height and an angle (bilinear). */
export function tableR(t: RadialTable, y: number, a: number): number {
  const f = Math.max(0, Math.min(t.rows - 1, ((y - t.y0) / (t.y1 - t.y0 || 1)) * (t.rows - 1)));
  const j = Math.min(Math.max(0, t.rows - 2), Math.floor(f));
  const u = t.rows < 2 ? 0 : f - j;
  const g = ((((a % TAU) + TAU) % TAU) / TAU) * t.cols;
  const k = Math.floor(g) % t.cols;
  const k2 = (k + 1) % t.cols;
  const v = g - Math.floor(g);
  const row = (jj: number) => t.r[jj * t.cols + k] * (1 - v) + t.r[jj * t.cols + k2] * v;
  return t.rows < 2 ? row(0) : row(j) * (1 - u) + row(j + 1) * u;
}

/** The shape of a gown's skirt: where it starts and ends, what it must clear, how full it is. */
export interface SkirtSpec {
  waistY: number;
  /** The hem's height (a little over the ground). */
  hemY: number;
  /** The skirt's middle front to back. */
  cz: number;
  /** The body at the waist (the skirt's top) and the widest of the hips, by angle. */
  waistR: (a: number) => number;
  hipR: (a: number) => number;
  /** Where the hips are widest, and the gap the skirt keeps over them. */
  hipY: number;
  gap: number;
  /** The hem's radius, how far the train goes behind (a fraction of it), the folds' depth (a fraction of it). */
  hemR: number;
  train: number;
  foldAmp: number;
  seed: number;
  /** How fast it goes out below the waist: a ball gown 1.9 (the default), an A-line nearer 1. */
  bell?: number;
  /** How far down it keeps clear of the hips (`hipR`): a height; by default a little below `hipY`. */
  hipTo?: number;
}

/** The share of the skirt's rows that falls to the hem; the rest is the train along the floor. */
export const SKIRT_FALL = 0.9;

/** A point of the skirt: `a` round it (0 at the front), `t` from the waist (0) to the end of the train (1). */
export function skirtPoint(s: SkirtSpec, a: number, t: number): [number, number, number] {
  const u = Math.min(1, t / SKIRT_FALL);
  const y = s.waistY + (s.hemY - s.waistY) * u;
  // a ball gown: out fast over the hips, then nearly straight down, a little flare at the hem
  const bell = 1 - Math.pow(1 - u, s.bell ?? 1.9);
  let r = s.waistR(a) + (s.hemR - s.waistR(a)) * bell;
  // (over the hips it never touches them)
  const hipT = (s.waistY - s.hipY) / Math.max(1e-6, s.waistY - s.hemY);
  // (a skirt kept clear down to `hipTo` falls from there, never narrower below: no ledge where the clearance ends)
  const until = s.hipTo !== undefined ? 1 : hipT * 2.2;
  if (u > 0.02 && u <= until) r = Math.max(r, s.hipR(a) + s.gap * Math.min(1, u / Math.max(1e-6, hipT)));
  // folds that deepen towards the hem
  r += s.foldAmp * s.hemR * Math.pow(u, 1.15) * folds(a, s.seed);
  // the train: behind, the last rows run on along the floor
  if (t > SKIRT_FALL) {
    const k = (t - SKIRT_FALL) / (1 - SKIRT_FALL);
    const behind = Math.pow(Math.max(0, -Math.cos(a)), 2);
    r *= 1 + (0.035 + s.train * behind) * k;
  }
  return [Math.sin(a) * r, y, s.cz + Math.cos(a) * r];
}

/**
 * How wide the gown's hem is for legs of `legLen` (the top of the legs to the ground) on a body `tall` high: wide enough
 * for a ball gown, the rest of a stride's reach is made by the front swinging forward with the thigh (SKIRT_KICK).
 */
export function gownHemR(legLen: number, tall: number): number {
  return legLen * 0.36 + tall * 0.05;
}

/** How far the front of the skirt turns forward for a thigh turned `a` forward: its upper bone, then its lower. */
export function skirtKick(a: number): [number, number] {
  const k = 0.5 * Math.max(0, a) + Math.max(0, a - 0.55) * 1.1;
  return [k * 0.55, k * 0.45];
}

/** The skirt's bones: one at the waist (the spring), an upper and a lower for each of front, left, back, right. */
export const SKIRT_DIRS = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2] as const;

/**
 * How a skirt's point at angle `a`, row `t` follows its bones: [bone, weight] with bone 0 the waist, 1 + k the upper
 * bone of direction k, 5 + k its lower one. At most four, summing to 1.
 */
export function skirtWeights(a: number, t: number): [number, number][] {
  const root = 1 - smooth(0, 0.22, t);
  const low = smooth(0.42, 0.75, t);
  const upper = (1 - root) * (1 - low);
  const lower = (1 - root) * low;
  const out: [number, number][] = [];
  if (root > 1e-4) out.push([0, root]);
  for (let k = 0; k < 4; k++) {
    const c = Math.cos(a - SKIRT_DIRS[k]);
    const w = c > 0 ? c * c : 0;
    if (w < 1e-4) continue;
    if (upper > 1e-4) out.push([1 + k, w * upper]);
    if (lower > 1e-4) out.push([5 + k, w * lower]);
  }
  out.sort((p, q) => q[1] - p[1]);
  const top = out.slice(0, 4);
  const sum = top.reduce((x, p) => x + p[1], 0) || 1;
  return top.map(([b, w]) => [b, w / sum]);
}

/**
 * A veil falling down the back: rows from the comb down, each pushed back behind whatever is there (`obstacle(x, y)`:
 * the back-most z of the head, the hair, the back and the skirt at that point, or null), never coming forward faster
 * than `relax` a row (it falls, it does not cling), smoothed across. Returns z for each (row, column).
 */
export function drapeVeil(xs: (j: number, i: number) => number, ys: readonly number[], cols: number, z0: (i: number) => number, obstacle: (x: number, y: number) => number | null, gap: number, relax: number, cap = Infinity): Float32Array {
  const rows = ys.length;
  const z = new Float32Array(rows * cols);
  for (let i = 0; i < cols; i++) z[i] = Math.min(z0(i), (obstacle(xs(0, i), ys[0]) ?? Infinity) - gap);
  for (let j = 1; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const ob = obstacle(xs(j, i), ys[j]);
      // (never forward of `cap`: where nothing holds it back, it hangs, it does not drift into the body)
      z[j * cols + i] = Math.min(z[(j - 1) * cols + i] + relax, cap, ob === null ? Infinity : ob - gap);
    }
    // smoothed across (a sheet, not a comb's teeth), then behind the obstacles again
    const row = z.slice(j * cols, (j + 1) * cols);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < cols; i++) {
        const l = row[Math.max(0, i - 1)];
        const r = row[Math.min(cols - 1, i + 1)];
        z[j * cols + i] = Math.min(row[i], (l + 2 * row[i] + r) / 4);
      }
      row.set(z.subarray(j * cols, (j + 1) * cols));
    }
  }
  return z;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Who wears which colours                                                                                            */
/* ------------------------------------------------------------------------------------------------------------------ */

/** A groom's suit: the jacket and trousers, the lapels, a waistcoat (or none), a bow tie or a long tie and its colour. */
export interface SuitColours {
  jacket: string;
  lapel: string;
  vest: string | null;
  tie: 'bow' | 'long';
  tieColor: string;
}

const SUITS: readonly SuitColours[] = [
  { jacket: '#1d1e24', lapel: '#0f1014', vest: null, tie: 'bow', tieColor: '#121216' },
  { jacket: '#212b47', lapel: '#19213a', vest: '#b8bcc6', tie: 'long', tieColor: '#c9b48c' },
  { jacket: '#2f3138', lapel: '#25272d', vest: '#2f3138', tie: 'bow', tieColor: '#5c1f2c' },
  { jacket: '#1f2c2a', lapel: '#15201e', vest: null, tie: 'bow', tieColor: '#121216' },
  { jacket: '#3a1f29', lapel: '#141317', vest: null, tie: 'bow', tieColor: '#121216' },
  { jacket: '#27324f', lapel: '#1c2540', vest: '#27324f', tie: 'long', tieColor: '#8fa7c7' },
];

/**
 * The grooms' own suits, chosen for who they are (none has a drawn wedding portrait: docs/portraits). Anyone else
 * gets one of SUITS by his id.
 */
const SUIT_OF: Readonly<Record<string, SuitColours>> = {
  // the learner: the classic black tie
  'player-m': { jacket: '#1d1e24', lapel: '#0f1014', vest: null, tie: 'bow', tieColor: '#121216' },
  // Leo, who welcomes every newcomer: navy, a grey waistcoat, a warm champagne tie
  square: { jacket: '#212b47', lapel: '#19213a', vest: '#b8bcc6', tie: 'long', tieColor: '#c9b48c' },
  // Ben, the shopkeeper who jokes about everything: charcoal with a burgundy bow
  shop: { jacket: '#2f3138', lapel: '#25272d', vest: '#2f3138', tie: 'bow', tieColor: '#6a2232' },
  // Daniel, the gentle British teacher: a lighter grey three-piece, a navy tie
  school: { jacket: '#5d626c', lapel: '#4e535c', vest: '#5d626c', tie: 'long', tieColor: '#24345e' },
  // Sam, calm and reliable at the bus station: navy, a light blue tie
  station: { jacket: '#27324f', lapel: '#1c2540', vest: '#27324f', tie: 'long', tieColor: '#8fa7c7' },
  // Tom, cool and confident, who runs every event: a midnight-blue dinner jacket, black satin lapels, a black bow
  board: { jacket: '#1a2238', lapel: '#0e0f13', vest: null, tie: 'bow', tieColor: '#111114' },
  // Jonah, the street singer: burgundy with black lapels
  jonah: { jacket: '#4a1f2c', lapel: '#141317', vest: null, tie: 'bow', tieColor: '#121216' },
  // Kit, the quiet sound engineer: charcoal, a slate waistcoat, a dark tie
  kit: { jacket: '#2b2d33', lapel: '#222429', vest: '#4a5260', tie: 'long', tieColor: '#1d2230' },
  // Marcus, the radio voice: midnight green, black lapels, a black bow
  marcus: { jacket: '#1f2c2a', lapel: '#101614', vest: null, tie: 'bow', tieColor: '#121216' },
  // Rico, the talkative taxi driver: a tan suit and a brown tie
  rico: { jacket: '#8a6d50', lapel: '#7a5f45', vest: null, tie: 'long', tieColor: '#5a3a22' },
};

/** The suit a groom wears: his own (SUIT_OF), or one of SUITS by his id, the same every wedding. */
export function suitFor(who: string): SuitColours {
  const own = SUIT_OF[who];
  if (own) return own;
  let h = 2166136261;
  for (let i = 0; i < who.length; i++) h = Math.imul(h ^ who.charCodeAt(i), 16777619);
  return SUITS[(h >>> 0) % SUITS.length];
}

/** Something worn in the hair: a sunflower, a small flower, small flowers over the crown, a ribbon's bow. */
export interface HairPiece {
  kind: 'sunflower' | 'flower' | 'flowers' | 'bow';
  color: string;
  /** Over the left or the right ear, over the crown (flowers), or at the back (a ponytail's tie, a bun). */
  at: 'left' | 'right' | 'crown' | 'back';
}

/** A bride's gown: what her portrait shows, or her own written brief (docs/portraits/*-cg.md, the wedding). */
export interface BrideStyle {
  /** Lace up to the neck (a yoke) with sleeves, or bare shoulders with a lace band low round the arms. */
  top: 'yoke' | 'offShoulder';
  sleeves: 'long' | 'short';
  /** A ball gown to the floor, a slimmer A-line to the floor, or a short dress over the knee. */
  skirt: 'ball' | 'aline' | 'short';
  veil: boolean;
  tiara: boolean;
  gown: string;
  gownShade: string;
  /** The sash at the waist (and its bow behind), or none. */
  sash: string | null;
  hair: readonly HairPiece[];
  /** A thin scarf round the neck: its colour, and whether it is sheer. */
  scarf: { color: string; sheer: boolean } | null;
  necklace: boolean;
}

const WHITE = ['#f7f5f2', '#b8a1a3'] as const;
const IVORY = ['#f3ead9', '#b49f88'] as const;
const BRIDE_BASE: BrideStyle = { top: 'yoke', sleeves: 'long', skirt: 'ball', veil: true, tiara: true, gown: WHITE[0], gownShade: WHITE[1], sash: '#eedfc4', hair: [], scarf: null, necklace: false };

/**
 * Each bride's gown. Zoe and Lily have a drawn wedding portrait (public/portraits/cinema-wedding*, park-wedding*):
 * theirs copy it. The others follow their wedding picture's brief (docs/portraits/*-cg.md) and their everyday look.
 */
const BRIDE_OF: Readonly<Record<string, Partial<BrideStyle>>> = {
  // the learner: the full gown (lace to the neck, long sleeves, a ball gown, a long veil, a pearl tiara)
  'player-f': {},
  // Emma (cafe): simple, a pink ribbon in her ponytail; short lace sleeves, an A-line, a pink sash, no veil
  cafe: { sleeves: 'short', skirt: 'aline', veil: false, tiara: false, sash: '#f2b3c3', hair: [{ kind: 'bow', color: '#f08fab', at: 'back' }] },
  // Zoe (cinema), her portrait: an off-shoulder lace gown, a long sheer veil behind the high bun, a pearl band
  cinema: { top: 'offShoulder', skirt: 'ball', veil: true, tiara: true, sash: null },
  // Kim (clinic): simple, a small sunflower in her hair; long sleeves, an A-line, a long veil
  clinic: { skirt: 'aline', veil: true, tiara: false, sash: null, hair: [{ kind: 'sunflower', color: '#f4c21f', at: 'left' }] },
  // Mia (friend), who always wears a scarf: a thin sheer scarf, bare shoulders, a ball gown; her twin tails free
  friend: { top: 'offShoulder', skirt: 'ball', veil: false, tiara: false, sash: '#f3c9d6', scarf: { color: '#ffffff', sheer: true } },
  // Sarah (office): elegant and simple; long sleeves, an A-line, a long veil and a pearl tiara, no sash
  office: { skirt: 'aline', veil: true, tiara: true, sash: null },
  // Lily (park), her portrait: a simple dress with a lace neckline and short lace sleeves, a necklace, no veil, no
  // tiara; small white flowers and one sunflower added to her flower band
  park: {
    sleeves: 'short',
    skirt: 'aline',
    veil: false,
    tiara: false,
    sash: null,
    necklace: true,
    hair: [
      { kind: 'flowers', color: '#ffffff', at: 'crown' },
      { kind: 'sunflower', color: '#f4c21f', at: 'left' },
    ],
  },
  // Tess (Westbay): a simple short dress, a sunflower in her ponytail
  tess: { sleeves: 'short', skirt: 'short', veil: false, tiara: false, sash: null, hair: [{ kind: 'sunflower', color: '#f4c21f', at: 'back' }] },
  // Amira: simple and elegant, a thin bright orange scarf
  amira: { skirt: 'aline', veil: false, tiara: false, sash: null, scarf: { color: '#f2842a', sheer: false } },
  // Claire: simple, elegant, ivory; her neat bun under a long veil
  claire: { skirt: 'aline', veil: true, tiara: false, sash: null, gown: IVORY[0], gownShade: IVORY[1] },
  // Priya: simple, a small plum-coloured flower in her silver hair
  priya: { sleeves: 'short', skirt: 'aline', veil: false, tiara: false, sash: null, hair: [{ kind: 'flower', color: '#7e3567', at: 'right' }] },
};

/** The gown a bride wears (anyone not listed: the learner's). */
export function brideFor(who: string): BrideStyle {
  return { ...BRIDE_BASE, ...(BRIDE_OF[who] ?? {}) };
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The cloth's painted detail (canvas, once, shared; none in a test)                                                  */
/* ------------------------------------------------------------------------------------------------------------------ */

interface Textures {
  lace: Texture;
  satin: Texture;
  bodice: Texture;
  veil: Texture;
  tulle: Texture;
}
let textures: Textures | null | undefined;

function rnd(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A lace flower: petals round a heart, and a curl of stem. */
function motif(g: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string, r: () => number, fill?: string): void {
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = Math.max(1, s * 0.09);
  const n = 5 + Math.floor(r() * 3);
  const turn = r() * TAU;
  for (let k = 0; k < n; k++) {
    const a = turn + (k / n) * TAU;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42, s * 0.36, s * 0.17, a, 0, TAU);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    g.stroke();
  }
  g.fillStyle = ink;
  g.beginPath();
  g.arc(x, y, s * 0.13, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(x + s * 0.7, y);
  g.bezierCurveTo(x + s * 1.3, y - s * 0.6, x + s * 1.6, y + s * 0.5, x + s * 2.1, y + s * 0.1);
  g.stroke();
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  return g ? [c, g] : null;
}

function texOf(c: HTMLCanvasElement, repeat: boolean): Texture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  // (v = 0 is the canvas's top: the waist of the skirt, the bodice's neckline, the veil's comb)
  t.flipY = false;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  else t.wrapS = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function getTextures(): Textures | null {
  if (textures !== undefined) return textures;
  textures = null;
  if (typeof document === 'undefined') return null;
  try {
    const r = rnd(7);
    // lace: ivory flowers and stems on a fine net (tiled)
    const L = canvas(256, 256);
    // the skirt: white satin, lace scattered down from the waist and a lace band at the hem (u round, v down)
    const S = canvas(1024, 512);
    // the bodice: seams, lacing at the back, a trim of pearls along its top (u round from the front, v down)
    const B = canvas(1024, 128);
    // the veil: sheer tulle, a lace border down the sides and at the scalloped hem
    const V = canvas(256, 512);
    // the tulle over the skirt: sheer, with a little glitter (tiled)
    const T = canvas(128, 128);
    if (!L || !S || !B || !V || !T) return null;
    {
      const [, g] = L;
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 256, 256);
      // a fine net, then flowers in a soft relief: filled a shade darker, outlined darker still
      g.fillStyle = 'rgba(176,150,128,0.1)';
      for (let y = 0; y < 256; y += 5) for (let x = (y / 5) % 2 ? 2.5 : 0; x < 256; x += 5) g.fillRect(x, y, 1.4, 1.4);
      for (let k = 0; k < 16; k++) {
        const x = ((k % 4) + 0.5 + (r() - 0.5) * 0.5) * 64;
        const y = (Math.floor(k / 4) + 0.5 + (r() - 0.5) * 0.5) * 64;
        for (const [dx, dy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) motif(g, x + dx, y + dy, 15 + r() * 4, 'rgba(196,180,164,0.38)', r, 'rgba(248,244,238,0.85)');
      }
    }
    {
      const [, g] = S;
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 1024, 512);
      for (let k = 0; k < 70; k++) {
        const v = Math.pow(r(), 2) * 0.3;
        const a = (0.28 * (1 - v / 0.3)).toFixed(3);
        motif(g, r() * 1024, v * 512, 7 + r() * 4, `rgba(176,150,120,${a})`, r, `rgba(232,220,200,${a})`);
      }
      // the hem's band of lace, scalloped along its top
      const top = 0.84 * 512;
      g.fillStyle = 'rgba(236,226,210,0.6)';
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 16) g.arc(x + 8, top, 8, Math.PI, 0);
      g.lineTo(1024, 512);
      g.closePath();
      g.fill();
      for (let x = 6; x < 1024; x += 22) motif(g, x + r() * 6, top + 24 + r() * 30, 8 + r() * 3, 'rgba(150,124,100,0.75)', r, 'rgba(228,214,194,0.95)');
    }
    {
      const [, g] = B;
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 1024, 128);
      g.strokeStyle = 'rgba(150,128,112,0.45)';
      g.lineWidth = 2;
      for (const u of [0.07, 0.93, 0.36, 0.64]) {
        g.beginPath();
        g.moveTo(u * 1024, 10);
        g.lineTo(u * 1024 + (u < 0.5 ? 6 : -6), 128);
        g.stroke();
      }
      // the lacing at the back: eyelets and a criss-crossed ribbon
      g.strokeStyle = 'rgba(196,170,128,0.95)';
      g.lineWidth = 3;
      const l = 0.488 * 1024;
      const rr = 0.512 * 1024;
      for (let y = 14; y < 120; y += 14) {
        g.beginPath();
        g.moveTo(l, y);
        g.lineTo(rr, y + 14);
        g.moveTo(rr, y);
        g.lineTo(l, y + 14);
        g.stroke();
      }
      g.fillStyle = 'rgba(150,128,100,0.8)';
      for (let y = 14; y < 128; y += 14) for (const x of [l, rr]) g.fillRect(x - 1.5, y - 1.5, 3, 3);
      // lace over the front
      for (let k = 0; k < 18; k++) {
        const u = (r() - 0.5) * 0.36;
        motif(g, ((u + 1) % 1) * 1024, 22 + r() * 96, 6 + r() * 3, 'rgba(190,172,154,0.32)', r, 'rgba(246,242,236,0.8)');
      }
      // the pearls along the top
      for (let x = 3; x < 1024; x += 7) {
        g.fillStyle = 'rgba(210,198,182,1)';
        g.beginPath();
        g.arc(x, 5, 3, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,1)';
        g.fillRect(x - 1, 3, 1.5, 1.5);
      }
    }
    {
      const [, g] = V;
      g.clearRect(0, 0, 256, 512);
      const fade = g.createLinearGradient(0, 0, 0, 512);
      fade.addColorStop(0, 'rgba(255,255,255,0.62)');
      fade.addColorStop(0.25, 'rgba(255,255,255,0.46)');
      fade.addColorStop(1, 'rgba(255,255,255,0.38)');
      g.fillStyle = fade;
      g.fillRect(0, 0, 256, 512);
      // the border: down both sides and along the hem
      const ink = 'rgba(178,160,142,0.9)';
      const fill = 'rgba(250,246,238,0.97)';
      for (let y = 30; y < 470; y += 22) {
        motif(g, 10 + r() * 4, y + r() * 8, 7, ink, r, fill);
        motif(g, 246 - r() * 4, y + r() * 8, 7, ink, r, fill);
      }
      for (let x = 10; x < 256; x += 18) motif(g, x + r() * 5, 486 + r() * 6, 8, ink, r, fill);
      g.strokeStyle = ink;
      g.lineWidth = 2;
      g.beginPath();
      for (let x = 0; x <= 256; x += 16) g.arc(x + 8, 500, 8, Math.PI, 0, true);
      g.stroke();
      // (beyond the scallops: nothing)
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 256; x += 16) g.arc(x + 8, 500, 8, Math.PI, 0, true);
      g.lineTo(256, 512);
      g.closePath();
      g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    {
      const [, g] = T;
      g.clearRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(255,255,255,0.3)';
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(255,255,255,1)';
      for (let k = 0; k < 26; k++) g.fillRect(r() * 128, r() * 128, 1.6, 1.6);
    }
    textures = { lace: texOf(L[0], true), satin: texOf(S[0], false), bodice: texOf(B[0], false), veil: texOf(V[0], false), tulle: texOf(T[0], true) };
    for (const t of Object.values(textures)) keepForStages(t);
  } catch {
    textures = null;
  }
  return textures;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The body, read once: its vertices at rest, their bones and weights                                                */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The bones the clothes are weighted to (the avatar's own, by humanoid name). */
const HUMAN = [
  'hips',
  'spine',
  'chest',
  'upperChest',
  'neck',
  'head',
  'leftShoulder',
  'leftUpperArm',
  'leftLowerArm',
  'leftHand',
  'rightShoulder',
  'rightUpperArm',
  'rightLowerArm',
  'rightHand',
  'leftUpperLeg',
  'leftLowerLeg',
  'leftFoot',
  'leftToes',
  'rightUpperLeg',
  'rightLowerLeg',
  'rightFoot',
  'rightToes',
] as const satisfies readonly VRMHumanBoneName[];
export type Human = (typeof HUMAN)[number];
export const H = (n: Human): number => HUMAN.indexOf(n);

/** A bone an avatar may lack, and what stands in for it. */
const FALLBACK: Partial<Record<Human, Human>> = {
  spine: 'hips',
  chest: 'spine',
  upperChest: 'chest',
  neck: 'upperChest',
  head: 'neck',
  leftShoulder: 'upperChest',
  rightShoulder: 'upperChest',
  leftUpperArm: 'leftShoulder',
  rightUpperArm: 'rightShoulder',
  leftLowerArm: 'leftUpperArm',
  rightLowerArm: 'rightUpperArm',
  leftHand: 'leftLowerArm',
  rightHand: 'rightLowerArm',
  leftUpperLeg: 'hips',
  rightUpperLeg: 'hips',
  leftLowerLeg: 'leftUpperLeg',
  rightLowerLeg: 'rightUpperLeg',
  leftFoot: 'leftLowerLeg',
  rightFoot: 'rightLowerLeg',
  leftToes: 'leftFoot',
  rightToes: 'rightFoot',
};

/** The avatar's vertices at rest in the holder's frame. */
export interface Scan {
  n: number;
  pos: Float32Array;
  /** The surface's normal (welded across seams, so a copy pushed out along it does not split). */
  nrm: Float32Array;
  /** Four bones (HUMAN indices) and weights each. */
  bone: Uint8Array;
  w: Float32Array;
  /** The bone that moves it most. */
  dom: Uint8Array;
  /** Hair, face or eyes (not cloth to copy, but there for the veil to fall over). */
  soft: Uint8Array;
  /** The avatar's own clothes (not its skin). */
  cloth: Uint8Array;
  /** The meshes of its own clothes (hidden while the wedding's are on, when the skin under them is whole). */
  clothMeshes: SkinnedMesh[];
  /** Triangles of the body and its clothes (not of hair, face or eyes). */
  tris: Uint32Array;
  /** Where each mesh's vertices start (a vertex `k` is `k - base` of the last mesh whose base is at most `k`). */
  srcs: { mesh: SkinnedMesh; base: number }[];
}

export const SOFT = /hair|face|eye/i;
export const CLOTH = /cloth/i;

export function scanBody(vrm: VRM, frame: Object3D): Scan {
  frame.updateWorldMatrix(true, true);
  const inv = new Matrix4().copy(frame.matrixWorld).invert();
  const rawToHuman = new Map<Object3D, number>();
  HUMAN.forEach((n, i) => {
    const raw = vrm.humanoid.getRawBoneNode(n);
    if (raw) rawToHuman.set(raw, i);
  });
  const humanOf = (b: Object3D | undefined): number => {
    for (let o: Object3D | null | undefined = b; o; o = o.parent) {
      const k = rawToHuman.get(o);
      if (k !== undefined) return k;
    }
    return 0;
  };
  const meshes: SkinnedMesh[] = [];
  vrm.scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isSkinnedMesh || m.userData.garment || !m.geometry.getAttribute('skinIndex')) return;
    meshes.push(m);
  });
  let n = 0;
  for (const m of meshes) n += m.geometry.getAttribute('position').count;
  const pos = new Float32Array(n * 3);
  const nrm = new Float32Array(n * 3);
  const bone = new Uint8Array(n * 4);
  const w = new Float32Array(n * 4);
  const dom = new Uint8Array(n);
  const soft = new Uint8Array(n);
  const cloth = new Uint8Array(n);
  const clothMeshes: SkinnedMesh[] = [];
  const tris: number[] = [];
  const v = new Vector3();
  const nm = new Matrix3();
  const toFrame = new Matrix4();
  let base = 0;
  const srcs: { mesh: SkinnedMesh; base: number }[] = [];
  for (const m of meshes) {
    srcs.push({ mesh: m, base });
    const g = m.geometry;
    const p = g.getAttribute('position');
    const nr = g.getAttribute('normal');
    const si = g.getAttribute('skinIndex');
    const sw = g.getAttribute('skinWeight');
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x?.name ?? '');
    const isSoft = [m.name, m.parent?.name ?? '', ...mats].some((s) => SOFT.test(s)) ? 1 : 0;
    const isCloth = !isSoft && mats.some((s) => CLOTH.test(s)) ? 1 : 0;
    if (isCloth) clothMeshes.push(m);
    toFrame.multiplyMatrices(inv, m.matrixWorld);
    nm.getNormalMatrix(toFrame);
    const map = m.skeleton.bones.map((b) => humanOf(b));
    const acc = new Float32Array(HUMAN.length);
    for (let i = 0; i < p.count; i++) {
      const k = base + i;
      v.fromBufferAttribute(p, i).applyMatrix4(toFrame);
      pos.set([v.x, v.y, v.z], k * 3);
      if (nr) {
        v.fromBufferAttribute(nr, i).applyMatrix3(nm).normalize();
        nrm.set([v.x, v.y, v.z], k * 3);
      }
      acc.fill(0);
      for (let c = 0; c < 4; c++) acc[map[si.getComponent(i, c)] ?? 0] += sw.getComponent(i, c);
      // the four strongest, summing to 1
      const order = Array.from(acc.keys()).sort((a, b) => acc[b] - acc[a]).slice(0, 4);
      const sum = order.reduce((s, j) => s + acc[j], 0) || 1;
      order.forEach((j, c) => {
        bone[k * 4 + c] = j;
        w[k * 4 + c] = acc[j] / sum;
      });
      dom[k] = order[0];
      soft[k] = isSoft;
      cloth[k] = isCloth;
    }
    if (!isSoft) {
      const idx = g.index;
      const count = idx ? idx.count : p.count;
      for (let i = 0; i < count; i++) tris.push(base + (idx ? idx.getX(i) : i));
    }
    base += p.count;
  }
  // weld the normals of vertices that share a place (a seam of the uv map splits them)
  const q = 1e-4;
  const sums = new Map<string, [number, number, number]>();
  const key = (k: number) => `${Math.round(pos[k * 3] / q)},${Math.round(pos[k * 3 + 1] / q)},${Math.round(pos[k * 3 + 2] / q)}`;
  for (let k = 0; k < n; k++) {
    const s = sums.get(key(k));
    if (s) {
      s[0] += nrm[k * 3];
      s[1] += nrm[k * 3 + 1];
      s[2] += nrm[k * 3 + 2];
    } else sums.set(key(k), [nrm[k * 3], nrm[k * 3 + 1], nrm[k * 3 + 2]]);
  }
  for (let k = 0; k < n; k++) {
    const s = sums.get(key(k))!;
    const l = Math.hypot(s[0], s[1], s[2]) || 1;
    nrm.set([s[0] / l, s[1] / l, s[2] / l], k * 3);
  }
  return { n, pos, nrm, bone, w, dom, soft, cloth, clothMeshes, tris: new Uint32Array(tris), srcs };
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* A set of skinned pieces on the avatar's bones and a few of their own                                              */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Weights of a vertex: up to four [bone, weight] (bone: a Kit's index). */
export type Skin = readonly (readonly [number, number])[];

export class Kit {
  readonly nodes: Object3D[] = [];
  readonly rels: Matrix4[] = [];
  readonly own: Bone[] = [];
  readonly meshes: SkinnedMesh[] = [];
  readonly materials: MToonMaterial[] = [];
  private human = new Map<Human, number>();
  private skeleton: Skeleton | null = null;

  private readonly vrm: VRM;
  private readonly rig: RestRig;
  private readonly frame: Object3D;

  constructor(vrm: VRM, rig: RestRig, frame: Object3D) {
    this.vrm = vrm;
    this.rig = rig;
    this.frame = frame;
  }

  /** The index of a humanoid bone (or what stands in for it). */
  h(n: Human): number {
    const known = this.human.get(n);
    if (known !== undefined) return known;
    let at: Human | undefined = n;
    while (at) {
      const node = this.vrm.humanoid.getNormalizedBoneNode(at);
      const rel = this.rig.rel(at);
      if (node && rel) {
        const i = this.nodes.length;
        this.nodes.push(node);
        this.rels.push(rel.clone());
        this.human.set(n, i);
        return i;
      }
      at = FALLBACK[at];
    }
    throw new Error('no hips');
  }

  /** Where a bone stood at rest, in the frame. */
  at(i: number): Vector3 {
    return new Vector3().setFromMatrixPosition(this.rels[i]);
  }

  /** A bone of the clothes' own under `parent`, at `pivot` (in the frame), unturned at rest. */
  bone(parent: number, pivot: Vector3): number {
    const b = new Bone();
    const local = pivot.clone().applyMatrix4(this.rels[parent].clone().invert());
    b.position.copy(local);
    this.nodes[parent].add(b);
    this.own.push(b);
    this.nodes.push(b);
    this.rels.push(this.rels[parent].clone().multiply(new Matrix4().makeTranslation(local.x, local.y, local.z)));
    return this.nodes.length - 1;
  }

  /** A piece: geometry in the frame and its weights (one Skin per vertex). */
  add(geo: BufferGeometry, skin: readonly Skin[], mat: MToonMaterial, shadow = true): void {
    const n = geo.getAttribute('position').count;
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) {
      const s = skin[v] ?? [[0, 1]];
      for (let c = 0; c < Math.min(4, s.length); c++) {
        si[v * 4 + c] = s[c][0];
        sw[v * 4 + c] = s[c][1];
      }
    }
    geo.setAttribute('skinIndex', new BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new BufferAttribute(sw, 4));
    const m = new SkinnedMesh(geo, mat);
    m.userData.garment = true;
    m.castShadow = shadow && !mat.transparent;
    m.frustumCulled = false;
    this.meshes.push(m);
    if (!this.materials.includes(mat)) this.materials.push(mat);
  }

  /** Bind every piece to the bones as they stood at rest, and put them on. */
  finish(): void {
    this.skeleton = new Skeleton(this.nodes as Bone[], this.rels.map((r) => r.clone().invert()));
    const id = new Matrix4();
    for (const m of this.meshes) {
      m.bind(this.skeleton, id);
      this.frame.add(m);
    }
  }

  dispose(): void {
    for (const m of this.meshes) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    for (const b of this.own) b.removeFromParent();
    for (const m of this.materials) m.dispose();
    this.skeleton?.dispose();
    this.meshes.length = 0;
    this.materials.length = 0;
  }
}

/** A toon material like the avatar's, with a shade colour of its own (warm for white, cool and deep for a dark suit). */
export function toon(color: string, shade: string, o: { map?: Texture | null; transparent?: boolean; opacity?: number; rim?: number; toony?: number; shift?: number; emissive?: string } = {}): MToonMaterial {
  const m = new MToonMaterial({
    color: new Color(color),
    shadeColorFactor: new Color(shade),
    shadingToonyFactor: o.toony ?? 0.62,
    shadingShiftFactor: o.shift ?? -0.2,
    giEqualizationFactor: 0.25,
    parametricRimColorFactor: new Color(o.rim ?? 0.12, o.rim ?? 0.12, o.rim ?? 0.12),
    parametricRimFresnelPowerFactor: 3.5,
    parametricRimLiftFactor: 0.02,
    rimLightingMixFactor: 0.7,
    emissive: new Color(o.emissive ?? '#000000'),
    side: DoubleSide,
    ...(o.map ? { map: o.map } : {}),
    transparent: !!o.transparent,
    ...(o.opacity !== undefined ? { opacity: o.opacity } : {}),
    depthWrite: !o.transparent,
    alphaTest: o.transparent ? 0.02 : 0,
  });
  m.name = 'wedding';
  return m;
}

/** A grid of points (rows × cols) as an indexed surface; `wrap`: its last column is its first (round a body). */
export function gridGeometry(rows: number, cols: number, wrap: boolean, at: (i: number, j: number) => readonly [number, number, number], uv: (i: number, j: number) => readonly [number, number]): BufferGeometry {
  const pos = new Float32Array(rows * cols * 3);
  const uvs = new Float32Array(rows * cols * 2);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const p = at(i, j);
      pos.set([p[0], p[1], p[2]], (j * cols + i) * 3);
      const t = uv(i, j);
      uvs.set([t[0], t[1]], (j * cols + i) * 2);
    }
  const idx: number[] = [];
  for (let j = 0; j + 1 < rows; j++)
    for (let i = 0; i + 1 < cols; i++) {
      const a = j * cols + i;
      const b = a + cols;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (wrap) {
    // (the seam where the round closes: one normal for both sides)
    const nr = g.getAttribute('normal') as BufferAttribute;
    for (let j = 0; j < rows; j++) {
      const a = j * cols;
      const b = a + cols - 1;
      const x = nr.getX(a) + nr.getX(b);
      const y = nr.getY(a) + nr.getY(b);
      const z = nr.getZ(a) + nr.getZ(b);
      const l = Math.hypot(x, y, z) || 1;
      nr.setXYZ(a, x / l, y / l, z / l);
      nr.setXYZ(b, x / l, y / l, z / l);
    }
  }
  return g;
}

/**
 * A copy of the avatar's own surface where `keep` holds for all three corners of a triangle, pushed out along its
 * normal by `out(k)` (k: the scan's vertex), with the scan's weights; uv from `uv(x, y, z)`.
 */
export function copySurface(scan: Scan, kit: Kit, keep: (k: number) => boolean, out: (k: number) => number, uv: (x: number, y: number, z: number) => readonly [number, number]): { geo: BufferGeometry; skin: Skin[] } | null {
  const map = new Map<number, number>();
  const idx: number[] = [];
  const t = scan.tris;
  const ok = new Uint8Array(scan.n);
  for (let k = 0; k < scan.n; k++) ok[k] = keep(k) ? 1 : 0;
  for (let i = 0; i + 2 < t.length; i += 3) {
    const a = t[i];
    const b = t[i + 1];
    const c = t[i + 2];
    if (!ok[a] || !ok[b] || !ok[c]) continue;
    for (const k of [a, b, c]) {
      let m = map.get(k);
      if (m === undefined) {
        m = map.size;
        map.set(k, m);
      }
      idx.push(m);
    }
  }
  if (idx.length < 3) return null;
  const n = map.size;
  const pos = new Float32Array(n * 3);
  const uvs = new Float32Array(n * 2);
  const skin: Skin[] = new Array(n);
  const bones = HUMAN.map((h) => kit.h(h));
  for (const [k, m] of map) {
    const d = out(k);
    const x = scan.pos[k * 3] + scan.nrm[k * 3] * d;
    const y = scan.pos[k * 3 + 1] + scan.nrm[k * 3 + 1] * d;
    const z = scan.pos[k * 3 + 2] + scan.nrm[k * 3 + 2] * d;
    pos.set([x, y, z], m * 3);
    const u = uv(x, y, z);
    uvs.set([u[0], u[1]], m * 2);
    const s: [number, number][] = [];
    for (let c = 0; c < 4; c++) {
      const w = scan.w[k * 4 + c];
      if (w <= 0) continue;
      const b = bones[scan.bone[k * 4 + c]];
      const have = s.find((p) => p[0] === b);
      if (have) have[1] += w;
      else s.push([b, w]);
    }
    skin[m] = s.length ? s : [[bones[0], 1]];
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (weld the normals at the uv seams, as the scan's)
  const nr = g.getAttribute('normal') as BufferAttribute;
  const q = 1e-4;
  const sums = new Map<string, number[]>();
  const keyOf = (m: number) => `${Math.round(pos[m * 3] / q)},${Math.round(pos[m * 3 + 1] / q)},${Math.round(pos[m * 3 + 2] / q)}`;
  for (let m = 0; m < n; m++) {
    const kk = keyOf(m);
    const s = sums.get(kk);
    if (s) {
      s[0] += nr.getX(m);
      s[1] += nr.getY(m);
      s[2] += nr.getZ(m);
    } else sums.set(kk, [nr.getX(m), nr.getY(m), nr.getZ(m)]);
  }
  for (let m = 0; m < n; m++) {
    const s = sums.get(keyOf(m))!;
    const l = Math.hypot(s[0], s[1], s[2]) || 1;
    nr.setXYZ(m, s[0] / l, s[1] / l, s[2] / l);
  }
  return { geo: g, skin };
}

/** A pendulum (two angles) that a body's acceleration pushes and that settles back. */
export class Spring {
  x = 0;
  z = 0;
  vx = 0;
  vz = 0;
  private readonly w: number;
  private readonly damp: number;
  private readonly max: number;

  constructor(w: number, damp: number, max: number) {
    this.w = w;
    this.damp = damp;
    this.max = max;
  }
  /** `ax`, `az`: the push this frame (radians / s²). */
  step(dt: number, ax: number, az: number): void {
    const n = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.vx += (-this.w * this.w * this.x - 2 * this.damp * this.w * this.vx + ax) * h;
      this.vz += (-this.w * this.w * this.z - 2 * this.damp * this.w * this.vz + az) * h;
      this.x = Math.max(-this.max, Math.min(this.max, this.x + this.vx * h));
      this.z = Math.max(-this.max, Math.min(this.max, this.z + this.vz * h));
    }
  }
}

/**
 * Follows a node in the world and tells how hard it is being pushed, in its own frame along `fwd` and `side`, in body
 * heights per s² (so a person's size does not matter).
 */
export class Push {
  private p = new Vector3();
  private v = new Vector3();
  private a = new Vector3();
  private started = false;
  private readonly tmp = new Vector3();
  private readonly q = new Quaternion();
  private readonly node: Object3D;
  private readonly tall: () => number;

  constructor(node: Object3D, tall: () => number) {
    this.node = node;
    this.tall = tall;
  }
  read(dt: number, fwd: Vector3, side: Vector3): [number, number] {
    const now = this.node.getWorldPosition(this.tmp);
    if (!this.started || dt <= 0) {
      this.p.copy(now);
      this.v.set(0, 0, 0);
      this.started = true;
      return [0, 0];
    }
    const vx = (now.x - this.p.x) / dt;
    const vy = (now.y - this.p.y) / dt;
    const vz = (now.z - this.p.z) / dt;
    // (a jump of the whole body, a teleport, is not a push)
    if (Math.hypot(vx, vz) > this.tall() * 12) {
      this.p.copy(now);
      this.v.set(0, 0, 0);
      return [0, 0];
    }
    const k = Math.min(1, dt * 25);
    this.a.lerp(new Vector3((vx - this.v.x) / dt, (vy - this.v.y) / dt, (vz - this.v.z) / dt), k);
    this.v.set(vx, vy, vz);
    this.p.copy(now);
    // into the node's own frame
    this.node.getWorldQuaternion(this.q).invert();
    const loc = this.tmp.copy(this.a).applyQuaternion(this.q);
    const t = Math.max(1e-3, this.tall());
    return [loc.dot(fwd) / t, loc.dot(side) / t];
  }
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Dressing                                                                                                           */
/* ------------------------------------------------------------------------------------------------------------------ */

const LACE = '#f5f1ea';
const LACE_SHADE = '#bba3a0';
const SASH = '#eedfc4';
const SHIRT = '#fbfbf8';
const SHIRT_SHADE = '#c9ccd6';

export const darker = (hex: string, k: number, cool = 0): string => {
  const c = new Color(hex).multiplyScalar(k);
  c.b = Math.min(1, c.b + cool);
  return '#' + c.getHexString();
};

/** The bones along the spine: [kit index, the height it starts at]. */
export function spineChain(kit: Kit): [number, number][] {
  const out: [number, number][] = [];
  for (const n of ['hips', 'spine', 'chest', 'upperChest', 'neck'] as const) {
    const i = kit.h(n);
    if (out.some((p) => p[0] === i)) continue;
    out.push([i, kit.at(i).y]);
  }
  return out;
}

/** Weights along the spine at a height: each bone from its joint up, blended across a band round each joint. */
export function spineSkin(chain: readonly [number, number][], y: number, band: number): [number, number][] {
  const t = chain.map(([, y0], k) => (k === 0 ? 1 : smooth(y0 - band, y0 + band, y)));
  const w = chain.map((_, k) => t[k] * t.slice(k + 1).reduce((p, x) => p * (1 - x), 1));
  return chain.map(([b], k) => [b, w[k]] as [number, number]).filter((p) => p[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4);
}

/** Dress an avatar for the wedding: `who` (a place id) picks a groom's suit or a bride's gown (suitFor, brideFor). */
export function dressWedding(role: WeddingRole, vrm: VRM, frame: Object3D, b: BodyMeasures, rig: RestRig, who = ''): Dressed {
  const kit = new Kit(vrm, rig, frame);
  const updates: ((dt: number) => void)[] = [];
  const empty = (): Dressed => ({ meshes: [], materials: [], update: () => {}, dispose: () => kit.dispose() });
  let scan: Scan;
  try {
    scan = scanBody(vrm, frame);
  } catch {
    return empty();
  }
  if (scan.n === 0 || !vrm.humanoid.getNormalizedBoneNode('hips') || !rig.rel('hips')) return empty();
  const tex = getTextures();
  const ground = b.ground ?? 0;
  const T = b.tall;
  const waistY = b.hipsY + T * 0.045;
  const chain = spineChain(kit);
  const band = T * 0.03;
  const hips = kit.h('hips');
  let st = brideFor(who);

  /** The arms and the legs: how far along each a vertex is (0 at its upper joint, 1 at its lower). */
  const along = (k: number, from: Human, to: Human): number => {
    const a = kit.at(kit.h(from));
    const z = kit.at(kit.h(to));
    const d = z.clone().sub(a);
    const p = new Vector3(scan.pos[k * 3], scan.pos[k * 3 + 1], scan.pos[k * 3 + 2]).sub(a);
    return p.dot(d) / Math.max(1e-6, d.lengthSq());
  };
  const isDom = (k: number, ...names: Human[]) => names.some((n) => scan.dom[k] === H(n));
  // Is the skin whole under the avatar's own clothes, wherever the wedding's will be? Then those are put away while
  // they are on and everything is built on the skin: a suit over a hoodie was a suit the shape of a hoodie.
  const skinAlong = (from: Human, to: Human, dom: Human): boolean => {
    const bins = [0, 0, 0, 0, 0, 0];
    for (let k = 0; k < scan.n; k++) {
      if (scan.soft[k] || scan.cloth[k] || scan.dom[k] !== H(dom)) continue;
      const t = along(k, from, to);
      if (t >= 0 && t < 1) bins[Math.floor(t * 6)]++;
    }
    return bins.every((c) => c >= 3);
  };
  const skinTorso = (): boolean => {
    const bins = new Array<number>(8).fill(0);
    for (let k = 0; k < scan.n; k++) {
      if (scan.soft[k] || scan.cloth[k]) continue;
      const y = scan.pos[k * 3 + 1];
      const t = (y - b.hipsY) / Math.max(1e-6, b.shoulderY - b.hipsY);
      if (t >= 0 && t < 1 && Math.abs(scan.pos[k * 3]) < b.shoulderHalf * 0.8) bins[Math.floor(t * 8)]++;
    }
    return bins.every((c) => c >= 10);
  };
  const limbs: [Human, Human, Human][] = [
    ['leftUpperArm', 'leftLowerArm', 'leftUpperArm'],
    ['leftLowerArm', 'leftHand', 'leftLowerArm'],
    ['rightUpperArm', 'rightLowerArm', 'rightUpperArm'],
    ['rightLowerArm', 'rightHand', 'rightLowerArm'],
  ];
  // (a short dress shows the legs: only where the avatar has skin under its own trousers; else it reaches the floor)
  if (st.skirt === 'short' && !['left', 'right'].every((sd) => skinAlong(`${sd}UpperLeg` as Human, `${sd}LowerLeg` as Human, `${sd}UpperLeg` as Human) && skinAlong(`${sd}LowerLeg` as Human, `${sd}Foot` as Human, `${sd}LowerLeg` as Human))) st = { ...st, skirt: 'aline' };
  if (role === 'groom' || st.skirt === 'short')
    limbs.push(['leftUpperLeg', 'leftLowerLeg', 'leftUpperLeg'], ['leftLowerLeg', 'leftFoot', 'leftLowerLeg'], ['rightUpperLeg', 'rightLowerLeg', 'rightUpperLeg'], ['rightLowerLeg', 'rightFoot', 'rightLowerLeg']);
  const bare = scan.clothMeshes.length > 0 && skinTorso() && limbs.every(([f, t, d]) => skinAlong(f, t, d));
  const hidden = bare ? scan.clothMeshes.filter((m) => m.visible) : [];
  for (const m of hidden) m.visible = false;
  /** What the clothes are measured on and copied from: the body (its skin alone, when its own clothes are put away). */
  const body = (k: number): boolean => !scan.soft[k] && !(bare && scan.cloth[k]);

  // the torso measured ring by ring, from below the seat to the neck (not the arms, the hands or the head)
  const torsoSet = new Set<number>(['hips', 'spine', 'chest', 'upperChest', 'neck', 'leftShoulder', 'rightShoulder', 'leftUpperLeg', 'rightUpperLeg'].map((n) => H(n as Human)));
  const tx: number[] = [];
  const ty: number[] = [];
  const tz: number[] = [];
  for (let k = 0; k < scan.n; k++) {
    if (!body(k) || !torsoSet.has(scan.dom[k])) continue;
    const x = scan.pos[k * 3];
    if (Math.abs(x) > b.shoulderHalf * 1.05) continue;
    // (the thighs only up at the hips: below, the legs part)
    if ((scan.dom[k] === H('leftUpperLeg') || scan.dom[k] === H('rightUpperLeg')) && scan.pos[k * 3 + 1] < b.legTop - T * 0.09) continue;
    tx.push(x);
    ty.push(scan.pos[k * 3 + 1]);
    tz.push(scan.pos[k * 3 + 2]);
  }
  const yLow = b.legTop - T * 0.09;
  const yHigh = b.neckY + T * 0.035;
  const torso = radialTable(tx, ty, tz, tx.length, yLow, yHigh, 34, 40);

  /** A ring of the torso at a height and angle, pushed out by `d`. */
  const ring = (y: number, a: number, d: number): [number, number, number] => {
    const r = tableR(torso, y, a) + d;
    return [Math.sin(a) * r, y, tableCz(torso, y) + Math.cos(a) * r];
  };

  const tile = T * 0.07;
  const laceUv = (x: number, y: number, z: number): [number, number] => [(x + z) / tile, y / tile];

  // fwd / up / left in the hips' own frame (for the springs and the thighs)
  const toHips = kit.rels[hips].clone().invert();
  const fwd = new Vector3(0, 0, 1).transformDirection(toHips);
  const up = new Vector3(0, 1, 0).transformDirection(toHips);
  const left = new Vector3(1, 0, 0).transformDirection(toHips);
  const legs = (['left', 'right'] as const).map((side) => ({
    upper: vrm.humanoid.getNormalizedBoneNode(`${side}UpperLeg`),
    lower: vrm.humanoid.getNormalizedBoneNode(`${side}LowerLeg`),
  }));
  const _d = new Vector3();
  /** How far a thigh points forward of straight down (radians; back is negative). */
  const thigh = (k: number): number => {
    const l = legs[k];
    if (!l.upper || !l.lower) return 0;
    _d.copy(l.lower.position).applyQuaternion(l.upper.quaternion);
    return Math.atan2(_d.dot(fwd), -_d.dot(up));
  };
  const tallWorld = (): number => {
    const s = new Vector3();
    frame.getWorldScale(s);
    return T * Math.max(1e-6, s.y);
  };

  if (role === 'bride') {
    const off = T * 0.006;
    const GOWN = st.gown;
    const GOWN_SHADE = st.gownShade;
    // —— the lace yoke and the lace sleeves (under the bodice, up to the neck; scooped in front when a necklace shows) ——
    const yokeLow = b.shoulderY - T * 0.11;
    const scoop = st.necklace ? b.neckY + T * 0.004 - (b.shoulderY - T * 0.042) : 0;
    const yokeTop = (a: number): number => b.neckY + T * 0.004 - scoop * Math.pow(Math.max(0, Math.cos(a)), 1.6);
    const laceMat = toon(LACE, LACE_SHADE, { map: tex?.lace, rim: 0.1 });
    if (st.top === 'yoke') {
      const R = 12;
      const C = 41;
      const yAt = (i: number, j: number): number => {
        const t = yokeTop((i / (C - 1)) * TAU);
        return t + ((yokeLow - t) * j) / (R - 1);
      };
      const geo = gridGeometry(
        R,
        C,
        true,
        (i, j) => ring(yAt(i, j), (i / (C - 1)) * TAU, off * 1.4),
        (i, j) => {
          const p = ring(yAt(i, j), (i / (C - 1)) * TAU, 0);
          return laceUv(p[0], p[1], p[2]);
        },
      );
      const skin: Skin[] = [];
      const pos = geo.getAttribute('position');
      for (let v = 0; v < pos.count; v++) {
        const s = spineSkin(chain, pos.getY(v), band);
        // the shoulders' tops move with the shoulders a little
        const x = pos.getX(v);
        const k = smooth(b.shoulderHalf * 0.45, b.shoulderHalf * 0.85, Math.abs(x)) * 0.5;
        const sh = kit.h(x > 0 ? 'leftShoulder' : 'rightShoulder');
        const mixed = s.map(([bb, w]) => [bb, w * (1 - k)] as [number, number]);
        const have = mixed.find((p) => p[0] === sh);
        if (have) have[1] += k;
        else if (k > 1e-4) mixed.push([sh, k]);
        skin.push(mixed.sort((p, q) => q[1] - p[1]).slice(0, 4));
      }
      kit.add(geo, skin, laceMat);
    }
    for (const side of ['left', 'right'] as const) {
      const upperT = (k: number) => along(k, `${side}UpperArm`, `${side}LowerArm`);
      const keep =
        st.top === 'offShoulder'
          ? (k: number) => body(k) && isDom(k, `${side}UpperArm`) && upperT(k) > 0.1 && upperT(k) < 0.4
          : st.sleeves === 'short'
            ? (k: number) => body(k) && (isDom(k, `${side}Shoulder`) || (isDom(k, `${side}UpperArm`) && upperT(k) < 0.5))
            : (k: number) => body(k) && (isDom(k, `${side}UpperArm`, `${side}Shoulder`) || (isDom(k, `${side}LowerArm`) && along(k, `${side}LowerArm`, `${side}Hand`) < 1.0));
      const sleeve = copySurface(
        scan,
        kit,
        keep,
        (k) => off * (isDom(k, `${side}LowerArm`) ? 0.9 + 0.6 * smooth(0.7, 1, along(k, `${side}LowerArm`, `${side}Hand`)) : isDom(k, `${side}Shoulder`) ? 1.25 : 1.1),
        laceUv,
      );
      if (sleeve) kit.add(sleeve.geo, sleeve.skin, laceMat);
    }

    // her own skin over whatever is painted on it where the gown leaves it bare (VRoid paints an undershirt or straps
    // on the skin of the chest and the shoulders): a copy of that skin, every point of it coloured from one point of
    // the skin of her forearm, in a copy of her skin's own material (the same light and shade)
    if (bare && (st.top === 'offShoulder' || st.necklace)) {
      let best = -1;
      for (let k = 0; k < scan.n; k++) {
        // (the middle of the left forearm, on top: VRoid paints the neck in shadow)
        if (scan.soft[k] || scan.cloth[k] || scan.dom[k] !== H('leftLowerArm')) continue;
        const t = along(k, 'leftLowerArm', 'leftHand');
        if (t < 0.35 || t > 0.65) continue;
        if (best < 0 || scan.pos[k * 3 + 1] > scan.pos[best * 3 + 1]) best = k;
      }
      const src = best < 0 ? null : [...scan.srcs].reverse().find((x) => x.base <= best);
      const skinMat = src?.mesh.material;
      const uv = src?.mesh.geometry.getAttribute('uv');
      if (src && uv && skinMat instanceof MToonMaterial) {
        const u = uv.getX(best - src.base);
        const v = uv.getY(best - src.base);
        const chestSet = new Set(['chest', 'upperChest', 'leftShoulder', 'rightShoulder', 'neck'].map((n) => H(n as Human)));
        const cz0 = tableCz(torso, b.shoulderY);
        const keep =
          st.top === 'offShoulder'
            ? (k: number) =>
                !scan.soft[k] &&
                !scan.cloth[k] &&
                scan.pos[k * 3 + 1] > b.shoulderY - T * 0.065 &&
                scan.pos[k * 3 + 1] < b.neckY + T * 0.004 &&
                (chestSet.has(scan.dom[k]) || (isDom(k, 'leftUpperArm') && along(k, 'leftUpperArm', 'leftLowerArm') < 0.14) || (isDom(k, 'rightUpperArm') && along(k, 'rightUpperArm', 'rightLowerArm') < 0.14))
            : (k: number) => !scan.soft[k] && !scan.cloth[k] && chestSet.has(scan.dom[k]) && scan.pos[k * 3 + 1] > b.shoulderY - T * 0.07 && scan.pos[k * 3 + 1] < b.neckY + T * 0.004 && scan.pos[k * 3 + 2] > cz0;
        const cover = copySurface(scan, kit, keep, () => T * 0.0009, () => [u, v]);
        if (cover) kit.add(cover.geo, cover.skin, skinMat.clone() as MToonMaterial, false);
      }
    }

    // short lace gloves where her own sleeves' cuffs covered the hands (put away with her clothes, the hand under them is
    // hollow)
    if (bare) {
      const gloves = copySurface(scan, kit, (k) => scan.cloth[k] === 1 && isDom(k, 'leftHand', 'rightHand'), () => T * 0.0012, laceUv);
      if (gloves) kit.add(gloves.geo, gloves.skin, laceMat);
    }

    // —— the bodice: satin from the waist up to a sweetheart neckline ——
    const bodiceMat = st.top === 'offShoulder' ? toon(LACE, LACE_SHADE, { map: tex?.lace, rim: 0.12 }) : toon(GOWN, GOWN_SHADE, { map: tex?.bodice, rim: 0.14 });
    const bustY = b.shoulderY - T * 0.075;
    const bodiceLow = waistY - T * 0.012;
    {
      const R = 16;
      const C = 49;
      /** The neckline's height round the body: two curves over the bust meeting low in the middle, lower behind. */
      const edge = (a: number): number => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        // (off the shoulders: straight across just over the bust, a little lower behind, meeting the arms' band)
        if (st.top === 'offShoulder') return b.shoulderY - T * 0.048 - T * 0.008 * Math.max(0, -c) + T * 0.004 * s * s;
        if (c > 0) {
          const bump = Math.exp(-Math.pow((Math.abs(s) - 0.42) / 0.22, 2));
          return bustY - T * 0.022 + T * 0.022 * bump * c - T * 0.016 * Math.exp(-Math.pow(s / 0.09, 2)) * c - T * 0.01 * (1 - c);
        }
        return bustY - T * 0.032 + T * 0.004 * c;
      };
      const yAt = (i: number, j: number): number => {
        const a = (i / (C - 1)) * TAU;
        const e = edge(a);
        return e + ((bodiceLow - e) * j) / (R - 1);
      };
      const geo = gridGeometry(
        R,
        C,
        true,
        (i, j) => ring(yAt(i, j), (i / (C - 1)) * TAU, off * 2.6),
        st.top === 'offShoulder'
          ? (i, j) => {
              const p = ring(yAt(i, j), (i / (C - 1)) * TAU, 0);
              return laceUv(p[0], p[1], p[2]);
            }
          : (i, j) => [i / (C - 1), j / (R - 1)],
      );
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), bodiceMat);
    }

    // —— the skirt: a ball gown to the floor with a short train, in satin, and sheer glittering tulle over it ——
    const legLen = Math.max(0.01, b.legTop - ground);
    const ball = gownHemR(legLen, T);
    const shortHemY = b.kneeY + T * 0.03;
    const hemR = st.skirt === 'ball' ? ball : st.skirt === 'aline' ? legLen * 0.25 + T * 0.035 : (b.legTop - shortHemY) * 0.5 + T * 0.05;
    // (a narrower skirt swings further with the thigh, so its hem still clears the stride)
    const kickGain = Math.min(1.8, Math.max(1, ball / hemR));
    const hipR = (a: number): number => {
      let m = 0;
      for (let y = b.legTop - T * 0.07; y <= waistY; y += T * 0.012) m = Math.max(m, tableR(torso, y, a));
      return m;
    };
    const cz = tableCz(torso, waistY);
    // a slimmer skirt: the seat and the thighs further down, all round (the torso's table stops at the top of the legs)
    const seatTo = b.legTop - T * 0.17;
    const seatBins = (() => {
      const N = 48;
      const out = new Float32Array(N);
      const legSet = new Set(['hips', 'leftUpperLeg', 'rightUpperLeg'].map((n) => H(n as Human)));
      for (let k = 0; k < scan.n; k++) {
        if (!body(k) || !legSet.has(scan.dom[k])) continue;
        const y = scan.pos[k * 3 + 1];
        if (y < seatTo || y > waistY) continue;
        const x = scan.pos[k * 3];
        const z = scan.pos[k * 3 + 2] - cz;
        const bin = Math.floor(((Math.atan2(x, z) + TAU) % TAU) / (TAU / N)) % N;
        out[bin] = Math.max(out[bin], Math.hypot(x, z));
      }
      // (each bin the most of it and its neighbours: a bin nothing fell in is not a dent)
      return Array.from(out, (_, i) => Math.max(out[(i + N - 1) % N], out[i], out[(i + 1) % N]));
    })();
    /** How far from the skirt's middle the seat and the thighs reach at angle `a`, down to `seatTo`. */
    const seatR = (a: number): number => seatBins[Math.floor(((a + TAU) % TAU) / (TAU / seatBins.length)) % seatBins.length];
    const spec: SkirtSpec = {
      waistY,
      hemY: st.skirt === 'short' ? shortHemY : ground + T * 0.004,
      cz,
      waistR: (a) => tableR(torso, waistY, a) + off * 1.6,
      // (a slimmer skirt keeps clear of the hands where they hang at the sides, too)
      hipR: st.skirt === 'ball' ? hipR : (a) => Math.max(hipR(a), seatR(a) + off, b.shoulderHalf * 1.3 * Math.pow(Math.abs(Math.sin(a)), 1.5)),
      ...(st.skirt === 'ball' ? {} : { hipTo: seatTo }),
      hipY: b.legTop,
      gap: off * 2.5,
      hemR,
      train: st.skirt === 'ball' ? 0.45 : st.skirt === 'aline' ? 0.2 : 0,
      foldAmp: st.skirt === 'ball' ? 0.1 : 0.075,
      seed: 1.3,
      bell: st.skirt === 'ball' ? 1.9 : st.skirt === 'aline' ? 1.25 : 1.35,
    };
    const root = kit.bone(hips, new Vector3(0, waistY, cz));
    const kneeAt = st.skirt === 'short' ? waistY + (shortHemY - waistY) * 0.55 : b.kneeY + T * 0.02;
    const upper = SKIRT_DIRS.map(() => kit.bone(root, new Vector3(0, waistY, cz)));
    const lower = SKIRT_DIRS.map((_, k) => kit.bone(upper[k], new Vector3(0, kneeAt, cz)));
    const boneOf = [root, ...upper, ...lower];
    const skirt = (s: SkirtSpec, scale: number, extra: number, uvScale: readonly [number, number], mat: MToonMaterial, cols = 97, rows = 30): void => {
      const geo = gridGeometry(
        rows,
        cols,
        true,
        (i, j) => {
          const a = (i / (cols - 1)) * TAU;
          const p = skirtPoint(s, a, j / (rows - 1));
          const t = j / (rows - 1);
          const k = scale + extra * t;
          return [p[0] * k, p[1], s.cz + (p[2] - s.cz) * k];
        },
        (i, j) => [(i / (cols - 1)) * uvScale[0], (j / (rows - 1)) * uvScale[1]],
      );
      const skin: Skin[] = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) skin.push(skirtWeights((i / (cols - 1)) * TAU, j / (rows - 1)).map(([bb, w]) => [boneOf[bb], w] as const));
      kit.add(geo, skin, mat);
    };
    skirt(spec, 1, 0, [1, 1], toon(GOWN, GOWN_SHADE, { map: tex?.satin, rim: 0.16, toony: 0.55 }));
    // (the tulle over it: a ball gown's)
    if (st.skirt === 'ball') skirt({ ...spec, foldAmp: 0.06, seed: 4.1, train: 0.38, waistR: (a) => spec.waistR(a) + off * 0.6 }, 1.035, 0.02, [10, 7], toon('#ffffff', '#e8dbd3', { map: tex?.tulle, transparent: true, rim: 0.25 }), 73, 26);
    // a short dress: white satin shoes over bare feet (the avatar's own shoes are put away with its clothes)
    // white satin shoes over her own (put away with her clothes: under them the feet are hollow), or over bare feet
    {
      const foot = (k: number) => isDom(k, 'leftFoot', 'rightFoot', 'leftToes', 'rightToes') && !scan.soft[k];
      let shod = false;
      for (let k = 0; k < scan.n && !shod; k++) shod = foot(k) && scan.cloth[k] === 1;
      const shoes = copySurface(scan, kit, (k) => foot(k) && (shod ? scan.cloth[k] === 1 : true), () => T * 0.0025, (x, y, z) => [x + z, y]);
      if (shoes) kit.add(shoes.geo, shoes.skin, toon(GOWN, GOWN_SHADE, { rim: 0.2 }));
    }

    // —— the sash at the waist and its bow at the back, with two tails over the skirt ——
    const sashMat = toon(st.sash ?? SASH, darker(st.sash ?? SASH, 0.78, -0.01), { rim: 0.18 });
    if (st.sash) {
      const top = waistY + T * 0.014;
      const low = waistY - T * 0.008;
      const C = 41;
      const geo = gridGeometry(3, C, true, (i, j) => ring(top + ((low - top) * j) / 2, (i / (C - 1)) * TAU, off * 3.6), (i, j) => [i / (C - 1), j / 2]);
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), sashMat);
      // the bow: two loops either side of a knot, at the back
      const [, , bz] = ring(waistY, Math.PI, off * 4);
      const loop = T * 0.045;
      for (const s of [-1, 1]) {
        const g = new SphereGeometry(1, 14, 10);
        const p = g.getAttribute('position');
        for (let v = 0; v < p.count; v++) {
          const x = p.getX(v);
          const pinch = 0.35 + 0.65 * Math.abs(x);
          p.setXYZ(v, (x * 0.5 + 0.5) * s * loop, p.getY(v) * loop * 0.42 * pinch, p.getZ(v) * loop * 0.22);
        }
        g.rotateZ(s * 0.18);
        g.translate(0, waistY + T * 0.004, bz - loop * 0.15);
        g.computeVertexNormals();
        kit.add(g, Array.from({ length: p.count }, () => [[hips, 1]] as Skin), sashMat);
      }
      const knot = new SphereGeometry(T * 0.011, 10, 8);
      knot.scale(1, 1.1, 0.7);
      knot.translate(0, waistY + T * 0.004, bz - T * 0.004);
      kit.add(knot, Array.from({ length: knot.getAttribute('position').count }, () => [[hips, 1]] as Skin), sashMat);
      // the tails: down the back of the skirt, over the tulle, swaying with it
      for (const s of [-1, 1]) {
        const R = 12;
        const geo = gridGeometry(
          R,
          3,
          false,
          (i, j) => {
            const t = 0.02 + (j / (R - 1)) * 0.3;
            const a = Math.PI + s * (0.06 + 0.1 * (j / (R - 1))) + (i - 1) * 0.035;
            const p = skirtPoint(spec, a, t);
            const k = 1.035 + 0.02 * t + 0.02;
            return [p[0] * k, p[1], spec.cz + (p[2] - spec.cz) * k];
          },
          (i, j) => [i / 2, j / (R - 1)],
        );
        const skin: Skin[] = [];
        for (let j = 0; j < R; j++) for (let i = 0; i < 3; i++) skin.push(skirtWeights(Math.PI + s * 0.1, 0.02 + (j / (R - 1)) * 0.3).map(([bb, w]) => [boneOf[bb], w] as const));
        kit.add(geo, skin, sashMat);
      }
    }

    // the skirt's motion: the waist's spring, the hem pushed by the thighs, a twist that lags a turn
    const spring = new Spring(4.2, 0.32, 0.32);
    const push = new Push(kit.nodes[hips], tallWorld);
    const axisOf = SKIRT_DIRS.map((a) => new Vector3().addScaledVector(fwd, Math.cos(a)).addScaledVector(left, Math.sin(a)).normalize().cross(up).normalize());
    const qa = new Quaternion();
    const qb = new Quaternion();
    const axFwd = fwd.clone().cross(up).normalize();
    const axSide = left.clone().cross(up).normalize();
    const hipsNode = kit.nodes[hips];
    const _f = new Vector3();
    let yaw = NaN;
    let yawLag = 0;
    updates.push((dt) => {
      const a0 = thigh(0);
      const a1 = thigh(1);
      const most = Math.max(0, a0, a1);
      const least = Math.min(0, a0, a1);
      const [pf, ps] = push.read(dt, fwd, left);
      // (a push forward swings the hem back: the cloth lags)
      spring.step(dt, (-pf / 0.36) * 1.0, (-ps / 0.36) * 1.0);
      kit.nodes[root].quaternion.copy(qa.setFromAxisAngle(axFwd, spring.x)).multiply(qb.setFromAxisAngle(axSide, spring.z));
      // a turn: the lower skirt comes round late
      _f.set(0, 0, 1).transformDirection(hipsNode.matrixWorld);
      const now = Math.atan2(_f.x, _f.z);
      if (Number.isNaN(yaw)) yaw = now;
      let dy = now - yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      yaw += dy * Math.min(1, dt * 5);
      yawLag = Math.max(-0.35, Math.min(0.35, -dy * 0.8));
      const front = skirtKick(most).map((x) => x * kickGain) as [number, number];
      const back = skirtKick(-least * 0.84);
      const side = 0.08 * Math.abs(a0 - a1);
      const kicks: [number, number][] = [front, [side * 0.55, side * 0.45], back, [side * 0.55, side * 0.45]];
      for (let k = 0; k < 4; k++) {
        kit.nodes[upper[k]].quaternion.setFromAxisAngle(axisOf[k], kicks[k][0]);
        kit.nodes[lower[k]].quaternion.setFromAxisAngle(axisOf[k], kicks[k][1] + 0.4 * (k === 0 ? spring.x : k === 2 ? -spring.x : k === 1 ? spring.z : -spring.z)).multiply(qb.setFromAxisAngle(up, yawLag));
      }
    });

    // —— the head: its top, its width, its front and back (for the veil, the tiara and what is worn in the hair) ——
    const headI = kit.h('head');
    const chestI = kit.h('upperChest');
    const head = (() => {
      let top = -Infinity;
      for (let k = 0; k < scan.n; k++) if (scan.pos[k * 3 + 1] > top) top = scan.pos[k * 3 + 1];
      const halves: number[] = [];
      let front = -Infinity;
      let back = Infinity;
      for (let k = 0; k < scan.n; k++) {
        const y = scan.pos[k * 3 + 1];
        if (y < b.neckY + T * 0.04 || scan.dom[k] !== H('head')) continue;
        halves.push(Math.abs(scan.pos[k * 3]));
        front = Math.max(front, scan.pos[k * 3 + 2]);
        back = Math.min(back, scan.pos[k * 3 + 2]);
      }
      halves.sort((p, q) => p - q);
      if (!Number.isFinite(front)) {
        front = T * 0.06;
        back = -T * 0.06;
      }
      return { top, front, back, half: Math.min(Math.max(halves[Math.floor(0.85 * (halves.length - 1))] ?? 0, T * 0.05), T * 0.075) };
    })();
    const combY = head.top - (head.top - b.neckY) * 0.28;
    // the tiara's line over the crown (a little ahead of the comb), and how high the hair is there
    const zT = head.back + (head.front - head.back) * 0.42;
    const topAt = (x: number): number => {
      let m = -Infinity;
      for (let k = 0; k < scan.n; k++) {
        if (Math.abs(scan.pos[k * 3] - x) > T * 0.008 || Math.abs(scan.pos[k * 3 + 2] - zT) > T * 0.012) continue;
        m = Math.max(m, scan.pos[k * 3 + 1]);
      }
      return Number.isFinite(m) ? m : head.top;
    };
    const crown = [-0.85, -0.55, -0.25, 0, 0.25, 0.55, 0.85].map((u) => {
      const x = u * head.half * 0.9;
      return new Vector3(x, Math.max(topAt(x), combY) + T * 0.003, zT);
    });

    // —— the veil: sheer tulle with a lace border, from a comb at the back of the head over the hair, down the back ——
    if (st.veil) {
      // the head and the hair (and the rest, but not the arms), as a grid of back-most points
      // (the head with its hair: a twin tail out at the side does not count, the 85th percentile of how far out)
      const { top, front: headFront, back: headBack, half: headHalf } = head;
      const armSet = new Set(['leftUpperArm', 'leftLowerArm', 'leftHand', 'rightUpperArm', 'rightLowerArm', 'rightHand'].map((n) => H(n as Human)));
      const GX = 72;
      const GY = 90;
      const gx0 = -b.shoulderHalf * 3;
      const gx1 = b.shoulderHalf * 3;
      const gy0 = ground;
      const gy1 = top + T * 0.02;
      const field = new Float32Array(GX * GY).fill(Infinity);
      for (let k = 0; k < scan.n; k++) {
        if (armSet.has(scan.dom[k]) || (bare && scan.cloth[k])) continue;
        const x = scan.pos[k * 3];
        const y = scan.pos[k * 3 + 1];
        const i = Math.floor(((x - gx0) / (gx1 - gx0)) * GX);
        const j = Math.floor(((y - gy0) / (gy1 - gy0)) * GY);
        if (i < 0 || i >= GX || j < 0 || j >= GY) continue;
        field[j * GX + i] = Math.min(field[j * GX + i], scan.pos[k * 3 + 2]);
      }
      // (the skirt's back is in the way too, over the tulle)
      const skirtBack = (x: number, y: number): number | null => {
        if (y > waistY || y < spec.hemY) return null;
        const t = ((y - waistY) / (spec.hemY - waistY)) * SKIRT_FALL;
        const p = skirtPoint(spec, Math.PI, t);
        // (round the back, with room for the deepest fold and the tulle over it)
        const r = (spec.cz - p[2]) * (1.035 + 0.02 * t) + off + spec.foldAmp * spec.hemR * Math.pow(t / SKIRT_FALL, 1.15) * 1.2;
        if (Math.abs(x) >= r) return null;
        return spec.cz - Math.sqrt(r * r - x * x);
      };
      const obstacle = (x: number, y: number): number | null => {
        const i = Math.floor(((x - gx0) / (gx1 - gx0)) * GX);
        const j = Math.floor(((y - gy0) / (gy1 - gy0)) * GY);
        let m = Infinity;
        for (let dj = -1; dj <= 1; dj++)
          for (let di = -1; di <= 1; di++) {
            const ii = i + di;
            const jj = j + dj;
            if (ii < 0 || ii >= GX || jj < 0 || jj >= GY) continue;
            m = Math.min(m, field[jj * GX + ii]);
          }
        const s = skirtBack(x, y);
        if (s !== null) m = Math.min(m, s);
        return Number.isFinite(m) ? m : null;
      };
      const R = 30;
      const C = 21;
      const bottomY = Math.max(ground + T * 0.2, b.kneeY + (b.legTop - b.kneeY) * 0.15);
      const ys = Array.from({ length: R }, (_, j) => {
        const t = j / (R - 1);
        return combY + (bottomY - combY) * Math.pow(t, 1.15);
      });
      const halfW = (y: number): number => {
        const t = smooth(combY, b.shoulderY, y);
        const t2 = smooth(b.shoulderY, bottomY, y);
        // (shoulderHalf is the shoulder's joint: the shoulders themselves reach half as far again)
        return headHalf * 0.85 + (b.shoulderHalf * 1.95 - headHalf * 0.85) * Math.sqrt(t) + b.shoulderHalf * 0.55 * t2;
      };
      const xs = (j: number, i: number) => (i / (C - 1) - 0.5) * 2 * halfW(ys[j]);
      const combZ = (obstacle(0, combY) ?? headBack) - T * 0.006;
      const z = drapeVeil(xs, ys, C, (i) => combZ + Math.pow(Math.abs(i / (C - 1) - 0.5) * 2, 2) * (headFront - headBack) * 0.12, obstacle, T * 0.012, T * 0.0016, combZ + T * 0.01);
      const pivotY = b.shoulderY - T * 0.05;
      const veilBone = kit.bone(chestI, new Vector3(0, pivotY, (obstacle(0, pivotY) ?? headBack) - T * 0.03));
      const geo = gridGeometry(
        R,
        C,
        false,
        (i, j) => {
          const u = Math.abs(i / (C - 1) - 0.5) * 2;
          // the sides curl forward a little below the shoulders
          const wrap = T * 0.02 * u * u * smooth(b.shoulderY, b.shoulderY - T * 0.15, ys[j]);
          return [xs(j, i), ys[j], z[j * C + i] + wrap];
        },
        (i, j) => [i / (C - 1), j / (R - 1)],
      );
      const skin: Skin[] = [];
      for (let j = 0; j < R; j++) {
        const y = ys[j];
        const onHead = smooth(b.neckY - T * 0.01, b.neckY + T * 0.04, y);
        const free = smooth(pivotY, pivotY - T * 0.22, y);
        for (let i = 0; i < C; i++) {
          const s: [number, number][] = [];
          if (onHead > 1e-4) s.push([headI, onHead]);
          const rest = 1 - onHead;
          if (rest * (1 - free) > 1e-4) s.push([chestI, rest * (1 - free)]);
          if (rest * free > 1e-4) s.push([veilBone, rest * free]);
          skin.push(s);
        }
      }
      kit.add(geo, skin, toon('#ffffff', '#ebe0d8', { map: tex?.veil, transparent: true, rim: 0.3, toony: 0.6 }), false);
      // the veil sways with the chest's motion, and a breath of air keeps it alive
      const vs = new Spring(3.4, 0.25, 0.4);
      const vpush = new Push(kit.nodes[chestI], tallWorld);
      const back = fwd.clone().negate();
      const axBack = back.clone().cross(up).normalize();
      let time = 0;
      updates.push((dt) => {
        time += dt;
        const [pf, ps] = vpush.read(dt, fwd, left);
        vs.step(dt, (-pf / 0.4) * 1.0, (-ps / 0.4) * 1.0);
        const air = 0.035 * Math.sin(time * 1.3) + 0.02 * Math.sin(time * 2.7 + 1);
        kit.nodes[veilBone].quaternion.setFromAxisAngle(axBack, Math.max(0, -vs.x) + 0.02).multiply(qb.setFromAxisAngle(axSide, vs.z + air));
      });
    }
    // the tiara: a band of pearls over the crown, a little ahead of the comb, and a stone in the middle
    if (st.tiara) {
      const pts = crown;
      const pearl = toon('#f7f2e8', '#cbbfae', { rim: 0.35, emissive: '#1a1712' });
      const tiara = new TubeGeometry(new CatmullRomCurve3(pts), 24, T * 0.0022, 6, false);
      kit.add(tiara, Array.from({ length: tiara.getAttribute('position').count }, () => [[headI, 1]] as Skin), pearl);
      for (let k = 0; k < pts.length; k++) {
        const r = T * (k === 3 ? 0.0065 : 0.0042);
        const g = new SphereGeometry(r, 10, 8);
        g.translate(pts[k].x, pts[k].y + (k === 3 ? T * 0.006 : r * 0.8), pts[k].z);
        kit.add(g, Array.from({ length: g.getAttribute('position').count }, () => [[headI, 1]] as Skin), k === 3 ? toon('#e2f0ff', '#9fb6cf', { rim: 0.5, emissive: '#2a3340' }) : pearl);
      }
    }

    // —— what she wears in her hair (merged by colour, on the head) ——
    const bits = new Map<string, BufferGeometry[]>();
    const put = (geo: BufferGeometry, color: string, at: Vector3, out: Vector3): void => {
      geo.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), out.clone().normalize()));
      geo.translate(at.x, at.y, at.z);
      const list = bits.get(color) ?? [];
      list.push(geo);
      bits.set(color, list);
    };
    /** A flower facing `out`: `petals` round a heart, cupped a little. */
    const flower = (petals: number, r: number, color: string, heart: string, at: Vector3, out: Vector3): void => {
      const n = petals * 8;
      const pos: number[] = [0, 0, r * 0.05];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU;
        const rr = r * (0.45 + 0.55 * Math.pow(Math.abs(Math.cos((petals * a) / 2)), 0.7));
        pos.push(Math.cos(a) * rr, Math.sin(a) * rr, -((rr * rr) / r) * 0.25);
      }
      const idx: number[] = [];
      for (let i = 1; i <= n; i++) idx.push(0, i, i + 1);
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      put(g, color, at, out);
      const c = new SphereGeometry(r * (petals > 8 ? 0.45 : 0.3), 10, 6);
      c.scale(1, 1, 0.45);
      c.translate(0, 0, r * 0.05);
      put(c, heart, at, out);
    };
    /** A ribbon's bow facing `out`: two loops either side of a knot. */
    const bow = (size: number, color: string, at: Vector3, out: Vector3): void => {
      for (const sd of [-1, 1]) {
        const g = new SphereGeometry(1, 12, 8);
        const p = g.getAttribute('position');
        for (let v = 0; v < p.count; v++) {
          const x = p.getX(v);
          const pinch = 0.35 + 0.65 * Math.abs(x);
          p.setXYZ(v, (x * 0.5 + 0.5) * sd * size, p.getY(v) * size * 0.45 * pinch, p.getZ(v) * size * 0.25);
        }
        g.rotateZ(sd * 0.2);
        g.computeVertexNormals();
        put(g, color, at, out);
      }
      const k = new SphereGeometry(size * 0.24, 10, 6);
      k.scale(1, 1.1, 0.7);
      put(k, color, at, out);
      // two short tails hanging from the knot
      for (const sd of [-1, 1]) {
        const g = new SphereGeometry(1, 8, 6);
        g.scale(size * 0.12, size * 0.55, size * 0.05);
        g.rotateZ(sd * 0.35);
        g.translate(sd * size * 0.2, -size * 0.55, -size * 0.02);
        put(g, color, at, out);
      }
    };
    const headMid = new Vector3(0, b.neckY + (head.top - b.neckY) * 0.5, (head.front + head.back) / 2);
    /** Over an ear: the hair's outside at eye height, a little behind the middle of the head. */
    const sideAt = (sd: number): [Vector3, Vector3] => {
      const yt = b.neckY + (head.top - b.neckY) * 0.62;
      const zt = head.back + (head.front - head.back) * 0.4;
      let m = -Infinity;
      for (let k = 0; k < scan.n; k++) {
        if (Math.abs(scan.pos[k * 3 + 1] - yt) > T * 0.015 || Math.abs(scan.pos[k * 3 + 2] - zt) > T * 0.02) continue;
        m = Math.max(m, scan.pos[k * 3] * sd);
      }
      // (a twin tail out at the side is not the head)
      m = Math.min(Number.isFinite(m) ? m : head.half, head.half * 1.3);
      return [new Vector3(sd * (m + T * 0.002), yt, zt), new Vector3(sd, 0.3, 0.3)];
    };
    /** At the back of the head, where a high ponytail or a bun is tied. */
    const backAt = (): [Vector3, Vector3] => {
      const yb = head.top - (head.top - b.neckY) * 0.32;
      let m = Infinity;
      for (let k = 0; k < scan.n; k++) {
        if (Math.abs(scan.pos[k * 3]) > head.half * 0.5 || Math.abs(scan.pos[k * 3 + 1] - yb) > T * 0.015 || scan.dom[k] !== H('head')) continue;
        m = Math.min(m, scan.pos[k * 3 + 2]);
      }
      m = Math.max(Number.isFinite(m) ? m : head.back, head.back - T * 0.03);
      return [new Vector3(0, yb, m - T * 0.003), new Vector3(0, 0.3, -1)];
    };
    for (const piece of st.hair) {
      const [at, out] = piece.at === 'back' ? backAt() : piece.at === 'crown' ? [crown[3], new Vector3(0, 1, 0.4)] : sideAt(piece.at === 'left' ? 1 : -1);
      if (piece.kind === 'bow') bow(T * 0.04, piece.color, at, out);
      else if (piece.kind === 'sunflower') flower(14, T * 0.022, piece.color, '#5b3a1c', at, out);
      else if (piece.kind === 'flower') flower(5, T * 0.016, piece.color, '#f2d27a', at, out);
      else
        // small flowers along the band over the crown, and between
        for (let k = 0; k < crown.length; k++)
          for (const t of k < crown.length - 1 ? [0, 0.5] : [0]) {
            const q = crown[k].clone().lerp(crown[Math.min(crown.length - 1, k + 1)], t);
            flower(5, T * 0.0085, piece.color, '#f2d27a', q, q.clone().sub(headMid).setZ((q.z - headMid.z) * 0.6 + T * 0.02));
          }
    }
    for (const [color, list] of bits) {
      const merged = mergeGeometries(list);
      for (const g of list) g.dispose();
      if (merged) kit.add(merged, Array.from({ length: merged.getAttribute('position').count }, () => [[headI, 1]] as Skin), toon(color, darker(color, 0.72, -0.01), { rim: 0.25 }));
    }

    // —— a necklace on the skin of a scooped neckline, a pendant in front ——
    if (st.necklace) {
      const pts: Vector3[] = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        const y = b.neckY - T * 0.006 - T * 0.03 * Math.pow(Math.max(0, Math.cos(a)), 2);
        pts.push(new Vector3(...ring(y, a, off * 0.9 + T * 0.0016)));
      }
      const g = new TubeGeometry(new CatmullRomCurve3(pts, true), 80, T * 0.0012, 5, true);
      const silver = toon('#eef0f2', '#9aa3ad', { rim: 0.5, emissive: '#15171a' });
      const p = g.getAttribute('position');
      kit.add(g, Array.from({ length: p.count }, (_, v) => spineSkin(chain, p.getY(v), band)), silver);
      const drop = new SphereGeometry(T * 0.0035, 10, 8);
      drop.scale(0.8, 1.2, 0.6);
      const f = ring(b.neckY - T * 0.042, 0, off * 0.9 + T * 0.004);
      drop.translate(f[0], f[1], f[2]);
      kit.add(drop, Array.from({ length: drop.getAttribute('position').count }, () => spineSkin(chain, f[1], band)), silver);
    }

    // —— a thin scarf round the neck, two ends hanging down the front on one side ——
    if (st.scarf) {
      const mat = toon(st.scarf.color, darker(st.scarf.color, 0.75, -0.01), st.scarf.sheer ? { transparent: true, opacity: 0.6, rim: 0.3 } : { rim: 0.2 });
      const top = b.neckY + T * 0.012;
      const low = b.neckY - T * 0.014;
      const C = 41;
      const geo = gridGeometry(4, C, true, (i, j) => ring(top + ((low - top) * j) / 3, (i / (C - 1)) * TAU, off * 1.5 + T * 0.006 * Math.sin((j / 3) * Math.PI)), (i, j) => [i / (C - 1), j / 3]);
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), mat, !st.scarf.sheer);
      for (const [a0, len] of [
        [0.38, 0.16],
        [0.22, 0.13],
      ] as const) {
        const R = 10;
        const y0 = b.neckY - T * 0.005;
        const y1 = b.neckY - T * len;
        const tail = gridGeometry(
          R,
          3,
          false,
          (i, j) => {
            const y = y0 + ((y1 - y0) * j) / (R - 1);
            const a = a0 + (i - 1) * 0.08 - 0.05 * (j / (R - 1));
            return ring(y, a, off * 4.2 + T * 0.003);
          },
          (i, j) => [i / 2, j / (R - 1)],
        );
        const tp = tail.getAttribute('position');
        kit.add(tail, Array.from({ length: tp.count }, (_, v) => spineSkin(chain, tp.getY(v), band)), mat, !st.scarf.sheer);
      }
    }
  } else {
    const suit = suitFor(who);
    const off = T * 0.006;
    const jacketMat = toon(suit.jacket, darker(suit.jacket, 0.62, 0.015), { rim: 0.12, toony: 0.8 });
    const lapelMat = toon(suit.lapel, darker(suit.lapel, 0.6, 0.01), { rim: 0.32, toony: 0.85 });
    const shirtMat = toon(SHIRT, SHIRT_SHADE, { rim: 0.1 });
    const blackMat = toon('#17171b', '#0b0b0e', { rim: 0.4, toony: 0.9 });
    const thighOf = (x: number) => kit.h(x > 0 ? 'leftUpperLeg' : 'rightUpperLeg');
    const jacketSkin = (x: number, y: number): Skin => {
      const s = spineSkin(chain, y, band);
      const a = 0.4 * smooth(b.legTop + T * 0.01, b.legTop - T * 0.08, y);
      if (a < 1e-4) return s;
      return [...s.map(([bb, w]) => [bb, w * (1 - a)] as [number, number]), [thighOf(x), a] as [number, number]].sort((p, q) => q[1] - p[1]).slice(0, 4);
    };
    const shirtTop = b.neckY + T * 0.006;
    const jacketHem = b.legTop - T * 0.075;
    const buttonY = waistY + T * 0.03;
    const jacketTop = b.neckY + T * 0.002;
    // the shirt under it all, to the waist
    {
      const R = 14;
      const C = 41;
      const geo = gridGeometry(R, C, true, (i, j) => ring(shirtTop + ((waistY - T * 0.04 - shirtTop) * j) / (R - 1), (i / (C - 1)) * TAU, off * 1.2), (i, j) => [i / (C - 1), j / (R - 1)]);
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), shirtMat);
    }
    // the shirt's collar standing round the neck, its points turned down at the front
    {
      const R = 4;
      const C = 37;
      const c0 = shirtTop + T * 0.018;
      const gapA = 0.22;
      const geo = gridGeometry(
        R,
        C,
        false,
        (i, j) => {
          const a = gapA + (i / (C - 1)) * (TAU - 2 * gapA);
          const y = c0 + ((shirtTop - T * 0.004 - c0) * j) / (R - 1);
          return ring(y, a, off * 1.8 + T * 0.002 * (j / (R - 1)));
        },
        (i, j) => [i / (C - 1), j / (R - 1)],
      );
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), shirtMat);
      for (const s of [-1, 1]) {
        const a = s * (gapA + 0.05);
        const p0 = ring(c0, a, off * 2);
        const p1 = ring(shirtTop - T * 0.004, a, off * 2.2);
        const p2 = ring(shirtTop - T * 0.028, s * 0.12, off * 2.6);
        const p3 = ring(shirtTop - T * 0.006, s * 0.55, off * 2.4);
        const g = new BufferGeometry();
        g.setAttribute('position', new Float32BufferAttribute([...p0, ...p1, ...p2, ...p0, ...p2, ...p3], 3));
        g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(12), 2));
        g.computeVertexNormals();
        kit.add(g, Array.from({ length: 6 }, (_, v) => spineSkin(chain, g.getAttribute('position').getY(v), band)), shirtMat);
      }
    }
    // the waistcoat over the shirt, its own V lower than the jacket's
    if (suit.vest) {
      const vestMat = toon(suit.vest, darker(suit.vest, 0.66, 0.02), { rim: 0.14 });
      const R = 12;
      const C = 25;
      const top = b.shoulderY - T * 0.085;
      const low = waistY - T * 0.045;
      const span = 1.5;
      const geo = gridGeometry(
        R,
        C,
        false,
        (i, j) => {
          const y = top + ((low - top) * j) / (R - 1);
          const g = 0.28 * Math.pow(Math.max(0, (y - (waistY + T * 0.035)) / (top - (waistY + T * 0.035))), 0.8) + 0.015;
          const s = i / (C - 1) < 0.5 ? -1 : 1;
          const u = Math.abs(i / (C - 1) - 0.5) * 2;
          return ring(y, s * (g + (span - g) * u), off * 2.2);
        },
        (i, j) => [i / (C - 1), j / (R - 1)],
      );
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), vestMat);
      for (let k = 0; k < 3; k++) {
        const y = waistY + T * (0.035 + k * 0.03);
        const p = ring(y, 0, off * 2.6);
        const g = new SphereGeometry(T * 0.0035, 8, 6);
        g.scale(1, 1, 0.5);
        g.translate(p[0], p[1], p[2]);
        kit.add(g, Array.from({ length: g.getAttribute('position').count }, () => spineSkin(chain, y, band)), blackMat);
      }
    }
    // the tie: a bow at the collar, or a long one down the shirt
    {
      const tieMat = toon(suit.tieColor, darker(suit.tieColor, 0.55, 0.02), { rim: 0.3 });
      const y = shirtTop - T * 0.01;
      const p = ring(y, 0, off * 2.8);
      if (suit.tie === 'bow') {
        const w = T * 0.026;
        for (const s of [-1, 1]) {
          const g = new SphereGeometry(1, 12, 8);
          const ps = g.getAttribute('position');
          for (let v = 0; v < ps.count; v++) {
            const x = ps.getX(v);
            const pinch = 0.3 + 0.7 * Math.pow(Math.abs(x * 0.5 + 0.5), 0.8);
            ps.setXYZ(v, (x * 0.5 + 0.5) * s * w, ps.getY(v) * T * 0.011 * pinch, ps.getZ(v) * T * 0.005);
          }
          g.translate(p[0], p[1], p[2]);
          g.computeVertexNormals();
          kit.add(g, Array.from({ length: ps.count }, () => spineSkin(chain, y, band)), tieMat);
        }
        const k = new SphereGeometry(T * 0.0055, 8, 6);
        k.scale(1, 1, 0.7);
        k.translate(p[0], p[1], p[2] + T * 0.002);
        kit.add(k, Array.from({ length: k.getAttribute('position').count }, () => spineSkin(chain, y, band)), tieMat);
      } else {
        const R = 10;
        const end = waistY + T * 0.01;
        const geo = gridGeometry(
          R,
          3,
          false,
          (i, j) => {
            const yy = y - T * 0.006 - ((y - end) * j) / (R - 1);
            const w = T * (0.007 + 0.009 * (j / (R - 1))) * (i - 1);
            const q = ring(yy, 0, off * 2.5 + T * 0.001);
            return [w, yy - (j === R - 1 ? T * 0.012 * (1 - Math.abs(i - 1)) : 0), q[2]];
          },
          (i, j) => [i / 2, j / (R - 1)],
        );
        const pos = geo.getAttribute('position');
        kit.add(geo, Array.from({ length: pos.count }, (_, v) => spineSkin(chain, pos.getY(v), band)), tieMat);
        const k = new SphereGeometry(T * 0.007, 8, 6);
        k.scale(1, 1.2, 0.6);
        k.translate(p[0], p[1], p[2]);
        kit.add(k, Array.from({ length: k.getAttribute('position').count }, () => spineSkin(chain, y, band)), tieMat);
      }
    }
    // the jacket: round the body from the collar to below the seat, a V at the top to its one button, open below it
    /** Half the opening at the front at a height (radians). */
    const opening = (y: number): number =>
      y >= buttonY ? 0.03 + 0.62 * Math.pow((y - buttonY) / Math.max(1e-6, jacketTop - buttonY), 0.85) : 0.03 + 0.5 * Math.pow((buttonY - y) / Math.max(1e-6, buttonY - jacketHem), 1.2);
    {
      const R = 26;
      const C = 45;
      const yAt = (j: number) => jacketTop + ((jacketHem - jacketTop) * j) / (R - 1);
      const geo = gridGeometry(
        R,
        C,
        false,
        (i, j) => {
          const y = yAt(j);
          // (up the back of the neck a little: a collar)
          const g = opening(y);
          const a = g + (i / (C - 1)) * (TAU - 2 * g);
          const back = Math.max(0, -Math.cos(a));
          const yy = j === 0 ? y + T * 0.012 * back : y;
          // the shoulders a little padded, the skirt flaring a touch
          const pad = T * 0.006 * smooth(b.shoulderY - T * 0.06, b.shoulderY, y) * Math.abs(Math.sin(a));
          const flare = T * 0.012 * smooth(b.legTop + T * 0.02, jacketHem, y);
          return ring(yy, a, off * 3.6 + pad + flare);
        },
        (i, j) => [i / (C - 1), j / (R - 1)],
      );
      const pos = geo.getAttribute('position');
      kit.add(geo, Array.from({ length: pos.count }, (_, v) => jacketSkin(pos.getX(v), pos.getY(v))), jacketMat);
      // the lapels: a band along each edge of the V, notched near the top, lying on the jacket
      for (const s of [-1, 1]) {
        const RR = 14;
        const lg = gridGeometry(
          RR,
          3,
          false,
          (i, j) => {
            const y = buttonY + ((jacketTop - T * 0.004 - buttonY) * j) / (RR - 1);
            const u = j / (RR - 1);
            const r = tableR(torso, y, 0.5) + off * 3.6;
            const notch = u > 0.68 && u < 0.76 ? 0.35 : u >= 0.76 ? 0.6 : 1;
            const w = (T * 0.05 * Math.pow(u, 0.55) * notch) / Math.max(1e-6, r);
            const g = opening(y);
            const a = s * (g + (i / 2) * w);
            return ring(y, a, off * 4.4 - (i / 2) * off * 0.3);
          },
          (i, j) => [i / 2, j / (RR - 1)],
        );
        const lp = lg.getAttribute('position');
        kit.add(lg, Array.from({ length: lp.count }, (_, v) => spineSkin(chain, lp.getY(v), band)), lapelMat);
      }
      // the button
      const bp = ring(buttonY, 0.035, off * 4.6);
      const btn = new SphereGeometry(T * 0.0045, 10, 6);
      btn.scale(1, 1, 0.45);
      btn.translate(bp[0], bp[1], bp[2]);
      kit.add(btn, Array.from({ length: btn.getAttribute('position').count }, () => spineSkin(chain, buttonY, band)), blackMat);
      // a white pocket square on the left breast (the body's left is +x)
      {
        const y = b.shoulderY - T * 0.105;
        const a = 0.62;
        const pts: number[] = [];
        for (const [da, dy, h] of [[-0.06, 0, 0.012], [0, 0, 0.016], [0.06, 0, 0.011]] as const) {
          const l = ring(y, a + da - 0.04, off * 4.2);
          const r = ring(y, a + da + 0.04, off * 4.2);
          const t = ring(y + dy + T * h, a + da, off * 4.4);
          pts.push(...l, ...r, ...t);
        }
        const g = new BufferGeometry();
        g.setAttribute('position', new Float32BufferAttribute(pts, 3));
        g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pts.length / 3) * 2), 2));
        g.computeVertexNormals();
        kit.add(g, Array.from({ length: pts.length / 3 }, () => spineSkin(chain, y, band)), shirtMat);
      }
      // the boutonnière on the left lapel: a small white rose and two leaves
      {
        const y = b.shoulderY - T * 0.065;
        const g0 = opening(y);
        const r0 = tableR(torso, y, 0.5) + off * 3.6;
        const a = g0 + (T * 0.022) / Math.max(1e-6, r0);
        const c = new Vector3(...ring(y, a, off * 6));
        const petalMat = toon('#fbf7f2', '#d7c8c0', { rim: 0.2 });
        const leafMat = toon('#4d7a48', '#2a4a2c', { rim: 0.1 });
        const p = T * 0.0075;
        const parts: [Vector3, number, MToonMaterial, [number, number, number]][] = [[c.clone(), p * 0.75, petalMat, [1, 1, 0.8]]];
        for (let k = 0; k < 5; k++) {
          const t = (k / 5) * TAU;
          parts.push([c.clone().add(new Vector3(Math.cos(t) * p * 0.7, Math.sin(t) * p * 0.7, -p * 0.2)), p * 0.65, petalMat, [1, 1, 0.55]]);
        }
        parts.push([c.clone().add(new Vector3(-p * 1.2, -p * 1.3, -p * 0.4)), p * 0.8, leafMat, [0.55, 1.4, 0.3]]);
        parts.push([c.clone().add(new Vector3(p * 0.6, -p * 1.5, -p * 0.4)), p * 0.7, leafMat, [0.55, 1.3, 0.3]]);
        for (const [at, r, mat, sc] of parts) {
          const g = new SphereGeometry(r, 9, 7);
          g.scale(...sc);
          g.translate(at.x, at.y, at.z);
          kit.add(g, Array.from({ length: g.getAttribute('position').count }, () => spineSkin(chain, y, band)), mat);
        }
      }
    }
    // sleeves over white cuffs, from the avatar's own arms
    for (const side of ['left', 'right'] as const) {
      const fore = (k: number) => along(k, `${side}LowerArm`, `${side}Hand`);
      const sleeve = copySurface(scan, kit, (k) => body(k) && (isDom(k, `${side}UpperArm`, `${side}Shoulder`) || (isDom(k, `${side}LowerArm`) && fore(k) < 0.9)), (k) => off * (isDom(k, `${side}Shoulder`) ? 2.6 : 1.8), (x, y, z) => [x + z, y]);
      if (sleeve) kit.add(sleeve.geo, sleeve.skin, jacketMat);
      const cuff = copySurface(scan, kit, (k) => body(k) && isDom(k, `${side}LowerArm`) && fore(k) > 0.72 && fore(k) < 0.99, () => off * 1.15, (x, y, z) => [x + z, y]);
      if (cuff) kit.add(cuff.geo, cuff.skin, shirtMat);
    }
    // the trousers from the avatar's own legs and seat, a crease pressed down the front of each leg; black shoes
    {
      const crease = (k: number): number => {
        const x = scan.pos[k * 3];
        const z = scan.pos[k * 3 + 2];
        const side = x > 0 ? 'left' : 'right';
        const hp = kit.at(kit.h(`${side}UpperLeg`));
        const ft = kit.at(kit.h(`${side}Foot`));
        const t = Math.max(0, Math.min(1, (hp.y - scan.pos[k * 3 + 1]) / Math.max(1e-6, hp.y - ft.y)));
        const ax = hp.x + (ft.x - hp.x) * t;
        const az = hp.z + (ft.z - hp.z) * t;
        const a = Math.atan2(x - ax, z - az);
        return T * 0.0045 * Math.max(0, 1 - Math.abs(a) / 0.28) * smooth(0, 0.15, t);
      };
      const legSet = ['leftUpperLeg', 'leftLowerLeg', 'rightUpperLeg', 'rightLowerLeg'] as const;
      const trousers = copySurface(
        scan,
        kit,
        (k) => body(k) && (isDom(k, ...legSet) || (isDom(k, 'hips') && scan.pos[k * 3 + 1] < waistY - T * 0.015)),
        (k) => off * 1.6 + (isDom(k, ...legSet) ? crease(k) : 0),
        (x, y, z) => [x + z, y],
      );
      if (trousers) kit.add(trousers.geo, trousers.skin, jacketMat);
      const shoes = copySurface(scan, kit, (k) => isDom(k, 'leftFoot', 'rightFoot', 'leftToes', 'rightToes'), () => T * 0.0025, (x, y, z) => [x + z, y]);
      if (shoes) kit.add(shoes.geo, shoes.skin, blackMat);
    }
  }

  kit.finish();
  return {
    meshes: kit.meshes,
    materials: kit.materials,
    update: (dt?: number) => {
      const d = Math.min(0.1, Math.max(0, dt ?? 1 / 60));
      for (const f of updates) f(d);
    },
    dispose: () => {
      updates.length = 0;
      for (const m of hidden) m.visible = true;
      kit.dispose();
    },
  };
}
