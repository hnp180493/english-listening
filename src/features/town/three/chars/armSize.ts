// The near arm's size of a drawn body, for two holding hands (pairPose handHold). Measured on the avatar's own bones:
// the VRoid people's arms differ far more than their heights (Lily's arm, shoulder to wrist, is a fifth longer than the
// learner's, though she is shorter), and a guess from the height put one hand above or past the other (2026-12-14).
import { Vector3, type Object3D } from 'three';
import type { ArmSize } from './pairPose';

/** From the height alone (a body without the avatar's bones): an avatar's rough proportions. */
export function armOfTall(tall: number): ArmSize {
  return { up: 0.79 * tall, out: 0.06 * tall, len: 0.26 * tall };
}

const cache = new WeakMap<Object3D, ArmSize>();
const u = new Vector3();
const l = new Vector3();
const h = new Vector3();
const r = new Vector3();

/** The arm of the body under `root` (VRoid bone names), or from its height when it has none yet (kept once found). */
export function armSize(root: Object3D, tall: number): ArmSize {
  const known = cache.get(root);
  if (known) return known;
  let up: Object3D | undefined, low: Object3D | undefined, hand: Object3D | undefined, right: Object3D | undefined;
  root.traverse((o) => {
    if (o.name === 'J_Bip_L_UpperArm') up = o;
    else if (o.name === 'J_Bip_L_LowerArm') low = o;
    else if (o.name === 'J_Bip_L_Hand') hand = o;
    else if (o.name === 'J_Bip_R_UpperArm') right = o;
  });
  if (!up || !low || !hand || !right) return armOfTall(tall);
  root.updateMatrixWorld(true);
  up.getWorldPosition(u);
  low.getWorldPosition(l);
  hand.getWorldPosition(h);
  right.getWorldPosition(r);
  const scale = Math.max(1e-6, root.scale.y);
  const len = (u.distanceTo(l) + l.distanceTo(h)) / scale;
  const size: ArmSize = {
    upper: u.distanceTo(l) / scale,
    up: (u.y - root.getWorldPosition(h).y) / scale,
    out: Math.hypot(u.x - r.x, u.z - r.z) / 2 / scale,
    len,
  };
  // a body caught in the middle of loading (no length yet) is measured again next time
  if (!(len > 0.05 && len < 1.5 && size.up > 0.1)) return armOfTall(tall);
  cache.set(root, size);
  return size;
}
