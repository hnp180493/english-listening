import { describe, expect, it } from 'vitest';
import { ambulanceVehicleGeometry, CAR_STYLES, policeVehicleGeometry, vehicleGeometry } from './vehicles3d';

describe('the cars drawn in code (carNew3d.ts)', () => {
  const all = [
    ...Array.from({ length: CAR_STYLES }, (_, v) => vehicleGeometry('car', v)),
    vehicleGeometry('sportscar', 0),
    policeVehicleGeometry(),
    ambulanceVehicleGeometry(),
  ];
  it('every kind is one finite geometry, lighter than 8,000 triangles, resting on the ground', () => {
    for (const g of all) {
      expect(g).toBeTruthy();
      const p = g!.getAttribute('position');
      expect(p.count / 3).toBeLessThan(8000);
      g!.computeBoundingBox();
      const b = g!.boundingBox!;
      expect(Number.isFinite(b.min.x + b.max.y + b.max.z)).toBe(true);
      expect(b.min.y).toBeGreaterThanOrEqual(-0.001);
      expect(b.min.y).toBeLessThan(0.02);
      expect(b.max.x - b.min.x).toBeGreaterThan(0.95);
      expect(b.max.x - b.min.x).toBeLessThan(1.7);
      expect(b.max.y).toBeLessThan(1.3);
    }
  });
});
