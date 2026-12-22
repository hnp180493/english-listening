// Older faces and beards on a VRoid avatar (owner, 2026-11-27, on Dr Osei's avatar beside his portrait: an old doctor
// with white hair and a white beard, a young anime man on the stage: "không làm model già đi được hả? không khớp
// avatar"). Every sample has a young face and the face MESH cannot change, but its texture and what is put on it can
// (who is how old: data/townVrm.ts VrmFace, read off the drawn portraits).
//
//  - `ageFace`: lines drawn on a canvas copy of the face's skin texture: forehead lines, the lines from the nose to the
//    mouth, then for 'old' crow's feet, bags under the eyes, hollow cheeks and lines down from the mouth's corners; and
//    stubble as a dotted shadow. Drawn as DARKER SKIN (multiplied), so they survive the skin's tint (vrmBody.ts paint
//    multiplies the material's colour) and still show on dark skin. One canvas texture per person, freed with the avatar.
//  - `beardMesh`: a beard or a moustache grown from the face itself: the face's own triangles under the nose (picked by
//    their place on the texture), pushed out along their normals, thinning to nothing at the edge, a full beard also
//    hanging below the chin. ONE mesh on the head bone, so it turns with the head; it does not follow the mouth's
//    shapes (a VRoid mouth opens by morph targets, the beard stays put round it).
//
// Where things are on the face texture: VRoid faces share one layout. Measured on the seven tintable bases and two
// residents' faces (base-m-jacket / -hoodie / -shirt, base-f-bob / -long / -tail / -buns, home, shop; 512 px, a 10 %
// grid laid over them, 2026-11-27): the eyes' middles at u 0.33 and 0.67, v 0.535 (± 0.02 from one sample to the
// next), the brows at v 0.47, the nose's tip at v 0.645, the mouth at v 0.755 from u 0.41 to 0.59, the chin's edge at
// v about 0.87, the jaw's sides at u 0.06 and 0.94. v is from the TOP of the image (a glTF texture is not flipped).

import { Box3, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DataTexture, DoubleSide, Group, Matrix4, Mesh, MeshStandardMaterial, MeshToonMaterial, SphereGeometry, Texture, TorusGeometry, Vector3, type Material, type Object3D, type SkinnedMesh } from 'three';
import type { VrmBeard, VrmFace } from '../../../../data/townVrm';
import { drawable, scratch } from './scratch';

/** Feature places on a VRoid face texture, as fractions of its size (u from the left, v from the top). */
export const FACE_UV = {
  eyeL: { u: 0.33, v: 0.535 },
  eyeR: { u: 0.67, v: 0.535 },
  /** Half an eye's width. */
  eyeHalf: 0.07,
  brow: 0.47,
  nose: { u: 0.5, v: 0.645 },
  mouth: { u: 0.5, v: 0.757, half: 0.095, halfH: 0.022 },
  chin: 0.87,
} as const;

type Mtoon = Material & { map?: Texture | null; shadeMultiplyTexture?: Texture | null; name: string };

/** The face's skin material(s) of an avatar (VRoid names it `…Face_00_SKIN`). */
function faceSkins(scene: Object3D): { mesh: SkinnedMesh; material: Mtoon }[] {
  const out: { mesh: SkinnedMesh; material: Mtoon }[] = [];
  scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isMesh) return;
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as Mtoon[]) if (/Face/.test(mat.name ?? '') && /_SKIN$/.test(mat.name ?? '')) out.push({ mesh: m, material: mat });
  });
  return out;
}

/** A stable random number in [0, 1) for a seed. */
function rand(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}

/** Whether a point of the face texture is in the beard of a kind (`edge` 0 at its border … 1 well inside). */
export function beardAt(kind: VrmBeard, u: number, v: number): number {
  const m = FACE_UV.mouth;
  // round the lips: never (the mouth must show)
  const hole = Math.max(Math.abs(u - m.u) / m.half, Math.abs(v - m.v) / m.halfH);
  if (hole < 1) return 0;
  const lips = Math.min(1, (hole - 1) / 0.6);
  // under the nose only; a full beard leaves the cheeks free (it starts at the lip in the middle and at the jaw's
  // corner at the sides: not a mask from the nose down)
  const side0 = Math.abs(u - 0.5);
  // (a full beard: a U round the cheeks: the lip in the middle, the jaw's corners at the sides, the sideburns up toward the ears)
  const t0 = kind === 'full' ? (side0 < 0.1 ? 0.69 : side0 < 0.22 ? 0.69 + 0.05 * smooth((side0 - 0.1) / 0.06) : 0.74 - 0.12 * smooth((side0 - 0.22) / 0.1)) : 0.685;
  const top = (v - t0) / 0.035;
  if (top <= 0) return 0;
  // the jaw: an oval round the lower face
  const jaw = kind === 'full' ? 1 - (((u - 0.5) / 0.45) ** 2 + ((v - 0.7) / 0.23) ** 2) : 1 - (((u - 0.5) / 0.4) ** 2 + ((v - 0.7) / 0.21) ** 2);
  if (jaw <= 0) return 0;
  let w = Math.min(1, top) * Math.min(1, jaw / 0.22) * lips;
  if (kind === 'moustache') {
    // over the lip, its ends a little down past the corners
    const side = Math.abs(u - 0.5);
    const lo = 0.735 + Math.max(0, side - 0.07) * 0.6;
    if (v > lo || side > 0.13) return 0;
    w *= Math.min(1, (0.13 - side) / 0.03) * Math.min(1, (lo - v) / 0.012);
  } else if (kind === 'goatee') {
    // the lip and the chin, not the cheeks
    const side = Math.abs(u - 0.5);
    if (side > 0.16) return 0;
    w *= Math.min(1, (0.16 - side) / 0.035);
  }
  return Math.max(0, Math.min(1, w));
}

/**
 * The pictures already drawn (an aged face, Hal's plain shirt), by what they were drawn from: somebody is dressed again
 * every time they come into view, and each dressing read the whole texture back (getImageData, a scalp pass over every
 * pixel, a second read for the forehead's colour): the largest part of a dressing's time since the old were VRoid
 * (docs/town.md §40). Kept as pixels, not canvases (./scratch.ts). A picture is shared by the textures made from it,
 * so one dressing's disposal frees only its upload.
 */
const drawn = new Map<string, ImageData>();
const DRAWN_MAX = 8;

export function drawnOnce(key: string, make: () => ImageData | null): ImageData | null {
  const hit = drawn.get(key);
  if (hit) {
    drawn.delete(key);
    drawn.set(key, hit);
    return hit;
  }
  const c = make();
  if (!c) return null;
  drawn.set(key, c);
  if (drawn.size > DRAWN_MAX) drawn.delete(drawn.keys().next().value as string);
  return c;
}

/** The forehead colour read off a skin canvas, once per canvas (skinLike). */
const forehead = new WeakMap<object, [number, number, number]>();

/**
 * Draw age (and stubble) on a copy of the face's skin texture. Returns the textures made (they are on the materials:
 * VRMUtils.deepDispose frees them with the avatar), or [] when nothing was drawn (no face skin, no image, no canvas).
 */
export function ageFace(scene: Object3D, face: VrmFace, seed: number, bald = false): Texture[] {
  if (typeof document === 'undefined') return [];
  const made: Texture[] = [];
  const done = new Map<Texture, Texture>();
  for (const { material } of faceSkins(scene)) {
    const src = material.map;
    const img = src?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
    if (!src || !img || !img.width) continue;
    let tex = done.get(src);
    if (!tex) {
      const c = drawnOnce(`face|${seed}|${bald ? 1 : 0}|${done.size}|${img.width}x${img.height}|${JSON.stringify(face)}`, () => {
        const ctx = scratch(img.width, img.height);
        if (!ctx) return null;
        const c = ctx.canvas;
        ctx.drawImage(drawable(img), 0, 0);
        if (bald) bareScalp(ctx, c.width);
        drawAge(ctx, c.width, face, seed);
        return ctx.getImageData(0, 0, c.width, c.height);
      });
      if (!c) continue;
      const t = new Texture(c);
      t.colorSpace = src.colorSpace;
      t.flipY = src.flipY;
      t.wrapS = src.wrapS;
      t.wrapT = src.wrapT;
      t.magFilter = src.magFilter;
      t.minFilter = src.minFilter;
      t.anisotropy = src.anisotropy;
      t.channel = src.channel;
      t.needsUpdate = true;
      done.set(src, t);
      made.push(t);
      tex = t;
    }
    // (MToon shades with its own texture of the same image, often a texture object of its own: both get the aged
    // copy, or the shaded side keeps the young face and a bald head its painted hair)
    const shade = material.shadeMultiplyTexture;
    if (shade && (shade === src || shade.image === src.image || shade.source === src.source)) {
      if (shade !== src) shade.dispose();
      material.shadeMultiplyTexture = tex;
    }
    material.map = tex;
    material.needsUpdate = true;
  }
  for (const src of done.keys()) src.dispose();
  return made;
}

/**
 * A bald head: the dark band of hair the face texture paints round the forehead (VRoid draws the hairline on the skin)
 * becomes bare skin, the forehead's own colour (Frank and Professor Adeyemi had a black skullcap).
 */
function bareScalp(ctx: CanvasRenderingContext2D, size: number): void {
  // (down to the temples at the sides: the band's ends reach a little past the eyes' height)
  const h = Math.floor(size * 0.57);
  const mid = Math.floor(size * 0.5);
  const img = ctx.getImageData(0, 0, size, h);
  const d = img.data;
  const at = (4 * (Math.floor(size * 0.44) * size + Math.floor(size * 0.5)));
  const [r0, g0, b0] = [d[at], d[at + 1], d[at + 2]];
  const lum0 = 0.3 * r0 + 0.59 * g0 + 0.11 * b0;
  for (let i = 0; i < d.length; i += 4) {
    const px = (i / 4) % size;
    if (i / 4 >= mid * size && px > size * 0.12 && px < size * 0.88) continue;
    const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    if (lum > lum0 * 0.72) continue;
    // (the band's soft edge: blended by how dark it is)
    const k = Math.min(1, (lum0 * 0.72 - lum) / (lum0 * 0.25));
    d[i] += (r0 - d[i]) * k;
    d[i + 1] += (g0 - d[i + 1]) * k;
    d[i + 2] += (b0 - d[i + 2]) * k;
  }
  ctx.putImageData(img, 0, 0);
}

/** The lines of an older face, on a texture `size` px square (a VRoid face's layout: FACE_UV). */
function drawAge(ctx: CanvasRenderingContext2D, size: number, face: VrmFace, seed: number): void {
  const S = size;
  const P = (u: number, v: number): [number, number] => [u * S, v * S];
  const old = face.age === 'old';
  const lined = face.age === 'older' || old;
  ctx.save();
  // Skin that has aged, not lines drawn on it (owner, 2026-11-27: Grace's first lines read as a cat's whiskers of
  // face paint): fine creases that taper at both ends, only a little darker than the skin (multiplied by a pale warm
  // tone, as the skin's own tint is), curved as the face is: the fold from the nose round the cheek to the mouth's
  // corner, crow's feet, a soft line under each eye, faint lines on the forehead. They show up close; at the usual
  // camera a head is some 25 px and the grey hair, the glasses and the clothes tell the age.
  ctx.globalCompositeOperation = 'multiply';
  ctx.lineCap = 'round';
  const soft = S * 0.0018;
  ctx.filter = `blur(${soft.toFixed(1)}px)`;
  const ink = (a: number): string => `rgba(176, 132, 118, ${a.toFixed(3)})`;
  /** A quadratic curve drawn in short pieces, thinner and fainter at both ends. */
  const crease = (p0: readonly [number, number], c: readonly [number, number], p1: readonly [number, number], width: number, a: number): void => {
    const n = 14;
    let prev = P(...p0);
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0];
      const v = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
      const at = P(u, v);
      const k = Math.sin(Math.PI * (t - 0.5 / n));
      ctx.lineWidth = Math.max(0.6, width * S * (0.35 + 0.65 * k));
      // Only the little box round the piece: blurred, each of the two hundred went through a layer as big as the whole
      // face, 0.6 s a face at the moment an old one came into view; now 5 ms, and not a pixel differs (docs/town.md §52)
      const m = Math.ceil(ctx.lineWidth / 2 + soft * 3 + 2);
      const x = Math.floor(Math.min(prev[0], at[0])) - m;
      const y = Math.floor(Math.min(prev[1], at[1])) - m;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, Math.ceil(Math.max(prev[0], at[0])) + m - x, Math.ceil(Math.max(prev[1], at[1])) + m - y);
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(...prev);
      ctx.lineTo(...at);
      ctx.strokeStyle = ink(a * (0.25 + 0.75 * k));
      ctx.stroke();
      ctx.restore();
      prev = at;
    }
  };
  const mirror = (q: readonly [number, number]): [number, number] => [1 - q[0], q[1]];
  const both = (p0: [number, number], c: [number, number], p1: [number, number], width: number, a: number): void => {
    crease(p0, c, p1, width, a);
    crease(mirror(p0), mirror(c), mirror(p1), width, a);
  };
  const a = old ? 0.75 : 0.5;
  const w = 0.0055;
  if (lined) {
    // the fold from the nose's wing, out round the cheek, to just past the mouth's corner
    both([0.445, 0.652], [0.385, 0.69], [0.392, 0.762], w * 1.2, a);
    // the forehead: faint, gently arched
    const rows = old ? [0.37, 0.4, 0.43] : [0.39, 0.42];
    for (const v of rows) crease([0.39, v + 0.004], [0.5, v - 0.01], [0.61, v + 0.004], w * 0.8, a * 0.45);
    // crow's feet: a few short fine lines fanning out from each eye's outer corner
    const ux = FACE_UV.eyeL.u - FACE_UV.eyeHalf - 0.008;
    const vy = FACE_UV.eyeL.v + 0.004;
    for (const t of old ? [-0.35, 0.05, 0.42] : [-0.1, 0.3]) {
      const end: [number, number] = [ux - 0.034 * Math.cos(t), vy + 0.034 * Math.sin(t)];
      both([ux, vy], [(ux + end[0]) / 2, (vy + end[1]) / 2 - 0.004], end, w * 0.7, a * 0.6);
    }
  }
  if (old) {
    // a soft line under each eye, following its lower lid
    both([FACE_UV.eyeL.u - 0.05, FACE_UV.eyeL.v + 0.038], [FACE_UV.eyeL.u, FACE_UV.eyeL.v + 0.064], [FACE_UV.eyeL.u + 0.045, FACE_UV.eyeL.v + 0.04], w * 0.8, a * 0.5);
    // short lines down from the mouth's corners
    both([0.402, 0.772], [0.398, 0.79], [0.404, 0.808], w * 0.8, a * 0.45);
  }
  ctx.filter = 'none';
  if (face.blush) {
    // pink cheeks (multiplied: the skin's own tint stays under them)
    ctx.filter = `blur(${(S * 0.012).toFixed(1)}px)`;
    for (const u of [0.25, 0.75]) {
      const [x, y] = P(u, 0.645);
      const g = ctx.createRadialGradient(x, y, 0, x, y, S * 0.075);
      g.addColorStop(0, 'rgba(255, 150, 150, 0.55)');
      g.addColorStop(1, 'rgba(255, 150, 150, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - S * 0.08, y - S * 0.08, S * 0.16, S * 0.16);
    }
    ctx.filter = 'none';
  }
  if (face.beard === 'stubble' || face.stubble) {
    // a shadow of a beard: a soft fill, then dots
    const r = rand(seed * 7919 + 13);
    ctx.fillStyle = 'rgba(120, 112, 112, 0.22)';
    for (let i = 0; i < 2600; i++) {
      const u = 0.1 + r() * 0.8;
      const v = 0.66 + r() * 0.24;
      const k = beardAt('short', u, v);
      if (k <= 0 || r() > k) continue;
      const [x, y] = P(u, v);
      ctx.globalAlpha = 0.35 + 0.5 * k;
      ctx.fillRect(x, y, S * 0.004, S * 0.004);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/**
 * A bald head's scalp: a VRoid face mesh is open where the hair covers it (the crown and the back), so with the hair
 * hidden the inside of the head showed as a dark skullcap (Frank, Professor Adeyemi). A dome of the skin's colour
 * over the crown, sized by the face mesh itself in `frame` (the head's frame, +z the way the face looks): as wide as
 * the face, up to its top, from behind the forehead to as far back as the face is deep. One mesh.
 */
export function scalpMesh(scene: Object3D, frame: Object3D, color: string, eyeY: number, asHair = false): Mesh | null {
  const skin = faceSkins(scene)[0];
  const pos = skin?.mesh.geometry.getAttribute('position');
  if (!skin || !pos) return null;
  skin.mesh.updateMatrixWorld(true);
  frame.updateMatrixWorld(true);
  _m.copy(frame.matrixWorld).invert().multiply(skin.mesh.matrixWorld);
  const box = new Box3();
  for (let i = 0; i < pos.count; i++) box.expandByPoint(_p.fromBufferAttribute(pos, i).applyMatrix4(_m));
  if (box.isEmpty()) return null;
  // (measured on the bases: the face mesh is about 0.2 wide, from the chin to the top of the forehead, its front the
  // nose; a head is about as deep behind the head bone as in front of it)
  const half = Math.max(Math.abs(box.min.x), Math.abs(box.max.x));
  const front = box.max.z;
  const yc = eyeY + 0.35 * (box.max.y - eyeY);
  // (a little over the face mesh's open edge, or its rim shows as a dark line)
  const ry = box.max.y - yc + front * 0.16;
  const geo = new SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  if (asHair) {
    // short hair, not a swim cap: the rim runs lower at the nape and over the ears, higher over the forehead and a
    // little uneven, and the cap swells at the sides and the back
    const p = geo.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const w = smooth((0.55 - y) / 0.5);
      const ang = Math.atan2(x, z);
      const side = Math.abs(x);
      p.setX(i, x * (1 - 0.03 * w));
      p.setZ(i, z * (z < 0 ? 1 + 0.03 * w : 1));
      p.setY(i, y - w * (0.5 * Math.max(0, -z) + 0.3 * side * (z < 0.4 ? 1 : 0.3)) + w * 0.12 * Math.max(0, z - 0.3) - w * w * 0.05 * (0.5 + 0.5 * Math.sin(9 * ang + 1)));
    }
    geo.computeVertexNormals();
  }
  const mesh = new Mesh(geo, (asHair ? null : skinLike(skin.material)) ?? new MeshToonMaterial({ color }));
  mesh.name = 'scalp';
  mesh.scale.set(half * 1.14, ry, front * 1.06);
  mesh.position.set(0, yc, -front * 0.12);
  mesh.castShadow = true;
  frame.add(mesh);
  return mesh;
}

/**
 * The face's own skin material on a flat colour (the forehead of its aged texture), so a bald crown is lit, shaded and
 * tinted exactly as the face is (a toon material of the tint's colour came out orange beside it). Null: no texture.
 */
function skinLike(face: Mtoon): Material | null {
  const src = face.map;
  const img = src?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  if (!src || !img || !img.width || typeof document === 'undefined') return null;
  let fill = forehead.get(img);
  if (!fill) {
    const ctx = scratch(64, 64);
    if (!ctx) return null;
    ctx.drawImage(drawable(img), 0, 0, 64, 64);
    // the forehead: between the brows and the hairline, over the middle
    const d = ctx.getImageData(26, 16, 12, 8).data;
    let r = 0;
    let g = 0;
    let b = 0;
    const n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) {
      r += d[i];
      g += d[i + 1];
      b += d[i + 2];
    }
    fill = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
    forehead.set(img, fill);
  }
  // (plain bytes, not one more canvas: ./scratch.ts)
  const tex = new DataTexture(new Uint8Array([...fill, 255]), 1, 1);
  tex.needsUpdate = true;
  tex.colorSpace = src.colorSpace;
  tex.channel = src.channel;
  const m = face.clone() as Mtoon & { outlineWidthMode?: string };
  m.map = tex;
  if (m.shadeMultiplyTexture) m.shadeMultiplyTexture = tex;
  if (m.outlineWidthMode) m.outlineWidthMode = 'none';
  return m;
}

const _m = new Matrix4();
const _n = new Matrix4();
const _p = new Vector3();
const _d = new Vector3();

/**
 * A beard (or a moustache) grown out of the face's own skin, in `head`'s frame (the head bone it is added to): the
 * triangles of the face whose place on the texture is in the beard (`beardAt`), pushed out along their normals by up
 * to `depth` (in the avatar's units), a full beard also drawn down below the chin. Null when the face has no skin
 * mesh with what it needs.
 */
export function beardMesh(scene: Object3D, head: Object3D, kind: VrmBeard, color: string, gap: number): Mesh | null {
  if (kind === 'stubble') return null;
  const skin = faceSkins(scene)[0];
  if (!skin) return null;
  const g = skin.mesh.geometry;
  const pos = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  if (!pos || !nor || !uv) return null;
  // (the triangles of this material only: a face mesh may hold several)
  const index = g.index;
  const count = index ? index.count : pos.count;
  const group = g.groups.find((x) => x.materialIndex === (Array.isArray(skin.mesh.material) ? (skin.mesh.material as Material[]).indexOf(skin.material) : 0));
  const from = Array.isArray(skin.mesh.material) && group ? group.start : 0;
  const to = Array.isArray(skin.mesh.material) && group ? group.start + group.count : count;
  const at = (i: number): number => (index ? index.getX(i) : i);

  const depth = kind === 'full' ? gap * 0.62 : kind === 'short' ? gap * 0.16 : gap * 0.13;
  const hang = kind === 'full' ? gap * 0.3 : kind === 'short' ? gap * 0.08 : kind === 'goatee' ? gap * 0.18 : 0;
  // the face's rest pose into the head bone's frame
  skin.mesh.updateMatrixWorld(true);
  head.updateMatrixWorld(true);
  _m.copy(head.matrixWorld).invert().multiply(skin.mesh.matrixWorld);
  _n.extractRotation(_m);

  const map = new Map<number, number>();
  const out: number[] = [];
  const normals: number[] = [];
  const tris: number[] = [];
  const vertex = (i: number): number => {
    const had = map.get(i);
    if (had !== undefined) return had;
    const u = uv.getX(i);
    const v = uv.getY(i);
    const w = beardAt(kind, u, v);
    _p.fromBufferAttribute(pos, i).applyMatrix4(_m);
    _d.fromBufferAttribute(nor, i).applyMatrix4(_n).normalize();
    // thin at the edge, thick inside; a full beard thickest at the chin, and hanging below it
    const chin = Math.max(0, Math.min(1, (v - 0.78) / 0.09));
    const thick = depth * (0.18 + 0.82 * w) * (kind === 'full' ? 0.6 + 0.6 * chin : 1);
    _p.addScaledVector(_d, thick);
    _p.y -= hang * w * chin * chin;
    const k = out.length / 3;
    out.push(_p.x, _p.y, _p.z);
    normals.push(_d.x, _d.y, _d.z);
    map.set(i, k);
    return k;
  };
  for (let t = from; t + 2 < to; t += 3) {
    const a = at(t);
    const b = at(t + 1);
    const c = at(t + 2);
    // the triangle is in when its middle is (its corners thin out to the face at the edge)
    const u = (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3;
    const v = (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3;
    if (beardAt(kind, u, v) <= 0) continue;
    tris.push(vertex(a), vertex(b), vertex(c));
  }
  if (tris.length === 0) return null;
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(out), 3));
  geo.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  geo.setIndex(tris);
  const mat = new MeshStandardMaterial({ color, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  // (a white beard went blue-grey under the scene's cool light: a glow of its own colour keeps it white)
  if (kind === 'full') mat.emissive = new Color(color).multiplyScalar(0.4);
  const mesh = new Mesh(geo, mat);
  mesh.name = 'beard';
  mesh.castShadow = true;
  // (from the face's own place: at rest the head bone carries it)
  head.add(mesh);
  return mesh;
}

const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/**
 * A plain shirt on the elder shirt base: its picture is greyscale (the clothes baked white), the vest a grey that the
 * tint multiplies, so under an apron it read as a grey vest and a black tie. The vest's part of the picture (below
 * the shoulders) is lifted to the shirt's white and the tie's material takes the shirt's colour. Hal's portrait wears
 * a white shirt.
 */
export function plainShirt(scene: Object3D): void {
  if (typeof document === 'undefined') return;
  const seen = new Set<Material>();
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as (Mtoon & { color?: Color; shadeColorFactor?: Color })[]) {
      if (seen.has(m)) continue;
      seen.add(m);
      const n = m.name ?? '';
      if (/AccessoryNeck/i.test(n)) {
        m.color?.set(0xf5efe2);
        m.shadeColorFactor?.set(0xd8d2c4);
        m.map = null;
        continue;
      }
      if (!/Tops/i.test(n)) continue;
      const img = m.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
      if (!m.map || !img || !img.width) continue;
      // (the same picture every time: Hal is dressed again whenever he comes into view)
      const c = drawnOnce(`shirt|${n}|${img.width}x${img.height}`, () => {
        const ctx = scratch(img.width, img.height);
        if (!ctx) return null;
        const c = ctx.canvas;
        ctx.drawImage(drawable(img), 0, 0);
        const y0 = Math.round(c.height * 0.37);
        const px = ctx.getImageData(0, y0, c.width, c.height - y0);
        for (let i = 0; i < px.data.length; i += 4) for (let k = 0; k < 3; k++) px.data[i + k] = 255 - (255 - px.data[i + k]) * 0.22;
        ctx.putImageData(px, 0, y0);
        return ctx.getImageData(0, 0, c.width, c.height);
      });
      if (!c) continue;
      const tex = new Texture(c);
      tex.needsUpdate = true;
      tex.colorSpace = m.map.colorSpace;
      tex.channel = m.map.channel;
      tex.flipY = m.map.flipY;
      (m as Mtoon).map = tex;
      if ((m as Mtoon).shadeMultiplyTexture) (m as Mtoon).shadeMultiplyTexture = tex;
    }
  });
}

/** The vertices of a mesh whose materials' names match (a VRoid face is one mesh with a material a group). */
function verticesOf(mesh: SkinnedMesh, re: RegExp): Set<number> {
  const out = new Set<number>();
  const geo: BufferGeometry = mesh.geometry;
  const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as { name: string }[];
  const idx = geo.index;
  const take = (from: number, n: number): void => {
    for (let i = from; i < from + n; i++) out.add(idx ? idx.getX(i) : i);
  };
  if (!Array.isArray(mesh.material)) {
    if (re.test(mats[0].name)) take(0, idx ? idx.count : geo.getAttribute('position').count);
    return out;
  }
  for (const g of geo.groups) if (re.test(mats[g.materialIndex ?? 0]?.name ?? '')) take(g.start, g.count);
  return out;
}

/**
 * An old face and body made by moving the avatar's own vertices (owner, 2026-12-18, on the admin sheet `?oldtrial`: "Lấy
 * G"; the face TEXTURE can only draw lines, the eyes were the one thing that made the face read old). `k` is how hard
 * (1 = an old person, less for an older one):
 *  - the eyes: every eye part (white, iris, highlight, lid line, lashes, and the blink's morph offsets) shrunk about the
 *    eye's own middle toward the upper lid, so the eye is smaller and half closed;
 *  - the face's skin pushed along its normals by where each vertex is on the face texture: a longer, bigger nose,
 *    hollow cheeks, jowls, a heavier chin;
 *  - a belly and a wider waist on every skinned mesh (body and clothes alike) about the spine, by where the bones were
 *    at rest.
 * Done once on a freshly loaded file, before anything is measured; the geometry is this avatar's own.
 */
export function ageBody(scene: Object3D, k: number): void {
  const meshes: SkinnedMesh[] = [];
  scene.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) meshes.push(o as SkinnedMesh);
  });
  const eyeVerts: { mesh: SkinnedMesh; ids: number[] }[] = [];
  let mx = 0;
  let mz = 0;
  let n = 0;
  for (const m of meshes) {
    const ids = [...verticesOf(m, /eye/i)];
    if (!ids.length) continue;
    const pos = m.geometry.getAttribute('position');
    for (const i of ids) {
      mx += pos.getX(i);
      mz += pos.getZ(i);
      n++;
    }
    eyeVerts.push({ mesh: m, ids });
  }
  if (!n) return;
  mx /= n;
  mz /= n;
  const SX = 1 - 0.09 * k;
  const SY = 1 - 0.24 * k;
  for (const side of [-1, 1]) {
    let y0 = Infinity;
    let y1 = -Infinity;
    let cx = 0;
    let c = 0;
    for (const { mesh, ids } of eyeVerts) {
      const pos = mesh.geometry.getAttribute('position');
      for (const i of ids) {
        if (Math.sign(pos.getX(i) - mx) !== side) continue;
        y0 = Math.min(y0, pos.getY(i));
        y1 = Math.max(y1, pos.getY(i));
        cx += pos.getX(i);
        c++;
      }
    }
    if (!c) continue;
    cx /= c;
    const cy = y1 - (y1 - y0) * 0.38;
    for (const { mesh, ids } of eyeVerts) {
      const pos = mesh.geometry.getAttribute('position');
      const mine = ids.filter((i) => Math.sign(pos.getX(i) - mx) === side);
      for (const i of mine) pos.setXYZ(i, cx + (pos.getX(i) - cx) * SX, cy + (pos.getY(i) - cy) * SY, pos.getZ(i));
      pos.needsUpdate = true;
      for (const mt of mesh.geometry.morphAttributes.position ?? []) {
        for (const i of mine) mt.setXYZ(i, mt.getX(i) * SX, mt.getY(i) * SY, mt.getZ(i));
        mt.needsUpdate = true;
      }
    }
  }
  // which way the face looks, in the meshes' own space: the eyes sit in front of the middle of the head
  let sz = 0;
  let sc = 0;
  for (const m of meshes) {
    const pos = m.geometry.getAttribute('position');
    for (const i of verticesOf(m, /_SKIN$|FACE|Face/)) {
      sz += pos.getZ(i);
      sc++;
    }
  }
  const fwd = mz - sz / Math.max(1, sc) >= 0 ? 1 : -1;
  // the face's skin, by where it is on the face texture: u, v, sigma, amount (the avatar's units, along the normal)
  const bumps: [number, number, number, number][] = [
    [0.5, 0.635, 0.03, 0.007],
    [0.22, 0.67, 0.055, -0.0045],
    [0.78, 0.67, 0.055, -0.0045],
    [0.3, 0.83, 0.045, 0.0035],
    [0.7, 0.83, 0.045, 0.0035],
    [0.5, 0.9, 0.05, 0.003],
  ].map(([u, v, sg, a]) => [u, v, sg, a * k]);
  for (const m of meshes) {
    const ids = verticesOf(m, /Face_\d+_SKIN|FACE_SKIN|_Face.*SKIN/i);
    const uv = m.geometry.getAttribute('uv');
    const pos = m.geometry.getAttribute('position');
    const nor = m.geometry.getAttribute('normal');
    if (!ids.size || !uv || !nor) continue;
    for (const i of ids) {
      let d = 0;
      for (const [u, v, sg, a] of bumps) d += a * Math.exp(-((uv.getX(i) - u) ** 2 + (uv.getY(i) - v) ** 2) / (2 * sg * sg));
      if (d) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * d, pos.getY(i) + nor.getY(i) * d, pos.getZ(i) + nor.getZ(i) * d);
    }
    pos.needsUpdate = true;
  }
  // the belly and the waist
  for (const m of meshes) {
    const sk = m.skeleton;
    const at = (name: string): Vector3 | null => {
      const j = sk.bones.findIndex((b) => b.name === name);
      return j < 0 ? null : new Vector3().setFromMatrixPosition(sk.boneInverses[j].clone().invert()).applyMatrix4(m.bindMatrixInverse);
    };
    const hips = at('J_Bip_C_Hips');
    const chest = at('J_Bip_C_Chest') ?? at('J_Bip_C_Spine');
    if (!hips || !chest) continue;
    const pos = m.geometry.getAttribute('position');
    const unit = chest.y - hips.y;
    const yb = hips.y + unit * 0.42;
    const hh = unit * 0.75;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) - hips.x;
      const y = pos.getY(i);
      const z = pos.getZ(i) - hips.z;
      const w = Math.exp(-(((y - yb) / hh) ** 2)) * (1 - smooth((Math.abs(x) - unit * 0.55) / (unit * 0.35)));
      if (w < 0.002) continue;
      pos.setXYZ(i, hips.x + x * (1 + 0.11 * k * w), y, hips.z + z * (1 + (z * fwd > 0 ? 0.34 : 0.07) * k * w));
    }
    pos.needsUpdate = true;
  }
  for (const m of meshes) {
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}

/**
 * The hair an old bald man keeps: a band round the sides and the back of the head below the crown (`scalpMesh`), open
 * at the front over the face, on the same frame and sized by the crown it hangs from.
 */
export function fringeMesh(scalp: Mesh, color: string): Mesh | null {
  if (!scalp.parent) return null;
  // (a part of a sphere: from just above the crown's rim down about 0.55 rad, all round but a gap of 80° in front)
  const geo = new SphereGeometry(1, 32, 8, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, Math.PI / 2 - 0.12, 1.0);
  const band = new Mesh(geo, new MeshToonMaterial({ color, side: DoubleSide }));
  band.name = 'fringe';
  band.position.copy(scalp.position);
  band.scale.copy(scalp.scale).multiplyScalar(1.006);
  band.castShadow = true;
  scalp.parent.add(band);
  return band;
}

/** A cane, 1 unit long standing on the origin (the caller scales its height): a wooden shaft and a crook. Two meshes. */
export function caneMesh(): { root: Group; shaft: Group; meshes: Mesh[] } {
  const root = new Group();
  root.name = 'cane';
  const wood = new MeshToonMaterial({ color: new Color('#7a5233') });
  const shaft = new Mesh(new CylinderGeometry(0.0065, 0.0075, 1, 8), wood);
  shaft.position.y = 0.5;
  shaft.castShadow = true;
  const crook = new Mesh(new TorusGeometry(0.02, 0.0065, 8, 14, Math.PI), wood);
  crook.rotation.y = Math.PI / 2;
  crook.castShadow = true;
  // (the crook sits on a frame that undoes the stretch of the root, so it keeps its shape)
  const top = new Group();
  top.position.y = 1;
  top.add(crook);
  root.add(shaft, top);
  return { root, shaft: top, meshes: [shaft, crook] };
}
