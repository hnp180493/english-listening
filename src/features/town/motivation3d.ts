// The models of "Học xây phố" and "Thử thách tuần" (docs/motivation.md; where they stand: data/motivationSites.ts):
// a paper sky lantern for each day of study lately, floating over the square and glowing at night, and the statue of
// the week's challenge (bronze, silver or gold by the best score). Drawn as projects (engine/extraDecor.ts,
// three/scene/props3d.ts registerProjects); a few small shapes each, merged like every project. Registered when the
// town page loads (TownPage imports this file).

import type { Tile } from '../../data/townWorld';
import { lanternId, LANTERN_SPOTS, STATUE_TIERS, statueId, type StatueTier } from '../../data/motivationSites';
import { shapes, Merge } from './three/scene/merge';
import { C } from './three/scene/palette3d';
import { registerProjects, type Piece } from './three/scene/props3d';

/**
 * The paper of the sky lanterns, warm and never red: a lantern's paper is a bulb (it glows), and a red bulb is an
 * aviation light that pulses (three/scene/materials.ts isRedBulb), so a coral paper would breathe in and out.
 */
export const LANTERN_PAPER = ['#f6a35b', '#f2c14e', '#f7b267'];
const METAL: Readonly<Record<StatueTier, string>> = { bronze: '#b0793f', silver: '#c5ccd6', gold: '#e3b341' };

const build = (m: Merge) => m.build();

/** How high the n-th lantern floats over its point, the later the higher (2.4 … 3.2 tiles: over people and roofs). */
export const lanternHeight = (n: number): number => 2.4 + (n % 5) * 0.2;

/**
 * One sky lantern (đèn trời), tethered like the balloons: a paper shade wider at the top than at its open mouth,
 * glowing (it is in the bulbs, so it shines a little by day and fully at night), the small flame in its mouth, and a
 * cord down to a stone weight on the ground that holds it there (the piece bobs about its foot, so the cord stays taut).
 *
 * Owner, 2026-12-19, on the live site (rain, by the café): "cái quái gì lơ lửng đây?" The first lanterns (PR #2) were
 * an opaque shade with the light hidden inside and nothing holding them: by day, and most of all in the rain, they read
 * as barrels hanging in the air.
 */
function lanternPiece(id: string, n: number, at: Tile, index: number): Piece {
  const body = new Merge();
  const bulbs = new Merge();
  const y = lanternHeight(n);
  const paper = LANTERN_PAPER[n % LANTERN_PAPER.length];
  bulbs.add(shapes.cyl(0.13, 0.095, 0.3, 10), paper, { y }, { ao: false });
  // the bamboo hoop that holds the mouth open, and the flame hanging in it
  body.add(shapes.cyl(0.1, 0.1, 0.018, 10), C.woodDark, { y: y - 0.155 }, { ao: false });
  bulbs.add(shapes.sphere(0.04, 8, 6), C.glow, { y: y - 0.19 });
  // the tether: a stone weight on the ground and the cord up to the hoop
  body.add(shapes.cyl(0.04, 0.05, 0.06, 8), C.stoneDark, { y: 0.03 });
  const cord = y - 0.165 - 0.06;
  body.add(shapes.cyl(0.004, 0.004, cord, 3), C.trim, { y: 0.06 + cord / 2 }, { ao: false });
  return { pop: id, index, x: at.x, z: at.y, ry: n * 0.7, body: build(body), bulbs: build(bulbs), glass: null, water: null, sway: null, bob: true, height: y + 0.2, hx: 0.15, hz: 0.15 };
}

/** The statue: a stone pedestal with a plaque, on it a figure holding up a star, in the tier's metal. */
function statuePiece(tier: StatueTier, at: Tile, index: number): Piece {
  const body = new Merge();
  const bulbs = new Merge();
  const metal = METAL[tier];
  body.add(shapes.box(0.46, 0.12, 0.46, 0.03, 2), C.stone, { y: 0.06 });
  body.add(shapes.box(0.34, 0.42, 0.34, 0.03, 2), C.stone, { y: 0.33 });
  body.add(shapes.box(0.2, 0.1, 0.012, 0.005, 1), metal, { y: 0.36, z: 0.176 }, { ao: false });
  // the figure: legs, body, head, one arm up holding the star
  for (const s of [-1, 1]) body.add(shapes.cyl(0.035, 0.04, 0.26, 8), metal, { x: s * 0.045, y: 0.67 });
  body.add(shapes.cyl(0.07, 0.09, 0.3, 10), metal, { y: 0.93 });
  body.add(shapes.sphere(0.075, 12, 8), metal, { y: 1.16 });
  body.add(shapes.cyl(0.026, 0.026, 0.3, 6), metal, { x: 0.12, y: 1.18, rz: -0.35 });
  body.add(shapes.cyl(0.026, 0.026, 0.22, 6), metal, { x: -0.1, y: 0.92, rz: 0.25 });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    body.add(shapes.cone(0.035, 0.09, 4), metal, { x: 0.18 + Math.sin(a) * 0.05, y: 1.42 + Math.cos(a) * 0.05, rz: -a }, { ao: false });
  }
  bulbs.add(shapes.sphere(0.04, 8, 6), C.glow, { x: 0.18, y: 1.42 });
  return { pop: statueId(tier), index, x: at.x, z: at.y, ry: 0, body: build(body), bulbs: build(bulbs), glass: null, water: null, sway: null, height: 1.5, hx: 0.24, hz: 0.24 };
}

registerProjects({
  ...Object.fromEntries(LANTERN_SPOTS.map((_, i) => [lanternId(i + 1), (at: Tile, index: number) => lanternPiece(lanternId(i + 1), i + 1, at, index)])),
  ...Object.fromEntries(STATUE_TIERS.map((t) => [statueId(t), (at: Tile, index: number) => statuePiece(t, at, index)])),
});
