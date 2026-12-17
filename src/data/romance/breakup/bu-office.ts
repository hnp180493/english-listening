// The break-up scene of Sarah (docs/drafts/breakup-sarah-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const SARAH_BREAKUP: BreakupPack = {
  who: 'office',
  scene: 'Tối. Văn phòng đã vắng. Sarah ở bàn mới trên tầng, cuốn sổ mở sẵn, màn hình còn sáng.',
  opening: [
    { who: 'them', en: 'Hey, you. I\'ve got five minutes. Is everything okay?', vi: 'Này anh. Em có năm phút. Mọi chuyện ổn chứ?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Anh cần nói chuyện với em. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Okay. Let me close the door.', vi: 'Được. Để em đóng cửa lại.' },
    { who: 'narr', vi: 'Sarah đóng cửa phòng, tắt màn hình, mở cuốn sổ ra một trang trắng, rồi gấp nó lại và đẩy sang một bên.' },
    { who: 'them', en: 'No notes. Okay. Tell me.', vi: 'Không ghi chép. Được rồi. Anh nói đi.' },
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
        { who: 'them', en: 'Okay. Wait. Let me understand. Is this a bad week, or a bad month?', vi: 'Khoan. Để em hiểu đã. Đây là một tuần tệ, hay một tháng tệ?' },
        { who: 'them', en: 'If it\'s my deadlines, I can move things. I can clear my whole calendar.', vi: 'Nếu là do hạn chót của em thì em dời được. Em xóa sạch lịch cũng được.' },
        { who: 'them', en: 'Tell me what to change. I\'ll make a list.', vi: 'Anh nói em cần đổi gì. Em sẽ lập danh sách.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại em. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: '...Okay. I think I was too busy to see it coming.', vi: '...Được. Chắc em bận quá nên không thấy nó đến.' },
        { who: 'them', en: 'I\'ll say this once. I should have asked how you were. More often.', vi: 'Em nói một lần thôi. Lẽ ra em phải hỏi thăm anh nhiều hơn.' },
        { who: 'them', en: 'Thank you for telling me yourself. I\'d rather hear it from you.', vi: 'Cảm ơn anh đã tự nói với em. Em thà nghe từ anh.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'Okay. So we have a problem. Problems have solutions.', vi: 'Được. Vậy là mình có vấn đề. Vấn đề thì có cách giải.' },
        { who: 'them', en: 'We\'ll set a time to talk. Once a week. Calmly. I\'ll put it in the calendar.', vi: 'Mình hẹn giờ nói chuyện. Mỗi tuần một lần. Bình tĩnh. Em ghi vào lịch.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yes. We do. I counted. It\'s not good.', vi: 'Ừ. Mình cãi nhau thật. Em đếm rồi. Không ổn.' },
        { who: 'them', en: 'I kept telling myself it was just a busy month.', vi: 'Em cứ tự nhủ chỉ là một tháng bận.' },
        { who: 'them', en: 'I don\'t want to be someone you\'re tired of.', vi: 'Em không muốn thành người khiến anh mệt.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Sorry. I need a second. I can\'t... process that.', vi: 'Xin lỗi. Em cần một chút. Em không... tiếp nhận nổi.' },
        { who: 'them', en: 'I stopped looking at the clock for you. Once.', vi: 'Em đã thôi nhìn đồng hồ vì anh. Một lần.' },
        { who: 'them', en: 'Please don\'t explain. I can\'t listen and hold myself together.', vi: 'Anh đừng giải thích. Em không vừa nghe vừa giữ nổi mình.' },
        { who: 'narr', vi: 'Sarah mở sổ ra rồi lại gấp lại. Tay cô run, không cầm nổi cây bút.' },
      ],
      low: [
        { who: 'them', en: '...Okay.', vi: '...Được rồi.' },
        { who: 'them', en: 'Understood. That\'s all I need to know.', vi: 'Em hiểu rồi. Em chỉ cần biết thế.' },
        { who: 'them', en: 'I need to be alone for a bit. Please close the door on your way out.', vi: 'Em cần ở một mình một lát. Anh nhớ đóng cửa khi ra.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'Same to you. ...I don\'t have a plan for this, you know.', vi: 'Anh cũng vậy. ...Em không có kế hoạch nào cho chuyện này đâu, anh biết không.' },
    low: { who: 'them', en: 'Same to you. That\'s everything, then.', vi: 'Anh cũng vậy. Vậy là hết rồi.' },
  },
  friends: { high: { who: 'them', en: 'Maybe. I\'m not putting it in the calendar.', vi: 'Có thể. Em sẽ không ghi nó vào lịch.' }, low: { who: 'them', en: 'Maybe. Ask me again next year.', vi: 'Có thể. Sang năm hỏi lại em.' } },
  quiet: 'Bạn khẽ đóng cửa phòng. Sarah ngồi yên, cuốn sổ vẫn gấp, không ghi gì cả.',
  waiting: {
    ab: [
      { who: 'them', en: 'Hi. Sorry. I\'m fine. Everything\'s on schedule.', vi: 'Chào. Xin lỗi. Em ổn. Mọi thứ vẫn đúng lịch.' },
      { who: 'them', en: 'I\'ve been taking a walk at lunch. Apparently that\'s what people do.', vi: 'Dạo này em đi bộ lúc nghỉ trưa. Nghe nói người ta vẫn làm thế.' },
      { who: 'them', en: 'I turned off my notifications yesterday. For a whole hour.', vi: 'Hôm qua em tắt thông báo. Nguyên một tiếng đồng hồ.' },
    ],
    c: [
      { who: 'them', en: 'I\'m working. I can\'t talk right now.', vi: 'Em đang làm việc. Giờ em không nói chuyện được.' },
      { who: 'them', en: 'Please don\'t wait for me to be okay. That\'s not your job.', vi: 'Anh đừng chờ em ổn. Đó không phải việc của anh.' },
      { who: 'them', en: 'I have a meeting. Excuse me.', vi: 'Em có cuộc họp. Xin phép anh.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'phone', en: 'Sarah hasn\'t said \'five minutes\' all week, mate. I don\'t like it.', vi: 'Cả tuần nay Sarah không nói "năm phút" lần nào, bạn à. Tôi không thích thế.' },
      { by: 'square', en: 'Give her a few days. She\'ll be back with her notebook.', vi: 'Cho cô ấy vài ngày. Rồi cô ấy sẽ lại ôm cuốn sổ thôi.' },
    ],
    c: [
      { by: 'phone', en: 'Heard about Sarah. Not my business. Just be decent to her.', vi: 'Nghe chuyện Sarah rồi. Không phải việc của tôi. Chỉ mong anh tử tế với cô ấy.' },
      { by: 'square', en: 'Everyone knows. Let\'s not make it worse. She\'s a good one.', vi: 'Ai cũng biết rồi. Đừng làm nó tệ hơn. Cô ấy là người tốt.' },
    ],
  },
  idea: {
    abHigh: 'Brisk, a little clumsy. The gist: "I rearranged my calendar. Thursday was my first lunch alone. I\'m fine. Probably."',
    abLow: 'Polite, short. The gist: "Thank you for being clear. I wish you all the best."',
    c: 'Very short. The gist: "I need time. Don\'t text me. I\'ll say when I\'m ready."',
  },
};
