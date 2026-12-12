// A driver and somebody of the town come to blows in the street, for the learner to watch (owner, 2026-12-12: "sao
// mấy thằng npc chặn đường người khác không bị đấm?", "cho tài xế đấm luôn npc chứ", "tụi nó đấm nhau cho tao xem,
// lâu lâu có ẩu đả mới giống thật"). A resident stood in a car's lane holding it up, or now and then one walking past
// a stopped car: the driver gets out, they trade lines and punches in turn, the passer-by goes off to the kerb and the
// driver back to the car. Nobody is hurt for good, nothing is scored. Pure steps: streetsWorld runs it, draws the
// driver (traffic.ts), plays the passer-by's punch (the engine) and says the lines (data/city/brawlLines.ts).

import type { Pt } from '../../../core/town/traffic';
import { doorOf } from './fight';

export type BrawlPhase = 'out' | 'fight' | 'back' | 'done';

export interface Brawl {
  /** The car the driver came out of (held while they are out), and the resident they fight. */
  carId: number;
  rid: string;
  car: Pt;
  carHeading: number;
  /** The driver, on foot. */
  x: number;
  y: number;
  heading: number;
  phase: BrawlPhase;
  /** Punches thrown so far (the driver's even, the passer-by's odd). */
  swings: number;
  /** Seconds to the next punch; seconds left of the driver's punch now (0: none). */
  cool: number;
  punch: number;
  /** Seconds left of the driver taking the passer-by's punch (0: none). */
  hurt: number;
}

/** Punches in all: driver, passer-by, driver, passer-by, driver. */
export const BRAWL_SWINGS = 5;
/** Between two punches (s). */
export const BRAWL_EVERY = 1.15;
/** They square up this near (tiles). */
export const BRAWL_NEAR = 0.5;
/** The driver on foot (tiles/s). */
export const BRAWL_SPEED = 2.4;
/** A punch shows this long. */
export const BRAWL_PUNCH = 0.6;
/** A passer-by this far from the car (wandered off, gone inside): the driver gives up and goes back. */
export const BRAWL_GIVE_UP = 6;

export function startBrawl(carId: number, rid: string, car: Pt, carHeading: number): Brawl {
  const door = doorOf(car, carHeading);
  return { carId, rid, car: { ...car }, carHeading, x: door.x, y: door.y, heading: carHeading, phase: 'out', swings: 0, cool: 0.4, punch: 0, hurt: 0 };
}

export type BrawlEvent = 'squareUp' | 'driverPunch' | 'theirPunch' | 'over' | 'done';

function toward(b: Brawl, to: Pt, dt: number, near: number): boolean {
  const d = Math.hypot(to.x - b.x, to.y - b.y);
  if (d <= near) return true;
  const go = Math.min(d - near, BRAWL_SPEED * dt);
  b.heading = Math.atan2(to.y - b.y, to.x - b.x);
  b.x += ((to.x - b.x) / d) * go;
  b.y += ((to.y - b.y) / d) * go;
  return d - go <= near + 1e-6;
}

/** One frame: `them` is where the passer-by stands (null: gone, inside or away). */
export function brawlStep(b0: Brawl, dt: number, them: Pt | null): { brawl: Brawl; events: BrawlEvent[] } {
  const b: Brawl = { ...b0, car: { ...b0.car } };
  const events: BrawlEvent[] = [];
  b.punch = Math.max(0, b.punch - dt);
  b.hurt = Math.max(0, b.hurt - dt);
  const gone = !them || Math.hypot(them.x - b.car.x, them.y - b.car.y) > BRAWL_GIVE_UP;
  if ((b.phase === 'out' || b.phase === 'fight') && gone) {
    b.phase = 'back';
    b.punch = 0;
    events.push('over');
  }
  if (b.phase === 'out' && them) {
    if (toward(b, them, dt, BRAWL_NEAR)) {
      b.phase = 'fight';
      b.cool = 0.5;
      events.push('squareUp');
    }
  } else if (b.phase === 'fight' && them) {
    b.heading = Math.atan2(them.y - b.y, them.x - b.x);
    b.cool -= dt;
    if (b.cool <= 0) {
      if (b.swings >= BRAWL_SWINGS) {
        b.phase = 'back';
        events.push('over');
      } else {
        if (b.swings % 2 === 0) {
          b.punch = BRAWL_PUNCH;
          events.push('driverPunch');
        } else {
          b.hurt = BRAWL_PUNCH;
          events.push('theirPunch');
        }
        b.swings += 1;
        b.cool = BRAWL_EVERY;
      }
    }
  }
  if (b.phase === 'back') {
    if (toward(b, doorOf(b.car, b.carHeading), dt, 0.04)) {
      b.phase = 'done';
      events.push('done');
    }
  }
  return { brawl: b, events };
}
