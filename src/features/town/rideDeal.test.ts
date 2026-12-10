// "Lấy luôn" against a fake stage (./rideDeal.ts takeRide): what follows a take is written only once the stage really
// put the learner on, for the vehicle it put them on, and the page's gate is put back after.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParkedRide } from './engine/stage';
import { takeRide } from './rideDeal';

const noteTake = vi.fn((keeper: string | null, city: boolean, sees: boolean) => ({ shout: sees && keeper !== null, friendLoss: city ? 0 : 10, heat: city ? 3 : 0, note: true }));
let heat = 0;
vi.mock('../../core/town/rideStore', () => ({
  noteTake: (k: string | null, c: boolean, s: boolean) => noteTake(k, c, s),
  payRent: () => true,
  rideTermsNow: () => ({ main: 'rent', can: true, why: null, take: true }),
}));
vi.mock('./jobs/heatStore', () => ({
  getHeat: () => heat,
  setHeat: (n: number) => void (heat = n),
}));


type Gate = ((p: ParkedRide) => boolean) | null;

/** A stage with one vehicle in reach (or none), parked (with its keeper) or the learner's own; the gate as the engine asks it. */
function fakeStage(near: ParkedRide | 'own' | null, opts: { busy?: boolean } = {}) {
  let gate: Gate = null;
  const s = {
    on: false,
    gates: [] as Gate[],
    setRideGate: (g: Gate) => {
      gate = g;
      s.gates.push(g);
    },
    toggleRide: (force = false) => {
      if (!near || opts.busy) return false;
      if (near !== 'own' && !force && !(gate?.(near) ?? false)) return false;
      s.on = true;
      return true;
    },
  };
  return s;
}

const usual: Gate = () => false;

beforeEach(() => {
  noteTake.mockClear();
  heat = 0;
});

describe('takeRide', () => {
  it('on a kept vehicle: on, then what follows, for that vehicle; the gate put back', () => {
    const stage = fakeStage({ keeper: 'station', sees: true });
    const done = takeRide(stage, false, usual);
    expect(stage.on).toBe(true);
    expect(done).toEqual({ parked: { keeper: 'station', sees: true }, out: expect.objectContaining({ shout: true, friendLoss: 10 }) });
    expect(noteTake).toHaveBeenCalledTimes(1);
    expect(noteTake).toHaveBeenCalledWith('station', false, true);
    expect(stage.gates.at(-1)).toBe(usual);
  });

  it('Westbay: the heat goes up only once on', () => {
    const stage = fakeStage({ keeper: 'rico', sees: false });
    takeRide(stage, true, usual);
    expect(heat).toBe(3);
  });

  it('not on (a talk, a dip, nothing in reach): no penalty, no heat, the gate put back', () => {
    for (const stage of [fakeStage({ keeper: 'station', sees: true }, { busy: true }), fakeStage(null)]) {
      expect(takeRide(stage, true, usual)).toBeNull();
      expect(stage.on).toBe(false);
      expect(stage.gates.at(-1)).toBe(usual);
    }
    expect(noteTake).not.toHaveBeenCalled();
    expect(heat).toBe(0);
  });

  it('on the learner\'s own vehicle (no gate asked): nothing follows', () => {
    const stage = fakeStage('own');
    expect(takeRide(stage, false, usual)).toBeNull();
    expect(stage.on).toBe(true);
    expect(noteTake).not.toHaveBeenCalled();
  });

  it('a stage that takes no gate: not on, nothing follows', () => {
    expect(takeRide({ toggleRide: () => true }, false, usual)).toBeNull();
    expect(takeRide(null, false, usual)).toBeNull();
    expect(noteTake).not.toHaveBeenCalled();
  });

  it('a stage that throws while getting on: the gate is put back all the same', () => {
    const stage = fakeStage({ keeper: 'station', sees: true });
    stage.toggleRide = () => {
      throw new Error('lost context');
    };
    expect(() => takeRide(stage, false, usual)).toThrow();
    expect(stage.gates.at(-1)).toBe(usual);
    expect(noteTake).not.toHaveBeenCalled();
  });
});
