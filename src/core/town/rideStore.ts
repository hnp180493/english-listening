// The terms of a vehicle parked about, read from and written to the learner's progress (./rideTerms.ts; docs/town.md §7
// "Riding"). No new stored key: a rent is paid like a fine (town-progress `fines`, per browser, counted in what was
// spent: ./economy.ts spentTotal; the store's `bought` list is capped and is not for a fee paid every ride), and
// "took X's vehicle today" is the daily set `heard` (`ride-took-<keeper>`), as the other once-a-day rules.

import { ADMIN } from '../admin';
import { sceneOwner } from './city';
import { loadTownCity } from './cityStore';
import { balance } from './economy';
import { addFriendPoints, friendHearts } from './friendship';
import { addFine, townDay, updateDaily } from './progress';
import { RIDE_RENT_XU, rideTerms, takeOutcome, tookId, type RideTerms, type TakeOutcome } from './rideTerms';
import { commitTown, loadTownProgress, townDevice } from './store';
import { scenesHeard } from './worldStore';

/** One of the keeper's Westbay scenes was heard (ct-rico-1 …). */
function metInCity(keeper: string): boolean {
  try {
    return Object.keys(loadTownCity().heard).some((id) => sceneOwner(id) === keeper);
  } catch {
    return false;
  }
}

/** The learner took `keeper`'s vehicle today, in front of them (any browser). */
export function tookToday(keeper: string | null, now: number = Date.now()): boolean {
  return !!keeper && scenesHeard(loadTownProgress(), townDay(now)).includes(tookId(keeper));
}

/** The terms now for a vehicle kept by `keeper` (null: nobody), in the town or in Westbay. */
export function rideTermsNow(keeper: string | null, city: boolean, now: number = Date.now()): RideTerms {
  const progress = loadTownProgress();
  return rideTerms({
    keeper,
    city,
    hearts: keeper && !city ? friendHearts(progress, keeper, now) : 0,
    met: !!keeper && city && metInCity(keeper),
    tookToday: tookToday(keeper, now),
    balance: balance(progress),
    admin: ADMIN,
  });
}

/** Pay one ride. False (nothing taken): not enough xu. */
export function payRent(now: number = Date.now()): boolean {
  const progress = loadTownProgress();
  if (balance(progress) < RIDE_RENT_XU) return false;
  commitTown(addFine(progress, townDevice(), RIDE_RENT_XU), now);
  return true;
}

/**
 * The vehicle was taken without asking: what follows (./rideTerms.ts takeOutcome), the friendship and the day's note
 * written here; the shout and the heat are the caller's (features/town/rideDeal.ts). Never throws.
 */
export function noteTake(keeper: string | null, city: boolean, sees: boolean, now: number = Date.now()): TakeOutcome {
  const out = takeOutcome({ keeper, city, sees, tookToday: tookToday(keeper, now) });
  if (ADMIN || !keeper || (!out.note && out.friendLoss === 0)) return out;
  try {
    const device = townDevice();
    let next = loadTownProgress();
    if (out.note) next = updateDaily(next, townDay(now), device, (d) => ({ ...d, heard: [...(d.heard ?? []), tookId(keeper)] }), false);
    if (out.friendLoss > 0) next = addFriendPoints(next, keeper, -out.friendLoss, device).progress;
    commitTown(next, now);
  } catch {
    // best effort: the ride goes on all the same
  }
  return out;
}
