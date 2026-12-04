import { describe, expect, it } from 'vitest';
import { TREE_R } from '../../../../core/town/colliders';
import { treeGeometry } from './nature';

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
