// The learner's own house in the town (data/townHomeSite.ts; docs/town.md "Nhà riêng"): one warm room to live in with
// a family, not a lock-up. Built from what was bought (data/townHome.ts HOME_ITEMS ids), the wedding photo while
// married, a small bed for each child; where each thing stands is ./homeLayout.ts. Empty, it is still a room: boards,
// wallpaper over a wainscot, two windows with curtains, the front door, a ceiling lamp and a clock.

import { Matrix4 } from 'three';
import type { HomeFurnish } from '../../../../../data/townHomeSite';
import { homeFloor, homeWall } from '../../../../../data/townHome';
import { arrange, defaultPiece, placed, type HomeArrangement, type Piece } from '../../../home/homeArrange';
import { shapes } from '../../scene/merge';
import { C } from '../../scene/palette3d';
import { facing, people, picture, shell, wallClock, windowAt, type Cast, type Room, type RoomSet } from '../build';
import { books, chair, cup, floorLamp, pendant, plant, potPlant, rug, shelfUnit, sofa, table } from '../furniture';
import { HOME_HEADING as HD, HOME_PLACES as P, HOME_WALL, KID_BEDS } from './homeLayout';

/** A bed: frame, mattress, a blanket over most of it, pillows at the head (the head towards −x: the left wall). */
function bed(r: Room, x: number, z: number, hx: number, hz: number, blanket: string, pillows: number, frame: string = C.woodDark): void {
  const f = r.furn;
  const len = hx * 2;
  const wide = hz * 2;
  const kid = pillows === 1;
  f.add(shapes.box(len, 0.14, wide, 0.03, 2), frame, { x, y: 0.09, z });
  f.add(shapes.box(len - 0.06, 0.09, wide - 0.06, 0.04, 2), C.cream, { x, y: 0.2, z }, { ao: false });
  f.add(shapes.box(len * 0.62, 0.05, wide - 0.02, 0.03, 2), blanket, { x: x + len * 0.19, y: 0.26, z }, { ao: false });
  // a folded edge of the blanket
  f.add(shapes.box(0.08, 0.055, wide - 0.01, 0.025, 2), C.white, { x: x - len * 0.12, y: 0.265, z }, { ao: false });
  const pw = (wide - 0.12) / pillows;
  for (let i = 0; i < pillows; i++) f.add(shapes.box(0.2, 0.07, pw - 0.04, 0.035, 2), C.white, { x: x - hx + 0.16, y: 0.27, z: z - wide / 2 + 0.06 + pw * (i + 0.5) }, { ao: false });
  // the headboard against the wall, a low footboard (a cot has rails along its sides)
  f.add(shapes.box(0.06, kid ? 0.36 : 0.46, wide, 0.02, 1), frame, { x: x - hx + 0.03, y: kid ? 0.2 : 0.25, z });
  f.add(shapes.box(0.05, 0.24, wide, 0.02, 1), frame, { x: x + hx - 0.03, y: 0.14, z }, { ao: false });
  if (kid) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) f.add(shapes.cyl(0.008, 0.008, 0.12, 4), frame, { x: x - hx * 0.6 + k * hx * 0.4, y: 0.3, z: z + s * (hz - 0.02) }, { ao: false });
  r.block(x, z, hx, hz, kid ? 'kid-bed' : 'bed');
}

/** A low cabinet against the back wall (two doors, a top), its top's height returned. */
function cabinet(r: Room, x: number, z: number, hx: number, hz: number, body: string): number {
  const f = r.furn;
  const h = 0.4;
  f.add(shapes.box(hx * 2, h - 0.03, hz * 2, 0.02, 1), body, { x, y: (h - 0.03) / 2, z });
  f.add(shapes.box(hx * 2 + 0.04, 0.035, hz * 2 + 0.03, 0.012, 1), C.woodDark, { x, y: h - 0.015, z }, { ao: false });
  for (const s of [-1, 1]) {
    f.add(shapes.box(hx - 0.05, h - 0.12, 0.012, 0.006, 1), body, { x: x + s * (hx / 2), y: h / 2, z: z + hz + 0.006 }, { ao: false, shade: 0.06 });
    f.add(shapes.sphere(0.014, 6, 4), C.mustard, { x: x + s * 0.04, y: h / 2 + 0.02, z: z + hz + 0.02 }, { ao: false });
  }
  r.block(x, z, hx, hz, 'cabinet');
  return h;
}

/**
 * The matrix that takes a thing from its first place (homeLayout.ts, where its builder draws it) to where the learner
 * put it (homeArrange.ts): a quarter turn about its middle and a move on the floor; a picture slides along its wall.
 */
export function pieceMatrix(to: Piece, out = new Matrix4()): Matrix4 | null {
  const from = defaultPiece(to.id);
  if (!from) return null;
  if (to.kind === 'wall') return to.wall === 'left' ? out.makeTranslation(0, 0, to.x - from.x) : out.makeTranslation(to.x - from.x, 0, 0);
  return out.makeTranslation(to.x, 0, to.z).multiply(_turn.makeRotationY((to.r * Math.PI) / 2)).multiply(_back.makeTranslation(-from.x, 0, -from.z));
}
const _turn = new Matrix4();
const _back = new Matrix4();
const _m = new Matrix4();
const _s = new Matrix4();

/**
 * Build a thing (homeArrange.ts) as a part of the room of its own (build.ts Room.part): drawn at its first place as
 * before, placed where the learner put it by one matrix, and moved later without building anything (placeHome).
 */
function at(r: Room, id: string, to: Piece | undefined, build: () => void): void {
  const M = to ? pieceMatrix(to) : null;
  if (!M) return;
  r.part(id, M, build);
}

/** The marks under the thing picked up while arranging (green: fits, red: does not): unit boxes, scaled to it. */
const MARKS = { ok: 'mark-ok', no: 'mark-no' } as const;

/** Where everything stands for this house as it is now, and the thing picked up where it would go. */
function planOf(home: HomeFurnish): { plan: HomeArrangement; pieces: Map<string, Piece>; pick: Piece | null } {
  const plan = arrange(home.owned, home.married, home.kids, home.look ?? null);
  const pieces = new Map(plan.pieces.map((p) => [p.id, p]));
  const pick = home.pick ? placed(home.pick.id, home.pick.x, home.pick.z, home.pick.r) : null;
  if (pick) pieces.set(pick.id, pick);
  return { plan, pieces, pick };
}

/**
 * What the room is built from (RoomSet.key): the wall, the floor, married or not, the children and which things stand
 * in it. Where each thing stands is not in it: a thing moved or turned is moved in place (placeHome).
 */
function keyOf(home: HomeFurnish, pieces: ReadonlyMap<string, Piece>): string {
  return JSON.stringify([home.look?.wall ?? '', home.look?.floor ?? '', home.married ? 1 : 0, home.kids, [...pieces.keys()].sort()]);
}

/** The key of the room this house would be built as (engine3d.ts keeps rooms by it). */
export function homeRoomKey(home: HomeFurnish): string {
  return keyOf(home, planOf(home).pieces);
}

/** The people's spots and the shots of a house arranged so. */
function castOf(plan: HomeArrangement): Cast {
  const kids = plan.people.kids.map((a) => facing(a.x, a.z, a.x + Math.cos(a.heading), a.z + Math.sin(a.heading), null, 0));
  return people(plan.people.spouse, plan.people.player, plan.people.guest, kids, { y: 0.5 });
}

/** The mark under the picked-up thing: its matrix (a unit box scaled to the thing), or null with nothing picked up. */
function markMatrix(pick: Piece | null, W: number, D: number): Matrix4 | null {
  if (!pick) return null;
  if (pick.kind === 'floor') return _m.makeTranslation(pick.x, 0.02, pick.z).multiply(_s.makeScale(pick.hx * 2 + 0.08, 0.012, pick.hz * 2 + 0.08));
  const w = (pick.w ?? 0.4) + 0.1;
  if (pick.wall === 'left') return _m.makeTranslation(-W / 2 + 0.012, 1.0, pick.x).multiply(_s.makeScale(0.012, 0.6, w));
  return _m.makeTranslation(pick.x, 1.1, -D / 2 + 0.012).multiply(_s.makeScale(w, 0.6, 0.012));
}

/**
 * The house as it is now put into a room built for it, without building anything (arranging: every arrow press): each
 * thing moved and turned to its place with its footprint, seats and lamp, the mark under the thing picked up, and the
 * people's spots and the shots worked out again (the stage puts everybody at them: RoomStage.refit). False = the room
 * was built for another house (a thing added or put away, the wall, the floor, married, the children): build again.
 */
export function placeHome(set: RoomSet, home: HomeFurnish): boolean {
  const { plan, pieces, pick } = planOf(home);
  if (set.key === undefined || keyOf(home, pieces) !== set.key) return false;
  for (const [id, p] of pieces) {
    const part = set.parts.get(id);
    if (!part) return false;
    part.place(pieceMatrix(p, _m));
  }
  const mark = markMatrix(pick, set.size.W, set.size.D);
  set.parts.get(MARKS.ok)?.place(mark && home.pick?.ok ? mark : null);
  set.parts.get(MARKS.no)?.place(mark && !home.pick?.ok ? mark : null);
  const c = castOf(plan);
  Object.assign(set as { -readonly [K in keyof RoomSet]: RoomSet[K] }, { host: c.host, guest: c.guest, visitor: c.visitor, extras: c.extras, shot: c.shot, shotTall: c.shotTall });
  return true;
}

export function myhome(r: Room, home: HomeFurnish): Cast {
  // the wall and the floor the learner chose (data/townHome.ts; the first of each is the house as built)
  const wl = homeWall(home.look?.wall);
  const fl = homeFloor(home.look?.floor);
  shell(r, { wall: wl.wall, wallLeft: wl.left, wainscot: wl.wainscot, wainscotH: 0.46, rail: '#f6efe2', stripes: wl.stripes, floor: fl.kind, floorA: fl.a, floorB: fl.b, tile: 0.45, skirting: C.woodDark });
  // where everything stands (homeArrange.ts): the learner's places, the thing being moved where it would go
  const { plan, pieces, pick } = planOf(home);
  r.key = keyOf(home, pieces);
  const back = -r.D / 2;

  // ── what is always there: two windows with curtains, the front door, a ceiling lamp, a clock, a coat hook
  windowAt(r, r.back(1.35, 1.02), 0.72, 0.46, { curtain: C.rose, panes: 3 });
  windowAt(r, r.left(1.45, 0.95), 0.62, 0.44, { curtain: C.rose, panes: 2 });
  // (curtains drawn to the sides of the back window)
  const cw = r.back(1.35, 1.02);
  for (const s of [-1, 1]) r.shell.add(shapes.box(0.12, 0.6, 0.03, 0.015, 1), C.rose, cw(s * 0.47, -0.02, 0.07), { ao: false });
  r.shell.add(shapes.box(1.06, 0.03, 0.03, 0.01, 1), C.woodDark, cw(0, 0.33, 0.08), { ao: false });
  // the front door on the back wall's right end: panels, a knob, a mat, the coat hook beside it
  const dp = r.back(2.32, 0);
  r.shell.add(shapes.box(0.56, 1.12, 0.04, 0.01, 1), C.trim, dp(0, 0.56, 0.02), { ao: false });
  r.shell.add(shapes.box(0.48, 1.06, 0.04, 0.015, 1), C.teal, dp(0, 0.53, 0.04), { ao: false });
  for (const y of [0.3, 0.75]) r.shell.add(shapes.box(0.34, 0.3, 0.012, 0.006, 1), C.teal, dp(0, y, 0.065), { ao: false, shade: 0.08 });
  r.shell.add(shapes.sphere(0.022, 8, 6), C.mustard, dp(-0.17, 0.52, 0.08), { ao: false });
  r.shell.add(shapes.box(0.5, 0.012, 0.26, 0.004, 1), C.plum, { x: 2.32, y: 0.007, z: back + 0.17 }, { ao: false });
  r.block(2.32, back + 0.12, 0.3, 0.12, 'door');
  pendant(r, 0.4, r.H - 0.3, 0.1, C.butter, r.H + 0.4, { wide: true });
  r.lamp(0.4, r.H - 0.4, 0.1);
  wallClock(r, r.back(1.35, 1.48), 0.1, C.woodDark, 1);

  // ── the bed (double: two pillows; a red blanket once married)
  at(r, 'home-bed', pieces.get('home-bed'), () => {
    const b = P['home-bed'];
    bed(r, b.x, b.z, b.hx, b.hz, home.married ? '#d4626b' : '#5b8fc9', 2);
  });
  // ── the children's beds (no store item: one each, up to three)
  const blankets = ['#f2b25c', '#8fcf9b', '#b79be6'];
  KID_BEDS.forEach((k, i) => at(r, `home-kid-bed-${i}`, pieces.get(`home-kid-bed-${i}`), () => bed(r, k.x, k.z, k.hx, k.hz, blankets[i], 1, C.woodLight)));

  // ── the wardrobe: tall, two doors, a hat box on top
  at(r, 'home-wardrobe', pieces.get('home-wardrobe'), () => {
    const w = P['home-wardrobe'];
    const f = r.furn;
    f.add(shapes.box(w.hx * 2, 1.24, w.hz * 2, 0.03, 2), C.wood, { x: w.x, y: 0.62, z: w.z });
    f.add(shapes.box(0.015, 1.12, 0.02), C.woodDark, { x: w.x, y: 0.64, z: w.z + w.hz + 0.005 }, { ao: false });
    for (const s of [-1, 1]) f.add(shapes.sphere(0.022, 8, 6), C.mustard, { x: w.x + s * 0.05, y: 0.66, z: w.z + w.hz + 0.02 }, { ao: false });
    f.add(shapes.box(w.hx * 2 + 0.04, 0.05, w.hz * 2 + 0.04, 0.02, 1), C.woodDark, { x: w.x, y: 1.26, z: w.z }, { ao: false });
    f.add(shapes.cyl(0.13, 0.13, 0.14, 14), C.rose, { x: w.x, y: 1.36, z: w.z }, { ao: false });
    r.block(w.x, w.z, w.hx, w.hz, 'wardrobe');
  });

  // ── the bookshelf: four boards of books, a little plant on top
  at(r, 'home-shelf', pieces.get('home-shelf'), () => {
    const s = P['home-shelf'];
    const f = r.furn;
    const sp = r.back(s.x, 0);
    const ys = shelfUnit(r, sp, s.hx * 2, 1.1, s.hz * 2, C.woodLight, 4, { back: C.wood });
    ys.slice(0, 4).forEach((y, i) => books(f, (lx, ly, lz, e = {}) => sp(lx, y + ly, lz, e), -s.hx + 0.05, s.hx * 2 - 0.1, s.hz, i * 3 + 1));
    potPlant(f, r.back(s.x, ys[4]), 0.12, s.hz, 1, C.coral);
    r.block(s.x, s.z, s.hx, s.hz, 'shelf');
  });

  // ── the radio on its cabinet: a teal set, a dial, a grille, an aerial
  at(r, 'home-radio', pieces.get('home-radio'), () => {
    const p = P['home-radio'];
    const f = r.furn;
    const top = cabinet(r, p.x, p.z, p.hx, p.hz, C.wood);
    f.add(shapes.box(0.3, 0.17, 0.15, 0.03, 2), C.teal, { x: p.x, y: top + 0.085, z: p.z }, { ao: false });
    f.add(shapes.box(0.12, 0.1, 0.01), C.stoneDark, { x: p.x - 0.06, y: top + 0.085, z: p.z + 0.076 }, { ao: false });
    f.add(shapes.cyl(0.035, 0.035, 0.012, 12), C.cream, { x: p.x + 0.08, y: top + 0.09, z: p.z + 0.08, rx: Math.PI / 2 }, { ao: false });
    f.add(shapes.cyl(0.004, 0.004, 0.3, 4), C.metal, { x: p.x + 0.12, y: top + 0.3, z: p.z - 0.04, rz: -0.4 }, { ao: false });
  });

  // ── the tape player and its rack of tapes on a cabinet
  at(r, 'home-tapes', pieces.get('home-tapes'), () => {
    const p = P['home-tapes'];
    const f = r.furn;
    const top = cabinet(r, p.x, p.z, p.hx, p.hz, C.woodLight);
    f.add(shapes.box(0.36, 0.1, 0.22, 0.02, 1), '#2c2f3a', { x: p.x - 0.14, y: top + 0.05, z: p.z }, { ao: false });
    for (const s of [-1, 1]) f.add(shapes.cyl(0.04, 0.04, 0.012, 14), C.cream, { x: p.x - 0.14 + s * 0.08, y: top + 0.106, z: p.z - 0.02 }, { ao: false });
    for (let i = 0; i < 5; i++) f.add(shapes.box(0.04, 0.02, 0.03, 0.006, 1), i === 1 ? C.red : C.stone, { x: p.x - 0.26 + i * 0.06, y: top + 0.08, z: p.z + 0.1 }, { ao: false });
    r.screens.add(shapes.box(0.08, 0.025, 0.01), '#8ff0b6', { x: p.x - 0.01, y: top + 0.07, z: p.z + 0.111 });
    // the rack: a little stand of coloured cassettes
    f.add(shapes.box(0.2, 0.2, 0.14, 0.01, 1), C.woodDark, { x: p.x + 0.2, y: top + 0.1, z: p.z - 0.02 }, { ao: false });
    const tapes = [C.red, C.navy, C.mustard, C.teal, C.plum, C.coral];
    for (let i = 0; i < 6; i++) f.add(shapes.box(0.026, 0.16, 0.1, 0.004, 1), tapes[i], { x: p.x + 0.12 + i * 0.03, y: top + 0.1, z: p.z + 0.0 }, { ao: false });
  });

  // ── the rug, the sofa facing the room, the floor lamp at its end
  at(r, 'home-rug', pieces.get('home-rug'), () => {
    const g = P['home-rug'];
    rug(r, g.x, g.z, g.hx * 2, g.hz * 2, '#c4654f', C.mustard, { stripes: '#e9b77a' });
  });
  at(r, 'home-sofa', pieces.get('home-sofa'), () => {
    const s = P['home-sofa'];
    sofa(r, s.x, s.z, HD.TO_FRONT, 3, '#7f9cc4', { cushion: '#93b0d6', pillows: [C.mustard, C.coral] });
  });
  at(r, 'home-lamp', pieces.get('home-lamp'), () => {
    const l = P['home-lamp'];
    floorLamp(r, l.x, l.z, C.butter);
  });

  // ── the dining table with four chairs, a jug of flowers, two cups
  at(r, 'home-table', pieces.get('home-table'), () => {
    const t = P['home-table'];
    const f = r.furn;
    const top = table(r, t.x, t.z, 1.0, 0.62, 0, C.woodLight, { h: 0.31 });
    for (const sx of [-0.25, 0.25]) {
      chair(r, t.x + sx, t.z - 0.5, HD.TO_FRONT, C.wood, { cushion: C.rose });
      chair(r, t.x + sx, t.z + 0.5, HD.TO_BACK, C.wood, { cushion: C.rose });
    }
    f.add(shapes.cyl(0.04, 0.05, 0.12, 10), C.sky, top(0, 0.06, 0), { ao: false });
    for (let i = 0; i < 3; i++) f.add(shapes.sphere(0.035, 8, 6), [C.rose, C.mustard, C.white][i], top(Math.cos(i * 2.1) * 0.03, 0.15, Math.sin(i * 2.1) * 0.03), { ao: false });
    cup(r, top, -0.3, 0.12, C.white, false, true);
    cup(r, top, 0.3, -0.12, C.white, false, true);
    // the table and its chairs are one footprint (./homeLayout.ts)
    r.block(t.x, t.z, t.hx, t.hz, 'table');
  });

  // ── decoration: a plant, the picture, the wedding photo
  at(r, 'home-plant', pieces.get('home-plant'), () => {
    const p = P['home-plant'];
    plant(r, p.x, p.z, 1.1, C.coral, 'tall');
  });
  at(r, 'home-picture', pieces.get('home-picture'), () => {
    const w = HOME_WALL['home-picture'];
    picture(r, r.left(w.along, w.y), w.w, w.h, C.woodDark, 'landscape', C.sky);
  });
  at(r, 'home-wedding-photo', pieces.get('home-wedding-photo'), () => {
    const w = HOME_WALL['home-wedding-photo'];
    const wp = r.back(w.along, w.y);
    // the two in white and dark under an arch of flowers, in a gold frame
    r.shell.add(shapes.box(w.w, w.h, 0.03, 0.008, 1), C.mustard, wp(0, 0, 0.015), { ao: false });
    r.shell.add(shapes.box(w.w - 0.05, w.h - 0.05, 0.02, 0.006, 1), C.cream, wp(0, 0, 0.024), { ao: false });
    r.shell.add(shapes.sphere(0.045, 8, 6), C.white, wp(-0.05, -0.06, 0.035, { s: [1, 1.6, 0.3] }), { ao: false });
    r.shell.add(shapes.sphere(0.04, 8, 6), C.navy, wp(0.05, -0.07, 0.035, { s: [1, 1.7, 0.3] }), { ao: false });
    for (const s of [-1, 1]) r.shell.add(shapes.sphere(0.022, 6, 4), C.peach, wp(s * 0.05, 0.06, 0.036, { s: [1, 1, 0.3] }), { ao: false });
    for (let i = 0; i < 5; i++) r.shell.add(shapes.sphere(0.016, 6, 4), C.rose, wp(-0.09 + i * 0.045, 0.13 - Math.abs(i - 2) * 0.012, 0.037, { s: [1, 1, 0.3] }), { ao: false });
  });

  // ── while arranging: a mark under the thing picked up, green where it fits, red where it does not (both always
  // built, unit boxes scaled to the thing: an arrow press only moves them, placeHome)
  const mark = markMatrix(pick, r.W, r.D);
  for (const [id, colour, ok] of [[MARKS.ok, '#6fcf8a', true], [MARKS.no, '#e0584f', false]] as const) {
    r.part(id, mark && !!home.pick?.ok === ok ? mark.clone() : null, () => r.shell.add(shapes.box(1, 1, 1, 0.001, 1), colour, {}, { ao: false }));
  }

  // ── who stands where: the learner on the rug, the spouse across from them (the host anchor), a guest by the
  // table (the visitor), the children before their beds (the extras); with nobody else, still framed on the learner.
  // Moved to free floor when a thing stands on their first spot (homeArrange.ts peopleSpots)
  return castOf(plan);
}

