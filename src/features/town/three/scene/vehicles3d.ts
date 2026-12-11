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
  bike: { speed: 5.6, seat: 0.4, seatAt: -0.1, name: 'xe đạp công cộng' },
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
  sportscar: ['#f2b21e'],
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
  // the frame: a diamond, the fork, the seat post and the bars
  bar(m, -0.27, 0.16, -0.06, 0.38, 0.03, c);
  bar(m, -0.27, 0.16, 0.03, 0.17, 0.03, c);
  bar(m, 0.03, 0.17, -0.06, 0.38, 0.03, c);
  bar(m, 0.03, 0.17, 0.2, 0.4, 0.03, c);
  bar(m, -0.06, 0.38, 0.2, 0.4, 0.03, c);
  bar(m, 0.27, 0.16, 0.21, 0.46, 0.026, CHROME);
  m.add(shapes.box(0.03, 0.03, 0.3, 0.012, 1), CHROME, { x: 0.21, y: 0.47, z: 0 });
  for (const s of [-1, 1]) m.add(shapes.cyl(0.018, 0.018, 0.06, 8), TYRE, { x: 0.21, y: 0.47, z: s * 0.16, rx: Math.PI / 2 }, { ao: false });
  bar(m, -0.08, 0.36, -0.1, 0.42, 0.024, CHROME);
  m.add(shapes.box(0.12, 0.03, 0.07, 0.015, 1), TYRE, { x: -0.1, y: 0.44, z: 0 });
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

/** Open convertible — no roof, seats visible. */
function carConvertible(m: Merge, c: string): void {
  carWheels(m, 0.29, 0.4, 0.12);
  m.add(shapes.box(1.2, 0.2, 0.64, 0.08, 3), c, { x: 0, y: 0.24, z: 0 });
  m.add(shapes.box(0.38, 0.1, 0.62, 0.06, 2), c, { x: 0.4, y: 0.37, z: 0 });
  m.add(shapes.box(0.32, 0.12, 0.62, 0.06, 2), c, { x: -0.42, y: 0.37, z: 0 });
  for (const z of [-0.3, 0.3]) m.add(shapes.box(0.48, 0.1, 0.05, 0.025, 1), c, { x: -0.02, y: 0.37, z });
  m.add(shapes.box(0.03, 0.16, 0.56, 0.015, 1), GLASS_TINT, { x: 0.22, y: 0.49, z: 0, rz: 0.35 }, { ao: false });
  for (const z of [-0.13, 0.13]) {
    m.add(shapes.box(0.16, 0.06, 0.2, 0.025, 1), C.cream, { x: -0.14, y: 0.33, z });
    m.add(shapes.box(0.05, 0.16, 0.2, 0.025, 1), C.cream, { x: -0.23, y: 0.4, z, rz: 0.15 });
  }
  m.add(shapes.torus(0.06, 0.012, 14), TYRE, { x: 0.08, y: 0.45, z: -0.13, ry: Math.PI / 2, rz: 0.5 });
  carLights(m);
  carBumpers(m, 0.62, -0.62, 0.62);
}

/** Classic 3-box sedan. */
function carSedan(m: Merge, c: string): void {
  carWheels(m, 0.3, 0.44, 0.115);
  m.add(shapes.box(1.35, 0.22, 0.66, 0.07, 3), c, { x: 0, y: 0.24, z: 0 });
  m.add(shapes.box(0.44, 0.12, 0.64, 0.05, 2), c, { x: 0.44, y: 0.38, z: 0 });
  m.add(shapes.box(0.38, 0.14, 0.64, 0.05, 2), c, { x: -0.46, y: 0.4, z: 0 });
  m.add(shapes.box(0.58, 0.3, 0.6, 0.06, 2), c, { x: -0.02, y: 0.54, z: 0 });
  m.add(shapes.box(0.52, 0.035, 0.56, 0.015, 1), ROOF, { x: -0.02, y: 0.7, z: 0 }, { ao: false });
  m.add(shapes.box(0.04, 0.24, 0.54, 0.02, 1), GLASS_TINT, { x: 0.28, y: 0.54, z: 0, rz: 0.22 }, { ao: false });
  m.add(shapes.box(0.04, 0.22, 0.54, 0.02, 1), GLASS_TINT, { x: -0.32, y: 0.54, z: 0, rz: -0.18 }, { ao: false });
  for (const z of [-0.31, 0.31]) m.add(shapes.box(0.5, 0.2, 0.035, 0.012, 1), GLASS_TINT, { x: -0.02, y: 0.54, z }, { ao: false });
  carLights(m, 0.68, -0.68, 0.26);
  carBumpers(m, 0.7, -0.7, 0.64);
}

/** AFK wagon/SUV: tall cabin, tinted glass, roof rails (owner shot 2026-12-11). */
function carSuv(m: Merge, c: string): void {
  carWheels(m, 0.33, 0.4, 0.135);
  m.add(shapes.box(1.22, 0.3, 0.74, 0.08, 3), c, { x: 0, y: 0.32, z: 0 });
  m.add(shapes.box(0.95, 0.48, 0.7, 0.07, 2), c, { x: -0.04, y: 0.68, z: 0 });
  m.add(shapes.box(0.88, 0.04, 0.66, 0.015, 1), ROOF, { x: -0.04, y: 0.94, z: 0 }, { ao: false });
  // roof rails
  for (const z of [-0.24, 0.24]) {
    m.add(shapes.box(0.78, 0.03, 0.035, 0.01, 1), ROOF, { x: -0.04, y: 0.99, z }, { ao: false });
    m.add(shapes.box(0.04, 0.04, 0.04, 0.01, 1), CHROME, { x: 0.28, y: 0.97, z }, { ao: false });
    m.add(shapes.box(0.04, 0.04, 0.04, 0.01, 1), CHROME, { x: -0.36, y: 0.97, z }, { ao: false });
  }
  m.add(shapes.box(0.04, 0.36, 0.64, 0.02, 1), GLASS_TINT, { x: 0.42, y: 0.68, z: 0, rz: 0.12 }, { ao: false });
  m.add(shapes.box(0.04, 0.34, 0.64, 0.02, 1), GLASS_TINT, { x: -0.5, y: 0.68, z: 0 }, { ao: false });
  for (const z of [-0.36, 0.36]) m.add(shapes.box(0.78, 0.32, 0.035, 0.012, 1), GLASS_TINT, { x: -0.04, y: 0.68, z }, { ao: false });
  // door crease (slightly darker than body, never void-black)
  m.add(shapes.box(0.02, 0.28, 0.72, 0.008, 1), ROOF, { x: 0.08, y: 0.5, z: 0 }, { ao: false });
  carLights(m, 0.62, -0.62, 0.28, 0.3);
  carBumpers(m, 0.64, -0.64, 0.72, 0.18);
}

/** Boxy delivery van. */
function carVan(m: Merge, c: string): void {
  carWheels(m, 0.34, 0.38, 0.13);
  m.add(shapes.box(1.4, 0.34, 0.76, 0.08, 3), c, { x: 0, y: 0.34, z: 0 });
  m.add(shapes.box(0.98, 0.78, 0.74, 0.06, 2), c, { x: -0.14, y: 0.84, z: 0 });
  m.add(shapes.box(0.92, 0.04, 0.7, 0.015, 1), ROOF, { x: -0.14, y: 1.24, z: 0 }, { ao: false });
  m.add(shapes.box(0.4, 0.4, 0.72, 0.05, 2), c, { x: 0.5, y: 0.6, z: 0 });
  m.add(shapes.box(0.04, 0.3, 0.66, 0.02, 1), GLASS_TINT, { x: 0.7, y: 0.64, z: 0, rz: 0.1 }, { ao: false });
  for (const z of [-0.37, 0.37]) m.add(shapes.box(0.3, 0.28, 0.035, 0.012, 1), GLASS_TINT, { x: 0.5, y: 0.62, z }, { ao: false });
  m.add(shapes.box(0.03, 0.6, 0.72, 0.01, 1), ROOF, { x: -0.62, y: 0.8, z: 0 }, { ao: false });
  carLights(m, 0.72, -0.72, 0.3, 0.32);
  carBumpers(m, 0.74, -0.74, 0.74, 0.18);
}

/** Short city hatch. */
function carHatch(m: Merge, c: string): void {
  carWheels(m, 0.28, 0.32, 0.11);
  m.add(shapes.box(0.95, 0.22, 0.62, 0.07, 3), c, { x: 0, y: 0.24, z: 0 });
  m.add(shapes.box(0.72, 0.36, 0.58, 0.06, 2), c, { x: -0.02, y: 0.5, z: 0 });
  m.add(shapes.box(0.28, 0.1, 0.6, 0.04, 2), c, { x: 0.38, y: 0.36, z: 0 });
  m.add(shapes.box(0.04, 0.28, 0.52, 0.02, 1), GLASS_TINT, { x: 0.32, y: 0.52, z: 0, rz: 0.35 }, { ao: false });
  m.add(shapes.box(0.04, 0.3, 0.52, 0.02, 1), GLASS_TINT, { x: -0.36, y: 0.52, z: 0, rz: -0.4 }, { ao: false });
  for (const z of [-0.3, 0.3]) m.add(shapes.box(0.55, 0.24, 0.03, 0.01, 1), GLASS_TINT, { x: -0.02, y: 0.52, z }, { ao: false });
  carLights(m, 0.48, -0.48, 0.22, 0.26);
  carBumpers(m, 0.5, -0.5, 0.6);
}

/** Pickup: open bed behind the cab. */
function carPickup(m: Merge, c: string): void {
  carWheels(m, 0.32, 0.42, 0.13);
  m.add(shapes.box(1.4, 0.26, 0.7, 0.08, 3), c, { x: 0, y: 0.28, z: 0 });
  // cab
  m.add(shapes.box(0.5, 0.42, 0.68, 0.06, 2), c, { x: 0.35, y: 0.58, z: 0 });
  m.add(shapes.box(0.44, 0.035, 0.64, 0.015, 1), ROOF, { x: 0.35, y: 0.8, z: 0 }, { ao: false });
  m.add(shapes.box(0.04, 0.32, 0.62, 0.02, 1), GLASS_TINT, { x: 0.58, y: 0.58, z: 0, rz: 0.1 }, { ao: false });
  for (const z of [-0.34, 0.34]) m.add(shapes.box(0.38, 0.28, 0.03, 0.01, 1), GLASS_TINT, { x: 0.35, y: 0.58, z }, { ao: false });
  // open bed walls
  m.add(shapes.box(0.72, 0.04, 0.66, 0.015, 1), c, { x: -0.35, y: 0.42, z: 0 });
  for (const z of [-0.32, 0.32]) m.add(shapes.box(0.7, 0.18, 0.04, 0.015, 1), c, { x: -0.35, y: 0.5, z });
  m.add(shapes.box(0.04, 0.18, 0.66, 0.015, 1), c, { x: -0.7, y: 0.5, z: 0 });
  carLights(m, 0.72, -0.72, 0.28, 0.28);
  carBumpers(m, 0.74, -0.74, 0.68, 0.16);
}

/** Long estate / wagon. */
function carWagon(m: Merge, c: string): void {
  carWheels(m, 0.3, 0.48, 0.12);
  m.add(shapes.box(1.5, 0.24, 0.66, 0.07, 3), c, { x: 0, y: 0.26, z: 0 });
  m.add(shapes.box(1.05, 0.36, 0.62, 0.06, 2), c, { x: -0.08, y: 0.54, z: 0 });
  m.add(shapes.box(0.35, 0.12, 0.64, 0.05, 2), c, { x: 0.55, y: 0.38, z: 0 });
  m.add(shapes.box(0.98, 0.035, 0.58, 0.015, 1), ROOF, { x: -0.08, y: 0.74, z: 0 }, { ao: false });
  for (const z of [-0.24, 0.24]) m.add(shapes.box(0.85, 0.025, 0.03, 0.01, 1), ROOF, { x: -0.08, y: 0.78, z }, { ao: false });
  m.add(shapes.box(0.04, 0.28, 0.56, 0.02, 1), GLASS_TINT, { x: 0.42, y: 0.54, z: 0, rz: 0.2 }, { ao: false });
  m.add(shapes.box(0.04, 0.3, 0.56, 0.02, 1), GLASS_TINT, { x: -0.58, y: 0.54, z: 0 }, { ao: false });
  for (const z of [-0.32, 0.32]) m.add(shapes.box(0.9, 0.26, 0.03, 0.01, 1), GLASS_TINT, { x: -0.08, y: 0.54, z }, { ao: false });
  carLights(m, 0.76, -0.76, 0.26);
  carBumpers(m, 0.78, -0.78, 0.64);
}

/** Low sports coupe. */
function carCoupe(m: Merge, c: string): void {
  carWheels(m, 0.32, 0.4, 0.12);
  m.add(shapes.box(1.3, 0.16, 0.7, 0.07, 3), c, { x: 0, y: 0.2, z: 0 });
  m.add(shapes.box(0.5, 0.1, 0.68, 0.05, 2), c, { x: 0.38, y: 0.3, z: 0, rz: -0.15 });
  m.add(shapes.box(0.55, 0.22, 0.64, 0.05, 2), c, { x: -0.1, y: 0.4, z: 0 });
  m.add(shapes.box(0.4, 0.14, 0.68, 0.05, 2), c, { x: -0.48, y: 0.32, z: 0 });
  m.add(shapes.box(0.48, 0.03, 0.6, 0.012, 1), ROOF, { x: -0.1, y: 0.52, z: 0 }, { ao: false });
  m.add(shapes.box(0.04, 0.16, 0.58, 0.015, 1), GLASS_TINT, { x: 0.16, y: 0.42, z: 0, rz: 0.45 }, { ao: false });
  m.add(shapes.box(0.04, 0.14, 0.58, 0.015, 1), GLASS_TINT, { x: -0.36, y: 0.42, z: 0, rz: -0.35 }, { ao: false });
  for (const z of [-0.33, 0.33]) m.add(shapes.box(0.42, 0.12, 0.03, 0.01, 1), GLASS_TINT, { x: -0.1, y: 0.42, z }, { ao: false });
  carLights(m, 0.66, -0.66, 0.28, 0.24);
  carBumpers(m, 0.68, -0.68, 0.68, 0.14);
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

function sportscar(m: Merge, c: string): void {
  const black = '#1c1d22';
  for (const x of [-0.44, 0.44]) for (const z of [-0.33, 0.33]) {
    m.add(shapes.cyl(0.13, 0.13, 0.1, 16), TYRE, { x, y: 0.13, z, rx: Math.PI / 2 });
    m.add(shapes.cyl(0.08, 0.08, 0.105, 12), '#9aa0ab', { x, y: 0.13, z, rx: Math.PI / 2 }, { ao: false });
  }
  // a low, wide body: the long nose sloping down, the open cockpit, the rear over the engine, the wing
  m.add(shapes.box(1.34, 0.15, 0.72, 0.07, 3), c, { x: 0, y: 0.2, z: 0 });
  m.add(shapes.box(0.46, 0.08, 0.68, 0.05, 2), c, { x: 0.4, y: 0.29, z: 0, rz: -0.12 });
  m.add(shapes.box(0.4, 0.13, 0.7, 0.06, 2), c, { x: -0.42, y: 0.32, z: 0 });
  for (const z of [-0.33, 0.33]) m.add(shapes.box(0.5, 0.08, 0.06, 0.03, 1), c, { x: -0.02, y: 0.3, z });
  for (const z of [-0.36, 0.36]) m.add(shapes.box(0.22, 0.07, 0.02, 0.01, 1), black, { x: -0.26, y: 0.22, z }, { ao: false });
  m.add(shapes.box(0.03, 0.12, 0.62, 0.015, 1), C.glass, { x: 0.12, y: 0.38, z: 0, rz: 0.55 }, { ao: false });
  for (const z of [-0.14, 0.14]) {
    m.add(shapes.box(0.17, 0.05, 0.21, 0.025, 1), black, { x: -0.12, y: 0.27, z });
    m.add(shapes.box(0.05, 0.17, 0.21, 0.025, 1), black, { x: -0.22, y: 0.35, z, rz: 0.3 });
  }
  m.add(shapes.torus(0.055, 0.012, 14), black, { x: 0.02, y: 0.36, z: -0.14, ry: Math.PI / 2, rz: 0.6 });
  for (const z of [-0.24, 0.24]) m.add(shapes.box(0.04, 0.12, 0.04, 0.015, 1), black, { x: -0.6, y: 0.44, z });
  m.add(shapes.box(0.16, 0.025, 0.72, 0.012, 1), black, { x: -0.62, y: 0.51, z: 0 });
  for (const z of [-0.25, 0.25]) {
    m.add(shapes.box(0.03, 0.035, 0.14, 0.012, 1), C.cream, { x: 0.66, y: 0.23, z }, { ao: false });
    m.add(shapes.box(0.03, 0.035, 0.16, 0.012, 1), C.red, { x: -0.66, y: 0.28, z }, { ao: false });
  }
  for (const z of [-0.08, 0.08]) m.add(shapes.cyl(0.03, 0.03, 0.06, 10), CHROME, { x: -0.68, y: 0.16, z, rz: Math.PI / 2 }, { ao: false });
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
export function policeVehicleGeometry(): BufferGeometry | null {
  const m = new Merge();
  carSedan(m, '#eef2f8');
  // navy belt so it reads as a unit from above, not a taxi
  m.add(shapes.box(1.05, 0.1, 0.73, 0.02, 1), '#2a3f72', { x: 0, y: 0.34, z: 0 }, { ao: false });
  m.add(shapes.box(0.28, 0.06, 0.52, 0.02, 1), '#1a1c24', { x: -0.02, y: 0.78, z: 0 }, { ao: false });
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
