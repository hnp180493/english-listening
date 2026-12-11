// The avenue lamps as geometry (avenues.ts says where): one merged body and one merged bulb mesh per 12 × 12 tiles,
// as streetFurniture.ts does its pieces, so the whole city's lamp rows cost a handful of draw calls.

import { BufferGeometry, Float32BufferAttribute } from 'three';
import { groundHeight, type TownWorld } from '../../../../data/townWorld';
import { AVENUE_ARM, AVENUE_LAMP_H, avenueSpots, type AvenueLamp } from '../../../../core/town/avenueSpots';
import { Merge, shapes } from './merge';
import { C } from './palette3d';
import type { Piece } from './props3d';

const CHUNK = 12;

/** A lamp's parts at the origin, its arm reaching along local +x. */
function lampParts(body: Merge, bulbs: Merge, at: { x: number; z: number }, l: AvenueLamp): void {
  const ry = -Math.atan2(l.dz, l.dx);
  const ax = l.dx * AVENUE_ARM;
  const az = l.dz * AVENUE_ARM;
  body.add(shapes.cyl(0.075, 0.095, 0.1, 8), C.navy, { x: at.x, y: 0.05, z: at.z });
  body.add(shapes.cyl(0.028, 0.04, AVENUE_LAMP_H, 8), C.navy, { x: at.x, y: AVENUE_LAMP_H / 2 + 0.04, z: at.z });
  body.add(shapes.box(AVENUE_ARM + 0.04, 0.03, 0.03, 0.005, 1), C.navy, { x: at.x + ax / 2, y: AVENUE_LAMP_H + 0.02, z: at.z + az / 2, ry }, { ao: false });
  body.add(shapes.cone(0.11, 0.09, 10), C.navy, { x: at.x + ax, y: AVENUE_LAMP_H - 0.02, z: at.z + az }, { ao: false });
  bulbs.add(shapes.sphere(0.06, 8, 6), C.glow, { x: at.x + ax, y: AVENUE_LAMP_H - 0.1, z: at.z + az });
}

export function buildAvenueLamps(world: TownWorld): Piece[] {
  const chunks = new Map<string, AvenueLamp[]>();
  for (const l of avenueSpots(world).lamps) {
    const key = `${Math.floor(l.x / CHUNK)},${Math.floor(l.z / CHUNK)}`;
    const list = chunks.get(key) ?? [];
    list.push(l);
    chunks.set(key, list);
  }
  const out: Piece[] = [];
  let index = 0;
  for (const list of chunks.values()) {
    const x0 = Math.min(...list.map((l) => l.x));
    const x1 = Math.max(...list.map((l) => l.x));
    const z0 = Math.min(...list.map((l) => l.z));
    const z1 = Math.max(...list.map((l) => l.z));
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const g0 = groundHeight(cx, cz, world);
    const body = new Merge();
    const bulbs = new Merge();
    for (const l of list) lampParts(body, bulbs, { x: l.x - cx, z: l.z - cz }, l);
    const pc: Piece = { pop: '', index: index++, x: cx, z: cz, ry: 0, body: body.build(), bulbs: bulbs.build(), height: AVENUE_LAMP_H + g0, hx: (x1 - x0) / 2 + 0.6, hz: (z1 - z0) / 2 + 0.6 };
    for (const g of [pc.body, pc.bulbs]) if (g) g.userData.furniture = true;
    out.push(pc);
  }
  return out;
}

/** A pool of light on the ground under each lamp's head (one merged mesh of quads, an additive glow texture over them at night). */
export function buildLampPools(world: TownWorld): BufferGeometry | null {
  const lamps = avenueSpots(world).lamps;
  if (lamps.length === 0) return null;
  const R = 1.5;
  const pos: number[] = [];
  const uv: number[] = [];
  for (const l of lamps) {
    const x = l.light.x;
    const z = l.light.z;
    const y = 0.022;
    pos.push(x - R, y, z - R, x - R, y, z + R, x + R, y, z + R, x - R, y, z - R, x + R, y, z + R, x + R, y, z - R);
    uv.push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}
