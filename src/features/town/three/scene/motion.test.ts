import { Matrix4, type BufferGeometry, type Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { buildBackdrop } from './backdrop';
import { makeMaterials } from './materials';
import { Merge, shapes } from './merge';
import { MOVE_LOOP, MOVE_PUFF, MOVE_SHUTTLE, MOVE_VERTEX, moveAttr, movedAt, puffScale } from './motion';
import { buildRailway, PUFF_PERIOD, RAIL_PORTAL, RAIL_RUN, RAIL_SHED_FROM, RAIL_SHED_TO, TRAIN_LENGTH, TRAIN_PERIOD } from './rail';
import { buildSeaLandmarks, CRANE_PERIODS } from './seaLandmarks';

type V3 = [number, number, number];
type V4 = [number, number, number, number];

/** Every vertex's place, normal and aMove (only the moving ones). */
function movers(g: BufferGeometry) {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const a = g.getAttribute('aMove');
  const out: { p: V3; n: V3; a: V4 }[] = [];
  if (!a) return out;
  for (let i = 0; i < p.count; i++) {
    if (a.getX(i) < 0.5) continue;
    out.push({ p: [p.getX(i), p.getY(i), p.getZ(i)], n: [n.getX(i), n.getY(i), n.getZ(i)], a: [a.getX(i), a.getY(i), a.getZ(i), a.getW(i)] });
  }
  return out;
}

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('things that move in the vertex shader (motion.ts)', () => {
  it('packs each kind into aMove: kind and phase in x', () => {
    const s = moveAttr({ kind: 'shuttle', dx: 1, dz: 0.5, period: 40, phase: 0.25 });
    expect(Math.floor(s[0])).toBe(MOVE_SHUTTLE);
    expect(s[0] - 1).toBeCloseTo(0.25);
    expect(s[3]).toBeCloseTo((Math.PI * 2) / 40);
    const l = moveAttr({ kind: 'loop', dx: -1, dz: 0, length: 20, period: 50, phase: 1 });
    expect(Math.floor(l[0])).toBe(MOVE_LOOP);
    expect(l[1]).toBeCloseTo(-0.4);
    expect(l[3]).toBe(20);
    const p = moveAttr({ kind: 'puff', rise: 2, r: 0.3, period: 10 });
    expect(Math.floor(p[0])).toBe(MOVE_PUFF);
    expect(p[2]).toBeCloseTo(0.1);
  });

  it('moves every kind smoothly from one frame to the next (no jumps, no flicker), and slowly', () => {
    const kinds: V4[] = [
      moveAttr({ kind: 'shuttle', dx: 0.9, dz: 1.2, period: 46, phase: 0.4 }),
      moveAttr({ kind: 'puff', rise: 2.4, r: 0.32, period: 11, phase: 0.3 }),
    ];
    for (const a of kinds) {
      let last = movedAt([0, 0, 0], [0, 1, 0], a, 0);
      for (let t = 1 / 60; t < 120; t += 1 / 60) {
        const now = movedAt([0, 0, 0], [0, 1, 0], a, t);
        // a puff starting again is checked below (it is a speck when it does)
        const wraps = Math.floor(a[0]) === MOVE_PUFF && Math.floor(t * a[2] + a[0] - 3) !== Math.floor((t - 1 / 60) * a[2] + a[0] - 3);
        // a fiftieth of a tile at most in a frame
        if (!wraps) expect(dist(now, last)).toBeLessThan(0.02);
        last = now;
      }
    }
  });

  it('holds everything still under reduced motion', () => {
    const a = moveAttr({ kind: 'shuttle', dx: 0.9, dz: 0, period: 46, phase: 0.3 });
    expect(movedAt([1, 2, 3], [0, 1, 0], a, 0, true)).toEqual(movedAt([1, 2, 3], [0, 1, 0], a, 99, true));
    expect(MOVE_VERTEX).toContain('step(0.5, uSway)');
    // nothing random a frame
    expect(MOVE_VERTEX).not.toMatch(/fract\(sin|hash|random/);
  });

  it('grows a puff out of nothing and shrinks it back to nothing, so it never pops', () => {
    expect(puffScale(0)).toBeCloseTo(0);
    expect(puffScale(1)).toBeCloseTo(0);
    expect(puffScale(0.6)).toBeGreaterThan(0.9);
    // a puff's vertex at the wrap: back at the chimney's mouth, shrunk to its middle
    const a = moveAttr({ kind: 'puff', rise: 2.4, r: 0.32, period: 10 });
    const before = movedAt([0, 0.32, 0], [0, 1, 0], a, 9.999);
    const after = movedAt([0, 0.32, 0], [0, 1, 0], a, 10.001);
    // the top of the sphere just before the wrap is high up but shrunk almost to the puff's middle; just after it is at
    // the chimney, as small: two specks, never a whole puff jumping
    expect(before[1] - 2.4).toBeLessThan(0.05);
    expect(after[1]).toBeLessThan(0.05);
  });

  it('turns a piece\'s motion by where it is placed (Merge base)', () => {
    const m = new Merge();
    m.base = new Matrix4().makeRotationY(Math.PI / 2).scale({ x: 2, y: 2, z: 2 } as never);
    m.move({ kind: 'loop', dx: 1, dz: 0, length: 5, period: 10 });
    m.add(shapes.box(1, 1, 1), '#ffffff', { x: 0, y: 0, z: 0 });
    m.move(null);
    m.add(shapes.box(1, 1, 1), '#ffffff', { x: 3, y: 0, z: 0 });
    const g = m.build()!;
    const a = g.getAttribute('aMove');
    // +x turned a quarter about y is -z in the world; twice as long
    expect(a.getY(0)).toBeCloseTo(0, 5);
    expect(a.getZ(0)).toBeCloseTo(-1, 5);
    expect(a.getW(0)).toBeCloseTo(10);
    // the piece added after move(null) is still
    expect(a.getX(a.count - 1)).toBe(0);
  });
});

describe('the cranes at work (seaLandmarks.ts)', () => {
  it('roll slowly along the quay, each at its own pace', () => {
    const v = movers(buildSeaLandmarks(96)!);
    expect(v.length).toBeGreaterThan(100);
    const periods = new Set(v.map((x) => Math.round((Math.PI * 2) / x.a[3])));
    for (const p of CRANE_PERIODS) expect(periods.has(p)).toBe(true);
    for (const p of periods) expect(p).toBeGreaterThan(30);
    for (const x of v) expect(Math.floor(x.a[0])).toBe(MOVE_SHUTTLE);
  });
});

describe('the railway out of Westbay (rail.ts)', () => {
  const flat = () => 0.04;
  const g = buildRailway(48, flat)!;
  const v = movers(g);

  it('builds finite geometry west of the island, out to the tunnel', () => {
    const p = g.getAttribute('position');
    for (const x of p.array) expect(Number.isFinite(x)).toBe(true);
    g.computeBoundingBox();
    expect(g.boundingBox!.max.x).toBeLessThan(-RAIL_SHED_FROM + 1);
    expect(g.boundingBox!.min.x).toBeGreaterThan(-RAIL_PORTAL - TRAIN_LENGTH - 3);
    expect(p.count).toBeLessThan(30000);
  });

  it('sends each train round only while it is wholly inside its shed or its tunnel', () => {
    const trains = v.filter((x) => Math.floor(x.a[0]) === MOVE_LOOP);
    expect(trains.length).toBeGreaterThan(100);
    for (const dir of [-1, 1]) {
      const one = trains.filter((x) => Math.sign(x.a[1]) === dir);
      expect(one.length).toBeGreaterThan(50);
      expect(one[0].a[3]).toBeCloseTo(RAIL_RUN);
      expect((RAIL_RUN / Math.hypot(one[0].a[1], one[0].a[2]))).toBeCloseTo(TRAIN_PERIOD);
      // at the start of a run and at its end, every vertex of the train is out of sight
      const xsAt = (t: number) => one.map((x) => movedAt(x.p, x.n, x.a, t)[0]);
      const phase = one[0].a[0] - 2;
      const t0 = (1 - phase) * TRAIN_PERIOD; // where the run wraps
      for (const t of [t0 - 0.01, t0 + 0.01]) {
        const xs = xsAt(t);
        const inShed = xs.every((x) => x < -RAIL_SHED_FROM + 0.01 && x > -RAIL_SHED_TO - 0.01);
        const inTunnel = xs.every((x) => x < -RAIL_PORTAL);
        expect(inShed || inTunnel).toBe(true);
      }
      // and halfway it is out on the line, in view
      const mid = xsAt(t0 + TRAIN_PERIOD / 2);
      expect(mid.some((x) => x > -RAIL_PORTAL && x < -RAIL_SHED_TO)).toBe(true);
    }
  });

  it('smokes from the works slowly, puff after puff', () => {
    const puffs = v.filter((x) => Math.floor(x.a[0]) === MOVE_PUFF);
    expect(puffs.length).toBeGreaterThan(80);
    for (const x of puffs) expect(1 / x.a[2]).toBeCloseTo(PUFF_PERIOD);
    expect(new Set(puffs.map((x) => x.a[0].toFixed(3))).size).toBeGreaterThanOrEqual(8);
  });
});

describe('the railway in the backdrop', () => {
  const meshes = (w: typeof TOWN_WORLD) => {
    const out: Mesh[] = [];
    buildBackdrop(w, makeMaterials()).group.traverse((o) => (o as Mesh).isMesh && out.push(o as Mesh));
    return out;
  };
  it('rides in Westbay\'s tree mesh, no draw call of its own; the town has none', () => {
    const city = meshes(CITY_WORLD);
    const withMove = city.filter((m) => movers(m.geometry).some((x) => Math.floor(x.a[0]) === MOVE_LOOP));
    expect(withMove.length).toBe(1);
    // the pines' own (still) vertices are in that same mesh
    const a = withMove[0].geometry.getAttribute('aMove');
    let still = 0;
    for (let i = 0; i < a.count; i++) if (a.getX(i) < 0.5) still++;
    expect(still).toBeGreaterThan(10000);
    const town = meshes(TOWN_WORLD);
    expect(town.some((m) => movers(m.geometry).some((x) => Math.floor(x.a[0]) === MOVE_LOOP))).toBe(false);
  });
});
