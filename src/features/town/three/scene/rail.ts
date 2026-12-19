// A railway out of Westbay (owner's day references, 2026-12-18: fields and a rail line past the city): two tracks from a
// station shed at the edge of the far city, west across the fields and into a tunnel under the horizon hills, a train
// out on one and a train in on the other; and a small works by the line, its two chimneys smoking. Our own plain shapes.
//
// All of it goes into the backdrop's tree mesh (no draw call of its own). The trains and the smoke move in the vertex
// shader (motion.ts): a train comes out of the shed, runs the line and goes into the tunnel (or the other way), and
// starts again only while it is wholly inside one of them, so nothing is ever seen to jump.

import type { BufferGeometry } from 'three';
import { BoxGeometry } from 'three';
import { Merge, shapes } from './merge';
import { EDGE_LIFT, RAIL_PORTAL } from './range';

/** The shed (tiles out from the island's west side, from … to); the tunnel's mouth is range.ts RAIL_PORTAL. */
export { RAIL_PORTAL };
export const RAIL_SHED_FROM = 29;
export const RAIL_SHED_TO = 34.5;
/** The two tracks either side of the line's middle (tiles). */
export const RAIL_HALF = 0.45;
/** How long a train is (tiles), and how long a run takes (seconds). */
export const TRAIN_LENGTH = 4.1;
export const TRAIN_PERIOD = 48;
/** A run: out of the shed (the whole train inside it) to wholly inside the tunnel. */
export const RAIL_RUN = RAIL_PORTAL - RAIL_SHED_TO + TRAIN_LENGTH + 1;
/** Where the train coming in waits, its nose this far inside the tunnel's mouth. */
const IN_NOSE = 0.6;
/** The works by the line: where it stands (tiles out, and off the line's middle), its chimneys' tops. */
export const WORKS_AT = { out: 37, off: 4.2 } as const;
export const CHIMNEY_TOP = 3.1;
export const PUFFS = 4;
export const PUFF_PERIOD = 11;

const cube = (w: number, h: number, d: number) => shapes.custom(`q${w},${h},${d}`, () => new BoxGeometry(w, h, d), true);

/**
 * The level the tracks are laid at: on a low bank over the cutting's floor (the ground's cells are two tiles wide, so
 * between their corners it can stand a little over the floor; the bank keeps the line and its trains clear of it).
 */
export const BED = EDGE_LIFT + 0.14;

/**
 * A train heading along x (`heading` +1 or -1): an engine and three coaches, `nose` where its nose stands, the rest
 * behind it, `z` its track.
 */
function train(m: Merge, nose: number, z: number, heading: 1 | -1, livery: string): void {
  const y = BED + 0.1;
  const at = (x: number) => nose - heading * x;
  // the engine: a long body, a lower bonnet at the front, a cab window band, the roof
  m.add(cube(1.0, 0.34, 0.34), livery, { x: at(0.55), y: y + 0.27, z }, { ao: false });
  m.add(cube(0.22, 0.24, 0.32), livery, { x: at(0.08), y: y + 0.22, z }, { ao: false, shade: 0.08 });
  m.add(cube(0.18, 0.08, 0.35), '#2b3440', { x: at(0.28), y: y + 0.38, z }, { ao: false });
  m.add(cube(0.95, 0.05, 0.3), '#d9d4c8', { x: at(0.55), y: y + 0.46, z }, { ao: false });
  // the coaches: cream with a stripe in the livery and a dark band of windows
  for (let k = 0; k < 3; k++) {
    const c = 1.12 + k * 1.0 + 0.47;
    m.add(cube(0.95, 0.32, 0.32), '#ece6d6', { x: at(c), y: y + 0.26, z }, { ao: false });
    m.add(cube(0.96, 0.05, 0.33), livery, { x: at(c), y: y + 0.16, z }, { ao: false });
    m.add(cube(0.85, 0.08, 0.33), '#34404c', { x: at(c), y: y + 0.33, z }, { ao: false });
    m.add(cube(0.9, 0.04, 0.28), '#9aa0a6', { x: at(c), y: y + 0.44, z }, { ao: false });
  }
  // the bogies' dark underside along the whole train
  m.add(cube(TRAIN_LENGTH - 0.1, 0.08, 0.24), '#2a2a2c', { x: at(TRAIN_LENGTH / 2), y: y + 0.06, z }, { ao: false });
}

/**
 * The railway, in the backdrop's frame: the line runs along -x (out from the island's west side, x = -out) at
 * z = `along` (tiles along that side). `height` is the ground's height (the cutting through the hills is level).
 */
export function buildRailway(along: number, height: (x: number, z: number) => number): BufferGeometry | null {
  const m = new Merge();
  const z0 = along;
  // ballast, sleepers and rails, from the shed's back to a little way into the tunnel
  const from = RAIL_SHED_FROM - 0.2;
  const to = RAIL_PORTAL + 1;
  const len = to - from;
  const mid = -(from + to) / 2;
  m.add(cube(len, 0.22, 2.3), '#8c8378', { x: mid, y: BED - 0.085, z: z0 }, { ao: false });
  for (const s of [-1, 1]) {
    const z = z0 + s * RAIL_HALF;
    for (let x = from + 0.2; x < to; x += 0.45) m.add(cube(0.1, 0.03, 0.5), '#5b4a3c', { x: -x, y: BED + 0.06, z }, { ao: false });
    for (const r of [-0.12, 0.12]) m.add(cube(len, 0.035, 0.035), '#c3c6ca', { x: mid, y: BED + 0.09, z: z + r }, { ao: false });
  }
  // the station shed: a long hall with a shallow pitched roof, closed at its back and sides, open towards the line
  const shedLen = RAIL_SHED_TO - RAIL_SHED_FROM;
  const shedMid = -(RAIL_SHED_FROM + RAIL_SHED_TO) / 2;
  for (const s of [-1, 1]) m.add(cube(shedLen, 0.75, 0.12), '#b8ab96', { x: shedMid, y: BED + 0.38, z: z0 + s * 1.05 });
  m.add(cube(0.12, 0.75, 2.2), '#b8ab96', { x: -RAIL_SHED_FROM, y: BED + 0.38, z: z0 });
  for (const s of [-1, 1]) m.add(cube(shedLen + 0.2, 0.06, 1.25), '#7a5a48', { x: shedMid, y: BED + 0.86, z: z0 + s * 0.55, rx: s * 0.22 });
  m.add(cube(shedLen + 0.2, 0.08, 0.16), '#6a4c3e', { x: shedMid, y: BED + 0.99, z: z0 });
  // a canopy and a clock over the mouth
  m.add(cube(0.14, 0.16, 2.3), '#8a7c68', { x: -RAIL_SHED_TO, y: BED + 0.68, z: z0 });
  m.add(shapes.cyl(0.11, 0.11, 0.04, 10), '#f4efe2', { x: -RAIL_SHED_TO - 0.08, y: BED + 0.82, z: z0, rz: Math.PI / 2 }, { ao: false });
  // the tunnel's mouth: a stone face round an arch, set into the hillside where the cutting ends
  const p = -RAIL_PORTAL;
  const face = Math.max(1.3, height(p - 1, z0));
  for (const s of [-1, 1]) m.add(cube(0.35, face + BED, 0.7), '#8b8579', { x: p, y: (face + BED) / 2, z: z0 + s * 1.0 });
  m.add(cube(0.35, Math.max(0.4, face - 0.75), 2.7), '#8b8579', { x: p, y: BED + 0.75 + Math.max(0.4, face - 0.75) / 2, z: z0 });
  m.add(cube(0.45, 0.1, 2.8), '#6f6a60', { x: p + 0.05, y: BED + 0.74, z: z0 });
  m.add(cube(0.05, 0.62, 1.6), '#1d1f22', { x: p + 0.2, y: BED + 0.38, z: z0 });
  // (and a roof over the first tiles inside, where the hill above is still low)
  m.add(cube(2.2, 0.2, 2.7), '#7d776c', { x: p - 1.1, y: BED + 0.95, z: z0 });
  for (const s of [-1, 1]) m.add(cube(2.2, 0.85 + BED, 0.3), '#7d776c', { x: p - 1.1, y: (0.85 + BED) / 2, z: z0 + s * 1.2 });
  // the trains: out on the near track (its nose at the shed's mouth, all of it inside), in on the far one (its nose at the
  // tunnel's mouth, all of it inside the hill); each runs the line once a period, the two half a period apart
  m.move({ kind: 'loop', dx: -1, dz: 0, length: RAIL_RUN, period: TRAIN_PERIOD, phase: 0 });
  train(m, -RAIL_SHED_TO + 0.05, z0 + RAIL_HALF, -1, '#b8483a');
  m.move({ kind: 'loop', dx: 1, dz: 0, length: RAIL_RUN, period: TRAIN_PERIOD, phase: 0.5 });
  train(m, -RAIL_PORTAL - IN_NOSE, z0 - RAIL_HALF, 1, '#2f6a8a');
  m.move(null);
  // the works: a brick hall with a saw-tooth roof, a yard, two banded chimneys and their smoke
  const wx = -WORKS_AT.out;
  const wz = z0 + WORKS_AT.off;
  const g = (x: number, z: number) => height(x, z) + 0.02;
  const wy = g(wx, wz);
  m.add(cube(3.4, 0.1, 2.6), '#8f8a80', { x: wx, y: wy + 0.05, z: wz }, { ao: false });
  m.add(cube(2.6, 0.75, 1.7), '#a5584a', { x: wx, y: wy + 0.47, z: wz });
  for (let k = 0; k < 4; k++) m.add(cube(0.64, 0.08, 0.95), '#6e7378', { x: wx - 0.97 + k * 0.65, y: wy + 0.98, z: wz - 0.3, rx: -0.5 });
  for (let k = 0; k < 4; k++) m.add(cube(0.64, 0.35, 0.05), '#cfe0ea', { x: wx - 0.97 + k * 0.65, y: wy + 1.0, z: wz + 0.12 }, { ao: false });
  for (let k = 0; k < 3; k++) m.add(cube(0.3, 0.28, 0.4), ['#3f6f8a', '#b8483a', '#d0a040'][k], { x: wx + 1.3, y: wy + 0.24, z: wz - 0.8 + k * 0.5 }, { ao: false });
  const chimneys = [
    [wx - 0.8, wz + 0.55],
    [wx + 0.6, wz + 0.6],
  ] as const;
  chimneys.forEach(([cx, cz], i) => {
    const top = CHIMNEY_TOP - i * 0.35;
    m.add(shapes.cyl(0.13, 0.19, top, 10), '#9a5040', { x: cx, y: wy + top / 2, z: cz });
    for (const b of [0.18, 0.45]) m.add(shapes.cyl(0.14, 0.145, 0.12, 10), '#ece8e0', { x: cx, y: wy + top - b, z: cz }, { ao: false });
    // the smoke: puffs one after another, rising and drifting off with the wind, each growing out of the chimney and
    // thinning away to nothing at the top of its rise (motion.ts puff)
    for (let k = 0; k < PUFFS; k++) {
      m.move({ kind: 'puff', rise: 3.0, r: 0.3, period: PUFF_PERIOD, phase: k / PUFFS + i * 0.37 });
      m.add(shapes.sphere(0.3, 8, 6), '#e6e4e0', { x: cx, y: wy + top + 0.1, z: cz }, { ao: false });
    }
    m.move(null);
  });
  return m.build();
}
