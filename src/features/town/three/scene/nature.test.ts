import { describe, expect, it } from 'vitest';
import { TREE_R } from '../../../../core/town/colliders';
import type { BufferGeometry, InstancedMesh } from 'three';
import { buildTrees, buildTufts, treeGeometry, treeLod } from './nature';
import { makeMaterials } from './materials';
import type { TreeSpot, Tuft } from './layout';

describe('a bush is as big as it is solid', () => {
  it('every leaf within the circle a body stops at (owner, 2026-12-05: a body stood half inside one)', () => {
    const g = treeGeometry('bush');
    const p = g.getAttribute('position');
    let far = 0;
    for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getZ(i)));
    // (the circle round its foot that core/town/colliders.ts makes solid, a hair over for the spheres' facets)
    expect(far).toBeLessThanOrEqual(TREE_R.bush * 1.02);
    // and not shrunk to a shrub: it still fills most of it
    expect(far).toBeGreaterThan(TREE_R.bush * 0.9);
    g.dispose();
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
      near.dispose();
      far.dispose();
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

  it('leaves far-off grass and flowers out, a little further than the trees change', () => {
    const mats = makeMaterials();
    const list: Tuft[] = [];
    for (let i = 0; i < 5; i++) list.push({ kind: 'grass', x: 1 + i, z: 1, rot: 0, s: 1, c: 0 }, { kind: 'grass', x: 50 + i, z: 1, rot: 0, s: 1, c: 0 });
    const n = buildTufts(list, mats);
    const [a, b] = n.group.children;
    n.lod!({ x: 3, y: 5, z: 1 }, 30);
    expect(a.visible).toBe(true);
    // the far cell's edge is some 47 off: past 30 × 1.25 × the slack
    expect(b.visible).toBe(false);
    n.lod!({ x: 3, y: 5, z: 1 }, 60);
    expect(b.visible).toBe(true);
    n.dispose();
    mats.dispose();
  });
});
