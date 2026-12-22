// Where those who join a talk stand (engine3d joinTalk): round the host, on the side away from the player, close enough to
// be one group. Pure, tested over many spots of the town with the sim walking them there (joinSpots.test.ts).

import { walkable } from '../../../core/town/map';
import type { TownWorld } from '../../../data/townWorld';
import { bodyFits, PLAYER_RADIUS } from './sim';

type Pt = { x: number; y: number };

/** [along the line player → host, to its side], nearest first (at the avatars' size, about TALK_GAP apart). */
const TRIES: readonly (readonly [number, number])[] = [[0.55, 0], [0.3, 0.5], [0.3, -0.5], [-0.1, 0.6], [-0.1, -0.6], [1.1, 0], [0.75, 0.65], [0.75, -0.65], [1.9, 0], [1.3, 1.2], [1.3, -1.2]];

/** Up to `n` spots by `host`, and where each walks in from (further off the same way), or null where there is no room. */
export function joinSpots(world: TownWorld, player: Pt, host: Pt, n: number): { spots: Pt[]; from: (Pt | null)[] } {
  const d = Math.hypot(host.x - player.x, host.y - player.y) || 1;
  const ax = (host.x - player.x) / d;
  const ay = (host.y - player.y) / d;
  const fits = (c: Pt) => walkable({ x: Math.floor(c.x), y: Math.floor(c.y) }, world) && bodyFits(c.x, c.y, PLAYER_RADIUS, world) && Math.hypot(c.x - player.x, c.y - player.y) > 0.45;
  const spots: Pt[] = [];
  for (const [along, side] of TRIES) {
    if (spots.length >= n) break;
    const c = { x: host.x + ax * along - ay * side, y: host.y + ay * along + ax * side };
    if (fits(c) && spots.every((s) => Math.hypot(s.x - c.x, s.y - c.y) > 0.45) && Math.hypot(c.x - host.x, c.y - host.y) > 0.45) spots.push(c);
  }
  const from = spots.map((s) => {
    for (const k of [4, 2.5]) {
      const c = { x: s.x + ax * k, y: s.y + ay * k };
      if (fits(c)) return c;
    }
    return null;
  });
  return { spots, from };
}
