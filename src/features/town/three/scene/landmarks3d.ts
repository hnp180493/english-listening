// The hero buildings as geometry (landmarks.ts says where and how big): the windowed parts with the towers' facade
// shader (lit at night), the plain parts in the town's own material, the lit parts (crown bands, the pod's ring, the
// bridge's lamps, beacons) in the bulb material so they glow at night. Three meshes for the lot, built once with the
// backdrop. Nothing here is walked on or picked, so nothing needs a collider.

import { BoxGeometry, Group, Mesh, type BufferGeometry } from 'three';
import type { Materials } from './materials';
import { Merge, shapes } from './merge';
import { HEROES, type Arena, type Bridge, type Needle, type Pillar } from './landmarks';
import { Facades } from './towers';
import { STYLE } from './towerShapes';

const cube = (w: number, h: number, d: number) => shapes.custom(`q${w},${h},${d}`, () => new BoxGeometry(w, h, d), true);
/** The ground the land heroes stand on (range.ts EDGE_LIFT) and the sea (terrain.ts WATER_LEVEL). */
const G = 0.04;

const GLOW = '#ffcf73';
const GLOW_COOL = '#bfe3ff';

interface Parts {
  fx: Facades;
  body: Merge;
  lit: Merge;
}

function needle(p: Parts, n: Needle): void {
  const { fx, body, lit } = p;
  let y0 = G - 0.2;
  n.tiers.forEach((t, i) => {
    const last = i === n.tiers.length - 1;
    fx.box(n.x - t.half, y0, n.z - t.half, n.x + t.half, t.top, n.z + t.half, i === 0 ? '#9aa6b2' : '#6d8fb0', '#d9dde2', { style: last ? STYLE.crown : i === 0 ? STYLE.shops : STYLE.curtain, seed: 0.13 + i * 0.21, fill: 0.86, bay: 0.5 });
    // a lit band round the top of each tier, a cap of steel over it
    const e = t.half + 0.06;
    lit.add(cube(e * 2, 0.22, e * 2), GLOW, { x: n.x, y: t.top - 0.12, z: n.z }, { ao: false });
    body.add(cube(t.half * 2 + 0.5, 0.35, t.half * 2 + 0.5), '#cfd5dc', { x: n.x, y: t.top + 0.17, z: n.z }, { ao: false });
    y0 = t.top - 0.4;
  });
  const top = n.tiers[n.tiers.length - 1];
  // the spire: three tapering rods and a red beacon that glows
  body.add(shapes.cyl(0.5, 0.9, 7, 8), '#e4e7ea', { x: n.x, y: top.top + 3.8, z: n.z }, { ao: false });
  body.add(shapes.cyl(0.07, 0.4, n.spire - top.top - 6.5, 6), '#cfd5dc', { x: n.x, y: top.top + 7.3 + (n.spire - top.top - 6.5) / 2, z: n.z }, { ao: false });
  lit.add(shapes.sphere(0.34, 8, 6), '#ff6a55', { x: n.x, y: n.spire + 0.1, z: n.z }, { ao: false });
  // gold fins down the corners of the crown tier
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) body.add(cube(0.3, top.top - 41, 0.3), '#d8b56a', { x: n.x + sx * (top.half + 0.1), y: 41 + (top.top - 41) / 2, z: n.z + sz * (top.half + 0.1) }, { ao: false });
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
  // four floodlight masts
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    const mx = a.x + sx * (a.r * 0.78);
    const mz = a.z + sz * (a.r * sq * 0.9);
    body.add(shapes.cyl(0.14, 0.24, 17, 6), '#b9bec4', { x: mx, y: G + 8.5, z: mz }, { ao: false });
    body.add(cube(2.2, 0.9, 0.3), '#6b727b', { x: mx, y: G + 17.3, z: mz, ry: Math.atan2(sz, sx) }, { ao: false });
    lit.add(cube(2.0, 0.7, 0.12), '#fff2c8', { x: mx - sx * 0.1, y: G + 17.3, z: mz - sz * 0.1, ry: Math.atan2(sz, sx) }, { ao: false });
  }
}

function pillar(p: Parts, t: Pillar): void {
  const { body, lit } = p;
  // three splayed legs into a hub, the shaft, the pod of three decks, a rod above it and the aerial
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.3;
    body.add(cube(0.9, 12, 0.9), '#e6e2d8', { x: t.x + Math.cos(a) * 1.7, y: G + 5.6, z: t.z + Math.sin(a) * 1.7, rz: -Math.cos(a) * 0.17, rx: Math.sin(a) * 0.17 }, { ao: false });
  }
  body.add(shapes.cyl(1.7, 2.4, 1.2, 12), '#d4cfc3', { x: t.x, y: G + 0.6, z: t.z }, { ao: false });
  body.add(shapes.cyl(0.85, 1.35, t.pod - 12, 12), '#ece8de', { x: t.x, y: G + 12 + (t.pod - 12) / 2 - 0.3, z: t.z }, { ao: false });
  // the pod: underside cone, a window deck, a red band, a roof deck, a cap
  body.add(shapes.cone(3.4, 1.6, 16), '#c9c4b8', { x: t.x, y: t.pod - 0.8, z: t.z, rx: Math.PI }, { ao: false });
  body.add(shapes.cyl(3.5, 3.5, 1.5, 16), '#3c4a5c', { x: t.x, y: t.pod + 0.75, z: t.z }, { ao: false });
  body.add(shapes.cyl(3.7, 3.7, 0.7, 16), '#c9453b', { x: t.x, y: t.pod + 1.8, z: t.z }, { ao: false });
  body.add(shapes.cyl(3.0, 3.5, 0.9, 16), '#d8d3c7', { x: t.x, y: t.pod + 2.5, z: t.z }, { ao: false });
  lit.add(shapes.cyl(3.53, 3.53, 0.7, 16), GLOW, { x: t.x, y: t.pod + 0.8, z: t.z }, { ao: false });
  body.add(shapes.cyl(0.4, 0.8, 7, 8), '#ece8de', { x: t.x, y: t.pod + 6.4, z: t.z }, { ao: false });
  body.add(shapes.cyl(0.05, 0.3, t.top - t.pod - 9.8, 6), '#cfd5dc', { x: t.x, y: t.pod + 9.9 + (t.top - t.pod - 9.8) / 2, z: t.z }, { ao: false });
  lit.add(shapes.sphere(0.3, 8, 6), '#ff6a55', { x: t.x, y: t.top + 0.1, z: t.z }, { ao: false });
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
    // the stays: from the legs' tops down to the deck's edge, both ways along it, both sides
    for (const s of [-1, 1]) {
      for (let k = 1; k <= 7; k++) {
        for (const dir of [-1, 1]) {
          const dz = dir * k * 3.4;
          const zz = pz + dz;
          if (zz < b.z0 || zz > b.z1) continue;
          const y1 = deckHeight(b, zz) + 0.4;
          const x1 = b.x + s * (b.width / 2 + 0.1);
          const x0 = b.x + s * (b.width / 2 + 0.7);
          const dy = top - 0.6 - y1;
          const len = Math.hypot(dy, dz);
          body.add(cube(0.07, 0.07, len), '#e9ecef', { x: (x0 + x1) / 2, y: (top - 0.6 + y1) / 2, z: (pz + zz) / 2, rx: -Math.atan2(dy, dz) }, { ao: false });
        }
      }
    }
  }
}

export interface Landmarks {
  group: Group;
  triangles: number;
  dispose: () => void;
}

export function buildLandmarks(mats: Materials): Landmarks {
  const group = new Group();
  group.name = 'landmarks';
  const parts: Parts = { fx: new Facades(), body: new Merge(), lit: new Merge() };
  for (const h of HEROES) {
    if (h.kind === 'needle') needle(parts, h);
    else if (h.kind === 'arena') arena(parts, h);
    else if (h.kind === 'pillar') pillar(parts, h);
    else bridge(parts, h);
  }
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
  put(parts.fx.build(), mats.std, 'landmarks-glass');
  put(parts.body.build(), mats.std, 'landmarks-body');
  put(parts.lit.build(), mats.bulb, 'landmarks-lit');
  return {
    group,
    triangles,
    dispose: () => {
      for (const g of geos) g.dispose();
    },
  };
}
