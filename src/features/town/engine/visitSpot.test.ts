// The Westbay spouse's Saturday spot in the town (core/town/westbayVisit, docs/marriage-plan.md §7): open ground a body
// fits on, reached from the start and from the bus stop, whatever is built or bought, and no place, prop or scenery on it.
import { describe, expect, it } from 'vitest';
import { findPath, walkable } from '../../../core/town/map';
import { VISIT_DOOR, VISIT_SPOT, visitPlace } from '../../../core/town/westbayVisit';
import { DECORATION_IDS, PLACE_IDS, TOWN_WORLD } from '../../../data/townWorld';
import { bodyFits, PLAYER_RADIUS, TownSim } from './sim';

describe('where a Westbay spouse stands in the town on Saturdays', () => {
  const base = { ...TOWN_WORLD, guests: [visitPlace('tess')] };
  for (const [what, state] of [
    ['nothing built', { built: [] as string[], decorations: [] as string[] }],
    ['everything built and bought', { built: [...PLACE_IDS], decorations: [...DECORATION_IDS] }],
  ] as const) {
    it(`a free spot on the plaza, reached from the start and the bus stop (${what})`, () => {
      const sim = new TownSim(base, () => 0.5, base.start, { life: false });
      sim.setState(state);
      const world = sim.world;
      for (const t of [VISIT_SPOT, VISIT_DOOR]) {
        expect(walkable(t, world), `${t.x},${t.y} walkable`).toBe(true);
        expect(bodyFits(t.x + 0.5, t.y + 0.5, PLAYER_RADIUS, world), `${t.x},${t.y} fits a body`).toBe(true);
      }
      expect(findPath(base.start, VISIT_SPOT, world).length).toBeGreaterThan(0);
      expect(findPath(VISIT_DOOR, VISIT_SPOT, world).length).toBeGreaterThan(0);
    });
  }

  it('on the plaza, and on no place, prop or scenery tile', () => {
    expect(TOWN_WORLD.rows[VISIT_SPOT.y][VISIT_SPOT.x]).toBe('o');
    const on = (tiles: readonly { x: number; y: number }[]) => tiles.some((t) => t.x === VISIT_SPOT.x && t.y === VISIT_SPOT.y);
    for (const p of TOWN_WORLD.places) expect(VISIT_SPOT.x >= p.x && VISIT_SPOT.x < p.x + p.w && VISIT_SPOT.y >= p.y && VISIT_SPOT.y < p.y + p.d, p.id).toBe(false);
    for (const p of TOWN_WORLD.props) expect(on(p.tiles), p.kind).toBe(false);
    for (const s of TOWN_WORLD.scenery ?? []) expect(on(s.tiles), s.kind).toBe(false);
    for (const p of TOWN_WORLD.places) expect(p.door.x === VISIT_SPOT.x && p.door.y === VISIT_SPOT.y, `${p.id}'s door`).toBe(false);
  });

  it('QA NEW-H1: the guest away is nowhere in town; brought back, they stand at their spot; nothing is built again', () => {
    const away = { ...TOWN_WORLD, guests: [visitPlace('tess', true)] };
    const sim = new TownSim(away, () => 0.5, away.start, { life: false });
    sim.setState({ built: [...PLACE_IDS], decorations: [] });
    const world = sim.world;
    expect(sim.residents.get('tess' as never)?.hidden).toBe(true);
    sim.setAway('tess', false);
    const r = sim.residents.get('tess' as never)!;
    expect(r.hidden).toBe(false);
    expect([Math.floor(r.x), Math.floor(r.y)]).toEqual([VISIT_SPOT.x, VISIT_SPOT.y]);
    sim.setAway('tess', true);
    expect(r.hidden).toBe(true);
    expect(sim.world).toBe(world);
    // a resident of the town is never sent away by it
    sim.setAway('cafe', true);
    expect(sim.residents.get('cafe' as never)?.hidden).toBe(false);
  });

  for (const life of [true, false]) {
    it(`away means away for as long as the town runs, not for one frame (life ${life ? 'on' : 'off'})`, () => {
      const away = { ...TOWN_WORLD, guests: [visitPlace('tess', true)] };
      // (noon: at night whoever is indoors mostly stays in, and the default clock is the game's own, whatever hour that is)
      const sim = new TownSim(away, () => 0.5, away.start, { life, clock: () => 12 * 60 });
      sim.setState({ built: [...PLACE_IDS], decorations: [] });
      const run = () => {
        for (let i = 0; i < 90; i++) sim.update(1 / 30);
      };
      const r = sim.residents.get('tess' as never)!;
      run();
      expect(r.hidden).toBe(true);
      sim.setAway('tess', false);
      run();
      expect(r.hidden).toBe(false);
      expect([Math.floor(r.x), Math.floor(r.y)]).toEqual([VISIT_SPOT.x, VISIT_SPOT.y]);
      // gone indoors for a talk's staging, they still come out again
      sim.goInside('tess' as never, VISIT_DOOR, 1);
      run();
      expect(r.hidden).toBe(false);
      sim.setAway('tess', true);
      run();
      expect(r.hidden).toBe(true);
    });
  }
});
