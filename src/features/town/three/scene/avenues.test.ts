import { describe, expect, it } from 'vitest';
import { CITY_AVENUES, CITY_WORLD } from '../../../../data/cityWorld';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { avenueSpots, LAMP_EVERY, TREE_EVERY } from '../../../../core/town/avenueSpots';
import { buildAvenueLamps, buildLampPools } from './avenues3d';
import { lamps } from './layout';

describe('avenueSpots', () => {
  const spots = avenueSpots(CITY_WORLD);
  const S = CITY_WORLD.size;
  const row = (x: number, y: number) => CITY_WORLD.rows[Math.floor(y)]?.[Math.floor(x)];
  it('has avenues, and the small town has none', () => {
    expect(CITY_AVENUES.length).toBe(8);
    expect(avenueSpots(TOWN_WORLD)).toEqual({ trees: [], lamps: [] });
  });
  it('plants a good few trees and lamps along them', () => {
    expect(spots.trees.length).toBeGreaterThan(60);
    expect(spots.lamps.length).toBeGreaterThan(25);
  });
  it('keeps every trunk and pole on the street tile at its edge, inside the map', () => {
    for (const p of [...spots.trees, ...spots.lamps]) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.z).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(S);
      expect(p.z).toBeLessThan(S);
      expect(row(p.x, p.z)).toBe('=');
    }
  });
  it('stands on the sidewalk, not out in the lane: within 0.15 of a street edge', () => {
    for (const p of [...spots.trees, ...spots.lamps]) {
      const onX = CITY_AVENUES.some((a) => a.axis === 'x' && (Math.abs(p.z - a.at) < 0.15 || Math.abs(p.z - (a.at + 2)) < 0.15));
      const onY = CITY_AVENUES.some((a) => a.axis === 'y' && (Math.abs(p.x - a.at) < 0.15 || Math.abs(p.x - (a.at + 2)) < 0.15));
      expect(onX || onY).toBe(true);
    }
  });
  it('keeps clear of doors, furniture and the things people use', () => {
    const busy = new Set<string>();
    for (const p of CITY_WORLD.places) busy.add(`${Math.floor(p.door.x)},${Math.floor(p.door.y)}`);
    for (const f of CITY_WORLD.furniture ?? []) busy.add(`${Math.floor(f.x)},${Math.floor(f.y)}`);
    for (const a of Object.values(CITY_WORLD.activities ?? {})) busy.add(`${Math.floor(a.stand.x)},${Math.floor(a.stand.y)}`);
    for (const p of [...spots.trees, ...spots.lamps]) expect(busy.has(`${Math.floor(p.x)},${Math.floor(p.z)}`)).toBe(false);
  });
  it('spaces the trees and the lamps', () => {
    for (const a of spots.lamps) for (const b of spots.lamps) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(LAMP_EVERY / 3);
    for (const a of spots.trees) for (const b of spots.trees) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(TREE_EVERY / 4);
  });
  it('lamps burn at night (their lights join the town\'s) and the geometry is merged by chunk', () => {
    const lit = lamps(CITY_WORLD, { built: [], decorations: [] });
    expect(lit.length).toBeGreaterThanOrEqual(spots.lamps.length);
    const pieces = buildAvenueLamps(CITY_WORLD);
    expect(pieces.length).toBeGreaterThan(0);
    expect(pieces.length).toBeLessThan(40);
    for (const pc of pieces) {
      expect(pc.body?.getAttribute('position').count).toBeGreaterThan(0);
      expect(pc.bulbs?.getAttribute('position').count).toBeGreaterThan(0);
    }
  });
  it('a pool of light lies on the ground under each lamp: one quad each, in one mesh; the small town has none', () => {
    const pools = buildLampPools(CITY_WORLD);
    expect(pools).not.toBeNull();
    expect(pools!.getAttribute('position').count).toBe(spots.lamps.length * 6);
    expect(pools!.getAttribute('uv').count).toBe(spots.lamps.length * 6);
    expect(buildLampPools(TOWN_WORLD)).toBeNull();
  });
});
