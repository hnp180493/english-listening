import { Color, type Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { BROAD_AUTUMN, BROAD_DEEP, BROAD_LIGHT, buildBackdrop, TREE_BLOB } from './backdrop';
import { makeMaterials } from './materials';

/** Vertices of each kind across the backdrop's own meshes. */
function census(world: typeof TOWN_WORLD) {
  const b = buildBackdrop(world, makeMaterials());
  const near = (c: Color, hex: string, tol = 0.02) => { const t = new Color(hex); return Math.abs(c.r - t.r) + Math.abs(c.g - t.g) + Math.abs(c.b - t.b) < tol; };
  const between = (c: Color, a: string, z: string) => {
    const A = new Color(a), Z = new Color(z);
    const t = (c.g - A.g) / (Z.g - A.g);
    if (t < -0.01 || t > 1.01) return false;
    return near(c, '#' + A.clone().lerp(Z, t).getHexString(), 0.03);
  };
  let blob = 0, broad = 0, autumn = 0, meshes = 0;
  const c = new Color();
  b.group.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    meshes++;
    const col = m.geometry.getAttribute('color');
    if (!col) return;
    for (let i = 0; i < col.count; i++) {
      c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
      if (near(c, TREE_BLOB)) blob++;
      else if (near(c, BROAD_AUTUMN)) autumn++;
      else if (between(c, BROAD_DEEP, BROAD_LIGHT)) broad++;
    }
  });
  b.dispose?.();
  return { blob, broad, autumn, meshes };
}

describe('the range: mixed woods with their shadows', () => {
  for (const [name, world] of [['the town', TOWN_WORLD], ['Westbay', CITY_WORLD]] as const) {
    it(`${name}: broadleaf clumps among the pines, a few autumn ones, a dark patch under every tree`, () => {
      const k = census(world);
      // the middle of a patch: 6 vertices a tree (its edge is the ground's own colour); a broadleaf 36 crown vertices
      const trees = k.blob / 6;
      expect(trees).toBeGreaterThan(150);
      const broadTrees = (k.broad + k.autumn) / 36;
      expect(broadTrees / trees).toBeGreaterThan(0.08);
      expect(broadTrees / trees).toBeLessThan(0.6);
      expect(k.autumn).toBeGreaterThan(0);
    });
  }
});
