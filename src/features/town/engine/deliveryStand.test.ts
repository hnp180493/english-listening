// An order from Emma's café for a lodger (docs/town.md, Giao hàng): the one it is for stands out on the plaza until it is
// handed over (owner, 2026-12-13), hinted or not; somebody whose house is built goes on with their day.
import { describe, expect, it } from 'vitest';
import { PLACE_IDS, TOWN_WORLD, type PlaceId } from '../../../data/townWorld';
import { TownSim } from './sim';

const rng = (seed: number) => {
  let a = seed;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};
const run = (sim: TownSim, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 30) sim.update(1 / 30);
};
const BUILT: PlaceId[] = ['square', 'cafe'];
const LODGER = PLACE_IDS.find((p) => !BUILT.includes(p))!;
const fromPlaza = (sim: TownSim, id: PlaceId) => {
  const r = sim.residents.get(id)!;
  return Math.hypot(r.x - TOWN_WORLD.plaza.x, r.y - TOWN_WORLD.plaza.y);
};

describe('where the lodger an order is for stands', { timeout: 30_000 }, () => {
  for (const hinted of [false, true]) {
    it(`on the plaza, outdoors, for as long as the order is on its way (${hinted ? 'the hinted resident' : 'no hint'})`, () => {
      const sim = new TownSim(TOWN_WORLD, rng(7), undefined, { life: true, clock: () => 600 });
      sim.setState({ built: BUILT, decorations: [] });
      run(sim, 5);
      sim.setState({ built: BUILT, decorations: [], marker: { [LODGER]: 'delivery' } });
      if (hinted) sim.setHint(LODGER);
      for (let i = 0; i < 4; i++) {
        run(sim, 10);
        expect(sim.residents.get(LODGER)!.hidden).toBe(false);
        expect(fromPlaza(sim, LODGER)).toBeLessThan(4);
      }
      // handed over: their own day again (the learner gone: somebody near them keeps them standing there)
      const inn = TOWN_WORLD.life!.inn.door;
      sim.placePlayer({ x: inn.x + 0.5, y: inn.y + 0.5 }, 0);
      sim.setState({ built: BUILT, decorations: [], marker: {} });
      let far = 0;
      for (let i = 0; i < 12 && far <= 5; i++) {
        run(sim, 10);
        far = Math.max(far, fromPlaza(sim, LODGER));
      }
      expect(far).toBeGreaterThan(5);
    });
  }
});
