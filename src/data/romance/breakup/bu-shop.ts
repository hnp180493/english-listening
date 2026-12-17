// The break-up scene of Ben (docs/drafts/breakup-ben-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const BEN_BREAKUP: BreakupPack = {
  who: 'shop',
  scene: 'Tiệm đã đóng cửa. Ben đang xếp hộp súp lên kệ.',
  opening: [
    { who: 'them', en: 'Hey! Last customer of the day. ...You\'re not buying anything, are you?', vi: 'Này! Khách cuối ngày rồi. ...Em không định mua gì, đúng không?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Em cần nói chuyện với anh. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Right. Let me guess. Bad kettle? Bad noodles?', vi: 'Được rồi. Để anh đoán. Ấm hỏng? Mì dở?' },
    { who: 'narr', vi: 'Ben khóa cửa tiệm, lật bảng sang "Closed". Anh đứng đó, hai tay vẫn ôm chồng hộp súp, quên đặt xuống.' },
    { who: 'them', en: 'Sorry. I do that when I\'m nervous. Go on.', vi: 'Xin lỗi. Anh hay thế khi hồi hộp. Em nói đi.' },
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
        { who: 'them', en: 'Not right for each other? We\'re a matching set. Noodles and... more noodles.', vi: 'Không hợp á? Mình là một bộ mà. Mì và... thêm mì.' },
        { who: 'them', en: '...No. That was bad. Sorry.', vi: '...Không. Dở quá. Xin lỗi.' },
        { who: 'them', en: 'The last time I ran out of jokes was the best day of my life. This is the other kind.', vi: 'Lần trước anh hết câu đùa là ngày đẹp nhất đời anh. Lần này là kiểu kia.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại anh. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yeah. Okay. I\'d make a joke. I won\'t.', vi: 'Ừ. Được rồi. Anh định đùa. Thôi.' },
        { who: 'them', en: 'I think I knew when you stopped laughing at my jokes.', vi: 'Anh nghĩ anh biết từ lúc em thôi cười mấy câu đùa của anh.' },
        { who: 'them', en: 'Take a chocolate. It\'s still free. Take one for the road.', vi: 'Lấy một thanh sô-cô-la đi. Vẫn miễn phí. Lấy một thanh cho đường về.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'Yeah. I make jokes when I should be listening. I know.', vi: 'Ừ. Anh đùa lúc lẽ ra phải nghe. Anh biết.' },
        { who: 'them', en: 'I\'ll stop. Not forever. Just... when it matters.', vi: 'Anh sẽ dừng. Không phải mãi mãi. Chỉ... lúc quan trọng.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Em đã nghĩ rất nhiều rồi. Em xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yeah. I joke, you get tired. I can see it.', vi: 'Ừ. Anh đùa, em mệt. Anh thấy mà.' },
        { who: 'them', en: 'You said it nicely. I\'d have said it worse.', vi: 'Em nói nhẹ nhàng đấy. Anh mà nói thì tệ hơn.' },
        { who: 'them', en: 'Okay. I\'m not joking. See? I can.', vi: 'Được rồi. Anh không đùa. Thấy chưa? Anh làm được.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else. ...Right.', vi: 'Người khác. ...Ra vậy.' },
        { who: 'them', en: 'I always see the punchline coming. I didn\'t see this.', vi: 'Câu chốt nào anh cũng đoán trước được. Chuyện này thì không.' },
        { who: 'them', en: 'Don\'t make it nice. I can\'t take nice right now.', vi: 'Em đừng nói cho nhẹ nhàng. Giờ anh không chịu nổi sự nhẹ nhàng.' },
        { who: 'narr', vi: 'Ben đặt chồng hộp súp xuống quầy thật khẽ, như sợ nó vỡ. Anh không nhìn bạn.' },
      ],
      low: [
        { who: 'them', en: 'Right. Great. Thanks for the update.', vi: 'Ra thế. Hay quá. Cảm ơn em đã báo.' },
        { who: 'them', en: 'I\'d say something sharp. I\'m too tired.', vi: 'Anh định nói câu gì đó sắc. Anh mệt quá rồi.' },
        { who: 'them', en: 'The door\'s behind you. You know where it is.', vi: 'Cửa ở sau lưng em. Em biết chỗ nó mà.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. Mind the step on your way out. I mopped.', vi: 'Em cũng vậy. Cẩn thận bậc cửa khi ra. Anh vừa lau sàn.' },
    low: { who: 'them', en: 'You too.', vi: 'Em cũng vậy.' },
  },
  friends: { high: { who: 'them', en: 'Maybe. I can\'t promise I\'ll be funny.', vi: 'Có thể. Anh không hứa là anh còn vui được.' }, low: { who: 'them', en: 'I don\'t know. Ask me when I\'ve got a joke again.', vi: 'Anh không biết. Khi nào anh lại có câu đùa thì hỏi anh.' } },
  quiet: 'Bạn mở cửa, chuông cửa leng keng. Cánh cửa khép lại. Sau lưng bạn, tiệm không còn một câu đùa nào.',
  waiting: {
    ab: [
      { who: 'them', en: 'Welcome. Batteries are by the checkout. ...Sorry. Habit. Hi.', vi: 'Chào mừng. Pin ở cạnh quầy tính tiền. ...Xin lỗi. Thói quen. Chào em.' },
      { who: 'them', en: 'I told a joke yesterday. Nobody laughed. Not even the soup tins.', vi: 'Hôm qua anh kể một câu đùa. Không ai cười. Cả mấy hộp súp cũng không.' },
      { who: 'them', en: 'The chocolate\'s still free for you. That\'s not a joke.', vi: 'Sô-cô-la vẫn miễn phí cho em. Cái này không phải đùa.' },
    ],
    c: [
      { who: 'them', en: 'If we haven\'t got it, you don\'t need it. Anything else?', vi: 'Nếu tiệm không có thì em không cần. Còn gì nữa không?' },
      { who: 'them', en: 'Receipt\'s in the bag. Have a good day.', vi: 'Hóa đơn ở trong túi. Chúc em một ngày tốt lành.' },
      { who: 'them', en: 'I don\'t have a joke today. I don\'t think I\'ll have one for a while.', vi: 'Hôm nay anh không có câu đùa nào. Anh nghĩ một thời gian nữa cũng chưa có.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'home', en: 'That boy\'s gone quiet, dear. The corner shop\'s never been so quiet.', vi: 'Thằng bé im lặng rồi, cháu ạ. Cửa hàng góc phố chưa bao giờ yên thế.' },
      { by: 'cafe', en: 'He came in for coffee and forgot to pay. Ben never forgets to pay.', vi: 'Anh ấy vào uống cà phê mà quên trả tiền. Ben chưa bao giờ quên trả.' },
    ],
    c: [
      { by: 'home', en: 'Oh dear. That boy was so happy. Not a word to him, now.', vi: 'Ôi. Thằng bé đã hạnh phúc đến thế. Đừng nói gì với nó bây giờ.' },
      { by: 'cafe', en: 'I\'m sorry for him. That\'s all I\'ll say.', vi: 'Tôi thương anh ấy. Tôi chỉ nói có thế.' },
    ],
  },
  idea: {
    abHigh: 'Trying to joke and failing. The gist: "I\'m trying to think of a joke to text you. Nothing yet. Take care of yourself."',
    abLow: 'Light. The gist: "The chocolate is still free if you stop by. I won\'t make it hard for you."',
    c: 'Short, a little sharp. The gist: "I won\'t text you again. I wish you well."',
  },
};
