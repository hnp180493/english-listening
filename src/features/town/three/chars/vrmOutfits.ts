// The date and home outfits on a VRoid avatar (./outfits.ts says who wears what; docs/town.md "Đồ hẹn hò và đồ ở nhà").
// Built the way the wedding's clothes are (./vrmWedding.ts: the body read once at rest, every piece skinned to the
// avatar's own bones, her own top put away while ours is on): a knit sweater over a tee, a satin blouse with flutter
// sleeves, a sundress with a short cardigan, an oversized hoodie. Only the avatar's TOP (and, for a dress, its bottoms)
// is hidden; its shoes, face, hair and body are never touched.

import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Matrix3,
  Matrix4,
  Quaternion,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type SkinnedMesh,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MToonMaterial, type VRM } from '@pixiv/three-vrm';
import type { Object3D } from 'three';
import { cutoutOf, pictureColor, type BodyMeasures, type Dressed, type RestRig } from './vrmGarments';
import { liftOver, panelTurn, type LegPoint } from './clothClear';
import { outfitFor, type OutfitStyle, type SceneOutfit } from './outfits';
import {
  H,
  Kit,
  Push,
  Spring,
  TAU,
  copySurface,
  darker,
  gridGeometry,
  radialTable,
  scanBody,
  smooth,
  spineChain,
  spineSkin,
  tableCz,
  tableR,
  toon,
  skirtKick,
  skirtPoint,
  skirtWeights,
  SKIRT_DIRS,
  SKIRT_FALL,
  type Human,
  type Scan,
  type Skin,
  type SkirtSpec,
} from './vrmWedding';

/* ------------------------------------------------------------------------------------------------------------------ */
/* Painted detail (canvas, once per style, shared; none in a test)                                                    */
/* ------------------------------------------------------------------------------------------------------------------ */

const cache = new Map<string, Texture | null>();

function make(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): Texture | null {
  if (cache.has(key)) return cache.get(key) ?? null;
  cache.set(key, null);
  if (typeof document === 'undefined') return null;
  try {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    if (!g) return null;
    draw(g);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 4;
    cache.set(key, t);
    return t;
  } catch {
    return null;
  }
}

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

/** A knit: fine vertical ribs and a little wool noise, white (the material's colour tints it). Tiles. */
function knitTexture(): Texture | null {
  return make('knit', 128, 128, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 128, 128);
    const r = rnd(11);
    // ribs: pairs of a darker and a lighter line, 4 px a rib
    for (let x = 0; x < 128; x += 4) {
      g.fillStyle = 'rgba(120,100,140,0.2)';
      g.fillRect(x + 2, 0, 1.4, 128);
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillRect(x, 0, 1.2, 128);
    }
    // the knit's little v-stitches along each rib
    g.strokeStyle = 'rgba(110,90,130,0.1)';
    g.lineWidth = 0.8;
    for (let y = 0; y < 128; y += 5) {
      for (let x = 0; x < 128; x += 4) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 1.5, y + 2.5);
        g.lineTo(x + 3, y);
        g.stroke();
      }
    }
    g.fillStyle = 'rgba(120,100,130,0.05)';
    for (let k = 0; k < 220; k++) g.fillRect(r() * 128, r() * 128, 1.5, 1.5);
  });
}

/** A fleece: a soft fine grain. Tiles. */
function fleeceTexture(): Texture | null {
  return make('fleece', 128, 128, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 128, 128);
    const r = rnd(5);
    for (let k = 0; k < 900; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(140,120,90,0.06)' : 'rgba(255,255,255,0.35)';
      g.fillRect(r() * 128, r() * 128, 1.2, 1.2);
    }
  });
}

/** A pale yellow cotton with small sunflowers scattered over it (the dress's own print). Tiles. */
function printTexture(ground: string, ink: string): Texture | null {
  return make(`print:${ground}:${ink}`, 256, 256, (g) => {
    g.fillStyle = ground;
    g.fillRect(0, 0, 256, 256);
    const r = rnd(3);
    const flower = (x: number, y: number, s: number): void => {
      const petals = 10;
      g.fillStyle = ink;
      for (let k = 0; k < petals; k++) {
        const a = (k / petals) * TAU;
        g.beginPath();
        g.ellipse(x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7, s * 0.5, s * 0.22, a, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#8a5a22';
      g.beginPath();
      g.arc(x, y, s * 0.42, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(90,150,70,0.9)';
      g.beginPath();
      g.ellipse(x + s * 1.2, y + s * 0.9, s * 0.55, s * 0.2, 0.7, 0, TAU);
      g.fill();
    };
    // a half-drop repeat: even, so it does not read as random spots
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) flower(col * 85 + (row % 2 ? 42 : 0) + 20 + r() * 5, row * 85 + 26 + r() * 5, 11 + r() * 2);
    // (and the odd little bud between)
    g.fillStyle = 'rgba(240,185,11,0.8)';
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      g.beginPath();
      g.arc(col * 85 + (row % 2 ? 0 : 42) + 20, row * 85 + 68, 3, 0, TAU);
      g.fill();
    }
  });
}

/** A film strip patch: a black rounded rectangle with the white holes of a film along its two edges. Not tiled. */
function patchTexture(): Texture | null {
  const t = make('patch', 128, 96, (g) => {
    g.fillStyle = 'rgba(0,0,0,0)';
    g.clearRect(0, 0, 128, 96);
    g.fillStyle = '#1b1a1c';
    g.beginPath();
    g.roundRect(4, 4, 120, 88, 8);
    g.fill();
    g.fillStyle = '#f4efe4';
    for (let x = 12; x < 120; x += 17) {
      g.fillRect(x, 10, 9, 9);
      g.fillRect(x, 77, 9, 9);
    }
    g.strokeStyle = '#f4efe4';
    g.lineWidth = 3;
    g.strokeRect(14, 28, 100, 40);
  });
  if (t) t.wrapS = t.wrapT = 1001; // ClampToEdgeWrapping
  return t;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Dressing                                                                                                           */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Which of the avatar's own clothes are put away for an outfit (by the name of the material). */
function hideFor(st: OutfitStyle): RegExp {
  return st.kind === 'sundress' ? /Tops|Bottoms|Slacks/i : /Tops/i;
}

/**
 * Dress an avatar for a date or at home: the outfit `who` (a place id) has for `scene`, or null (nothing is made: they
 * keep what they wear).
 */
export function dressOutfit(scene: SceneOutfit, vrm: VRM, frame: Object3D, b: BodyMeasures, rig: RestRig, who: string): Dressed | null {
  const st = outfitFor(who, scene);
  if (!st) return null;
  const kit = new Kit(vrm, rig, frame);
  const updates: ((dt: number) => void)[] = [];
  /** The body could not be read: nothing is put on (they keep their own clothes, an apron included). */
  const none = (): null => {
    kit.dispose();
    return null;
  };
  let scan: Scan;
  try {
    scan = scanBody(vrm, frame);
  } catch {
    return none();
  }
  if (scan.n === 0 || !vrm.humanoid.getNormalizedBoneNode('hips') || !rig.rel('hips')) return none();
  const T = b.tall;
  const ground = b.ground ?? 0;
  const waistY = b.hipsY + T * 0.045;
  const chain = spineChain(kit);
  const band = T * 0.03;
  const hips = kit.h('hips');
  const off = T * 0.006;

  // her own top (and a dress's bottoms) put away: the skin under them is whole (the wedding checked it)
  const gone = hideFor(st);
  const hidden = scan.clothMeshes.filter((m) => {
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x?.name ?? '');
    return m.visible && mats.length > 0 && mats.every((n) => gone.test(n));
  });
  for (const m of hidden) m.visible = false;
  const hiddenV = new Uint8Array(scan.n);
  for (const m of hidden) {
    const at = scan.srcs.findIndex((s) => s.mesh === m);
    if (at < 0) continue;
    const from = scan.srcs[at].base;
    const to = at + 1 < scan.srcs.length ? scan.srcs[at + 1].base : scan.n;
    hiddenV.fill(1, from, to);
  }
  // her own trousers: what lies above the new top's hem line is drawn in a little, so nothing pokes through it
  /** The avatar's own points moved while this is worn (its trousers, its hair), as they were: given back by dispose. */
  const moved: { at: BufferAttribute; was: Float32Array }[] = [];
  const putAway: SkinnedMesh[] = [];
  const masks: Texture[] = [];
  const recoloured: { mesh: SkinnedMesh; was: SkinnedMesh['material'] }[] = [];
  if (st.kind !== 'sundress') {
    const hemLine = st.kind === 'sweater' || st.kind === 'pullover' ? b.legTop - T * 0.055 : st.kind === 'blouse' ? b.legTop - T * 0.075 : st.kind === 'layers' ? b.legTop - T * 0.03 : st.kind === 'wrap' ? b.legTop - T * 0.06 : b.legTop - T * 0.07;
    const cut = hemLine + T * 0.012;
    const matsOf = (m: SkinnedMesh): string[] => (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x?.name ?? '');
    const longTrousers = scan.clothMeshes.find((m) => m.visible && matsOf(m).every((n) => /Slacks/i.test(n)));
    const trouserColor = longTrousers ? pictureColor(longTrousers) : null;
    for (const m of scan.clothMeshes) {
      const mats = matsOf(m);
      if (!m.visible || hidden.includes(m) || !mats.every((n) => /Bottoms|Slacks/i.test(n))) continue;
      // (a pair of shorts over long trousers: the trousers have no seat of their own under it, so it stays, in their
      // colour; a seated hip showed a hole without it. Their colour not read (no canvas): put away whole)
      if (longTrousers && mats.every((n) => !/Slacks/i.test(n))) {
        const mask = trouserColor ? cutoutOf(m) : null;
        if (!trouserColor || !mask) {
          m.visible = false;
          putAway.push(m);
          continue;
        }
        // (their own material, for how it cuts the see-through parts out, with only the picture and the colour changed)
        const mat = (Array.isArray(m.material) ? m.material[0] : m.material).clone() as MToonMaterial;
        mat.map = mask;
        mat.shadeMultiplyTexture = mask;
        mat.color.set(trouserColor);
        mat.shadeColorFactor.set(darker(trouserColor, 0.85));
        masks.push(mask);
        kit.materials.push(mat);
        recoloured.push({ mesh: m, was: m.material });
        m.material = mat;
      }
      const at = scan.srcs.findIndex((x) => x.mesh === m);
      if (at < 0) continue;
      const base = scan.srcs[at].base;
      const g = m.geometry;
      const idx = g.index;
      if (!idx) continue;
      const at3 = g.getAttribute('position');
      const nr = g.getAttribute('normal');
      if (!(at3 instanceof BufferAttribute) || !nr) continue;
      // (drawn in under the top, not cut off there: cut, a seated hip showed a hole between the top and the thigh)
      const per = Math.hypot(m.matrixWorld.elements[0], m.matrixWorld.elements[1], m.matrixWorld.elements[2]) / Math.hypot(frame.matrixWorld.elements[0], frame.matrixWorld.elements[1], frame.matrixWorld.elements[2]);
      moved.push({ at: at3, was: Float32Array.from(at3.array as ArrayLike<number>) });
      for (const v of new Set(Array.from(idx.array))) {
        const d = (T * 0.016 * smooth(cut - T * 0.012, cut + T * 0.03, scan.pos[(base + v) * 3 + 1])) / per;
        if (d > 0) at3.setXYZ(v, at3.getX(v) - nr.getX(v) * d, at3.getY(v) - nr.getY(v) * d, at3.getZ(v) - nr.getZ(v) * d);
      }
      at3.needsUpdate = true;
    }
  }
  /** What the clothes are measured on and copied from: the body without what was put away. */
  const body = (k: number): boolean => !scan.soft[k] && !hiddenV[k];
  /** The avatar's skin alone (not any cloth, hidden or not). */
  const skinOnly = (k: number): boolean => !scan.soft[k] && !scan.cloth[k];

  const along = (k: number, from: Human, to: Human): number => {
    const a = kit.at(kit.h(from));
    const z = kit.at(kit.h(to));
    const d = z.clone().sub(a);
    const p = new Vector3(scan.pos[k * 3], scan.pos[k * 3 + 1], scan.pos[k * 3 + 2]).sub(a);
    return p.dot(d) / Math.max(1e-6, d.lengthSq());
  };
  const isDom = (k: number, ...names: Human[]) => names.some((n) => scan.dom[k] === H(n));

  // the torso measured ring by ring (the wedding's: its skin and what of her clothes is still on)
  const torsoSet = new Set<number>(['hips', 'spine', 'chest', 'upperChest', 'neck', 'leftShoulder', 'rightShoulder', 'leftUpperLeg', 'rightUpperLeg'].map((n) => H(n as Human)));
  const tx: number[] = [];
  const ty: number[] = [];
  const tz: number[] = [];
  for (let k = 0; k < scan.n; k++) {
    if (!body(k) || !torsoSet.has(scan.dom[k])) continue;
    const x = scan.pos[k * 3];
    if (Math.abs(x) > b.shoulderHalf * 1.05) continue;
    if ((scan.dom[k] === H('leftUpperLeg') || scan.dom[k] === H('rightUpperLeg')) && scan.pos[k * 3 + 1] < b.legTop - T * 0.09) continue;
    tx.push(x);
    ty.push(scan.pos[k * 3 + 1]);
    tz.push(scan.pos[k * 3 + 2]);
  }
  const yLow = b.legTop - T * 0.09;
  const yHigh = b.neckY + T * 0.035;
  const torso = radialTable(tx, ty, tz, tx.length, yLow, yHigh, 34, 40);
  const ring = (y: number, a: number, d: number): [number, number, number] => {
    const r = tableR(torso, y, a) + d;
    return [Math.sin(a) * r, y, tableCz(torso, y) + Math.cos(a) * r];
  };
  /** The angle (−π…π) from the front (0) of an angle round the body. */
  const fromFront = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

  /** Skin on the spine's bones at each vertex's height, for a whole geometry of the torso. */
  /** Near the hips a hem also follows the thigh (the legs swing under it): up to half its weight, by the height. */
  const withThigh = (s: Skin, x: number, y: number): Skin => {
    const a = 0.5 * smooth(b.legTop + T * 0.02, b.legTop - T * 0.06, y);
    if (a < 1e-4) return s;
    const th = kit.h(x > 0 ? 'leftUpperLeg' : 'rightUpperLeg');
    return [...s.map(([bb, w]) => [bb, w * (1 - a)] as [number, number]), [th, a] as [number, number]].sort((q, r) => r[1] - q[1]).slice(0, 4);
  };
  const spined = (geo: BufferGeometry): Skin[] => {
    const p = geo.getAttribute('position');
    return Array.from({ length: p.count }, (_, v) => withThigh(spineSkin(chain, p.getY(v), band), p.getX(v), p.getY(v)));
  };
  /** The same, and the shoulders' tops move with the shoulders a little. */
  const shouldered = (geo: BufferGeometry): Skin[] => {
    const p = geo.getAttribute('position');
    return Array.from({ length: p.count }, (_, v) => {
      const x = p.getX(v);
      const s = withThigh(spineSkin(chain, p.getY(v), band), x, p.getY(v));
      const k = smooth(b.shoulderHalf * 0.45, b.shoulderHalf * 0.85, Math.abs(x)) * smooth(b.shoulderY - T * 0.1, b.shoulderY, p.getY(v)) * 0.5;
      if (k < 1e-4) return s;
      const sh = kit.h(x > 0 ? 'leftShoulder' : 'rightShoulder');
      const mixed = s.map(([bb, w]) => [bb, w * (1 - k)] as [number, number]);
      const have = mixed.find((q) => q[0] === sh);
      if (have) have[1] += k;
      else mixed.push([sh, k]);
      return mixed.sort((q, r) => r[1] - q[1]).slice(0, 4);
    });
  };
  const whole = (geo: BufferGeometry, bone: number): Skin[] => Array.from({ length: geo.getAttribute('position').count }, () => [[bone, 1]] as Skin);

  /**
   * A tube round the torso from the top edge `top(a)` to the bottom edge `hem(a)` (heights), `out(y, a)` off the body, a
   * gap `gap(y)` (radians) left open at the front when it is not a closed ring. `uv`: texture repeats round and down.
   */
  const tube = (top: (a: number) => number, hem: (a: number) => number, out: (y: number, a: number) => number, mat: MToonMaterial, rep: readonly [number, number], opts: { rows?: number; cols?: number; gap?: (y: number) => number } = {}): BufferGeometry => {
    const R = opts.rows ?? 20;
    const C = opts.cols ?? 49;
    const gapAt = opts.gap;
    const angle = (i: number, y: number): number => {
      const g = gapAt ? gapAt(y) : 0;
      return g + (i / (C - 1)) * (TAU - 2 * g);
    };
    // (the heights depend on the angle, the angle on the height of an open front: the gap is taken at the row's middle)
    const yAt = (i: number, j: number): number => {
      const g = gapAt ? gapAt((top(Math.PI) + hem(Math.PI)) / 2) : 0;
      const a = g + (i / (C - 1)) * (TAU - 2 * g);
      const t = top(a);
      return t + ((hem(a) - t) * j) / (R - 1);
    };
    const geo = gridGeometry(
      R,
      C,
      !gapAt,
      (i, j) => {
        const y = yAt(i, j);
        return ring(y, angle(i, y), out(y, angle(i, y)));
      },
      (i, j) => [(i / (C - 1)) * rep[0], (j / (R - 1)) * rep[1]],
    );
    kit.add(geo, shouldered(geo), mat);
    return geo;
  };

  /** How thick the arm is at a fraction `t` of the upper arm (how far its skin reaches from the axis). */
  const armRadius = (side: 'left' | 'right', t: number, forearm = false): number => {
    const a = kit.at(kit.h(forearm ? `${side}LowerArm` : `${side}UpperArm`));
    const z = kit.at(kit.h(forearm ? `${side}Hand` : `${side}LowerArm`));
    const axis = z.clone().sub(a);
    const len2 = Math.max(1e-9, axis.lengthSq());
    const ds: number[] = [];
    for (let k = 0; k < scan.n; k++) {
      if (!skinOnly(k) || !isDom(k, forearm ? `${side}LowerArm` : `${side}UpperArm`)) continue;
      const p = new Vector3(scan.pos[k * 3], scan.pos[k * 3 + 1], scan.pos[k * 3 + 2]).sub(a);
      const u = p.dot(axis) / len2;
      if (Math.abs(u - t) > 0.06) continue;
      ds.push(p.clone().sub(axis.clone().multiplyScalar(u)).length());
    }
    if (ds.length < 6) return T * 0.03;
    ds.sort((p, q) => p - q);
    return ds[Math.floor(0.9 * (ds.length - 1))];
  };

  /** A sleeve from the avatar's own arm: shoulder and upper arm, then the forearm to `to` (a fraction of it; > 1: over
   *  the hand). `from`: where on the shoulder it begins (a share of its half width); `open`: half the top's opening at the front at a height. */
  const sleeve = (side: 'left' | 'right', o: { upper: number; to: number; ease: (t: number) => number; mat: MToonMaterial; clip?: (k: number) => boolean; tile?: number; from?: number; open?: (y: number) => number }): void => {
    const inner = o.from ?? 0.52;
    const fore = (k: number) => along(k, `${side}LowerArm`, `${side}Hand`);
    const upperT = (k: number) => along(k, `${side}UpperArm`, `${side}LowerArm`);
    const keep = (k: number): boolean => {
      if (!body(k) || (o.clip && !o.clip(k))) return false;
      // (not up the side of the neck: the top covers that, and the copy's ragged end stood up out of its collar)
      if (isDom(k, `${side}Shoulder`)) {
        const x = Math.abs(scan.pos[k * 3]);
        const y = scan.pos[k * 3 + 1];
        if (o.open && Math.atan2(x, scan.pos[k * 3 + 2] - tableCz(torso, y)) < o.open(y) + 0.22) return false;
        return x > b.shoulderHalf * inner;
      }
      if (isDom(k, `${side}UpperArm`)) return upperT(k) < o.upper;
      if (o.to <= 0) return false;
      if (isDom(k, `${side}LowerArm`)) return fore(k) < Math.min(1, o.to);
      return o.to > 1 && isDom(k, `${side}Hand`) && fore(k) < o.to;
    };
    const tile = o.tile ?? T * 0.07;
    const piece = copySurface(
      scan,
      kit,
      keep,
      (k) => {
        const along01 = isDom(k, `${side}UpperArm`) ? upperT(k) * 0.5 : isDom(k, `${side}LowerArm`) ? 0.5 + fore(k) * 0.5 : isDom(k, `${side}Hand`) ? 1 : 0;
        // (towards the neck it goes down under the top: its cut edge, jagged where a triangle ends, must not show there)
        const under = isDom(k, `${side}Shoulder`) ? smooth(inner + 0.06, inner + 0.34, Math.abs(scan.pos[k * 3]) / b.shoulderHalf) : 1;
        return off * 0.1 + (o.ease(along01) - off * 0.1) * under;
      },
      (x, y, z) => [(x + z) / tile, y / tile],
    );
    if (piece) kit.add(piece.geo, piece.skin, o.mat);
  };

  /** A flare of cloth round an arm: a ruffle at `t0`…`t1` of the upper arm, wider towards a wavy hem. */
  const flutter = (side: 'left' | 'right', t0: number, t1: number, flare: number, mat: MToonMaterial): void => {
    const a = kit.at(kit.h(`${side}UpperArm`));
    const z = kit.at(kit.h(`${side}LowerArm`));
    const axis = z.clone().sub(a);
    const L = axis.length();
    const w = axis.clone().normalize();
    const u = new Vector3(0, 0, 1).cross(w).normalize();
    if (u.lengthSq() < 0.1) u.set(1, 0, 0);
    const v = w.clone().cross(u).normalize();
    const R = 7;
    const C = 41;
    const bone = kit.h(`${side}UpperArm`);
    const geo = gridGeometry(
      R,
      C,
      true,
      (i, j) => {
        const th = (i / (C - 1)) * TAU;
        const s = j / (R - 1);
        const t = t0 + (t1 - t0) * s;
        // (a frill: it goes out quickly then stays, and the hem rises and falls in soft waves)
        const wave = 0.5 + 0.5 * Math.sin(th * 5 + (side === 'left' ? 0 : 1.3));
        const hemT = t + 0.035 * s * s * (wave - 0.5) * 2;
        const rad = (armRadius(side, Math.min(0.5, t0)) + off * 2.4 + T * 0.0045 + flare * Math.pow(s, 0.8) * (0.8 + 0.2 * wave)) * (j === R - 1 ? 0.96 : 1);
        const c = new Vector3().copy(a).addScaledVector(w, L * hemT).addScaledVector(u, Math.cos(th) * rad).addScaledVector(v, Math.sin(th) * rad);
        return [c.x, c.y, c.z];
      },
      (i, j) => [(i / (C - 1)) * 2, j / (R - 1)],
    );
    kit.add(geo, whole(geo, bone), mat);
  };

  /**
   * A ribbed cuff round the forearm from `t0` to `t1` of it (> 1: over the hand), `ease` off the arm: a smooth band, so
   * the sleeve's own cut edge, jagged where a triangle ends, is hidden under it.
   */
  const cuffBand = (side: 'left' | 'right', t0: number, t1: number, ease: number, mat: MToonMaterial): void => {
    const a = kit.at(kit.h(`${side}LowerArm`));
    const z = kit.at(kit.h(`${side}Hand`));
    const axis = z.clone().sub(a);
    const L = axis.length();
    const w = axis.clone().normalize();
    const u = new Vector3(0, 0, 1).cross(w).normalize();
    if (u.lengthSq() < 0.1) u.set(1, 0, 0);
    const v = w.clone().cross(u).normalize();
    const r0 = armRadius(side, 0.8, true) + ease;
    const R = 6;
    const C = 33;
    const geo = gridGeometry(
      R,
      C,
      true,
      (i, j) => {
        const th = (i / (C - 1)) * TAU;
        const s = j / (R - 1);
        // (a rounded band: in a little at both ends, so no edge is a cut)
        const rad = r0 * (1 + 0.1 * Math.sin(s * Math.PI) - (j === 0 || j === R - 1 ? 0.04 : 0));
        const c = new Vector3().copy(a).addScaledVector(w, L * (t0 + (t1 - t0) * s)).addScaledVector(u, Math.cos(th) * rad).addScaledVector(v, Math.sin(th) * rad);
        return [c.x, c.y, c.z];
      },
      (i, j) => [(i / (C - 1)) * 3, j / (R - 1)],
    );
    kit.add(geo, whole(geo, kit.h(`${side}LowerArm`)), mat);
  };

  // —— the head, for what is worn in the hair ——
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

  /**
   * A copy of her skin over what her sample paints on it (VRoid paints an undershirt, lace or straps on the skin of the
   * chest and the shoulders): wherever `keep` holds, every point of it coloured from one point of the skin of her
   * forearm, in a copy of her skin's own material (the same light and shade). The wedding's does the same.
   */
  /** A material of her skin's colour, read from her skin's texture at her forearm (null: none could be made). */
  const skinMaterial = (): { mat: MToonMaterial; u: number; v: number } | null => {
    let best = -1;
    for (let k = 0; k < scan.n; k++) {
      // (the middle of the left forearm, the lowest of it: VRoid paints the neck in shadow)
      if (!skinOnly(k) || scan.dom[k] !== H('leftLowerArm')) continue;
      const t = along(k, 'leftLowerArm', 'leftHand');
      if (t < 0.35 || t > 0.65) continue;
      if (best < 0 || scan.pos[k * 3 + 1] < scan.pos[best * 3 + 1]) best = k;
    }
    const src = best < 0 ? null : [...scan.srcs].reverse().find((x) => x.base <= best);
    const skinMat = src?.mesh.material;
    const uv = src?.mesh.geometry.getAttribute('uv');
    if (!src || !uv || !(skinMat instanceof MToonMaterial)) return null;
    const u = uv.getX(best - src.base);
    const v = uv.getY(best - src.base);
    // (the skin's colour read once from its texture at that point: one plain colour, so no painted strap or lace shows)
    const mat = skinMat.clone() as MToonMaterial;
    const img = skinMat.map?.image as CanvasImageSource | undefined;
    const iw = (img as { width?: number } | undefined)?.width ?? 0;
    const ih = (img as { height?: number } | undefined)?.height ?? 0;
    if (img && iw && ih && typeof document !== 'undefined') {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 1;
        const g = c.getContext('2d', { willReadFrequently: true });
        if (g) {
          g.drawImage(img, Math.max(0, Math.min(iw - 5, u * iw - 2)), Math.max(0, Math.min(ih - 5, v * ih - 2)), 5, 5, 0, 0, 1, 1);
          const d = g.getImageData(0, 0, 1, 1).data;
          mat.map = null;
          mat.color = new Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, SRGBColorSpace);
          mat.shadeMultiplyTexture = null;
          mat.shadeColorFactor = mat.color.clone().multiplyScalar(0.82);
          mat.needsUpdate = true;
        }
      } catch {
        // (the texture's own: as it was)
      }
    }
    return { mat, u, v };
  };
  /** A copy of her skin wherever `keep` holds, over what her sample paints on it (the wedding's does the same). */
  const skinCover = (keep: (k: number) => boolean): void => {
    const sk = skinMaterial();
    if (!sk) return;
    const cover = copySurface(scan, kit, (k) => skinOnly(k) && keep(k), () => T * 0.0009, () => [sk.u, sk.v]);
    if (cover) kit.add(cover.geo, cover.skin, sk.mat, false);
  };
  /** A leg made of her skin's colour from the hip to the ankle (her sample's are hollow under its trousers). */
  const legTube = (side: 'left' | 'right', mat: MToonMaterial): void => {
    const hip = kit.at(kit.h(`${side}UpperLeg`));
    const knee = kit.at(kit.h(`${side}LowerLeg`));
    const ankle = kit.at(kit.h(`${side}Foot`));
    const R = 17;
    const C = 25;
    const sOf = (j: number): number => (j / (R - 1)) * 2;
    const centre = (s: number): Vector3 => (s <= 1 ? hip.clone().lerp(knee, s) : knee.clone().lerp(ankle, s - 1));
    const rOf = (s: number): number => T * (s <= 1 ? 0.04 - 0.012 * s : 0.028 - 0.0008 * (s - 1) * 4 + 0.001 * Math.sin((s - 1) * Math.PI) * 4 - 0.012 * Math.pow(s - 1, 2));
    const geo = gridGeometry(
      R,
      C,
      true,
      (i, j) => {
        const s = sOf(j);
        const dir = (s <= 1 ? knee.clone().sub(hip) : ankle.clone().sub(knee)).normalize();
        const u = new Vector3(1, 0, 0).sub(dir.clone().multiplyScalar(dir.x)).normalize();
        const v = dir.clone().cross(u).normalize();
        const th = (i / (C - 1)) * TAU;
        const c = centre(s).addScaledVector(u, Math.cos(th) * rOf(s)).addScaledVector(v, Math.sin(th) * rOf(s) * 1.05);
        return [c.x, c.y, c.z];
      },
      (i, j) => [i / (C - 1), j / (R - 1)],
    );
    const up = kit.h(`${side}UpperLeg`);
    const lo = kit.h(`${side}LowerLeg`);
    const skin: Skin[] = [];
    for (let j = 0; j < R; j++) {
      const k = smooth(0.85, 1.15, sOf(j));
      for (let i = 0; i < C; i++) skin.push(k < 1e-3 ? [[up, 1]] : k > 0.999 ? [[lo, 1]] : [[up, 1 - k], [lo, k]]);
    }
    kit.add(geo, skin, mat, false);
  };

  /** Her hips push out at the sides under a top (her skin and trousers there are wider than the torso's table says). */
  const hipSide = (y: number, a: number): number => T * 0.028 * smooth(b.legTop + T * 0.04, b.legTop - T * 0.03, y) * Math.pow(Math.abs(Math.sin(a)), 3);
  const knit = knitTexture();
  const fleece = fleeceTexture();

  /** A chunky knitted scarf wound round the neck and over the shoulders, a tail hanging down the front on her left; `over`: how far the top under it stands off the body. */
  const scarf = (color: string, over: (y: number) => number): void => {
    const sm = toon(color, darker(color, 0.7, 0.04), { map: knit, rim: 0.2, toony: 0.55 });
    const C = 61;
    const R = 9;
    const yc = b.neckY + T * 0.002;
    // two loops: one high round the neck, one lower and fuller at the front, so it reads as a chunky wrap
    for (const loop of [0, 1]) {
      const geo = gridGeometry(
        R,
        C,
        true,
        (i, j) => {
          const a = (i / (C - 1)) * TAU;
          const ph = (j / (R - 1)) * TAU;
          const rr = T * (loop ? 0.017 : 0.02) * (1 + 0.1 * Math.sin(a * 7 + 0.8 + loop));
          const drop = loop ? T * 0.026 * (0.5 + 0.5 * Math.cos(a)) : 0;
          const y = yc - drop + Math.sin(ph) * rr * 0.95;
          // (it sits round the neck, over the collar of what is under it)
          const r = T * 0.04 + rr + (loop ? T * 0.006 : 0) + Math.cos(ph) * rr;
          return [Math.sin(a) * r, y, tableCz(torso, y) + Math.cos(a) * r];
        },
        (i, j) => [(i / (C - 1)) * 7, (j / (R - 1)) * 2],
      );
      kit.add(geo, shouldered(geo), sm);
    }
    const R2 = 12;
    const tail = gridGeometry(
      R2,
      6,
      false,
      (i, j) => {
        const y = yc - T * 0.03 - (j / (R2 - 1)) * T * 0.16;
        const a = 0.34 + (i / 5 - 0.5) * 0.3 + 0.05 * (j / (R2 - 1));
        // (out from under the loops, then lying on the top)
        const s = smooth(0, 0.35, j / (R2 - 1));
        return ring(y, a, T * 0.046 * (1 - s) + (over(y) + T * 0.006) * s + T * 0.005 * Math.sin((i / 5) * Math.PI));
      },
      (i, j) => [(i / 5) * 1.5, (j / (R2 - 1)) * 3],
    );
    kit.add(tail, spined(tail), sm);
  };

  /** An open hip-length cardigan: round the shoulders, open at the front with ribbed bands, long sleeves with cuffs. */
  const openCardigan = (color: string, cardHem: number): void => {
    const cardMat = toon(color, darker(color, 0.76, 0.03), { map: knit, rim: 0.16, toony: 0.6 });
    const bandMat = toon(darker(color, 0.97), darker(color, 0.74, 0.03), { map: knit, rim: 0.16, toony: 0.6 });
    const cardTop = b.neckY + T * 0.004;
    const opening = (y: number): number => 0.3 + 0.34 * smooth(cardHem, cardTop, y);
    const cease = (y: number, a: number): number => off * 3.3 + T * 0.006 + hipSide(y, a);
    tube(() => cardTop, () => cardHem, (y, a) => cease(y, a), cardMat, [4, 2], { rows: 20, cols: 57, gap: opening });
    for (const sd of [-1, 1]) {
      const R = 16;
      const geo = gridGeometry(
        R,
        3,
        false,
        (i, j) => {
          const y = cardTop + ((cardHem - cardTop) * j) / (R - 1);
          const a = sd * (opening(y) - 0.07 * (i / 2) + 0.02);
          return ring(y, a, cease(y, a) + T * 0.002 - (i === 2 ? T * 0.001 : 0));
        },
        (i, j) => [i / 2, j / (R - 1)],
      );
      kit.add(geo, spined(geo), bandMat);
    }
    {
      const C = 57;
      const geo = gridGeometry(
        3,
        C,
        false,
        (i, j) => {
          const g = opening(cardHem);
          const a = g + (i / (C - 1)) * (TAU - 2 * g);
          return ring(cardHem + T * 0.003 - j * T * 0.016, a, cease(cardHem, a) + T * 0.001 + (j === 0 ? 0 : -T * 0.001));
        },
        (i, j) => [(i / (C - 1)) * 4, j / 2],
      );
      kit.add(geo, spined(geo), bandMat);
    }
    for (const side of ['left', 'right'] as const) {
      sleeve(side, { upper: 1, to: 0.9, ease: (t) => off * 2.8 + T * (0.012 - 0.005 * t), mat: cardMat, tile: T * 0.1, open: opening });
      cuffBand(side, 0.8, 1.05, off * 2.8 + T * 0.008, bandMat);
    }
  };

  /** A thin chain of small beads round the neck falling to a drop (Emma's pendant). */
  const pendant = (color: string, hang: number): void => {
    const beads: BufferGeometry[] = [];
    const pts: Vector3[] = [];
    const N = 48;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      const f = Math.abs(fromFront(a));
      const y = b.neckY - T * 0.012 - hang * Math.pow(Math.cos((Math.min(f, 0.9) / 0.9) * Math.PI * 0.5), 1.5);
      pts.push(new Vector3(...ring(y, a, off * 0.6 + T * 0.005)));
    }
    const curve = new CatmullRomCurve3(pts, true);
    for (let i = 0; i < 70; i++) {
      const q = curve.getPointAt(i / 70);
      const sph = new SphereGeometry(T * 0.0024, 6, 5);
      sph.translate(q.x, q.y, q.z);
      beads.push(sph);
    }
    const front = curve.getPointAt(0);
    const drop = new SphereGeometry(T * 0.0072, 10, 8);
    drop.translate(front.x, front.y - T * 0.006, front.z + T * 0.003);
    beads.push(drop);
    const merged = mergeGeometries(beads);
    for (const g of beads) g.dispose();
    if (merged) kit.add(merged, spined(merged), toon(color, darker(color, 0.7, 0.02), { rim: 0.4, emissive: darker(color, 0.12), toony: 0.6, shift: -0.05 }), false);
  };

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'sweater') {
    // Lily's home: a white tee under an oversized lilac knit sweater, wide at the neck and slipping off one shoulder
    const teeMat = toon(st.tee, darker(st.tee, 0.74, 0.02), { rim: 0.1, toony: 0.55, shift: -0.1 });
    const teeEdge = b.neckY + T * 0.004;
    tube(() => teeEdge, () => b.legTop - T * 0.02, () => off * 1.5, teeMat, [1, 1], { rows: 20, cols: 49 });
    // the tee's collar: a thin band round the neck
    {
      const geo = gridGeometry(3, 41, true, (i, j) => ring(teeEdge + T * 0.002 - (j * T * 0.012) / 2, (i / 40) * TAU, off * 1.9 + T * 0.001), (i, j) => [i / 40, j / 2]);
      kit.add(geo, spined(geo), toon(darker(st.tee, 0.97), darker(st.tee, 0.8, 0.01), { rim: 0.14, toony: 0.7 }));
    }
    for (const side of ['left', 'right'] as const) sleeve(side, { upper: 0.34, to: 0, ease: () => off * 1.45, mat: teeMat });

    const sweaterMat = toon(st.color, darker(st.color, 0.68, 0.05), { map: knit, rim: 0.16, toony: 0.55 });
    const ribMat = toon(darker(st.color, 0.97), darker(st.color, 0.66, 0.05), { map: knit, rim: 0.14, toony: 0.55 });
    const slipSide = st.slip === 'left' ? 1 : -1;
    // the boat neck: low at the front and the back, wide over the tops of the shoulders, one side further out (it lies on
    // the shoulder: a neckline below it left the sleeves standing up in two points)
    const neckLow = b.neckY - T * 0.022;
    /** How far out the neckline lies on a shoulder (a share of the shoulder's half width). */
    const wide = (sd: number): number => (sd === slipSide ? 0.74 : 0.6);
    const sideY = (sd: number): number => {
      const want = wide(sd) * b.shoulderHalf;
      let y = b.neckY;
      while (y > b.shoulderY - T * 0.03 && tableR(torso, y, (sd * Math.PI) / 2) < want) y -= T * 0.002;
      return y;
    };
    const sides = { 1: sideY(1), [-1]: sideY(-1) } as Record<number, number>;
    const edge = (a: number): number => neckLow + (sides[Math.sin(a) > 0 ? 1 : -1] - neckLow) * smooth(0.4, 0.95, Math.abs(Math.sin(a)));
    const hemY = b.legTop - T * 0.055;
    const ease = (y: number): number => off * 3.2 + T * 0.006 + T * 0.006 * smooth(b.shoulderY - T * 0.2, hemY, y) + T * 0.012 * smooth(b.legTop + T * 0.02, hemY, y);
    tube(edge, () => hemY, (y, a) => ease(y) + hipSide(y, a), sweaterMat, [4, 2], { rows: 26, cols: 65 });
    // the neck's trim: a wide folded ribbed collar along the neckline (it rolls out and over, and tucks in under)
    {
      const C = 65;
      const rows = 6;
      const geo = gridGeometry(
        rows,
        C,
        true,
        (i, j) => {
          const a = (i / (C - 1)) * TAU;
          const e = edge(a);
          const s = j / (rows - 1);
          return ring(e + T * 0.006 - s * T * 0.032, a, ease(e) + T * 0.002 + T * 0.004 * Math.sin(s * Math.PI * 0.9) - (j === rows - 1 ? T * 0.003 : 0));
        },
        (i, j) => [(i / (C - 1)) * 6, j / (rows - 1)],
      );
      kit.add(geo, shouldered(geo), ribMat);
    }
    // the ribbed hem: a band, a little tighter than the sweater above it
    {
      const C = 65;
      const geo = gridGeometry(4, C, true, (i, j) => ring(hemY + T * 0.034 - (j * T * 0.034) / 3, (i / (C - 1)) * TAU, ease(hemY) + hipSide(hemY, (i / (C - 1)) * TAU) - T * 0.004 + (j === 0 ? 0.004 * T : 0)), (i, j) => [(i / (C - 1)) * 4, j / 3]);
      kit.add(geo, spined(geo), ribMat);
    }
    // the sleeves: oversized, long, past the wrists over the hands; from the neckline's side edge out
    for (const side of ['left', 'right'] as const) {
      const sd = side === 'left' ? 1 : -1;
      sleeve(side, {
        upper: 1,
        to: 0.9,
        ease: (t) => off * 2.8 + T * (0.016 - 0.007 * t),
        mat: sweaterMat,
        from: wide(sd) * 0.96,
        tile: T * 0.09,
      });
      // the cuff: a ribbed band over the wrist and the back of the hand; the sleeve's own edge ends under it
      cuffBand(side, 0.8, 1.2, off * 2.8 + T * 0.012, ribMat);
    }
  }

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'blouse') {
    // Zoe's date: a rose satin blouse, a deep V, flutter sleeves, a string of pearls
    const satin = toon(st.color, darker(st.color, 0.7, 0.04), { rim: 0.24, toony: 0.38, shift: -0.18, emissive: darker(st.color, 0.02) });
    const trim = toon(darker(st.color, 1.04), darker(st.color, 0.68, 0.04), { rim: 0.26, toony: 0.38, shift: -0.18, emissive: darker(st.color, 0.02) });
    const vTop = b.neckY + T * 0.002;
    const vDeep = b.neckY - T * 0.095;
    const edge = (a: number): number => {
      const f = Math.abs(fromFront(a));
      // (a V: straight edges from the neck's front corners down to a point on the breastbone)
      return vTop + (vDeep - vTop) * Math.max(0, 1 - f / 0.62);
    };
    const hemY = b.legTop - T * 0.075;
    // a soft gather: the cloth falls in folds from the bust and blouses a little over the hips
    const out = (y: number, a: number): number => off * 2.8 + T * 0.004 + hipSide(y, a) + T * 0.012 * smooth(b.shoulderY - T * 0.2, hemY, y) + T * 0.012 * smooth(b.legTop + T * 0.02, hemY, y) + T * 0.0028 * Math.sin(a * 14 + 0.6) * smooth(b.shoulderY - T * 0.12, hemY, y);
    const body0 = tube(edge, () => hemY, out, satin, [1, 1], { rows: 24, cols: 73 });
    void body0;
    // the V's edge: a narrow band along it, a shade lighter
    {
      const C = 73;
      const geo = gridGeometry(2, C, true, (i, j) => {
        const a = (i / (C - 1)) * TAU;
        const e = edge(a);
        return ring(e - j * T * 0.007, a, out(e, a) + T * 0.0018);
      }, (i, j) => [i / (C - 1), j]);
      kit.add(geo, shouldered(geo), trim);
    }
    for (const side of ['left', 'right'] as const) {
      // the sleeve begins at the shoulder and ends in a frill about a third of the way down the arm
      sleeve(side, { upper: 0.5, to: 0, ease: () => off * 2.4 + T * 0.003, mat: satin });
      flutter(side, 0.44, 0.56, T * 0.0016, satin);
    }
    // her own skin over what her sample paints on its chest (VRoid paints straps and an undershirt there)
    {
      const chestSet = new Set(['chest', 'upperChest', 'leftShoulder', 'rightShoulder', 'neck'].map((n) => H(n as Human)));
      const cz0 = tableCz(torso, b.shoulderY);
      skinCover((k) => chestSet.has(scan.dom[k]) && scan.pos[k * 3 + 1] > vDeep - T * 0.12 && scan.pos[k * 3 + 1] < b.neckY + T * 0.012 && scan.pos[k * 3 + 2] > cz0 - T * 0.03);
    }
    // the pearl necklace: a string round the neck falling into the V, a pearl drop in front
    if (st.pearls) {
      const beads: BufferGeometry[] = [];
      const N = 64;
      const pts: Vector3[] = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        const f = Math.abs(fromFront(a));
        // (a soft U that hangs lower at the front, rounded at the bottom)
        const y = Math.max(b.neckY - T * 0.014 - T * 0.05 * Math.pow(Math.cos((Math.min(f, 0.5) / 0.5) * Math.PI * 0.5), 1.6), edge(a) + T * 0.007);
        pts.push(new Vector3(...ring(y, a, off * 0.6 + T * 0.0075)));
      }
      const curve = new CatmullRomCurve3(pts, true);
      const M = 46;
      for (let i = 0; i < M; i++) {
        const p = curve.getPointAt(i / M);
        const s = new SphereGeometry(T * 0.0056, 10, 8);
        s.translate(p.x, p.y, p.z);
        beads.push(s);
      }
      const drop = new SphereGeometry(T * 0.0072, 10, 8);
      const front = curve.getPointAt(0);
      drop.translate(front.x, front.y - T * 0.012, front.z + T * 0.002);
      beads.push(drop);
      const merged = mergeGeometries(beads);
      for (const g of beads) g.dispose();
      if (merged) {
        const p = merged.getAttribute('position');
        kit.add(merged, spined(merged), toon('#efe5da', '#a99a8f', { rim: 0.3, emissive: '#15120f', toony: 0.55, shift: -0.05 }), false);
        void p;
      }
    }
  }

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'hoodie') {
    // Zoe's home: an oversized cream hoodie, its hood down at the back, drawstrings, a film patch, ribbed cuffs and hem
    const mat = toon(st.color, darker(st.color, 0.74, 0.02), { map: fleece, rim: 0.1, toony: 0.7 });
    const ribMat = toon(darker(st.color, 0.96), darker(st.color, 0.7, 0.02), { map: knit, rim: 0.1, toony: 0.7 });
    const neckTop = b.neckY + T * 0.01;
    // the neck: round at the back and sides, a shallow V at the front where the drawstrings come out
    const edge = (a: number): number => neckTop - T * 0.05 * Math.max(0, 1 - Math.abs(fromFront(a)) / 0.55);
    const hemY = b.legTop - T * 0.07;
    const ease = (y: number): number => off * 3 + T * 0.018 + T * 0.006 * smooth(b.shoulderY - T * 0.15, b.shoulderY - T * 0.05, y) - T * 0.004 * smooth(hemY + T * 0.06, hemY, y) + T * 0.012 * smooth(b.legTop + T * 0.02, hemY, y);
    tube(edge, () => hemY, (y, a) => ease(y) + hipSide(y, a), mat, [3, 3], { rows: 26, cols: 65 });
    // the ribbed hem
    {
      const C = 65;
      const geo = gridGeometry(4, C, true, (i, j) => ring(hemY + T * 0.036 - (j * T * 0.036) / 3, (i / (C - 1)) * TAU, ease(hemY) + hipSide(hemY, (i / (C - 1)) * TAU) - T * 0.008 + (j === 0 ? 0.006 * T : j === 3 ? 0.0 : 0.002 * T)), (i, j) => [(i / (C - 1)) * 4, j / 3]);
      kit.add(geo, spined(geo), ribMat);
    }
    // the hood's collar: a thick roll round the neck's edge, the hood itself bunched down the back
    {
      const C = 73;
      const geo = gridGeometry(
        5,
        C,
        true,
        (i, j) => {
          const a = (i / (C - 1)) * TAU;
          const e = edge(a);
          const s = j / 4;
          // a rounded roll: it goes up and out, then in and down
          // (thin at the front, where the V opens, and thick behind the neck, where the hood is bunched)
          const back = 0.5 - 0.5 * Math.cos(a);
          const thick = 0.2 + 0.8 * back * back;
          const up = Math.sin(s * Math.PI) * T * 0.014 * thick;
          const hang = Math.max(0, -Math.cos(a)) * T * 0.03 * s;
          return ring(e + T * 0.01 - s * T * 0.03 - hang, a, ease(e) - T * 0.004 + up + thick * T * 0.01 * Math.sin(s * Math.PI));
        },
        (i, j) => [(i / (C - 1)) * 3, j / 4],
      );
      kit.add(geo, shouldered(geo), mat);
      // the hood's body: hangs from the collar down the back between the shoulders, open at the top
      const R = 14;
      const Cb = 37;
      const hood = gridGeometry(
        R,
        Cb,
        false,
        (i, j) => {
          const u = i / (Cb - 1);
          const a = Math.PI - 1.25 + u * 2.5;
          const s = j / (R - 1);
          const y = neckTop + T * 0.004 - s * T * 0.15 * (0.6 + 0.4 * Math.sin(u * Math.PI));
          const bulge = T * 0.034 * Math.sin(Math.min(1, s * 1.3) * Math.PI * 0.85) * (0.5 + 0.5 * Math.sin(u * Math.PI));
          return ring(y, a, ease(y) + T * 0.006 + bulge);
        },
        (i, j) => [(i / (Cb - 1)) * 2, (j / (R - 1)) * 2],
      );
      kit.add(hood, shouldered(hood), mat);
    }
    // the drawstrings: two cords from the V's edge down the chest, each with a small tip
    for (const s of [-1, 1]) {
      const pts: Vector3[] = [];
      const y0 = edge(s * 0.16) - T * 0.004;
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const y = y0 - t * T * 0.115;
        pts.push(new Vector3(...ring(y, s * (0.16 + 0.05 * t), ease(y) + T * 0.008)));
      }
      const cord = new TubeGeometry(new CatmullRomCurve3(pts), 16, T * 0.0024, 5, false);
      const cordMat = toon(darker(st.color, 1.02), darker(st.color, 0.68, 0.02), { rim: 0.1 });
      kit.add(cord, spined(cord), cordMat);
      const tip = new SphereGeometry(T * 0.0034, 8, 6);
      tip.scale(0.8, 1.7, 0.8);
      const last = pts[pts.length - 1];
      tip.translate(last.x, last.y - T * 0.004, last.z);
      kit.add(tip, spined(tip), toon('#8a7f6e', '#5a5347', { rim: 0.1 }));
    }
    // the sleeves: oversized and long, a ribbed cuff at the wrist
    for (const side of ['left', 'right'] as const) {
      sleeve(side, { upper: 1, to: 0.9, ease: (t) => off * 2.6 + T * (0.016 - 0.006 * t), mat, tile: T * 0.1 });
      cuffBand(side, 0.8, 1.06, off * 2.6 + T * 0.014, ribMat);
    }
    if (st.scarf) scarf(st.scarf, ease);
    // the film patch on her left of the chest (+x), a small black plate with the holes of a film along it
    if (st.patch) {
      const tex = patchTexture();
      const R = 4;
      const C = 6;
      const yc = b.shoulderY - T * 0.185;
      const ac = 0.42;
      const wA = 0.27;
      const hY = T * 0.034;
      const geo = gridGeometry(R, C, false, (i, j) => ring(yc + hY * (0.5 - j / (R - 1)), ac + wA * (i / (C - 1) - 0.5), ease(yc) + T * 0.0016), (i, j) => [i / (C - 1), j / (R - 1)]);
      const pm = toon('#ffffff', '#cfcfcf', { map: tex, transparent: true, rim: 0.05, toony: 0.8 });
      kit.add(geo, spined(geo), pm, false);
    }
  }

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'pullover') {
    // a round-neck ribbed pullover, long sleeves with ribbed cuffs and hem (Emma's and Sarah's home, Mia's date)
    const mat = toon(st.color, darker(st.color, 0.7, 0.05), { map: knit, rim: 0.16, toony: 0.55 });
    const ribMat = toon(darker(st.color, 0.96), darker(st.color, 0.66, 0.05), { map: knit, rim: 0.14, toony: 0.55 });
    const neckTop = b.neckY + T * 0.002;
    const edge = (a: number): number => neckTop - T * 0.014 * Math.max(0, 1 - Math.abs(fromFront(a)) / 0.8);
    const hemY = b.legTop - T * 0.055;
    const ease = (y: number): number => off * 3.2 + T * 0.006 + T * 0.006 * smooth(b.shoulderY - T * 0.2, hemY, y) + T * 0.012 * smooth(b.legTop + T * 0.02, hemY, y);
    tube(edge, () => hemY, (y, a) => ease(y) + hipSide(y, a), mat, [4, 2], { rows: 26, cols: 65 });
    {
      const C = 65;
      const geo = gridGeometry(4, C, true, (i, j) => {
        const a = (i / (C - 1)) * TAU;
        const e = edge(a);
        const s = j / 3;
        return ring(e + T * 0.005 - s * T * 0.024, a, ease(e) + T * 0.002 + T * 0.004 * Math.sin(s * Math.PI * 0.9));
      }, (i, j) => [(i / (C - 1)) * 6, j / 3]);
      kit.add(geo, shouldered(geo), ribMat);
    }
    {
      const C = 65;
      const geo = gridGeometry(4, C, true, (i, j) => ring(hemY + T * 0.034 - (j * T * 0.034) / 3, (i / (C - 1)) * TAU, ease(hemY) + hipSide(hemY, (i / (C - 1)) * TAU) - T * 0.004 + (j === 0 ? 0.004 * T : 0)), (i, j) => [(i / (C - 1)) * 4, j / 3]);
      kit.add(geo, spined(geo), ribMat);
    }
    for (const side of ['left', 'right'] as const) {
      sleeve(side, { upper: 1, to: 0.9, ease: (t) => off * 2.8 + T * (0.014 - 0.006 * t), mat, tile: T * 0.09 });
      cuffBand(side, 0.8, 1.1, off * 2.8 + T * 0.01, ribMat);
    }
    if (st.scarf) scarf(st.scarf, ease);
  }

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'layers') {
    // a top under an open cardigan: a camisole with a square neckline, or a collared blouse with a small pin
    const underMat = toon(st.under, darker(st.under, 0.78, 0.02), { rim: 0.12, toony: 0.55 });
    const collar = st.neck === 'collar';
    const vTop = b.neckY + T * 0.002;
    const vDeep = b.neckY - T * 0.075;
    const sqY = b.neckY - T * 0.05;
    const edge = (a: number): number => {
      const f = Math.abs(fromFront(a));
      if (collar) return vTop + (vDeep - vTop) * Math.max(0, 1 - f / 0.5);
      return sqY + (vTop - sqY) * smooth(0.5, 0.8, f);
    };
    const hemY = b.legTop - T * 0.03;
    const out = (y: number, a: number): number => off * 1.9 + T * 0.002 + hipSide(y, a) * 0.6;
    tube(edge, () => hemY, out, underMat, [1, 1], { rows: 22, cols: 65 });
    if (collar) {
      const C = 65;
      const geo = gridGeometry(3, C, true, (i, j) => {
        const a = (i / (C - 1)) * TAU;
        const e = edge(a);
        return ring(e + T * 0.009 - j * T * 0.014, a, out(e, a) + T * 0.003 + (j === 0 ? T * 0.003 : 0));
      }, (i, j) => [i / (C - 1), j / 2]);
      kit.add(geo, shouldered(geo), toon(darker(st.under, 1.03), darker(st.under, 0.76, 0.02), { rim: 0.14, toony: 0.55 }));
    }
    // her own skin over what her sample paints on the chest, up to the neck
    {
      const chestSet = new Set(['chest', 'upperChest', 'leftShoulder', 'rightShoulder', 'neck'].map((n) => H(n as Human)));
      const cz0 = tableCz(torso, b.shoulderY);
      const lowY = (collar ? vDeep : sqY) - T * 0.1;
      skinCover((k) => chestSet.has(scan.dom[k]) && scan.pos[k * 3 + 1] > lowY && scan.pos[k * 3 + 1] < b.neckY + T * 0.012 && scan.pos[k * 3 + 2] > cz0 - T * 0.03);
    }
    openCardigan(st.cardigan, b.legTop - T * 0.055);
    if (st.pendant) pendant(st.pendant, T * 0.034);
    if (st.pin) {
      // a small duck pin on her left lapel (+x): a round body, a head, a beak
      const parts: BufferGeometry[] = [];
      const [px, py, pz] = ring(b.shoulderY - T * 0.1, 0.98, off * 3.3 + T * 0.012);
      const body = new SphereGeometry(T * 0.0085, 10, 8);
      body.translate(px, py, pz);
      const head = new SphereGeometry(T * 0.0058, 10, 8);
      head.translate(px + T * 0.003, py + T * 0.0085, pz + T * 0.002);
      parts.push(body, head);
      const merged = mergeGeometries(parts);
      for (const g of parts) g.dispose();
      if (merged) kit.add(merged, spined(merged), toon(st.pin, darker(st.pin, 0.72, 0.02), { rim: 0.3, toony: 0.6, emissive: darker(st.pin, 0.1) }), false);
      const beak = new SphereGeometry(T * 0.0028, 6, 5);
      beak.translate(px + T * 0.008, py + T * 0.0082, pz + T * 0.003);
      kit.add(beak, spined(beak), toon('#e8822a', '#a65a1a', { rim: 0.2 }), false);
    }
  }

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'wrap') {
    // a loose V-neck wrap top, long wide sleeves with a narrow cuff (Kim's home)
    const mat = toon(st.color, darker(st.color, 0.72, 0.04), { rim: 0.16, toony: 0.55 });
    const trim = toon(darker(st.color, 1.05), darker(st.color, 0.7, 0.04), { rim: 0.18, toony: 0.55 });
    const vTop = b.neckY + T * 0.002;
    const vDeep = b.neckY - T * 0.1;
    const edge = (a: number): number => vTop + (vDeep - vTop) * Math.max(0, 1 - Math.abs(fromFront(a)) / 0.62);
    const hemY = b.legTop - T * 0.06;
    const out = (y: number, a: number): number => off * 2.8 + T * 0.006 + T * 0.008 * smooth(b.shoulderY - T * 0.2, hemY, y) + hipSide(y, a) + T * 0.01 * smooth(b.legTop + T * 0.02, hemY, y);
    tube(edge, () => hemY, out, mat, [1, 1], { rows: 24, cols: 73 });
    {
      const C = 73;
      const geo = gridGeometry(2, C, true, (i, j) => {
        const a = (i / (C - 1)) * TAU;
        const e = edge(a);
        return ring(e - j * T * 0.009, a, out(e, a) + T * 0.002);
      }, (i, j) => [i / (C - 1), j]);
      kit.add(geo, shouldered(geo), trim);
    }
    for (const side of ['left', 'right'] as const) {
      sleeve(side, { upper: 1, to: 0.9, ease: (t) => off * 2.8 + T * (0.016 - 0.008 * t), mat, tile: T * 0.12 });
      cuffBand(side, 0.8, 1.06, off * 2.8 + T * 0.008, trim);
    }
    {
      const chestSet = new Set(['chest', 'upperChest', 'leftShoulder', 'rightShoulder', 'neck'].map((n) => H(n as Human)));
      const cz0 = tableCz(torso, b.shoulderY);
      skinCover((k) => chestSet.has(scan.dom[k]) && scan.pos[k * 3 + 1] > vDeep - T * 0.12 && scan.pos[k * 3 + 1] < b.neckY + T * 0.012 && scan.pos[k * 3 + 2] > cz0 - T * 0.03);
    }
  }

  /* ---------------------------------------------------------------------------------------------------------------- */
  if (st.kind === 'sundress') {
    // a pale yellow sundress with a sunflower print on thin straps under a short cardigan (Lily's date, with a sunflower in
    // her hair; Kim's date)
    const printMap = printTexture(st.color, st.print);
    const dressMat = toon('#ffffff', darker(st.color, 0.76, 0.02), { map: printMap, rim: 0.14, toony: 0.6 });
    const dressPlain = toon(st.color, darker(st.color, 0.76, 0.02), { rim: 0.14, toony: 0.6 });
    // (the legs under it: whole skin means a dress to the knee, hollow ones (trousers cut it away) means to the floor)
    const legsWhole = (['left', 'right'] as const).every((sd) => {
      for (const [from, to, dom] of [[`${sd}UpperLeg`, `${sd}LowerLeg`, `${sd}UpperLeg`], [`${sd}LowerLeg`, `${sd}Foot`, `${sd}LowerLeg`]] as [Human, Human, Human][]) {
        const bins = [0, 0, 0, 0, 0, 0];
        for (let k = 0; k < scan.n; k++) {
          if (!skinOnly(k) || scan.dom[k] !== H(dom)) continue;
          const t = along(k, from, to);
          if (t >= 0 && t < 1) bins[Math.floor(t * 6)]++;
        }
        if (!bins.every((c) => c >= 3)) return false;
      }
      return true;
    });
    const bustY = b.shoulderY - T * 0.075;
    const topEdge = (a: number): number => {
      const f = Math.abs(fromFront(a));
      // a straight neckline over the bust, dipping a little at the middle, lower round the arm holes and at the back
      const arm = smooth(0.55, 1.0, Math.abs(Math.sin(a)));
      const back = Math.max(0, -Math.cos(a));
      return bustY + T * 0.004 - T * 0.012 * Math.max(0, 1 - f / 0.35) - arm * T * 0.045 - back * T * 0.012;
    };
    const bodiceLow = waistY - T * 0.004;
    tube(topEdge, () => bodiceLow, () => off * 1.9 + T * 0.002, dressMat, [3, 1], { rows: 14, cols: 65 });
    // the waist seam: a thin band
    {
      const C = 65;
      const geo = gridGeometry(2, C, true, (i, j) => ring(bodiceLow + T * 0.004 - j * T * 0.008, (i / (C - 1)) * TAU, off * 2.3 + T * 0.002), (i, j) => [i / (C - 1), j]);
      kit.add(geo, spined(geo), dressPlain);
    }
    // the straps: thin bands from the front of the neckline over each shoulder to the back
    for (const s of [-1, 1]) {
      const pts: Vector3[] = [];
      const path: [number, number][] = [
        [s * 0.5, topEdge(s * 0.5) + T * 0.002],
        [s * 0.62, b.shoulderY - T * 0.02],
        [s * 1.18, b.shoulderY + T * 0.004],
        [s * 2.2, b.shoulderY - T * 0.03],
        [s * 2.6, topEdge(s * 2.6) + T * 0.004],
      ];
      for (const [a, y] of path) pts.push(new Vector3(...ring(y, (a + TAU) % TAU, off * 0.9 + T * 0.002)));
      const strap = new TubeGeometry(new CatmullRomCurve3(pts), 24, T * 0.0042, 5, false);
      kit.add(strap, shouldered(strap), dressPlain);
    }
    // her legs under the dress: her sample's own are hollow under its trousers, so skin made of the trousers' own shape
    // (inside it a little), in her skin's colour, down to the shoes
    if (!legsWhole) {
      const sk = skinMaterial();
      if (sk) for (const sd of ['left', 'right'] as const) legTube(sd, sd === 'left' ? sk.mat : (sk.mat.clone() as MToonMaterial));
    }
    // her own skin over the chest and the shoulders the neckline leaves bare
    {
      const chestSet = new Set(['chest', 'upperChest', 'leftShoulder', 'rightShoulder', 'neck'].map((n) => H(n as Human)));
      skinCover(
        (k) =>
          scan.pos[k * 3 + 1] > bustY - T * 0.06 &&
          scan.pos[k * 3 + 1] < b.neckY + T * 0.004 &&
          (chestSet.has(scan.dom[k]) || (isDom(k, 'leftUpperArm') && along(k, 'leftUpperArm', 'leftLowerArm') < 0.14) || (isDom(k, 'rightUpperArm') && along(k, 'rightUpperArm', 'rightLowerArm') < 0.14)),
      );
    }
    // the skirt: a gathered A-line, to the knee or the floor, in the print; the swing of the wedding gown's
    const legLen = Math.max(0.01, b.legTop - ground);
    const hemY = ground + (b.kneeY - ground) * 0.45;
    const hemR = (b.legTop - hemY) * 0.34 + T * 0.04;
    const hipR = (a: number): number => {
      let m = 0;
      for (let y = b.legTop - T * 0.07; y <= waistY; y += T * 0.012) m = Math.max(m, tableR(torso, y, a));
      return m;
    };
    const cz = tableCz(torso, waistY);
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
      return Array.from(out, (_, i) => Math.max(out[(i + N - 1) % N], out[i], out[(i + 1) % N]));
    })();
    const seatR = (a: number): number => seatBins[Math.floor(((a + TAU) % TAU) / (TAU / seatBins.length)) % seatBins.length];
    const spec: SkirtSpec = {
      waistY,
      hemY,
      cz,
      waistR: (a) => tableR(torso, waistY, a) + off * 1.5,
      hipR: (a) => Math.max(hipR(a), seatR(a) + off, b.shoulderHalf * 1.3 * Math.pow(Math.abs(Math.sin(a)), 1.5)),
      hipTo: seatTo,
      hipY: b.legTop,
      gap: off * 2.2,
      hemR,
      train: 0,
      foldAmp: 0.07,
      seed: 2.1,
      bell: 1.35,
    };
    const root = kit.bone(hips, new Vector3(0, waistY, cz));
    const kneeAt = waistY + (hemY - waistY) * 0.55;
    const upper = SKIRT_DIRS.map(() => kit.bone(root, new Vector3(0, waistY, cz)));
    const lower = SKIRT_DIRS.map((_, k) => kit.bone(upper[k], new Vector3(0, kneeAt, cz)));
    const boneOf = [root, ...upper, ...lower];
    {
      const cols = 97;
      const rows = 30;
      const geo = gridGeometry(
        rows,
        cols,
        true,
        (i, j) => {
          const p = skirtPoint(spec, (i / (cols - 1)) * TAU, j / (rows - 1));
          return [p[0], p[1], p[2]];
        },
        (i, j) => [(i / (cols - 1)) * 5, (j / (rows - 1)) * 4],
      );
      const skin: Skin[] = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) skin.push(skirtWeights((i / (cols - 1)) * TAU, j / (rows - 1)).map(([bb, w]) => [boneOf[bb], w] as const));
      kit.add(geo, skin, dressMat);
    }
    // the skirt's motion (the wedding gown's)
    {
      const toHips = kit.rels[hips].clone().invert();
      const fwd = new Vector3(0, 0, 1).transformDirection(toHips);
      const up = new Vector3(0, 1, 0).transformDirection(toHips);
      const left = new Vector3(1, 0, 0).transformDirection(toHips);
      const legs = (['left', 'right'] as const).map((side) => ({ upper: vrm.humanoid.getNormalizedBoneNode(`${side}UpperLeg`), lower: vrm.humanoid.getNormalizedBoneNode(`${side}LowerLeg`) }));
      const _d = new Vector3();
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
      const spring = new Spring(4.4, 0.34, 0.3);
      const push = new Push(kit.nodes[hips], tallWorld);
      const axisOf = SKIRT_DIRS.map((a) => new Vector3().addScaledVector(fwd, Math.cos(a)).addScaledVector(left, Math.sin(a)).normalize().cross(up).normalize());
      const qa = new Quaternion();
      const qb = new Quaternion();
      const axFwd = fwd.clone().cross(up).normalize();
      const axSide = left.clone().cross(up).normalize();
      const hipsNode = kit.nodes[hips];
      const _f = new Vector3();
      let yaw = NaN;
      // (a narrower hem swings further with the thigh, so it still clears the stride)
      const kickGain = Math.min(1.8, Math.max(1, (legLen * 0.36 + T * 0.05) / hemR));
      // where the skirt stands at rest at each depth below the waist, front and back (the folds' inner side)
      const ROWS = 24;
      const skirtLen = waistY - hemY;
      const restR = [0, Math.PI].map((a) => Array.from({ length: ROWS + 1 }, (_, i) => {
        const u = i / ROWS;
        const p = skirtPoint(spec, a, u * SKIRT_FALL);
        return Math.abs(p[2] - cz) - spec.foldAmp * hemR * u;
      }));
      const restAt = (d: number, drop: number): number => {
        const u = Math.max(0, Math.min(1, drop / skirtLen)) * ROWS;
        const i = Math.min(ROWS - 1, Math.floor(u));
        return restR[d][i] + (restR[d][i + 1] - restR[d][i]) * (u - i);
      };
      const kneeDrop = waistY - kneeAt;
      const legBones = (['left', 'right'] as const).map((side) => ({
        hip: kit.at(kit.h(`${side}UpperLeg`)).sub(new Vector3(0, waistY, cz)),
        upper: vrm.humanoid.getNormalizedBoneNode(`${side}UpperLeg`),
        lower: vrm.humanoid.getNormalizedBoneNode(`${side}LowerLeg`),
        foot: vrm.humanoid.getNormalizedBoneNode(`${side}Foot`),
      }));
      const _k = new Vector3();
      const _a = new Vector3();
      const ql = new Quaternion();
      /** Points of both legs now, from the skirt's waist: [forward, down] (the knee, down the shin to the ankle). */
      const legPoints: LegPoint[] = [];
      const readLegs = (): void => {
        legPoints.length = 0;
        for (const l of legBones) {
          if (!l.upper || !l.lower || !l.foot) continue;
          _k.copy(l.lower.position).applyQuaternion(l.upper.quaternion);
          _a.copy(l.foot.position).applyQuaternion(ql.copy(l.upper.quaternion).multiply(l.lower.quaternion));
          const kf = l.hip.z + _k.dot(fwd);
          const kd = -l.hip.y - _k.dot(up);
          const af = _a.dot(fwd);
          const ad = -_a.dot(up);
          for (let i = 0; i <= 5; i++) legPoints.push({ out: kf + (af * i) / 5, drop: kd + (ad * i) / 5 });
        }
      };
      /** How far the front (0) or the back (1) must turn at the waist and again at its knee for both legs to be under it. */
      const need = (d: 0 | 1): [number, number] => {
        const sign = d === 0 ? 1 : -1;
        const pts = legPoints.map((q) => ({ out: q.out * sign, drop: q.drop })).filter((q) => q.out > 0);
        const clear = T * 0.034;
        const a = panelTurn(pts.filter((q) => q.drop < kneeDrop * 1.15), (x) => restAt(d, x), skirtLen, clear, 0.9);
        // (seen from the panel's own knee, after that turn)
        const c = Math.cos(a);
        const s = Math.sin(a);
        const low = pts.map((q) => ({ out: q.out * c - q.drop * s, drop: q.drop * c + q.out * s - kneeDrop }));
        return [a, panelTurn(low, (x) => restAt(d, x + kneeDrop), skirtLen - kneeDrop, clear, 0.9)];
      };
      /** The front's two turns over a lap: up until the knees are under it, then back down round them. */
      const lapTurn = (): [number, number] => {
        const clear = T * 0.034;
        const knees = legPoints.filter((_, i) => i % 6 === 0);
        const a = panelTurn(knees, (x) => restAt(0, x), skirtLen, clear, 1.5);
        const c = Math.cos(a);
        const s = Math.sin(a);
        const low = legPoints.map((q) => ({ out: q.out * c - q.drop * s, drop: q.drop * c + q.out * s - kneeDrop }));
        return [a, panelTurn(low, (x) => restAt(0, x + kneeDrop), skirtLen - kneeDrop, clear, 0.9, -a - 0.28)];
      };
      updates.push((dt) => {
        const a0 = thigh(0);
        const a1 = thigh(1);
        const most = Math.max(0, a0, a1);
        const least = Math.min(0, a0, a1);
        const [pf, ps] = push.read(dt, fwd, left);
        spring.step(dt, -pf / 0.36, -ps / 0.36);
        kit.nodes[root].quaternion.copy(qa.setFromAxisAngle(axFwd, spring.x)).multiply(qb.setFromAxisAngle(axSide, spring.z));
        _f.set(0, 0, 1).transformDirection(hipsNode.matrixWorld);
        const now = Math.atan2(_f.x, _f.z);
        if (Number.isNaN(yaw)) yaw = now;
        let dy = now - yaw;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        yaw += dy * Math.min(1, dt * 5);
        const yawLag = Math.max(-0.35, Math.min(0.35, -dy * 0.8));
        const front = skirtKick(most).map((x) => x * kickGain) as [number, number];
        const back = skirtKick(-least * 0.84);
        // (a thigh alone does not say where the shin is: a foot trailing behind came out through the back)
        readLegs();
        // seated: the front lies along the lap to the knees and falls from there (turned up whole, it stood in the air)
        const lap = smooth(0.75, 1.15, Math.max(0, Math.min(a0, a1)));
        for (const [d, kick] of [[0, front], [1, back]] as const) {
          const [n0, n1] = need(d);
          kick[0] = Math.max(kick[0], n0);
          kick[1] = Math.max(kick[1], n1);
        }
        if (lap > 0) {
          const [l0, l1] = lapTurn();
          front[0] += (l0 - front[0]) * lap;
          front[1] += (l1 - front[1]) * lap;
        }
        const side = 0.08 * Math.abs(a0 - a1);
        const kicks: [number, number][] = [front, [side * 0.55, side * 0.45], back, [side * 0.55, side * 0.45]];
        for (let k = 0; k < 4; k++) {
          kit.nodes[upper[k]].quaternion.setFromAxisAngle(axisOf[k], kicks[k][0]);
          kit.nodes[lower[k]].quaternion.setFromAxisAngle(axisOf[k], kicks[k][1] + 0.4 * (k === 0 ? spring.x : k === 2 ? -spring.x : k === 1 ? spring.z : -spring.z)).multiply(qb.setFromAxisAngle(up, yawLag));
        }
      });
    }

    // the short cardigan over it: round the shoulders and the ribs to the waist, open at the front, long sleeves
    {
      const cardMat = toon(st.cardigan, darker(st.cardigan, 0.76, 0.03), { map: knit, rim: 0.16, toony: 0.6 });
      const cardTop = b.neckY + T * 0.004;
      const cardHem = waistY + T * 0.012;
      const opening = (y: number): number => 0.3 + 0.34 * smooth(cardHem, cardTop, y);
      const cease = (): number => off * 3.3 + T * 0.006;
      tube(() => cardTop, () => cardHem, () => cease(), cardMat, [4, 1.5], { rows: 14, cols: 57, gap: opening });
      // the front bands: a ribbed strip down each edge of the opening
      for (const s of [-1, 1]) {
        const R = 14;
        const geo = gridGeometry(
          R,
          3,
          false,
          (i, j) => {
            const y = cardTop + ((cardHem - cardTop) * j) / (R - 1);
            const a = s * (opening(y) - 0.07 * (i / 2) + 0.02);
            return ring(y, a, cease() + T * 0.002 - (i === 2 ? T * 0.001 : 0));
          },
          (i, j) => [i / 2, j / (R - 1)],
        );
        kit.add(geo, spined(geo), toon(darker(st.cardigan, 0.97), darker(st.cardigan, 0.74, 0.03), { map: knit, rim: 0.16, toony: 0.6 }));
      }
      // the hem: a ribbed band round the bottom edge
      {
        const C = 57;
        const geo = gridGeometry(3, C, false, (i, j) => {
          const g = opening(cardHem);
          const a = g + (i / (C - 1)) * (TAU - 2 * g);
          return ring(cardHem + T * 0.003 - j * T * 0.016, a, cease() + T * 0.001 + (j === 0 ? 0 : -T * 0.001));
        }, (i, j) => [(i / (C - 1)) * 4, j / 2]);
        kit.add(geo, spined(geo), toon(darker(st.cardigan, 0.97), darker(st.cardigan, 0.74, 0.03), { map: knit, rim: 0.16, toony: 0.6 }));
      }
      for (const side of ['left', 'right'] as const) {
        sleeve(side, { upper: 1, to: 0.9, ease: (t) => off * 2.4 + T * (0.007 - 0.002 * t), mat: cardMat, tile: T * 0.1, open: opening });
        cuffBand(side, 0.82, 1.0, off * 2.4 + T * 0.0075, cardMat);
      }
    }

    // a sunflower in her flower band, over her left ear (+x), as the wedding's
    if (st.flower) {
      const yt = b.neckY + (head.top - b.neckY) * 0.62;
      const zt = head.back + (head.front - head.back) * 0.4;
      let m = -Infinity;
      for (let k = 0; k < scan.n; k++) {
        if (Math.abs(scan.pos[k * 3 + 1] - yt) > T * 0.015 || Math.abs(scan.pos[k * 3 + 2] - zt) > T * 0.02) continue;
        m = Math.max(m, scan.pos[k * 3]);
      }
      m = Math.min(Number.isFinite(m) ? m : head.half, head.half * 1.3);
      const at = new Vector3(m + T * 0.002, yt, zt);
      const out = new Vector3(1, 0.3, 0.3).normalize();
      const q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), out);
      const r = T * 0.022;
      const petals = 14;
      const n = petals * 8;
      const pos: number[] = [0, 0, r * 0.05];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU;
        const rr = r * (0.45 + 0.55 * Math.pow(Math.abs(Math.cos((petals * a) / 2)), 0.7));
        pos.push(Math.cos(a) * rr, Math.sin(a) * rr, -((rr * rr) / r) * 0.25);
      }
      const idx: number[] = [];
      for (let i = 1; i <= n; i++) idx.push(0, i, i + 1);
      const petalG = new BufferGeometry();
      petalG.setAttribute('position', new Float32BufferAttribute(pos, 3));
      petalG.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
      petalG.setIndex(idx);
      petalG.computeVertexNormals();
      petalG.applyQuaternion(q);
      petalG.translate(at.x, at.y, at.z);
      const heart = new SphereGeometry(r * 0.45, 10, 6);
      heart.scale(1, 1, 0.45);
      heart.translate(0, 0, r * 0.05);
      heart.applyQuaternion(q);
      heart.translate(at.x, at.y, at.z);
      const leaf = new SphereGeometry(r * 0.5, 8, 6);
      leaf.scale(1.3, 0.55, 0.25);
      leaf.rotateZ(-0.7);
      leaf.translate(r * 0.2, -r * 0.95, -r * 0.1);
      leaf.applyQuaternion(q);
      leaf.translate(at.x, at.y, at.z);
      const headI = kit.h('head');
      kit.add(petalG, whole(petalG, headI), toon(st.flower, darker(st.flower, 0.72, -0.01), { rim: 0.25 }));
      kit.add(heart, whole(heart, headI), toon('#5b3a1c', '#2c1a0c', { rim: 0.15 }));
      kit.add(leaf, whole(leaf, headI), toon('#5f9b4a', '#2f5a2a', { rim: 0.15 }));
    }
  }

  // —— her hair, where it hangs over the shoulders ——
  // It was made to lie on her own thin top: under a thicker one it came out through the cloth in tufts. Its points near the
  // cloth are moved out onto it while this is worn (in place: the buffers are the avatar's own, given back by dispose).
  {
    const cloth: number[] = [];
    const normal: number[] = [];
    for (const m of kit.meshes) {
      const p = m.geometry.getAttribute('position');
      const nr = m.geometry.getAttribute('normal');
      if (!p || !nr) continue;
      for (let v = 0; v < p.count; v++) {
        const y = p.getY(v);
        if (y < b.shoulderY - T * 0.2 || y > b.neckY + T * 0.05 || Math.abs(p.getX(v)) > b.shoulderHalf * 1.5) continue;
        // (outward: away from the middle of the body; the pieces' own winding does not say)
        const s = nr.getX(v) * p.getX(v) + nr.getZ(v) * (p.getZ(v) - tableCz(torso, y)) + nr.getY(v) * T * 0.02 < 0 ? -1 : 1;
        cloth.push(p.getX(v), y, p.getZ(v));
        normal.push(nr.getX(v) * s, nr.getY(v) * s, nr.getZ(v) * s);
      }
    }
    const inv = new Matrix4().copy(frame.matrixWorld).invert();
    const done = new Set<unknown>();
    for (const { mesh, base } of cloth.length ? scan.srcs : []) {
      const names = [mesh.name, ...(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((x) => x?.name ?? '')];
      const at = mesh.geometry.getAttribute('position');
      if (!names.some((n) => /hair/i.test(n)) || !(at instanceof BufferAttribute) || done.has(at)) continue;
      done.add(at);
      const lift = liftOver(scan.pos.subarray(base * 3, (base + at.count) * 3), cloth, normal, T * 0.004, T * 0.04, T * 0.04);
      if (!lift) continue;
      const toMesh = new Matrix3().setFromMatrix4(new Matrix4().multiplyMatrices(inv, mesh.matrixWorld)).invert();
      const was = Float32Array.from(at.array as ArrayLike<number>);
      const d = new Vector3();
      for (let v = 0; v < at.count; v++) {
        if (!lift[v * 3] && !lift[v * 3 + 1] && !lift[v * 3 + 2]) continue;
        d.fromArray(lift, v * 3).applyMatrix3(toMesh);
        at.setXYZ(v, at.getX(v) + d.x, at.getY(v) + d.y, at.getZ(v) + d.z);
      }
      at.needsUpdate = true;
      moved.push({ at, was });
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
      for (const m of putAway) m.visible = true;
      for (const r of recoloured) r.mesh.material = r.was;
      for (const t of masks) t.dispose();
      // (last first: two pieces may share one buffer)
      for (const c of moved.reverse()) {
        c.at.array.set(c.was);
        c.at.needsUpdate = true;
      }
      kit.dispose();
    },
  };
}

