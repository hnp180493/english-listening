// Westbay's low and mid-rise blocks build without a browser: finite numbers, buffers of one length, few triangles, the
// same every time, inside their tiles, walls out to the edge only where another block touches, and a roof with things on it.

import { describe, expect, it } from 'vitest';
import { addBlock, buildBlockChunk, ROOF_EPS, SHOP_FLOOR, WALL_INSET, type BlockSpec } from './midrise';
import { Facades, FLOOR } from './towers';

const spec = (h: number, v = 0, w = 4, d = 3, seed = 5): BlockSpec => ({ x0: 10, y0: 20, w, d, h, v, seed });
const alone = () => ({ w: false, e: false, n: false, s: false });

describe('mid-rise blocks', () => {
  it('builds every look at every height: finite, buffers in step, a modest triangle count', { timeout: 15000 }, () => {
    for (let v = 0; v < 4; v++) {
      for (const h of [2, 3, 5, 9]) {
        for (const [w, d] of [[1, 1], [2, 2], [4, 3], [5, 4]]) {
          const t = buildBlockChunk([spec(h, v, w, d, v + h)], alone);
          const g = t.body!;
          const n = g.getAttribute('position').count;
          for (const a of ['normal', 'color', 'aFacade', 'aFaceU'] as const) expect(g.getAttribute(a).count, a).toBe(n);
          expect(n % 3).toBe(0);
          expect(n / 3, `${w}x${d} h${h}`).toBeLessThan(520);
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
    // (chunk middle: 4 × 3; shop awning / belts stick a little past the wall)
    expect(a.max.x).toBeLessThanOrEqual(2 - WALL_INSET + 0.1);
    expect(a.min.x).toBeGreaterThanOrEqual(-2 + WALL_INSET - 0.1);
    expect(a.max.z).toBeLessThanOrEqual(1.5 - WALL_INSET + 0.1);
    expect(a.min.z).toBeGreaterThanOrEqual(-1.5 + WALL_INSET - 0.1);
    const e = bounds({ ...alone(), e: true, s: true });
    // joined face reaches the tile edge; alone keeps WALL_INSET (+ awning on open sides)
    expect(e.max.x).toBeGreaterThan(a.max.x);
    expect(e.max.z).toBeGreaterThan(a.max.z);
    expect(e.max.x).toBeLessThanOrEqual(2.12);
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
      expect(g.boundingBox!.max.x).toBeLessThanOrEqual(1 - WALL_INSET + 0.1);
      expect(g.boundingBox!.min.x).toBeGreaterThanOrEqual(-1 + WALL_INSET - 0.1);
      expect(g.boundingBox!.max.z).toBeLessThanOrEqual(1 - WALL_INSET + 0.1);
      expect(g.boundingBox!.min.z).toBeGreaterThanOrEqual(-1 + WALL_INSET - 0.1);
    }
  });
});

describe('no two faces of a block in one plane (owner 2026-12-12, "mép nhà nó vẫn giật")', () => {
  it('nothing lies flush on a windowed wall: the pilasters stand proud of it', () => {
    const fx = new Facades();
    addBlock(fx, { x0: 0, y0: 0, w: 4, d: 3, h: 6, v: 2, seed: 11 }, 0, 0, { w: false, e: false, n: false, s: false });
    // the planes of the windowed walls (facade triangles, vertical): normal axis + its coordinate
    const planes = new Map<string, [number, number][]>();
    const tris = fx.pos.length / 9;
    const vert = (t: number) => Math.abs(fx.nrm[t * 9 + 1]) < 0.5;
    const plane = (t: number) => {
      const ax = Math.abs(fx.nrm[t * 9]) > 0.5 ? 0 : 2;
      return `${ax}:${Math.sign(ax === 0 ? fx.nrm[t * 9] : fx.nrm[t * 9 + 2])}:${fx.pos[t * 9 + ax].toFixed(4)}`;
    };
    const ys = (t: number): [number, number] => {
      const y = [fx.pos[t * 9 + 1], fx.pos[t * 9 + 4], fx.pos[t * 9 + 7]];
      return [Math.min(...y), Math.max(...y)];
    };
    for (let t = 0; t < tris; t++) if (vert(t) && fx.fac[t * 12] > 0) planes.set(plane(t), [...(planes.get(plane(t)) ?? []), ys(t)]);
    expect(planes.size).toBeGreaterThan(0);
    for (let t = 0; t < tris; t++) {
      if (!vert(t) || fx.fac[t * 12] !== 0) continue;
      const [lo, hi] = ys(t);
      const walls = planes.get(plane(t)) ?? [];
      expect(walls.some(([a, b]) => lo < b - 1e-4 && hi > a + 1e-4), `a plain face in ${plane(t)} at ${lo.toFixed(2)}…${hi.toFixed(2)}`).toBe(false);
    }
  });
});
