import { describe, expect, it } from 'vitest';
import { Group, Object3D, Quaternion, Vector3 } from 'three';
import { makeGrip, type GripBones } from './handGrip';

/**
 * A right arm in a T-pose, as a VRoid's normalized bones stand: the body facing +z, the arm out along −x, palm down,
 * the index finger toward +z. `turned`: the whole body turned (the grip is worked out in world space).
 */
function arm(turned = 0): { root: Group; b: GripBones } {
  const root = new Group();
  root.rotation.y = turned;
  root.scale.setScalar(0.4);
  const node = (parent: Object3D, x: number, y: number, z: number): Object3D => {
    const o = new Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const chest = node(root, 0, 1.3, 0);
  const upper = node(chest, -0.15, 0.05, 0);
  const lower = node(upper, -0.25, 0, 0);
  const hand = node(lower, -0.24, 0, 0);
  const finger = (z: number, len: number): Object3D[] => {
    const a = node(hand, -0.08, 0, z);
    const b2 = node(a, -len, 0, 0);
    const c = node(b2, -len * 0.7, 0, 0);
    return [a, b2, c];
  };
  const fingers = [finger(0.03, 0.04), finger(0.01, 0.045), finger(-0.01, 0.04), finger(-0.028, 0.032)];
  const t0 = node(hand, -0.02, -0.01, 0.035);
  const t1 = node(t0, -0.03, 0, 0.02);
  const t2 = node(t1, -0.025, 0, 0.012);
  root.updateMatrixWorld(true);
  return { root, b: { upper, lower, hand, fingers, thumb: [t0, t1, t2] } };
}

const world = (o: Object3D) => o.getWorldPosition(new Vector3());

function lineDistance(p: Vector3, at: Vector3, dir: Vector3): number {
  const v = p.clone().sub(at);
  return v.addScaledVector(dir, -v.dot(dir)).length();
}

describe('the hand closed round an umbrella handle', () => {
  for (const turned of [0, 1.1, Math.PI]) {
    it(`reaches the wrist, runs the fist's hole along the shaft and closes the fingers round it (body turned ${turned.toFixed(1)})`, () => {
      const { root, b } = arm(turned);
      const grip = makeGrip(b)!;
      expect(grip).not.toBeNull();
      const q = root.getWorldQuaternion(new Quaternion());
      const sh = world(b.upper);
      // the wrist in front of the shoulder and a little below, the elbow bent down and back
      const wrist = sh.clone().add(new Vector3(-0.01, -0.03, 0.08).applyQuaternion(q));
      const pole = sh.clone().add(new Vector3(-0.05, -0.2, -0.05).applyQuaternion(q));
      const shaft = new Vector3(0.1, 1, -0.15).normalize().applyQuaternion(q);
      const g = grip.hold(1, wrist, pole, shaft, new Vector3());
      // the wrist where it was sent
      expect(world(b.hand).distanceTo(wrist)).toBeLessThan(1e-3);
      // the elbow below the shoulder (bent down, not up)
      expect(world(b.lower).y).toBeLessThan(sh.y);
      // the hole of the fist (little finger to index) along the shaft
      const hole = world(b.fingers[0][0]).sub(world(b.fingers[3][0])).normalize();
      expect(hole.dot(shaft)).toBeGreaterThan(0.98);
      // every finger's joints round the shaft's line through the grip: none further than a finger bone from it
      for (const f of b.fingers) for (const j of f) expect(lineDistance(world(j), g, shaft)).toBeLessThan(0.05 * 0.4);
      // the finger closed: its last joint back toward the knuckle (straight it is 1.7 first bones out)
      const knuckle = world(b.fingers[1][0]);
      const last = world(b.fingers[1][2]);
      expect(last.distanceTo(knuckle)).toBeLessThan(0.045 * 1.4 * 0.4);
      // the grip inside the hand: nearer the middle knuckle than a finger's length
      expect(g.distanceTo(knuckle)).toBeLessThan(0.06 * 0.4);
    });
  }

  for (const turned of [0, 1.1]) {
    it(`lays the thumb over the closed fingers, its tip on the index finger's middle bone, not past it (body turned ${turned.toFixed(1)})`, () => {
      const { root, b } = arm(turned);
      const grip = makeGrip(b)!;
      const q = root.getWorldQuaternion(new Quaternion());
      const sh = world(b.upper);
      const wrist = sh.clone().add(new Vector3(-0.01, -0.03, 0.08).applyQuaternion(q));
      const pole = sh.clone().add(new Vector3(-0.05, -0.2, -0.05).applyQuaternion(q));
      const shaft = new Vector3(0.1, 1, -0.15).normalize().applyQuaternion(q);
      const g = grip.hold(1, wrist, pole, shaft, new Vector3());
      // the thumb's real tip: its last bone's length past its last joint
      const t2 = b.thumb[2];
      const tip = t2.localToWorld(t2.position.clone());
      const middleBone = world(b.fingers[0][1]).add(world(b.fingers[0][2])).multiplyScalar(0.5);
      // (the index finger's first bone is 0.04 long, the body at 0.4)
      expect(tip.distanceTo(middleBone)).toBeLessThan(0.04 * 0.4 * 0.8);
      // round the handle, not sticking out from it: no further from the shaft than the closed fingers' joints
      expect(lineDistance(tip, g, shaft)).toBeLessThan(0.05 * 0.4);
    });
  }

  it('lets go: the hand and the fingers back at rest', () => {
    const { b } = arm();
    const rest = [b.hand, ...b.fingers.flat(), ...b.thumb].map((n) => n.quaternion.clone());
    const grip = makeGrip(b)!;
    const sh = world(b.upper);
    grip.hold(1, sh.clone().add(new Vector3(0, -0.03, 0.08)), sh.clone().add(new Vector3(0, -0.2, -0.05)), new Vector3(0, 1, 0), new Vector3());
    grip.release();
    [b.hand, ...b.fingers.flat(), ...b.thumb].forEach((n, i) => expect(n.quaternion.angleTo(rest[i])).toBeLessThan(1e-6));
  });
});
