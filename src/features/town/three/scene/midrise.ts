// Westbay's low and mid-rise blocks (owner, 2026-12-11, next to AFK City: "mid-rise blocks are plain boxes with flat bare
// roofs"): the blocks of 2 to 9 storeys that fill the ground between the streets, drawn the way the towers are (plain
// boxes whose windows are the facade shader's, towers.ts) instead of a model of every window, so a city of six hundred
// of them costs a few thousand triangles a chunk. A shop floor at the foot (lit warm at night), floors of windows above,
// a cornice, a parapet round the roof and the clutter of a real roof: a stair hut, air-conditioning boxes, a water tank
// on legs, an aerial on the taller ones. Some low blocks standing alone wear a tiled hip roof instead (terracotta,
// slate, copper green), and some flat roofs are pale, planted or carry rows of solar panels, so the city seen from
// above is not one grey deck after another (2026-12-18).
//
// Pure geometry: no three.js scene here, tested in midrise.test.ts.

import { Color, type BufferGeometry } from 'three';
import { hash2 } from './coords';
import { addKitBuilding } from './cityKit';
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

/**
 * A block's walls stand this far in from the edge of its tiles (core/town/colliders.ts BLOCK_INSET).
 * 0.12 vanished at cinema; 0.32 leaves a clear dark slit between neighbours (owner 2026-12-11: "nhà dính chùm").
 */
export const WALL_INSET = 0.32;
/** The shop floor is a little higher than the floors above it. */
export const SHOP_FLOOR = 0.8;
/** How far a corner pilaster stands out of the walls it joins (never flush: flush faces flicker). */
export const PILASTER_PROUD = 0.012;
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

// AFK-ish variety: sand / cream / brick + glass curtain + pale modern (owner 2026-12-11 "xấu" = one muddy brown)
const LOOKS: readonly Look[] = [
  { wall: '#d8cbb0', shop: '#8d8272', band: '#c4b79a', roof: '#5a5550', style: STYLE.punched, fill: 0.52, bay: 0.58 },
  { wall: '#b0b8c2', shop: '#6a727c', band: '#8a949e', roof: '#4a5058', style: STYLE.curtain, fill: 0.88, bay: 0.48 },
  { wall: '#b07a5e', shop: '#7c5a4b', band: '#9a6a55', roof: '#5c4b44', style: STYLE.punched, fill: 0.48, bay: 0.64 },
  { wall: '#e8e2d4', shop: '#857b6b', band: '#d0c8b4', roof: '#5e5a56', style: STYLE.punched, fill: 0.58, bay: 0.58 },
  { wall: '#6a7888', shop: '#4a5460', band: '#7a8898', roof: '#3a424c', style: STYLE.curtain, fill: 0.9, bay: 0.46 },
  { wall: '#cfc8bc', shop: '#7a7468', band: '#b8b0a4', roof: '#55524e', style: STYLE.punched, fill: 0.55, bay: 0.6 },
];

const tint = new Color();
/** A colour a little lighter (k > 0) or darker (k < 0). */
function shade(hex: string, k: number): string {
  return `#${tint.set(hex).offsetHSL(0, 0, k).getHexString()}`;
}

/** Storeys at which a glass-fronted look is used as is; lower blocks are punched windows in any look. */
const GLASS_FROM = 6;

/** The tiles of a hip roof: warm terracottas, a slate, a copper green, a brown (seen from the cinema above all). */
const TILES: readonly string[] = ['#b5573c', '#a84a32', '#c46a48', '#56606c', '#5d7a68', '#7a5340'];
/** A pale roof membrane: a flat roof is not always the look's dark deck. */
const PALE_DECK = '#aaa49a';
/** Storeys up to which a block standing alone may wear a hip roof. */
export const HIP_MAX_STOREYS = 3;
/** How far a hip roof's eaves stand out past the walls (inside the tile: the walls stand WALL_INSET in). */
export const EAVE = 0.08;
/** Lit bands on flat roofs (addBlock): from this many storeys, on this share of them, this tall. */
export const ACCENT_MIN_STOREYS = 3;
export const ACCENT_SHARE = 0.3;
export const ACCENT_H = 0.035;
export const ACCENT_COLOURS: readonly string[] = ['#ffd890', '#ffe6bc', '#cfeaff', '#ffd890', '#8fe6e0', '#ffb0a8'];

/** The normal of the triangle a, b, d, turned to point up (a roof face). */
function upNormal(a: readonly number[], b: readonly number[], d: readonly number[]): number[] {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
  let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  if (n[1] < 0) n = n.map((x) => -x);
  const l = Math.hypot(n[0], n[1], n[2]) || 1;
  return n.map((x) => x / l);
}

/**
 * A hip roof over the rectangle (x0, z0) … (x1, z1) from `y` up: four sloped faces meeting in a ridge along the longer
 * side (a point on a square), eaves out by EAVE, a darker fascia under them. 6 triangles and a fascia box. Returns its top.
 */
function hipRoof(fx: Facades, x0: number, z0: number, x1: number, z1: number, y: number, tile: string): number {
  const ex0 = x0 - EAVE, ex1 = x1 + EAVE, ez0 = z0 - EAVE, ez1 = z1 + EAVE;
  fx.solid(ex0, y, ez0, ex1, y + 0.05, ez1, shade(tile, -0.18));
  const yb = y + 0.05;
  const w = ex1 - ex0, d = ez1 - ez0;
  const rise = Math.min(0.9, Math.max(0.3, Math.min(w, d) * 0.32));
  const top = yb + rise;
  const cx = (ex0 + ex1) / 2, cz = (ez0 + ez1) / 2;
  const half = Math.min(w, d) / 2;
  // the ridge: along x when the roof is wider than deep, along z otherwise (a point when square)
  const r0 = w >= d ? [cx - (w / 2 - half), top, cz] : [cx, top, cz - (d / 2 - half)];
  const r1 = w >= d ? [cx + (w / 2 - half), top, cz] : [cx, top, cz + (d / 2 - half)];
  const A = [ex0, yb, ez0], B = [ex1, yb, ez0], C2 = [ex1, yb, ez1], D = [ex0, yb, ez1];
  const lit = c2.set(tile).clone();
  const dark = c2.set(shade(tile, -0.07)).clone();
  const face = (p: number[], q: number[], r: number[], col: Color) => fx.tri(p, q, r, upNormal(p, q, r), col);
  if (w >= d) {
    // long sides (z0, z1): trapezoids; ends (x0, x1): triangles
    face(A, B, r1, lit); face(A, r1, r0, lit);
    face(D, C2, r1, dark); face(D, r1, r0, dark);
    face(A, D, r0, dark); face(B, C2, r1, lit);
  } else {
    face(A, D, r1, lit); face(A, r1, r0, lit);
    face(B, C2, r1, dark); face(B, r1, r0, dark);
    face(A, B, r0, dark); face(D, C2, r1, lit);
  }
  return top;
}
const c2 = new Color();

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
  // shop + shaft (taller mid-rise steps the top floors in — massing, not one extruded box)
  fx.box(x0, 0, z0, x1, SHOP_FLOOR, z1, look.shop, look.shop, { style: STYLE.shops, seed: rnd(2), fill: 0.74, bay: 0.72, floorH: SHOP_FLOOR });
  const stepIn = h >= 5 && Math.min(b.w, b.d) >= 3 ? 0.12 : 0;
  const midTop = SHOP_FLOOR + Math.max(1, h - 1 - (stepIn > 0 ? 2 : 0)) * FLOOR;
  const top = SHOP_FLOOR + (h - 1) * FLOOR;
  const alone = !joined.w && !joined.e && !joined.n && !joined.s;
  const hip = alone && h <= HIP_MAX_STOREYS && rnd(70) < 0.55;
  const deckCol = !hip && rnd(71) < 0.35 ? PALE_DECK : look.roof;
  fx.box(x0, SHOP_FLOOR, z0, x1, midTop, z1, wall, deckCol, { style, seed: rnd(3), fill, bay });
  if (stepIn > 0) fx.box(x0 + stepIn, midTop, z0 + stepIn, x1 - stepIn, top, z1 - stepIn, shade(wall, -0.03), look.roof, { style, seed: rnd(4), fill, bay: bay * 0.95 });
  // shop awning + belt + roof cornice — stick out only on open sides (stay in the tile)
  const cw = 0.04;
  const awn = 0.07;
  const ox0 = joined.w ? x0 : x0 - awn;
  const ox1 = joined.e ? x1 : x1 + awn;
  const oz0 = joined.n ? z0 : z0 - awn;
  const oz1 = joined.s ? z1 : z1 + awn;
  fx.solid(ox0, SHOP_FLOOR - 0.12, oz0, ox1, SHOP_FLOOR - 0.05, oz1, shade(look.band, -0.08));
  const bx0 = joined.w ? x0 : x0 - cw;
  const bx1 = joined.e ? x1 : x1 + cw;
  const bz0 = joined.n ? z0 : z0 - cw;
  const bz1 = joined.s ? z1 : z1 + cw;
  fx.solid(bx0, SHOP_FLOOR - 0.05, bz0, bx1, SHOP_FLOOR + 0.035, bz1, look.band);
  if (h >= 4 && !hip) fx.solid(bx0, top - 0.08, bz0, bx1, top - ROOF_EPS, bz1, look.band);
  // floor ledges every two storeys (readable when zoomed in — owner 2026-12-11 "chi tiết")
  for (let fl = 2; fl < h - 1; fl += 2) {
    const y = SHOP_FLOOR + (fl - 1) * FLOOR;
    if (y >= midTop - 0.05) break;
    fx.solid(bx0, y - 0.03, bz0, bx1, y + 0.015, bz1, shade(look.band, -0.04));
  }
  // corner pilasters (skip postage-stamp lots)
  if (b.w >= 2 && b.d >= 2) {
    const pil = 0.055;
    // each stands a little proud of both walls: flush, its faces lay in the walls' planes and the two fought over every
    // pixel of the corner, an edge that sparkled as the camera moved (owner 2026-12-12, "mép nhà nó vẫn giật")
    const out = PILASTER_PROUD;
    const pCol = shade(wall, -0.1);
    for (const [px0, pz0, px1, pz1] of [
      [x0 - out, z0 - out, x0 + pil, z0 + pil],
      [x1 - pil, z0 - out, x1 + out, z0 + pil],
      [x0 - out, z1 - pil, x0 + pil, z1 + out],
      [x1 - pil, z1 - pil, x1 + out, z1 + out],
    ] as const) fx.solid(px0, 0, pz0, px1, midTop, pz1, pCol);
  }
  // a tiled hip roof instead of a parapet and a flat roof's clutter, sometimes with a chimney through it
  if (hip) {
    let roofTop = hipRoof(fx, x0, z0, x1, z1, top + ROOF_EPS, TILES[Math.floor(rnd(72) * TILES.length) % TILES.length]);
    if (rnd(73) < 0.45 && x1 - x0 > 0.8 && z1 - z0 > 0.8) {
      const px = x0 + (x1 - x0) * (0.25 + rnd(74) * 0.5);
      const pz = z0 + (z1 - z0) * (0.3 + rnd(75) * 0.15);
      const ch = roofTop - top + 0.12;
      fx.solid(px - 0.07, top, pz - 0.07, px + 0.07, top + ch, pz + 0.07, '#8a6450');
      fx.solid(px - 0.09, top + ch, pz - 0.09, px + 0.09, top + ch + 0.05, pz + 0.09, '#5c4a40');
      roofTop = Math.max(roofTop, top + ch + 0.05);
    }
    return roofTop;
  }
  // parapet (taller / thicker so it reads at street zoom)
  const pt = 0.08;
  const ph = 0.16;
  const para = shade(look.band, -0.05);
  const deck = top + ROOF_EPS;
  const rx0 = x0 + stepIn;
  const rx1 = x1 - stepIn;
  const rz0 = z0 + stepIn;
  const rz1 = z1 - stepIn;
  fx.solid(rx0, deck, rz0, rx1, deck + ph, rz0 + pt, para);
  fx.solid(rx0, deck, rz1 - pt, rx1, deck + ph, rz1, para);
  fx.solid(rx0, deck, rz0 + pt, rx0 + pt, deck + ph, rz1 - pt, para);
  fx.solid(rx1 - pt, deck, rz0 + pt, rx1, deck + ph, rz1 - pt, para);
  // some roofs carry a lit band along the parapet's top: warm or cool white, now and then a teal or a rose, glowing at
  // night (Facades.accent, no mesh of its own)
  if (h >= ACCENT_MIN_STOREYS && rnd(90) < ACCENT_SHARE) {
    const ac = ACCENT_COLOURS[Math.floor(rnd(91) * ACCENT_COLOURS.length) % ACCENT_COLOURS.length];
    const ay = deck + ph;
    fx.accent(rx0, ay, rz0, rx1, ay + ACCENT_H, rz0 + pt, ac);
    fx.accent(rx0, ay, rz1 - pt, rx1, ay + ACCENT_H, rz1, ac);
    fx.accent(rx0, ay, rz0 + pt, rx0 + pt, ay + ACCENT_H, rz1 - pt, ac);
    fx.accent(rx1 - pt, ay, rz0 + pt, rx1, ay + ACCENT_H, rz1 - pt, ac);
  }
  const roofY = deck;
  const ix0 = rx0 + 0.2;
  const ix1 = rx1 - 0.2;
  const iz0 = rz0 + 0.2;
  const iz1 = rz1 - 0.2;
  let high = deck + ph;
  if (ix1 - ix0 < 0.35 || iz1 - iz0 < 0.35) return high;
  const at = (k: number, lo: number, hi: number) => lo + (hi - lo) * rnd(k);
  const roofUse = rnd(80);
  const green = roofUse < 0.2 && ix1 - ix0 > 0.6 && iz1 - iz0 > 0.6;
  const solar = !green && roofUse > 0.76 && ix1 - ix0 > 0.7 && iz1 - iz0 > 0.5;
  // a planted roof: a green bed over most of the deck and a few planters (under the hut and the boxes, which stand on it)
  if (green) {
    fx.solid(ix0, roofY, iz0, ix1, roofY + 0.035, iz1, rnd(81) < 0.5 ? '#6f9152' : '#7c9a5a');
    const beds = 2 + Math.floor(rnd(82) * 2);
    for (let i = 0; i < beds; i++) {
      const bx = at(83 + i, ix0 + 0.12, ix1 - 0.12);
      const bz = at(86 + i, iz0 + 0.12, iz1 - 0.12);
      fx.solid(bx - 0.1, roofY, bz - 0.1, bx + 0.1, roofY + 0.14, bz + 0.1, '#577a40');
    }
    high = Math.max(high, roofY + 0.14);
  }
  // the stair hut's place, kept clear of the solar rows
  const hw = Math.min(0.42, (ix1 - ix0) * 0.38);
  const hd = Math.min(0.34, (iz1 - iz0) * 0.38);
  const hutX = at(11, ix0 + hw, ix1 - hw);
  const hutZ = at(12, iz0 + hd, iz1 - hd);
  const hut = rnd(10) < 0.75;
  // rows of solar panels, dark blue, across the deck where the hut is not
  if (solar) {
    const rows = Math.max(1, Math.min(4, Math.floor((iz1 - iz0) / 0.3)));
    const step = (iz1 - iz0) / rows;
    for (let i = 0; i < rows; i++) {
      const pz0 = iz0 + i * step + 0.04;
      const pz1 = pz0 + Math.min(0.2, step - 0.08);
      if (hut && pz1 > hutZ - hd - 0.05 && pz0 < hutZ + hd + 0.05) {
        // split the row round the hut
        if (hutX - hw - 0.05 - ix0 > 0.25) fx.solid(ix0, roofY + 0.06, pz0, hutX - hw - 0.05, roofY + 0.1, pz1, '#2e4466');
        if (ix1 - (hutX + hw + 0.05) > 0.25) fx.solid(hutX + hw + 0.05, roofY + 0.06, pz0, ix1, roofY + 0.1, pz1, '#2e4466');
      } else fx.solid(ix0, roofY + 0.06, pz0, ix1, roofY + 0.1, pz1, '#2e4466');
    }
    high = Math.max(high, roofY + 0.1);
  }
  // stair hut — big enough to read when zoomed (was invisible dust)
  if (hut) {
    const px = hutX;
    const pz = hutZ;
    fx.solid(px - hw, roofY, pz - hd, px + hw, roofY + 0.48, pz + hd, shade(wall, -0.06));
    fx.solid(px - hw - 0.03, roofY + 0.48, pz - hd - 0.03, px + hw + 0.03, roofY + 0.55, pz + hd + 0.03, look.roof);
    high = Math.max(high, roofY + 0.55);
  }
  // HVAC — chunky (AFK rooftop clutter)
  const acs = solar ? 0 : Math.min(4, 1 + Math.floor((ix1 - ix0) * (iz1 - iz0) * 0.35 + rnd(13) * 1.5));
  for (let i = 0; i < acs; i++) {
    const aw = 0.16 + rnd(20 + i) * 0.1;
    const ad = 0.12 + rnd(30 + i) * 0.08;
    const ah = 0.18 + rnd(60 + i) * 0.1;
    const px = at(40 + i, ix0 + aw, ix1 - aw);
    const pz = at(50 + i, iz0 + ad, iz1 - ad);
    fx.solid(px - aw, roofY, pz - ad, px + aw, roofY + ah, pz + ad, i % 2 ? '#9aa3ab' : '#b8c0c6');
  }
  // water tank (box, not prism — fewer tris, still reads)
  if (!solar && h >= 3 && rnd(14) < 0.55 && ix1 - ix0 > 0.6 && iz1 - iz0 > 0.6) {
    const px = at(15, ix0 + 0.28, ix1 - 0.28);
    const pz = at(16, iz0 + 0.28, iz1 - 0.28);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) fx.solid(px + sx * 0.16 - 0.02, roofY, pz + sz * 0.16 - 0.02, px + sx * 0.16 + 0.02, roofY + 0.22, pz + sz * 0.16 + 0.02, '#5c5a58');
    fx.solid(px - 0.22, roofY + 0.22, pz - 0.22, px + 0.22, roofY + 0.58, pz + 0.22, rnd(17) < 0.5 ? '#8c6e50' : '#9aa5ae');
    fx.solid(px - 0.06, roofY + 0.58, pz - 0.06, px + 0.06, roofY + 0.68, pz + 0.06, '#5c5a58');
    high = Math.max(high, roofY + 0.68);
  }
  // flue / chimney
  if (h >= 4 && rnd(22) < 0.5) {
    const px = at(23, ix0 + 0.12, ix1 - 0.12);
    const pz = at(24, iz0 + 0.12, iz1 - 0.12);
    fx.solid(px - 0.07, roofY, pz - 0.07, px + 0.07, roofY + 0.55, pz + 0.07, '#7a6a5c');
    fx.solid(px - 0.09, roofY + 0.55, pz - 0.09, px + 0.09, roofY + 0.62, pz + 0.09, '#5c5048');
    high = Math.max(high, roofY + 0.62);
  }
  // aerial
  if (h >= 6 && rnd(18) < 0.55) {
    const px = at(19, ix0 + 0.1, ix1 - 0.1);
    const pz = at(21, iz0 + 0.1, iz1 - 0.1);
    fx.solid(px - 0.018, roofY, pz - 0.018, px + 0.018, roofY + 1.05, pz + 0.018, '#b9bdc4');
    fx.solid(px - 0.16, roofY + 0.72, pz - 0.012, px + 0.16, roofY + 0.76, pz + 0.012, '#b9bdc4');
    high = Math.max(high, roofY + 1.05);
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
  for (const b of list) {
    const mx = b.x0 + b.w / 2;
    const my = b.y0 + b.d / 2;
    // a building of the City Kit where one fits and the kit is here (cityKit.ts); its own block otherwise
    const kit = addKitBuilding(fx, { cx: mx - cx, cz: my - cz, w: b.w - 2 * WALL_INSET, d: b.d - 2 * WALL_INSET, h: SHOP_FLOOR + (b.h - 1) * FLOOR, seed: b.seed });
    top = Math.max(top, kit || addBlock(fx, b, mx - cx, my - cz, joinedOf(b)));
  }
  return { body: fx.build(), x: cx, z: cz, hx: (bx1 - bx0) / 2, hz: (by1 - by0) / 2, top };
}
