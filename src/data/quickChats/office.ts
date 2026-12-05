// Sarah's quick chats (docs/town.md §2): the learner's busy coworker at the branch office: a forgotten lunch, the
// yogurt thief, her endless to-do list, the Friday call to head office, the director who never gets the town's name
// right. She says "tôi" and "bạn". Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-office-1',
    placeId: 'office',
    level: 1,
    lines: [
      { who: 'them', text: "Don't laugh. I left my lunch on the kitchen table again.", vi: 'Đừng cười nhé. Tôi lại để quên hộp cơm trên bàn bếp ở nhà.' },
      { who: 'you', text: 'Again? What was it today?', vi: 'Lại nữa à? Hôm nay là món gì?' },
      { who: 'them', text: 'Soup. Really good soup. I made it last night.', vi: 'Súp. Súp ngon cực. Tôi nấu từ tối qua.' },
      { who: 'you', text: 'Do you want half my sandwich?', vi: 'Bạn ăn nửa cái bánh mì kẹp của tôi không?' },
      { who: 'them', text: "Are you sure? I don't want to steal your lunch.", vi: 'Chắc không? Tôi không muốn ăn mất phần của bạn đâu.' },
      { who: 'you', text: "Go on. It's cheese and tomato.", vi: 'Ăn đi. Phô mai với cà chua đấy.' },
      { who: 'them', text: "My dad grows tomatoes. He'd talk to you about them for hours.", vi: 'Bố tôi trồng cà chua. Ông mà gặp bạn là nói chuyện cà chua cả buổi.' },
      { who: 'you', text: "Ha. I'd actually listen.", vi: 'Ha. Tôi nghe thật đấy chứ.' },
      { who: 'them', text: "Thanks for this. Next time, lunch is on me, I promise.", vi: 'Cảm ơn nhé. Lần sau tôi mời bữa trưa, hứa đấy.' },
    ],
  },
  {
    id: 'qc-office-2',
    placeId: 'office',
    level: 1,
    lines: [
      { who: 'them', text: "Okay, somebody's been eating my yogurts. Was it you?", vi: 'Được rồi, có người cứ ăn vụng sữa chua của tôi. Có phải bạn không?' },
      { who: 'you', text: "Not me! I don't even like yogurt.", vi: 'Không phải tôi! Tôi còn chẳng thích sữa chua.' },
      { who: 'them', text: 'I wrote my name on every single one of them.', vi: 'Tôi đã viết tên mình lên từng hộp một.' },
      { who: 'you', text: "Maybe it's someone who can't read.", vi: 'Chắc là ai đó không biết đọc.' },
      {
        who: 'them',
        text: "Ha. Or someone who can read and just doesn't care.",
        vi: 'Ha. Hoặc ai đó biết đọc mà chẳng thèm quan tâm.',
        alike: [{ kind: 'can', heard: "Ha. Or someone who can't read and just doesn't care.", vi: 'Ha. Hoặc ai đó không biết đọc, lại còn chẳng thèm quan tâm.' }],
      },
      { who: 'you', text: "So what's the plan?", vi: 'Vậy bạn tính sao?' },
      { who: 'them', text: 'A note on the fridge. A very polite, very angry note.', vi: 'Dán giấy lên tủ lạnh. Một lời nhắn rất lịch sự, mà rất giận dữ.' },
      { who: 'you', text: 'Or you could just hide them.', vi: 'Hoặc bạn giấu chúng đi là xong.' },
      { who: 'them', text: "Hide them? Oh, that's evil. I love it.", vi: 'Giấu đi á? Ôi, thâm hiểm thật. Tôi thích.' },
    ],
  },
  {
    id: 'qc-office-3',
    placeId: 'office',
    level: 2,
    lines: [
      { who: 'them', text: 'Hang on, let me add that to my list.', vi: 'Khoan, để tôi thêm việc đó vào danh sách.' },
      { who: 'you', text: 'How many lists have you got?', vi: 'Bạn có bao nhiêu danh sách vậy?' },
      { who: 'them', text: "Just one a day. But it's usually about two pages long.", vi: 'Mỗi ngày một cái thôi. Mà thường dài cỡ hai trang.' },
      { who: 'you', text: "Two pages? What's on it today?", vi: 'Hai trang á? Hôm nay có gì trong đó?' },
      { who: 'them', text: 'Call the printer man, answer forty emails, and buy milk.', vi: 'Gọi thợ sửa máy in, trả lời bốn mươi cái email, rồi mua sữa.' },
      { who: 'you', text: 'And do you finish it every day?', vi: 'Thế ngày nào bạn cũng làm hết à?' },
      {
        who: 'them',
        text: "Never. I can't remember the last time I finished one.",
        vi: 'Chưa bao giờ. Tôi chẳng nhớ nổi lần cuối mình làm xong một cái là khi nào.',
        alike: [{ kind: 'can', heard: 'Never. I can remember the last time I finished one.', vi: 'Chưa bao giờ. Tôi vẫn nhớ rõ lần cuối mình làm xong một cái.' }],
      },
      { who: 'you', text: 'So what happens to the rest?', vi: 'Thế mấy việc còn lại thì sao?' },
      { who: 'them', text: "It all goes on tomorrow's list. Crossing things off still feels amazing.", vi: 'Chuyển hết sang danh sách ngày mai. Mà gạch được một việc vẫn sướng lắm.' },
    ],
  },
  {
    id: 'qc-office-4',
    placeId: 'office',
    level: 2,
    lines: [
      { who: 'them', text: "Is it ten past four? Sorry, I've got to call head office.", vi: 'Bốn giờ mười rồi à? Xin lỗi, tôi phải gọi lên trụ sở chính.' },
      { who: 'you', text: 'Right now? Is something wrong?', vi: 'Ngay bây giờ á? Có chuyện gì à?' },
      { who: 'them', text: 'No, I call them every Friday at ten past four.', vi: 'Không, thứ Sáu nào tôi cũng gọi cho họ lúc bốn giờ mười.' },
      { who: 'you', text: 'Every Friday? For how long?', vi: 'Thứ Sáu nào cũng gọi á? Bao lâu rồi?' },
      { who: 'them', text: "Eight years. If I didn't, they'd think I'd quit.", vi: 'Tám năm rồi. Không gọi là trên đó tưởng tôi nghỉ việc rồi.' },
      { who: 'you', text: 'What do you even talk about?', vi: 'Hai bên nói chuyện gì vậy?' },
      { who: 'them', text: "The week's numbers first, and then the weather up there.", vi: 'Số liệu trong tuần trước, rồi tới thời tiết trên đó.' },
      { who: 'you', text: 'The weather? Really?', vi: 'Thời tiết á? Thật hả?' },
      { who: 'them', text: "Hana always guesses it's raining here. She's usually right.", vi: 'Lần nào Hana cũng đoán ở đây đang mưa. Mà thường là đoán trúng.' },
    ],
  },
  {
    id: 'qc-office-5',
    placeId: 'office',
    level: 3,
    lines: [
      { who: 'them', text: "Guess what Mr Whitlock called our town at Monday's meeting?", vi: 'Đoán xem ở cuộc họp hôm thứ Hai, ông Whitlock gọi thị trấn mình là gì?' },
      { who: 'you', text: "Who's Mr Whitlock?", vi: 'Ông Whitlock là ai?' },
      { who: 'them', text: "The big boss up in Westbay. He's signed my forms for eight years.", vi: 'Sếp lớn trên Westbay. Tám năm nay ông ấy ký giấy tờ cho tôi.' },
      { who: 'you', text: 'And he still gets the name wrong?', vi: 'Vậy mà ông ấy vẫn gọi sai tên à?' },
      { who: 'them', text: 'Every single time. This week it was Old Bridge.', vi: 'Lần nào cũng sai. Tuần này thành Old Bridge.' },
      { who: 'you', text: 'Did you correct him?', vi: 'Bạn có sửa cho ông ấy không?' },
      { who: 'them', text: 'I tried. He thanked me and called it Oak Bridge instead.', vi: 'Tôi có sửa. Ông ấy cảm ơn tôi, xong lại gọi thành Oak Bridge.' },
      { who: 'you', text: "Maybe he's doing it on purpose.", vi: 'Có khi ông ấy cố tình đấy.' },
      { who: 'them', text: "That's what I keep telling Hana. She's keeping a list of them.", vi: 'Tôi cứ nói thế với Hana suốt. Cô ấy đang ghi lại hết mấy cái tên đó.' },
    ],
  },
];
