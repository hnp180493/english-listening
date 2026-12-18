// `…#/duyet-k7q2m9x4?cartrial=car,sportscar` (dev server only; owner, 2026-12-18: the cars "nhìn dị tật"): today's car,
// the redrawn one (three/scene/carNew3d.ts, "A") and, when a pack's models are put in `.assets-try/cars-cc0/`, one from
// a CC0 pack ("B", ./carTrialPack.ts), side by side in the same light (the town's noon studio) and the same cameras: the
// game's angle, a three-quarter close-up, the side, and each with the dents, the white smoke and the black smoke
// (three/scene/carWear3d.ts, the same overlay on every one). Under each: its triangles and draw calls. A picture is the
// judge: the page only draws. Nothing in the real game changes.

import { useEffect, useRef, useState } from 'react';
import { CircleGeometry, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, Vector3 } from 'three';
import { canvasOf, paint, townStudio } from '../town/three/offscreen';
import { newCar, newSportscar } from '../town/three/scene/carNew3d';
import { makeCarWear } from '../town/three/scene/carWear3d';
import { FOV, PITCH, restDistance } from '../town/three/scene/cameraRig';
import { vehicleGeometry } from '../town/three/scene/vehicles3d';

type Kind = 'car' | 'sportscar';

interface Variant {
  key: string;
  label: string;
  root: Object3D;
  tris: number;
  calls: number;
}

const COLOUR: Record<Kind, string> = { car: '#ef6f6c', sportscar: '#e0322f' };

const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, dithering: false });

function countOf(root: Object3D): { tris: number; calls: number } {
  let tris = 0;
  let calls = 0;
  root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh || !m.visible) return;
    calls += Array.isArray(m.material) ? m.material.length : 1;
    const g = m.geometry;
    tris += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  });
  return { tris: Math.round(tris), calls };
}

function today(kind: Kind): Variant {
  const root = new Object3D();
  root.add(new Mesh(vehicleGeometry(kind, 1)!, mat));
  return { key: 'now', label: 'Bây giờ', root, ...countOf(root) };
}

function redrawn(kind: Kind): Variant {
  const root = new Object3D();
  root.add(new Mesh(kind === 'car' ? newCar(COLOUR.car) : newSportscar(COLOUR.sportscar), mat));
  return { key: 'A', label: 'A: vẽ lại bằng code', root, ...countOf(root) };
}

let ground: Mesh | null = null;

const VIEWS = [
  { key: 'game', label: 'camera game (xa)', yaw: Math.PI / 4, pitch: PITCH, fov: FOV, dist: 0, k: 0.8 },
  { key: 'game-close', label: 'camera game (gần)', yaw: Math.PI / 4, pitch: PITCH, fov: FOV, dist: 0, k: 0.4 },
  { key: '34', label: '3/4 gần', yaw: 0.62, pitch: (13 * Math.PI) / 180, fov: 24, dist: 3.1, k: 1 },
  { key: '34-back', label: '3/4 sau', yaw: Math.PI - 0.62, pitch: (13 * Math.PI) / 180, fov: 24, dist: 3.1, k: 1 },
  { key: 'side', label: 'bên hông', yaw: Math.PI / 2, pitch: (2 * Math.PI) / 180, fov: 20, dist: 3.6, k: 1 },
] as const;

const STATES = [
  { key: 'dent', label: 'móp + xước', dur: 55, scr: 3 },
  { key: 'white', label: 'khói trắng', dur: 30, scr: 3 },
  { key: 'black', label: 'khói đen', dur: 10, scr: 3 },
] as const;

function shoot(v: Variant, kind: Kind, view: (typeof VIEWS)[number], w: number, h: number, state?: (typeof STATES)[number]): HTMLCanvasElement {
  const st = townStudio();
  if (!ground) {
    ground = new Mesh(new CircleGeometry(6, 40).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#8d8f97', roughness: 1 }));
    ground.position.y = -0.002;
  }
  st.scene.add(ground, v.root);
  const fx = state ? makeCarWear(kind, kind === 'car' ? 1 : 0) : null;
  if (fx && state) {
    v.root.add(fx.group);
    fx.update(1.3, state.dur, true, state.scr);
  }
  const cam = st.camera as PerspectiveCamera;
  cam.aspect = w / h;
  cam.fov = view.fov;
  cam.near = 0.05;
  cam.far = 80;
  const dist = view.dist || restDistance(1000, 700) * view.k;
  const tgt = new Vector3(0, 0.28, 0);
  cam.position.set(tgt.x + Math.cos(view.yaw) * Math.cos(view.pitch) * dist, tgt.y + Math.sin(view.pitch) * dist, tgt.z + Math.sin(view.yaw) * Math.cos(view.pitch) * dist);
  cam.lookAt(tgt);
  cam.updateProjectionMatrix();
  const out = canvasOf(w * 2, h * 2);
  paint(st, out);
  if (fx) {
    v.root.remove(fx.group);
    fx.dispose();
  }
  st.scene.remove(ground, v.root);
  return out;
}

export default function CarTrial() {
  const kinds = ((/cartrial=([\w,]+)/.exec(window.location.hash)?.[1] ?? 'car').split(',').filter((k) => k === 'car' || k === 'sportscar') as Kind[]);
  const key = kinds.join();
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('drawing…');
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    el.replaceChildren();
    const life = { gone: false };
    void (async () => {
      try {
        for (const kind of key.split(',') as Kind[]) {
          const vs: Variant[] = [today(kind), redrawn(kind)];
          try {
            const { packVariant } = await import('./carTrialPack');
            const b = await packVariant(kind, COLOUR[kind]);
            if (b) vs.push({ ...b, ...countOf(b.root) });
          } catch {
            // (no pack put there: only A against today)
          }
          if (life.gone) return;
          const section = document.createElement('section');
          section.style.cssText = 'display:grid;gap:6px;border-top:2px solid #ccd;padding-top:8px;margin-top:8px';
          const title = document.createElement('h3');
          title.textContent = kind + ' — ' + vs.map((v) => `${v.label}: ${v.tris} tris, ${v.calls} draw calls`).join(' · ');
          section.append(title);
          const row = (label: string, make: (v: Variant) => HTMLCanvasElement): void => {
            const r = document.createElement('div');
            r.style.cssText = 'display:flex;gap:6px;align-items:flex-start';
            for (const v of vs) {
              const f = document.createElement('figure');
              f.style.cssText = 'margin:0;display:grid;gap:2px';
              const c = make(v);
              c.style.cssText = 'width:330px;height:240px;background:#eef0f4;border-radius:8px';
              const cap = document.createElement('figcaption');
              cap.textContent = `${label} · ${v.label}`;
              cap.style.cssText = 'font:12px sans-serif';
              f.append(c, cap);
              r.append(f);
            }
            section.append(r);
          };
          for (const view of VIEWS) row(view.label, (v) => shoot(v, kind, view, 330, 240));
          for (const s of STATES) row(s.label, (v) => shoot(v, kind, VIEWS[2], 330, 240, s));
          el.append(section);
          await new Promise((r) => setTimeout(r, 0));
          if (life.gone) return;
        }
        setStatus('done');
        document.body.dataset.cartrial = '1';
      } catch (e) {
        setStatus(String(e));
      }
    })();
    return () => {
      life.gone = true;
    };
  }, [key]);
  return (
    <div data-ct={status} style={{ position: 'fixed', inset: 0, zIndex: 50, overflow: 'auto', padding: 12, background: '#fff', color: '#111' }}>
      <p style={{ font: '13px sans-serif' }}>Car trial (dev): {status}</p>
      <div ref={host} />
    </div>
  );
}
