// Max, "Nhận ra bằng tai" (docs/drafts/gold10-max-draft.md, approved 2026-12-17; Max is asked even while angry): finding
// a friend of six years in a Saturday market by voice alone, among three that sound alike. One version; the opening
// and closing lines follow how things stand between Max and the learner on Zoe's route (docs/town.md §43, through
// core/town/goldData.ts: zoe:max-n/w = friends, c = cooled, h = hit, l = after Zoe left). Dev is Westbay's (his own
// voice); the fishmonger and the lantern seller are invented (browser voice). The three voices are hidden until the
// learner answers. Not built: the stool and second headset in the shop, the Sunday game heard from the street.

import { ask, gold, hid, n, o, pick, t, w, x } from './build';

const F = ['!zoe:max-w&!zoe:max-c&!zoe:max-h&!zoe:max-l', 'zoe:max-w'];

export default gold({
  placeId: 'phone',
  title: 'Nhận ra bằng tai',
  scene: 'Sáng thứ Bảy, phiên chợ ở quảng trường. Tiệm của Max đóng cửa chớp, treo biển "Back Monday". Tiếng rao, tiếng cá đập xuống đá, tiếng nhạc từ một cái loa nhỏ.',
  level: 2,
  setting: { kind: 'outside', at: 'square' },
  window: [10 * 60 + 30, 12 * 60],
  when: 'Sáng thứ Bảy, 10:30–12:00',
  kept: 'Max đã gặp Dev ở chợ, và nhắc về anh ấy mỗi khi bạn ghé tiệm. Max vẫn chưa quyết chuyện Brisbane.',
  world: [
    ['phone', 'Dev\'s coming down again. Third Saturday. I get the stool ready.', 'Dev lại xuống chơi. Thứ Bảy thứ ba. Tôi chuẩn bị sẵn cái ghế đẩu.'],
    ['phone', 'Six years of voice. Now a face. ...The face is a bit of a letdown. Don\'t tell him.', 'Sáu năm nghe giọng. Giờ có cả mặt. ...Mặt thì hơi thất vọng. Đừng nói với anh ấy.'],
    ['shop', 'Max shut the shop on a Saturday. I\'ve never seen it. I almost cried.', 'Max đóng tiệm vào thứ Bảy. Tôi chưa từng thấy bao giờ. Tôi suýt khóc.'],
    ['board', 'Max stood in my market for an hour with his eyes closed. I thought he was ill.', 'Max đứng trong chợ của tôi cả tiếng đồng hồ, nhắm mắt. Tôi tưởng anh ấy bệnh.'],
  ],
  guests: {
    dev: { name: 'Dev', gender: 'male', city: 'dev' },
    fish: { name: 'Người bán cá', gender: 'male' },
    lamp: { name: 'Người bán đèn lồng', gender: 'male' },
  },
  gist: {
    q: 'Max đang cố làm gì ở chợ?',
    options: ['Tìm Dev, người bạn chơi game, chỉ bằng giọng nói', 'Tìm một chiếc điện thoại bị mất', 'Tìm người thuê lại cửa tiệm'],
    answer: 0,
  },
  lines: [
    // A. the favour (opening by how things stand)
    w(F, t('Oi. You\'ve got ears, yeah? Good ones? I need a pair.', 'Này. Cậu có tai, đúng không? Tai tốt? Tôi cần một đôi.', 'tease'), t('Not for the shop. The shop\'s shut. For something I can\'t do on my own.', 'Không phải cho tiệm. Tiệm đóng rồi. Cho một việc tôi không làm một mình được.', 'serious'), t('Saturday market. Ten thirty. Don\'t be late.', 'Phiên chợ thứ Bảy. Mười giờ rưỡi. Đừng đến muộn.', 'neutral')),
    w('zoe:max-c', t('...I\'m not asking as a mate. I want that clear.', '...Tôi không nhờ như một người bạn. Tôi muốn nói rõ điều đó.', 'serious'), t('I\'m asking because you\'ve got ears and I\'ve got eleven stalls and no idea.', 'Tôi nhờ vì cậu có tai còn tôi có mười một sạp hàng và chẳng biết gì cả.', 'serious'), t('Saturday. The market. Ten thirty.', 'Thứ Bảy. Phiên chợ. Mười giờ rưỡi.', 'serious')),
    w('zoe:max-h', t('I\'m not going to say sorry. ...Don\'t ask me to.', 'Tôi sẽ không xin lỗi. ...Đừng bảo tôi xin lỗi.', 'angry>'), t('I\'m asking you anyway. There\'s nobody else I can ask who wouldn\'t laugh.', 'Tôi vẫn nhờ cậu. Không có ai khác để nhờ mà không bị cười.', 'sad>'), t('Saturday. The market. If you don\'t show, I\'ll understand.', 'Thứ Bảy. Phiên chợ. Nếu cậu không đến, tôi hiểu.', 'serious')),
    w('zoe:max-l', t('Zoe\'s gone. You\'re still here. ...I don\'t know why I\'m asking you.', 'Zoe đi rồi. Cậu vẫn ở đây. ...Tôi không biết vì sao mình lại nhờ cậu.', 'sad>'), t('She told me once: "Ask somebody who isn\'t you." You\'re what I\'ve got.', 'Cô ấy từng bảo tôi: "Hãy nhờ một người không phải là anh." Cậu là người tôi có.', 'wistful'), t('Saturday. The market. Ten thirty.', 'Thứ Bảy. Phiên chợ. Mười giờ rưỡi.', 'serious')),
    // the market
    n('Mười giờ rưỡi. Quảng trường chật người. Tiếng rao, tiếng cá đập xuống đá, tiếng nhạc từ một cái loa nhỏ. Tiệm của Max, cửa chớp kéo xuống, treo biển "Back Monday".'),
    t('Dev\'s coming. Eleven o\'clock. He messaged last night.', 'Dev sẽ đến. Mười một giờ. Tối qua anh ấy nhắn.', 'nervous'),
    t('Six years. Every Sunday night. I\'ve never seen his face.', 'Sáu năm. Mỗi tối Chủ nhật. Tôi chưa bao giờ thấy mặt anh ấy.', 'wistful'),
    t('He wrote: "You\'ll know me by my voice." ...Cheeky sod.', 'Anh ấy viết: "Cậu sẽ nhận ra tớ qua giọng." ...Đồ trơ tráo.', 'tease'),
    t('I shut the shop for it. A whole Saturday. That\'s six hundred bucks.', 'Tôi đóng tiệm vì chuyện này. Cả ngày thứ Bảy. Sáu trăm đô.', 'worried'),
    t('And I\'m scared I won\'t know him.', 'Và tôi sợ mình sẽ không nhận ra anh ấy.', 'nervous+'),
    pick(
      o('Hỏi cần nghe gì', 'What am I listening for?', 'Tôi cần nghe gì?'),
      o('Hỏi sao lại là mình', 'Why me?', 'Sao lại là tôi?'),
      o('Đi, không phải ân huệ', 'I\'ll come. But not as a favour.', 'Tôi sẽ đi. Nhưng không phải như một ân huệ.'),
    ),
    w('c1a', t('Good. That\'s the right question. Listen to this.', 'Tốt. Đúng câu hỏi. Nghe cái này.', 'determined')),
    w('c1b', t('Because you\'re here. And I can\'t ask anyone who knows me.', 'Vì cậu ở đây. Và tôi không nhờ được ai biết tôi.', 'sad')),
    w('c1c', t('...Fine. Not a favour. Whatever. Just come.', '...Được. Không phải ân huệ. Sao cũng được. Cứ đi.', 'flustered')),
    t('I\'ve heard him every Sunday for six years. In a headset. Squashed flat.', 'Sáu năm tôi nghe anh ấy mỗi Chủ nhật. Trong tai nghe. Bị nén dẹp lép.', 'serious'),
    t('Out here it\'s going to be different. It\'s air. It\'s got a room round it.', 'Ở đây sẽ khác. Đó là không khí. Có cả một căn phòng quanh nó.', 'thinking'),
    ask('Dev có những dấu hiệu nào khi nói?', ['Nói "right, so" đầu câu, cười khi hít vào, kết bằng "go on then"', 'Nói rất nhỏ, ngắt ở giữa câu, hay ho', 'Nói giọng Úc nặng, kết bằng "mate"'], 0, 3),
    t('Three things. He says "right, so" before every sentence.', 'Ba điều. Anh ấy nói "right, so" trước mọi câu.', 'serious'),
    t('He laughs on the in-breath. Like a hiccup in reverse.', 'Anh ấy cười khi hít vào. Như nấc cụt ngược.', 'tease'),
    t('And he ends everything with "go on then." Everything. Even goodbye.', 'Và anh ấy kết mọi thứ bằng "go on then". Mọi thứ. Kể cả lời tạm biệt.', 'tease'),
    // B. three voices
    n('Mười giờ năm mươi tám. Max và bạn đứng giữa ba sạp. Tiếng ồn dày như một tấm chăn.'),
    hid('♪ giọng một', x('fish', 'Right! Three for ten! Come on, come on, go on then!', 'Nào! Ba con mười đồng! Lại đây, lại đây, mua đi!')),
    t('...Is that him?', '...Là anh ấy sao?', 'nervous'),
    hid('♪ giọng hai', x('lamp', 'Right, so, you want the blue one? Go on then. ...Mind the string.', 'Nào, vậy, cô muốn cái màu xanh? Được thôi. ...Coi chừng sợi dây.')),
    t('...Is it? Is it him?', '...Đúng không? Là anh ấy?', 'nervous'),
    t('I can\'t tell. I\'ve got the words. I haven\'t got the voice.', 'Tôi không phân biệt được. Tôi có từ ngữ. Tôi không có giọng.', 'worried'),
    hid('♪ giọng ba', x('dev', 'Right, so— sorry— is that the blue one? Go on then.', 'Right, so— xin lỗi— đó là cái màu xanh phải không? Được thôi.')),
    t('You tell me. Which one?', 'Cậu bảo tôi đi. Người nào?', 'nervous+'),
    pick(
      o('Người thứ ba, cười khi hít vào', 'The third. He laughed on the in-breath.', 'Người thứ ba. Anh ta cười khi hít vào.'),
      o('Người thứ hai, "right, so"', 'The second. He said "right, so."', 'Người thứ hai. Anh ta nói "right, so".'),
      o('Người đầu, "go on then"', 'The first. He said "go on then."', 'Người đầu. Anh ta nói "go on then".'),
    ),
    w('c2a', t('...The third. The one by the lanterns. ...Yeah. Yeah. That\'s him.', '...Người thứ ba. Người cạnh mấy cái đèn lồng. ...Ừ. Ừ. Là anh ấy.', 'moved')),
    w('c2b', t('Two out of three. Close. Not close enough.', 'Hai trong ba. Gần rồi. Chưa đủ gần.', 'neutral'), t('Listen again. Don\'t look. Listen.', 'Nghe lại. Đừng nhìn. Nghe.', 'determined'), x('fish', 'Right! Last three! Go on then!', 'Nào! Ba con cuối! Mua đi!')),
    w('c2c', t('He\'s a fishmonger. Dev\'s a nerd. He\'s never held a fish.', 'Ông ấy bán cá. Dev là dân công nghệ. Anh ấy chưa từng cầm một con cá.', 'tease'), t('Listen again. Don\'t look. Listen.', 'Nghe lại. Đừng nhìn. Nghe.', 'determined'), x('fish', 'Right! Last three! Go on then!', 'Nào! Ba con cuối! Mua đi!')),
    ask('Làm sao Max nhận ra Dev?', ['Qua cách Dev cười khi hít vào và nói "right, so"', 'Qua chiếc áo màu xanh của Dev', 'Qua tên Dev ghi trên tai nghe'], 0, 2),
    t('Dev?', 'Dev?', 'surprised+'),
    x('dev', '...Right, so. Max?', '...Right, so. Max à?'),
    t('...It\'s you.', '...Là cậu.', 'moved'),
    x('dev', 'I knew it. You\'ve got the same voice. Out here, I mean. ...Same as the headset.', 'Tớ biết mà. Giọng cậu giống hệt. Ở ngoài này, ý tớ là vậy. ...Giống hệt trong tai nghe.'),
    t('You sound different. You sound... taller.', 'Giọng cậu khác. Nghe... cao hơn.', 'laugh'),
    x('dev', 'I\'m five foot six. Go on then.', 'Tớ cao một mét sáu tám. Thôi được.'),
    n('Hai người đứng cách nhau một sải tay, không biết có nên bắt tay hay không. Người ta xô qua giữa họ. Họ không nhúc nhích.'),
    x('dev', 'I\'m not just here for the market. I\'ve got news.', 'Tớ không chỉ đến vì phiên chợ. Tớ có tin.'),
    x('dev', 'I got the job. In Brisbane. I start in March.', 'Tớ nhận được việc. Ở Brisbane. Tháng Ba tớ bắt đầu.'),
    t('...Brisbane.', '...Brisbane.', 'surprised'),
    x('dev', 'You said once you\'d think about going back. Your mum. The whole thing.', 'Cậu từng nói cậu sẽ nghĩ chuyện về. Mẹ cậu. Cả chuyện đó.'),
    x('dev', 'I thought, I\'ll be there. You\'d know someone.', 'Tớ nghĩ, tớ sẽ ở đó. Cậu sẽ có người quen.'),
    x('dev', 'So. Are you coming?', 'Vậy. Cậu có đi không?'),
    pick(
      o('Nói thật là chưa biết', 'Tell him the truth. You don\'t know.', 'Nói thật với anh ấy. Cậu không biết.'),
      o('Bảo nhận lời đi', 'Say yes. You can change your mind.', 'Nói đồng ý. Cậu đổi ý sau cũng được.'),
      o('Hẹn Chủ nhật trong game', 'Tell him Sunday. In the game. Like always.', 'Bảo anh ấy là Chủ nhật. Trong game. Như mọi khi.'),
    ),
    w('c3a', t('...I don\'t know. ...Dev, I don\'t know.', '...Tôi không biết. ...Dev, tớ không biết.', 'sad')),
    w('c3b', t('No. If I say yes to him I\'ll mean it.', 'Không. Nếu tôi nói đồng ý với anh ấy thì tôi sẽ thật lòng.', 'serious')),
    w('c3b&!zoe:max-h', t('...Say that again and I\'ll punch— ...Sorry. Bad joke.', '...Nói lại thì tôi sẽ đấm— ...Xin lỗi. Đùa dở.', 'flustered')),
    w('c3b&zoe:max-h', n('Im lặng ba giây.')),
    w('c3c', t('...Sunday. Yeah. That\'s— that\'s the one I can say.', '...Chủ nhật. Ừ. Đó— đó là điều tôi nói được.', 'relieved')),
    t('Dev. ...I\'ll tell you Sunday. In the game.', 'Dev. ...Tớ sẽ nói với cậu vào Chủ nhật. Trong game.', 'gentle+'),
    x('dev', 'Sunday. Right, so. Go on then.', 'Chủ nhật. Right, so. Được thôi.'),
    n('Dev đứng lại, đưa tay ra. Max nhìn bàn tay đó, rồi bắt lấy, nhanh, như người chạm vào một cái nồi nóng.'),
    x('dev', 'That\'s weird. That\'s the weirdest thing I\'ve ever done.', 'Lạ thật. Đây là việc lạ nhất tớ từng làm.'),
    t('Six years. And that\'s the first time you\'ve said my name out loud.', 'Sáu năm. Và đó là lần đầu cậu gọi tên tớ thành tiếng.', 'happy'),
    x('dev', 'You said mine first.', 'Cậu gọi tên tớ trước mà.'),
    t('Did I?', 'Vậy à?', 'confused'),
    x('dev', 'Back there. You said "Dev?" like you\'d seen a ghost.', 'Ở đằng kia. Cậu nói "Dev?" như thấy ma.'),
    // C. the bus home
    x('dev', 'I\'ve got the twelve forty back. I should go.', 'Tớ có chuyến mười hai giờ bốn mươi về. Tớ nên đi.'),
    t('...Go on then.', '...Đi đi.', 'gentle'),
    x('dev', 'You stole my line.', 'Cậu ăn cắp câu của tớ.'),
    n('Dev đi qua đám đông về phía chuyến xe số chín. Max đứng đó. Bạn không nói gì. Giọng Dev nhỏ dần lẫn vào tiếng chợ.'),
    t('He sounds exactly the same.', 'Anh ấy nghe y hệt.', 'wistful+'),
    t('Out loud. That\'s the worst part. I thought it\'d be someone else.', 'Thành tiếng. Đó là phần tệ nhất. Tôi tưởng sẽ là một người khác.', 'sad'),
    // closing by how things stand
    w(F, t('Thanks. For the ears.', 'Cảm ơn. Vì đôi tai.', 'gentle'), t('Don\'t tell anyone I stood in a market for an hour listening for a bloke\'s breathing.', 'Đừng nói với ai tôi đứng một tiếng trong chợ nghe hơi thở của một gã.', 'tease'), t('I\'m opening the shop. It\'s twenty past. I\'ve still got a day.', 'Tôi sẽ mở tiệm. Mười một giờ hai mươi rồi. Ngày vẫn còn dài.', 'neutral')),
    w('zoe:max-c', t('That\'s one. Don\'t read into it.', 'Vậy là một lần. Đừng suy diễn gì.', 'serious'), t('I needed ears. You had them. That\'s the whole deal.', 'Tôi cần tai. Cậu có. Chỉ có vậy thôi.', 'serious'), t('I\'m opening the shop.', 'Tôi sẽ mở tiệm.', 'serious>')),
    w('zoe:max-h', t('This doesn\'t change anything. I mean that.', 'Chuyện này không thay đổi gì cả. Tôi nói thật.', 'serious'), t('But you didn\'t laugh. ...I\'d have laughed.', 'Nhưng cậu không cười. ...Tôi thì có thể đã cười.', 'sad>'), t('The shop\'s shut anyway. I\'m going home.', 'Dù sao tiệm cũng đóng. Tôi về nhà.', 'sad>')),
    w('zoe:max-l', t('I\'ll tell Zoe you came. ...No. I won\'t. She wouldn\'t want to know.', 'Tôi sẽ nói với Zoe là cậu đã đến. ...Không. Tôi sẽ không nói. Cô ấy sẽ không muốn biết.', 'sad'), t('Don\'t ask me why I asked you. I don\'t have an answer yet.', 'Đừng hỏi tôi vì sao tôi nhờ cậu. Tôi chưa có câu trả lời.', 'wistful'), t('...Thanks.', '...Cảm ơn.', 'gentle>')),
  ],
});
