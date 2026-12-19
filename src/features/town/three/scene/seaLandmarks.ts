// Westbay's sea (owner, 2026-12-10, next to AFK City's: "landmark, vui chơi, cảng biển"): things out on the water that
// say "a big city on a coast" from far off: an island with a green lady holding up a torch, a container ship, a line
// of wind turbines, a container quay with red cranes, an old islet with a chapel and a clock tower. Plain merged shapes, standing far enough out that nobody walks into them, so no colliders.
//
// Pure geometry (one Merge), tested in seaLandmarks.test.ts.

import type { BufferGeometry } from 'three';
import { BoxGeometry } from 'three';
import type { SeaMark } from '../../../../core/town/grow';
import { Merge, placeMatrix, shapes } from './merge';
import { WATER_LEVEL } from './terrain';

const SEA = WATER_LEVEL;

/** A plain box (12 triangles): a rounded one is dozens, and a ship carries a hundred containers. */
const cube = (w: number, h: number, d: number, _r?: number) => shapes.custom(`q${w},${h},${d}`, () => new BoxGeometry(w, h, d), true);

/** The island and its statue, centred on the origin, standing on the sea floor. About 4.6 tall. */
function island(m: Merge): void {
  m.add(shapes.cyl(2.3, 2.6, 0.6, 20), '#8d8a7e', { y: SEA - 0.15 }, { ao: false });
  m.add(shapes.cyl(2.05, 2.1, 0.12, 20), '#6f9b53', { y: SEA + 0.17 }, { ao: false });
  // a ring of small trees and paths are too small to read from here: a lawn and the star-shaped fort under the pedestal
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2;
    m.add(shapes.sphere(0.2, 6, 4), k % 2 ? '#4f7c3f' : '#5f8c48', { x: Math.cos(a) * 1.65, y: SEA + 0.3, z: Math.sin(a) * 1.65, s: [1, 0.9, 1] }, { ao: false });
  }
  m.add(shapes.cyl(1.2, 1.35, 0.3, 11), '#8a8f94', { y: SEA + 0.35 });
  m.add(shapes.cyl(0.8, 1.0, 0.3, 11), '#989da2', { y: SEA + 0.62 });
  // the pedestal
  m.add(cube(0.9, 0.9, 0.9, 0.03), '#a7a59c', { y: SEA + 1.2 });
  m.add(cube(0.7, 0.55, 0.7, 0.03), '#b9b7ad', { y: SEA + 1.92 });
  m.add(cube(0.82, 0.08, 0.82, 0.02), '#8f8d85', { y: SEA + 2.2 });
  // the figure: a robe that narrows, a shoulder, a head with a crown of spikes, an arm up with a torch, a tablet
  const verd = '#5fa092';
  const verdDeep = '#4a8578';
  m.add(shapes.cone(0.34, 1.35, 10), verd, { y: SEA + 2.9 }, { ao: false, shade: -0.04 });
  m.add(shapes.sphere(0.2, 8, 6), verd, { y: SEA + 3.6, s: [1.2, 0.8, 0.9] }, { ao: false });
  m.add(shapes.sphere(0.14, 8, 6), verd, { y: SEA + 3.85 }, { ao: false, shade: 0.04 });
  for (let k = 0; k < 7; k++) {
    const a = -1.1 + (k / 6) * 2.2 + Math.PI / 2;
    m.add(shapes.cone(0.025, 0.2, 4), verdDeep, { x: Math.cos(a) * 0.14, y: SEA + 4.0 + Math.sin(a) * 0.06, z: Math.sin(a) * 0.14, rz: -Math.cos(a) * 0.7, rx: Math.sin(a) * 0.7 }, { ao: false });
  }
  m.add(shapes.cyl(0.05, 0.07, 0.95, 6), verd, { x: 0.2, y: SEA + 4.05, rz: -0.18 }, { ao: false });
  m.add(shapes.cyl(0.07, 0.05, 0.22, 6), '#c9a24a', { x: 0.28, y: SEA + 4.6 }, { ao: false });
  m.add(shapes.sphere(0.12, 8, 6), '#ffd98a', { x: 0.29, y: SEA + 4.78 }, { ao: false });
  m.add(cube(0.1, 0.32, 0.22, 0.01), verdDeep, { x: -0.27, y: SEA + 3.3, rz: 0.2 }, { ao: false });
}

/** A container ship, bow towards +x, its middle at the origin: a hull, a bridge aft, stacks of boxes in many colours. About 3.4 long. */
function ship(m: Merge): void {
  const L = 4.6;
  m.add(cube(L, 0.36, 1.0, 0.1), '#2b3340', { y: SEA + 0.05 }, { ao: false });
  m.add(cube(L * 0.9, 0.12, 0.96, 0.03), '#a23b32', { y: SEA - 0.12 }, { ao: false });
  m.add(shapes.cone(0.5, 0.8, 4), '#2b3340', { x: L / 2 + 0.2, y: SEA + 0.05, rz: -Math.PI / 2, ry: Math.PI / 4, s: [0.65, 1, 1] }, { ao: false });
  m.add(cube(0.5, 0.2, 0.96, 0.03), '#d8d4c8', { x: -L * 0.38, y: SEA + 0.33 }, { ao: false });
  m.add(cube(0.5, 0.7, 0.8, 0.03), '#e9e6dc', { x: -L * 0.38, y: SEA + 0.75 }, { ao: false });
  m.add(cube(0.2, 0.3, 0.7, 0.02), '#3b4a5a', { x: -L * 0.38, y: SEA + 1.2 }, { ao: false });
  const colours = ['#c6483d', '#2f6fb3', '#e0a93a', '#3f8f5a', '#d8d4c8', '#7a4a9a'];
  for (let k = 0; k < 9; k++) {
    for (let z = 0; z < 3; z++) {
      const tall = 1 + ((k * 5 + z * 3) % 3);
      for (let t = 0; t < tall; t++) {
        m.add(cube(0.34, 0.2, 0.28, 0.01), colours[(k * 2 + z + t * 3) % colours.length], { x: -L * 0.2 + k * 0.38, y: SEA + 0.34 + t * 0.2, z: (z - 1) * 0.3 }, { ao: false });
      }
    }
  }
}

/**
 * A container quay (owner's night references, 2026-12-18: a harbour's cranes over the water): a concrete deck on piers
 * along +x, stacks of boxes on it and two ship-to-shore cranes in a strong red, their booms reaching out over +z to
 * where a ship lies alongside. About 10 long, the cranes about 3.6 tall. Its middle at the origin.
 */
export const QUAY_LENGTH = 10;
export const CRANE_RED = '#c8392f';
function quay(m: Merge): void {
  const L = QUAY_LENGTH;
  m.add(cube(L, 0.22, 2.2, 0.02), '#9b9a94', { y: SEA + 0.22 }, { ao: false });
  m.add(cube(L, 0.5, 0.12, 0.02), '#6d6c68', { y: SEA - 0.05, z: 1.05 }, { ao: false });
  for (let k = 0; k < 6; k++) m.add(cube(0.18, 0.6, 0.18, 0.01), '#5c5b57', { x: -L / 2 + 0.6 + k * ((L - 1.2) / 5), y: SEA - 0.1, z: -0.9 }, { ao: false });
  const colours = ['#c6483d', '#2f6fb3', '#e0a93a', '#3f8f5a', '#d8d4c8', '#7a4a9a'];
  for (let k = 0; k < 14; k++) {
    for (let z = 0; z < 3; z++) {
      const tall = 1 + ((k * 7 + z * 5) % 3);
      for (let t = 0; t < tall; t++) {
        m.add(cube(0.5, 0.24, 0.3, 0.01), colours[(k * 3 + z * 2 + t) % colours.length], { x: -L / 2 + 0.5 + k * 0.66, y: SEA + 0.45 + t * 0.24, z: -0.75 + z * 0.33 }, { ao: false });
      }
    }
  }
  crane(m, -L * 0.22, CRANE_PERIODS[0], 0);
  crane(m, L * 0.24, CRANE_PERIODS[1], 0.4);
}

/**
 * How long a crane takes to roll along its rails and back (seconds), each its own (owner's references, 2026-12-18:
 * cranes at work). Slow: a crane moves a tile and a half each way, its trolley the boom's length.
 */
export const CRANE_PERIODS = [46, 58] as const;
/** How far a crane rolls either side of its place, and its trolley along the boom (local tiles). */
export const CRANE_ROLL = 0.9;
export const TROLLEY_RUN = 1.2;

/**
 * One ship-to-shore crane at x along the quay's seaward edge (z ≈ 0.6): four legs, a portal, a long boom out over +z.
 * It rolls along the quay, and its trolley with a container on the hoist runs out along the boom and back in step
 * (motion.ts: no mesh of its own, moved in the shader).
 */
function crane(m: Merge, x: number, period: number, phase: number): void {
  const red = CRANE_RED;
  m.move({ kind: 'shuttle', dx: CRANE_ROLL, dz: 0, period, phase });
  for (const lx of [-0.55, 0.55]) for (const lz of [0.15, 1.05]) m.add(cube(0.12, 2.3, 0.12, 0.01), red, { x: x + lx, y: SEA + 1.48, z: lz }, { ao: false });
  for (const lz of [0.15, 1.05]) m.add(cube(1.25, 0.14, 0.14, 0.01), red, { x, y: SEA + 0.95, z: lz }, { ao: false });
  m.add(cube(1.25, 0.18, 1.05, 0.01), red, { x, y: SEA + 2.65, z: 0.6 }, { ao: false });
  // the boom, out over the water and a short back-reach over the quay, and the stays from the apex to its tip
  m.add(cube(0.26, 0.2, 5.2, 0.01), red, { x, y: SEA + 2.9, z: 1.9 }, { ao: false });
  m.add(cube(0.14, 1.0, 0.14, 0.01), red, { x, y: SEA + 3.4, z: 0.35 }, { ao: false });
  m.add(cube(0.06, 0.06, 3.9, 0.005), '#e8e6e0', { x, y: SEA + 3.4, z: 2.3, rx: 0.24 }, { ao: false });
  // the trolley under the boom, its hoist and the container on it: along the boom as the crane rolls
  m.move({ kind: 'shuttle', dx: CRANE_ROLL, dz: TROLLEY_RUN, period, phase });
  m.add(cube(0.5, 0.3, 0.45, 0.01), '#e9e6dc', { x, y: SEA + 2.6, z: 2.6 }, { ao: false });
  m.add(cube(0.04, 0.9, 0.04, 0.005), '#3a3a3a', { x, y: SEA + 2.0, z: 2.6 }, { ao: false });
  m.add(cube(0.3, 0.24, 0.5, 0.01), '#2f6fb3', { x, y: SEA + 1.45, z: 2.6 }, { ao: false });
  m.move(null);
}

/**
 * An old islet off the harbour (owner's references, 2026-12-18: small old landmarks by the water): a rock with a lawn,
 * a white chapel with a slate spire, a brick clock tower with a green copper cap and a stone needle on the point, a
 * few trees and a landing. Our own small group, about 4 tall. Its middle at the origin.
 */
export const CHAPEL_WHITE = '#ece4d2';
export const CLOCK_BRICK = '#b0604a';
function oldIslet(m: Merge): void {
  m.add(shapes.cyl(2.5, 2.9, 0.7, 14), '#857b6d', { y: SEA - 0.1 }, { ao: false });
  m.add(shapes.cyl(2.25, 2.3, 0.12, 14), '#7aa25a', { y: SEA + 0.3 }, { ao: false });
  // the chapel: a nave, its roof, the tower at its west end and the spire
  m.add(cube(1.5, 0.8, 0.85, 0.02), CHAPEL_WHITE, { x: 0.3, y: SEA + 0.76, z: -0.4 }, { ao: false });
  m.add(shapes.cone(0.62, 0.55, 4), '#4d5866', { x: 0.3, y: SEA + 1.43, z: -0.4, ry: Math.PI / 4, s: [1.75, 1, 0.98] }, { ao: false });
  m.add(cube(0.5, 1.5, 0.5, 0.02), CHAPEL_WHITE, { x: -0.65, y: SEA + 1.1, z: -0.4 }, { ao: false });
  m.add(shapes.cone(0.36, 1.25, 4), '#4d5866', { x: -0.65, y: SEA + 2.47, z: -0.4, ry: Math.PI / 4 }, { ao: false });
  m.add(cube(0.36, 0.5, 0.05, 0.01), '#3b4a5a', { x: 0.3, y: SEA + 0.85, z: 0.03 }, { ao: false });
  // the clock tower: brick, a white face on each side near the top, a copper cap
  m.add(cube(0.56, 2.3, 0.56, 0.02), CLOCK_BRICK, { x: 1.1, y: SEA + 1.5, z: 0.75 }, { ao: false });
  m.add(cube(0.66, 0.12, 0.66, 0.01), '#d8d0bc', { x: 1.1, y: SEA + 2.7, z: 0.75 }, { ao: false });
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    m.add(cube(0.3, 0.3, 0.03, 0.01), '#f4efe2', { x: 1.1 + Math.sin(a) * 0.29, y: SEA + 2.35, z: 0.75 + Math.cos(a) * 0.29, ry: a }, { ao: false });
  }
  m.add(shapes.cone(0.44, 0.7, 4), '#5fa092', { x: 1.1, y: SEA + 3.11, z: 0.75, ry: Math.PI / 4 }, { ao: false });
  // the needle on the point and its plinth
  m.add(cube(0.42, 0.22, 0.42, 0.01), '#b9b2a2', { x: -1.35, y: SEA + 0.47, z: 0.9 }, { ao: false });
  m.add(shapes.cone(0.17, 1.9, 4), '#ddd6c4', { x: -1.35, y: SEA + 1.53, z: 0.9, ry: Math.PI / 4 }, { ao: false });
  // trees and the landing
  for (let k = 0; k < 6; k++) {
    const a = 2.4 + k * 0.55;
    m.add(shapes.sphere(0.26, 6, 4), k % 2 ? '#4f7c3f' : '#5f8c48', { x: Math.cos(a) * 1.7, y: SEA + 0.55, z: Math.sin(a) * 1.7, s: [1, 1.15, 1] }, { ao: false });
  }
  m.add(cube(0.5, 0.08, 1.6, 0.01), '#7a5f45', { x: 0.2, y: SEA + 0.28, z: 2.6 }, { ao: false });
}

/** One wind turbine: a white tower and a nacelle, three blades, a foot in the sea. About 3.2 tall. */
function turbine(m: Merge, x: number, z: number, turn: number): void {
  m.add(shapes.cyl(0.12, 0.2, 0.5, 8), '#d4d8dc', { x, y: SEA + 0.1, z }, { ao: false });
  m.add(shapes.cyl(0.05, 0.1, 2.6, 8), '#eef0f2', { x, y: SEA + 1.55, z }, { ao: false });
  m.add(cube(0.16, 0.14, 0.34, 0.03), '#eef0f2', { x, y: SEA + 2.9, z }, { ao: false });
  for (let b = 0; b < 3; b++) {
    const a = turn + (b * Math.PI * 2) / 3;
    m.add(cube(0.035, 1.05, 0.02, 0.005), '#f4f6f8', { x: x - Math.sin(a) * 0.55, y: SEA + 2.9 + Math.cos(a) * 0.55, z: z - 0.2, rz: a }, { ao: false });
  }
}

/** Where each of the sea landmarks stands on the bay of a world `size` tiles a side (the middle of its group, and how far it reaches). */
export function seaMarkSpots(size: number): { mark: SeaMark; x: number; z: number; r: number }[] {
  const S = size;
  return [
    { mark: 'island', x: S + 16, z: S * 0.34, r: 6 },
    { mark: 'ships', x: S + 17, z: S * 0.73, r: 12 },
    { mark: 'quay', x: S + 11, z: S * 0.64 - 5, r: 9 },
    { mark: 'islet', x: S + 9, z: S * 0.95, r: 6 },
    { mark: 'turbines', x: S + 28, z: S * 0.18, r: S * 0.12 },
  ];
}

/** Everything out at sea for a world of `size` tiles: east of it. Returns null where there is nothing to draw (`keep`: only the landmarks it keeps, core/town/grow.ts SEA_STEP). */
export function buildSeaLandmarks(size: number, keep?: (mark: SeaMark) => boolean): BufferGeometry | null {
  const m = new Merge();
  const S = size;
  const place = (mark: SeaMark, build: (mm: Merge) => void, x: number, z: number, ry = 0, s = 1) => {
    if (keep && !keep(mark)) return;
    m.base = placeMatrix({ x, z, ry, s });
    build(m);
    m.base = null;
  };
  // the island with the statue, off the east shore
  place('island', island, S + 16, S * 0.34, 0, 1.8);
  place('ships', ship, S + 10, S * 0.64, 0.2, 1.7);
  place('ships', ship, S + 24, S * 0.82, -0.1, 1.7);
  // the container quay, the first ship lying alongside under its cranes' booms
  place('quay', quay, S + 11, S * 0.64 - 5, 0, 1.5);
  // and the old islet with its chapel and clock tower, between the harbour and the shore's far end
  place('islet', oldIslet, S + 9, S * 0.95, -0.4, 1.6);
  for (let k = 0; k < 5; k++) place('turbines', (mm) => turbine(mm, 0, 0, k * 0.5), S + 26 + (k % 2) * 4, S * 0.08 + k * S * 0.05, 0, 1.6);
  return m.build();
}
