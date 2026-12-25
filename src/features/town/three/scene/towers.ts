// Westbay's towers (owner, 2026-12-10: AFK City's skyline, "tháp cao, nhiều kiểu"): the tall blocks of the city's far
// edges drawn as a few plain boxes (a podium, a shaft with setbacks, a lit crown, an aerial), 80 triangles a tower.
// The windows are not geometry: the vertices carry what the facade shader needs (materials.ts addFacade: the floor
// height, the width of a bay, how much of a bay is glass, the style; and how far along its face a vertex is), and the
// shader draws a grid of windows per face, each lit or dark at night by a number of its own. So a 28-storey tower
// costs what a chest of drawers does.
//
// Pure geometry: no three.js scene here, tested in towers.test.ts.

import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { addKitBuilding } from './cityKit';
import { hash2 } from './coords';
import { unflush } from './flushFaces';
import { Merge, shapes } from './merge';
import { addShape, FLOOR, SHAPES, STYLE, type Look } from './towerShapes';

export { FLOOR, STYLE };

/** One tower to build: its tiles' rectangle, storeys, look (0 stone, 1 blue glass, 2 brick, 3 bronze glass) and a seed. */
export interface TowerSpec {
  x0: number;
  y0: number;
  w: number;
  d: number;
  h: number;
  v: number;
  seed: number;
}

/** From this many storeys a city block is drawn as a tower (props3d.ts buildScenery). */
export const TOWER_MIN = 10;

// AFK skyline palette (owner shot 2026-12-11): silver glass, blue glass, copper curtain, one stone punched
const LOOKS: readonly Look[] = [
  { wall: '#b8c4d0', crown: '#9aa8b4', fill: 0.93, style: STYLE.curtain, bay: 0.46 },
  { wall: '#3e4e5c', crown: '#5a6a78', fill: 0.95, style: STYLE.curtain, bay: 0.44 },
  { wall: '#8c5640', crown: '#a86848', fill: 0.92, style: STYLE.curtain, bay: 0.46 },
  { wall: '#d6cbb4', crown: '#9d9283', fill: 0.52, style: STYLE.punched, bay: 0.6 },
];

const c = new Color();

/** aFacade.x of an accent light (Facades.accent): the facade shader lights it at night in its own colour. */
export const ACCENT = -1;

/** Plain boxes with a facade: the raw buffers (positions, normals, colours, the facade's two attributes). */
export class Facades {
  readonly pos: number[] = [];
  readonly nrm: number[] = [];
  readonly col: number[] = [];
  readonly fac: number[] = [];
  readonly fu: number[] = [];
  /** The corners of each triangle, once a City Kit building (whose triangles share corners) is in it; empty: every three in turn. */
  readonly idx: number[] = [];

  /** The corners so far are three to a triangle: say so in `idx`, before (or after) corners that are shared. */
  spell(): void {
    const to = this.pos.length / 3;
    if (to > this.spelled) this.loose.push([this.spelled, to]);
    for (let i = this.spelled; i < to; i++) this.idx.push(i);
    this.spelled = to;
  }

  /** Where the corners that `idx` does not name yet begin, and the stretches of corners that are three to a triangle. */
  spelled = 0;
  private readonly loose: [number, number][] = [];

  get triangles(): number {
    return this.idx.length ? (this.idx.length + this.pos.length / 3 - this.spelled) / 3 : this.pos.length / 9;
  }

  private face(a: readonly number[], b: readonly number[], top: number, n: readonly number[], len: number, col: Color, fac: readonly number[]): void {
    // a → b the bottom edge (u runs 0 … len along it), `top` the height of the top edge; wound to face along n
    const D = [a[0], top, a[2]];
    const E = [b[0], top, b[2]];
    const ux = b[0] - a[0];
    const uz = b[2] - a[2];
    const wy = top - a[1];
    // (B − A) × (E − A) = (u, 0, u) × (u, wy, u): its dot with n says which way round the triangle faces
    const crossX = -uz * wy;
    const crossY = uz * ux - ux * uz;
    const crossZ = ux * wy;
    const flip = crossX * n[0] + crossY * n[1] + crossZ * n[2] < 0;
    const tris: [readonly number[], number][] = flip
      ? [[a, 0], [E, len], [b, len], [a, 0], [D, 0], [E, len]]
      : [[a, 0], [b, len], [E, len], [a, 0], [E, len], [D, 0]];
    for (const [p, u] of tris) {
      this.pos.push(p[0], p[1], p[2]);
      this.nrm.push(n[0], n[1], n[2]);
      this.col.push(col.r, col.g, col.b);
      this.fac.push(fac[0], fac[1], fac[2], fac[3]);
      this.fu.push(u, len);
    }
  }

  /**
   * A box from (x0, y0, z0) to (x1, y1, z1): four walls with a facade (`facade`: its floor height, bay width, glass
   * fraction, style and seed; null = a plain box), and a roof with none.
   */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, wall: string, roof: string, facade: { style: number; seed: number; fill: number; bay: number; floorH?: number } | null): void {
    const w = c.set(wall).clone();
    const r = c.set(roof).clone();
    const fac = facade ? [facade.floorH ?? FLOOR, facade.bay, facade.fill, facade.style + Math.min(0.99, Math.max(0, facade.seed))] : [0, 0, 0, 0];
    // +x, -x, +z, -z (each wall's u runs along its own length; a plain box has no facade, so u is not read)
    this.face([x1, y0, z0], [x1, y0, z1], y1, [1, 0, 0], z1 - z0, w, fac);
    this.face([x0, y0, z1], [x0, y0, z0], y1, [-1, 0, 0], z1 - z0, w, fac);
    this.face([x1, y0, z1], [x0, y0, z1], y1, [0, 0, 1], x1 - x0, w, fac);
    this.face([x0, y0, z0], [x1, y0, z0], y1, [0, 0, -1], x1 - x0, w, fac);
    // the roof: flat, no windows (aFacade 0)
    const t = [
      [x0, y1, z0], [x0, y1, z1], [x1, y1, z1],
      [x0, y1, z0], [x1, y1, z1], [x1, y1, z0],
    ];
    for (const q of t) {
      this.pos.push(q[0], q[1], q[2]);
      this.nrm.push(0, 1, 0);
      this.col.push(r.r, r.g, r.b);
      this.fac.push(0, 0, 0, 0);
      this.fu.push(0, 0);
    }
  }

  /** A plain box (no facade): machinery on a roof, a cap. */
  solid(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, colour: string): void {
    this.box(x0, y0, z0, x1, y1, z1, colour, colour, null);
  }

  /**
   * An accent light: a box in `colour` that glows that colour at night (the facade shader reads aFacade.x = -1), so a
   * lit edge or band costs no mesh and no draw call of its own.
   */
  accent(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, colour: string): void {
    const from = this.fac.length;
    this.box(x0, y0, z0, x1, y1, z1, colour, colour, null);
    for (let i = from; i < this.fac.length; i += 4) this.fac[i] = ACCENT;
  }

  /** One flat-coloured triangle (no facade), wound to face along n whichever way round its corners were given. */
  tri(a: readonly number[], b: readonly number[], d: readonly number[], n: readonly number[], col: Color): void {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = d[0] - a[0];
    const vy = d[1] - a[1];
    const vz = d[2] - a[2];
    const flip = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0;
    for (const q of flip ? [a, d, b] : [a, b, d]) {
      this.pos.push(q[0], q[1], q[2]);
      this.nrm.push(n[0], n[1], n[2]);
      this.col.push(col.r, col.g, col.b);
      this.fac.push(0, 0, 0, 0);
      this.fu.push(0, 0);
    }
  }

  /** An upright prism of `sides` flat sides (a water tank, a flue): its axis at (cx, cz), from y0 up `h`, radius r, a flat top. */
  prism(cx: number, y0: number, cz: number, r: number, h: number, sides: number, colour: string): void {
    const col = c.set(colour).clone();
    const y1 = y0 + h;
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const p0 = [cx + Math.cos(a0) * r, cz + Math.sin(a0) * r];
      const p1 = [cx + Math.cos(a1) * r, cz + Math.sin(a1) * r];
      const m = (a0 + a1) / 2;
      const n = [Math.cos(m), 0, Math.sin(m)];
      this.tri([p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], n, col);
      this.tri([p0[0], y0, p0[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]], n, col);
      this.tri([cx, y1, cz], [p0[0], y1, p0[1]], [p1[0], y1, p1[1]], [0, 1, 0], col);
    }
  }

  build(): BufferGeometry | null {
    if (this.pos.length === 0) return null;
    // faces built flush on one another (a ledge on a tier, a body on its podium) lifted a hair apart: flush, they
    // flickered between each other as the camera moved (flushFaces.ts)
    // (only the city's own boxes: a kit building's corners are shared, not three to a triangle)
    const pos = Float32Array.from(this.pos);
    if (this.idx.length) {
      this.spell();
      for (const [a, b] of this.loose) unflush(pos.subarray(a * 3, b * 3));
    } else unflush(pos);
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.col, 3));
    g.setAttribute('aFacade', new Float32BufferAttribute(this.fac, 4));
    g.setAttribute('aFaceU', new Float32BufferAttribute(this.fu, 2));
    if (this.idx.length) g.setIndex(this.idx);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

/** A tower's walls stand this far in from the edge of its tiles (the colliders' BLOCK_INSET, core/town/colliders.ts). */
const INSET = 0.12;

/**
 * One tower, its middle at (`cx`, `cz`) in the geometry's own coordinates (the caller moves the tiles' rectangle there).
 * Returns its top. `fx` takes the boxes; `lights` the glowing things (a crown's ring, an aerial's beacon).
 */
export function addTower(fx: Facades, lights: Merge, t: TowerSpec, cx: number, cz: number): number {
  const vv = Math.max(0, Math.round(t.v));
  const look = LOOKS[vv % LOOKS.length];
  // the silhouette: 0 the stepped box, 1 … SHAPES − 1 the landmarks of towerShapes.ts (v = look + 4 × silhouette)
  const silhouette = Math.floor(vv / LOOKS.length) % SHAPES;
  const h = Math.max(TOWER_MIN, Math.round(t.h));
  const hw = t.w / 2 - INSET;
  const hd = t.d / 2 - INSET;
  const shape = Math.floor(hash2(t.seed, 3, 17) * 3);
  const podium = h >= 14 ? 3 : 2;
  const crown = 2;
  const shaftFloors = h - podium - crown;
  // podium: glass towers keep a matching base (dark shop box under a glass egg = "bullet floating")
  const podWall = look.style === STYLE.curtain ? look.wall : '#7f776a';
  const podRoof = look.style === STYLE.curtain ? look.crown : '#5f5a52';
  fx.box(cx - hw, 0, cz - hd, cx + hw, podium * FLOOR, cz + hd, podWall, podRoof, { style: STYLE.shops, seed: hash2(t.seed, 1, 17), fill: 0.78, bay: 0.7 });
  if (silhouette > 0 && h >= 14) return addShape(silhouette, { fx, lights, look, cx, cz, hw, hd, h, podium, seed: t.seed });
  // shaft: AFK-style staggered slabs (setback + lateral offset), not one flat box
  const room = Math.min(hw, hd);
  const steps = h >= 16 && room >= 1.05 && shape !== 0 ? 3 : h >= 14 && room >= 1.0 ? 2 : 1;
  let y = podium;
  let inset = 0.22;
  const parts = steps === 3 ? [0.48, 0.32, 0.2] : steps === 2 ? [0.62, 0.38] : [1];
  const stagger = hash2(t.seed, 4, 17) < 0.5 ? 1 : -1;
  let topInset = inset;
  let lastCx = cx;
  let lastCz = cz;
  parts.forEach((share, k) => {
    const floors = k === parts.length - 1 ? shaftFloors - (y - podium) : Math.max(2, Math.round(shaftFloors * share));
    const ix = Math.min(hw - 0.35, inset);
    const iz = Math.min(hd - 0.35, inset);
    // copper AFK tower: each tier slides a hair so the silhouette reads as stacked slabs
    const ox = steps > 1 ? stagger * k * Math.min(0.28, room * 0.12) : 0;
    const oz = steps > 1 ? (k % 2 === 0 ? 1 : -1) * Math.min(0.18, room * 0.08) : 0;
    lastCx = cx + ox;
    lastCz = cz + oz;
    fx.box(lastCx - hw + ix, y * FLOOR, lastCz - hd + iz, lastCx + hw - ix, (y + floors) * FLOOR, lastCz + hd - iz, look.wall, look.crown, { style: look.style, seed: hash2(t.seed, 2 + k, 17), fill: look.fill, bay: look.bay });
    // ledge at each setback (reads when zoomed — AFK roofs have depth)
    if (k > 0) {
      const ly = y * FLOOR;
      fx.solid(lastCx - hw + ix - 0.06, ly - 0.05, lastCz - hd + iz - 0.06, lastCx + hw - ix + 0.06, ly + 0.04, lastCz + hd - iz + 0.06, look.crown);
    }
    topInset = Math.max(ix, iz);
    y += floors;
    inset += 0.32;
  });
  const ci = Math.min(Math.min(hw, hd) - 0.3, topInset + 0.18);
  fx.box(lastCx - hw + ci, y * FLOOR, lastCz - hd + ci, lastCx + hw - ci, (y + crown) * FLOOR, lastCz + hd - ci, look.crown, look.crown, { style: STYLE.crown, seed: hash2(t.seed, 9, 17), fill: 0.78, bay: 0.44 });
  const top = (y + crown) * FLOOR;
  fx.solid(lastCx - hw + ci - 0.05, top, lastCz - hd + ci - 0.05, lastCx + hw - ci + 0.05, top + 0.07, lastCz + hd - ci + 0.05, '#9a9ea6');
  lights.add(shapes.box(hw * 2 - ci * 2 + 0.1, 0.05, hd * 2 - ci * 2 + 0.1, 0.012, 1), '#ffd9a0', { x: lastCx, y: top - 0.03, z: lastCz }, { ao: false });
  // roof plant + helipad on tall ones (AFK cluster roofs)
  const mw = Math.max(0.45, (hw - ci) * 0.7);
  const md = Math.max(0.4, (hd - ci) * 0.6);
  if (h >= 18) {
    const pad = Math.max(0.35, Math.min(0.7, Math.min(hw, hd) - ci - 0.05));
    fx.solid(lastCx - pad, top + 0.07, lastCz - pad, lastCx + pad, top + 0.1, lastCz + pad, '#2f8a3e');
    fx.solid(lastCx - pad * 0.55, top + 0.1, lastCz - pad * 0.12, lastCx - pad * 0.32, top + 0.12, lastCz + pad * 0.12, '#eef5ee');
    fx.solid(lastCx + pad * 0.32, top + 0.1, lastCz - pad * 0.12, lastCx + pad * 0.55, top + 0.12, lastCz + pad * 0.12, '#eef5ee');
    fx.solid(lastCx - pad * 0.55, top + 0.1, lastCz - pad * 0.08, lastCx + pad * 0.55, top + 0.12, lastCz + pad * 0.08, '#eef5ee');
  } else {
    fx.solid(lastCx - mw * 0.5, top + 0.07, lastCz - md * 0.25, lastCx + mw * 0.5, top + 0.55, lastCz + md * 0.55, '#80858c');
    fx.solid(lastCx - mw * 0.22, top + 0.55, lastCz - md * 0.05, lastCx + mw * 0.05, top + 0.78, lastCz + md * 0.35, '#9aa3ab');
  }
  if (h >= 16) {
    const ah = 1.4 + h * 0.07;
    const ax = lastCx + (h >= 18 ? padShift(hw, ci) : 0);
    const az = lastCz + (h >= 18 ? padShift(hd, ci) : 0);
    fx.solid(ax - 0.045, top + 0.1, az - 0.045, ax + 0.045, top + 0.1 + ah, az + 0.045, '#b9bdc4');
    lights.add(shapes.sphere(0.1, 8, 6), '#ff6a5a', { x: ax, y: top + 0.15 + ah, z: az }, { ao: false });
    return top + 0.15 + ah;
  }
  return top + 0.85;
}

function padShift(half: number, ci: number): number {
  return Math.max(0.35, half - ci - 0.25);
}

/** Towers grouped for the scene: one model for a chunk of them, built round the chunk's middle. */
export function buildTowerChunk(list: readonly TowerSpec[]): { body: BufferGeometry | null; bulbs: BufferGeometry | null; x: number; z: number; hx: number; hz: number; top: number } {
  const bx0 = Math.min(...list.map((t) => t.x0));
  const by0 = Math.min(...list.map((t) => t.y0));
  const bx1 = Math.max(...list.map((t) => t.x0 + t.w));
  const by1 = Math.max(...list.map((t) => t.y0 + t.d));
  const cx = (bx0 + bx1) / 2;
  const cz = (by0 + by1) / 2;
  const fx = new Facades();
  const lights = new Merge();
  let top = 0;
  for (const t of list) {
    const mx = t.x0 + t.w / 2;
    const my = t.y0 + t.d / 2;
    // the plain towers (no silhouette of their own) are the City Kit's skyscrapers (cityKit.ts)
    const plain = t.v < LOOKS.length || t.h < 14;
    const kit = plain ? addKitBuilding(fx, { cx: mx - cx, cz: my - cz, w: t.w - 0.5, d: t.d - 0.5, h: t.h * FLOOR, seed: t.seed }) : 0;
    top = Math.max(top, kit || addTower(fx, lights, t, mx - cx, my - cz));
  }
  return { body: fx.build(), bulbs: lights.build(), x: cx, z: cz, hx: (bx1 - bx0) / 2, hz: (by1 - by0) / 2, top };
}
