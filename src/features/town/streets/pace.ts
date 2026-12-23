// How fast the learner moves through Westbay's streets, for "a car or a thing of the street hit at speed"
// (./streetsWorld.ts; docs/town.md §28). Pure: the speed is measured from one frame's position to the next, smoothed,
// and a moment over HIT_SPEED opens a short window in which touching something counts as hitting it.
//
// A jump is not a speed (QA 2026-11-29, NEW-M7): when the learner is put somewhere at once ("Đến ngay", a room's door,
// a job placing them: TownSim counts each `placed`) or the position leaps further than a frame can carry anybody, the
// measure starts again from nothing and any open window is shut, so landing beside a car or a bench is never a hit.

export interface Pt {
  x: number;
  y: number;
}

/** Riding faster than this (tiles/s) a moment ago, touching something counts as hitting it. */
export const HIT_SPEED = 1.8;
/** How long the window stays open after the last moment over HIT_SPEED (s). */
export const HIT_WINDOW = 0.4;
/** A frame's move longer than this (tiles) is a jump, not a ride. */
export const JUMP = 2.5;
/** Same as core/town/accident.ts ACCIDENT_SPEED: a wall hit slower than this is not a tumble. */
const SLAM_SPEED = 7;

export interface Pace {
  /** Where the learner was at the last frame (null: start afresh). */
  prev: Pt | null;
  /** Smoothed speed (tiles/s). */
  speed: number;
  /** Until when (the streets' own clock, s) touching something counts as hitting it. */
  fastUntil: number;
  /**
   * The fastest smoothed speed while the hit window is open. A wall stops the ride in one frame, so the speed read
   * after the stop is already low; the crash is judged on this.
   */
  peak: number;
  /** The sim's count of placements at the last frame. */
  placed: number;
}

export const freshPace = (placed = 0): Pace => ({ prev: null, speed: 0, fastUntil: -1, peak: 0, placed });

/** Nothing measured: after a jump, in a room. The window is shut. */
export const paceReset = (s: Pace, placed = s.placed): Pace => ({ prev: null, speed: 0, fastUntil: -1, peak: 0, placed });

/**
 * One frame at the streets' time `t` (s, after this frame's `dt`): the learner is at `at`, the sim has placed them
 * `placed` times so far. `prev` is kept as it was (the offence checks still read the move from it; the caller sets it
 * to `at` at the frame's end), except after a jump, when it is null.
 */
export function paceStep(s: Pace, at: Pt, t: number, dt: number, placed: number): Pace {
  if (placed !== s.placed || (s.prev && Math.hypot(at.x - s.prev.x, at.y - s.prev.y) > JUMP)) return paceReset(s, placed);
  let speed = s.speed;
  if (s.prev && dt > 0) {
    const v = Math.hypot(at.x - s.prev.x, at.y - s.prev.y) / dt;
    speed += (v - speed) * Math.min(1, dt * 8);
  }
  const fastUntil = speed > HIT_SPEED ? t + HIT_WINDOW : s.fastUntil;
  const peak = speed > HIT_SPEED ? Math.max(s.peak, speed) : t < fastUntil ? s.peak : 0;
  return { ...s, speed, fastUntil, peak };
}

/** The speed a crash is judged on: the peak while the hit window is open, else the speed now. */
export const crashSpeed = (s: Pace, t: number): number => (hitting(s, t) ? Math.max(s.speed, s.peak) : s.speed);

/**
 * A ride that stopped against something solid. Letting the keys go also stops at once, so the stop alone is not a
 * crash: the body must be hard against a solid just ahead, on the way it was going.
 */
export function wallSlam(prev: Pt, at: Pt, heading: number, peak: number, dt: number, solidAhead: (x: number, y: number) => boolean): boolean {
  if (peak < SLAM_SPEED || dt <= 0) return false;
  const moved = Math.hypot(at.x - prev.x, at.y - prev.y);
  if (moved >= peak * dt * 0.4) return false;
  const dx = at.x - prev.x;
  const dy = at.y - prev.y;
  const h = moved > 0.02 ? Math.atan2(dy, dx) : heading;
  return solidAhead(at.x + Math.cos(h) * 0.28, at.y + Math.sin(h) * 0.28);
}

/** Whether touching something now counts as hitting it. */
export const hitting = (s: Pace, t: number): boolean => t < s.fastUntil;

/**
 * Whether the rider is touching something: their own circle (radius `body`) with its middle within `reach` of it, or, on
 * a horse, a part of its body (TownSim.rideParts) as near. Its head stops at a car long before the rider's circle gets
 * there, so without the parts a horse ridden straight into one never counted as hitting it (2026-12-23).
 */
export function touching(at: Pt, body: number, parts: readonly (Pt & { r: number })[], target: Pt, reach: number): boolean {
  if (Math.hypot(target.x - at.x, target.y - at.y) < reach) return true;
  return parts.some((q) => Math.hypot(target.x - q.x, target.y - q.y) < reach - body + q.r);
}

/** A hit is head-on when the way the learner was going points at what they hit (within about 40°). */
export const HEAD_ON_COS = 0.77;
export function headOn(prev: Pt | null, at: Pt, target: Pt): boolean {
  if (!prev) return false;
  const mx = at.x - prev.x;
  const my = at.y - prev.y;
  const tx = target.x - at.x;
  const ty = target.y - at.y;
  const m = Math.hypot(mx, my);
  const t = Math.hypot(tx, ty);
  if (m < 1e-6 || t < 1e-6) return false;
  return (mx * tx + my * ty) / (m * t) >= HEAD_ON_COS;
}
