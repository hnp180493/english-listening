// An avatar's skeleton costs the renderer more than its meshes (docs/town.md §52). Under one VRoid body hang some two
// hundred nodes: the bones the skin follows, a second "normalized" rig the poses are written on, one node for each
// expression. Each frame three asks every one of them whether it is something to draw, and works out the world matrix of
// every one. Only a handful have a mesh under them (a hat, a cup), and nothing reads the second rig's world matrices
// while a picture is drawn: whoever needs one (a hand's place) works it out on asking.
// (imports three alone: this file belongs to the town-people chunk, vite.config.ts)

import type { Object3D } from 'three';

let drawing = false;

/** Draw a picture (`renderer.render`): meanwhile the nodes put to sleep below are passed over. */
export function whileDrawing(draw: () => void): void {
  drawing = true;
  try {
    draw();
  } finally {
    drawing = false;
  }
}

const drawable = (o: Object3D): boolean => {
  const k = o as Object3D & { isMesh?: boolean; isLine?: boolean; isPoints?: boolean; isSprite?: boolean; isLight?: boolean; isLOD?: boolean };
  return !!(k.isMesh || k.isLine || k.isPoints || k.isSprite || k.isLight || k.isLOD);
};

/** Nodes hidden here because there was nothing to draw under them. */
const bare = new WeakSet<Object3D>();

/** Something was hung on a bare node (a hat, a cup): it and those above it are looked at again. */
function hung(e: { target: Object3D }): void {
  for (let o: Object3D | null = e.target; o; o = o.parent) {
    if (!bare.delete(o)) continue;
    o.visible = true;
  }
}

/**
 * Hide every node under `root` with nothing to draw under it: three then never walks there to find that out. Its
 * matrices are worked out all the same, and what is hung there later shows.
 */
export function hideBare(root: Object3D): void {
  const visit = (o: Object3D): boolean => {
    let some = drawable(o);
    for (const c of o.children) if (visit(c)) some = true;
    if (!some && o.visible) {
      o.visible = false;
      bare.add(o);
      o.addEventListener('childadded', hung as never);
    }
    return some;
  };
  for (const c of root.children) visit(c);
}

/**
 * The matrices under `rig` that nothing drawn hangs from are left alone while a picture is drawn. `awake`: something
 * drawn follows them just now after all (the clothes of a wedding are skinned to this rig).
 */
export function sleepBare(rig: Object3D, awake: () => boolean): void {
  rig.traverse((o) => {
    const update = o.updateMatrixWorld;
    o.updateMatrixWorld = function (force?: boolean) {
      if (drawing && !this.visible && !awake()) return;
      update.call(this, force);
    };
  });
}
