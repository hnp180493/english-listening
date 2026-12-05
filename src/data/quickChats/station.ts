// Sam's quick chats (docs/town.md §2): life at the bus station (Chip's birthday, Mrs Okafor's morning call, his
// chatty cousin, a lost fishing rod, his notebook on the number nine); he says "tôi" and calls the learner "bạn".
// Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-station-1',
    placeId: 'station',
    level: 1,
    lines: [
      { who: 'them', text: "Big day today. It's Chip's birthday, so we're having a party.", vi: 'Hôm nay là ngày trọng đại. Sinh nhật Chip, nên bọn tôi làm tiệc.' },
      { who: 'you', text: 'Happy birthday, Chip! How old is he?', vi: 'Chúc mừng sinh nhật Chip! Nó mấy tuổi rồi?' },
      { who: 'them', text: 'Seven. I got him a little cake made of dog food.', vi: 'Bảy tuổi. Tôi mua cho nó một cái bánh nhỏ làm bằng thức ăn cho chó.' },
      { who: 'you', text: 'A cake? Did he like it?', vi: 'Bánh á? Nó có thích không?' },
      { who: 'them', text: 'He ate it in about four seconds. Then he wanted mine.', vi: 'Nó ăn hết trong khoảng bốn giây. Rồi lại đòi phần của tôi.' },
      { who: 'you', text: 'Ha! What was yours?', vi: 'Ha! Phần của bạn là gì?' },
      { who: 'them', text: "A cupcake from Ben's shop. I'm not sharing that with anyone.", vi: 'Một cái bánh nướng nhỏ ở tiệm Ben. Cái đó tôi không chia cho ai hết.' },
      { who: 'you', text: 'Not even on his birthday?', vi: 'Kể cả hôm sinh nhật nó à?' },
      { who: 'them', text: "Okay, maybe half. But don't tell him I said that.", vi: 'Thôi được, chắc chia nửa. Nhưng đừng kể với nó là tôi nói thế nhé.' },
    ],
  },
  {
    id: 'qc-station-2',
    placeId: 'station',
    level: 1,
    lines: [
      { who: 'them', text: "Sorry, give me a minute. I'm waiting for my morning call.", vi: 'Xin lỗi, đợi tôi một phút. Tôi đang chờ cuộc gọi buổi sáng.' },
      { who: 'you', text: 'A morning call? From who?', vi: 'Cuộc gọi buổi sáng á? Ai gọi thế?' },
      { who: 'them', text: 'A lady at the big station in the city. She rings at seven.', vi: 'Một bà ở ga lớn trên thành phố. Bảy giờ là bà ấy gọi.' },
      { who: 'you', text: 'Every day? What does she want?', vi: 'Ngày nào cũng gọi à? Bà ấy cần gì?' },
      { who: 'them', text: "To check if the number nine's on time. It never is.", vi: 'Để hỏi xe số chín có đúng giờ không. Chẳng bao giờ đúng cả.' },
      { who: 'you', text: "Ha. So it's a short call.", vi: 'Ha. Vậy là cuộc gọi ngắn thôi.' },
      {
        who: 'them',
        text: "She's never been here, but she wants to come and meet Chip.",
        vi: 'Bà ấy chưa tới đây bao giờ, nhưng muốn xuống gặp Chip.',
        alike: [{ kind: 'want', heard: "She's never been here, but she won't come and meet Chip.", vi: 'Bà ấy chưa tới đây bao giờ, mà cũng không chịu xuống gặp Chip.' }],
      },
      { who: 'you', text: 'You should invite her down.', vi: 'Bạn nên mời bà ấy xuống chơi.' },
      { who: 'them', text: "Maybe I'll send her a text. Texting I can handle.", vi: 'Chắc tôi sẽ nhắn tin mời. Nhắn tin thì tôi làm được.' },
    ],
  },
  {
    id: 'qc-station-3',
    placeId: 'station',
    level: 2,
    lines: [
      { who: 'them', text: 'My cousin sent me forty messages last night. All about one road.', vi: 'Tối qua anh họ tôi nhắn cho tôi bốn mươi tin. Toàn về một con đường.' },
      { who: 'you', text: "Forty? What's so special about the road?", vi: 'Bốn mươi tin á? Con đường đó có gì đặc biệt?' },
      { who: 'them', text: "He found a new shortcut to the harbour. He's very proud of it.", vi: 'Anh ấy tìm ra lối tắt mới ra bến cảng. Tự hào lắm.' },
      { who: 'you', text: 'What does your cousin do?', vi: 'Anh họ bạn làm nghề gì?' },
      { who: 'them', text: 'He drives a taxi in the city. He talks all day long.', vi: 'Anh ấy chạy tắc xi trên thành phố. Nói suốt ngày.' },
      { who: 'you', text: 'Did you text him back?', vi: 'Bạn có nhắn lại không?' },
      { who: 'them', text: "I sent him a thumbs up. That's plenty, if you ask me.", vi: 'Tôi gửi lại một cái giơ ngón cái. Theo tôi thế là đủ rồi.' },
      { who: 'you', text: 'Very short answer, Sam.', vi: 'Trả lời ngắn gọn ghê, Sam.' },
      { who: 'them', text: 'Someone in the family has to be the quiet one, right?', vi: 'Trong nhà phải có một người ít nói chứ, đúng không?' },
    ],
  },
  {
    id: 'qc-station-4',
    placeId: 'station',
    level: 2,
    lines: [
      { who: 'them', text: "You'll never guess what somebody left on the bus yesterday.", vi: 'Bạn không đoán nổi hôm qua có người bỏ quên gì trên xe buýt đâu.' },
      { who: 'you', text: 'Go on. What was it?', vi: 'Kể đi. Cái gì thế?' },
      { who: 'them', text: 'A fishing rod and a bucket full of worms.', vi: 'Một cái cần câu với một xô đầy giun.' },
      { who: 'you', text: 'Ew. Did anyone come back for it?', vi: 'Eo ôi. Có ai quay lại lấy không?' },
      { who: 'them', text: "Not yet. I've asked half the town about it already.", vi: 'Chưa. Tôi hỏi nửa thị trấn rồi đấy.' },
      { who: 'you', text: "Maybe it's someone from the pier?", vi: 'Hay là của ai ở bến tàu?' },
      {
        who: 'them',
        text: "Good thinking. I'll put a sign up by the pier this afternoon.",
        vi: 'Nghĩ hay đấy. Chiều nay tôi sẽ dán thông báo ở bến tàu.',
        alike: [{ kind: 'll', heard: 'Good thinking. I put a sign up by the pier this afternoon.', vi: 'Chiều nay tôi dán thông báo ở bến tàu rồi.' }],
      },
      { who: 'you', text: 'And what about the worms?', vi: 'Thế còn đám giun?' },
      { who: 'them', text: "Chip found them first. Let's not talk about the worms.", vi: 'Chip tìm thấy trước rồi. Thôi đừng nhắc tới đám giun nữa.' },
    ],
  },
  {
    id: 'qc-station-5',
    placeId: 'station',
    level: 3,
    lines: [
      { who: 'them', text: "Want to see something? I've been keeping a notebook about the number nine.", vi: 'Muốn xem cái này không? Tôi đang ghi một cuốn sổ về xe số chín.' },
      { who: 'you', text: "A notebook? What's in it?", vi: 'Sổ á? Trong đó ghi gì?' },
      { who: 'them', text: "Every time it's late, I write down how many minutes.", vi: 'Lần nào xe trễ, tôi cũng ghi lại trễ bao nhiêu phút.' },
      { who: 'you', text: 'So how late is it, usually?', vi: 'Vậy thường thì xe trễ bao lâu?' },
      { who: 'them', text: 'Seventeen minutes on average. Even more when it rains.', vi: 'Trung bình mười bảy phút. Trời mưa còn trễ hơn.' },
      { who: 'you', text: 'Wow. Who are you going to show it to?', vi: 'Chà. Bạn định đưa cho ai xem?' },
      { who: 'them', text: "The depot. I'm going to mail it to them on Monday.", vi: 'Bên trạm điều hành. Thứ Hai tôi sẽ gửi bưu điện cho bên đó.' },
      { who: 'you', text: 'Not a phone call, then?', vi: 'Không gọi điện à?' },
      { who: 'them', text: 'Of course not. And nobody can argue with a list.', vi: 'Tất nhiên là không. Mà chẳng ai cãi được một bản danh sách.' },
    ],
  },
];
