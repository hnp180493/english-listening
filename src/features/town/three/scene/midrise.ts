// Westbay's low and mid-rise blocks (owner, 2026-12-11, next to AFK City: "mid-rise blocks are plain boxes with flat bare
// roofs"): the blocks of 2 to 9 storeys that fill the ground between the streets, drawn the way the towers are (plain
// boxes whose windows are the facade shader's, towers.ts) instead of a model of every window, so a city of six hundred
// of them costs a few thousand triangles a chunk. A shop floor at the foot (lit warm at night), floors of windows above,
// a cornice, a parapet round the roof and the clutter of a real roof: a stair hut, air-conditioning boxes, a water tank
// on legs, an aerial on the taller ones.
//
// Pure geometry: no three.js scene here, tested in midrise.test.ts.

import { Color, type BufferGeometry } from 'three';
import { hash2 } from './coords';
import { Facades, FLOOR, STYLE } from './towers';

/** One block to build: its tiles' rectangle, storeys, look (0 … 3) and a seed. */
export interface BlockSpec {
  x0: number;
  y0: number;
  w: number;
  d: number;
  h: number;
  v: number;
  seed: number;
}

/** Which sides of a block touch another block: there its walls go out to the edge of its tiles (no slit between the two). */
export interface Joined {
  w: boolean;
  e: boolean;
  n: boolean;
  s: boolean;
}

/** A block's walls stand this far in from the edge of its tiles where nothing touches (core/town/colliders.ts BLOCK_INSET − 0.04). */
export const WALL_INSET = 0.12;
/** The shop floor is a little higher than the floors above it. */
export const SHOP_FLOOR = 0.8;
/**
 * Lift between the box's roof and what sits on it (parapet, clutter). Without it the cornice's top, the roof and the
 * parapet's bottom share one plane and z-fight (owner, 2026-12-11: "mái nhà cứ nhấp nháy").
 */
export const ROOF_EPS = 0.01;

interface Look {
  wall: string;
  shop: string;
  band: string;
  roof: string;
  style: number;
  fill: number;
  bay: number;
}

// a city's own colours, not the town's pastels: sand stone, blue-grey, brick, pale concrete
const LOOKS: readonly Look[] = [
  // (round 4: sand, warm grey, brick, cream with dark roofs: AFK City's palette, low saturation)
  { wall: '#d4c4a3', shop: '#8d8272', band: '#b8a888', roof: '#5f5851', style: STYLE.punched, fill: 0.5, bay: 0.6 },
  { wall: '#aba296', shop: '#7d756b', band: '#948b7e', roof: '#5a5a5c', style: STYLE.punched, fill: 0.62, bay: 0.55 },
  { wall: '#a67b62', shop: '#7c5a4b', band: '#8f6a55', roof: '#5c4b44', style: STYLE.punched, fill: 0.46, bay: 0.66 },
  { wall: '#e0d4ba', shop: '#857b6b', band: '#c4b8a0', roof: '#66605a', style: STYLE.punched, fill: 0.56, bay: 0.6 },
];

const tint = new Color();
/** A colour a little lighter (k > 0) or darker (k < 0). */
function shade(hex: string, k: number): string {
  return `#${tint.set(hex).offsetHSL(0, 0, k).getHexString()}`;
}

/** Storeys at which a glass-fronted look is used as is; lower blocks are punched windows in any look. */
const GLASS_FROM = 6;

/**
 * One block, its middle at (`cx`, `cz`) in the geometry's own coordinates (the caller moves the tiles' rectangle there).
 * Returns its top (the roof's own clutter included).
 */
export function addBlock(fx: Facades, b: BlockSpec, cx: number, cz: number, joined: Joined): number {
  const look = LOOKS[((Math.round(b.v) % LOOKS.length) + LOOKS.length) % LOOKS.length];
  const rnd = (k: number) => hash2(b.seed, k, 91);
  const h = Math.max(2, Math.round(b.h));
  // (the blocks of one look are not all one shade)
  const wall = shade(look.wall, (rnd(1) - 0.5) * 0.08);
  const x0 = cx - b.w / 2 + (joined.w ? 0 : WALL_INSET);
  const x1 = cx + b.w / 2 - (joined.e ? 0 : WALL_INSET);
  const z0 = cz - b.d / 2 + (joined.n ? 0 : WALL_INSET);
  const z1 = cz + b.d / 2 - (joined.s ? 0 : WALL_INSET);
  const style = h >= GLASS_FROM ? look.style : STYLE.punched;
  const fill = style === STYLE.punched && look.style === STYLE.curtain ? 0.58 : look.fill;
  const bay = style === STYLE.punched && look.style === STYLE.curtain ? 0.62 : look.bay;
  // the shop floor, then the floors above
  fx.box(x0, 0, z0, x1, SHOP_FLOOR, z1, look.shop, look.shop, { style: STYLE.shops, seed: rnd(2), fill: 0.74, bay: 0.72, floorH: SHOP_FLOOR });
  const top = SHOP_FLOOR + (h - 1) * FLOOR;
  fx.box(x0, SHOP_FLOOR, z0, x1, top, z1, wall, look.roof, { style, seed: rnd(3), fill, bay });
  // a band between the shops and the floors, a cornice under the roof: they catch the light and break the wall
  const cw = 0.025;
  fx.solid(x0 - cw, SHOP_FLOOR - 0.04, z0 - cw, x1 + cw, SHOP_FLOOR + 0.02, z1 + cw, look.band);
  // cornice ends just under the roof (not on it: coplanar tops z-fight)
  if (h >= 4) fx.solid(x0 - cw, top - 0.06, z0 - cw, x1 + cw, top - ROOF_EPS, z1 + cw, look.band);
  // the roof: a parapet all round, then what stands on it (parapet sits above the roof plane)
  const pt = 0.05;
  const ph = 0.09;
  const para = shade(look.band, -0.05);
  const deck = top + ROOF_EPS;
  fx.solid(x0, deck, z0, x1, deck + ph, z0 + pt, para);
  fx.solid(x0, deck, z1 - pt, x1, deck + ph, z1, para);
  fx.solid(x0, deck, z0 + pt, x0 + pt, deck + ph, z1 - pt, para);
  fx.solid(x1 - pt, deck, z0 + pt, x1, deck + ph, z1 - pt, para);
  // clutter sits on the same deck as the parapet (above the box roof, so nothing shares the roof plane)
  const roofY = deck;
  const ix0 = x0 + 0.25;
  const ix1 = x1 - 0.25;
  const iz0 = z0 + 0.25;
  const iz1 = z1 - 0.25;
  let high = deck + ph;
  if (ix1 - ix0 < 0.3 || iz1 - iz0 < 0.3) return high;
  const at = (k: number, lo: number, hi: number) => lo + (hi - lo) * rnd(k);
  // the stair hut: a plain box with a darker lid
  if (rnd(10) < 0.6) {
    const hw = Math.min(0.26, (ix1 - ix0) * 0.3);
    const hd = Math.min(0.2, (iz1 - iz0) * 0.3);
    const px = at(11, ix0 + hw, ix1 - hw);
    const pz = at(12, iz0 + hd, iz1 - hd);
    fx.solid(px - hw, roofY, pz - hd, px + hw, roofY + 0.3, pz + hd, shade(wall, -0.06));
    fx.solid(px - hw - 0.02, roofY + 0.3, pz - hd - 0.02, px + hw + 0.02, roofY + 0.34, pz + hd + 0.02, look.roof);
    high = Math.max(high, roofY + 0.34);
  }
  // air-conditioning boxes: more of them on a bigger roof
  const acs = Math.min(5, 1 + Math.floor((ix1 - ix0) * (iz1 - iz0) * 0.5 + rnd(13) * 2));
  for (let i = 0; i < acs; i++) {
    const aw = 0.1 + rnd(20 + i) * 0.06;
    const ad = 0.07 + rnd(30 + i) * 0.04;
    const px = at(40 + i, ix0 + aw, ix1 - aw);
    const pz = at(50 + i, iz0 + ad, iz1 - ad);
    fx.solid(px - aw, roofY, pz - ad, px + aw, roofY + 0.1 + rnd(60 + i) * 0.04, pz + ad, i % 2 ? '#aeb4ba' : '#c5c9cd');
  }
  // a water tank on legs
  if (h >= 3 && rnd(14) < 0.4) {
    const px = at(15, ix0 + 0.2, ix1 - 0.2);
    const pz = at(16, iz0 + 0.2, iz1 - 0.2);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) fx.solid(px + sx * 0.11 - 0.015, roofY, pz + sz * 0.11 - 0.015, px + sx * 0.11 + 0.015, roofY + 0.14, pz + sz * 0.11 + 0.015, '#5c5a58');
    fx.prism(px, roofY + 0.14, pz, 0.17, 0.26, 8, rnd(17) < 0.5 ? '#8c6e50' : '#9aa5ae');
    fx.prism(px, roofY + 0.4, pz, 0.06, 0.05, 6, '#5c5a58');
    high = Math.max(high, roofY + 0.45);
  }
  // an aerial on the taller ones
  if (h >= 7 && rnd(18) < 0.4) {
    const px = at(19, ix0 + 0.1, ix1 - 0.1);
    const pz = at(21, iz0 + 0.1, iz1 - 0.1);
    fx.solid(px - 0.012, roofY, pz - 0.012, px + 0.012, roofY + 0.7, pz + 0.012, '#b9bdc4');
    fx.solid(px - 0.1, roofY + 0.5, pz - 0.008, px + 0.1, roofY + 0.52, pz + 0.008, '#b9bdc4');
    high = Math.max(high, roofY + 0.7);
  }
  return high;
}

/** Blocks grouped for the scene: one model for a chunk of them, built round the chunk's middle. */
export function buildBlockChunk(list: readonly BlockSpec[], joinedOf: (b: BlockSpec) => Joined): { body: BufferGeometry | null; x: number; z: number; hx: number; hz: number; top: number } {
  const bx0 = Math.min(...list.map((t) => t.x0));
  const by0 = Math.min(...list.map((t) => t.y0));
  const bx1 = Math.max(...list.map((t) => t.x0 + t.w));
  const by1 = Math.max(...list.map((t) => t.y0 + t.d));
  const cx = (bx0 + bx1) / 2;
  const cz = (by0 + by1) / 2;
  const fx = new Facades();
  let top = 0;
  for (const b of list) top = Math.max(top, addBlock(fx, b, b.x0 + b.w / 2 - cx, b.y0 + b.d / 2 - cz, joinedOf(b)));
  return { body: fx.build(), x: cx, z: cz, hx: (bx1 - bx0) / 2, hz: (by1 - by0) / 2, top };
}
