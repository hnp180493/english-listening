// Westbay's low and mid-rise blocks build without a browser: finite numbers, buffers of one length, few triangles, the
// same every time, inside their tiles, walls out to the edge only where another block touches, and a roof with things on it.

import { describe, expect, it } from 'vitest';
import { addBlock, buildBlockChunk, ROOF_EPS, SHOP_FLOOR, WALL_INSET, type BlockSpec } from './midrise';
import { Facades, FLOOR } from './towers';

const spec = (h: number, v = 0, w = 4, d = 3, seed = 5): BlockSpec => ({ x0: 10, y0: 20, w, d, h, v, seed });
const alone = () => ({ w: false, e: false, n: false, s: false });

describe('mid-rise blocks', () => {
  it('builds every look at every height: finite, buffers in step, a modest triangle count', () => {
    for (let v = 0; v < 4; v++) {
      for (const h of [2, 3, 5, 9]) {
        for (const [w, d] of [[1, 1], [2, 2], [4, 3], [5, 4]]) {
          const t = buildBlockChunk([spec(h, v, w, d, v + h)], alone);
          const g = t.body!;
          const n = g.getAttribute('position').count;
          for (const a of ['normal', 'color', 'aFacade', 'aFaceU'] as const) expect(g.getAttribute(a).count, a).toBe(n);
          expect(n % 3).toBe(0);
          expect(n / 3, `${w}x${d} h${h}`).toBeLessThan(260);
          for (const a of ['position', 'normal', 'color', 'aFacade', 'aFaceU'] as const) for (const x of g.getAttribute(a).array) expect(Number.isFinite(x)).toBe(true);
          expect(t.top).toBeGreaterThan(SHOP_FLOOR + (h - 1) * FLOOR);
        }
      }
    }
  });

  it('stands inside its tiles, WALL_INSET in from the edge, out to the edge only where a block touches', () => {
    const bounds = (j: { w: boolean; e: boolean; n: boolean; s: boolean }) => {
      const g = buildBlockChunk([spec(4, 1, 4, 3)], () => j).body!;
      g.computeBoundingBox();
      return g.boundingBox!;
    };
    const a = bounds(alone());
    // (the chunk is built round its own middle: 4 × 3 tiles, so the footprint's edge is at ±2 and ±1.5; bands stand 0.025 out)
    expect(a.max.x).toBeLessThanOrEqual(2 - WALL_INSET + 0.03);
    expect(a.min.x).toBeGreaterThanOrEqual(-2 + WALL_INSET - 0.03);
    expect(a.max.z).toBeLessThanOrEqual(1.5 - WALL_INSET + 0.03);
    expect(a.min.z).toBeGreaterThanOrEqual(-1.5 + WALL_INSET - 0.03);
    const e = bounds({ ...alone(), e: true, s: true });
    expect(e.max.x).toBeGreaterThan(a.max.x + WALL_INSET - 0.04);
    expect(e.max.z).toBeGreaterThan(a.max.z + WALL_INSET - 0.04);
    expect(e.max.x).toBeLessThanOrEqual(2.03);
    expect(e.min.x).toBeCloseTo(a.min.x, 3);
  });

  it('is the same every time, differs between blocks, and a taller block is taller', () => {
    const a = buildBlockChunk([spec(5)], alone).body!.getAttribute('position').array;
    const b = buildBlockChunk([spec(5)], alone).body!.getAttribute('position').array;
    expect(Array.from(a)).toEqual(Array.from(b));
    const c = buildBlockChunk([spec(5, 0, 4, 3, 99)], alone).body!.getAttribute('position').array;
    expect(Array.from(c)).not.toEqual(Array.from(a));
    expect(buildBlockChunk([spec(8)], alone).top).toBeGreaterThan(buildBlockChunk([spec(3)], alone).top);
  });

  it('puts a parapet and something on every roof of a block big enough, so no roof is bare', () => {
    for (let seed = 0; seed < 40; seed++) {
      const plain = new Facades();
      const top = addBlock(plain, { x0: 0, y0: 0, w: 3, d: 3, h: 3, v: 0, seed }, 0, 0, alone());
      // the walls alone end at SHOP_FLOOR + 2 × FLOOR: the parapet and the clutter stand above it
      expect(top, `seed ${seed}`).toBeGreaterThan(SHOP_FLOOR + 2 * FLOOR + 0.05);
      // (a block of the same size without clutter would be 10 + 10 + bands + parapet: clutter adds boxes)
      expect(plain.triangles).toBeGreaterThan(70);
    }
  });

  // Owner, 2026-12-11: roofs flickered — cornice / box roof / parapet bottoms shared one Y.
  it('keeps cornice, box roof and parapet on separate heights', () => {
    const h = 5;
    const roofY = SHOP_FLOOR + (h - 1) * FLOOR;
    const fx = new Facades();
    addBlock(fx, { x0: 0, y0: 0, w: 4, d: 3, h, v: 0, seed: 7 }, 0, 0, alone());
    const geom = fx.build()!;
    const p = geom.getAttribute('position').array;
    const n = geom.getAttribute('normal').array;
    let corniceTop = -Infinity;
    let deckMin = Infinity;
    for (let i = 0; i < p.length; i += 3) {
      const y = p[i + 1];
      const ny = n[i + 1];
      // upward faces near the roof: below the box roof → cornice; above → deck / clutter lids
      if (ny > 0.9 && y < roofY - ROOF_EPS * 0.2 && y > roofY - 0.08) corniceTop = Math.max(corniceTop, y);
      if (ny > 0.9 && y > roofY + ROOF_EPS * 0.5) deckMin = Math.min(deckMin, y);
    }
    expect(corniceTop).toBeLessThan(roofY - ROOF_EPS * 0.5);
    expect(deckMin).toBeGreaterThan(roofY + ROOF_EPS * 0.5);
  });

  it('keeps the roof clutter on the roof: nothing past the walls, whatever the seed', () => {
    for (let seed = 0; seed < 60; seed++) {
      const fx = new Facades();
      addBlock(fx, { x0: 0, y0: 0, w: 2, d: 2, h: 8, v: 1, seed }, 0, 0, alone());
      const g = fx.build()!;
      g.computeBoundingBox();
      expect(g.boundingBox!.max.x).toBeLessThanOrEqual(1 - WALL_INSET + 0.03);
      expect(g.boundingBox!.min.x).toBeGreaterThanOrEqual(-1 + WALL_INSET - 0.03);
      expect(g.boundingBox!.max.z).toBeLessThanOrEqual(1 - WALL_INSET + 0.03);
      expect(g.boundingBox!.min.z).toBeGreaterThanOrEqual(-1 + WALL_INSET - 0.03);
    }
  });
});
