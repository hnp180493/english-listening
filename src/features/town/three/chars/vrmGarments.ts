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
// The wedding's clothes are ./vrmWedding.ts (skinned to the body, not hung on one bone).

import { BufferGeometry, CanvasTexture, Color, NearestFilter, RepeatWrapping, SRGBColorSpace, DoubleSide, Float32BufferAttribute, FrontSide, Group, Matrix4, Mesh, CatmullRomCurve3, CylinderGeometry, Quaternion, TubeGeometry, Vector3, type Material, type Object3D, type Texture } from 'three';
import { MToonMaterial, type VRM, type VRMHumanBoneName } from '@pixiv/three-vrm';

export type Garment =
  | { kind: 'apron'; color: string; /** A second colour: vertical stripes of it and `color` (Hal's blue and white). */ stripe?: string }
  | { kind: 'labcoat'; color: string }
  | { kind: 'stethoscope' };

/** Who wears what (by place id), read off their drawn portraits. */
export const GARMENTS: Readonly<Record<string, readonly Garment[]>> = {
  clinic: [{ kind: 'labcoat', color: '#f3f4f2' }, { kind: 'stethoscope' }],
  cafe: [{ kind: 'apron', color: '#9fd6bd' }],
  shop: [{ kind: 'apron', color: '#4f8a5a' }],
  // (the fish seller of Westbay: a white shirt and a blue-and-white striped apron, as in his portrait)
  hal: [{ kind: 'apron', color: '#4f7fb5', stripe: '#f4f6fa' }],
};

/** The torso at a height (in the holder's frame, the body facing +z): its front, its back, half its width. */
interface Slice {
  front: number;
  back: number;
  half: number;
  /** Half its width with the hips' and the thighs' outer sides in (from the waist down; above it the same as `half`). */
  wide: number;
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

/** The middle colour of a piece of the avatar's clothes, as drawn (#rrggbb): its picture where the piece uses it, times its tint. Null: it cannot be read. */
export function pictureColor(mesh: Mesh): string | null {
  const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as Material & { map?: Texture | null; color?: Color };
  const px = pixels(mat?.map);
  const uv = mesh.geometry.getAttribute('uv');
  const ix = mesh.geometry.getIndex();
  if (!px || !uv || !ix) return null;
  const all: [number, number, number][] = [];
  for (let i = 0; i < ix.count; i += 7) {
    const [r, g, b, a] = px(uv.getX(ix.getX(i)), uv.getY(ix.getX(i)));
    if (a >= 200) all.push([r, g, b]);
  }
  if (all.length === 0) return null;
  all.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]);
  const [r, g, b] = all[all.length >> 1];
  const c = new Color(`rgb(${r}, ${g}, ${b})`);
  if (mat.color?.isColor) c.multiply(mat.color);
  return `#${c.getHexString()}`;
}

/**
 * A white copy of a piece's picture with its see-through parts kept, to draw the piece in another colour (the samples'
 * shorts are wide trousers with the legs painted away: filled in whole, they came out as bell-bottoms). The caller
 * disposes of it. Null: it cannot be made.
 */
export function cutoutOf(mesh: Mesh): Texture | null {
  const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as Material & { map?: Texture | null };
  const map = mat?.map;
  const img = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  if (!map || !img || typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.min(1024, img.width);
  c.height = Math.min(1024, img.height);
  const g = c.getContext('2d');
  if (!g || !c.width || !c.height) return null;
  g.drawImage(img, 0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  const t = new CanvasTexture(c);
  t.flipY = map.flipY;
  t.wrapS = map.wrapS;
  t.wrapT = map.wrapT;
  t.colorSpace = map.colorSpace;
  return t;
}

/** A reader of a picture's pixels (r, g, b, a: 0–255) at (u, v), glTF's way up; null without a canvas. */
function pixels(map: Texture | null | undefined): ((u: number, v: number) => [number, number, number, number]) | null {
  const img = map?.image as CanvasImageSource | undefined;
  if (!img || typeof document === 'undefined') return null;
  try {
    const S = 512;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return null;
    g.drawImage(img, 0, 0, S, S);
    const d = g.getImageData(0, 0, S, S).data;
    const at = (t: number): number => Math.min(S - 1, Math.floor((t - Math.floor(t)) * S));
    return (u, v) => {
      const k = (at(v) * S + at(u)) * 4;
      return [d[k], d[k + 1], d[k + 2], d[k + 3]];
    };
  } catch {
    return null;
  }
}

/**
 * Which points of a mesh's picture are cloth: the samples' tops are whole sheets with the open front painted away
 * (transparent), and measuring those hung an apron and a stethoscope in the air in front of the blouse (2026-12-17).
 * Null: it has no picture, or it cannot be read (no canvas): all of it counts.
 */
function solid(mesh: Mesh): ((u: number, v: number) => boolean) | null {
  const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as Material & { map?: Texture | null };
  if (!mesh.geometry.getAttribute('uv') || !(mat?.transparent || mat?.alphaTest > 0)) return null;
  const px = pixels(mat.map);
  return px ? (u, v) => px(u, v)[3] >= 128 : null;
}

/**
 * The torso sliced at heights from the knees to the neck: from the avatar's meshes at rest, arms left out. `all`: from
 * the neck to the top of the head with the hair and the face in (where a veil must stand off).
 */
function profile(scene: Object3D, frame: Object3D, b: BodyMeasures, all = false): ((y: number) => Slice) & { top: number } {
  const N = 40;
  const y0 = all ? b.neckY - b.tall * 0.12 : b.kneeY - b.tall * 0.05;
  const y1 = all ? b.tall * 1.02 : b.neckY;
  const step = (y1 - y0) / N;
  const rows: Slice[] = Array.from({ length: N + 1 }, () => ({ front: -Infinity, back: Infinity, half: 0, wide: 0 }));
  const inv = _m.copy(frame.matrixWorld).invert();
  const toFrame = new Matrix4();
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh || !mesh.geometry?.getAttribute('position')) return;
    // (the body and its clothes: not the hair hanging over the chest or down the back, nor the face)
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => m?.name ?? '');
    if (!all && [mesh.name, mesh.parent?.name ?? '', ...mats].some((n) => /hair|face|eye/i.test(n))) return;
    const p = mesh.geometry.getAttribute('position');
    const cloth = solid(mesh);
    const uv = mesh.geometry.getAttribute('uv');
    toFrame.multiplyMatrices(inv, mesh.matrixWorld);
    for (let i = 0; i < p.count; i += 2) {
      if (cloth && !cloth(uv.getX(i), uv.getY(i))) continue;
      _v.fromBufferAttribute(p, i).applyMatrix4(toFrame);
      // (the torso only: not the arms held out, nor the legs' outer sides below the hips)
      const k = Math.round((_v.y - y0) / step);
      if (k < 0 || k > N) continue;
      const r = rows[k];
      const x = Math.abs(_v.x);
      if (_v.y < b.hipsY + b.tall * 0.07 && x < b.shoulderHalf * 2.2) r.wide = Math.max(r.wide, x);
      if (x > b.shoulderHalf * (all ? 1.1 : 0.8)) continue;
      r.wide = Math.max(r.wide, x);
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
    rows[k] = near ? { ...near } : { front: b.tall * 0.06, back: -b.tall * 0.06, half: b.shoulderHalf * 0.6, wide: b.shoulderHalf * 0.6 };
  }
  return Object.assign((y: number) => rows[Math.max(0, Math.min(N, Math.round((y - y0) / step)))], { top: y0 + topK * step });
}

/**
 * The front of the body and its clothes at rest, point by point: z at (x, y), read off the triangles. What lies on the
 * chest is laid on this: the slice's one front (its furthest point: the bust, a loose shirt's hem) left an apron and a
 * stethoscope standing in the air wherever the body falls back from it (2026-12-17).
 */
function frontOf(scene: Object3D, frame: Object3D, b: BodyMeasures): (x: number, y: number) => number {
  const NX = 40;
  const NY = 80;
  const half = b.shoulderHalf * 0.85;
  const y0 = b.kneeY - b.tall * 0.05;
  const dx = (half * 2) / NX;
  const dy = (b.neckY + b.tall * 0.01 - y0) / NY;
  const W = NX + 1;
  const z = new Float32Array(W * (NY + 1)).fill(-Infinity);
  const inv = new Matrix4().copy(frame.matrixWorld).invert();
  const toFrame = new Matrix4();
  const p = [new Vector3(), new Vector3(), new Vector3()];
  const k3 = [0, 0, 0];
  scene.traverse((o) => {
    const mesh = o as Mesh;
    const at = mesh.isMesh ? mesh.geometry?.getAttribute('position') : null;
    if (!at || !mesh.visible || mesh.userData.garment) return;
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => m?.name ?? '');
    if ([mesh.name, mesh.parent?.name ?? '', ...mats].some((n) => /hair|face|eye/i.test(n))) return;
    toFrame.multiplyMatrices(inv, mesh.matrixWorld);
    const ix = mesh.geometry.getIndex();
    const n = ix ? ix.count : at.count;
    const cloth = solid(mesh);
    const uv = mesh.geometry.getAttribute('uv');
    for (let t = 0; t + 2 < n; t += 3) {
      for (let c = 0; c < 3; c++) {
        k3[c] = ix ? ix.getX(t + c) : t + c;
        p[c].fromBufferAttribute(at, k3[c]).applyMatrix4(toFrame);
      }
      const [a, u, v] = p;
      const det = (u.x - a.x) * (v.y - a.y) - (v.x - a.x) * (u.y - a.y);
      if (Math.abs(det) < 1e-12) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(a.x, u.x, v.x) + half) / dx));
      const i1 = Math.min(NX, Math.floor((Math.max(a.x, u.x, v.x) + half) / dx));
      const j0 = Math.max(0, Math.ceil((Math.min(a.y, u.y, v.y) - y0) / dy));
      const j1 = Math.min(NY, Math.floor((Math.max(a.y, u.y, v.y) - y0) / dy));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const x = -half + i * dx - a.x;
          const y = y0 + j * dy - a.y;
          const s = (x * (v.y - a.y) - y * (v.x - a.x)) / det;
          const r = (y * (u.x - a.x) - x * (u.y - a.y)) / det;
          if (s < -0.001 || r < -0.001 || s + r > 1.001) continue;
          if (cloth) {
            const q = 1 - s - r;
            if (!cloth(uv.getX(k3[0]) * q + uv.getX(k3[1]) * s + uv.getX(k3[2]) * r, uv.getY(k3[0]) * q + uv.getY(k3[1]) * s + uv.getY(k3[2]) * r)) continue;
          }
          const k = j * W + i;
          z[k] = Math.max(z[k], a.z + s * (u.z - a.z) + r * (v.z - a.z));
        }
    }
  });
  // (beside the body: the nearest point of that row that has one)
  for (let j = 0; j <= NY; j++)
    for (let d = 1; d <= NX / 2; d++)
      for (const side of [-1, 1]) {
        const i = NX / 2 + side * d;
        if (z[j * W + i] === -Infinity) z[j * W + i] = z[j * W + i - side];
      }
  return (x, y) => {
    const i = Math.max(0, Math.min(NX, Math.round((x + half) / dx)));
    const j = Math.max(0, Math.min(NY, Math.round((y - y0) / dy)));
    const at = z[j * W + i];
    return Number.isFinite(at) ? at : 0;
  };
}

/**
 * A sheet of cloth lying on the body's front, rows top to bottom (y, half its width): `off` in front of what is under it
 * (`front`), smooth over the hollows; with `falls`, it hangs from the fullest point above instead of following the body
 * back in below it. Its rows of z by column too, for what is fixed to it.
 */
export function sheet(rows: readonly { y: number; w: number }[], front: (x: number, y: number) => number, off: number, falls = false): { geo: BufferGeometry; z: number[][] } {
  const C = 12;
  const xAt = (r: { w: number }, i: number): number => r.w * ((2 * i) / C - 1);
  const under = rows.map((r) => Array.from({ length: C + 1 }, (_, i) => front(xAt(r, i), r.y) + off));
  let z = under.map((r) => [...r]);
  if (falls) for (let j = 1; j < rows.length; j++) for (let i = 0; i <= C; i++) z[j][i] = Math.max(z[j][i], z[j - 1][i] - (rows[j - 1].y - rows[j].y) * 0.08);
  for (let pass = 0; pass < 4; pass++)
    z = z.map((r, j) => r.map((c, i) => {
      const a = r[Math.max(0, i - 1)] + r[Math.min(C, i + 1)] + (z[j - 1] ?? r)[i] + (z[j + 1] ?? r)[i];
      return Math.max(under[j][i], (c + a / 4) / 2);
    }));
  const pos: number[] = [];
  const index: number[] = [];
  rows.forEach((r, j) => z[j].forEach((c, i) => pos.push(xAt(r, i), r.y, c)));
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < C; i++) {
      const k = j * (C + 1) + i;
      index.push(k, k + C + 1, k + 1, k + 1, k + C + 1, k + C + 2);
    }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return { geo, z };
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
const RIG_BONES: readonly VRMHumanBoneName[] = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftShoulder', 'rightShoulder', 'leftToes', 'rightToes', 'leftUpperLeg', 'rightUpperLeg', 'leftLowerLeg', 'rightLowerLeg', 'leftFoot', 'rightFoot', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand'];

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
  /** After the pose each frame (`dt`: the frame's seconds, for what swings on a spring). */
  update: (dt?: number) => void;
  dispose: () => void;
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

/**
 * Dress `vrm` in the pieces `id` wears: meshes hung on its bones, measured in `frame` (the holder: the body at rest,
 * the VRM's units). Their materials are handed back for the night's tint.
 */
export function dressGarments(id: string, vrm: VRM, frame: Object3D, b: BodyMeasures, rig: RestRig = restRig(vrm, frame)): Dressed {
  return dressPieces(GARMENTS[id] ?? [], vrm, frame, b, rig);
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
  const front = frontOf(vrm.scene, frame, b);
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
  const hang = (geo: BufferGeometry, n: VRMHumanBoneName | null, color: string, two = true, pivot?: Vector3, stripe?: string): Group | null => {
    const on = n ? bone(n) : null;
    const rel = n ? rig.rel(n) : null;
    if (!on || !rel) {
      geo.dispose();
      return null;
    }
    // (stripes: a picture of two bands repeated across the body, its u from the vertex's x, before the geometry is moved to the bone)
    let stripes: CanvasTexture | null = null;
    if (stripe && typeof document !== 'undefined') {
      const pos = geo.getAttribute('position');
      const uv = new Float32Array(pos.count * 2);
      const band = b.tall * 0.034;
      for (let i = 0; i < pos.count; i++) uv.set([pos.getX(i) / (2 * band) + 500, 0.5], i * 2);
      geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
      const cv = document.createElement('canvas');
      cv.width = 2;
      cv.height = 1;
      const x = cv.getContext('2d');
      if (x) {
        x.fillStyle = color;
        x.fillRect(0, 0, 1, 1);
        x.fillStyle = stripe;
        x.fillRect(1, 0, 1, 1);
        stripes = new CanvasTexture(cv);
        stripes.wrapS = RepeatWrapping;
        stripes.magFilter = NearestFilter;
        stripes.minFilter = NearestFilter;
        stripes.colorSpace = SRGBColorSpace;
      }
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
    const mat = new MToonMaterial({ color: stripes ? new Color(0xffffff) : c, shadeColorFactor: stripes ? new Color(0.8, 0.8, 0.8) : c.clone().multiplyScalar(0.8), shadingToonyFactor: 0.9, side: two ? DoubleSide : FrontSide, ...(stripes ? { map: stripes, shadeMultiplyTexture: stripes } : {}) });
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
  /** How far what lies on the chest stands off it. */
  const lie = b.tall * 0.005;
  /** Seated, an open coat falls to the sides of the legs: it is not carried up by them (it stood out like a drum). */
  const COAT_LIFT = 0.5;
  const waistY = b.hipsY + b.tall * 0.045;
  const hipsBone: VRMHumanBoneName = 'hips';
  const chestBone = (['upperChest', 'chest', 'spine'] as const).find((n) => bone(n) && rig.rel(n)) ?? null;
  for (const g of list) {
    if (g.kind === 'apron') {
      // the bib, from under the collarbones to the waist, following the chest's front
      const top = b.shoulderY - b.tall * 0.07;
      const rows = Array.from({ length: 13 }, (_, i) => {
        const y = top + ((waistY - top) * i) / 12;
        return { y, w: Math.min(at(y).half * 0.62, b.shoulderHalf * 0.42) };
      });
      const bib = sheet(rows, front, lie);
      hang(bib.geo, chestBone, g.color, true, undefined, g.stripe);
      // the strap over the neck, from the bib's top corners over the collarbones to the sides of the neck
      const neck = at(b.neckY - b.tall * 0.01);
      const band2 = b.tall * 0.008;
      for (const k of [-1, 1]) {
        const x0 = rows[0].w - band2;
        const x1 = neck.half * 1.05;
        const y1 = b.neckY - b.tall * 0.005;
        const strap = Array.from({ length: 8 }, (_, i) => {
          const t = i / 7;
          const x = k * (x0 + (x1 - x0) * t);
          const y = top + (y1 - top) * t;
          const z = i === 0 ? bib.z[0][k < 0 ? 0 : bib.z[0].length - 1] : i === 7 ? (neck.front + neck.back) / 2 : Math.max(front(x - band2, y), front(x, y), front(x + band2, y)) + lie;
          return { y, z, l: x - band2, r: x + band2 };
        });
        hang(strip(strap), chestBone, g.color);
      }
      // the skirt, from the waist to a little above the knees, falling from the fullest of the hips
      const hem = b.kneeY + (b.legTop - b.kneeY) * 0.25;
      const skirt = sheet(
        Array.from({ length: 13 }, (_, i) => {
          const t = i / 12;
          const y = waistY + (hem - waistY) * t;
          return { y, w: at(Math.max(y, b.legTop - b.tall * 0.02)).half * (0.9 + 0.12 * t) };
        }),
        front,
        lie * 1.3,
        true,
      );
      // (it swings forward with the thigh that is furthest forward: a stride pushes it, it never cuts through a leg)
      const hemZ = skirt.z[skirt.z.length - 1];
      const gap = Math.max(0, Math.min(...hemZ) - Math.max(front(legs[0].x, hem), front(legs[1].x, hem)));
      swing(hang(skirt.geo, hipsBone, g.color, true, new Vector3(0, waistY, at(waistY).front), g.stripe), () => clear(Math.max(0, thigh(0), thigh(1)), waistY, hem, gap));
      // the ties round the waist, from one side of the apron to the other
      const s = at(waistY);
      const tie = { front: s.front + lie, back: s.back - lie, half: s.half + lie };
      hang(band([{ y: waistY + b.tall * 0.008, ...tie }, { y: waistY - b.tall * 0.008, ...tie }], 1.6), hipsBone, g.color);
    } else if (g.kind === 'labcoat') {
      // the coat's tails, from the waist (where the white top ends) to just above the knees, open at the front for
      // the legs, flaring a little as they go down
      const hem = b.kneeY + (b.legTop - b.kneeY) * 0.12;
      const top = waistY + b.tall * 0.02;
      const hipHalf = at(b.legTop - b.tall * 0.03).wide;
      const rows = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const y = top + (hem - top) * t;
        const s = at(Math.max(y, b.legTop - b.tall * 0.02));
        const flare = lie + b.tall * 0.026 * t;
        // (its top tucked in under the white top's hem, then out round the hips: narrower, the thighs came through its sides)
        const out = Math.min(1, t / 0.4);
        rows.push({ y, front: s.front + flare, back: s.back - flare + b.tall * 0.035 * (1 - Math.min(1, t / 0.25)), half: s.half * (1 - out) + hipHalf * out + flare * 0.6 });
      }
      // in two halves, each swinging with its own thigh, parted at the back like a coat's vent
      for (const half of [0, 1]) {
        const k = legs[0].x >= 0 === (half === 0) ? 0 : 1;
        swing(hang(band(rows, 0.9, half === 0 ? [0, 0.5] : [0.5, 1]), hipsBone, g.color, true, new Vector3(legs[k].x, top, 0)), () => Math.min(COAT_LIFT, clear(thigh(k), top, hem, lie + b.tall * 0.026)));
      }
    } else {
      // the stethoscope: one tube from the chest piece on the right up over the collarbone, round the back of the
      // neck, over the other collarbone and down the left of the chest (as in the portrait: draped, not worn)
      const neck = at(b.neckY - b.tall * 0.015);
      const mid = (neck.front + neck.back) / 2;
      const r = b.tall * 0.0055;
      const down = (k: number, y: number): Vector3 => new Vector3(k * neck.half * 0.72, y, Math.max(front(k * neck.half * 0.72 - r, y), front(k * neck.half * 0.72 + r, y)) + lie * 0.4 + r);
      const ends = [b.shoulderY - b.tall * 0.1, b.shoulderY - b.tall * 0.075];
      const path = new CatmullRomCurve3(
        [
          down(1, ends[0]),
          down(1, b.shoulderY - b.tall * 0.07),
          down(1, b.shoulderY - b.tall * 0.04),
          down(1, b.shoulderY - b.tall * 0.015),
          new Vector3(neck.half * 0.95, b.neckY - b.tall * 0.02, mid + (neck.front - mid) * 0.55),
          new Vector3(neck.half * 0.7, b.neckY - b.tall * 0.012, mid - (mid - neck.back) * 0.75),
          new Vector3(0, b.neckY - b.tall * 0.01, neck.back - off),
          new Vector3(-neck.half * 0.7, b.neckY - b.tall * 0.012, mid - (mid - neck.back) * 0.75),
          new Vector3(-neck.half * 0.95, b.neckY - b.tall * 0.02, mid + (neck.front - mid) * 0.55),
          down(-1, b.shoulderY - b.tall * 0.015),
          down(-1, b.shoulderY - b.tall * 0.04),
          down(-1, ends[1]),
        ],
        false,
        'centripetal',
      );
      hang(new TubeGeometry(path, 40, r, 6, false), chestBone, '#2c2e35', false);
      const disc = new CylinderGeometry(b.tall * 0.014, b.tall * 0.014, b.tall * 0.006, 14);
      disc.rotateX(Math.PI / 2);
      disc.translate(neck.half * 0.72, ends[0] - b.tall * 0.012, down(1, ends[0] - b.tall * 0.012).z + r);
      hang(disc, chestBone, '#b9bec7', false);
    }
  }
  return { meshes, materials, update, dispose };
}
