// The grass, the flowers and the shade on the ground follow what stands NOW (layout.ts standingOf): a lot not bought and a
// corner not grown leave no mark, and what is bought has no grass through its floor.
import { describe, expect, it } from 'vitest';
import { Vector3, type InstancedMesh } from 'three';
import { distanceTo } from '../../../../core/town/colliders';
import { GROW_ALL } from '../../../../core/town/grow';
import { DECORATION_IDS, TOWN_WORLD } from '../../../../data/townWorld';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { HOME_FOR_SALE } from '../../../../data/townHomeSite';
import { projectColliders } from '../../engine/sim';
import { groundOf, pavedTiles } from './coords';
import { makeGroundMap, type GroundMap } from './groundMap';
import { buildGrowth, growth, groundOfStanding } from './growth';
import { standingOf, type Standing } from './layout';
import { makeMaterials } from './materials';
import { seaDepthOf } from './seaDepth';

const W = TOWN_WORLD;
const FULL = { built: W.places.map((p) => p.id), sites: [], decorations: [...DECORATION_IDS], grown: GROW_ALL };
const NEW = { built: ['square', 'cafe', 'friend'], sites: ['shop'], decorations: [], grown: 0 };
const run = (steps: Generator<unknown>) => {
  let n = 0;
  while (!steps.next().done) n++;
  return n;
};
const shadeAt = (g: GroundMap, x: number, z: number, world = W) => {
  const { data, width } = g.texture.image as { data: Uint8Array; width: number };
  const k = width / world.size;
  const i = (Math.floor(z * k) * width + Math.floor(x * k)) * 4;
  return { foot: data[i + 2], crown: data[i + 3] };
};
/** How many bytes of two maps differ. */
const differ = (a: GroundMap, b: GroundMap) => {
  const [p, q] = [a.texture.image.data as Uint8Array, b.texture.image.data as Uint8Array];
  return p.reduce((n, v, i) => n + Number(v !== q[i]), 0);
};
const crownsOf = (st: Standing) => st.trees.filter((t) => t.kind !== 'bush').map((t) => ({ x: t.x, z: t.z }));
const painted = (st: Standing) => {
  const g = makeGroundMap(W, true);
  g.stand([...st.solid, ...st.trunks], crownsOf(st));
  run(g.steps());
  return g;
};

describe('what stands (layout.ts standingOf)', () => {
  it('a new town has fewer trees, walls and lots in use than a full one', () => {
    const a = standingOf(W, NEW);
    const b = standingOf(W, FULL);
    expect(a.solid.length).toBeLessThan(b.solid.length);
    expect(a.trees.length).toBeLessThan(b.trees.length);
    expect(b.trees.filter((t) => t.scale === 1.05)).toHaveLength(W.decorations.blossom.length);
    // every trunk has its tree and every tree its trunk
    for (const s of [a, b]) expect(s.trunks).toHaveLength(s.trees.length);
    // the way to a door is kept clear, on an empty lot there is none
    const door = (id: string) => { const p = W.places.find((q) => q.id === id)!; return `${p.door.x},${p.door.y}`; };
    expect(a.bare.has(door('cinema'))).toBe(false);
    expect(b.bare.has(door('cinema'))).toBe(true);
    expect(a.bare.has(door('cafe'))).toBe(true);
  });

  it('the lot for sale is a lawn in a fence, not a block', () => {
    const st = standingOf(W, { ...FULL, extraDecor: [HOME_FOR_SALE] }, projectColliders([HOME_FOR_SALE]));
    const fence = st.solid.filter((c) => c.what.startsWith('proj:' + HOME_FOR_SALE));
    expect(fence).toHaveLength(4);
    for (const c of fence) expect(c.kind === 'box' && Math.min(c.x1 - c.x0, c.y1 - c.y0)).toBeCloseTo(0.05);
  });
});

describe('grass and flowers (growth.ts)', () => {
  it.each([
    ['a full town', W, standingOf(W, FULL)],
    ['a new town', W, standingOf(W, NEW)],
    ['Westbay', CITY_WORLD, standingOf(CITY_WORLD, { built: CITY_WORLD.places.map((p) => p.id), decorations: [], grown: GROW_ALL })],
  ] as const)('%s: on lawns only, never in a wall, a thing or a trunk', (_name, world, st) => {
    const { clumps, blooms } = growth(world, groundOfStanding(world, st));
    expect(clumps.length).toBeGreaterThan(1000);
    expect(blooms.length).toBeGreaterThan(200);
    const near = groundOfStanding(world, st);
    const shore = seaDepthOf(world).shore;
    const paved = pavedTiles(world);
    expect(paved.size > 0).toBe(world === CITY_WORLD);
    for (const s of [...clumps, ...blooms]) {
      const [x, y] = [Math.floor(s.x), Math.floor(s.z)];
      expect(groundOf(world, x, y)).toBe('grass');
      expect(st.bare.has(`${x},${y}`)).toBe(false);
      for (const c of near.walls.get(y * world.size + x) ?? []) expect(distanceTo(c, s.x, s.z)).toBeGreaterThan(0.1);
      // nor over the water, where the shore cuts a tile, nor on the pavement round Westbay's blocks
      expect(shore.signed(s.x, s.z)).toBeGreaterThan(0.1);
      expect(paved.has(y * world.size + x)).toBe(false);
    }
  });

  it('is thick at the foot of a wall, and round nothing when the wall is not there', () => {
    const none: Standing = { solid: [], trees: [], trunks: [], bare: new Set() };
    const walls: Standing['solid'] = Array.from({ length: 196 }, (_, i) => ({ kind: 'box', x0: (i % 14) * 6 + 0.2, x1: (i % 14) * 6 + 0.8, y0: Math.floor(i / 14) * 6 + 0.2, y1: Math.floor(i / 14) * 6 + 0.8, what: 'box' + i }));
    const atFoot = (st: Standing) => growth(W, groundOfStanding(W, st)).clumps.filter((g) => walls.some((c) => { const d = distanceTo(c, g.x, g.z); return d > 0 && d < 0.36; })).length;
    expect(atFoot({ ...none, solid: walls })).toBeGreaterThan(atFoot(none) * 1.5);
  });

  it('grown again only where something changed, and the same as grown from the start', () => {
    const mats = makeMaterials();
    const flat = () => 0;
    const a = buildGrowth(W, mats, flat);
    a.stand(standingOf(W, NEW));
    expect(a.group.children).toHaveLength(0);
    expect(run(a.steps())).toBeGreaterThan(10);
    const before = new Set(a.group.children);
    // one house bought
    a.stand(standingOf(W, { ...NEW, built: [...NEW.built, 'shop'] }));
    const kept = a.group.children.filter((c) => before.has(c)).length;
    expect(kept).toBeGreaterThan(before.size * 0.7);
    expect(kept).toBeLessThan(before.size);
    a.stand(standingOf(W, FULL));
    const b = buildGrowth(W, mats, flat);
    b.stand(standingOf(W, FULL));
    run(b.steps());
    const sum = (g: typeof a) => g.group.children.map((c) => { const m = c as InstancedMesh; return `${m.count}:${m.instanceMatrix.array[12].toFixed(3)}:${m.instanceMatrix.array[14].toFixed(3)}`; }).sort();
    expect(sum(a)).toEqual(sum(b));
    a.dispose();
    b.dispose();
    mats.dispose();
  });

  it('keeps off a lane as it is painted, its rounded corners too', () => {
    const st = standingOf(W, FULL);
    const map = painted(st);
    const { clumps, blooms } = growth(W, { ...groundOfStanding(W, st), lane: map.laneAt });
    expect(clumps.length).toBeGreaterThan(1000);
    for (const s of [...clumps, ...blooms]) expect(map.laneAt(s.x, s.z)).toBeLessThanOrEqual(0.3);
    map.dispose();
  });

  it('a change between two steps is not lost', () => {
    const mats = makeMaterials();
    const a = buildGrowth(W, mats, () => 0);
    a.stand(standingOf(W, NEW));
    const steps = a.steps();
    for (let i = 0; i < 12; i++) steps.next();
    a.stand(standingOf(W, FULL));
    run(steps);
    const b = buildGrowth(W, mats, () => 0);
    b.stand(standingOf(W, FULL));
    run(b.steps());
    const total = (g: typeof a) => g.group.children.reduce((n, c) => n + (c as InstancedMesh).count, 0);
    expect(total(a)).toBe(total(b));
    a.dispose();
    b.dispose();
    mats.dispose();
  });

  it('a lighter level draws a share of it, and nothing far off', () => {
    const mats = makeMaterials();
    const g = buildGrowth(W, mats, () => 0);
    g.stand(standingOf(W, FULL));
    g.setShare!(0.2);
    run(g.steps());
    for (const c of g.group.children as InstancedMesh[]) expect(c.count).toBe(Math.ceil((c.userData.full as number) * 0.2));
    const shown = () => g.group.children.filter((c) => c.visible).length;
    g.lod!({ x: 6, y: 8, z: 6 }, 20);
    const near = shown();
    expect(near).toBeGreaterThan(0);
    expect(near).toBeLessThan(g.group.children.length);
    g.lod!({ x: 6, y: 8, z: 6 }, 20, false);
    expect(shown()).toBeLessThanOrEqual(near);
    // raised again: every plant is inside the sphere its mesh is culled by
    g.setShare!(1);
    const at = new Vector3();
    for (const c of g.group.children as InstancedMesh[]) {
      expect(c.count).toBe(c.userData.full);
      for (let i = 0; i < c.count; i++) {
        at.fromArray(c.instanceMatrix.array, i * 16 + 12);
        expect(at.distanceTo(c.boundingSphere!.center)).toBeLessThanOrEqual(c.boundingSphere!.radius);
      }
    }
    g.dispose();
    mats.dispose();
  });
});

describe('the shade on the ground (groundMap.ts)', () => {
  it('a house, a tree and a barn that are not there leave none', () => {
    const [young, full] = [painted(standingOf(W, NEW)), painted(standingOf(W, FULL))];
    const cinema = W.places.find((p) => p.id === 'cinema')!;
    const mid = { x: cinema.x + cinema.w / 2, z: cinema.y + cinema.d / 2 };
    expect(shadeAt(full, mid.x, mid.z).foot).toBeGreaterThan(100);
    expect(shadeAt(young, mid.x, mid.z).foot).toBeLessThan(40);
    const have = new Set(standingOf(W, NEW).trees.map((t) => `${t.x},${t.z}`));
    const missing = standingOf(W, FULL).trees.filter((t) => !have.has(`${t.x},${t.z}`) && t.kind !== 'bush' && !standingOf(W, NEW).trees.some((q) => Math.hypot(q.x - t.x, q.z - t.z) < 1.6));
    expect(missing.length).toBeGreaterThan(5);
    for (const t of missing) {
      expect(shadeAt(full, t.x, t.z).crown).toBeGreaterThan(100);
      expect(shadeAt(young, t.x, t.z).crown).toBe(0);
    }
    young.dispose();
    full.dispose();
  });

  it('repainted round what changed, it is the same as painted from the start', () => {
    const a = painted(standingOf(W, NEW));
    const st = standingOf(W, FULL);
    expect(a.stand([...st.solid, ...st.trunks], crownsOf(st))).toBe(true);
    expect(a.stand([...st.solid, ...st.trunks], crownsOf(st))).toBe(false);
    const b = painted(st);
    expect(differ(a, b)).toBe(0);
    a.dispose();
    b.dispose();
  });

  it('what changed between two steps of the first painting is there at the end', () => {
    const [young, st] = [standingOf(W, NEW), standingOf(W, FULL)];
    const a = makeGroundMap(W, true);
    a.stand([...young.solid, ...young.trunks], crownsOf(young));
    const steps = a.steps();
    // (into the shade: past the lanes, and past the detail when no other test has made it)
    const total = run(painted(young).steps()) + 0;
    expect(total).toBe(0);
    let last = 0;
    for (let i = 0; i < 9; i++) if (!steps.next().done) last = i;
    expect(last).toBeGreaterThan(0);
    a.stand([...st.solid, ...st.trunks], crownsOf(st));
    run(steps);
    const b = painted(st);
    expect(differ(a, b)).toBe(0);
    a.dispose();
    b.dispose();
  });
});
