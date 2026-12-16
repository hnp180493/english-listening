// Married life's drama packs (docs/marriage-plan.md, "Hợp đồng cho người viết nội dung" at its head): one per partner,
// written for that person. A partner without a pack has the daily talk and the children but no quarrels, no
// separation and no "talk again" (core/town/romance). New packs are added here; data/romance/drama/drama.test.ts checks
// every one.

import type { DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import { PACK as cafe } from './cafe';
import { PACK as square } from './square';
import { PACK as board } from './board';
import { PACK as station } from './station';
import { PACK as school } from './school';
import { PACK as shop } from './shop';
import { PACK as friend } from './friend';
import { PACK as office } from './office';
import { PACK as clinic } from './clinic';
import { PACK as park } from './park';
import { PACK as cinema } from './cinema';
import { REGISTRY_FILE } from './registry';
import { CITY_DRAMA_PACKS } from '../../city/romance';

/** The town's partners, then Westbay's (data/city/romance, docs/marriage-plan.md §7). */
export const DRAMA_PACKS: readonly DramaPack[] = [cafe, square, board, station, school, shop, friend, office, clinic, park, cinema, ...CITY_DRAMA_PACKS];

export function dramaPackOf(who: string): DramaPack | undefined {
  return DRAMA_PACKS.find((p) => p.who === who);
}

/** A partner's birthday ('MM-DD'), or null. */
export function packBirthday(who: string): string | null {
  return dramaPackOf(who)?.birthdayDate ?? null;
}

/** Every scene of a pack, in a fixed order. */
export function packScenes(p: DramaPack): DramaScene[] {
  const arcs = Object.values(p.arcs).flatMap((a) => [a.quarrel, a.cold, a.apology]);
  const home = p.home ? [p.home.quarrel, p.home.cold, p.home.apology] : [];
  return [...p.promises, ...p.kept, ...arcs, ...home, p.birthday.tell, p.birthday.day, ...p.cool, p.separation, p.mediation, ...p.consider, p.parting, p.ex.reconcile];
}

/** Every drama scene of the game (the packs and the registry office). */
export function allDramaScenes(): DramaScene[] {
  return [...DRAMA_PACKS.flatMap(packScenes), REGISTRY_FILE];
}

export { REGISTRY_FILE };
export { DIVORCE_FEE } from './registry';
