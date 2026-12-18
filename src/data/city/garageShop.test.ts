import { describe, expect, it } from 'vitest';
import { CITY_WORLD as W } from '../cityWorld';
import { GARAGE_AT, GARAGE_DECOR, GARAGE_DOOR, GARAGE_HALF, GARAGE_LOT, GARAGE_THING } from './garageShop';
import { findPath, walkable } from '../../core/town/map';
import { walkWorld } from '../../core/town/colliders';
import { projectColliders } from '../../features/town/engine/sim';
import { extraDecorSpots } from '../../features/town/engine/extraDecor';

const tiles = () => {
  const out: { x: number; y: number }[] = [];
  for (let y = GARAGE_LOT.y; y < GARAGE_LOT.y + GARAGE_LOT.d; y++) for (let x = GARAGE_LOT.x; x < GARAGE_LOT.x + GARAGE_LOT.w; x++) out.push({ x, y });
  return out;
};

describe("Westbay's repair garage", () => {
  it('is a thing on the map whose stand is the tile in front of its door, and a piece the stage draws', () => {
    const spot = W.activities?.[GARAGE_THING];
    expect(spot).toBeDefined();
    expect(spot!.stand).toEqual(GARAGE_DOOR);
    expect(spot!.box!.x).toBeCloseTo(GARAGE_AT.x);
    expect(spot!.box!.y).toBeCloseTo(GARAGE_AT.y);
    expect(extraDecorSpots(GARAGE_DECOR)).toEqual([{ at: GARAGE_AT }]);
  });

  it('stands on bare grass nobody uses, its door on a street', () => {
    const key = (t: { x: number; y: number }) => `${t.x},${t.y}`;
    const lot = new Set(tiles().map(key));
    for (const t of tiles()) expect(W.rows[t.y][t.x], key(t)).toBe('.');
    expect(W.rows[GARAGE_DOOR.y][GARAGE_DOOR.x]).toBe('=');
    for (const p of W.places) for (let y = p.y; y < p.y + Math.max(1, p.d); y++) for (let x = p.x; x < p.x + Math.max(1, p.w); x++) expect(lot.has(`${x},${y}`), p.id).toBe(false);
    for (const p of W.props) for (const t of p.tiles) expect(lot.has(key(t)), p.kind).toBe(false);
    for (const s of W.scenery ?? []) for (const t of s.tiles) expect(lot.has(key(t)), s.kind).toBe(false);
    for (const f of W.furniture ?? []) expect(lot.has(`${Math.floor(f.x)},${Math.floor(f.y)}`), f.kind).toBe(false);
    for (const v of W.vehicles ?? []) expect(lot.has(`${Math.floor(v.at.x)},${Math.floor(v.at.y)}`), 'vehicle').toBe(false);
  });

  it('its walls block, and its door is reached on foot', () => {
    const world = walkWorld(W, { built: [...W.places.map((p) => p.id as string), 'station'], decorations: [], extraDecor: [GARAGE_DECOR] }, projectColliders([GARAGE_DECOR]));
    const cs = world.walk!.colliders.filter((c) => c.what.startsWith(`proj:${GARAGE_DECOR}`));
    expect(cs).toHaveLength(1);
    const c = cs[0];
    expect(c.kind).toBe('box');
    if (c.kind === 'box') {
      expect(c.x0).toBeCloseTo(GARAGE_AT.x - GARAGE_HALF.x);
      expect(c.x1).toBeCloseTo(GARAGE_AT.x + GARAGE_HALF.x);
    }
    expect(walkable(GARAGE_DOOR, world)).toBe(true);
    expect(findPath(W.start, GARAGE_DOOR, world)?.length ?? 0).toBeGreaterThan(0);
  });
});
