// What is shouted in a street fight (features/town/streets/fight.ts; owner, 2026-12-12: "chửi nhau chí choé"): the
// driver and the learner trade lines between the punches, heard first, then shown with their meaning
// (streets/LaneShout.tsx). Browser voice only: the driver is nobody met, never a clip; the learner's lines in the
// learner's own browser voice. Not scored. Rough, never a slur.

import type { BlockShout } from './blockShouts';

/** The driver comes out of the car after being held in the lane. */
export const FIGHT_OUT: BlockShout = { id: 'fight-out', text: 'Right. You asked for it!', vi: 'Được. Mày tự chuốc lấy nhé!' };
/** The driver, pulled out of their own car. */
export const FIGHT_JACKED: BlockShout = { id: 'fight-jacked', text: 'Hey! Get away from my car!', vi: 'Ê! Tránh xa xe tao ra!' };

/** The driver, after a punch landed on the learner. */
export const FOE_LANDS: readonly BlockShout[] = [
  { id: 'foe-lands-0', text: 'How do you like that?', vi: 'Thấy sao hả?' },
  { id: 'foe-lands-1', text: 'Had enough yet?', vi: 'Đủ chưa?' },
  { id: 'foe-lands-2', text: 'Come on, get up! I am not done!', vi: 'Đứng dậy đi! Tao chưa xong đâu!' },
];

/** The driver, after the learner's punch landed. */
export const FOE_HURT: readonly BlockShout[] = [
  { id: 'foe-hurt-0', text: 'Ow! You little rat!', vi: 'Á! Đồ chuột nhắt!' },
  { id: 'foe-hurt-1', text: 'Is that all you have got?', vi: 'Có thế thôi à?' },
  { id: 'foe-hurt-2', text: 'Right, now I am really angry!', vi: 'Được, giờ tao điên thật rồi đấy!' },
];

/** The learner, answering back. */
export const YOU_SAY: readonly BlockShout[] = [
  { id: 'you-say-0', who: 'you', text: 'Back off! I am warning you!', vi: 'Lùi lại! Tao cảnh cáo mày đấy!' },
  { id: 'you-say-1', who: 'you', text: 'You want a fight? Fine!', vi: 'Muốn đánh nhau à? Được thôi!' },
  { id: 'you-say-2', who: 'you', text: 'Get your hands off me!', vi: 'Bỏ tay ra khỏi người tao!' },
  { id: 'you-say-3', who: 'you', text: 'Not so tough now, are you?', vi: 'Giờ hết hung hăng rồi hả?' },
];

/** The driver, the learner down (off to the hospital). */
export const FOE_WINS: BlockShout = { id: 'foe-wins', text: 'And stay off my road!', vi: 'Và cút khỏi đường của tao!' };
/** The driver, beaten: back to the car, or (a carjack) away from it. */
export const FOE_GIVES_UP: BlockShout = { id: 'foe-gives-up', text: 'All right, all right! I am going!', vi: 'Thôi được rồi! Tao đi đây!' };
export const FOE_GIVES_CAR: BlockShout = { id: 'foe-gives-car', text: 'Fine, take it! I am calling the police!', vi: 'Được, lấy đi! Tao gọi cảnh sát đây!' };

/** Every line here, for the tests and the meanings. */
export const BRAWL_LINES: readonly BlockShout[] = [FIGHT_OUT, FIGHT_JACKED, ...FOE_LANDS, ...FOE_HURT, ...YOU_SAY, FOE_WINS, FOE_GIVES_UP, FOE_GIVES_CAR];

/** The n-th of a list, round. */
export const nth = <T,>(list: readonly T[], n: number): T => list[((n % list.length) + list.length) % list.length];
