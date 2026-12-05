// Tom's quick chats (docs/town.md §2): a lost tortoise's poster, his list of lists, letters to an old friend in the
// city, the quiz he will not read out, the lake clean-up. Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-board-1',
    placeId: 'board',
    level: 1,
    lines: [
      { who: 'them', text: "Can you believe it? Someone's covered every notice again.", vi: 'Bạn tin nổi không? Lại có người dán đè lên hết các thông báo.' },
      { who: 'you', text: 'Again? With what this time?', vi: 'Lại nữa à? Lần này dán cái gì?' },
      { who: 'them', text: 'A giant poster about a missing tortoise.', vi: 'Một tấm áp phích to đùng tìm con rùa bị lạc.' },
      { who: 'you', text: 'A tortoise? How far can a tortoise go?', vi: 'Rùa á? Rùa thì đi xa được bao nhiêu?' },
      { who: 'them', text: "That's what I said. He's been gone for thirteen days.", vi: 'Tôi cũng nói thế. Nó đi đâu mất mười ba ngày rồi.' },
      { who: 'you', text: 'Thirteen days! Poor thing.', vi: 'Mười ba ngày! Tội nghiệp.' },
      {
        who: 'them',
        text: "I didn't take it down. Somebody loves that tortoise.",
        vi: 'Tôi không gỡ nó xuống. Có người thương con rùa đó lắm.',
        alike: [{ kind: 'nt', heard: 'I did take it down. Somebody loves that tortoise.', vi: 'Tôi gỡ nó xuống rồi. Có người thương con rùa đó lắm.' }],
      },
      { who: 'you', text: "You're a good man, Tom.", vi: 'Bạn tốt bụng thật, Tom.' },
      { who: 'them', text: "So I've put my notice on top of it. Much fairer.", vi: 'Nên tôi dán thông báo của tôi lên trên nó. Công bằng hơn hẳn.' },
    ],
  },
  {
    id: 'qc-board-2',
    placeId: 'board',
    level: 1,
    lines: [
      { who: 'them', text: "Morning! Give me a second. I'm finishing a list.", vi: 'Chào buổi sáng! Đợi tôi một giây. Tôi đang viết nốt danh sách.' },
      { who: 'you', text: 'What kind of list is it?', vi: 'Danh sách gì thế?' },
      { who: 'them', text: 'A list of all my other lists. There are nineteen of them.', vi: 'Danh sách của mọi danh sách khác. Có mười chín cái.' },
      { who: 'you', text: 'Nineteen lists? What are they all for?', vi: 'Mười chín danh sách? Để làm gì thế?' },
      { who: 'them', text: "Shopping, chores, birthdays, and things I've forgotten to do.", vi: 'Đi chợ, việc nhà, sinh nhật, và những việc tôi quên chưa làm.' },
      { who: 'you', text: "Isn't that a lot to carry around?", vi: 'Mang theo nhiều thế không nặng à?' },
      { who: 'them', text: 'It is. Last week I lost the list of my lists.', vi: 'Nặng thật. Tuần trước tôi làm mất cái danh sách các danh sách.' },
      { who: 'you', text: 'Oh no. What did you do?', vi: 'Ôi không. Thế bạn làm sao?' },
      { who: 'them', text: "I made a new one. It's my favorite thing to do.", vi: 'Tôi làm cái mới. Đó là việc tôi thích làm nhất.' },
    ],
  },
  {
    id: 'qc-board-3',
    placeId: 'board',
    level: 2,
    lines: [
      { who: 'them', text: 'Do you know where I can buy stamps around here?', vi: 'Bạn biết quanh đây mua tem ở đâu không?' },
      { who: 'you', text: "Try Ben's shop. Who are you writing to?", vi: 'Thử tiệm của Ben xem. Bạn viết thư cho ai thế?' },
      { who: 'them', text: "An old friend in the city. We've written to each other since we were nine.", vi: 'Một người bạn cũ trên thành phố. Bọn tôi viết thư cho nhau từ hồi chín tuổi.' },
      { who: 'you', text: 'Real letters? With a pen?', vi: 'Thư thật á? Viết bằng bút?' },
      { who: 'them', text: "Yes, by hand. He says my handwriting's getting worse.", vi: 'Ừ, viết tay. Cậu ấy bảo chữ tôi ngày càng xấu.' },
      { who: 'you', text: 'Why not send a message instead?', vi: 'Sao không nhắn tin cho nhanh?' },
      {
        who: 'them',
        text: "Because you can't keep a message in a shoebox.",
        vi: 'Vì tin nhắn thì đâu cất vào hộp giày được.',
        alike: [{ kind: 'can', heard: 'Because you can keep a message in a shoebox.', vi: 'Vì tin nhắn cũng cất vào hộp giày được mà.' }],
      },
      { who: 'you', text: 'Fair point. Do you keep his letters?', vi: 'Cũng phải. Bạn có giữ thư của bạn ấy không?' },
      { who: 'them', text: 'Every one of them. Three shoeboxes full, and counting.', vi: 'Giữ hết. Đầy ba hộp giày rồi, còn nữa.' },
    ],
  },
  {
    id: 'qc-board-4',
    placeId: 'board',
    level: 2,
    lines: [
      { who: 'them', text: 'Are you coming to quiz night? I wrote all the questions.', vi: 'Bạn có đến đêm đố vui không? Câu hỏi là tôi soạn hết đấy.' },
      { who: 'you', text: 'Maybe. Are they hard?', vi: 'Có thể. Câu hỏi khó không?' },
      { who: 'them', text: "Some are. There's one about the oldest tree in town.", vi: 'Có câu khó. Có một câu về cây cổ thụ già nhất thị trấn.' },
      { who: 'you', text: 'So you will be reading them out?', vi: 'Thế bạn sẽ đọc câu hỏi à?' },
      {
        who: 'them',
        text: "Me? No. I can't stand up in front of a crowd.",
        vi: 'Tôi á? Không. Tôi không dám đứng trước đám đông.',
        alike: [{ kind: 'can', heard: 'Me? No. I can stand up in front of a crowd.', vi: 'Tôi á? Không. Đứng trước đám đông thì tôi đứng được.' }],
      },
      { who: 'you', text: 'Then who is going to read them?', vi: 'Thế ai sẽ đọc?' },
      { who: 'them', text: "Leo's doing it. He's got the voice for it.", vi: 'Leo đọc. Cậu ấy có chất giọng hợp lắm.' },
      { who: 'you', text: 'And what will you do?', vi: 'Còn bạn làm gì?' },
      { who: 'them', text: "I'll sit at the back and add up the points.", vi: 'Tôi ngồi ở cuối phòng cộng điểm.' },
    ],
  },
  {
    id: 'qc-board-5',
    placeId: 'board',
    level: 3,
    lines: [
      { who: 'them', text: "Big news. We're cleaning up around the lake on Sunday.", vi: 'Tin lớn đây. Chủ nhật này bọn tôi dọn dẹp quanh hồ.' },
      { who: 'you', text: 'Sounds good. How many people are coming?', vi: 'Hay đấy. Có bao nhiêu người đến?' },
      { who: 'them', text: "Last year, only seventeen. This year I'm hoping for more.", vi: 'Năm ngoái chỉ có mười bảy người. Năm nay tôi mong đông hơn.' },
      { who: 'you', text: "I'll come. What should I bring?", vi: 'Tôi sẽ đến. Tôi nên mang gì?' },
      { who: 'them', text: "Gloves, if you've got them. I've bought a hundred bags.", vi: 'Găng tay, nếu bạn có. Tôi mua cả trăm cái túi rồi.' },
      { who: 'you', text: "A hundred? That's a lot of rubbish.", vi: 'Cả trăm? Nhiều rác thế à?' },
      { who: 'them', text: "Last time we found a bike, a boot and somebody's false teeth.", vi: 'Lần trước bọn tôi tìm thấy một chiếc xe đạp, một chiếc ủng và một hàm răng giả.' },
      { who: 'you', text: 'Teeth? Did anyone come for them?', vi: 'Răng á? Có ai đến nhận không?' },
      { who: 'them', text: "Not yet. I don't think anyone wants them back.", vi: 'Chưa. Chắc chẳng ai muốn lấy lại đâu.' },
    ],
  },
];
