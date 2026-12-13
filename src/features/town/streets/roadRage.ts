// A driver held in the lane too long gets out and punches the learner (owner, 2026-12-12: "block lâu quá thì xuống
// đấm nhân vật luôn"). Pure steps: the streets layer walks this and the traffic layer draws the driver on foot.

import type { Pt } from '../../../core/town/traffic';

export type RagePhase = 'out' | 'walk' | 'punch' | 'back';

export interface RoadRage {
  carId: number;
  /** Where the car stays while the driver is out. */
  car: Pt;
  /** The car's heading, kept while the driver turns to walk. */
  carHeading: number;
  heading: number;
  x: number;
  y: number;
  phase: RagePhase;
  /** Seconds in the punch. */
  punchT: number;
  /** The shove has been dealt. */
  hit: boolean;
}

/** Held this long (s) and still there: the driver gets out. */
export const RAGE_AFTER = 7.2;
/** Walking pace on foot (tiles/s), under a run. */
export const RAGE_SPEED = 2.3;
/** Close enough to throw the punch. */
export const PUNCH_REACH = 0.62;
/** The punch lands this far into the swing (s). */
export const PUNCH_AT = 0.32;
export const PUNCH_LEN = 0.7;
/** How far the punch knocks the learner (tiles). */
export const SHOVE = 1.35;
/** The learner walked this far from the car: the driver gives up and gets back in. */
export const RAGE_GIVE_UP = 4.2;

/** The driver's door, on the seat's side of the car. */
export function doorOf(car: Pt, heading: number): Pt {
  return { x: car.x - Math.sin(heading) * -0.95, y: car.y + Math.cos(heading) * -0.95 };
}

export function startRage(carId: number, car: Pt, heading: number): RoadRage {
  const door = doorOf(car, heading);
  return { carId, car: { x: car.x, y: car.y }, carHeading: heading, heading, x: door.x, y: door.y, phase: 'walk', punchT: 0, hit: false };
}

function stepToward(r: RoadRage, to: Pt, dt: number): boolean {
  const d = Math.hypot(to.x - r.x, to.y - r.y);
  if (d < 0.04) {
    r.x = to.x;
    r.y = to.y;
    return true;
  }
  const go = Math.min(d, RAGE_SPEED * dt);
  r.x += ((to.x - r.x) / d) * go;
  r.y += ((to.y - r.y) / d) * go;
  r.heading = Math.atan2(to.y - r.y, to.x - r.x);
  return d - go < 0.04;
}

/**
 * One frame. `struck` is true on the frame the punch lands. `done` is true once the driver is back at the door.
 * `fits` says whether the learner can stand at a point (the shove uses it).
 */
export function rageStep(
  r0: RoadRage,
  dt: number,
  player: Pt,
  fits: (x: number, y: number) => boolean,
): { rage: RoadRage; struck: boolean; shove: Pt | null; done: boolean } {
  const r: RoadRage = { ...r0, car: { ...r0.car } };
  let struck = false;
  let shove: Pt | null = null;
  if (r.phase === 'walk') {
    if (Math.hypot(player.x - r.car.x, player.y - r.car.y) > RAGE_GIVE_UP) r.phase = 'back';
    else if (Math.hypot(player.x - r.x, player.y - r.y) <= PUNCH_REACH) {
      r.phase = 'punch';
      r.punchT = 0;
      r.heading = Math.atan2(player.y - r.y, player.x - r.x);
    } else stepToward(r, player, dt);
  }
  if (r.phase === 'punch') {
    r.punchT += dt;
    r.heading = Math.atan2(player.y - r.y, player.x - r.x);
    if (!r.hit && r.punchT >= PUNCH_AT) {
      r.hit = true;
      struck = true;
      const dx = player.x - r.x;
      const dy = player.y - r.y;
      const d = Math.hypot(dx, dy) || 1;
      const at = { x: player.x + (dx / d) * SHOVE, y: player.y + (dy / d) * SHOVE };
      if (fits(at.x, at.y)) shove = at;
    }
    if (r.punchT >= PUNCH_LEN) r.phase = 'back';
  }
  if (r.phase === 'back') {
    const home = doorOf(r.car, r.carHeading);
    if (stepToward(r, home, dt)) return { rage: r, struck, shove, done: true };
  }
  return { rage: r, struck, shove, done: false };
}
