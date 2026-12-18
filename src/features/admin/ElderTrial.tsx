// `…?oldtrial=home,frank,hal,okafor` (dev server only): how the old people look IN THE GAME now, one row each: from the
// front, three-quarters, behind, the face close, three moments of a walk, and beside Emma at the town's usual camera.
// (Until 2026-12-18 this page compared bodies for them, docs/town.md §35b: the owner chose G, the VRoid elder base aged by
// moving its own vertices, with a cane: it is the game's now, chars/vrmAge.ts ageBody.) A picture is the judge: the page
// only draws.

import { useEffect, useRef, useState } from 'react';
import { PerspectiveCamera, Vector3, type Object3D } from 'three';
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

let runId = 0;

/** Somebody as the game dresses them (the avatar `avatarOf` says: a VRoid file, aged, with a cane or a bald crown). */
async function personFig(who: string): Promise<Fig> {
  const ch: Character3DPlus = createPerson(who, castLook(who), { studio: true });
  const { who: avatar } = avatarOf(who, ch.look);
  const { wearVrm } = await import('../town/three/chars/vrmBody');
  await wearVrm(ch, avatar.url, avatar);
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

const VIEWS = [
  { key: 'front', yaw: Math.PI / 2, w: 110, h: 200, face: false },
  { key: '34', yaw: Math.PI / 2 - 0.65, w: 110, h: 200, face: false },
  { key: 'back', yaw: -Math.PI / 2 - 0.5, w: 110, h: 200, face: false },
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
  const people = (/oldtrial=([\w,-]+)/.exec(window.location.hash)?.[1] ?? 'home').split(',');
  const key = people.join();
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const [status, setStatus] = useState('đang vẽ…');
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
        const emma = await personFig('cafe');
        for (let i = 0; i < key.split(',').length && !life.gone; i++) {
          const row = rows.current[i];
          row?.replaceChildren();
          let fig: Fig;
          try {
            fig = await personFig(key.split(',')[i]);
          } catch (e) {
            if (row) row.textContent = 'lỗi: ' + String(e);
            continue;
          }
          for (const v of VIEWS) put(row, shoot(fig, v.yaw, v.w, v.h, v.face), v.w, v.h, v.key);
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
  }, [key]);
  return (
    <div className="stack-md" data-ot={status} style={{ position: 'fixed', inset: 0, zIndex: 50, overflow: 'auto', padding: 12, background: 'var(--bg, #fff)' }}>
      {people.map((w, i) => {
        const cell = sheetCell(w, 'neutral');
        return (
          <section key={w} style={{ display: 'grid', gap: 4, borderTop: '2px solid var(--line, #ccd)', paddingTop: 10, marginTop: 6 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {cell && <div role="img" aria-label="Chân dung vẽ" style={{ width: 90, height: 90, borderRadius: 8, backgroundImage: `url(${import.meta.env.BASE_URL + cell.src})`, backgroundSize: `300% ${cell.rows * 100}%`, backgroundPosition: `${(cell.cell % 3) * 50}% ${(Math.floor(cell.cell / 3) / Math.max(1, cell.rows - 1)) * 100}%` }} />}
              <p className="adm-scene">
                {w}: {status}
              </p>
            </div>
            <div ref={(el) => void (rows.current[i] = el)} style={{ display: 'flex', flexWrap: 'nowrap', gap: 6, alignItems: 'flex-end' }} />
          </section>
        );
      })}
    </div>
  );
}
