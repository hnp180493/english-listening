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

/**
 * A driver and somebody of the town who stood in the road, for the learner to watch (owner, 2026-12-12: "tụi nó đấm
 * nhau cho tao xem, lâu lâu có ẩu đả mới giống thật"): the driver's lines, the passer-by's (`who: 'them'`), in turn.
 */
export const STREET_BRAWL_TURNS: readonly (readonly BlockShout[])[] = [
  // the driver gets out
  [
    { id: 'brawl-0', text: 'Get out of the road, will you?', vi: 'Ra khỏi đường giùm cái được không?' },
    { id: 'brawl-0b', text: 'Oi! Are you blind? This is a road!', vi: 'Ê! Mù à? Đây là đường xe chạy!' },
    { id: 'brawl-0c', text: 'I have been honking for ages, mate!', vi: 'Tao bấm còi nãy giờ rồi đấy!' },
    { id: 'brawl-0d', text: 'What is wrong with you? Move!', vi: 'Mày bị gì vậy? Tránh ra!' },
  ],
  // the passer-by answers
  [
    { id: 'brawl-1', text: 'Who do you think you are?', vi: 'Mày nghĩ mày là ai hả?', who: 'them' },
    { id: 'brawl-1b', text: "Hey, don't you shout at me!", vi: 'Đừng có la lối với tao!', who: 'them' },
    { id: 'brawl-1c', text: 'I was here first, pal.', vi: 'Tao đứng đây trước nhé.', who: 'them' },
    { id: 'brawl-1d', text: 'Calm down, it is just a car!', vi: 'Bình tĩnh, chỉ là cái xe thôi mà!', who: 'them' },
  ],
  // the driver squares up
  [
    { id: 'brawl-2', text: 'You want some? Come on, then!', vi: 'Muốn ăn đòn hả? Lại đây!' },
    { id: 'brawl-2b', text: 'Say that again. I dare you.', vi: 'Nói lại coi. Tao thách đấy.' },
    { id: 'brawl-2c', text: 'Right, you asked for this!', vi: 'Được, mày tự chuốc lấy nhé!' },
    { id: 'brawl-2d', text: 'I have had a long day, mate!', vi: 'Hôm nay tao mệt lắm rồi nhé!' },
  ],
  // the passer-by hits back
  [
    { id: 'brawl-3', text: 'Ow! You hit me! Right, that is it!', vi: 'Á! Mày đánh tao! Được, xong mày!', who: 'them' },
    { id: 'brawl-3b', text: 'Is that all you have got?', vi: 'Có nhiêu đó thôi hả?', who: 'them' },
    { id: 'brawl-3c', text: 'Somebody call the police!', vi: 'Ai gọi cảnh sát giùm cái!', who: 'them' },
    { id: 'brawl-3d', text: 'My nose! You will pay for that!', vi: 'Cái mũi tao! Mày sẽ trả giá!', who: 'them' },
  ],
  // the driver walks back to the car
  [
    { id: 'brawl-4', text: 'Next time, stay on the kerb!', vi: 'Lần sau đứng trên lề nghe chưa!' },
    { id: 'brawl-4b', text: 'And stay out of my way!', vi: 'Và tránh xa đường tao ra!' },
    { id: 'brawl-4c', text: 'Unbelievable. Some people!', vi: 'Không thể tin nổi. Đúng là người đâu!' },
    { id: 'brawl-4d', text: 'I am late because of you!', vi: 'Tại mày mà tao trễ giờ đấy!' },
  ],
];
/** Every line of it. */
export const STREET_BRAWL: readonly BlockShout[] = STREET_BRAWL_TURNS.flat();

/** Every line here, for the tests and the meanings. */
export const BRAWL_LINES: readonly BlockShout[] = [FIGHT_OUT, FIGHT_JACKED, ...FOE_LANDS, ...FOE_HURT, ...YOU_SAY, FOE_WINS, FOE_GIVES_UP, FOE_GIVES_CAR, ...STREET_BRAWL];

/** The n-th of a list, round. */
export const nth = <T,>(list: readonly T[], n: number): T => list[((n % list.length) + list.length) % list.length];
