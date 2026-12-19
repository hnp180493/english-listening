// Fields round Westbay's far side (owner's day references, 2026-12-18: a city on a coast with farmland round its edge):
// past the far city's fringe the flat ground is a patchwork of plots, wheat, young green, deep green, ploughed earth,
// mustard, each its own colour, tilted a little off the street grid and offset row by row, so it reads as fields and
// not as a chequer. Painted into the far ground's vertex colour (backdrop.ts): no mesh, no draw call. Pure.

import { hash2 } from './coords';
import { FAR_FRINGE } from './farCity';

/** The plots' colours (sRGB), in the order a hash picks them. */
export const FIELD_COLOURS = ['#cdb65a', '#a3c25c', '#6f9b4a', '#8d6b47', '#d9c46c', '#86ad5c', '#b7a15a'] as const;
/** A plot's size along and across the furrows, tiles. */
export const PLOT_W = 10;
export const PLOT_D = 6.5;
/** The tilt off the grid, radians. */
export const FIELD_TILT = 0.32;

/**
 * Which plot (x, z) is in and how much of it shows: `colour` an index into FIELD_COLOURS, `k` 0 … 1 (none on the far
 * city's side of its fringe, rising over a few tiles past it, a little less along a plot's edge, where a hedge or a
 * track runs). `d` is how far out from the island the point is (backdrop.ts: max(-x, -z)).
 */
export function fieldAt(x: number, z: number, d: number): { colour: number; k: number } {
  const from = FAR_FRINGE + 3;
  if (d <= from) return { colour: 0, k: 0 };
  const c = Math.cos(FIELD_TILT), s = Math.sin(FIELD_TILT);
  const u = x * c + z * s, v = -x * s + z * c;
  const row = Math.floor(v / PLOT_D);
  const uu = u / PLOT_W + hash2(row, 3, 77) * 0.9;
  const col = Math.floor(uu);
  const colour = Math.floor(hash2(col, row, 79) * FIELD_COLOURS.length) % FIELD_COLOURS.length;
  const fu = uu - col, fv = v / PLOT_D - row;
  const edge = Math.min(fu, 1 - fu, fv, 1 - fv);
  const ramp = Math.min(1, (d - from) / 6);
  return { colour, k: ramp * (edge < 0.06 ? 0.45 : 0.85) };
}
