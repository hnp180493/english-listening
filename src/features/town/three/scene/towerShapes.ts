// Westbay's towers, one silhouette each (owner, 2026-12-10: "toà nhà cứ style trùng nhau, không mang tính biểu tượng",
// next to pictures of AFK City: a gherkin with a lattice, a twisted stack, a stepped art-deco spire, a pair of curved
// sails, twin towers with a bridge, a tapering mast, a tower with a halo). The shapes of well known skylines, drawn here
// from nothing but rings: a "loft" stands a ring of points at each height and skins the space between them, so a
// bulging, leaning or twisting tower is a few hundred triangles; the windows are still the facade shader's (materials.ts
// addFacade), not geometry.
//
// Pure geometry, tested in towers.test.ts.

import { Color, ShapeUtils, Vector2 } from 'three';
import { shapes, type Merge } from './merge';
import type { Facades } from './towers';

/** A storey of a tower is this high (the shader's floor grid; every height here is a whole number of them). */
export const FLOOR = 0.62;
/** The facade styles the shader knows (materials.ts FACADE): the whole part of aFacade.w. */
export const STYLE = { punched: 0, curtain: 1, crown: 2, shops: 3, diagrid: 4 } as const;

/** How many silhouettes there are (the `v` of a tower is look + 4 × silhouette: cityWorld.ts). */
export const SHAPES = 13;

export interface Look {
  wall: string;
  crown: string;
  fill: number;
  style: number;
  bay: number;
}

export interface FacadeSpec {
  style: number;
  seed: number;
  fill: number;
  bay: number;
}

/** A closed outline, as (x, z) points in order. */
export type Ring = readonly (readonly [number, number])[];

export const circle = (n: number, cx: number, cz: number, r: number, rot = 0): Ring =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos(rot + (i / n) * Math.PI * 2) * r, cz + Math.sin(rot + (i / n) * Math.PI * 2) * r] as const);

export const rect = (cx: number, cz: number, hw: number, hd: number, rot = 0): Ring => {
  const co = Math.cos(rot);
  const si = Math.sin(rot);
  return ([[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]] as const).map(([x, z]) => [cx + x * co - z * si, cz + x * si + z * co] as const);
};

const col = new Color();

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

const area = (r: Ring): number => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i];
    const q = r[(i + 1) % r.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a;
};

/**
 * Skin a stack of rings (every ring the same number of points, `ys[j]` the height of ring j) with a facade, and close
 * the top with a roof when `roof` is given. `smooth`: the normals blend round the curve (a gherkin); otherwise each
 * quad is flat (a twisted block).
 */
export function loft(fx: Facades, ys: readonly number[], rings: readonly Ring[], wall: string, roof: string | null, f: FacadeSpec, smooth: boolean): void {
  const k = ys.length;
  const n = rings[0].length;
  if (k < 2 || n < 3) return;
  let L = 0;
  for (const r of rings) {
    let p = 0;
    for (let i = 0; i < n; i++) p += Math.hypot(r[(i + 1) % n][0] - r[i][0], r[(i + 1) % n][1] - r[i][1]);
    L = Math.max(L, p);
  }
  const ccw = area(rings[0]) > 0;
  const w = col.set(wall).clone();
  const fac = [FLOOR, f.bay, f.fill, f.style + Math.min(0.99, Math.max(0, f.seed))];
  const P = (j: number, i: number): V3 => {
    const q = rings[j][((i % n) + n) % n];
    return [q[0], ys[j], q[1]];
  };
  // which way is out, from the way round the outline goes
  const outward = (tu: V3): V3 => (ccw ? [tu[2], 0, -tu[0]] : [-tu[2], 0, tu[0]]);
  const faceN = (nn: V3, tu: V3): V3 => (dot(nn, outward(tu)) < 0 ? [-nn[0], -nn[1], -nn[2]] : nn);
  const vertexN = (j: number, i: number): V3 => {
    const tu = sub(P(j, i + 1), P(j, i - 1));
    const tv = sub(P(Math.min(k - 1, j + 1), i), P(Math.max(0, j - 1), i));
    return faceN(unit(cross(tu, tv)), tu);
  };
  const push = (p: V3, nn: V3, u: number) => {
    fx.pos.push(p[0], p[1], p[2]);
    fx.nrm.push(nn[0], nn[1], nn[2]);
    fx.col.push(w.r, w.g, w.b);
    fx.fac.push(fac[0], fac[1], fac[2], fac[3]);
    fx.fu.push(u, L);
  };
  for (let j = 0; j < k - 1; j++) {
    for (let i = 0; i < n; i++) {
      const A = P(j, i);
      const B = P(j, i + 1);
      const C = P(j + 1, i + 1);
      const D = P(j + 1, i);
      const flat = faceN(unit(cross(sub(B, A), sub(D, A))), sub(B, A));
      const nA = smooth ? vertexN(j, i) : flat;
      const nB = smooth ? vertexN(j, i + 1) : flat;
      const nC = smooth ? vertexN(j + 1, i + 1) : flat;
      const nD = smooth ? vertexN(j + 1, i) : flat;
      const uA = (i / n) * L;
      const uB = ((i + 1) / n) * L;
      // the triangle (A, B, C) is wound to face the way `flat` points, or swapped
      const front = dot(cross(sub(B, A), sub(C, A)), flat) > 0;
      const tris: [V3, V3, number][][] = front
        ? [[[A, nA, uA], [B, nB, uB], [C, nC, uB]], [[A, nA, uA], [C, nC, uB], [D, nD, uA]]]
        : [[[A, nA, uA], [C, nC, uB], [B, nB, uB]], [[A, nA, uA], [D, nD, uA], [C, nC, uB]]];
      for (const t of tris) for (const [p, nn, u] of t) push(p, nn, u);
    }
  }
  if (roof) {
    const r = col.set(roof).clone();
    // ear-clipped, not a fan from the middle: a sail's or a flatiron's top is not convex, and a fan's triangles there lay
    // over one another and flickered (owner 2026-12-12, "nhiều chỗ vẫn giật")
    const ring = rings[k - 1];
    const y = ys[k - 1];
    for (const [i0, i1, i2] of ShapeUtils.triangulateShape(ring.map((q) => new Vector2(q[0], q[1])), [])) {
      const a = ring[i0];
      const b = ring[i1];
      const c = ring[i2];
      // wound to face up (+y): (b − a) × (c − a) has a positive y
      const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
      const pts: [number, number][] = up ? [[a[0], a[1]], [b[0], b[1]], [c[0], c[1]]] : [[a[0], a[1]], [c[0], c[1]], [b[0], b[1]]];
      for (const [x, z] of pts) {
        fx.pos.push(x, y, z);
        fx.nrm.push(0, 1, 0);
        fx.col.push(r.r, r.g, r.b);
        fx.fac.push(0, 0, 0, 0);
        fx.fu.push(0, 0);
      }
    }
  }
}

/** Everything a silhouette needs to know about the tower it builds. */
export interface ShapeCtx {
  fx: Facades;
  lights: Merge;
  look: Look;
  /** the tower's middle, half sizes (the walls' edge), storeys in all, storeys of its podium (built by the caller) */
  cx: number;
  cz: number;
  hw: number;
  hd: number;
  h: number;
  podium: number;
  seed: number;
}

const spec = (s: ShapeCtx, style: number, tag: number, fill = s.look.fill, bay = s.look.bay): FacadeSpec => ({ style, seed: (((s.seed * 7 + tag * 13) % 97) / 97) * 0.99, fill, bay });

/** A lit crown for the top of a stack of rings: the last `floors` storeys of a loft, drawn in the crown style. */
function crownTop(s: ShapeCtx, ys: number[], rings: Ring[], from: number, wall: string, smooth: boolean, tag: number): void {
  loft(s.fx, ys.slice(from), rings.slice(from), wall, wall, spec(s, STYLE.crown, tag, 0.74, 0.46), smooth);
}

/** A beacon on a mast: a thin box and a red light. Returns the top of it. */
function mast(s: ShapeCtx, y: number, len: number, x = s.cx, z = s.cz): number {
  s.fx.solid(x - 0.03, y, z - 0.03, x + 0.03, y + len, z + 0.03, '#b9bdc4');
  s.lights.add(shapes.sphere(0.07, 8, 6), '#ff6a5a', { x, y: y + len + 0.03, z }, { ao: false });
  return y + len + 0.1;
}

/** Heights of m + 1 rings from y0 up `floors` storeys. */
const heights = (y0: number, floors: number, m: number): number[] => Array.from({ length: m + 1 }, (_, i) => y0 + (floors * FLOOR * i) / m);

/** The "gherkin": a glass egg on a lattice, widest about two fifths up, ending in a lit point. */
function gherkin(s: ShapeCtx): number {
  const R = Math.min(s.hw, s.hd) * 0.96;
  const floors = s.h - s.podium;
  const m = Math.max(8, Math.round(floors / 1.6));
  const y0 = s.podium * FLOOR;
  const ys = heights(y0, floors, m);
  // fat foot on the podium (was 0.62 → floated like a bullet on a dark box; owner 2026-12-11)
  const prof = (t: number) => (t <= 0.38 ? 0.88 + 0.12 * Math.sqrt(Math.max(0, 1 - ((0.38 - t) / 0.38) ** 2)) : Math.max(0.06, Math.sqrt(Math.max(0, 1 - ((t - 0.38) / 0.62) ** 2))));
  const rings = ys.map((_, i) => circle(16, s.cx, s.cz, R * prof(i / m)));
  const cut = Math.max(1, Math.min(m - 1, Math.round(m * (1 - 3 / floors))));
  // dark glass + diagrid (AFK night gherkin the owner envied 2026-12-11)
  const glass = s.look.style === STYLE.curtain ? s.look.wall : '#3a4a58';
  loft(s.fx, ys.slice(0, cut + 1), rings.slice(0, cut + 1), glass, null, spec(s, STYLE.diagrid, 1, 0.92, 0.46), true);
  crownTop(s, ys, rings, cut, '#e8c878', true, 2);
  // spiral amber bands (the AFK "nhìn mà ham" glow ribbons)
  const H = floors * FLOOR;
  for (let b = 0; b < 4; b++) {
    const tMid = 0.18 + (b / 4) * 0.62;
    for (let i = 0; i < 14; i++) {
      const u = i / 14;
      const t = tMid + (u - 0.5) * 0.1;
      const a = b * 1.1 + u * Math.PI * 2 + tMid * 4.2 + s.seed;
      const r = R * prof(Math.min(0.98, Math.max(0.02, t))) * 1.03;
      const y = y0 + H * t;
      s.lights.add(shapes.box(0.1, 0.42, 0.07, 0.02, 1), '#ffb84a', { x: s.cx + Math.cos(a) * r, y, z: s.cz + Math.sin(a) * r, ry: -a }, { ao: false });
    }
  }
  const top = ys[m];
  // gold tip beacon
  s.fx.solid(s.cx - 0.12, top - 0.05, s.cz - 0.12, s.cx + 0.12, top + 0.55, s.cz + 0.12, '#f0d080');
  s.lights.add(shapes.sphere(0.18, 10, 8), '#ffe08a', { x: s.cx, y: top + 0.7, z: s.cz }, { ao: false });
  return mast(s, top + 0.75, 0.4);
}

/** A block whose floors turn, one over the next, and narrow a little as they go. */
function twist(s: ShapeCtx): number {
  const floors = s.h - s.podium - 2;
  const m = Math.max(6, Math.round(floors / 1.5));
  const y0 = s.podium * FLOOR;
  const ys = heights(y0, floors + 2, m + 2);
  const dir = s.seed % 2 === 0 ? 1 : -1;
  const turn = 1.35 * dir;
  const rings = ys.map((_, i) => {
    const t = Math.min(1, i / (m + 2));
    const k = 0.9 - 0.3 * t;
    return rect(s.cx, s.cz, s.hw * k, s.hd * k, turn * t);
  });
  loft(s.fx, ys.slice(0, m + 1), rings.slice(0, m + 1), s.look.wall, null, spec(s, STYLE.curtain, 3, 0.9, 0.5), false);
  crownTop(s, ys, rings, m, s.look.crown, false, 4);
  return mast(s, ys[m + 2] + 0.05, 0.9);
}

/** Stepped back four times, a lit crown, a pyramid and a long spire: the shape of the 1930s. */
function deco(s: ShapeCtx): number {
  const floors = s.h - s.podium - 2;
  const share = [0.42, 0.24, 0.2, 0.14];
  const size = [0.94, 0.76, 0.58, 0.4];
  let y = s.podium;
  share.forEach((sh, k) => {
    const fl = k === share.length - 1 ? floors - (y - s.podium) : Math.max(2, Math.round(floors * sh));
    const ix = s.hw * size[k];
    const iz = s.hd * size[k];
    s.fx.box(s.cx - ix, y * FLOOR, s.cz - iz, s.cx + ix, (y + fl) * FLOOR, s.cz + iz, s.look.wall, s.look.crown, { style: STYLE.punched, seed: spec(s, 0, 5 + k).seed, fill: 0.46, bay: 0.6 });
    // a ledge where it steps back
    s.fx.solid(s.cx - ix - 0.05, (y + fl) * FLOOR - 0.04, s.cz - iz - 0.05, s.cx + ix + 0.05, (y + fl) * FLOOR + 0.03, s.cz + iz + 0.05, '#b9ad94');
    y += fl;
  });
  const ci = 0.3;
  const cw = s.hw * ci;
  const cd = s.hd * ci;
  s.fx.box(s.cx - cw, y * FLOOR, s.cz - cd, s.cx + cw, (y + 2) * FLOOR, s.cz + cd, s.look.crown, s.look.crown, { style: STYLE.crown, seed: spec(s, 0, 9).seed, fill: 0.74, bay: 0.4 });
  const top = (y + 2) * FLOOR;
  loft(s.fx, [top, top + 0.9], [rect(s.cx, s.cz, cw, cd), rect(s.cx, s.cz, cw * 0.18, cd * 0.18)], '#9aa3ad', '#9aa3ad', { style: 0, seed: 0, fill: 0, bay: 0.5 }, false);
  return mast(s, top + 0.9, 1.4);
}

/** A crescent in section that leans and thins to a point: a sail. */
function sail(s: ShapeCtx): number {
  const R = Math.min(s.hw, s.hd) * 1.05;
  const floors = s.h - s.podium;
  const m = Math.max(8, Math.round(floors / 1.6));
  const ys = heights(s.podium * FLOOR, floors, m);
  const A = 1.25;
  const e = 0.7 * R;
  const rho = Math.hypot(R * Math.cos(A) + e, R * Math.sin(A));
  const b0 = Math.atan2(R * Math.sin(A), R * Math.cos(A) + e);
  const rot = (s.seed % 4) * (Math.PI / 2) + 0.4;
  const section = (sc: number, lean: number): Ring => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const a = -A + (2 * A * i) / 6;
      pts.push([R * Math.cos(a), R * Math.sin(a)]);
    }
    for (let i = 0; i <= 6; i++) {
      const b = b0 - (2 * b0 * i) / 6;
      pts.push([-e + rho * Math.cos(b), rho * Math.sin(b)]);
    }
    const co = Math.cos(rot);
    const si = Math.sin(rot);
    return pts.map(([x, z]) => {
      const px = (x - R * 0.25) * sc + lean;
      const pz = z * sc;
      return [s.cx + px * co - pz * si, s.cz + px * si + pz * co] as const;
    });
  };
  // (consecutive duplicate points at the tips are harmless: a quad with no width)
  const rings = ys.map((_, i) => {
    const t = i / m;
    return section(1 - 0.84 * t ** 1.5, -R * 0.2 * t);
  });
  const cut = Math.max(1, m - 1);
  loft(s.fx, ys.slice(0, cut + 1), rings.slice(0, cut + 1), '#8f9aa0', null, spec(s, STYLE.curtain, 6, 0.9, 0.5), true);
  loft(s.fx, ys.slice(cut), rings.slice(cut), '#d8c49a', '#d8c49a', spec(s, STYLE.crown, 7, 0.74, 0.46), true);
  return ys[m] + 0.2;
}

/** Two towers and a glass bridge between them, high up. */
function twin(s: ShapeCtx): number {
  const alongX = s.hw >= s.hd;
  const long = alongX ? s.hw : s.hd;
  const short = alongX ? s.hd : s.hw;
  const tw = long * 0.38;
  const gap = long - tw;
  const heightsOf = [s.h, Math.max(s.podium + 6, s.h - 3)];
  let top = 0;
  heightsOf.forEach((hf, k) => {
    const sgn = k === 0 ? -1 : 1;
    const cx = s.cx + (alongX ? sgn * gap : 0);
    const cz = s.cz + (alongX ? 0 : sgn * gap);
    const ex = alongX ? tw : short * 0.9;
    const ez = alongX ? short * 0.9 : tw;
    const sp = spec(s, s.look.style, 10 + k);
    s.fx.box(cx - ex, s.podium * FLOOR, cz - ez, cx + ex, (hf - 2) * FLOOR, cz + ez, s.look.wall, s.look.crown, { style: sp.style, seed: sp.seed, fill: s.look.fill, bay: s.look.bay });
    s.fx.box(cx - ex * 0.8, (hf - 2) * FLOOR, cz - ez * 0.8, cx + ex * 0.8, hf * FLOOR, cz + ez * 0.8, s.look.crown, s.look.crown, { style: STYLE.crown, seed: spec(s, 0, 12 + k).seed, fill: 0.74, bay: 0.4 });
    s.fx.solid(cx - ex * 0.8 - 0.04, hf * FLOOR, cz - ez * 0.8 - 0.04, cx + ex * 0.8 + 0.04, hf * FLOOR + 0.06, cz + ez * 0.8 + 0.04, '#9a9ea6');
    top = Math.max(top, mast(s, hf * FLOOR + 0.06, k === 0 ? 1.5 : 0.8, cx, cz));
  });
  // the bridge, three storeys, two thirds of the way up the lower one
  const by = Math.round(heightsOf[1] * 0.66);
  const b0 = gap - tw;
  const b1 = gap + tw;
  const bx0 = alongX ? s.cx - b1 : s.cx - short * 0.55;
  const bx1 = alongX ? s.cx + b1 : s.cx + short * 0.55;
  const bz0 = alongX ? s.cz - short * 0.55 : s.cz - b1;
  const bz1 = alongX ? s.cz + short * 0.55 : s.cz + b1;
  void b0;
  s.fx.box(bx0, by * FLOOR, bz0, bx1, (by + 3) * FLOOR, bz1, '#5f6d75', '#5f6d75', { style: STYLE.curtain, seed: spec(s, 0, 14).seed, fill: 0.9, bay: 0.5 });
  return top;
}

/** The Shard: steep glass pyramid, cool curtain, white tip glow (owner AFK shot 2026-12-11 "nhìn mà ham"). */
function faceted(s: ShapeCtx): number {
  const floors = s.h - s.podium - 2;
  const m = Math.max(8, Math.round(floors / 1.8));
  const y0 = s.podium * FLOOR;
  const ys = heights(y0, floors, m);
  // taper hard to a point — not a polite cake
  const rings = ys.map((_, i) => {
    const t = i / m;
    const k = Math.max(0.08, 0.98 - 0.9 * t * t);
    return rect(s.cx, s.cz, s.hw * k, s.hd * k);
  });
  const glass = s.look.style === STYLE.curtain ? s.look.wall : '#4a5a68';
  loft(s.fx, ys, rings, glass, null, spec(s, STYLE.curtain, 15, 0.94, 0.44), false);
  const tip = ys[m];
  // cracked / slit face: thin dark recess up the +x face
  const slitH = floors * FLOOR * 0.55;
  s.fx.solid(s.cx + s.hw * 0.35, y0 + floors * FLOOR * 0.2, s.cz - 0.04, s.cx + s.hw * 0.42, y0 + floors * FLOOR * 0.2 + slitH, s.cz + 0.04, '#1a222c');
  // pink-warm upper glass band (AFK shard glow)
  const mid = y0 + floors * FLOOR * 0.62;
  s.lights.add(shapes.box(s.hw * 0.55, floors * FLOOR * 0.22, s.hd * 0.55, 0.02, 1), '#ff8aa8', { x: s.cx, y: mid, z: s.cz }, { ao: false });
  // white jagged tip
  loft(s.fx, [tip, tip + 1.8, tip + 2.6], [rect(s.cx, s.cz, s.hw * 0.12, s.hd * 0.12), rect(s.cx, s.cz, 0.08, 0.08), rect(s.cx, s.cz, 0.02, 0.02)], '#e8eef4', '#ffffff', { style: 0, seed: 0, fill: 0, bay: 0.5 }, false);
  s.lights.add(shapes.sphere(0.22, 10, 8), '#f4f8ff', { x: s.cx, y: tip + 2.7, z: s.cz }, { ao: false });
  return tip + 2.9;
}

/** A round shaft with a glowing disc round its head, and a point on that. */
function halo(s: ShapeCtx): number {
  const R = Math.min(s.hw, s.hd);
  const floors = s.h - s.podium - 4;
  const m = Math.max(3, Math.round(floors / 3));
  const y0 = s.podium * FLOOR;
  const ys = heights(y0, floors, m);
  loft(s.fx, ys, ys.map(() => circle(14, s.cx, s.cz, R * 0.55)), s.look.wall, null, spec(s, STYLE.curtain, 17, 0.9, 0.5), true);
  const y1 = ys[m];
  const disc = [y1, y1 + 0.18, y1 + 1.3, y1 + 1.8];
  const radius = [R * 0.55, R * 0.98, R * 0.98, R * 0.55];
  loft(s.fx, disc, radius.map((r) => circle(14, s.cx, s.cz, r)), s.look.crown, s.look.crown, spec(s, STYLE.crown, 18, 0.74, 0.4), false);
  loft(s.fx, [y1 + 1.8, y1 + 3.2], [circle(14, s.cx, s.cz, R * 0.4), circle(14, s.cx, s.cz, 0.04)], '#b7c2cc', '#b7c2cc', { style: 0, seed: 0, fill: 0, bay: 0.5 }, true);
  s.lights.add(shapes.box(R * 1.96, 0.05, R * 1.96, 0.012, 1), '#ffd9a0', { x: s.cx, y: y1 + 0.1, z: s.cz }, { ao: false });
  return mast(s, y1 + 3.2, 1.0);
}

/** A slender stone shaft with a lit belfry, four pinnacles and a steep green spire: the neo-gothic tower. */
function gothic(s: ShapeCtx): number {
  const floors = Math.max(6, s.h - s.podium - 6);
  const y0 = s.podium * FLOOR;
  const top = (s.podium + floors) * FLOOR;
  const k = 0.8;
  const ex = s.hw * k;
  const ez = s.hd * k;
  s.fx.box(s.cx - ex, y0, s.cz - ez, s.cx + ex, top, s.cz + ez, '#d8cdb4', '#b9ad94', { style: STYLE.punched, seed: spec(s, 0, 20).seed, fill: 0.38, bay: 0.62 });
  // a ledge, then the belfry: narrower, three storeys, lit
  s.fx.solid(s.cx - ex - 0.06, top - 0.05, s.cz - ez - 0.06, s.cx + ex + 0.06, top + 0.06, s.cz + ez + 0.06, '#b9ad94');
  const bk = 0.72;
  const bx = ex * bk;
  const bz = ez * bk;
  const bTop = top + 3 * FLOOR;
  s.fx.box(s.cx - bx, top + 0.06, s.cz - bz, s.cx + bx, bTop, s.cz + bz, '#e0d5bd', '#e0d5bd', { style: STYLE.crown, seed: spec(s, 0, 21).seed, fill: 0.7, bay: 0.5 });
  // four pinnacles at the shaft's corners
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const px = s.cx + sx * (ex - 0.1);
    const pz = s.cz + sz * (ez - 0.1);
    loft(s.fx, [top - 0.1, top + 0.9], [rect(px, pz, 0.1, 0.1), rect(px, pz, 0.012, 0.012)], '#cfc4aa', '#cfc4aa', { style: 0, seed: 0, fill: 0, bay: 0.5 }, false);
  }
  // the spire: green copper, as tall as the belfry's width asks for
  const spire = Math.min(4.2, 1.4 + (s.h - s.podium) * 0.09);
  loft(s.fx, [bTop, bTop + spire * 0.8, bTop + spire], [rect(s.cx, s.cz, bx * 1.04, bz * 1.04), rect(s.cx, s.cz, bx * 0.34, bz * 0.34), rect(s.cx, s.cz, 0.02, 0.02)], '#7a8f86', '#7a8f86', { style: 0, seed: 0, fill: 0, bay: 0.5 }, false);
  return mast(s, bTop + spire, 0.7);
}

/** Two glass towers joined by a sky bridge, the taller one carrying a round helipad with its lit ring. */
function helitwin(s: ShapeCtx): number {
  const alongX = s.hw >= s.hd;
  const long = alongX ? s.hw : s.hd;
  const short = alongX ? s.hd : s.hw;
  const tw = long * 0.4;
  const gap = long - tw;
  let top = 0;
  [s.h, Math.max(s.podium + 6, s.h - 4)].forEach((hf, k) => {
    const sgn = k === 0 ? -1 : 1;
    const cx = s.cx + (alongX ? sgn * gap : 0);
    const cz = s.cz + (alongX ? 0 : sgn * gap);
    const ex = alongX ? tw : short * 0.9;
    const ez = alongX ? short * 0.9 : tw;
    const sp = spec(s, STYLE.curtain, 22 + k, 0.9, 0.5);
    s.fx.box(cx - ex, s.podium * FLOOR, cz - ez, cx + ex, hf * FLOOR, cz + ez, '#707e86', '#626e76', { style: sp.style, seed: sp.seed, fill: sp.fill, bay: sp.bay });
    s.fx.solid(cx - ex - 0.04, hf * FLOOR, cz - ez - 0.04, cx + ex + 0.04, hf * FLOOR + 0.06, cz + ez + 0.04, '#9a9ea6');
    if (k === 0) {
      // the helipad: a dark disc on the roof, a ring of lights and an H
      const y = hf * FLOOR + 0.06;
      const r = Math.min(ex, ez) * 0.9;
      loft(s.fx, [y, y + 0.12], [circle(14, cx, cz, r), circle(14, cx, cz, r)], '#3d424a', '#4a5059', { style: 0, seed: 0, fill: 0, bay: 0.5 }, false);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        s.lights.add(shapes.sphere(0.05, 6, 4), '#ffcf7a', { x: cx + Math.cos(a) * r * 0.94, y: y + 0.15, z: cz + Math.sin(a) * r * 0.94 }, { ao: false });
      }
      const hb = r * 0.4;
      for (const dx of [-hb, hb]) s.lights.add(shapes.box(0.07, 0.02, hb * 2.2, 0.005, 1), '#f4f4ee', { x: cx + dx, y: y + 0.13, z: cz }, { ao: false });
      s.lights.add(shapes.box(hb * 2, 0.02, 0.07, 0.005, 1), '#f4f4ee', { x: cx, y: y + 0.13, z: cz }, { ao: false });
      top = Math.max(top, y + 0.2);
    } else {
      top = Math.max(top, mast(s, hf * FLOOR + 0.06, 1.1, cx, cz));
    }
  });
  const by = Math.round((s.h - 4) * 0.7);
  const b1 = gap + tw;
  s.fx.box(alongX ? s.cx - b1 : s.cx - short * 0.5, by * FLOOR, alongX ? s.cz - short * 0.5 : s.cz - b1, alongX ? s.cx + b1 : s.cx + short * 0.5, (by + 2) * FLOOR, alongX ? s.cz + short * 0.5 : s.cz + b1, '#5f6d75', '#5f6d75', { style: STYLE.curtain, seed: spec(s, 0, 24).seed, fill: 0.9, bay: 0.5 });
  return top;
}

/** Round copper drums stacked off-centre, a green planter on every ledge, a pale slab behind and a yellow crane beside. */
function terrace(s: ShapeCtx): number {
  const R = Math.min(s.hw, s.hd) * 0.82;
  const tiers = 5;
  const floors = s.h - s.podium - 1;
  const each = Math.max(2, Math.floor(floors / tiers));
  let y = s.podium * FLOOR;
  let topY = y;
  for (let k = 0; k < tiers; k++) {
    const fl = k === tiers - 1 ? floors - each * (tiers - 1) : each;
    const x = s.cx + (k % 2 === 0 ? -1 : 1) * s.hw * 0.1;
    const r = R * (1 - 0.07 * k);
    const y1 = y + fl * FLOOR;
    loft(s.fx, [y, y1], [circle(18, x, s.cz, r), circle(18, x, s.cz, r)], '#c58b64', '#bdb59f', spec(s, STYLE.curtain, 26 + k, 0.8, 0.5), true);
    // the ledge and its planter
    loft(s.fx, [y1, y1 + 0.1], [circle(18, x, s.cz, r + 0.14), circle(18, x, s.cz, r + 0.1)], '#5f8f4a', '#6aa354', { style: 0, seed: 0, fill: 0, bay: 0.5 }, false);
    y = y1 + 0.1;
    topY = y;
  }
  // the slab behind
  const sz0 = s.cz - s.hd * 0.96;
  const sz1 = s.cz - s.hd * 0.55;
  s.fx.box(s.cx - s.hw * 0.3, s.podium * FLOOR, sz0, s.cx + s.hw * 0.3, (s.h + 3) * FLOOR, sz1, '#b9a79a', '#aa9a8d', { style: STYLE.punched, seed: spec(s, 0, 31).seed, fill: 0.5, bay: 0.6 });
  // a tower crane, yellow, on the corner
  const cx = s.cx + s.hw * 0.62;
  const cz = s.cz + s.hd * 0.62;
  const ct = topY + 1.4;
  s.fx.solid(cx - 0.05, 0, cz - 0.05, cx + 0.05, ct, cz + 0.05, '#f2c230');
  s.fx.solid(cx - 1.3, ct, cz - 0.03, cx + 0.2, ct + 0.06, cz + 0.03, '#f2c230');
  s.fx.solid(cx - 0.04, ct + 0.06, cz - 0.04, cx + 0.04, ct + 0.35, cz + 0.04, '#f2c230');
  s.fx.solid(cx + 0.05, ct - 0.12, cz - 0.07, cx + 0.28, ct, cz + 0.07, '#7a7f88');
  return Math.max(mast(s, (s.h + 3) * FLOOR, 0.9, s.cx, sz0 + 0.2), ct + 0.35);
}

/** Flatiron wedge: triangular plan, stepped crown (AFK beach tower the owner envied 2026-12-11). */
function flatiron(s: ShapeCtx): number {
  const floors = s.h - s.podium - 2;
  const tip = s.seed % 2 === 0 ? 1 : -1;
  // plan: wide rear, pointed nose toward +x or −x
  const ringAt = (_k: number, yShare: number): Ring => {
    const narrow = 1 - 0.55 * yShare;
    const hw = s.hw * (0.95 - 0.12 * yShare);
    const hd = s.hd * narrow * 0.95;
    const nose = tip * hw * (0.15 + 0.55 * (1 - narrow));
    return [
      [s.cx - hw, s.cz - hd],
      [s.cx + hw * 0.35 + nose, s.cz],
      [s.cx - hw, s.cz + hd],
    ] as const;
  };
  const m = Math.max(6, Math.round(floors / 2));
  const y0 = s.podium * FLOOR;
  const ys = heights(y0, floors, m);
  const rings = ys.map((_, i) => ringAt(i, i / m));
  loft(s.fx, ys, rings, s.look.wall, null, spec(s, STYLE.punched, 40, Math.min(0.55, s.look.fill + 0.08), 0.58), false);
  const top = ys[m];
  const crown = [top, top + 2 * FLOOR];
  loft(s.fx, crown, [ringAt(m, 0.92), ringAt(m, 1)], s.look.crown, s.look.crown, spec(s, STYLE.crown, 41, 0.7, 0.45), false);
  // gold/cream arches on the crown (AFK ornamental band)
  const band = top + 2 * FLOOR;
  s.fx.solid(s.cx - s.hw * 0.7, band - 0.08, s.cz - s.hd * 0.35, s.cx + s.hw * 0.2, band + 0.12, s.cz + s.hd * 0.35, '#d4b56a');
  s.lights.add(shapes.box(s.hw * 1.2, 0.05, s.hd * 0.5, 0.01, 1), '#ffd9a0', { x: s.cx - s.hw * 0.15, y: band + 0.1, z: s.cz }, { ao: false });
  return mast(s, band + 0.15, 1.1);
}

/**
 * A bar of steel standing on a face: from `a` to `b` (points in the face), `w` half its width, `t` how far it stands
 * out along the face's normal `n`. The front and the two long sides (the back is in the wall, the ends in other bars).
 */
export function bar(fx: Facades, a: V3, b: V3, n: V3, w: number, t: number, colour: string): void {
  const along = unit(sub(b, a));
  const side = unit(cross(along, n));
  const p = (q: V3, s: number, o: number): V3 => [q[0] + side[0] * w * s + n[0] * o, q[1] + side[1] * w * s + n[1] * o, q[2] + side[2] * w * s + n[2] * o];
  const c = col.set(colour).clone();
  const quad = (q0: V3, q1: V3, q2: V3, q3: V3, nn: V3) => {
    fx.tri(q0, q1, q2, nn, c);
    fx.tri(q0, q2, q3, nn, c);
  };
  quad(p(a, -1, t), p(b, -1, t), p(b, 1, t), p(a, 1, t), n);
  quad(p(a, 1, 0), p(b, 1, 0), p(b, 1, t), p(a, 1, t), side);
  quad(p(a, -1, 0), p(b, -1, 0), p(b, -1, t), p(a, -1, t), [-side[0], -side[1], -side[2]]);
}

/**
 * The braced tower: a dark shaft that narrows as it climbs, its frame on the outside (corner columns, a belt every bay
 * and a great X across each bay of every face), a pale lit belt at the top and two striped masts.
 */
function braced(s: ShapeCtx): number {
  const y0 = s.podium * FLOOR;
  const y1 = (s.h - 1) * FLOOR;
  const steel = '#b39a78';
  const wall = '#4a423c';
  const k0 = 0.97;
  const k1 = 0.6;
  const at = (y: number) => k0 + ((k1 - k0) * (y - y0)) / (y1 - y0);
  loft(s.fx, [y0, y1], [rect(s.cx, s.cz, s.hw * k0, s.hd * k0), rect(s.cx, s.cz, s.hw * k1, s.hd * k1)], wall, null, spec(s, STYLE.punched, 44, 0.6, 0.42), false);
  const bays = Math.max(4, Math.round((y1 - y0) / (Math.min(s.hw, s.hd) * 1.75)));
  const lean = (half: number) => (half * (k0 - k1)) / (y1 - y0);
  // the four faces: which way each looks, and a point of it from (across −1 … 1, height)
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const n = unit([nx, lean(nx !== 0 ? s.hw : s.hd), nz]);
    const P = (u: number, y: number): V3 => {
      const k = at(y);
      return nx !== 0 ? [s.cx + nx * s.hw * k, y, s.cz + u * s.hd * k] : [s.cx + u * s.hw * k, y, s.cz + nz * s.hd * k];
    };
    for (const u of [-0.955, 0.955]) bar(s.fx, P(u, y0), P(u, y1), n, 0.1, 0.09, steel);
    // slim piers between, so the wall is ribbed up close
    for (let i = 1; i < 8; i++) bar(s.fx, P(-0.955 + (1.91 * i) / 8, y0), P(-0.955 + (1.91 * i) / 8, y1), n, 0.022, 0.035, '#6b5f54');
    for (let i = 0; i <= bays; i++) {
      const y = y0 + ((y1 - y0) * i) / bays;
      bar(s.fx, P(-0.97, Math.min(y1 - 0.07, Math.max(y0 + 0.07, y))), P(0.97, Math.min(y1 - 0.07, Math.max(y0 + 0.07, y))), n, 0.07, 0.075, steel);
      if (i === bays) break;
      const yn = y0 + ((y1 - y0) * (i + 1)) / bays;
      bar(s.fx, P(-0.93, y), P(0.93, yn), n, 0.075, 0.06, steel);
      bar(s.fx, P(0.93, y), P(-0.93, yn), n, 0.075, 0.052, steel);
    }
  }
  // the head: a dark recess, a pale lit storey, a flat cap with its plant
  const ex = s.hw * k1;
  const ez = s.hd * k1;
  s.fx.box(s.cx - ex + 0.08, y1, s.cz - ez + 0.08, s.cx + ex - 0.08, y1 + 0.22, s.cz + ez - 0.08, '#2c2825', '#2c2825', null);
  s.fx.box(s.cx - ex - 0.02, y1 + 0.22, s.cz - ez - 0.02, s.cx + ex + 0.02, y1 + 0.22 + FLOOR, s.cz + ez + 0.02, '#e6d3a4', '#57504a', { style: STYLE.crown, seed: spec(s, 0, 45).seed, fill: 0.8, bay: 0.36 });
  const top = y1 + 0.22 + FLOOR;
  s.fx.solid(s.cx - ex * 0.72, top, s.cz - ez * 0.5, s.cx + ex * 0.72, top + 0.4, s.cz + ez * 0.5, '#3d3834');
  let high = top;
  for (const [sx, len] of [[-1, 4.2], [1, 3.5]] as const) {
    const x = s.cx + sx * ex * 0.42;
    // a mast in bands of red and white, thinner as it goes
    const bands = 6;
    for (let i = 0; i < bands; i++) s.fx.prism(x, top + 0.4 + (len * i) / bands, s.cz, 0.1 - 0.012 * i, len / bands, 6, i % 2 ? '#c8513f' : '#ece8df');
    s.lights.add(shapes.sphere(0.09, 8, 6), '#ff6a5a', { x, y: top + 0.45 + len, z: s.cz }, { ao: false });
    high = Math.max(high, top + 0.55 + len);
  }
  return high;
}

const BUILDERS: readonly ((s: ShapeCtx) => number)[] = [gherkin, twist, deco, sail, twin, faceted, halo, gothic, helitwin, terrace, flatiron, braced];

/** A silhouette (1 … SHAPES − 1) on top of its podium; returns the top. Shape 0 is the plain stepped box (towers.ts). */
export function addShape(shape: number, s: ShapeCtx): number {
  return BUILDERS[(shape - 1) % BUILDERS.length](s);
}
