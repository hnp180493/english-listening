// Bay FM's items about the learner's life (core/town/gossip.ts radioItem; docs/marriage-plan.md §5 road 4): only
// what is public and touches Westbay (a wedding, a remarriage, a divorce with somebody of Westbay, or Tom's: Marcus
// is his pen friend). Read by Marcus (docs/city.md: warm, chatty, says "Westbay", never "mate"), browser voice.
// Never gossip, never jealousy; a divorce tactfully, no details. {name} = the partner or ex, {mate} = the learner's
// role word.

import type { RadioLife } from '../../core/town/gossip';

export const RADIO_LIFE: readonly RadioLife[] = [
  {
    kind: 'wedding',
    lines: [
      { text: 'Now, some happy news for Westbay.', vi: 'Giờ là một tin vui cho Westbay.' },
      { text: '{name} got married this week, and the news has reached us here.', vi: '{name} đã cưới trong tuần này, và tin đã tới tai chúng tôi.' },
      { text: "Congratulations to {name} and {name}'s new {mate}, from all of us here!", vi: 'Chúc mừng {name} và {mate} mới của {name}, từ tất cả chúng tôi ở đây!' },
    ],
  },
  {
    kind: 'wedding',
    lines: [
      { text: 'A wedding to report, and a lovely one at that.', vi: 'Có một đám cưới để kể, mà là một đám cưới rất đẹp.' },
      { text: '{name} said I do, and Westbay sends its warmest wishes.', vi: '{name} đã nói đồng ý, và Westbay gửi lời chúc nồng ấm nhất.' },
      { text: "And {name}'s new {mate}, look after {name} for us!", vi: 'Còn {mate} mới của {name}, chăm sóc {name} giúp chúng tôi nhé!' },
    ],
  },
  {
    kind: 'remarried',
    lines: [
      { text: "Here's a story that made me smile today, Westbay.", vi: 'Đây là một chuyện làm tôi mỉm cười hôm nay, Westbay ạ.' },
      { text: '{name} has married again, and to the very same person.', vi: '{name} đã cưới lần nữa, và vẫn đúng người đó.' },
      { text: 'Second time lucky, they say. We wish them both the very best.', vi: 'Người ta bảo lần hai sẽ may mắn. Chúng tôi chúc cả hai mọi điều tốt đẹp nhất.' },
    ],
  },
  {
    kind: 'remarried',
    lines: [
      { text: 'Now, a little love story with a happy second chapter.', vi: 'Giờ là một chuyện tình nhỏ với chương hai có hậu.' },
      { text: "{name} and {name}'s {mate} are married once more.", vi: '{name} và {mate} của {name} lại cưới nhau lần nữa.' },
      { text: 'From everyone at Bay FM, congratulations, and welcome back!', vi: 'Từ mọi người ở Bay FM, xin chúc mừng, và mừng hai người trở lại!' },
    ],
  },
  {
    kind: 'divorced',
    lines: [
      { text: "One more piece of news, and I'll keep it short.", vi: 'Thêm một tin nữa, và tôi sẽ nói ngắn thôi.' },
      { text: "{name} and {name}'s {mate} have gone their separate ways.", vi: '{name} và {mate} của {name} đã đường ai nấy đi.' },
      { text: 'We wish them both well. Be kind out there, Westbay.', vi: 'Chúng tôi chúc cả hai mọi điều tốt lành. Hãy tử tế với nhau nhé, Westbay.' },
    ],
  },
  {
    kind: 'divorced',
    lines: [
      { text: 'A quieter item now, Westbay.', vi: 'Giờ là một tin trầm lặng hơn, Westbay ạ.' },
      { text: "{name} and {name}'s {mate} have ended their marriage.", vi: '{name} và {mate} của {name} đã kết thúc cuộc hôn nhân.' },
      { text: 'No details from us. Just our best wishes to both of them.', vi: 'Chúng tôi không nói chi tiết. Chỉ gửi lời chúc tốt đẹp nhất tới cả hai.' },
    ],
  },
];
