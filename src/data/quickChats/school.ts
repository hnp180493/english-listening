// Daniel's quick chats (docs/town.md §2): the evening-class teacher's everyday life (a broken kettle, marking, a
// cooking disaster, his sister's bookshop, the French he failed); he says "thầy" and calls the learner "em".
// Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-school-1',
    placeId: 'school',
    level: 1,
    lines: [
      { who: 'them', text: "Hello! Sorry if I'm grumpy. My kettle broke this morning.", vi: 'Chào em! Thầy có cáu kỉnh thì thông cảm nhé. Sáng nay cái ấm đun nước hỏng mất rồi.' },
      { who: 'you', text: 'Oh no. So no tea today?', vi: 'Ôi không. Vậy hôm nay thầy không có trà ạ?' },
      { who: 'them', text: "Not a drop. I've had to drink plain water all day.", vi: 'Không một giọt. Cả ngày thầy phải uống nước lọc.' },
      { who: 'you', text: "Ben's shop sells kettles, I think.", vi: 'Hình như tiệm Ben có bán ấm đấy ạ.' },
      { who: 'them', text: 'He does, but he likes to tell you about every single one.', vi: 'Có, nhưng cậu ấy thích kể về từng cái một.' },
      { who: 'you', text: 'Ha. Just ask for the cheapest one.', vi: 'Ha. Thầy cứ hỏi cái rẻ nhất thôi.' },
      {
        who: 'them',
        text: "Good idea. I'll pick one up on my way home.",
        vi: 'Ý hay. Trên đường về thầy sẽ ghé mua một cái.',
        alike: [{ kind: 'll', heard: 'Good idea. I picked one up on my way home.', vi: 'Thầy mua một cái trên đường về rồi.' }],
      },
      { who: 'you', text: 'Do you need honey too?', vi: 'Thầy có cần mua thêm mật ong không ạ?' },
      { who: 'them', text: "Honey I've got plenty of. A teacher without tea is a sad sight.", vi: 'Mật ong thì thầy có thừa. Ông giáo mà thiếu trà thì trông thảm lắm.' },
    ],
  },
  {
    id: 'qc-school-2',
    placeId: 'school',
    level: 1,
    lines: [
      { who: 'them', text: "Ah, hello. Mind the pile, I'm marking homework.", vi: 'À, chào em. Cẩn thận chồng giấy, thầy đang chấm bài.' },
      { who: 'you', text: "Wow, that's a lot of paper.", vi: 'Chà, nhiều giấy quá ạ.' },
      { who: 'them', text: "Thirty of them, and I've only got through four.", vi: 'Ba mươi bài, mà thầy mới chấm xong có bốn bài.' },
      { who: 'you', text: 'Any funny ones?', vi: 'Có bài nào buồn cười không ạ?' },
      { who: 'them', text: 'One student wrote that he ate a horse for breakfast.', vi: 'Một bạn viết là bữa sáng bạn ấy ăn cả một con ngựa.' },
      { who: 'you', text: 'A horse? Was he really that hungry?', vi: 'Ngựa ạ? Bạn ấy đói đến thế cơ à?' },
      { who: 'them', text: 'He meant he was hungry enough to eat one. Nearly right.', vi: 'Ý bạn ấy là đói đến mức ăn được cả con ngựa. Suýt đúng.' },
      { who: 'you', text: 'So what mark did he get?', vi: 'Thế bạn ấy được mấy điểm ạ?' },
      { who: 'them', text: 'Full marks for the joke. Half marks for the grammar.', vi: 'Điểm tối đa cho câu đùa. Một nửa số điểm cho ngữ pháp.' },
    ],
  },
  {
    id: 'qc-school-3',
    placeId: 'school',
    level: 2,
    lines: [
      { who: 'them', text: 'Can I ask you a cooking question? I made soup last night.', vi: 'Thầy hỏi em chuyện nấu nướng chút được không? Tối qua thầy nấu súp.' },
      { who: 'you', text: 'Sure. What kind of soup?', vi: 'Dạ được ạ. Súp gì thế thầy?' },
      { who: 'them', text: 'Beef noodle soup. It took four hours and tasted of nothing.', vi: 'Phở bò. Nấu mất bốn tiếng mà chẳng có vị gì.' },
      { who: 'you', text: 'Did you put star anise in it?', vi: 'Thầy có cho hoa hồi vào không ạ?' },
      { who: 'them', text: "I don't even know what that is. Is it some kind of spice?", vi: 'Thầy còn chẳng biết nó là cái gì. Một loại gia vị à?' },
      { who: 'you', text: 'Yes. You can find it at the market.', vi: 'Dạ. Ra chợ là có ạ.' },
      {
        who: 'them',
        text: "Right. I'll try again on Saturday, and you can taste it.",
        vi: 'Được. Thứ Bảy thầy nấu lại, rồi em nếm thử nhé.',
        alike: [{ kind: 'ed', heard: 'Right. I tried again on Saturday, and you can taste it.', vi: 'Thứ Bảy vừa rồi thầy đã nấu lại, em nếm thử đi.' }],
      },
      { who: 'you', text: "Deal. I'll bring some fresh herbs.", vi: 'Chốt ạ. Em sẽ mang ít rau thơm.' },
      { who: 'them', text: "Lovely. And if it's awful, we'll never speak of it again.", vi: 'Tuyệt. Còn nếu dở tệ thì mình coi như chưa từng có chuyện này.' },
    ],
  },
  {
    id: 'qc-school-4',
    placeId: 'school',
    level: 2,
    lines: [
      { who: 'them', text: 'Do you ever go up to the city? I go every Wednesday.', vi: 'Em có hay lên thành phố không? Thứ Tư nào thầy cũng lên.' },
      { who: 'you', text: 'Sometimes. What do you do there?', vi: 'Thỉnh thoảng ạ. Thầy lên đó làm gì thế?' },
      { who: 'them', text: "I visit my sister. She's got a bookshop on Arts Street.", vi: 'Thầy đi thăm chị gái. Chị ấy có một hiệu sách trên phố Arts.' },
      { who: 'you', text: 'A bookshop? That sounds perfect for you.', vi: 'Hiệu sách ạ? Nghe hợp với thầy quá.' },
      { who: 'them', text: 'It is, but she makes me pay for every book I take.', vi: 'Đúng thế, nhưng cuốn nào thầy lấy chị ấy cũng bắt trả tiền.' },
      { who: 'you', text: 'Even her own brother?', vi: 'Em trai ruột cũng phải trả ạ?' },
      { who: 'them', text: "Especially her brother. She says it's good for my character.", vi: 'Em trai lại càng phải trả. Chị ấy bảo thế tốt cho tính nết thầy.' },
      { who: 'you', text: 'Ha. I like her already.', vi: 'Ha. Em quý chị ấy rồi đấy.' },
      { who: 'them', text: "You'd get on well. She's even fussier about commas than I am.", vi: 'Hai người sẽ hợp nhau lắm. Chị ấy còn khó tính về dấu phẩy hơn cả thầy.' },
    ],
  },
  {
    id: 'qc-school-5',
    placeId: 'school',
    level: 3,
    lines: [
      { who: 'them', text: "Don't tell my students, but I was hopeless at French at school.", vi: 'Đừng kể với học trò nhé, hồi đi học thầy dốt tiếng Pháp lắm.' },
      { who: 'you', text: "You? But you're a language teacher!", vi: 'Thầy á? Thầy dạy ngoại ngữ cơ mà!' },
      { who: 'them', text: "That's exactly why. I know what it's like to sit there lost.", vi: 'Chính vì thế đấy. Thầy hiểu cảm giác ngồi trong lớp mà chẳng hiểu gì.' },
      { who: 'you', text: 'So what changed?', vi: 'Rồi điều gì thay đổi ạ?' },
      {
        who: 'them',
        text: "I spent a summer in France, and I wasn't able to order a coffee.",
        vi: 'Thầy sang Pháp một mùa hè, mà đến ly cà phê cũng không gọi nổi.',
        alike: [{ kind: 'nt', heard: 'I spent a summer in France, and I was able to order a coffee.', vi: 'Thầy sang Pháp một mùa hè, và gọi được ly cà phê.' }],
      },
      { who: 'you', text: 'And by the end of the summer?', vi: 'Thế đến cuối hè thì sao ạ?' },
      { who: 'them', text: 'I was arguing about football with the bus driver every morning.', vi: 'Sáng nào thầy cũng cãi nhau về bóng đá với bác tài xe buýt.' },
      { who: 'you', text: 'Ha! That sounds like real progress.', vi: 'Ha! Thế là tiến bộ thật rồi.' },
      { who: 'them', text: "It is. You don't really know a language until you can argue in it.", vi: 'Đúng vậy. Phải cãi nhau được bằng một thứ tiếng thì mới coi là biết nó.' },
    ],
  },
];
