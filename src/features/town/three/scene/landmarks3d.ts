// The hero buildings as geometry (landmarks.ts says where and how big): the windowed parts with the towers' facade
// shader (lit at night), the plain parts in the town's own material, the lit parts (crown bands, the pod's ring, the
// bridge's lamps, beacons) in the bulb material so they glow at night. Three meshes for the lot, built with the
// town's layout (grow3d.ts: only the heroes the town has grown to, docs/town.md §49). Nothing here is walked on or
// picked, so nothing needs a collider.

import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, LineSegments, Mesh } from 'three';
import { CABLE_ORDER, type Materials } from './materials';
import { Merge, shapes } from './merge';
import { HEROES, TERRACE_OUT, type Arena, type Bridge, type Hero, type Needle, type Pillar, type SkyGarden, type Terraces, type Twist } from './landmarks';
import { Facades } from './towers';
import { bar, loft, rect, STYLE } from './towerShapes';

const cube = (w: number, h: number, d: number) => shapes.custom(`q${w},${h},${d}`, () => new BoxGeometry(w, h, d), true);
/** The ground the land heroes stand on (range.ts EDGE_LIFT) and the sea (terrain.ts WATER_LEVEL). */
const G = 0.04;

const GLOW = '#ffcf73';
const GLOW_COOL = '#bfe3ff';

interface Parts {
  fx: Facades;
  body: Merge;
  lit: Merge;
  /** Thin cables as line segments (two points each, x y z): a line is drawn a pixel wide however far off it is. */
  cables: number[];
}

/**
 * The Needle: a stone tower of the 1930s. Every tier is a windowed core between real piers that run its whole height
 * (deep at the corners, slim between), notched at the corners, with a carved cornice where it steps back; on top a
 * tall gold lattice crown, lit from inside, and the spire.
 */
function needle(p: Parts, n: Needle): void {
  const { fx, body, lit } = p;
  const stone = '#b9ad9a';
  const pale = '#d9cfbc';
  const dark = '#8f857a';
  let y0 = G - 0.2;
  n.tiers.forEach((t, i) => {
    const last = i === n.tiers.length - 1;
    const h = t.half;
    const top = t.top;
    const notch = h * 0.16;
    // a cross-shaped plan: two boxes through each other, so each corner is stepped in and catches its own shadow
    const f = { style: i === 0 ? STYLE.shops : STYLE.punched, seed: 0.13 + i * 0.21, fill: 0.5, bay: 0.39 };
    fx.box(n.x - h, y0, n.z - h + notch, n.x + h, top, n.z + h - notch, dark, stone, f);
    fx.box(n.x - h + notch, y0, n.z - h, n.x + h - notch, top - 0.02, n.z + h, dark, stone, { ...f, seed: f.seed + 0.07 });
    // the piers: from the tier's foot to a little over its roof, the middle ones tallest (a stepped parapet)
    const span = h - notch;
    const m = Math.max(4, Math.round((span * 2) / 0.78));
    for (let k = 0; k <= m; k++) {
      const u = -span + (2 * span * k) / m;
      const edge = k === 0 || k === m;
      const w = edge ? 0.2 : 0.11;
      const out = edge ? 0.2 : 0.14;
      const rise = top + 0.35 + (1 - Math.abs(u) / span) * h * 0.22;
      const c = edge ? pale : k % 2 ? stone : pale;
      const uu = edge ? u - Math.sign(u) * w : u;
      for (const s of [-1, 1]) {
        fx.solid(n.x + uu - w, y0, Math.min(n.z + s * (h - 0.1), n.z + s * (h + out)), n.x + uu + w, rise, Math.max(n.z + s * (h - 0.1), n.z + s * (h + out)), c);
        fx.solid(Math.min(n.x + s * (h - 0.1), n.x + s * (h + out)), y0, n.z + uu - w, Math.max(n.x + s * (h - 0.1), n.x + s * (h + out)), rise, n.z + uu + w, c);
      }
    }
    // belts of stone between the piers every few storeys, and the setback's cornice with a warm line of light under it
    for (let y = y0 + 4.2; y < top - 2; y += 4.96) {
      fx.solid(n.x - span, y, n.z - h - 0.07, n.x + span, y + 0.34, n.z + h + 0.07, stone);
      fx.solid(n.x - h - 0.07, y, n.z - span, n.x + h + 0.07, y + 0.34, n.z + span, stone);
    }
    if (!last) {
      const e = n.tiers[i + 1].half + 0.32;
      lit.add(cube(e * 2, 0.12, e * 2), GLOW, { x: n.x, y: top + 0.1, z: n.z }, { ao: false });
    }
    y0 = top - 0.4;
  });
  const top = n.tiers[n.tiers.length - 1];
  // the crown: a dark core, tapering in three steps, each face a lattice of gold ribs and crossed bars, light behind
  const gold = '#d9b35c';
  const c0 = top.top + 0.3;
  const c1 = c0 + 6.4;
  const r0 = top.half * 0.84;
  const r1 = top.half * 0.26;
  const at = (y: number) => r0 + ((r1 - r0) * (y - c0)) / (c1 - c0);
  body.add(cube(r0 * 2.16, 0.4, r0 * 2.16), pale, { x: n.x, y: c0 - 0.1, z: n.z }, { ao: false });
  loft(fx, [c0, c1], [rect(n.x, n.z, r0 * 0.93, r0 * 0.93), rect(n.x, n.z, r1 * 0.93, r1 * 0.93)], '#8b6a36', gold, { style: STYLE.crown, seed: 0.4, fill: 0.86, bay: 0.5 }, false);
  const slope = (r0 - r1) / (c1 - c0);
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const l = Math.hypot(1, slope);
    const nn: [number, number, number] = [nx / l, slope / l, nz / l];
    const P = (u: number, y: number): [number, number, number] => (nx !== 0 ? [n.x + nx * at(y) * 0.95, y, n.z + u * at(y)] : [n.x + u * at(y), y, n.z + nz * at(y) * 0.95]);
    for (const u of [-0.95, -0.48, 0, 0.48, 0.95]) bar(fx, P(u, c0), P(u, c1), nn, Math.abs(u) > 0.9 ? 0.12 : 0.07, 0.16, gold);
    const rows = 4;
    for (let k = 0; k < rows; k++) {
      const ya = c0 + ((c1 - c0) * k) / rows;
      const yb = c0 + ((c1 - c0) * (k + 1)) / rows;
      bar(fx, P(-0.95, ya + 0.06), P(0.95, ya + 0.06), nn, 0.07, 0.12, gold);
      for (const [a, b] of [[-0.95, 0], [0, 0.95]] as const) {
        bar(fx, P(a, ya), P(b, yb), nn, 0.05, 0.1, gold);
        bar(fx, P(b, ya), P(a, yb), nn, 0.05, 0.09, gold);
      }
    }
  }
  lit.add(cube(r1 * 2.3, 0.2, r1 * 2.3), GLOW, { x: n.x, y: c1 + 0.1, z: n.z }, { ao: false });
  // the spire: three tapering rods and a red beacon that glows
  body.add(shapes.cyl(0.3, 0.5, 2.6, 8), pale, { x: n.x, y: c1 + 1.4, z: n.z }, { ao: false });
  const rod = n.spire - c1 - 2.6;
  body.add(shapes.cyl(0.07, 0.26, rod, 6), '#cfd5dc', { x: n.x, y: c1 + 2.6 + rod / 2, z: n.z }, { ao: false });
  lit.add(shapes.sphere(0.34, 8, 6), '#ff6a55', { x: n.x, y: n.spire + 0.1, z: n.z }, { ao: false });
}

function arena(p: Parts, a: Arena): void {
  const { body, lit } = p;
  const sq = a.squash;
  const at = (y: number) => ({ x: a.x, y, z: a.z });
  body.add(shapes.cyl(a.r + 1.3, a.r + 1.5, 0.7, 36), '#a9a79e', { ...at(G + 0.3), s: [1, 1, sq] }, { ao: false });
  body.add(shapes.cyl(a.r, a.r + 0.6, 5.8, 36), '#d9d4c6', { ...at(G + 3.2), s: [1, 1, sq] }, { ao: false });
  // arches round the wall: dark openings
  for (let k = 0; k < 28; k++) {
    const t = (k / 28) * Math.PI * 2;
    body.add(cube(1.5, 2.6, 0.5), '#5c6470', { x: a.x + Math.cos(t) * (a.r + 0.45), y: G + 1.8, z: a.z + Math.sin(t) * (a.r + 0.45) * sq, ry: -t + Math.PI / 2 }, { ao: false });
  }
  body.add(shapes.cyl(a.r + 0.5, a.r, 2.2, 36), '#aeb8c2', { ...at(G + 7.2), s: [1, 1, sq] }, { ao: false });
  // the roof: a glass dome on the ring, ribs of white steel over it
  body.add(shapes.dome(a.r - 1.2, 28, 10), '#a9c2d6', { ...at(G + 8.3), s: [1, (a.top - 8.3) / (a.r - 1.2), sq] }, { ao: false });
  for (let k = 0; k < 14; k++) {
    const t = (k / 14) * Math.PI;
    body.add(shapes.torus(a.r - 1.15, 0.14, 24), '#f1f3f5', { ...at(G + 8.3), ry: t, s: [1, (a.top - 8.3) / (a.r - 1.2), 1] }, { ao: false });
  }
  // the lit ring round the wall's top, and at night a glow in the dome
  lit.add(shapes.torus(a.r + 0.05, 0.3, 36), GLOW_COOL, { ...at(G + 6.15), rx: Math.PI / 2, s: [1, sq, 1] }, { ao: false });
  lit.add(shapes.dome(a.r - 3, 20, 8), GLOW_COOL, { ...at(G + 8.35), s: [1, 0.12, sq] }, { ao: false });
  // four floodlight pylons — thick enough to read at cinema (0.14×17 was "tăm que"; owner 2026-12-11)
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    const mx = a.x + sx * (a.r * 0.78);
    const mz = a.z + sz * (a.r * sq * 0.9);
    body.add(shapes.cyl(0.42, 0.55, 9.5, 8), '#b9bec4', { x: mx, y: G + 5.2, z: mz }, { ao: false });
    body.add(cube(2.8, 1.1, 0.55), '#6b727b', { x: mx, y: G + 10.2, z: mz, ry: Math.atan2(sz, sx) }, { ao: false });
    lit.add(cube(2.4, 0.85, 0.22), '#fff2c8', { x: mx - sx * 0.12, y: G + 10.2, z: mz - sz * 0.12, ry: Math.atan2(sz, sx) }, { ao: false });
  }
}

/** A turning shaft you can name from the cinema (AFK twist read): floors rotate and thin, cyan edge band at night. */
function twist(p: Parts, t: Twist): void {
  const { fx, body, lit } = p;
  const steps = 14;
  const y0 = G;
  const h = t.top - y0;
  for (let i = 0; i < steps; i++) {
    const a0 = y0 + (h * i) / steps;
    const a1 = y0 + (h * (i + 1)) / steps;
    const k = 1 - 0.35 * (i / (steps - 1));
    const hw = t.half * k;
    const hd = t.half * k * 0.92;
    const ry = t.turn * (i / (steps - 1));
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    // four corners of the rotated footprint, then a AABB that still reads as a turn when stacked
    const xs = [c * hw - s * hd, c * hw + s * hd, -c * hw + s * hd, -c * hw - s * hd].map((x) => t.x + x);
    const zs = [s * hw + c * hd, s * hw - c * hd, -s * hw - c * hd, -s * hw + c * hd].map((z) => t.z + z);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const z0 = Math.min(...zs);
    const z1 = Math.max(...zs);
    fx.box(x0, a0, z0, x1, a1, z1, '#6a7f96', '#d9dde2', { style: i === steps - 1 ? STYLE.crown : STYLE.curtain, seed: 0.41 + i * 0.07, fill: 0.88, bay: 0.48 });
    // cyan edge fin (AFK neon strip on the twist)
    lit.add(cube(0.18, a1 - a0, 0.18), GLOW_COOL, { x: t.x + c * (hw + 0.12), y: (a0 + a1) / 2, z: t.z + s * (hw + 0.12) }, { ao: false });
  }
  body.add(cube(t.half * 1.3, 0.4, t.half * 1.3), '#cfd5dc', { x: t.x, y: t.top + 0.2, z: t.z }, { ao: false });
  lit.add(shapes.sphere(0.28, 8, 6), '#ff6a55', { x: t.x, y: t.top + 0.55, z: t.z }, { ao: false });
}

function pillar(p: Parts, t: Pillar): void {
  const { body, lit } = p;
  // observation stump, not a CN matchstick — fat shaft + wide pod (owner 2026-12-11: "nhà tăm que")
  body.add(shapes.cyl(5.5, 7.0, 3.2, 14), '#d4cfc3', { x: t.x, y: G + 1.5, z: t.z }, { ao: false });
  // (up to the shaft's foot at 17.8: it ended at 15.5 and the sky showed through the tower from low down, 2026-12-25)
  body.add(shapes.cyl(4.2, 5.0, 14.8, 14), '#e6e2d8', { x: t.x, y: G + 10.6, z: t.z }, { ao: false });
  body.add(shapes.cyl(3.6, 4.2, t.pod - 18, 14), '#ece8de', { x: t.x, y: G + 18 + (t.pod - 18) / 2 - 0.2, z: t.z }, { ao: false });
  body.add(shapes.cone(5.5, 2.4, 16), '#c9c4b8', { x: t.x, y: t.pod - 1.0, z: t.z, rx: Math.PI }, { ao: false });
  body.add(shapes.cyl(5.6, 5.6, 2.2, 16), '#3c4a5c', { x: t.x, y: t.pod + 1.1, z: t.z }, { ao: false });
  body.add(shapes.cyl(5.9, 5.9, 1.0, 16), '#c9453b', { x: t.x, y: t.pod + 2.5, z: t.z }, { ao: false });
  body.add(shapes.cyl(4.6, 5.4, 1.2, 16), '#d8d3c7', { x: t.x, y: t.pod + 3.4, z: t.z }, { ao: false });
  lit.add(shapes.cyl(5.62, 5.62, 1.0, 16), GLOW, { x: t.x, y: t.pod + 1.15, z: t.z }, { ao: false });
  body.add(shapes.cyl(1.8, 2.4, 5.5, 10), '#ece8de', { x: t.x, y: t.pod + 6.2, z: t.z }, { ao: false });
  body.add(shapes.cyl(0.55, 1.0, Math.max(2, t.top - t.pod - 8), 8), '#cfd5dc', { x: t.x, y: t.pod + 8.5 + Math.max(2, t.top - t.pod - 8) / 2, z: t.z }, { ao: false });
  lit.add(shapes.sphere(0.7, 8, 6), '#ff6a55', { x: t.x, y: t.top + 0.2, z: t.z }, { ao: false });
}

/** The deck's height at z: on the sand at the promenade, rising to its height over the bay by the first pylon. */
export function deckHeight(b: Bridge, z: number): number {
  const k = Math.min(1, Math.max(0, (z - b.z0) / 18));
  return 0.18 + (b.deck - 0.18) * k * k * (3 - 2 * k);
}

function bridge(p: Parts, b: Bridge): void {
  const { body, lit } = p;
  const STEP = 3;
  for (let z = b.z0; z < b.z1; z += STEP) {
    const y0 = deckHeight(b, z);
    const y1 = deckHeight(b, z + STEP);
    const m = (y0 + y1) / 2;
    const tilt = -Math.atan2(y1 - y0, STEP);
    body.add(cube(b.width, 0.34, STEP + 0.02), '#4a4e58', { x: b.x, y: m, z: z + STEP / 2, rx: tilt }, { ao: false });
    // railings, and every other step a lamp on a post with its bulb
    for (const s of [-1, 1]) {
      body.add(cube(0.1, 0.4, STEP + 0.02), '#d9dde2', { x: b.x + s * (b.width / 2 + 0.05), y: m + 0.34, z: z + STEP / 2, rx: tilt }, { ao: false });
      if (Math.round((z - b.z0) / STEP) % 2 === 0) {
        body.add(shapes.cyl(0.04, 0.05, 1.3, 5), '#d9dde2', { x: b.x + s * (b.width / 2 + 0.05), y: y0 + 0.9, z }, { ao: false });
        lit.add(shapes.sphere(0.12, 6, 4), GLOW, { x: b.x + s * (b.width / 2 + 0.05), y: y0 + 1.6, z }, { ao: false });
      }
    }
    // piers under the deck every fourth step, from the sea floor
    if (Math.round((z - b.z0) / STEP) % 4 === 1 && y0 > 1) body.add(cube(1.1, y0 + 2.2, 1.1), '#bfc2c6', { x: b.x, y: (y0 - 2) / 2 - 0.1, z }, { ao: false });
  }
  for (const pz of b.pylons) {
    const yd = deckHeight(b, pz);
    const top = yd + b.pylonH;
    // two legs, joined by crossbeams; the deck passes between them
    for (const s of [-1, 1]) {
      body.add(cube(0.7, top + 2.2, 0.8), '#f2efe6', { x: b.x + s * (b.width / 2 + 0.7), y: (top - 2) / 2, z: pz }, { ao: false });
    }
    body.add(cube(b.width + 2.8, 0.6, 0.8), '#f2efe6', { x: b.x, y: yd + b.pylonH * 0.62, z: pz }, { ao: false });
    body.add(cube(b.width + 2.0, 0.7, 0.9), '#f2efe6', { x: b.x, y: top - 0.2, z: pz }, { ao: false });
    lit.add(cube(b.width + 1.4, 0.2, 0.2), GLOW_COOL, { x: b.x, y: top + 0.25, z: pz }, { ao: false });
  }
  for (const c of bridgeStays(b)) p.cables.push(...c);
}

/**
 * The bridge's stays: from each pylon's legs, a little below their tops, down to the deck's edge, seven each way along
 * it, both sides; each [x0, y0, z0, x1, y1, z1]. Lines, not boxes: as boxes as thin as a cable they broke up into
 * scattered dots once the camera was a little way off (owner 2026-12-19 "Sửa cáp cầu luôn"); a line stays whole.
 */
export function bridgeStays(b: Bridge): [number, number, number, number, number, number][] {
  const out: [number, number, number, number, number, number][] = [];
  for (const pz of b.pylons) {
    const top = deckHeight(b, pz) + b.pylonH;
    for (const s of [-1, 1]) {
      for (let k = 1; k <= 7; k++) {
        for (const dir of [-1, 1]) {
          const zz = pz + dir * k * 3.4;
          if (zz < b.z0 || zz > b.z1) continue;
          out.push([b.x + s * (b.width / 2 + 0.7), top - 0.6, pz, b.x + s * (b.width / 2 + 0.1), deckHeight(b, zz) + 0.4, zz]);
        }
      }
    }
  }
  return out;
}

/** Two glass towers joined high up by an arched bridge with a garden on its roof (trees, a lit underside at night). */
function garden(p: Parts, g: SkyGarden): void {
  const { fx, body, lit } = p;
  const looks = [
    { wall: '#7fa2b8', crown: '#cfe0ea' },
    { wall: '#a9b9c4', crown: '#e2e8ec' },
  ];
  g.towers.forEach((t, i) => {
    const x = g.x + t.dx;
    const look = looks[i % looks.length];
    // a podium, the shaft, a step in for the crown
    fx.box(x - t.half - 0.5, G - 0.2, g.z - t.half - 0.5, x + t.half + 0.5, 3.2, g.z + t.half + 0.5, '#9aa4ac', '#d9dde2', { style: STYLE.shops, seed: 0.31 + i * 0.2, fill: 0.8, bay: 0.6 });
    fx.box(x - t.half, 3.2, g.z - t.half, x + t.half, t.top - 4, g.z + t.half, look.wall, '#d9dde2', { style: STYLE.curtain, seed: 0.37 + i * 0.17, fill: 0.94, bay: 0.44 });
    fx.box(x - t.half + 0.35, t.top - 4, g.z - t.half + 0.35, x + t.half - 0.35, t.top, g.z + t.half - 0.35, look.crown, '#d9dde2', { style: STYLE.crown, seed: 0.53 + i * 0.11, fill: 0.85, bay: 0.46 });
    // a white blade up each tower's outer face, a lit cap, a mast
    const side = t.dx < 0 ? -1 : 1;
    body.add(cube(0.3, t.top - 3, 0.9), '#eef0f2', { x: x + side * (t.half + 0.12), y: 3.2 + (t.top - 3.2) / 2, z: g.z }, { ao: false });
    lit.add(cube((t.half - 0.3) * 2, 0.2, (t.half - 0.3) * 2), GLOW, { x, y: t.top + 0.1, z: g.z }, { ao: false });
    body.add(shapes.cyl(0.08, 0.18, 2.6, 6), '#cfd5dc', { x, y: t.top + 1.3, z: g.z }, { ao: false });
    lit.add(shapes.sphere(0.22, 8, 6), '#ff6a55', { x, y: t.top + 2.7, z: g.z }, { ao: false });
  });
  const [a, b] = g.towers;
  const xa = g.x + a.dx + a.half;
  const xb = g.x + b.dx - b.half;
  const span = xb - xa;
  const mid = (xa + xb) / 2;
  const depth = Math.min(a.half, b.half) * 1.6;
  const { y0, y1 } = g.bridge;
  // the bridge: a glazed box, its underside an arch of five steps down towards the towers
  fx.box(xa, y0, g.z - depth / 2, xb, y1, g.z + depth / 2, '#5f7f96', '#7a9a5a', { style: STYLE.curtain, seed: 0.71, fill: 0.9, bay: 0.5 });
  for (let k = 0; k < 5; k++) {
    const u = (k + 0.5) / 5;
    const drop = 1.4 * (1 - Math.sin(u * Math.PI)) + 0.15;
    body.add(cube(span / 5 + 0.02, drop, depth), '#e6e8ea', { x: xa + span * u, y: y0 - drop / 2, z: g.z }, { ao: false });
  }
  lit.add(cube(span, 0.08, depth * 0.7), GLOW_COOL, { x: mid, y: y0 - 0.2, z: g.z }, { ao: false });
  // the garden on the roof: a rim, a lawn, a few round trees
  body.add(cube(span, 0.25, depth + 0.2), '#d9dde2', { x: mid, y: y1 + 0.12, z: g.z }, { ao: false });
  body.add(cube(span - 0.3, 0.1, depth - 0.2), '#6f9152', { x: mid, y: y1 + 0.3, z: g.z }, { ao: false });
  for (let k = 0; k < 4; k++) {
    const tx = xa + span * (0.15 + k * 0.23);
    const tz = g.z + (k % 2 ? 0.35 : -0.35) * depth * 0.5;
    body.add(shapes.cyl(0.07, 0.09, 0.7, 5), '#6b4f3a', { x: tx, y: y1 + 0.7, z: tz }, { ao: false });
    body.add(shapes.sphere(0.55 + (k % 2) * 0.15, 8, 6), k % 2 ? '#5d8a46' : '#6e9a4f', { x: tx, y: y1 + 1.35, z: tz }, { ao: false });
  }
}

/** A round tower whose planted terraces turn a little at every floor, so they climb it like a stair. */
function terraces(p: Parts, t: Terraces): void {
  const { body, lit } = p;
  const H = t.floors * t.floor;
  // the core: glass drums floor by floor (a slightly lighter one every third)
  for (let f = 0; f < t.floors; f++) {
    const y = G + f * t.floor;
    body.add(shapes.cyl(t.r, t.r, t.floor - 0.25, 14), f % 3 === 2 ? '#8fb0c4' : '#7a9bb2', { x: t.x, y: y + (t.floor - 0.25) / 2, z: t.z }, { ao: false });
    // the floor slab, white, a little wider than the drum
    body.add(shapes.cyl(t.r + 0.12, t.r + 0.12, 0.25, 14), '#eceee8', { x: t.x, y: y + t.floor - 0.125, z: t.z }, { ao: false });
    if (f === 0) continue;
    // the terrace: a slab reaching out on one side, turned from the one below; a planted bed and a rail on it
    const a = f * t.turn;
    const ox = Math.cos(a) * (t.r + TERRACE_OUT * 0.5 - 0.6);
    const oz = Math.sin(a) * (t.r + TERRACE_OUT * 0.5 - 0.6);
    const rr = TERRACE_OUT + 0.6;
    body.add(shapes.cyl(rr, rr, 0.22, 10), '#f2f2ee', { x: t.x + ox, y: y + 0.11, z: t.z + oz }, { ao: false });
    body.add(shapes.cyl(rr - 0.15, rr - 0.1, 0.32, 10), f % 2 ? '#6a9450' : '#7aa15a', { x: t.x + ox * 1.08, y: y + 0.36, z: t.z + oz * 1.08 }, { ao: false });
    if (f % 2 === 0) body.add(shapes.sphere(0.4, 6, 5), '#5a8743', { x: t.x + ox * 1.25, y: y + 0.85, z: t.z + oz * 1.25 }, { ao: false });
    if (f % 3 === 0) lit.add(shapes.cyl(t.r + 0.14, t.r + 0.14, 0.08, 14), GLOW, { x: t.x, y: y - 0.05, z: t.z }, { ao: false });
  }
  // the crown: a sloped ring, a garden on top, a slim mast and its beacon
  body.add(shapes.cyl(t.r * 0.7, t.r + 0.2, 1.2, 14), '#e8e9e4', { x: t.x, y: G + H + 0.6, z: t.z }, { ao: false });
  body.add(shapes.cyl(t.r * 0.66, t.r * 0.66, 0.1, 14), '#6f9152', { x: t.x, y: G + H + 1.25, z: t.z }, { ao: false });
  body.add(shapes.cyl(0.07, 0.16, 2.8, 6), '#cfd5dc', { x: t.x, y: G + H + 2.6, z: t.z }, { ao: false });
  lit.add(shapes.sphere(0.24, 8, 6), '#ff6a55', { x: t.x, y: G + H + 4, z: t.z }, { ao: false });
}

export interface Landmarks {
  group: Group;
  triangles: number;
  dispose: () => void;
}

/** The geometry of some of the heroes (all of them by default): the windowed parts, the plain ones, the lit ones. */
export function landmarkGeometry(heroes: readonly Hero[] = HEROES): { glass: BufferGeometry | null; body: BufferGeometry | null; lit: BufferGeometry | null; cables: BufferGeometry | null } {
  const parts: Parts = { fx: new Facades(), body: new Merge(), lit: new Merge(), cables: [] };
  for (const h of heroes) {
    if (h.kind === 'needle') needle(parts, h);
    else if (h.kind === 'arena') arena(parts, h);
    else if (h.kind === 'twist') twist(parts, h);
    else if (h.kind === 'pillar') pillar(parts, h);
    else if (h.kind === 'garden') garden(parts, h);
    else if (h.kind === 'terraces') terraces(parts, h);
    else bridge(parts, h);
  }
  return { glass: parts.fx.build(), body: parts.body.build(), lit: parts.lit.build(), cables: cableGeometry(parts.cables) };
}

/** Line segments (two points each) as a geometry for LineSegments, or null for none. */
export function cableGeometry(points: readonly number[]): BufferGeometry | null {
  if (points.length === 0) return null;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(points, 3));
  g.computeBoundingSphere();
  return g;
}

export function buildLandmarks(mats: Materials): Landmarks {
  const group = new Group();
  group.name = 'landmarks';
  const parts = landmarkGeometry();
  const geos: BufferGeometry[] = [];
  let triangles = 0;
  const put = (g: BufferGeometry | null, mat: Mesh['material'], name: string) => {
    if (!g) return;
    geos.push(g);
    triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    const m = new Mesh(g, mat);
    m.name = name;
    m.frustumCulled = true;
    m.castShadow = false;
    m.receiveShadow = false;
    group.add(m);
  };
  put(parts.glass, mats.std, 'landmarks-glass');
  put(parts.body, mats.std, 'landmarks-body');
  put(parts.lit, mats.bulb, 'landmarks-lit');
  if (parts.cables) {
    geos.push(parts.cables);
    const c = new LineSegments(parts.cables, mats.cable);
    c.name = 'landmarks-cables';
    c.renderOrder = CABLE_ORDER;
    group.add(c);
  }
  return {
    group,
    triangles,
    dispose: () => {
      for (const g of geos) g.dispose();
    },
  };
}
