// The learner's speed in Westbay's streets and the "hit at speed" window (./pace.ts). QA 2026-11-29, NEW-M7: a jump
// ("Đến ngay", a room's door, a job placing the learner) left the window open, so landing beside a car or a bench while
// riding counted as hitting it.
import { describe, expect, it } from 'vitest';
import { crashSpeed, freshPace, HIT_SPEED, HIT_WINDOW, hitting, paceReset, paceStep, wallSlam, type Pace, type Pt } from './pace';

const DT = 1 / 30;

/** Ride in a straight line at `v` tiles/s for `s` seconds from `from`; the frame's end sets prev as streetsWorld does. */
function ride(state: { pace: Pace; t: number; at: Pt }, v: number, s: number, placed: number): void {
  for (let i = 0; i < Math.round(s / DT); i++) {
    state.t += DT;
    state.at = { x: state.at.x + v * DT, y: state.at.y };
    state.pace = paceStep(state.pace, state.at, state.t, DT, placed);
    state.pace = { ...state.pace, prev: { ...state.at } };
  }
}

describe('riding at speed opens the window; a jump shuts it', () => {
  it('a fast ride opens it, a slow one does not, and it closes HIT_WINDOW after slowing down', () => {
    const fast = { pace: freshPace(), t: 0, at: { x: 0, y: 0 } };
    ride(fast, HIT_SPEED * 2, 1, 0);
    expect(hitting(fast.pace, fast.t)).toBe(true);
    const slow = { pace: freshPace(), t: 0, at: { x: 0, y: 0 } };
    ride(slow, HIT_SPEED * 0.5, 1, 0);
    expect(hitting(slow.pace, slow.t)).toBe(false);
    // stopped: the speed falls under HIT_SPEED within a few frames, then the window runs out
    ride(fast, 0, 1, 0);
    expect(hitting(fast.pace, fast.t)).toBe(false);
  });

  it('"Đến ngay" (the sim placed the learner) mid-ride: no hit on landing, nor in the frames after', () => {
    const s = { pace: freshPace(), t: 0, at: { x: 0, y: 0 } };
    ride(s, HIT_SPEED * 2, 1, 0);
    expect(hitting(s.pace, s.t)).toBe(true);
    // placed a little way off (not far enough to read as a jump by distance alone)
    s.t += DT;
    s.at = { x: s.at.x + 1, y: s.at.y + 1 };
    s.pace = paceStep(s.pace, s.at, s.t, DT, 1);
    expect(s.pace.prev).toBeNull();
    expect(hitting(s.pace, s.t)).toBe(false);
    s.pace = { ...s.pace, prev: { ...s.at } };
    // standing still beside a car for the next frames: never a hit (before the fix the window stayed open 0.4 s)
    for (let i = 0; i < Math.ceil(HIT_WINDOW / DT) + 2; i++) {
      s.t += DT;
      s.pace = paceStep(s.pace, s.at, s.t, DT, 1);
      expect(hitting(s.pace, s.t), `frame ${i}`).toBe(false);
      s.pace = { ...s.pace, prev: { ...s.at } };
    }
  });

  it('a leap further than a frame can carry anybody is a jump too', () => {
    const s = { pace: freshPace(), t: 0, at: { x: 0, y: 0 } };
    ride(s, HIT_SPEED * 2, 1, 0);
    s.t += DT;
    s.at = { x: s.at.x + 20, y: s.at.y };
    s.pace = paceStep(s.pace, s.at, s.t, DT, 0);
    expect(s.pace.prev).toBeNull();
    expect(s.pace.speed).toBe(0);
    expect(hitting(s.pace, s.t)).toBe(false);
  });

  it('a room (paceReset) shuts the window, so leaving the room beside a car is no hit', () => {
    const s = { pace: freshPace(), t: 0, at: { x: 0, y: 0 } };
    ride(s, HIT_SPEED * 2, 1, 0);
    // in the room the streets' clock stands still: before the fix the window was still open on the way out
    s.pace = paceReset(s.pace);
    expect(hitting(s.pace, s.t)).toBe(false);
    s.t += DT;
    s.pace = paceStep(s.pace, s.at, s.t, DT, 0);
    expect(hitting(s.pace, s.t)).toBe(false);
  });

  it('a hard stop keeps the peak while the window is open, so the crash is still judged fast', () => {
    const s = { pace: freshPace(), t: 0, at: { x: 0, y: 0 } };
    ride(s, 9, 1, 0);
    expect(s.pace.peak).toBeGreaterThan(8);
    // one frame that barely moves: the smoothed speed falls, the peak does not
    s.t += DT;
    s.at = { x: s.at.x + 0.01, y: s.at.y };
    s.pace = paceStep(s.pace, s.at, s.t, DT, 0);
    expect(s.pace.speed).toBeLessThan(9);
    expect(crashSpeed(s.pace, s.t)).toBeGreaterThan(8);
  });

  it('a wall slam is a hard stop against a solid ahead; letting go of the keys on open road is not', () => {
    const prev = { x: 10, y: 10 };
    const at = { x: 10.02, y: 10 };
    expect(wallSlam(prev, at, 0, 9, DT, () => true)).toBe(true);
    expect(wallSlam(prev, at, 0, 9, DT, () => false)).toBe(false);
    expect(wallSlam(prev, { x: 10.3, y: 10 }, 0, 9, DT, () => true)).toBe(false);
    expect(wallSlam(prev, at, 0, 5, DT, () => true)).toBe(false);
  });
});

describe('head-on (a hit that costs a car more, and the rare hospital)', () => {
  it('the way the learner was going points at what they hit', async () => {
    const { headOn } = await import('./pace');
    const prev = { x: 0, y: 0 };
    const at = { x: 1, y: 0 };
    expect(headOn(prev, at, { x: 2, y: 0.1 })).toBe(true);
    expect(headOn(prev, at, { x: 1.2, y: 1 })).toBe(false);
    expect(headOn(prev, at, { x: 0, y: 0 })).toBe(false);
    expect(headOn(null, at, { x: 2, y: 0 })).toBe(false);
    expect(headOn(at, at, { x: 2, y: 0 })).toBe(false);
  });
});
