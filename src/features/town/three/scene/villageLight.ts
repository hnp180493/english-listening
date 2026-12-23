// The village's light (2026-12-23). Westbay has had a colour grade since 2026-12-10 (gradeLook.ts); the village never
// got one. Here: a honey sun against a lavender shade by day, gold and violet at dusk, and a night that is blue and
// readable with warm pools under the lamps, instead of the day turned down. The light rig itself is in palette3d.ts.
// The grade is on at every level of "Đồ họa": the shaders do its sum either way, and the rig was tuned with it.

import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { Grade } from './gradeLook';
import type { Lift } from './nature';

const DAY: Grade = { sat: 0.97, contrast: 0.98, hi: { x: 0.02, y: -0.004, z: -0.004 }, lo: { x: 0.018, y: 0.009, z: 0.02 } };
const DUSK: Grade = { sat: 1.07, contrast: 1.03, hi: { x: 0.06, y: 0.014, z: -0.04 }, lo: { x: 0.034, y: -0.004, z: 0.058 } };
const NIGHT: Grade = { sat: 1.06, contrast: 0.98, hi: { x: 0.045, y: 0.02, z: -0.02 }, lo: { x: -0.004, y: 0.01, z: 0.048 } };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: Grade['hi'], b: Grade['hi'], t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t) });

/** The village's colour grade: `night` and `glow` (the gold of dawn and dusk) 0 … 1, less of it under `cloud`. */
export function villageGrade(night: number, glow: number, cloud: number): Grade {
  const step = (a: Grade, b: Grade, t: number): Grade => ({ sat: mix(a.sat, b.sat, t), contrast: mix(a.contrast, b.contrast, t), hi: mixV(a.hi, b.hi, t), lo: mixV(a.lo, b.lo, t) });
  const g = step(step(DAY, NIGHT, night), DUSK, Math.min(1, glow) * 0.9);
  const zero = { x: 0, y: 0, z: 0 };
  return { ...g, sat: g.sat * (1 - 0.1 * cloud), hi: mixV(g.hi, zero, cloud * 0.5), lo: mixV(g.lo, zero, cloud * 0.4) };
}

/** A pool of light on the ground under every lamp of the village (Westbay has its own: avenues3d.ts buildLampPools). */
export function lampPools(lamps: readonly { x: number; z: number; k: number }[], lift: Lift): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  for (const l of lamps) {
    const R = 1.75 * Math.sqrt(l.k);
    // (four quads to a pool, so it lies on a slope too)
    const N = 2;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++)
        for (const [a, b] of [
          [0, 0],
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 1],
          [1, 0],
        ]) {
          const u = (i + a) / N;
          const v = (j + b) / N;
          const x = l.x + (u - 0.5) * 2 * R;
          const z = l.z + (v - 0.5) * 2 * R;
          pos.push(x, lift(x, z) + 0.03, z);
          uv.push(u, v);
        }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}
