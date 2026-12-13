// The trees and street lamps along Westbay's main avenues (owner, 2026-12-11, next to AFK City: streets with "no street
// trees or lamp rows"). Where they stand is worked out here from the world, without three.js: along each avenue
// (TownWorld.avenues) on the sidewalk of every side that has land beside it, a small tree every third tile (the two
// sides staggered) and a lamp every sixth, alternating sides, its arm over the street. None within two tiles of a
// cross street, none by a door, a thing somebody uses or anything drawn on that tile already. Pure and tested; the trees
// go through nature.ts buildTrees (the "Đồ họa" tree share thins them), the lamps through avenues3d.ts. Each also stops
// a body (colliders.ts avenueColliders: a small circle, on the sidewalk's edge, never across a way).

import type { Avenue, TownWorld } from '../../data/townWorld';
import { hash2 } from './hash2';

/** How far in from the street's edge a pole or trunk stands: on the sidewalk (streetPaint.ts SIDEWALK = 0.2 wide). */
export const SIDEWALK_MID = 0.1;
/** A street tree's spacing along the avenue (tiles), and a lamp's. */
export const TREE_EVERY = 3;
export const LAMP_EVERY = 6;
/** How far a street lamp's arm reaches out over the street (tiles), how high its head hangs. */
export const AVENUE_ARM = 0.38;
export const AVENUE_LAMP_H = 1.42;

export interface AvenueTree {
  x: number;
  z: number;
  kind: 'round' | 'blossom' | 'pine';
  scale: number;
  seed: number;
}

export interface AvenueLamp {
  x: number;
  z: number;
  /** The way the arm reaches (a unit step on the grid), over the street. */
  dx: number;
  dz: number;
  /** Where its light comes from. */
  light: { x: number; y: number; z: number };
}

export interface AvenueSpots {
  trees: AvenueTree[];
  lamps: AvenueLamp[];
}

const cache = new WeakMap<TownWorld, AvenueSpots>();

/** The tiles somebody uses or the map already draws something on, as y * size + x. */
function busyTiles(world: TownWorld): Set<number> {
  const S = world.size;
  const out = new Set<number>();
  const add = (t: { x: number; y: number }) => out.add(Math.floor(t.y) * S + Math.floor(t.x));
  for (const p of world.places) {
    add(p.door);
    add(p.spot);
  }
  for (const p of world.props) p.tiles.forEach(add);
  for (const spots of Object.values(world.decorations)) for (const s of spots) add(s);
  for (const a of Object.values(world.activities ?? {})) add(a.stand);
  for (const f of world.furniture ?? []) add(f);
  for (const v of world.vehicles ?? []) add(v.at);
  return out;
}

export function avenueSpots(world: TownWorld): AvenueSpots {
  const kept = cache.get(world);
  if (kept) return kept;
  const out: AvenueSpots = { trees: [], lamps: [] };
  cache.set(world, out);
  const S = world.size;
  const busy = busyTiles(world);
  const ch = (x: number, y: number): string => (x < 0 || y < 0 || x >= S || y >= S ? ' ' : (world.rows[y]?.[x] ?? ' '));
  const isLand = (c: string) => c === '.' || c === 'T' || c === 't';
  let n = 0;
  for (const av of world.avenues ?? []) {
    const x = av.axis === 'x';
    // tile (i, k): i along the avenue, k across it (k = 0, 1 the street's rows; -1 and 2 the land beside it)
    const tile = (i: number, k: number) => (x ? { x: i, y: av.at + k } : { x: av.at + k, y: i });
    const at = (i: number, k: number) => {
      const t = tile(i, k);
      return ch(t.x, t.y);
    };
    const isBusy = (i: number, k: number) => {
      const t = tile(i, k);
      return busy.has(t.y * S + t.x);
    };
    for (let i = av.from; i <= av.to; i++) {
      for (const side of [0, 1] as const) {
        const land = side === 0 ? -1 : 2;
        const edge = side === 0 ? 0 : 1;
        // the street under it, land beside it, no cross street or square within two tiles, nothing of the map's in the way
        let ok = at(i, edge) === '=';
        for (let d = -2; d <= 2 && ok; d++) {
          if (!isLand(at(i + d, land)) || at(i + d, edge) !== '=') ok = false;
          if (Math.abs(d) <= 1 && (isBusy(i + d, land) || isBusy(i + d, edge))) ok = false;
        }
        if (!ok) continue;
        const j = i - av.from;
        const across = side === 0 ? av.at + SIDEWALK_MID : av.at + 2 - SIDEWALK_MID;
        const along = i + 0.5;
        const toward = side === 0 ? 1 : -1; // from the sidewalk out over the street
        if (j % TREE_EVERY === (side === 0 ? 0 : 1)) {
          const h = hash2(i, av.at, 77 + side);
          const jitter = (hash2(i, av.at, 78 + side) - 0.5) * 0.3;
          const kind: AvenueTree['kind'] = h < 0.55 ? 'round' : h < 0.82 ? 'blossom' : 'pine';
          out.trees.push({ x: x ? along + jitter : across, z: x ? across : along + jitter, kind, scale: (kind === 'pine' ? 0.55 : kind === 'round' ? 0.5 : 0.42) + hash2(i, av.at, 79) * 0.12, seed: hash2(n++, av.at, 80) });
        }
        if (j % LAMP_EVERY === (side === 0 ? 1 : 5)) {
          const px = x ? along : across;
          const pz = x ? across : along;
          const dx = x ? 0 : toward;
          const dz = x ? toward : 0;
          out.lamps.push({ x: px, z: pz, dx, dz, light: { x: px + dx * AVENUE_ARM, y: AVENUE_LAMP_H - 0.1, z: pz + dz * AVENUE_ARM } });
        }
      }
    }
  }
  return out;
}

export type { Avenue };
