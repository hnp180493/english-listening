// What is laid on Westbay's asphalt (owner, 2026-12-11, next to AFK City: "streets are flat dark strips: no lane
// markings, no sidewalks/kerbs, no crosswalks"): a sidewalk with a dark gutter along every street edge that has land
// beside it (the corners of a junction rounded off), a double yellow line down the middle of every two-lane street, a
// white line along each lane's outer edge, and a zebra crossing on the approach to every junction. Flat rectangles on
// the street's own tiles (terrain.ts draws them: two triangles each), so the whole city's paint is a few thousand of
// them in one merged mesh per ground chunk.
//
// Pure: it takes a function saying what each tile is, no three.js, tested in streetPaint.test.ts.

/** What a tile is to the paint: a street, land (grass, a building's ground, a park) or anything else (a square, sand, the sea). */
export type TileKind = 'road' | 'land' | 'other';

/** What a rectangle is made of (terrain.ts gives each its colour). */
export type PaintKind = 'sidewalk' | 'gutter' | 'yellow' | 'white' | 'manhole';

export interface PaintRect {
  kind: PaintKind;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  y: number;
}

/** A sidewalk's width, its gutter's, and where a lane's outer line is (from the tile's edge, to its middle). */
export const SIDEWALK = 0.3;
export const GUTTER = 0.035;
export const EDGE_LINE = 0.31;
/** How high each lies over the ground. A walker's shoe is about 0.025 and stands at 0 (terrain.ts PAVING_TOP): the sidewalk is a lip, not a step. */
export const Y = { gutter: 0.011, sidewalk: 0.016, paint: 0.009, manhole: 0.01 } as const;

export function streetRects(size: number, kind: (x: number, y: number) => TileKind): PaintRect[] {
  const out: PaintRect[] = [];
  const at = (x: number, y: number): TileKind => (x < 0 || y < 0 || x >= size || y >= size ? 'other' : kind(x, y));
  const road = (x: number, y: number) => at(x, y) === 'road';
  const land = (x: number, y: number) => at(x, y) === 'land';
  const rect = (k: PaintKind, x0: number, z0: number, x1: number, z1: number) =>
    out.push({ kind: k, x0, z0, x1, z1, y: k === 'sidewalk' ? Y.sidewalk : k === 'gutter' ? Y.gutter : k === 'manhole' ? Y.manhole : Y.paint });
  // a two-lane street along x: this row and the next are road, the rows outside them are not (and the same along y)
  const alongX = (x: number, y: number) => road(x, y) && road(x, y + 1) && !road(x, y - 1) && !road(x, y + 2);
  const alongY = (x: number, y: number) => road(x, y) && road(x + 1, y) && !road(x - 1, y) && !road(x + 2, y);
  // a tile of a street that runs both ways is a junction
  const junction = (x: number, y: number) => road(x, y) && (road(x, y - 1) || road(x, y + 1)) && (road(x - 1, y) || road(x + 1, y)) && !alongX(x, y) && !alongX(x, y - 1) && !alongY(x, y) && !alongY(x - 1, y);
  // AFK dashed centre dashes (owner 2026-12-11 street "nhìn mà ham")
  const dashLen = 0.42;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!road(x, y)) continue;
      // the sidewalks, where land lies beside the street, and the gutter on the street's side of each
      if (land(x, y - 1)) {
        rect('sidewalk', x, y, x + 1, y + SIDEWALK);
        rect('gutter', x, y + SIDEWALK, x + 1, y + SIDEWALK + GUTTER);
      }
      if (land(x, y + 1)) {
        rect('sidewalk', x, y + 1 - SIDEWALK, x + 1, y + 1);
        rect('gutter', x, y + 1 - SIDEWALK - GUTTER, x + 1, y + 1 - SIDEWALK);
      }
      if (land(x - 1, y)) {
        rect('sidewalk', x, y, x + SIDEWALK, y + 1);
        rect('gutter', x + SIDEWALK, y, x + SIDEWALK + GUTTER, y + 1);
      }
      if (land(x + 1, y)) {
        rect('sidewalk', x + 1 - SIDEWALK, y, x + 1, y + 1);
        rect('gutter', x + 1 - SIDEWALK - GUTTER, y, x + 1 - SIDEWALK, y + 1);
      }
      // the corners of a junction: land only across the diagonal, the street on both sides of it: the sidewalk turns round
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        if (!land(x + dx, y + dy) || !road(x + dx, y) || !road(x, y + dy)) continue;
        const cx = dx < 0 ? x : x + 1 - SIDEWALK;
        const cz = dy < 0 ? y : y + 1 - SIDEWALK;
        rect('sidewalk', cx, cz, cx + SIDEWALK, cz + SIDEWALK);
      }
      // occasional manhole on a lane (AFK asphalt detail)
      if (((x * 17 + y * 31) % 11) === 0 && !junction(x, y)) {
        const mx = x + 0.38;
        const mz = y + 0.42;
        rect('manhole', mx, mz, mx + 0.22, mz + 0.22);
      }
      // the markings of a two-lane street
      if (alongX(x, y)) {
        const nearJ = junction(x - 1, y) || junction(x + 1, y) || junction(x - 1, y + 1) || junction(x + 1, y + 1);
        if (nearJ) {
          // thick zebra bars across both lanes (AFK crosswalk weight)
          for (let k = -3; k <= 3; k++) rect('white', x + 0.08, y + 1 + k * 0.26 - 0.09, x + 0.92, y + 1 + k * 0.26 + 0.09);
          // stop bar just before the zebra
          rect('white', x + 0.02, y + 0.35, x + 0.1, y + 1.65);
        } else {
          // dashed white centre (AFK) + thin double yellow keepers for no-pass feel
          if (x % 2 === 0) {
            const d0 = x + (1 - dashLen) * 0.5;
            rect('white', d0, y + 1 - 0.04, d0 + dashLen, y + 1 + 0.04);
          }
          rect('yellow', x, y + 1 - 0.07, x + 1, y + 1 - 0.045);
          rect('yellow', x, y + 1 + 0.045, x + 1, y + 1 + 0.07);
          rect('white', x, y + EDGE_LINE - 0.02, x + 1, y + EDGE_LINE + 0.02);
          rect('white', x, y + 2 - EDGE_LINE - 0.02, x + 1, y + 2 - EDGE_LINE + 0.02);
        }
      }
      if (alongY(x, y)) {
        const nearJ = junction(x, y - 1) || junction(x, y + 1) || junction(x + 1, y - 1) || junction(x + 1, y + 1);
        if (nearJ) {
          for (let k = -3; k <= 3; k++) rect('white', x + 1 + k * 0.26 - 0.09, y + 0.08, x + 1 + k * 0.26 + 0.09, y + 0.92);
          rect('white', x + 0.35, y + 0.02, x + 1.65, y + 0.1);
        } else {
          const phase = (y % 2 === 0);
          if (phase) {
            const d0 = y + (1 - dashLen) * 0.5;
            rect('white', x + 1 - 0.04, d0, x + 1 + 0.04, d0 + dashLen);
          }
          rect('yellow', x + 1 - 0.07, y, x + 1 - 0.045, y + 1);
          rect('yellow', x + 1 + 0.045, y, x + 1 + 0.07, y + 1);
          rect('white', x + EDGE_LINE - 0.02, y, x + EDGE_LINE + 0.02, y + 1);
          rect('white', x + 2 - EDGE_LINE - 0.02, y, x + 2 - EDGE_LINE + 0.02, y + 1);
        }
      }
    }
  }
  return out;
}
