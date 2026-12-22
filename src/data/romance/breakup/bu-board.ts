// The break-up scene of Tom (docs/drafts/breakup-tom-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const TOM_BREAKUP: BreakupPack = {
  who: 'board',
  scene: 'Chiều tối trước bảng tin. Tom đang ghim thông báo mới, một xấp giấy trong tay.',
  opening: [
    { who: 'them', en: 'Oh! Hi! I was just, um, pinning the... Is everything okay?', vi: 'Ồ! Chào em! Anh đang, ờ, ghim cái... Mọi chuyện ổn chứ?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Em cần nói chuyện với anh. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Okay. Okay. Um. Can I put this down first?', vi: 'Được. Được rồi. Ờ. Anh đặt cái này xuống trước được không?' },
    { who: 'narr', vi: 'Tom đặt xấp thông báo xuống, mấy chiếc ghim bấm rơi lả tả. Anh không nhặt. Hai tay anh không biết để đâu.' },
    { who: 'them', en: 'Sorry. Can I start over? ...No. Go on. I\'m ready. I think.', vi: 'Xin lỗi. Anh bắt đầu lại được không? ...Không. Em nói đi. Anh sẵn sàng. Chắc vậy.' },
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
        { who: 'them', en: 'Not... right? But, um. We haven\'t tried everything. Have we?', vi: 'Không... hợp? Nhưng, ờ. Mình chưa thử hết mà. Đúng không?' },
        { who: 'them', en: 'Could we pause? Not end. Just pause. A month. I can wait.', vi: 'Mình tạm dừng được không? Không phải kết thúc. Chỉ tạm dừng. Một tháng. Anh chờ được.' },
        { who: 'them', en: 'Please don\'t decide tonight.', vi: 'Xin em đừng quyết định tối nay.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại anh. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: '...Okay. I... um. I think I understand.', vi: '...Được. Anh... ờ. Anh nghĩ anh hiểu.' },
        { who: 'them', en: 'I\'m bad at saying what I feel. That\'s probably part of it.', vi: 'Anh dở nói ra cảm xúc. Có lẽ đó là một phần lý do.' },
        { who: 'them', en: 'Thank you for saying it clearly. I\'d have stalled.', vi: 'Cảm ơn em đã nói rõ. Anh thì sẽ lần lữa.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'We fight? I thought we were, um, disagreeing.', vi: 'Mình cãi nhau á? Anh tưởng mình chỉ, ờ, bất đồng ý kiến.' },
        { who: 'them', en: 'I get quiet. I don\'t answer. I run out the clock. I know that makes it worse.', vi: 'Anh im lặng. Anh không trả lời. Anh câu giờ. Anh biết thế càng tệ.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Em đã nghĩ rất nhiều rồi. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yes. I avoid things. I know.', vi: 'Ừ. Anh né tránh. Anh biết.' },
        { who: 'them', en: 'I\'d rather not talk and have it be fine, than talk and have it be this.', vi: 'Anh thà không nói mà êm, còn hơn nói rồi thành ra thế này.' },
        { who: 'them', en: 'Okay. You\'re right to be tired.', vi: 'Được. Em mệt là đúng.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone... else.', vi: 'Người... khác.' },
        { who: 'them', en: 'I, um... sorry. I can\'t, um.', vi: 'Anh, ờ... xin lỗi. Anh không thể, ờ.' },
        { who: 'them', en: 'I always thought I\'d be the one who stayed. I didn\'t think I\'d be the one left.', vi: 'Anh luôn nghĩ mình sẽ là người ở lại. Anh không nghĩ mình sẽ là người bị bỏ lại.' },
        { who: 'narr', vi: 'Tom cúi xuống nhặt một chiếc ghim bấm, rồi một chiếc nữa, như thể nhặt xong thì chuyện này sẽ chưa xảy ra.' },
      ],
      low: [
        { who: 'them', en: 'Oh.', vi: 'Ồ.' },
        { who: 'them', en: 'Um. Thank you for telling me. I need to sit down.', vi: 'Ờ. Cảm ơn em đã nói. Anh cần ngồi xuống.' },
        { who: 'them', en: 'Please, um... go. I\'ll be fine. Later.', vi: 'Làm ơn, ờ... em đi đi. Anh sẽ ổn. Sau này.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. And if you ever... no. Sorry. That\'s not fair. You too.', vi: 'Em cũng vậy. Và nếu em có bao giờ... không. Xin lỗi. Thế không công bằng. Em cũng vậy.' },
    low: { who: 'them', en: 'You too. Thanks.', vi: 'Em cũng vậy. Cảm ơn em.' },
  },
  friends: { high: { who: 'them', en: 'Yes. I\'d like that. Not now. I need a long time. Um. A long time.', vi: 'Có. Anh muốn thế. Nhưng không phải bây giờ. Anh cần rất lâu. Ờ. Rất lâu.' }, low: { who: 'them', en: 'Maybe. I\'ll let you know. I\'m bad at this.', vi: 'Có thể. Anh sẽ nói em biết. Anh dở chuyện này lắm.' } },
  quiet: 'Bạn quay đi. Tom đứng trước bảng tin chằng chịt thông báo. Không có tờ nào dành cho anh.',
  waiting: {
    ab: [
      { who: 'them', en: 'Oh! Hi! I\'m, um, fine. I\'m completely fine.', vi: 'Ồ! Chào em! Anh, ờ, ổn. Anh hoàn toàn ổn.' },
      { who: 'them', en: 'I made a list of things to say if I saw you. It\'s a long list. I\'m not going to use it.', vi: 'Anh lập một danh sách những điều nói nếu gặp em. Dài lắm. Anh sẽ không dùng.' },
      { who: 'them', en: 'The bread\'s still warm, if you want some. Sorry. You don\'t have to.', vi: 'Bánh mì còn nóng, nếu em muốn. Xin lỗi. Em không cần đâu.' },
    ],
    c: [
      { who: 'them', en: 'Um. Hello. I\'m... busy. With the board.', vi: 'Ờ. Chào em. Anh... bận. Với cái bảng tin.' },
      { who: 'them', en: 'I\'ll talk when I can. Not today.', vi: 'Khi nào nói được anh sẽ nói. Không phải hôm nay.' },
      { who: 'them', en: 'I\'d like some space. Um. Thank you.', vi: 'Anh cần một chút không gian. Ờ. Cảm ơn em.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'home', en: 'Tom\'s put off the volunteers\' meeting twice, dear. He never does that.', vi: 'Tom hoãn buổi họp tình nguyện hai lần rồi, cháu ạ. Cậu ấy chưa bao giờ làm thế.' },
      { by: 'office', en: 'He reprinted the same notice three times. Three. I counted.', vi: 'Anh ấy in lại cùng một thông báo ba lần. Ba lần. Tôi đếm rồi.' },
    ],
    c: [
      { by: 'home', en: 'That boy takes things so hard. Be gentle with him, dear.', vi: 'Cậu bé đó chịu chuyện nặng lắm. Cháu nhẹ nhàng với cậu ấy nhé.' },
      { by: 'office', en: 'It\'s not my business. I only know he looks lost without his lists.', vi: 'Không phải việc của tôi. Tôi chỉ biết anh ấy trông lạc lõng khi không có danh sách.' },
    ],
  },
  idea: {
    abHigh: 'Rewritten many times. The gist: "I\'ve been writing this text all afternoon. I only want to say I\'m still here and I\'m okay."',
    abLow: 'Clearer. The gist: "Thanks for being clear. I won\'t text much. I\'ll still send you the town notices."',
    c: 'Broken off. The gist: "I... I\'m sorry, I don\'t know what to write. I hope you\'re happy."',
  },
};
