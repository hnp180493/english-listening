// A horse ridden is more than the rider's circle (sim.ts RidePart, docs/town.md §51): its head and rump keep out of
// walls too (owner 2026-12-19: the horse's head went through a hedge), and it turns only where it fits.
import { describe, expect, it } from 'vitest';
import type { TownWorld } from '../../../data/townWorld';
import { RIDES } from '../three/scene/vehicles3d';
import { CAR_BODY_GAP } from '../../../core/town/traffic';
import { freshPace, hitting, paceStep, touching, wallSlam, type Pace } from '../streets/pace';
import { bodyFits, PLAYER_RADIUS, TownSim } from './sim';

const ROWS = ['##############################', ...Array.from({ length: 12 }, () => '#............................#'), '##############################'];
const WORLD: TownWorld = { size: ROWS[0].length, rows: ROWS, places: [], props: [], decorations: {} as TownWorld['decorations'], plaza: { x: 1, y: 1, r: 0 }, start: { x: 2, y: 6 } };

let s = 11;
const rnd = () => {
  s = (s * 1103515245 + 12345) & 0x7fffffff;
  return s / 0x7fffffff;
};

const BODY = RIDES.horse.body ?? [];

function rider(body: boolean, at = { x: 20.5, y: 6.5 }, yaw = 0): TownSim {
  const t = new TownSim(WORLD, rnd, { x: 2, y: 6 });
  t.setRideSpeed(6);
  t.placePlayer(at, yaw);
  if (body) t.setRideBody(BODY);
  return t;
}

/** How far the body's front reaches along the way it faces (its furthest part's edge), from the rider's middle. */
const FRONT = Math.max(...BODY.map((q) => q.along + q.r));
const BACK = Math.max(...BODY.map((q) => q.r - q.along));

describe('a horse ridden has a body', () => {
  it('the horse has a head and a rump past the rider', () => {
    expect(FRONT).toBeGreaterThan(PLAYER_RADIUS + 0.3);
    expect(BACK).toBeGreaterThan(PLAYER_RADIUS + 0.1);
  });

  it('ridden into a wall, the head stops at it (the rider alone went on to the wall)', () => {
    for (const body of [false, true]) {
      const t = rider(body);
      t.steer({ x: 1, y: 0 });
      for (let k = 0; k < 240; k++) t.update(1 / 60);
      // the east wall's face is at x = 29
      if (body) expect(t.player.x + FRONT).toBeLessThanOrEqual(29 + 1e-6);
      else expect(t.player.x + FRONT).toBeGreaterThan(29.2);
    }
  });

  it('backing into a corner and turning round, the rump never goes into a wall', () => {
    const t = rider(true, { x: 27.9, y: 6.5 }, 0);
    // face the wall, then turn right round to ride away: the turn pivots along the way, the parts always inside
    for (const dir of [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }]) {
      t.steer(dir);
      for (let k = 0; k < 90; k++) {
        t.update(1 / 60);
        const yaw = t.player.yaw ?? 0;
        for (const q of BODY) {
          const px = t.player.x + Math.cos(yaw) * q.along;
          const py = t.player.y + Math.sin(yaw) * q.along;
          expect(px + q.r).toBeLessThanOrEqual(29 + 1e-6);
          expect(px - q.r).toBeGreaterThanOrEqual(1 - 1e-6);
          expect(py + q.r).toBeLessThanOrEqual(13 + 1e-6);
          expect(py - q.r).toBeGreaterThanOrEqual(1 - 1e-6);
        }
      }
    }
    // and it got away from the wall
    expect(t.player.x).toBeLessThan(27);
  });

  it('on foot again, the circle is all (no body left behind)', () => {
    const t = rider(true);
    t.setRideBody(null);
    t.setRideSpeed(null);
    t.steer({ x: 1, y: 0 });
    for (let k = 0; k < 600; k++) t.update(1 / 60);
    expect(t.player.x).toBeGreaterThan(29 - PLAYER_RADIUS - 0.05);
  });
});

// (owner, 2026-12-23: a horse ridden into something in Westbay is shouted at; streets/streetsWorld.ts)
describe('a horse ridden into something counts as hitting it', () => {
  /** Ridden east for `secs` seconds: whether `hit` was ever true while the "at speed" window was open. */
  function ride(t: TownSim, hit: (t: TownSim, pace: Pace, dt: number) => boolean, secs = 2): boolean {
    let pace = freshPace(t.placed);
    let any = false;
    t.steer({ x: 1, y: 0 });
    for (let k = 1; k <= secs * 60; k++) {
      const dt = 1 / 60;
      t.update(dt);
      pace = paceStep(pace, t.player, k * dt, dt, t.placed);
      if (hitting(pace, k * dt) && hit(t, pace, dt)) any = true;
      pace = { ...pace, prev: { x: t.player.x, y: t.player.y } };
    }
    return any;
  }

  it('a car head-on: its head touches it, the rider alone never would', () => {
    const car = { x: 25, y: 6.5 };
    for (const withParts of [true, false]) {
      const t = rider(true);
      t.extraBodies = [{ ...car, gap: CAR_BODY_GAP }];
      // (as it meets it: since 2026-12-24 the horse then slides along the car, and the rider comes alongside)
      expect(ride(t, (s) => touching(s.player, PLAYER_RADIUS, withParts ? s.rideParts() : [], car, CAR_BODY_GAP + 0.12), 0.85)).toBe(withParts);
    }
  });

  it('a wall at full speed: found past its head', () => {
    const slam = (nosed: boolean) => {
      const t = rider(true);
      t.setRideSpeed(8.8);
      return ride(t, (s, pace, dt) => {
        const nose = nosed ? Math.max(...s.rideParts().map((q) => Math.hypot(q.x - s.player.x, q.y - s.player.y))) : 0;
        return !!pace.prev && wallSlam(pace.prev, s.player, 0, pace.peak, dt, (x, y) => !bodyFits(x + nose, y, PLAYER_RADIUS, WORLD));
      });
    };
    expect(slam(true)).toBe(true);
    expect(slam(false)).toBe(false);
  });

  it('on foot there are no parts', () => {
    const t = rider(true);
    expect(t.rideParts().length).toBe(BODY.length);
    t.setRideBody(null);
    expect(t.rideParts()).toEqual([]);
  });
});
