// How far a point of water is from land, in tiles, over the whole sea the camera sees (seaLook.ts colours by it): the
// town's terrain paints its water with it, the backdrop its sea round the island, so the coast reads from the
// overview (shallow turquoise along it, deep blue far out) and the two meet without a seam. Built once per world.
//
// Near the shore (under two tiles) the rounded shore curve gives the exact distance (core/town/shore.ts, the same curve
// the land is drawn along); further out a coarse distance field over the tiles (a two-pass chamfer, one cell a tile)
// measured to the map's land and, on a world with a coast, to the mountains that rise out of the sea round it.

import type { TownWorld } from '../../../../data/townWorld';
import { groundOf } from './coords';
import { mountainHeight, RANGE_DEPTH, TOWN_RANGE } from './range';
import { seaShore, ShoreField, smoothShore } from './shore';

/** The sea's surface (terrain.ts WATER_LEVEL; kept here so the two modules do not import each other: tested equal). */
export const SEA_LEVEL = -0.1;
/** How far past the map the field reaches on a world with a coast (tiles); beyond it, the distance runs on straight. */
const PAD = 44;
/** Under this distance (tiles) the shore curve's exact distance is used (its own reach is two tiles). */
const FINE = 2;

export interface SeaDepth {
  /** The rounded shore of the map's water (terrain.ts draws along it). */
  shore: ShoreField;
  /** Tiles from a point of water to the nearest land (0 on land and at the waterline). */
  depthAt: (x: number, z: number) => number;
  /** The tile is water of a lake (a body that never reaches the map's near edges: not the sea, not the city's bay). */
  lakeAt: (tx: number, ty: number) => boolean;
}

const cache = new WeakMap<TownWorld, SeaDepth>();

/** The world's sea depth (made once per world, shared by the terrain and the backdrop). */
export function seaDepthOf(world: TownWorld): SeaDepth {
  let d = cache.get(world);
  if (!d) {
    d = buildSeaDepth(world);
    cache.set(world, d);
  }
  return d;
}

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function buildSeaDepth(world: TownWorld): SeaDepth {
  const S = world.size;
  const sea = seaShore(world);
  const shore = new ShoreField(smoothShore(sea.isWater, sea.size), sea.size);
  const coast = !!world.coast;
  const shape = world.range ?? TOWN_RANGE;
  const isWater = (x: number, y: number) => groundOf(world, x, y) === 'water';

  // ── the coarse field: one cell a tile, over the map and (with a coast) PAD tiles round it ──
  const O = coast ? -PAD : 0;
  const N = coast ? S + 2 * PAD : S;
  const field = new Float32Array(N * N);
  const BIG = 1e6;
  // the mountains are asked once per two by two tiles (a third of the field's cost otherwise; the range's coast far
  // from the island needs no finer)
  const range = new Map<number, boolean>();
  const rangeLand = (x: number, y: number): boolean => {
    const bx = Math.floor(x / 2);
    const by = Math.floor(y / 2);
    const k = (by + 1000) * 4096 + (bx + 1000);
    let v = range.get(k);
    if (v === undefined) range.set(k, (v = mountainHeight(bx * 2 + 1, by * 2 + 1, S, shape) > SEA_LEVEL));
    return v;
  };
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = O + i;
      const y = O + j;
      let land: boolean;
      if (x >= 0 && y >= 0 && x < S && y < S) land = !isWater(x, y);
      else if (!coast) land = true;
      // round the island: the mountains' slopes above the sea (the range falls into it RANGE_DEPTH out)
      // (only where the backdrop draws them: out to RANGE_DEPTH, and no further than 8 tiles past the near edges, where
      // the range's mesh ends and the sea goes on: a field that counted the range on there painted shallows on open sea)
      else land = (x < 0 || y < 0) && x >= -RANGE_DEPTH && y >= -RANGE_DEPTH && x < S + 8 && y < S + 8 && rangeLand(x, y);
      field[j * N + i] = land ? 0 : BIG;
    }
  }
  const D = Math.SQRT2;
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= N || j >= N ? BIG : field[j * N + i]);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      if (field[k] === 0) continue;
      field[k] = Math.min(field[k], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + D, at(i + 1, j - 1) + D);
    }
  }
  for (let j = N - 1; j >= 0; j--) {
    for (let i = N - 1; i >= 0; i--) {
      const k = j * N + i;
      if (field[k] === 0) continue;
      field[k] = Math.min(field[k], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + D, at(i - 1, j + 1) + D);
    }
  }
  /** The field at a point: bilinear between cell centres, measured to the land's edge (half a tile in from its centre). */
  const coarse = (x: number, z: number): number => {
    const fx = x - O - 0.5;
    const fz = z - O - 0.5;
    const cx = Math.max(0, Math.min(N - 1.0001, fx));
    const cz = Math.max(0, Math.min(N - 1.0001, fz));
    const i = Math.floor(cx);
    const j = Math.floor(cz);
    const u = cx - i;
    const v = cz - j;
    const f = (a: number, b: number) => Math.min(field[b * N + a], 400);
    const top = f(i, j) * (1 - u) + f(i + 1, j) * u;
    const bot = f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u;
    // (past the field's edge the distance runs on straight out)
    const out = Math.hypot(fx - cx, fz - cz);
    return Math.max(0, top * (1 - v) + bot * v - 0.5) + out;
  };

  const inMap = (x: number, z: number) => x >= 0 && z >= 0 && x <= S && z <= S;
  const depthAt = (x: number, z: number): number => {
    const far = coarse(x, z);
    // outside the map the shore curve does not reach (its loops close past the near edges): the field alone
    if (!inMap(x, z)) return far;
    const near = -shore.signed(x, z, FINE);
    if (near <= 0) return 0;
    // the exact distance near the shore, handing over to the field as it reaches its cap
    return near + Math.max(0, far - FINE) * smooth(1.2, FINE, near);
  };

  // ── the lakes: bodies of water tiles that never touch the map's near edges (the sea lies past those) ──
  const lake = new Uint8Array(S * S);
  const seen = new Uint8Array(S * S);
  for (let y0 = 0; y0 < S; y0++) {
    for (let x0 = 0; x0 < S; x0++) {
      if (seen[y0 * S + x0] || !isWater(x0, y0)) continue;
      const body: number[] = [];
      let edge = false;
      const stack = [y0 * S + x0];
      seen[y0 * S + x0] = 1;
      while (stack.length) {
        const k = stack.pop()!;
        body.push(k);
        const x = k % S;
        const y = (k - x) / S;
        if (x === S - 1 || y === S - 1) edge = true;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= S || ny >= S || seen[ny * S + nx] || !isWater(nx, ny)) continue;
          seen[ny * S + nx] = 1;
          stack.push(ny * S + nx);
        }
      }
      if (!edge) for (const k of body) lake[k] = 1;
    }
  }
  const lakeAt = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < S && ty < S && lake[ty * S + tx] === 1;

  return { shore, depthAt, lakeAt };
}
