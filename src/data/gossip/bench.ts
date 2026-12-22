// Gossip overheard from a bench ("Ngồi xuống nghe", docs/town.md §19; docs/marriage-plan.md §5 "Ai biết, theo đường
// nào", road 3): two neighbours talk about the learner's own story while the learner sits nearby. The code picks the
// scene by the story's kind and the two speakers (core/town/gossip.ts gossipScene), so every line suits ANY two
// residents: nobody names themselves or their job. {name} = the partner or ex (gender unknown: never he / she),
// {other} = the third person (gift / outing only), {mate} = the learner's role word (boyfriend, wife, ex-husband…).
// Kind, curious, warm; nobody takes a side harshly; jealousy only from ordinary closeness (§12). Browser voice only.
// A wrong option is what a careless ear would hear.

import type { GossipScene } from '../../core/town/gossip';

export const GOSSIP_SCENES: readonly GossipScene[] = [
  // ───────── together: {name} said yes ─────────
  {
    kind: 'together',
    level: 1,
    title: '{name} nhận lời rồi',
    lines: [
      { by: 0, text: 'Did you hear? {name} has a {mate} now.', vi: 'Nghe chưa? {name} có {mate} rồi đấy.' },
      { by: 1, text: 'Really? Since when?', vi: 'Thật à? Từ bao giờ thế?' },
      { by: 0, text: 'Only just. And {name} said yes straight away.', vi: 'Mới đây thôi. Mà {name} nhận lời ngay luôn.' },
      { by: 1, text: "Good for them. I'll bring them a cake.", vi: 'Mừng cho họ. Để tôi mang bánh sang cho hai người.' },
      { by: 0, text: 'Make it a big one. They both deserve it.', vi: 'Làm cái to vào. Cả hai đều xứng đáng.' },
    ],
    gist: {
      q: 'Hai người hàng xóm đang nói về chuyện gì?',
      options: ['{name} vừa có {mate}', '{name} vừa chia tay', '{name} chưa trả lời ai cả'],
      answer: 0,
    },
    detail: {
      q: 'Người thứ hai định mang bánh sang cho ai?',
      options: ['Cho riêng {name}', 'Cho cả hai người', 'Cho chính mình'],
      answer: 1,
    },
  },
  {
    kind: 'together',
    level: 2,
    title: 'Chính thức thành một đôi',
    lines: [
      { by: 1, text: "So it's official. {name} isn't single any more.", vi: 'Vậy là chính thức rồi. {name} không còn độc thân nữa.' },
      { by: 0, text: 'I know. I saw them walking together, all smiles.', vi: 'Biết rồi. Tôi thấy hai người đi cùng nhau, cười suốt.' },
      { by: 1, text: "I can't believe it took this long.", vi: 'Không tin nổi là lâu thế mới thành.' },
      { by: 0, text: "Some things can't be hurried. Look how happy {name} is now.", vi: 'Có những chuyện không vội được. Nhìn {name} giờ vui thế kia.' },
      { by: 1, text: "True. Let's leave them be and just smile.", vi: 'Đúng. Cứ để họ yên, mình chỉ mỉm cười thôi.' },
    ],
    gist: {
      q: 'Hai người nói gì về {name}?',
      options: ['{name} vẫn còn độc thân', '{name} giờ đã có đôi và rất vui', '{name} buồn vì phải chờ quá lâu'],
      answer: 1,
    },
    detail: {
      q: 'Theo người thứ hai, có những chuyện thế nào?',
      options: ['Phải làm thật nhanh', 'Không ai tin được', 'Không vội được'],
      answer: 2,
    },
  },

  // ───────── again: back together ─────────
  {
    kind: 'again',
    level: 1,
    title: 'Lại về với nhau',
    lines: [
      { by: 0, text: 'Guess what. {name} is back with that {mate} again.', vi: 'Biết gì chưa? {name} lại quay về với {mate} đó rồi.' },
      { by: 1, text: 'Back together? I thought they broke up for good.', vi: 'Về lại với nhau á? Tưởng chia tay hẳn rồi chứ.' },
      { by: 0, text: 'So did I. But they talked it through.', vi: 'Tôi cũng tưởng thế. Nhưng hai người đã nói chuyện với nhau cho ra nhẽ.' },
      { by: 1, text: 'Well, second chances are a good thing.', vi: 'Ừ thì, cơ hội thứ hai là chuyện tốt.' },
      { by: 0, text: "That's what I said. Let's not make a fuss.", vi: 'Tôi cũng nói thế. Mình đừng làm ầm lên nhé.' },
    ],
    gist: {
      q: 'Chuyện gì đã xảy ra với {name}?',
      options: ['{name} và người cũ đã quay lại với nhau', '{name} và người cũ đã chia tay hẳn', '{name} vừa quen một người mới'],
      answer: 0,
    },
    detail: {
      q: 'Người thứ hai nghĩ gì?',
      options: ['Lần thứ hai sẽ lại hỏng', 'Cơ hội thứ hai là chuyện tốt', 'Không nên cho cơ hội thứ hai'],
      answer: 1,
    },
  },
  {
    kind: 'again',
    level: 2,
    title: '{name} cười lại rồi',
    lines: [
      { by: 1, text: "I saw {name} smiling again. It's been a while.", vi: 'Tôi thấy {name} cười lại rồi. Lâu lắm mới thấy.' },
      { by: 0, text: "That's because they're back. The two of them, I mean.", vi: 'Vì họ quay lại rồi. Ý tôi là hai người ấy.' },
      { by: 1, text: "Back together? Oh, I'm glad. That was a hard time.", vi: 'Quay lại với nhau à? Ôi, mừng quá. Dạo đó khổ thật.' },
      { by: 0, text: 'It was. But people can change, and they both tried.', vi: 'Đúng thế. Nhưng người ta có thể thay đổi, và cả hai đã cố gắng.' },
      { by: 1, text: "Then let's wish them luck and keep our noses out.", vi: 'Vậy mình chúc họ may mắn, và đừng xía vào.' },
    ],
    gist: {
      q: 'Hai người đang nói về chuyện gì?',
      options: ['{name} vẫn đang buồn', '{name} vừa chuyển đi', '{name} và người cũ đã quay lại'],
      answer: 2,
    },
    detail: {
      q: 'Theo người thứ hai, vì sao lần này ổn?',
      options: ['Cả hai đã cố gắng', 'Chỉ một người cố gắng', 'Không ai cố gắng cả'],
      answer: 0,
    },
  },

  // ───────── wedding ─────────
  {
    kind: 'wedding',
    level: 1,
    title: 'Đám cưới của {name}',
    lines: [
      { by: 0, text: 'What a wedding! The whole town was on the plaza.', vi: 'Đám cưới vui ghê! Cả thị trấn ra quảng trường.' },
      { by: 1, text: 'I cried a little when {name} said I do.', vi: 'Tôi khóc một chút lúc {name} nói đồng ý.' },
      { by: 0, text: 'Only a little? I cried the whole time.', vi: 'Một chút thôi à? Tôi khóc suốt buổi.' },
      { by: 1, text: '{name} has a {mate} now. A real family.', vi: '{name} có {mate} rồi. Một gia đình thật sự.' },
      { by: 0, text: "Let's take them a gift this week.", vi: 'Tuần này mình mang quà sang cho họ đi.' },
    ],
    gist: {
      q: 'Hai người đang nói về chuyện gì?',
      options: ['Lễ đính hôn của {name}', 'Đám cưới của {name}', 'Sinh nhật của {name}'],
      answer: 1,
    },
    detail: {
      q: 'Người thứ nhất đã khóc bao lâu?',
      options: ['Một chút', 'Không khóc', 'Suốt buổi'],
      answer: 2,
    },
  },
  {
    kind: 'wedding',
    level: 2,
    title: 'Lời thề ở quảng trường',
    lines: [
      { by: 1, text: 'Were you on the plaza for the wedding?', vi: 'Hôm đám cưới có ra quảng trường không?' },
      { by: 0, text: "Of course. I wouldn't miss {name}'s wedding for anything.", vi: 'Tất nhiên. Đám cưới của {name} thì tôi không bỏ lỡ được.' },
      { by: 1, text: "I was at the back. I couldn't hear the vows.", vi: 'Tôi đứng tít đằng sau. Không nghe được lời thề.' },
      { by: 0, text: 'I could. Short and sweet, and nobody forgot a line.', vi: 'Tôi thì nghe được. Ngắn gọn, ngọt ngào, không ai quên câu nào.' },
      { by: 1, text: 'And now {name} has a {mate}. Who saw that coming?', vi: 'Giờ {name} đã có {mate}. Ai mà ngờ được nhỉ?' },
      { by: 0, text: 'I did. I saw it coming from the start.', vi: 'Tôi đấy. Tôi thấy trước từ đầu rồi.' },
    ],
    gist: {
      q: 'Hai người đang nói về chuyện gì?',
      options: ['Đám cưới của {name} trên quảng trường', 'Một bữa tiệc ở quán cà phê', 'Một buổi học ở trường'],
      answer: 0,
    },
    detail: {
      q: 'Người thứ nhất có nghe được lời thề không?',
      options: ['Có, vì đứng ở phía trước', 'Không, vì đứng ở phía sau', 'Có, nghe rõ từng chữ'],
      answer: 1,
    },
  },

  // ───────── remarried ─────────
  {
    kind: 'remarried',
    level: 1,
    title: '{name} cưới lại',
    lines: [
      { by: 0, text: 'Did you hear? {name} got married again.', vi: 'Nghe chưa? {name} lại cưới rồi.' },
      { by: 1, text: 'Again? To someone new?', vi: 'Lại cưới? Với người mới à?' },
      { by: 0, text: 'No, the same person. Divorced, and then back again.', vi: 'Không, vẫn người đó. Ly dị rồi lại về với nhau.' },
      { by: 1, text: 'Well, some people need a second try.', vi: 'Ừ thì, có người cần thử lần thứ hai.' },
      { by: 0, text: "This time, I think it'll last.", vi: 'Lần này, tôi nghĩ sẽ bền.' },
    ],
    gist: {
      q: '{name} đã cưới ai?',
      options: ['Một người mới', 'Đúng người cũ', 'Chưa cưới ai, lại ly dị'],
      answer: 1,
    },
    detail: {
      q: 'Người thứ nhất nghĩ gì về lần này?',
      options: ['Sẽ bền', 'Sẽ không bền', 'Chưa biết được'],
      answer: 0,
    },
  },
  {
    kind: 'remarried',
    level: 2,
    title: 'Lần thứ hai nói đồng ý',
    lines: [
      { by: 1, text: 'So {name} said I do a second time.', vi: 'Vậy là {name} nói đồng ý lần thứ hai.' },
      { by: 0, text: 'To the same {mate} as before. Can you believe it?', vi: 'Với đúng {mate} lần trước. Tin nổi không?' },
      { by: 1, text: 'I can. They never really stopped caring.', vi: 'Tin chứ. Hai người chưa bao giờ thật sự hết quan tâm nhau.' },
      { by: 0, text: "True. Divorce papers can't change that.", vi: 'Đúng thế. Giấy ly dị không thay đổi được điều đó.' },
      { by: 1, text: "Let's not mention the first time, all right?", vi: 'Đừng nhắc chuyện lần đầu nhé, được không?' },
      { by: 0, text: 'Not a word. Just congratulations.', vi: 'Không một lời. Chỉ chúc mừng thôi.' },
    ],
    gist: {
      q: 'Hai người đang nói về chuyện gì?',
      options: ['{name} vừa nộp đơn ly dị', '{name} cưới lần đầu', '{name} cưới lại người cũ'],
      answer: 2,
    },
    detail: {
      q: 'Người thứ nhất có tin được không?',
      options: ['Có, vì họ chưa hết quan tâm nhau', 'Không, vì họ đã hết quan tâm nhau', 'Không, vì chuyện quá bất ngờ'],
      answer: 0,
    },
  },

  // ───────── gift: a present to {other} ─────────
  {
    kind: 'gift',
    level: 1,
    title: 'Món quà cho {other}',
    lines: [
      { by: 0, text: "I saw {name}'s {mate} giving {other} a present.", vi: 'Tôi thấy {mate} của {name} tặng quà cho {other}.' },
      { by: 1, text: 'A present? What kind?', vi: 'Quà à? Quà gì thế?' },
      { by: 0, text: 'Something small, all wrapped up. Very sweet.', vi: 'Cái gì đó nho nhỏ, gói cẩn thận. Dễ thương lắm.' },
      { by: 1, text: 'Does {name} know about it?', vi: '{name} có biết không?' },
      { by: 0, text: "Not yet. It's only a present, though.", vi: 'Chưa. Mà chỉ là món quà thôi mà.' },
      { by: 1, text: 'I know. But {name} might not see it that way.', vi: 'Biết vậy. Nhưng {name} chưa chắc nghĩ thế.' },
    ],
    gist: {
      q: 'Ai tặng quà cho ai?',
      options: ['{other} tặng quà cho {name}', '{name} tặng quà cho {other}', '{mate} của {name} tặng quà cho {other}'],
      answer: 2,
    },
    detail: {
      q: '{name} đã biết chuyện chưa?',
      options: ['Chưa biết', 'Biết rồi', 'Chính {name} kể ra'],
      answer: 0,
    },
  },
  {
    kind: 'gift',
    level: 2,
    title: 'Chỉ là món quà thôi mà',
    lines: [
      { by: 1, text: "A gift for {other}, from {name}'s {mate}? Are you sure?", vi: 'Một món quà cho {other}, từ {mate} của {name}? Chắc không?' },
      { by: 0, text: "Quite sure. Everyone's talking about it.", vi: 'Chắc chắn. Ai cũng đang nói chuyện đó.' },
      { by: 1, text: "Friends give each other gifts. It doesn't mean anything.", vi: 'Bạn bè tặng quà nhau thôi. Chẳng có ý gì đâu.' },
      { by: 0, text: "I didn't say it did. I just wonder how {name} feels.", vi: 'Tôi có nói gì đâu. Chỉ tò mò không biết {name} thấy sao.' },
      { by: 1, text: "A little jealous, maybe. That's all.", vi: 'Chắc hơi ghen một chút. Thế thôi.' },
      { by: 0, text: 'Then a kind word should fix it.', vi: 'Vậy nói một câu dịu dàng là ổn thôi.' },
    ],
    gist: {
      q: 'Hai người nghĩ {name} sẽ thấy thế nào?',
      options: ['Giận vì không được tặng quà', 'Hơi ghen một chút', 'Không quan tâm chút nào'],
      answer: 1,
    },
    detail: {
      q: 'Người thứ nhất nghĩ món quà có ý gì?',
      options: ['Có ý đặc biệt', 'Là quà xin lỗi', 'Chẳng có ý gì cả'],
      answer: 2,
    },
  },

  // ───────── outing: up to Westbay with {other} ─────────
  {
    kind: 'outing',
    level: 1,
    title: 'Chuyến xe lên Westbay',
    lines: [
      { by: 0, text: 'Guess who took the number nine up to Westbay.', vi: 'Đoán xem ai đi xe số 9 lên Westbay.' },
      { by: 1, text: 'Who? {name}?', vi: 'Ai? {name} à?' },
      { by: 0, text: "No, {name}'s {mate}. And {other} went too.", vi: 'Không, {mate} của {name}. Mà {other} cũng đi cùng.' },
      { by: 1, text: 'Just the two of them? Not with {name}?', vi: 'Chỉ hai người họ thôi à? Không có {name}?' },
      { by: 0, text: 'Not with {name}. Just a day out, I expect.', vi: 'Không có {name}. Chắc chỉ đi chơi một ngày thôi.' },
      { by: 1, text: "Well, I'd want to know, if I were {name}.", vi: 'Ừ, nếu tôi là {name} thì tôi cũng muốn biết.' },
    ],
    gist: {
      q: 'Ai đã lên Westbay?',
      options: ['{name} và {other}', '{mate} của {name} và {other}', 'Một mình {other}'],
      answer: 1,
    },
    detail: {
      q: 'Họ đi xe buýt số mấy?',
      options: ['Số 9', 'Số 19', 'Số 5'],
      answer: 0,
    },
  },
  {
    kind: 'outing',
    level: 2,
    title: 'Hai người lên thành phố',
    lines: [
      { by: 1, text: 'Someone at the bus stop said {other} went up to Westbay.', vi: 'Có người ở bến xe bảo {other} lên Westbay rồi.' },
      { by: 0, text: "With {name}'s {mate}, yes. I saw them go.", vi: 'Đi với {mate} của {name}, đúng thế. Tôi thấy họ đi mà.' },
      { by: 1, text: 'Up to the city, the two of them. Hmm.', vi: 'Lên thành phố, hai người với nhau. Hừm.' },
      { by: 0, text: "Don't hmm. Friends can go places together.", vi: 'Đừng có hừm. Bạn bè đi đâu đó cùng nhau được mà.' },
      { by: 1, text: 'They can. I just hope {name} was asked first.', vi: 'Được chứ. Tôi chỉ mong là {name} được hỏi trước.' },
      { by: 0, text: 'Next time, take {name} along too. Problem solved.', vi: 'Lần sau rủ {name} đi cùng luôn. Thế là xong.' },
    ],
    gist: {
      q: 'Hai người đang nói về chuyện gì?',
      options: ['{mate} của {name} lên Westbay một mình', '{name} và {other} cùng lên Westbay', '{mate} của {name} và {other} cùng lên Westbay'],
      answer: 2,
    },
    detail: {
      q: 'Người thứ nhất mong điều gì?',
      options: ['{name} được hỏi trước', '{name} không biết chuyện', '{other} không đi nữa'],
      answer: 0,
    },
  },

  // ───────── two: {name}'s {mate} is seeing {other} as well ─────────
  {
    kind: 'two',
    level: 1,
    title: 'Hẹn hò hai người',
    lines: [
      { by: 0, text: "You know {name}'s {mate}? Seeing {other} too, I hear.", vi: 'Biết {mate} của {name} chứ? Nghe nói cũng đang hẹn hò với {other}.' },
      { by: 1, text: 'Both of them? At the same time?', vi: 'Cả hai người à? Cùng một lúc?' },
      { by: 0, text: 'Both. A walk with one, a coffee with the other.', vi: 'Cả hai. Đi dạo với người này, uống cà phê với người kia.' },
      { by: 1, text: 'Does {name} know about {other}?', vi: '{name} có biết chuyện {other} không?' },
      { by: 0, text: 'Not yet. But this town talks.', vi: 'Chưa đâu. Nhưng thị trấn này hay chuyện lắm.' },
      { by: 1, text: 'Then it had better be sorted out soon.', vi: 'Thế thì nên sớm nói rõ với nhau đi.' },
    ],
    gist: {
      q: 'Hai người hàng xóm đang nói về chuyện gì?',
      options: ['{mate} của {name} cũng đang hẹn hò với {other}', '{name} đang hẹn hò với {other}', '{mate} của {name} vừa chia tay {other}'],
      answer: 0,
    },
    detail: {
      q: '{name} đã biết chuyện chưa?',
      options: ['Chưa biết', 'Biết rồi', 'Chính {other} đã kể'],
      answer: 0,
    },
  },
  {
    kind: 'two',
    level: 2,
    title: 'Hai buổi hẹn một tuần',
    lines: [
      { by: 1, text: "I saw {other} at the pier with {name}'s {mate} yesterday.", vi: 'Hôm qua tôi thấy {other} ở bến tàu với {mate} của {name}.' },
      { by: 0, text: 'Yesterday? I thought that was {name} on Monday.', vi: 'Hôm qua à? Tôi tưởng thứ Hai là đi với {name} chứ.' },
      { by: 1, text: 'Monday was {name}. Yesterday was {other}.', vi: 'Thứ Hai là {name}. Hôm qua là {other}.' },
      { by: 0, text: 'Two in one week. Somebody has to choose.', vi: 'Một tuần hai người. Rồi cũng phải chọn một thôi.' },
      { by: 1, text: "Before {name} and {other} meet at the cafe, I'd say.", vi: 'Trước khi {name} với {other} gặp nhau ở quán cà phê, tôi nghĩ vậy.' },
    ],
    gist: {
      q: 'Người thứ hai nghĩ gì?',
      options: ['Rồi cũng phải chọn một người', 'Hẹn hai người là chuyện bình thường', '{name} nên chia tay ngay'],
      answer: 0,
    },
    detail: {
      q: 'Hôm qua ai ở bến tàu với {mate} của {name}?',
      options: ['{other}', '{name}', 'Không ai cả'],
      answer: 0,
    },
  },

  // ───────── separated: {name} moved out for a while ─────────
  {
    kind: 'separated',
    level: 1,
    title: '{name} dọn ra ở riêng',
    lines: [
      { by: 0, text: 'Have you heard? {name} moved out for a while.', vi: 'Nghe chưa? {name} dọn ra ở chỗ khác một thời gian.' },
      { by: 1, text: 'Moved out? Oh no. For how long?', vi: 'Dọn ra á? Ôi không. Bao lâu?' },
      { by: 0, text: 'Nobody knows. Just for a while, they say.', vi: 'Chẳng ai biết. Nghe nói chỉ một thời gian thôi.' },
      { by: 1, text: 'Poor things. Both of them must be sad.', vi: 'Tội nghiệp. Chắc cả hai đều buồn.' },
      { by: 0, text: "Let's not ask questions. Just be kind to them.", vi: 'Mình đừng hỏi han gì. Cứ tử tế với họ thôi.' },
    ],
    gist: {
      q: '{name} đã làm gì?',
      options: ['Dọn vào ở chung', 'Dọn ra ở riêng một thời gian', 'Chuyển hẳn đi nơi khác'],
      answer: 1,
    },
    detail: {
      q: 'Người thứ nhất khuyên gì?',
      options: ['Hỏi cho rõ chuyện', 'Tránh mặt cả hai', 'Đừng hỏi han, cứ tử tế với họ'],
      answer: 2,
    },
  },
  {
    kind: 'separated',
    level: 2,
    title: 'Tạm dừng, chưa phải kết thúc',
    lines: [
      { by: 1, text: "So the two of them aren't living together right now?", vi: 'Vậy là dạo này hai người ấy không ở cùng nhau à?' },
      { by: 0, text: 'No. Staying somewhere else for a bit.', vi: 'Không. Đang ở chỗ khác một thời gian.' },
      { by: 1, text: 'Is it over, then? Between the two of them?', vi: 'Vậy là hết rồi à? Giữa hai người ấy?' },
      { by: 0, text: "I don't think so. It's a pause, not the end.", vi: 'Tôi không nghĩ vậy. Chỉ là tạm dừng, chưa phải kết thúc.' },
      { by: 1, text: "Couples can come back from this, can't they?", vi: 'Các cặp vẫn có thể vượt qua chuyện này, phải không?' },
      { by: 0, text: 'They can, if they keep talking.', vi: 'Được chứ, nếu họ vẫn nói chuyện với nhau.' },
    ],
    gist: {
      q: 'Chuyện của {name} giờ thế nào?',
      options: ['{name} đang tạm ở chỗ khác', '{name} đã ly dị xong', '{name} vừa đi du lịch'],
      answer: 0,
    },
    detail: {
      q: 'Theo người thứ hai, các cặp vượt qua được khi nào?',
      options: ['Khi thôi nói chuyện với nhau', 'Khi vẫn nói chuyện với nhau', 'Khi ở xa nhau thật lâu'],
      answer: 1,
    },
  },

  // ───────── divorced ─────────
  {
    kind: 'divorced',
    level: 1,
    title: 'Ly dị xong rồi',
    lines: [
      { by: 0, text: "So it's final. {name} is divorced now.", vi: 'Vậy là xong hẳn. Giờ {name} đã ly dị.' },
      { by: 1, text: 'I heard. They signed the papers in Westbay.', vi: 'Tôi nghe rồi. Họ ký giấy tờ ở Westbay.' },
      { by: 0, text: "It's sad. But sometimes it's for the best.", vi: 'Buồn thật. Nhưng đôi khi như vậy lại tốt hơn.' },
      { by: 1, text: "We'll be kind to both of them. No sides.", vi: 'Mình sẽ tử tế với cả hai. Không theo phe nào.' },
      { by: 0, text: 'Agreed. Nobody needs us choosing sides.', vi: 'Đồng ý. Chẳng ai cần mình chọn phe cả.' },
    ],
    gist: {
      q: 'Chuyện gì đã xong?',
      options: ['Đám cưới của {name}', 'Việc {name} rút đơn ly dị', 'Việc ly dị của {name}'],
      answer: 2,
    },
    detail: {
      q: 'Hai người hàng xóm định làm gì?',
      options: ['Tử tế với cả hai, không theo phe nào', 'Đứng về phía {name}', 'Tránh mặt cả hai'],
      answer: 0,
    },
  },
  {
    kind: 'divorced',
    level: 2,
    title: 'Tập gọi khác đi',
    lines: [
      { by: 1, text: "{name}'s {mate}. That's what we say now, isn't it?", vi: '{mate} của {name}. Giờ mình phải gọi vậy rồi, nhỉ?' },
      { by: 0, text: 'Yes. The divorce went through.', vi: 'Ừ. Ly dị xong xuôi rồi.' },
      { by: 1, text: 'I keep wanting to say the old word.', vi: 'Tôi cứ quen miệng gọi như cũ.' },
      { by: 0, text: "Give it time. It's new for everyone.", vi: 'Từ từ rồi quen. Ai cũng thấy lạ mà.' },
      { by: 1, text: 'I hope they can still say hello in the street.', vi: 'Mong là gặp ngoài đường họ vẫn chào nhau.' },
      { by: 0, text: 'They will, one day. People here are kind.', vi: 'Sẽ có ngày. Người ở đây tốt bụng mà.' },
    ],
    gist: {
      q: 'Hai người đang nói về chuyện gì?',
      options: ['Hai người sắp cưới lại', 'Ly dị đã xong, mọi người đang tập gọi khác đi', 'Ly dị vẫn chưa xong'],
      answer: 1,
    },
    detail: {
      q: 'Người thứ nhất mong điều gì?',
      options: ['Hai người không bao giờ gặp lại', 'Hai người dọn khỏi thị trấn', 'Hai người vẫn chào nhau ngoài đường'],
      answer: 2,
    },
  },
];
