// Westbay's repair garage on the map (data/city/garageShop.ts; docs/town.md §28): a small mechanic's workshop, drawn as
// one of the city's own "projects" (engine/extraDecor.ts, three/scene/props3d.ts registerProjects), built with the
// places' kit so it looks like the rest of the street: white-washed walls, a plinth, a flat roof with a red-and-white
// sign over the front, a wide roller door standing half open on the dark inside, a side door, and a few things of
// the trade at the wall (tyres, an oil drum, a lamp). Imported (for its registration) by the city's page, so none of
// it is in the town's chunk.

import type { Tile } from '../../../data/townWorld';
import { GARAGE_DECOR, GARAGE_DOOR, GARAGE_LOT } from '../../../data/city/garageShop';
import { door, flatRoof, onFace, rel, walls, type Kit } from '../three/scene/kit';
import { shapes } from '../three/scene/merge';
import { C } from '../three/scene/palette3d';
import { kitFor } from '../three/scene/places3d';
import { registerProjects, type Piece } from '../three/scene/props3d';

const WALL = '#e4e1d8';
const WALL_H = 1.2;

/** A tyre standing at the foot of the front wall (a dark ring: a short cylinder with a lighter hub). */
function tyre(k: Kit, x: number, z: number): void {
  k.body.add(shapes.cyl(0.13, 0.13, 0.1, 10), '#23252b', { x, y: 0.13, z, rx: Math.PI / 2 }, { ao: false });
  k.body.add(shapes.cyl(0.06, 0.06, 0.11, 8), C.metal, { x, y: 0.13, z, rx: Math.PI / 2 }, { ao: false });
}

function look(k: Kit, u: number): number {
  walls(k, WALL_H, WALL, { plinth: C.stoneDark });
  const top = flatRoof(k, WALL_H, C.stoneDark, { ledge: C.stone, h: 0.1 });
  // the roller door: a wide dark opening, the shutter rolled up two-thirds (ribs hanging at the top)
  const bay = Math.max(-k.W / 2 + 0.55, u - 0.35);
  const f = onFace(k, 'front', bay, 0, 0);
  const h = 0.8;
  k.body.add(shapes.box(0.86, h + 0.06, 0.05, 0.02, 1), C.stoneDark, rel(f, 0, h / 2, 0.02), { ao: false });
  k.body.add(shapes.box(0.74, h, 0.03), '#1c1e24', rel(f, 0, h / 2, 0.04), { ao: false });
  for (let i = 0; i < 3; i++) k.body.add(shapes.box(0.74, 0.07, 0.035, 0.01, 1), '#9aa3b0', rel(f, 0, h - 0.04 - i * 0.09, 0.05), { ao: false });
  // the side door, a plain one
  door(k, u + 0.62, { color: C.teal });
  // the sign over the front: red board, white spanner-ish bars (read as "GARAGE" from afar), a lamp on its arm
  const s = onFace(k, 'front', 0, 1.06, 0);
  k.body.add(shapes.box(1.5, 0.22, 0.04, 0.015, 1), C.red, rel(s, 0, 0, 0.04), { ao: false });
  for (let i = 0; i < 6; i++) k.body.add(shapes.box(0.08, 0.11, 0.01), C.white, rel(s, -0.55 + i * 0.22, 0, 0.065), { ao: false });
  // tyres and an oil drum at the foot of the wall
  tyre(k, -k.W / 2 + 0.14, k.D / 2 + 0.12);
  tyre(k, -k.W / 2 + 0.14, k.D / 2 + 0.26);
  k.body.add(shapes.cyl(0.1, 0.1, 0.26, 10), C.coral, { x: k.W / 2 - 0.16, y: 0.13, z: k.D / 2 + 0.16 }, { ao: false });
  k.body.add(shapes.cyl(0.102, 0.102, 0.02, 10), C.stoneDark, { x: k.W / 2 - 0.16, y: 0.2, z: k.D / 2 + 0.16 }, { ao: false });
  return top;
}

/** The model at its ground point (the lot's middle), as a project's piece. */
export function garagePiece(at: Tile, index: number): Piece {
  const lot = { ...GARAGE_LOT, face: 'y' as const, door: GARAGE_DOOR };
  // (the kit wants the door's tile on the lot's edge)
  const f = kitFor({ ...lot, door: { x: GARAGE_DOOR.x, y: lot.y + lot.d - 1 } });
  const height = look(f.k, f.u);
  return {
    pop: GARAGE_DECOR,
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

registerProjects({ [GARAGE_DECOR]: (at, i) => garagePiece(at, i) });
