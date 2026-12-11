import { describe, expect, it } from 'vitest';
import { CAR_STYLES, vehicleGeometry } from './vehicles3d';

describe('car silhouettes (owner 2026-12-11: xe nào cũng giống)', () => {
  it('builds eight different body styles without throwing', () => {
    expect(CAR_STYLES).toBe(8);
    const sizes = [];
    for (let v = 0; v < CAR_STYLES; v++) {
      const g = vehicleGeometry('car', v);
      expect(g).toBeTruthy();
      sizes.push(g!.attributes.position.count);
      g!.dispose();
    }
    // every silhouette should not be a clone of the first (vertex counts diverge)
    const unique = new Set(sizes);
    expect(unique.size).toBeGreaterThanOrEqual(6);
  });

  it('same style different colour still builds', () => {
    const a = vehicleGeometry('car', 2)!;
    const b = vehicleGeometry('car', 2 + CAR_STYLES)!;
    expect(a.attributes.position.count).toBe(b.attributes.position.count);
    a.dispose();
    b.dispose();
  });
});
