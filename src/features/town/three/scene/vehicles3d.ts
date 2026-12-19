// What can be ridden (owner, 2026-11-26: "có xe ngựa cho chạy nhanh hơn chẳng hạn", then "xe/ngựa hoặc nhiều thứ
// khác"): a bike, a scooter, a car, a horse, built in code like everything else (merge.ts shapes, vertex colours, the
// town's toon look), each facing +x with its origin on the ground under its middle. The engine (engine3d.ts) parks
// them where the world says (TownWorld.vehicles), puts the player on one (E, or the "Lên xe" button) and moves it with
// them at its own pace; the player sits (the seated pose) at its seat.

import { Mesh, type BufferGeometry, type Material, type Object3D } from 'three';
import { horseLift, makeHorse, poseHorse } from './horse3d';
import type { RidePart } from '../../engine/sim';
import type { VehicleKind } from '../../../../data/townWorld';
import { getTownUi } from '../../townUi';
import { Merge, shapes } from './merge';
import { newAmbulanceGeometry, newCarGeometry, newPoliceGeometry, newSportscar } from './carNew3d';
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
   * A long body, as circles along it from the rider's middle (tiles at the ride scale 1; sim.ts RidePart): what of it
   * the rider's circle does not cover keeps out of walls and people too. A horse: the rump, the chest, the head.
   */
  body?: readonly RidePart[];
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
  horse: { speed: 7.2, seat: 0.62, seatAt: 0, seatSlim: 0.72, body: [{ along: -0.2, r: 0.14 }, { along: 0.17, r: 0.14 }, { along: 0.43, r: 0.1 }, { along: 0.56, r: 0.07 }], name: 'ngựa của nông trại' },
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

// The cars themselves are drawn in carNew3d.ts (owner, 2026-12-18: the old ones "nhìn dị tật").

/** How many car silhouettes `v` cycles through (colour is independent). */
export const CAR_STYLES = 8;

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

/** The model of a vehicle (`v`: which of its colours), facing +x, origin on the ground under its middle. */
export function vehicleGeometry(kind: VehicleKind, v: number): BufferGeometry | null {
  const colours = BODY[kind];
  const c = colours[((v % colours.length) + colours.length) % colours.length];
  // the cars are drawn in carNew3d.ts (owner 2026-12-18: the old boxes "nhìn dị tật")
  if (kind === 'car') return newCarGeometry(v, c);
  if (kind === 'sportscar') return newSportscar(c);
  const m = new Merge();
  if (kind === 'bike') bike(m, c);
  else if (kind === 'scooter') scooter(m, c);
  else if (kind === 'motorbike') motorbike(m, c);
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
  return newAmbulanceGeometry();
}

export function policeVehicleGeometry(): BufferGeometry | null {
  return newPoliceGeometry();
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
