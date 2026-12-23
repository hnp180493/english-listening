// The leaves of the 3D town (2026-12-23, out of docs/drafts/scenery-research): the shapes of the trees and bushes, clipped
// hedges and balls, a clump of grass and a small flower. Shapes only: nature.ts stands the trees, growth.ts the grass.
//
// A crown is a few dark lobes (the inside) wrapped in opaque leaf shapes of two triangles each, laid over them like
// tiles and lifted at the tip: the outline breaks into leaves with no see-through texture (alpha-tested leaf cards cost a
// phone's GPU far more). Every normal points out from the crown's middle, so light falls over the whole crown as
// one soft mass, and the colour runs from a deep green under it to a light one on top.

import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, Vector3 } from 'three';
import type { TreeKind3 } from '../../../../core/town/colliders';
import { hash2 } from './coords';
import { Merge, shapes } from './merge';
import { C } from './palette3d';

const h1 = (i: number, s: number) => hash2(i, s, 733);

interface Lobe {
  x: number;
  y: number;
  z: number;
  r: number;
}

class Leaves {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  tri(a: Vector3, b: Vector3, c: Vector3, n: Vector3, ca: Color, cb: Color, cc: Color): void {
    // facing the way its normal points, so a material that draws one side only (a bought blossom tree) shows it too
    if (new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).dot(n) < 0) {
      [b, c] = [c, b];
      [cb, cc] = [cc, cb];
    }
    for (const [p, k] of [
      [a, ca],
      [b, cb],
      [c, cc],
    ] as const) {
      this.pos.push(p.x, p.y, p.z);
      this.nor.push(n.x, n.y, n.z);
      this.col.push(k.r, k.g, k.b);
    }
  }
  geometry(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.col, 3));
    return g;
  }
}

interface CrownLook {
  /** Under the crown, its side, its top. */
  deep: string;
  mid: string;
  top: string;
  /** How many leaf shapes, and how long each is. */
  leaves: number;
  size: number;
  far?: boolean;
}

/** A leafy crown over these lobes. */
function crown(lobes: readonly Lobe[], look: CrownLook): BufferGeometry {
  const out = new Leaves();
  const mid = lobes.reduce((m, l) => m.add(new Vector3(l.x, l.y, l.z).multiplyScalar(l.r ** 3)), new Vector3()).divideScalar(lobes.reduce((s, l) => s + l.r ** 3, 0));
  const y0 = Math.min(...lobes.map((l) => l.y - l.r));
  const y1 = Math.max(...lobes.map((l) => l.y + l.r));
  const deep = new Color(look.deep);
  const side = new Color(look.mid);
  const top = new Color(look.top);
  const tone = (p: Vector3, k: number): Color => {
    // (leaf next to leaf only a little lighter or darker: more, and a wood glitters as the camera moves past it)
    const t = Math.max(0, Math.min(1, (p.y - y0) / (y1 - y0) + (k - 0.5) * 0.11));
    const c = t < 0.55 ? deep.clone().lerp(side, t / 0.55) : side.clone().lerp(top, (t - 0.55) / 0.45);
    return c.multiplyScalar(0.965 + k * 0.07);
  };
  // light from all over the crown, a little of each lobe's own roundness, leaning up
  const normalAt = (p: Vector3, l: Lobe): Vector3 =>
    p
      .clone()
      .sub(mid)
      .normalize()
      .multiplyScalar(0.62)
      .add(new Vector3(p.x - l.x, p.y - l.y, p.z - l.z).normalize().multiplyScalar(0.5))
      .add(new Vector3(0, 0.22, 0))
      .normalize();
  const ico = new IcosahedronGeometry(1, look.far ? 0 : 1);
  const ip = ico.getAttribute('position');
  for (const l of lobes) {
    for (let i = 0; i < ip.count; i += 3) {
      const P = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(ip, i + k).multiplyScalar(l.r * (look.far ? 0.95 : 0.93)).add(new Vector3(l.x, l.y, l.z)));
      const c = P.map((p) => tone(p, 0.4).multiplyScalar(0.86));
      const N = P.map((p) => normalAt(p, l));
      for (let k = 0; k < 3; k++) {
        out.pos.push(P[k].x, P[k].y, P[k].z);
        out.nor.push(N[k].x, N[k].y, N[k].z);
        out.col.push(c[k].r, c[k].g, c[k].b);
      }
    }
  }
  ico.dispose();
  // the leaves: spread evenly over each lobe, none inside a neighbour
  const total = lobes.reduce((s, l) => s + l.r * l.r, 0);
  const up = new Vector3(0, 1, 0);
  lobes.forEach((l, li) => {
    const n = Math.round((look.leaves * l.r * l.r) / total);
    for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n;
      const a = i * 2.39996 + li;
      const rr = Math.sqrt(1 - v * v);
      const d = new Vector3(Math.cos(a) * rr, v, Math.sin(a) * rr);
      const p = new Vector3(l.x, l.y, l.z).addScaledVector(d, l.r * 0.94);
      if (lobes.some((o, oi) => oi !== li && Math.hypot(p.x - o.x, p.y - o.y, p.z - o.z) < o.r * 0.84)) continue;
      const k = i + li * 97;
      // hanging from the lobe: pointing down its side, turned a little at random, the tip lifted off it
      const down = up.clone().multiplyScalar(-1).addScaledVector(d, d.y);
      if (down.lengthSq() < 0.05) down.set(Math.cos(a * 1.7), 0, Math.sin(a * 1.7));
      down.normalize().applyAxisAngle(d, (h1(k, 1) - 0.5) * 2.2);
      const wide = new Vector3().crossVectors(d, down).normalize();
      const L = look.size * (0.75 + h1(k, 2) * 0.5);
      const W = L * 0.46;
      const lift = 0.3 + h1(k, 3) * 0.35;
      const tip = p.clone().addScaledVector(down, L * 0.62).addScaledVector(d, L * lift);
      const root = p.clone().addScaledVector(down, -L * 0.4).addScaledVector(d, -L * 0.08);
      const s1 = p.clone().addScaledVector(wide, W).addScaledVector(d, L * 0.1);
      const s2 = p.clone().addScaledVector(wide, -W).addScaledVector(d, L * 0.1);
      const nn = normalAt(p, l);
      const kk = h1(k, 4);
      const cr = tone(root, kk).multiplyScalar(0.93);
      const cs = tone(p, kk);
      const ct = tone(tip, kk).multiplyScalar(1.03);
      out.tri(root, s1, tip, nn, cr, cs, ct);
      out.tri(root, tip, s2, nn, cr, ct, cs);
    }
  });
  return out.geometry();
}

/**
 * A fir: drooping skirts of needles with a ragged hem, each a little lighter along its hem. (Few and soft folds: they
 * meet at the top, where many strong ones are stripes thinner than a pixel and glitter as the camera moves.)
 */
function fir(far: boolean): BufferGeometry {
  const out = new Leaves();
  const tiers = far ? 3 : 5;
  const spokes = far ? 7 : 9;
  const deep = new Color('#2f6b4c');
  const mid = new Color(C.pine);
  const hem = new Color('#8dbb6a');
  for (let t = 0; t < tiers; t++) {
    const k = t / (tiers - 1);
    const r = 0.52 * (1 - k * 0.68);
    const y = 0.36 + k * 0.78;
    const h = 0.5 - k * 0.1;
    const apex = new Vector3(0, y + h, 0);
    const ring: Vector3[] = [];
    for (let i = 0; i < spokes * 2; i++) {
      const a = (i / (spokes * 2)) * Math.PI * 2 + t * 0.35;
      const out2 = i % 2 === 0 ? 1 + h1(i + t * 40, 5) * 0.12 : 0.74;
      ring.push(new Vector3(Math.cos(a) * r * out2, y - (i % 2 === 0 ? 0.05 + h1(i + t * 40, 6) * 0.05 : -0.05), Math.sin(a) * r * out2));
    }
    const shade = deep.clone().lerp(mid, 0.25 + k * 0.5);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const turn = ((i + 0.5) / ring.length) * Math.PI * 2 + t * 0.35;
      const n = new Vector3(Math.cos(turn), 0.75, Math.sin(turn)).normalize();
      const c = (p: number) => (p % 2 === 0 ? mid.clone().lerp(hem, 0.38 + 0.3 * k) : mid.clone().multiplyScalar(0.95));
      out.tri(apex, b, a, n, shade, c(i + 1), c(i));
    }
    // its underside: never looked at, but it is what throws the shadow (materials.ts: only a leafy thing's far side casts,
    // and seen from a high sun a skirt has none). Plain and inside the hem: along the hem itself it threw a comb of thin
    // teeth on the skirt below, which glittered as the camera moved
    const under = deep.clone().multiplyScalar(0.7);
    const rim = (i: number) => new Vector3(Math.cos((i / spokes) * Math.PI * 2) * r * 0.64, y + 0.06, Math.sin((i / spokes) * Math.PI * 2) * r * 0.64);
    for (let i = 0; i < spokes; i++) out.tri(new Vector3(0, y + 0.06, 0), rim(i), rim(i + 1), new Vector3(0, -1, 0), under, under, under);
  }
  return out.geometry();
}

const ROUND: readonly Lobe[] = [
  { x: 0, y: 1.02, z: 0, r: 0.46 },
  { x: 0.3, y: 0.92, z: 0.12, r: 0.32 },
  { x: -0.3, y: 0.96, z: 0.12, r: 0.31 },
  { x: 0.02, y: 0.94, z: -0.31, r: 0.31 },
  { x: 0.05, y: 1.34, z: 0.04, r: 0.31 },
];
const BLOSSOM: readonly Lobe[] = [
  { x: 0, y: 1.0, z: 0, r: 0.4 },
  { x: 0.34, y: 0.98, z: 0.06, r: 0.3 },
  { x: -0.3, y: 1.02, z: 0.18, r: 0.3 },
  { x: -0.06, y: 0.98, z: -0.32, r: 0.29 },
  { x: 0.04, y: 1.26, z: 0.02, r: 0.28 },
];
const BUSH: readonly Lobe[] = [
  { x: 0, y: 0.19, z: 0, r: 0.24 },
  { x: 0.16, y: 0.14, z: 0.06, r: 0.18 },
  { x: -0.1, y: 0.13, z: 0.14, r: 0.17 },
];

/** A bush's lobes inside the circle a body stops at (core/town/colliders.ts TREE_R.bush 0.3): 0.3 / 0.365. */
const BUSH_FIT = 0.3 / 0.365;

/** A tree with leaves, its origin at the foot of the trunk; `far`: fewer, bigger leaves and fewer sides (nature.ts treeGeometry). */
export function leafyTree(kind: Exclude<TreeKind3, 'palm'>, far: boolean): BufferGeometry {
  const m = new Merge();
  let barkEnd = 0;
  const ring = far ? 5 : 8;
  if (kind !== 'bush') {
    const tall = kind === 'pine' ? 0.5 : 0.72;
    m.add(shapes.cyl(0.05, 0.078, tall, ring), C.trunk, { y: tall / 2 }, { ao: false });
    if (!far) {
      // roots spreading into the ground, a pair of branches under the crown
      m.add(shapes.cyl(0.066, 0.106, 0.1, ring), C.trunk, { y: 0.05 }, { shade: -0.05 });
      if (kind !== 'pine') {
        m.add(shapes.cyl(0.026, 0.04, 0.34, 5), C.trunk, { x: 0.11, y: 0.66, rz: -0.7 }, { ao: false });
        m.add(shapes.cyl(0.024, 0.036, 0.3, 5), C.trunk, { x: -0.1, y: 0.7, z: 0.05, rz: 0.7 }, { ao: false });
      }
    }
    barkEnd = m.vertexCount;
  }
  if (kind === 'pine') m.addColored(fir(far));
  else if (kind === 'blossom') m.addColored(crown(BLOSSOM, { deep: '#e79db4', mid: C.blossom, top: '#ffe3ea', leaves: far ? 130 : 450, size: far ? 0.21 : 0.12, far }));
  else if (kind === 'bush') m.addColored(crown(BUSH, { deep: '#4a8a42', mid: C.leafDeep, top: C.leaf, leaves: far ? 50 : 150, size: far ? 0.14 : 0.1, far }));
  else m.addColored(crown(ROUND, { deep: C.crownDeep, mid: C.crown, top: C.crownTop, leaves: far ? 150 : 600, size: far ? 0.21 : 0.122, far }));
  const g = m.build()!;
  const n = g.getAttribute('position').count;
  const bark = new Float32Array(n);
  bark.fill(1, 0, barkEnd);
  g.setAttribute('aBark', new BufferAttribute(bark, 1));
  // a bush is solid as a ball of TREE_R.bush round its foot (core/town/colliders.ts; a body stood half inside the leaves,
  // owner's picture, 2026-12-05): centred on the foot, its ragged leaves drawn in to that circle
  if (kind === 'bush') g.translate(-0.03, 0, -0.06).scale(BUSH_FIT * 0.95, BUSH_FIT * 1.05, BUSH_FIT * 0.95);
  return g;
}

// ── clipped things: hedges, balls in pots ──

const HEDGE = { deep: '#4a8a42', side: C.leafDeep, top: C.crownTop } as const;

/**
 * A clipped hedge: a dark box in leaves. `len` along x, `w` along z, its foot at y = 0; nothing reaches past
 * len × h × w (core/town/colliders.ts SCENERY_SIZE.hedge).
 */
export function leafyBox(len: number, h: number, w: number): BufferGeometry {
  const size = 0.13;
  /** Leaves to a square tile. */
  const density = 80;
  const out = new Leaves();
  // the core stands in by what the tips reach out
  const reach = size * 0.5;
  const hx = Math.max(0.02, len / 2 - reach);
  const hz = Math.max(0.02, w / 2 - reach);
  const top = h - reach;
  const X = new Vector3(1, 0, 0);
  const Y = new Vector3(0, 1, 0);
  const Z = new Vector3(0, 0, 1);
  const [deep, side, light] = [new Color(HEDGE.deep), new Color(HEDGE.side), new Color(HEDGE.top)];
  const tone = (p: Vector3, k: number): Color => {
    const t = Math.max(0, Math.min(1, p.y / h + (k - 0.5) * 0.16));
    const c = t < 0.6 ? deep.clone().lerp(side, t / 0.6) : side.clone().lerp(light, (t - 0.6) / 0.4);
    return c.multiplyScalar(0.95 + k * 0.1);
  };
  const keep = (p: Vector3) => p.set(Math.max(-len / 2, Math.min(len / 2, p.x)), Math.max(0.01, Math.min(h, p.y)), Math.max(-w / 2, Math.min(w / 2, p.z)));
  // each face: its normal, the two ways along it, half its size each way (no underside)
  const faces: { n: Vector3; u: Vector3; v: Vector3; hu: number; hv: number; mid: Vector3 }[] = [
    { n: Y, u: X, v: Z, hu: hx, hv: hz, mid: new Vector3(0, top, 0) },
    ...[1, -1].map((s) => ({ n: Z.clone().multiplyScalar(s), u: X, v: Y, hu: hx, hv: top / 2, mid: new Vector3(0, top / 2, s * hz) })),
    ...[1, -1].map((s) => ({ n: X.clone().multiplyScalar(s), u: Z, v: Y, hu: hz, hv: top / 2, mid: new Vector3(s * hx, top / 2, 0) })),
  ];
  let id = 0;
  for (const { n, u, v, hu, hv, mid } of faces) {
    const at = (a: number, b: number) => mid.clone().addScaledVector(u, a * hu).addScaledVector(v, b * hv);
    const q = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
    const c = q.map((p) => tone(p, 0.4).multiplyScalar(0.84));
    out.tri(q[0], q[1], q[2], n, c[0], c[1], c[2]);
    out.tri(q[0], q[2], q[3], n, c[0], c[2], c[3]);
    const count = Math.round(4 * hu * hv * density);
    for (let i = 0; i < count; i++, id++) {
      const s = ((i * 0.7549 + 0.5) % 1) * 2 - 1;
      const p = at(s, ((i * 0.5698 + 0.5) % 1) * 2 - 1);
      // hanging on the sides, any way round on the top
      const down = (n === Y ? X : Y).clone().negate().applyAxisAngle(n, n === Y ? h1(id, 1) * Math.PI * 2 : (h1(id, 1) - 0.5) * 2.2);
      const wide = new Vector3().crossVectors(n, down);
      const L = size * (0.75 + h1(id, 2) * 0.5);
      const k = h1(id, 4);
      const tip = keep(p.clone().addScaledVector(down, L * 0.62).addScaledVector(n, L * (0.12 + h1(id, 3) * 0.23)));
      const root = keep(p.clone().addScaledVector(down, -L * 0.4).addScaledVector(n, -L * 0.06));
      const s1 = keep(p.clone().addScaledVector(wide, L * 0.46).addScaledVector(n, L * 0.08));
      const s2 = keep(p.clone().addScaledVector(wide, -L * 0.46).addScaledVector(n, L * 0.08));
      const nn = n.clone().multiplyScalar(0.75).addScaledVector(u, s * 0.3).addScaledVector(Y, 0.25).normalize();
      const cr = tone(root, k).multiplyScalar(0.9);
      const cs = tone(p, k);
      const ct = tone(tip, k).multiplyScalar(1.05);
      out.tri(root, s1, tip, nn, cr, cs, ct);
      out.tri(root, tip, s2, nn, cr, ct, cs);
    }
  }
  return out.geometry();
}

/** A clipped ball of leaves about its middle, its furthest tip at `r`: pots, planters, a little tree on a stem. */
export const leafyBall = (r: number, leaves = 40): BufferGeometry =>
  shapes.custom(`leafy-ball-${r.toFixed(3)}-${leaves}`, () => {
    const g = crown([{ x: 0, y: 0, z: 0, r: 0.86 }], { deep: HEDGE.deep, mid: HEDGE.side, top: C.leaf, leaves, size: 0.62, far: true });
    const p = g.getAttribute('position');
    let tip = 0;
    for (let i = 0; i < p.count; i++) tip = Math.max(tip, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)));
    return g.scale(r / tip, r / tip, r / tip);
  });

/** The hedge above, made once for each size. */
export const hedgeShape = (len: number, h: number, w: number): BufferGeometry => shapes.custom(`leafy-hedge-${[len, h, w].map((v) => v.toFixed(3))}`, () => leafyBox(len, h, w));

// ── grass and flowers ──

/** A clump: `blades` bent blades, dark at the root and light at the tip (times the ground's own colour: the instance). */
export function clump(blades: number, high: number, spread: number): BufferGeometry {
  const out = new Leaves();
  // (a soft step from root to tip: with a strong one the lawn glittered as the camera moved over it)
  const root = new Color().setRGB(0.8, 0.83, 0.76);
  const mid = new Color().setRGB(0.98, 1.0, 0.92);
  const tip = new Color().setRGB(1.24, 1.2, 1.02);
  const n = new Vector3(0, 1, 0);
  for (let i = 0; i < blades; i++) {
    const a = i * 2.4 + h1(i, 11);
    const r = spread * Math.sqrt((i + 0.3) / blades);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const H = high * (0.62 + h1(i, 12) * 0.5) * (1 - 0.35 * (r / spread));
    const lean = 0.25 + h1(i, 13) * 0.5 + (r / spread) * 0.35;
    const la = a + (h1(i, 14) - 0.5) * 1.6;
    const dx = Math.cos(la);
    const dz = Math.sin(la);
    // the blade faces across its lean, about two fingers wide (thinner than a pixel or two it would only glitter)
    const w = 0.024 + h1(i, 15) * 0.01;
    const px = -dz * w;
    const pz = dx * w;
    const m1 = new Vector3(x + dx * H * lean * 0.3, H * 0.55, z + dz * H * lean * 0.3);
    const t = new Vector3(x + dx * H * lean, H, z + dz * H * lean);
    const a0 = new Vector3(x + px, 0, z + pz);
    const b0 = new Vector3(x - px, 0, z - pz);
    const a1 = m1.clone().add(new Vector3(px * 0.8, 0, pz * 0.8));
    const b1 = m1.clone().add(new Vector3(-px * 0.8, 0, -pz * 0.8));
    out.tri(a0, b0, b1, n, root, root, mid);
    out.tri(a0, b1, a1, n, root, mid, mid);
    out.tri(a1, b1, t, n, mid, mid, tip);
  }
  return out.geometry();
}

/** The flower below, made once: for beds, boxes and pots merged with their thing. */
export const flower = (): BufferGeometry => shapes.custom('leafy-flower', blossomGeometry);

/** A small flower 0.14 high: a stem, five petals, a yellow middle (white: tinted by its instance or its bed). */
export function blossomGeometry(): BufferGeometry {
  const out = new Leaves();
  const green = new Color(C.leafDeep);
  const white = new Color('#ffffff');
  const edge = new Color('#e9dfe4');
  const gold = new Color('#ffc94d');
  const n = new Vector3(0, 1, 0);
  const H = 0.13;
  out.tri(new Vector3(-0.007, 0, 0), new Vector3(0.007, 0, 0), new Vector3(0, H, 0), n, green, green, green);
  out.tri(new Vector3(0, 0, -0.007), new Vector3(0, 0, 0.007), new Vector3(0, H, 0), n, green, green, green);
  const c = new Vector3(0, H, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const at = (ang: number, r: number, y: number) => new Vector3(Math.cos(ang) * r, H + y, Math.sin(ang) * r);
    out.tri(c, at(a - 0.5, 0.034, 0.006), at(a, 0.05, 0.014), n, white, white, edge);
    out.tri(c, at(a, 0.05, 0.014), at(a + 0.5, 0.034, 0.006), n, white, edge, white);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    out.tri(new Vector3(0, H + 0.02, 0), new Vector3(Math.cos(a) * 0.014, H + 0.012, Math.sin(a) * 0.014), new Vector3(Math.cos(a + 1.571) * 0.014, H + 0.012, Math.sin(a + 1.571) * 0.014), n, gold, gold, gold);
  }
  return out.geometry();
}
