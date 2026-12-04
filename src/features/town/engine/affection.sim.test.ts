import { describe, expect, it } from 'vitest';
import { TOWN_WORLD, WORLD_PLACES } from '../../../data/townWorld';
import { MIN_GAP, TownSim } from './sim';

// "Thân mật" in the sim (features/town/affection): only the pair in an act stands nearer than MIN_GAP, only while it
// lasts; hand in hand the partner walks at the player's side.

function rng(seed = 7): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function setup() {
  const sim = new TownSim(TOWN_WORLD, rng(), TOWN_WORLD.start);
  sim.setState({ built: WORLD_PLACES.map((p) => p.id), decorations: [] });
  const id = [...sim.residents.values()].find((r) => !r.hidden)!.place.id;
  const s = TOWN_WORLD.plaza;
  const at = { x: s.x + 0.5, y: s.y + 0.5 };
  sim.jumpResident(id, at);
  sim.placePlayer({ x: at.x + 0.5, y: at.y }, Math.PI);
  return { sim, id, r: sim.residents.get(id)! };
}

const run = (sim: TownSim, seconds: number, each?: () => void) => {
  for (let t = 0; t < seconds; t += 1 / 60) {
    sim.update(1 / 60);
    each?.();
  }
};

describe('an act of two', () => {
  it('lets the two stand nearer than MIN_GAP while it lasts, and no longer once they parted', () => {
    const { sim, id, r } = setup();
    const near = { x: r.x + 0.13, y: r.y };
    run(sim, 1.5, () => sim.closeTo(id, near, Math.PI));
    const d = Math.hypot(sim.player.x - r.x, sim.player.y - r.y);
    expect(d).toBeLessThan(MIN_GAP);
    expect(d).toBeCloseTo(0.13, 2);
    expect(sim.closeWith()).toBe(id);
    // stepping back to talking distance, then over
    const back = { x: r.x + 0.5, y: r.y };
    run(sim, 1, () => sim.closeTo(id, back, Math.PI));
    sim.closeEnd();
    run(sim, 0.2);
    // walking straight at them now: the usual rule, never nearer than MIN_GAP
    sim.steer({ x: -1, y: 0 });
    let least = Infinity;
    run(sim, 1.5, () => (least = Math.min(least, Math.hypot(sim.player.x - r.x, sim.player.y - r.y))));
    expect(least).toBeGreaterThan(MIN_GAP - 0.02);
  });

  it('is ended by a key', () => {
    const { sim, id, r } = setup();
    sim.closeTo(id, { x: r.x + 0.2, y: r.y }, Math.PI);
    run(sim, 0.2);
    sim.steer({ x: 0, y: 1 });
    run(sim, 0.05);
    expect(sim.closeWith()).toBeNull();
  });
});

describe('hand in hand', () => {
  it('walks the partner at the player’s side, in step, until let go', () => {
    const { sim, id, r } = setup();
    expect(sim.holdHand(id, 0.24)).toBe(true);
    sim.steer({ x: 0, y: 1 });
    run(sim, 1.2, () => {
      if (!sim.player.moving) return;
      // on the right of the player (a body's right on the ground is (−sin h, cos h)), never far
      const h = sim.player.yaw!;
      const want = { x: sim.player.x - Math.sin(h) * 0.24, y: sim.player.y + Math.cos(h) * 0.24 };
      expect(Math.hypot(r.x - want.x, r.y - want.y)).toBeLessThan(0.5);
    });
    expect(r.moving).toBe(true);
    expect(Math.hypot(r.x - sim.player.x, r.y - sim.player.y)).toBeLessThan(0.4);
    sim.holdHand(null);
    expect(sim.handWith()).toBeNull();
  });
});
