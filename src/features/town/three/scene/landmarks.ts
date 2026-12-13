// Westbay's hero buildings (owner, 2026-12-11, next to AFK City: "nothing stands out"): distinct silhouettes on the
// city's sightlines, each far taller or bigger than anything else, seen only (they stand outside the playable map or
// out over the bay, so nobody walks into them and nothing needs a collider): the Needle, a stepped supertall at the
// north-west corner; the Arena, an oval stadium under a glass dome on the north side; the Pillar, a TV and observation
// tower on the west side; the Bay Bridge, a cable-stayed bridge going out over the bay to the south.
// (Twist was removed 2026-12-11: it sat stuck to the Arena.)
// This file is the numbers (positions, sizes), pure and tested; landmarks3d.ts makes the shapes.
// (The big wheel and the statue island, which Westbay already had, stand where they did.)

import { FLOOR } from './towerShapes';

export interface Needle {
  kind: 'needle';
  /** Its middle (tiles on the grid, outside the map's north-west corner). */
  x: number;
  z: number;
  /** Tiers from the ground up: half the side, and the height of its top. */
  tiers: readonly { half: number; top: number }[];
  /** The spire's top. */
  spire: number;
}
export interface Arena {
  kind: 'arena';
  x: number;
  z: number;
  /** The bowl's radius along x, and its squash along z (a oval). */
  r: number;
  squash: number;
  /** The dome's top. */
  top: number;
}
export interface Twist {
  kind: 'twist';
  x: number;
  z: number;
  /** Half the footprint at the base. */
  half: number;
  /** The roof of the turning shaft. */
  top: number;
  /** How far the floors turn from base to top (radians). */
  turn: number;
}
export interface Pillar {
  kind: 'pillar';
  x: number;
  z: number;
  /** The pod's height and the antenna's top. */
  pod: number;
  top: number;
}
export interface Bridge {
  kind: 'bridge';
  /** Along z (out over the bay, southwards) at this x, from z0 to z1. */
  x: number;
  z0: number;
  z1: number;
  /** The deck's height over the sea, the width, and each pylon's z and height over the deck. */
  deck: number;
  width: number;
  pylons: readonly number[];
  pylonH: number;
}
export type Hero = Needle | Arena | Twist | Pillar | Bridge;

export const HEROES: readonly Hero[] = [
  // crown half ≥ 2.2: a thinner tip reads as "nhà tăm que" from cinema (owner 2026-12-11)
  { kind: 'needle', x: -13, z: -13, tiers: [{ half: 4.4, top: 9 }, { half: 3.4, top: 25 }, { half: 2.6, top: 41 }, { half: 2.2, top: 52 }], spire: 66 },
  { kind: 'arena', x: 38, z: -24, r: 15, squash: 0.8, top: 12.5 },
  // Twist removed (owner 2026-12-11): sat on top of the Arena — "nhà cao tầng dính vào cái nhà tròn"
  // keep box a bit wider for the fat shaft (was reading as a matchstick from cinema)
  { kind: 'pillar', x: -10, z: 46, pod: 41, top: 62 },
  { kind: 'bridge', x: 24, z0: 61.2, z1: 150, deck: 2.4, width: 3.2, pylons: [88, 120], pylonH: 17 },
];

/** The tallest tower the city had before the heroes (a 34-storey one, towers.ts FLOOR a storey). */
export const TALLEST_TOWER = 34 * FLOOR;

/** How high a hero stands (tiles). */
export function heroTop(h: Hero): number {
  return h.kind === 'needle' ? h.spire : h.kind === 'arena' || h.kind === 'twist' ? h.top : h.kind === 'pillar' ? h.top : h.deck + h.pylonH;
}

/** The ground a hero covers outside the map (the far city leaves it clear), as boxes with a margin of 2 tiles; the bridge stands over the water. */
export function heroKeep(): { x0: number; z0: number; x1: number; z1: number }[] {
  const out: { x0: number; z0: number; x1: number; z1: number }[] = [];
  for (const h of HEROES) {
    if (h.kind === 'needle') out.push({ x0: h.x - h.tiers[0].half - 2, z0: h.z - h.tiers[0].half - 2, x1: h.x + h.tiers[0].half + 2, z1: h.z + h.tiers[0].half + 2 });
    else if (h.kind === 'arena') out.push({ x0: h.x - h.r - 2, z0: h.z - h.r * h.squash - 2, x1: h.x + h.r + 2, z1: h.z + h.r * h.squash + 2 });
    else if (h.kind === 'twist') out.push({ x0: h.x - h.half - 2, z0: h.z - h.half - 2, x1: h.x + h.half + 2, z1: h.z + h.half + 2 });
    else if (h.kind === 'pillar') out.push({ x0: h.x - 7, z0: h.z - 7, x1: h.x + 7, z1: h.z + 7 });
  }
  return out;
}

/** Where the heroes' lights are (a soft halo each at night, Vừa and up): the beacons, the pod's ring, the arena's ring and masts, the pylons' tops, a few of the bridge's lamps. */
export function heroLights(): { x: number; y: number; z: number; size: number }[] {
  const out: { x: number; y: number; z: number; size: number }[] = [];
  for (const h of HEROES) {
    if (h.kind === 'needle') {
      out.push({ x: h.x, y: h.spire, z: h.z, size: 5 });
      for (const t of h.tiers) out.push({ x: h.x, y: t.top, z: h.z, size: 3.5 });
    } else if (h.kind === 'arena') {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        out.push({ x: h.x + Math.cos(a) * h.r, y: 6.2, z: h.z + Math.sin(a) * h.r * h.squash, size: 5 });
      }
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) out.push({ x: h.x + sx * h.r * 0.78, y: 10.2, z: h.z + sz * h.r * h.squash * 0.9, size: 5 });
    } else if (h.kind === 'twist') {
      out.push({ x: h.x, y: h.top, z: h.z, size: 6 });
      for (let i = 1; i <= 4; i++) out.push({ x: h.x, y: (h.top * i) / 5, z: h.z, size: 3.5 });
    } else if (h.kind === 'pillar') {
      out.push({ x: h.x, y: h.pod + 0.8, z: h.z, size: 8 }, { x: h.x, y: h.top, z: h.z, size: 4 });
    } else {
      for (const pz of h.pylons) out.push({ x: h.x, y: h.deck + h.pylonH + 0.3, z: pz, size: 6 });
      for (let z = h.z0 + 12; z < h.z1; z += 18) out.push({ x: h.x, y: h.deck + 1.2, z, size: 3 });
    }
  }
  return out;
}
