// Max's drama on Zoe's route (owner, 2026-12-17; the approved text is docs/drafts/max-drama-draft.md, used word for word).
// Max (the phone shop, `phone`) warns the learner in the street, freezes them out, thaws over dates 2, 3 and 9, and catches
// them in public when they date several at once, with a real punch. Nothing here is scored on screen, nothing says which
// answer is right. Rules: core/town/maxDrama.ts. The scenes are ordinary branching scenes of Zoe's route (Suitor.extra), so
// their picks, flags, bond and clips work as every other scene's. Max, Ben, Emma, Tom, Kim, Grace and Zoe are existing
// cast: their lines are clips in their own voices. `{other}` is the other person dated: a name, so its clips are one per
// name (core/town/maxDrama MAX_OTHERS), never the token. Flags the rules add to the scene's memory (maxFlags): the thaw
// (max-warm / max-mid / max-cold, and max-sv-* for serving again), max-after-2, max-s1, max-hit, max-past-9, max-bu-c.
import type { ChatLine, ChatOption, RomanceScene } from '../../core/town/romanceTypes';

type Mood = NonNullable<ChatLine['mood']>;
const as = (id: string) => (en: string, vi: string, extra: Partial<ChatLine> = {}): ChatLine => ({ who: 'other', as: id, en, vi, ...extra });
const max = as('phone');
const ben = as('shop');
const zoe = (en: string, vi: string, mood?: Mood, extra: Partial<ChatLine> = {}): ChatLine => ({ who: 'them', en, vi, ...(mood ? { mood } : {}), ...extra });
const narr = (vi: string, extra: Partial<ChatLine> = {}): ChatLine => ({ who: 'narr', vi, ...extra });

/** The six things Zoe's route may flag for Max's drama beyond the choices' own ids (core/town/maxDrama maxFlags). */
export const MAX_FLAGS = ['max-warm', 'max-mid', 'max-cold', 'max-sv-warm', 'max-sv-mid', 'max-sv-cold', 'max-after-2', 'max-s1', 'max-hit', 'max-past-9', 'max-bu-c', 'max-sorry', 'max-soft', 'max-hard', 'max-dared', 'max-exposed-told', 'zoe-left-exposed'] as const;

// ───────────────────────── the same words said by everybody who is dating, told in the street ─────────────────────────

/** The X block (S8X): what Zoe says when Max has hit the learner in the street. */
const PAYS = (): ChatLine[] => [
  zoe('You hit him. In the street. In front of everyone.', 'Anh đánh người. Giữa phố. Trước mặt mọi người.', 'angry'),
  zoe('I never had to be afraid of you. That was the one thing.', 'Với anh em chưa bao giờ phải sợ. Đó là điều duy nhất.', 'hurt'),
  max('Zoe—', 'Zoe—'),
  zoe('No.', 'Không.', 'serious'),
  zoe("Don't text. Don't come to the cinema.", 'Đừng nhắn. Đừng tới rạp.', 'serious'),
  narr('Max đứng nhìn bàn tay mình. Không ai nói gì. Rồi anh vào tiệm, kéo cửa cuốn xuống, giữa ban ngày.'),
];

// ───────────────────────── S1: a warning ─────────────────────────

const S1_B_THEN: ChatOption[] = [
  {
    id: 'cinema-max-1-b1',
    en: 'That was a rotten thing to say. Sorry.',
    vi: 'Câu đó tệ thật. Tôi xin lỗi.',
    points: 5,
    sets: ['max-soft'],
    reply: [max('Yeah. It was.', 'Ừ. Tệ thật.'), max("Go. Shop's shut to you.", 'Đi đi. Tiệm đóng cửa với cậu.'), narr('Max khóa cánh cửa nhỏ bên hông, mạnh tay hơn cần thiết.')],
    rejoin: 'end',
  },
  {
    id: 'cinema-max-1-b2',
    en: "I can't undo it, Max. I won't lie and say I'd change it.",
    vi: 'Tôi không làm lại được, Max. Tôi sẽ không nói dối là tôi muốn đổi.',
    points: 0,
    sets: ['max-hard'],
    reply: [max("Honest. I'll give you that.", 'Thật thà. Cái đó tôi công nhận.'), max("Shop's shut. Don't push me.", 'Tiệm đóng. Đừng thử tôi.'), narr('Max khóa cánh cửa nhỏ bên hông, mạnh tay hơn cần thiết.')],
    rejoin: 'end',
  },
];

export const MAX_S1: RomanceScene = {
  id: 'cinema-max-1',
  title: 'Gặp Max',
  scene: 'Ngoài tiệm điện thoại, chiều tối, phố vắng. Max đang kéo cửa cuốn.',
  lines: [
    max('Stop.', 'Đứng lại.'),
    max("Didn't say it at the pier. Zoe was there. No Zoe now.", 'Hôm ở cầu tôi không nói. Có Zoe. Giờ thì không.', { if: 'max-after-2' }),
    narr('Max kéo sập cửa cuốn xuống nửa chừng. Sắt vang cả con phố. Không còn ai.'),
    max("Three in the morning. She told me herself. I didn't shout.", 'Ba giờ sáng. Cô ấy tự nói với tôi. Tôi không hét.'),
    max('You knew I was coming. You knew.', 'Cậu biết tôi sắp tới. Cậu biết.'),
    max("I won't hit you. I'm not that bloke.", 'Tôi không đánh cậu. Tôi không phải loại đó.'),
    max("She cries because of you, I'll know. Small town.", 'Cô ấy khóc vì cậu thì tôi biết. Thị trấn nhỏ.'),
    max('There was a joke. Country music. ...Forget it.', 'Có một câu đùa. Nhạc đồng quê. ...Quên đi.'),
    narr('Max chờ. Không chớp mắt.'),
  ],
  choice: {
    after: 8,
    q: 'Max đứng chờ, một tay còn đè cửa cuốn. Bạn nói gì?',
    options: [
      {
        id: 'cinema-max-1-a',
        en: "You're right. I knew you were coming. I did it anyway. I'm sorry.",
        vi: 'Anh nói đúng. Tôi biết anh sắp tới. Vậy mà tôi vẫn làm. Tôi xin lỗi.',
        points: 10,
        sets: ['max-sorry'],
        reply: [
          max('Yeah.', 'Ừ.'),
          narr('Một quãng im lặng dài. Max nhìn đi chỗ khác.'),
          max("Sorry's cheap, mate.", 'Xin lỗi thì rẻ.'),
          max("Don't make her choose twice.", 'Đừng bắt cô ấy chọn lần thứ hai.'),
          max("I'm not serving you. Don't come in.", 'Tôi không phục vụ cậu. Đừng vào.'),
          narr('Cửa cuốn sập xuống hẳn.'),
        ],
        rejoin: 'end',
      },
      {
        id: 'cinema-max-1-b',
        en: "I didn't steal her, Max. She said yes.",
        vi: 'Tôi không cướp cô ấy, Max. Cô ấy đã nói đồng ý.',
        points: 0,
        reply: [
          max("I didn't say stole. You did.", 'Tôi đâu có nói cướp. Cậu nói đấy.'),
          max('She said yes after I walked out. Never even heard it.', 'Cô ấy đồng ý sau khi tôi bỏ đi. Tôi còn không nghe được.'),
          max('Look at you. Winning.', 'Nhìn cậu kìa. Thắng rồi.'),
        ],
        then: { id: 'b', after: 2, q: 'Max nhìn bạn, không chớp mắt. Bạn nói gì?', options: S1_B_THEN },
      },
      {
        id: 'cinema-max-1-c',
        en: 'Then do something about it. Go on.',
        vi: 'Vậy làm gì đi. Làm đi.',
        points: -15,
        sets: ['max-dared'],
        reply: [
          max("Don't.", 'Đừng.'),
          narr('Bạn bước sát lại. Max không lùi.'),
          max('I said don\'t!', 'Tôi bảo đừng!'),
          narr('Max túm cổ áo, dập lưng bạn vào cửa cuốn. Nắm đấm giơ lên sát mặt bạn, rồi nện vào tấm sắt cạnh đầu bạn. Cả con phố rung lên.', { shot: 'wall' }),
          max('You want me to? Is that it? You want me to?', 'Cậu muốn tôi làm vậy hả? Vậy hả? Muốn tôi làm vậy?'),
          narr('Xa xa, Ben đứng sững ở cửa tiệm, cây chổi còn trên tay.'),
          ben('Max! Mate! Max!', 'Max! Này! Max!'),
          narr('Max buông tay. Nhìn bàn tay mình như của người lạ.'),
          max('There. The bloke you wanted.', 'Đó. Cái gã cậu muốn thấy.'),
          narr('Tiếng chạy tới. Zoe, đi tìm Max, khựng lại giữa phố.'),
          zoe('Stop it. Both of you. Stop.', 'Dừng lại. Cả hai người. Dừng lại.', 'angry'),
          ben('He dared him, Zoe. I heard it from over there.', 'Anh ta thách Max đấy, Zoe. Tôi nghe được từ đằng kia.'),
          zoe('Max. Inside. Now.', 'Max. Vào trong. Ngay.', 'serious'),
          max('Righto.', 'Được rồi.'),
          narr('Cánh cửa nhỏ bên hông đóng lại rất khẽ.'),
          zoe("He's never laid a hand on anyone. Not once. You made him someone who does.", 'Anh ấy chưa bao giờ động tay vào ai. Chưa một lần. Anh vừa biến anh ấy thành người dám làm vậy.', 'hurt'),
          zoe("I'm not a prize, okay? You two don't get to hit walls over me.", 'Em không phải giải thưởng, nghe không? Hai người không được đập tường vì em.', 'angry'),
          zoe("Go home. I'll call you when I stop being angry. Not before.", 'Anh về đi. Hết giận em sẽ gọi. Chưa phải bây giờ.', 'serious'),
          narr('Zoe nhìn cánh cửa tiệm, rồi đi về phía rạp một mình. Ben nhặt cây chổi lên, không nói gì.'),
        ],
        rejoin: 'end',
      },
    ],
  },
};

// ───────────────────────── S5, S6, S7: the shop opens again ─────────────────────────

export const MAX_S5: RomanceScene = {
  id: 'cinema-max-5',
  title: 'Gặp Max',
  scene: 'Trong tiệm điện thoại. Lần đầu bạn bước vào sau những ngày đóng cửa.',
  lines: [
    narr('Bạn bước vào tiệm điện thoại. Max ngẩng lên khỏi quầy.'),
    max('Righto. What\'ve you broken this time?', 'Được rồi. Lần này cậu làm hỏng cái gì?', { if: 'max-sv-warm' }),
    max("First one's free. Don't tell Ben.", 'Lần đầu miễn phí. Đừng nói với Ben.', { if: 'max-sv-warm' }),
    max("Righto. What's wrong with it?", 'Được rồi. Nó bị gì?', { if: 'max-sv-mid' }),
    max("Sit. Won't be long.", 'Ngồi. Không lâu đâu.', { if: 'max-sv-mid' }),
    max('What d\'you need?', 'Cậu cần gì?', { if: 'max-sv-cold' }),
    max('Done. Mind the screen.', 'Xong. Cẩn thận màn hình.', { if: 'max-sv-cold' }),
    max('Hit you. That was wrong.', 'Đánh cậu. Thế là sai.', { if: 'max-hit' }),
    max('Not sorry for the rest. Sorry for that.', 'Phần còn lại tôi không xin lỗi. Phần đó thì có.', { if: 'max-hit' }),
    max("Zoe won't talk to me. Fair.", 'Zoe không nói chuyện với tôi. Công bằng.', { if: 'max-hit' }),
  ],
};

/** Serving again after Max has hit the learner, once the first serving was already heard (the same three lines as S5's). */
export const MAX_S5B: RomanceScene = {
  id: 'cinema-max-5b',
  title: 'Gặp Max',
  scene: 'Trong tiệm điện thoại. Tiệm mở lại sau những ngày đóng cửa.',
  lines: [
    narr('Bạn bước vào tiệm điện thoại. Max ngẩng lên khỏi quầy.'),
    max('Hit you. That was wrong.', 'Đánh cậu. Thế là sai.'),
    max('Not sorry for the rest. Sorry for that.', 'Phần còn lại tôi không xin lỗi. Phần đó thì có.'),
    max("Zoe won't talk to me. Fair.", 'Zoe không nói chuyện với tôi. Công bằng.'),
  ],
};

export const MAX_S6: RomanceScene = {
  id: 'cinema-max-6',
  title: 'Gặp Max',
  scene: 'Quầy tiệm điện thoại. Max gọi bạn lại.',
  lines: [
    max('Mate. Got a sec?', 'Này. Có rảnh chút không?'),
    max('Told Zoe not to bring you in. Petty.', 'Tôi bảo Zoe đừng dẫn cậu vào. Nhỏ nhen.'),
    max('Never said my bit to your face. So.', 'Chưa bao giờ nói thẳng với cậu. Nên giờ nói.'),
    max('She cries because of you, I fix your phone. Country music.', 'Cô ấy khóc vì cậu, tôi sửa điện thoại cậu. Nhạc đồng quê.'),
    max('Joke, mate. Mostly.', 'Đùa thôi. Phần lớn.'),
    max("Door's open. Phone dies, come in.", 'Cửa mở. Điện thoại hỏng thì vào.'),
  ],
  choice: {
    after: 4,
    q: 'Max đứng đó, chờ. Bạn nói gì?',
    options: [
      { id: 'cinema-max-6-a', en: "That's fair. I'd deserve it.", vi: 'Thế là công bằng. Tôi đáng bị vậy.', points: 15, reply: [max('Good.', 'Tốt.')] },
      { id: 'cinema-max-6-b', en: 'Can I at least pick the artist?', vi: 'Ít nhất cho tôi chọn ca sĩ chứ?', points: 10, reply: [max('No.', 'Không.')] },
      { id: 'cinema-max-6-c', en: "I won't promise. I just won't do it.", vi: 'Tôi sẽ không hứa. Tôi chỉ sẽ không làm.', points: 20, reply: [max("That's the right answer. Don't tell her.", 'Đúng đáp án. Đừng nói với cô ấy.')] },
    ],
  },
};

export const MAX_S7: RomanceScene = {
  id: 'cinema-max-7',
  title: 'Gặp Max',
  scene: 'Trong tiệm điện thoại. Max đã nghe chuyện.',
  lines: [
    max('Heard.', 'Tôi nghe rồi.'),
    max('Someone else. ...Now you know what the doorway feels like.', 'Người khác à. ...Giờ cậu biết đứng ở cửa nó thế nào rồi.', { if: 'max-bu-c' }),
    max('I said you make her cry, I fix your phone. Country music.', 'Tôi từng bảo cậu làm cô ấy khóc, tôi sửa điện thoại cậu. Nhạc đồng quê.'),
    max("Not gonna. She'd hate it. I'd hate me.", 'Tôi sẽ không. Cô ấy sẽ ghét. Tôi cũng sẽ ghét mình.'),
    max("Outside Ben's. That's on me as much as you.", 'Chuyện trước tiệm Ben. Tôi cũng có phần như cậu.', { if: 'max-dared' }),
    max("Shop's open. Don't expect a smile.", 'Tiệm mở rồi. Đừng mong tôi cười.', { unless: 'max-warm' }),
    max("Shop's open. Phone dies, come by.", 'Tiệm mở rồi. Điện thoại hỏng thì ghé.', { if: 'max-warm' }),
  ],
};

// ───────────────────────── S8: caught in public ─────────────────────────

/** What can be said at the learner's pick A (admit it): the call, or "tonight at ten". */
const S8_A_THEN: ChatOption[] = [
  {
    id: 'cinema-max-8-a1',
    vi: 'Bấm số Zoe. Max đứng sát đến mức nghe được từng hồi chuông.',
    act: 'touch',
    points: 5,
    reply: [
      zoe('Hey. What\'s wrong?', 'Anh sao thế?', 'worried'),
      narr('Bạn nói. Đầu dây bên kia im lặng rất lâu.'),
      zoe('Where are you?', 'Anh đang ở đâu?', 'serious'),
      zoe('Is Max there? ...Of course he\'s there.', 'Max ở đó à? ...Tất nhiên rồi.', 'hurt'),
      zoe('He made you call.', 'Anh ấy bắt anh gọi.', 'hurt'),
      zoe('Neither of you come to the cinema tonight.', 'Tối nay cả hai đừng đến rạp.', 'serious'),
      narr('Máy tắt. Max nhìn bạn, rồi nhìn đi chỗ khác.'),
      max("Right thing. Doesn't make you right.", 'Đúng việc. Không có nghĩa cậu đúng.'),
    ],
    rejoin: 'end',
  },
  {
    id: 'cinema-max-8-a2',
    en: 'Let me tell her face to face. Tonight.',
    vi: 'Để tôi nói trực tiếp. Tối nay.',
    points: 0,
    reply: [
      max("Ten o'clock. Cinema door. I'll be across the street.", 'Mười giờ. Cửa rạp. Tôi đứng bên kia đường.'),
      max("You're not there, I tell her. Out loud. Everyone in the queue.", 'Cậu không tới thì tôi nói. To. Cả hàng người xếp vé nghe.'),
      narr('Max quay đi, không nhìn lại.'),
    ],
    rejoin: 'end',
  },
  {
    id: 'cinema-max-8-a2n',
    en: 'Let me tell her face to face. Tomorrow night.',
    vi: 'Để tôi nói trực tiếp. Tối mai.',
    points: 0,
    reply: [
      max("Ten o'clock. Cinema door. I'll be across the street.", 'Mười giờ. Cửa rạp. Tôi đứng bên kia đường.'),
      max("You're not there, I tell her. Out loud. Everyone in the queue.", 'Cậu không tới thì tôi nói. To. Cả hàng người xếp vé nghe.'),
      narr('Max quay đi, không nhìn lại.'),
    ],
    rejoin: 'end',
  },
];

const S8_C_THEN: ChatOption[] = [
  {
    id: 'cinema-max-8-ct',
    en: "Zoe. There's someone else. I should've told you.",
    vi: 'Zoe. Còn có người khác. Lẽ ra anh phải nói với em.',
    points: 10,
    reply: PAYS(),
    rejoin: 'end',
  },
  {
    id: 'cinema-max-8-cb',
    en: 'He hit me, Zoe. Look at my face.',
    vi: 'Anh ấy đánh anh, Zoe. Nhìn mặt anh này.',
    points: -15,
    reply: [
      max('Ask him about {other}.', 'Hỏi cậu ta về {other}.'),
      zoe('You lied. To him. To her. To me. All along.', 'Anh nói dối. Với anh ấy. Với cô ấy. Với em. Từ đầu tới giờ.', 'angry'),
      zoe('I left a good man for this.', 'Em bỏ một người tốt vì chuyện này.', 'hurt'),
      ...PAYS(),
      zoe("We're done.", 'Mình hết rồi.', 'serious'),
    ],
    rejoin: 'end',
  },
];

/** The punch itself, as narration (the street, the fall, the ringing in the ears). */
const PUNCH_B = 'Im lặng. Max đấm một cú. Trúng hàm. Bạn ngã ngửa xuống mặt đường, tai ù, má nóng rát, mắt hoa. Có người hét lên.';
const PUNCH_C = 'Max đấm một cú. Trúng mặt. Bạn ngã ngửa, tai ù đi. Tiếng ai đó hét.';

export const MAX_S8_B_REPLY = (): ChatLine[] => [
  max('Friends.', 'Bạn bè.'),
  max('Right.', 'Ra thế.'),
  narr('Max nhìn qua vai bạn. {other} đứng ngay đó, giữa đám người, nghe hết từ đầu.'),
  max('Friends. Say it to her face.', 'Bạn bè. Nói với cô ấy đi.'),
  narr('Bạn không nói được.'),
  max('Say it again.', 'Nói lại đi.'),
  narr(PUNCH_B, { shot: 'punch' }),
  max('You lying bastard.', 'Đồ dối trá khốn nạn.'),
  ben('Max! That\'s enough! Max!', 'Max! Đủ rồi! Max!'),
  narr('{other} bỏ đi. Có người chạy đi gọi Zoe.'),
  zoe('Max! What did you do?', 'Max! Anh làm gì thế?', 'scared'),
  max('Ask him about {other}.', 'Hỏi cậu ta về {other}.'),
  narr('Bạn nằm trên mặt đường, không đáp. Zoe không cần bạn đáp.'),
  zoe('You lied. To him. To her. To me. All along.', 'Anh nói dối. Với anh ấy. Với cô ấy. Với em. Từ đầu tới giờ.', 'angry'),
  zoe('I left a good man for this.', 'Em bỏ một người tốt vì chuyện này.', 'hurt'),
  ...PAYS(),
  zoe("We're done.", 'Mình hết rồi.', 'serious'),
];

export const MAX_S8: RomanceScene = {
  id: 'cinema-max-8',
  title: 'Gặp Max',
  scene: 'Giữa phố, ngay chỗ bạn đứng. Vài người đứng lại xem.',
  lines: [
    max('Hey. You.', 'Này. Cậu.'),
    narr('Max sải tới giữa phố, đủ to để cả con đường nghe. Vài người đứng lại ở bậc thềm và cửa tiệm.'),
    max('Two.', 'Hai.'),
    max('Zoe. And {other}. Two of them.', 'Zoe. Và {other}. Hai người.'),
    max("Don't talk. I'm talking.", 'Đừng nói. Tôi đang nói.'),
    max("Whole town's talking. Zoe's the last to know. She's always the last.", 'Cả thị trấn đang nói. Zoe là người cuối cùng. Lúc nào cũng là người cuối cùng.'),
    max("I told you I wouldn't hit you. I said that.", 'Tôi đã bảo tôi sẽ không đánh cậu. Tôi đã nói thế.', { if: 'max-s1' }),
    max('Never warned you straight. Fine. This is straight.', 'Tôi chưa bao giờ cảnh cáo cậu thẳng. Được. Đây là thẳng.', { unless: 'max-s1' }),
    max('She chose you. I walked out. Not a word. Took it.', 'Cô ấy chọn cậu. Tôi bỏ đi. Không một lời. Chịu.'),
    max("And you're doing it to her. Same thing.", 'Mà cậu lại làm thế với cô ấy. Y như vậy.'),
    max('I nodded at you. I clapped. For this?', 'Tôi gật đầu với cậu. Tôi vỗ tay. Vì cái này sao?', { if: 'max-past-9' }),
    max('Tell her. Or I do.', 'Cậu nói với cô ấy. Hoặc tôi nói.'),
  ],
  choice: {
    after: 11,
    q: 'Max đứng sát mặt bạn. Cả phố im bặt. Bạn nói gì?',
    options: [
      {
        id: 'cinema-max-8-a',
        en: "It's true. I should've told her. I'll tell her.",
        vi: 'Đúng. Lẽ ra tôi phải nói với cô ấy. Tôi sẽ nói.',
        points: 10,
        reply: [max('Now.', 'Ngay.'), narr('Max khoanh tay. Chờ.'), max("Ring her. I'm standing here.", 'Gọi đi. Tôi đứng đây.')],
        then: { id: 'a', after: 2, q: 'Max không rời mắt. Bạn làm gì?', options: S8_A_THEN },
      },
      {
        id: 'cinema-max-8-b',
        en: "It's not like that. We're just friends.",
        vi: 'Không phải vậy. Bọn tôi chỉ là bạn.',
        points: -20,
        reply: MAX_S8_B_REPLY(),
        rejoin: 'end',
      },
      {
        id: 'cinema-max-8-c',
        en: "Stay out of it, Max. She's not yours anymore.",
        vi: 'Đừng xen vào, Max. Cô ấy không còn là của anh nữa.',
        points: -25,
        reply: [
          max('Mine? No.', 'Của tôi? Không.'),
          max('Yours? ...No.', 'Của cậu? ...Không.'),
          narr(PUNCH_C, { shot: 'punch' }),
          max('...Damn it.', '...Chết tiệt.'),
          ben('Max! What have you done?', 'Max! Anh làm cái gì thế?'),
        ],
        then: { id: 'c', after: 4, q: 'Bạn nằm trên mặt đường, má nóng rát. Zoe đang chạy tới. Bạn làm gì?', options: S8_C_THEN },
      },
    ],
  },
};

/** For the one the group has already had it out with: Zoe knows, and stayed. Shorter, as drafted. */
export const MAX_S8V2: RomanceScene = {
  id: 'cinema-max-8v2',
  title: 'Gặp Max',
  scene: 'Giữa phố, ngay chỗ bạn đứng. Vài người đứng lại xem.',
  lines: [
    max('Hey. You.', 'Này. Cậu.'),
    max("She knows. She stayed. I don't get it.", 'Cô ấy biết rồi. Cô ấy vẫn ở lại. Tôi không hiểu.'),
    max('Still two. Still two.', 'Vẫn hai người. Vẫn hai.'),
    max('End it. Or I stop being polite.', 'Chấm dứt đi. Hoặc tôi hết lịch sự.'),
  ],
  choice: {
    after: 3,
    q: 'Max đứng sát mặt bạn. Bạn nói gì?',
    options: [
      {
        id: 'cinema-max-8v2-a',
        en: "I'll end it. This week.",
        vi: 'Tôi sẽ chấm dứt. Tuần này.',
        points: 5,
        reply: [max('Three days.', 'Ba ngày.'), narr('Max quay đi.')],
        rejoin: 'end',
      },
      {
        id: 'cinema-max-8v2-c',
        en: "Zoe's choice. Not yours.",
        vi: 'Zoe quyết. Không phải anh.',
        points: -25,
        reply: [
          max('Mine? No.', 'Của tôi? Không.'),
          narr(PUNCH_C, { shot: 'punch' }),
          max('...Damn it.', '...Chết tiệt.'),
          ben('Max! What have you done?', 'Max! Anh làm cái gì thế?'),
          narr('Zoe chạy tới giữa lúc đám người xôn xao.'),
          ...PAYS(),
          zoe("I forgave you once. There's no second time.", 'Em đã tha cho anh một lần. Không có lần thứ hai.', 'serious'),
          zoe("We're done.", 'Mình hết rồi.', 'serious'),
        ],
        rejoin: 'end',
      },
    ],
  },
};

/** The learner stands at the cinema door at ten, as promised (Max across the street): what Zoe says. */
export const MAX_DOOR: RomanceScene = {
  id: 'cinema-max-door',
  title: 'Cửa rạp phim',
  scene: 'Trước cửa rạp phim, đúng mười giờ tối. Bên kia đường có người đứng.',
  lines: [
    zoe("You're here. At the door. ...Max is across the street, isn't he.", 'Anh tới rồi. Ở cửa. ...Max đứng bên kia đường, đúng không.', 'serious'),
    narr('Bạn nói hết. Zoe nghe, tay siết quai túi.'),
    zoe('I thought I was the only one.', 'Em tưởng mình là người duy nhất.', 'hurt'),
    zoe('You told me yourself. Because he made you.', 'Anh tự nói. Vì anh ấy ép.', 'sad'),
    zoe('That counts for something. Not enough.', 'Thế cũng được tính. Chưa đủ.', 'serious'),
    zoe('And him. Standing there like a bloody guard dog.', 'Còn anh ấy. Đứng đó như con chó giữ nhà chết tiệt.', 'angry'),
  ],
};

/** The learner was not at the door: what happened in the lobby, and the two texts after. */
export const MAX_LOBBY: RomanceScene = {
  id: 'cinema-max-lobby',
  title: 'Sảnh rạp phim',
  scene: 'Sảnh rạp phim, lúc mười giờ tối. Bạn không có mặt: chuyện này bạn nghe lại sau.',
  lines: [
    narr('Mười giờ. Hàng người xếp trước quầy vé. Max bước vào, chỉ nhìn Zoe.'),
    max('Zoe.', 'Zoe.'),
    zoe("Max? We're open. Buy a ticket or—", 'Max? Rạp đang mở. Mua vé hoặc—', 'surprised'),
    max("He's seeing someone else. {other}. Same time as you.", 'Cậu ta đang hẹn hò với người khác. {other}. Cùng lúc với em.'),
    narr('Cả sảnh im lặng. Có người làm rơi hộp bỏng ngô.'),
    max('Gave him till ten. I gave him that.', 'Anh cho cậu ta tới mười giờ. Anh đã cho.'),
    zoe("In front of everyone? You couldn't wait till I closed?", 'Trước mặt mọi người? Anh không đợi được tới lúc em đóng cửa sao?', 'angry'),
    max("He didn't wait to tell you. Why should I?", 'Cậu ta có đợi để nói với em đâu. Sao anh phải đợi?'),
    zoe('Get out, Max.', 'Ra ngoài đi, Max.', 'serious'),
    narr('Max đứng một nhịp, rồi đi ra. Cánh cửa kính đóng lại.'),
    narr('Điện thoại bạn rung lên. Hai tin nhắn của Zoe.'),
    zoe('I heard it from Max. In the lobby. In front of everyone. You had until ten.', 'Em nghe từ Max. Trong sảnh. Trước mặt mọi người. Anh có tới mười giờ.', 'hurt'),
    zoe("Don't come. Don't call.", 'Đừng đến. Đừng gọi.', 'serious'),
  ],
};

/** The three days run out and the learner still dates the other one (the text Zoe sends). */
export const MAX_MSG3: RomanceScene = {
  id: 'cinema-max-msg3',
  title: 'Tin nhắn của Zoe',
  scene: 'Điện thoại bạn rung lên.',
  lines: [narr('Tin nhắn của Zoe, hai dòng.'), zoe('Three days. I counted.', 'Ba ngày. Em đếm rồi.', 'serious'), zoe("You didn't. So I did. Don't come to the cinema.", 'Anh không làm. Nên em làm. Đừng đến rạp.', 'hurt')],
};

// ───────────────────────── the way back ─────────────────────────

export const MAX_AGAIN_2: RomanceScene = {
  id: 'cinema-again-2',
  title: 'Hẹn hò lại: vé suất cuối',
  scene: 'Một tuần sau. Bạn đứng trước quầy vé. Zoe ở sau tấm kính.',
  if: 'zoe-left-exposed',
  // heard once: its own 'scene' event is a flag of the route
  unless: 'cinema-again-2',
  lines: [
    zoe('One ticket? Late show.', 'Một vé? Suất cuối.', 'serious', { outfit: 'work' }),
    zoe("You lied to Max's face. You lied to mine.", 'Anh nói dối trước mặt Max. Anh nói dối trước mặt em.', 'hurt'),
    zoe("Max hit you. I hate that. And part of me wasn't sorry.", 'Max đánh anh. Em ghét chuyện đó. Mà một phần trong em lại không thấy tiếc.', 'sad'),
    zoe("I haven't talked to him since. I don't know if I will.", 'Từ đó em chưa nói chuyện với anh ấy. Em không biết liệu có không.', 'sad'),
    zoe('{other}?', '{other}?', 'serious'),
    zoe("Walk me home. Don't talk. I'll tell you when.", 'Đưa em về. Đừng nói. Khi nào được em sẽ bảo.', 'gentle'),
  ],
  choice: {
    after: 4,
    q: 'Zoe đứng sau tấm kính, chờ. Bạn nói gì?',
    options: [
      {
        id: 'cinema-again-2-a',
        en: "It's over with {other}. It should've been before you.",
        vi: 'Xong với {other} rồi. Lẽ ra phải xong từ trước em.',
        points: 15,
        reply: [zoe("Good. That's the least you could do.", 'Tốt. Thế là tối thiểu.', 'serious')],
      },
      {
        id: 'cinema-again-2-b',
        en: "I'm not asking you to forgive me.",
        vi: 'Anh không xin em tha thứ.',
        points: 5,
        reply: [zoe("Good. I can't.", 'Tốt. Em không tha được.', 'serious')],
      },
      {
        id: 'cinema-again-2-c',
        en: 'Can we start over?',
        vi: 'Mình làm lại từ đầu được không?',
        points: -10,
        reply: [zoe("No. From the point where I stopped trusting you. That's a long way back.", 'Không. Từ chỗ em ngừng tin anh. Xa lắm.', 'sad')],
      },
    ],
  },
};

// ───────────────────────── what is said in the street: the cold days, the bruise ─────────────────────────

/** A line said when the learner stops by somebody (a greeting): who says it (a place's resident), what, and when. */
export interface MaxSaying {
  id: string;
  by: string;
  en: string;
  vi: string;
}

/** The cold days (S2): by the way S1 went ('a' sorry, 'b' argued, 'c' dared), for each of the four who feel it. */
export const MAX_COLD: Readonly<Record<'a' | 'b' | 'c', readonly MaxSaying[]>> = {
  a: [
    { id: 'max-c-phone-a1', by: 'phone', en: 'Not today.', vi: 'Hôm nay không.' },
    { id: 'max-c-phone-a2', by: 'phone', en: "Door's there.", vi: 'Cửa ở đằng kia.' },
    { id: 'max-c-cafe-all', by: 'cafe', en: 'Latte. Next.', vi: 'Latte. Người kế.' },
    { id: 'max-c-cafe-a', by: 'cafe', en: 'Max told me you owned up. ...Still no.', vi: 'Max kể là bạn nhận lỗi. ...Vẫn không.' },
    { id: 'max-c-shop-all', by: 'shop', en: "Bags are free, batteries aren't. ...Not today.", vi: 'Túi miễn phí, pin thì không. ...Hôm nay thì không.' },
    { id: 'max-c-shop-ab', by: 'shop', en: 'Max is my mate. Go easy.', vi: 'Max là bạn tôi. Liệu mà ăn nói.' },
    { id: 'max-c-zoe-1', by: 'cinema', en: 'I said hi to Emma this morning. She looked at the milk.', vi: 'Sáng nay em chào Emma. Chị ấy nhìn chai sữa.' },
    { id: 'max-c-zoe-2', by: 'cinema', en: "I walked past his window. He didn't look up.", vi: 'Em đi ngang cửa kính của anh ấy. Anh ấy không ngẩng lên.' },
  ],
  b: [
    { id: 'max-c-phone-b1', by: 'phone', en: "Shop's shut. To you.", vi: 'Tiệm đóng. Với cậu.' },
    { id: 'max-c-phone-b2', by: 'phone', en: 'Out.', vi: 'Ra ngoài.' },
    { id: 'max-c-cafe-all', by: 'cafe', en: 'Latte. Next.', vi: 'Latte. Người kế.' },
    { id: 'max-c-cafe-b', by: 'cafe', en: 'I heard you two had words.', vi: 'Tôi nghe hai người có chuyện.' },
    { id: 'max-c-shop-all', by: 'shop', en: "Bags are free, batteries aren't. ...Not today.", vi: 'Túi miễn phí, pin thì không. ...Hôm nay thì không.' },
    { id: 'max-c-shop-ab', by: 'shop', en: 'Max is my mate. Go easy.', vi: 'Max là bạn tôi. Liệu mà ăn nói.' },
    { id: 'max-c-zoe-1', by: 'cinema', en: 'I said hi to Emma this morning. She looked at the milk.', vi: 'Sáng nay em chào Emma. Chị ấy nhìn chai sữa.' },
    { id: 'max-c-zoe-2', by: 'cinema', en: "I walked past his window. He didn't look up.", vi: 'Em đi ngang cửa kính của anh ấy. Anh ấy không ngẩng lên.' },
  ],
  c: [
    { id: 'max-c-phone-c1', by: 'phone', en: "Out. Don't make me say it, {name}.", vi: 'Ra ngoài. Đừng bắt tôi nói lần nữa, {name}.' },
    { id: 'max-c-cafe-all', by: 'cafe', en: 'Latte. Next.', vi: 'Latte. Người kế.' },
    { id: 'max-c-cafe-c', by: 'cafe', en: "A fist on a shutter. In front of Ben's. Really?", vi: 'Nắm đấm nện vào cửa cuốn. Ngay trước tiệm Ben. Thật sao?' },
    { id: 'max-c-shop-all', by: 'shop', en: "Bags are free, batteries aren't. ...Not today.", vi: 'Túi miễn phí, pin thì không. ...Hôm nay thì không.' },
    { id: 'max-c-shop-c', by: 'shop', en: "I saw it. He's not like that. You put him there.", vi: 'Tôi thấy hết. Anh ấy không như thế. Cậu đẩy anh ấy tới đó.' },
    { id: 'max-c-zoe-1', by: 'cinema', en: 'I said hi to Emma this morning. She looked at the milk.', vi: 'Sáng nay em chào Emma. Chị ấy nhìn chai sữa.' },
    { id: 'max-c-zoe-2', by: 'cinema', en: "I walked past his window. He didn't look up.", vi: 'Em đi ngang cửa kính của anh ấy. Anh ấy không ngẩng lên.' },
  ],
};

/**
 * The cold phase's Max line for C is the tables' S2-05: "Out. Don't make me say it, {name}." The learner's name cannot be in a
 * clip, so what is said and shown is the same name-less line (the one deviation in this table: the clip is the line the
 * draft gives, the name is left out as every other called name is).
 */

/** After the learner was hit (S8 B / C): what the town says to a bruised face for a few days (X-01 … X-06, S8-E1). */
export const MAX_BRUISE: readonly MaxSaying[] = [
  { id: 'max-x-board', by: 'board', en: "Your face. Did Max—? Never mind. Didn't ask.", vi: 'Mặt bạn. Max có— Thôi. Tôi không hỏi.' },
  { id: 'max-x-clinic', by: 'clinic', en: "Hold still. Who did this? ...Don't tell me. I'll guess.", vi: 'Giữ yên. Ai làm? ...Đừng nói. Tôi đoán được.' },
  { id: 'max-x-home', by: 'home', en: 'Good heavens, dear. Who did that to you?', vi: 'Trời đất, cháu. Ai làm cháu ra thế này?' },
  { id: 'max-x-cafe', by: 'cafe', en: "I'm not asking. Sit. Ice. Then go.", vi: 'Tôi không hỏi. Ngồi. Đá lạnh. Rồi đi.' },
  { id: 'max-x-cafe-e1', by: 'cafe', en: "Max is my friend. So is Zoe. You're not.", vi: 'Max là bạn tôi. Zoe cũng vậy. Bạn thì không.' },
  { id: 'max-x-shop', by: 'shop', en: 'Take your face somewhere else, mate.', vi: 'Mang cái mặt cậu đi chỗ khác.' },
  { id: 'max-x-cinema', by: 'cinema', en: "Ice it. ...I'm still angry.", vi: 'Chườm đá đi. ...Em vẫn còn giận.' },
];

/** Zoe's one sentence at the next meeting, in the three days (S8U): `{other}` is the one still dated. */
export const MAX_DEADLINE: readonly MaxSaying[] = [
  { id: 'max-u-1', by: 'cinema', en: 'Three days. End it with {other}, or end it with me.', vi: 'Ba ngày. Chấm dứt với {other}, hoặc chấm dứt với em.' },
  { id: 'max-u-2', by: 'cinema', en: "I'll call when I can look at you.", vi: 'Khi nào nhìn mặt anh được em sẽ gọi.' },
];

/** S1's four ways, for the thaw score (3 / 2 / 1 / 0) and the cold set. */
export const S1_PICKS = { 'cinema-max-1-a': 'a', 'cinema-max-1-b1': 'b', 'cinema-max-1-b2': 'b', 'cinema-max-1-c': 'c' } as const;

/** Every scene of Max's drama that is a scene of Zoe's route (Suitor.extra). */
export const MAX_EXTRA_SCENES: readonly RomanceScene[] = [MAX_S1, MAX_S5, MAX_S5B, MAX_S6, MAX_S7, MAX_S8, MAX_S8V2, MAX_DOOR, MAX_LOBBY, MAX_MSG3];

/**
 * The scenes of the drama and the two dates it rewrote (owner-approved in docs/drafts/max-drama-draft.md): longer and with more
 * voices than the usual date, with no ear-training key line. The content tests keep the usual limits for every other scene.
 */
export const MAX_DRAMA_SCENE_IDS: ReadonlySet<string> = new Set([...MAX_EXTRA_SCENES.map((s) => s.id), MAX_AGAIN_2.id, 'cinema-date-2', 'cinema-date-3', 'cinema-date-3-cold', 'cinema-date-9']);
