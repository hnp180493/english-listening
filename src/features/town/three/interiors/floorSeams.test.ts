import { describe, expect, it } from 'vitest';
import { floorPieces, seamCover, seamDistance, type SeamGrid } from './floorSeams';

const planks: SeamGrid = { x0: -2.5, z0: -2, x1: 2.5, z1: 2, row: 0.24, len: 1.3, stagger: 0.53, halfZ: 0.008, halfX: 0.004 };
const tiles: SeamGrid = { x0: -2.5, z0: -2, x1: 2.5, z1: 2, row: 0.45, len: 0.45, stagger: 0, halfZ: 0.006, halfX: 0.006 };

describe('floor seams', () => {
  it.each([
    ['planks', planks],
    ['tiles', tiles],
  ] as const)('%s: the pieces cover the floor edge to edge, no gap and no overlap', (_, g) => {
    const ps = floorPieces(g);
    const area = ps.reduce((s, p) => s + (p.xb - p.xa) * (p.zb - p.za), 0);
    expect(area).toBeCloseTo((g.x1 - g.x0) * (g.z1 - g.z0), 6);
    for (const p of ps) {
      expect(p.xa).toBeGreaterThanOrEqual(g.x0 - 1e-9);
      expect(p.xb).toBeLessThanOrEqual(g.x1 + 1e-9);
      expect(p.zb).toBeLessThanOrEqual(g.z1 + 1e-9);
    }
  });

  it('the shader finds a seam on every edge between two pieces, and none inside a piece', () => {
    for (const p of floorPieces(planks)) {
      const zm = (p.za + p.zb) / 2;
      const xm = (p.xa + p.xb) / 2;
      // the piece's own ends inside the floor are seams (the wall at x0 is under the skirting)
      if (p.xb < planks.x1 - 1e-6) expect(seamDistance(planks, p.xb - 1e-5, zm).dx).toBeLessThan(1e-3);
      if (p.xa > planks.x0 + 1e-6) expect(seamDistance(planks, p.xa + 1e-5, zm).dx).toBeLessThan(1e-3);
      expect(seamDistance(planks, xm, p.za + 1e-5).dz).toBeLessThan(1e-3);
      // the middle of a whole piece is clear of both
      if (p.xb - p.xa > 0.1) {
        const d = seamDistance(planks, xm, zm);
        expect(d.dx).toBeGreaterThan(0.04);
        expect(d.dz).toBeGreaterThan((p.zb - p.za) / 2 - 1e-6);
      }
    }
  });

  it('a seam is drawn at full strength where it is wider than a pixel', () => {
    expect(seamCover(0, 0.008, 0.002, 0.24)).toBe(1);
    expect(seamCover(0.02, 0.008, 0.002, 0.24)).toBe(0);
  });

  it('a seam thinner than a pixel stays one faint line: its share of the pixel, never dashes', () => {
    // the seam is a quarter of a pixel wide: a quarter strength on it, a little less as the pixel slides off it
    const fw = 0.064;
    expect(seamCover(0, 0.008, fw, 1.3)).toBeCloseTo(0.25, 6);
    const near = seamCover(0.01, 0.008, fw, 1.3);
    expect(near).toBeGreaterThan(0.15);
    expect(near).toBeLessThan(0.25);
    // and a pixel off it, nothing
    expect(seamCover(0.07, 0.008, fw, 1.3)).toBe(0);
  });

  it('seams closer than two to a pixel fade into their average', () => {
    const avg = (2 * 0.008) / 0.24;
    expect(seamCover(0, 0.008, 0.2, 0.24)).toBeCloseTo(avg, 6);
    expect(seamCover(0.1, 0.008, 0.2, 0.24)).toBeCloseTo(avg, 6);
  });
});
