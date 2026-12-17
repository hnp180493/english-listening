// Ben's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Ben jokes about everything (his dad
// says he is the worst joke teller alive, data/streetTalks/shop.ts), so when he is hurt or jealous he still jokes, and
// the joke has a thorn: the words say one thing, he means the opposite. Every quarrel asks, after listening, what he
// REALLY means; the careless answer is the words taken at face value (docs/marriage-plan.md §5, "Ai ghen thế nào").
// What he needs, at the mediation, comes from his canon: to be told things first, not last, the way his dad never told
// him about FreshWay (data/city/episodesA.ts ct-frank-2). His dad Frank (Westbay, browser voice, no clip) sits the two
// down at his comics stall; Grace (her own Gemini voice) comes in for her loaf during one quarrel.
//
// His lines: his own Gemini voice (one clip each, connected); the learner's: a browser voice of her sex, no clip
// (docs/marriage-plan.md §9); Grace's: her own Gemini voice; Frank's: the browser's voice.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-shop-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-shop-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'shop-promise-1',
  title: 'Một cái hẹn ở bãi biển',
  scene: 'Tối, Ben về nhà, ngồi đếm tiền lẻ trên bàn bếp.',
  lines: [
    L('p1', 1, 'them', 'Guess who sold four things today. Four. Record week.', 'Đoán xem hôm nay ai bán được bốn món. Bốn món. Tuần kỷ lục đấy.'),
    L('p1', 2, 'them', "So I'm closing early tomorrow. Meet me on the beach at sunset.", 'Nên mai anh đóng cửa sớm. Hoàng hôn mình gặp nhau ở bãi biển nhé.'),
    L('p1', 3, 'them', "By the huts, not the harbor. I'll bring noodles, obviously.", 'Chỗ mấy cái chòi ấy, không phải bến cảng. Anh mang mì, tất nhiên rồi.'),
    L('p1', 4, 'them', 'A man, a woman and a bag of noodles. Sounds like a joke, right?', 'Một người đàn ông, một người phụ nữ và một túi mì. Nghe như mở đầu chuyện cười nhỉ?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Ben ở đâu',
          line: id('p1', 2),
          answer: 'beach',
          options: [
            { value: 'beach', label: 'Bãi biển' },
            { value: 'bench', label: 'Băng ghế ở quảng trường' },
            { value: 'harbor', label: 'Bến cảng' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'shop-promise-2',
  title: 'Hẹn ở bến câu cá',
  scene: 'Sáng, Ben đứng trước gương thắt tạp dề xanh.',
  lines: [
    L('p2', 1, 'them', 'Dad rang. He says my apron is the wrong green. Thanks, Dad.', 'Bố gọi. Bố bảo cái tạp dề của anh sai màu xanh. Cảm ơn bố nhé.'),
    L('p2', 2, 'them', 'Thursday, after work, meet me at the fishing pier.', 'Thứ Năm, tan làm, mình gặp nhau ở bến câu cá nhé.'),
    L('p2', 3, 'them', 'Thursday, not Tuesday. Tuesday is lunch with Dad.', 'Thứ Năm, không phải thứ Ba. Thứ Ba anh ăn trưa với bố.'),
    L('p2', 4, 'them', "I'll catch you a fish. Or at least look at one.", 'Anh sẽ câu cho em một con cá. Hoặc ít nhất là nhìn thấy một con.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Gặp Ben ở đâu',
          line: id('p2', 2),
          answer: 'pier',
          options: [
            { value: 'pier', label: 'Bến câu cá' },
            { value: 'beach', label: 'Bãi biển' },
            { value: 'park', label: 'Công viên' },
          ],
        },
        {
          key: 'when',
          label: 'Gặp hôm nào',
          line: id('p2', 2),
          answer: 'thu',
          options: [
            { value: 'thu', label: 'Thứ Năm' },
            { value: 'tue', label: 'Thứ Ba' },
            { value: 'sat', label: 'Thứ Bảy' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'shop-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Ben ngồi trên bậc chòi, cạnh một túi giấy to.',
  lines: [
    L('k1', 1, 'them', 'You found it! I was about to eat all the noodles myself.', 'Em tìm ra rồi! Anh suýt nữa ăn hết chỗ mì một mình đấy.'),
    L('k1', 2, 'them', "Level two for you. See? I'm not a monster.", 'Cay cấp hai cho em. Thấy chưa? Anh đâu phải quái vật.'),
    L('k1', 3, 'them', "This beats counting batteries, I'll tell you that.", 'Vụ này còn hay hơn ngồi đếm pin, anh nói thật.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Ben để cho em mì cay cấp mấy?', options: [{ id: 'two', vi: 'Cấp hai' }, { id: 'ten', vi: 'Cấp mười' }, { id: 'five', vi: 'Cấp năm' }], answer: 'two', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'shop-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Ben đã thả cần câu, cái xô bên cạnh vẫn trống không.',
  lines: [
    L('k2', 1, 'them', "Look at that. No fish, as promised. I'm a man of my word.", 'Nhìn kìa. Không có con cá nào, đúng như đã hứa. Anh là người giữ lời.'),
    L('k2', 2, 'them', 'I closed the shop an hour early. The whole town will starve.', 'Anh đóng cửa tiệm sớm một tiếng. Cả thị trấn sẽ chết đói mất.'),
    L('k2', 3, 'them', "Worth it. Don't tell my dad I said that.", 'Đáng mà. Đừng kể với bố là anh nói vậy nhé.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    {
      kind: 'question',
      about: id('k2', 2),
      q: 'Ben nói cả thị trấn sẽ chết đói là có ý gì?',
      options: [
        { id: 'joke', vi: 'Đùa thôi, anh vui vì được đóng cửa sớm đi với em' },
        { id: 'worry', vi: 'Anh lo khách không mua được đồ ăn' },
        { id: 'blame', vi: 'Anh trách em vì phải đóng cửa tiệm' },
      ],
      answer: 'joke',
      hit: 'kept-q',
    },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'shop-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau, tiệm vừa mở. Ben xếp hộp pin lên kệ, không quay lại nhìn bạn.',
  lines: [
    L('qm', 1, 'them', 'Oh, good morning. Did you have a nice evening?', 'Ồ, chào buổi sáng. Tối qua em vui chứ?'),
    L('qm', 2, 'them', 'I had a great one. Just me, the sunset and two bowls of noodles going cold.', 'Anh thì vui lắm. Chỉ có anh, hoàng hôn và hai bát mì nguội dần.'),
    L('qm', 3, 'them', "Best date I've ever been on. Really. Five stars.", 'Buổi hẹn tuyệt nhất đời anh. Thật đấy. Năm sao.'),
    L('qm', 4, 'them', 'So, go on. What happened?', 'Rồi, nói đi. Chuyện gì đã xảy ra?'),
    L('qm', 5, 'you', "I forgot, Ben. I'm really sorry. Let me make it up to you.", 'Em quên mất, Ben. Em xin lỗi thật mà. Để em bù cho anh nhé.'),
    L('qm', 6, 'you', "Oh, good. I'm glad you had a nice time.", 'Ồ, vậy tốt. Em mừng là anh đã vui.'),
    L('qm', 7, 'you', "It's only noodles, Ben. We can eat them any day.", 'Chỉ là mì thôi mà Ben. Ngày nào mình ăn chẳng được.'),
    L('qm', 8, 'them', "Thank you. See, that wasn't a joke. That was nice.", 'Cảm ơn em. Thấy chưa, câu đó không phải đùa. Câu đó dễ thương.'),
    L('qm', 9, 'them', 'That was a joke. I was not having a nice time.', 'Đó là anh đùa. Anh chẳng vui chút nào.'),
    L('qm', 10, 'them', 'Any day except the one you promised.', 'Ngày nào cũng được, trừ cái ngày em đã hứa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3)] },
    {
      kind: 'question',
      about: id('qm', 3),
      q: 'Ben thật ra muốn nói gì?',
      options: [
        { id: 'hurt', vi: 'Anh buồn vì đã ngồi đợi một mình' },
        { id: 'fine', vi: 'Anh đã có một buổi tối rất vui' },
        { id: 'stars', vi: 'Anh muốn hẹn lại để đi ngắm sao' },
      ],
      answer: 'hurt',
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 4)],
      options: [
        { label: 'Nhận là mình quên, xin lỗi và xin bù lại', say: id('qm', 5), reply: [id('qm', 8)], right: true },
        { label: 'Mừng vì anh ấy đã có buổi tối vui', say: id('qm', 6), reply: [id('qm', 9)], right: false },
        { label: 'Bảo chỉ là mì thôi mà', say: id('qm', 7), reply: [id('qm', 10)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'shop-cold-missed',
  title: 'Ben đang giận',
  scene: 'Hôm sau nữa. Ben vẫn đùa, nhưng câu nào cũng ngắn.',
  lines: [
    L('cm', 1, 'them', 'Morning. Batteries are on special.', 'Chào buổi sáng. Pin đang khuyến mãi.'),
    L('cm', 2, 'them', 'Do you want toast? I can make toast.', 'Em ăn bánh mì nướng không? Anh làm được.'),
    L('cm', 3, 'them', "Don't worry, the seagulls kept me company. Great listeners.", 'Đừng lo, lũ hải âu ngồi với anh rồi. Chúng nghe giỏi lắm.'),
    L('cm', 4, 'them', "Right. The shop won't open itself.", 'Thôi. Tiệm đâu có tự mở cửa được.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'shop-apology-missed',
  title: 'Xin lỗi Ben',
  scene: 'Tiệm vừa đóng cửa. Ben đang đếm pin trên quầy.',
  lines: [
    L('am', 1, 'them', 'Is this a sorry? Wow. Let me sit down for this.', 'Đây là lời xin lỗi à? Trời. Để anh ngồi xuống đã.'),
    L('am', 2, 'them', 'Go on, say it. You left me waiting with cold noodles.', 'Nói đi. Em để anh ngồi đợi với mấy bát mì nguội.'),
    L('am', 3, 'them', 'Accepted. No joke this time. I mean it.', 'Anh nhận. Lần này không đùa đâu. Anh nói thật.'),
    L('am', 4, 'them', "Close enough. I'll take half a sorry. Half price.", 'Cũng gần đúng. Anh nhận nửa lời xin lỗi. Giảm nửa giá.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'left me waiting', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'shop-quarrel-gift',
  title: 'Ben có vẻ ghen',
  scene: 'Sáng ở tiệm Ben. Bà Grace ghé lấy bánh mì; Ben vừa tính tiền vừa nói với bạn.',
  third: 'home',
  lines: [
    L('qg', 1, 'them', 'So I hear you gave somebody a lovely present yesterday.', 'Nghe nói hôm qua em tặng ai đó một món quà xinh lắm.'),
    L('qg', 2, 'third', 'Is that the last loaf, Ben? Can I have it?', 'Đó là ổ bánh mì cuối cùng hả Ben? Bà lấy được không?'),
    L('qg', 3, 'them', "It's yours, Grace. I'd never give your loaf away.", 'Của bà đây, bà Grace. Cháu đời nào lại đưa ổ bánh của bà cho người khác.'),
    L('qg', 4, 'third', 'Thank you, love. And you two, stop whispering. I can hear every word.', 'Cảm ơn cháu. Còn hai đứa, thôi thì thầm đi. Bà nghe thấy hết đấy.'),
    L('qg', 5, 'them', "Me? I'm not jealous. I love it when my wife buys other people presents.", 'Anh á? Anh đâu có ghen. Anh thích lắm khi vợ anh mua quà cho người khác.'),
    L('qg', 6, 'them', 'The last thing you gave me was a receipt. Very moving.', 'Món cuối cùng em đưa anh là tờ hóa đơn. Cảm động lắm.'),
    L('qg', 7, 'them', 'Well? Anything to say to your poor husband?', 'Sao? Có gì muốn nói với ông chồng tội nghiệp không?'),
    L('qg', 8, 'you', 'It was just a thank-you gift. I should have told you first.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra em phải kể với anh trước.'),
    L('qg', 9, 'you', "Great, I'm glad you don't mind.", 'Tốt quá, em mừng là anh không để bụng.'),
    L('qg', 10, 'you', 'Who told you? This town talks too much.', 'Ai kể với anh vậy? Thị trấn này nhiều chuyện quá.'),
    L('qg', 11, 'them', "Okay. That's fair. And I want chocolate next time.", 'Được. Vậy là công bằng. Lần sau anh muốn sô-cô-la.'),
    L('qg', 12, 'them', 'I do mind. That was the joke. Nobody laughed.', 'Anh có để bụng đấy. Đó là câu đùa. Chẳng ai cười cả.'),
    L('qg', 13, 'them', "Everybody did. That's not the point, though.", 'Ai cũng kể. Nhưng đó đâu phải chuyện chính.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4), id('qg', 5), id('qg', 6)] },
    {
      kind: 'question',
      about: id('qg', 5),
      q: 'Ben thật ra thấy thế nào?',
      options: [
        { id: 'jealous', vi: 'Anh ghen, buồn vì em tặng quà cho người khác' },
        { id: 'glad', vi: 'Anh vui vì em hay tặng quà cho mọi người' },
        { id: 'grace', vi: 'Anh bực vì bà Grace nghe được chuyện hai người' },
      ],
      answer: 'jealous',
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 7)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 8), reply: [id('qg', 11)], right: true },
        { label: 'Mừng vì anh ấy không để bụng', say: id('qg', 9), reply: [id('qg', 12)], right: false },
        { label: 'Hỏi ai đã kể chuyện đó', say: id('qg', 10), reply: [id('qg', 13)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'shop-cold-gift',
  title: 'Ben đang giận',
  scene: 'Hôm sau. Ben dán giá lên mấy thùng hàng, không ngẩng lên nhiều.',
  lines: [
    L('cg', 1, 'them', "Morning. Coffee's in the pot.", 'Chào buổi sáng. Cà phê trong bình ấy.'),
    L('cg', 2, 'them', "I'm fine. Busy day. Lots of boxes.", 'Anh ổn. Bận lắm. Nhiều thùng hàng.'),
    L('cg', 3, 'them', "If you're buying presents today, I'm open till six.", 'Nếu hôm nay em đi mua quà, tiệm anh mở tới sáu giờ.'),
    L('cg', 4, 'them', 'Mind the bell on your way out. It still sticks.', 'Ra cửa coi chừng cái chuông. Nó vẫn còn kẹt.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'shop-apology-gift',
  title: 'Xin lỗi Ben',
  scene: 'Tối, Ben ngồi sau quầy với một thanh sô-cô-la.',
  lines: [
    L('ag', 1, 'them', 'Sorry? Already? I had a whole week of jokes planned.', 'Xin lỗi á? Nhanh vậy? Anh còn chuẩn bị nguyên một tuần chuyện đùa.'),
    L('ag', 2, 'them', "Go on, then. You're sorry about a present for somebody else.", 'Nói đi. Em xin lỗi vì món quà tặng cho người khác.'),
    L('ag', 3, 'them', 'Apology accepted. Chocolate also accepted, if you have any.', 'Anh nhận lời xin lỗi. Sô-cô-la cũng nhận, nếu em có.'),
    L('ag', 4, 'them', "Hmm. A bargain-bin sorry. I'll take it anyway.", 'Hừm. Lời xin lỗi hàng thanh lý. Thôi anh vẫn nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'somebody else', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'shop-quarrel-outing',
  title: 'Ben có vẻ ghen',
  scene: 'Tối, Ben đang nấu mì trong bếp, quay lưng lại phía bạn.',
  lines: [
    L('qo', 1, 'them', 'Dad rang. He saw you up in Westbay today. With a friend.', 'Bố vừa gọi. Bố thấy em trên Westbay hôm nay. Đi với một người bạn.'),
    L('qo', 2, 'them', "He was so excited. He asked why I wasn't there.", 'Bố mừng lắm. Bố hỏi sao anh không đi cùng.'),
    L('qo', 3, 'them', "No, it's great. I love hearing about my own wife from my dad.", 'Không, hay mà. Anh thích nghe chuyện vợ mình từ miệng bố mình lắm.'),
    L('qo', 4, 'them', 'So. How was the big city?', 'Vậy. Thành phố lớn thế nào?'),
    L('qo', 5, 'you', "Come with me next time. We'll have lunch with your dad.", 'Lần sau anh đi với em nhé. Mình ăn trưa với bố.'),
    L('qo', 6, 'you', 'It was only one day. You were working anyway.', 'Chỉ có một ngày thôi mà. Đằng nào anh cũng phải làm.'),
    L('qo', 7, 'you', 'Your dad worries about everything, Ben.', 'Bố anh lo đủ thứ chuyện, Ben ạ.'),
    L('qo', 8, 'them', "Tuesday, then. He'll make you eat three cheese rolls.", 'Vậy thứ Ba nhé. Bố sẽ bắt em ăn ba cái bánh mì phô mai.'),
    L('qo', 9, 'them', 'Working, yes. Thanks for the reminder.', 'Ừ, anh phải làm. Cảm ơn đã nhắc.'),
    L('qo', 10, 'them', 'He does. Today he worried about us.', 'Đúng thế. Hôm nay bố lo cho hai đứa mình.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3)] },
    {
      kind: 'question',
      about: id('qo', 3),
      q: 'Ben thật ra muốn nói gì?',
      options: [
        { id: 'hurt', vi: 'Anh buồn vì phải nghe chuyện qua bố, không phải từ em' },
        { id: 'love', vi: 'Anh thích được bố kể chuyện về em' },
        { id: 'dad', vi: 'Anh giận bố vì đã gọi điện' },
      ],
      answer: 'hurt',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 4)],
      options: [
        { label: 'Rủ Ben lần sau cùng lên, ăn trưa với bố', say: id('qo', 5), reply: [id('qo', 8)], right: true },
        { label: 'Bảo chỉ một ngày thôi, đằng nào anh ấy cũng bận', say: id('qo', 6), reply: [id('qo', 9)], right: false },
        { label: 'Bảo bố anh ấy lo đủ thứ chuyện', say: id('qo', 7), reply: [id('qo', 10)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'shop-cold-outing',
  title: 'Ben đang giận',
  scene: 'Hôm sau. Ben dọn bàn bếp, giọng đều đều.',
  lines: [
    L('co', 1, 'them', 'Hi. Noodles are on the stove.', 'Chào. Mì trên bếp ấy.'),
    L('co', 2, 'them', 'The shop was quiet. Four customers. A real party.', 'Tiệm vắng. Bốn khách. Vui như hội.'),
    L('co', 3, 'them', "Say hi to Westbay for me. I hear it's lovely.", 'Cho anh gửi lời chào Westbay nhé. Nghe nói trên đó đẹp lắm.'),
    L('co', 4, 'them', 'Anyway. Eat before it gets cold.', 'Thôi. Ăn đi kẻo nguội.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'shop-apology-outing',
  title: 'Xin lỗi Ben',
  scene: 'Tối. Ben ngồi ở bậc cửa tiệm, cuốn truyện tranh cũ của bố trên đùi.',
  lines: [
    L('ao', 1, 'them', "An apology? Should I call Dad? He'll want to hear this.", 'Xin lỗi à? Có nên gọi bố không? Bố sẽ muốn nghe vụ này.'),
    L('ao', 2, 'them', 'Fine. Sorry for going to the city without me.', 'Thôi được. Xin lỗi vì lên thành phố mà không có anh.'),
    L('ao', 3, 'them', 'Okay. Next Tuesday, then. You, me and Dad.', 'Được. Vậy thứ Ba tới. Em, anh và bố.'),
    L('ao', 4, 'them', "Close. I'll tell Dad you nearly said it.", 'Gần đúng. Anh sẽ kể với bố là em suýt nói được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'without me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'shop-quarrel-neglect',
  title: 'Ben có chuyện muốn nói',
  scene: 'Tối, bạn về muộn. Ben ngồi ở bàn bếp với bộ cờ bày sẵn, chưa ai đụng tới.',
  lines: [
    L('qn', 1, 'them', 'Oh, hello. Have we met? I think I know your face.', 'Ồ, chào. Mình quen nhau chưa nhỉ? Hình như anh biết mặt em.'),
    L('qn', 2, 'them', "I'm Ben. I run the shop. We got married, apparently.", 'Anh là Ben. Anh trông tiệm. Nghe đâu mình cưới nhau rồi thì phải.'),
    L('qn', 3, 'them', 'No, really, take your time. Three days is nothing.', 'Không, thật mà, cứ thong thả. Ba ngày có là gì.'),
    L('qn', 4, 'them', 'So where has my wife been?', 'Vậy dạo này vợ anh đi đâu thế?'),
    L('qn', 5, 'you', "You're right. I've hardly been home. Tonight is yours.", 'Anh nói đúng. Dạo này em gần như chẳng ở nhà. Tối nay là của anh.'),
    L('qn', 6, 'you', 'Take my time? Thanks, I will.', 'Cứ thong thả á? Cảm ơn, em sẽ thong thả.'),
    L('qn', 7, 'you', "I was busy. You're always busy too.", 'Em bận. Anh cũng lúc nào chẳng bận.'),
    L('qn', 8, 'them', 'Tonight is mine? Then I pick the game. And I win.', 'Tối nay là của anh? Vậy anh chọn trò chơi. Và anh thắng.'),
    L('qn', 9, 'them', 'That was a joke. A bad one, clearly.', 'Đó là câu đùa. Rõ ràng là câu dở.'),
    L('qn', 10, 'them', 'Busy, sure. But I always find time for you.', 'Ừ, bận. Nhưng anh lúc nào cũng tìm ra thời gian cho em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3)] },
    {
      kind: 'question',
      about: id('qn', 3),
      q: 'Ben thật ra muốn nói gì?',
      options: [
        { id: 'missed', vi: 'Ba ngày nay em bỏ mặc anh, anh buồn' },
        { id: 'fine', vi: 'Em cứ thong thả, anh không sao cả' },
        { id: 'thirteen', vi: 'Mười ba ngày rồi em chưa về nhà' },
      ],
      answer: 'missed',
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 4)],
      options: [
        { label: 'Nhận là dạo này ít ở nhà, dành tối nay cho Ben', say: id('qn', 5), reply: [id('qn', 8)], right: true },
        { label: 'Cảm ơn vì được cứ thong thả', say: id('qn', 6), reply: [id('qn', 9)], right: false },
        { label: 'Bảo ai cũng bận', say: id('qn', 7), reply: [id('qn', 10)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'shop-cold-neglect',
  title: 'Ben đang giận',
  scene: 'Hôm sau. Ben đứng cạnh bậu cửa sổ, cầm một chậu cây đã héo.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hey. No jokes today, sorry.', 'Ồ. Chào em. Hôm nay không có chuyện đùa đâu, xin lỗi.'),
    L('cn', 2, 'them', 'I watered the plant. It died anyway.', 'Anh tưới cây rồi. Nó vẫn chết.'),
    L('cn', 3, 'them', 'At least it waited for me every night.', 'Ít ra tối nào nó cũng đợi anh.'),
    L('cn', 4, 'them', 'Anyway. Do you want some toast?', 'Thôi. Em ăn bánh mì nướng không?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'shop-apology-neglect',
  title: 'Xin lỗi Ben',
  scene: 'Tiệm đóng cửa. Ben ngồi một mình sau quầy, đèn chỉ bật một bóng.',
  lines: [
    L('an', 1, 'them', 'Oh, a sorry. Do I know you? Kidding. Go on.', 'Ồ, lời xin lỗi. Anh có quen em không nhỉ? Đùa đấy. Nói đi.'),
    L('an', 2, 'them', "You're sorry for leaving me home alone three nights running.", 'Em xin lỗi vì để anh ở nhà một mình ba tối liền.'),
    L('an', 3, 'them', "Accepted. Now sit. The comics won't read themselves.", 'Anh nhận. Giờ ngồi đi. Truyện tranh đâu tự đọc được.'),
    L('an', 4, 'them', 'Two out of ten. Still my best score this week.', 'Hai trên mười. Vẫn là điểm cao nhất tuần này của anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'three nights running', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Ben jokes with a thorn: what he says he loves is what hurts him, to be told last. The careless answer is the words at face value.
const quarrelHome: DramaScene = {
  id: 'shop-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Ben vào nhà. Ben huýt sáo một tiếng, nhìn quanh như đi tham quan, nhưng không bước thêm.',
  lines: [
    { ...L('qh', 1, 'them', 'Wow. A house tour. And I thought we were getting ice cream.', 'Chà. Tham quan nhà cơ à. Vậy mà anh tưởng mình đi ăn kem.'), mood: 'confused' },
    L('qh', 2, 'them', 'No, I love it. Being led into houses is my favourite hobby.', 'Không, anh thích lắm. Bị dắt vào nhà là thú vui số một của anh.'),
    { ...L('qh', 3, 'them', "And nobody tells Ben. That's the best bit. Ben always finds out last.", 'Mà chẳng ai báo Ben. Phần hay nhất đấy. Ben lúc nào cũng biết sau cùng.'), mood: 'hurt' },
    L('qh', 4, 'them', 'So what did I win?', 'Vậy anh trúng giải gì đây?'),
    L('qh', 5, 'you', "Nothing. I should've told you first, and asked if you wanted to come.", 'Chẳng có giải gì. Lẽ ra em phải báo anh trước, rồi hỏi anh có muốn tới không.'),
    L('qh', 6, 'you', 'A free dinner! Are you surprised?', 'Một bữa tối miễn phí! Bất ngờ không?'),
    L('qh', 7, 'you', "You joke about everything. You can't be upset.", 'Chuyện gì anh cũng đùa. Làm sao mà anh buồn được.'),
    { ...L('qh', 8, 'them', "Huh. I haven't got a joke for that. Okay, I'll stay.", 'Ồ. Câu đó thì anh không có gì để đùa. Được, anh ở lại.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', "Free? Nothing's free. I run a shop.", 'Miễn phí á? Chẳng có gì miễn phí cả. Anh bán hàng mà.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "I joke because I'm upset. You should know that by now. Bye.", 'Anh đùa là vì anh buồn. Giờ này em phải biết rồi chứ. Anh về.'), mood: 'hurt' },
    { ...L('qh', 11, 'them', 'Okay, no joke. You made me nervous. Why not just tell me?', 'Thôi, không đùa nữa. Em làm anh lo đấy. Sao không nói với anh một câu?'), mood: 'nervous' },
    L('qh', 12, 'you', "I was afraid you'd say no. That wasn't fair. I'm sorry, Ben.", 'Em sợ anh từ chối. Vậy là không phải với anh. Em xin lỗi, Ben.'),
    L('qh', 13, 'you', 'Because your face is so funny right now.', 'Vì mặt anh lúc này buồn cười quá.'),
    { ...L('qh', 14, 'them', "I'd probably say yes, you know. Ask me, and find out.", 'Chắc là anh sẽ đồng ý đấy. Cứ hỏi đi rồi biết.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "Good one. I'll take my funny face home, then.", 'Câu đó hay đấy. Vậy anh mang cái mặt buồn cười này về nhà.'), mood: 'hurt' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Ben thật sự muốn nói gì?', options: [{ id: 'fun', vi: 'Ben thấy vui vì được làm cho bất ngờ' }, { id: 'told', vi: 'Ben buồn vì không được báo trước' }, { id: 'ice', vi: 'Ben chỉ muốn đi ăn kem' }], answer: 'told', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Khoe bữa tối miễn phí để làm Ben bất ngờ', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nhận là phải báo Ben trước và hỏi Ben có muốn tới không', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Bảo Ben hay đùa thì làm sao mà buồn', say: id('qh', 7), reply: [id('qh', 10)], right: false },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Trêu mặt Ben lúc này buồn cười quá', say: id('qh', 13), reply: [id('qh', 15)], right: false },
        { label: 'Nói thật là bạn sợ Ben từ chối, và xin lỗi', say: id('qh', 12), reply: [id('qh', 14)], right: true },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'shop-cold-home',
  title: 'Ben còn giận',
  scene: 'Hôm sau ở tiệm, Ben chào bạn như chào khách lạ, cười hơi tươi quá.',
  lines: [
    { ...L('ch', 1, 'them', 'Welcome to the shop. How can I help you today?', 'Chào mừng quý khách. Hôm nay quý khách cần gì ạ?'), mood: 'neutral' },
    L('ch', 2, 'them', "Ice cream's half price. We never did get any.", 'Kem đang giảm nửa giá. Hôm đó rốt cuộc mình có ăn đâu.'),
    L('ch', 3, 'them', "New rule. You tell me where we're going before I leave the shop.", 'Quy định mới. Em nói đi đâu rồi anh mới ra khỏi tiệm.'),
    L('ch', 4, 'them', 'Do you need a bag? No? Have a nice day.', 'Quý khách cần túi không? Không à? Chúc một ngày tốt lành.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'shop-apology-home',
  title: 'Xin lỗi Ben',
  scene: 'Ben lật tấm biển ở cửa tiệm sang chữ "Đóng cửa", rồi ngồi lên thùng mì.',
  lines: [
    { ...L('ah', 1, 'them', "The jokes are closed today. Tell me what you're sorry for.", 'Hôm nay anh ngừng bán chuyện đùa. Em nói xem em xin lỗi vì cái gì.'), mood: 'serious' },
    L('ah', 2, 'them', 'You told me last, when we were already inside.', 'Em báo anh sau cùng, lúc hai đứa đã vào trong nhà rồi.'),
    { ...L('ah', 3, 'them', 'Forgiven. Full price, no discount. Ice cream, now.', 'Tha rồi. Đúng giá, không bớt. Giờ đi ăn kem.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', 'Seven out of ten. Tell me first next time, and you get ten.', 'Bảy trên mười. Lần sau báo anh trước đi, rồi em được mười.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'told me last', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'shop-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Ben bận ở cửa sau tiệm, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hi. Can't talk. The delivery van is here.", 'Chào. Anh không nói chuyện được. Xe giao hàng tới rồi.'),
    L('c1', 2, 'them', 'Later, maybe. If the boxes let me go.', 'Để sau nhé. Nếu đống thùng chịu tha cho anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Ben không nói chuyện được?', options: [{ id: 'van', vi: 'Xe giao hàng vừa tới' }, { id: 'customer', vi: 'Có khách đang chờ' }, { id: 'phone', vi: 'Bố đang gọi điện' }], answer: 'van', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'shop-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Ben đứng trên thang ở cửa tiệm, không nhìn xuống.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. The bell's stuck again. Of course.", 'Ồ, em à. Cái chuông lại kẹt nữa. Dĩ nhiên rồi.'),
    L('c2', 2, 'them', "I'm counting stock all night. Don't wait up.", 'Anh kiểm hàng cả tối. Đừng thức đợi anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Cái gì lại hỏng?', options: [{ id: 'bell', vi: 'Cái chuông cửa' }, { id: 'van', vi: 'Cái xe giao hàng' }, { id: 'kettle', vi: 'Cái ấm điện' }], answer: 'bell', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'shop-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Ben dựa vào quầy, lật cuốn lịch quảng cáo của hãng pin.',
  lines: [
    L('bt', 1, 'them', 'Dad asked what I want for my birthday. I said a better joke.', 'Bố hỏi sinh nhật anh muốn quà gì. Anh bảo một câu đùa hay hơn.'),
    L('bt', 2, 'them', "It's the sixteenth of June, in case you're wondering. No pressure.", 'Là ngày mười sáu tháng Sáu, phòng khi em thắc mắc. Không áp lực gì đâu.'),
    L('bt', 3, 'them', "Spicy noodles and a board game. I'm a simple man.", 'Mì cay với một bộ cờ bàn. Anh là người đơn giản mà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Ben',
          line: id('bt', 2),
          answer: '06-16',
          options: [
            { value: '06-16', label: '16 tháng 6' },
            { value: '06-06', label: '6 tháng 6' },
            { value: '07-16', label: '16 tháng 7' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'shop-birthday-day',
  title: 'Sinh nhật Ben',
  scene: 'Ngày mười sáu tháng Sáu. Bạn ôm một thùng mì cay vào tiệm.',
  lines: [
    L('bd', 1, 'them', 'A whole box of noodles? Oh no. Now I have to share.', 'Nguyên thùng mì á? Ôi không. Giờ anh phải chia cho em rồi.'),
    L('bd', 2, 'them', 'And extra spicy. You really do listen to me.', 'Lại siêu cay nữa. Em đúng là có nghe anh nói.'),
    L('bd', 3, 'them', "Best birthday in thirty years. And I'm not joking this time.", 'Sinh nhật tuyệt nhất trong ba mươi năm. Lần này anh không đùa đâu.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    {
      kind: 'question',
      about: id('bd', 1),
      q: 'Ben kêu "giờ anh phải chia" là có ý gì?',
      options: [
        { id: 'happy', vi: 'Đùa thôi, anh rất vui với món quà' },
        { id: 'upset', vi: 'Anh không muốn chia mì cho ai' },
        { id: 'many', vi: 'Anh chê thùng mì nhiều quá' },
      ],
      answer: 'happy',
      hit: 'birthday-q',
    },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'shop-separation',
  title: 'Ben muốn nói chuyện nghiêm túc',
  scene: 'Tối, Ben ngồi đối diện bạn ở bàn bếp. Hôm nay anh không đùa câu nào.',
  lines: [
    L('sp', 1, 'them', "No joke tonight. I couldn't think of one.", 'Tối nay không có câu đùa nào. Anh nghĩ không ra.'),
    L('sp', 2, 'them', "I'll stay at Dad's for a while. I'll take the first bus down.", 'Anh sẽ ở nhà bố một thời gian. Sáng nào anh cũng đi chuyến xe đầu tiên xuống.'),
    L('sp', 3, 'them', 'The shop stays open. I just need some time to think.', 'Tiệm vẫn mở cửa. Anh chỉ cần chút thời gian để nghĩ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Ben sẽ ở đâu?', options: [{ id: 'dad', vi: 'Nhà bố ở Westbay' }, { id: 'shop', vi: 'Căn phòng trên lầu tiệm' }, { id: 'grace', vi: 'Nhà bà Grace' }], answer: 'dad', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'shop-mediation',
  title: 'Bố Frank ngồi ở giữa',
  scene: 'Sạp truyện tranh của bố Frank trên phố Chợ, Westbay. Ông pha ba cốc trà, Ben ngồi trên một thùng truyện.',
  third: 'frank',
  lines: [
    L('md', 1, 'third', 'Sit down, both of you. And nobody touches the comics.', 'Ngồi xuống, cả hai đứa. Và không ai được sờ vào truyện.'),
    L('md', 2, 'third', "Ben makes jokes when he's hurt. He always has.", 'Ben hễ buồn là lại pha trò. Từ bé đã thế.'),
    L('md', 3, 'third', 'So listen under the joke, not to it.', 'Nên con hãy nghe cái nằm dưới câu đùa, đừng nghe câu đùa.'),
    L('md', 4, 'them', 'I just want to hear things from you first. Not last.', 'Anh chỉ muốn được nghe chuyện từ em trước tiên. Không phải sau cùng.'),
    L('md', 5, 'them', 'Dad kept things from me for years. I hated it.', 'Bố giấu anh bao nhiêu chuyện suốt mấy năm. Anh ghét điều đó.'),
    L('md', 6, 'third', 'Fair. I earned that one. Now drink your tea.', 'Công bằng. Câu đó bố đáng bị nói. Giờ uống trà đi.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Bố Frank', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Ben', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Ben cần điều gì?', options: [{ id: 'first', vi: 'Được nghe chuyện từ em trước tiên' }, { id: 'laugh', vi: 'Em cười nhiều hơn với câu đùa của anh' }, { id: 'shop', vi: 'Em phụ anh trông tiệm' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `shop-consider-${n}`,
  title: (['Ngày cân nhắc 1', 'Ngày cân nhắc 2', 'Ngày cân nhắc 3'] as const)[n - 1],
  scene: setting,
  lines: [
    L(`cs${n}`, 1, 'them', a[0], a[1]),
    L(`cs${n}`, 2, 'them', ask[0], ask[1]),
    L(`cs${n}`, 3, 'you', stayWord[0], stayWord[1]),
    L(`cs${n}`, 4, 'you', goWord[0], goWord[1]),
    L(`cs${n}`, 5, 'them', stay[0], stay[1]),
    L(`cs${n}`, 6, 'them', go[0], go[1]),
  ],
  blocks: [
    { kind: 'say', lines: [id(`cs${n}`, 1)] },
    {
      kind: 'intent',
      ask: [id(`cs${n}`, 2)],
      options: [
        { label: 'Rút đơn, thử lại với nhau', say: id(`cs${n}`, 3), reply: [id(`cs${n}`, 5)], right: true },
        { label: 'Để mọi chuyện đi tiếp', say: id(`cs${n}`, 4), reply: [id(`cs${n}`, 6)], right: false },
      ],
      hit: 'consider-go',
    },
  ],
});

const consider1 = consider(
  1,
  'Ngày đầu sau khi nộp đơn. Ben vẫn mở tiệm như thường, cái chuông cửa vẫn kẹt.',
  ['I sold a kettle today. It worked first time. Unlike us.', 'Hôm nay anh bán được một cái ấm. Bật lên chạy luôn. Không như mình.'],
  ['So what now? Do we just stop?', 'Vậy giờ sao? Mình cứ thế dừng lại à?'],
  ["No. Let's take the papers back and try again.", 'Không. Mình rút lại giấy tờ rồi thử lại đi anh.'],
  ['Maybe stopping is the kind thing now.', 'Có lẽ giờ dừng lại mới là tử tế.'],
  ['Okay. Slowly, though. Like a shy kettle.', 'Được. Nhưng từ từ thôi. Như cái ấm nhút nhát ấy.'],
  ["Maybe. I don't have a joke for that one.", 'Có lẽ. Câu này anh không có chuyện đùa nào.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Ben ngồi sau quầy, lật cuốn truyện tranh cũ của bố.',
  ['Dad rang twice. He wants to know if he can stop worrying.', 'Bố gọi hai lần. Bố muốn biết bố đã thôi lo được chưa.'],
  ['What do I tell him on Tuesday?', 'Thứ Ba anh nói gì với bố đây?'],
  ["Tell him we're trying again. Both of us.", 'Anh bảo bố là mình đang thử lại. Cả hai đứa.'],
  ["Tell him the truth. We're done.", 'Anh cứ nói thật với bố. Mình hết rồi.'],
  ["He'll cry into his tea. Happy tears, I mean.", 'Bố sẽ khóc vào cốc trà mất. Khóc vì mừng ấy.'],
  ["I'll tell him. He'll still want to see you.", 'Anh sẽ nói. Bố vẫn sẽ muốn gặp em.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Ben đang lật tấm biển ngoài cửa sang chữ ĐÓNG CỬA.',
  ["Tomorrow it's official. Even I can't make that funny.", 'Mai là chính thức. Đến anh cũng không làm nó buồn cười nổi.'],
  ['Is there anything left to say?', 'Còn điều gì để nói không em?'],
  ["Don't let it happen. I want to stay, Ben.", 'Đừng để nó xảy ra. Em muốn ở lại, Ben.'],
  ['Let it happen. We gave it everything.', 'Cứ để nó xảy ra. Mình đã cố hết sức rồi.'],
  ["Then I'll flip the sign back. We're open.", 'Vậy anh lật tấm biển lại. Mình vẫn mở cửa.'],
  ['We did. Look after yourself, okay?', 'Ừ, mình đã cố. Em giữ gìn sức khỏe nhé?'],
);

const parting: DramaScene = {
  id: 'shop-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Ben đứng lần cuối bên quầy tính tiền của tiệm.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, the chocolate's still free for you.", 'Dù thế nào, sô-cô-la vẫn miễn phí cho em.'),
    L('pt', 2, 'them', 'Batteries, though. Full price. I have to draw the line somewhere.', 'Còn pin thì đúng giá. Anh cũng phải có giới hạn chứ.'),
    L('pt', 3, 'you', 'Thank you, Ben. For every terrible joke.', 'Cảm ơn anh, Ben. Vì mọi câu đùa dở tệ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Ben hứa điều gì?', options: [{ id: 'choc', vi: 'Sô-cô-la vẫn miễn phí cho em' }, { id: 'batt', vi: 'Pin miễn phí cho em' }, { id: 'noodle', vi: 'Để dành mì cay cho em' }], answer: 'choc', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'shop-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối mưa. Bạn ghé tiệm lúc sắp đóng cửa; Ben đang lau quầy tính tiền.',
  lines: [
    L('rc', 1, 'them', "We're closed. Well, nearly. Come in out of the rain.", 'Tiệm đóng cửa rồi. À, sắp thôi. Vào đi kẻo mưa.'),
    L('rc', 2, 'them', 'I found a candle under the counter. You know what it was for.', 'Anh tìm thấy một cây nến dưới quầy. Em biết nó dùng vào dịp gì mà.'),
    L('rc', 3, 'them', 'Finest restaurant in town, I said. You laughed anyway.', 'Anh bảo đây là nhà hàng sang nhất thị trấn. Thế mà em vẫn cười.'),
    L('rc', 4, 'them', "I'd like to cook for you again. Badly, of course.", 'Anh muốn nấu cho em ăn lần nữa. Dở tệ, dĩ nhiên rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3), id('rc', 4)] },
    {
      kind: 'question',
      about: id('rc', 3),
      q: 'Ben đang nhắc lại chuyện gì?',
      options: [
        { id: 'counter', vi: 'Buổi hẹn đầu tiên bên quầy tính tiền' },
        { id: 'fish', vi: 'Lần câu được con cá bé tí' },
        { id: 'cinema', vi: 'Lần lén mang sô-cô-la vào rạp phim' },
      ],
      answer: 'counter',
      hit: 'reconcile-q',
    },
  ],
};

export const PACK: DramaPack = {
  who: 'shop',
  mediator: 'frank',
  birthdayDate: '06-16',
  promises: [promise1, promise2],
  kept: [kept1, kept2],
  arcs: {
    missed: { quarrel: quarrelMissed, cold: coldMissed, apology: apologyMissed },
    gift: { quarrel: quarrelGift, cold: coldGift, apology: apologyGift },
    outing: { quarrel: quarrelOuting, cold: coldOuting, apology: apologyOuting },
    neglect: { quarrel: quarrelNeglect, cold: coldNeglect, apology: apologyNeglect },
  },
  home: { quarrel: quarrelHome, cold: coldHome, apology: apologyHome },
  birthday: { tell: birthdayTell, day: birthdayDay },
  cool: [cool1, cool2],
  separation,
  mediation,
  consider: [consider1, consider2, consider3],
  parting,
  ex: {
    greet: {
      you: [L('ex', 1, 'them', 'Oh. Hi. Bags are still free.', 'Ồ. Chào. Túi vẫn miễn phí.'), L('ex', 2, 'them', 'Batteries are by the checkout. As always.', 'Pin vẫn ở cạnh quầy tính tiền. Như mọi khi.')],
      them: [L('ex', 3, 'them', "Hey. Dad asked about you again. I said you're well.", 'Chào em. Bố lại hỏi thăm em. Anh bảo là em vẫn khỏe.'), L('ex', 4, 'them', "I'm alright. The jokes are still terrible.", 'Anh ổn. Mấy câu đùa vẫn dở như cũ.')],
      kind: [L('ex', 5, 'them', "Hey, my best audience! The chocolate's still on me.", 'Ê, khán giả ruột của anh! Sô-cô-la vẫn là anh mời nhé.'), L('ex', 6, 'them', "I've got a new joke. You're the only one who'll laugh.", 'Anh có câu đùa mới. Chỉ có em là chịu cười thôi.')],
    },
    reconcile,
  },
};
