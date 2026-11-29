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

export interface Pace {
  /** Where the learner was at the last frame (null: start afresh). */
  prev: Pt | null;
  /** Smoothed speed (tiles/s). */
  speed: number;
  /** Until when (the streets' own clock, s) touching something counts as hitting it. */
  fastUntil: number;
  /** The sim's count of placements at the last frame. */
  placed: number;
}

export const freshPace = (placed = 0): Pace => ({ prev: null, speed: 0, fastUntil: -1, placed });

/** Nothing measured: after a jump, in a room. The window is shut. */
export const paceReset = (s: Pace, placed = s.placed): Pace => ({ prev: null, speed: 0, fastUntil: -1, placed });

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
  return { ...s, speed, fastUntil: speed > HIT_SPEED ? t + HIT_WINDOW : s.fastUntil };
}

/** Whether touching something now counts as hitting it. */
export const hitting = (s: Pace, t: number): boolean => t < s.fastUntil;
