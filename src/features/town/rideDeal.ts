// Getting on a vehicle parked about, as the page does it (core/town/rideTerms.ts the rules, ./rideStore the writes;
// docs/town.md §7 "Riding"): the gate the stage asks before every way on (the button, E, a tap that walked there)
// borrows or pays the rent; "Lấy luôn" takes it past the gate and deals with what follows (the keeper's shout, the
// friendship, Westbay's heat).

import { HEAT_MAX } from '../../core/town/heat';
import { noteTake, payRent, rideTermsNow } from '../../core/town/rideStore';
import { RIDE_RENT_XU, type TakeOutcome } from '../../core/town/rideTerms';
import type { ParkedRide } from './engine/stage';
import { getHeat, setHeat } from './jobs/heatStore';

/** The gate: true = on (lent, or the rent paid now); false = not now (too few xu). `paid` is told the xu taken. */
export function rideGate(city: boolean, paid?: (xu: number) => void): (p: ParkedRide) => boolean {
  return (p) => {
    const t = rideTermsNow(p.keeper, city);
    if (t.main === 'borrow') return true;
    if (!t.can || !payRent()) return false;
    paid?.(RIDE_RENT_XU);
    return true;
  };
}

/** Taken without asking: the friendship and the day's note written, Westbay's heat raised. The caller gets on. */
export function takeParked(p: ParkedRide, city: boolean): TakeOutcome {
  const out = noteTake(p.keeper, city, p.sees);
  if (out.heat > 0) setHeat(Math.min(HEAT_MAX, getHeat() + out.heat));
  return out;
}

/** What of the stage "Lấy luôn" uses. */
export interface TakeStage {
  setRideGate?: (gate: ((p: ParkedRide) => boolean) | null) => void;
  toggleRide: (force?: boolean) => boolean;
}

/**
 * "Lấy luôn": on the vehicle in reach without paying, and only once really on it, what follows (takeParked) for the
 * vehicle the stage actually put the learner on (read through a one-time gate, not the button's last reading). Null:
 * not on (none in reach, a talk, a dip), or on one that was not a parked one (the learner's own): nothing follows.
 * `gate` is the page's usual gate, put back after.
 */
export function takeRide(stage: TakeStage | null | undefined, city: boolean, gate: ((p: ParkedRide) => boolean) | null): { parked: ParkedRide; out: TakeOutcome } | null {
  if (!stage?.setRideGate) return null;
  let got: ParkedRide | null = null;
  stage.setRideGate((p) => {
    got = p;
    return true;
  });
  let on = false;
  try {
    on = stage.toggleRide();
  } finally {
    stage.setRideGate(gate);
  }
  // (set inside the gate: a cast, as the compiler does not follow the call)
  const parked = got as ParkedRide | null;
  if (!on || !parked) return null;
  return { parked, out: takeParked(parked, city) };
}
