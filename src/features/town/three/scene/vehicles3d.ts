// What can be ridden (owner, 2026-11-26: "có xe ngựa cho chạy nhanh hơn chẳng hạn", then "xe/ngựa hoặc nhiều thứ
// khác"): a bike, a scooter, a car, a horse, built in code like everything else (merge.ts shapes, vertex colours, the
// town's toon look), each facing +x with its origin on the ground under its middle. The engine (engine3d.ts) parks
// them where the world says (TownWorld.vehicles), puts the player on one (E, or the "Lên xe" button) and moves it with
// them at its own pace; the player sits (the seated pose) at its seat.

import { Mesh, type BufferGeometry, type Material, type Object3D } from 'three';
import { horseLift, makeHorse, poseHorse } from './horse3d';
import type { VehicleKind } from '../../../../data/townWorld';
import { getTownUi } from '../../townUi';
import { Merge, shapes } from './merge';
import { C } from './palette3d';

/**
 * How much bigger vehicles are drawn than their models with the VRoid avatars on (engine3d rideScale). 1 since the
 * avatars stand just under the code body's height; it was 1.55 and 1.2 for taller ones.
 */
export const RIDE_SCALE_AVATAR = 1;

/** The drawn size of a vehicle for the people look now (anime: RIDE_SCALE_AVATAR, classic: 1). */
export function rideScaleOf(): number {
  return getTownUi().people === 'anime' ? RIDE_SCALE_AVATAR : 1;
}

export interface RideSpec {
  /**
   * The player's pace riding it (tiles/s; on foot 1.6, running 2.8: sim.ts PLAYER_SPEED / PLAYER_RUN). Clearly faster
   * than a run (owner, 2026-12-10: "xe chạy chậm quá, không khác chạy bộ là mấy"): a bike 2×, a scooter or the horse
   * 2.5–3×, a car 3.5×; the garage's own faster still (data/townGarage.ts). The move is sub-stepped every 0.1 tile
   * (sim.ts moveCircle) and a frame is at most 0.05 s, so nothing goes through a wall at any of these.
   */
  speed: number;
  /** The seat's height (tile edges): the seated pose's hips there. */
  seat: number;
  /** The seat's place along the vehicle (tiles from its middle, + forward): the vehicle is drawn so the seat is under the player. */
  seatAt: number;
  /**
   * For a figure of real proportions (the VRoid avatars: chars/vrmBody.ts), who does not fill a car from its middle as
   * the round code body does: the driver's seat sideways from the vehicle's middle (tiles, the model's own +z; the
   * steering wheel is in front of it), and the top of its cushion, where such a figure's hips sit (`seat` is how low
   * the round body sinks in). Owner, 2026-11-27, on a driver between the two seats and half sunk in them: "ngồi ô tô
   * gì mà bé tí tẹo vậy, lại còn không ngồi vào ghế".
   */
  side?: number;
  seatSlim?: number;
  /**
   * For such a figure, how much further back than `seatAt` its hips go (tiles, along the vehicle): its back against the
   * seat's back, not sitting forward of it (2026-11-27, the sweep: .assets-try/previews/car-seat-2.png). The hands
   * still reach the wheel (chars/vrmBody.ts reaches from where the hips are). Negative: further forward (a scooter's
   * and a motorbike's rider, whose hands fell short of the grips: admin sheet `?states`).
   */
  seatBack?: number;
  /**
   * Vietnamese, for "Mượn …": whose it is, so riding is borrowing (owner, 2026-11-26: "chạy xe ô tô của người khác có
   * phải là cướp như gta không?": no, a shared bike, a scooter for hire, a car of Rico's taxi firm, the farm's horse).
   */
  name: string;
}

export const RIDES: Readonly<Record<VehicleKind, RideSpec>> = {
  bike: { speed: 5.6, seat: 0.4, seatAt: -0.04, name: 'xe đạp công cộng' },
  // (an avatar a little forward on the seat: from where it sat, its straight arms stopped short of the grips)
  scooter: { speed: 7.8, seat: 0.36, seatAt: -0.12, seatBack: -0.06, name: 'xe máy cho thuê' },
  car: { speed: 9.8, seat: 0.22, seatAt: -0.12, side: -0.13, seatSlim: 0.35, seatBack: 0.04, name: 'xe của hãng taxi Rico' },
  // (an avatar sits ON the jointed horse's saddle, horse3d.ts: its top is 0.72 up; the round code body keeps 0.62)
  horse: { speed: 7.2, seat: 0.62, seatAt: 0, seatSlim: 0.72, name: 'ngựa của nông trại' },
  // only bought (data/townGarage.ts): never parked for borrowing
  motorbike: { speed: 9.6, seat: 0.42, seatAt: -0.1, seatBack: -0.05, name: 'mô tô' },
  sportscar: { speed: 12, seat: 0.18, seatAt: -0.12, side: -0.14, seatSlim: 0.285, seatBack: 0.04, name: 'siêu xe' },
};

/**
 * Along-vehicle seat for each car silhouette (`car()` styles 0…7): must land in the CAB, not the cargo bed / van box.
 * Owner 2026-12-12 "ngồi đằng sau" on the pickup (style 5): cab at +0.35, old seatAt −0.12 was the open bed.
 */
export const CAR_SEAT_AT: readonly number[] = [
  -0.05, // convertible
  -0.12, // sedan (RIDES.car default)
  -0.05, // suv
  0.48, // van — front cab
  -0.05, // hatch
  0.32, // pickup — cab (bed is behind, −x)
  -0.08, // wagon
  -0.1, // coupe
];

/** Seat along +x for car colour/style index `v` (same cycle as vehicleGeometry). */
export function carSeatAt(v: number): number {
  const n = CAR_SEAT_AT.length;
  return CAR_SEAT_AT[((v % n) + n) % n];
}

/**
 * Where a rider sits relative to a vehicle's middle (world tiles) and how high the seat is, matching engine3d's
 * seatOffset / seatHeight (anime uses side / seatSlim / seatBack; classic sits in the middle on `seat`).
 * `v`: car colour/style index (pickup/van need a forward seat); ignored for other kinds.
 */
export function seatPlace(kind: VehicleKind, heading: number, v = 0): { x: number; y: number; h: number } {
  const spec = RIDES[kind];
  const k = rideScaleOf();
  const anime = getTownUi().people === 'anime';
  const side = anime ? (spec.side ?? 0) * k : 0;
  const seatAt = kind === 'car' ? carSeatAt(v) : spec.seatAt;
  const along = (seatAt - (anime ? (spec.seatBack ?? 0) : 0)) * k;
  const c = Math.cos(heading);
  const s = Math.sin(heading);
  return {
    x: c * along - s * side,
    y: s * along + c * side,
    h: (anime ? (spec.seatSlim ?? spec.seat) : spec.seat) * k,
  };
}

/** Colours a vehicle may come in (by its index: two of a kind are told apart). */
const BODY: Readonly<Record<VehicleKind, readonly string[]>> = {
  // the fourth of each: the garage's own finish (data/townGarage.ts `v: 3`)
  bike: [C.red, C.teal, C.mustard, '#24262d'],
  scooter: [C.mint, C.coral, C.sky, '#efe2c4'],
  // Readable from above (owner 2026-12-12 "cục than"): no near-black body — pastel / mid paints that keep glass+chrome contrast
  car: [
    '#f4eee4', // cream
    '#ef6f6c', // coral (was coal #1a1c22)
    '#6f9fd8', // sky
    '#5fb5b0', // teal
    '#f2c45a', // mustard
    '#a8b0bc', // silver
    '#9ad8b6', // mint
    '#c99163', // tan
    '#cdb9ef', // lilac
    '#f6a35b', // orange
    '#fff8ec', // white
    '#4b5d8c', // navy (darkest allowed — still reads as paint, not a void)
  ],
  horse: ['#8a5a3c', '#5b3a29', '#c8a070', '#efebe4'],
  motorbike: ['#c8302c'],
  // the first stays the garage's yellow; the rest are Westbay's: red, lime, orange, white, blue, purple
  sportscar: ['#f2b21e', '#e0322f', '#7fd63a', '#ff7a1a', '#f4f6fa', '#2f6fe0', '#a24fe0'],
};

const TYRE = '#2b2a30';
const CHROME = '#c8ccd6';

/** A wheel standing on the ground at (x, z) along the vehicle, `r` its radius: a tyre ring and a hub. */
function wheel(m: Merge, x: number, z: number, r: number, tube: number): void {
  m.add(shapes.torus(r - tube, tube, 18), TYRE, { x, y: r, z });
  m.add(shapes.cyl(r * 0.28, r * 0.28, tube * 1.6, 10), CHROME, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
  for (let i = 0; i < 4; i++) m.add(shapes.box(0.012, (r - tube) * 1.9, 0.012, 0.004, 1), CHROME, { x, y: r, z, rz: (i * Math.PI) / 4 }, { ao: false });
}

/** A thin bar from (x0, y0) to (x1, y1) in the vehicle's side plane (z = 0). */
function bar(m: Merge, x0: number, y0: number, x1: number, y1: number, w: number, color: string, z = 0): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  m.add(shapes.box(len, w, w, w / 3, 1), color, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, rz: Math.atan2(y1 - y0, x1 - x0) });
}

function bike(m: Merge, c: string): void {
  wheel(m, -0.27, 0, 0.16, 0.022);
  wheel(m, 0.27, 0, 0.16, 0.022);
  // the frame: a diamond, the fork, the seat post and the bars. (The saddle sits well forward and the bars come back
  // to it: an avatar's arms are short for these toy bikes, and with the saddle at -0.1 and the grips at 0.21 the rider
  // leaned to its limit with its hands 0.1 short of the grips: owner, 2026-12-15, "nhân vật không cầm tay lái mà vẫn
  // lái xe". chars/vrmBody.ts BARS.bike and RIDES.bike.seatAt follow these.)
  bar(m, -0.27, 0.16, -0.06, 0.38, 0.03, c);
  bar(m, -0.27, 0.16, 0.03, 0.17, 0.03, c);
  bar(m, 0.03, 0.17, -0.06, 0.38, 0.03, c);
  bar(m, 0.03, 0.17, 0.2, 0.4, 0.03, c);
  bar(m, -0.06, 0.38, 0.2, 0.4, 0.03, c);
  bar(m, 0.27, 0.16, 0.17, 0.46, 0.026, CHROME);
  m.add(shapes.box(0.03, 0.03, 0.3, 0.012, 1), CHROME, { x: 0.17, y: 0.47, z: 0 });
  for (const s of [-1, 1]) m.add(shapes.cyl(0.018, 0.018, 0.06, 8), TYRE, { x: 0.17, y: 0.47, z: s * 0.16, rx: Math.PI / 2 }, { ao: false });
  bar(m, -0.05, 0.37, -0.04, 0.42, 0.024, CHROME);
  m.add(shapes.box(0.12, 0.03, 0.07, 0.015, 1), TYRE, { x: -0.04, y: 0.44, z: 0 });
  // a basket on the front
  m.add(shapes.box(0.12, 0.08, 0.14, 0.015, 1), C.wood, { x: 0.33, y: 0.44, z: 0 });
}

function scooter(m: Merge, c: string): void {
  wheel(m, -0.25, 0, 0.12, 0.04);
  wheel(m, 0.27, 0, 0.12, 0.04);
  // the body: a low deck, the rear over the engine, the front shield and the steering column
  m.add(shapes.box(0.36, 0.06, 0.2, 0.025, 2), c, { x: 0.02, y: 0.17, z: 0 });
  m.add(shapes.box(0.3, 0.16, 0.22, 0.06, 2), c, { x: -0.18, y: 0.26, z: 0 });
  m.add(shapes.box(0.08, 0.3, 0.22, 0.03, 2), c, { x: 0.22, y: 0.32, z: 0, rz: -0.25 });
  m.add(shapes.box(0.26, 0.05, 0.19, 0.025, 2), TYRE, { x: -0.14, y: 0.36, z: 0 });
  bar(m, 0.27, 0.12, 0.23, 0.48, 0.03, CHROME);
  m.add(shapes.box(0.04, 0.035, 0.3, 0.015, 1), CHROME, { x: 0.23, y: 0.49, z: 0 });
  m.add(shapes.sphere(0.035, 10, 8), C.cream, { x: 0.27, y: 0.46, z: 0, s: [0.7, 1, 1] }, { ao: false });
  m.add(shapes.box(0.06, 0.04, 0.12, 0.015, 1), C.red, { x: -0.34, y: 0.3, z: 0 }, { ao: false });
}

/** Sky-tinted glass — dark enough to read as a pane, light enough on any body (owner 2026-12-12). */
const GLASS_TINT = '#7eb4d4';
const ROOF = '#5a6270';
const BUMPER = '#c8ccd6';

/** AFK-ish wheel: tyre + chrome rim + 5 spokes (owner 2026-12-11 "nhìn như xe thật"). */
function carWheels(m: Merge, track = 0.3, ax = 0.4, r = 0.125): void {
  for (const x of [-ax, ax]) for (const z of [-track, track]) {
    m.add(shapes.cyl(r, r, 0.09, 16), TYRE, { x, y: r, z, rx: Math.PI / 2 });
    m.add(shapes.cyl(r * 0.62, r * 0.62, 0.04, 14), CHROME, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
    m.add(shapes.cyl(r * 0.22, r * 0.22, 0.095, 10), '#4a4e58', { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      m.add(shapes.box(r * 0.55, 0.018, 0.02, 0.006, 1), CHROME, { x, y: r, z, rx: Math.PI / 2, rz: a }, { ao: false });
    }
  }
}

function carLights(m: Merge, nose = 0.59, tail = -0.59, track = 0.24, y = 0.28): void {
  for (const z of [-track, track]) {
    m.add(shapes.sphere(0.05, 10, 8), C.cream, { x: nose, y, z, s: [0.45, 0.9, 1] }, { ao: false });
    m.add(shapes.box(0.035, 0.06, 0.1, 0.012, 1), C.red, { x: tail, y, z }, { ao: false });
  }
}

function carBumpers(m: Merge, nose: number, tail: number, w: number, y = 0.16): void {
  m.add(shapes.box(0.05, 0.07, w, 0.02, 1), BUMPER, { x: nose, y, z: 0 }, { ao: false });
  m.add(shapes.box(0.05, 0.07, w, 0.02, 1), BUMPER, { x: tail, y, z: 0 }, { ao: false });
}

// ── the cars (owner, 2026-12-12: "mày sửa giùm mấy xe còn lại luôn đi, nhìn gớm quá") ──
// Each is drawn the way a toy car reads at a glance: a rounded body in its paint over a dark lower trim, wheels tucked
// under it, ONE block of dark tinted glass for the cabin with a roof in the paint on top (no thin panes floating on a
// box), a dark grille between the headlights, a red strip of tail lights, mirrors, a plate. Facing +x, origin on the
// ground under the middle; footprints, cabins and roof heights as before (CAR_SEAT_AT, traffic CAR_LEN, the driver's
// head under the roof).
const TRIM = '#3a3e48';
const CABIN_GLASS = '#4a5d72';
const GLASS_TOP = '#6d8299';
const LAMP = '#fff4d6';
const TAIL = '#d8343a';
const PLATE = '#f2efe6';

interface CarBody {
  /** Length along x, width along z. */
  len: number;
  w: number;
  /** Bottom and top of the painted body. */
  y0: number;
  y1: number;
  /** Where its middle is along x (a van's box sits back). */
  x?: number;
}

/** Wheels under the body: a dark tyre, a light alloy rim with a dark hub and five spokes. */
function carTyres(m: Merge, track: number, front: number, rear: number, r: number): void {
  for (const x of [front, rear]) for (const z of [-track, track]) {
    const out = Math.sign(z);
    m.add(shapes.cyl(r, r, 0.1, 18), TYRE, { x, y: r, z, rx: Math.PI / 2 });
    m.add(shapes.cyl(r * 0.56, r * 0.56, 0.104, 16), '#aeb5c0', { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
    m.add(shapes.cyl(r * 0.2, r * 0.2, 0.108, 10), '#3a3e48', { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
    for (let i = 0; i < 5; i++) m.add(shapes.box(r * 0.5, 0.016, 0.012, 0.005, 1), '#9aa1ad', { x, y: r, z: z + out * 0.052, rx: Math.PI / 2, rz: (i * Math.PI * 2) / 5 }, { ao: false });
  }
}

/** The painted body over its dark lower trim; the trim wraps the ends as bumpers. */
function carShell(m: Merge, c: string, b: CarBody): void {
  const x = b.x ?? 0;
  const h = b.y1 - b.y0;
  m.add(shapes.box(b.len, h, b.w, Math.min(0.1, h * 0.45), 3), c, { x, y: b.y0 + h / 2, z: 0 });
  m.add(shapes.box(b.len + 0.03, 0.07, b.w + 0.02, 0.03, 2), TRIM, { x, y: b.y0 + 0.02, z: 0 });
}

/**
 * The cabin: one rounded block of tinted glass from `x0` (back) to `x1` (front), `y0` to `y1`, `w` wide, a lighter line
 * along its top edge, the roof in the paint on it, and a pillar in the paint down each side at `pillar` (x; none: null).
 */
function carCabin(m: Merge, c: string, o: { x0: number; x1: number; y0: number; y1: number; w: number; pillar?: number | null; roof?: boolean }): void {
  const len = o.x1 - o.x0;
  const mid = (o.x0 + o.x1) / 2;
  const h = o.y1 - o.y0;
  const ym = o.y0 + h / 2;
  // the screens front and back are glass; the sides are open (no pane), so the driver at the wheel shows (owner,
  // 2026-12-12: a solid glass cabin hid the van's driver and the sedan's head came through its low roof)
  m.add(shapes.box(0.05, h, o.w - 0.04, 0.015, 1), CABIN_GLASS, { x: o.x1 - 0.025, y: ym, z: 0 }, { ao: false });
  m.add(shapes.box(0.05, h, o.w - 0.04, 0.015, 1), CABIN_GLASS, { x: o.x0 + 0.025, y: ym, z: 0 }, { ao: false });
  m.add(shapes.box(0.02, 0.02, o.w - 0.06, 0.008, 1), GLASS_TOP, { x: o.x1 - 0.002, y: o.y1 - 0.05, z: 0 }, { ao: false });
  // the four corner posts, and the middle one
  for (const x of [o.x0 + 0.03, o.x1 - 0.03]) for (const z of [-1, 1]) m.add(shapes.box(0.05, h, 0.05, 0.012, 1), c, { x, y: ym, z: z * (o.w / 2 - 0.025) });
  if (o.pillar !== null && o.pillar !== undefined) for (const z of [-1, 1]) m.add(shapes.box(0.05, h, 0.04, 0.012, 1), c, { x: o.pillar, y: ym, z: z * (o.w / 2 - 0.02) });
  if (o.roof !== false) m.add(shapes.box(len + 0.02, 0.05, o.w + 0.01, 0.025, 2), c, { x: mid, y: o.y1 + 0.012, z: 0 });
}

/** Front: headlights, the grille between them, a plate; mirrors at the windscreen's foot (`mx`, `my`). */
function carFace(m: Merge, nose: number, y: number, w: number, mx: number, my: number, c: string): void {
  for (const z of [-1, 1]) {
    m.add(shapes.box(0.04, 0.06, 0.15, 0.02, 1), LAMP, { x: nose, y, z: z * (w / 2 - 0.1) }, { ao: false });
    m.add(shapes.box(0.07, 0.05, 0.05, 0.02, 1), c, { x: mx, y: my, z: z * (w / 2 + 0.03) });
  }
  m.add(shapes.box(0.03, 0.06, w - 0.36, 0.015, 1), TRIM, { x: nose, y: y - 0.005, z: 0 }, { ao: false });
  m.add(shapes.box(0.02, 0.04, 0.14, 0.008, 1), PLATE, { x: nose + 0.012, y: y - 0.085, z: 0 }, { ao: false });
}

/** Back: a red strip of tail lights across, a plate under it. */
function carTail(m: Merge, tail: number, y: number, w: number): void {
  for (const z of [-1, 1]) m.add(shapes.box(0.035, 0.055, 0.14, 0.015, 1), TAIL, { x: tail, y, z: z * (w / 2 - 0.09) }, { ao: false });
  m.add(shapes.box(0.025, 0.02, w - 0.34, 0.008, 1), TAIL, { x: tail, y, z: 0 }, { ao: false });
  m.add(shapes.box(0.02, 0.04, 0.14, 0.008, 1), PLATE, { x: tail - 0.01, y: y - 0.08, z: 0 }, { ao: false });
}

/** Open convertible: the seats show, a raked screen in a frame, the hood and boot in the paint. */
function carConvertible(m: Merge, c: string): void {
  carTyres(m, 0.29, 0.4, -0.4, 0.12);
  carShell(m, c, { len: 1.24, w: 0.66, y0: 0.12, y1: 0.38 });
  // the cockpit dug into the top: a dark tub, two cream seats, the wheel
  m.add(shapes.box(0.5, 0.04, 0.54, 0.02, 1), TRIM, { x: -0.06, y: 0.38, z: 0 }, { ao: false });
  for (const z of [-0.13, 0.13]) {
    m.add(shapes.box(0.17, 0.06, 0.2, 0.025, 1), C.cream, { x: -0.13, y: 0.41, z });
    m.add(shapes.box(0.06, 0.18, 0.2, 0.025, 1), C.cream, { x: -0.23, y: 0.47, z, rz: 0.18 });
  }
  m.add(shapes.torus(0.055, 0.012, 14), TYRE, { x: 0.07, y: 0.47, z: -0.13, ry: Math.PI / 2, rz: 0.5 });
  m.add(shapes.box(0.03, 0.17, 0.6, 0.015, 1), CABIN_GLASS, { x: 0.2, y: 0.47, z: 0, rz: 0.42 }, { ao: false });
  m.add(shapes.box(0.03, 0.025, 0.62, 0.01, 1), TRIM, { x: 0.24, y: 0.555, z: 0, rz: 0.42 }, { ao: false });
  // a chrome line along each side
  for (const z of [-0.335, 0.335]) m.add(shapes.box(0.9, 0.015, 0.012, 0.005, 1), CHROME, { x: 0, y: 0.3, z }, { ao: false });
  carFace(m, 0.625, 0.27, 0.66, 0.14, 0.42, c);
  carTail(m, -0.625, 0.3, 0.66);
}

/** Saloon: a long bonnet, the cabin in the middle, a boot. */
function carSedan(m: Merge, c: string): void {
  carTyres(m, 0.3, 0.44, -0.44, 0.12);
  carShell(m, c, { len: 1.38, w: 0.68, y0: 0.12, y1: 0.4 });
  carCabin(m, c, { x0: -0.36, x1: 0.26, y0: 0.38, y1: 0.8, w: 0.62, pillar: -0.04 });
  // the raked screen and rear window
  m.add(shapes.box(0.03, 0.2, 0.58, 0.012, 1), CABIN_GLASS, { x: 0.3, y: 0.5, z: 0, rz: 0.75 }, { ao: false });
  m.add(shapes.box(0.03, 0.18, 0.58, 0.012, 1), CABIN_GLASS, { x: -0.4, y: 0.5, z: 0, rz: -0.7 }, { ao: false });
  carFace(m, 0.705, 0.3, 0.68, 0.24, 0.44, c);
  carTail(m, -0.705, 0.32, 0.68);
}

/** SUV: tall, a long glasshouse, roof rails. */
function carSuv(m: Merge, c: string): void {
  carTyres(m, 0.33, 0.42, -0.42, 0.145);
  carShell(m, c, { len: 1.28, w: 0.76, y0: 0.16, y1: 0.52 });
  carCabin(m, c, { x0: -0.6, x1: 0.32, y0: 0.5, y1: 0.86, w: 0.72, pillar: -0.12 });
  m.add(shapes.box(0.03, 0.26, 0.66, 0.012, 1), CABIN_GLASS, { x: 0.35, y: 0.67, z: 0, rz: 0.45 }, { ao: false });
  for (const z of [-0.26, 0.26]) m.add(shapes.box(0.74, 0.03, 0.035, 0.012, 1), TRIM, { x: -0.14, y: 0.92, z }, { ao: false });
  // the dark arches round the wheels make it read as an SUV
  for (const x of [0.42, -0.42]) for (const z of [-0.37, 0.37]) m.add(shapes.box(0.36, 0.06, 0.04, 0.02, 1), TRIM, { x, y: 0.31, z }, { ao: false });
  carFace(m, 0.655, 0.4, 0.76, 0.3, 0.56, c);
  carTail(m, -0.655, 0.44, 0.76);
}

/** Delivery van: a short cab in front, the tall box behind with a band of glass along it. */
function carVan(m: Merge, c: string): void {
  carTyres(m, 0.34, 0.44, -0.44, 0.14);
  carShell(m, c, { len: 1.44, w: 0.78, y0: 0.16, y1: 0.5 });
  m.add(shapes.box(1.06, 0.72, 0.76, 0.08, 3), c, { x: -0.18, y: 0.86, z: 0 });
  carCabin(m, c, { x0: 0.3, x1: 0.6, y0: 0.48, y1: 0.84, w: 0.72 });
  m.add(shapes.box(0.03, 0.3, 0.66, 0.012, 1), CABIN_GLASS, { x: 0.64, y: 0.66, z: 0, rz: 0.3 }, { ao: false });
  // the box's band of side glass, a sliding door line, the roof
  for (const z of [-0.385, 0.385]) {
    m.add(shapes.box(0.62, 0.2, 0.012, 0.006, 1), CABIN_GLASS, { x: -0.22, y: 0.92, z }, { ao: false });
    m.add(shapes.box(0.012, 0.5, 0.012, 0.004, 1), TRIM, { x: 0.12, y: 0.8, z }, { ao: false });
  }
  m.add(shapes.box(1.0, 0.04, 0.7, 0.02, 1), ROOF, { x: -0.18, y: 1.23, z: 0 }, { ao: false });
  carFace(m, 0.725, 0.36, 0.78, 0.58, 0.6, c);
  carTail(m, -0.725, 0.42, 0.78);
}

/** City hatchback: short, the glasshouse running almost to its tail. */
function carHatch(m: Merge, c: string): void {
  carTyres(m, 0.28, 0.33, -0.33, 0.115);
  carShell(m, c, { len: 1.0, w: 0.64, y0: 0.12, y1: 0.38 });
  carCabin(m, c, { x0: -0.46, x1: 0.2, y0: 0.36, y1: 0.8, w: 0.6, pillar: -0.1 });
  m.add(shapes.box(0.03, 0.22, 0.56, 0.012, 1), CABIN_GLASS, { x: 0.24, y: 0.5, z: 0, rz: 0.62 }, { ao: false });
  carFace(m, 0.505, 0.28, 0.64, 0.2, 0.42, c);
  carTail(m, -0.505, 0.46, 0.64);
}

/** Pickup: the cab in front, an open bed behind with its walls in the paint. */
function carPickup(m: Merge, c: string): void {
  carTyres(m, 0.32, 0.46, -0.44, 0.14);
  carShell(m, c, { len: 1.44, w: 0.72, y0: 0.16, y1: 0.46 });
  carCabin(m, c, { x0: 0.12, x1: 0.56, y0: 0.44, y1: 0.8, w: 0.68 });
  m.add(shapes.box(0.03, 0.26, 0.62, 0.012, 1), CABIN_GLASS, { x: 0.6, y: 0.6, z: 0, rz: 0.35 }, { ao: false });
  // the bed: its floor in the trim, the walls and tailgate in the paint
  m.add(shapes.box(0.68, 0.02, 0.62, 0.008, 1), TRIM, { x: -0.36, y: 0.47, z: 0 }, { ao: false });
  for (const z of [-0.33, 0.33]) m.add(shapes.box(0.7, 0.14, 0.05, 0.02, 1), c, { x: -0.35, y: 0.52, z });
  m.add(shapes.box(0.05, 0.14, 0.7, 0.02, 1), c, { x: -0.7, y: 0.52, z: 0 });
  carFace(m, 0.725, 0.36, 0.72, 0.5, 0.52, c);
  carTail(m, -0.725, 0.4, 0.72);
}

/** Estate: the long glasshouse to the tail, rails on the roof. */
function carWagon(m: Merge, c: string): void {
  carTyres(m, 0.3, 0.48, -0.46, 0.125);
  carShell(m, c, { len: 1.5, w: 0.68, y0: 0.12, y1: 0.4 });
  carCabin(m, c, { x0: -0.72, x1: 0.32, y0: 0.38, y1: 0.8, w: 0.64, pillar: -0.06 });
  m.add(shapes.box(0.03, 0.22, 0.6, 0.012, 1), CABIN_GLASS, { x: 0.36, y: 0.5, z: 0, rz: 0.7 }, { ao: false });
  for (const z of [-0.23, 0.23]) m.add(shapes.box(0.86, 0.025, 0.03, 0.01, 1), CHROME, { x: -0.2, y: 0.75, z }, { ao: false });
  carFace(m, 0.765, 0.3, 0.68, 0.3, 0.44, c);
  carTail(m, -0.765, 0.36, 0.68);
}

/** Coupé: low, two doors, a fastback roof sloping to the tail. */
function carCoupe(m: Merge, c: string): void {
  carTyres(m, 0.32, 0.42, -0.42, 0.125);
  carShell(m, c, { len: 1.34, w: 0.72, y0: 0.11, y1: 0.33 });
  carCabin(m, c, { x0: -0.28, x1: 0.14, y0: 0.31, y1: 0.74, w: 0.62 });
  m.add(shapes.box(0.03, 0.2, 0.6, 0.012, 1), CABIN_GLASS, { x: 0.2, y: 0.42, z: 0, rz: 0.95 }, { ao: false });
  m.add(shapes.box(0.03, 0.34, 0.6, 0.012, 1), CABIN_GLASS, { x: -0.42, y: 0.42, z: 0, rz: -1.05 }, { ao: false });
  // a small lip on the boot
  m.add(shapes.box(0.1, 0.02, 0.6, 0.008, 1), TRIM, { x: -0.62, y: 0.345, z: 0 }, { ao: false });
  carFace(m, 0.685, 0.25, 0.72, 0.1, 0.36, c);
  carTail(m, -0.685, 0.27, 0.72);
}

/** How many car silhouettes `v` cycles through (colour is independent). */
export const CAR_STYLES = 8;

/** `v`: colour from BODY.car, silhouette from CAR_STYLES — must look different at a glance (owner 2026-12-11). */
function car(m: Merge, c: string, v: number): void {
  const style = ((v % CAR_STYLES) + CAR_STYLES) % CAR_STYLES;
  if (style === 0) carConvertible(m, c);
  else if (style === 1) carSedan(m, c);
  else if (style === 2) carSuv(m, c);
  else if (style === 3) carVan(m, c);
  else if (style === 4) carHatch(m, c);
  else if (style === 5) carPickup(m, c);
  else if (style === 6) carWagon(m, c);
  else carCoupe(m, c);
}

function horse(m: Merge, c: string): void {
  const dark = '#3b2a22';
  // the body, the neck and head, the legs, the tail; a saddle with a blanket
  m.add(shapes.sphere(0.2, 16, 12), c, { x: 0, y: 0.52, z: 0, s: [1.55, 0.95, 0.85] });
  bar(m, 0.24, 0.58, 0.38, 0.84, 0.13, c);
  m.add(shapes.box(0.26, 0.11, 0.12, 0.05, 2), c, { x: 0.46, y: 0.86, z: 0, rz: -0.55 });
  m.add(shapes.box(0.06, 0.04, 0.1, 0.015, 1), dark, { x: 0.56, y: 0.79, z: 0, rz: -0.55 }, { ao: false });
  for (const z of [-0.035, 0.035]) m.add(shapes.cone(0.025, 0.07, 6), c, { x: 0.37, y: 0.97, z });
  for (const z of [-0.05, 0.05]) m.add(shapes.sphere(0.014, 6, 5), dark, { x: 0.46, y: 0.9, z: z * 1.3 }, { ao: false });
  bar(m, 0.17, 0.66, 0.36, 0.92, 0.05, dark, 0);
  for (const [x, z] of [
    [0.2, -0.08],
    [0.2, 0.08],
    [-0.2, -0.08],
    [-0.2, 0.08],
  ] as const) {
    m.add(shapes.cyl(0.035, 0.03, 0.4, 8), c, { x, y: 0.2, z });
    m.add(shapes.cyl(0.036, 0.036, 0.05, 8), dark, { x, y: 0.025, z }, { ao: false });
  }
  bar(m, -0.3, 0.56, -0.42, 0.3, 0.05, dark);
  m.add(shapes.box(0.26, 0.03, 0.3, 0.012, 1), C.red, { x: 0, y: 0.69, z: 0 });
  m.add(shapes.box(0.2, 0.06, 0.2, 0.03, 2), '#6b4430', { x: 0, y: 0.72, z: 0 });
}

function motorbike(m: Merge, c: string): void {
  wheel(m, -0.31, 0, 0.17, 0.05);
  wheel(m, 0.33, 0, 0.17, 0.05);
  const black = '#1c1d22';
  // the engine and frame low in the middle, the tank, the long seat, the tail
  m.add(shapes.box(0.26, 0.17, 0.16, 0.04, 2), '#3a3c44', { x: 0, y: 0.25, z: 0 });
  for (const z of [-0.09, 0.09]) m.add(shapes.cyl(0.035, 0.035, 0.12, 10), CHROME, { x: 0.02, y: 0.25, z, rx: Math.PI / 2 }, { ao: false });
  m.add(shapes.sphere(0.13, 14, 10), c, { x: 0.1, y: 0.42, z: 0, s: [1.35, 0.7, 0.85] });
  m.add(shapes.box(0.34, 0.06, 0.18, 0.03, 2), black, { x: -0.17, y: 0.43, z: 0 });
  m.add(shapes.box(0.2, 0.07, 0.15, 0.03, 2), c, { x: -0.36, y: 0.42, z: 0, rz: 0.2 });
  bar(m, -0.31, 0.17, -0.08, 0.34, 0.04, black);
  // the exhaust along the right side, up to the tail
  bar(m, 0.02, 0.18, -0.4, 0.26, 0.045, CHROME, 0.11);
  // the fork, the bars, the headlight
  for (const z of [-0.06, 0.06]) bar(m, 0.33, 0.17, 0.25, 0.53, 0.032, CHROME, z);
  m.add(shapes.box(0.04, 0.035, 0.36, 0.015, 1), CHROME, { x: 0.24, y: 0.56, z: 0 });
  for (const s of [-1, 1]) m.add(shapes.cyl(0.02, 0.02, 0.07, 8), black, { x: 0.24, y: 0.56, z: s * 0.19, rx: Math.PI / 2 }, { ao: false });
  m.add(shapes.sphere(0.05, 12, 8), C.cream, { x: 0.32, y: 0.48, z: 0, s: [0.7, 1, 1] }, { ao: false });
  m.add(shapes.box(0.04, 0.03, 0.1, 0.012, 1), C.red, { x: -0.46, y: 0.44, z: 0 }, { ao: false });
}

/**
 * A wedge supercar (owner, 2026-12-12: "không có siêu xe nào à? toàn mấy xe nhìn chán òm"): low and wide, a sharp
 * nose with a splitter, black intakes behind the doors, an open cockpit with a roll hoop (the driver sits in it, so no
 * roof: a chibi head would come through one), louvres on the engine cover, a big wing, a diffuser, LED strips front and
 * back, a racing stripe. `v`: its colour (BODY.sportscar); the stripe is white, or dark on a white car.
 */
function sportscar(m: Merge, c: string): void {
  const black = '#1c1d22';
  const carbon = '#2e3038';
  const stripe = c === '#f4f6fa' ? '#2e3038' : '#f6f7fb';
  // wheels: wide tyres, big multi-spoke rims, a red brake caliper behind
  for (const x of [-0.45, 0.46]) for (const z of [-0.34, 0.34]) {
    const r = x < 0 ? 0.145 : 0.135;
    m.add(shapes.cyl(r, r, 0.12, 18), TYRE, { x, y: r, z, rx: Math.PI / 2 });
    m.add(shapes.cyl(r * 0.7, r * 0.7, 0.125, 16), '#d4d8e0', { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
    m.add(shapes.cyl(r * 0.2, r * 0.2, 0.13, 10), carbon, { x, y: r, z, rx: Math.PI / 2 }, { ao: false });
    for (let i = 0; i < 6; i++) m.add(shapes.box(r * 0.62, 0.014, 0.018, 0.005, 1), carbon, { x, y: r, z: z + Math.sign(z) * 0.062, rx: Math.PI / 2, rz: (i * Math.PI) / 3 }, { ao: false });
    m.add(shapes.box(0.06, 0.05, 0.02, 0.01, 1), '#d8282c', { x: x + 0.04, y: r + 0.04, z: z - Math.sign(z) * 0.05 }, { ao: false });
  }
  // the body: a low slab, wheel arches, the long nose sloping to a splitter, the engine deck rising to the tail
  m.add(shapes.box(1.46, 0.14, 0.76, 0.06, 3), c, { x: 0, y: 0.19, z: 0 });
  for (const x of [-0.45, 0.46]) for (const z of [-0.33, 0.33]) m.add(shapes.box(0.36, 0.1, 0.12, 0.05, 2), c, { x, y: 0.27, z });
  m.add(shapes.box(0.52, 0.07, 0.72, 0.035, 2), c, { x: 0.44, y: 0.27, z: 0, rz: -0.16 });
  m.add(shapes.box(0.5, 0.12, 0.74, 0.05, 2), c, { x: -0.44, y: 0.3, z: 0, rz: 0.05 });
  m.add(shapes.box(0.08, 0.025, 0.7, 0.01, 1), black, { x: 0.7, y: 0.12, z: 0 }, { ao: false });
  // the stripe along the nose and the deck
  for (const z of [-0.07, 0.07]) {
    m.add(shapes.box(0.5, 0.008, 0.06, 0.003, 1), stripe, { x: 0.44, y: 0.31, z, rz: -0.16 }, { ao: false });
    m.add(shapes.box(0.44, 0.008, 0.06, 0.003, 1), stripe, { x: -0.44, y: 0.365, z, rz: 0.05 }, { ao: false });
  }
  // intakes behind the doors, and the side skirts
  for (const z of [-0.385, 0.385]) {
    m.add(shapes.box(0.26, 0.1, 0.02, 0.01, 1), black, { x: -0.2, y: 0.25, z, rz: 0.25 }, { ao: false });
    m.add(shapes.box(0.62, 0.03, 0.02, 0.008, 1), carbon, { x: 0, y: 0.12, z }, { ao: false });
  }
  // the cockpit: a low raked screen, two bucket seats, the wheel, a roll hoop behind
  m.add(shapes.box(0.03, 0.13, 0.64, 0.012, 1), GLASS_TINT, { x: 0.15, y: 0.37, z: 0, rz: 0.75 }, { ao: false });
  m.add(shapes.box(0.02, 0.02, 0.66, 0.008, 1), black, { x: 0.2, y: 0.32, z: 0 }, { ao: false });
  for (const z of [-0.14, 0.14]) {
    m.add(shapes.box(0.17, 0.05, 0.2, 0.025, 1), black, { x: -0.1, y: 0.27, z });
    m.add(shapes.box(0.05, 0.18, 0.2, 0.025, 1), black, { x: -0.21, y: 0.35, z, rz: 0.28 });
    m.add(shapes.box(0.012, 0.14, 0.03, 0.005, 1), '#d8282c', { x: -0.185, y: 0.36, z, rz: 0.28 }, { ao: false });
  }
  m.add(shapes.torus(0.055, 0.012, 14), black, { x: 0.03, y: 0.35, z: -0.14, ry: Math.PI / 2, rz: 0.6 });
  for (const z of [-0.24, 0.24]) m.add(shapes.box(0.04, 0.14, 0.04, 0.015, 1), carbon, { x: -0.3, y: 0.42, z });
  m.add(shapes.box(0.05, 0.04, 0.52, 0.015, 1), carbon, { x: -0.3, y: 0.5, z: 0 });
  // louvres on the engine cover
  for (let i = 0; i < 4; i++) m.add(shapes.box(0.025, 0.012, 0.4, 0.004, 1), black, { x: -0.4 - i * 0.065, y: 0.37 + i * 0.004, z: 0 }, { ao: false });
  // the wing: two struts, a wide plate, end plates
  for (const z of [-0.2, 0.2]) m.add(shapes.box(0.05, 0.16, 0.03, 0.012, 1), carbon, { x: -0.64, y: 0.44, z, rz: 0.2 });
  m.add(shapes.box(0.2, 0.025, 0.84, 0.01, 1), carbon, { x: -0.68, y: 0.535, z: 0, rz: 0.08 });
  for (const z of [-0.42, 0.42]) m.add(shapes.box(0.22, 0.1, 0.015, 0.006, 1), c, { x: -0.68, y: 0.52, z });
  // the diffuser and four exhausts
  m.add(shapes.box(0.12, 0.06, 0.6, 0.02, 1), carbon, { x: -0.72, y: 0.13, z: 0 }, { ao: false });
  for (const z of [-0.18, -0.06, 0.06, 0.18]) m.add(shapes.box(0.1, 0.05, 0.012, 0.004, 1), black, { x: -0.74, y: 0.12, z }, { ao: false });
  for (const z of [-0.13, -0.05, 0.05, 0.13]) m.add(shapes.cyl(0.026, 0.026, 0.06, 10), CHROME, { x: -0.75, y: 0.2, z, rz: Math.PI / 2 }, { ao: false });
  // LED strips: thin and wide headlights, a light bar across the tail
  for (const z of [-0.25, 0.25]) m.add(shapes.box(0.03, 0.025, 0.18, 0.01, 1), C.cream, { x: 0.7, y: 0.22, z, ry: z > 0 ? -0.25 : 0.25 }, { ao: false });
  m.add(shapes.box(0.025, 0.03, 0.66, 0.01, 1), C.red, { x: -0.735, y: 0.3, z: 0 }, { ao: false });
}

/** The model of a vehicle (`v`: which of its colours), facing +x, origin on the ground under its middle. */
export function vehicleGeometry(kind: VehicleKind, v: number): BufferGeometry | null {
  const m = new Merge();
  const colours = BODY[kind];
  const c = colours[((v % colours.length) + colours.length) % colours.length];
  if (kind === 'bike') bike(m, c);
  else if (kind === 'scooter') scooter(m, c);
  else if (kind === 'car') car(m, c, v);
  else if (kind === 'motorbike') motorbike(m, c);
  else if (kind === 'sportscar') sportscar(m, c);
  else horse(m, c);
  return m.build();
}

/**
 * Westbay patrol car: white sedan, navy stripe, roof lightbar (lamps flash in traffic.ts).
 * Owner 2026-12-12: old mesh was vehicleGeometry('car', 1) = coral civilian ("xe cảnh sát gì như xe người bình thường").
 */
/**
 * Westbay Hospital's ambulance: a white box, a red cross on the side, a roof light. Parked at the hospital, and out
 * after a tumble.
 */
export function ambulanceVehicleGeometry(): BufferGeometry | null {
  const m = new Merge();
  carWheels(m, 0.32, 0.42, 0.13);
  m.add(shapes.box(1.45, 0.62, 0.78, 0.08, 3), '#f4f6f8', { x: -0.04, y: 0.52, z: 0 });
  m.add(shapes.box(0.42, 0.36, 0.74, 0.06, 2), '#f4f6f8', { x: 0.62, y: 0.42, z: 0 });
  m.add(shapes.box(0.04, 0.22, 0.58, 0.02, 1), GLASS_TINT, { x: 0.8, y: 0.52, z: 0 }, { ao: false });
  m.add(shapes.box(0.22, 0.06, 0.4, 0.02, 1), '#1a1c24', { x: -0.02, y: 0.88, z: 0 }, { ao: false });
  // red cross on both sides
  for (const z of [-0.4, 0.4]) {
    m.add(shapes.box(0.22, 0.07, 0.02, 0.01, 1), '#e23b3b', { x: -0.08, y: 0.58, z }, { ao: false });
    m.add(shapes.box(0.07, 0.22, 0.02, 0.01, 1), '#e23b3b', { x: -0.08, y: 0.58, z }, { ao: false });
  }
  carLights(m, 0.84, -0.78, 0.28, 0.3);
  carBumpers(m, 0.86, -0.8, 0.76, 0.16);
  return m.build();
}

export function policeVehicleGeometry(): BufferGeometry | null {
  const m = new Merge();
  carSedan(m, '#eef2f8');
  // navy belt so it reads as a unit from above, not a taxi
  m.add(shapes.box(1.05, 0.1, 0.73, 0.02, 1), '#2a3f72', { x: 0, y: 0.34, z: 0 }, { ao: false });
  m.add(shapes.box(0.28, 0.06, 0.48, 0.02, 1), '#1a1c24', { x: -0.05, y: 0.85, z: 0 }, { ao: false });
  return m.build();
}

/**
 * A vehicle to put in the town: the merged model in `mat`, or for the horse a jointed one that walks, trots and
 * canters (horse3d.ts). Null when there is no model.
 */
export function vehicleMesh(kind: VehicleKind, v: number, mat: Material): Mesh | null {
  if (kind === 'horse') return makeHorse(v, mat);
  const geo = vehicleGeometry(kind, v);
  return geo ? new Mesh(geo, mat) : null;
}

/** Each frame, a vehicle that moves its parts (the horse: its gait by the ground speed); nothing for the others. */
export function poseRide(mesh: Object3D, t: number, speed: number, still: boolean): void {
  poseHorse(mesh, t, speed, still);
}

/** How far the seat is up from its rest now (a horse's back with its steps; 0 for the others). */
export const rideLift = horseLift;
