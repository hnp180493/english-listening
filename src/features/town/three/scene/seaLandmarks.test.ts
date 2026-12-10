import { describe, expect, it } from 'vitest';
import { buildSeaLandmarks } from './seaLandmarks';

describe('the sea landmarks', () => {
  it('builds finite geometry east of the map, small enough to be free', () => {
    const g = buildSeaLandmarks(96)!;
    expect(g).not.toBeNull();
    const n = g.getAttribute('position').count;
    expect(n % 3).toBe(0);
    expect(n / 3).toBeLessThan(12000);
    for (const x of g.getAttribute('position').array) expect(Number.isFinite(x)).toBe(true);
    g.computeBoundingBox();
    expect(g.boundingBox!.min.x).toBeGreaterThan(96);
    expect(g.boundingBox!.min.z).toBeGreaterThan(0);
    expect(g.boundingBox!.max.z).toBeLessThan(96 * 1.1);
  });
});
