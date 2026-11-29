// Clothes built in code over a VRoid avatar where its sample has none and the drawn portrait does (./vrmBody.ts):
// Kim's doctor's coat down past the hips with a stethoscope round the neck, Emma's mint apron, Ben's green one
// (public/portraits; the bake can recolour a sample's clothes but not add a coat's tails or an apron).
//
// Each piece is measured on the avatar's own body as it stands at rest (the front and back of the torso and how wide
// it is at each height, read off its meshes) and hangs from a bone, so it turns and leans with the body: an apron's
// bib from the chest, its skirt and the coat's tails from the hips. The legs swing under them; the coat is open at the
// front for them, the apron and the tails end above the knee and stand a little off the body, so a stride shows
// little of a leg through them.
//
// The wedding's clothes (docs/town.md §15 "What the two wear"; owner, 2026-11-29: "cưới thì cô dâu phải mặc đầm cô
// dâu, chú rể mặc vét"): the bride a long white gown to the ground, wide enough that a stride stays inside it, with
// long sleeves and a veil from the crown down the back; the groom a dark suit (jacket with tails to below the hips,
// sleeves, trousers), a white shirt front, a bow tie and a flower on the left lapel. Put on and taken off while the
// avatar moves (dressWedding), so every piece is measured and hung by the body's rest pose as it was when the avatar
// was put on (RestRig), never by the pose of the moment.

import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, FrontSide, Group, Matrix4, Mesh, CatmullRomCurve3, CylinderGeometry, Quaternion, SphereGeometry, TubeGeometry, Vector3, type Object3D } from 'three';
import { MToonMaterial, type VRM, type VRMHumanBoneName } from '@pixiv/three-vrm';
import type { WeddingRole } from './wedding';

export type Garment =
  | { kind: 'apron'; color: string }
  | { kind: 'labcoat'; color: string }
  | { kind: 'stethoscope' }
  | { kind: 'bodice'; color: string }
  | { kind: 'gown'; color: string }
  | { kind: 'veil'; color: string }
  | { kind: 'sleeves'; color: string }
  | { kind: 'jacket'; color: string }
  | { kind: 'trousers'; color: string }
  | { kind: 'shirtfront' }
  | { kind: 'bowtie' }
  | { kind: 'flower' };

export type { WeddingRole };

const GOWN_WHITE = '#f7f4ee';
const VEIL_WHITE = '#fbfaf6';
const SUIT = '#262b38';

/** What each of the two wears at their wedding. */
export const WEDDING_CLOTHES: Readonly<Record<WeddingRole, readonly Garment[]>> = {
  bride: [{ kind: 'bodice', color: GOWN_WHITE }, { kind: 'sleeves', color: GOWN_WHITE }, { kind: 'gown', color: GOWN_WHITE }, { kind: 'veil', color: VEIL_WHITE }],
  groom: [{ kind: 'jacket', color: SUIT }, { kind: 'sleeves', color: SUIT }, { kind: 'trousers', color: SUIT }, { kind: 'shirtfront' }, { kind: 'bowtie' }, { kind: 'flower' }],
};

/** Who wears what (by place id), read off their drawn portraits. */
export const GARMENTS: Readonly<Record<string, readonly Garment[]>> = {
  clinic: [{ kind: 'labcoat', color: '#f3f4f2' }, { kind: 'stethoscope' }],
  cafe: [{ kind: 'apron', color: '#9fd6bd' }],
  shop: [{ kind: 'apron', color: '#4f8a5a' }],
};

/** The torso at a height (in the holder's frame, the body facing +z): its front, its back, half its width. */
interface Slice {
  front: number;
  back: number;
  half: number;
}

/** What a piece needs to know of the body (the holder's frame: the VRM's units, +y up, the face towards +z). */
export interface BodyMeasures {
  tall: number;
  /** Heights of the hips' joint, the top of the legs, the knees, the shoulders, the neck. */
  hipsY: number;
  legTop: number;
  kneeY: number;
  shoulderY: number;
  shoulderHalf: number;
  neckY: number;
  /** Where the soles stand (the VRM's own ground; 0 when left out). */
  ground?: number;
}

const _m = new Matrix4();
const _v = new Vector3();

/**
 * The torso sliced at heights from the knees to the neck: from the avatar's meshes at rest, arms left out. `all`: from
 * the neck to the top of the head with the hair and the face in (where a veil must stand off).
 */
function profile(scene: Object3D, frame: Object3D, b: BodyMeasures, all = false): ((y: number) => Slice) & { top: number } {
  const N = 40;
  const y0 = all ? b.neckY - b.tall * 0.12 : b.kneeY - b.tall * 0.05;
  const y1 = all ? b.tall * 1.02 : b.neckY;
  const step = (y1 - y0) / N;
  const rows: Slice[] = Array.from({ length: N + 1 }, () => ({ front: -Infinity, back: Infinity, half: 0 }));
  const inv = _m.copy(frame.matrixWorld).invert();
  const toFrame = new Matrix4();
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh || !mesh.geometry?.getAttribute('position')) return;
    // (the body and its clothes: not the hair hanging over the chest or down the back, nor the face)
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => m?.name ?? '');
    if (!all && [mesh.name, mesh.parent?.name ?? '', ...mats].some((n) => /hair|face|eye/i.test(n))) return;
    const p = mesh.geometry.getAttribute('position');
    toFrame.multiplyMatrices(inv, mesh.matrixWorld);
    for (let i = 0; i < p.count; i += 2) {
      _v.fromBufferAttribute(p, i).applyMatrix4(toFrame);
      // (the torso only: not the arms held out, nor the legs' outer sides below the hips)
      if (Math.abs(_v.x) > b.shoulderHalf * (all ? 1.1 : 0.8)) continue;
      const k = Math.round((_v.y - y0) / step);
      if (k < 0 || k > N) continue;
      const r = rows[k];
      r.front = Math.max(r.front, _v.z);
      r.back = Math.min(r.back, _v.z);
      r.half = Math.max(r.half, Math.abs(_v.x));
    }
  });
  // (the highest slice anything fell in: the top of the head, with `all`)
  let topK = 0;
  for (let k = 0; k <= N; k++) if (Number.isFinite(rows[k].front)) topK = k;
  // (fill a slice nothing fell in from its neighbours)
  for (let k = 0; k <= N; k++) {
    if (Number.isFinite(rows[k].front)) continue;
    const near = rows.find((r, i) => Math.abs(i - k) <= 3 && Number.isFinite(r.front));
    rows[k] = near ? { ...near } : { front: b.tall * 0.06, back: -b.tall * 0.06, half: b.shoulderHalf * 0.6 };
  }
  return Object.assign((y: number) => rows[Math.max(0, Math.min(N, Math.round((y - y0) / step)))], { top: y0 + topK * step });
}

/** A strip down the body: rows of (y, z, left x, right x), from top to bottom, two-sided. */
function strip(rows: readonly { y: number; z: number; l: number; r: number }[]): BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i + 1 < rows.length; i++) {
    const a = rows[i];
    const c = rows[i + 1];
    pos.push(a.l, a.y, a.z, c.l, c.y, c.z, a.r, a.y, a.z, a.r, a.y, a.z, c.l, c.y, c.z, c.r, c.y, c.z);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}

/**
 * A band round the body (an ellipse at each row), open over `gap` radians at the front; rows top to bottom. `n` > 2
 * makes it boxier (a superellipse): a torso is a rounded box, and an ellipse through its widest and deepest points
 * leaves its corners outside (the wedding's jacket showed the shirt under it at every half-turned view).
 */
function band(rows: readonly { y: number; front: number; back: number; half: number }[], gap: number, part: readonly [number, number] = [0, 1], n = 2): BufferGeometry {
  const SEG = 14;
  const pos: number[] = [];
  const at = (r: (typeof rows)[number], t: number): [number, number, number] => {
    // t from the front's one edge round the back to the other
    const a = gap / 2 + t * (Math.PI * 2 - gap);
    const s = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / n);
    const c = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / n);
    const mid = (r.front + r.back) / 2;
    const rz = c >= 0 ? r.front - mid : mid - r.back;
    return [r.half * s, r.y, mid + rz * c];
  };
  for (let i = 0; i + 1 < rows.length; i++) {
    for (let k = 0; k < SEG; k++) {
      const t0 = part[0] + ((part[1] - part[0]) * k) / SEG;
      const t1 = part[0] + ((part[1] - part[0]) * (k + 1)) / SEG;
      const a0 = at(rows[i], t0);
      const a1 = at(rows[i], t1);
      const b0 = at(rows[i + 1], t0);
      const b1 = at(rows[i + 1], t1);
      pos.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}

/** The bones a piece hangs from or is measured along. */
const RIG_BONES: readonly VRMHumanBoneName[] = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftUpperLeg', 'rightUpperLeg', 'leftLowerLeg', 'rightLowerLeg', 'leftFoot', 'rightFoot', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand'];

/** The body's bones as they stood when the avatar was put on, in the holder's frame (read once: see the head note). */
export interface RestRig {
  /** The holder's frame ← this bone, at rest (null: the avatar has no such bone). */
  rel(n: VRMHumanBoneName): Matrix4 | null;
}

/** Read the bones as they stand now: call it before the first pose (./vrmBody.ts, as the avatar is put on). */
export function restRig(vrm: VRM, frame: Object3D): RestRig {
  frame.updateWorldMatrix(true, true);
  const inv = new Matrix4().copy(frame.matrixWorld).invert();
  const rel = new Map<VRMHumanBoneName, Matrix4>();
  for (const n of RIG_BONES) {
    const node = vrm.humanoid.getNormalizedBoneNode(n);
    if (node) rel.set(n, new Matrix4().multiplyMatrices(inv, node.matrixWorld));
  }
  return { rel: (n) => rel.get(n) ?? null };
}

/** What a set of pieces hands back: its meshes and materials (the night's tint), the swing each frame, and off. */
export interface Dressed {
  meshes: Mesh[];
  materials: MToonMaterial[];
  update: () => void;
  dispose: () => void;
}

/** The body's own vertices in the frame (no hair, face or eyes), every other one: what a sleeve or a leg is measured on. */
function bodyPoints(scene: Object3D, frame: Object3D): Float32Array {
  const out: number[] = [];
  const inv = new Matrix4().copy(frame.matrixWorld).invert();
  const toFrame = new Matrix4();
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh || !mesh.geometry?.getAttribute('position') || mesh.userData.garment) return;
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => m?.name ?? '');
    if ([mesh.name, mesh.parent?.name ?? '', ...mats].some((n) => /hair|face|eye/i.test(n))) return;
    const p = mesh.geometry.getAttribute('position');
    toFrame.multiplyMatrices(inv, mesh.matrixWorld);
    for (let i = 0; i < p.count; i += 2) {
      _v.fromBufferAttribute(p, i).applyMatrix4(toFrame);
      out.push(_v.x, _v.y, _v.z);
    }
  });
  return new Float32Array(out);
}

/**
 * How thick a limb is between joints `a` and `z`: how far from its axis the body reaches beside its middle (the 0.9
 * quantile, so a stray vertex does not count), up to `cap`; `side` (±1) keeps only what lies further than `beyond`
 * that side of x = 0 (a leg, not the other one beside it; an arm, not the torso).
 */
export function limbRadius(pts: Float32Array, a: Vector3, z: Vector3, cap: number, side = 0, beyond = 0): number {
  const dx = z.x - a.x;
  const dy = z.y - a.y;
  const dz = z.z - a.z;
  const len2 = dx * dx + dy * dy + dz * dz || 1;
  const ds: number[] = [];
  for (let i = 0; i < pts.length; i += 3) {
    const px = pts[i] - a.x;
    const py = pts[i + 1] - a.y;
    const pz = pts[i + 2] - a.z;
    const t = (px * dx + py * dy + pz * dz) / len2;
    if (t < 0.2 || t > 0.8) continue;
    if (side !== 0 && pts[i] * side <= beyond) continue;
    const d = Math.hypot(px - dx * t, py - dy * t, pz - dz * t);
    if (d < cap) ds.push(d);
  }
  if (ds.length < 8) return cap * 0.55;
  ds.sort((x, y) => x - y);
  return ds[Math.floor(0.9 * (ds.length - 1))];
}

/** An open tube from `a` (radius `r1`) to `z` (radius `r2`), in the frame. */
function tube(a: Vector3, z: Vector3, r1: number, r2: number): BufferGeometry {
  const d = new Vector3().subVectors(z, a);
  const len = Math.max(0.001, d.length());
  const g = new CylinderGeometry(r2, r1, len, 14, 1, true);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

/** A ball of radius `r` at `c`, in the frame (`squash` scales it along z). */
function ball(c: Vector3, r: number, squash = 1): BufferGeometry {
  const g = new SphereGeometry(r, 14, 10);
  g.scale(1, 1, squash);
  g.translate(c.x, c.y, c.z);
  return g;
}

/**
 * Dress `vrm` in the pieces `id` wears: meshes hung on its bones, measured in `frame` (the holder: the body at rest,
 * the VRM's units). Their materials are handed back for the night's tint.
 */
export function dressGarments(id: string, vrm: VRM, frame: Object3D, b: BodyMeasures, rig: RestRig = restRig(vrm, frame)): Dressed {
  return dressPieces(GARMENTS[id] ?? [], vrm, frame, b, rig);
}

/** Dress `vrm` for the wedding as the bride or the groom (at any moment: hung by `rig`, the rest pose read at wear). */
export function dressWedding(role: WeddingRole, vrm: VRM, frame: Object3D, b: BodyMeasures, rig: RestRig): Dressed {
  return dressPieces(WEDDING_CLOTHES[role], vrm, frame, b, rig);
}

function dressPieces(list: readonly Garment[], vrm: VRM, frame: Object3D, b: BodyMeasures, rig: RestRig): Dressed {
  const meshes: Mesh[] = [];
  const materials: MToonMaterial[] = [];
  /** What was added to the bones (meshes and the joints of what swings), for dispose. */
  const added: Object3D[] = [];
  /** Each frame: what hangs from the hips swings with the thighs (./vrmBody.ts calls it after the pose). */
  const swings: (() => void)[] = [];
  const update = (): void => {
    for (const f of swings) f();
  };
  const dispose = (): void => {
    for (const o of added) o.removeFromParent();
    for (const m of meshes) {
      m.geometry.dispose();
      (m.material as MToonMaterial).dispose();
    }
    meshes.length = 0;
    materials.length = 0;
    swings.length = 0;
  };
  if (list.length === 0) return { meshes, materials, update, dispose };
  frame.updateWorldMatrix(true, true);
  const at = profile(vrm.scene, frame, b);
  const bone = (n: VRMHumanBoneName): Object3D | null => vrm.humanoid.getNormalizedBoneNode(n);
  /** Where a joint stood at rest, in the frame. */
  const joint0 = (n: VRMHumanBoneName): Vector3 | null => {
    const m = rig.rel(n);
    return m ? new Vector3().setFromMatrixPosition(m) : null;
  };
  /**
   * Hang a geometry made in the frame on a bone, where it stood at rest; with `pivot` (a point in the frame) on a joint
   * there that `swings` turns.
   */
  const hang = (geo: BufferGeometry, n: VRMHumanBoneName | null, color: string, two = true, pivot?: Vector3): Group | null => {
    const on = n ? bone(n) : null;
    const rel = n ? rig.rel(n) : null;
    if (!on || !rel) {
      geo.dispose();
      return null;
    }
    const toBone = rel.clone().invert();
    geo.applyMatrix4(toBone);
    const joint = pivot ? new Group() : null;
    if (joint && pivot) {
      joint.position.copy(pivot).applyMatrix4(toBone);
      geo.translate(-joint.position.x, -joint.position.y, -joint.position.z);
      on.add(joint);
      added.push(joint);
    }
    // (shaded as the avatar's own clothes are: MToon, its shade a little darker than its colour)
    const c = new Color(color);
    const mat = new MToonMaterial({ color: c, shadeColorFactor: c.clone().multiplyScalar(0.8), shadingToonyFactor: 0.9, side: two ? DoubleSide : FrontSide });
    const m = new Mesh(geo, mat);
    m.userData.garment = true;
    m.castShadow = true;
    (joint ?? on).add(m);
    if (!joint) added.push(m);
    meshes.push(m);
    materials.push(mat);
    return joint;
  };
  // The thighs, for what swings with them: forward and down in the hips' own frame, and how far each thigh points
  // forward now (its knee's offset turned by its turn: the normalized bones rest unturned, so no matrices each frame).
  const legs = (['left', 'right'] as const).map((side) => ({
    upper: bone(`${side}UpperLeg`),
    lower: bone(`${side}LowerLeg`),
    x: joint0(`${side}UpperLeg`)?.x ?? 0,
  }));
  const toHips = (rig.rel('hips') ?? new Matrix4()).clone().invert();
  const fwd = new Vector3(0, 0, 1).transformDirection(toHips);
  const up = new Vector3(0, 1, 0).transformDirection(toHips);
  const across = new Vector3().crossVectors(up.clone().negate(), fwd).normalize();
  const _d = new Vector3();
  /** How far a thigh points forward of straight down, in radians (back is negative). */
  const thigh = (k: number): number => {
    const l = legs[k];
    if (!l.upper || !l.lower) return 0;
    _d.copy(l.lower.position).applyQuaternion(l.upper.quaternion);
    return Math.atan2(_d.dot(fwd), -_d.dot(up));
  };
  /**
   * How far a cloth hung at `pivotY` with its hem at `hemY`, standing `gap` off the thigh at rest, must turn for its hem
   * to stay in front of a thigh turned `a` (just enough, not as far as the thigh: it hangs from higher up); a thigh
   * raised towards a seat lays it on the lap. Signed: a thigh back pushes the back of a coat back.
   */
  const clear = (a: number, pivotY: number, hemY: number, gap: number): number => {
    const len = Math.max(0.01, b.legTop - b.kneeY);
    const along = Math.max(0, b.legTop - hemY);
    const drop = Math.max(0.01, pivotY - hemY);
    const need = Math.asin(Math.min(1, Math.max(0, (along * Math.sin(Math.abs(a)) - gap) / drop)));
    const turn = Math.max(need > 0 ? need + 0.06 : 0, (Math.abs(a) - 0.6) * 1.5 * Math.min(1, along / len + 0.2));
    return Math.sign(a) * turn;
  };
  /** Turn `joint` forward by `angle` (clamped), as a hanging cloth would be pushed. */
  const swing = (joint: Group | null, angle: () => number): void => {
    if (!joint) return;
    const q = new Quaternion();
    swings.push(() => void joint.quaternion.copy(q.setFromAxisAngle(across, Math.max(-0.7, Math.min(1.5, angle())))));
  };
  const off = b.tall * 0.012;
  const waistY = b.hipsY + b.tall * 0.045;
  const hipsBone: VRMHumanBoneName = 'hips';
  const chestBone = (['upperChest', 'chest', 'spine'] as const).find((n) => bone(n) && rig.rel(n)) ?? null;
  const ground = b.ground ?? 0;
  let pts: Float32Array | null = null;
  const points = (): Float32Array => (pts ??= bodyPoints(vrm.scene, frame));
  for (const g of list) {
    if (g.kind === 'apron') {
      // the bib, from under the collarbones to the waist, following the chest's front
      const top = b.shoulderY - b.tall * 0.07;
      const bib = [];
      for (let i = 0; i <= 8; i++) {
        const y = top + ((waistY - top) * i) / 8;
        const s = at(y);
        const w = Math.min(s.half * 0.62, b.shoulderHalf * 0.42);
        bib.push({ y, z: s.front + off, l: -w, r: w });
      }
      hang(strip(bib), chestBone, g.color);
      // the strap over the neck, from the bib's top corners round the back of the neck
      const neck = at(b.neckY - b.tall * 0.01);
      const w0 = bib[0].r;
      const band2 = b.tall * 0.008;
      for (const k of [-1, 1]) {
        const ys = [bib[0].y, (bib[0].y + b.neckY) / 2, b.neckY - b.tall * 0.005];
        const xs = [k * (w0 - band2), k * ((w0 + neck.half * 1.05) / 2), k * neck.half * 1.05];
        const zs = [bib[0].z, (bib[0].z + at(ys[1]).front + off) / 2, (neck.front + neck.back) / 2];
        hang(strip(ys.map((y, i) => ({ y, z: zs[i], l: xs[i] - band2, r: xs[i] + band2 }))), chestBone, g.color);
      }
      // the skirt, from the waist to a little above the knees, standing off the thighs as it goes down
      const hem = b.kneeY + (b.legTop - b.kneeY) * 0.25;
      const skirt = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const y = waistY + (hem - waistY) * t;
        const s = at(Math.max(y, b.legTop - b.tall * 0.02));
        const w = s.half * (0.9 + 0.12 * t);
        skirt.push({ y, z: s.front + off + b.tall * 0.03 * t, l: -w, r: w });
      }
      // (it swings forward with the thigh that is furthest forward: a stride pushes it, it never cuts through a leg)
      const gap = off + b.tall * 0.03;
      swing(hang(strip(skirt), hipsBone, g.color, true, new Vector3(0, waistY, at(waistY).front)), () => clear(Math.max(0, thigh(0), thigh(1)), waistY, hem, gap));
      // the ties round the waist
      const s = at(waistY);
      hang(band([{ y: waistY + b.tall * 0.008, front: s.front + off, back: s.back - off, half: s.half + off }, { y: waistY - b.tall * 0.008, front: s.front + off, back: s.back - off, half: s.half + off }], 0.2), hipsBone, g.color);
    } else if (g.kind === 'labcoat') {
      // the coat's tails, from the waist (where the white top ends) to just above the knees, open at the front for
      // the legs, flaring a little as they go down
      const hem = b.kneeY + (b.legTop - b.kneeY) * 0.12;
      const top = waistY + b.tall * 0.02;
      const rows = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const y = top + (hem - top) * t;
        const s = at(Math.max(y, b.legTop - b.tall * 0.02));
        const flare = off + b.tall * 0.03 * t;
        rows.push({ y, front: s.front + flare, back: s.back - flare, half: s.half + flare });
      }
      // in two halves, each swinging with its own thigh, parted at the back like a coat's vent
      for (const half of [0, 1]) {
        const k = legs[0].x >= 0 === (half === 0) ? 0 : 1;
        swing(hang(band(rows, 0.9, half === 0 ? [0, 0.5] : [0.5, 1]), hipsBone, g.color, true, new Vector3(legs[k].x, top, 0)), () => clear(thigh(k), top, hem, off + b.tall * 0.03));
      }
    } else if (g.kind === 'stethoscope') {
      // the stethoscope: one tube from the chest piece on the right up over the collarbone, round the back of the
      // neck, over the other collarbone and down the left of the chest (as in the portrait: draped, not worn)
      const neck = at(b.neckY - b.tall * 0.015);
      const mid = (neck.front + neck.back) / 2;
      const r = b.tall * 0.0055;
      const down = (k: number, y: number): Vector3 => new Vector3(k * neck.half * 0.72, y, at(y).front + off + r);
      const ends = [b.shoulderY - b.tall * 0.1, b.shoulderY - b.tall * 0.075];
      const path = new CatmullRomCurve3(
        [
          down(1, ends[0]),
          down(1, b.shoulderY - b.tall * 0.04),
          new Vector3(neck.half * 0.95, b.neckY - b.tall * 0.02, mid + (neck.front - mid) * 0.55),
          new Vector3(neck.half * 0.7, b.neckY - b.tall * 0.012, mid - (mid - neck.back) * 0.75),
          new Vector3(0, b.neckY - b.tall * 0.01, neck.back - off),
          new Vector3(-neck.half * 0.7, b.neckY - b.tall * 0.012, mid - (mid - neck.back) * 0.75),
          new Vector3(-neck.half * 0.95, b.neckY - b.tall * 0.02, mid + (neck.front - mid) * 0.55),
          down(-1, b.shoulderY - b.tall * 0.04),
          down(-1, ends[1]),
        ],
        false,
        'centripetal',
      );
      hang(new TubeGeometry(path, 40, r, 6, false), chestBone, '#2c2e35', false);
      const s = at(ends[0]);
      const disc = new CylinderGeometry(b.tall * 0.014, b.tall * 0.014, b.tall * 0.006, 14);
      disc.rotateX(Math.PI / 2);
      disc.translate(neck.half * 0.72, ends[0] - b.tall * 0.012, s.front + off + r * 2);
      hang(disc, chestBone, '#b9bec7', false);
    } else if (g.kind === 'bodice' || g.kind === 'jacket') {
      // the top of the gown, or the jacket: round the body from just under the neck to the waist, over whatever the
      // avatar wears (its own top's colour never shows through)
      const top = b.neckY - b.tall * (g.kind === 'bodice' ? 0.022 : 0.006);
      const low = waistY - b.tall * (g.kind === 'jacket' ? 0.035 : 0.012);
      const lift = off * 2;
      const rows = [];
      for (let i = 0; i <= 10; i++) {
        const y = top + ((low - top) * i) / 10;
        const r = at(y);
        // (a little wider than deep: the sides under the arms, beyond what the profile reads, are covered too)
        rows.push({ y, front: r.front + lift, back: r.back - lift, half: r.half + lift + b.tall * 0.01 });
      }
      // (above the chest's joint it moves with the chest, below it with the spine: hung all on the chest, its foot swung
      // off the waist as the back bent and the shirt showed in a strip)
      const chestY = chestBone ? new Vector3().setFromMatrixPosition(rig.rel(chestBone)!).y : low;
      const cut = rows.findIndex((r) => r.y < chestY);
      if (cut > 0 && cut < rows.length - 1 && rig.rel('spine') && chestBone !== 'spine') {
        // (the two overlap by a few rows, so a bend opens no crack between them)
        hang(band(rows.slice(0, Math.min(rows.length, cut + 3)), 0, [0, 1], 3.2), chestBone, g.color);
        hang(band(rows.slice(Math.max(0, cut - 3)).map((r) => ({ ...r, front: r.front + off * 0.5, back: r.back - off * 0.5, half: r.half + off * 0.5 })), 0, [0, 1], 3.2), 'spine', g.color);
      } else hang(band(rows, 0, [0, 1], 3.2), chestBone, g.color);
      if (g.kind === 'jacket') {
        // the jacket's skirt, from the waist to below the seat: open at the front, a vent at the back, each half
        // swinging with its own thigh (the coat's tails, shorter)
        const hem = b.legTop - b.tall * 0.085;
        const tails = [];
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          const y = waistY + (hem - waistY) * t;
          const r = at(Math.max(y, b.legTop - b.tall * 0.02));
          const flare = lift * 1.4 + b.tall * 0.012 * t;
          tails.push({ y, front: r.front + flare, back: r.back - flare, half: r.half + flare });
        }
        const pivotY = tails[0].y;
        for (const half of [0, 1]) {
          const k = legs[0].x >= 0 === (half === 0) ? 0 : 1;
          swing(hang(band(tails, 0.18, half === 0 ? [0, 0.5] : [0.5, 1], 3.2), hipsBone, g.color, true, new Vector3(legs[k].x, pivotY, 0)), () => clear(thigh(k), pivotY, hem, lift * 1.4 + b.tall * 0.012));
        }
        // the waist where the top and the skirt meet, over both (the shirt showed in a strip at the seam)
        const seam = [waistY + b.tall * 0.02, waistY - b.tall * 0.05].map((y) => {
          const r = at(y);
          return { y, front: r.front + off * 3.4, back: r.back - off * 3.4, half: r.half + off * 3.4 };
        });
        hang(band(seam, 0, [0, 1], 3.2), hipsBone, g.color);
      } else {
        // a sash at the waist where the skirt begins
        const r = at(waistY);
        // (over the seam of the top and the skirt, wider than both)
        const w = { front: r.front + off * 3.6, back: r.back - off * 3.6, half: r.half + off * 3.6 + b.tall * 0.01 };
        hang(band([{ y: waistY + b.tall * 0.03, ...w }, { y: waistY - b.tall * 0.02, ...w }], 0, [0, 1], 3.2), hipsBone, '#ece2cf');
      }
    } else if (g.kind === 'gown') {
      // the skirt of the gown, from the waist to the ground: an A-line wide enough at the hem that a stride, toes and
      // heel, stays inside it (the leg reaches about half its length forward or back at the hem, the shoe further), and
      // straight down its sides, so a straight leg from the hip never shows halfway down (a bell's curve let it)
      const hem = ground + b.tall * 0.012;
      const legLen = Math.max(0.01, b.legTop - ground);
      const reach = legLen * 0.5 + b.tall * 0.07;
      const rows = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = waistY + (hem - waistY) * t;
        const r = at(Math.max(y, b.legTop - b.tall * 0.02));
        const e = Math.pow(t, 0.9);
        const f0 = r.front + off * 2;
        const b0 = r.back - off * 2;
        const h0 = r.half + off * 2;
        rows.push({ y, front: f0 + (Math.max(reach, f0) - f0) * e, back: b0 + (Math.min(-reach, b0) - b0) * e, half: h0 + (Math.max(reach * 1.05, h0) - h0) * e });
      }
      // (boxy at the waist like the body, round at the hem)
      hang(band(rows.slice(0, 3), 0, [0, 1], 3.2), hipsBone, g.color);
      hang(band(rows.slice(2), 0), hipsBone, g.color);
    } else if (g.kind === 'veil') {
      // the veil: from the crown down the back to between the shoulder blades, standing off the hair (long hair and
      // all), widening as it falls; the part above the neck turns with the head, the rest hangs from the chest
      const all = profile(vrm.scene, frame, b, true);
      const top = all.top - b.tall * 0.004;
      const low = b.shoulderY - (b.shoulderY - waistY) * 0.6;
      const N = 16;
      const rows: { y: number; front: number; back: number; half: number }[] = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const y = top + (low - top) * t;
        const out = off * 1.6 + b.tall * 0.012 * Math.min(1, t * 3);
        if (y >= b.neckY) {
          const r = all(y);
          rows.push({ y, front: r.front, back: r.back - out, half: r.half + out });
        } else {
          // (from the head's back, down and a little out over the shoulder blades)
          const r = at(y);
          const k = Math.min(1, (b.neckY - y) / Math.max(0.01, b.neckY - low));
          const prev = rows[rows.length - 1];
          const back = prev.back + (r.back - out - b.tall * 0.03 - prev.back) * Math.min(1, k * 2.5);
          rows.push({ y, front: r.front, back, half: Math.min(r.half, b.shoulderHalf * 0.95) + out + b.tall * 0.03 * k });
        }
      }
      const split = rows.findIndex((r) => r.y < b.neckY);
      const cut = split < 1 ? N : split;
      hang(band(rows.slice(0, cut + 1), 0, [0.2, 0.8]), 'head', g.color);
      if (cut < N) hang(band(rows.slice(cut - 1), 0, [0.2, 0.8]), chestBone, g.color);
      // a thin band over the crown, where the veil is held
      const c = all(top - b.tall * 0.03);
      const crown = { front: c.front + off, back: c.back - off * 2, half: c.half + off * 1.5 };
      hang(band([{ y: top - b.tall * 0.024, ...crown }, { y: top - b.tall * 0.036, ...crown }], 0), 'head', '#e9dcc0');
    } else if (g.kind === 'sleeves') {
      // long sleeves over the avatar's own: a tube each along the upper arm and the forearm, a ball at the shoulder and
      // the elbow so a bent arm shows no gap
      for (const side of ['left', 'right'] as const) {
        const sh = joint0(`${side}UpperArm`);
        const el = joint0(`${side}LowerArm`);
        const wr = joint0(`${side}Hand`);
        if (!sh || !el || !wr) continue;
        // (only what lies outward of the shoulder joint: the torso beside an arm at rest is not the arm)
        const sgn = Math.sign(sh.x) || 1;
        const rU = limbRadius(points(), sh, el, b.tall * 0.06, sgn, Math.abs(sh.x) * 0.92) + off * 1.6;
        const rL = limbRadius(points(), el, wr, b.tall * 0.05, sgn, Math.abs(sh.x) * 0.92) + off * 1.6;
        const cuff = wr.clone().lerp(el, 0.05);
        hang(tube(sh, el.clone().lerp(sh, -0.08), rU, rL * 1.02), `${side}UpperArm`, g.color);
        hang(ball(sh, rU * 1.05), `${side}UpperArm`, g.color);
        hang(tube(el, cuff, rL, rL * 1.12), `${side}LowerArm`, g.color);
        hang(ball(el, rL * 1.05), `${side}LowerArm`, g.color);
      }
    } else if (g.kind === 'trousers') {
      // the trousers: a tube each down the thigh and the shin to the ankle, the knee a ball
      for (const side of ['left', 'right'] as const) {
        const hp = joint0(`${side}UpperLeg`);
        const kn = joint0(`${side}LowerLeg`);
        const ft = joint0(`${side}Foot`);
        if (!hp || !kn || !ft) continue;
        const sgn = Math.sign(hp.x) || 1;
        const rT = limbRadius(points(), hp, kn, b.tall * 0.085, sgn) + off;
        const rS = limbRadius(points(), kn, ft, b.tall * 0.06, sgn) + off;
        const ankle = ft.clone();
        ankle.y += b.tall * 0.014;
        hang(tube(hp.clone().lerp(kn, -0.12), kn, rT, rS * 1.05), `${side}UpperLeg`, g.color);
        hang(ball(kn, Math.max(rS * 1.08, rT * 0.85)), `${side}LowerLeg`, g.color);
        hang(tube(kn, ankle, rS * 1.04, rS * 1.12), `${side}LowerLeg`, g.color);
      }
    } else if (g.kind === 'shirtfront') {
      // the white shirt in the jacket's V, from the collar to the third button
      const y0 = b.neckY - b.tall * 0.008;
      const y1 = b.shoulderY - b.tall * 0.13;
      const w0 = at(y0).half * 0.62;
      const rows = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const y = y0 + (y1 - y0) * t;
        const w = w0 * (1 - t);
        rows.push({ y, z: at(y).front + off * 2.4, l: -w, r: w });
      }
      hang(strip(rows), chestBone, '#f4f4f1');
    } else if (g.kind === 'bowtie') {
      // the bow tie at the collar: two little wings and the knot
      const y = b.neckY - b.tall * 0.02;
      const z = at(y).front + off * 3.2;
      const w = b.tall * 0.032;
      const h = b.tall * 0.015;
      for (const k of [-1, 1]) {
        const wing = new CylinderGeometry(0.0001, h, w * 0.5, 4);
        wing.rotateZ(k * (Math.PI / 2));
        wing.scale(1, 1, 0.45);
        wing.translate(k * w * 0.25, y, z);
        hang(wing, chestBone, '#16171c', false);
      }
      hang(ball(new Vector3(0, y, z + off * 0.4), h * 0.45, 0.7), chestBone, '#16171c', false);
    } else {
      // the flower on the left lapel (the body's left is +x, facing +z): three white petals' worth and a leaf
      const y = b.shoulderY - b.tall * 0.075;
      const r = at(y);
      const x = Math.min(r.half * 0.55, b.shoulderHalf * 0.45);
      const mid = (r.front + r.back) / 2;
      const z = mid + (r.front - mid) * Math.sqrt(Math.max(0, 1 - (x / r.half) ** 2)) + off * 3;
      const p = b.tall * 0.0085;
      for (const [dx, dy] of [[0, 0], [p * 0.9, p * 0.4], [-p * 0.5, p * 0.8]] as const) hang(ball(new Vector3(x + dx, y + dy, z), p, 0.7), chestBone, '#f6f1e8', false);
      hang(ball(new Vector3(x - p * 0.6, y - p * 1.1, z - off * 0.5), p * 0.8, 0.4), chestBone, '#4f7a4a', false);
    }
  }
  return { meshes, materials, update, dispose };
}
