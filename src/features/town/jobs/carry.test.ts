// The way a job drives (./carry.ts): whatever puts the learner off it, they get there, or the job is given up.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MapSnapshot, TravelTarget } from '../engine/stage';
import { carry } from './carry';

const TO: TravelTarget = { kind: 'tile', x: 9, y: 9 };

/** A stage with one walk at a time: `arrive` ends it well, `drop` as getting off a vehicle does (its `then` never runs). */
function fakeStage(o: { walks?: boolean; warps?: boolean } = {}) {
  let then: (() => void) | undefined;
  let goal: { x: number; y: number } | null = null;
  const s = {
    sent: [] as string[],
    away: false,
    travelTo: (_t: TravelTarget, mode: 'walk' | 'warp', done?: () => void) => {
      if ((mode === 'walk' ? o.walks : o.warps) === false) return false;
      s.sent.push(mode);
      then = done;
      goal = { x: 9, y: 9 };
      return true;
    },
    mapSnapshot: () => ({ goal, away: s.away }) as unknown as MapSnapshot,
    arrive: () => {
      goal = null;
      then?.();
    },
    drop: () => {
      goal = null;
      then = undefined;
    },
  };
  return s;
}

describe('a job drives to a place', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const go = (s: ReturnType<typeof fakeStage> | null, o: { alive?: () => boolean; held?: () => boolean } = {}) => {
    const st = { there: false };
    void carry({ stage: () => s, target: TO, alive: o.alive ?? (() => true), held: o.held ?? (() => false) }).then(() => (st.there = true));
    return st;
  };

  it('is over on arrival', async () => {
    const s = fakeStage();
    const r = go(s);
    await vi.advanceTimersByTimeAsync(5000);
    expect(r.there).toBe(false);
    s.arrive();
    await vi.advanceTimersByTimeAsync(0);
    expect(r.there).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.sent).toEqual(['walk']);
  });

  it('getting off the vehicle (the button, a crash, a wreck) sends the learner on: the ride is never stuck', async () => {
    const s = fakeStage();
    const r = go(s);
    s.drop();
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.sent).toEqual(['walk', 'walk']);
    s.arrive();
    await vi.advanceTimersByTimeAsync(0);
    expect(r.there).toBe(true);
  });

  it('waits while something else has them (the ambulance, a panel, a dip to dark), then goes on', async () => {
    const s = fakeStage();
    let held = true;
    go(s, { held: () => held });
    s.drop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.sent).toHaveLength(1);
    held = false;
    s.away = true;
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.sent).toHaveLength(1);
    s.away = false;
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.sent).toHaveLength(2);
  });

  it('a walk that keeps being dropped ends in a warp', async () => {
    const s = fakeStage();
    go(s);
    for (let i = 0; i < 4; i++) {
      s.drop();
      await vi.advanceTimersByTimeAsync(1000);
    }
    expect(s.sent[s.sent.length - 1]).toBe('warp');
  });

  it('given up: it sends nobody anywhere any more', async () => {
    const s = fakeStage();
    let alive = true;
    const r = go(s, { alive: () => alive });
    alive = false;
    s.drop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(s.sent).toHaveLength(1);
    expect(r.there).toBe(true);
  });

  it('no stage, or no way at all: the job goes on', async () => {
    const none = go(null);
    const shut = go(fakeStage({ walks: false, warps: false }));
    await vi.advanceTimersByTimeAsync(0);
    expect([none.there, shut.there]).toEqual([true, true]);
  });
});
