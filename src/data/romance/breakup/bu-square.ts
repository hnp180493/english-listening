// The break-up scene of Leo (docs/drafts/breakup-leo-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const LEO_BREAKUP: BreakupPack = {
  who: 'square',
  scene: 'Chiều tối ở quảng trường, bên đài phun nước. Leo ngồi trên bậc đá, một ly trà sữa chưa uống bên cạnh.',
  opening: [
    { who: 'them', en: 'Hey! There you are. I was about to text you. Bubble tea?', vi: 'Này! Em đây rồi. Anh định nhắn em. Uống trà sữa không?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Em cần nói chuyện với anh. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Okay. Let\'s sit by the fountain.', vi: 'Được. Mình ngồi cạnh đài phun nước nhé.' },
    { who: 'narr', vi: 'Leo đặt ly trà sữa xuống bậc đá. Nụ cười tắt hẳn. Anh không giả vờ gì nữa.' },
    { who: 'them', en: 'I\'m listening. Straight, okay? Just say it.', vi: 'Anh nghe đây. Nói thẳng nhé? Em cứ nói đi.' },
  ],
  learner: {
    a: { who: 'you', en: 'I don\'t think we\'re right for each other.', vi: 'Em nghĩ hai đứa không hợp nhau.' },
    b: { who: 'you', en: 'We keep fighting. I\'m tired of it.', vi: 'Mình cứ cãi nhau hoài. Em mệt rồi.' },
    c: { who: 'you', en: 'There\'s someone else. I\'m sorry.', vi: 'Có người khác rồi. Em xin lỗi.' },
    kind: { who: 'you', en: 'Take care of yourself.', vi: 'Anh giữ gìn sức khỏe nhé.' },
    friends: { who: 'you', en: 'I hope we can still be friends someday.', vi: 'Em mong một ngày nào đó mình vẫn là bạn.' },
  },
  reasons: {
    a: {
      high: [
        { who: 'them', en: 'Okay. That hurts. I\'m not going to pretend it doesn\'t.', vi: 'Được. Anh đau. Anh sẽ không giả vờ là không.' },
        { who: 'them', en: 'I thought we were good. Was I wrong, or did I just miss it?', vi: 'Anh tưởng mình ổn. Anh sai, hay anh đã bỏ lỡ?' },
        { who: 'them', en: 'Tell me the truth. I\'d rather have all of it.', vi: 'Em cứ nói thật. Anh muốn nghe hết.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại anh. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yeah. Okay. I think I\'ve felt that for a while.', vi: 'Ừ. Được rồi. Anh nghĩ anh cũng cảm thấy từ lâu.' },
        { who: 'them', en: 'It still stings. I won\'t lie.', vi: 'Vẫn đau. Anh không nói dối đâu.' },
        { who: 'them', en: 'Thanks for being honest. That\'s all I ever want.', vi: 'Cảm ơn em đã thật lòng. Anh chỉ cần có thế.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'I hate the fighting too. I didn\'t say it. I should have.', vi: 'Anh cũng ghét cãi nhau. Anh không nói. Lẽ ra anh phải nói.' },
        { who: 'them', en: 'Can we try one real talk first? No games, no fountain. Just us.', vi: 'Mình thử một buổi nói chuyện thật lòng trước được không? Không trò chơi, không đài phun nước. Chỉ hai đứa.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Em đã nghĩ rất nhiều rồi. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'I stopped looking forward to Tuesdays. That\'s how I knew.', vi: 'Anh thôi mong tối thứ Ba. Nhờ vậy anh mới biết.' },
        { who: 'them', en: 'I\'m sad. I\'m just going to say it. I\'m sad.', vi: 'Anh buồn. Anh cứ nói ra. Anh buồn.' },
        { who: 'them', en: 'But I don\'t want to keep doing this to you.', vi: 'Nhưng anh không muốn cứ làm thế này với em.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else. Okay.', vi: 'Người khác. Được rồi.' },
        { who: 'them', en: 'That\'s... I need a second. That really hurts.', vi: 'Cái đó... anh cần một chút. Đau thật đấy.' },
        { who: 'them', en: 'You were half the reason I stayed in this town. I\'m not saying it to make you feel bad. It\'s just true.', vi: 'Em là một nửa lý do anh ở lại thị trấn này. Anh không nói để em áy náy. Chỉ là sự thật thôi.' },
        { who: 'narr', vi: 'Leo nhìn mặt nước, nuốt khan. Anh không cố cười.' },
      ],
      low: [
        { who: 'them', en: '...Okay. Thank you for telling me.', vi: '...Được rồi. Cảm ơn em đã nói.' },
        { who: 'them', en: 'I\'m hurt. I\'m not going to hide that.', vi: 'Anh đau. Anh sẽ không giấu chuyện đó.' },
        { who: 'them', en: 'I think I need to walk by myself for a bit.', vi: 'Anh nghĩ anh cần đi bộ một mình một lát.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. I mean it. I\'ll still say hi in the street.', vi: 'Em cũng vậy. Anh nói thật. Anh vẫn sẽ chào em ngoài phố.' },
    low: { who: 'them', en: 'You too. See you around town.', vi: 'Em cũng vậy. Gặp nhau trong thị trấn nhé.' },
  },
  friends: { high: { who: 'them', en: 'I hope so too. I don\'t know when. But I do.', vi: 'Anh cũng mong vậy. Anh không biết bao giờ. Nhưng anh mong.' }, low: { who: 'them', en: 'Maybe. I\'ll tell you when I\'m ready.', vi: 'Có thể. Khi nào sẵn sàng anh sẽ nói.' } },
  quiet: 'Bạn đứng dậy bước đi. Leo không gọi theo, nhưng nhìn theo cho đến khi bạn khuất sau góc quảng trường.',
  waiting: {
    ab: [
      { who: 'them', en: 'Hey. I\'m doing okay. Mostly. I\'m just telling you so you don\'t have to guess.', vi: 'Này. Anh ổn. Phần lớn là ổn. Anh nói để em đỡ phải đoán.' },
      { who: 'them', en: 'The plaza\'s quiet today. I\'m not used to that.', vi: 'Hôm nay quảng trường yên quá. Anh chưa quen.' },
      { who: 'them', en: 'It hurts a bit less than yesterday. That\'s the truth.', vi: 'Hôm nay đỡ đau hơn hôm qua một chút. Thật đấy.' },
    ],
    c: [
      { who: 'them', en: 'Hi. I\'ll keep it short today. Not mad. Just hurt.', vi: 'Chào em. Hôm nay anh nói ngắn thôi. Không giận. Chỉ đau.' },
      { who: 'them', en: 'I\'m not angry at you. I\'m also not okay yet. Both are true.', vi: 'Anh không giận em. Nhưng cũng chưa ổn. Cả hai đều đúng.' },
      { who: 'them', en: 'I\'ll say hi again soon. Not today.', vi: 'Anh sẽ lại chào em sớm thôi. Nhưng không phải hôm nay.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'cinema', en: 'Leo\'s been sitting by the fountain every evening this week. I don\'t know what to say to him.', vi: 'Cả tuần nay chiều nào Leo cũng ngồi cạnh đài phun nước. Tôi không biết nói gì với anh ấy.' },
      { by: 'friend', en: 'He told me he\'s sad. Just like that. I\'ve never heard a guy say it so plainly.', vi: 'Anh ấy bảo tôi là anh ấy buồn. Cứ thế mà nói. Tôi chưa từng nghe đàn ông nói thẳng đến vậy.' },
    ],
    c: [
      { by: 'cinema', en: 'I\'m not going to say a word. I know what it\'s like to be the one who walks away.', vi: 'Tôi sẽ không nói gì cả. Tôi biết cảm giác là người ra đi.' },
      { by: 'friend', en: 'Everyone knows. He isn\'t hiding it. That\'s just Leo.', vi: 'Ai cũng biết rồi. Anh ấy không giấu. Leo là vậy mà.' },
    ],
  },
  idea: {
    abHigh: 'Says the feeling plainly. The gist: "I\'m sad, and I\'m telling you honestly. But I\'m not angry. Text me if you need anything."',
    abLow: 'Light. The gist: "Thanks for being honest. I\'m okay. If we meet by the fountain, say hi."',
    c: 'Short and true. The gist: "It hurts and I won\'t say it doesn\'t. Give me a few days."',
  },
};
