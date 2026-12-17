// Arms fitted to one body, for the partner who steps back (pairPose 'decline'; docs/town.md §15 "Từ chối"): crossed over
// the chest, hugging themselves, fists on the hips, one palm up. One fixed angle for every shoulder width left the slim
// avatars' hands sticking out to both sides like a shrug and sank a broad one's into the chest (owner 2026-12-17), so each
// arm is SOLVED from the avatar's own measurements (./armSize.ts): where the hand must land (on the opposite arm, on the
// hip, in front of the face) and the joint angles that put it there with this shoulder and this arm length.
//
// The arm is the code body's (see pairPose.ts): the body's left is +x, its front +z, up +y. A bone copies the code body's
// Euler angles (XYZ) over its rest pose (down and a hair out): the upper arm points along `E(shoulder) · d0`, the forearm
// along `E(shoulder) · E(elbow) · d0`. Pure numbers, no three.js: tested on bodies of different proportions.

import type { ArmSize } from './pairPose';

export type V3 = readonly [number, number, number];
type M3 = [number, number, number];

/** The four ways to sulk, given out by who the person is (core/town/sulk.ts): which pose the arms and the body take. */
export type SulkStyle = 'fold' | 'hug' | 'hips' | 'stop';

/** What the fit needs to know of a body: the near arm (tiles), measured on its bones (./armSize.ts); `chest` if known. */
export type FitSize = ArmSize;

/** One arm as the code body's joint angles. */
export interface ArmAngles {
  sh: V3;
  el: V3;
}

/** The learner's arms offered to the partner before the block: forward and a little out, the elbows bent (short of them). */
export const LEARNER_OPEN: ArmAngles = { sh: [-1.0, 0, 0.32], el: [-0.85, 0, 0] };

const REST = 0.02;
const D0: V3 = [Math.sin(REST), -Math.cos(REST), 0];

const rot = (e: V3, v: V3): M3 => {
  // Euler XYZ: the vector is turned about z first, then y, then x
  let [x, y, z] = v;
  const cz = Math.cos(e[2]);
  const sz = Math.sin(e[2]);
  [x, y] = [x * cz - y * sz, x * sz + y * cz];
  const cy = Math.cos(e[1]);
  const sy = Math.sin(e[1]);
  [x, z] = [x * cy + z * sy, -x * sy + z * cy];
  const cx = Math.cos(e[0]);
  const sx = Math.sin(e[0]);
  [y, z] = [y * cx - z * sx, y * sx + z * cx];
  return [x, y, z];
};

/** The upper arm's length, the forearm's, and where the shoulder is in the body's frame (left arm). */
export function armParts(s: FitSize): { upper: number; fore: number; shoulder: M3; hand: number; chest: number } {
  const upper = s.upper ?? s.len * 0.5;
  return { upper, fore: s.len - upper, shoulder: [s.out, s.up, 0], hand: s.len * 0.16, chest: s.chest ?? chestOf(s) };
}

/** The front of the chest (tiles ahead of the middle) from the arm's own size, when it was not measured. */
export function chestOf(s: ArmSize): number {
  return 0.062 * s.up;
}

/** Where the left arm's elbow, wrist and the middle of the hand are for these angles (the body's frame, tiles). */
export function armFK(size: FitSize, a: ArmAngles): { elbow: M3; wrist: M3; hand: M3 } {
  const p = armParts(size);
  const du = rot(a.sh, D0);
  const df = rot(a.sh, rot(a.el, D0));
  const elbow: M3 = [p.shoulder[0] + du[0] * p.upper, p.shoulder[1] + du[1] * p.upper, p.shoulder[2] + du[2] * p.upper];
  const wrist: M3 = [elbow[0] + df[0] * p.fore, elbow[1] + df[1] * p.fore, elbow[2] + df[2] * p.fore];
  return { elbow, wrist, hand: [wrist[0] + df[0] * p.hand, wrist[1] + df[1] * p.hand, wrist[2] + df[2] * p.hand] };
}

/** The mirrored arm: the same angles for the other side (a shoulder's y and z, an elbow's y and z, change sign). */
export const mirror = (a: ArmAngles): ArmAngles => ({ sh: [a.sh[0], -a.sh[1], -a.sh[2]], el: [a.el[0], -a.el[1], -a.el[2]] });

interface Goal {
  /** The middle of the hand, in the left arm's frame. */
  hand: M3;
  /** The angles the arm likes to be near (the pose's character: elbows low, or out). */
  prior: ArmAngles;
  /** The elbow must stay clear of the chest (default true). */
  clear?: boolean;
}

const pack = (a: ArmAngles): number[] => [a.sh[0], a.sh[1], a.sh[2], a.el[0], a.el[1], a.el[2]];
const unpack = (p: readonly number[]): ArmAngles => ({ sh: [p[0], p[1], p[2]], el: [p[3], p[4], p[5]] });

function cost(size: FitSize, g: Goal, p: readonly number[]): number {
  const a = unpack(p);
  const { elbow, hand } = armFK(size, a);
  const part = armParts(size);
  const u = size.len;
  let c = ((hand[0] - g.hand[0]) ** 2 + (hand[1] - g.hand[1]) ** 2 + (hand[2] - g.hand[2]) ** 2) / (u * u);
  // (close to the pose's own character: so the elbow falls where the pose wants it, not wherever it happens to solve)
  const pr = pack(g.prior);
  for (let i = 0; i < 6; i++) c += 0.012 * (p[i] - pr[i]) ** 2;
  // the arm's turning about itself is not used: a bone's y only twists it (puppet arms)
  c += 0.05 * (p[1] * p[1] + p[4] * p[4]);
  if (g.clear !== false) {
    // not through the chest: the elbow outside the torso or in front of it, the hand never behind its front
    const inside = Math.abs(elbow[0]) < size.out * 0.95 ? part.chest + 0.01 * u - elbow[2] : 0;
    if (inside > 0) c += 60 * (inside / u) ** 2;
  }
  return c;
}

/** The joint angles that put the hand where the goal says, from a pose the arm likes (a pattern search: 6 numbers). */
export function solveArm(size: FitSize, g: Goal): ArmAngles {
  let p = pack(g.prior);
  let best = cost(size, g, p);
  let step = 0.5;
  for (let it = 0; it < 400 && step > 1e-4; it++) {
    let moved = false;
    for (let i = 0; i < 6; i++) {
      for (const d of [step, -step]) {
        const q = p.slice();
        q[i] += d;
        const c = cost(size, g, q);
        if (c < best - 1e-12) {
          best = c;
          p = q;
          moved = true;
        }
      }
    }
    if (!moved) step *= 0.5;
  }
  return unpack(p);
}

/** Where the hands are meant to land (left arm frame) and the pose the arm leans to, for each way of sulking. */
function goalsOf(style: SulkStyle, size: FitSize): { top: Goal; under: Goal } {
  const p = armParts(size);
  const { up, out, len } = size;
  const c = p.chest;
  const at = (x: number, y: number, z: number): M3 => [x, y, z];
  switch (style) {
    case 'hug':
      // hugging themselves: the hands on the opposite shoulders' fronts, the elbows tucked in
      return {
        top: { hand: at(-out * 1.0, up - 0.17 * len, c + 0.07 * len), prior: { sh: [-0.75, 0, 0.0], el: [-1.5, 0, -1.3] } },
        under: { hand: at(-out * 1.0, up - 0.2 * len, c + 0.025 * len), prior: { sh: [-0.7, 0, 0.0], el: [-1.5, 0, -1.3] } },
      };
    case 'hips': {
      // fists on the hips, the elbows out to the sides
      const hip: M3 = at(out * 1.25, up - 0.88 * len, -0.005);
      const g: Goal = { hand: hip, prior: { sh: [0.0, 0, 0.62], el: [-0.25, 0, -1.25] }, clear: false };
      return { top: g, under: g };
    }
    case 'stop':
      // the hand nearer the learner up, flat, palm to them; the other arm folded under it
      return {
        top: { hand: at(out * 0.7, up - 0.2 * len, c + 0.78 * len), prior: { sh: [-1.1, 0, 0.25], el: [-1.1, 0, 0] } },
        under: { hand: at(-out * 0.9, up - 0.36 * len, c + 0.03 * len), prior: { sh: [-0.5, 0, 0.1], el: [-1.2, 0, -1.42] } },
      };
    default:
      // crossed: the near forearm across the front of the other's, both hands tucked on the opposite upper arms
      return {
        top: { hand: at(-out * 0.95, up - 0.34 * len, c + 0.075 * len), prior: { sh: [-0.5, 0, 0.1], el: [-1.2, 0, -1.42] } },
        under: { hand: at(-out * 0.95, up - 0.4 * len, c + 0.02 * len), prior: { sh: [-0.4, 0, 0.1], el: [-1.2, 0, -1.42] } },
      };
  }
}

export interface SulkArms {
  left: ArmAngles;
  right: ArmAngles;
}

const memo = new Map<string, SulkArms>();

/**
 * Both arms of a way of sulking for this body. `raised`: for `stop`, which arm is held up (+1 the left, −1 the right);
 * for the others the left arm lies over the right.
 */
export function sulkArms(style: SulkStyle, size: FitSize, raised: 1 | -1 = -1): SulkArms {
  const key = [style, raised, size.up, size.out, size.len, size.upper ?? 0, size.chest ?? 0].map((v) => (typeof v === 'number' ? Math.round(v * 1e4) : v)).join('|');
  const known = memo.get(key);
  if (known) return known;
  const g = goalsOf(style, size);
  const top = solveArm(size, g.top);
  const under = solveArm(size, g.under);
  // (the raised hand of `stop` is the one on the side asked for; the others: the left over, the right under)
  const out: SulkArms = style === 'stop' ? (raised > 0 ? { left: top, right: mirror(under) } : { left: under, right: mirror(top) }) : { left: top, right: mirror(under) };
  if (memo.size > 64) memo.clear();
  memo.set(key, out);
  return out;
}

/** Where each hand's middle is, for a pair of arms (the body's frame: the right arm mirrored back). */
export function handsOf(size: FitSize, arms: SulkArms): { left: M3; right: M3; elbowL: M3; elbowR: M3 } {
  const l = armFK(size, arms.left);
  const r = armFK(size, mirror(arms.right));
  return { left: l.hand, right: [-r.hand[0], r.hand[1], r.hand[2]], elbowL: l.elbow, elbowR: [-r.elbow[0], r.elbow[1], r.elbow[2]] };
}
