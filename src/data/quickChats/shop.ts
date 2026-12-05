// Ben's quick chats (docs/town.md §2): the joking shopkeeper's everyday life: the door bell that has stuck for thirty
// years, a hot day's ice creams, the card machine and his tab book, Tuesdays with his dad, the yearly stocktake. He
// says "tôi" and "bạn". Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-shop-1',
    placeId: 'shop',
    level: 1,
    lines: [
      { who: 'them', text: 'Morning! The bell over my door got stuck again today.', vi: 'Chào bạn! Hôm nay cái chuông trên cửa tiệm tôi lại kẹt rồi.' },
      { who: 'you', text: "Again? What's wrong with it?", vi: 'Lại kẹt à? Nó bị sao vậy?' },
      { who: 'them', text: "No idea. Dad says it's been sticking for thirty years.", vi: 'Chịu. Bố tôi bảo nó kẹt suốt ba mươi năm nay rồi.' },
      { who: 'you', text: 'So why not get a new one?', vi: 'Thế sao không thay cái mới?' },
      { who: 'them', text: 'Are you kidding? Everybody in town knows that bell.', vi: 'Đùa à? Cả thị trấn ai cũng quen tiếng chuông đó.' },
      { who: 'you', text: 'Fair enough. Can I help fix it?', vi: 'Cũng phải. Tôi giúp sửa được không?' },
      {
        who: 'them',
        text: "Sure. You hold the ladder, and I'll hit it with a spoon.",
        vi: 'Được. Bạn giữ thang, còn tôi sẽ lấy thìa gõ vào nó.',
        alike: [{ kind: 'll', heard: 'Sure. You hold the ladder, and I hit it with a spoon.', vi: 'Được. Bạn giữ thang, còn tôi thì đã lấy thìa gõ vào nó rồi.' }],
      },
      { who: 'you', text: 'A spoon? Is that the official method?', vi: 'Cái thìa á? Đó là cách sửa chuẩn à?' },
      { who: 'them', text: "It's Dad's method. Works every time. Well, most of the time.", vi: 'Cách của bố tôi đấy. Lần nào cũng ăn. À, hầu hết các lần.' },
    ],
  },
  {
    id: 'qc-shop-2',
    placeId: 'shop',
    level: 1,
    lines: [
      { who: 'them', text: "Phew, what a scorcher. I've sold forty ice creams already.", vi: 'Phù, nóng gì đâu. Tôi bán được bốn mươi cây kem rồi.' },
      { who: 'you', text: "Forty? It's not even lunchtime.", vi: 'Bốn mươi á? Còn chưa tới trưa mà.' },
      { who: 'them', text: "I know. The kids from Daniel's school came in all at once.", vi: 'Biết mà. Tụi nhỏ bên trường của Daniel kéo vào một lượt.' },
      { who: 'you', text: 'Have you got any left for me?', vi: 'Còn cây nào cho tôi không?' },
      { who: 'them', text: 'Just one. Lemon. Nobody ever wants the lemon ones.', vi: 'Còn đúng một cây. Vị chanh. Chẳng ai thèm vị chanh cả.' },
      { who: 'you', text: "Lemon's my favorite, actually.", vi: 'Thật ra vị chanh là vị tôi thích nhất.' },
      { who: 'them', text: "Really? Then it's on the house. You've saved its life.", vi: 'Thật á? Vậy tôi mời. Bạn cứu nó một mạng đấy.' },
      { who: 'you', text: "Thanks, Ben. That's really kind.", vi: 'Cảm ơn Ben. Bạn tốt quá.' },
      { who: 'them', text: "Don't mention it. Just tell everyone lemon's the cool one now.", vi: 'Có gì đâu. Chỉ cần đi kể với mọi người là giờ vị chanh mới sành điệu.' },
    ],
  },
  {
    id: 'qc-shop-3',
    placeId: 'shop',
    level: 2,
    lines: [
      { who: 'them', text: "Sorry, cash only today. The card machine's gone crazy.", vi: 'Xin lỗi, hôm nay chỉ nhận tiền mặt. Máy quẹt thẻ dở chứng rồi.' },
      { who: 'you', text: "Oh no. What's it doing?", vi: 'Ôi không. Nó bị làm sao?' },
      { who: 'them', text: 'It keeps printing receipts for things nobody bought.', vi: 'Nó cứ in hóa đơn cho mấy món chẳng ai mua.' },
      { who: 'you', text: 'Have you asked Max to look at it?', vi: 'Bạn nhờ Max xem thử chưa?' },
      { who: 'them', text: "I called him an hour ago. He's coming over after lunch.", vi: 'Tôi gọi cậu ấy một tiếng trước rồi. Ăn trưa xong Max qua.' },
      { who: 'you', text: "I've only got my card. Sorry.", vi: 'Tôi chỉ mang thẻ thôi. Xin lỗi nhé.' },
      { who: 'them', text: "No problem, pay me tomorrow. I'll write it in the book.", vi: 'Không sao, mai trả cũng được. Tôi ghi vào sổ.' },
      { who: 'you', text: 'You keep a book of who owes you?', vi: 'Bạn có sổ ghi ai nợ bạn à?' },
      { who: 'them', text: "Since Dad's time. Grace's page is the longest, but she pays on Fridays.", vi: 'Từ thời bố tôi. Trang của bà Grace dài nhất, nhưng thứ Sáu nào bà cũng trả.' },
    ],
  },
  {
    id: 'qc-shop-4',
    placeId: 'shop',
    level: 2,
    lines: [
      { who: 'them', text: "Heads up, I'm closing at two today. It's Tuesday.", vi: 'Báo trước nhé, hôm nay hai giờ tôi đóng cửa. Thứ Ba mà.' },
      { who: 'you', text: 'What happens on Tuesdays?', vi: 'Thứ Ba có gì thế?' },
      { who: 'them', text: 'I take the bus up to Westbay and see my dad.', vi: 'Tôi bắt xe buýt lên Westbay thăm bố.' },
      { who: 'you', text: 'Oh, nice. Does he live up there?', vi: 'Hay quá. Bác sống trên đó à?' },
      { who: 'them', text: "He's got a little stall at the market. Old comics, mostly.", vi: 'Ông có một sạp nhỏ ngoài chợ. Chủ yếu bán truyện tranh cũ.' },
      { who: 'you', text: 'So comics run in the family.', vi: 'Vậy là cả nhà bạn đều mê truyện tranh.' },
      {
        who: 'them',
        text: "Pretty much. He'll ask if I've told that joke again.",
        vi: 'Gần như vậy. Thế nào ông cũng hỏi tôi có kể lại câu đùa đó không.',
        alike: [{ kind: 'll', heard: "Pretty much. He asked if I've told that joke again.", vi: 'Gần như vậy. Ông vừa hỏi tôi có kể lại câu đùa đó không.' }],
      },
      { who: 'you', text: "Which joke? You've got hundreds.", vi: 'Câu nào? Bạn có cả trăm câu mà.' },
      { who: 'them', text: "The one he hates most. I'll tell it twice, just for him.", vi: 'Câu ông ghét nhất. Tôi sẽ kể hai lần, riêng cho ông nghe.' },
    ],
  },
  {
    id: 'qc-shop-5',
    placeId: 'shop',
    level: 3,
    lines: [
      { who: 'them', text: 'I was up till midnight counting every tin on the shelves.', vi: 'Tôi thức tới nửa đêm đếm từng hộp đồ hộp trên kệ.' },
      { who: 'you', text: 'Every tin? Why would you do that?', vi: 'Từng hộp á? Sao phải làm vậy?' },
      { who: 'them', text: "Dad did one every November, so I've got to as well.", vi: 'Tháng Mười Một nào bố tôi cũng kiểm kho, nên giờ tôi cũng phải làm.' },
      { who: 'you', text: 'Did you find anything interesting?', vi: 'Có tìm thấy gì hay ho không?' },
      { who: 'them', text: "Seventeen tins of pineapple. Nobody's bought one in years.", vi: 'Mười bảy hộp dứa. Mấy năm nay chẳng ai mua hộp nào.' },
      { who: 'you', text: 'Pineapple? Who ordered that much?', vi: 'Dứa á? Ai đặt nhiều thế?' },
      { who: 'them', text: "Me, three years ago. I thought it'd be the next big thing.", vi: 'Tôi chứ ai, ba năm trước. Tôi tưởng nó sẽ thành mốt.' },
      { who: 'you', text: 'Maybe Emma could use them in a cake?', vi: 'Hay Emma lấy làm bánh được không?' },
      { who: 'them', text: "That's genius. I'll ask her tomorrow, before they start to rust.", vi: 'Thiên tài. Mai tôi hỏi cô ấy, trước khi mấy hộp đó gỉ sét.' },
    ],
  },
];
