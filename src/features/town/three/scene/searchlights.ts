// Westbay at night: a fan of searchlight beams sweeping over the downtown (owner, 2026-12-10: AFK City's night sky).
// One draw call: five open cones merged, additive, fading to nothing at the top. They only show at night, and only on
// the graphics levels that have the city's eye candy (world3d.setGfx).

import { AdditiveBlending, BufferAttribute, BufferGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial } from 'three';

const BEAMS = 5;
const LENGTH = 34;

export interface Searchlights {
  group: Group;
  /** Night (0…1) and the time in seconds: the beams' strength and their sweep. */
  update(night: number, t: number): void;
}

/** The beams' geometry: base at the origin, leaning out, colour fading to black (additive: black is nothing). */
export function beamGeometry(): BufferGeometry {
  const g = new CylinderGeometry(0.55, 0.12, LENGTH, 8, 1, true);
  g.translate(0, LENGTH / 2, 0);
  const pos = g.getAttribute('position');
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = 1 - pos.getY(i) / LENGTH;
    // near-white shafts with a warm tip (AFK evening searchlights)
    col[i * 3] = 0.98 * k;
    col[i * 3 + 1] = 0.94 * k;
    col[i * 3 + 2] = 0.88 * k;
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}

export function makeSearchlights(x: number, z: number): Searchlights {
  const group = new Group();
  group.position.set(x, 0, z);
  const mat = new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0, fog: false });
  const beams: Mesh[] = [];
  const geo = beamGeometry();
  for (let i = 0; i < BEAMS; i++) {
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    m.renderOrder = 5;
    const pivot = new Group();
    pivot.add(m);
    group.add(pivot);
    beams.push(m);
  }
  group.visible = false;
  return {
    group,
    update(night, t) {
      const on = night > 0.45;
      group.visible = on;
      if (!on) return;
      // AFK evening skyline: tall near-white shafts (owner shot 2026-12-11) — readable, not a soft whisper
      mat.opacity = Math.min(1, (night - 0.45) * 2.5) * 0.42;
      beams.forEach((m, i) => {
        const p = m.parent!;
        const a = (i / BEAMS) * Math.PI * 2 + t * 0.08;
        // mostly upright, a little fan (AFK beams go straight up)
        const lean = 0.08 + 0.1 * Math.sin(t * 0.28 + i * 1.7);
        p.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean);
      });
    },
  };
}
