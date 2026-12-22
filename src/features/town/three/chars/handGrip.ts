// The right hand closed round an umbrella's handle (docs/town.md §24 "The umbrella in the hand"), for the bodies with
// real hands: the VRoid avatars (./vrmBody.ts, on their normalized bones) and the Quaternius bodies (./quatBody.ts, on
// the clips' bones). Owner, 2026-12-05, "tay cầm ô giả trân": an open palm held up BESIDE the handle. Now, every frame:
//   1. the arm is reached to where a person holds one (the wrist a little below the shoulder and in front of it, the
//      elbow down at the side): two bones, the elbow bent toward a pole below and behind;
//   2. the hand is turned so the hole of the fist (little finger to index) runs along the shaft, the palm toward the
//      body's middle and the knuckles in line with the forearm (a handshake's wrist); most of the forearm's share of
//      that turn goes to the forearm itself, so the wrist does not wring;
//   3. the fingers close (each joint toward the palm), the thumb laid over them: its tip on the index finger's middle
//      bone, curled further as long as it would reach past it (a straight thumb read as one pointing: 2026-12-05);
//   4. the grip is where the shaft goes through the fist: the umbrella is put there, along the hand's own hole.
// All of it is worked out in world space from the bones as they stand at rest (read once), so it is the same for both
// skeletons whatever their own axes are. Weighted: `k` 0…1 blends from the pose the body had to the grip.

import { MathUtils, Matrix4, Quaternion, Vector3, type Object3D } from 'three';

export interface GripBones {
  upper: Object3D;
  lower: Object3D;
  hand: Object3D;
  /** Index, middle, ring, little: each from the knuckle out (two or three bones). */
  fingers: readonly (readonly Object3D[])[];
  thumb: readonly Object3D[];
}

/** How far each joint of a finger closes round a handle (radians: knuckle, middle, end), and the thumb's. */
const CURL = [1.25, 1.45, 0.85] as const;
const THUMB = [0.45, 0.6, 0.5] as const;
/** How much of the hand's turn about the forearm's axis the forearm takes (the rest stays at the wrist). */
const FORE_TWIST = 0.75;

const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();
const _t = new Vector3();
const _u = new Vector3();
const _v = new Vector3();
const _w = new Vector3();
const _q = new Quaternion();
const _q2 = new Quaternion();
const _q3 = new Quaternion();
const _m = new Matrix4();
const _m2 = new Matrix4();
// (worked out every frame: none made a frame)
const _el = new Vector3();
const _wr = new Vector3();
const _elbow = new Vector3();
const _p = new Vector3();
const _p2 = new Vector3();
const _tip = new Vector3();
const _aim = new Vector3();
const _delta = new Quaternion();
const _twist = new Quaternion();
const _part = new Quaternion();
const _was = new Quaternion();
const _dp = new Vector3();
const _ds = new Vector3();
/** How much further than THUMB the thumb's outer joints may curl to lie over the fingers (steps tried in turn). */
const THUMB_MORE = [1, 1.3, 1.6, 1.9, 2.2] as const;

/** Put `node` at world rotation `world` (its parent's world matrix current); its children follow. */
function setWorldQuat(node: Object3D, world: Quaternion): void {
  node.parent!.getWorldQuaternion(_q3);
  node.quaternion.copy(_q3.invert().multiply(world));
  node.updateMatrixWorld(true);
}

/** Turn `node` in world space by the shortest turn taking direction `from` to `to`. */
function aim(node: Object3D, from: Vector3, to: Vector3): void {
  if (from.lengthSq() < 1e-12 || to.lengthSq() < 1e-12) return;
  _q2.setFromUnitVectors(from.normalize(), to.normalize());
  node.getWorldQuaternion(_q);
  setWorldQuat(node, _q.premultiply(_q2));
}

/**
 * A frame from two directions (x the hole exactly, y along the fingers as near as that allows, z out of the palm of a
 * right hand), as a matrix.
 */
function frame(m: Matrix4, hole: Vector3, along: Vector3): Matrix4 {
  const x = _u.copy(hole).normalize();
  const y = _v.copy(along).addScaledVector(x, -along.dot(x)).normalize();
  const z = _w.crossVectors(x, y);
  return m.makeBasis(x, y, z);
}

export interface Grip {
  /**
   * Close the hand round the handle. `wrist`: where the wrist goes, `pole`: a point the elbow bends toward, `shaft`:
   * the umbrella's direction up from the hand (all world). Returns the grip (world) in `out`.
   */
  hold(k: number, wrist: Vector3, pole: Vector3, shaft: Vector3, out: Vector3): Vector3;
  /** The hand and the fingers back at rest (for a body whose pose never sets them). */
  release(): void;
}

interface Joint {
  node: Object3D;
  rest: Quaternion;
  /** Its own axis of closing, in its local space. */
  axis: Vector3;
  angle: number;
}

/**
 * Each finger joint of a hand as it stands at rest (now) and its axis of closing: from its direction toward the palm.
 * The palm's normal is little-to-index × along the fingers for a right hand, the other way round for a left one.
 */
function closingJoints(hand: Object3D, fingers: readonly (readonly Object3D[])[], thumb: readonly Object3D[], left: boolean, thumbAngles: readonly number[]): Joint[] {
  const idx = fingers[0]?.[0];
  const mid = fingers[1]?.[0];
  const lit = fingers[3]?.[0] ?? fingers[2]?.[0];
  const joints: Joint[] = [];
  if (!idx || !mid || !lit) return joints;
  hand.updateWorldMatrix(true, true);
  const hw = hand.getWorldPosition(new Vector3());
  const palmW = new Vector3().crossVectors(idx.getWorldPosition(new Vector3()).sub(lit.getWorldPosition(new Vector3())), mid.getWorldPosition(new Vector3()).sub(hw)).normalize();
  if (left) palmW.negate();
  const add = (chain: readonly Object3D[], angles: readonly number[]) => {
    chain.forEach((node, i) => {
      const next = chain[i + 1];
      const p0 = node.getWorldPosition(new Vector3());
      const dir = next ? next.getWorldPosition(new Vector3()).sub(p0) : i > 0 ? p0.clone().sub(chain[i - 1].getWorldPosition(new Vector3())) : p0.clone().sub(hw);
      const axisW = new Vector3().crossVectors(dir, palmW);
      if (axisW.lengthSq() < 1e-10) return;
      axisW.normalize();
      const wq = node.getWorldQuaternion(new Quaternion()).invert();
      joints.push({ node, rest: node.quaternion.clone(), axis: axisW.applyQuaternion(wq).normalize(), angle: angles[Math.min(i, angles.length - 1)] });
    });
  };
  for (const f of fingers) add(f, CURL);
  add(thumb, thumbAngles);
  return joints;
}

/** A hand closing on something held in an act of two (a child carried, a back held): its fingers and thumb. */
export interface Curl {
  /** Close the fingers `k` of the way to a fist (0 = as they were). */
  set(k: number): void;
}

/** The thumb of a hand that holds rather than grips: in a little, not across. */
const THUMB_HOLD = [0.25, 0.35, 0.3] as const;

/**
 * The fingers of one hand, read at rest (now). `fromPose`: blend from the turn the body's own motion gave the fingers
 * this frame (a clip's: ./quatBody.ts, with `touch` keeping the clip's turn to put back); else from rest (an avatar
 * whose pose never sets its fingers: ./vrmBody.ts). A hand without finger bones gives null.
 */
export function makeCurl(hand: Object3D, fingers: readonly (readonly Object3D[])[], thumb: readonly Object3D[], left: boolean, fromPose = false, touch: (node: Object3D) => void = () => {}): Curl | null {
  const joints = closingJoints(hand, fingers, thumb, left, THUMB_HOLD);
  if (!joints.length) return null;
  let on = false;
  return {
    set(k) {
      k = MathUtils.clamp(k, 0, 1);
      if (k < 0.001) {
        // (once back at rest: an avatar's fingers stay where they were last put)
        if (on && !fromPose) for (const j of joints) j.node.quaternion.copy(j.rest);
        on = false;
        return;
      }
      on = true;
      for (const j of joints) {
        touch(j.node);
        _q.copy(j.rest).multiply(_q2.setFromAxisAngle(j.axis, j.angle));
        if (fromPose) j.node.quaternion.slerp(_q, k);
        else j.node.quaternion.slerpQuaternions(j.rest, _q, k);
      }
    },
  };
}

/**
 * Read the hand as it stands at rest (now: before any pose), and return the grip. `touch` is called with each bone
 * before it is changed (a body moved by clips keeps the clip's turn to put back: ./quatBody.ts).
 */
export function makeGrip(b: GripBones, touch: (node: Object3D) => void = () => {}): Grip | null {
  const idx = b.fingers[0]?.[0];
  const mid = b.fingers[1]?.[0];
  const lit = b.fingers[3]?.[0] ?? b.fingers[2]?.[0];
  if (!idx || !mid || !lit) return null;
  b.hand.updateWorldMatrix(true, true);
  // the hand's own frame at rest (in its local space): the hole from little to index, along to the middle knuckle
  const holeL = _a.copy(idx.position).sub(lit.position);
  const alongL = _b.copy(mid.position);
  const restHand = frame(new Matrix4(), holeL, alongL);
  const restHandInv = restHand.clone().transpose();
  const joints = closingJoints(b.hand, b.fingers, b.thumb, false, THUMB);
  const thumbJoints = joints.filter((j) => b.thumb.includes(j.node));
  // the thumb's real tip, a bone's length past its last joint, in that joint's own space (aiming the last joint at a
  // spot left the tip a whole bone past it)
  const th = b.thumb;
  const tipL =
    th.length >= 2 ? th[th.length - 1].worldToLocal(th[th.length - 1].getWorldPosition(new Vector3()).multiplyScalar(2).sub(th[th.length - 2].getWorldPosition(new Vector3()))) : null;
  // where the shaft goes through the fist, in the hand's space with the fingers closed: worked out below the first
  // time (the closed hand is not at rest)
  let gripL: Vector3 | null = null;
  const restUpper = b.upper.quaternion.clone();
  const restLower = b.lower.quaternion.clone();
  const restHandQ = b.hand.quaternion.clone();
  const handAxisL = b.hand.position.clone().normalize();
  const saved = new Map<Object3D, Quaternion>();
  const all = [b.upper, b.lower, b.hand, ...joints.map((j) => j.node)];
  // The fingers closed round the handle: how they lie in the hand is the same whichever way the hand is turned, so it is
  // worked out the first time (with the thumb it was a quarter of a frame's work on a rainy street: docs/town.md §52).
  let closed: Quaternion[] | null = null;
  // the bones from the upper arm down to the hand (a rig may have a twist bone between)
  const arm: Object3D[] = [];
  for (let n: Object3D | null = b.hand; n && n !== b.upper; n = n.parent) arm.unshift(n);
  /** The world matrices from `node` down to the hand, whatever is above it up to date (nothing else under the arm). */
  const follow = (node: Object3D): void => {
    for (let i = node === b.upper ? -1 : arm.indexOf(node); i < arm.length; i++) {
      const n = i < 0 ? b.upper : arm[i];
      n.updateMatrix();
      if (n.parent) n.matrixWorld.multiplyMatrices(n.parent.matrixWorld, n.matrix);
      else n.matrixWorld.copy(n.matrix);
    }
  };
  const placeOf = (node: Object3D, out: Vector3): Vector3 => out.setFromMatrixPosition(node.matrixWorld);
  const turnOf = (node: Object3D, out: Quaternion): Quaternion => {
    node.matrixWorld.decompose(_dp, out, _ds);
    return out;
  };
  /** `aim`, for a bone of the arm. */
  const swing = (node: Object3D, from: Vector3, to: Vector3): void => {
    if (from.lengthSq() < 1e-12 || to.lengthSq() < 1e-12) return;
    _q2.setFromUnitVectors(from.normalize(), to.normalize());
    turnOf(node, _q).premultiply(_q2);
    node.quaternion.copy(turnOf(node.parent!, _q3).invert().multiply(_q));
    follow(node);
  };

  return {
    hold(k, wrist, pole, shaft, out) {
      k = MathUtils.clamp(k, 0, 1);
      for (const n of all) {
        touch(n);
        let s = saved.get(n);
        if (!s) saved.set(n, (s = new Quaternion()));
        s.copy(n.quaternion);
      }
      // from rest (the turns below are the shortest from there: a T-pose's palm down becomes a palm toward the body)
      b.upper.quaternion.copy(restUpper);
      b.lower.quaternion.copy(restLower);
      b.hand.quaternion.copy(restHandQ);
      b.upper.parent?.updateWorldMatrix(true, false);
      follow(b.upper);
      // 1. two bones to the wrist
      const sh = placeOf(b.upper, _a);
      const el = placeOf(b.lower, _el);
      const wr = placeOf(b.hand, _wr);
      const l1 = sh.distanceTo(el);
      const l2 = el.distanceTo(wr);
      const to = _t.copy(wrist).sub(sh);
      const d = MathUtils.clamp(to.length(), Math.abs(l1 - l2) + 1e-4, (l1 + l2) * 0.999);
      to.normalize();
      const cosA = MathUtils.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
      const side = _c.copy(pole).sub(sh);
      side.addScaledVector(to, -side.dot(to));
      if (side.lengthSq() < 1e-10) side.set(0, -1, 0).addScaledVector(to, -to.y);
      side.normalize();
      const elbow = _elbow.copy(sh).addScaledVector(to, l1 * cosA).addScaledVector(side, l1 * Math.sqrt(1 - cosA * cosA));
      swing(b.upper, el.sub(sh), elbow.sub(sh));
      const el2 = placeOf(b.lower, _el);
      const wr2 = placeOf(b.hand, _wr);
      const target = _elbow.copy(sh).addScaledVector(to, d);
      swing(b.lower, wr2.sub(el2), target.sub(el2));
      // 2. the hand: the hole along the shaft, the knuckles as near the forearm's line as that allows
      const fore = placeOf(b.hand, _el).sub(placeOf(b.lower, _wr));
      const want = frame(_m2, shaft, fore);
      // world rotation that takes the rest frame (hand space) to the wanted one
      const R = _q.setFromRotationMatrix(_m.multiplyMatrices(want, restHandInv));
      // the hand's local turn under the forearm as it now is, then most of its twist about the forearm moved there
      turnOf(b.lower, _q2);
      const local = _q2.invert().multiply(R);
      const delta = _delta.copy(local).multiply(_q3.copy(restHandQ).invert());
      const ax = handAxisL;
      const p = delta.x * ax.x + delta.y * ax.y + delta.z * ax.z;
      const twist = _twist.set(ax.x * p, ax.y * p, ax.z * p, delta.w);
      if (twist.lengthSq() > 1e-10) {
        twist.normalize();
        const part = _part.identity().slerp(twist, FORE_TWIST);
        b.lower.quaternion.multiply(part);
        follow(b.lower);
        b.hand.quaternion.copy(part.invert().multiply(local));
      } else b.hand.quaternion.copy(local);
      follow(b.hand);
      // 3. the fingers closed; the thumb laid over the index finger's middle bone, on the far side of the handle, its
      //    tip there and no further (closed toward the palm alone it stuck straight out past the handle, 2026-12-05,
      //    first pictures; aimed by its last joint, its tip still poked out a bone past the fingers, read from the
      //    front as a thumb pointing: so its outer joints curl further while it would reach past the spot)
      if (closed) joints.forEach((j, i) => j.node.quaternion.copy(closed![i]));
      else {
        for (const j of joints) j.node.quaternion.copy(j.rest).multiply(_q.setFromAxisAngle(j.axis, j.angle));
        b.hand.updateMatrixWorld(true);
      }
      const pip = b.fingers[0][1];
      if (!closed && tipL && pip) {
        const knuckle = b.fingers[0][0].getWorldPosition(_p);
        const pipW = pip.getWorldPosition(_p2);
        const bone1 = knuckle.distanceTo(pipW);
        const palmW = _c.setFromMatrixColumn(restHand, 2).transformDirection(b.hand.matrixWorld);
        // the middle of the index finger's middle bone (to its next joint, else as long as its first), out by a
        // finger's thickness
        const dip = b.fingers[0][2];
        const spot = _elbow.copy(dip ? dip.getWorldPosition(_p) : _p.copy(pipW).sub(knuckle).add(pipW)).add(pipW).multiplyScalar(0.5).addScaledVector(palmW, 0.3 * bone1);
        const base = th[0];
        const last = th[th.length - 1];
        for (const more of THUMB_MORE) {
          for (let i = 0; i < thumbJoints.length; i++) {
            const j = thumbJoints[i];
            j.node.quaternion.copy(j.rest).multiply(_q.setFromAxisAngle(j.axis, j.angle * (i === 0 ? 1 : more)));
          }
          base.updateMatrixWorld(true);
          const b0 = base.getWorldPosition(_p);
          aim(base, last.localToWorld(_tip.copy(tipL)).sub(b0), _aim.copy(spot).sub(b0));
          // (aimed along the line to the spot: a chord no longer than that ends on it, not past it)
          if (last.localToWorld(_tip.copy(tipL)).distanceTo(spot) < 0.35 * bone1) break;
        }
      }
      closed ??= joints.map((j) => j.node.quaternion.clone());
      // 4. the grip: inside the closed fingers, out from the palm by half the first finger bone and back toward the
      //    wrist by a quarter of it (the middle finger's knuckle in the hand's own space; the hole's centre for the
      //    joints closed by CURL)
      if (!gripL) {
        const l1 = b.fingers[1][1]?.position.length() ?? 0.03;
        const along = new Vector3().setFromMatrixColumn(restHand, 1);
        const palm = new Vector3().setFromMatrixColumn(restHand, 2);
        gripL = mid.position.clone().addScaledVector(along, -0.25 * l1).addScaledVector(palm, 0.5 * l1);
      }
      // blended with the pose the body had
      if (k < 0.999) {
        for (const n of all) n.quaternion.slerpQuaternions(saved.get(n)!, _was.copy(n.quaternion), k);
        follow(b.upper);
      }
      return out.copy(gripL).applyMatrix4(b.hand.matrixWorld);
    },
    release() {
      b.hand.quaternion.copy(restHandQ);
      for (const j of joints) j.node.quaternion.copy(j.rest);
      b.hand.updateMatrixWorld(true);
    },
  };
}
