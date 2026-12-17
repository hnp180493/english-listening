// Zoe, "Bản dựng thô" (docs/drafts/gold10-zoe-draft.md, approved 2026-12-17): a rough cut of a film made from the
// learner's own days, with a reel for Max that changes by what happened between him and the learner (docs/town.md §43),
// and a projector bulb that blows at the last frame. What reads the learner's data is gated by the virtual facts of
// core/town/goldData.ts (zoe:max-*, days:*, notes:some). Not built: reel three's live listen (the learner's most-tried
// line played from its own clip, then a question) and reel five's hours card; their Zoe lines stay as plain lines.
// The draft's narration lines are not lines. The learner is a man in this route (Puck).

import { gold, o, pick, r, t, w, y } from './build';

const NOT_BAD = '!zoe:max-h&!zoe:max-l';
const BAD = ['zoe:max-h', 'zoe:max-l'];
const N = '!zoe:max-w&!zoe:max-c&!zoe:max-h&!zoe:max-l';

export default gold({
  placeId: 'cinema',
  title: 'Bản dựng thô',
  scene: 'Mười một giờ đêm thứ Sáu, khán phòng vắng và tối. Zoe đứng cạnh công tắc máy chiếu, tay dừng ở đó. Trên màn chưa có gì.',
  level: 3,
  setting: { kind: 'inside', room: 'cinema' },
  window: [23 * 60, 23 * 60 + 40],
  when: 'Tối thứ Sáu, 23:00–23:40',
  kept: 'Bóng đèn máy chiếu đã nổ (bốn trăm đô) và rạp không chiếu tối thứ Sáu. Zoe nói bạn có thể xem cảnh cuối của phim lúc nào cũng được: chỉ có gương mặt bạn.',
  world: [
    ['cinema', 'I got a bulb in my head. It\'s four hundred dollars. It\'s got a name now.', 'Trong đầu tôi có cái bóng đèn. Bốn trăm đô. Giờ nó có tên rồi.'],
    ['cinema', 'You can watch the end of the film any time. Standing in the lobby. It\'s just your face.', 'Bạn xem đoạn cuối lúc nào cũng được. Đứng ngoài sảnh. Chỉ có gương mặt bạn thôi.'],
    ['cafe', 'No film Friday. Zoe put a jar on the counter. I put in my tips. Twice.', 'Thứ Sáu không chiếu. Zoe để một cái lọ trên quầy. Tôi bỏ tiền boa vào. Hai lần.'],
  ],
  gist: {
    q: 'Zoe cho người chơi xem gì?',
    options: ['Bản dựng thô của một phim làm từ những ngày người chơi ở thị trấn', 'Phim tiếp theo của cô, về cô gái bước ra khỏi trang truyện', 'Một đoạn quảng cáo cho rạp'],
    answer: 0,
  },
  lines: [
    // A. the empty hall
    w('rel:friend', t('Come in. Don\'t turn the lights on. Sit anywhere. Not the seat with the broken spring.', 'Vào đi. Đừng bật đèn. Ngồi đâu cũng được. Trừ cái ghế gãy lò xo.', 'nervous')),
    w('rel:lover', t('You\'re early. ...I said eleven. I\'m not ready. Come in.', 'Anh đến sớm. ...Em hẹn mười một giờ. Em chưa sẵn sàng. Vào đi.', 'flustered')),
    w('rel:ex', t('...Sit anywhere. Not near me. I didn\'t think you\'d actually walk in.', '...Ngồi đâu cũng được. Đừng gần em. Em không nghĩ anh thật sự bước vào.', 'sad>')),
    y('It\'s eleven at night.', 'Mười một giờ đêm rồi.'),
    t('It\'s the only time the hall\'s empty. And the only time I can say this out loud.', 'Đây là lúc duy nhất khán phòng trống. Và là lúc duy nhất tôi nói được thành tiếng.', 'nervous'),
    t('I made a film. About somebody who walked into this town one day and just listened.', 'Tôi làm một bộ phim. Về một người bước vào thị trấn này một ngày nọ và chỉ... lắng nghe.', 'gentle'),
    w('rel:friend', t('It\'s about you.', 'Nó nói về bạn.', 'nervous+')),
    w('rel:lover', t('It\'s about you. I mean it\'s about us. I mean... it\'s about you, and I\'m in it.', 'Nó nói về anh. Ý em là về mình. Ý em... nó về anh, và em có trong đó.', 'flustered+')),
    w('rel:ex', t('It\'s about the person who listened. That\'s all. It doesn\'t say who.', 'Nó nói về một người đã lắng nghe. Vậy thôi. Nó không nói là ai.', 'sad')),
    y('You never showed me anything before it was finished.', 'Bạn chưa bao giờ cho tôi xem gì khi nó chưa xong.'),
    t('I never show anyone. I showed Max the end of the last one. He cried in the wrong place.', 'Tôi không cho ai xem. Tôi cho Max xem đoạn cuối phim trước. Anh ấy khóc sai chỗ.', 'tease'),
    t('This is a rough cut. No music. If you say "cut", I cut. That\'s the whole reason you\'re here.', 'Đây là bản dựng thô. Chưa có nhạc. Nếu bạn nói "cắt", tôi cắt. Đó là lý do duy nhất bạn ở đây.', 'serious'),
    t('I paid for the sound mix. And one real copy. ...That was the money for the next film. All of it.', 'Tôi trả tiền hòa âm. Và một bản chép thật. ...Đó là tiền cho phim tiếp theo. Toàn bộ.', 'worried'),
    t('So if you hate it, I don\'t get another one. ...No pressure.', 'Nên nếu bạn ghét nó, tôi không có phim nào nữa. ...Không áp lực đâu.', 'nervous+'),
    pick(
      o('Mừng vì cô đã làm', 'Whatever\'s on it, I\'m glad you made it.', 'Dù trên đó có gì, tôi mừng vì bạn đã làm nó.'),
      o('Hỏi sao lại là mình', 'Why me?', 'Sao lại là tôi?'),
      o('Bảo cô chiếu đi', 'Play it.', 'Chiếu đi.'),
    ),
    w('c1a', t('You haven\'t seen it. ...Thank you anyway.', 'Bạn chưa xem mà. ...Dù sao cũng cảm ơn.', 'moved')),
    w('c1b', t('Because you watched me work and you never once looked away.', 'Vì bạn nhìn tôi làm việc và chưa một lần quay đi.', 'gentle')),
    w('c1c', t('Okay. Okay. Breathing.', 'Được rồi. Được rồi. Thở nào.', 'nervous')),
    w('rel:lover', t('Okay. Start.', 'Được rồi. Chiếu đi.', 'determined')),
    // B. five reels
    t('Reel one.', 'Cuộn một.', 'serious'),
    w('!days:some&!days:many', t('It starts small. A few days. You say good morning to everybody and nobody knows your name.', 'Nó bắt đầu nhỏ thôi. Vài ngày. Bạn chào buổi sáng mọi người và chẳng ai biết tên bạn.', 'gentle')),
    w('days:some', t('It\'s the first weeks. You, walking down a street, saying good morning to people who don\'t know you yet.', 'Đó là mấy tuần đầu. Bạn đi dọc một con phố, chào buổi sáng những người chưa biết bạn.', 'gentle')),
    w('days:many', t('It\'s months. I had fourteen minutes of you walking. I got it down to ninety seconds. It still felt long.', 'Đó là nhiều tháng. Tôi có mười bốn phút cảnh bạn đi bộ. Tôi cắt xuống còn chín mươi giây. Vẫn thấy dài.', 'tease')),
    t('No dialogue. You just walk. And somewhere in the middle, people start to nod.', 'Không có thoại. Bạn chỉ đi. Và đâu đó giữa chừng, người ta bắt đầu gật đầu chào.', 'happy'),
    t('Reel two. A title card. "The first thing you learned about somebody here."', 'Cuộn hai. Một tấm thẻ chữ. "Điều đầu tiên bạn biết về một người ở đây."', 'serious'),
    w('!notes:some', t('There\'s nothing in your notebook yet. So the card is blank. I kept it blank on purpose.', 'Sổ tay bạn chưa có gì. Nên tấm thẻ để trống. Tôi cố tình để trống.', 'gentle')),
    w('notes:some', t('I didn\'t make it up. It\'s in your notebook. ...Sorry. It was open on the counter.', 'Tôi không bịa. Nó nằm trong sổ tay của bạn. ...Xin lỗi. Nó mở sẵn trên quầy.', 'sorry'), t('It\'s the most ordinary sentence in the whole film. It\'s the one I\'d keep.', 'Đó là câu bình thường nhất trong cả bộ phim. Và là câu tôi muốn giữ nhất.', 'gentle+')),
    t('Reel three. The scene you did over and over.', 'Cuộn ba. Cảnh bạn làm đi làm lại.', 'serious'),
    w(['days:some', 'days:many'], t('You came back to that one more than any other. Nobody made you.', 'Bạn quay lại câu đó nhiều hơn mọi câu khác. Không ai bắt bạn.', 'gentle'), t('That\'s the scene people will laugh at. They\'ll be laughing at the wrong thing.', 'Đó là cảnh người ta sẽ cười. Họ sẽ cười nhầm chỗ.', 'tease')),
    w('!days:some&!days:many', t('It\'s the first line you ever understood. I put it in because the first one always matters.', 'Đó là câu đầu tiên bạn từng hiểu. Tôi đưa nó vào vì cái đầu tiên bao giờ cũng quan trọng.', 'gentle')),
    t('Reel four. Max.', 'Cuộn bốn. Max.', 'worried'),
    // Max reel: N / W / C / H / L
    w([N, 'zoe:max-w'], t('I filmed him in the shop this spring, fixing your phone. I never asked if I could use it.', 'Tôi quay anh ấy trong tiệm hồi xuân, sửa điện thoại của bạn. Tôi chưa hỏi có được dùng không.', 'sorry'), r('phone', 'Screen\'s cracked. Battery\'s tired. I can do both. Forty for the battery.', 'Màn hình nứt. Pin yếu. Tôi sửa được cả hai. Bốn mươi cho cái pin.'), r('phone', 'Everything\'s fixable, mate. You\'ve just got to hand it over.', 'Cái gì cũng sửa được, anh bạn. Chỉ cần đưa nó cho tôi.')),
    w(N, t('He doesn\'t know it\'s in. It\'s the best scene. I need to ask him, and I haven\'t.', 'Anh ấy không biết nó có trong phim. Đó là cảnh hay nhất. Tôi cần hỏi anh ấy, mà tôi chưa hỏi.', 'worried')),
    w('zoe:max-w', t('He\'d say yes. He\'s been nice to you since it thawed. ...I don\'t trust it. I\'m still using it.', 'Anh ấy sẽ đồng ý. Từ khi băng tan, anh ấy tử tế với bạn. ...Tôi không tin nổi. Tôi vẫn dùng nó.', 'wistful')),
    w('zoe:max-c', t('Max asked me in the spring to take his scenes out. After he stopped talking to you. I didn\'t.', 'Max nhờ tôi hồi xuân cắt các cảnh của anh ấy ra. Sau khi anh ấy thôi nói chuyện với bạn. Tôi đã không cắt.', 'sorry'), r('phone', 'Screen\'s cracked. Battery\'s tired. I can do both. Forty for the battery.', 'Màn hình nứt. Pin yếu. Tôi sửa được cả hai. Bốn mươi cho cái pin.'), r('phone', 'Everything\'s fixable, mate. You\'ve just got to hand it over.', 'Cái gì cũng sửa được, anh bạn. Chỉ cần đưa nó cho tôi.'), t('He said that to you. Before. I filmed it before. I\'m sorry it\'s his voice saying it.', 'Anh ấy nói câu đó với bạn. Hồi trước. Tôi quay hồi trước. Tôi xin lỗi vì người nói là giọng anh ấy.', 'sorry')),
    w('zoe:max-h', t('I took his scene out. There\'s four seconds of black where he was. I couldn\'t cut the black.', 'Tôi đã cắt cảnh của anh ấy ra. Còn bốn giây màn đen ở chỗ anh ấy từng đứng. Tôi không cắt nổi màn đen.', 'sad'), t('I don\'t know what to do with the silence. Put him back? Leave it?', 'Tôi không biết làm gì với khoảng lặng đó. Đưa anh ấy vào lại? Hay để vậy?', 'worried')),
    w('zoe:max-l', t('You and I aren\'t what we were. I know. I wanted one person to see this who was in it. It\'s a short list.', 'Tôi và bạn không còn như trước. Tôi biết. Tôi muốn một người từng ở trong nó xem phim này. Danh sách đó ngắn lắm.', 'sad>'), t('His scene\'s cut. I cut yours, too, last week. Then I put it back. I didn\'t know whose it was to cut.', 'Cảnh của anh ấy đã cắt. Tuần trước tôi cũng cắt cảnh của bạn. Rồi tôi đặt lại. Tôi không biết cắt là quyền của ai.', 'sad')),
    w(NOT_BAD, t('Do I keep it?', 'Tôi có giữ nó không?', 'nervous'), t('I\'ll do what you say. I mean it.', 'Tôi sẽ làm theo bạn nói. Tôi nói thật.', 'serious')),
    w(NOT_BAD, pick(
      o('Giữ lại, hỏi trước thứ Sáu', 'Keep it. And ask him before Friday.', 'Giữ lại. Và hỏi anh ấy trước thứ Sáu.'),
      o('Cắt, để anh ấy quyết', 'Cut it. It\'s his voice. He should say.', 'Cắt đi. Đó là giọng anh ấy. Anh ấy nên là người quyết.'),
      o('Để mình hỏi anh ấy', 'I\'ll ask him myself.', 'Tôi sẽ tự hỏi anh ấy.'),
    )),
    w(['c2a&!zoe:max-h&!zoe:max-l'], t('Before Friday. Yes. I\'ll ask him.', 'Trước thứ Sáu. Ừ. Tôi sẽ hỏi.', 'determined')),
    w(['c2b&!zoe:max-h&!zoe:max-l'], t('He should say. ...Okay. That\'s fair.', 'Anh ấy nên quyết. ...Được. Công bằng.', 'gentle')),
    w([`c2c&${N}`, 'c2c&zoe:max-w'], t('You\'d do that? ...No. It\'s mine to ask. But thank you.', 'Bạn sẽ làm vậy à? ...Không. Tôi hỏi mới đúng. Nhưng cảm ơn bạn.', 'moved')),
    w('c2c&zoe:max-c', t('He won\'t talk to you. ...Don\'t. I\'ll ask. I\'ll take the blame.', 'Anh ấy không nói chuyện với bạn đâu. ...Đừng. Tôi sẽ hỏi. Tôi chịu trách nhiệm.', 'worried')),
    w(BAD, pick(
      o('Để khoảng lặng ở lại', 'Keep the silence.', 'Giữ khoảng lặng đó.'),
      o('Đưa anh ấy vào lại', 'Put him back in.', 'Đưa anh ấy vào lại.'),
      o('Để mình hỏi anh ấy', 'I\'ll ask him myself.', 'Tôi sẽ tự hỏi anh ấy.'),
    )),
    w(['c3a&zoe:max-h', 'c3a&zoe:max-l'], t('The silence stays. It\'s the most honest four seconds in the film.', 'Khoảng lặng ở lại. Đó là bốn giây thành thật nhất trong phim.', 'gentle')),
    w(['c3b&zoe:max-h', 'c3b&zoe:max-l'], t('Back in. His voice. All of it. ...I\'ll tell him it\'s his to say.', 'Đưa vào lại. Giọng anh ấy. Toàn bộ. ...Tôi sẽ nói với anh ấy là quyền của anh ấy.', 'determined')),
    w('c3c&zoe:max-h', t('After what he did to you? ...No. Don\'t. Not yet. Maybe never.', 'Sau những gì anh ấy làm với bạn? ...Không. Đừng. Chưa. Có khi không bao giờ.', 'worried')),
    w('c3c&zoe:max-l', t('That\'s not yours to carry any more. ...But thank you.', 'Chuyện đó không còn là việc của bạn nữa. ...Nhưng cảm ơn bạn.', 'sad')),
    // C. the last reel
    t('Last reel. ...You won\'t like this. I wanted to be honest.', 'Cuộn cuối. ...Bạn sẽ không thích đâu. Tôi muốn thành thật.', 'nervous'),
    t('The last shot is you. Right now. In the dark. Watching.', 'Cảnh cuối là bạn. Ngay lúc này. Trong bóng tối. Đang xem.', 'serious'),
    t('The camera in the booth\'s been on since you sat down. I should\'ve asked. I\'m asking now.', 'Máy quay trong buồng chiếu bật từ lúc bạn ngồi xuống. Lẽ ra tôi phải hỏi. Giờ tôi hỏi đây.', 'sorry'),
    pick(
      o('Giữ cảnh cuối', 'Keep it. I\'d like to see it, too.', 'Giữ đi. Tôi cũng muốn xem nó.'),
      o('Cắt cảnh cuối', 'Cut it. I didn\'t say yes.', 'Cắt đi. Tôi chưa đồng ý.'),
      o('Chiếu cho cả thị trấn', 'Show the town on Friday. All of it.', 'Chiếu cho thị trấn vào thứ Sáu. Toàn bộ.'),
    ),
    w('c4a', t('...Thank you. I was ready for a no.', '...Cảm ơn. Tôi đã sẵn sàng cho một tiếng không.', 'moved')),
    w('c4b', t('Fair. It\'s gone tomorrow. I won\'t keep the file.', 'Công bằng. Ngày mai sẽ biến mất. Tôi sẽ không giữ tệp.', 'gentle')),
    w('c4c', t('Forty seats. Forty-six people. ...Okay.', 'Bốn mươi ghế. Bốn mươi sáu người. ...Được.', 'nervous'), t('Friday\'s off. I mean— I\'ll find the bulb. I will.', 'Thứ Sáu hủy rồi. Ý tôi là— tôi sẽ tìm ra cái bóng. Tôi sẽ tìm.', 'determined')),
    t('That\'s all of it.', 'Hết rồi.', 'gentle'),
    t('That\'s the bulb.', 'Đó là bóng đèn.', 'flustered'),
    t('That was four hundred dollars.', 'Bóng đó giá bốn trăm đô.', 'cry'),
    t('I don\'t have four hundred dollars. I spent it. ...On this.', 'Tôi không có bốn trăm đô. Tôi tiêu hết rồi. ...Cho cái này.', 'sad'),
    y('Is the film all right?', 'Phim có sao không?'),
    t('The film\'s on the drive. The film\'s fine. It\'s the room that isn\'t.', 'Phim nằm trong ổ cứng. Phim không sao. Cái phòng thì không ổn.', 'sad'),
    y('How long till you can show anything?', 'Bao lâu nữa bạn mới chiếu được gì?'),
    t('Until I can pay for a bulb. ...Friday\'s off. There\'s no Friday.', 'Tới khi tôi trả nổi một cái bóng đèn. ...Thứ Sáu hủy. Không có thứ Sáu nào cả.', 'sad'),
    w('!rel:ex', t('Forty seats. Forty-six people. I thought that was a lot.', 'Bốn mươi ghế. Bốn mươi sáu người. Tôi tưởng thế là nhiều.', 'wistful'), t('It\'s the first time anyone\'s seen a thing of mine before I could change it.', 'Đây là lần đầu có người xem một thứ của tôi trước khi tôi kịp sửa.', 'wistful'), t('I still don\'t know if I wanted that.', 'Tôi vẫn không biết mình có muốn thế không.', 'sad')),
    w('rel:lover', t('Next to you is the only place I could stand it.', 'Ngồi cạnh anh là chỗ duy nhất em chịu được.', 'love')),
    w('!rel:ex', y('I do.', 'Tôi thì có.'), t('You do?', 'Bạn có à?', 'surprised'), y('I\'d want to see what\'s next.', 'Tôi muốn xem cái tiếp theo.'), t('There isn\'t a next. ...There\'s the money, and there isn\'t any.', 'Chưa có cái tiếp theo. ...Có tiền, và rồi không còn xu nào.', 'sad')),
    w('rel:ex', t('Thank you for watching.', 'Cảm ơn đã xem.', 'gentle')),
    t('Don\'t turn the lights on yet.', 'Đừng bật đèn vội.', 'gentle'),
    w('rel:dating', t('Hold this. Stay.', 'Cầm cái này. Ở lại.', 'gentle+')),
    w('rel:engaged', t('Hold this. I\'ll be quick.', 'Cầm cái này. Em làm nhanh thôi.', 'gentle+')),
    w('rel:married', t('Hold this. Don\'t go anywhere.', 'Cầm cái này. Đừng đi đâu.', 'love+')),
  ],
});
