// The CC0 pack's models for `?cartrial` (./CarTrial.tsx), "B": Kenney's Car Kit (kenney.nl, CC0), put by hand in
// `.assets-try/cars-cc0/glb/` (outside git; its licence file beside it). Each model is turned to face +x, scaled to
// our car's footprint, set on the ground under its middle, and its body paint (one swatch of the kit's colour map)
// recoloured to ours. Dev only: nothing of it is in the game.

import { Box3, CanvasTexture, Mesh, MeshStandardMaterial, Object3D, SRGBColorSpace, Vector3, type Material, type Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const FILES = { car: { file: 'sedan', len: 1.42 }, sportscar: { file: 'sedan-sports', len: 1.5 } } as const;
const BASE = '/.assets-try/cars-cc0/glb/';

/** Recolour the kit's body swatch: every pixel near the body's own colour becomes `colour`, keeping its light and dark. */
function recolour(tex: Texture, from: [number, number, number], colour: string): Texture | null {
  const img = tex.image as HTMLImageElement | ImageBitmap | undefined;
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = (img as { width: number }).width;
  c.height = (img as { height: number }).height;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(img as CanvasImageSource, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  const t = [parseInt(colour.slice(1, 3), 16), parseInt(colour.slice(3, 5), 16), parseInt(colour.slice(5, 7), 16)];
  const lum0 = (from[0] + from[1] + from[2]) / 3 || 1;
  for (let i = 0; i < d.data.length; i += 4) {
    const dr = d.data[i] - from[0];
    const dg = d.data[i + 1] - from[1];
    const db = d.data[i + 2] - from[2];
    if (Math.hypot(dr, dg, db) < 40) {
      const k = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3 / lum0;
      d.data[i] = Math.min(255, t[0] * k);
      d.data[i + 1] = Math.min(255, t[1] * k);
      d.data[i + 2] = Math.min(255, t[2] * k);
    }
  }
  g.putImageData(d, 0, 0);
  const out = new CanvasTexture(c);
  out.flipY = tex.flipY;
  out.colorSpace = SRGBColorSpace;
  return out;
}

/** The colour the kit's biggest painted mesh has at its first vertex (the body swatch). */
function bodyColour(root: Object3D): [number, number, number] | null {
  let best: Mesh | null = null;
  let size = 0;
  root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const n = m.geometry.getAttribute('position').count;
    if (n > size) {
      size = n;
      best = m;
    }
  });
  const m = best as Mesh | null;
  if (!m) return null;
  const mat = m.material as MeshStandardMaterial;
  const uv = m.geometry.getAttribute('uv');
  const img = mat.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  if (!uv || !img) return null;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(img, 0, 0);
  // (the body is the mesh's most common swatch: sample a few vertices' uv and take the commonest colour)
  const seen = new Map<string, { n: number; rgb: [number, number, number] }>();
  for (let i = 0; i < uv.count; i += Math.max(1, Math.floor(uv.count / 60))) {
    const x = Math.min(c.width - 1, Math.max(0, Math.floor(uv.getX(i) * c.width)));
    const y = Math.min(c.height - 1, Math.max(0, Math.floor((mat.map!.flipY ? 1 - uv.getY(i) : uv.getY(i)) * c.height)));
    const p = g.getImageData(x, y, 1, 1).data;
    const key = `${p[0] >> 4},${p[1] >> 4},${p[2] >> 4}`;
    const e = seen.get(key) ?? { n: 0, rgb: [p[0], p[1], p[2]] as [number, number, number] };
    e.n += 1;
    seen.set(key, e);
  }
  let top: { n: number; rgb: [number, number, number] } | null = null;
  for (const e of seen.values()) if (!top || e.n > top.n) top = e;
  return top ? top.rgb : null;
}

export async function packVariant(kind: 'car' | 'sportscar', colour: string): Promise<{ key: string; label: string; root: Object3D } | null> {
  const spec = FILES[kind];
  const res = await fetch(BASE + spec.file + '.glb');
  if (!res.ok || (res.headers.get('content-type') ?? '').includes('html')) return null;
  const gltf = await new GLTFLoader().parseAsync(await res.arrayBuffer(), BASE);
  const model = gltf.scene;
  // turn the long axis to x
  let box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const holder = new Object3D();
  holder.add(model);
  if (size.z > size.x) model.rotation.y = Math.PI / 2;
  const flip = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('flip') === '1';
  if (flip) model.rotation.y += Math.PI;
  holder.updateMatrixWorld(true);
  box = new Box3().setFromObject(holder);
  const s = spec.len / (box.max.x - box.min.x);
  const wrap = new Object3D();
  wrap.add(holder);
  holder.scale.setScalar(s);
  wrap.updateMatrixWorld(true);
  box = new Box3().setFromObject(wrap);
  holder.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  const from = bodyColour(model);
  const done = new Set<Material>();
  model.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const mat = m.material as MeshStandardMaterial;
    if (done.has(mat)) return;
    done.add(mat);
    if (mat.map && from) {
      const t = recolour(mat.map, from, colour);
      if (t) mat.map = t;
    }
    mat.roughness = 0.86;
    mat.metalness = 0;
  });
  return { key: 'B', label: `B: Kenney Car Kit (${spec.file})`, root: wrap };
}
