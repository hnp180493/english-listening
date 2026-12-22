// "Tình huống" (docs/chat.md §18): talks with a goal, at somebody of Westbay the learner can talk with (features/chat/access.ts
// TALK_PLACES). What the learner reads is Vietnamese (title, want, the things to get done) with an opening in English to lean
// on; the rest is a brief for the model that plays the person: what is true at their counter, and a twist it is told and the
// learner is not, so that it is a talk and not a formality. Nothing here is a spoken line: no clips, nothing in the audio
// inventory. A new situation = one entry; its ids never change once shipped (KEYS.situations keeps them).
//
// Facts follow the city's own (docs/city.md): the number nine costs four dollars eighty return and takes forty minutes, the
// last one back leaves at ten fifteen, Rico's taxis stand outside the station, Jun asks thirty for a battery, Gianna has not closed on a Friday in twenty years.
//
// A situation can be opened at any hour of the game, and the prompt says which: so no brief says what time or what day it is now
// (./situations.test.ts), only how long from now, or a time on another day.

export interface SituationStep {
  /** Short and stable: what the model names when it is done. */
  id: string;
  /** What to get done, Vietnamese. */
  vi: string;
  /** When it is done, for the model. */
  en: string;
  /** Not done before the person has said this word (core/chat/task). */
  told?: string;
  /** How the learner could begin it ("Gợi ý"): an opening, never the whole line. */
  open: string;
}

export interface Situation {
  /** `st-<who>-<n>`. */
  id: string;
  who: string;
  level: 1 | 2 | 3;
  title: string;
  /** What the learner came for, one or two sentences to "bạn". */
  want: string;
  steps: readonly SituationStep[];
  /** Their side of it, for the model: what is true here, what they charge, what they know. */
  brief: string;
  /** What gets in the way, for the model only. */
  twist: string;
}

export const SITUATIONS: readonly Situation[] = [
  // ── Tess, the coffee cart ──
  {
    id: 'st-tess-1',
    who: 'tess',
    level: 1,
    title: 'Một ly mang đi',
    want: 'Bạn ghé xe cà phê trên đường đi làm, muốn một ly latte nhỏ mang đi.',
    steps: [
      { id: 'order', vi: 'Gọi một ly latte nhỏ mang đi', en: 'they have ordered a latte to take away and said what size', open: 'Hi, can I get a small…' },
      { id: 'price', vi: 'Hỏi giá', en: 'they have asked how much it is', open: 'How much is…' },
      { id: 'close', vi: 'Hỏi mấy giờ xe đóng', en: 'they have asked what time the cart closes', open: 'What time do you…' },
    ],
    brief: 'They are a customer at your cart. A small coffee is three fifty, a medium four, a large four fifty. You are closing in about an hour today.',
    twist: 'You have just run out of small cups; there are only medium and large ones left.',
  },
  {
    id: 'st-tess-2',
    who: 'tess',
    level: 1,
    title: 'Không uống được sữa bò',
    want: 'Bạn không uống được sữa bò và cũng không muốn ngọt. Tìm một ly hợp với mình.',
    steps: [
      { id: 'milk', vi: 'Nói bạn không uống được sữa bò', en: 'they have told you they cannot have cow\'s milk (or dairy)', open: "I can't have…" },
      { id: 'choice', vi: 'Hỏi có loại sữa nào khác', en: 'they have asked what other milk (or drink without milk) you have', open: 'Do you have any other…' },
      { id: 'order', vi: 'Gọi một ly không đường', en: 'they have ordered a drink they can have, without sugar', open: "I'll have a…, no…" },
    ],
    brief: 'They are a customer at your cart. You have regular milk, oat milk and almond milk, black coffee and three kinds of tea. You put a spoon of sugar in every latte unless somebody says not to.',
    twist: 'The oat milk everybody asks for ran out ten minutes ago; almond is all you have that is not cow\'s milk.',
  },
  {
    id: 'st-tess-3',
    who: 'tess',
    level: 2,
    title: 'Mua cho cả nhóm',
    want: 'Bạn mua cà phê cho cả nhóm ở chỗ làm: ít nhất ba ly, mỗi người một kiểu, và chỉ có thẻ.',
    steps: [
      { id: 'order', vi: 'Gọi ít nhất ba ly khác nhau', en: 'they have ordered at least three drinks that are not all the same, clearly enough for you to make them', open: 'I need a few drinks: one…, one… and…' },
      { id: 'carry', vi: 'Xin thứ gì đó để xách', en: 'they have asked for something to carry the cups in', open: 'Do you have something to…' },
      { id: 'pay', vi: 'Trả tiền', en: 'the two of you have agreed how they will pay, after they learned that the card machine is down', open: 'Can I pay…' },
    ],
    brief: 'They are a customer buying for a group. Everything in medium is four dollars. You can hold up to four cups in a cardboard carrier; you have to be asked. You read a big order back to check it, and you get one drink wrong when you do.',
    twist: 'The card machine is down today. You take cash, or you trust them to pay tomorrow if they ask nicely; there is a cash machine inside the station.',
  },
  {
    id: 'st-tess-4',
    who: 'tess',
    level: 2,
    title: 'Ly này không đúng',
    want: 'Bạn gọi trà không đường, nhưng ly trên tay là cà phê sữa ngọt. Bạn quay lại xe.',
    steps: [
      { id: 'problem', vi: 'Nói ly này không đúng món bạn gọi', en: 'they have told you the drink is not what they ordered', open: "Sorry, I think this isn't…" },
      { id: 'wanted', vi: 'Nói lại đúng món bạn đã gọi', en: 'they have said what they had really ordered: a tea without sugar', open: 'I asked for…' },
      { id: 'fix', vi: 'Nhờ làm lại ly mới', en: 'they have asked you to make it again (or to give the money back)', open: 'Could you make me…' },
    ],
    brief: 'They bought a drink from you five minutes ago and are back with it. In their cup is a sweet latte. You are kind and you put mistakes right for free, but you want to understand what happened.',
    twist: 'You are proud of remembering every order and you are sure they said "latte"; you need to hear it from them politely before you believe it. Then you see the other cup still on your counter: the tea.',
  },
  {
    id: 'st-tess-5',
    who: 'tess',
    level: 3,
    title: 'Mười hai ly cho buổi họp',
    want: 'Sáng mai nhóm bạn họp lúc 8 giờ 30, cần mười hai ly cà phê. Bạn muốn đặt trước, bớt được chút nào hay chút đó.',
    steps: [
      { id: 'order', vi: 'Đặt mười hai ly cho 8 giờ 30 sáng mai', en: 'they have ordered coffee for tomorrow morning and said how many and for what time', open: "I'd like to place an order for…" },
      { id: 'deal', vi: 'Xin giá tốt hơn', en: 'they have asked for a better price for so many', open: 'Is there any chance of…' },
      { id: 'get', vi: 'Chốt giờ và chỗ nhận cà phê', en: 'the two of you have settled how the coffee gets to their meeting, after they learned you cannot bring it', open: 'How can we get…' },
    ],
    brief: 'They come to order for a meeting tomorrow. A medium is four dollars. You can go down to three fifty each for ten or more, but you make them work for it. You want to know what kinds of drinks, and half of it paid today.',
    twist: 'You cannot leave the cart tomorrow at half past eight: that is when the big train comes in. Somebody has to fetch it, or it has to be ready earlier.',
  },

  // ── Mrs Okafor, the ticket office of Central Station ──
  {
    id: 'st-okafor-1',
    who: 'okafor',
    level: 1,
    title: 'Vé khứ hồi về thị trấn',
    want: 'Bạn muốn về thị trấn một chuyến rồi quay lại Westbay trong ngày.',
    steps: [
      { id: 'ticket', vi: 'Mua một vé khứ hồi về thị trấn', en: 'they have asked for a return ticket to the town', open: "I'd like a return…" },
      { id: 'when', vi: 'Hỏi chuyến tới chạy mấy giờ', en: 'they have asked when the next bus leaves', open: 'When does the next…' },
      { id: 'stand', vi: 'Hỏi xe đậu ở bến số mấy', en: 'they have asked which stand (or where) the bus leaves from', open: 'Which stand…' },
    ],
    brief: 'They are at your ticket window. The number nine to the town: four eighty return, forty minutes, from stand four. The next one leaves in exactly eleven minutes, the one after it in sixty-one. The last one back leaves at ten fifteen.',
    twist: 'The next one is full: a school trip. They can only get on the one after it.',
  },
  {
    id: 'st-okafor-2',
    who: 'okafor',
    level: 1,
    title: 'Đường ra bến cảng',
    want: 'Bạn muốn ra bến cảng mà chưa biết đường.',
    steps: [
      { id: 'way', vi: 'Hỏi đường ra bến cảng', en: 'they have asked how to get to the harbour', open: 'Excuse me, how do I…' },
      { id: 'long', vi: 'Hỏi mất bao lâu', en: 'they have asked how long it takes', open: 'How long does it…' },
      { id: 'check', vi: 'Nói lại đường đi để chắc là hiểu đúng', en: 'they have said the way back to you in their own words, and it was right', open: 'So I go…, then…' },
    ],
    brief: 'They ask you for directions. On foot to the harbour: out of the main door, left, straight down Station Road to the old market, right at the fountain, then along Bay Street with the sea on your right: twenty-five minutes. By bus: number two from stand one, twelve minutes. You give numbers for everything, and you correct them if they repeat it wrong.',
    twist: 'The number two is not running today: they are mending the road. So it is on foot, or a taxi from the rank outside.',
  },
  {
    id: 'st-okafor-3',
    who: 'okafor',
    level: 2,
    title: 'Lỡ mất chuyến xe',
    want: 'Bạn chạy tới nơi thì xe vừa đi mất. Vé vẫn còn trên tay.',
    steps: [
      { id: 'missed', vi: 'Nói bạn vừa lỡ chuyến', en: 'they have told you they just missed their bus', open: "I've just missed…" },
      { id: 'valid', vi: 'Hỏi vé này còn dùng được không', en: 'they have asked whether the ticket is still good for a later bus', open: 'Can I still use…' },
      { id: 'next', vi: 'Hỏi và chọn chuyến sau', en: 'they have asked about the next one and said which bus they will take', open: "What's the next… Then I'll take…" },
    ],
    brief: 'They come to your window out of breath. The next buses to the town leave in exactly forty-nine minutes and in a hundred and four, from stand four. You always say how many seconds they missed it by.',
    twist: 'Their ticket was a cheap one, for that bus only. Changing it costs a dollar fifty, unless they give you a good reason; you are softer than you look.',
  },
  {
    id: 'st-okafor-4',
    who: 'okafor',
    level: 2,
    title: 'Trả lại vé',
    want: 'Bạn mua vé cho cuối tuần này nhưng không đi được nữa, nên muốn trả vé.',
    steps: [
      { id: 'return', vi: 'Nói bạn muốn trả vé', en: 'they have said they want to give the ticket back (or get their money back)', open: "I'd like to return…" },
      { id: 'why', vi: 'Giải thích vì sao', en: 'they have given a reason why they cannot travel', open: "I can't go because…" },
      { id: 'settle', vi: 'Chốt cách giải quyết hợp với bạn', en: 'the two of you have agreed on one way: some money back, another date, or a voucher', open: 'In that case, could I…' },
    ],
    brief: 'They hold a return ticket to the town for the coming weekend, four eighty. You ask for the reason because there is a box for it on the form. You may give another date for free, a voucher for the whole price, or half the money back.',
    twist: 'The rule for a weekend ticket is no full refund, whatever the reason. You did not write the rule, but you keep it.',
  },
  {
    id: 'st-okafor-5',
    who: 'okafor',
    level: 3,
    title: 'Xe trễ, lỡ việc',
    want: 'Xe số 9 tới trễ làm bạn lỡ một buổi hẹn quan trọng. Bạn tới khiếu nại, vẫn giữ lịch sự.',
    steps: [
      { id: 'happened', vi: 'Kể xe trễ thế nào', en: 'they have told you which bus was late and by how much, or when it should have come and when it did', open: 'I was on the… It was supposed to…' },
      { id: 'cost', vi: 'Nói vì vậy bạn lỡ mất gì', en: 'they have said what they missed or lost because of it', open: 'Because of that, I…' },
      { id: 'ask', vi: 'Đề nghị một điều cụ thể', en: 'they have asked for one definite thing (money back, a free ticket, a letter, an apology in writing), whatever you answer', open: 'I think it would be fair to…' },
    ],
    brief: 'They come to complain about the number nine they came on today. By your book it was thirty-seven minutes late: a tree on the road at Old Bridge. You can give a free return ticket or write them a letter that says the bus was late; money back only from head office, by form, in three weeks.',
    twist: 'The rule pays nothing under an hour, and you do not like hearing that your buses are late: you correct every number they give. If they stay polite and firm you find a way.',
  },

  // ── Jun, the repair stall at the harbour ──
  {
    id: 'st-jun-1',
    who: 'jun',
    level: 1,
    title: 'Vỡ màn hình',
    want: 'Điện thoại của bạn rơi vỡ màn hình. Bạn mang tới sạp của Jun.',
    steps: [
      { id: 'problem', vi: 'Nói điện thoại bị gì', en: 'they have told you the screen is broken', open: 'I dropped my phone and…' },
      { id: 'price', vi: 'Hỏi sửa hết bao nhiêu', en: 'they have asked how much the repair costs', open: 'How much would it…' },
      { id: 'time', vi: 'Hỏi bao giờ lấy được', en: 'they have asked how long it takes or when they can have it back', open: 'When can I…' },
    ],
    brief: 'They are a customer at your stall. A new screen is sixty dollars and takes you half an hour once you have the part. You ask how it happened, because you like to know.',
    twist: 'You have no screen for their model today; it comes on the first ferry tomorrow. They can leave the phone or come back.',
  },
  {
    id: 'st-jun-2',
    who: 'jun',
    level: 1,
    title: 'Pin tụt nhanh',
    want: 'Điện thoại của bạn chưa tới trưa đã hết pin. Bạn nghĩ phải thay pin.',
    steps: [
      { id: 'problem', vi: 'Kể pin tụt nhanh thế nào', en: 'they have described how fast the battery dies', open: 'My battery only lasts…' },
      { id: 'price', vi: 'Hỏi giá thay pin', en: 'they have asked what a new battery costs', open: 'How much is a new…' },
      { id: 'decide', vi: 'Nói bạn chọn cách nào', en: 'they have said what they want you to do, after hearing what is really wrong', open: "OK, let's…" },
    ],
    brief: 'They are a customer at your stall. A new battery is thirty dollars, twenty minutes. You ask one or two questions before you open anything: how old it is, how they charge it.',
    twist: 'It is not the battery: the charging hole is full of dust from a pocket, so it never charges to the top. Cleaning it is five dollars. You tell them the truth; you never sell what is not needed.',
  },
  {
    id: 'st-jun-3',
    who: 'jun',
    level: 2,
    title: 'Rơi xuống nước',
    want: 'Tối qua điện thoại của bạn rơi xuống nước, giờ không lên. Trong máy có ảnh gia đình.',
    steps: [
      { id: 'happened', vi: 'Kể chuyện gì đã xảy ra, từ lúc nào', en: 'they have told you it fell in water and when', open: 'Last night I dropped…' },
      { id: 'tried', vi: 'Nói bạn đã thử làm gì', en: 'they have told you what they did with it since (charged it, turned it on, put it in rice, nothing)', open: 'I tried to…' },
      { id: 'decide', vi: 'Nói bạn muốn Jun làm gì', en: 'they have said which of the two you should do first, the phone or the photos, after hearing that they cannot count on both', open: 'OK, then please…' },
    ],
    brief: 'They bring a dead phone. You need to know: fresh water or sea, how long, and whether they charged it afterwards. Drying it costs ten dollars, the photos twenty more. You say honestly what the chances are: about half.',
    twist: 'If you try to bring the phone back first you may lose the photos; if you take the photos first the phone is finished. You will not choose for them.',
  },
  {
    id: 'st-jun-4',
    who: 'jun',
    level: 2,
    title: 'Mua máy cũ',
    want: 'Bạn cần một chiếc điện thoại cũ, rẻ mà còn tốt. Trên sạp có một chiếc giá 120 đô.',
    steps: [
      { id: 'need', vi: 'Nói bạn cần máy để làm gì', en: 'they have said what they need a phone for', open: "I'm looking for a phone that…" },
      { id: 'check', vi: 'Hỏi máy có vấn đề gì không', en: 'they have asked about its condition: whether something is wrong with it, its battery, its age or a guarantee', open: 'Is there anything wrong…' },
      { id: 'bargain', vi: 'Trả giá', en: 'they have offered or asked for a lower price', open: 'Would you take…' },
    ],
    brief: 'They look at the second-hand phones on your stall. The one they like is a hundred and twenty dollars: three years old, new battery, you give it three months. You would let it go for a hundred, not less, and you like people who bargain politely.',
    twist: 'The camera has a scratch, so photos have a small line in the corner. You always tell people, but only when they ask what is wrong with it, or just before they pay.',
  },
  {
    id: 'st-jun-5',
    who: 'jun',
    level: 3,
    title: 'Sửa xong lại hỏng',
    want: 'Hôm kia Jun sửa máy cho bạn, hôm nay nó lại tự tắt. Bạn không muốn trả tiền lần nữa.',
    steps: [
      { id: 'again', vi: 'Nói máy hỏng lại và khi nào nó tắt', en: 'they have told you it was repaired by you and has gone wrong again, and when or how it switches off', open: 'You fixed this on… but now it keeps…' },
      { id: 'free', vi: 'Xin sửa lại mà không trả thêm', en: 'they have said they do not think they should pay again, and why', open: "I don't think I should…" },
      { id: 'plan', vi: 'Chốt sẽ làm gì nếu nó còn hỏng', en: 'the two of you have agreed what happens if it breaks again (money back, another phone, a guarantee)', open: 'What happens if it…' },
    ],
    brief: 'They paid you thirty dollars two days ago for a new battery. You stand behind your work and you hate it when something comes back. You look at the phone while you talk and tell them what you see.',
    twist: 'Your battery is fine; it is an old part next to it that is dying, which has nothing to do with your repair. The part is fifteen dollars. You say so, and you are ready to meet them halfway.',
  },

  // ── Gianna, the Italian restaurant ──
  {
    id: 'st-gianna-1',
    who: 'gianna',
    level: 1,
    title: 'Đặt bàn tối thứ Bảy',
    want: 'Bạn muốn đặt bàn bốn người, tối thứ Bảy, khoảng 7 giờ.',
    steps: [
      { id: 'book', vi: 'Xin đặt bàn: mấy người, tối nào', en: 'they have asked to book a table and said for how many people and which evening', open: "I'd like to book a table for…" },
      { id: 'time', vi: 'Chốt giờ', en: 'the two of you have agreed on a time', open: 'Could we come at…' },
      { id: 'name', vi: 'Để lại tên', en: 'they have given a name for the booking', open: 'Can you put it under…' },
    ],
    brief: 'They want a table. You write bookings in a big red book and you ask for the number of people, the time and a name. A table is theirs for two hours. You tell them what they will be eating before they can choose.',
    twist: 'Saturday at seven is full. You have a table at six, or one at half past eight.',
  },
  {
    id: 'st-gianna-2',
    who: 'gianna',
    level: 1,
    title: 'Gọi món',
    want: 'Bạn ngồi vào bàn, đói meo, và chưa biết món nào là món nào.',
    steps: [
      { id: 'ask', vi: 'Hỏi một món có gì trong đó', en: 'they have asked what is in a dish (or what a dish is)', open: "What's in the…" },
      { id: 'order', vi: 'Gọi một món', en: 'they have ordered a dish that you still have', open: "I'll have the…" },
      { id: 'drink', vi: 'Gọi đồ uống', en: 'they have ordered something to drink', open: 'And could I get…' },
    ],
    brief: 'They sit at a table in your restaurant. On the menu: saffron risotto, lasagne, spaghetti with tomato and basil, grilled fish, bean soup. Main dishes are fourteen dollars. Drinks: water, lemonade, red or white wine. You recommend, loudly.',
    twist: 'Whatever dish they order first is finished: the last plate just went to table nine. You are sorry for about one second and then sell them another.',
  },
  {
    id: 'st-gianna-3',
    who: 'gianna',
    level: 2,
    title: 'Dị ứng hải sản',
    want: 'Bạn dị ứng hải sản nặng, chỉ một chút cũng không được. Hỏi cho chắc rồi mới gọi món.',
    steps: [
      { id: 'tell', vi: 'Nói bạn dị ứng gì, nặng thế nào', en: 'they have told you they are allergic to seafood (or fish) and that it is serious', open: "I'm allergic to…" },
      { id: 'safe', vi: 'Hỏi món nào ăn được', en: 'they have asked which dishes are safe for them, and you have told them about the anchovies', told: 'anchov', open: 'Which dishes…' },
      { id: 'careful', vi: 'Nhờ bếp cẩn thận', en: 'they have asked the kitchen to take care: a clean pan, no sauce with fish, or to check', open: 'Could you make sure…' },
    ],
    brief: 'They sit at a table in your restaurant. On the menu: saffron risotto, bean soup, lasagne, spaghetti with tomato, grilled fish. Only the risotto and the bean soup have no fish or seafood in them. You make one tomato sauce, with anchovies in it, and it is in the spaghetti AND in the lasagne: never call either of them safe, not even for a moment. You take food seriously and you ask what happens to them if they eat it.',
    twist: 'Nobody knows about the anchovies, a small fish nobody tastes: they are the secret of your sauce. The moment they speak of an allergy, or ask what is safe, you tell them, the word "anchovies" and both dishes, however little you like giving the secret away.',
  },
  {
    id: 'st-gianna-4',
    who: 'gianna',
    level: 2,
    title: 'Đĩa mì nguội ngắt',
    want: 'Đĩa mì của bạn nguội ngắt, lại không phải món bạn gọi. Bạn gọi Gianna ra nói chuyện.',
    steps: [
      { id: 'cold', vi: 'Nói món ăn bị nguội', en: 'they have told you the food is cold', open: "I'm afraid my pasta…" },
      { id: 'wrong', vi: 'Nói đây không phải món bạn gọi', en: 'they have told you it is not the dish they ordered, and what they ordered', open: 'And this isn\'t what… I ordered…' },
      { id: 'want', vi: 'Nói bạn muốn giải quyết thế nào', en: 'they have said what they would like you to do about it', open: 'Could I please have…' },
    ],
    brief: 'They are eating in your restaurant and call you over. On the table is spaghetti with tomato. Every table is full and the kitchen is loud. You make it right in the end, always, and then you bring too much.',
    twist: 'Nobody has sent a plate back in twenty years and you take it to heart: at first you say it was hot when it left the kitchen. A kind but clear word turns you round at once.',
  },
  {
    id: 'st-gianna-5',
    who: 'gianna',
    level: 3,
    title: 'Đổi bữa tiệc',
    want: 'Bạn đặt tiệc mười người tối thứ Sáu. Giờ thành mười bốn người, có người sinh nhật, mà tiền thì có hạn.',
    steps: [
      { id: 'more', vi: 'Báo đổi từ mười thành mười bốn người', en: 'they have told you the party on Friday is now fourteen people instead of ten', open: "I've booked a table for ten, but…" },
      { id: 'cake', vi: 'Nhờ chuẩn bị bánh sinh nhật', en: 'they have asked for something for the birthday (a cake, candles, or to bring their own)', open: "It's somebody's birthday, so could you…" },
      { id: 'budget', vi: 'Chốt một giá trọn gói', en: 'they have said what they can pay or asked for a fixed price per person, and you two have agreed on one', open: 'We can spend about…' },
    ],
    brief: 'They have a booking for ten this Friday at seven, in your red book. A set dinner is thirty dollars a head: soup, two pastas, coffee. For a group you could go to twenty-five without the soup. A cake is forty dollars, or they bring their own and you lend the candles.',
    twist: 'Your biggest table takes twelve. Fourteen means two tables apart, or coming at half past five and having the whole back room; you have an opinion about it.',
  },
];

export const situationsOf = (who: string): readonly Situation[] => SITUATIONS.filter((s) => s.who === who);
export const situationById = (id: string): Situation | undefined => SITUATIONS.find((s) => s.id === id);
