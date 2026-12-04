// The right hand closed round an umbrella's handle (docs/town.md §24 "The umbrella in the hand"), for the bodies with
// real hands: the VRoid avatars (./vrmBody.ts, on their normalized bones) and the Quaternius bodies (./quatBody.ts, on
// the clips' bones). Owner, 2026-12-05, "tay cầm ô giả trân": an open palm held up BESIDE the handle. Now, every frame:
//   1. the arm is reached to where a person holds one (the wrist a little below the shoulder and in front of it, the
//      elbow down at the side): two bones, the elbow bent toward a pole below and behind;
//   2. the hand is turned so the hole of the fist (little finger to index) runs along the shaft, the palm toward the
//      body's middle and the knuckles in line with the forearm (a handshake's wrist); most of the forearm's share of
//      that turn goes to the forearm itself, so the wrist does not wring;
//   3. the fingers close (each joint toward the palm), the thumb over them;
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
  // the palm's normal in world at rest (a right hand: hole × along)
  const hw = b.hand.getWorldPosition(new Vector3());
  const palmW = new Vector3().crossVectors(_a.copy(idx.getWorldPosition(new Vector3())).sub(lit.getWorldPosition(_t)), _b.copy(mid.getWorldPosition(new Vector3())).sub(hw)).normalize();
  // each finger joint's own axis of closing (in its local space): from its direction to the palm
  const joints: { node: Object3D; rest: Quaternion; axis: Vector3; angle: number }[] = [];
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
  for (const f of b.fingers) add(f, CURL);
  add(b.thumb, THUMB);
  // where the shaft goes through the fist, in the hand's space with the fingers closed: worked out below the first
  // time (the closed hand is not at rest)
  let gripL: Vector3 | null = null;
  const restUpper = b.upper.quaternion.clone();
  const restLower = b.lower.quaternion.clone();
  const restHandQ = b.hand.quaternion.clone();
  const handAxisL = b.hand.position.clone().normalize();
  const saved = new Map<Object3D, Quaternion>();
  const all = [b.upper, b.lower, b.hand, ...joints.map((j) => j.node)];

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
      b.upper.updateMatrixWorld(true);
      // 1. two bones to the wrist
      const sh = b.upper.getWorldPosition(_a);
      const el = b.lower.getWorldPosition(new Vector3());
      const wr = b.hand.getWorldPosition(new Vector3());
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
      const elbow = new Vector3().copy(sh).addScaledVector(to, l1 * cosA).addScaledVector(side, l1 * Math.sqrt(1 - cosA * cosA));
      aim(b.upper, el.clone().sub(sh), elbow.clone().sub(sh));
      const el2 = b.lower.getWorldPosition(new Vector3());
      const wr2 = b.hand.getWorldPosition(new Vector3());
      const target = sh.clone().addScaledVector(to, d);
      aim(b.lower, wr2.sub(el2), target.sub(el2));
      // 2. the hand: the hole along the shaft, the knuckles as near the forearm's line as that allows
      const fore = b.hand.getWorldPosition(new Vector3()).sub(b.lower.getWorldPosition(new Vector3()));
      const want = frame(_m2, shaft, fore);
      // world rotation that takes the rest frame (hand space) to the wanted one
      const R = _q.setFromRotationMatrix(_m.multiplyMatrices(want, restHandInv));
      // the hand's local turn under the forearm as it now is, then most of its twist about the forearm moved there
      b.lower.getWorldQuaternion(_q2);
      const local = _q2.invert().multiply(R);
      const delta = new Quaternion().copy(local).multiply(_q3.copy(restHandQ).invert());
      const ax = handAxisL;
      const p = delta.x * ax.x + delta.y * ax.y + delta.z * ax.z;
      const twist = new Quaternion(ax.x * p, ax.y * p, ax.z * p, delta.w);
      if (twist.lengthSq() > 1e-10) {
        twist.normalize();
        const part = new Quaternion().slerp(twist, FORE_TWIST);
        b.lower.quaternion.multiply(part);
        b.lower.updateMatrixWorld(true);
        b.hand.quaternion.copy(part.invert().multiply(local));
      } else b.hand.quaternion.copy(local);
      b.hand.updateMatrixWorld(true);
      // 3. the fingers closed; the thumb laid over the index finger's closed middle joint, on the far side of the
      //    handle (closed toward the palm alone it stuck straight out past the handle: 2026-12-05, first pictures)
      for (const j of joints) j.node.quaternion.copy(j.rest).multiply(_q.setFromAxisAngle(j.axis, j.angle));
      b.hand.updateMatrixWorld(true);
      const th = b.thumb;
      const pip = b.fingers[0][1];
      if (th.length >= 2 && pip) {
        const l1 = pip.position.length();
        const palmW = _c.setFromMatrixColumn(restHand, 2).transformDirection(b.hand.matrixWorld);
        const over = pip.getWorldPosition(new Vector3()).addScaledVector(palmW, 0.45 * l1);
        const base = th[0].getWorldPosition(new Vector3());
        aim(th[0], th[th.length - 1].getWorldPosition(new Vector3()).sub(base), over.sub(base));
      }
      // 4. the grip: inside the closed fingers, out from the palm by half the first finger bone and back toward the
      //    wrist by a quarter of it (the middle finger's knuckle in the hand's own space; the hole's centre for the
      //    joints closed by CURL)
      if (!gripL) {
        const l1 = b.fingers[1][1]?.position.length() ?? 0.03;
        const along = new Vector3().setFromMatrixColumn(restHand, 1);
        const palm = new Vector3().setFromMatrixColumn(restHand, 2);
        gripL = mid.position.clone().addScaledVector(along, -0.25 * l1).addScaledVector(palm, 0.5 * l1);
      }
      b.hand.localToWorld(out.copy(gripL));
      // blended with the pose the body had
      if (k < 0.999)
        for (const n of all) {
          n.quaternion.slerpQuaternions(saved.get(n)!, n.quaternion.clone(), k);
          n.updateMatrixWorld(true);
        }
      if (k < 0.999) b.hand.localToWorld(out.copy(gripL));
      return out;
    },
    release() {
      b.hand.quaternion.copy(restHandQ);
      for (const j of joints) j.node.quaternion.copy(j.rest);
      b.hand.updateMatrixWorld(true);
    },
  };
}
