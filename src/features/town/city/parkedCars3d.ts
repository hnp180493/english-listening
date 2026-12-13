// The cars parked on Westbay's open lots (data/cityWorld.ts fillers, scenery kind 'parked'; owner, 2026-12-11, "cảnh vật
// xe cộ thì lại không sửa": a city with ten cars on the road and none standing at the kerb). The same car models as the
// traffic's (vehicles3d.ts), one merged mesh for a 24-tile square of them, so forty cars cost a handful of draw calls.
// Each stands on its two tiles, along the street, one way or the other. Registered when the city's page loads
// (imported by cityPlaces3d.ts), so none of it is in the town's chunk.

import { Matrix4 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { WorldScenery } from '../../../data/townWorld';
import { hash2 } from '../../../core/town/hash2';
import { registerScenery, type Piece } from '../three/scene/props3d';
import { vehicleGeometry } from '../three/scene/vehicles3d';

/** A chunk's side (tiles). */
const CHUNK = 24;
/** Colours × silhouettes (vehicles3d CAR_STYLES × BODY.car); spread so kerb cars are not twins. */
const LOOKS = 96;

function parked(items: { s: WorldScenery; index: number }[]): Piece[] {
  const groups = new Map<string, { s: WorldScenery; index: number; x: number; z: number }[]>();
  for (const it of items) {
    const xs = it.s.tiles.map((t) => t.x + 0.5);
    const zs = it.s.tiles.map((t) => t.y + 0.5);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2;
    const z = (Math.min(...zs) + Math.max(...zs)) / 2;
    const key = `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`;
    const list = groups.get(key) ?? [];
    list.push({ ...it, x, z });
    groups.set(key, list);
  }
  const out: Piece[] = [];
  for (const list of groups.values()) {
    const x0 = Math.min(...list.map((c) => c.x));
    const x1 = Math.max(...list.map((c) => c.x));
    const z0 = Math.min(...list.map((c) => c.z));
    const z1 = Math.max(...list.map((c) => c.z));
    const ox = (x0 + x1) / 2;
    const oz = (z0 + z1) / 2;
    const geos = [];
    for (const c of list) {
      const geo = vehicleGeometry('car', ((c.s.v ?? 0) + Math.floor(c.x * 3 + c.z * 5)) % LOOKS);
      if (!geo) continue;
      const turn = c.s.dir === 'y' ? -Math.PI / 2 : 0;
      const flip = hash2(Math.floor(c.x), Math.floor(c.z), 91) < 0.5 ? 0 : Math.PI;
      const m = new Matrix4().makeTranslation(c.x - ox, 0, c.z - oz).multiply(new Matrix4().makeRotationY(turn + flip));
      geos.push(geo.applyMatrix4(m));
    }
    if (geos.length === 0) continue;
    const body = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) for (const g of geos) g.dispose();
    if (!body) continue;
    body.computeBoundingSphere();
    body.computeBoundingBox();
    out.push({ pop: '', index: list[0].index, x: ox, z: oz, ry: 0, body, height: 0.8, hx: (x1 - x0) / 2 + 1, hz: (z1 - z0) / 2 + 1 });
  }
  return out;
}

registerScenery('parked', parked);
