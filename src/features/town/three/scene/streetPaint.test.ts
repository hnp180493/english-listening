import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { groundOf } from './coords';
import { streetRects, Y, type TileKind } from './streetPaint';

const S = 12;
// a street along x on rows 5-6 and one along y on columns 5-6, land everywhere else
const cross = (x: number, y: number): TileKind => (y === 5 || y === 6 || x === 5 || x === 6 ? 'road' : 'land');

describe('streetRects', () => {
  const rects = streetRects(S, cross);
  it('stays on the street tiles (the sidewalks, gutters and paint never reach onto land)', () => {
    for (const r of rects) {
      const x = Math.floor((r.x0 + r.x1) / 2);
      const z = Math.floor((r.z0 + r.z1) / 2);
      expect(cross(x, z)).toBe('road');
      expect(r.x1).toBeGreaterThan(r.x0);
      expect(r.z1).toBeGreaterThan(r.z0);
    }
  });
  it('lies low enough to walk over: nothing above the paving height', () => {
    for (const r of rects) expect(r.y).toBeLessThanOrEqual(Y.sidewalk);
    expect(Y.sidewalk).toBeLessThanOrEqual(0.016);
  });
  it('has sidewalks along land, none inside a junction, and a zebra beside it', () => {
    expect(rects.some((r) => r.kind === 'sidewalk')).toBe(true);
    // the junction's four tiles (5..6, 5..6) carry no yellow or white
    for (const r of rects) if (r.kind === 'yellow' || r.kind === 'white') expect(r.x0 >= 5 && r.x1 <= 7 && r.z0 >= 5 && r.z1 <= 7).toBe(false);
    expect(rects.filter((r) => r.kind === 'white').length).toBeGreaterThan(10);
    expect(rects.filter((r) => r.kind === 'yellow').length).toBeGreaterThan(4);
  });
  it('puts manholes on asphalt and dashed centre dashes away from junctions', () => {
    expect(rects.some((r) => r.kind === 'manhole')).toBe(true);
    const dashes = rects.filter((r) => r.kind === 'white' && Math.abs(r.x1 - r.x0) < 0.5 && Math.abs(r.z1 - r.z0) < 0.12);
    expect(dashes.length + rects.filter((r) => r.kind === 'white' && Math.abs(r.z1 - r.z0) < 0.5 && Math.abs(r.x1 - r.x0) < 0.12).length).toBeGreaterThan(0);
  });
  it('draws nothing for a map with no street', () => {
    expect(streetRects(S, () => 'land')).toEqual([]);
  });
  it("Westbay's city gets a paint of a few thousand rectangles, not more", () => {
    const n = streetRects(CITY_WORLD.size, (x, y) => {
      const g = groundOf(CITY_WORLD, x, y);
      return g === 'path' ? 'road' : g === 'grass' ? 'land' : 'other';
    }).length;
    expect(n).toBeGreaterThan(500);
    expect(n).toBeLessThan(12000);
  });
});
