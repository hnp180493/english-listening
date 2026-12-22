import { describe, expect, it } from 'vitest';
import { TOWN_WORLD, WORLD_PLACES, type PlaceId } from '../../../data/townWorld';
import { TownSim } from './sim';

// Somebody else who speaks on a date (docs/romance-branching.md §16): what the stage's joinTalk asks of the sim. They
// stand where they are put for as long as the scene runs, and go on with their day after it.

const run = (sim: TownSim, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 20) sim.update(1 / 20);
};

describe('a guest on a date', () => {
  it('stays by the two while the scene runs, and has their day back after it', () => {
    let s = 7;
    const sim = new TownSim(TOWN_WORLD, () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, TOWN_WORLD.start);
    sim.setState({ built: WORLD_PLACES.map((p) => p.id), decorations: [] });
    const at = { x: TOWN_WORLD.plaza.x + 0.5, y: TOWN_WORLD.plaza.y + 0.5 };
    sim.jumpResident('cafe' as PlaceId, at);
    sim.placePlayer({ x: at.x + 0.9, y: at.y }, Math.PI);
    const spot = { x: at.x + 0.4, y: at.y + 0.9 };
    sim.talkAside(['shop' as PlaceId], [spot], [null]);
    const ben = sim.residents.get('shop' as PlaceId)!;
    run(sim, 20);
    expect(sim.asideNow()).toEqual(['shop']);
    expect(ben.engaged).toBe(true);
    expect(ben.hidden).toBeFalsy();
    expect(Math.hypot(ben.x - spot.x, ben.y - spot.y)).toBeLessThan(0.5);

    sim.endAside();
    expect(sim.asideNow()).toEqual([]);
    expect(ben.engaged).toBe(false);
    // (whoever stands right by the player waits for them, as ever: the player goes)
    sim.placePlayer({ x: at.x + 6, y: at.y }, Math.PI);
    const from = { x: ben.x, y: ben.y };
    let left = false;
    for (let i = 0; i < 45 && !left; i++) {
      run(sim, 1);
      left = !!ben.hidden || !!ben.doing || Math.hypot(ben.x - from.x, ben.y - from.y) > 1;
    }
    expect(left).toBe(true);
  });
});
