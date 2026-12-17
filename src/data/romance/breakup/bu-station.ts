// The break-up scene of Sam (docs/drafts/breakup-sam-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const SAM_BREAKUP: BreakupPack = {
  who: 'station',
  scene: 'Tối muộn ở bến xe, chuyến cuối vừa chạy. Sam khóa quầy vé, Chip nằm dưới chân.',
  opening: [
    { who: 'them', en: 'Ten fifteen\'s gone. ...You didn\'t come for the bus, did you?', vi: 'Chuyến mười giờ mười lăm đi rồi. ...Em đâu có đến vì xe buýt, đúng không?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Em cần nói chuyện với anh. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Okay. Sit down. Chip, move over.', vi: 'Được. Ngồi đi. Chip, xích ra.' },
    { who: 'narr', vi: 'Sam đặt ly trà sữa cuối ca lên ghế chờ giữa hai người. Chip tựa đầu lên giày bạn.' },
    { who: 'them', en: 'I\'m listening. I\'m not good at talking. But I\'m listening.', vi: 'Anh nghe đây. Anh không giỏi nói. Nhưng anh nghe.' },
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
        { who: 'them', en: 'Okay.', vi: 'Được.' },
        { who: 'them', en: 'Is it something I said? Or something I didn\'t say?', vi: 'Do anh nói gì? Hay do anh không nói gì?' },
        { who: 'them', en: 'I should\'ve told you more. I\'m bad at it.', vi: 'Lẽ ra anh phải nói với em nhiều hơn. Anh dở khoản đó.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại anh. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yeah.', vi: 'Ừ.' },
        { who: 'them', en: 'I figured. I didn\'t text enough. I know.', vi: 'Anh đoán rồi. Anh nhắn ít quá. Anh biết.' },
        { who: 'them', en: 'It\'s late. Let me walk you to the corner. That doesn\'t change.', vi: 'Khuya rồi. Để anh đưa em ra đầu phố. Việc đó không đổi.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'We fight because I don\'t talk. I know.', vi: 'Mình cãi nhau vì anh không nói. Anh biết.' },
        { who: 'them', en: 'I\'ll say more. One more sentence a day. Okay? Try me.', vi: 'Anh sẽ nói nhiều hơn. Mỗi ngày thêm một câu. Được không? Cho anh thử.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Em đã nghĩ rất nhiều rồi. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yeah. We do.', vi: 'Ừ. Đúng vậy.' },
        { who: 'them', en: 'I go quiet. You get loud. It\'s not working.', vi: 'Anh im. Em lớn tiếng. Thế không ổn.' },
        { who: 'them', en: 'I don\'t want to be the reason you\'re tired.', vi: 'Anh không muốn là lý do khiến em mệt.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else.', vi: 'Người khác.' },
        { who: 'them', en: 'I said I\'d liked you since that rainy night. I meant it.', vi: 'Anh đã nói anh thích em từ cái đêm mưa đó. Anh nói thật.' },
        { who: 'them', en: 'I\'m not going to shout. I don\'t do that. Give me a minute.', vi: 'Anh sẽ không hét. Anh không làm thế. Cho anh một phút.' },
        { who: 'narr', vi: 'Sam nhìn đồng hồ ở bến xe, không nhìn bạn. Chip rên khẽ, rúc đầu vào chân anh.' },
      ],
      low: [
        { who: 'them', en: 'Okay.', vi: 'Được.' },
        { who: 'them', en: 'You said it in person. I\'ll give you that.', vi: 'Em nói trực tiếp. Anh ghi nhận chuyện đó.' },
        { who: 'them', en: 'I need to lock up now. Alone.', vi: 'Giờ anh cần khóa cửa. Một mình.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. Here. Take my umbrella. It\'s going to rain.', vi: 'Em cũng vậy. Đây. Cầm ô của anh. Sắp mưa rồi.' },
    low: { who: 'them', en: 'You too. Walk where the lights are.', vi: 'Em cũng vậy. Đi chỗ nào có đèn.' },
    c: { high: { who: 'them', en: 'Take the umbrella. You\'ll need it. Don\'t bring it back.', vi: 'Cầm ô đi. Em sẽ cần. Đừng mang trả.' }, low: { who: 'them', en: 'Take the umbrella. You\'ll need it. Don\'t bring it back.', vi: 'Cầm ô đi. Em sẽ cần. Đừng mang trả.' } },
  },
  friends: { high: { who: 'them', en: 'Maybe. Chip would like that.', vi: 'Có thể. Chip sẽ thích.' }, low: { who: 'them', en: 'I\'m not good at that. But maybe.', vi: 'Anh không giỏi chuyện đó. Nhưng có thể.' } },
  quiet: 'Bạn rời bến xe. Sam đứng ở cửa quầy vé, tay vẫn cầm chiếc ô, cho đến khi bạn khuất.',
  waiting: {
    ab: [
      { who: 'them', en: 'Hey. Number nine\'s late. Sit. It\'s fine.', vi: 'Này. Xe số chín trễ rồi. Ngồi đi. Không sao đâu.' },
      { who: 'them', en: 'Chip slept on my shoes last night. He knows.', vi: 'Đêm qua Chip ngủ trên giày anh. Nó biết đấy.' },
      { who: 'them', en: 'I haven\'t called Mom yet. I will. It\'s a hard call.', vi: 'Anh chưa gọi mẹ. Anh sẽ gọi. Cuộc gọi khó lắm.' },
    ],
    c: [
      { who: 'them', en: 'Morning. Timetable\'s on the wall.', vi: 'Chào buổi sáng. Lịch xe ở trên tường.' },
      { who: 'them', en: 'Ten fifteen. Last bus. Same as always.', vi: 'Mười giờ mười lăm. Chuyến cuối. Như mọi khi.' },
      { who: 'them', en: 'I\'m working. I can\'t do this right now.', vi: 'Anh đang làm việc. Giờ anh không nói được.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'park', en: 'Sam didn\'t say good morning today. He always says good morning.', vi: 'Hôm nay Sam không chào buổi sáng. Lúc nào anh ấy cũng chào.' },
      { by: 'clinic', en: 'He came in for a check-up he didn\'t need. Said almost nothing.', vi: 'Anh ấy đến khám một lần không cần thiết. Hầu như không nói gì.' },
    ],
    c: [
      { by: 'park', en: 'He left the ticket booth light on all night. Sam never forgets the lights.', vi: 'Anh ấy để đèn quầy vé sáng cả đêm. Sam có bao giờ quên tắt đèn đâu.' },
      { by: 'clinic', en: 'I\'m not going to say anything. Sam wouldn\'t want me to.', vi: 'Tôi sẽ không nói gì cả. Sam sẽ không muốn tôi nói.' },
    ],
  },
  idea: {
    abHigh: 'Three or four words. The gist: "Did you get home? Chip is asking."',
    abLow: 'Short, polite. The gist: "Take care. I\'m still at the bus station."',
    c: 'Almost nothing. The gist: "I won\'t text again. Take care."',
  },
};
