// The break-up scene of Emma (docs/drafts/breakup-emma-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const EMMA_BREAKUP: BreakupPack = {
  who: 'cafe',
  scene: 'Quán đã vãn khách. Emma đang lau quầy, thấy bạn đứng ở cửa mà không gọi gì.',
  opening: [
    { who: 'them', en: 'Hey, you. You haven\'t ordered. That\'s not like you.', vi: 'Này anh. Anh chưa gọi gì. Không giống anh chút nào.' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Anh cần nói chuyện với em. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Sure. Let me turn the sign around.', vi: 'Được. Để em lật bảng đóng cửa.' },
    { who: 'narr', vi: 'Emma lật tấm bảng sang "CLOSED", ngồi xuống đối diện bạn, hai tay đặt trên bàn.' },
    { who: 'them', en: 'Okay. I\'m listening. What\'s going on?', vi: 'Rồi. Em nghe đây. Có chuyện gì thế?' },
  ],
  learner: {
    a: { who: 'you', en: 'I don\'t think we\'re right for each other.', vi: 'Anh nghĩ hai đứa không hợp nhau.' },
    b: { who: 'you', en: 'We keep fighting. I\'m tired of it.', vi: 'Mình cứ cãi nhau hoài. Anh mệt rồi.' },
    c: { who: 'you', en: 'There\'s someone else. I\'m sorry.', vi: 'Có người khác rồi. Anh xin lỗi.' },
    kind: { who: 'you', en: 'Take care of yourself.', vi: 'Em giữ gìn sức khỏe nhé.' },
    friends: { who: 'you', en: 'I hope we can still be friends someday.', vi: 'Anh mong một ngày nào đó mình vẫn là bạn.' },
  },
  reasons: {
    a: {
      high: [
        { who: 'them', en: 'Wait. What? We were fine last week.', vi: 'Khoan. Gì cơ? Tuần trước mình còn ổn mà.' },
        { who: 'them', en: 'Is this about something I did? Tell me. I can change it.', vi: 'Có phải vì em làm gì không? Nói đi. Em sửa được mà.' },
        { who: 'them', en: 'Please don\'t do this. Not like this.', vi: 'Đừng làm vậy. Đừng như thế này.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại em. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: '...Yeah. I kind of felt that coming.', vi: '...Ừ. Em cũng đoán được phần nào.' },
        { who: 'them', en: 'We stopped really talking a while ago, didn\'t we?', vi: 'Mình thôi nói chuyện thật lòng từ lâu rồi, đúng không?' },
        { who: 'them', en: 'Thanks for telling me to my face.', vi: 'Cảm ơn anh đã nói thẳng với em.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'I know. I hate it too. So let\'s fix it, not end it.', vi: 'Em biết. Em cũng ghét thế. Vậy mình sửa nó, đừng kết thúc.' },
        { who: 'them', en: 'Give me one more chance. Please. Just one.', vi: 'Cho em thêm một cơ hội. Làm ơn. Chỉ một thôi.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Honestly? Me too. It\'s exhausting.', vi: 'Nói thật nhé? Em cũng vậy. Mệt lắm.' },
        { who: 'them', en: 'Maybe we\'re better apart than like this.', vi: 'Có khi xa nhau còn hơn như thế này.' },
        { who: 'them', en: 'I don\'t want to hate you. So... okay.', vi: 'Em không muốn ghét anh. Nên... được thôi.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else? Since when?', vi: 'Người khác? Từ bao giờ?' },
        { who: 'them', en: 'I trusted you. I really did.', vi: 'Em đã tin anh. Thật lòng đấy.' },
        { who: 'them', en: 'Don\'t say sorry. Just... don\'t.', vi: 'Đừng xin lỗi. Chỉ là... đừng.' },
        { who: 'narr', vi: 'Emma siết chặt chiếc khăn lau quầy, mắt nhìn xuống bàn.' },
      ],
      low: [
        { who: 'them', en: '...Wow. Okay.', vi: '...Ồ. Được rồi.' },
        { who: 'them', en: 'At least you were honest. I\'ll give you that.', vi: 'Ít ra anh nói thật. Em công nhận chuyện đó.' },
        { who: 'them', en: 'Please go. I need a minute.', vi: 'Anh đi đi. Em cần chút yên tĩnh.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. Really.', vi: 'Anh cũng vậy. Thật đấy.' },
    low: { who: 'them', en: 'You too.', vi: 'Anh cũng vậy.' },
    c: { high: { who: 'them', en: '...You too.', vi: '...Anh cũng vậy.' } },
  },
  friends: { high: { who: 'them', en: 'Maybe. Not today.', vi: 'Có thể. Nhưng không phải hôm nay.' }, low: { who: 'them', en: 'Ask me again in a while.', vi: 'Một thời gian nữa hỏi lại em.' } },
  quiet: 'Bạn đứng dậy, cúi đầu, đẩy cửa ra. Emma nhìn theo cánh cửa đang khép lại.',
  waiting: {
    ab: [
      { who: 'them', en: 'Latte, two sugars, right? ...Sorry. Old habit.', vi: 'Latte, hai đường, đúng không? ...Xin lỗi. Thói quen cũ.' },
      { who: 'them', en: 'It\'s fine. You\'re a customer. Customers are welcome.', vi: 'Không sao. Anh là khách. Khách thì được chào đón.' },
      { who: 'them', en: 'Table by the window\'s free. I\'ll bring it over.', vi: 'Bàn cạnh cửa sổ còn trống. Em mang ra cho.' },
    ],
    c: [
      { who: 'them', en: 'What can I get you?', vi: 'Anh dùng gì?' },
      { who: 'them', en: 'Table\'s free. I\'ll bring the order. Please don\'t talk to me about it.', vi: 'Bàn còn trống. Em mang ra. Làm ơn đừng nói với em chuyện đó.' },
      { who: 'them', en: 'I\'m working. I\'ll talk when I\'m ready.', vi: 'Em đang làm. Khi nào sẵn sàng em sẽ nói.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'home', en: 'Poor Emma. She hasn\'t touched her own coffee all week.', vi: 'Tội Emma. Cả tuần nay cô ấy không đụng tới ly cà phê của mình.' },
      { by: 'shop', en: 'These things happen. Give her time.', vi: 'Chuyện này hay xảy ra. Cho cô ấy thời gian.' },
    ],
    c: [
      { by: 'home', en: 'Did you hear? He left Emma for someone else.', vi: 'Nghe chưa? Anh ấy bỏ Emma vì người khác.' },
      { by: 'shop', en: 'Let\'s not say too much. It\'s their business.', vi: 'Đừng nói nhiều. Là chuyện của họ.' },
    ],
  },
  idea: {
    abHigh: 'Gentle, a little sad, not clinging. The gist: "I\'m okay. Mostly okay."',
    abLow: 'Polite. The gist: "No hard feelings. The café is open if you want a coffee."',
    c: 'Short and cold. The gist: "I won\'t tell anyone. But the town is small." No promise of coming back.',
  },
};
