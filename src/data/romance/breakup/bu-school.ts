// The break-up scene of Daniel (docs/drafts/breakup-daniel-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const DANIEL_BREAKUP: BreakupPack = {
  who: 'school',
  scene: 'Lớp học vắng sau câu lạc bộ thứ Năm. Daniel đang pha trà, ấm vừa sôi.',
  opening: [
    { who: 'them', en: 'Hello, you. The kettle\'s just boiled. ...You look rather serious.', vi: 'Chào em. Ấm nước vừa sôi. ...Trông em nghiêm trọng quá.' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Em cần nói chuyện với anh. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Of course. Let me pour us some tea first. Tea helps.', vi: 'Tất nhiên. Để anh rót trà đã. Có trà thì dễ nói hơn.' },
    { who: 'narr', vi: 'Daniel rót hai tách trà. Tay anh vững. Anh khuấy mật ong hai lần, ba lần, rồi quên không uống.' },
    { who: 'them', en: 'Right. Whenever you\'re ready.', vi: 'Được rồi. Khi nào em sẵn sàng.' },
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
        { who: 'them', en: 'I see. Well. That\'s quite unexpected.', vi: 'Anh hiểu. Chà. Điều đó khá bất ngờ.' },
        { who: 'them', en: 'I\'m sure we can talk it through. Can\'t we?', vi: 'Anh chắc là mình nói chuyện được. Đúng không?' },
        { who: 'them', en: 'Forgive me. I\'m not good at this. I\'d very much like you to stay.', vi: 'Xin em thứ lỗi. Anh không giỏi chuyện này. Anh rất mong em ở lại.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại anh. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'I see. That was kindly put.', vi: 'Anh hiểu. Em nói tế nhị lắm.' },
        { who: 'them', en: 'I did wonder. I didn\'t want to ask.', vi: 'Anh có tự hỏi. Anh không muốn hỏi.' },
        { who: 'them', en: 'It\'s quite all right. I shall be fine.', vi: 'Không sao đâu. Anh sẽ ổn.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'We have been rather sharp with each other. I\'ll own my share.', vi: 'Dạo này mình nói với nhau khá gay gắt. Phần của anh, anh nhận.' },
        { who: 'them', en: 'Might we try again? Slowly. I\'d like that very much.', vi: 'Mình thử lại được không? Từ từ thôi. Anh rất muốn.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Em đã nghĩ rất nhiều rồi. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yes. I\'m afraid we have.', vi: 'Ừ. Anh e là đúng vậy.' },
        { who: 'them', en: 'I said things I regret. I was unkind.', vi: 'Anh đã nói những điều anh hối hận. Anh đã không tử tế.' },
        { who: 'them', en: 'Perhaps some quiet would do us both good.', vi: 'Có lẽ yên lặng một thời gian sẽ tốt cho cả hai.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else.', vi: 'Người khác.' },
        { who: 'them', en: 'In my novel, this is where the detective goes quiet. ...I rather understand him now.', vi: 'Trong tiểu thuyết của anh, đây là lúc viên thám tử lặng người. ...Giờ anh hiểu anh ta hơn rồi.' },
        { who: 'them', en: 'I\'d prefer you not apologise. It wouldn\'t help either of us.', vi: 'Anh mong em đừng xin lỗi. Việc đó chẳng giúp được ai.' },
        { who: 'narr', vi: 'Daniel đặt tách trà xuống đĩa rất nhẹ. Tách khẽ lách cách, vì tay anh đang run.' },
      ],
      low: [
        { who: 'them', en: 'I see.', vi: 'Anh hiểu.' },
        { who: 'them', en: 'I shan\'t make this difficult for you.', vi: 'Anh sẽ không làm khó em.' },
        { who: 'them', en: 'If you\'ll excuse me, I should like to be alone now.', vi: 'Nếu em cho phép, anh muốn ở một mình bây giờ.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'And you. Truly. Goodnight.', vi: 'Em cũng vậy. Thật lòng. Chúc ngủ ngon.' },
    low: { who: 'them', en: 'And you. Goodnight.', vi: 'Em cũng vậy. Chúc ngủ ngon.' },
  },
  friends: { high: { who: 'them', en: 'Perhaps, in time. I\'d like that. Not tonight.', vi: 'Có lẽ, rồi sẽ được. Anh muốn thế. Nhưng không phải tối nay.' }, low: { who: 'them', en: 'Perhaps. I shouldn\'t count on it.', vi: 'Có lẽ. Nhưng em đừng trông chờ.' } },
  quiet: 'Bạn khẽ khép cửa lớp. Phía sau không có tiếng động nào, chỉ còn làn hơi nóng bốc lên từ tách trà, rồi tan đi.',
  waiting: {
    ab: [
      { who: 'them', en: 'Hello. Lovely to see you. Do come in if you like. The kettle\'s on.', vi: 'Chào em. Rất vui được gặp em. Cứ vào nếu em muốn. Ấm đang đun.' },
      { who: 'them', en: 'I\'ve written two pages this week. The detective is rather sad. He\'ll recover.', vi: 'Tuần này anh viết được hai trang. Viên thám tử buồn lắm. Anh ta sẽ hồi phục thôi.' },
      { who: 'them', en: 'I\'m perfectly all right. Do stop looking worried.', vi: 'Anh hoàn toàn ổn. Em đừng lo nữa.' },
    ],
    c: [
      { who: 'them', en: 'Good afternoon.', vi: 'Chào buổi chiều.' },
      { who: 'them', en: 'If you\'re here for the class, it\'s upstairs.', vi: 'Nếu em đến vì lớp học thì ở trên lầu.' },
      { who: 'them', en: 'I\'d rather not talk today. Thank you for understanding.', vi: 'Hôm nay anh không muốn nói chuyện. Cảm ơn em đã hiểu.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'cafe', en: 'Daniel stirs his tea for ten minutes. He doesn\'t even drink it.', vi: 'Daniel khuấy trà cả mười phút. Mà anh ấy chẳng uống.' },
      { by: 'clinic', en: 'He was perfectly polite at the club. That\'s how I knew he was hurting.', vi: 'Ở câu lạc bộ anh ấy lịch sự hết mức. Nhờ vậy tôi biết anh ấy đang đau.' },
    ],
    c: [
      { by: 'cafe', en: 'He\'s too polite to say a word. That\'s what worries me.', vi: 'Anh ấy quá lịch sự nên không nói gì. Tôi lo vì vậy.' },
      { by: 'clinic', en: 'He\'s a friend. I won\'t discuss it. Ask me something else.', vi: 'Anh ấy là bạn tôi. Tôi sẽ không bàn chuyện này. Hỏi tôi chuyện khác đi.' },
    ],
  },
  idea: {
    abHigh: 'Polite, warm. The gist: "I want you to know I\'m not angry. I hope you\'re well. There\'s still a chair for you at Thursday club."',
    abLow: 'Formal. The gist: "Thank you for your honesty. I wish you every good thing."',
    c: 'Distant. The gist: "I think it best to keep some distance for a while. I hope you understand."',
  },
};
