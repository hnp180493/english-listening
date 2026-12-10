// Westbay's towers build without a browser: finite numbers, buffers of one length, a sane number of triangles, the same
// every time, and every silhouette stays inside the tiles it stands on.

import { describe, expect, it } from 'vitest';
import { buildTowerChunk, FLOOR, TOWER_MIN, type TowerSpec } from './towers';
import { SHAPES } from './towerShapes';

const spec = (silhouette: number, look: number, h: number, w = 4, d = 4, seed = 3): TowerSpec => ({ x0: 10, y0: 20, w, d, h, v: look + 4 * silhouette, seed });

describe('towers', () => {
  it('builds every silhouette in every look: finite, buffers in step, a modest triangle count', () => {
    for (let s = 0; s < SHAPES; s++) {
      for (let look = 0; look < 4; look++) {
        for (const h of [TOWER_MIN, 14, 22, 34]) {
          const t = buildTowerChunk([spec(s, look, h, 3 + (look % 3), 3 + ((look + 1) % 3), s + look)]);
          const g = t.body!;
          expect(g).not.toBeNull();
          const n = g.getAttribute('position').count;
          expect(g.getAttribute('normal').count).toBe(n);
          expect(g.getAttribute('color').count).toBe(n);
          expect(g.getAttribute('aFacade').count).toBe(n);
          expect(g.getAttribute('aFaceU').count).toBe(n);
          expect(n % 3).toBe(0);
          expect(n / 3).toBeLessThan(2500);
          for (const a of ['position', 'normal', 'aFacade', 'aFaceU'] as const) for (const x of g.getAttribute(a).array) expect(Number.isFinite(x)).toBe(true);
          expect(t.top).toBeGreaterThan(h * FLOOR * 0.9);
        }
      }
    }
  }, 60000);

  it('keeps the tall silhouettes inside the footprint of their tiles', () => {
    for (let s = 1; s < SHAPES; s++) {
      const t = buildTowerChunk([spec(s, s % 4, 26, 5, 5, s)]);
      const g = t.body!;
      g.computeBoundingBox();
      const b = g.boundingBox!;
      // (the chunk is built round its own middle)
      expect(b.max.x).toBeLessThanOrEqual(2.6);
      expect(b.min.x).toBeGreaterThanOrEqual(-2.6);
      expect(b.max.z).toBeLessThanOrEqual(2.6);
      expect(b.min.z).toBeGreaterThanOrEqual(-2.6);
    }
  });

  it('is the same every time, and a tall one is taller than a short one', () => {
    const a = buildTowerChunk([spec(2, 1, 26)]).body!.getAttribute('position').array;
    const b = buildTowerChunk([spec(2, 1, 26)]).body!.getAttribute('position').array;
    expect(Array.from(a)).toEqual(Array.from(b));
    expect(buildTowerChunk([spec(3, 0, 34)]).top).toBeGreaterThan(buildTowerChunk([spec(3, 0, 16)]).top);
  });

  it('draws the plain box for a low tower whatever its silhouette says', () => {
    const plain = buildTowerChunk([spec(0, 1, 12)]).body!.getAttribute('position').count;
    const asked = buildTowerChunk([spec(4, 1, 12)]).body!.getAttribute('position').count;
    expect(asked).toBe(plain);
  });
});
