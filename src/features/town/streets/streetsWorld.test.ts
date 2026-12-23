// Who answers for a red light: the learner at the wheel, not a job that drives them (./streetsWorld.ts `driven`).
// The real sim, streets and traffic lights; nothing is drawn.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CITY_PLACES, CITY_WORLD } from '../../../data/cityWorld';
import { TownSim } from '../engine/sim';
import { getHeat, setHeat } from '../jobs/heatStore';
import { HORSE_CAR_SHOUTS, HORSE_STREET_SHOUTS } from '../../../data/city/horseShouts';
import type { StageExtraCtx } from '../three/scene/stageExtra';
import { RIDES, rideScaleOf } from '../three/scene/vehicles3d';

vi.mock('../three/scene/traffic', () => ({
  TrafficLayer: class {
    postFeet = () => [];
    setVisible() {}
    setCars() {}
    setPatrol() {}
    setAmbulance() {}
    setLights() {}
    dispose() {}
  },
}));

const { StreetsWorld, TRAFFIC_CARS } = await import('./streetsWorld');
const { streets, resetStreets } = await import('./streetsStore');
const { blockShoutNow, clearBlockShout } = await import('./laneHold');
const door = (id: string) => CITY_PLACES.find((p) => (p.id as string) === id)!.door;

beforeEach(() => void vi.useFakeTimers({ now: 1_800_000_000_000 }));
afterEach(() => {
  setHeat(0);
  resetStreets();
  vi.useRealTimers();
});

/**
 * The car goes from the paper kiosk to Mei's stall by itself: the heat's highest on the way. `quitAt` (s): the job is
 * given up then, and what follows on the street is the learner's own again.
 */
function ride(driven: boolean, quitAt = Infinity): number {
  setHeat(0);
  const sim = new TownSim(CITY_WORLD, () => 0.5, door('whitlock'));
  sim.setRideSpeed(9.8);
  const w = new StreetsWorld({ sim, rideLook: () => ({ kind: 'car', v: 0 }), rideWear: () => null, inRoom: () => false } as unknown as StageExtraCtx);
  w.driven = driven;
  let there = false;
  let quit = false;
  sim.walkToDoor('mei' as never, () => (there = true));
  let most = 0;
  for (let i = 0; i < 120 * 30 && !there && i < (quitAt + 20) * 30; i++) {
    if (!quit && i >= quitAt * 30) {
      quit = true;
      sim.stopDead();
      w.driven = false;
    }
    vi.advanceTimersByTime(1000 / 30);
    sim.update(1 / 30);
    w.update(1 / 30);
    most = Math.max(most, getHeat());
  }
  expect(there).toBe(!quit);
  return most;
}

it('a red light run while a job drives raises no heat and calls nobody; at the learner’s own hands it does', () => {
  expect(ride(false)).toBeGreaterThanOrEqual(3);
  resetStreets();
  expect(ride(true)).toBe(0);
  expect(streets.search()).toBeNull();
});

it('a horse the job rides brushes a car or a bin and nobody shouts at the learner; one they ride themselves, somebody does', () => {
  const HORSE = new Set([...HORSE_CAR_SHOUTS, ...HORSE_STREET_SHOUTS].map((l) => l.id));
  const k = rideScaleOf();
  const shouts = (driven: boolean): number => {
    let said = 0;
    for (const [from, to] of [['pete', 'osei'], ['whitlock', 'mei']]) {
      const sim = new TownSim(CITY_WORLD, () => 0.5, door(from));
      sim.setRideSpeed(RIDES.horse.speed);
      sim.setRideBody((RIDES.horse.body ?? []).map((q) => ({ along: q.along * k, r: q.r * k })));
      const w = new StreetsWorld({ sim, rideLook: () => ({ kind: 'horse', v: 0 }), rideWear: () => null, inRoom: () => false } as unknown as StageExtraCtx);
      w.driven = driven;
      let there = false;
      sim.walkToDoor(to as never, () => (there = true));
      for (let i = 0; i < 120 * 30 && !there; i++) {
        vi.advanceTimersByTime(1000 / 30);
        sim.update(1 / 30);
        w.update(1 / 30);
        if (HORSE.has(blockShoutNow()?.id ?? '')) said++;
      }
      expect(there).toBe(true);
      clearBlockShout();
      clearBlockShout();
      resetStreets();
    }
    return said;
  };
  expect(shouts(false)).toBeGreaterThan(0);
  expect(shouts(true)).toBe(0);
});

it('a job given up on the way leaves the car standing where it is: nobody drives on through a red light', () => {
  // (1.53 and 6.5: just before a red light, where a car still rolling to a stop went over the line)
  for (const s of [0.5, 1.53, 3, 6.27, 6.5, 9]) {
    expect(ride(true, s), `given up after ${s} s`).toBe(0);
    resetStreets();
  }
});

it('two cars taken in the same street both come back to the traffic once the learner is far from them', () => {
  let look: { kind: string; v: number } | null = null;
  const sim = new TownSim(CITY_WORLD, () => 0.5, door('whitlock'));
  const ctx = { sim, rideLook: () => look, rideWear: () => null, inRoom: () => false, takeCar: (kind: string, v: number) => ((look = { kind, v }), true) } as unknown as StageExtraCtx;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = new StreetsWorld(ctx) as any;
  const run = (s: number) => {
    for (let i = 0; i < s * 30; i++) {
      vi.advanceTimersByTime(1000 / 30);
      w.update(1 / 30);
      w.jackReport = null; // (no police in this one)
    }
  };
  /** Taken, driven a moment and left there; its driver walks off, and the pause before the next one goes by. */
  const take = (c: { x: number; y: number }) => {
    sim.placePlayer({ x: c.x + 0.9, y: c.y + 0.9 }, 0);
    expect(w.use()).toBe(true);
    run(1);
    look = null;
    sim.placePlayer({ x: c.x + 2, y: c.y + 2 }, 0);
    for (let i = 0; i < 60 && w.fight; i++) run(1);
    run(11);
  };
  const at = { x: w.cars[0].x, y: w.cars[0].y };
  take(w.cars[0]);
  // (the next one drives past the same spot)
  Object.assign(w.cars[0], { x: at.x + 3, y: at.y });
  take(w.cars[0]);
  // (not in front of the learner: they wait till the learner is far)
  expect(w.cars.length).toBe(TRAFFIC_CARS - 2);
  for (const far of [{ x: 3, y: 3 }, { x: CITY_WORLD.rows[0].length - 4, y: CITY_WORLD.rows.length - 4 }]) {
    sim.placePlayer(far, 0);
    run(1);
  }
  expect(new Set(w.cars.map((c: { id: number }) => c.id)).size).toBe(TRAFFIC_CARS);
});
