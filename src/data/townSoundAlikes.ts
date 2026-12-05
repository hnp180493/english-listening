// "Thị trấn": the meanings of what a careless ear hears instead of a line (docs/town.md §13). Each entry is a wrong
// meaning offered next to the line's own: the Vietnamese meaning of a sentence that sounds nearly the same.
//
// - `heard` is the English a careless ear takes the line for. It is NEVER shown and never spoken (no audio is made
//   for it): it is here so the entry can be checked. It must differ from the line's text by a few words only
//   (core/town/soundAlike closeVariant), so an entry whose line was rewritten stops applying instead of offering a
//   meaning that no longer sounds like anything said.
// - `vi` is that sentence's natural Vietnamese meaning, the way the line's own `vi` is written.
// - Only where the swap is real for the ear AND changes the meaning: a pair that means the same in Vietnamese, or a
//   meaning nobody would pick because it makes no sense, is left out (the line keeps its usual wrong meanings).
//
// Lines not listed may still get one derived by rule (core/town/soundAlike: him ↔ them, -teen ↔ -ty). NO_DERIVED
// lists the lines where such a derived meaning would be absurd.
//
// Checks: core/town/soundAlike.test.ts (every key is a line of the town, every entry applies, its kind shows in the
// English, its meaning is neither the line's own nor nearly the same).

import type { SoundAlikeKind } from '../core/town/types';

export interface AuthoredSoundAlike {
  kind: SoundAlikeKind;
  /** The English a careless ear hears instead (never shown, never spoken). */
  heard: string;
  /** Its Vietnamese meaning: the wrong option. */
  vi: string;
}

const a = (kind: SoundAlikeKind, heard: string, vi: string): AuthoredSoundAlike => ({ kind, heard, vi });

export const TOWN_SOUND_ALIKES: Readonly<Record<string, readonly AuthoredSoundAlike[]>> = {
  // (the quick chats' own are written next to their lines: data/quickChats)
  // ───── "Chuyện ở thị trấn" (data/townStories, data/stories) ─────
  'square-2-06': [a('d', 'And Emma said she brought coffee for everyone.', 'Còn Emma nói đã mang cà phê cho mọi người rồi.')],
  'home-2-03': [a('can', "The kitchen light's gone out, and I can reach it.", 'Đèn bếp cháy rồi, mà bà với tới được.')],
  'shop-2-06': [a('pronoun', "So it's yours. Just don't tell him I gave it away.", 'Vậy ổ này của bạn. Đừng kể với ông ấy là tôi đưa người khác nhé.')],
  'shop-2-07': [a('want', 'I want to say a word. Thanks, Ben!', 'Tôi muốn nói một câu. Cảm ơn Ben!')],
  'school-2-07': [a('can', "Only five? I can't do that.", 'Có năm câu thôi ạ? Em không làm được đâu.')],
  'park-2-04': [a('nt', 'See? I told you it was that bad.', 'Thấy chưa? Mình đã bảo là tệ lắm mà.')],
  'cafe-4-03': [a('number', "Seven thirteen? Oh, you're full. What about eight?", 'Bảy giờ mười ba ạ? Ồ, kín chỗ rồi à. Thế tám giờ thì sao?')],
  'friend-6-07': [a('pronoun', 'Uh oh. What exactly did you tell him?', 'Ôi chà. Bạn đã kể gì với anh ấy thế?')],
  'cinema-6-09-v1': [a('can', "Australia, okay. Kangaroos, beaches. I can't do that.", 'Nước Úc, được. Chuột túi, bãi biển. Tôi không làm được đâu.')],
  'cinema-6-12': [a('can', "Stop it! Okay. Deep breath. I can't do this.", 'Thôi đi! Được rồi. Hít sâu. Tôi không làm được đâu.')],
};

/** Lines whose derived sound-alike (core/town/soundAlike) would be absurd: none is derived for them. */
export const NO_DERIVED: ReadonlySet<string> = new Set([
  // "My mom turns sixty" → "turns sixteen": nobody would pick it
  'station-6-03',
  // "texting them now. Sorry, guys": one person ("him") would contradict the "guys" said right after
  'friend-7-08',
]);
