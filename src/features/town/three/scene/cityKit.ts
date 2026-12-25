// Buildings of Kenney's "City Kit (Commercial)" (CC0, kenney.nl) standing in for Westbay's plain blocks (2026-12-25,
// owner next to AFK City: "model nhà/landmark đều đẹp hơn"): real window frames, sills, bays, shop fronts and
// awnings. The corners go into the same buffers as every other block (towers.ts Facades), so a chunk is still one mesh in
// the town's one material and one draw call. A building is picked by how well it fits the block's ground and height,
// scaled to it, turned, and painted in one of the city's own colours; its window panes carry a number each, so at night
// the shader lights some and leaves the others dark (materials.ts addFacade, aFacade.x KIT_GLASS / KIT_WALL).

import { Color } from 'three';
import { hash2 } from './coords';
import { cityKitData, type KitData } from './cityKitStore';
import type { Facades } from './towers';
import { FLOOR, STYLE } from './towerShapes';

/** aFacade.x of a kit pane (aFacade.y: its number, 0 … 1; aFacade.z: a storey's height when the pane runs past several, each lit by itself) and of the rest of a kit building. */
export const KIT_GLASS = -2;
export const KIT_WALL = -3;

/** The kit's palette swatches (city-kit-pack.mjs prints which are used). */
const SWATCH = { wall: 39, trim: 33, roof: 35, glass: 27 } as const;

interface Kit {
  pos: Int16Array;
  idx: Uint16Array;
  nrm: Int8Array;
  ink: Uint8Array;
  models: KitData['KIT_MODELS'];
  palette: KitData['KIT_PALETTE'];
  /** For each corner: which pane of its building it belongs to (−1: not glass). */
  pane: Int16Array;
  /** … and whether that pane runs past more than one storey (1). */
  tall: Uint8Array;
}

/** A storey of the kit, in its own units. */
const KIT_STOREY = 0.4;

let made: { from: KitData; kit: Kit } | null = null;

function kit(): Kit | null {
  const d = cityKitData();
  if (!d) return null;
  if (made?.from === d) return made.kit;
  const raw = atob(d.KIT_BYTES);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const n = d.KIT_CORNERS;
  const m = d.KIT_INDICES;
  const pos = new Int16Array(bytes.buffer, 0, n * 3);
  const idx = new Uint16Array(bytes.buffer, n * 6, m);
  const nrm = new Int8Array(bytes.buffer, n * 6 + m * 2, n * 3);
  const ink = new Uint8Array(bytes.buffer, n * 9 + m * 2, n * 2);
  // panes: glass triangles that share a corner are one window
  const pane = new Int16Array(n).fill(-1);
  const tall = new Uint8Array(n);
  for (const mo of d.KIT_MODELS) {
    const up = new Map<number, number>();
    const root = (a: number): number => {
      let r = a;
      while (up.get(r) !== r) r = up.get(r) ?? r;
      return r;
    };
    const glass = (k: number) => ink[(mo.v0 + idx[k]) * 2] === SWATCH.glass;
    for (let k = mo.i0; k < mo.i0 + mo.i; k += 3) {
      if (!glass(k)) continue;
      for (let c = 0; c < 3; c++) if (!up.has(idx[k + c])) up.set(idx[k + c], idx[k + c]);
      const r = root(idx[k]);
      up.set(root(idx[k + 1]), r);
      up.set(root(idx[k + 2]), root(r));
    }
    const names = new Map<number, number>();
    for (let k = mo.i0; k < mo.i0 + mo.i; k += 3) {
      if (!glass(k)) continue;
      const r = root(idx[k]);
      if (!names.has(r)) names.set(r, names.size);
      for (let c = 0; c < 3; c++) pane[mo.v0 + idx[k + c]] = names.get(r) ?? 0;
    }
    const lo = new Array<number>(names.size).fill(Infinity);
    const hi = new Array<number>(names.size).fill(-Infinity);
    for (let v = mo.v0; v < mo.v0 + mo.v; v++) {
      const p = pane[v];
      if (p < 0) continue;
      const y = pos[v * 3 + 1] / 4096;
      lo[p] = Math.min(lo[p], y);
      hi[p] = Math.max(hi[p], y);
    }
    for (let v = mo.v0; v < mo.v0 + mo.v; v++) if (pane[v] >= 0 && hi[pane[v]] - lo[pane[v]] > KIT_STOREY * 1.25) tall[v] = 1;
  }
  made = { from: d, kit: { pos, idx, nrm, ink, models: d.KIT_MODELS, palette: d.KIT_PALETTE, pane, tall } };
  return made.kit;
}

/** Wall, trim (frames, sills, the shop floor) and roof, each from the top of its gradient to the bottom. */
const SKINS: readonly { wall: [string, string]; trim: [string, string]; roof: [string, string] }[] = [
  { wall: ['#f4eee2', '#d8cfc0'], trim: ['#c3b6a2', '#8f8371'], roof: ['#6b645e', '#4f4945'] },
  { wall: ['#ecd3a8', '#c8a87c'], trim: ['#b78f63', '#836446'], roof: ['#6e6055', '#51463e'] },
  { wall: ['#cd8361', '#a05f47'], trim: ['#eadcc6', '#bca88e'], roof: ['#66544c', '#4a3c37'] },
  { wall: ['#dfe5ea', '#b4bfca'], trim: ['#8fa3b5', '#657789'], roof: ['#596069', '#424850'] },
  { wall: ['#efc3a0', '#cc9874'], trim: ['#a9775a', '#7a543f'], roof: ['#6a5a50', '#4d413a'] },
  { wall: ['#f0ead9', '#cfc7b2'], trim: ['#7fa39a', '#57776f'], roof: ['#5b6463', '#434a4a'] },
  { wall: ['#b56a52', '#874a3a'], trim: ['#d9b48c', '#a5815d'], roof: ['#5c4c46', '#433733'] },
];
/** Some roof decks are not the skin's dark one: pale, planted, terracotta, slate (seen from the cinema above all). */
const DECKS: readonly string[] = ['#b9b2a6', '#7f9a63', '#b8674a', '#66788a', '#c9bda6'];
const DECK_SHARE = 0.55;
const GLASS: readonly [string, string] = ['#a9cbe2', '#5f8db4'];

export interface KitSpot {
  /** Its middle in the geometry's own coordinates, and the ground it may cover. */
  cx: number;
  cz: number;
  w: number;
  d: number;
  /** How tall it should be (tiles). */
  h: number;
  seed: number;
}

/** The size the kit's storeys and doors match the city's own at; and past this a lot takes two buildings, not a giant. */
const SIZE = 1.5;
const GIANT = 1.95;
const ALLEY = 0.2;
/** How much wider than deep (or the other way) a model may be drawn. */
const STRETCH = 1.32;
/** Ground left open past the walls (a side) from which the lot gets a low garden wall: a walker is stopped at the lot's edge, whatever stands on it. */
const OPEN = 0.22;
const YARD_H = 0.26;

/** The ground a kit building needs at least, or it would be a toy among the others. */
const LEAST = 1.3;

/** A paved yard to the lot's edge behind a knee-high wall with a hedge on it, a gate's width open at the front. */
function yard(fx: Facades, s: KitSpot): void {
  const [x0, x1, z0, z1] = [s.cx - s.w / 2, s.cx + s.w / 2, s.cz - s.d / 2, s.cz + s.d / 2];
  const T = 0.09;
  const stone = '#b9ad9b';
  fx.solid(x0 + T, 0, z0 + T, x1 - T, 0.045, z1 - T, '#a8a196');
  const run = (ax: number, az: number, bx: number, bz: number) => {
    fx.solid(ax, 0, az, bx, YARD_H * 0.6, bz, stone);
    fx.solid(ax + 0.012, YARD_H * 0.6, az + 0.012, bx - 0.012, YARD_H + 0.1, bz - 0.012, '#5f8a45');
  };
  run(x0, z0, x1, z0 + T);
  run(x0, z0 + T, x0 + T, z1 - T);
  run(x1 - T, z0 + T, x1, z1 - T);
  const gate = Math.min(0.5, s.w * 0.2);
  run(x0, z1 - T, s.cx - gate, z1);
  run(s.cx + gate, z1 - T, x1, z1);
}

/**
 * A kit building on this ground, about this tall. Returns its top, or 0 when the kit is not here or nothing fits (the
 * caller then builds its own block). `far`: one of the kit's plain skyline blocks, its windows the facade shader's.
 */
export function addKitBuilding(fx: Facades, s: KitSpot, far = false): number {
  const k = kit();
  if (!k || Math.min(s.w, s.d) < LEAST) return 0;
  const rnd = (i: number) => hash2(s.seed, i, 173);
  let best: { m: number; turn: number; sx: number; sy: number; sz: number } | null = null;
  let score = Infinity;
  k.models.forEach((mo, m) => {
    if (mo.name.startsWith('low-') !== far) return;
    const mx = mo.hi[0] - mo.lo[0];
    const my = mo.hi[1] - mo.lo[1];
    const mz = mo.hi[2] - mo.lo[2];
    for (const turned of [0, 1]) {
      const fx0 = (turned ? s.d : s.w) / mx;
      const fz0 = (turned ? s.w : s.d) / mz;
      const even = Math.min(fx0, fz0);
      const sx = Math.min(fx0, even * STRETCH);
      const sz = Math.min(fz0, even * STRETCH);
      const want = s.h / my;
      const sy = Math.min(even * (far ? 1.6 : 1.3), Math.max(even * (far ? 0.4 : 0.82), want));
      const v = 1.6 * Math.abs(Math.log(want / sy)) + 0.5 * Math.abs(Math.log(sy / even)) + 1.8 * (1 - (sx * mx * sz * mz) / (s.w * s.d)) + (far ? 0 : 0.9 * Math.abs(Math.log(even / SIZE))) + 0.42 * rnd(m * 2 + turned);
      if (v < score) {
        score = v;
        best = { m, turn: turned + (rnd(90) < 0.5 ? 2 : 0), sx, sy, sz };
      }
    }
  });
  if (!best) return 0;
  const { m, turn, sx, sy, sz } = best as { m: number; turn: number; sx: number; sy: number; sz: number };
  // a wide low lot: two houses side by side at their right size
  const wide = Math.max(s.w, s.d);
  const size = k.models[m];
  const spanX = (turn % 2 ? size.hi[2] - size.lo[2] : size.hi[0] - size.lo[0]) * (turn % 2 ? sz : sx);
  const spanZ = (turn % 2 ? size.hi[0] - size.lo[0] : size.hi[2] - size.lo[2]) * (turn % 2 ? sx : sz);
  const open = s.w >= s.d ? s.w - spanX : s.d - spanZ;
  if (!far && (Math.min(sx, sz) > GIANT || open > 2 * OPEN + 0.5) && (wide - ALLEY) / 2 >= LEAST) {
    const half = (wide - ALLEY) / 2;
    const off = (half + ALLEY) / 2;
    const alongX = s.w >= s.d;
    const one = { ...s, w: alongX ? half : s.w, d: alongX ? s.d : half };
    const a = addKitBuilding(fx, { ...one, cx: s.cx - (alongX ? off : 0), cz: s.cz - (alongX ? 0 : off), h: s.h * (0.8 + 0.3 * rnd(95)), seed: s.seed * 2 + 100003 });
    const b = addKitBuilding(fx, { ...one, cx: s.cx + (alongX ? off : 0), cz: s.cz + (alongX ? 0 : off), h: s.h * (0.8 + 0.3 * rnd(96)), seed: s.seed * 2 + 100004 });
    return Math.max(a, b);
  }
  if (!far && (s.w - spanX > 2 * OPEN || s.d - spanZ > 2 * OPEN)) yard(fx, s);
  const mo = size;
  const ox = (mo.lo[0] + mo.hi[0]) / 2;
  const oz = (mo.lo[2] + mo.hi[2]) / 2;
  const co = [1, 0, -1, 0][turn];
  const si = [0, 1, 0, -1][turn];
  // the paint: the kit's own swatches, but the walls, the trim and the roof in one of the city's skins
  const skin = SKINS[Math.floor(rnd(91) * SKINS.length) % SKINS.length];
  const tone = (rnd(92) - 0.5) * 0.06;
  const deck = rnd(94) < DECK_SHARE ? new Color(DECKS[Math.floor(rnd(97) * DECKS.length) % DECKS.length]) : null;
  const paint = new Map<number, readonly [Color, Color]>();
  const inkOf = (cell: number): readonly [Color, Color] => {
    let p = paint.get(cell);
    if (!p) {
      const q = cell === SWATCH.wall ? skin.wall : cell === SWATCH.trim ? skin.trim : cell === SWATCH.roof ? skin.roof : cell === SWATCH.glass ? GLASS : k.palette[cell];
      p = [new Color(q[0]), new Color(q[1])];
      if (cell === SWATCH.wall) for (const c of p) c.offsetHSL(0, 0, tone);
      paint.set(cell, p);
    }
    return p;
  };
  const len = Math.max((mo.hi[0] - mo.lo[0]) * sx, (mo.hi[2] - mo.lo[2]) * sz);
  // its corners are shared by its triangles (a third of the memory); whatever stood in the buffers before is spelled out
  fx.spell();
  const base = fx.pos.length / 3 - mo.v0;
  for (let i = mo.i0; i < mo.i0 + mo.i; i++) fx.idx.push(base + mo.v0 + k.idx[i]);
  for (let v = mo.v0; v < mo.v0 + mo.v; v++) {
    const x = (k.pos[v * 3] / 4096 - ox) * sx;
    const y = (k.pos[v * 3 + 1] / 4096) * sy;
    const z = (k.pos[v * 3 + 2] / 4096 - oz) * sz;
    fx.pos.push(s.cx + x * co + z * si, y, s.cz - x * si + z * co);
    let nx = k.nrm[v * 3] / sx;
    let ny = k.nrm[v * 3 + 1] / sy;
    let nz = k.nrm[v * 3 + 2] / sz;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    fx.nrm.push(nx * co + nz * si, ny, -nx * si + nz * co);
    const cell = k.ink[v * 2];
    const [a, b] = deck && cell === SWATCH.roof && ny > 0.9 ? [deck, deck] : inkOf(cell);
    const t = k.ink[v * 2 + 1] / 255;
    fx.col.push(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
    if (far && Math.abs(ny) < 0.1) {
      fx.fac.push(FLOOR, 0.6, 0.5, STYLE.punched + rnd(93) * 0.99);
      fx.fu.push(Math.abs(nx) > Math.abs(nz) ? z + len / 2 : x + len / 2, len);
    } else {
      const g = k.pane[v];
      fx.fac.push(g >= 0 ? KIT_GLASS : KIT_WALL, g >= 0 ? hash2(s.seed, g, 177) : 0, k.tall[v] ? KIT_STOREY * sy : 0, 0);
      fx.fu.push(0, 0);
    }
  }
  fx.spelled = fx.pos.length / 3;
  return (mo.hi[1] - mo.lo[1]) * sy;
}
