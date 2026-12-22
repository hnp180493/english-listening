// How big an avatar is, read off its file without three's slow way, and the bounds it is culled by (docs/town.md §38,
// §52). three finds a skinned mesh's box by building a matrix for every bone of every vertex (70-150 ms an avatar, the
// first time each file is worn): here each bone's matrix is made once and the vertices go through plain numbers.

import { Box3, Matrix4, Sphere, Vector3, type Object3D, type SkinnedMesh } from 'three';

const _m = new Matrix4();
const _mid = new Vector3();

/** `mesh.computeBoundingBox()`, the same box, quicker. The world matrices are up to date. */
export function skinnedBox(mesh: SkinnedMesh): Box3 {
  const g = mesh.geometry;
  const pos = g.getAttribute('position');
  const si = g.getAttribute('skinIndex');
  const sw = g.getAttribute('skinWeight');
  // (a face not at rest: three's own way knows the morphs)
  if (!pos || !si || !sw || mesh.morphTargetInfluences?.some((k) => k !== 0)) {
    mesh.computeBoundingBox();
    return mesh.boundingBox!;
  }
  // each bone's whole way: into the bind space, through the bone, back into the mesh's own space
  const { bones, boneInverses } = mesh.skeleton;
  const mats = new Float64Array(bones.length * 16);
  bones.forEach((b, i) => {
    _m.multiplyMatrices(b.matrixWorld, boneInverses[i]).multiply(mesh.bindMatrix).premultiply(mesh.bindMatrixInverse);
    mats.set(_m.elements, i * 16);
  });
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const p = [0, 0, 0];
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v);
    const y = pos.getY(v);
    const z = pos.getZ(v);
    p[0] = p[1] = p[2] = 0;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(v, k);
      if (w === 0) continue;
      const o = si.getComponent(v, k) * 16;
      p[0] += w * (mats[o] * x + mats[o + 4] * y + mats[o + 8] * z + mats[o + 12]);
      p[1] += w * (mats[o + 1] * x + mats[o + 5] * y + mats[o + 9] * z + mats[o + 13]);
      p[2] += w * (mats[o + 2] * x + mats[o + 6] * y + mats[o + 10] * z + mats[o + 14]);
    }
    for (let c = 0; c < 3; c++) {
      if (p[c] < min[c]) min[c] = p[c];
      if (p[c] > max[c]) max[c] = p[c];
    }
  }
  const box = (mesh.boundingBox ??= new Box3());
  box.min.fromArray(min);
  box.max.fromArray(max);
  return box;
}

/** `new Box3().setFromObject(scene)`, the skinned meshes measured by `skinnedBox`. */
export function boxAtRest(scene: Object3D): Box3 {
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (m.isSkinnedMesh && !m.boundingBox) skinnedBox(m);
  });
  return new Box3().setFromObject(scene);
}

/** How far from the middle of the body, in its heights, anything of it ever is: arms up, a jump, lying, on a horse. */
const POSE_ROOM = 1.4;

/**
 * Each skinned mesh's sphere: round the whole body (`box`, at rest) in any pose, so that an avatar off the picture is
 * not drawn (three left to itself would cull by the pose at rest, and an avatar was drawn wherever it stood instead).
 * The sphere's middle stays the mesh's own: three sorts what is see-through (lashes, brows) by it.
 */
export function restSpheres(scene: Object3D, box: Box3): void {
  scene.updateMatrixWorld(true);
  const room = Math.max(box.max.y - box.min.y, 0.01) * POSE_ROOM;
  scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    // (at rest the skinned positions are the geometry's own)
    const own = m.geometry.boundingSphere;
    if (!own) return;
    m.worldToLocal(box.getCenter(_mid));
    m.boundingSphere = new Sphere(own.center.clone(), own.center.distanceTo(_mid) + room);
    m.frustumCulled = true;
  });
}

/**
 * While `o` is hidden, the matrices under it are left alone (three works them out for the whole tree every frame, drawn
 * or not: some thirty bones for each code body under an avatar). Whoever reads a bone's place under it brings it up to
 * date themselves (getWorldPosition, localToWorld), and shown again it is all worked out that frame.
 */
export function restWhileHidden(o: Object3D): void {
  const update = o.updateMatrixWorld;
  o.updateMatrixWorld = function (force?: boolean) {
    if (this.visible) update.call(this, force);
  };
}
