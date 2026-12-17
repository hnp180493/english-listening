// Where the resident stands beside the player for a text scene held on the spot (engine3d meet): on open ground, one of
// a few places a step away, and, when it can be helped, not behind a tall post. The default view looks from +x +y, so a
// thin post a step towards the camera cuts the person behind it in half (2026-12-17: Sam at the bus stop's own sign
// post, Tom at the notice board's own leg; the break-up scenes and every other scene held at those two places).

import { collidersIn, walkable } from '../../../core/town/map';
import type { TownWorld } from '../../../data/townWorld';

export interface Pt2 {
  x: number;
  y: number;
}

/** The places beside the player, nearest the old order first (the first that is open and not hidden wins). */
export const MEET_SIDES: readonly Pt2[] = [
  { x: 0.75, y: -0.75 },
  { x: -0.75, y: 0.75 },
  { x: 1.06, y: 0 },
  { x: 0, y: -1.06 },
  { x: -1.06, y: 0 },
  { x: 0, y: 1.06 },
];

const TOWARD_CAMERA = Math.SQRT1_2;
/** A post this close (plus its own radius) to the line from a body to the camera hides it. */
const HIDE_RADIUS = 0.22;
/** Whether a thin post (a lamp, a flagpole, the notice board's own legs, a trunk) stands between the camera of the default view and a body at `c`. */
export function hiddenFromCamera(world: TownWorld, c: Pt2): boolean {
  return collidersIn(world).some((k) => {
    if (k.kind !== 'circle' || k.r > 0.2) return false;
    const dx = k.x - c.x;
    const dy = k.y - c.y;
    // along the way to the camera (not behind them), and across it
    const along = (dx + dy) * TOWARD_CAMERA;
    const across = Math.abs(dx - dy) * TOWARD_CAMERA;
    return along > 0.1 && along < 3 && across < HIDE_RADIUS + k.r;
  });
}

/** The resident's spot beside the player at `p`; null when none is open. */
export function meetSpot(world: TownWorld, p: Pt2): Pt2 | null {
  const open = MEET_SIDES.map((d) => ({ x: p.x + d.x, y: p.y + d.y })).filter((c) => walkable({ x: Math.floor(c.x), y: Math.floor(c.y) }, world));
  return open.find((c) => !hiddenFromCamera(world, c)) ?? open[0] ?? null;
}
