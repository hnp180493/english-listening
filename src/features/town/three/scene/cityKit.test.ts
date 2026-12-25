// The City Kit's buildings on Westbay's blocks (cityKit.ts): the packed data reads back whole, a building stays on its
// ground, its buffers are in step, and without the kit the city builds its own blocks.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { addKitBuilding, KIT_GLASS } from './cityKit';
import { _setCityKit, fetchKit, type KitData } from './cityKitStore';
import { flushPatches } from './flushFaces';
import { buildBlockChunk } from './midrise';
import { Facades } from './towers';

let data: KitData;
beforeAll(async () => {
  data = await fetchKit();
});
afterEach(() => _setCityKit(null));

describe('the City Kit', () => {
  it('stands on its ground, whole and in step, on any lot and height, near and far', () => {
    _setCityKit(data);
    for (const far of [false, true])
      for (const [w, d, h] of [[1.4, 1.4, 2], [2.4, 3.4, 3], [4.4, 2.4, 2], [3.4, 3.4, 8], [4.5, 7.5, 7.4]])
        for (let seed = 0; seed < 12; seed++) {
          const fx = new Facades();
          const top = addKitBuilding(fx, { cx: 5, cz: -3, w, d, h, seed }, far);
          expect(top).toBeGreaterThan(0.5);
          const n = fx.pos.length / 3;
          expect([fx.nrm.length / 3, fx.col.length / 3, fx.fac.length / 4, fx.fu.length / 2]).toEqual([n, n, n, n]);
          let out = 0;
          for (let i = 0; i < n; i++) {
            const [x, y, z] = [fx.pos[i * 3], fx.pos[i * 3 + 1], fx.pos[i * 3 + 2]];
            if (!(Math.abs(x - 5) <= w / 2 + 0.02 && Math.abs(z + 3) <= d / 2 + 0.02 && y > -0.03 && y <= top + 0.03)) out++;
          }
          expect(out, `${w}×${d}×${h} seed ${seed} far ${far}`).toBe(0);
        }
  }, 30000);
  it('has no two faces flush over one another (they would flicker as the camera moves)', () => {
    for (const m of data.KIT_MODELS) {
      _setCityKit({ ...data, KIT_MODELS: [m] });
      const fx = new Facades();
      const far = m.name.startsWith('low-');
      addKitBuilding(fx, { cx: 0, cz: 0, w: m.hi[0] - m.lo[0] + 0.9, d: m.hi[2] - m.lo[2] + 0.9, h: m.hi[1] * 1.4, seed: 3 }, far);
      const g = fx.build()!.toNonIndexed();
      expect(flushPatches(g.getAttribute('position').array), m.name).toEqual([]);
    }
  }, 30000);
  it('has windows that light one by one', () => {
    _setCityKit(data);
    const fx = new Facades();
    addKitBuilding(fx, { cx: 0, cz: 0, w: 3.4, d: 3.4, h: 3.5, seed: 4 });
    const numbers = new Set<number>();
    for (let i = 0; i < fx.fac.length; i += 4) if (fx.fac[i] === KIT_GLASS) numbers.add(fx.fac[i + 1]);
    expect(numbers.size).toBeGreaterThan(5);
  });
  it('its triangles name corners that are there, alone and between the city\'s own boxes', () => {
    _setCityKit(data);
    const fx = new Facades();
    fx.solid(0, 0, 0, 1, 1, 1, '#ffffff');
    addKitBuilding(fx, { cx: 5, cz: 0, w: 3.4, d: 3.4, h: 3, seed: 1 });
    fx.solid(9, 0, 0, 10, 1, 1, '#ffffff');
    addKitBuilding(fx, { cx: 15, cz: 0, w: 2.4, d: 2.4, h: 5, seed: 2 });
    fx.solid(19, 0, 0, 20, 1, 1, '#ffffff');
    const want = fx.triangles;
    const g = fx.build();
    const index = g?.index;
    const n = g?.getAttribute('position').count ?? 0;
    expect(index?.count).toBe(want * 3);
    const used = new Set(index?.array);
    expect(used.size).toBe(n);
    expect(Math.max(...used)).toBe(n - 1);
    // no triangle runs from one thing to the next (they stand tiles apart)
    const x = g!.getAttribute('position');
    let wide = 0;
    for (let i = 0; i < index!.count; i += 3) {
      const q = [0, 1, 2].map((c) => x.getX(index!.getX(i + c)));
      if (Math.max(...q) - Math.min(...q) > 3.5) wide++;
    }
    expect(wide).toBe(0);
  });
  it('without it (not loaded) a block is the city\'s own', () => {
    const b = { x0: 40, y0: 10, w: 4, d: 4, h: 5, v: 0, seed: 3 };
    const open = () => ({ w: false, e: false, n: false, s: false });
    const own = buildBlockChunk([b], open).body;
    expect(own?.index).toBeNull();
    _setCityKit(data);
    expect(buildBlockChunk([b], open).body?.index).not.toBeNull();
  });
  it('a lot is filled to its edge: a house, two, or a yard wall where a walker is stopped', () => {
    _setCityKit(data);
    const bare: string[] = [];
    (CITY_WORLD.scenery ?? []).forEach((s, i) => {
      if (s.kind !== 'block') return;
      const xs = s.tiles.map((q) => q.x);
      const ys = s.tiles.map((q) => q.y);
      const w = Math.max(...xs) - Math.min(...xs) + 1 - 0.64;
      const d = Math.max(...ys) - Math.min(...ys) + 1 - 0.64;
      const fx = new Facades();
      if (!addKitBuilding(fx, { cx: 0, cz: 0, w, d, h: 0.8 + ((s.h ?? 3) - 1) * 0.62, seed: i })) return;
      let [x0, x1, z0, z1] = [9, -9, 9, -9];
      for (let v = 0; v < fx.pos.length; v += 3) {
        x0 = Math.min(x0, fx.pos[v]);
        x1 = Math.max(x1, fx.pos[v]);
        z0 = Math.min(z0, fx.pos[v + 2]);
        z1 = Math.max(z1, fx.pos[v + 2]);
      }
      const gap = Math.max(w / 2 + x0, w / 2 - x1, d / 2 + z0, d / 2 - z1);
      if (gap > 0.3) bare.push(`${xs[0]},${ys[0]} ${gap.toFixed(2)}`);
    });
    expect(bare).toEqual([]);
  }, 30000);
  it('costs the whole city a bounded number of triangles, and nearly every plain block is one of the kit\'s', () => {
    _setCityKit(data);
    let triangles = 0;
    let n = 0;
    let kit = 0;
    (CITY_WORLD.scenery ?? []).forEach((s, i) => {
      if (s.kind !== 'block' || (s.h ?? 3) >= 10) return;
      const x0 = Math.min(...s.tiles.map((q) => q.x));
      const y0 = Math.min(...s.tiles.map((q) => q.y));
      const w = Math.max(...s.tiles.map((q) => q.x)) - x0 + 1;
      const d = Math.max(...s.tiles.map((q) => q.y)) - y0 + 1;
      const g = buildBlockChunk([{ x0, y0, w, d, h: s.h ?? 3, v: s.v ?? 0, seed: i }], () => ({ w: false, e: false, n: false, s: false })).body;
      n++;
      if (g?.index) kit++;
      triangles += (g?.index ?? g?.getAttribute('position') ?? { count: 0 }).count / 3;
    });
    expect(kit).toBeGreaterThan(n * 0.95);
    expect(triangles).toBeLessThan(480000);
  }, 30000);
});
