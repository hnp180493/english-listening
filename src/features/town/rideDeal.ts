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
