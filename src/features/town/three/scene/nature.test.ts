import { describe, expect, it } from 'vitest';
import { TREE_R } from '../../../../core/town/colliders';
import { Color, type BufferGeometry, type InstancedMesh } from 'three';
import { buildTrees, CROWN_GREEN, crownTint, isWarm, treeGeometry, treeLod, WARM_CROWNS } from './nature';
import { mapTrees } from './layout';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { C } from './palette3d';
import { makeMaterials } from './materials';
import type { TreeSpot } from './layout';

describe('a bush is as big as it is solid', () => {
  it('every leaf within the circle a body stops at (owner, 2026-12-05: a body stood half inside one)', () => {
    const g = treeGeometry('bush');
    const p = g.getAttribute('position');
    let far = 0;
    for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getZ(i)));
    // (the circle round its foot that core/town/colliders.ts makes solid, a hair over for the spheres' facets)
    expect(far).toBeLessThanOrEqual(TREE_R.bush * 1.02);
    // and not shrunk to a shrub: it still fills most of it
    expect(far).toBeGreaterThan(TREE_R.bush * 0.85);
  });
});

describe('far-off trees are lighter (nature.ts treeLod)', () => {
  const tris = (g: BufferGeometry) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;

  it('every kind has a far shape of far fewer triangles (a pine has few to start with), about as tall and as wide', () => {
    for (const kind of ['round', 'pine', 'bush', 'blossom', 'palm'] as const) {
      const near = treeGeometry(kind);
      const far = treeGeometry(kind, true);
      expect(tris(far)).toBeLessThanOrEqual(tris(near) * (kind === 'pine' ? 0.65 : 0.45));
      near.computeBoundingBox();
      far.computeBoundingBox();
      const a = near.boundingBox!;
      const b = far.boundingBox!;
      expect(b.max.y).toBeGreaterThan(a.max.y * 0.85);
      expect(b.max.y).toBeLessThan(a.max.y * 1.15);
      expect(b.max.x - b.min.x).toBeGreaterThan((a.max.x - a.min.x) * 0.75);
    }
  });

  it('turns a tree about 40 px tall into its far shape, further off on a taller stage or a narrower lens', () => {
    const d = treeLod(900, 28);
    // 1.6 tall at d through a 28° lens on 900 px: 40 px
    expect((1.6 / (2 * d * Math.tan((14 * Math.PI) / 180))) * 900).toBeCloseTo(40, 5);
    expect(treeLod(1800, 28)).toBeGreaterThan(d);
    expect(treeLod(900, 50)).toBeLessThan(d);
  });

  it('swaps a whole cell to its far shape out there and back near, the same trees in both, no flicker on the line', () => {
    const mats = makeMaterials();
    const spots: TreeSpot[] = [];
    // (the shapes are made once a page)
    expect(treeGeometry('round')).toBe(treeGeometry('round'));
    for (let i = 0; i < 6; i++) spots.push({ x: 2 + i, z: 3, kind: 'round', scale: 1, seed: i / 6 }, { x: 40 + i, z: 3, kind: 'round', scale: 1, seed: i / 6 });
    const n = buildTrees(spots, mats);
    const meshes = n.group.children as InstancedMesh[];
    const near = meshes.filter((m) => !m.name.endsWith('-far'));
    const far = meshes.filter((m) => m.name.endsWith('-far'));
    expect(near).toHaveLength(2);
    expect(far).toHaveLength(2);
    // the far shape draws the very same trees: one buffer of matrices and colours
    far.forEach((f, i) => {
      expect(f.instanceMatrix).toBe(near[i].instanceMatrix);
      expect(f.instanceColor).toBe(near[i].instanceColor);
      expect(f.visible).toBe(false);
    });
    const shown = () => meshes.filter((m) => m.visible).map((m) => m.name + '@' + Math.round(m.boundingSphere!.center.x));
    // the camera over the first cell: it near, the other (some 35 off) far
    n.lod!({ x: 5, y: 10, z: 3 }, 20);
    expect(shown().sort()).toEqual(['trees-round-far@43', 'trees-round@5']);
    // just past the line and back by a hair: no change (the slack)
    const edge = (c: InstancedMesh) => c.boundingSphere!.center.x - c.boundingSphere!.radius;
    const farCell = near.find((m) => m.boundingSphere!.center.x > 20)!;
    n.lod!({ x: edge(farCell) - 20.5, y: 0, z: farCell.boundingSphere!.center.z }, 20);
    expect(farCell.visible).toBe(false);
    n.lod!({ x: edge(farCell) - 18, y: 0, z: farCell.boundingSphere!.center.z }, 20);
    expect(farCell.visible).toBe(true);
    // the share of trees drawn holds for both shapes
    n.setShare!(0.5);
    for (const m of meshes) expect(m.count).toBe(3);
    n.dispose();
    mats.dispose();
  });

  it('at the lighter levels a leafy tree is in its far shape near by too; a palm is not', () => {
    const mats = makeMaterials();
    const n = buildTrees([{ x: 2, z: 3, kind: 'round', scale: 1, seed: 0.4 }, { x: 3, z: 3, kind: 'palm', scale: 1, seed: 0.4 }], mats);
    const shown = () => n.group.children.filter((m) => m.visible).map((m) => m.name).sort();
    n.lod!({ x: 3, y: 6, z: 3 }, 30, false);
    expect(shown()).toEqual(['trees-palm', 'trees-round-far']);
    n.lod!({ x: 3, y: 6, z: 3 }, 30);
    expect(shown()).toEqual(['trees-palm', 'trees-round']);
    n.dispose();
    mats.dispose();
  });
});

describe('crowns of many colours (nature.ts crownTint)', () => {
  it('a round tree marks its trunk and branches as bark, its crown not; a bush has no bark', () => {
    for (const far of [false, true]) {
      const g = treeGeometry('round', far);
      const b = g.getAttribute('aBark');
      const p = g.getAttribute('position');
      expect(b.count).toBe(p.count);
      let bark = 0;
      let highBark = 0;
      for (let i = 0; i < b.count; i++) {
        if (b.getX(i) === 1) {
          bark++;
          if (p.getY(i) > 0.95) highBark++;
        }
      }
      // the trunk and the branches, below the crown's middle; most of the tree is crown
      expect(bark).toBeGreaterThan(10);
      expect(bark).toBeLessThan(p.count * 0.3);
      expect(highBark).toBe(0);
    }
    const bush = treeGeometry('bush');
    const bb = bush.getAttribute('aBark');
    for (let i = 0; i < bb.count; i++) expect(bb.getX(i)).toBe(0);
  });
  it('the town turns some groves warm: a share of its round trees, standing together', () => {
    const round = mapTrees(TOWN_WORLD).filter((t) => t.kind === 'round');
    const warm = round.filter(isWarm);
    const share = warm.length / round.length;
    expect(share).toBeGreaterThan(0.06);
    expect(share).toBeLessThan(0.35);
    // standing together: most warm trees have another warm tree within 4 tiles
    const near = warm.filter((a) => warm.some((b) => b !== a && Math.hypot(a.x - b.x, a.z - b.z) < 4)).length;
    expect(near / warm.length).toBeGreaterThan(0.6);
  });
  it('a warm crown lands on its gold, amber or rust; a green one stays green', () => {
    const deep = CROWN_GREEN;
    // the sunny top of a warm crown is not burnt white
    const top = new Color(C.crownTop);
    const targets = WARM_CROWNS.map((w) => new Color(w.hex));
    let checked = 0;
    for (let i = 0; i < 400; i++) {
      const s = { x: (i % 40) * 1.7, z: Math.floor(i / 40) * 4.3, seed: ((i * 0.618) % 1) };
      const t = crownTint('round', s);
      const crown = new Color(deep.r * t.r, deep.g * t.g, deep.b * t.b);
      if (isWarm(s)) {
        checked++;
        // red over blue by far, and close to one of the targets (shaded a little darker at most)
        expect(crown.r).toBeGreaterThan(crown.b * 2);
        const best = Math.min(...targets.map((g) => Math.abs(g.r - crown.r) + Math.abs(g.g - crown.g) + Math.abs(g.b - crown.b)));
        expect(best).toBeLessThan(0.35);
        expect(Math.max(top.r * t.r, top.g * t.g, top.b * t.b)).toBeLessThan(1.15);
      } else {
        expect(crown.g).toBeGreaterThan(crown.r);
        expect(Math.max(t.r, t.g, t.b)).toBeLessThanOrEqual(1);
      }
    }
    expect(checked).toBeGreaterThan(10);
  });
  it('the trees use the tree material (crown-only colour), not the plain sway', () => {
    const mats = makeMaterials();
    const spots: TreeSpot[] = [{ x: 1, z: 1, kind: 'round', scale: 1, seed: 0.3 }];
    const t = buildTrees(spots, mats);
    for (const c of t.group.children) expect((c as InstancedMesh).material).toBe(mats.tree);
    t.dispose();
  });
});
