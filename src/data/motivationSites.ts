// Where the pieces of "Học xây phố" and "Thử thách tuần" stand in the town (docs/motivation.md): the sky lanterns over
// the square (one for each day of study lately, core/town/study lanternCount) and the statue of the week's challenge
// on the grass just south of the square (core/weekly). The stage draws them as projects (features/town/engine/
// extraDecor.ts, the models in features/town/motivation3d.ts). Coordinates are the town's tiles (./townWorld.ts).

import type { Tile } from './townWorld';
import { LANTERNS_MAX } from '../core/town/study';

/** The id of the n-th lantern (1 … LANTERNS_MAX). */
export const lanternId = (n: number): string => `study-lantern-${n}`;

/**
 * The lanterns' ground points: a loose ring round the fountain (38, 33), the first ones nearest. Each floats high over
 * its point (the model lifts it), so nothing on the ground is in the way and nothing is blocked.
 */
export const LANTERN_SPOTS: readonly Tile[] = Array.from({ length: LANTERNS_MAX }, (_, i) => {
  const a = i * 2.39996; // the golden angle: an even spread however many are lit
  const r = 1.6 + (i % 4) * 0.55;
  return { x: 38.5 + Math.cos(a) * r, y: 33.5 + Math.sin(a) * r * 0.8 };
});

/** The lanterns lit for `count` days of study. */
export function lanternIds(count: number): string[] {
  const n = Math.max(0, Math.min(LANTERNS_MAX, Math.floor(count)));
  return Array.from({ length: n }, (_, i) => lanternId(i + 1));
}

export type StatueTier = 'bronze' | 'silver' | 'gold';
export const STATUE_TIERS: readonly StatueTier[] = ['bronze', 'silver', 'gold'];
export const statueId = (tier: StatueTier): string => `week-statue-${tier}`;

/** The statue's tile: grass below the square's south edge, seen from the fountain. */
export const STATUE_TILE: Tile = { x: 36, y: 38 };
/** Its ground point (the tile's middle). */
export const STATUE_AT: Tile = { x: STATUE_TILE.x + 0.5, y: STATUE_TILE.y + 0.5 };
/** Half the pedestal's size round STATUE_AT: what blocks a walk (features/town/engine/sim.ts PROJECT_HALF). */
export const STATUE_HALF = { x: 0.24, y0: -0.24, y1: 0.24 } as const;
