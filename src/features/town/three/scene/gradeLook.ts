// The colour grade of the 3D town (owner, 2026-12-10: "xem afkcity.com … làm Westbay đẹp như vậy"): a few numbers per
// hour that the shaders apply to every lit pixel after the tone mapping (weather3d.ts GRADE): a touch less saturated
// and more contrasty by day, rich and warm at golden hour (orange in the lights, violet in the shade), cool and blue
// at night. Pure: tested in gradeLook.test.ts. Nothing here costs a draw call: the same shaders, three uniforms.

import type { Vec3 } from '../../../../core/town/sunPath';

export interface Grade {
  /** 1 = the colours as drawn, below it greyer. */
  sat: number;
  /** 1 = as drawn; above it the darks darker and the lights lighter, round mid grey. */
  contrast: number;
  /** Added to the light parts / the dark parts (display colour, 0 … 1 each, may be negative). */
  hi: Vec3;
  lo: Vec3;
}

const v = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
const mixV = (a: Vec3, b: Vec3, t: number): Vec3 => v(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// day: keep grass/sea colour (sat 0.8 washed Westbay into muddy olive — owner 2026-12-11 "xấu vãi")
const DAY: Grade = { sat: 0.98, contrast: 1.02, hi: v(0.012, 0.01, -0.006), lo: v(0.004, 0.01, 0.012) };
// AFK evening (owner 2026-12-11 night skyline shot): orange lights, violet shade, richer sat
const DUSK: Grade = { sat: 1.14, contrast: 1.16, hi: v(0.09, 0.028, -0.045), lo: v(0.035, -0.018, 0.075) };
// deep night: amber windows on near-black; a hair of violet in the lows (AFK moon sky), not a purple wash
const NIGHT: Grade = { sat: 0.88, contrast: 1.16, hi: v(0.055, 0.03, -0.018), lo: v(-0.022, -0.028, 0.02) };

/** The grade for the night amount (0 day … 1 night), the gold of dawn and dusk (0 … 1) and how overcast it is (0 … 1). */
export function gradeNow(night: number, glow: number, cloud: number): Grade {
  const n = clamp01(night);
  const g = clamp01(glow);
  const c = clamp01(cloud);
  const base: Grade = { sat: mix(DAY.sat, NIGHT.sat, n), contrast: mix(DAY.contrast, NIGHT.contrast, n), hi: mixV(DAY.hi, NIGHT.hi, n), lo: mixV(DAY.lo, NIGHT.lo, n) };
  const k = g * 0.9;
  return {
    // under cloud the colours go greyer and the tints weaker
    sat: mix(base.sat, DUSK.sat, k) * (1 - 0.16 * c),
    contrast: mix(base.contrast, DUSK.contrast, k),
    hi: mixV(mixV(base.hi, DUSK.hi, k), v(0, 0, 0), c * 0.5),
    lo: mixV(mixV(base.lo, DUSK.lo, k), v(0, 0, 0), c * 0.5),
  };
}
