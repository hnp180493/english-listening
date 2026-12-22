// What the learner can say to make up in person, without any AI (docs/mood.md §5, features/town/MakeUp): three English
// sentences, read and not voiced (the learner's own words: no clips). One names what was wrong; a lazy one says sorry and
// moves on; one blames them. A serious anger asks a second time: what about next time? {other} is the third person.

export type MakeUpKind = 'right' | 'lazy' | 'blame';

export interface MakeUpOption {
  kind: MakeUpKind;
  text: string;
  vi: string;
}

export type MakeUpTopic = 'texts' | 'gift' | 'outing' | 'other' | 'next';

const set = (right: [string, string], lazy: [string, string], blame: [string, string]): readonly MakeUpOption[] => [
  { kind: 'right', text: right[0], vi: right[1] },
  { kind: 'lazy', text: lazy[0], vi: lazy[1] },
  { kind: 'blame', text: blame[0], vi: blame[1] },
];

/** The set of `texts` that fits words said face to face too (docs/chat.md §16): none of its lines speaks of a text. */
export const SAID_SET = 1;

export const MAKE_UP: Readonly<Record<MakeUpTopic, readonly (readonly MakeUpOption[])[]>> = {
  texts: [
    set(
      ["I was rude to you in my texts. You didn't deserve that.", 'Mình nhắn tin thô lỗ với bạn. Bạn không đáng bị vậy.'],
      ['Sorry, okay? Can we talk about something else?', 'Xin lỗi, được chưa? Nói chuyện khác đi?'],
      ['You take everything too seriously. I was just joking.', 'Bạn nghiêm trọng hóa mọi thứ. Mình chỉ đùa thôi.'],
    ),
    set(
      ['I was in a bad mood and I took it out on you. That was wrong.', 'Mình đang bực rồi trút lên bạn. Vậy là sai.'],
      ["My bad. Anyway, what's up?", 'Lỗi mình. Mà thôi, có gì mới không?'],
      ['I only said that because you were being annoying.', 'Tại bạn phiền quá nên mình mới nói vậy.'],
    ),
    set(
      ["I read my texts again. They were mean, and I'm sorry.", 'Mình đọc lại tin mình nhắn rồi. Ác ý thật, mình xin lỗi.'],
      ['Sorry if you got upset, I guess.', 'Ừ thì xin lỗi nếu bạn buồn.'],
      ['Come on, it was just a few texts.', 'Thôi nào, có mấy cái tin nhắn chứ mấy.'],
    ),
  ],
  gift: [
    set(
      ["I gave {other} a gift and didn't tell you. I should have thought about how you'd feel.", 'Mình tặng quà cho {other} mà không nói với bạn. Đáng ra mình phải nghĩ bạn sẽ thấy sao.'],
      ['Sorry. Are we good now?', 'Xin lỗi. Giờ ổn rồi chứ?'],
      ["It was only a gift. You're getting jealous over nothing.", 'Có món quà thôi mà. Bạn ghen vớ vẩn.'],
    ),
    set(
      ['You should have heard about the gift from me, not from other people.', 'Chuyện món quà, đáng ra bạn phải nghe từ mình chứ không phải từ người khác.'],
      ["Okay, okay, I'm sorry. Let's go eat.", 'Rồi rồi, xin lỗi. Đi ăn đi.'],
      ['I can give gifts to anyone I want.', 'Mình thích tặng quà cho ai là quyền của mình.'],
    ),
  ],
  outing: [
    set(
      ["I went out with {other} and never told you. I'd be hurt too.", 'Mình đi chơi với {other} mà không nói gì với bạn. Là mình thì mình cũng tổn thương.'],
      ['Sorry. Can we just forget it?', 'Xin lỗi. Bỏ qua được không?'],
      ["So I can't even have friends now?", 'Vậy giờ mình không được có bạn nữa à?'],
    ),
    set(
      ["I should have told you I was going out with {other}. That's on me.", 'Đáng ra mình phải nói là mình đi với {other}. Lỗi ở mình.'],
      ['Sorry about that. Nice weather, huh?', 'Xin lỗi chuyện đó nha. Trời đẹp ha?'],
      ['It was one trip. Why are you making such a big deal out of it?', 'Có một chuyến thôi. Sao bạn làm to chuyện vậy?'],
    ),
  ],
  other: [
    set(
      ["I hurt you, and I didn't even ask how you felt. I'm sorry.", 'Mình làm bạn tổn thương mà còn không hỏi bạn thấy sao. Mình xin lỗi.'],
      ['Sorry for whatever I did.', 'Xin lỗi, dù mình chả biết mình làm gì.'],
      ["You're overreacting.", 'Bạn làm quá rồi đó.'],
    ),
  ],
  next: [
    set(
      ["Next time I'm upset, I'll listen to you first. I won't snap at you.", 'Lần sau có bực, mình sẽ nghe bạn trước. Mình không gắt với bạn nữa.'],
      ["I don't know. Let's not talk about it.", 'Không biết nữa. Thôi đừng nói chuyện này.'],
      ["It won't happen if you don't make me angry.", 'Bạn đừng chọc giận mình thì đâu có chuyện.'],
    ),
    set(
      ["I'll come and talk to you about it. You won't have to find out later.", 'Mình sẽ tới nói với bạn. Bạn không phải biết sau nữa.'],
      ['Yeah, sure, next time, whatever.', 'Ờ, lần sau, sao cũng được.'],
      ['You do it too, you know.', 'Bạn cũng vậy chứ bộ.'],
    ),
  ],
};
