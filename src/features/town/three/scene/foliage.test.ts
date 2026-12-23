import { describe, expect, it } from 'vitest';
import type { BufferGeometry } from 'three';
import { blossomGeometry, clump, hedgeShape, leafyBall, leafyBox } from './foliage';

const tris = (g: BufferGeometry) => g.getAttribute('position').count / 3;

describe('clipped plants (foliage.ts)', () => {
  it('a hedge stays inside the box a body stops at, and is no heavier than the rounded box it was', () => {
    const [len, h, w] = [3, 0.5, 0.44];
    const g = leafyBox(len, h, w);
    g.computeBoundingBox();
    const b = g.boundingBox!;
    expect(Math.max(b.max.x, -b.min.x)).toBeLessThanOrEqual(len / 2 + 1e-6);
    expect(Math.max(b.max.z, -b.min.z)).toBeLessThanOrEqual(w / 2 + 1e-6);
    expect(b.max.y).toBeLessThanOrEqual(h + 1e-6);
    expect(b.min.y).toBeGreaterThanOrEqual(0);
    // and fills it
    expect(b.max.y).toBeGreaterThan(h * 0.85);
    expect(b.max.x).toBeGreaterThan(len * 0.47);
    expect(tris(g)).toBeLessThan(700);
  });

  it('a ball of leaves is as wide as it says: no leaf through a planter\'s side', () => {
    for (const r of [0.07, 0.16, 0.385]) {
      const p = leafyBall(r, 60).getAttribute('position');
      let tip = 0;
      for (let i = 0; i < p.count; i++) tip = Math.max(tip, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)));
      expect(tip).toBeCloseTo(r, 5);
    }
  });

  it('one shape is made for each size, not one shape for all', () => {
    expect(hedgeShape(2, 0.5, 0.44)).toBe(hedgeShape(2, 0.5, 0.44));
    expect(hedgeShape(2, 0.5, 0.44)).not.toBe(hedgeShape(3, 0.5, 0.44));
  });

  it('every leaf faces the way its normal points (these are drawn from one side only)', () => {
    for (const g of [leafyBox(2, 0.5, 0.44), leafyBall(0.13), blossomGeometry(), clump(7, 0.19, 0.1)]) {
      const p = g.getAttribute('position');
      const n = g.getAttribute('normal');
      let back = 0;
      for (let i = 0; i < p.count; i += 3) {
        const [ax, ay, az] = [p.getX(i + 1) - p.getX(i), p.getY(i + 1) - p.getY(i), p.getZ(i + 1) - p.getZ(i)];
        const [bx, by, bz] = [p.getX(i + 2) - p.getX(i), p.getY(i + 2) - p.getY(i), p.getZ(i + 2) - p.getZ(i)];
        const d = (ay * bz - az * by) * n.getX(i) + (az * bx - ax * bz) * n.getY(i) + (ax * by - ay * bx) * n.getZ(i);
        if (d < -1e-9) back++;
      }
      expect(back).toBe(0);
    }
  });
});
