// The break-up scene of Lily (docs/drafts/breakup-lily-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const LILY_BREAKUP: BreakupPack = {
  who: 'park',
  scene: 'Công viên lúc chiều tối, sau cơn mưa. Lily ngồi ở chiếc ghế đá cũ, Pip nằm dưới chân.',
  opening: [
    { who: 'them', en: 'Hey. Funny, I was just thinking about you.', vi: 'Chào anh. Lạ ghê, em vừa nghĩ đến anh xong.' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Anh cần nói chuyện với em. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Oh. Okay. Pip, come here. Sit.', vi: 'Ồ. Được. Pip, lại đây. Ngồi xuống.' },
    { who: 'narr', vi: 'Lily kéo Pip sát vào chân mình, hai tay đặt lên đầu gối, ngồi thẳng người như chờ nghe một kết quả.' },
    { who: 'them', en: 'Okay. You can say it. I\'m ready.', vi: 'Được rồi. Anh nói đi. Em sẵn sàng rồi.' },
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
        { who: 'them', en: 'I always wondered when you\'d see it. I just hoped it would take longer.', vi: 'Em vẫn tự hỏi bao giờ anh nhận ra. Em chỉ mong nó lâu hơn một chút.' },
        { who: 'them', en: 'It\'s okay. You don\'t have to explain. I\'ll be fine.', vi: 'Không sao đâu. Anh không cần giải thích. Em sẽ ổn.' },
        { who: 'them', en: 'Please don\'t feel bad about it.', vi: 'Anh đừng áy náy nhé.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại em. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: '...Yeah. I thought so.', vi: '...Ừ. Em nghĩ vậy.' },
        { who: 'them', en: 'I think I was already getting ready for it. That\'s silly.', vi: 'Em nghĩ em đã chuẩn bị tinh thần từ trước. Ngốc ghê.' },
        { who: 'them', en: 'Don\'t get up. I\'ll go first. It\'s easier that way.', vi: 'Anh đừng đứng dậy. Em đi trước. Như thế dễ hơn.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'I hate it when we fight. I always say the wrong thing.', vi: 'Em ghét lúc mình cãi nhau. Lúc nào em cũng nói sai.' },
        { who: 'them', en: 'I\'m sorry I\'m hard to be with.', vi: 'Em xin lỗi vì ở cạnh em khó quá.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'I didn\'t want to fight. I just didn\'t know how to stop.', vi: 'Em không muốn cãi nhau. Em chỉ không biết dừng thế nào.' },
        { who: 'them', en: 'I think we were both so tired.', vi: 'Em nghĩ cả hai đứa mệt quá rồi.' },
        { who: 'them', en: 'Okay. I\'ll... I\'ll let you go.', vi: 'Được rồi. Em... em để anh đi.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else?', vi: 'Người khác sao?' },
        { who: 'them', en: 'I\'m not angry. I wish I were. It would be easier.', vi: 'Em không giận. Ước gì em giận được. Sẽ dễ hơn.' },
        { who: 'them', en: 'I told you people don\'t usually stay. I didn\'t think I\'d be right.', vi: 'Em đã nói người ta thường chẳng ở lại. Em không ngờ mình lại đúng.' },
        { who: 'narr', vi: 'Lily cúi xuống ôm Pip, giấu mặt vào bộ lông của nó.' },
      ],
      low: [
        { who: 'them', en: '...Okay.', vi: '...Được rồi.' },
        { who: 'them', en: 'You don\'t have to say anything else.', vi: 'Anh không cần nói gì thêm đâu.' },
        { who: 'them', en: 'I\'ll sit here a while. Pip and me.', vi: 'Em ngồi đây một lát. Em với Pip.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. I won\'t ask you to stay. I wanted to. I won\'t.', vi: 'Anh cũng vậy. Em sẽ không xin anh ở lại. Em muốn xin. Nhưng em sẽ không.' },
    low: { who: 'them', en: 'You too. Don\'t worry about me.', vi: 'Anh cũng vậy. Anh đừng lo cho em.' },
  },
  friends: { high: { who: 'them', en: 'I\'d like that. But not yet. I need to be okay on my own first.', vi: 'Em muốn thế. Nhưng chưa phải bây giờ. Em cần tự ổn trước đã.' }, low: { who: 'them', en: 'I don\'t think so. But thank you for asking.', vi: 'Em nghĩ là không. Nhưng cảm ơn anh đã hỏi.' } },
  quiet: 'Bạn đứng dậy và bước đi. Lily không gọi theo. Pip rên khẽ, cô giữ nó lại.',
  waiting: {
    ab: [
      { who: 'them', en: 'Oh, hi. Sorry. I\'m okay. Really. Don\'t look so worried.', vi: 'Ồ, chào anh. Xin lỗi. Em ổn. Thật mà. Anh đừng lo.' },
      { who: 'them', en: 'Pip keeps looking at the gate. I told him you\'re busy.', vi: 'Pip cứ nhìn ra cổng. Em bảo nó là anh bận.' },
      { who: 'them', en: 'I\'m learning to knit a scarf. It\'s... crooked. But it\'s mine.', vi: 'Em đang tập đan khăn. Nó... lệch. Nhưng là của em.' },
    ],
    c: [
      { who: 'them', en: 'Hi. Sorry. I can\'t really talk right now.', vi: 'Chào anh. Xin lỗi. Giờ em chưa nói chuyện được.' },
      { who: 'them', en: 'It\'s okay. I just need some space. Pip too.', vi: 'Không sao đâu. Em chỉ cần một chút không gian. Pip cũng vậy.' },
      { who: 'them', en: 'I\'m not angry. Please don\'t wait for me.', vi: 'Em không giận. Anh đừng chờ em.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'home', en: 'Poor Lily. She dropped three stitches yesterday, dear. Her hands weren\'t steady.', vi: 'Tội Lily. Hôm qua cô bé tuột ba mũi len, cháu ạ. Tay cô bé run.' },
      { by: 'station', en: 'She still says good morning. That\'s how you can tell.', vi: 'Cô ấy vẫn chào buổi sáng. Nhìn vậy là biết.' },
    ],
    c: [
      { by: 'home', en: 'Oh dear. That girl won\'t say a harsh word about anyone.', vi: 'Ôi. Con bé đó chẳng bao giờ nặng lời với ai.' },
      { by: 'station', en: 'She stood at the stop after the last bus. Just standing.', vi: 'Cô ấy đứng ở trạm sau chuyến cuối. Chỉ đứng thôi.' },
    ],
  },
  idea: {
    abHigh: 'Light, apologising for texting. The gist: "I\'m okay, haha. Pip misses you a bit. You don\'t have to reply."',
    abLow: 'Well-mannered. The gist: "Thank you for the time we had. I hope you\'re happy."',
    c: 'Short. The gist: "I\'m not angry with you. I\'ll stop texting. Don\'t worry."',
  },
};
