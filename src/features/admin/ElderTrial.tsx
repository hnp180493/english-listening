// `…?oldtrial=home` / `frank` / `hal` / `okafor` (dev server only): the old people's body, compared on ONE person at a
// time before anything is changed in the game (docs/town.md §35, "Người già: model nào?"). Per option: from the front,
// three-quarters, the face close, three moments of a walk, and beside Emma at the town's usual camera. The options:
//   A  today: the Quaternius Peasant body (data/townQuat.ts)
//   B  the VRoid elder base as it was before §35 (the one the owner rejected: a young anime face, grey hair)
//   F  the VRoid elder base AGED FOR REAL, in this file only (nothing of it is in the game): the eyes smaller and
//      half-lidded, a longer nose, hollow cheeks and jowls (the face mesh's own vertices moved by where they are on the
//      face texture), a belly and a wider waist (the body and its clothes moved the same way), the code's stoop
//   G  F with what old people carry and wear: a cane in the right hand, a bald crown with a ring of white hair for the
//      men
//   H  a grown-up face: a VRoid SAMPLE with an adult's face (the raw files in .assets-try/vroid, not baked) with F's
//      treatment, its hair greyed
// `?oldtrial=samples` draws every raw sample's face, to pick H's. A picture is the judge: the page only draws.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Color, CylinderGeometry, Group, Mesh, MeshToonMaterial, PerspectiveCamera, TorusGeometry, Vector3, type Bone, type BufferGeometry, type Material, type Object3D, type SkinnedMesh } from 'three';
import { sheetCell } from '../town/portraitSheet';
import { castLook } from '../town/three/chars/looks';
import { createPerson, type Character3DPlus } from '../town/three/chars/person';
import { avatarOf } from '../town/three/chars/vrmPeople';
import { canvasOf, charStudio, paint } from '../town/three/offscreen';
import { PERSON_HEIGHT, PITCH, FOV, restDistance } from '../town/three/scene/cameraRig';
import '../town/city/cityLooks';

interface Fig {
  root: Object3D;
  /** Move on `dt` seconds at `speed` tiles a second (0 = standing). */
  step(dt: number, speed: number): void;
  walk(on: boolean): void;
  /** Its z, where the camera must look. */
  z(): number;
  /** Height of the top of the head. */
  top(): number;
  dispose(): void;
}

interface Option {
  id: string;
  name: string;
  note: string;
  make(who: string): Promise<Fig>;
}

const BASE = '/.assets-try/';
let runId = 0;

/** What a figure is made of. */
interface How {
  body: 'quat' | 'vroid';
  /** The raw VRoid sample to wear instead of the person's own file (H). */
  raw?: string;
  /** Aged by moving the avatar's vertices (F); `strong`: heavier, a deeper stoop (H). */
  age?: boolean;
  strong?: boolean;
  cane?: boolean;
  bald?: boolean;
}

async function personFig(who: string, how: How): Promise<Fig> {
  const look = castLook(who);
  const ch: Character3DPlus = createPerson(who, look, { studio: true });
  const { who: avatar, quat } = avatarOf(who, ch.look);
  if (how.body === 'quat') {
    if (!quat) throw new Error('no Quaternius body for ' + who);
    const { wearQuat } = await import('../town/three/chars/quatBody');
    await wearQuat(ch, quat);
  } else {
    const { wearVrm } = await import('../town/three/chars/vrmBody');
    await wearVrm(ch, how.raw ? BASE + 'vroid/' + how.raw : avatar.url, how.raw ? { face: avatar.face, extras: avatar.extras, tall: avatar.tall, bald: how.bald } : { ...avatar, bald: how.bald ?? avatar.bald });
    const vrm = ch.root.getObjectByName('vrm');
    if (vrm && (how.raw || how.bald)) greyHair(vrm);
    if (how.bald) fringe(ch);
    if (vrm && how.age) ageMesh(vrm, how.strong ? 1.6 : 1);
  }
  ch.setHeading(Math.PI / 2, true);
  ch.setAction('idle');
  for (let i = 0; i < 30; i++) ch.update(1 / 30, 0);
  const cane = how.cane ? makeCane() : null;
  if (cane) ch.root.add(cane);
  const hand = ch.root.getObjectByName('J_Bip_R_Hand') as Bone | undefined;
  const _p = new Vector3();
  // (H: a deeper stoop, put on the bones after each update: the animator writes them anew every frame)
  const spine = how.strong ? (ch.root.getObjectByName('J_Bip_C_Spine') as Bone | undefined) : undefined;
  const neck = how.strong ? (ch.root.getObjectByName('J_Bip_C_Neck') as Bone | undefined) : undefined;
  const place = (): void => {
    spine?.rotateX(STOOP);
    neck?.rotateX(-STOOP * 0.7);
    if (!cane) return;
    if (!hand) return void (cane.visible = false);
    hand.getWorldPosition(_p);
    ch.root.worldToLocal(_p);
    cane.position.set(_p.x, 0, _p.z);
    cane.scale.y = Math.max(0.2, _p.y + 0.02);
    (cane.userData.crook as Group).scale.y = 1 / cane.scale.y;
  };
  place();
  return {
    root: ch.root,
    step(dt, speed) {
      ch.root.position.z += speed * dt;
      ch.update(dt, speed);
      place();
    },
    walk: (on) => ch.setAction(on ? 'walk' : 'idle'),
    z: () => ch.root.position.z,
    top: () => ch.headTop(new Vector3()).y - ch.root.position.y,
    dispose: () => ch.dispose(),
  };
}

/** A cane: a wooden shaft 1 unit long (the caller scales its height) with a crook on top. */
function makeCane(): Group {
  const g = new Group();
  const wood = new MeshToonMaterial({ color: '#7a5233' });
  const shaft = new Mesh(new CylinderGeometry(0.0065, 0.0075, 1, 8), wood);
  shaft.position.y = 0.5;
  g.add(shaft);
  // (the crook is on a child that undoes the shaft's stretch, so it keeps its shape)
  const top = new Group();
  top.position.y = 1;
  const crook = new Mesh(new TorusGeometry(0.02, 0.0065, 8, 14, Math.PI), wood);
  crook.rotation.set(0, Math.PI / 2, 0);
  top.add(crook);
  g.add(top);
  g.userData.crook = top;
  return g;
}

/**
 * A bald crown with a ring of white hair round the sides and the back, as Frank's portrait has (the game's own bald
 * crown, `scalpMesh`, is skin only): the crown a little larger (its rim showed as a dark line) and a shade lighter,
 * and a ring of hair on its own frame.
 */
function fringe(ch: Character3DPlus): void {
  const scalp = ch.root.getObjectByName('scalp') as Mesh | undefined;
  if (!scalp?.parent) return;
  scalp.scale.multiplyScalar(1.05);
  (scalp.material as MeshToonMaterial).color.lerp(new Color('#ffffff'), 0.16);
  const ring = new Mesh(new TorusGeometry(1, 0.1, 8, 28, Math.PI * 2 - 1.7), new MeshToonMaterial({ color: '#d4d0ca' }));
  ring.name = 'fringe';
  ring.position.copy(scalp.position);
  ring.position.y -= scalp.scale.y * 0.04;
  ring.scale.set(scalp.scale.x * 0.98, scalp.scale.z * 0.98, scalp.scale.y * 0.5);
  ring.rotation.set(Math.PI / 2, 0, Math.PI / 2 + 0.85);
  scalp.parent.add(ring);
}

/** A raw sample's hair, greyed. */
function greyHair(vrm: Object3D): void {
  vrm.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isMesh) return;
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as (Material & { name: string; color?: { set(c: string): void } })[]) if (/HAIR|Hair/.test(mat.name) && mat.color) mat.color.set('#d9d7d3');
  });
}

/** Extra forward lean of the back for H, in radians (about 9°), and the head held up against it. */
const STOOP = 0.16;

const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** The vertices of a mesh whose material's name matches. */
function verticesOf(mesh: SkinnedMesh, re: RegExp): Set<number> {
  const out = new Set<number>();
  const geo: BufferGeometry = mesh.geometry;
  const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as { name: string }[];
  const idx = geo.index;
  const count = geo.getAttribute('position').count;
  const take = (from: number, n: number): void => {
    for (let i = from; i < from + n; i++) out.add(idx ? idx.getX(i) : i);
  };
  if (!Array.isArray(mesh.material)) {
    if (re.test(mats[0].name)) take(0, idx ? idx.count : count);
    return out;
  }
  for (const g of geo.groups) if (re.test(mats[g.materialIndex ?? 0]?.name ?? '')) take(g.start, g.count);
  return out;
}

/**
 * Option F, trial only: an old face and body made by moving the avatar's own vertices (nothing of this is in the game).
 * Eyes: every eye part (white, iris, highlight, lid line, lashes) shrunk about the eye's own middle, more across than
 * along the top lid, so the eye is smaller and half closed. The face's skin: its vertices pushed along their normals
 * by where they are on the face texture (a nose longer and bigger, hollow cheeks, jowls). The body and its clothes:
 * the belly and the waist grown about the spine (arms and legs untouched by the weights).
 */
function ageMesh(vrm: Object3D, k = 1): void {
  const meshes: SkinnedMesh[] = [];
  vrm.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) meshes.push(o as SkinnedMesh);
  });
  const EYE = /eye/i;
  // the face centre line and which way the face looks, from the eye parts
  const eyeVerts: { mesh: SkinnedMesh; ids: number[] }[] = [];
  let mx = 0;
  let mz = 0;
  let n = 0;
  for (const m of meshes) {
    const ids = [...verticesOf(m, EYE)];
    if (!ids.length) continue;
    const pos = m.geometry.getAttribute('position');
    for (const i of ids) {
      mx += pos.getX(i);
      mz += pos.getZ(i);
      n++;
    }
    eyeVerts.push({ mesh: m, ids });
  }
  if (!n) return console.warn('[oldtrial] no eye parts');
  mx /= n;
  mz /= n;
  const SX = 1 - 0.09 * k;
  const SY = 1 - 0.24 * k;
  for (const side of [-1, 1]) {
    // this eye's own box
    let y0 = Infinity;
    let y1 = -Infinity;
    let cx = 0;
    let cz = 0;
    let k = 0;
    for (const { mesh, ids } of eyeVerts) {
      const pos = mesh.geometry.getAttribute('position');
      for (const i of ids) {
        if (Math.sign(pos.getX(i) - mx) !== side) continue;
        y0 = Math.min(y0, pos.getY(i));
        y1 = Math.max(y1, pos.getY(i));
        cx += pos.getX(i);
        cz += pos.getZ(i);
        k++;
      }
    }
    if (!k) continue;
    cx /= k;
    cz /= k;
    const cy = y1 - (y1 - y0) * 0.38; // (shrinks toward the upper lid)
    for (const { mesh, ids } of eyeVerts) {
      const pos = mesh.geometry.getAttribute('position');
      for (const i of ids) {
        if (Math.sign(pos.getX(i) - mx) !== side) continue;
        pos.setXYZ(i, cx + (pos.getX(i) - cx) * SX, cy + (pos.getY(i) - cy) * SY, pos.getZ(i));
      }
      pos.needsUpdate = true;
      // (the blink is a morph target: its offsets shrink the same way)
      for (const mt of mesh.geometry.morphAttributes.position ?? []) {
        for (const i of ids) {
          if (Math.sign(pos.getX(i) - mx) !== side) continue;
          mt.setXYZ(i, mt.getX(i) * SX, mt.getY(i) * SY, mt.getZ(i));
        }
        mt.needsUpdate = true;
      }
    }
  }
  const fwd = Math.sign(
    (() => {
      let z = 0;
      let c = 0;
      for (const { mesh, ids } of eyeVerts) {
        const pos = mesh.geometry.getAttribute('position');
        for (const i of ids) {
          z += pos.getZ(i);
          c++;
        }
      }
      // (the eyes sit in front of the middle of the head: the skin's own middle is the other end of the comparison)
      let sz = 0;
      let sc = 0;
      for (const m of meshes) {
        const pos = m.geometry.getAttribute('position');
        for (const i of verticesOf(m, /_SKIN$|FACE|Face/)) {
          sz += pos.getZ(i);
          sc++;
        }
      }
      return z / c - sz / Math.max(1, sc) || 1;
    })(),
  );
  // the face's skin by where it is on the face texture
  const bumps: [number, number, number, number][] = [
    // u, v, sigma, amount (the avatar's units, along the normal)
    [0.5, 0.635, 0.03, 0.007], // the nose: longer, bigger
    [0.22, 0.67, 0.055, -0.0045], // the cheeks, hollow
    [0.78, 0.67, 0.055, -0.0045],
    [0.3, 0.83, 0.045, 0.0035], // the jowls
    [0.7, 0.83, 0.045, 0.0035],
    [0.5, 0.9, 0.05, 0.003], // under the chin
  ];
  for (const b of bumps) b[3] *= k;
  for (const m of meshes) {
    const ids = verticesOf(m, /Face_\d+_SKIN|FACE_SKIN|_Face.*SKIN/i);
    const uv = m.geometry.getAttribute('uv');
    const pos = m.geometry.getAttribute('position');
    const nor = m.geometry.getAttribute('normal');
    if (!ids.size || !uv || !nor) continue;
    for (const i of ids) {
      let d = 0;
      for (const [u, v, s, a] of bumps) d += a * Math.exp(-((uv.getX(i) - u) ** 2 + (uv.getY(i) - v) ** 2) / (2 * s * s));
      if (!d) continue;
      pos.setXYZ(i, pos.getX(i) + nor.getX(i) * d, pos.getY(i) + nor.getY(i) * d, pos.getZ(i) + nor.getZ(i) * d);
    }
    pos.needsUpdate = true;
  }
  // the belly and the waist, on every mesh (body and clothes alike): about the spine, by where the bones were at rest
  for (const m of meshes) {
    const sk = m.skeleton;
    const at = (name: string): Vector3 | null => {
      const j = sk.bones.findIndex((b) => b.name === name);
      if (j < 0) return null;
      return new Vector3().setFromMatrixPosition(sk.boneInverses[j].clone().invert()).applyMatrix4(m.bindMatrixInverse);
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
      const wy = Math.exp(-(((y - yb) / hh) ** 2));
      const wx = 1 - smooth((Math.abs(x) - unit * 0.55) / (unit * 0.35));
      const w = wy * wx;
      if (w < 0.002) continue;
      const front = z * fwd > 0;
      pos.setXYZ(i, hips.x + x * (1 + 0.11 * w), y, hips.z + z * (1 + (front ? 0.34 : 0.07) * w));
    }
    pos.needsUpdate = true;
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
  for (const m of meshes) {
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}

const OPTIONS: readonly Option[] = [
  { id: 'A', name: 'A · Hôm nay: Quaternius Peasant', note: 'thân trong game bây giờ (docs/town.md §35)', make: (w) => personFig(w, { body: 'quat' }) },
  { id: 'B', name: 'B · VRoid già, như trước §35', note: 'bản mà chủ game đã bỏ', make: (w) => personFig(w, { body: 'vroid' }) },
  { id: 'F', name: 'F · VRoid già thật (sửa mesh)', note: 'mắt nhỏ và hơi sụp, mũi dài, má hóp, mép xệ, bụng và eo to ra, còng lưng của game', make: (w) => personFig(w, { body: 'vroid', age: true }) },
  { id: 'G', name: 'G · F + gậy (+ đầu hói riêng cho Frank)', note: 'cây gậy ở tay phải; Frank hói đỉnh đầu với vòng tóc trắng quanh tai, như chân dung của ông', make: (w) => personFig(w, { body: 'vroid', age: true, cane: true, bald: w === 'frank' }) },
  { id: 'H', name: 'H · F mạnh tay + gậy', note: 'mắt nhỏ hơn nữa, mũi và má đậm hơn, còng lưng sâu hơn', make: (w) => personFig(w, { body: 'vroid', age: true, strong: true, cane: true, bald: w === 'frank' }) },
];

const SAMPLES = ['AvatarSample_A', 'AvatarSample_B', 'AvatarSample_C', 'Darkness_Shibu', 'HairSample_Female', 'HairSample_Male', 'Sakurada_Fumiriya', 'Sendagaya_Shibu', 'Sendagaya_Shino', 'Victoria_Rubin', 'Vita', 'Vivi', 'fem_vroid', 'masc_vroid'];
const sampleOptions = (): Option[] => SAMPLES.map((f) => ({ id: f, name: f, note: 'mẫu gốc', make: () => personFig('cafe', { body: 'vroid', raw: f + '.vrm' }) }));


const VIEWS = [
  { key: 'front', yaw: Math.PI / 2, w: 110, h: 200, face: false },
  { key: '34', yaw: Math.PI / 2 - 0.65, w: 110, h: 200, face: false },
  { key: 'face', yaw: Math.PI / 2 - 0.2, w: 150, h: 150, face: true },
] as const;

/** One picture of a figure (standing or caught mid-walk) from a yaw; `face` frames the head. */
function shoot(fig: Fig, yaw: number, w: number, h: number, face: boolean, side = false): HTMLCanvasElement {
  const st = charStudio();
  fig.root.updateMatrixWorld(true);
  const top = fig.top();
  st.scene.add(fig.root);
  const cam = st.camera;
  cam.aspect = w / h;
  cam.fov = 24;
  const span = face ? top * 0.3 : top * 1.08;
  const mid = face ? top * 0.87 : top * 0.5;
  const dist = (span * 0.5) / Math.tan((cam.fov * Math.PI) / 360) / 0.9;
  const z = fig.z();
  cam.position.set(Math.cos(yaw) * dist, mid + dist * (face ? 0.03 : 0.08), z + Math.sin(yaw) * dist);
  cam.near = 0.02;
  cam.far = 30;
  cam.lookAt(0, mid, z);
  cam.updateProjectionMatrix();
  void side;
  const out = canvasOf(w * 2, h * 2);
  paint(st, out);
  st.scene.remove(fig.root);
  return out;
}

/** Beside Emma at the town's usual camera (fov 28, 33° down, a grown-up some 78 px tall on a 1000 × 700 stage, drawn at 2×). */
function beside(fig: Fig, emma: Fig): HTMLCanvasElement {
  const st = charStudio();
  fig.root.position.x = -0.2;
  emma.root.position.x = 0.2;
  st.scene.add(fig.root, emma.root);
  const cam = st.camera as PerspectiveCamera;
  const W = 1000;
  const H = 700;
  const dist = restDistance(W, H);
  const yaw = Math.PI / 4;
  const tgt = new Vector3(0, PERSON_HEIGHT * 0.45, 0);
  cam.fov = FOV;
  cam.aspect = W / H;
  cam.near = 0.1;
  cam.far = 60;
  cam.position.set(tgt.x + Math.cos(yaw) * Math.cos(PITCH) * dist, tgt.y + Math.sin(PITCH) * dist, tgt.z + Math.sin(yaw) * Math.cos(PITCH) * dist);
  cam.lookAt(tgt);
  const cw = 150;
  const ch = 130;
  cam.setViewOffset(W, H, (W - cw) / 2, (H - ch) / 2, cw, ch);
  cam.updateProjectionMatrix();
  const out = canvasOf(cw * 4, ch * 4);
  paint(st, out);
  cam.clearViewOffset();
  st.scene.remove(fig.root, emma.root);
  fig.root.position.x = 0;
  emma.root.position.x = 0;
  return out;
}

export default function ElderTrial() {
  const who = /oldtrial=([\w-]+)/.exec(window.location.hash)?.[1] ?? 'home';
  const quick = who === 'samples';
  const only = /[?&]only=([\w,]+)/.exec(window.location.hash)?.[1] ?? '';
  const options = useMemo(() => (quick ? sampleOptions() : only ? OPTIONS.filter((o) => only.split(',').includes(o.id)) : OPTIONS), [quick, only]);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const [status, setStatus] = useState('đang vẽ…');
  const cell = sheetCell(who, 'neutral');
  useEffect(() => {
    const mine = ++runId;
    const life = { get gone() { return mine !== runId; } };
    const put = (row: HTMLDivElement | null, c: HTMLCanvasElement, w: number, h: number, label: string): void => {
      if (!row) return;
      const d = document.createElement('figure');
      d.style.cssText = 'margin:0;display:grid;gap:2px';
      c.style.cssText = `width:${w}px;height:${h}px;background:#eef0f4;border-radius:8px`;
      const cap = document.createElement('figcaption');
      cap.className = 'adm-note';
      cap.textContent = label;
      d.append(c, cap);
      row.append(d);
    };
    void (async () => {
      try {
        const emma = await personFig('cafe', { body: 'vroid' });
        for (let i = 0; i < options.length && !life.gone; i++) {
          const row = rows.current[i];
          row?.replaceChildren();
          let fig: Fig;
          try {
            fig = await options[i].make(who);
          } catch (e) {
            if (row) row.textContent = 'lỗi: ' + String(e);
            continue;
          }
          for (const v of VIEWS) put(row, shoot(fig, v.yaw, v.w, v.h, v.face), v.w, v.h, v.key);
          if (quick) {
            fig.dispose();
            continue;
          }
          // a walk: settle, then three moments a few frames apart, from the side
          fig.walk(true);
          for (let t = 0; t < 1.5; t += 1 / 60) fig.step(1 / 60, 0.9);
          for (let k = 0; k < 3; k++) {
            for (let t = 0; t < 0.22; t += 1 / 60) fig.step(1 / 60, 0.9);
            put(row, shoot(fig, 0.15, 95, 175, false), 95, 175, 'walk ' + (k + 1));
          }
          fig.walk(false);
          for (let t = 0; t < 1; t += 1 / 60) fig.step(1 / 60, 0);
          fig.root.position.z = 0;
          emma.root.position.z = 0;
          put(row, beside(fig, emma), 270, 234, 'bên Emma, camera game');
          fig.dispose();
        }
        emma.dispose();
        if (life.gone) return;
        setStatus('xong');
        document.body.dataset.oldtrial = '1';
      } catch (e) {
        setStatus(String(e));
      }
    })();
  }, [who, quick, options]);
  return (
    <div className="stack-md" data-ot={status} style={{ position: 'fixed', inset: 0, zIndex: 50, overflow: 'auto', padding: 12, background: 'var(--bg, #fff)' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {cell && <div role="img" aria-label="Chân dung vẽ" style={{ width: 150, height: 150, borderRadius: 8, backgroundImage: `url(${import.meta.env.BASE_URL + cell.src})`, backgroundSize: `300% ${cell.rows * 100}%`, backgroundPosition: `${(cell.cell % 3) * 50}% ${(Math.floor(cell.cell / 3) / Math.max(1, cell.rows - 1)) * 100}%` }} />}
        <p className="adm-scene">
          {who}: {status}
        </p>
      </div>
      {options.map((o, i) => (
        <section key={o.id} style={{ display: 'grid', gap: 4, borderTop: '2px solid var(--line, #ccd)', paddingTop: 10, marginTop: 6 }}>
          <p className="adm-scene">
            <strong>{o.name}</strong> · {o.note}
          </p>
          <div ref={(el) => void (rows.current[i] = el)} style={{ display: 'flex', flexWrap: 'nowrap', gap: 6, alignItems: 'flex-end' }} />
        </section>
      ))}
    </div>
  );
}
