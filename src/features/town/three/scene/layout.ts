// What stands where in the 3D town, worked out from the world (data/townWorld.ts) and the stage state, without any
// three.js: which lots are built, construction sites or nature, the trees, what stands on the ground now (the shade and
// the grass follow it), the lamps that light the night, the fireflies. Pure and tested; the scene builders only turn it into meshes.

import { lotNature, lotOf, treesOf, walkWorld } from '../../../../core/town/colliders';
import type { Collider, DecorationId, PlaceId, Tile, TownWorld, WorldPlace } from '../../../../data/townWorld';
import { HOME_FOR_SALE } from '../../../../data/townHomeSite';
import { lampLookAt, type LampLook } from '../../../../data/townFurniture';
import type { StageState } from '../../engine/sim';
import { avenueSpots } from '../../../../core/town/avenueSpots';
import { furnitureStepsOf, GROW_ALL, propStepsOf, treeStep } from '../../../../core/town/grow';
import { hash2, middleOf, pavedTiles } from './coords';

export type LotState = 'built' | 'site' | 'nature';

/** A place's lot: built, a construction site on offer (`sites`, all empty lots when left out), or plain nature. */
export function lotState(id: string, state: Pick<StageState, 'built' | 'sites'>): LotState {
  return lotOf(id, state);
}

/** What changes the town's buildings and decorations (a new key = rebuild those layers). */
export function layoutKey(state: Pick<StageState, 'built' | 'decorations' | 'sites' | 'extraDecor' | 'farm' | 'grown' | 'risen'>): string {
  return [[...state.built].sort().join(','), state.sites ? [...state.sites].sort().join(',') : '*', [...state.decorations].sort().join(','), [...(state.extraDecor ?? [])].sort().join(','), cropsKey(state.farm), state.grown ?? '*', state.risen ?? '*'].join('|');
}

/** The farm field's look as a short key ('' = not known yet). */
export function cropsKey(farm: StageState['farm']): string {
  return farm ? farm.map((s) => s[0]).join('') : '';
}

export interface TreeSpot {
  x: number;
  z: number;
  kind: 'round' | 'pine' | 'blossom' | 'bush' | 'palm';
  /** 0.7..1.3 */
  scale: number;
  /** 0..1, a stable random of its own (colour, turn). */
  seed: number;
}

/**
 * The trees of the map ('T' round, 't' pine), a little off their tile centres so they do not stand in rows. Where
 * they stand comes from core/town/colliders.ts (its trunks block the way there: one source, never two).
 */
export function mapTrees(world: TownWorld): TreeSpot[] {
  return treesOf(world).map((t) => ({ x: t.x, z: t.y, kind: t.kind, scale: t.scale, seed: t.seed }));
}

/** The step each of mapTrees comes with (core/town/grow.ts treeStep: the village's corners), by its index. */
export function mapTreeSteps(world: TownWorld): number[] {
  return treesOf(world).map((t) => treeStep(world, t.x, t.y));
}

/** A lot not on offer: a corner of nature (a tree or two, a bush, a stone), the same every time for the same lot (core/town/colliders.ts). */
export function natureOf(p: Pick<WorldPlace, 'id' | 'x' | 'y' | 'w' | 'd'>): { trees: TreeSpot[]; stones: { x: number; z: number; s: number }[] } {
  const n = lotNature(p);
  return { trees: n.trees.map((t) => ({ x: t.x, z: t.y, kind: t.kind, scale: t.scale, seed: t.seed })), stones: n.stones.map((s) => ({ x: s.x, z: s.y, s: s.s })) };
}

/** What stands on the ground in a state: the shade round it (groundMap.ts) and the grass (growth.ts) follow this one list. */
export interface Standing {
  /** Walls, posts, fences, bushes and things (core/town/colliders.ts), as big as they are drawn; no trunks. */
  solid: readonly Collider[];
  /** The trees that stand, wherever they come from: the map's, an avenue's, an empty lot's, the blossoms bought. */
  trees: readonly TreeSpot[];
  /** Their trunks. */
  trunks: readonly Collider[];
  /** Tiles ("x,y") no grass grows on whatever stands beside them: a doorstep, a thing's own tile, where people stand. */
  bare: ReadonlySet<string>;
}

const isTrunk = (what: string) => /^(tree|avenue-tree|lot|decor:blossom):/.test(what);

/**
 * What stands now. `projects`: the colliders of the town projects bought (engine/sim.ts projectColliders, which this
 * module leaves to its caller).
 */
export function standingOf(world: TownWorld, state: Pick<StageState, 'built' | 'sites' | 'decorations' | 'extraDecor' | 'grown'>, projects: readonly Collider[] = []): Standing {
  const grown = state.grown ?? GROW_ALL;
  const solid: Collider[] = [];
  const trunks: Collider[] = [];
  const bare = new Set<string>();
  const add = (t: Tile) => bare.add(`${Math.floor(t.x)},${Math.floor(t.y)}`);
  for (const c of walkWorld(world, state, projects).walk!.colliders) {
    if (isTrunk(c.what)) trunks.push(c);
    else if (c.kind === 'box' && c.what.startsWith(`proj:${HOME_FOR_SALE}:`)) {
      // the lot for sale is a lawn inside a picket fence (home/home3d.ts), though a body stops at all of it
      const f = 0.05;
      solid.push({ ...c, y1: c.y0 + f }, { ...c, y0: c.y1 - f }, { ...c, x1: c.x0 + f }, { ...c, x0: c.x1 - f });
    } else {
      solid.push(c);
      if (c.kind === 'box' && c.what.startsWith('proj:')) for (let y = Math.floor(c.y0); y < c.y1; y++) for (let x = Math.floor(c.x0); x < c.x1; x++) add({ x, y });
    }
  }
  const trees: TreeSpot[] = mapTrees(world).filter((t) => grown >= GROW_ALL || treeStep(world, t.x, t.z) <= grown);
  trees.push(...avenueSpots(world).trees);
  for (const p of world.places) {
    if (lotState(p.id, state) === 'nature') {
      for (const t of natureOf(p).trees) trees.push(t);
      continue;
    }
    // (grass may stand at the foot of its walls, inside the lot too; not on the way to its door)
    add(p.door);
    add(p.spot);
  }
  for (const t of pavedTiles(world)) add({ x: t % world.size, y: Math.floor(t / world.size) });
  if (state.decorations.includes('blossom')) for (const s of world.decorations.blossom ?? []) trees.push({ x: s.x + 0.5, z: s.y + 0.5, kind: 'blossom', scale: 1.05, seed: 0.5 });
  const propSteps = propStepsOf(world);
  world.props.forEach((q, i) => propSteps[i] <= grown && q.tiles.forEach(add));
  for (const id of Object.keys(world.decorations) as DecorationId[]) if (state.decorations.includes(id)) for (const s of world.decorations[id]) if (s.solid) add(s);
  const furnitureSteps = furnitureStepsOf(world);
  world.furniture?.forEach((f, i) => furnitureSteps[i] <= grown && add(f));
  for (const a of Object.values(world.activities ?? {})) add(a.stand);
  for (const s of world.life?.seats ?? []) add(s);
  for (const v of world.vehicles ?? []) add(v.at);
  return { solid, trees, trunks, bare };
}

export interface Lamp {
  x: number;
  y: number;
  z: number;
  /** How strong its light is, 0..1. */
  k: number;
}

/** How far a street lamp's head hangs out over the path (tiles). */
export const LAMP_ARM = 0.42;
/** A street lamp's head stands this high. */
export const LAMP_HEIGHT = 1.55;

/** The direction a street lamp's arm reaches (on the grid): right on the 2D screen (+x −y), or mirrored. */
export function lampArm(flip: boolean | undefined): { x: number; y: number } {
  const k = Math.SQRT1_2;
  return flip ? { x: -k, y: k } : { x: k, y: -k };
}

/** How much bigger than modelled the old-town lantern and the two-globe lamp stand (furniture.ts FURNITURE_SCALE). */
export const LANTERN_SCALE = 1.15;
export const GLOBES_SCALE = 1.1;

/**
 * Where the light of a street lamp standing on tile (x, y) comes from, by its look (data/townFurniture.ts): the classic
 * lamp's head out over its arm, the lantern's glass box on top of its post, the middle between the two globes (as
 * furniture.ts builds them, scaled).
 */
export function lampLight(look: LampLook, s: { x: number; y: number; flip?: boolean }): { x: number; y: number; z: number } {
  if (look === 'lamp-lantern') return { x: s.x + 0.5, y: (LAMP_HEIGHT * 0.92 + 0.12) * LANTERN_SCALE, z: s.y + 0.5 };
  if (look === 'lamp-globes') return { x: s.x + 0.5, y: (LAMP_HEIGHT + 0.09) * GLOBES_SCALE, z: s.y + 0.5 };
  const a = lampArm(s.flip);
  return { x: s.x + 0.5 + a.x * LAMP_ARM, y: LAMP_HEIGHT - 0.1, z: s.y + 0.5 + a.y * LAMP_ARM };
}

/** Where light comes from at night, for what is built and bought (the scene keeps a few real lights at the nearest). */
export function lamps(world: TownWorld, state: Pick<StageState, 'built' | 'decorations' | 'grown'>): Lamp[] {
  const out: Lamp[] = [];
  const has = (id: DecorationId) => state.decorations.includes(id);
  for (const id of ['lamps1', 'lamps2'] as const) {
    if (!has(id)) continue;
    for (const s of world.decorations[id] ?? []) out.push({ ...lampLight(lampLookAt(world, s), s), k: 1 });
  }
  if (has('stall')) for (const s of world.decorations.stall ?? []) out.push({ x: s.x + 0.5, y: 1.1, z: s.y + 0.5, k: 0.6 });
  // a lantern or stall of a corner the village has not grown yet (core/town/grow.ts) is not there to burn
  const grown = state.grown ?? GROW_ALL;
  const steps = grown < GROW_ALL ? propStepsOf(world) : null;
  for (const [i, p] of world.props.entries()) {
    if (steps && steps[i] > grown) continue;
    const at = p.at ?? middleOf(p.tiles);
    if (!at) continue;
    if (p.kind === 'lantern') out.push({ x: at.x, y: 0.9, z: at.y, k: 0.75 });
    else if (p.kind === 'market' || p.kind === 'kiosk') out.push({ x: at.x, y: 1.2, z: at.y, k: 0.55 });
    else if (p.kind === 'inn') out.push({ x: at.x + 0.2, y: 1.0, z: at.y + 1.3, k: 0.5 });
  }
  // the avenues' street lamps burn every night, built or bought or not (avenues.ts)
  for (const l of avenueSpots(world).lamps) out.push({ ...l.light, k: 0.8 });
  return out;
}

/** The lamps nearest a point (the real lights go there; the others glow without lighting). */
export function nearestLamps(list: readonly Lamp[], x: number, z: number, count: number): Lamp[] {
  return [...list]
    .map((l) => ({ l, d: (l.x - x) ** 2 + (l.z - z) ** 2 - l.k * 4 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, count)
    .map((e) => e.l);
}

/** Where fireflies drift at night: free grass tiles, a fixed handful (more on a bigger map). */
export function fireflySpots(world: TownWorld): { x: number; z: number }[] {
  const grass: { x: number; z: number }[] = [];
  for (let y = 0; y < world.size; y++) for (let x = 0; x < world.size; x++) if (world.rows[y]?.[x] === '.') grass.push({ x: x + 0.5, z: y + 0.5 });
  const count = Math.round((26 * world.size * world.size) / (21 * 21));
  const out: { x: number; z: number }[] = [];
  for (let i = 0; i < count && grass.length > 0; i++) out.push(grass[Math.floor(hash2(i, 17, 2) * grass.length)]);
  return out;
}

/** The ids of the places in the world (a place's resident is a character id). */
export function placeIds(world: TownWorld): PlaceId[] {
  return world.places.map((p) => p.id);
}
