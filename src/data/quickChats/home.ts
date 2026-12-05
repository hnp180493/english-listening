// Grace's quick chats (docs/town.md §2): the old neighbour's everyday life: proper tea, a jumper for Lily's dog, her
// Wednesdays at the hospital in Westbay, letters to her sister, the ginger cat with three homes. She says "bà" and
// calls the learner "cháu". Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-home-1',
    placeId: 'home',
    level: 1,
    lines: [
      { who: 'them', text: "The kettle's just boiled, dear. Do you take milk?", vi: 'Nước vừa sôi đấy cháu. Cháu uống trà có sữa không?' },
      { who: 'you', text: 'Yes, please. I put the milk in first.', vi: 'Dạ có ạ. Cháu hay cho sữa vào trước.' },
      { who: 'them', text: 'Milk first? Oh, dear. We need to have a little talk.', vi: 'Sữa trước á? Ôi trời. Bà cháu mình phải nói chuyện nghiêm túc rồi.' },
      { who: 'you', text: 'Is it really that bad?', vi: 'Tệ đến thế cơ ạ?' },
      { who: 'them', text: "My mother would've fainted. Tea first, then just a splash.", vi: 'Mẹ bà mà thấy chắc ngất mất. Trà trước, rồi mới thêm chút sữa.' },
      { who: 'you', text: "Okay, I'll try it your way.", vi: 'Dạ, cháu thử làm theo cách của bà.' },
      { who: 'them', text: "Good. And don't squeeze the bag, or it goes bitter.", vi: 'Ngoan. Mà đừng bóp túi trà, không là trà bị đắng.' },
      { who: 'you', text: 'Mm, this is actually really nice.', vi: 'Ừm, thế này ngon thật đấy ạ.' },
      { who: 'them', text: "Told you. I'll make a proper tea drinker out of you.", vi: 'Bà bảo mà. Thế nào bà cũng biến cháu thành dân mê trà thực thụ.' },
    ],
  },
  {
    id: 'qc-home-2',
    placeId: 'home',
    level: 1,
    lines: [
      { who: 'them', text: "Hello, dear. Can you guess what I'm knitting?", vi: 'Chào cháu. Cháu đoán xem bà đang đan gì nào?' },
      { who: 'you', text: 'A scarf? It looks very small.', vi: 'Khăn quàng ạ? Trông nhỏ xíu.' },
      { who: 'them', text: "It's a jumper for Chip, Sam's little dog.", vi: 'Một cái áo len cho Chip, con chó nhỏ của Sam.' },
      { who: 'you', text: 'A jumper for a dog? Really?', vi: 'Áo len cho chó ạ? Thật ạ?' },
      { who: 'them', text: "The poor thing shivers all winter. I can't bear to watch.", vi: 'Tội nghiệp, cả mùa đông nó run cầm cập. Bà không nỡ nhìn.' },
      { who: 'you', text: 'What color is it going to be?', vi: 'Áo màu gì thế bà?' },
      { who: 'them', text: 'Red, with a little white bone on the back.', vi: 'Màu đỏ, sau lưng có hình khúc xương trắng nho nhỏ.' },
      { who: 'you', text: "Chip's going to look so smart.", vi: 'Chip mặc vào chắc bảnh lắm.' },
      { who: 'them', text: 'If he keeps it on. Last winter he ate his hat.', vi: 'Miễn là nó chịu mặc. Mùa đông năm ngoái nó gặm mất cái mũ của nó.' },
    ],
  },
  {
    id: 'qc-home-3',
    placeId: 'home',
    level: 2,
    lines: [
      { who: 'them', text: "It's Wednesday tomorrow, dear. I'm helping out at the hospital.", vi: 'Mai thứ Tư rồi cháu. Bà đi phụ việc ở bệnh viện.' },
      { who: 'you', text: 'In Westbay? Do you take the bus?', vi: 'Trên Westbay ạ? Bà đi xe buýt ạ?' },
      { who: 'them', text: "The number nine. Sam drives it like he's late for tea.", vi: 'Xe số chín. Sam lái cứ như sắp trễ giờ uống trà.' },
      { who: 'you', text: 'What do you do there?', vi: 'Bà làm gì ở đó ạ?' },
      { who: 'them', text: 'Fold sheets, mostly, and sit with the patients who get lonely.', vi: 'Chủ yếu là gấp ga giường, rồi ngồi với mấy bệnh nhân hay thấy cô đơn.' },
      { who: 'you', text: 'Fold sheets? That sounds easy.', vi: 'Gấp ga giường ạ? Nghe dễ mà.' },
      {
        who: 'them',
        text: "You'd think so. Half the young nurses can't fold one properly.",
        vi: 'Tưởng vậy thôi. Nửa số y tá trẻ chẳng gấp nổi một cái cho ra hồn.',
        alike: [{ kind: 'can', heard: "You'd think so. Half the young nurses can fold one properly.", vi: 'Tưởng vậy thôi. Nửa số y tá trẻ gấp được một cái cho ra hồn.' }],
      },
      { who: 'you', text: 'So you teach them?', vi: 'Vậy là bà dạy họ ạ?' },
      { who: 'them', text: 'Corners like envelopes. And I check every bed before I go.', vi: 'Góc gấp như phong bì ấy. Mà bà kiểm tra từng giường rồi mới về.' },
    ],
  },
  {
    id: 'qc-home-4',
    placeId: 'home',
    level: 2,
    lines: [
      { who: 'them', text: "Could you post this for me, dear? It's for my sister.", vi: 'Cháu gửi giúp bà lá thư này được không? Thư cho em gái bà đấy.' },
      { who: 'you', text: 'Sure. A real letter, with a stamp?', vi: 'Dạ được ạ. Thư tay thật, có dán tem ạ?' },
      {
        who: 'them',
        text: "Every Sunday since I moved here. She won't touch a computer.",
        vi: 'Chủ nhật nào bà cũng viết, từ hồi chuyển về đây. Em bà nhất định không đụng tới máy tính.',
        alike: [{ kind: 'want', heard: 'Every Sunday since I moved here. She wants to touch a computer.', vi: 'Chủ nhật nào bà cũng viết, từ hồi chuyển về đây. Em bà đang muốn tập dùng máy tính.' }],
      },
      { who: 'you', text: 'Does she write back every week?', vi: 'Tuần nào em bà cũng viết thư lại ạ?' },
      { who: 'them', text: "Oh, yes, pages and pages. I can't read half of it.", vi: 'Có chứ, hết trang này tới trang khác. Một nửa bà cũng chẳng đọc nổi.' },
      { who: 'you', text: 'Is her handwriting that bad?', vi: 'Chữ bà ấy xấu thế ạ?' },
      { who: 'them', text: 'Dreadful. She was a doctor, you see. They all write like that.', vi: 'Xấu kinh khủng. Em bà làm bác sĩ mà. Bác sĩ ai cũng viết như thế.' },
      { who: 'you', text: 'Ha! Kim writes exactly the same way.', vi: 'Ha! Kim cũng viết y như vậy ạ.' },
      { who: 'them', text: 'I know, dear. Now hurry, the last post goes at five.', vi: 'Bà biết mà. Thôi đi nhanh lên cháu, chuyến thư cuối đi lúc năm giờ.' },
    ],
  },
  {
    id: 'qc-home-5',
    placeId: 'home',
    level: 3,
    lines: [
      { who: 'them', text: "That ginger cat's been in the kitchen again. Have you seen him around?", vi: 'Con mèo lông vàng lại mò vào bếp bà rồi. Cháu có thấy nó quanh đây không?' },
      { who: 'you', text: "The fat one? He's always by the café.", vi: 'Con mèo béo ấy ạ? Nó lúc nào cũng quanh quán cà phê.' },
      { who: 'them', text: "That's the one. I call him Duke. He's got such a grand walk.", vi: 'Đúng nó đấy. Bà gọi nó là Duke. Dáng đi oai vệ lắm.' },
      { who: 'you', text: 'Duke? Emma calls him Muffin.', vi: 'Duke ạ? Emma gọi nó là Muffin cơ.' },
      { who: 'them', text: "Does she? So he's been eating at two houses, the little rascal.", vi: 'Thế à? Vậy là nó ăn chực hai nhà, cái đồ ranh mãnh.' },
      { who: 'you', text: 'Maybe three. Tom feeds him too.', vi: 'Có khi ba nhà ạ. Tom cũng cho nó ăn.' },
      { who: 'them', text: "No wonder he turned his nose up at my fish this morning.", vi: 'Thảo nào sáng nay nó chê cá của bà.' },
      { who: 'you', text: 'So who does he really belong to?', vi: 'Vậy rốt cuộc nó là mèo của ai ạ?' },
      { who: 'them', text: "Nobody, dear. Cats don't belong to people. People belong to cats.", vi: 'Chẳng của ai cả, cháu ạ. Mèo đâu thuộc về người. Người thuộc về mèo thì có.' },
    ],
  },
];
