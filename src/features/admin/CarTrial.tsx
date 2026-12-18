// `…#/duyet-k7q2m9x4?cartrial=all` (dev server only): every car the game draws (three/scene/carNew3d.ts: the eight body
// shapes in their own colours, the sports car, the patrol car, the ambulance) as a sheet: the game's angle, a
// three-quarter close-up front and back, the side, and the dents + scratches, in the town's noon studio. Under each: its
// triangles and draw calls. `?cartrial=0,1,sport,police,amb` picks some. A picture is the judge: the page only draws.

import { useEffect, useRef, useState } from 'react';
import { CircleGeometry, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, Vector3 } from 'three';
import { canvasOf, paint, townStudio } from '../town/three/offscreen';
import { makeCarWear } from '../town/three/scene/carWear3d';
import { FOV, PITCH, restDistance } from '../town/three/scene/cameraRig';
import { ambulanceVehicleGeometry, CAR_STYLES, policeVehicleGeometry, vehicleGeometry } from '../town/three/scene/vehicles3d';

interface Item {
  key: string;
  label: string;
  root: Object3D;
  tris: number;
  calls: number;
  kind: 'car' | 'sportscar';
  v: number;
}

const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, dithering: false });

function itemOf(key: string): Item | null {
  let geo = null;
  let kind: 'car' | 'sportscar' = 'car';
  let v = 1;
  let label = key;
  if (key === 'sport') {
    kind = 'sportscar';
    v = 0;
    geo = vehicleGeometry('sportscar', 0);
    label = 'sportscar';
  } else if (key === 'police') {
    geo = policeVehicleGeometry();
    label = 'police';
  } else if (key === 'amb') {
    geo = ambulanceVehicleGeometry();
    label = 'ambulance';
  } else if (/^\d+$/.test(key)) {
    v = Number(key);
    geo = vehicleGeometry('car', v);
    label = ['convertible', 'sedan', 'SUV', 'van', 'hatch', 'pickup', 'wagon', 'coupe'][v % CAR_STYLES] + ' #' + v;
  }
  if (!geo) return null;
  const root = new Object3D();
  root.add(new Mesh(geo, mat));
  const tris = Math.round((geo.index ? geo.index.count : geo.getAttribute('position').count) / 3);
  return { key, label, root, tris, calls: 1, kind, v };
}

let ground: Mesh | null = null;

const VIEWS = [
  { key: 'game-close', label: 'game camera', yaw: Math.PI / 4, pitch: PITCH, fov: FOV, dist: 0, k: 0.4 },
  { key: '34', label: '3/4 front', yaw: 0.62, pitch: (13 * Math.PI) / 180, fov: 24, dist: 3.1, k: 1 },
  { key: '34-back', label: '3/4 rear', yaw: Math.PI - 0.62, pitch: (13 * Math.PI) / 180, fov: 24, dist: 3.1, k: 1 },
  { key: 'side', label: 'side', yaw: Math.PI / 2, pitch: (2 * Math.PI) / 180, fov: 20, dist: 3.6, k: 1 },
] as const;

const STATES = [
  { key: 'dent', label: 'dented + scratched', dur: 55, scr: 3 },
] as const;

function shoot(v: Item, view: (typeof VIEWS)[number], w: number, h: number, state?: (typeof STATES)[number]): HTMLCanvasElement {
  const st = townStudio();
  if (!ground) {
    ground = new Mesh(new CircleGeometry(6, 40).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#8d8f97', roughness: 1 }));
    ground.position.y = -0.002;
  }
  st.scene.add(ground, v.root);
  const fx = state ? makeCarWear(v.kind, v.v) : null;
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
  const arg = /cartrial=([\w,]+)/.exec(window.location.hash)?.[1] ?? 'all';
  const keys = (arg === 'all' ? ['0', '1', '2', '3', '4', '5', '6', '7', 'sport', 'police', 'amb'] : arg.split(',')).join();
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('drawing…');
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    el.replaceChildren();
    const life = { gone: false };
    void (async () => {
      try {
        for (const k of keys.split(',')) {
          const it = itemOf(k);
          if (!it) continue;
          if (life.gone) return;
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;gap:6px;align-items:flex-start;border-top:1px solid #ccd;padding-top:6px;margin-top:6px';
          const views = [...VIEWS.map((view) => ({ label: view.label, c: shoot(it, view, 250, 190) })), { label: STATES[0].label, c: shoot(it, VIEWS[1], 250, 190, STATES[0]) }];
          for (const x of views) {
            const f = document.createElement('figure');
            f.style.cssText = 'margin:0;display:grid;gap:2px';
            x.c.style.cssText = 'width:250px;height:190px;background:#eef0f4;border-radius:8px';
            const cap = document.createElement('figcaption');
            cap.textContent = `${it.label} · ${x.label} · ${it.tris} tris, ${it.calls} draw call`;
            cap.style.cssText = 'font:12px sans-serif';
            f.append(x.c, cap);
            row.append(f);
          }
          el.append(row);
          await new Promise((r) => setTimeout(r, 0));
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
  }, [keys]);
  return (
    <div data-ct={status} style={{ position: 'fixed', inset: 0, zIndex: 50, overflow: 'auto', padding: 12, background: '#fff', color: '#111' }}>
      <p style={{ font: '13px sans-serif' }}>Car sheet (dev): {status}</p>
      <div ref={host} />
    </div>
  );
}
