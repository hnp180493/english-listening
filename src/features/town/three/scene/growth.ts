// The grass and the flowers of the 3D town: clumps where a gardener would leave them (along the lanes, round trunks, at
// the foot of walls and fences) and in meadows, flowers in beds; the lawns between stay calm. A clump's colour is the
// ground's own at its root and lighter at the tips.
//
// It grows round WHAT STANDS NOW (layout.ts standingOf: the same list as the shade on the ground): a lot not bought, a
// tree or a barn of a corner not grown yet has no ring of grass round nothing, and a house bought never has grass
// through its floor. `stand` grows again only the cells of the map something came to or went from.

import { Color, Group, InstancedMesh, Object3D } from 'three';
import type { Collider, TownWorld } from '../../../../data/townWorld';
import { boundsOfCollider, distanceTo } from '../../../../core/town/colliders';
import { groundOf, hash2, valueNoise } from './coords';
import { blossomGeometry, clump } from './foliage';
import type { Standing } from './layout';
import type { Materials } from './materials';
import { CELL, isFarOff, type Lift, type Nature } from './nature';
import { seaDepthOf } from './seaDepth';
import { lawnAt } from './terrain';

const h1 = (i: number, s: number) => hash2(i, s, 733);

export interface Clump {
  x: number;
  z: number;
  s: number;
  tall: number;
  rot: number;
  k: number;
}
export interface Bloom {
  x: number;
  z: number;
  s: number;
  rot: number;
  c: Color;
  /** The same for a whole bed: with fewer flowers drawn, whole beds go. */
  k: number;
}

/** Two or three colours that go together, a bed each. */
const BEDS = [
  ['#ffffff', '#ffe9a8'],
  ['#f7a8bd', '#fff0f4'],
  ['#ffc95e', '#fff3d2'],
  ['#c7b2ee', '#f1e9ff'],
  ['#ff9f7a', '#ffe0cf'],
];

/** What stands, by the tile, ready to ask for one point's neighbours. */
export interface Ground {
  walls: Map<number, Collider[]>;
  trunks: Map<number, { x: number; z: number }[]>;
  bare: ReadonlySet<string>;
  /** How much of a lane is painted at a point (groundMap.ts laneAt): a lane's rounded edge is not its tiles'. */
  lane?: (x: number, z: number) => number;
}

/** Nothing nearer than this to a wall, a planter or a post, and nothing on it: a clump is about this wide. */
const CLEAR = 0.11;
/** No grass where a lane is painted more than this (its worn edge starts here), and flowers a little further off. */
const LANE_GRASS = 0.3;
const LANE_BLOOM = 0.18;
/** Nor nearer than this to the water: the shore is rounded, so part of a tile beside it is not land. */
const SHORE = 0.12;
/** Grass stands thick this near a wall, and round a trunk. */
const BY_WALL = 0.36;
const BY_TRUNK = 0.5;

export function groundOfStanding(world: TownWorld, st: Standing): Ground {
  const S = world.size;
  const put = <T,>(m: Map<number, T[]>, x0: number, y0: number, x1: number, y1: number, t: T) => {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.floor(y1)); y++)
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.floor(x1)); x++) {
        const list = m.get(y * S + x);
        if (list) list.push(t);
        else m.set(y * S + x, [t]);
      }
  };
  const walls = new Map<number, Collider[]>();
  for (const c of st.solid) {
    const b = boundsOfCollider(c);
    put(walls, b.x0 - BY_WALL, b.y0 - BY_WALL, b.x1 + BY_WALL, b.y1 + BY_WALL, c);
  }
  const trunks = new Map<number, { x: number; z: number }[]>();
  for (const t of st.trees) put(trunks, t.x - BY_TRUNK, t.z - BY_TRUNK, t.x + BY_TRUNK, t.z + BY_TRUNK, t);
  return { walls, trunks, bare: st.bare };
}

/** Where the grass and the flowers grow on the tiles x0 … x1, y0 … y1 (not counting the last; pure). */
export function growth(world: TownWorld, g: Ground, x0 = 0, y0 = 0, x1 = world.size, y1 = world.size): { clumps: Clump[]; blooms: Bloom[] } {
  const S = world.size;
  const P = world.plaza;
  const round = world.roads !== 'asphalt';
  const clumps: Clump[] = [];
  const blooms: Bloom[] = [];
  const lawn = (x: number, y: number) => groundOf(world, x, y) === 'grass' && !g.bare.has(`${x},${y}`);
  /** How near the nearest thing standing is (9: none near). */
  const toWall = (px: number, pz: number): number => {
    let d = 9;
    for (const c of g.walls.get(Math.floor(pz) * S + Math.floor(px)) ?? []) d = Math.min(d, distanceTo(c, px, pz));
    return d;
  };
  const toTrunk = (px: number, pz: number): number => {
    let d = 9;
    for (const t of g.trunks.get(Math.floor(pz) * S + Math.floor(px)) ?? []) d = Math.min(d, Math.hypot(px - t.x, pz - t.z));
    return d;
  };
  const shore = seaDepthOf(world).shore;
  const onSquare = (px: number, pz: number) => round && Math.hypot(px - P.x, pz - P.y) < P.r + 0.33;
  for (let y = Math.max(0, y0); y < Math.min(S, y1); y++) {
    for (let x = Math.max(0, x0); x < Math.min(S, x1); x++) {
      if (!lawn(x, y)) continue;
      const wet = shore.near(x, y);
      const lanes: { dx: number; dy: number }[] = [];
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const what = groundOf(world, x + dx, y + dy);
          if (what === 'path' || what === 'plaza') lanes.push({ dx, dy });
        }
      const N = 4;
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const id = (y * S + x) * 16 + j * N + i;
          // (never thicker than this anywhere: most of a lawn is left without working out why)
          const roll = h1(id, 23);
          if (roll >= 0.85) continue;
          const px = x + (i + 0.15 + h1(id, 21) * 0.7) / N;
          const pz = y + (j + 0.15 + h1(id, 22) * 0.7) / N;
          if (onSquare(px, pz)) continue;
          let lane = 9;
          for (const b of lanes) lane = Math.min(lane, Math.hypot(Math.max(0, x + b.dx - px, px - (x + b.dx + 1)), Math.max(0, y + b.dy - pz, pz - (y + b.dy + 1))));
          if (lane < 0.16 || (g.lane && g.lane(px, pz) > LANE_GRASS)) continue;
          if (wet && shore.signed(px, pz) < SHORE) continue;
          const wall = toWall(px, pz);
          const trunk = toTrunk(px, pz);
          if (wall < CLEAR || trunk < 0.13) continue;
          const wild = valueNoise(px * 0.21, pz * 0.21, 5) * 0.7 + valueNoise(px * 0.8, pz * 0.8, 6) * 0.3;
          let want = 0.03;
          let tall = 0.75;
          if (wild > 0.56) {
            want = Math.min(0.85, (wild - 0.56) * 7);
            tall = 0.9 + (wild - 0.56) * 2.2;
          }
          if (lane < 0.5) want = Math.max(want, 0.3 * (0.4 + wild));
          // (short at the foot of things: tall blades hid a planter's rim and a barn's stone foot)
          if (wall < BY_WALL) {
            want = Math.max(want, 0.62);
            tall = Math.min(tall, 0.8);
          }
          if (trunk < BY_TRUNK) want = Math.max(want, 0.66);
          if (roll < want) clumps.push({ x: px, z: pz, s: 0.8 + h1(id, 24) * 0.5, tall: tall * (0.75 + h1(id, 25) * 0.5), rot: h1(id, 26) * 6.283, k: h1(id, 27) });
        }
      }
      // a bed of flowers: by a wall, a lane or a trunk, or out in a meadow; never dotted over the lawn one by one
      const t = y * S + x;
      const chance = g.walls.has(t) ? 0.17 : lanes.length ? 0.1 : g.trunks.has(t) ? 0.07 : valueNoise((x + 0.5) * 0.21, (y + 0.5) * 0.21, 5) > 0.6 ? 0.2 : 0.012;
      if (h1(t, 31) >= chance) continue;
      const bed = BEDS[Math.floor(valueNoise(x * 0.12, y * 0.12, 8) * 4.99 + h1(t, 32) * 1.2) % BEDS.length];
      const cx = x + 0.3 + h1(t, 33) * 0.4;
      const cz = y + 0.3 + h1(t, 34) * 0.4;
      const count = 7 + Math.floor(h1(t, 35) * 8);
      for (let i = 0; i < count; i++) {
        const a = i * 2.4;
        const r = 0.05 + 0.24 * Math.sqrt(i / count);
        const bx = cx + Math.cos(a) * r * 1.15;
        const bz = cz + Math.sin(a) * r * 0.8;
        if (!lawn(Math.floor(bx), Math.floor(bz)) || onSquare(bx, bz) || toWall(bx, bz) < CLEAR || toTrunk(bx, bz) < 0.15 || (g.lane && g.lane(bx, bz) > LANE_BLOOM) || (wet && shore.signed(bx, bz) < SHORE)) continue;
        blooms.push({ x: bx, z: bz, s: 1 + h1(t * 16 + i, 36) * 0.4, rot: a, c: new Color(bed[h1(t * 16 + i, 37) < 0.72 ? 0 : 1]), k: h1(t, 38) });
        if (i % 2 === 0) clumps.push({ x: bx, z: bz, s: 0.8, tall: 0.62, rot: a, k: 0.4 });
      }
    }
  }
  return { clumps, blooms };
}

const o = new Object3D();

export interface Growth extends Nature {
  /** What stands now (layout.ts standingOf): the cells of the map it changed grow again. */
  stand: (st: Standing) => void;
  /** Grow the whole map, a cell a step (behind the loading card: world3d.ts backdropSteps). Nothing grows before it. */
  steps: () => Generator<void, void, void>;
}

/** The grass clumps and flower beds, one instanced mesh of each to a cell of the map. */
export function buildGrowth(world: TownWorld, mats: Materials, lift: Lift, lane?: Ground['lane']): Growth {
  const group = new Group();
  group.name = 'tufts';
  const blade = clump(7, 0.19, 0.1);
  const bloom = blossomGeometry();
  const lawn = lawnAt(world);
  const across = Math.ceil(world.size / CELL);
  let ground: Ground = { walls: new Map(), trunks: new Map(), bare: new Set() };
  /** What stands in and round each cell now, what it was grown for (null: not yet), and its meshes. */
  let marks: string[] = Array.from({ length: across * across }, () => '');
  const grownFor: (string | null)[] = marks.map(() => null);
  const cells: InstancedMesh[][] = marks.map(() => []);
  let grown = false;
  let share = 1;
  /** Where the camera is (written over each frame), and how far off grass is drawn (null: not told yet, all of it). */
  const eye = { x: 0, y: 0, z: 0 };
  let reach: number | null = null;
  const see = (c: InstancedMesh) => {
    if (reach !== null) c.visible = !isFarOff(eye, c.boundingSphere!, reach, !c.visible);
  };
  const add = (into: InstancedMesh[], geo: typeof blade, n: number, set: (i: number) => Color): void => {
    if (n === 0) return;
    const inst = new InstancedMesh(geo, mats.grass, n);
    for (let i = 0; i < n; i++) {
      const c = set(i);
      o.updateMatrix();
      inst.setMatrixAt(i, o.matrix);
      inst.setColorAt(i, c);
    }
    inst.userData.full = n;
    inst.receiveShadow = true;
    // (round all of them, before any is left out: "Đồ họa" may be raised later)
    inst.computeBoundingSphere();
    inst.count = Math.ceil(n * share);
    see(inst);
    group.add(inst);
    into.push(inst);
  };
  const grow = (cell: number): void => {
    for (const m of cells[cell]) {
      group.remove(m);
      m.dispose();
    }
    cells[cell] = [];
    grownFor[cell] = marks[cell];
    const cx = (cell % across) * CELL;
    const cy = Math.floor(cell / across) * CELL;
    const { clumps, blooms } = growth(world, ground, cx, cy, cx + CELL, cy + CELL);
    // (in the order of their own random numbers: with fewer drawn, a scatter of them goes, not one corner)
    clumps.sort((a, b) => a.k - b.k);
    blooms.sort((a, b) => a.k - b.k);
    const c = new Color();
    add(cells[cell], blade, clumps.length, (i) => {
      const g = clumps[i];
      o.position.set(g.x, lift(g.x, g.z) - 0.004, g.z);
      o.rotation.set(0, g.rot, 0);
      o.scale.set(g.s, g.s * g.tall, g.s);
      return lawn(g.x, g.z, c, lift(g.x, g.z)).multiplyScalar(0.9 + g.k * 0.2);
    });
    add(cells[cell], bloom, blooms.length, (i) => {
      const b = blooms[i];
      o.position.set(b.x, lift(b.x, b.z), b.z);
      o.rotation.set((h1(i, 41) - 0.5) * 0.5, b.rot, (h1(i, 42) - 0.5) * 0.5);
      o.scale.setScalar(b.s);
      return b.c;
    });
  };
  return {
    group,
    stand: (st) => {
      ground = { ...groundOfStanding(world, st), lane };
      const next: string[] = marks.map(() => '');
      const mark = (x0: number, y0: number, x1: number, y1: number, what: string) => {
        for (let j = Math.max(0, Math.floor((y0 - 1) / CELL)); j <= Math.min(across - 1, Math.floor((y1 + 1) / CELL)); j++)
          for (let i = Math.max(0, Math.floor((x0 - 1) / CELL)); i <= Math.min(across - 1, Math.floor((x1 + 1) / CELL)); i++) next[j * across + i] += what + ';';
      };
      for (const c of st.solid) {
        const b = boundsOfCollider(c);
        mark(b.x0, b.y0, b.x1, b.y1, `${b.x0},${b.y0},${b.x1},${b.y1}`);
      }
      for (const t of st.trees) mark(t.x, t.z, t.x, t.z, `t${t.x},${t.z}`);
      for (const b of st.bare) {
        const [x, y] = b.split(',').map(Number);
        mark(x, y, x, y, 'b' + b);
      }
      marks = next;
      if (grown) next.forEach((m, i) => m !== grownFor[i] && grow(i));
    },
    steps: function* () {
      // (from the start each time: a cell grown already may have changed between two steps)
      for (let i = 0; (i = marks.findIndex((m, k) => m !== grownFor[k])) >= 0; ) {
        grow(i);
        yield;
      }
      grown = true;
    },
    // (at the lighter levels the grass stops nearer: a blade is a pixel there)
    lod: (cam, far, leafy = true) => {
      eye.x = cam.x;
      eye.y = cam.y;
      eye.z = cam.z;
      reach = leafy ? far : far * 0.5;
      for (const list of cells) for (const c of list) see(c);
    },
    setShare: (k) => {
      share = Math.max(0, Math.min(1, k));
      for (const list of cells) for (const c of list) c.count = Math.ceil((c.userData.full as number) * share);
    },
    dispose: () => {
      blade.dispose();
      bloom.dispose();
      for (const list of cells) for (const c of list) c.dispose();
    },
  };
}
