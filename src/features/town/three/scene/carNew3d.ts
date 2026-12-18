// The cars (owner, 2026-12-18: the old ones "nhìn dị tật"; he chose this drawing, "thấy vẽ bằng Code đẹp hơn", over a
// CC0 pack): one lofted body per car (a side profile of bonnet, belt line and boot, rounded in section, with real
// wheel-arch cut-outs so the tyres sit INSIDE them and a clean sill line between the paint and the dark underbody), a
// thin curved roof shell with raked glass screens front and back and pillars (the sides stay open so the driver shows,
// as before), bumpers, lamps, mirrors, door lines, and wheels with rims. The same approach as before (merge.ts, vertex
// colours, ONE geometry, one draw call a car, facing +x, origin on the ground under the middle), the same footprints,
// roof heights and seat places (vehicles3d.ts CAR_SEAT_AT). The eight body shapes, the sports car, the patrol car and
// the ambulance are all made here from a table of numbers (`Style`). Seen only on the software renderer.

import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { Merge, shapes } from './merge';

type Geo = BufferGeometry;

const TRIM = '#3a3e48';
const UNDER = '#2a2d35';
const BUMPER = '#aab1bd';
const GLASS = '#566b82';
const GLASS_HI = '#7e95ad';
const TYRE = '#2b2a30';
const RIM = '#c9ced8';
const HUB = '#4a4e58';
const LAMP = '#fff4d6';
const TAIL = '#d8343a';
const PLATE = '#f2efe6';
const SEAT = '#efe2c4';
const FLOOR = '#33363f';

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A piecewise-linear curve through [x, y] knots (x ascending), flat outside them. */
function curve(knots: readonly (readonly [number, number])[]): (x: number) => number {
  return (x) => {
    if (x <= knots[0][0]) return knots[0][1];
    for (let i = 1; i < knots.length; i++) {
      if (x <= knots[i][0]) {
        const [x0, y0] = knots[i - 1];
        const [x1, y1] = knots[i];
        return lerp(y0, y1, (x - x0) / (x1 - x0));
      }
    }
    return knots[knots.length - 1][1];
  };
}

interface Loop {
  pts: [number, number][];
  dark: boolean[];
}

/**
 * A rounded quadrilateral as a loop of (z, y) points, counter-clockwise seen from +x: bottom half-width `hb`, top `ht`.
 * With `sill` set, each side wall carries two points at that height (one on the same spot as the other): the lower
 * ones, and everything under them, are flagged dark, so the line between the paint and the underbody is a clean edge.
 */
function section(hb: number, ht: number, y0: number, y1: number, rb: number, rt: number, k: number, sill?: number): Loop {
  const pts: [number, number][] = [];
  const dark: boolean[] = [];
  const P = Math.PI;
  const arc = (cz: number, cy: number, r: number, a0: number, a1: number, d: boolean): void => {
    for (let i = 0; i <= k; i++) {
      const a = lerp(a0, a1, i / k);
      pts.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]);
      dark.push(d);
    }
  };
  const wall = (sign: number): void => {
    if (sill === undefined) return;
    const lo = y0 + rb;
    const hi = y1 - rt;
    const y = clamp(sill, lo, Math.max(lo, hi));
    const t = hi > lo ? (y - lo) / (hi - lo) : 0;
    const z = sign * lerp(hb - rb, ht - rt, t) + sign * lerp(rb, rt, t);
    // going up the right wall the dark point comes first; going down the left wall the paint one does
    if (sign > 0) {
      pts.push([z, y], [z, y]);
      dark.push(true, false);
    } else {
      pts.push([z, y], [z, y]);
      dark.push(false, true);
    }
  };
  arc(hb - rb, y0 + rb, rb, -P / 2, 0, true);
  wall(1);
  arc(ht - rt, y1 - rt, rt, 0, P / 2, false);
  arc(-(ht - rt), y1 - rt, rt, P / 2, P, false);
  wall(-1);
  arc(-(hb - rb), y0 + rb, rb, P, (3 * P) / 2, true);
  return { pts, dark };
}

/**
 * A closed surface through cross sections along x: `secs[i]` is the loop (z, y) at `xs[i]` (every loop has the same
 * number of points), the two ends closed by a fan, a colour per vertex from `paint`. Smooth normals, or flat (every
 * face its own: a crisp edge between planes).
 */
function loft(xs: readonly number[], secs: readonly Loop[], paint: (x: number, y: number, z: number, i: number, j: number) => Color, flat = false): Geo {
  const n = secs[0].pts.length;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  secs.forEach((s, i) => {
    s.pts.forEach(([z, y], j) => {
      pos.push(xs[i], y, z);
      const c = paint(xs[i], y, z, i, j);
      col.push(c.r, c.g, c.b);
    });
  });
  for (let i = 0; i < secs.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      idx.push(a, b, a + n, b, b + n, a + n);
    }
  }
  // the two ends: a fan to the middle of the first and the last loop, on vertices of its own (a flat cap, not shaded into the side)
  for (const end of [0, secs.length - 1]) {
    const s = secs[end].pts;
    const cz = s.reduce((t, p) => t + p[0], 0) / n;
    const cy = s.reduce((t, p) => t + p[1], 0) / n;
    const c = paint(xs[end], cy, cz, end, -1);
    const mid = pos.length / 3;
    pos.push(xs[end], cy, cz);
    col.push(c.r, c.g, c.b);
    const ring = pos.length / 3;
    s.forEach(([z, y], j) => {
      pos.push(xs[end], y, z);
      const q = paint(xs[end], y, z, end, -1 - j);
      col.push(q.r, q.g, q.b);
    });
    for (let j = 0; j < n; j++) {
      const a = ring + j;
      const b = ring + ((j + 1) % n);
      if (end === 0) idx.push(mid, b, a);
      else idx.push(mid, a, b);
    }
  }
  // outwards: flip when the winding came out inside
  let vol = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const ax = pos[a];
    const ay = pos[a + 1];
    const az = pos[a + 2];
    vol += ax * ((pos[b + 1] - ay) * (pos[c + 2] - az) - (pos[b + 2] - az) * (pos[c + 1] - ay)) + ay * ((pos[b + 2] - az) * (pos[c] - ax) - (pos[b] - ax) * (pos[c + 2] - az)) + az * ((pos[b] - ax) * (pos[c + 1] - ay) - (pos[b + 1] - ay) * (pos[c] - ax));
  }
  if (vol < 0) for (let t = 0; t < idx.length; t += 3) [idx[t + 1], idx[t + 2]] = [idx[t + 2], idx[t + 1]];
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  if (!flat) {
    g.computeVertexNormals();
    return g.toNonIndexed();
  }
  const out = g.toNonIndexed();
  out.computeVertexNormals();
  return out;
}

interface Cab {
  front: number;
  back: number;
  roofF: number;
  roofB: number;
  roof: number;
  hwBase: number;
  hwTop: number;
  fPow: number;
  bPow: number;
  /** x of the middle pillar, or null for none. */
  b: number | null;
}

/** What makes one car's look: its numbers, in the vehicle's own units (facing +x, ground at y = 0). */
interface Style {
  len: number;
  hw: number;
  y0: number;
  /** Top of the dark underbody; the paint starts above it. */
  sill: number;
  /** The top line of the body along x: bonnet, belt, boot (a van's box, a pickup's bed). */
  top: (x: number) => number;
  wheelX: readonly [number, number];
  wheelR: number;
  wheelZ: number;
  /** The glasshouse; null for an open car (the screen is `screen`). */
  cab: Cab | null;
  screen?: { x: number; h: number; w: number };
  /** The driver's seat x (CAR_SEAT_AT). */
  seat: number;
  lampY: number;
  round: number;
  extra?: (m: Merge, c: string, s: Style) => void;
}

const SEDAN: Style = {
  len: 1.42,
  hw: 0.34,
  y0: 0.09,
  sill: 0.19,
  top: curve([[-0.71, 0.36], [-0.55, 0.405], [-0.4, 0.41], [0.28, 0.41], [0.5, 0.375], [0.71, 0.31]]),
  wheelX: [0.43, -0.43],
  wheelR: 0.125,
  wheelZ: 0.275,
  cab: { front: 0.34, back: -0.5, roofF: 0.1, roofB: -0.2, roof: 0.78, hwBase: 0.31, hwTop: 0.27, fPow: 1.4, bPow: 1.3, b: -0.06 },
  seat: -0.12,
  lampY: 0.33,
  round: 0.12,
};

const CONVERTIBLE: Style = {
  len: 1.24,
  hw: 0.33,
  y0: 0.1,
  sill: 0.2,
  top: curve([[-0.62, 0.34], [-0.5, 0.385], [0.0, 0.385], [0.3, 0.37], [0.62, 0.3]]),
  wheelX: [0.4, -0.4],
  wheelR: 0.12,
  wheelZ: 0.28,
  cab: null,
  screen: { x: 0.2, h: 0.2, w: 0.6 },
  seat: -0.05,
  lampY: 0.29,
  round: 0.12,
  extra: (m, _c, s) => {
    for (const z of [-1, 1]) m.add(shapes.box(0.8, 0.014, 0.01, 0.004, 1), BUMPER, { x: 0.0, y: 0.3, z: z * (s.hw + 0.003) }, { ao: false });
  },
};

const SUV: Style = {
  len: 1.28,
  hw: 0.38,
  y0: 0.15,
  sill: 0.25,
  top: curve([[-0.64, 0.5], [-0.5, 0.53], [0.2, 0.53], [0.45, 0.48], [0.64, 0.4]]),
  wheelX: [0.42, -0.42],
  wheelR: 0.145,
  wheelZ: 0.32,
  cab: { front: 0.34, back: -0.62, roofF: 0.2, roofB: -0.5, roof: 0.88, hwBase: 0.35, hwTop: 0.32, fPow: 1.3, bPow: 3, b: -0.12 },
  seat: -0.05,
  lampY: 0.41,
  round: 0.1,
  extra: (m, _c, s) => {
    for (const z of [-0.27, 0.27]) m.add(shapes.box(0.72, 0.022, 0.03, 0.008, 1), TRIM, { x: -0.14, y: s.cab!.roof + 0.025, z }, { ao: false });
  },
};

const VAN: Style = {
  len: 1.44,
  hw: 0.39,
  y0: 0.15,
  sill: 0.25,
  top: curve([[-0.72, 1.17], [0.3, 1.17], [0.31, 0.5], [0.5, 0.47], [0.72, 0.38]]),
  wheelX: [0.44, -0.44],
  wheelR: 0.14,
  wheelZ: 0.335,
  cab: { front: 0.62, back: 0.3, roofF: 0.46, roofB: 0.32, roof: 0.88, hwBase: 0.36, hwTop: 0.33, fPow: 1.2, bPow: 1, b: null },
  seat: 0.48,
  lampY: 0.36,
  round: 0.1,
  extra: (m, _c, s) => {
    for (const z of [-1, 1]) {
      m.add(shapes.box(0.6, 0.2, 0.01, 0.004, 1), GLASS, { x: -0.3, y: 0.9, z: z * (s.hw + 0.003) }, { ao: false });
      m.add(shapes.box(0.01, 0.5, 0.008, 0.003, 1), TRIM, { x: 0.1, y: 0.7, z: z * (s.hw + 0.003) }, { ao: false });
    }
  },
};

const HATCH: Style = {
  len: 1.0,
  hw: 0.32,
  y0: 0.09,
  sill: 0.18,
  top: curve([[-0.5, 0.38], [-0.3, 0.4], [0.15, 0.38], [0.3, 0.36], [0.5, 0.3]]),
  wheelX: [0.33, -0.33],
  wheelR: 0.115,
  wheelZ: 0.265,
  cab: { front: 0.28, back: -0.5, roofF: 0.06, roofB: -0.34, roof: 0.8, hwBase: 0.295, hwTop: 0.26, fPow: 1.4, bPow: 3.2, b: -0.1 },
  seat: -0.05,
  lampY: 0.28,
  round: 0.1,
};

const PICKUP: Style = {
  len: 1.44,
  hw: 0.36,
  y0: 0.15,
  sill: 0.24,
  top: curve([[-0.72, 0.46], [0.1, 0.46], [0.45, 0.45], [0.58, 0.43], [0.72, 0.35]]),
  wheelX: [0.46, -0.44],
  wheelR: 0.14,
  wheelZ: 0.31,
  cab: { front: 0.58, back: 0.1, roofF: 0.4, roofB: 0.24, roof: 0.8, hwBase: 0.33, hwTop: 0.3, fPow: 1.3, bPow: 3, b: null },
  seat: 0.32,
  lampY: 0.36,
  round: 0.1,
  extra: (m, c) => {
    m.add(shapes.box(0.68, 0.02, 0.6, 0.006, 1), TRIM, { x: -0.36, y: 0.465, z: 0 }, { ao: false });
    for (const z of [-0.33, 0.33]) m.add(shapes.box(0.7, 0.15, 0.04, 0.012, 1), c, { x: -0.36, y: 0.53, z });
    m.add(shapes.box(0.04, 0.15, 0.7, 0.012, 1), c, { x: -0.7, y: 0.53, z: 0 });
    m.add(shapes.box(0.04, 0.15, 0.7, 0.012, 1), c, { x: -0.02, y: 0.53, z: 0 });
  },
};

const WAGON: Style = {
  len: 1.5,
  hw: 0.34,
  y0: 0.1,
  sill: 0.19,
  top: curve([[-0.75, 0.4], [-0.5, 0.41], [0.3, 0.41], [0.5, 0.37], [0.75, 0.3]]),
  wheelX: [0.48, -0.46],
  wheelR: 0.125,
  wheelZ: 0.285,
  cab: { front: 0.34, back: -0.74, roofF: 0.1, roofB: -0.62, roof: 0.8, hwBase: 0.31, hwTop: 0.285, fPow: 1.4, bPow: 3.4, b: -0.14 },
  seat: -0.08,
  lampY: 0.3,
  round: 0.1,
  extra: (m, _c, s) => {
    for (const z of [-0.24, 0.24]) m.add(shapes.box(0.86, 0.02, 0.025, 0.008, 1), BUMPER, { x: -0.25, y: s.cab!.roof + 0.02, z }, { ao: false });
  },
};

const COUPE: Style = {
  len: 1.34,
  hw: 0.36,
  y0: 0.09,
  sill: 0.18,
  top: curve([[-0.67, 0.33], [-0.4, 0.345], [0.15, 0.335], [0.4, 0.3], [0.67, 0.25]]),
  wheelX: [0.42, -0.42],
  wheelR: 0.125,
  wheelZ: 0.31,
  cab: { front: 0.22, back: -0.52, roofF: 0.0, roofB: -0.14, roof: 0.74, hwBase: 0.32, hwTop: 0.26, fPow: 1.15, bPow: 1.0, b: null },
  seat: -0.1,
  lampY: 0.25,
  round: 0.12,
  extra: (m, _c, s) => {
    m.add(shapes.box(0.1, 0.02, s.hw * 1.5, 0.006, 1), TRIM, { x: -0.6, y: 0.36, z: 0 }, { ao: false });
  },
};

const SPORT: Style = {
  len: 1.5,
  hw: 0.385,
  y0: 0.08,
  sill: 0.16,
  top: curve([[-0.75, 0.33], [-0.6, 0.36], [-0.35, 0.36], [-0.05, 0.32], [0.25, 0.315], [0.47, 0.305], [0.62, 0.27], [0.75, 0.21]]),
  wheelX: [0.47, -0.45],
  wheelR: 0.13,
  wheelZ: 0.31,
  cab: { front: 0.22, back: -0.46, roofF: 0.0, roofB: -0.18, roof: 0.5, hwBase: 0.33, hwTop: 0.24, fPow: 1.2, bPow: 1.1, b: null },
  seat: -0.12,
  lampY: 0.235,
  round: 0.2,
  extra: (m, c, s) => {
    const carbon = '#2e3038';
    m.add(shapes.box(0.08, 0.02, s.hw * 1.8, 0.008, 1), carbon, { x: 0.73, y: 0.09, z: 0 }, { ao: false });
    for (const z of [-0.19, 0.19]) m.add(shapes.box(0.04, 0.13, 0.03, 0.01, 1), carbon, { x: -0.64, y: 0.42, z });
    m.add(shapes.box(0.2, 0.022, s.hw * 2.1, 0.008, 1), carbon, { x: -0.68, y: 0.49, z: 0, rz: 0.06 });
    for (const z of [-1, 1]) m.add(shapes.box(0.22, 0.09, 0.012, 0.004, 1), c, { x: -0.68, y: 0.47, z: z * s.hw * 1.05 });
  },
};

/** The eight body shapes in the order of vehicles3d.ts CAR_SEAT_AT / CAR_STYLES. */
const STYLES: readonly Style[] = [CONVERTIBLE, SEDAN, SUV, VAN, HATCH, PICKUP, WAGON, COUPE];

const ARCH_GAP = 0.03;

function bodyGeometry(s: Style, c: Color): Geo {
  const trim = new Color(TRIM);
  const under = new Color(UNDER);
  const floor = new Color(FLOOR);
  const x1 = s.len / 2;
  const R = s.wheelR + ARCH_GAP;
  const xs: number[] = [];
  for (let x = -x1; x <= x1 + 1e-6; x += 0.06) xs.push(Math.min(x, x1));
  // a station at each side of an arch and a few across it make the cut-out round
  for (const wx of s.wheelX) for (const d of [-1, -0.7, -0.35, 0, 0.35, 0.7, 1]) xs.push(wx + d * R);
  // a van's or a pickup's steps need stations at their edges
  for (let x = -x1; x < x1; x += 0.02) if (Math.abs(s.top(x + 0.02) - s.top(x)) > 0.1) xs.push(x, x + 0.008, x + 0.02);
  xs.sort((a, b) => a - b);
  const stations = xs.filter((x, i) => x >= -x1 - 1e-6 && x <= x1 + 1e-6 && (i === 0 || x - xs[i - 1] > 0.004));
  const bottom = (x: number): number => {
    let y = s.y0;
    for (const wx of s.wheelX) {
      const dx = Math.abs(x - wx);
      if (dx < R) y = Math.max(y, s.wheelR + Math.sqrt(R * R - dx * dx));
    }
    return y;
  };
  const cab = s.cab;
  const flags: boolean[][] = [];
  const secs = stations.map((x) => {
    const e = clamp((Math.abs(x) - (x1 - s.round)) / s.round, 0, 1);
    const sh = Math.sqrt(1 - e * e);
    const hw = s.hw * (0.55 + 0.45 * sh);
    const y0 = bottom(x) + (1 - sh) * 0.05;
    const y1 = Math.max(y0 + 0.06, s.top(x) - (1 - sh) * 0.06);
    const loop = section(hw, hw * 0.94, y0, y1, Math.min(0.06, (y1 - y0) / 2 - 0.004), Math.min(0.085, hw * 0.4, (y1 - y0) / 2 - 0.004), 2, s.sill);
    flags.push(loop.dark);
    return loop;
  });
  return loft(stations, secs, (x, y, z, i, j) => {
    if (j < 0) return under;
    if (flags[i][j]) return y < s.sill - 0.03 ? under : trim;
    // the open cockpit and the cab's floor: dark, where the roof is not
    if (y > s.top(x) - 0.03 && Math.abs(z) < s.hw - 0.05) {
      const open = cab ? x > cab.back + 0.04 && x < cab.front - 0.04 : x > s.seat - 0.25 && x < (s.screen?.x ?? 0.2) - 0.02;
      if (open) return floor;
    }
    return c;
  });
}

/** The roof as a thin curved shell, its two ends raked into the screens: glass at the front and back, paint on top. */
function roofGeometry(s: Style, c: Color): Geo | null {
  const k = s.cab;
  if (!k) return null;
  const glass = new Color(GLASS);
  const glassHi = new Color(GLASS_HI);
  const xs: number[] = [];
  for (let x = k.back; x <= k.front + 1e-6; x += 0.05) xs.push(Math.min(x, k.front));
  for (const x of [k.roofF, k.roofB]) xs.push(x);
  xs.sort((a, b) => a - b);
  const belt = s.top(k.front) - 0.02;
  const roofAt = (x: number): number => {
    if (x >= k.roofF) return lerp(k.roof, belt, Math.pow(clamp((x - k.roofF) / (k.front - k.roofF), 0, 1), k.fPow));
    if (x <= k.roofB) return lerp(k.roof, belt, Math.pow(clamp((k.roofB - x) / (k.roofB - k.back), 0, 1), k.bPow));
    const u = (x - (k.roofF + k.roofB) / 2) / ((k.roofF - k.roofB) / 2);
    return k.roof - 0.014 * u * u;
  };
  const secs = xs.map((x) => {
    const top = Math.max(belt + 0.01, roofAt(x));
    const hw = lerp(k.hwBase, k.hwTop, clamp((top - belt) / (k.roof - belt), 0, 1));
    return { pts: section(hw, hw, top - 0.03, top, 0.012, 0.03, 2).pts, dark: [] as boolean[] };
  });
  return loft(
    xs,
    secs,
    (x) => {
      if (x > k.roofF + 0.004) return glassHi;
      if (x < k.roofB - 0.004) return glass;
      return c;
    },
    true,
  );
}

/** A thin box from (x0, y0) to (x1, y1) in the side plane, at `z` (a pillar following the slope). */
function strut(m: Merge, c: string, x0: number, y0: number, x1: number, y1: number, z: number, t: number): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  m.add(shapes.box(len, t, t, t * 0.3, 1), c, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, rz: Math.atan2(y1 - y0, x1 - x0) }, { ao: false });
}

function wheel(m: Merge, x: number, z: number, r: number, out: number): void {
  m.add(shapes.cyl(r, r, 0.1, 14), TYRE, { x, y: r, z, rx: Math.PI / 2 });
  m.add(shapes.cyl(r * 0.62, r * 0.62, 0.104, 12), RIM, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
  m.add(shapes.cyl(r * 0.2, r * 0.2, 0.11, 8), HUB, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
  for (let i = 0; i < 3; i++) m.add(shapes.box(r * 1.1, 0.014, 0.01, 0.003, 1), HUB, { x, y: r, z: z + out * 0.054, rx: Math.PI / 2, rz: (i * Math.PI) / 3 }, { ao: false });
}

/** Everything but the lofted parts: pillars, seats, wheels, lamps, mirrors, door lines, bumpers. */
function details(m: Merge, s: Style, c: string): void {
  const x1 = s.len / 2;
  for (const wx of s.wheelX) for (const z of [-s.wheelZ, s.wheelZ]) wheel(m, wx, z, s.wheelR, Math.sign(z));
  const k = s.cab;
  const belt = s.top(k ? k.front : (s.screen?.x ?? 0.2)) - 0.02;
  for (const z of [-0.14, 0.14]) {
    m.add(shapes.box(0.17, 0.05, 0.2, 0.012, 1), SEAT, { x: s.seat - 0.02, y: belt + 0.02, z }, { ao: false });
    m.add(shapes.box(0.05, 0.17, 0.2, 0.012, 1), SEAT, { x: s.seat - 0.13, y: belt + 0.1, z, rz: 0.15 }, { ao: false });
  }
  if (k) {
    const rY = (x: number): number => {
      if (x >= k.roofF) return lerp(k.roof, belt, Math.pow(clamp((x - k.roofF) / (k.front - k.roofF), 0, 1), k.fPow));
      if (x <= k.roofB) return lerp(k.roof, belt, Math.pow(clamp((k.roofB - x) / (k.roofB - k.back), 0, 1), k.bPow));
      return k.roof;
    };
    const wAt = (y: number): number => lerp(k.hwBase, k.hwTop, clamp((y - belt) / (k.roof - belt), 0, 1)) - 0.012;
    for (const z of [-1, 1]) {
      const zz = z * (wAt((belt + k.roof) / 2) + 0.004);
      strut(m, c, k.front, belt, k.roofF, rY(k.roofF) - 0.02, zz, 0.034);
      strut(m, c, k.back, belt, k.roofB, rY(k.roofB) - 0.02, z * (wAt((belt + k.roof) / 2) + 0.004), 0.04);
      if (k.b !== null) strut(m, c, k.b, belt, k.b, rY(k.b) - 0.02, z * (wAt(k.roof) + 0.004), 0.034);
    }
  } else if (s.screen) {
    const sc = s.screen;
    m.add(shapes.box(0.025, sc.h, sc.w, 0.008, 1), GLASS, { x: sc.x, y: belt + sc.h / 2 - 0.01, z: 0, rz: 0.42 }, { ao: false });
    m.add(shapes.box(0.03, 0.025, sc.w + 0.02, 0.008, 1), TRIM, { x: sc.x - 0.04, y: belt + sc.h - 0.01, z: 0, rz: 0.42 }, { ao: false });
  }
  const mx = k ? k.front - 0.03 : (s.screen?.x ?? 0.2) + 0.02;
  for (const z of [-1, 1]) {
    m.add(shapes.box(0.05, 0.05, 0.14, 0.014, 1), LAMP, { x: x1 - 0.03, y: s.lampY, z: z * (s.hw - 0.14), ry: z * 0.18 }, { ao: false });
    m.add(shapes.box(0.04, 0.05, 0.14, 0.014, 1), TAIL, { x: -x1 + 0.025, y: s.lampY + 0.01, z: z * (s.hw - 0.12), ry: -z * 0.15 }, { ao: false });
    m.add(shapes.box(0.05, 0.04, 0.05, 0.012, 1), c, { x: mx, y: belt + 0.015, z: z * ((k ? k.hwBase : s.hw - 0.04) + 0.05) });
    if (k) {
      for (const dx of [k.front - 0.26, k.back + 0.28]) m.add(shapes.box(0.007, Math.max(0.05, s.top(dx) - s.sill - 0.03), 0.005, 0.002, 1), TRIM, { x: dx, y: (s.top(dx) + s.sill) / 2, z: z * (s.hw + 0.002) }, { ao: false });
      m.add(shapes.box(0.07, 0.013, 0.01, 0.004, 1), BUMPER, { x: k.back + 0.34, y: s.top(0) - 0.04, z: z * (s.hw + 0.004) }, { ao: false });
    }
  }
  for (const sx of [-1, 1]) m.add(shapes.box(0.05, 0.065, s.hw * 1.7, 0.02, 1), BUMPER, { x: sx * (x1 - 0.012), y: s.sill + 0.01, z: 0 }, { ao: false });
  m.add(shapes.box(0.026, 0.05, s.hw * 1.0, 0.012, 1), TRIM, { x: x1 - 0.004, y: s.lampY - 0.01, z: 0 }, { ao: false });
  m.add(shapes.box(0.018, 0.04, 0.14, 0.006, 1), PLATE, { x: x1 + 0.004, y: s.sill + 0.04, z: 0 }, { ao: false });
  m.add(shapes.box(0.018, 0.04, 0.14, 0.006, 1), PLATE, { x: -x1 - 0.004, y: s.sill + 0.04, z: 0 }, { ao: false });
  m.add(shapes.box(0.022, 0.02, s.hw * 1.6, 0.006, 1), TAIL, { x: -x1 + 0.01, y: s.lampY + 0.01, z: 0 }, { ao: false });
  s.extra?.(m, c, s);
}

function build(s: Style, c: string, more?: (m: Merge) => void): Geo | null {
  const m = new Merge();
  const col = new Color(c);
  m.addColored(bodyGeometry(s, col));
  const roof = roofGeometry(s, col);
  if (roof) m.addColored(roof);
  details(m, s, c);
  more?.(m);
  return m.build();
}

/** One of the eight body shapes (`style` 0…7: convertible, saloon, SUV, van, hatchback, pickup, estate, coupé) in `c`. */
export function newCarGeometry(style: number, c: string): Geo | null {
  const n = STYLES.length;
  return build(STYLES[((style % n) + n) % n], c);
}

/** The ordinary saloon (what `?cartrial` shows). */
export function newCar(c: string): Geo | null {
  return newCarGeometry(1, c);
}

/** The sports car: low and wide, the cabin pushed back, a wing and a splitter. */
export function newSportscar(c: string): Geo | null {
  return build(SPORT, c);
}

/** Westbay's patrol car: a white saloon with a navy belt and a light bar on the roof (traffic.ts puts the lamps on it). */
export function newPoliceGeometry(): Geo | null {
  return build(SEDAN, '#eef2f8', (m) => {
    for (const z of [-1, 1]) m.add(shapes.box(0.96, 0.075, 0.012, 0.004, 1), '#2a3f72', { x: -0.02, y: 0.3, z: z * (SEDAN.hw + 0.004) }, { ao: false });
    m.add(shapes.box(0.28, 0.06, 0.5, 0.016, 1), '#1a1c24', { x: -0.05, y: 0.86, z: 0 }, { ao: false });
  });
}

/** The hospital's ambulance: the van's shape in white, a red cross on each side and a light on the roof. */
export function newAmbulanceGeometry(): Geo | null {
  const s: Style = { ...VAN, top: curve([[-0.72, 0.86], [0.3, 0.86], [0.31, 0.5], [0.5, 0.47], [0.72, 0.38]]), cab: { ...VAN.cab!, roof: 0.84 } };
  return build(s, '#f4f6f8', (m) => {
    for (const z of [-1, 1]) {
      m.add(shapes.box(0.22, 0.07, 0.01, 0.003, 1), '#e23b3b', { x: -0.2, y: 0.56, z: z * (VAN.hw + 0.005) }, { ao: false });
      m.add(shapes.box(0.07, 0.22, 0.01, 0.003, 1), '#e23b3b', { x: -0.2, y: 0.56, z: z * (VAN.hw + 0.005) }, { ao: false });
    }
    m.add(shapes.box(0.2, 0.06, 0.4, 0.016, 1), '#1a1c24', { x: -0.02, y: 0.91, z: 0 }, { ao: false });
  });
}
