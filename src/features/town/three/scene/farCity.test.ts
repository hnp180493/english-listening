import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { CELL, EDGE_GAP, FAR_FRINGE, farCityBlocks } from './farCity';
import { mountainHeight } from './range';

describe('the far city', () => {
  const blocks = farCityBlocks(CITY_WORLD);
  const S = CITY_WORLD.size;
  it('is there for the city and not for the town (no city range)', () => {
    expect(blocks.length).toBeGreaterThan(25);
    expect(blocks.length).toBeLessThan(400);
    expect(farCityBlocks(TOWN_WORLD)).toEqual([]);
  });
  it('stands outside the playable map, on its north and west sides only', () => {
    for (const b of blocks) {
      expect(b.x1).toBeGreaterThan(b.x0);
      expect(b.z1).toBeGreaterThan(b.z0);
      const north = b.z1 <= -EDGE_GAP + 1e-9;
      const west = b.x1 <= -EDGE_GAP + 1e-9;
      expect(north || west, `block ${b.x0},${b.z0}`).toBe(true);
    }
  });
  it('keeps off the roads that run out through the passes (the bus road)', () => {
    const shape = CITY_WORLD.range!;
    for (const b of blocks) {
      for (const at of shape.north) if (b.z0 < 0) expect(b.x1 <= at - 1 || b.x0 >= at + 1, `north road ${at}`).toBe(true);
      for (const at of shape.west) if (b.x0 < 0) expect(b.z1 <= at - 1 || b.z0 >= at + 1, `west road ${at}`).toBe(true);
    }
  });
  it('stands on flat ground, within the reach, and never in the bay past the land', () => {
    const shape = CITY_WORLD.range!;
    for (const b of blocks) {
      const mx = (b.x0 + b.x1) / 2;
      const mz = (b.z0 + b.z1) / 2;
      for (const [px, pz] of [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1], [mx, mz]]) expect(mountainHeight(px, pz, S, shape), 'ground').toBeLessThan(0.6);
      expect(b.d).toBeLessThanOrEqual(FAR_FRINGE);
      if (mz > 0 && mx < 0) expect(mz).toBeLessThanOrEqual(shape.city!.west);
      if (mx > 0 && mz < 0) expect(mx).toBeLessThanOrEqual(shape.city!.north);
    }
  });
  it('is varied and tapers: taller near the island than far out, no two blocks on each other', () => {
    const near = blocks.filter((b) => b.d < 12);
    const far = blocks.filter((b) => b.d >= 18);
    const mean = (l: typeof blocks) => l.reduce((a, b) => a + b.h, 0) / Math.max(1, l.length);
    expect(near.length).toBeGreaterThan(10);
    expect(far.length).toBeGreaterThan(5);
    expect(mean(near)).toBeGreaterThan(mean(far));
    // (a low fringe: nothing taller than eight tiles)
    for (const b of blocks) expect(b.h).toBeLessThanOrEqual(8);
    expect(new Set(blocks.map((b) => Math.round(b.h))).size).toBeGreaterThan(3);
    // (a cell holds at most two blocks, side by side)
    const cells = new Map<string, number>();
    for (const b of blocks) {
      const k = `${Math.floor((b.x0 + b.x1) / 2 / CELL)},${Math.floor((b.z0 + b.z1) / 2 / CELL)}`;
      cells.set(k, (cells.get(k) ?? 0) + 1);
    }
    for (const n of cells.values()) expect(n).toBeLessThanOrEqual(2);
  });
  it('is the same every time', () => {
    expect(farCityBlocks(CITY_WORLD)).toBe(blocks);
  });
});
