// `…?oldtrial=home` / `…?oldtrial=frank` (dev server only): the old people's body, compared on ONE person at a time
// before anything is changed in the game (docs/town.md §35, "Người già: model nào?"). Per option: from the front,
// three-quarters, the face close, three moments of a walk, and beside Emma at the town's usual camera. The options:
//   A  today: the Quaternius Peasant body (data/townQuat.ts)
//   B  the VRoid elder base as it was before §35 (the one the owner rejected: a young anime face, grey hair)
//   C  the same VRoid elder base pushed further, in this file only (nothing of it is in the game): the face's lines
//      drawn heavier with bags, jowls and age spots on the face's own texture, a thicker waist and hips by scaling the
//      bones (the legs and the chest kept at their size), the code's stoop
//   D  a ready-made old person of Quaternius' 2019 pack (`OldClassy_*`, CC0, already on this machine in .assets-try)
// A picture is the judge: the page only draws.

import { useEffect, useRef, useState } from 'react';
import { AnimationMixer, Box3, Object3D, PerspectiveCamera, Vector3, type Bone, type Material, type Mesh, type MeshStandardMaterial, type SkinnedMesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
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
const loader = new GLTFLoader();

async function personFig(who: string, how: 'quat' | 'vroid' | 'vroid2'): Promise<Fig> {
  const look = castLook(who);
  const ch: Character3DPlus = createPerson(who, look, { studio: true });
  const { who: avatar, quat } = avatarOf(who, ch.look);
  if (how === 'quat') {
    if (!quat) throw new Error('no Quaternius body for ' + who);
    const { wearQuat } = await import('../town/three/chars/quatBody');
    await wearQuat(ch, quat);
  } else {
    const { wearVrm } = await import('../town/three/chars/vrmBody');
    await wearVrm(ch, avatar.url, avatar);
    if (how === 'vroid2') pushFurther(ch, avatar.face?.age === 'old');
  }
  ch.setHeading(Math.PI / 2, true);
  ch.setAction('idle');
  for (let i = 0; i < 30; i++) ch.update(1 / 30, 0);
  return {
    root: ch.root,
    step(dt, speed) {
      ch.root.position.z += speed * dt;
      ch.update(dt, speed);
    },
    walk: (on) => ch.setAction(on ? 'walk' : 'idle'),
    z: () => ch.root.position.z,
    top: () => ch.headTop(new Vector3()).y - ch.root.position.y,
    dispose: () => ch.dispose(),
  };
}

/** Option C, trial only: a heavier face texture, a thicker middle, as the pictures will show whether it is worth a bake. */
function pushFurther(ch: Character3DPlus, old: boolean): void {
  const avatar = ch.root.getObjectByName('vrm');
  if (!avatar) return;
  // the face: more of what makes a face old, drawn on the (already aged) copy of its skin texture
  avatar.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isMesh) return;
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as (Material & { name: string; map?: { image?: CanvasImageSource & { width: number }; needsUpdate: boolean } | null })[]) {
      if (!/Face/.test(mat.name) || !/_SKIN$/.test(mat.name) || !mat.map?.image) continue;
      const img = mat.map.image as unknown as HTMLCanvasElement;
      if (!(img instanceof HTMLCanvasElement)) continue;
      const ctx = img.getContext('2d');
      if (!ctx) continue;
      const S = img.width;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.filter = `blur(${(S * 0.004).toFixed(1)}px)`;
      const soft = (u: number, v: number, r: number, a: number, rgb = '150,104,92'): void => {
        const g = ctx.createRadialGradient(u * S, v * S, 0, u * S, v * S, r * S);
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect((u - r) * S, (v - r) * S, 2 * r * S, 2 * r * S);
      };
      // bags under the eyes, hollow cheeks, jowls along the jaw, the temples
      for (const u of [0.33, 0.67]) {
        soft(u, 0.585, 0.055, old ? 0.55 : 0.4);
        soft(u < 0.5 ? 0.2 : 0.8, 0.68, 0.075, old ? 0.45 : 0.3);
        soft(u < 0.5 ? 0.17 : 0.83, 0.5, 0.05, 0.3);
      }
      soft(0.3, 0.84, 0.07, 0.4);
      soft(0.7, 0.84, 0.07, 0.4);
      soft(0.5, 0.93, 0.08, 0.35);
      ctx.restore();
      mat.map.needsUpdate = true;
    }
  });
  // the middle: hips, belly (the legs and the chest keep their size: each child is scaled back by what is above it)
  const bone = (n: string): Bone | null => (avatar.getObjectByName(n) as Bone | undefined) ?? null;
  // hips, then the spine above them, then the chest scaled back by both (so the chest, the arms and the head keep
  // their size and only the belly and hips grow); the legs scaled back by the hips
  const H = { x: 1.08, z: 1.15 };
  const S = { x: 1.16, z: 1.24 };
  const set = (name: string, x: number, z: number): void => {
    const b = bone(name);
    if (b) b.scale.set(x, 1, z);
    else console.warn('[oldtrial] no bone', name);
  };
  set('J_Bip_C_Hips', H.x, H.z);
  set('J_Bip_L_UpperLeg', 1 / H.x, 1 / H.z);
  set('J_Bip_R_UpperLeg', 1 / H.x, 1 / H.z);
  set('J_Bip_C_Spine', S.x, S.z);
  set('J_Bip_C_Chest', 1 / (H.x * S.x), 1 / (H.z * S.z));
}

/** A ready-made glTF person (Quaternius, on this machine in .assets-try). `tint`: the person's own skin and hair on it. */
async function gltfFig(file: string, tint?: { skin: string; hair: string }): Promise<Fig> {
  const g = await loader.loadAsync(BASE + file);
  const root = g.scene;
  const wrap = new Object3D();
  wrap.add(root);
  // (these packs ship metallic materials, black in a studio without an environment: as ModelPreview does)
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    if (mesh.name === 'Pistol') mesh.visible = false;
    for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as MeshStandardMaterial[]) {
      if ('roughness' in m) {
        m.roughness = 1;
        m.metalness = 0;
      }
      if (tint && (m.name === 'Skin' || m.name.startsWith('Hair'))) m.color.set(m.name === 'Skin' ? tint.skin : tint.hair);
    }
  });
  const box = new Box3().setFromObject(root);
  // the game's old are 0.94 of a grown-up's 0.79
  const k = (0.79 * 0.94) / Math.max(0.1, box.max.y - box.min.y);
  root.scale.setScalar(k);
  root.position.y = -box.min.y * k;
    const mixer = new AnimationMixer(root);
  const clip = (re: RegExp) => g.animations.find((a) => re.test(a.name));
  const idle = clip(/^Idle(_Neutral)?$/) ?? g.animations[0];
  const walk = clip(/^Walk$/) ?? idle;
  let cur = mixer.clipAction(idle).play();
  return {
    root: wrap,
    step: (dt) => mixer.update(dt),
    walk(on) {
      const next = mixer.clipAction(on ? walk : idle);
      next.reset().play();
      next.crossFadeFrom(cur, 0.15, false);
      cur = next;
    },
    z: () => 0,
    top: () => 0.79 * 0.94,
    dispose: () => mixer.stopAllAction(),
  };
}

const GREY = '#c9c5c0';

const OPTIONS: readonly Option[] = [
  { id: 'A', name: 'A · Hôm nay: Quaternius Peasant', note: 'thân trong game bây giờ (docs/town.md §35)', make: (w) => personFig(w, 'quat') },
  { id: 'B', name: 'B · VRoid già, như trước §35', note: 'bản mà chủ game đã bỏ', make: (w) => personFig(w, 'vroid') },
  { id: 'C', name: 'C · VRoid già, đẩy thêm (thử)', note: 'mặt vẽ nặng hơn, bụng và hông to ra, còng lưng', make: (w) => personFig(w, 'vroid2') },
  { id: 'D', name: 'D · Quaternius 2019 «OldClassy»', note: 'CC0, người già dựng sẵn, đồ hiện đại, nguyên màu của gói', make: (w) => gltfFig(`quaternius/OldClassy_${w === 'home' ? 'Female' : 'Male'}.gltf`) },
  { id: 'E', name: 'E · Quaternius 2022 Modular, đồ hiện đại', note: 'CC0, thân Quaternius mặc đồ thường (áo dài tay / vest), da và tóc theo người', make: (w) => gltfFig(w === 'home' ? 'qmod/W_Casual.gltf' : 'qmod/M_Suit.gltf', { skin: castLook(w).skin, hair: GREY }) },
];

const VIEWS = [
  { key: 'front', yaw: Math.PI / 2, w: 130, h: 230, face: false },
  { key: '34', yaw: Math.PI / 2 - 0.65, w: 130, h: 230, face: false },
  { key: 'face', yaw: Math.PI / 2 - 0.2, w: 170, h: 170, face: true },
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
  const span = face ? top * 0.26 : top * 1.08;
  const mid = face ? top * 0.9 : top * 0.5;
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
        const emma = await personFig('cafe', 'vroid');
        for (let i = 0; i < OPTIONS.length && !life.gone; i++) {
          const row = rows.current[i];
          row?.replaceChildren();
          let fig: Fig;
          try {
            fig = await OPTIONS[i].make(who);
          } catch (e) {
            if (row) row.textContent = 'lỗi: ' + String(e);
            continue;
          }
          for (const v of VIEWS) put(row, shoot(fig, v.yaw, v.w, v.h, v.face), v.w, v.h, v.key);
          // a walk: settle, then three moments a few frames apart, from the side
          fig.walk(true);
          for (let t = 0; t < 1.5; t += 1 / 60) fig.step(1 / 60, 0.9);
          for (let k = 0; k < 3; k++) {
            for (let t = 0; t < 0.22; t += 1 / 60) fig.step(1 / 60, 0.9);
            put(row, shoot(fig, 0.15, 110, 200, false), 110, 200, 'walk ' + (k + 1));
          }
          fig.walk(false);
          for (let t = 0; t < 1; t += 1 / 60) fig.step(1 / 60, 0);
          fig.root.position.z = 0;
          emma.root.position.z = 0;
          put(row, beside(fig, emma), 300, 260, 'bên Emma, camera game');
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
  }, [who]);
  return (
    <div className="stack-md" data-ot={status}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {cell && <div role="img" aria-label="Chân dung vẽ" style={{ width: 150, height: 150, borderRadius: 8, backgroundImage: `url(${import.meta.env.BASE_URL + cell.src})`, backgroundSize: `300% ${cell.rows * 100}%`, backgroundPosition: `${(cell.cell % 3) * 50}% ${(Math.floor(cell.cell / 3) / Math.max(1, cell.rows - 1)) * 100}%` }} />}
        <p className="adm-scene">
          {who}: {status}
        </p>
      </div>
      {OPTIONS.map((o, i) => (
        <section key={o.id} style={{ display: 'grid', gap: 4 }}>
          <p className="adm-scene">
            <strong>{o.name}</strong> · {o.note}
          </p>
          <div ref={(el) => void (rows.current[i] = el)} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'flex-end' }} />
        </section>
      ))}
    </div>
  );
}
