// A horse ridden among things goes on smoothly (rideMove.ts, sim.ts TownSim.moveLong; docs/town.md §51). Owner, 2026-12-24:
// "chạy ngựa trong thành phố tông vào cảnh vật này nọ nó cứ giật giật khó chịu quá".
import { describe, expect, it } from 'vitest';
import { distanceTo } from '../../../core/town/colliders';
import { collidersIn, onLand } from '../../../core/town/map';
import { CITY_WORLD } from '../../../data/cityWorld';
import type { Collider, TownWorld } from '../../../data/townWorld';
import { RIDES } from '../three/scene/vehicles3d';
import { rideAhead, RideView } from './rideMove';
import { bodyFits, PLAYER_RADIUS, TownSim } from './sim';

const BODY = RIDES.horse.body ?? [];
const WHOLE = [{ along: 0, r: PLAYER_RADIUS }, ...BODY];
const NOSE = Math.max(...BODY.map((q) => q.along + q.r));
const DT = 1 / 60;
/** The farm's horse, and the white one of the garage (data/townGarage.ts), which the owner rides. */
const PACES = [RIDES.horse.speed, 8.8];

const turn = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));

interface Ride {
  sim: TownSim;
  /** Times it stood and set off again. */
  stops: number;
  /** Frames it was moved much further than its pace carries it. */
  jumps: number;
  /** The longest of those moves (tiles). */
  longest: number;
  /** Frames any part of it was inside something, and the slowest pace after the first half second. */
  inside: number;
  slowest: number;
  /** How far it turned in all (radians). */
  turned: number;
}

function ride(world: TownWorld, at: { x: number; y: number }, yaw: number, way: number, speed: number, secs: number, body: typeof BODY | null = BODY): Ride {
  const sim = new TownSim(world, () => 0.5, world.start);
  for (const r of sim.residents.values()) r.hidden = true;
  sim.setRideSpeed(speed);
  sim.setRideBody(body);
  sim.placePlayer(at, yaw);
  sim.steer({ x: Math.cos(way), y: Math.sin(way) });
  const o: Ride = { sim, stops: 0, jumps: 0, longest: 0, inside: 0, slowest: Infinity, turned: 0 };
  let x = at.x;
  let y = at.y;
  let faced = yaw;
  let stood = false;
  for (let f = 0; f < secs * 60; f++) {
    sim.update(DT);
    const p = sim.player;
    const m = Math.hypot(p.x - x, p.y - y);
    const v = m / DT;
    if (v > speed * 1.15) {
      o.jumps++;
      o.longest = Math.max(o.longest, m);
    }
    if (f > 30) {
      o.slowest = Math.min(o.slowest, v);
      if (v < 0.4) stood = true;
      else if (v > 1.2 && stood) {
        o.stops++;
        stood = false;
      }
    }
    const now = p.yaw ?? 0;
    o.turned += Math.abs(turn(faced, now));
    if ((body ? WHOLE : [WHOLE[0]]).some((q) => !bodyFits(p.x + Math.cos(now) * q.along, p.y + Math.sin(now) * q.along, q.r - 0.02, world))) o.inside++;
    faced = now;
    x = p.x;
    y = p.y;
  }
  return o;
}

const ROWS = ['##############################', ...Array.from({ length: 28 }, () => '#............................#'), '##############################'];
const field = (colliders: Collider[] = []): TownWorld => ({ size: ROWS[0].length, rows: ROWS, places: [], props: [], decorations: {} as TownWorld['decorations'], plaza: { x: 1, y: 1, r: 0 }, start: { x: 2, y: 6 }, ...(colliders.length > 0 ? { colliders } : {}) });

describe('a horse ridden up to something', () => {
  it('along a wall met aslant: it runs along it, at full pace, turned once', () => {
    for (const speed of PACES) {
      // 40° off the east wall (x = 29)
      const r = ride(field(), { x: 24, y: 5 }, 0.87, 0.87, speed, 2.4);
      expect(r.slowest).toBeGreaterThan(speed * 0.8);
      expect(r.turned).toBeLessThan(1);
      expect(r.inside).toBe(0);
      expect(r.sim.player.y).toBeGreaterThan(15);
    }
  });

  it('straight at a wall: it goes up to it and stands there, still', () => {
    for (const speed of PACES) {
      const r = ride(field(), { x: 24, y: 10 }, 0, 0, speed, 3);
      expect(r.stops).toBe(0);
      expect(r.jumps).toBe(0);
      expect(r.turned).toBeLessThan(0.05);
      const nose = r.sim.player.x + NOSE;
      expect(nose).toBeGreaterThan(28.9);
      expect(nose).toBeLessThanOrEqual(29 + 2e-3);
    }
  });

  it('sees a way round only where there is one', () => {
    const none = { side: 0, off: 0, shut: false };
    const at = (x: number) => new RideView(x, 10, WHOLE, 1, field(), [], []);
    expect(rideAhead(at(20), 0, NOSE, 1, none)).toEqual({ side: 0, off: 0, shut: false });
    expect(rideAhead(at(28.2), 0, NOSE, 1, none).shut).toBe(true);
    // somebody standing in the way, a little to its left: round their right
    const who = [{ x: 21.2, y: 10.05, gap: 0.45 }];
    const aim = rideAhead(new RideView(20, 10, WHOLE, 1, field(), who, who), 0, NOSE, 1, none);
    expect(aim.shut).toBe(false);
    expect(aim.off).toBeLessThan(-0.1);
    expect(aim.off).toBeGreaterThan(-0.8);
  });
});

describe('the end of a jetty', () => {
  it('nothing ridden goes off the planks into the bay', () => {
    for (const [speed, body] of [[7.2, BODY], [8.8, BODY], [5.6, null], [12, null]] as const) {
      for (const way of [Math.PI / 2, 1.35, 1.8]) {
        const r = ride(CITY_WORLD, { x: 39.5, y: 60.5 }, Math.PI / 2, way, speed, 2.5, body);
        expect(onLand(CITY_WORLD, r.sim.player.x, r.sim.player.y), `${speed} ${way}`).toBe(true);
        expect(r.inside, `${speed} ${way}`).toBe(0);
      }
    }
  });
});

describe('a bike or a car ridden at things', () => {
  // (2026-12-25: the nose went left and right rounding them, and a fast car stood at every other thing)
  it('gets by them, hardly turned, on all but a few', () => {
    let seed = 5;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), seed / 0x7fffffff);
    const things = collidersIn(CITY_WORLD).filter((c) => c.kind === 'circle' && c.r < 1);
    let rides = 0;
    let stood = 0;
    let turned = 0;
    let inside = 0;
    while (rides < 40) {
      const c = things[Math.floor(rnd() * things.length)];
      if (c.kind !== 'circle') continue;
      const a = rnd() * Math.PI * 2;
      const at = { x: c.x + Math.cos(a) * 2.5, y: c.y + Math.sin(a) * 2.5 };
      if (!bodyFits(at.x, at.y, 0.7, CITY_WORLD)) continue;
      const r = ride(CITY_WORLD, at, a + Math.PI, a + Math.PI, [5.6, 9.8, 12][rides % 3], 2, null);
      rides++;
      if (r.sim.player.v < 0.4) stood++;
      turned += r.turned;
      inside += r.inside;
    }
    expect(inside).toBe(0);
    expect(stood).toBeLessThan(rides * 0.25);
    expect(turned / rides).toBeLessThan(4.5);
  });
});

describe('a horse ridden through Westbay, straight at its things', () => {
  // (before: 4.3 stops and starts a ride, moved aside at once by up to 0.36 tiles)
  it('goes round or along them, hardly ever standing, never moved aside at once', () => {
    let seed = 5;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), seed / 0x7fffffff);
    const things = collidersIn(CITY_WORLD).filter((c) => c.kind === 'box' || c.r < 1);
    let rides = 0;
    let stops = 0;
    let jumps = 0;
    let longest = 0;
    while (rides < 60) {
      const c = things[Math.floor(rnd() * things.length)];
      const cx = c.kind === 'circle' ? c.x : c.x0 + rnd() * (c.x1 - c.x0);
      const cy = c.kind === 'circle' ? c.y : c.y0 + rnd() * (c.y1 - c.y0);
      const a = rnd() * Math.PI * 2;
      const d = 2 + rnd() * 1.5;
      const at = { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d };
      if (!bodyFits(at.x, at.y, 0.7, CITY_WORLD) || distanceTo(c, at.x, at.y) < 0.7) continue;
      const yaw = Math.atan2(cy - at.y, cx - at.x) + (rnd() - 0.5) * 0.5;
      const r = ride(CITY_WORLD, at, yaw, yaw, PACES[rides % 2], 2.5);
      rides++;
      stops += r.stops;
      jumps += r.jumps;
      longest = Math.max(longest, r.longest);
    }
    expect(stops).toBeLessThan(rides * 0.4);
    expect(jumps).toBeLessThan(rides * 0.2);
    expect(longest).toBeLessThan(0.22);
  });
});
