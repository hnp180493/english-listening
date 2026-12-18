// The statue of "Thử thách tuần" and the sky lanterns of "Học xây phố" (./motivationSites.ts): the statue on grass
// nothing else uses, solid as drawn, and the square still reached from the south with it there.
import { describe, expect, it } from 'vitest';
import { EXTRA_DECOR } from '../features/town/engine/extraDecor';
import { bodyFits, TownSim } from '../features/town/engine/sim';
import { BODY_RADIUS } from '../core/town/colliders';
import { LANTERN_SPOTS, lanternIds, STATUE_AT, STATUE_HALF, STATUE_TIERS, STATUE_TILE, statueId } from './motivationSites';
import { TOWN_WORLD as w, type Tile } from './townWorld';

const key = (t: Tile) => `${Math.floor(t.x)},${Math.floor(t.y)}`;

describe("the week's statue", () => {
  it('stands on grass nothing else uses', () => {
    const taken = new Map<string, string>();
    const take = (t: Tile, what: string) => taken.set(key(t), what);
    for (const p of [...w.places, ...(w.guests ?? [])]) {
      for (let y = p.y; y < p.y + p.d; y++) for (let x = p.x; x < p.x + p.w; x++) take({ x, y }, `place ${p.id}`);
      take(p.door, `door ${p.id}`);
      take(p.spot, `spot ${p.id}`);
    }
    w.props.forEach((p) => p.tiles.forEach((t) => take(t, `prop ${p.kind}`)));
    (w.scenery ?? []).forEach((s) => s.tiles.forEach((t) => take(t, `scenery ${s.kind}`)));
    for (const [id, spots] of Object.entries(w.decorations)) spots.forEach((s) => take(s, `decor ${id}`));
    for (const [id, spots] of Object.entries(EXTRA_DECOR)) if (!id.startsWith('week-statue-') && !id.startsWith('study-lantern-')) spots.forEach((s) => take(s.at, `project ${id}`));
    for (const f of w.furniture ?? []) take(f, `furniture ${f.kind}`);
    for (const [id, a] of Object.entries(w.activities ?? {})) take(a.stand, `activity ${id}`);
    const L = w.life!;
    for (const s of L.seats) take(s.from, 'a seat');
    for (const c of L.chats) for (const t of c) take(t, 'a chat');
    for (const s of [...L.tend, ...L.fish, ...L.read, ...L.shop]) take(s.at, 'a life spot');
    for (const t of [...L.jog, ...L.ends, ...L.via, ...L.inn.yard, L.inn.door]) take(t, 'a walk point');
    for (const d of w.districts ?? []) take(d.arrive, `arrive ${d.id}`);
    take(w.start, 'the start');
    expect(w.rows[STATUE_TILE.y][STATUE_TILE.x]).toBe('.');
    expect(taken.get(key(STATUE_TILE))).toBeUndefined();
    expect(STATUE_AT.x - STATUE_HALF.x).toBeGreaterThan(STATUE_TILE.x);
    expect(STATUE_AT.x + STATUE_HALF.x).toBeLessThan(STATUE_TILE.x + 1);
  });

  for (const tier of STATUE_TIERS) {
    it(`blocks its pedestal and leaves the square open (${tier})`, () => {
      const sim = new TownSim(w, () => 0.5, w.start, { life: false });
      sim.setState({ built: w.places.map((p) => p.id), decorations: [], extraDecor: [statueId(tier), ...lanternIds(12)] });
      expect(bodyFits(STATUE_AT.x, STATUE_AT.y, BODY_RADIUS, sim.world)).toBe(false);
      sim.placePlayer({ x: 37.5, y: 39.5 }, 0);
      const to = { x: 37, y: 34 };
      expect(sim.walkToTile(to)).toBe(true);
      for (let i = 0; i < 1200 && Math.hypot(sim.player.x - to.x - 0.5, sim.player.y - to.y - 0.5) > 0.3; i++) sim.update(0.05);
      expect(Math.hypot(sim.player.x - to.x - 0.5, sim.player.y - to.y - 0.5)).toBeLessThan(0.3);
    });
  }

  it('hangs a lantern for each spot, never more', () => {
    expect(lanternIds(0)).toEqual([]);
    expect(lanternIds(40)).toHaveLength(LANTERN_SPOTS.length);
  });
});
