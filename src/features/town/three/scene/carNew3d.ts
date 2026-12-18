// TRIAL (dev only, nothing in the game uses it yet; owner, 2026-12-18: the cars "nhìn dị tật"): the ordinary car and the
// sports car redrawn the way a car reads: ONE lofted body (a side profile of hood, belt line and boot, rounded in
// section, with real wheel-arch cut-outs so the tyres sit INSIDE them), a lofted greenhouse with a raked windscreen, a
// curved roof and tumblehome (glass sides, a painted roof and pillars), bumpers, lamps, mirrors, door lines and wheels
// with rims. Same approach as vehicles3d.ts: merge.ts, vertex colours, one geometry, one draw call, facing +x with the
// origin on the ground under the middle, the same footprint (≈1.4 × 0.68, roof ≈0.78) and the same wheel size.
// Compare it in `?cartrial` (features/admin/CarTrial.tsx). Seen only on the software renderer.

import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { Merge, shapes } from './merge';

const TRIM = '#3a3e48';
const BUMPER = '#aab1bd';
const GLASS = '#566b82';
const GLASS_HI = '#7e95ad';
const TYRE = '#2b2a30';
const RIM = '#c9ced8';
const HUB = '#4a4e58';
const LAMP = '#fff4d6';
const TAIL = '#d8343a';
const PLATE = '#f2efe6';

type Geo = BufferGeometry;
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

/** A rounded quadrilateral as a loop of (z, y) points, counter-clockwise seen from +x: bottom half-width `hb`, top `ht`. */
function section(hb: number, ht: number, y0: number, y1: number, rb: number, rt: number, k: number): [number, number][] {
  const out: [number, number][] = [];
  const arc = (cz: number, cy: number, r: number, a0: number, a1: number): void => {
    for (let i = 0; i <= k; i++) {
      const a = lerp(a0, a1, i / k);
      out.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  const P = Math.PI;
  arc(hb - rb, y0 + rb, rb, -P / 2, 0);
  arc(ht - rt, y1 - rt, rt, 0, P / 2);
  arc(-(ht - rt), y1 - rt, rt, P / 2, P);
  arc(-(hb - rb), y0 + rb, rb, P, (3 * P) / 2);
  return out;
}

/**
 * A closed surface through cross sections along x: `secs[i]` is the loop (z, y) at `xs[i]` (every loop has the same
 * number of points), the two ends closed by a fan, smooth normals, a colour per vertex from `paint`.
 */
function loft(xs: readonly number[], secs: readonly (readonly [number, number][])[], paint: (x: number, y: number, z: number, i: number, j: number) => Color): Geo {
  const n = secs[0].length;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  secs.forEach((s, i) => {
    s.forEach(([z, y], j) => {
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
  // the ends: a fan to the middle of the first and the last loop
  for (const end of [0, secs.length - 1]) {
    const s = secs[end];
    const cz = s.reduce((t, p) => t + p[0], 0) / n;
    const cy = s.reduce((t, p) => t + p[1], 0) / n;
    const c = paint(xs[end], cy, cz, end, -1);
    const mid = pos.length / 3;
    pos.push(xs[end], cy, cz);
    col.push(c.r, c.g, c.b);
    for (let j = 0; j < n; j++) {
      const a = end * n + j;
      const b = end * n + ((j + 1) % n);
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
  g.computeVertexNormals();
  return g.toNonIndexed();
}

/** What makes one car's look: its numbers, in the vehicle's own units (facing +x, ground at y = 0). */
interface Style {
  len: number;
  hw: number;
  /** The body's bottom and the top of its sill (below it everything is dark trim). */
  y0: number;
  sill: number;
  /** The top line of the body along x: hood, belt, boot. */
  top: (x: number) => number;
  wheelX: readonly [number, number];
  wheelR: number;
  wheelZ: number;
  /** The greenhouse: where its screen starts (front) and its rear window ends, where the flat roof starts and ends, its height and width. */
  cab: { front: number; back: number; roofF: number; roofB: number; roof: number; hwBase: number; hwTop: number; fPow: number; bPow: number };
  /** Lamp, mirror, tail heights. */
  lampY: number;
  /** The nose and tail are rounded this far in from the ends. */
  round: number;
}

const SEDAN: Style = {
  len: 1.42,
  hw: 0.34,
  y0: 0.09,
  sill: 0.2,
  top: curve([[-0.71, 0.36], [-0.55, 0.405], [-0.4, 0.41], [0.28, 0.41], [0.5, 0.375], [0.71, 0.31]]),
  wheelX: [0.43, -0.43],
  wheelR: 0.125,
  wheelZ: 0.275,
  cab: { front: 0.34, back: -0.5, roofF: 0.1, roofB: -0.2, roof: 0.74, hwBase: 0.305, hwTop: 0.262, fPow: 1.5, bPow: 1.35 },
  lampY: 0.33,
  round: 0.12,
};

const SPORT: Style = {
  len: 1.5,
  hw: 0.385,
  y0: 0.08,
  sill: 0.17,
  top: curve([[-0.75, 0.33], [-0.6, 0.36], [-0.35, 0.36], [-0.05, 0.31], [0.2, 0.28], [0.5, 0.25], [0.75, 0.2]]),
  wheelX: [0.47, -0.45],
  wheelR: 0.14,
  wheelZ: 0.31,
  cab: { front: 0.22, back: -0.46, roofF: 0.0, roofB: -0.18, roof: 0.5, hwBase: 0.33, hwTop: 0.22, fPow: 1.2, bPow: 1.1 },
  lampY: 0.235,
  round: 0.16,
};

const ARCH_GAP = 0.035;

function bodyGeometry(s: Style, c: Color): Geo {
  const trim = new Color(TRIM);
  const bumper = new Color(BUMPER);
  const x1 = s.len / 2;
  const xs: number[] = [];
  // denser stations round the wheel arches, so their cut-outs are round
  for (let x = -x1; x <= x1 + 1e-6; x += 0.028) xs.push(Math.min(x, x1));
  const R = s.wheelR + ARCH_GAP;
  const bottom = (x: number): number => {
    let y = s.y0;
    for (const wx of s.wheelX) {
      const dx = Math.abs(x - wx);
      if (dx < R) y = Math.max(y, s.wheelR + Math.sqrt(R * R - dx * dx));
    }
    return y;
  };
  const secs = xs.map((x) => {
    // the rounded ends: narrower and lower toward the nose and the tail
    const e = clamp((Math.abs(x) - (x1 - s.round)) / s.round, 0, 1);
    const sh = Math.sqrt(1 - e * e);
    const hw = s.hw * (0.5 + 0.5 * sh);
    const y0 = bottom(x) + (1 - sh) * 0.05;
    const y1 = Math.max(y0 + 0.05, s.top(x) - (1 - sh) * 0.07);
    // (the bonnet and boot are rounded off at the edges more than the sills)
    return section(hw, hw * 0.93, y0, y1, Math.min(0.06, (y1 - y0) / 2 - 0.004), Math.min(0.085, hw * 0.4, (y1 - y0) / 2 - 0.004), 3);
  });
  return loft(xs, secs, (_x, y) => {
    if (y < s.sill) return trim;
    void bumper;
    return c;
  });
}

function cabinGeometry(s: Style, c: Color): Geo {
  const k = s.cab;
  const glass = new Color(GLASS);
  const glassHi = new Color(GLASS_HI);
  const xs: number[] = [];
  for (let x = k.back; x <= k.front + 1e-6; x += 0.028) xs.push(Math.min(x, k.front));
  const belt = s.top(k.front) - 0.015;
  const roofAt = (x: number): number => {
    if (x >= k.roofF) {
      const t = clamp((x - k.roofF) / (k.front - k.roofF), 0, 1);
      return lerp(k.roof, belt, Math.pow(t, k.fPow));
    }
    if (x <= k.roofB) {
      const t = clamp((k.roofB - x) / (k.roofB - k.back), 0, 1);
      return lerp(k.roof, belt, Math.pow(t, k.bPow));
    }
    const m = (k.roofF + k.roofB) / 2;
    const u = (x - m) / ((k.roofF - k.roofB) / 2);
    return k.roof - 0.025 * u * u;
  };
  // the two B-pillars: a painted band across the glass at the middle of the door line
  const pillarX = (k.roofF + k.roofB) / 2 - 0.02;
  const secs = xs.map((x) => {
    const top = Math.max(belt + 0.012, roofAt(x));
    const lowT = clamp((top - belt) / 0.1, 0, 1);
    return section(k.hwBase, lerp(k.hwBase, k.hwTop, lowT), belt, top, 0.02, Math.min(0.07, (top - belt) / 2 - 0.002), 3);
  });
  return loft(xs, secs, (x, y, z, i, j) => {
    if (j < 0) return glass;
    // points 4..11 of the loop are the upper corners and the roof's top; the slopes are glass, the flat roof the paint
    const slopeF = x > k.roofF + 0.01;
    const slopeB = x < k.roofB - 0.01;
    const upper = j >= 4 && j <= 11;
    const topFlat = Math.abs(j - 7.5) <= 1.5;
    if (upper && topFlat && !slopeF && !slopeB) return c;
    if (upper && j >= 5 && j <= 10 && (slopeF || slopeB)) return slopeF ? glassHi : glass;
    if (Math.abs(x - pillarX) < 0.025 && y < roofAt(x) - 0.01) return c;
    // the A and C pillars: the paint along the edges of the screens
    if (Math.abs(x - k.front) < 0.045 || Math.abs(x - k.back) < 0.06) return c;
    void z;
    void i;
    return glass;
  });
}

/** A wheel with a rim and five spokes, standing in an arch at (x, z), `out` (±1) its outer side. */
function wheel(m: Merge, x: number, z: number, r: number, out: number): void {
  m.add(shapes.cyl(r, r, 0.1, 18), TYRE, { x, y: r, z, rx: Math.PI / 2 });
  m.add(shapes.cyl(r * 0.62, r * 0.62, 0.104, 16), RIM, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
  m.add(shapes.cyl(r * 0.2, r * 0.2, 0.11, 10), HUB, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
  for (let i = 0; i < 5; i++) m.add(shapes.box(r * 0.5, 0.016, 0.012, 0.005, 1), HUB, { x, y: r, z: z + out * 0.054, rx: Math.PI / 2, rz: (i * Math.PI * 2) / 5 }, { ao: false });
}

/** Details both share: wheels, lamps, plates, mirrors, door lines and handles, a chrome trim. */
function details(m: Merge, s: Style, c: string, mirrorX: number, mirrorY: number): void {
  const x1 = s.len / 2;
  for (const wx of s.wheelX) for (const z of [-s.wheelZ, s.wheelZ]) wheel(m, wx, z, s.wheelR, Math.sign(z));
  for (const z of [-1, 1]) {
    // headlamps: a wedge of cream glass set in the nose corners; tail lamps in the rear corners
    m.add(shapes.box(0.05, 0.055, 0.15, 0.02, 1), LAMP, { x: x1 - 0.03, y: s.lampY, z: z * (s.hw - 0.14), ry: z * 0.18 }, { ao: false });
    m.add(shapes.box(0.04, 0.05, 0.14, 0.018, 1), TAIL, { x: -x1 + 0.025, y: s.lampY + 0.01, z: z * (s.hw - 0.12), ry: -z * 0.15 }, { ao: false });
    // a wing mirror on a stalk at the foot of the screen
    m.add(shapes.box(0.05, 0.04, 0.06, 0.015, 1), c, { x: mirrorX, y: mirrorY, z: z * (s.cab.hwBase + 0.05) });
    // door lines and a handle on each side
    for (const dx of [s.cab.roofF - 0.04, s.cab.roofB - 0.02]) m.add(shapes.box(0.008, s.top(dx) - s.sill - 0.03, 0.006, 0.002, 1), TRIM, { x: dx, y: (s.top(dx) + s.sill) / 2, z: z * (s.hw + 0.002) }, { ao: false });
    m.add(shapes.box(0.07, 0.014, 0.012, 0.005, 1), BUMPER, { x: s.cab.roofB + 0.08, y: s.top(0) - 0.04, z: z * (s.hw + 0.004) }, { ao: false });
  }
  // bumpers: a grey bar across each end under the lamps, wrapping a little round the corners
  for (const sx of [-1, 1]) {
    m.add(shapes.box(0.06, 0.07, s.hw * 1.7, 0.03, 2), BUMPER, { x: sx * (x1 - 0.015), y: s.sill + 0.015, z: 0 }, { ao: false });
    for (const z of [-1, 1]) m.add(shapes.box(0.12, 0.07, 0.06, 0.03, 2), BUMPER, { x: sx * (x1 - 0.045), y: s.sill + 0.015, z: z * (s.hw * 0.78), ry: sx * z * 0.5 }, { ao: false });
  }
  // grille and plates, and a bright strip along the nose and the tail
  m.add(shapes.box(0.03, 0.055, s.hw * 1.0, 0.015, 1), TRIM, { x: x1 - 0.005, y: s.lampY - 0.01, z: 0 }, { ao: false });
  m.add(shapes.box(0.02, 0.04, 0.14, 0.008, 1), PLATE, { x: x1 + 0.0, y: s.sill + 0.04, z: 0 }, { ao: false });
  m.add(shapes.box(0.02, 0.04, 0.14, 0.008, 1), PLATE, { x: -x1 - 0.0, y: s.sill + 0.05, z: 0 }, { ao: false });
  m.add(shapes.box(0.025, 0.022, s.hw * 1.6, 0.008, 1), TAIL, { x: -x1 + 0.012, y: s.lampY + 0.01, z: 0 }, { ao: false });
}

/** The ordinary car: a saloon with a long bonnet, a raked screen and a curved roof. */
export function newCar(c: string): Geo {
  const m = new Merge();
  const col = new Color(c);
  m.addColored(bodyGeometry(SEDAN, col));
  m.addColored(cabinGeometry(SEDAN, col));
  details(m, SEDAN, c, SEDAN.cab.front - 0.03, SEDAN.top(SEDAN.cab.front) + 0.015);
  return m.build()!;
}

/** The sports car: low and wide, the cabin pushed back, a wing and a splitter. */
export function newSportscar(c: string): Geo {
  const m = new Merge();
  const col = new Color(c);
  const carbon = '#2e3038';
  m.addColored(bodyGeometry(SPORT, col));
  m.addColored(cabinGeometry(SPORT, col));
  details(m, SPORT, c, SPORT.cab.front - 0.03, SPORT.top(SPORT.cab.front) + 0.012);
  m.add(shapes.box(0.1, 0.022, SPORT.hw * 1.8, 0.01, 1), carbon, { x: 0.74, y: 0.085, z: 0 }, { ao: false });
  for (const z of [-0.19, 0.19]) m.add(shapes.box(0.04, 0.13, 0.03, 0.012, 1), carbon, { x: -0.64, y: 0.42, z });
  m.add(shapes.box(0.2, 0.024, SPORT.hw * 2.1, 0.01, 1), carbon, { x: -0.68, y: 0.49, z: 0, rz: 0.06 });
  for (const z of [-1, 1]) m.add(shapes.box(0.22, 0.09, 0.014, 0.006, 1), c, { x: -0.68, y: 0.47, z: z * SPORT.hw * 1.05 });
  return m.build()!;
}
