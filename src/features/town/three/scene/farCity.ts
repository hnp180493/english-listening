// The far city (owner, 2026-12-11, next to AFK City: Westbay "walled in by mountains, like a valley town"): outside the
// playable map on its north and west sides the city goes on, block after block, out to the haze. Where the blocks stand
// is worked out here, without three.js (the geometry is farCity3d.ts): a grid of cells six tiles on a side with a street
// between them, one or two buildings to a cell, tall near the island (its towers' neighbours) and lower with the
// distance, none across a road that runs out through a pass (the bus road), none past where the island's own land ends
// or where the far ground begins to rise into hills. Nothing here is walked on or picked: seen only.

import type { TownWorld } from '../../../../data/townWorld';
import { hash2 } from './coords';
import { heroKeep } from './landmarks';
import { CITY_HILLS_FROM, mountainHeight, smooth } from './range';

/** How far out the far city goes (tiles from the island's far sides): a thin fringe of low houses, then the mountains. */
export const FAR_FRINGE = 28;

/** A cell's side, the street between cells (tiles) and the gap between the island's edge and the first cell. */
export const CELL = 6;
export const STREET = 1.7;
export const EDGE_GAP = 2;

export interface FarBlock {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Its height (tiles). */
  h: number;
  /** Its look, 0 … 3 (the wall colour). */
  v: number;
  seed: number;
  /** How far out from the island's nearest far edge it stands (tiles). */
  d: number;
}

/** A tall building's chance, by the distance (tiles): the centre of the far city is not a wall of identical boxes. */
function heightAt(d: number, r1: number, r2: number): number {
  // (2026-12-11, "nhà cao tầng nhiều nhìn rối quá": low and even, the far city a quiet backdrop; a rare tall one)
  const near = 5 - 2.5 * smooth(0, CITY_HILLS_FROM, d);
  const spike = r2 < 0.04 ? 1.6 : 1;
  return Math.max(2.4, Math.min(8, near * (0.5 + 0.9 * r1) * spike));
}

/** A cell (by its corner, a multiple of CELL) that stays open ground: a park, not a block (a third of them). */
export const farCellOpen = (cx: number, cz: number): boolean => hash2(cx, cz, 311) < 0.32;

/** How green the far ground is at a point (0 … 1): the middle of an open cell, fading to the street round it. */
export function farLawn(x: number, z: number): number {
  const cx = Math.floor(x / CELL) * CELL;
  const cz = Math.floor(z / CELL) * CELL;
  if (!farCellOpen(cx, cz)) return 0;
  const edge = Math.min(x - cx, cx + CELL - x, z - cz, cz + CELL - z);
  return smooth(STREET / 2 + 0.1, STREET / 2 + 1.4, edge);
}

const cache = new WeakMap<TownWorld, FarBlock[]>();

/** Every block of the far city (all the way out to CITY_REACH; the scene shows as far as the graphics level allows). Empty for a world with no city range. */
export function farCityBlocks(world: TownWorld): FarBlock[] {
  const kept = cache.get(world);
  if (kept) return kept;
  const out: FarBlock[] = [];
  cache.set(world, out);
  const shape = world.range;
  if (!shape?.city) return out;
  const S = world.size;
  const roads = [...shape.north.map((at) => ({ axis: 'x' as const, at })), ...shape.west.map((at) => ({ axis: 'z' as const, at }))];
  // a road's corridor: the pass's two tiles and a margin of grass-green ground either side of them
  const keep = heroKeep();
  const onRoad = (x0: number, z0: number, x1: number, z1: number): boolean =>
    keep.some((k) => x1 > k.x0 && x0 < k.x1 && z1 > k.z0 && z0 < k.z1) ||
    roads.some((r) => (r.axis === 'x' ? z0 < 0 && x1 > r.at - 1.7 && x0 < r.at + 1.7 : x0 < 0 && z1 > r.at - 1.7 && z0 < r.at + 1.7));
  const lo = -Math.ceil((FAR_FRINGE + CELL) / CELL) * CELL;
  const hi = Math.ceil((S + 2) / CELL) * CELL;
  for (let cz = lo; cz < hi; cz += CELL) {
    for (let cx = lo; cx < hi; cx += CELL) {
      const x1 = cx + CELL;
      const z1 = cz + CELL;
      // outside the island by the gap, on the north side (z < 0) or the west (x < 0)
      const north = z1 <= -EDGE_GAP;
      const west = x1 <= -EDGE_GAP;
      if (!north && !west) continue;
      const mx = cx + CELL / 2;
      const mz = cz + CELL / 2;
      // beside the island's land only (past it lies the bay) and not on the rising hills
      if (west && !north && (mz < 0 || mz > shape.city.west - CELL / 2)) continue;
      if (north && !west && (mx < 0 || mx > shape.city.north - CELL / 2)) continue;
      const d = Math.max(-mx, -mz);
      if (d > FAR_FRINGE) continue;
      if ([[cx, cz], [x1, cz], [cx, z1], [x1, z1], [mx, mz]].some(([px, pz]) => mountainHeight(px, pz, S, shape) > 0.45)) continue;
      // (a third of the cells stay open: fields and parkland between the districts)
      if (farCellOpen(cx, cz)) continue;
      const r1 = hash2(cx, cz, 302);
      const r2 = hash2(cx, cz, 303);
      const v = Math.floor(hash2(cx, cz, 304) * 4);
      // a cell: whole, or two halves along x or z (their street is the cell's own)
      const a = { x0: cx + STREET / 2, z0: cz + STREET / 2, x1: x1 - STREET / 2, z1: z1 - STREET / 2 };
      const split = hash2(cx, cz, 305);
      const parts: { x0: number; z0: number; x1: number; z1: number }[] = [];
      if (split < 0.45) parts.push(a);
      else if (split < 0.72) {
        const m = (a.x0 + a.x1) / 2 + (hash2(cx, cz, 306) - 0.5) * 1.2;
        parts.push({ ...a, x1: m }, { ...a, x0: m });
      } else {
        const m = (a.z0 + a.z1) / 2 + (hash2(cx, cz, 307) - 0.5) * 1.2;
        parts.push({ ...a, z1: m }, { ...a, z0: m });
      }
      parts.forEach((p, i) => {
        if (onRoad(p.x0, p.z0, p.x1, p.z1)) return;
        const rr1 = i === 0 ? r1 : hash2(cx, cz, 308);
        const rr2 = i === 0 ? r2 : hash2(cx, cz, 309);
        out.push({ ...p, h: heightAt(d, rr1, rr2), v: i === 0 ? v : (v + 1) % 4, seed: hash2(cx + i, cz, 310), d });
      });
    }
  }
  return out;
}
