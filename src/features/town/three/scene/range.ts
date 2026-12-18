// The mountains round the island's far sides (docs/town.md §7 "The coast and the mountains"): their height at any
// point of the tile grid outside the island, shared by the 3D backdrop (three/scene/backdrop.ts) and the map
// (map/drawMap.ts). Pure: no three.js here, so the map does not load it.

import { valueNoise } from './coords';

/** How far the mountains reach out from the island's far sides (tiles). */
export const RANGE_DEPTH = 32;
/** The falls: where they come over the cliff (tiles out from the west side) and along which row they fall. */
export const FALLS_Z = 41;
export const FALLS_TOP = 5.2;
export const FALLS_OUT = 5;

/** The ravine's floor below the falls: under the town's water (terrain.ts POND_BED − 0.1). */
const BASIN = -0.44;

export const smooth = (a: number, b: number, t: number) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/**
 * How a world's range is cut (TownWorld.range): where its passes are (the tile along the north side, x, and along the
 * west side, z), whether the falls come down its west side, and whether a road runs on through each pass (then the
 * pass is a level cutting right through the range: the way a bus leaves by).
 */
export interface RangeShape {
  north: readonly number[];
  west: readonly number[];
  falls: boolean;
  roads: boolean;
  /**
   * A city's far sides (Westbay; owner, 2026-12-11: "bị núi bao quanh như thung lũng"): flat ground the far city stands on
   * (farCity.ts) out to CITY_REACH, with only low hills at the horizon, and level roads on through the passes. `north` and
   * `west` say how far along each side the island's land runs (x along the north side, z along the west): the ground
   * past it runs down into the sea.
   */
  city?: { north: number; west: number };
  /** A city's railway: where along its west side the line runs out (rail.ts). */
  rail?: number;
}

/** How far a city's flat ground runs out from the island's far sides (tiles), and where the hills at its horizon start to rise. */
export const CITY_REACH = 112;
// farther out so cinema doesn't feel boxed in a valley (owner 2026-12-11 vs AFK coastal plain)
export const CITY_HILLS_FROM = 38;
/** Where a city's mountains give way to the sea again, and where the road out stops (tiles from the far sides). */
export const CITY_SEA_FROM = 92;
export const CITY_ROAD_END = 88;

/** The town's: the passes the farm lane (north, x 53) and the shore walk (west, z 32) leave the map by, and the falls. */
export const TOWN_RANGE: RangeShape = { north: [53.5], west: [32.5], falls: true, roads: false };

/**
 * Westbay's railway (rail.ts; owner's references, 2026-12-18): it runs out west at z = range.rail across the level
 * fields, through a cutting in the horizon hills with the same floor as the fields, into a tunnel whose mouth is this
 * far out; past it the hill stands over the line.
 */
export const RAIL_PORTAL = 50;

/** A road through a pass climbs this much a tile, from the map's edge (a gentle hill road). */
export const ROAD_CLIMB = 0.045;
/**
 * The range's ground never lies lower than this near the island (tile edges): at 0 it lay in the same plane as the
 * island's grass and a hair over its rim, and the two flickered along the edge (owner, 2026-11-26: "sao rìa của map nó
 * cứ giật giật miết vậy?"). A road through a pass starts at it.
 */
export const EDGE_LIFT = 0.04;
/** Half the width of the level floor of a road's cutting, and where its banks have risen back to the mountain. */
export const CUT_FLOOR = 1.5;
export const CUT_BANK = 5;

/** Ridged noise in [0, 1]: sharp crests (the peaks and ridges of a range). */
function ridged(x: number, z: number, seed: number): number {
  let sum = 0;
  let amp = 0.55;
  let f = 1;
  for (let o = 0; o < 4; o++) {
    const n = 1 - Math.abs(valueNoise(x * f, z * f, seed + o) * 2 - 1);
    sum += n * n * amp;
    f *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

/** A city's far ground: level (the far city stands on it), low hills at the horizon, down into the sea past the near ends, a level road through each pass. */
function cityGround(x: number, z: number, d: number, u: number, size: number, shape: RangeShape): number {
  const city = shape.city!;
  // (the corner, past both sides, has no end: the far city goes on round it)
  const end = x < 0 && z < 0 ? 1 : 1 - smooth((x < 0 ? city.west : city.north) - 2, (x < 0 ? city.west : city.north) + 10, x < 0 ? z : x);
  // (owner, 2026-12-11, "xây làm đéo gì một đống nhà vô hồn? đéo tới đc đây thì thà làm núi/biển": past a thin fringe of the
  // city nobody can walk to there are mountains, pine-clad, then the sea; no more towers out to the haze)
  const rise = smooth(CITY_HILLS_FROM, CITY_HILLS_FROM + 28, d);
  // low horizon hills — not a pine wall swallowing the skyline
  let h = EDGE_LIFT + rise * (2.2 + ridged(x * 0.045, z * 0.045, 41) * 8) * end * (1 - 0.7 * smooth(CITY_SEA_FROM - 24, CITY_SEA_FROM, d));
  h -= smooth(CITY_SEA_FROM, CITY_REACH - 4, d) * 3;
  // the coast at the near ends: the ground runs down into the sea
  h -= (1 - end) * smooth(2, 12, d) * 0.6;
  if (shape.rail !== undefined && x < 0 && z >= 0) {
    const k = (1 - smooth(CUT_FLOOR, CUT_BANK, Math.abs(z - shape.rail))) * (1 - smooth(RAIL_PORTAL, RAIL_PORTAL + 1.9, d));
    if (k > 0) h = h * (1 - k) + Math.min(h, EDGE_LIFT) * k;
  }
  if (shape.roads) {
    const cut = (along: number, at: number) => {
      const k = 1 - smooth(CUT_FLOOR, CUT_BANK, Math.abs(along - at));
      if (k > 0) h = h * (1 - k) + Math.min(h, EDGE_LIFT) * k;
    };
    if (z < 0 && x >= 0) for (const at of shape.north) cut(x, at);
    if (x < 0 && z >= 0) for (const at of shape.west) cut(z, at);
  }
  return d < 4 && u >= -1 && u <= size ? Math.max(h, EDGE_LIFT * (1 - smooth(2, 4, d))) : h;
}

/**
 * The mountains' height (tile edges) at a point of the grid outside the island: 0 at the island's far edges, up
 * through foothills to peaks of about 9 to 17 some 10 to 22 tiles out, down into the sea beyond; lower towards the
 * near ends (they fall to the coast), two passes, the cliff and ravine of the falls.
 */
export function mountainHeight(x: number, z: number, size: number, shape: RangeShape = TOWN_RANGE): number {
  if (x >= 0 && z >= 0) return 0;
  const d = Math.max(-x, -z);
  const u = x < 0 && z < 0 ? Math.min(-x, -z) : x < 0 ? z : x;
  if (shape.city) return cityGround(x, z, d, u, size, shape);
  // the range: up over the first 11 tiles, high till 22, down into the sea by 31
  const rise = smooth(0.6, 11, d);
  const fall = 1 - smooth(21, RANGE_DEPTH - 1, d);
  // lower and broken up towards the near ends, where the range comes down to the coast
  const end = 1 - smooth(size - 18, size + 6, u);
  const peaks = 3.2 + ridged(x * 0.062, z * 0.062, 41) * 15.5 + valueNoise(x * 0.21, z * 0.21, 43) * 1.4;
  let h = peaks * rise * fall * (0.25 + 0.75 * end) - (1 - fall) * 2.5 - (1 - end) * smooth(4, 20, d) * 3;
  // foothills: gentle bumps close to the island
  h += (valueNoise(x * 0.35, z * 0.35, 44) - 0.45) * 1.2 * smooth(0.5, 4, d) * (1 - smooth(6, 12, d));
  // the passes: a dip in the range, or (a road) a level cutting right through it, climbing gently from the map's edge
  const pass = (along: number, at: number) => Math.exp(-((along - at) ** 2) / 22) * (1 - smooth(10, 20, d));
  const cut = (along: number, at: number) => {
    const k = 1 - smooth(CUT_FLOOR, CUT_BANK, Math.abs(along - at));
    if (k > 0) h = h * (1 - k) + Math.min(h, EDGE_LIFT + d * ROAD_CLIMB) * k;
  };
  const through = (along: number, at: number) => {
    if (shape.roads) cut(along, at);
    else h *= 1 - 0.8 * pass(along, at);
  };
  if (z < 0 && x >= 0) for (const at of shape.north) through(x, at);
  if (x < 0 && z >= 0) for (const at of shape.west) through(z, at);
  // the falls (west, row 41): a ravine whose floor is level at the top of the falls, a cliff, a pool at its foot
  if (shape.falls && x < 0 && z >= 0) {
    const across = Math.abs(z - FALLS_Z);
    if (across < 4.5) {
      const ravine = 1 - smooth(1.2, 4.5, across);
      if (d > FALLS_OUT) h = h * (1 - ravine) + Math.min(h, FALLS_TOP - 0.05 + Math.max(0, d - 12) * 0.3) * ravine;
      else h = h * (1 - ravine) + Math.min(h, BASIN) * ravine;
    }
  }
  // never in the island's plane near its edge (see EDGE_LIFT); further out the foothills, the sea, the ravine as they are
  // (only beside the island itself: not out over the sea past its near ends, not in the falls' ravine and pool)
  const ravine = shape.falls && x < 0 && z >= 0 && Math.abs(z - FALLS_Z) < 4.5;
  if (d < 4 && u >= -1 && u <= size && !ravine) h = Math.max(h, EDGE_LIFT * (1 - smooth(2, 4, d)));
  return h;
}

