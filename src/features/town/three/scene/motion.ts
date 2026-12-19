// Things that move without a mesh of their own (owner's references, 2026-12-18: cranes at work, a train out of the city,
// a factory's smoke): their vertices carry how they move (aMove, a vec4) and the town's shared material moves them in
// its vertex shader by the clock. They stay in the merged geometry they belong to, so they cost no draw call and no
// work on the CPU a frame.
//
// Calm by design (owner, 2026-12-18: "mấy cái đèn đừng gây bug đó, từng có bug lấp loé nhức mắt"): every motion is a
// smooth function of the clock, slow (periods of many seconds), with no random number drawn per frame. The one jump, a
// train going back to the start of its line, happens while the whole train is inside its shed or its tunnel. Under
// reduced motion (uSway 0) everything holds still.
//
// aMove: x = kind + phase (kind 1, 2 or 3; phase 0 … 1 in the fraction), then by kind
//   1 shuttle: back and forth along (y, z) (tiles, world), at w radians a second;
//   2 loop:    along (y, z) (its velocity, tiles a second) for w tiles, then back to the start;
//   3 puff:    a puff of smoke that rises y tiles in 1 / z seconds, its radius w, growing out of nothing and shrinking
//              back to nothing (its vertices move along their normals, so a puff must be a smooth sphere).
// Geometry without aMove reads (0, 0, 0, 1): kind 0, still.

export const MOVE_SHUTTLE = 1;
export const MOVE_LOOP = 2;
export const MOVE_PUFF = 3;

export type Motion =
  /** Back and forth by (dx, dz) either side of where it stands, once every `period` seconds. */
  | { kind: 'shuttle'; dx: number; dz: number; period: number; phase?: number }
  /** Along (dx, dz) (a unit direction) for `length` tiles in `period` seconds, then from the start again. */
  | { kind: 'loop'; dx: number; dz: number; length: number; period: number; phase?: number }
  /** A puff of smoke of radius `r`, rising `rise` tiles in `period` seconds. */
  | { kind: 'puff'; rise: number; r: number; period: number; phase?: number };

/** The phase in [0, 0.999] (the fraction of aMove.x; a whole 1 would change the kind). */
const ph = (p = 0) => Math.min(0.999, Math.max(0, p - Math.floor(p)));

/**
 * aMove for a motion, its lengths already in world tiles and its direction in world axes (Merge turns a piece's own
 * motion by where the piece is placed).
 */
export function moveAttr(m: Motion): [number, number, number, number] {
  if (m.kind === 'shuttle') return [MOVE_SHUTTLE + ph(m.phase), m.dx, m.dz, (Math.PI * 2) / m.period];
  if (m.kind === 'loop') {
    const v = m.length / m.period;
    return [MOVE_LOOP + ph(m.phase), m.dx * v, m.dz * v, m.length];
  }
  return [MOVE_PUFF + ph(m.phase), m.rise, 1 / m.period, m.r];
}

/** A puff's size at u (0 … 1 of its life): out of nothing, full a little past halfway, back to nothing. */
export function puffScale(u: number): number {
  return Math.sin(u * Math.PI) * (0.55 + 0.9 * u);
}

/**
 * Where a vertex is at time t (the same sums as MOVE_VERTEX; for the tests and the CPU sketches).
 * `still` is reduced motion.
 */
export function movedAt(p: readonly [number, number, number], n: readonly [number, number, number], a: readonly [number, number, number, number], t: number, still = false): [number, number, number] {
  const out: [number, number, number] = [p[0], p[1], p[2]];
  if (a[0] < 0.5) return out;
  const T = still ? 0 : t;
  const k = Math.floor(a[0]);
  const f = a[0] - k;
  if (k === MOVE_SHUTTLE) {
    const s = Math.sin(T * a[3] + f * Math.PI * 2);
    out[0] += a[1] * s;
    out[2] += a[2] * s;
  } else if (k === MOVE_LOOP) {
    const v = Math.hypot(a[1], a[2]);
    const L = a[3];
    const s = (((T * v + f * L) % L) + L) % L;
    out[0] += (a[1] / Math.max(v, 1e-5)) * s;
    out[2] += (a[2] / Math.max(v, 1e-5)) * s;
  } else {
    const x = T * a[2] + f;
    const u = x - Math.floor(x);
    const sc = puffScale(u);
    for (let i = 0; i < 3; i++) out[i] -= n[i] * a[3] * (1 - sc);
    out[1] += u * a[1];
    out[0] += u * u * a[1] * 0.55;
    out[2] += u * u * a[1] * 0.12;
  }
  return out;
}

/** The vertex shader's part (after begin_vertex: `transformed` and `objectNormal` are there). */
export const MOVE_VERTEX = /* glsl */ `
if (aMove.x > 0.5) {
  float mvT = uTime * step(0.5, uSway);
  float mvK = floor(aMove.x);
  float mvP = fract(aMove.x);
  if (mvK < 1.5) {
    transformed.xz += aMove.yz * sin(mvT * aMove.w + mvP * 6.2831853);
  } else if (mvK < 2.5) {
    float mvS = length(aMove.yz);
    float mvL = aMove.w;
    transformed.xz += aMove.yz / max(mvS, 1e-5) * mod(mvT * mvS + mvP * mvL, mvL);
  } else {
    float mvU = fract(mvT * aMove.z + mvP);
    float mvSc = sin(mvU * 3.14159265) * (0.55 + 0.9 * mvU);
    transformed -= objectNormal * aMove.w * (1.0 - mvSc);
    transformed.y += mvU * aMove.y;
    transformed.x += mvU * mvU * aMove.y * 0.55;
    transformed.z += mvU * mvU * aMove.y * 0.12;
  }
}
`;
