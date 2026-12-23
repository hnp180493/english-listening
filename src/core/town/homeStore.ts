// IO of the learner's own house (./home.ts; docs/town.md "Nhà riêng"): buying the house and the things in it through the
// town's xu store (./store buyTownItem: town-progress `bought`), the day's guest (the day's set `heard`), and the tape
// of the town's lines missed (the hideout's tape, ./hideoutStore talkTape, with the town's refs instead of Westbay's).

import { HOME_ID } from '../../data/townHome';
import { isRelistenRef, type TapeCard } from './hideout';
import { talkTape } from './hideoutStore';
import { GUEST_MARK, guestToday, homeBuyCheck, ownsHome, VISIT_MARK, visitorToday, type HomeVisit } from './home';
import { TOWN_PLACES } from '../../data/town';
import { friendGold } from './friendship';
import type { TownLife } from './life';
import { moodNow } from './moodStore';
import { addEarned, addGiftCount, townDay, updateDaily, type TownProgress } from './progress';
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
 * guest is refused even if the talk is left halfway. False when somebody came already today, or when they are cross
 * with the learner (./moodStore: they would turn round at the door, and the day's guest would be spent for nothing).
 */
export function inviteGuest(placeId: string, now: number = Date.now()): boolean {
  const p = loadTownProgress();
  if (!ownsHome(p.bought) || guestToday(p, now) || moodNow(placeId, now).decline) return false;
  const next = updateDaily(p, townDay(now), townDevice(), (d) => ({ ...d, heard: [...(d.heard ?? []), GUEST_MARK + placeId] }), false);
  return commitTown(next, now).saved;
}

/** The friend who drops in at the house today (./home visitorToday) with this progress and life; not one who is cross now. */
export function dropIn(progress: TownProgress, life: TownLife, now: number): HomeVisit | null {
  const visit = visitorToday(progress, life, now, (id) => friendGold(progress, id, now), TOWN_PLACES.map((p) => p.id));
  return visit && !moodNow(visit.placeId, now).decline ? visit : null;
}

/**
 * Today's friend has come in: what they brought is the learner's (one more in hand, its price covered, so the xu to
 * spend do not move), and nobody else drops in today. False when somebody has been already.
 */
export function welcomeVisit(life: TownLife, now: number = Date.now()): HomeVisit | null {
  const p = loadTownProgress();
  const visit = dropIn(p, life, now);
  if (!visit) return null;
  const device = townDevice();
  const given = addEarned(addGiftCount(p, 'bought', visit.gift.id, device), device, visit.gift.cost);
  const next = updateDaily(given, townDay(now), device, (d) => ({ ...d, heard: [...(d.heard ?? []), VISIT_MARK + visit.placeId] }), false);
  commitTown(next, now);
  return visit;
}

/** The town's own lines missed (stories, quick chats, married life…): the house's tape, the newest first. */
export function homeTape(now: number = Date.now()): TapeCard[] {
  return talkTape(now, (ref) => !isRelistenRef(ref));
}
