// Westbay's hero buildings and sea landmarks as pieces of the town's layout (world3d.ts setLayout), so they come up with
// the steps the town has grown (core/town/grow.ts HERO_STEP, SEA_STEP) like the scenery, and a new one can rise out of
// the ground (engine3d grow). The ones already there are merged as before: three meshes for the heroes (windowed,
// plain, lit) and one for the sea landmarks; a step that is rising has its own pieces until the next visit merges it.

import type { BufferGeometry } from 'three';
import { HERO_STEP, SEA_STEP } from '../../../../core/town/grow';
import type { TownWorld } from '../../../../data/townWorld';
import { HEROES, heroTop, type Hero } from './landmarks';
import { landmarkGeometry } from './landmarks3d';
import type { Piece } from './props3d';
import { buildSeaLandmarks, seaMarkSpots } from './seaLandmarks';

/** The step a hero comes with. */
export const heroStep = (h: Hero): number => HERO_STEP[h.kind] ?? 0;

/** Where a hero stands (the middle of its foot; the bridge's middle over the water). */
export function heroCentre(h: Hero): { x: number; z: number } {
  return h.kind === 'bridge' ? { x: h.x, z: (h.z0 + h.z1) / 2 } : { x: h.x, z: h.z };
}

const shift = (g: BufferGeometry | null, x: number, z: number): BufferGeometry | null => (g && (x !== 0 || z !== 0) ? g.translate(-x, 0, -z) : g);

function piecesAt(x: number, z: number, height: number, parts: { glass?: BufferGeometry | null; body: BufferGeometry | null; lit?: BufferGeometry | null; cables?: BufferGeometry | null }): Piece[] {
  const out: Piece[] = [];
  const glass = shift(parts.glass ?? null, x, z);
  const body = shift(parts.body, x, z);
  const lit = shift(parts.lit ?? null, x, z);
  const cables = shift(parts.cables ?? null, x, z);
  if (glass) out.push({ pop: '', index: 0, x, z, ry: 0, body: glass, height, hx: 1, hz: 1 });
  if (body || lit || cables) out.push({ pop: '', index: 0, x, z, ry: 0, body, bulbs: lit, lines: cables, height, hx: 1, hz: 1 });
  return out;
}

/**
 * The heroes and sea landmarks of the steps `keep` keeps, in Westbay only (none elsewhere). `apart`: each one its own
 * pieces standing at its own middle (to rise there); otherwise all of them merged.
 */
export function buildGrowLandmarks(world: TownWorld, keep: (step: number) => boolean, apart: boolean): Piece[] {
  if (world.roads !== 'asphalt') return [];
  const out: Piece[] = [];
  const heroes = HEROES.filter((h) => keep(heroStep(h)));
  if (apart) {
    for (const h of heroes) {
      const c = heroCentre(h);
      out.push(...piecesAt(c.x, c.z, heroTop(h), landmarkGeometry([h])));
    }
  } else if (heroes.length > 0) out.push(...piecesAt(0, 0, Math.max(...heroes.map(heroTop)), landmarkGeometry(heroes)));
  const spots = seaMarkSpots(world.size).filter((s) => keep(SEA_STEP[s.mark]));
  if (apart) {
    for (const s of spots) out.push(...piecesAt(s.x, s.z, 6, { body: buildSeaLandmarks(world.size, (m) => m === s.mark) }));
  } else if (spots.length > 0) {
    const marks = new Set(spots.map((s) => s.mark));
    out.push(...piecesAt(0, 0, 6, { body: buildSeaLandmarks(world.size, (m) => marks.has(m)) }));
  }
  return out;
}

/** Where the things of one step stand, for the camera and the dust when it rises (scenery comes from the world). */
export function growLandmarkSpots(world: TownWorld, step: number): { x: number; z: number; top: number }[] {
  if (world.roads !== 'asphalt') return [];
  const out: { x: number; z: number; top: number }[] = [];
  for (const h of HEROES) if (heroStep(h) === step) out.push({ ...heroCentre(h), top: heroTop(h) });
  for (const s of seaMarkSpots(world.size)) if (SEA_STEP[s.mark] === step) out.push({ x: s.x, z: s.z, top: 4 });
  return out;
}
