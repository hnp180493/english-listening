// The moods in the learner's words (docs/mood.md): the one quiet line of the chat and the Sổ tay ("Đang giận: bạn lỡ hẹn
// hôm qua"), what is seen when meeting them in the street, and what would make it better. Only what the learner was there
// for or can see; nothing when calm. The rules are core/town/mood's.

import { faceGroup } from '../../core/chat/rhythm';
import type { FaceMood } from '../../core/town/faceMood';
import { nameOf } from '../../core/town/gossip';
import { temperOf, type MoodKind, type MoodWhy, type PersonMood } from '../../core/town/mood';
import { mendable } from '../../core/town/moodEffects';
import { dayAfter } from '../../core/town/drama';
import { storyDay } from '../../core/town/storyClock';
import { tl, tr } from '../../i18n';

const WORD: Readonly<Record<Exclude<MoodKind, 'calm'>, string>> = {
  happy: 'Đang vui',
  excited: 'Đang phấn khởi',
  love: 'Đang yêu đời',
  missing: 'Đang nhớ bạn',
  sad: 'Đang buồn',
  heartbroken: 'Đang đau lòng',
  worried: 'Đang lo',
  sulking: 'Đang dỗi',
  angry: 'Đang giận',
  hurt: 'Đang tổn thương',
  jealous: 'Đang ghen',
  sorry: 'Thấy có lỗi',
};

/** "Đang giận" ('' when calm). A light sulk is never called anger. */
export function moodWord(m: Pick<PersonMood, 'mood'>): string {
  return m.mood === 'calm' ? '' : tr(WORD[m.mood]);
}

/** Why, as the learner knows it ('' when the mood says it all). */
export function moodReason(m: PersonMood, now: number = Date.now()): string {
  const other = m.other ? nameOf(m.other) : '';
  // the story's yesterday (a game day: ./storyClock)
  const yesterday = storyDay(m.since) === dayAfter(storyDay(now), -1);
  const says: Partial<Record<MoodWhy, () => string>> = {
    'filing-you': () => tr('bạn đã nộp đơn ly hôn'),
    'filing-them': () => tr('đơn ly hôn còn đang chờ'),
    apart: () => tr('hai người đang ở riêng'),
    missed: () => tr(yesterday ? 'bạn lỡ hẹn hôm qua' : 'bạn lỡ hẹn'),
    neglect: () => tr('bạn ít nói chuyện với người ta'),
    quarrel: () => tr('còn chuyện chưa nói xong'),
    home: () => tr('lần ghé nhà bạn không vui'),
    'bad-date': () => tr('buổi hẹn kết thúc không vui'),
    'jealous-gift': () => (other ? tl`bạn tặng quà cho ${other}` : tr('bạn tặng quà cho người khác')),
    'jealous-outing': () => (other ? tl`bạn đi chơi với ${other}` : tr('bạn đi chơi với người khác')),
    'jealous-two': () => (other ? tl`bạn quen cả ${other}` : tr('bạn quen cả người khác')),
    confronted: () => tr('biết mình không phải người duy nhất'),
    texts: () => tr(m.said ? 'mấy câu bạn vừa nói' : 'mấy tin nhắn vừa rồi'),
    'left-by-you': () => tr('bạn đã nói lời chia tay'),
    'left-by-them': () => tr('hai người đã chia tay'),
    cool: () => tr('dạo này hai người ít nói chuyện'),
    away: () => (m.days ? tl`${m.days} ngày chưa gặp` : ''),
    'friend-sad': () => (other ? tl`chuyện của bạn và ${other}` : ''),
    'friend-side': () => (other ? tl`bênh ${other}` : ''),
    together: () => tr('hai người vừa thành đôi'),
    engaged: () => tr('hai người vừa đính hôn'),
    wedding: () => tr('hai người vừa cưới'),
    'made-up': () => tr('hai người đã làm lành'),
    'took-back': () => tr('đã rút đơn ly hôn'),
    date: () => tr('buổi hẹn hôm nay'),
    kept: () => tr('bạn đến đúng hẹn'),
    birthday: () => tr('bạn nhớ ngày quan trọng'),
    'gift-loved': () => tr('món quà của bạn'),
    'gift-liked': () => tr('món quà của bạn'),
    'gift-bad': () => tr('món quà không hợp ý'),
    hug: () => tr('cái ôm hôm nay'),
    'warm-texts': () => tr('mấy tin nhắn vừa rồi'),
    admin: () => tr('đặt trong chế độ admin'),
  };
  return (m.why && says[m.why]?.()) || '';
}

/** The whole quiet line: "Đang giận: bạn lỡ hẹn hôm qua" ('' when calm). */
export function moodLine(m: PersonMood, now?: number): string {
  const word = moodWord(m);
  const why = word ? moodReason(m, now) : '';
  return why ? `${word}: ${why}` : word;
}

/** What is seen when meeting somebody in this mood (narration; null: nothing to see). Not for an upset that turns them away. */
export function moodSeen(m: PersonMood, who: string): string | null {
  const name = nameOf(who);
  if (!m.strength || !name) return null;
  switch (m.mood) {
    case 'angry':
    case 'sulking':
    case 'jealous':
      return temperOf(who) === 'joker' ? tl`${name} gật đầu. Hôm nay không thấy đùa câu nào.` : tl`${name} khoanh tay, trả lời hơi cộc.`;
    case 'hurt':
      return tl`${name} nhìn xuống đất một lúc rồi mới chào.`;
    case 'sad':
    case 'heartbroken':
      return tl`Mắt ${name} hơi đỏ. ${name} cố cười với bạn.`;
    case 'worried':
      return tl`${name} nhìn bạn một lúc, như định hỏi gì rồi thôi.`;
    case 'sorry':
      return tl`${name} ngập ngừng, chưa dám nhìn thẳng bạn.`;
    case 'missing':
      return tl`${name} thấy bạn là chạy lại ngay: mấy hôm rồi mới gặp.`;
    case 'love':
      return tl`${name} thấy bạn là cười, tai đỏ lên một chút.`;
    case 'happy':
    case 'excited':
      return m.strength >= 2 ? tl`${name} vẫy tay từ xa, trông rất vui.` : tl`${name} mỉm cười khi thấy bạn.`;
    default:
      return null;
  }
}

/** A close friend of somebody cross with the learner lets it be known. */
export function friendSeen(name: string, cross: string): string {
  const other = nameOf(cross);
  return tl`${name} hạ giọng: dạo này ${other} không vui, mà hình như vì bạn.`;
}

/** What would help ('' when nothing has to). */
export function moodFix(m: PersonMood, who: string): string {
  const name = nameOf(who);
  if (mendable(m) && m.fix === 'sorry') return tl`Xin lỗi ${name} cho đúng chuyện, gặp mặt hay nhắn tin đều được.`;
  switch (m.fix) {
    case 'sorry':
    case 'scene':
      return tl`Nói chuyện rõ ràng với ${name}.`;
    case 'visit':
      return tl`Ghé gặp ${name}.`;
    case 'time':
      return tl`${name} cần thêm thời gian.`;
    default:
      return '';
  }
}

/** The face of a small portrait: their mood's; calm, their last reply's, but not an anger that is over. */
export function calmFace(m: PersonMood, last: FaceMood | undefined): FaceMood {
  if (m.mood !== 'calm') return m.face;
  const g = faceGroup(last);
  return !last || g === 'angry' || g === 'hurt' ? 'neutral' : last;
}
