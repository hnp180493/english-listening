// The far city as geometry (farCity.ts says where): the blocks as lit-window boxes (towers.ts Facades, the same shader
// as Westbay's towers: windows by day, lit at night, the cheap form on the weakest level), merged by 32-tile chunks
// so the whole carpet is a few dozen draw calls the camera culls, and each chunk knows how far out it stands so the
// graphics level ("Đồ họa", core/town/graphics.ts farCityReach) can draw as much of it as the machine can bear.

import { Group, Mesh, type BufferGeometry } from 'three';
import type { TownWorld } from '../../../../data/townWorld';
import { addKitBuilding } from './cityKit';
import { farCityBlocks, type FarBlock } from './farCity';
import type { Materials } from './materials';
import { Facades } from './towers';

const CHUNK = 32;
/** The ground the boxes stand on (range.ts EDGE_LIFT) and how far they sink into it. */
const BASE = 0.02;

const WALLS = [
  ['#d0c0a0', '#8d8174'],
  ['#b9a589', '#7e7366'],
  ['#c2ad8b', '#7a6e60'],
  ['#aba296', '#77726b'],
] as const;

export interface FarCity {
  group: Group;
  /** Draw the blocks standing at most this far out from the island (tiles). */
  setReach: (reach: number) => void;
  /** How many blocks and chunks there are (tests, the stats). */
  blocks: number;
  chunks: number;
  dispose: () => void;
}

export function buildFarCity(world: TownWorld, mats: Materials): FarCity {
  const group = new Group();
  group.name = 'far-city';
  const all = farCityBlocks(world);
  const chunks = new Map<string, FarBlock[]>();
  for (const b of all) {
    const key = `${Math.floor((b.x0 + b.x1) / 2 / CHUNK)},${Math.floor((b.z0 + b.z1) / 2 / CHUNK)}`;
    const list = chunks.get(key) ?? [];
    list.push(b);
    chunks.set(key, list);
  }
  const geos: BufferGeometry[] = [];
  const meshes: { mesh: Mesh; from: number }[] = [];
  for (const list of chunks.values()) {
    const fx = new Facades();
    for (const b of list) {
      const [wall, roof] = WALLS[b.v % WALLS.length];
      const kit = addKitBuilding(fx, { cx: (b.x0 + b.x1) / 2, cz: (b.z0 + b.z1) / 2, w: b.x1 - b.x0, d: b.z1 - b.z0, h: b.h * 1.5, seed: Math.floor(b.seed * 1e6) }, true);
      if (kit) continue;
      const tall = b.h >= 9;
      fx.box(b.x0, BASE, b.z0, b.x1, BASE + b.h, b.z1, tall && b.v % 2 === 1 ? '#6f7b83' : wall, roof, { style: tall && b.v % 2 === 1 ? 1 : 0, seed: b.seed, fill: 0.5 + 0.25 * b.seed, bay: 0.5 + 0.3 * b.seed });
    }
    const g = fx.build();
    if (!g) continue;
    geos.push(g);
    const mesh = new Mesh(g, mats.std);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.name = 'far-city-chunk';
    group.add(mesh);
    meshes.push({ mesh, from: Math.min(...list.map((b) => b.d)) });
  }
  return {
    group,
    setReach: (reach) => {
      for (const m of meshes) m.mesh.visible = m.from <= reach;
    },
    blocks: all.length,
    chunks: meshes.length,
    dispose: () => {
      for (const g of geos) g.dispose();
    },
  };
}
