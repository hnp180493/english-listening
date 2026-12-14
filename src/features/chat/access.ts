// Who the learner can text (docs/chat.md §1). Owner, 2026-12-06: a chat opens only once the two are close ("chat chỉ
// được mở khi thân thiết ở một mức độ nhất định, ví dụ 8 tim"), and below that the chat is not shown at all ("chưa đủ
// tim thì ẩn tính năng chứ sao thông báo làm gì"). The partner (dating, engaged, married, apart for a while) always
// qualifies. Light on purpose: the town's page and the Sổ tay read it without loading the chat's code.

import { friendView } from '../../core/town/friendship';
import { relationsOf, type TownLife } from '../../core/town/life';
import type { TownProgress } from '../../core/town/progress';
import { cityPerson } from '../../core/town/cityPeople';
import { TOWN_PLACES } from '../../data/town';

/** Friendship hearts (of 10) from which a resident can be texted. */
export const CHAT_UNLOCK_HEARTS = 8;

/** The people the learner is with now (place ids or Westbay ids). */
export function chatPartners(life: TownLife, now: number): string[] {
  return relationsOf(life, now).active.map((u) => u.who);
}

/**
 * The people the learner was with and is no longer (a breakup, a divorce), not with again: they text now and then too
 * (docs/chat.md §10, owner 2026-12-14), so they can be texted back.
 */
export function chatExes(life: TownLife, now: number): string[] {
  const r = relationsOf(life, now);
  const withNow = new Set(r.active.map((u) => u.who));
  return [...new Set(r.unions.filter((u) => u.stage === 'over' && !withNow.has(u.who)).map((u) => u.who))];
}

/** Whether `who` can be texted: the partner, an ex, or a resident with CHAT_UNLOCK_HEARTS hearts or more. */
export function canChatWith(who: string, progress: TownProgress, life: TownLife, now: number): boolean {
  if (chatPartners(life, now).includes(who) || chatExes(life, now).includes(who)) return true;
  return TOWN_PLACES.some((p) => p.id === who) && friendView(progress, who).hearts >= CHAT_UNLOCK_HEARTS;
}

/** Everybody the learner can text now: the partner(s) first, then the close residents in the town's order. */
export function chatPeople(progress: TownProgress, life: TownLife, now: number): string[] {
  const known = (who: string) => TOWN_PLACES.some((p) => p.id === who) || !!cityPerson(who);
  const out = chatPartners(life, now).filter(known);
  for (const who of chatExes(life, now)) if (known(who) && !out.includes(who)) out.push(who);
  for (const p of TOWN_PLACES) if (!out.includes(p.id) && friendView(progress, p.id).hearts >= CHAT_UNLOCK_HEARTS) out.push(p.id);
  return out;
}
