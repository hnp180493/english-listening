import { describe, expect, it } from 'vitest';
import { Bone, Box3, BufferAttribute, BufferGeometry, Float32BufferAttribute, Group, MeshBasicMaterial, Skeleton, SkinnedMesh, Vector3 } from 'three';
import { boxAtRest, restSpheres, restWhileHidden, skinnedBox } from './restBounds';

/** Two bones and a column of vertices shared between them, posed and scaled. */
function column(): { scene: Group; mesh: SkinnedMesh; top: Bone } {
  const pos: number[] = [];
  const idx: number[] = [];
  const wgt: number[] = [];
  for (let i = 0; i <= 20; i++) {
    const y = i / 10;
    for (const x of [-0.2, 0.3]) {
      pos.push(x, y, 0.1 * x);
      idx.push(0, 1, 0, 0);
      wgt.push(1 - y / 2, y / 2, 0, 0);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(idx), 4));
  g.setAttribute('skinWeight', new Float32BufferAttribute(wgt, 4));
  const low = new Bone();
  const top = new Bone();
  top.position.y = 1;
  low.add(top);
  const mesh = new SkinnedMesh(g, new MeshBasicMaterial());
  mesh.add(low);
  const scene = new Group();
  scene.position.set(3, 0, -2);
  scene.rotation.y = 0.7;
  scene.add(mesh);
  scene.updateMatrixWorld(true);
  mesh.bind(new Skeleton([low, top]));
  return { scene, mesh, top };
}

const near = (a: Box3, b: Box3) => {
  for (const k of ['x', 'y', 'z'] as const) {
    expect(a.min[k]).toBeCloseTo(b.min[k], 5);
    expect(a.max[k]).toBeCloseTo(b.max[k], 5);
  }
};

describe("an avatar's box", () => {
  it("is three's own, at rest and with bones turned and scaled", () => {
    const { scene, mesh, top } = column();
    for (const [turn, scale] of [[0, 1], [0.8, 1], [0.4, 1.3]]) {
      top.rotation.z = turn;
      top.scale.setScalar(scale);
      scene.updateMatrixWorld(true);
      mesh.computeBoundingBox();
      const three = mesh.boundingBox!.clone();
      near(skinnedBox(mesh).clone(), three);
      const whole = new Box3().setFromObject(scene);
      (mesh as { boundingBox: Box3 | null }).boundingBox = null;
      near(boxAtRest(scene), whole);
    }
  });
});

describe('the sphere an avatar is culled by', () => {
  it('holds the whole body in any pose, and keeps the middle its see-through parts are sorted by', () => {
    const { scene, mesh, top } = column();
    const own = (mesh.geometry.computeBoundingSphere(), mesh.geometry.boundingSphere!.center.clone());
    restSpheres(scene, boxAtRest(scene));
    expect(mesh.frustumCulled).toBe(true);
    expect(mesh.boundingSphere!.center).toEqual(own);
    top.rotation.z = Math.PI / 2;
    scene.updateMatrixWorld(true);
    const v = new Vector3();
    for (let i = 0; i < mesh.geometry.getAttribute('position').count; i++) {
      mesh.getVertexPosition(i, v);
      expect(mesh.boundingSphere!.containsPoint(v)).toBe(true);
    }
  });
});

describe('a hidden body', () => {
  it('is left alone, and right again the frame it is shown', () => {
    const scene = new Group();
    const root = new Group();
    const hand = new Group();
    hand.position.x = 1;
    scene.add(root.add(hand));
    restWhileHidden(root);
    scene.updateMatrixWorld();
    root.visible = false;
    root.position.y = 5;
    scene.updateMatrixWorld();
    expect(hand.matrixWorld.elements[13]).toBe(0);
    // (whoever asks for a place under it gets the true one)
    expect(hand.getWorldPosition(new Vector3()).y).toBe(5);
    root.position.y = 7;
    root.visible = true;
    scene.updateMatrixWorld();
    expect(hand.matrixWorld.elements[13]).toBe(7);
    expect(hand.matrixWorld.elements[12]).toBe(1);
  });
});
