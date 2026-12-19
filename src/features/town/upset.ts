// Who will not chat with the learner now, and why (core/town/affection.ts upsetOf, core/chat/upset.ts): read where a
// talk or a greeting starts.

import { declineUntil, type DeclineWhy } from '../../core/town/affection';
import { relationsOf } from '../../core/town/life';
import { loadTownLife } from '../../core/town/lifeStore';
import { cardMends } from '../../core/town/moodEffects';
import { moodNow } from '../../core/town/moodStore';
import { tl } from '../../i18n';
import { moodReason } from './moodText';

/** Why this person would rather not talk now; null: they are fine (core/town/mood: the one answer for chat and town). */
export function upsetNow(who: string, now: number = Date.now()): DeclineWhy | null {
  return moodNow(who, now).decline;
}

/** Whether the learner is with this person now (dating, engaged or married). */
export function togetherNow(who: string): boolean {
  return relationsOf(loadTownLife(), Date.now()).active.some((u) => u.who === who);
}

/** Whether making up is a scene of "Hẹn hò & gia đình" that can be opened now. */
export function canMakeUp(who: string, why: DeclineWhy, now: number = Date.now()): boolean {
  return why !== 'texts' && why !== 'distance' && declineUntil(loadTownLife(), who, why, now) === 'talk';
}

/** Whether words alone mend it (features/town/MakeUp). */
export const canMend = (who: string, now: number = Date.now()): boolean => cardMends(moodNow(who, now));

/** Why they turned away and what helps, once their line was heard (the toast). */
export function declineLine(why: DeclineWhy, name: string, until: ReturnType<typeof declineUntil>): string {
  switch (why) {
    case 'apart':
      return 'Hai người đang ở riêng.';
    case 'filing':
      return 'Đơn ly hôn còn đang chờ.';
    case 'quarrel':
      return tl`Còn chuyện chưa nói xong. Nói chuyện với ${name} trước đã.`;
    case 'cold':
      return until === 'tomorrow' ? tl`${name} còn giận. Mai tìm nói chuyện làm lành.` : tl`${name} còn giận. Nói chuyện để làm lành.`;
    case 'cool':
      return tl`${name} thấy bị bỏ bê. Ghé nói chuyện vài hôm là ấm lại.`;
    case 'distance':
      // the days to go as the HUD counts them (core/town/drama coldShoulderDaysToGo): 0 on the day it ends
      return until === 0 ? tl`${name} cần nghĩ nốt hôm nay.` : tl`${name} cần thêm ${until} ngày để nghĩ.`;
    case 'texts':
      return tl`${name} còn giận. Xin lỗi cho đúng chuyện nhé.`;
  }
}

/** What a toast says about `who` now. */
export function upsetText(who: string, why: DeclineWhy, name: string, now: number = Date.now()): string {
  const reason = why === 'texts' ? moodReason(moodNow(who, now), now) : '';
  if (reason) return tl`${name} còn giận: ${reason}. Xin lỗi cho đúng chuyện nhé.`;
  return declineLine(why, name, declineUntil(loadTownLife(), who, why, now));
}
