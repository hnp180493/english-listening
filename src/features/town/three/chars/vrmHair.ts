// Hair worn up on a VRoid avatar (owner, 2026-12-10, of Zoe: "model của mày cũng không xinh nữa"; her portrait has her
// pink hair in a high bun with loose strands round the face). The bake drops the hair that hung down the back
// (scripts/vrm-bake.py hair_up, recipe "up"); this is the bun on top: a thick strand of hair coiled round itself, in a
// copy of the hair's own material, every point of it at one point of the hair's picture (a middle tone of it, not the
// shine), so it shades like the rest of the hair.

import { BufferAttribute, CatmullRomCurve3, Mesh, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry, type Group, type Material, type Object3D, type Texture } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** The hair's material (its name has _HAIR, VRoid's), or null. */
function hairMaterial(scene: Object3D): { mat: Material & { map?: Texture | null }; geo: BufferGeometry } | null {
  let out: { mat: Material & { map?: Texture | null }; geo: BufferGeometry } | null = null;
  scene.traverse((o) => {
    const m = o as Mesh;
    if (out || !m.isMesh) return;
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as Material & { map?: Texture | null };
    if (/_HAIR/.test(mat?.name ?? '') && m.geometry.getAttribute('uv')) out = { mat, geo: m.geometry };
  });
  return out;
}

/**
 * The point of the hair's picture the bun is drawn in: of a few hundred points the hair uses, the one of middle
 * brightness (the shine and the darkest roots left out). Without a picture to read (no canvas): the first point.
 */
export function middleTone(uvs: ArrayLike<number>, read: ((u: number, v: number) => number) | null): [number, number] {
  const n = uvs.length / 2;
  if (n === 0) return [0.5, 0.5];
  const step = Math.max(1, Math.floor(n / 300));
  const pts: { u: number; v: number; y: number }[] = [];
  for (let i = 0; i < n; i += step) {
    const u = uvs[i * 2];
    const v = uvs[i * 2 + 1];
    pts.push({ u, v, y: read ? read(u, v) : 0 });
  }
  if (!read) return [pts[0].u, pts[0].v];
  pts.sort((a, b) => a.y - b.y);
  const p = pts[Math.floor(pts.length * 0.55)];
  return [p.u, p.v];
}

/** A reader of the picture's brightness at (u, v), glTF's way up (v down the picture); null without a canvas. */
function reader(map: Texture | null | undefined): ((u: number, v: number) => number) | null {
  const img = map?.image as CanvasImageSource | undefined;
  if (!img || typeof document === 'undefined') return null;
  try {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return null;
    g.drawImage(img, 0, 0, S, S);
    const d = g.getImageData(0, 0, S, S).data;
    return (u, v) => {
      const x = Math.min(S - 1, Math.max(0, Math.floor((u - Math.floor(u)) * S)));
      const y = Math.min(S - 1, Math.max(0, Math.floor((v - Math.floor(v)) * S)));
      const k = (y * S + x) * 4;
      // (a transparent point is no hair: last)
      if (d[k + 3] < 200) return 1e9;
      return 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
    };
  } catch {
    return null;
  }
}

/**
 * The coiled bun's shape in the head's frame (+y up, +z the way the face looks): a strand wound from the bun's foot
 * round and up to its top, over a core that fills it. `gap` = eye to eye, `crown` = the top of the hair above the head
 * bone, `mid` = between the eyes.
 */
export function bunGeometry(mid: Vector3, gap: number, crown: number): BufferGeometry {
  const R = gap * 1.3;
  const c = new Vector3(0, crown + R * 0.1, mid.z - gap * 2.1);
  const turns = 3.6;
  const pts: Vector3[] = [];
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    // from the foot (a wide ring sunk in the hair) up and in to the top
    const th = Math.PI * (0.78 - 0.66 * t);
    const ph = Math.PI * 2 * turns * t;
    pts.push(new Vector3(Math.sin(th) * Math.cos(ph) * R, Math.cos(th) * R * 0.82, Math.sin(th) * Math.sin(ph) * R).add(c));
  }
  const coil = new TubeGeometry(new CatmullRomCurve3(pts), 360, R * 0.3, 10, false);
  // the strand thins to its end (tucked in at the top)
  const pos = coil.getAttribute('position');
  const ring = 11;
  const segs = pos.count / ring;
  const axis = new Vector3();
  for (let s = 0; s < segs; s++) {
    const t = s / (segs - 1);
    const k = t > 0.85 ? 1 - ((t - 0.85) / 0.15) * 0.75 : t < 0.06 ? 0.55 + (t / 0.06) * 0.45 : 1;
    if (k === 1) continue;
    axis.set(0, 0, 0);
    for (let r = 0; r < ring; r++) axis.add(new Vector3().fromBufferAttribute(pos, s * ring + r));
    axis.multiplyScalar(1 / ring);
    for (let r = 0; r < ring; r++) {
      const i = s * ring + r;
      const p = new Vector3().fromBufferAttribute(pos, i).sub(axis).multiplyScalar(k).add(axis);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
  }
  const core = new SphereGeometry(R * 0.78, 16, 12);
  core.scale(1, 0.8, 1);
  core.translate(c.x, c.y, c.z);
  const geo = mergeGeometries([coil.toNonIndexed(), core.toNonIndexed()]);
  coil.dispose();
  core.dispose();
  geo.computeVertexNormals();
  return geo;
}

/**
 * The bun, on the head's frame, in the hair's own material (a copy: what is done to it is its own). Null when the
 * avatar has no hair to take it from.
 */
export function updoMesh(scene: Object3D, frame: Group, mid: Vector3, gap: number, crown: number): Mesh | null {
  const hair = hairMaterial(scene);
  if (!hair) return null;
  const uv = hair.geo.getAttribute('uv');
  const [u, v] = middleTone(uv.array as ArrayLike<number>, reader(hair.mat.map));
  const geo = bunGeometry(mid, gap, crown);
  const n = geo.getAttribute('position').count;
  const uvs = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new BufferAttribute(uvs, 2));
  const mesh = new Mesh(geo, hair.mat.clone());
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  // (under a hat of the wardrobe it is not drawn: putHat)
  mesh.userData.bun = true;
  frame.add(mesh);
  return mesh;
}
