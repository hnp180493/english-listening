// Trees, bushes, grass tufts and flowers of the 3D town: a handful of shapes drawn many times each (instancing),
// swaying gently in the wind (materials.ts `sway`; none under reduced motion). Each kind is drawn per CELL × CELL
// tiles of the map (one instanced mesh each), so the camera and the shadow pass skip what they do not see: since the
// countryside grew round the town (72 × 72 tiles, 2026-11-22) most of the trees are far from the player.

import { BufferAttribute, Color, Group, InstancedMesh, Object3D, Sphere, type BufferGeometry } from 'three';
import type { TreeSpot, Tuft } from './layout';
import type { Materials } from './materials';
import { Merge, shadeColor, shapes } from './merge';
import { C, FLOWERS } from './palette3d';

/** A bush's lobes inside the circle a body stops at (core/town/colliders.ts TREE_R.bush 0.3): 0.3 / 0.365. */
export const BUSH_FIT = 0.3 / 0.365;

/**
 * The shape of each kind of tree, its origin at the foot of the trunk. `far`: the same tree for far off (treeLod),
 * the same lobes and colours with fewer sides each and the smallest bits left out (the branches, a blossom's flowers,
 * a palm's coconuts and ringed trunk): a fifth to a third of the triangles, the same outline from a distance.
 */
export function treeGeometry(kind: TreeSpot['kind'], far = false): BufferGeometry {
  const m = new Merge();
  // (the trunk's and the branches' vertices come first: the tree material leaves them out of the tree's own colour)
  let barkEnd = 0;
  // (sides round a trunk, and round and up a lobe)
  const ring = far ? 5 : 8;
  const ws = far ? 6 : 8;
  const hs = far ? 4 : 6;
  if (kind === 'pine') {
    m.add(shapes.cyl(0.06, 0.09, 0.42, ring), C.trunk, { y: 0.21 });
    barkEnd = m.vertexCount;
    const tiers: [number, number, number][] = [
      [0.46, 0.52, 0.5],
      [0.37, 0.46, 0.8],
      [0.26, 0.4, 1.07],
    ];
    tiers.forEach(([r, h, y], i) => m.add(shapes.cone(r, h, far ? 6 : 10), i === 1 ? C.pine : C.pineDeep, { y, ry: i * 0.4 }, { top: C.pine, shade: i * 0.05 }));
  } else if (kind === 'palm') {
    palmParts(m, far);
  } else if (kind === 'bush') {
    const bw = far ? 6 : 10;
    const bh = far ? 4 : 7;
    m.add(shapes.sphere(0.27, bw, bh), C.leafDeep, { y: 0.2, s: [1, 0.85, 1] }, { top: C.leaf });
    m.add(shapes.sphere(0.2, bw, bh), C.leafDeep, { x: 0.2, y: 0.15, z: 0.08, s: [1, 0.85, 1] }, { top: C.leaf });
    m.add(shapes.sphere(0.18, bw, bh), C.leafDeep, { x: -0.12, y: 0.14, z: 0.18, s: [1, 0.85, 1] }, { top: C.leaf });
  } else {
    const crown = kind === 'blossom' ? C.blossom : C.leafDeep;
    const top = kind === 'blossom' ? '#ffd9e6' : C.leaf;
    // (owner, 2026-12-10, next to AFK City's: a slim trunk and a crown of many clumps, each a shade of its own)
    m.add(shapes.cyl(0.055, 0.1, 0.74, ring), C.trunk, { y: 0.37 });
    if (!far) {
      m.add(shapes.cyl(0.03, 0.045, 0.34, 6), C.trunk, { x: 0.11, y: 0.72, rz: -0.65 });
      m.add(shapes.cyl(0.028, 0.04, 0.3, 6), C.trunk, { x: -0.1, y: 0.78, rz: 0.6 });
    }
    barkEnd = m.vertexCount;
    const lobes: [number, number, number, number, number][] = [
      [0, 1.02, 0, 0.4, 0],
      [0.3, 0.9, 0.1, 0.3, -0.05],
      [-0.27, 0.93, 0.17, 0.3, 0.04],
      [0.04, 1.38, -0.05, 0.3, 0.08],
      [-0.14, 1.12, -0.3, 0.27, -0.04],
      [0.2, 1.2, 0.24, 0.25, 0.06],
      [-0.05, 0.76, 0.22, 0.23, -0.1],
    ];
    for (const [x, y, z, r, sh] of lobes) m.add(shapes.sphere(r, ws, hs), crown, { x, y, z }, { top, shade: sh });
    if (kind === 'blossom' && !far) {
      // a few white flowers in the crown
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        m.add(shapes.sphere(0.05, 6, 4), '#ffffff', { x: Math.cos(a) * 0.4, y: 0.95 + Math.sin(i * 1.7) * 0.25, z: Math.sin(a) * 0.4 }, { ao: false });
      }
    }
  }
  const g = m.build()!;
  const n = g.getAttribute('position').count;
  const bark = new Float32Array(n);
  bark.fill(1, 0, Math.min(barkEnd, n));
  g.setAttribute('aBark', new BufferAttribute(bark, 1));
  // a bush is solid as a ball of TREE_R.bush round its foot (core/town/colliders.ts): its three lobes reached 0.4 to
  // one side, so a body stood half inside the leaves (owner's picture, 2026-12-05). Centred on the foot (the lobes'
  // enclosing circle: 0.365 round (0.03, 0.075)) and brought to that radius.
  if (kind === 'bush') g.translate(-0.03, 0, -0.075).scale(BUSH_FIT, BUSH_FIT, BUSH_FIT);
  return g;
}

/**
 * A palm: a ringed trunk leaning towards +x, a crown of drooping fronds (two greens) and coconuts. About 1.8 tall.
 * `far`: a plain trunk in three pieces, each frond two blades, no coconuts.
 */
function palmParts(m: Merge, far = false): void {
  const H = 1.7;
  const lean = 0.34;
  const N = far ? 3 : 7;
  const pt = (t: number): [number, number] => [lean * t * t, H * t];
  for (let k = 0; k < N; k++) {
    const [x0, y0] = pt(k / N);
    const [x1, y1] = pt((k + 1) / N);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const r0 = 0.15 - 0.07 * (k / N);
    const r1 = 0.15 - 0.07 * ((k + 1) / N);
    m.add(shapes.cyl(r1, r0, Math.hypot(dx, dy) * 1.04, far ? 5 : 8), k % 2 && !far ? C.palmRing : C.palmTrunk, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rz: -Math.atan2(dx, dy) }, { ao: k === 0 });
  }
  const [tx, ty] = pt(1);
  const FR = 8;
  for (let f = 0; f < FR; f++) {
    const a = (f / FR) * Math.PI * 2 + 0.3;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const col = f % 2 ? C.palmLeaf : C.palmLeafDeep;
    // a frond: leaf-shaped flat blobs along an arc that rises, then bends down
    let px = 0;
    let py = 0;
    let ang = 0.5 - (f % 3) * 0.12;
    const segs = far ? 2 : 4;
    for (let s = 0; s < segs; s++) {
      const L = far ? 0.4 : 0.2;
      const nx = px + Math.cos(ang) * L;
      const ny = py + Math.sin(ang) * L;
      const size = far ? 0.24 - s * 0.03 : 0.13 - s * 0.012;
      const mx = (px + nx) / 2;
      const my = (py + ny) / 2;
      // placed in the frond's own plane (local x outwards, y up), then turned about Y to its direction
      m.add(shapes.sphere(size, far ? 5 : 6, far ? 3 : 4), col, { x: tx + ca * mx, y: ty + my + 0.02, z: -sa * mx, ry: a, rz: ang, s: [1.5, 0.16, 0.8] }, { ao: false });
      px = nx;
      py = ny;
      ang -= far ? 0.84 : 0.42;
    }
  }
  m.add(shapes.sphere(0.07, 6, 4), C.palmLeaf, { x: tx, y: ty + 0.04 }, { ao: false });
  if (far) return;
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + 0.4;
    m.add(shapes.sphere(0.06, 6, 5), C.coconut, { x: tx + Math.cos(a) * 0.09, y: ty - 0.07, z: Math.sin(a) * 0.09 }, { ao: false });
  }
}

function tuftGeometry(): BufferGeometry {
  const m = new Merge();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    m.add(shapes.cone(0.03, 0.17, 4), i % 2 ? C.grassLight : C.grass, { x: Math.cos(a) * 0.04, y: 0.07, z: Math.sin(a) * 0.04, rx: Math.sin(a) * 0.35, rz: -Math.cos(a) * 0.35 }, { ao: false });
  }
  return m.build()!;
}

function flowerGeometry(): BufferGeometry {
  const m = new Merge();
  m.add(shapes.cyl(0.008, 0.01, 0.12, 4), C.leafDeep, { y: 0.06 }, { ao: false });
  m.add(shapes.cyl(0.06, 0.05, 0.025, 5), '#ffffff', { y: 0.125 }, { ao: false });
  m.add(shapes.sphere(0.024, 5, 3), '#ffd54a', { y: 0.14 }, { ao: false });
  return m.build()!;
}

export interface Nature {
  group: Group;
  dispose: () => void;
  /** Draw only this share (0 … 1) of the trees ("Đồ họa": a lighter level draws fewer); the rest of each cell's list is skipped. */
  setShare?: (share: number) => void;
  /**
   * Far off, lighter (treeLod): each cell whose nearest edge is further than `far` from the camera draws its far
   * shape (trees) or nothing (tufts). Call each frame with where the camera is; changes only what is visible.
   */
  lod?: (cam: { x: number; y: number; z: number }, far: number) => void;
}

/**
 * How far off (world units) a tree is drawn in its far shape: where a tree of 1.6 stands about `px` CSS pixels tall
 * on a stage `viewH` high, through a lens of `fovDeg`. At 40 px a lobe is a few pixels across: its sides are not seen.
 */
export function treeLod(viewH: number, fovDeg: number, px = 40): number {
  const k = 2 * Math.tan(((fovDeg * Math.PI) / 180) / 2);
  return (1.6 * Math.max(1, viewH)) / (k * px);
}

/** Grass tufts and flowers stop a little further out than the trees change (they are a few pixels tall there). */
export const TUFT_LOD = 1.25;

/** A cell switches only once the camera is this much (a share of `far`) past its edge: no flicker on the line. */
const LOD_SLACK = 0.06;

interface LodCell {
  near: InstancedMesh;
  /** The far shape (trees) or null (tufts: nothing far off). */
  far: InstancedMesh | null;
  sphere: Sphere;
  isFar: boolean;
}

function lodCells(cells: LodCell[], scale = 1): Nature['lod'] {
  return (cam, far) => {
    const f = far * scale;
    for (const c of cells) {
      const d = Math.hypot(cam.x - c.sphere.center.x, cam.y - c.sphere.center.y, cam.z - c.sphere.center.z) - c.sphere.radius;
      const isFar = c.isFar ? d > f * (1 - LOD_SLACK) : d > f * (1 + LOD_SLACK);
      if (isFar === c.isFar) continue;
      c.isFar = isFar;
      c.near.visible = !isFar;
      if (c.far) c.far.visible = isFar;
    }
  };
}

const o = new Object3D();

/** Tiles per side of a cell of nature (one instanced mesh per kind per cell, culled as a whole). */
export const CELL = 12;

/** The items grouped by the cell of the map they stand in. */
export function byCell<T extends { x: number; z: number }>(items: readonly T[], size = CELL): T[][] {
  const cells = new Map<string, T[]>();
  for (const it of items) {
    const k = `${Math.floor(it.x / size)},${Math.floor(it.z / size)}`;
    let list = cells.get(k);
    if (!list) cells.set(k, (list = []));
    list.push(it);
  }
  return [...cells.values()];
}

/** How high the ground is under a point (the hill: data/townWorld.ts groundHeight); flat when not given. */
export type Lift = (x: number, z: number) => number;
const FLAT: Lift = () => 0;

/** Warm crowns: gold, amber and rust, by share (seaside parks in a mild autumn, never one even green). */
export const WARM_CROWNS: readonly { hex: string; share: number }[] = [
  { hex: '#e8b83c', share: 0.48 },
  { hex: '#de8c3a', share: 0.37 },
  { hex: '#b8663e', share: 0.15 },
];
/** The size of a grove (tiles): warm trees stand together in some of them, not one here and there. */
export const GROVE = 9;
/** The share of groves that turn warm, and of the round trees in such a grove that do. */
export const WARM_GROVES = 0.24;
export const WARM_IN_GROVE = 0.7;

const groveHash = (gx: number, gz: number): number => {
  const v = Math.sin(gx * 127.1 + gz * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Whether a round tree at this spot turns warm (pure: tested). */
export function isWarm(s: { x: number; z: number; seed: number }): boolean {
  const g = groveHash(Math.floor(s.x / GROVE), Math.floor(s.z / GROVE));
  return g < WARM_GROVES && (s.seed * 13.7) % 1 < WARM_IN_GROVE;
}

const LEAF_DEEP = new Color(C.leafDeep);

/**
 * A tree's own colour (the instance colour; the tree material puts it on the crown only). Greens vary a little from
 * tree to tree as before; round trees in a warm grove turn gold, amber or rust: their colour is the crown's target over
 * the crown's own green (linear light, per channel), so the crown lands on the target and keeps its lobes' shading.
 */
export function crownTint(kind: TreeSpot['kind'], s: { x: number; z: number; seed: number }): Color {
  if (kind === 'round' && isWarm(s)) {
    let r = (s.seed * 29.3) % 1;
    const pick = WARM_CROWNS.find((w) => (r -= w.share) < 0) ?? WARM_CROWNS[0];
    const t = new Color(pick.hex);
    shadeColor(t, -((s.seed * 5.1) % 1) * 0.12);
    return new Color(Math.min(6, t.r / LEAF_DEEP.r), Math.min(6, t.g / LEAF_DEEP.g), Math.min(6, t.b / LEAF_DEEP.b));
  }
  const c = new Color('#ffffff');
  shadeColor(c, -s.seed * 0.22);
  if (kind === 'round') c.lerp(new Color(s.seed > 0.55 ? '#c8e878' : s.seed > 0.3 ? '#e8ffd0' : '#9ecf6a'), 0.35);
  else if (kind === 'pine') c.lerp(new Color(s.seed > 0.5 ? '#2d5a38' : '#1e4a2e'), 0.2);
  else if (kind === 'palm') c.lerp(new Color(s.seed > 0.5 ? '#6a9a3a' : '#4a7a28'), 0.15);
  return c;
}

/** The cells palms are grouped in (tiles): three of the other trees' cells a side. */
export const PALM_CELL = CELL * 3;

/** One instanced mesh per kind of tree and cell of the map, each tree a little different (size, turn, colour), standing on the ground. */
export function buildTrees(spots: readonly TreeSpot[], mats: Materials, castShadow = true, lift: Lift = FLAT): Nature {
  const group = new Group();
  group.name = 'trees';
  const geos: BufferGeometry[] = [];
  const cells: LodCell[] = [];
  const kinds: TreeSpot['kind'][] = ['round', 'pine', 'bush', 'blossom', 'palm'];
  for (const kind of kinds) {
    const all = spots.filter((s) => s.kind === kind);
    if (all.length === 0) continue;
    const geo = treeGeometry(kind);
    const farGeo = treeGeometry(kind, true);
    geos.push(geo, farGeo);
    // (palms stand in thin lines along the shores, a few to a cell: bigger cells for them, so a beach of palms is a
    // few draw calls, not one for every stretch of it)
    for (const cell of byCell(all, kind === 'palm' ? PALM_CELL : CELL)) {
      // (by their own random number: the first few of a cell are a scatter of it, not one corner)
      const list = [...cell].sort((a, b) => a.seed - b.seed);
      const inst = new InstancedMesh(geo, mats.tree, list.length);
      inst.userData.full = list.length;
      list.forEach((s, i) => {
        o.position.set(s.x, lift(s.x, s.z), s.z);
        o.rotation.set(0, s.seed * Math.PI * 2, 0);
        // AFK park read: taller/shorter mix, slight non-uniform scale (owner 2026-12-11 "nhìn mà ham")
        const tall = 0.75 + s.seed * 0.55;
        const fat = 0.85 + ((s.seed * 7) % 1) * 0.35;
        o.scale.set(s.scale * fat, s.scale * tall, s.scale * fat);
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
        inst.setColorAt(i, crownTint(kind, s));
      });
      inst.castShadow = castShadow;
      inst.receiveShadow = true;
      inst.computeBoundingSphere();
      inst.name = `trees-${kind}`;
      // the same trees in the far shape: the same matrices and colours (one buffer each on the GPU), hidden until far
      const farInst = new InstancedMesh(farGeo, mats.tree, list.length);
      farInst.instanceMatrix = inst.instanceMatrix;
      farInst.instanceColor = inst.instanceColor;
      farInst.userData.full = list.length;
      farInst.castShadow = castShadow;
      farInst.receiveShadow = true;
      farInst.boundingSphere = inst.boundingSphere!.clone();
      farInst.visible = false;
      farInst.name = `trees-${kind}-far`;
      group.add(inst, farInst);
      cells.push({ near: inst, far: farInst, sphere: inst.boundingSphere!, isFar: false });
    }
  }
  return {
    group,
    lod: lodCells(cells),
    dispose: () => {
      for (const g of geos) g.dispose();
      group.children.forEach((c) => (c as InstancedMesh).dispose());
    },
    setShare: (share) => {
      const k = Math.max(0, Math.min(1, share));
      for (const c of group.children) {
        const m = c as InstancedMesh;
        const full = typeof m.userData.full === 'number' ? m.userData.full : m.count;
        m.count = Math.ceil(full * k);
      }
    },
  };
}

/** Grass tufts and little flowers on the free grass. */
export function buildTufts(list: readonly Tuft[], mats: Materials, lift: Lift = FLAT): Nature {
  const group = new Group();
  group.name = 'tufts';
  const geos: BufferGeometry[] = [];
  const cells: LodCell[] = [];
  const grass = list.filter((t) => t.kind === 'grass');
  const flowers = list.filter((t) => t.kind === 'flower');
  const make = (geo: BufferGeometry, all: readonly Tuft[], tint: (t: Tuft) => Color) => {
    if (all.length === 0) return;
    geos.push(geo);
    for (const items of byCell(all)) {
      const inst = new InstancedMesh(geo, mats.sway, items.length);
      items.forEach((t, i) => {
        o.position.set(t.x, lift(t.x, t.z), t.z);
        o.rotation.set(0, t.rot, 0);
        o.scale.setScalar(t.s);
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
        inst.setColorAt(i, tint(t));
      });
      inst.receiveShadow = true;
      inst.computeBoundingSphere();
      group.add(inst);
      cells.push({ near: inst, far: null, sphere: inst.boundingSphere!, isFar: false });
    }
  };
  make(tuftGeometry(), grass, (t) => shadeColor(new Color('#ffffff'), (t.s - 1) * 0.4));
  make(flowerGeometry(), flowers, (t) => new Color(FLOWERS[t.c % FLOWERS.length]));
  return {
    group,
    lod: lodCells(cells, TUFT_LOD),
    dispose: () => {
      for (const g of geos) g.dispose();
      group.children.forEach((c) => (c as InstancedMesh).dispose());
    },
  };
}
