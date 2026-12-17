// The break-up scene of Kim (docs/drafts/breakup-kim-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const KIM_BREAKUP: BreakupPack = {
  who: 'clinic',
  scene: 'Phòng khám đã đóng cửa. Kim đang ghi nốt hồ sơ, cốc trà xanh còn bốc hơi bên cạnh.',
  opening: [
    { who: 'them', en: 'We\'re closed. ...Oh. It\'s you. Is somebody hurt?', vi: 'Đóng cửa rồi. ...Ồ. Anh đấy à. Có ai bị thương không?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Anh cần nói chuyện với em. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Okay. Let me put the chart away.', vi: 'Được. Để em cất hồ sơ đã.' },
    { who: 'narr', vi: 'Kim cất tập hồ sơ, đặt cốc trà xuống, ngồi lên mép giường khám và khoanh tay.' },
    { who: 'them', en: 'I give people bad news for a living. Go ahead.', vi: 'Báo tin xấu cho người ta là nghề của em. Anh nói đi.' },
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
        { who: 'them', en: 'Not right for each other? Since when?', vi: 'Không hợp? Từ khi nào?' },
        { who: 'them', en: 'I notice things for a living. I\'d have noticed.', vi: 'Em quan sát người ta là nghề của em. Em mà không nhận ra thì lạ lắm.' },
        { who: 'them', en: 'I\'m not asking for a diagnosis. Give me one real reason.', vi: 'Em không cần chẩn đoán. Cho em một lý do thật thôi.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại em. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: '...Okay. That\'s clear enough.', vi: '...Được. Rõ rồi.' },
        { who: 'them', en: 'I\'ve been on my feet since six. I\'m not going to argue with you.', vi: 'Em đứng từ sáu giờ sáng rồi. Em sẽ không cãi với anh.' },
        { who: 'them', en: 'Fine. You\'ve said it. Let me lock up.', vi: 'Thôi. Anh nói xong rồi. Để em khóa cửa.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'Yes, we fight. I come off a long shift and I snap. I know.', vi: 'Ừ, mình cãi nhau. Em ra ca dài là em gắt. Em biết.' },
        { who: 'them', en: 'So tell me when I\'m tired. Stop me. Don\'t just walk away.', vi: 'Vậy lúc em mệt thì nói em biết. Ngăn em lại. Đừng bỏ đi.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'You\'re right. I\'m tired of it too.', vi: 'Anh nói đúng. Em cũng mệt rồi.' },
        { who: 'them', en: 'I spend all day fixing people. I can\'t fix this.', vi: 'Cả ngày em chữa cho người ta. Cái này em không chữa được.' },
        { who: 'them', en: 'So let\'s stop hurting each other. That\'s all.', vi: 'Vậy thôi, đừng làm nhau đau nữa. Thế thôi.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else.', vi: 'Người khác.' },
        { who: 'them', en: 'You stood in my clinic and said you liked me. Not because I\'m your doctor. Remember?', vi: 'Anh đứng trong phòng khám của em và nói anh thích em. Không phải vì em là bác sĩ của anh. Anh nhớ không?' },
        { who: 'them', en: 'Get out. Before I say something I can\'t take back.', vi: 'Anh ra ngoài đi. Trước khi em nói điều không rút lại được.' },
        { who: 'narr', vi: 'Kim nắm chặt mép giường khám, quay mặt đi. Vai cô căng cứng.' },
      ],
      low: [
        { who: 'them', en: 'Right.', vi: 'Ra thế.' },
        { who: 'them', en: 'I\'m not going to shout. That\'s not me.', vi: 'Em sẽ không hét lên. Em không phải người như vậy.' },
        { who: 'them', en: 'Please leave. I have work in the morning.', vi: 'Anh làm ơn đi đi. Sáng mai em còn đi làm.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'I will. Drink some water. I mean it.', vi: 'Em sẽ. Anh uống nước đi. Em nói thật đấy.' },
    low: { who: 'them', en: 'Yeah. Goodnight.', vi: 'Ừ. Chúc ngủ ngon.' },
  },
  friends: { high: { who: 'them', en: 'Not while I\'m this angry. Ask me in a month.', vi: 'Chưa được, khi em còn giận thế này. Một tháng nữa hỏi em.' }, low: { who: 'them', en: 'I don\'t have the energy to think about that.', vi: 'Em không còn sức mà nghĩ đến chuyện đó.' } },
  quiet: 'Bạn đóng cửa phòng khám thật khẽ. Bên trong, tiếng cốc trà đặt mạnh xuống bàn.',
  waiting: {
    ab: [
      { who: 'them', en: 'I\'m not angry anymore. I\'m just tired. There\'s a difference.', vi: 'Em hết giận rồi. Em chỉ mệt. Hai chuyện khác nhau.' },
      { who: 'them', en: 'Drink your water. That\'s not a favor. It\'s medical advice.', vi: 'Uống nước đi. Đó không phải ơn huệ. Đó là lời khuyên y tế.' },
      { who: 'them', en: 'I ran at six this morning. It helped. Running always does.', vi: 'Sáng nay em chạy lúc sáu giờ. Đỡ hơn. Chạy bộ lúc nào cũng đỡ.' },
    ],
    c: [
      { who: 'them', en: 'I\'m with a patient. Please wait outside.', vi: 'Em đang khám cho bệnh nhân. Anh chờ ngoài kia.' },
      { who: 'them', en: 'If you\'re sick, I\'ll treat you. That\'s my job. If you\'re not, don\'t.', vi: 'Nếu anh bệnh, em sẽ khám. Đó là nghề của em. Nếu không thì đừng.' },
      { who: 'them', en: 'I\'m still angry. I\'ll tell you when I\'m not.', vi: 'Em vẫn còn giận. Khi nào hết em sẽ nói.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'school', en: 'Kim sat through the whole club without a word. I do worry.', vi: 'Kim ngồi hết buổi câu lạc bộ mà không nói lời nào. Tôi lo lắm.' },
      { by: 'station', en: 'She still runs past the stop at six. That\'s a good sign.', vi: 'Sáng nào cô ấy cũng chạy ngang trạm lúc sáu giờ. Thế là dấu hiệu tốt.' },
    ],
    c: [
      { by: 'school', en: 'I heard there was someone else. Dreadful. She doesn\'t deserve it.', vi: 'Tôi nghe nói có người khác. Tệ quá. Cô ấy không đáng bị vậy.' },
      { by: 'station', en: 'Kim sat on the clinic steps ten minutes. Then went back in.', vi: 'Kim ngồi ngoài bậc thềm phòng khám mười phút. Rồi vào lại.' },
    ],
  },
  idea: {
    abHigh: 'Still sharp, but caring. The gist: "I\'m still angry. I\'ll get over it. Don\'t forget to drink water."',
    abLow: 'Curt, polite. The gist: "Understood. Take care of yourself."',
    c: 'Cold, professional. The gist: "I can\'t talk yet. If you\'re ill, come to the clinic during office hours. Otherwise, don\'t."',
  },
};
