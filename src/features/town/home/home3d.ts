// The learner's own house on the town's map (data/townHomeSite.ts; docs/town.md "Nhà riêng"), in two looks the stage
// draws as "projects" (engine/extraDecor.ts, three/scene/props3d.ts registerProjects), as Westbay's hideout is:
// before it is bought, a grassy lot behind a low white picket fence with a red FOR SALE board on two posts by the
// lane, pegs and a string where the house will stand; after, a little cottage unlike the residents' thirteen: butter
// walls framed in dark timber, a brick-red roof with a dormer, a porch on two posts over a green door, a lamp, lit
// windows at night, a mailbox and flowers by the path. Registered when the town's stage loads (scene/engine3d.ts).

import type { Tile } from '../../../data/townWorld';
import { HOME_BUILT, HOME_FOR_SALE, HOME_SITE } from '../../../data/townHomeSite';
import { chimney, door, gableRoof, onFace, pot, rel, walls, windowOn, type Kit } from '../three/scene/kit';
import { flower } from '../three/scene/foliage';
import { shapes } from '../three/scene/merge';
import { C } from '../three/scene/palette3d';
import { kitFor } from '../three/scene/places3d';
import { registerProjects, type Piece } from '../three/scene/props3d';

const WALL = '#f8e3a3';
const BEAM = '#8a5a3c';
const ROOF = '#b9584c';
const ROOF_CAP = '#8e3f37';
const DOOR = '#4f8a5a';
const WALL_H = 0.96;

/** The cottage: walls, timber frame, roof with a dormer, porch, windows, lamp, mailbox, flowers. */
function homeLook(k: Kit, u: number): number {
  walls(k, WALL_H, WALL, { plinth: C.stoneDark });
  const m = k.body;
  // the timber frame: corner posts, a beam under the eaves and one at the sill line, braces beside the windows
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.add(shapes.box(0.07, WALL_H, 0.07, 0.015, 1), BEAM, { x: sx * (k.W / 2 - 0.01), y: WALL_H / 2, z: sz * (k.D / 2 - 0.01) }, { ao: false });
  for (const y of [WALL_H - 0.05, 0.36]) {
    m.add(shapes.box(k.W + 0.03, 0.05, 0.03, 0.01, 1), BEAM, { y, z: k.D / 2 + 0.01 }, { ao: false });
    m.add(shapes.box(k.W + 0.03, 0.05, 0.03, 0.01, 1), BEAM, { y, z: -k.D / 2 - 0.01 }, { ao: false });
    m.add(shapes.box(0.03, 0.05, k.D + 0.03, 0.01, 1), BEAM, { y, x: k.W / 2 + 0.01 }, { ao: false });
    m.add(shapes.box(0.03, 0.05, k.D + 0.03, 0.01, 1), BEAM, { y, x: -k.W / 2 - 0.01 }, { ao: false });
  }
  // windows (glass: lit at night like every lit window): one beside the door, one on each side wall, shutters
  windowOn(k, 'front', u > 0 ? -0.38 : 0.38, 0.6, { w: 0.32, h: 0.32, shutters: DOOR, flowers: true, frame: C.trim });
  windowOn(k, 'left', 0, 0.6, { w: 0.3, h: 0.3, shutters: DOOR, frame: C.trim });
  windowOn(k, 'right', 0.15, 0.6, { w: 0.3, h: 0.3, shutters: DOOR, frame: C.trim });
  door(k, u, { color: DOOR, lamp: true, glass: true });
  // the roof: a brick-red gable, its ridge along the front, a dormer with a little window over the door's side
  const top = gableRoof(k, WALL_H, 0.56, ROOF, { ridge: 'x', wall: WALL, cap: ROOF_CAP, over: 0.16 });
  const dx = u > 0 ? -0.22 : 0.22;
  m.add(shapes.box(0.36, 0.3, 0.3, 0.03, 2), WALL, { x: dx, y: WALL_H + 0.2, z: k.D / 2 - 0.2 }, { ao: false });
  m.add(shapes.box(0.46, 0.06, 0.4, 0.02, 1), ROOF, { x: dx, y: WALL_H + 0.38, z: k.D / 2 - 0.18, rx: 0.15 }, { ao: false });
  k.glass.add(shapes.box(0.18, 0.16, 0.02), C.glass, { x: dx, y: WALL_H + 0.21, z: k.D / 2 - 0.04 });
  m.add(shapes.box(0.24, 0.22, 0.02, 0.01, 1), C.trim, { x: dx, y: WALL_H + 0.21, z: k.D / 2 - 0.05 }, { ao: false });
  chimney(k, -k.W * 0.3, -k.D * 0.18, WALL_H + 0.2, 0.55, '#a65a48');
  // the porch: a little roof on two posts over the door (shallow: the door's tile in front stays free to stand on)
  const f = onFace(k, 'front', u, 0, 0);
  for (const s of [-1, 1]) m.add(shapes.cyl(0.022, 0.022, 0.74, 6), C.trim, rel(f, s * 0.27, 0.37, 0.19), { ao: false });
  m.add(shapes.box(0.68, 0.05, 0.28, 0.02, 1), ROOF, rel(f, 0, 0.76, 0.12, { rx: 0.2 }), { ao: false });
  // a house number, the mailbox by the path, flowers along the front
  m.add(shapes.box(0.1, 0.1, 0.015, 0.005, 1), C.mustard, rel(f, -0.3, 0.7, 0.03), { ao: false });
  const mb = onFace(k, 'front', u > 0 ? -0.74 : 0.74, 0, 0.1);
  m.add(shapes.cyl(0.022, 0.022, 0.38, 6), BEAM, rel(mb, 0, 0.19, 0));
  m.add(shapes.box(0.1, 0.1, 0.18, 0.04, 2), C.blue, rel(mb, 0, 0.42, 0));
  m.add(shapes.box(0.02, 0.07, 0.02), C.red, rel(mb, 0.06, 0.46, -0.04), { ao: false });
  // (under the window and between it and the door: the side the door is not on)
  const sd = u > 0 ? 1 : -1;
  for (const [du, c] of [[-0.48, C.rose], [-0.28, C.butter], [0.06, C.rose]] as const) pot(m, sd * du, k.D / 2 + 0.12, 0, c);
  return top;
}

/** The lot for sale: grass, a low picket fence round it, the FOR SALE board by the lane, pegs and a string. */
function saleLook(k: Kit, u: number): number {
  const m = k.body;
  const W = k.W + 0.24;
  const D = k.D + 0.24;
  // the fence: rails and pickets on all four sides (the lot is solid as drawn: engine/sim.ts PROJECT_HALF)
  const sides: [number, number, number, number][] = [
    [0, D / 2, W, 0],
    [0, -D / 2, W, 0],
    [W / 2, 0, D, Math.PI / 2],
    [-W / 2, 0, D, Math.PI / 2],
  ];
  for (const [x, z, len, ry] of sides) {
    for (const y of [0.1, 0.22]) m.add(shapes.box(len, 0.03, 0.025, 0.008, 1), C.trim, { x, y, z, ry }, { ao: false });
    const n = Math.round(len / 0.12);
    for (let i = 0; i <= n; i++) {
      const t = -len / 2 + (i * len) / n;
      m.add(shapes.box(0.04, 0.3, 0.02, 0.01, 1), C.trim, { x: x + (ry ? 0 : t), y: 0.15, z: z + (ry ? t : 0), ry }, { ao: false });
    }
  }
  // pegs at the corners of where the house will stand, a string between them
  const hw = k.W / 2 - 0.15;
  const hd = k.D / 2 - 0.15;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.add(shapes.box(0.03, 0.14, 0.03, 0.008, 1), C.woodLight, { x: sx * hw, y: 0.07, z: sz * hd }, { ao: false });
  for (const [x, z, len, ry] of [[0, hd, hw * 2, 0], [0, -hd, hw * 2, 0], [hw, 0, hd * 2, Math.PI / 2], [-hw, 0, hd * 2, Math.PI / 2]] as const) m.add(shapes.box(len, 0.008, 0.008), C.orange, { x, y: 0.12, z, ry }, { ao: false });
  // wildflowers in the grass
  const flowers = [C.butter, C.rose, C.white, C.lilac];
  for (let i = 0; i < 9; i++) m.addColored(flower(), { x: -hw + ((i * 0.37) % (hw * 2)), z: -hd + ((i * 0.61) % (hd * 2)), ry: i }, flowers[i % 4]);
  // the board by the lane, beside where the door will be: two posts, red, FOR SALE in white bars, a phone line
  const f = onFace(k, 'front', u, 0, 0.0);
  const b = rel(f, u > 0 ? -0.45 : 0.45, 0, 0.02);
  for (const s of [-1, 1]) m.add(shapes.box(0.04, 0.62, 0.04, 0.01, 1), C.woodDark, rel(b, s * 0.22, 0.31, 0));
  m.add(shapes.box(0.56, 0.3, 0.035, 0.012, 1), C.red, rel(b, 0, 0.5, 0.025), { ao: false });
  for (let i = 0; i < 7; i++) m.add(shapes.box(0.045, 0.08, 0.01), C.white, rel(b, -0.2 + i * 0.066, 0.55, 0.046), { ao: false });
  m.add(shapes.box(0.42, 0.03, 0.01), C.white, rel(b, 0, 0.43, 0.046), { ao: false });
  return 0.82;
}

const LOOKS: Readonly<Record<string, (k: Kit, u: number) => number>> = { [HOME_FOR_SALE]: saleLook, [HOME_BUILT]: homeLook };

/** The model of one look at its ground point (the lot's middle), as a project's piece. */
export function homePiece(id: string, at: Tile, index: number): Piece {
  const lot = { x: HOME_SITE.x, y: HOME_SITE.y, w: HOME_SITE.w, d: HOME_SITE.h, face: HOME_SITE.face };
  // (the kit wants the door's tile on the lot's edge, as places3d's lots give it)
  const f = kitFor({ ...lot, door: { x: lot.x + lot.w - 1, y: HOME_SITE.door.y } });
  const height = (LOOKS[id] ?? saleLook)(f.k, f.u);
  return {
    pop: id,
    index,
    x: at.x,
    z: at.y,
    ry: f.ry,
    body: f.k.body.build(),
    glass: f.k.glass.build(),
    bulbs: f.k.bulbs.build(),
    water: null,
    sway: null,
    height,
    hx: lot.w / 2 - 0.1,
    hz: lot.d / 2 - 0.1,
  };
}

registerProjects({
  [HOME_FOR_SALE]: (at, i) => homePiece(HOME_FOR_SALE, at, i),
  [HOME_BUILT]: (at, i) => homePiece(HOME_BUILT, at, i),
});
