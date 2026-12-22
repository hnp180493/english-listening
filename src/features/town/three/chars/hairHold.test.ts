import { VRMSpringBoneJoint, VRMSpringBoneManager } from '@pixiv/three-vrm';
import { Object3D, Quaternion, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { hairFromHere } from './vrmBody';

/** A lock of hair of three joints hanging from a head, its springs swung to one side by a walk. */
function lock() {
  const scene = new Scene();
  const body = new Object3D();
  scene.add(body);
  let at: Object3D = body;
  const bones: Object3D[] = [];
  for (let i = 0; i < 4; i++) {
    const b = new Object3D();
    b.position.set(0, i === 0 ? 1 : -0.15, 0);
    at.add(b);
    bones.push(b);
    at = b;
  }
  const manager = new VRMSpringBoneManager();
  for (let i = 0; i < 3; i++) manager.addJoint(new VRMSpringBoneJoint(bones[i], bones[i + 1], { stiffness: 0.6, dragForce: 0.4, gravityPower: 0.1, hitRadius: 0 }));
  scene.updateMatrixWorld(true);
  manager.setInitState();
  for (let i = 0; i < 40; i++) {
    body.position.x += 0.05;
    manager.update(1 / 60);
  }
  return { scene, body, bones, manager };
}
const turned = (from: Quaternion[], bones: Object3D[]) => Math.max(...from.map((q, i) => q.angleTo(bones[i].quaternion)));

describe('hair held still off the picture', () => {
  it('swings again from the shape it was held in, where the body is now', () => {
    const run = (again: (l: ReturnType<typeof lock>) => void) => {
      const l = lock();
      const held = l.bones.slice(0, 3).map((b) => b.quaternion.clone());
      const swung = Math.max(...held.map((q) => q.angleTo(new Quaternion())));
      l.body.position.x += 6;
      again(l);
      l.manager.update(1 / 60);
      return { l, swung, jump: turned(held, l.bones) };
    };
    const now = run((l) => hairFromHere({ scene: l.scene as never, springBoneManager: l.manager }));
    const before = run((l) => l.manager.reset());
    expect(now.swung).toBeGreaterThan(0.2);
    expect(before.jump).toBeGreaterThan(now.swung * 0.6);
    expect(now.jump).toBeLessThan(now.swung * 0.2);
    // (and then it hangs down as ever)
    for (let i = 0; i < 400; i++) now.l.manager.update(1 / 60);
    expect(turned([new Quaternion(), new Quaternion(), new Quaternion()], now.l.bones)).toBeLessThan(0.02);
  });
});
