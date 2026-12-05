// Kim's quick chats (docs/town.md §2): the town clinic's doctor off the record (her handwriting, sleeping at the
// cinema, numbers read digit by digit, Grace the old nurse, a brave six-year-old); she says "tôi" and calls the
// learner "bạn". Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-clinic-1',
    placeId: 'clinic',
    level: 1,
    lines: [
      {
        who: 'them',
        text: "Can you read this word for me? I can't read it myself.",
        vi: 'Bạn đọc giúp tôi chữ này được không? Chính tôi cũng không đọc nổi.',
        alike: [{ kind: 'can', heard: 'Can you read this word for me? I can read it myself.', vi: 'Bạn đọc giúp tôi chữ này được không? Tôi tự đọc được mà.' }],
      },
      { who: 'you', text: 'Let me see. Does it say cake?', vi: 'Để tôi xem. Có phải chữ bánh không?' },
      { who: 'them', text: "It's either a shopping list or a note about a patient.", vi: 'Nó hoặc là danh sách đi chợ, hoặc là ghi chú về một bệnh nhân.' },
      { who: 'you', text: "That's a big difference, Kim.", vi: 'Hai cái đó khác nhau xa đấy, Kim.' },
      { who: 'them', text: 'I know. My old teacher said I had terrible handwriting.', vi: 'Tôi biết. Thầy cũ của tôi bảo chữ tôi xấu kinh khủng.' },
      { who: 'you', text: 'Maybe type your notes instead?', vi: 'Hay bạn đánh máy ghi chú đi?' },
      { who: 'them', text: 'I tried that, but I type even slower than I write.', vi: 'Tôi thử rồi, nhưng tôi gõ phím còn chậm hơn viết.' },
      { who: 'you', text: 'So what do you do?', vi: 'Thế bạn làm sao?' },
      { who: 'them', text: 'I just ask the patients what I meant. It usually works.', vi: 'Tôi cứ hỏi bệnh nhân xem ý tôi là gì. Thường thì cũng ổn.' },
    ],
  },
  {
    id: 'qc-clinic-2',
    placeId: 'clinic',
    level: 1,
    lines: [
      { who: 'them', text: "Don't tell Zoe, but I fell asleep at the cinema again.", vi: 'Đừng kể với Zoe nhé, tôi lại ngủ quên trong rạp phim rồi.' },
      { who: 'you', text: 'Again? How long did you last?', vi: 'Lại nữa à? Bạn trụ được bao lâu?' },
      { who: 'them', text: 'About twenty minutes. Then I woke up during the credits.', vi: 'Khoảng hai mươi phút. Tỉnh dậy thì phim đã chạy chữ cuối.' },
      { who: 'you', text: 'So how did the film end?', vi: 'Vậy phim kết thúc thế nào?' },
      { who: 'them', text: 'No idea. I told everyone it was great, though.', vi: 'Chịu. Nhưng tôi vẫn bảo mọi người là phim hay lắm.' },
      { who: 'you', text: 'Ha! Long week at work?', vi: 'Ha! Tuần này làm việc mệt hả?' },
      {
        who: 'them',
        text: "Every week's a long one. I should've gone home to bed.",
        vi: 'Tuần nào chẳng mệt. Lẽ ra tôi nên về nhà đi ngủ.',
        alike: [{ kind: 'have', heard: "Every week's a long one. I should go home to bed.", vi: 'Tuần nào chẳng mệt. Giờ tôi phải về nhà đi ngủ thôi.' }],
      },
      { who: 'you', text: 'Next time, pick a comedy.', vi: 'Lần sau chọn phim hài đi.' },
      { who: 'them', text: "Good idea. Nobody can fall asleep while they're laughing.", vi: 'Ý hay. Đang cười thì ai mà ngủ được.' },
    ],
  },
  {
    id: 'qc-clinic-3',
    placeId: 'clinic',
    level: 2,
    lines: [
      { who: 'them', text: 'Have you noticed I read out numbers one digit at a time?', vi: 'Bạn có để ý là tôi đọc số theo từng chữ số một không?' },
      { who: 'you', text: 'Yes, I have. Is there a reason?', vi: 'Có, tôi có để ý. Có lý do gì không?' },
      { who: 'them', text: 'A pharmacist rang me once and said fifteen drops a day.', vi: 'Có lần một dược sĩ gọi cho tôi, dặn mỗi ngày mười lăm giọt.' },
      { who: 'you', text: 'Okay. And what did you hear?', vi: 'Rồi. Thế bạn nghe ra thế nào?' },
      { who: 'them', text: 'A much bigger number. I nearly wrote it down, too.', vi: 'Một con số lớn hơn nhiều. Suýt nữa tôi ghi luôn vào sổ.' },
      { who: 'you', text: 'Oh no. Was the patient okay?', vi: 'Ôi. Bệnh nhân có sao không?' },
      { who: 'them', text: 'She was fine. I checked it twice before I gave her anything.', vi: 'Không sao cả. Tôi kiểm tra hai lần rồi mới đưa thuốc cho bà ấy.' },
      { who: 'you', text: "So that's why you go so slowly.", vi: 'Thì ra vì thế mà bạn đọc chậm vậy.' },
      { who: 'them', text: "Exactly. It's a bit boring, but it keeps people safe.", vi: 'Chính xác. Hơi nhàm, nhưng giữ cho mọi người an toàn.' },
    ],
  },
  {
    id: 'qc-clinic-4',
    placeId: 'clinic',
    level: 2,
    lines: [
      { who: 'them', text: 'Do you know Grace? She was a nurse for forty years.', vi: 'Bạn biết bà Grace không? Bà ấy làm y tá bốn mươi năm đấy.' },
      { who: 'you', text: "Grace? I've met her once or twice.", vi: 'Bà Grace á? Tôi gặp bà một hai lần rồi.' },
      { who: 'them', text: 'She still tells me off when my bandages are messy.', vi: 'Băng bó mà ẩu là bà ấy vẫn mắng tôi.' },
      { who: 'you', text: 'Ha. Even now?', vi: 'Ha. Đến giờ vẫn thế à?' },
      { who: 'them', text: 'Yesterday she made me do one again. Corners like envelopes, she said.', vi: 'Hôm qua bà bắt tôi băng lại lần nữa. Bà bảo góc phải gấp như phong bì.' },
      { who: 'you', text: 'Was it better the second time?', vi: 'Lần thứ hai có đẹp hơn không?' },
      { who: 'them', text: 'Much better. She gave me a biscuit, so I think she was pleased.', vi: 'Đẹp hơn nhiều. Bà cho tôi một cái bánh quy, chắc là bà hài lòng.' },
      { who: 'you', text: 'A biscuit from Grace is high praise.', vi: 'Được bà Grace cho bánh quy là khen lắm rồi đấy.' },
      { who: 'them', text: "From Grace, that's basically a medal. I'm not going to eat it.", vi: 'Từ bà Grace thì gần như là huân chương. Tôi còn chẳng nỡ ăn.' },
    ],
  },
  {
    id: 'qc-clinic-5',
    placeId: 'clinic',
    level: 3,
    lines: [
      { who: 'them', text: 'I had the bravest patient this morning. He was only six.', vi: 'Sáng nay tôi gặp một bệnh nhân dũng cảm nhất. Cậu bé mới sáu tuổi.' },
      { who: 'you', text: 'Six? What was wrong with him?', vi: 'Sáu tuổi á? Bé bị sao thế?' },
      { who: 'them', text: "Just a vaccine, but he'd been crying the whole way over.", vi: 'Chỉ tiêm vắc-xin thôi, mà bé khóc suốt dọc đường đi khám.' },
      { who: 'you', text: 'Poor thing. How did you calm him down?', vi: 'Tội bé. Bạn dỗ bé thế nào?' },
      { who: 'them', text: 'I told him the needle was more scared than he was.', vi: 'Tôi bảo bé là cái kim còn sợ hơn cả bé.' },
      { who: 'you', text: 'Ha! Did he believe you?', vi: 'Ha! Bé có tin không?' },
      { who: 'them', text: "He was laughing so hard he didn't even notice it.", vi: 'Bé cười nhiều quá, chẳng để ý gì luôn.' },
      { who: 'you', text: "That's a clever trick.", vi: 'Mẹo hay thật.' },
      { who: 'them', text: 'I learned it from my old teacher. It works on grown-ups, too.', vi: 'Tôi học được từ thầy cũ. Dùng với người lớn cũng hiệu nghiệm.' },
    ],
  },
];
