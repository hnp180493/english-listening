import { describe, expect, it } from 'vitest';
import { walkable } from '../../../core/town/map';
import { TOWN_WORLD, WORLD_PLACES, type PlaceId } from '../../../data/townWorld';
import { joinSpots } from './joinSpots';
import { meetSpot } from './meetSpot';
import { bodyFits, PLAYER_RADIUS, TownSim } from './sim';

// The ones dated at once have it out with the learner wherever they are stopped (owner, 2026-12-22: "cãi nhau mà sao lily
// nó toàn đứng xa vậy"): a walk given up behind one of the others left the third a few steps off for the whole scene.

const HOST = 'cafe' as PlaceId;

/** The scene at the `k`th place of the town it is tried at; null where no such place came up. */
function stage(k: number): { sim: TownSim; ids: PlaceId[]; spots: { x: number; y: number }[] } | null {
  let s = 7 + k * 31;
  const rng = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const sim = new TownSim(TOWN_WORLD, rng, TOWN_WORLD.start);
  sim.setState({ built: WORLD_PLACES.map((p) => p.id), decorations: [] });
  for (let i = 0; i < 400; i++) {
    const at = { x: 6 + rng() * 60, y: 6 + rng() * 50 };
    if (!walkable({ x: Math.floor(at.x), y: Math.floor(at.y) }, TOWN_WORLD) || !bodyFits(at.x, at.y, PLAYER_RADIUS, TOWN_WORLD)) continue;
    sim.placePlayer(at, Math.PI);
    const p = sim.player;
    sim.jumpResident(HOST, meetSpot(sim.world, p) ?? { x: p.x + 0.75, y: p.y - 0.75 });
    sim.engage(HOST);
    const { spots, from } = joinSpots(sim.world, p, sim.residents.get(HOST)!, 2);
    const ids = (['clinic', 'park'] as PlaceId[]).slice(0, spots.length);
    sim.talkAside(ids, spots, from, HOST);
    return { sim, ids, spots };
  }
  return null;
}

describe('those who join a talk', () => {
  it('all stand by the two within a few seconds, wherever it is, and stay there', () => {
    const far: string[] = [];
    let n = 0;
    for (let k = 0; k < 60; k++) {
      const st = stage(k);
      if (!st) continue;
      const check = (when: string) =>
        st.ids.forEach((id, i) => {
          const r = st.sim.residents.get(id)!;
          const off = Math.hypot(r.x - st.spots[i].x, r.y - st.spots[i].y);
          n++;
          if (off > 0.35) far.push(`${k} ${id} ${when}: ${off.toFixed(2)}`);
        });
      for (let t = 0; t < 9; t += 1 / 20) st.sim.update(1 / 20);
      check('9 s');
      for (let t = 0; t < 12; t += 1 / 20) st.sim.update(1 / 20);
      check('21 s');
    }
    expect(n).toBeGreaterThan(150);
    expect(far).toEqual([]);
  }, 60_000);
});
