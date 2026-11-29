// IO of the learner's own house (./home.ts; docs/town.md "Nhà riêng"): buying the house and the things in it through the
// town's xu store (./store buyTownItem: town-progress `bought`), the day's guest (the day's set `heard`), and the tape
// of the town's lines missed (the hideout's tape, ./hideoutStore talkTape, with the town's refs instead of Westbay's).

import { HOME_ID } from '../../data/townHome';
import { isRelistenRef, type TapeCard } from './hideout';
import { talkTape } from './hideoutStore';
import { GUEST_MARK, guestToday, homeBuyCheck, ownsHome } from './home';
import { townDay, updateDaily } from './progress';
import { buyTownItem, commitTown, loadTownProgress, townDevice, type TownBuyResult } from './store';

export type HomeBuy = TownBuyResult | { ok: false; reason: 'no-house' };

/** Buy the house (the store refuses when short of xu or when it is owned: nothing is written then). */
export function buyHome(): TownBuyResult {
  return buyTownItem(HOME_ID);
}

/** Buy a thing for the house: only once the house is the learner's, each thing once. */
export function buyHomeItem(id: string): HomeBuy {
  const check = homeBuyCheck(loadTownProgress().bought, id);
  if (!check.ok && check.reason === 'no-house') return { ok: false, reason: 'no-house' };
  return buyTownItem(id);
}

/** The house is the learner's now. */
export function homeOwned(): boolean {
  return ownsHome(loadTownProgress().bought);
}

/**
 * A resident is asked round today (one a day, on any browser): written in the day's set before the talk, so a second
 * guest is refused even if the talk is left halfway. False when somebody came already today.
 */
export function inviteGuest(placeId: string, now: number = Date.now()): boolean {
  const p = loadTownProgress();
  if (!ownsHome(p.bought) || guestToday(p, now)) return false;
  const next = updateDaily(p, townDay(now), townDevice(), (d) => ({ ...d, heard: [...(d.heard ?? []), GUEST_MARK + placeId] }), false);
  return commitTown(next, now).saved;
}

/** The town's own lines missed (stories, quick chats, married life…): the house's tape, the newest first. */
export function homeTape(now: number = Date.now()): TapeCard[] {
  return talkTape(now, (ref) => !isRelistenRef(ref));
}
