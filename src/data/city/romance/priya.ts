// priya · operations manager at Meridian's head office: courtship, wedding, married life and its drama
// (docs/marriage-plan.md §7, M4; the contract in ./index and core/town/romanceTypes Suitor, core/town/dramaTypes
// DramaPack). Canon: docs/city.md §7 "Priya", §8 `offer`, §10, §11, §23 and her own lines (data/city/episodesC.ts
// ct-priya-*, jobs/sideHana.ts): three phones (the green one is Mr Whitlock), never finishes a coffee, the stapler she and
// Sarah shared (Sarah says it was hers), Sarah the clever one and she the loud one, the job Sarah turned down four years
// ago and they never talked about properly, Hana at the information desk keeping her diary and her secrets, the Monday
// meeting at half nine on the pavement, room fourteen is a cupboard, a library book eleven weeks late, Mr Whitlock who
// names Sarah's town after a stop of the no. 9; Gianna's basket for phones until dessert, Sarah's soup at the window.
//
// Her way of being hurt, and the listening it tests: office-speak that hides the feeling ("let's take that offline",
// "action item", "I'll circle back", "noted"), said fast between phone calls. A quarrel is two talks at once (`threads`):
// "Priya to you" carries the real reproach in jargon, "Priya on the phone" is work; the learner must hear what the
// jargon really means. A cold day: business-like lines with the reason in one. She says to the learner the things she
// never said to Sarah. Hana is the one who sits the two down.
//
// Courted by a man: before her yes "tôi" / "bạn", after it she is "em" and he "anh". Everybody here speaks in a browser
// voice (no clips); Sarah comes up on the no. 9 for the wedding and is only narrated.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'priya',
  courtedBy: 'male',
  confess: {
    id: 'priya-confess',
    title: 'Một phút ở cửa trụ sở',
    scene: 'Bảy giờ tối, cửa trụ sở Meridian ở cuối phố Chợ. Priya vừa đi ra, hai tay hai điện thoại; bạn cầm một bó hoa.',
    lines: [
      { who: 'them', en: "Two minutes, I promise. Okay, one minute. What's that behind your back?", vi: 'Hai phút thôi, tôi hứa. Rồi, một phút. Sau lưng bạn có gì thế?' },
      { who: 'you', en: "These are for you. I'd like to be more than your lunch delivery.", vi: 'Hoa này tặng bạn. Tôi muốn được làm nhiều hơn người giao bữa trưa cho bạn.' },
      { who: 'narr', vi: 'Một trong ba cái điện thoại reo. Priya nhìn nó một giây, rồi tắt luôn.' },
      { who: 'them', en: "I just hung up on Mr Whitlock. I've never done that.", vi: 'Tôi vừa cúp máy ông Whitlock. Tôi chưa bao giờ làm thế.', cg: 'priya-cg-hung-up' },
      { who: 'them', en: "Let's take this offline. No, sorry, that's work. I mean yes.", vi: 'Mình bàn chuyện này riêng nhé. Không, xin lỗi, lại nói giọng công việc. Ý em là đồng ý.' },
      { who: 'you', en: 'Is that a yes, or an action item?', vi: 'Thế là đồng ý, hay là một đầu việc cần làm?' },
      { who: 'them', en: 'Both. Yes. Put it in my diary. Hana will be thrilled.', vi: 'Cả hai. Đồng ý. Ghi vào lịch của em đi. Hana sẽ mừng lắm.' },
      { who: 'them', en: 'And these are going on my desk, next to the cold coffee.', vi: 'Còn hoa này em để trên bàn, cạnh ly cà phê nguội.' },
    ],
  },
  dates: [
    {
      id: 'priya-date-1',
      title: 'Hẹn hò lần đầu: cái giỏ điện thoại',
      scene: 'Tối thứ Năm ở quán Ý của Gianna. Như mọi khi, Gianna thu điện thoại của khách vào một cái giỏ.',
      lines: [
        { who: 'them', en: "Gianna took all three phones. All three. I feel like I've lost an arm.", vi: 'Gianna thu cả ba cái điện thoại. Cả ba. Em thấy như mất một cánh tay.' },
        { who: 'you', en: 'You get them back at dessert. That is her rule.', vi: 'Tới món tráng miệng em mới được lấy lại. Luật của bà ấy mà.' },
        { who: 'them', en: 'That window table. Sarah cried into her soup there, her first week.', vi: 'Cái bàn cạnh cửa sổ kia. Tuần đầu đi làm, Sarah đã khóc vào bát súp ở đó.' },
        { who: 'them', en: 'I never told her I saw. I just ordered her a pudding.', vi: 'Em chưa bao giờ nói với cô ấy là em thấy. Em chỉ gọi cho cô ấy một đĩa bánh pudding.' },
        { who: 'narr', vi: 'Món tráng miệng tới, cái giỏ cũng tới. Priya không với lấy cái điện thoại nào.', cg: 'priya-cg-phone-basket' },
        { who: 'them', en: "Look at that. Dessert, and I haven't checked a single one.", vi: 'Nhìn này. Tới tráng miệng rồi mà em chưa xem cái nào.' },
        { who: 'you', en: 'Your coffee is here too. Will you finish it?', vi: 'Cà phê của em cũng tới rồi. Em có uống hết không?' },
        { who: 'them', en: "Tonight? I might. Don't hold your breath.", vi: 'Tối nay à? Có thể. Đừng trông chờ quá.' },
      ],
      choice: {
        after: 3,
        q: 'Priya vừa kể chuyện cũ về Sarah. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-1-a',
            en: "That's kind. Maybe tell her one day.",
            vi: 'Tử tế thật. Có khi một ngày nào đó em kể cho cô ấy nghe.',
            points: 20,
            reply: [{ who: 'them', en: 'Maybe. You make me want to say things out loud.', vi: 'Có lẽ. Ở cạnh anh, em lại muốn nói mọi thứ ra.' }],
          },
          {
            id: 'priya-date-1-b',
            en: 'You notice more than you let on.',
            vi: 'Em để ý nhiều hơn em tỏ ra đấy.',
            points: 15,
            reply: [{ who: 'them', en: "Don't tell anyone. I'm known for being loud.", vi: 'Đừng kể ai. Em nổi tiếng là đứa ồn ào mà.' }],
          },
          {
            id: 'priya-date-1-c',
            en: 'Can we talk about something other than work?',
            vi: 'Mình nói chuyện gì khác ngoài công việc được không?',
            points: 0,
            reply: [{ who: 'them', en: 'Oh. Right. Sorry. Noted.', vi: 'Ồ. Phải. Xin lỗi. Đã ghi nhận.' }],
          },
        ],
      },
    },
    {
      id: 'priya-date-2',
      title: 'Hẹn hò lần hai: mười hai phút không nghe máy',
      scene: 'Chiều Chủ nhật ở vòng đu quay bến cảng. Fay bán vé, cười với hai người.',
      lines: [
        { who: 'them', en: "Fay's sold tickets here nine years and never been up. Can you believe it?", vi: 'Fay bán vé ở đây chín năm mà chưa lên lần nào. Anh tin nổi không?' },
        { who: 'you', en: 'Have you ever been up?', vi: 'Em lên bao giờ chưa?' },
        { who: 'them', en: 'Once, my first year. With Sarah. We talked about work the whole way round.', vi: 'Một lần, năm đầu đi làm. Với Sarah. Cả vòng hai đứa chỉ nói chuyện công việc.' },
        { who: 'narr', vi: 'Cabin lên gần tới đỉnh. Một cái điện thoại rung trong túi Priya.' },
        { who: 'them', en: "That's the green phone. That's Mr Whitlock. I'm not answering.", vi: 'Điện thoại xanh lá. Ông Whitlock đấy. Em không nghe đâu.' },
        { who: 'you', en: 'Twelve minutes without work. Can you do it?', vi: 'Mười hai phút không công việc. Em làm được không?' },
        { who: 'them', en: 'Watch me. This is me, not answering. Very relaxed. Look.', vi: 'Nhìn em này. Đây là em, không nghe máy. Rất thư thái. Thấy chưa.', cg: 'priya-cg-ferris-wheel' },
        { who: 'narr', vi: 'Cô nắm chặt tay bạn cho tới lúc cabin chạm đất, và điện thoại rung thêm bốn lần.' },
      ],
    },
    {
      id: 'priya-date-3',
      title: 'Hẹn hò lần ba: chuyện chưa nói với Sarah',
      scene: 'Tối thứ Bảy ở chợ đêm bến cảng. Bà Mei đứng sau xửng hấp; xa xa, Marcus đang nói trên sân khấu.',
      lines: [
        { who: 'them', en: "Two portions, please, Mei. No, three. He's hungrier than he looks.", vi: 'Bà Mei ơi, cho cháu hai phần. À không, ba. Anh ấy đói hơn vẻ ngoài.' },
        { who: 'them', en: "I come here every Saturday. It's the only meal I ever finish.", vi: 'Thứ Bảy nào em cũng ra đây. Đây là bữa duy nhất em ăn hết.' },
        { who: 'you', en: 'And the coffee?', vi: 'Còn cà phê thì sao?' },
        { who: 'them', en: 'The coffee is a lost cause. Ask Hana. She keeps count.', vi: 'Cà phê thì hết thuốc chữa. Hỏi Hana đi. Cô ấy đếm từng ly.' },
        { who: 'them', en: "Can I tell you something I've never said out loud?", vi: 'Em kể anh nghe một chuyện em chưa từng nói ra nhé?' },
        { who: 'you', en: "Go on. I'm listening.", vi: 'Em kể đi. Anh nghe đây.' },
        { who: 'them', en: "I took the job Sarah turned down. Some days it feels borrowed.", vi: 'Em nhận công việc Sarah đã từ chối. Có hôm em thấy như mình đang đi mượn.', cg: 'priya-cg-borrowed-job' },
        { who: 'you', en: "It isn't borrowed. You made it yours. Loudly.", vi: 'Không phải đi mượn. Em đã biến nó thành của em. Một cách ồn ào.' },
        { who: 'them', en: 'Loudly. Yes. Thank you. Now eat before Mei tells us off.', vi: 'Ồn ào. Đúng. Cảm ơn anh. Giờ ăn đi kẻo bà Mei mắng.' },
      ],
    },
  ],
  proposal: {
    id: 'priya-proposal',
    title: 'Một mục trong chương trình họp',
    scene: 'Sáng thứ Hai, chín giờ hai mươi lăm, vỉa hè trước trụ sở Meridian. Năm phút nữa là buổi họp thứ Hai.',
    lines: [
      { who: 'them', en: 'Five minutes to the meeting. Whatever this is, make it quick.', vi: 'Năm phút nữa họp. Chuyện gì thì nói nhanh nhé.' },
      { who: 'you', en: 'One item on the agenda. Just one.', vi: 'Chỉ có một mục trong chương trình. Một thôi.' },
      { who: 'narr', vi: 'Bạn quỳ xuống trên vỉa hè. Sau ô kính quầy thông tin, Hana đứng bật dậy.' },
      { who: 'you', en: 'Priya, will you marry me? No phones. Just you.', vi: 'Priya, em lấy anh nhé? Không điện thoại. Chỉ có em.' },
      { who: 'them', en: 'Is this happening? On the pavement? Before the Monday meeting?', vi: 'Chuyện này có thật không? Trên vỉa hè? Trước buổi họp thứ Hai?', cg: 'priya-cg-pavement' },
      { who: 'them', en: "Yes. Yes! Action item, done. Oh, I'm going to cry.", vi: 'Có. Có chứ! Đầu việc, xong. Ôi, em sắp khóc rồi.' },
      { who: 'narr', vi: 'Ông Whitlock đi ngang, gật đầu cảm ơn cả hai một cách lịch sự, rồi đi thẳng vào trong.' },
      { who: 'them', en: "Hana knew. Hana always knows. She's crying behind the glass.", vi: 'Hana biết rồi. Hana lúc nào cũng biết. Cô ấy đang khóc sau ô kính kìa.' },
      { who: 'them', en: "Okay. Meeting. I'm going to be useless in it.", vi: 'Thôi. Họp. Lát nữa em sẽ chẳng làm được gì ra hồn.' },
    ],
  },
  vows: {
    id: 'priya-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay, gió nhẹ từ vịnh. Đồng nghiệp ở Meridian và người quen ở chợ đứng kín bờ kè.',
    lines: [
      { who: 'narr', vi: 'Sarah lên bằng chuyến xe số 9 đầu tiên, ngồi hàng ghế đầu, trong tay là cái dập ghim thắt nơ đỏ. Hana đứng cạnh, giữ cả ba cái điện thoại của Priya.' },
      { who: 'them', en: "I've written a lot of agendas. This one has one line.", vi: 'Em viết nhiều chương trình họp lắm rồi. Cái này chỉ có một dòng.', cg: 'priya-cg-wedding' },
      { who: 'them', en: 'I promise to finish every coffee you make me. Well, most of them.', vi: 'Em hứa sẽ uống hết mọi ly cà phê anh pha cho em. À, phần lớn thôi.' },
      { who: 'you', en: "I promise to keep asking, even when you say you're fine.", vi: 'Anh hứa sẽ cứ hỏi, kể cả khi em bảo em ổn.' },
      { who: 'narr', vi: 'Sarah vỗ tay trước tiên. Priya nhìn cô một lúc lâu, rồi cười to nhất bờ vịnh.' },
      { who: 'them', en: "No phones until dessert. That's Gianna's rule, and now it's ours.", vi: 'Không điện thoại cho tới món tráng miệng. Luật của Gianna, giờ là luật của mình.' },
    ],
  },
  daily: [
    {
      id: 'priya-daily-1',
      title: 'Ly cà phê nguội thứ ba',
      scene: 'Giữa buổi sáng ở trụ sở. Trên bàn Priya có ba cái ly, cái nào cũng còn một nửa.',
      lines: [
        { who: 'them', en: "Hana says this is my third cold coffee today. Don't.", vi: 'Hana bảo đây là ly cà phê nguội thứ ba hôm nay. Anh đừng nói gì.' },
        { who: 'you', en: "I didn't say a word.", vi: 'Anh có nói câu nào đâu.' },
        { who: 'them', en: 'You were thinking it. Loudly.', vi: 'Anh đang nghĩ thế. Nghĩ to lắm.' },
      ],
    },
    {
      id: 'priya-daily-2',
      title: 'Cái dập ghim',
      scene: 'Priya cầm cái dập ghim cũ, xoay xoay trong tay.',
      lines: [
        { who: 'them', en: 'Sarah rang. She wants the stapler back. Again.', vi: 'Sarah gọi. Cô ấy đòi lại cái dập ghim. Lại nữa.' },
        { who: 'you', en: 'Is it really hers?', vi: 'Nó có thật là của cô ấy không?' },
        { who: 'them', en: "On paper, maybe. In my heart, it's mine.", vi: 'Trên giấy tờ thì có lẽ. Trong lòng em thì nó là của em.' },
      ],
    },
    {
      id: 'priya-daily-3',
      title: 'Ba cái điện thoại',
      scene: 'Ba cái điện thoại xếp hàng trên bàn: xanh lá, đen, đỏ.',
      lines: [
        { who: 'them', en: 'Green is Whitlock, black is work, red is you.', vi: 'Xanh lá là ông Whitlock, đen là công việc, đỏ là anh.' },
        { who: 'you', en: 'Why am I the red one?', vi: 'Sao anh lại là cái màu đỏ?' },
        { who: 'them', en: 'Because the red one is the one I always pick up.', vi: 'Vì cái màu đỏ là cái em lúc nào cũng nghe.', cg: 'priya-cg-red-phone' },
      ],
    },
    {
      id: 'priya-daily-4',
      title: 'Lại phòng mười bốn',
      scene: 'Priya bước ra từ một cánh cửa hẹp ở hành lang, tóc dính mạng nhện.',
      lines: [
        { who: 'them', en: "I sat in room fourteen again. It's still a cupboard.", vi: 'Em lại ngồi nhầm phòng mười bốn. Nó vẫn là cái kho.' },
        { who: 'narr', vi: 'Hana bên quầy thông tin lấy tay che miệng cười.' },
        { who: 'them', en: "Don't laugh. Mr Whitlock once ordered four hundred chairs.", vi: 'Đừng cười. Có lần ông Whitlock còn đặt bốn trăm cái ghế.' },
      ],
      choice: {
        after: 2,
        q: 'Priya lại ngồi nhầm phòng. Bạn nói gì?',
        options: [
          {
            id: 'priya-daily-4-a',
            en: "I'll make you a little sign. Fourteen is a cupboard.",
            vi: 'Anh làm cho em một tấm biển nhỏ. Mười bốn là cái kho.',
            points: 20,
            reply: [{ who: 'them', en: 'Laminated, please. Hana will love it.', vi: 'Ép nhựa nhé. Hana sẽ thích lắm.' }],
          },
          {
            id: 'priya-daily-4-b',
            en: 'At least it was quiet in there.',
            vi: 'Ít ra trong đó cũng yên tĩnh.',
            points: 15,
            reply: [{ who: 'them', en: 'It was, actually. Ten whole minutes. Lovely.', vi: 'Ừ, công nhận. Trọn mười phút. Dễ chịu ghê.' }],
          },
          {
            id: 'priya-daily-4-c',
            en: 'How do you run a whole office?',
            vi: 'Thế mà em điều hành được cả một văn phòng à?',
            points: 0,
            reply: [{ who: 'them', en: 'Very well, thank you. Rooms are a separate issue.', vi: 'Rất tốt, cảm ơn anh. Phòng ốc là chuyện khác.' }],
          },
        ],
      },
    },
    {
      id: 'priya-daily-5',
      title: 'Thứ Sáu, bốn giờ mười',
      scene: 'Chiều thứ Sáu. Priya đứng nép ở cửa, nhìn về phía quầy của Hana.',
      lines: [
        { who: 'them', en: "It's ten past four on Friday. Sarah's ringing Hana now.", vi: 'Bốn giờ mười chiều thứ Sáu. Giờ này Sarah đang gọi cho Hana.' },
        { who: 'you', en: 'Do you ever pick up when she rings?', vi: 'Có bao giờ em nghe máy khi cô ấy gọi không?' },
        { who: 'them', en: "Never. I just listen from the doorway. Don't tell her.", vi: 'Không bao giờ. Em chỉ đứng ở cửa nghe thôi. Đừng kể với cô ấy.' },
      ],
    },
    {
      id: 'priya-daily-6',
      title: 'Về nhà đúng giờ',
      scene: 'Sáu giờ tối. Priya cầm ba cái điện thoại đã tắt, nhìn bạn nghi ngờ.',
      lines: [
        { who: 'them', en: 'Hana switched my phones off at six. All three.', vi: 'Sáu giờ Hana tắt hết điện thoại của em. Cả ba.' },
        { who: 'you', en: "Good. Dinner's ready.", vi: 'Tốt. Bữa tối xong rồi.' },
        { who: 'them', en: 'You two planned this together. I see. Noted.', vi: 'Hai người bày chuyện này với nhau. Em hiểu rồi. Đã ghi nhận.' },
      ],
    },
    {
      id: 'priya-daily-7',
      title: 'Sách thư viện',
      scene: 'Priya đặt máy xuống, mặt hơi ngượng.',
      lines: [
        { who: 'them', en: 'Mr Finch rang. Another library book, five weeks late.', vi: 'Ông Finch gọi. Thêm một cuốn sách thư viện, trễ năm tuần.' },
        { who: 'you', en: 'Not eleven weeks this time?', vi: 'Lần này không phải mười một tuần à?' },
        { who: 'them', en: "Five. I'm growing as a person.", vi: 'Năm thôi. Em đang tiến bộ đấy.' },
      ],
    },
    {
      id: 'priya-daily-8',
      title: 'Họp trên vỉa hè',
      scene: 'Sáng thứ Hai, đồng nghiệp đã đứng thành vòng trên vỉa hè trước trụ sở.',
      lines: [
        { who: 'them', en: 'Monday meeting at half nine. On the pavement, as usual.', vi: 'Họp thứ Hai lúc chín rưỡi. Trên vỉa hè, như mọi khi.' },
        { who: 'you', en: 'Why on the pavement?', vi: 'Sao lại họp trên vỉa hè?' },
        { who: 'them', en: "Whitlock likes fresh air. And it's shorter when it's cold.", vi: 'Ông Whitlock thích không khí trong lành. Mà trời lạnh thì họp ngắn hơn.' },
      ],
    },
  ],
};

/** Married, the learner down in the town: the day's call to Westbay. */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'priya-phone-1',
    title: 'Một cuộc gọi giữa hai cuộc gọi',
    scene: 'Bạn ở dưới thị trấn, gọi lên Westbay giữa giờ làm.',
    lines: [
      { who: 'them', en: "Hi! Hang on, other phone. No, I'm back. Hi.", vi: 'A lô! Khoan, máy kia. Rồi, em đây. Chào anh.' },
      { who: 'you', en: 'Busy day?', vi: 'Hôm nay bận không?' },
      { who: 'them', en: 'Three phones, no lunch. I love it. Mostly.', vi: 'Ba cái điện thoại, không bữa trưa. Em mê lắm. Phần lớn thời gian.' },
      { who: 'you', en: "Eat something. That's an action item.", vi: 'Ăn gì đi. Đó là một đầu việc đấy.' },
    ],
  },
  {
    id: 'priya-phone-2',
    title: 'Hỏi thăm Sarah',
    scene: 'Buổi chiều, Priya gọi xuống thị trấn.',
    lines: [
      { who: 'them', en: 'Did you see Sarah today? How did she look?', vi: 'Hôm nay anh có gặp Sarah không? Trông cô ấy thế nào?' },
      { who: 'you', en: 'Happy. She was at her window.', vi: 'Vui. Cô ấy ngồi bên cửa sổ của mình.' },
      { who: 'them', en: "Good. Don't tell her I asked. Again.", vi: 'Tốt. Đừng kể với cô ấy là em hỏi. Lại nữa.' },
    ],
  },
  {
    id: 'priya-phone-3',
    title: 'Chuyến xe đầu tiên',
    scene: 'Buổi tối, bạn gọi lên Westbay.',
    lines: [
      { who: 'you', en: "I'll come up on the nine tomorrow.", vi: 'Mai anh lên bằng xe số 9.' },
      { who: 'them', en: "The first bus? I'll ask Hana to clear my eight o'clock.", vi: 'Chuyến đầu à? Em sẽ nhờ Hana dời cuộc họp tám giờ của em.' },
      { who: 'you', en: "You have an eight o'clock on Saturday?", vi: 'Thứ Bảy mà em cũng có cuộc họp tám giờ à?' },
      { who: 'them', en: "I have an eight o'clock every day.", vi: 'Ngày nào em cũng có cuộc họp tám giờ.' },
    ],
  },
  {
    id: 'priya-phone-4',
    title: 'Một chuyện tốt',
    scene: 'Priya gọi xuống, nói rất nhanh.',
    lines: [
      { who: 'them', en: "Sorry, I've only got a minute. Whitlock's in the doorway.", vi: 'Xin lỗi, em chỉ có một phút. Ông Whitlock đang đứng ở cửa.' },
      { who: 'you', en: 'Then just tell me one nice thing.', vi: 'Thế thì kể anh nghe một chuyện vui thôi.' },
      { who: 'them', en: 'I finished a coffee today. All of it. Thinking of you.', vi: 'Hôm nay em uống hết một ly cà phê. Hết sạch. Vừa uống vừa nghĩ tới anh.' },
    ],
  },
];

// ───────────────────────────────────────── drama ─────────────────────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-priya-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-priya-${scene}-${n}`;

// ── meetings set in the day's talk ──

const promise1: DramaScene = {
  id: 'priya-promise-1',
  title: 'Một cái hẹn giữa hai cuộc gọi',
  scene: 'Giờ trưa ở cửa trụ sở. Priya nói nhanh, một tay vẫn cầm điện thoại.',
  lines: [
    L('p1', 1, 'them', "Okay, quick one. Tomorrow after work, I'm blocking out an hour for us.", 'Rồi, nói nhanh. Mai tan làm, em dành ra một tiếng cho hai đứa mình.'),
    L('p1', 2, 'them', "Let's meet at Mei's stall. Seven sharp. Dumplings are on me.", 'Mình gặp nhau ở sạp há cảo của bà Mei. Bảy giờ đúng. Em bao há cảo.'),
    L('p1', 3, 'them', "Not Sol's. Sol's is lanterns. You'll smell Mei's before you see it.", 'Không phải sạp Sol. Sạp Sol là lồng đèn. Sạp bà Mei thì ngửi thấy trước khi nhìn thấy.'),
    L('p1', 4, 'them', 'Sorry, green phone. Yes, Mr Whitlock. Noted.', 'Xin lỗi, điện thoại xanh lá. Vâng, ông Whitlock. Đã ghi nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Priya ở đâu',
          line: id('p1', 2),
          answer: 'mei',
          options: [
            { value: 'mei', label: 'Sạp há cảo của bà Mei' },
            { value: 'sol', label: 'Sạp lồng đèn của Sol' },
            { value: 'fay', label: 'Vòng đu quay' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'priya-promise-2',
  title: 'Hana ghi vào lịch',
  scene: 'Chiều, Priya đứng ở quầy của Hana, vừa ký giấy vừa nói.',
  lines: [
    L('p2', 1, 'them', "Hana's put us in my diary. Thursday evening, at Gianna's.", 'Hana đã ghi hai đứa mình vào lịch của em. Tối thứ Năm, ở quán Gianna.'),
    L('p2', 2, 'them', 'Table by the window. Phones in the basket, I know, I know.', 'Bàn cạnh cửa sổ. Điện thoại bỏ vào giỏ, em biết rồi, biết rồi.'),
    L('p2', 3, 'them', "If I'm late, it's Whitlock's fault. It's always Whitlock's fault.", 'Nếu em đến muộn thì là lỗi của ông Whitlock. Lúc nào cũng là lỗi của ông ấy.'),
    L('p2', 4, 'them', "Right. Seven o'clock. Action item. Go.", 'Rồi. Bảy giờ. Đầu việc. Đi đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Tối thứ Năm gặp Priya ở đâu',
          line: id('p2', 1),
          answer: 'gianna',
          options: [
            { value: 'gianna', label: 'Quán Ý của Gianna' },
            { value: 'bo', label: 'Quán karaoke của Bo' },
            { value: 'poppy', label: 'Tiệm bánh Twin Ovens' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'priya-kept-1',
  title: 'Đúng hẹn ở sạp há cảo',
  scene: 'Bảy giờ, chợ đêm. Priya ngồi trên cái ghế đẩu cạnh sạp bà Mei, hai tay không.',
  lines: [
    L('k1', 1, 'them', 'You found it! Told you. Just follow your nose.', 'Anh tìm được rồi! Em bảo rồi mà. Cứ theo mũi mà đi.'),
    L('k1', 2, 'them', 'I left all three phones with Hana. She practically pushed me out.', 'Em để cả ba cái điện thoại ở chỗ Hana. Cô ấy gần như đẩy em ra khỏi cửa.'),
    L('k1', 3, 'you', 'No phones at all? I need a photo of this.', 'Không cái điện thoại nào à? Anh phải chụp lại cảnh này.'),
    L('k1', 4, 'them', "A dozen dumplings. I'm going to finish every one. Watch me.", 'Mười hai cái há cảo. Em sẽ ăn hết từng cái. Nhìn em này.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Priya để điện thoại ở đâu?', options: [{ id: 'hana', vi: 'Gửi ở chỗ Hana' }, { id: 'bag', vi: 'Trong túi xách' }, { id: 'basket', vi: 'Trong giỏ ở quán Gianna' }], answer: 'hana', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'priya-kept-2',
  title: 'Đúng hẹn ở quán Gianna',
  scene: 'Quán Gianna tối thứ Năm. Priya đã ngồi sẵn ở bàn cạnh cửa sổ.',
  lines: [
    L('k2', 1, 'them', "There you are. Gianna's already got my phones. She didn't even ask.", 'Anh đây rồi. Gianna thu điện thoại của em rồi. Bà ấy chẳng thèm hỏi.'),
    L('k2', 2, 'them', 'I booked the window. My first booking ever that was not a meeting.', 'Em đặt bàn cạnh cửa sổ. Lần đầu tiên em đặt bàn mà không phải để họp.'),
    L('k2', 3, 'them', 'Hana says I am allowed two hours. She wrote it in pen.', 'Hana bảo em được phép hai tiếng. Cô ấy ghi bằng bút mực.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 3), q: 'Hana cho Priya bao lâu?', options: [{ id: 'two', vi: 'Hai tiếng' }, { id: 'ten', vi: 'Mười phút' }, { id: 'all', vi: 'Cả buổi tối' }], answer: 'two', hit: 'kept-q' },
  ],
};

// ── quarrels (to the learner and on the phone at once), cold days, apologies ──

const quarrelMissed: DramaScene = {
  id: 'priya-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau ở sảnh trụ sở. Priya vừa nói với bạn vừa nghe điện thoại; Hana ở quầy chuyển máy.',
  third: 'hana',
  lines: [
    L('qm', 1, 'them', "Morning. Quick one. Let's take yesterday offline, shall we?", 'Chào anh. Nói nhanh. Chuyện hôm qua mình để nói riêng nhé?'),
    L('qm', 2, 'them', 'Seven was in both our diaries. Only one of us actioned it.', 'Bảy giờ có trong lịch của cả hai đứa. Chỉ một đứa làm theo.'),
    L('qm', 3, 'them', "I'll circle back when I feel less like a cancelled meeting.", 'Em sẽ quay lại chuyện này khi nào em bớt thấy mình như một cuộc họp bị hủy.'),
    L('qm', 4, 'them', "Yes, Colin. No, Colin. Thursday's fine, Colin.", 'Vâng, Colin. Không, Colin. Thứ Năm được, Colin.'),
    L('qm', 5, 'them', "Send it over and I'll look at it before lunch.", 'Gửi qua đi, trước giờ trưa tôi xem.'),
    L('qm', 6, 'third', 'Priya, the black phone. Accounts again.', 'Chị Priya, điện thoại đen. Lại phòng kế toán.'),
    L('qm', 7, 'them', 'So. Any thoughts? Briefly.', 'Vậy. Anh có ý kiến gì không? Ngắn gọn thôi.'),
    L('qm', 8, 'you', "I didn't come last night. You waited, and I'm sorry.", 'Tối qua anh không tới. Em đã đợi, anh xin lỗi.'),
    L('qm', 9, 'you', 'Is Colin giving you trouble again?', 'Colin lại làm phiền em à?'),
    L('qm', 10, 'you', "Sure, let's talk about it later. You're busy.", 'Ừ, để sau nói. Em đang bận mà.'),
    L('qm', 11, 'them', "Okay. That's the whole meeting. Thank you.", 'Được. Cả buổi họp chỉ cần vậy. Cảm ơn anh.'),
    L('qm', 12, 'them', 'Colin is a phone call. You were a dinner.', 'Colin là một cuộc gọi. Còn anh là một bữa tối.'),
    L('qm', 13, 'them', "Later. Of course. Offline never means later, you know.", 'Để sau. Tất nhiên. Nói riêng đâu có nghĩa là để sau, anh biết mà.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Priya nói với bạn', lines: [id('qm', 1), id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Priya nghe điện thoại', lines: [id('qm', 4), id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là tối qua không tới, để Priya đợi', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Hỏi Colin có làm phiền không', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Đồng ý để sau hãy nói', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'priya-cold-missed',
  title: 'Priya đang giận',
  scene: 'Hôm sau nữa. Priya đi ngang qua bạn ở hành lang, mắt dán vào điện thoại.',
  lines: [
    L('cm', 1, 'them', 'Morning. Noted. Thanks.', 'Chào anh. Đã ghi nhận. Cảm ơn.'),
    L('cm', 2, 'them', "I've got back-to-back calls till eleven.", 'Em có các cuộc gọi liền nhau tới mười một giờ.'),
    L('cm', 3, 'them', 'Mei says hello, by the way. I had both portions.', 'À, bà Mei gửi lời chào. Em ăn cả hai phần.'),
    L('cm', 4, 'them', "Anyway. Let's touch base later.", 'Thôi. Lát nữa mình trao đổi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'priya-apology-missed',
  title: 'Xin lỗi Priya',
  scene: 'Bảy giờ tối, sảnh trụ sở đã vắng. Priya ngồi ở ghế chờ, ly cà phê nguội bên cạnh.',
  lines: [
    L('am', 1, 'you', 'Priya, have you got a minute? I want to say sorry.', 'Priya, em có một phút không? Anh muốn xin lỗi.'),
    L('am', 2, 'them', "Okay. Sorry for what? Be specific. I'm in operations.", 'Được rồi. Xin lỗi vì cái gì? Nói cụ thể. Em làm vận hành mà.'),
    L('am', 3, 'them', "For leaving me alone at Mei's with two plates.", 'Vì để em ngồi một mình ở sạp bà Mei với hai đĩa.'),
    L('am', 4, 'them', 'Thank you. Item closed. Come here.', 'Cảm ơn anh. Mục này đóng lại. Lại đây.'),
    L('am', 5, 'them', "Close. I'll mark it as partly done.", 'Gần đúng. Em đánh dấu là xong một phần.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2), id('am', 3)] },
    { kind: 'typed', line: id('am', 3), chunk: 'two plates', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'priya-quarrel-gift',
  title: 'Priya có vẻ ghen',
  scene: 'Thứ Hai, ngay sau buổi họp trên vỉa hè. Priya vừa nói vừa nghe điện thoại về ngân sách.',
  lines: [
    L('qg', 1, 'them', "Quick update from Friday's call. Sarah talked to Hana. Hana talked to me.", 'Cập nhật nhanh từ cuộc gọi thứ Sáu. Sarah nói với Hana. Hana nói với em.'),
    L('qg', 2, 'them', "Apparently you gave someone a present. A nice one. I'd have liked a heads-up.", 'Nghe nói anh tặng quà cho ai đó. Quà xịn. Lẽ ra em muốn được báo trước.'),
    L('qg', 3, 'them', 'Not a big deal. Just flagging it.', 'Không có gì to tát. Chỉ nêu ra thôi.'),
    L('qg', 4, 'them', "Hi, yes, I'm here. Which budget? The blue one?", 'Vâng, tôi đây. Ngân sách nào? Cái màu xanh dương à?'),
    L('qg', 5, 'them', 'No, push it to next month. Thanks, bye.', 'Không, dời sang tháng sau. Cảm ơn, chào.'),
    L('qg', 6, 'them', 'So. Is there anything I should know?', 'Vậy. Có gì em nên biết không?'),
    L('qg', 7, 'you', 'It was a present, nothing more. You should have heard it from me.', 'Chỉ là một món quà thôi. Lẽ ra em phải được nghe từ anh.'),
    L('qg', 8, 'you', 'Is the budget meeting going badly?', 'Họp ngân sách không ổn à?'),
    L('qg', 9, 'you', 'Why is Sarah talking about me?', 'Sao Sarah lại nói về anh?'),
    L('qg', 10, 'them', 'Thank you. Next time, me first. Not Hana.', 'Cảm ơn anh. Lần sau, em trước. Không phải Hana.'),
    L('qg', 11, 'them', "The budget's fine. I'm talking about the present.", 'Ngân sách ổn. Em đang nói chuyện món quà.'),
    L('qg', 12, 'them', "Sarah wasn't gossiping. She thought I already knew.", 'Sarah có buôn chuyện đâu. Cô ấy tưởng em biết rồi.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Priya nói với bạn', lines: [id('qg', 1), id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Priya nghe điện thoại', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Nói chỉ là món quà, nhận lẽ ra phải tự kể', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Hỏi buổi họp ngân sách có ổn không', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Hỏi sao Sarah lại kể chuyện mình', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'priya-cold-gift',
  title: 'Priya đang giận',
  scene: 'Hôm sau. Priya ngồi sau chồng giấy, cái dập ghim cũ trong tay.',
  lines: [
    L('cg', 1, 'them', "Hi. Can't talk. Budgets.", 'Chào anh. Không nói được. Ngân sách.'),
    L('cg', 2, 'them', 'Hana has ordered more staplers.', 'Hana đặt thêm dập ghim.'),
    L('cg', 3, 'them', "Nobody's bought me anything since the stapler. And that was Sarah's.", 'Từ cái dập ghim tới giờ chẳng ai mua gì cho em. Mà cái đó còn là của Sarah.'),
    L('cg', 4, 'them', 'Anyway. Noted. Moving on.', 'Thôi. Đã ghi nhận. Chuyển mục.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'priya-apology-gift',
  title: 'Xin lỗi Priya',
  scene: 'Cuối ngày, Priya đứng ở cửa sổ hành lang tầng ba.',
  lines: [
    L('ag', 1, 'you', 'I owe you an apology, Priya.', 'Anh nợ em một lời xin lỗi, Priya.'),
    L('ag', 2, 'them', 'Go on. Sorry for which part? I need specifics.', 'Nói đi. Xin lỗi vì phần nào? Em cần cụ thể.'),
    L('ag', 3, 'them', 'For letting me hear it from Hana, on a Friday, at ten past four.', 'Vì để em nghe chuyện đó từ Hana, vào thứ Sáu, lúc bốn giờ mười.'),
    L('ag', 4, 'them', 'Right. That I can sign off on. Come here.', 'Ừ. Cái đó em duyệt được. Lại đây.'),
    L('ag', 5, 'them', "Roughly. I'll accept it with comments.", 'Đại khái. Em chấp nhận, kèm góp ý.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2), id('ag', 3)] },
    { kind: 'typed', line: id('ag', 3), chunk: 'from Hana', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'priya-quarrel-outing',
  title: 'Priya có vẻ ghen',
  scene: 'Sáng ở sảnh trụ sở. Priya nghe điện thoại báo nhầm phòng họp, giữa câu quay sang bạn.',
  lines: [
    L('qo', 1, 'them', 'Small agenda point. You were in Westbay on Tuesday.', 'Một mục nhỏ. Thứ Ba anh có ở Westbay.'),
    L('qo', 2, 'them', "Up on the nine with someone, and you didn't book me in at all.", 'Lên bằng xe số 9 với người khác, mà chẳng xếp lịch gặp em chút nào.'),
    L('qo', 3, 'them', 'Rico drove you from the station. Rico tells everyone everything.', 'Rico chở anh từ ga. Rico kể hết mọi chuyện cho mọi người.'),
    L('qo', 4, 'them', 'Hello, Meridian. No, room four. Four. Not fourteen.', 'A lô, Meridian. Không, phòng bốn. Bốn. Không phải mười bốn.'),
    L('qo', 5, 'them', "Fourteen's a cupboard. Yes. Everyone does it.", 'Mười bốn là cái kho. Vâng. Ai cũng nhầm.'),
    L('qo', 6, 'them', 'So. Anything to add before I close this?', 'Vậy. Có gì bổ sung trước khi em kết thúc mục này không?'),
    L('qo', 7, 'you', "I was up here and didn't make time for you. Next time I will.", 'Anh lên đây mà không dành thời gian cho em. Lần sau anh sẽ dành.'),
    L('qo', 8, 'you', 'Rico talks too much. It was nothing.', 'Rico nói nhiều quá. Có gì đâu.'),
    L('qo', 9, 'you', 'Did someone book the wrong room?', 'Có ai đặt nhầm phòng à?'),
    L('qo', 10, 'them', "Good. I'll hold a slot for you. A long one.", 'Tốt. Em sẽ giữ một khung giờ cho anh. Thật dài.'),
    L('qo', 11, 'them', "Rico always talks too much. He's usually right, though.", 'Rico lúc nào cũng nói nhiều. Nhưng thường là đúng.'),
    L('qo', 12, 'them', 'Not the room. You. Tuesday. Westbay.', 'Không phải phòng. Anh. Thứ Ba. Westbay.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Priya nói với bạn', lines: [id('qo', 1), id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Priya nghe điện thoại', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Nhận là lên Westbay mà không dành thời gian cho Priya', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Đổ cho Rico nói nhiều', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Hỏi có ai đặt nhầm phòng', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'priya-cold-outing',
  title: 'Priya đang giận',
  scene: 'Hôm sau. Priya đứng ở quầy của Hana, lật cuốn lịch.',
  lines: [
    L('co', 1, 'them', 'Hi. Three meetings, no lunch.', 'Chào anh. Ba cuộc họp, không bữa trưa.'),
    L('co', 2, 'them', 'Whitlock called the town Hill Farm today.', 'Hôm nay ông Whitlock gọi thị trấn là Trang trại Đồi.'),
    L('co', 3, 'them', 'My diary had a gap on Tuesday. Nobody filled it.', 'Thứ Ba lịch của em có một khoảng trống. Chẳng ai lấp vào.'),
    L('co', 4, 'them', 'Anyway. Back to it.', 'Thôi. Làm tiếp.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'priya-apology-outing',
  title: 'Xin lỗi Priya',
  scene: 'Bạn lên bằng chuyến xe số 9 đầu tiên, đứng đợi Priya ở cửa trụ sở từ trước tám giờ.',
  lines: [
    L('ao', 1, 'you', 'I came up early. Just to say sorry.', 'Anh lên sớm. Chỉ để xin lỗi.'),
    L('ao', 2, 'them', 'Okay. What exactly are you apologising for?', 'Được. Chính xác anh xin lỗi vì cái gì?'),
    L('ao', 3, 'them', 'For being in Westbay all day and not one minute for me.', 'Vì ở Westbay cả ngày mà không dành cho em một phút.'),
    L('ao', 4, 'them', "Accepted. Next Tuesday, I'm in your diary. In pen.", 'Chấp nhận. Thứ Ba tới em có tên trong lịch anh. Bằng bút mực.'),
    L('ao', 5, 'them', "Mostly right. Let's call it a draft.", 'Đúng phần lớn. Coi như bản nháp.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2), id('ao', 3)] },
    { kind: 'typed', line: id('ao', 3), chunk: 'not one minute', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'priya-quarrel-neglect',
  title: 'Priya có chuyện muốn nói',
  scene: 'Trưa ở trụ sở. Một tuần nay bạn toàn hẹn "để sau". Priya kẹp điện thoại giữa vai và tai.',
  lines: [
    L('qn', 1, 'them', 'Quick check-in. Our last proper catch-up was a week ago.', 'Hỏi thăm nhanh. Lần cuối mình nói chuyện tử tế là một tuần trước.'),
    L('qn', 2, 'them', "I'm basically a weekly meeting you keep cancelling.", 'Em gần như là một cuộc họp hằng tuần mà anh cứ hủy.'),
    L('qn', 3, 'them', 'Yes, Dev. The printer on floor two. Again? Fine.', 'Vâng, Dev. Máy in tầng hai. Lại nữa à? Được.'),
    L('qn', 4, 'them', 'Tell it I said behave. Thanks.', 'Bảo nó là tôi dặn ngoan vào. Cảm ơn.'),
    L('qn', 5, 'them', "So. Thoughts? I've got two minutes.", 'Vậy. Ý anh thế nào? Em có hai phút.'),
    L('qn', 6, 'you', "I keep putting you off. I'm sorry. You come first.", 'Anh cứ hoãn em mãi. Anh xin lỗi. Em là trên hết.'),
    L('qn', 7, 'you', 'Is the printer broken again?', 'Máy in lại hỏng à?'),
    L('qn', 8, 'you', "Two minutes is fine. What's on the agenda?", 'Hai phút được. Có việc gì trong chương trình?'),
    L('qn', 9, 'them', 'Thank you. Lunch tomorrow. Actual lunch. With food.', 'Cảm ơn anh. Mai ăn trưa. Bữa trưa thật. Có đồ ăn.'),
    L('qn', 10, 'them', "The printer gets a call back. I don't.", 'Máy in còn được gọi lại. Em thì không.'),
    L('qn', 11, 'them', "You are. You've been on it all week.", 'Anh đấy. Anh nằm trong chương trình cả tuần rồi.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Priya nói với bạn', lines: [id('qn', 1), id('qn', 2)], key: id('qn', 2) },
        { label: 'Priya nghe điện thoại', lines: [id('qn', 3), id('qn', 4)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là cứ hoãn Priya mãi, xin lỗi', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Hỏi máy in lại hỏng à', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Hỏi trong chương trình có việc gì', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'priya-cold-neglect',
  title: 'Priya đang giận',
  scene: 'Hôm sau. Priya đang gõ máy, không ngẩng lên.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hi. Sorry, inbox.', 'Ồ. Chào anh. Xin lỗi, hộp thư.'),
    L('cn', 2, 'them', 'Hana says I should eat something.', 'Hana bảo em nên ăn gì đó.'),
    L('cn', 3, 'them', 'Even Colin rings me twice a day. Just saying.', 'Đến Colin còn gọi cho em ngày hai lần. Nói vậy thôi.'),
    L('cn', 4, 'them', 'Right. Next call.', 'Rồi. Cuộc gọi tiếp.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'priya-apology-neglect',
  title: 'Xin lỗi Priya',
  scene: 'Bạn gọi vào cái điện thoại đỏ. Priya nhấc máy ngay hồi chuông đầu.',
  lines: [
    L('an', 1, 'you', "It's me, on the red phone. I'm sorry.", 'Anh đây, gọi cái máy đỏ. Anh xin lỗi.'),
    L('an', 2, 'them', 'Sorry noted. Sorry for what, though?', 'Đã ghi nhận lời xin lỗi. Nhưng xin lỗi vì gì?'),
    L('an', 3, 'them', 'For a week of maybe later and never calling back.', 'Vì một tuần toàn để sau và không bao giờ gọi lại.'),
    L('an', 4, 'them', 'Okay. I missed you. There, I said it out loud.', 'Được. Em nhớ anh. Đấy, em nói ra rồi.'),
    L('an', 5, 'them', "Near enough. I'll circle back on the rest.", 'Gần đủ. Phần còn lại em sẽ quay lại sau.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2), id('an', 3)] },
    { kind: 'typed', line: id('an', 3), chunk: 'never calling back', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 5)], when: { hit: 'apology-words' } },
  ],
};

// ── a cool day, the birthday ──

const cool1: DramaScene = {
  id: 'priya-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Priya đi vội qua sảnh, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hi. Can't stop, there's a fire drill at three.", 'Chào anh. Không đứng lại được, ba giờ có diễn tập cứu hỏa.'),
    L('c1', 2, 'them', "Let's sync later. Or tomorrow. We'll see.", 'Để sau mình trao đổi. Hoặc mai. Để xem.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Ba giờ có gì?', options: [{ id: 'drill', vi: 'Diễn tập cứu hỏa' }, { id: 'meeting', vi: 'Họp với ông Whitlock' }, { id: 'bus', vi: 'Chuyến xe số 9' }], answer: 'drill', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'priya-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Priya thở dốc ở đầu cầu thang, không nhìn bạn.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. The lift is broken. I've done the stairs four times.", 'Ồ, anh đấy à. Thang máy hỏng. Em leo cầu thang bốn lần rồi.'),
    L('c2', 2, 'them', "I'm swamped. Don't wait for me tonight.", 'Em ngập việc. Tối nay đừng đợi em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Cái gì hỏng?', options: [{ id: 'lift', vi: 'Thang máy' }, { id: 'printer', vi: 'Máy in' }, { id: 'phone', vi: 'Điện thoại' }], answer: 'lift', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'priya-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Priya đứng trước bảng tin văn phòng, tay cầm cây bút đỏ.',
  lines: [
    L('bt', 1, 'them', 'Hana wants to put my birthday on the office board. Absolutely not.', 'Hana muốn ghi sinh nhật em lên bảng tin văn phòng. Tuyệt đối không.'),
    L('bt', 2, 'them', "It's the nineteenth of July. Write it down, don't announce it.", 'Là ngày mười chín tháng Bảy. Ghi lại thôi, đừng thông báo.'),
    L('bt', 3, 'them', 'And no cake in the office. The last one went to room fourteen.', 'Và không có bánh trong văn phòng. Cái lần trước bị mang nhầm vào phòng mười bốn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Priya',
          line: id('bt', 2),
          answer: '07-19',
          options: [
            { value: '07-19', label: '19 tháng 7' },
            { value: '07-09', label: '9 tháng 7' },
            { value: '06-19', label: '19 tháng 6' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'priya-birthday-day',
  title: 'Sinh nhật Priya',
  scene: 'Ngày mười chín tháng Bảy. Bạn đặt một ly giấy nhỏ lên bàn Priya.',
  lines: [
    L('bd', 1, 'them', "You remembered! And you didn't tell Hana. Did you?", 'Anh nhớ! Mà anh không kể với Hana. Phải không?'),
    L('bd', 2, 'them', 'A coffee. Small. Exactly the size I can finish.', 'Một ly cà phê. Nhỏ. Vừa đúng cỡ em uống hết được.'),
    L('bd', 3, 'you', 'Drink it while it is hot. Happy birthday.', 'Uống lúc còn nóng nhé. Chúc mừng sinh nhật em.'),
    L('bd', 4, 'them', 'First coffee I have finished on my birthday. Ever.', 'Ly cà phê đầu tiên em uống hết trong ngày sinh nhật. Từ trước tới giờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3), id('bd', 4)] },
    { kind: 'question', about: id('bd', 2), q: 'Quà là gì?', options: [{ id: 'coffee', vi: 'Một ly cà phê nhỏ' }, { id: 'cake', vi: 'Một chiếc bánh' }, { id: 'stapler', vi: 'Một cái dập ghim mới' }], answer: 'coffee', hit: 'birthday-q' },
  ],
};

// ── separation, mediation, a filing's three days ──

const separation: DramaScene = {
  id: 'priya-separation',
  title: 'Priya muốn nói chuyện nghiêm túc',
  scene: 'Tối, sảnh trụ sở tắt gần hết đèn. Priya ngồi đối diện bạn, ba cái điện thoại úp mặt xuống.',
  lines: [
    L('sp', 1, 'them', "I've been reviewing things. Us, I mean. Not budgets.", 'Em đã xem xét lại mọi chuyện. Ý em là chuyện mình. Không phải ngân sách.'),
    L('sp', 2, 'them', "I'm going to stay at Hana's for a few weeks. She has a spare room.", 'Em sẽ ở nhà Hana vài tuần. Cô ấy có phòng trống.'),
    L('sp', 3, 'them', "It's not a resignation. It's, um, a pause. I need one.", 'Không phải là xin nghỉ. Mà là, ừm, tạm dừng. Em cần thế.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Priya sẽ ở đâu?', options: [{ id: 'hana', vi: 'Phòng trống nhà Hana' }, { id: 'office', vi: 'Ngủ lại văn phòng' }, { id: 'sarah', vi: 'Xuống thị trấn ở với Sarah' }], answer: 'hana', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'priya-mediation',
  title: 'Hana ngồi ở giữa',
  scene: 'Sảnh trụ sở sau giờ làm. Hana tắt đèn quầy, kéo ba cái ghế lại gần nhau.',
  third: 'hana',
  lines: [
    L('md', 1, 'third', 'Phones on my desk, please. All of them. Yours too.', 'Điện thoại để hết lên bàn tôi. Tất cả. Cả của bạn nữa.'),
    L('md', 2, 'third', "I keep her diary. I know every evening she's cancelled for work.", 'Tôi giữ lịch của chị ấy. Tôi biết từng buổi tối chị ấy hủy vì công việc.'),
    L('md', 3, 'third', 'And she never says what she means. So ask her, slowly.', 'Và chị ấy không bao giờ nói thẳng điều mình nghĩ. Nên hãy hỏi chị ấy, từ từ.'),
    L('md', 4, 'them', 'I need someone to ask how I am, and wait for the real answer.', 'Em cần một người hỏi em có ổn không, rồi chờ câu trả lời thật.'),
    L('md', 5, 'them', 'Not fine, not busy. The real one. I never gave Sarah that either.', 'Không phải ổn, không phải bận. Câu thật. Em cũng chưa từng nói câu đó với Sarah.'),
    L('md', 6, 'third', "There. That's the most honest line in this diary.", 'Đấy. Đó là dòng thật lòng nhất trong cuốn lịch này.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Hana', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Priya', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Priya cần điều gì?', options: [{ id: 'ask', vi: 'Có người hỏi thăm và chờ câu trả lời thật' }, { id: 'work', vi: 'Bớt việc ở văn phòng' }, { id: 'town', vi: 'Chuyển xuống thị trấn ở' }], answer: 'ask', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `priya-consider-${n}`,
  title: (['Ngày cân nhắc đầu tiên', 'Ngày cân nhắc thứ hai', 'Ngày cân nhắc cuối cùng'] as const)[n - 1],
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
  'Ngày đầu sau khi nộp đơn. Priya vẫn đi làm như thường, ba cái điện thoại trên bàn.',
  ["I put the papers in my in-tray. They're still there.", 'Em để giấy tờ trong khay hồ sơ. Chúng vẫn nằm đó.'],
  ["So what's the next step? Honestly.", 'Vậy bước tiếp theo là gì? Nói thật đi.'],
  ["Take them out of the tray. Let's try again.", 'Lấy chúng ra khỏi khay đi. Mình thử lại.'],
  ["Let them go through. It's for the best.", 'Cứ để nó đi tiếp. Như vậy là tốt nhất.'],
  ['Okay. Slowly. One meeting at a time.', 'Được. Từ từ. Từng buổi một.'],
  ["Noted. I'll, um, process that.", 'Đã ghi nhận. Em sẽ, ừm, xử lý chuyện đó.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Hana dán một mảnh giấy nhớ lên màn hình của Priya.',
  ['Sarah rang on Friday. She asked how we were. I said fine.', 'Thứ Sáu Sarah gọi. Cô ấy hỏi hai đứa mình thế nào. Em bảo ổn.'],
  ['Next Friday, what do I tell her?', 'Thứ Sáu tới em nói gì với cô ấy?'],
  ["Tell her we're trying again. I want us back.", 'Bảo cô ấy là mình đang thử lại. Anh muốn mình quay lại.'],
  ["Tell her the truth. We're done.", 'Cứ nói thật với cô ấy. Mình hết rồi.'],
  ["Then I'll tell her myself. Properly, this time.", 'Vậy em sẽ tự nói với cô ấy. Lần này cho đàng hoàng.'],
  ["I will. She'll hear it in my voice anyway.", 'Em sẽ nói. Đằng nào nghe giọng em cô ấy cũng biết.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Priya đứng một mình trên vỉa hè trước trụ sở.',
  ["Tomorrow it's filed. Final version.", 'Mai là nộp xong. Bản cuối cùng.'],
  ['Anything to add? Last chance for comments.', 'Có gì bổ sung không? Cơ hội góp ý cuối cùng.'],
  ["Don't file it. Please. Stay with me.", 'Đừng nộp. Làm ơn. Ở lại với anh.'],
  ['File it. We did our best.', 'Cứ nộp đi. Mình đã cố hết sức rồi.'],
  ['Comment received. I was hoping for that one.', 'Đã nhận góp ý. Em đã mong đúng câu đó.'],
  ['We did. Look after yourself. Eat lunch.', 'Ừ. Anh giữ gìn sức khỏe nhé. Nhớ ăn trưa.'],
);

const parting: DramaScene = {
  id: 'priya-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Priya đứng lần cuối ở cửa trụ sở, Hana giả vờ bận ở quầy.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, you can still ring the red phone. I will pick up.', 'Dù thế nào, anh vẫn gọi vào cái máy đỏ được. Em sẽ nghe.'),
    L('pt', 2, 'them', 'Even in a meeting. Even with Whitlock in the doorway.', 'Kể cả lúc họp. Kể cả khi ông Whitlock đứng ở cửa.'),
    L('pt', 3, 'you', 'Thank you, Priya. Eat something, okay?', 'Cảm ơn em, Priya. Nhớ ăn gì đó nhé?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Priya hứa điều gì?', options: [{ id: 'red', vi: 'Vẫn nghe máy khi bạn gọi cái máy đỏ' }, { id: 'lunch', vi: 'Tuần nào cũng ăn trưa với bạn' }, { id: 'write', vi: 'Tối nào cũng nhắn tin cho bạn' }], answer: 'red', hit: 'parting-q' },
  ],
};

// ── as an ex ──

const reconcile: DramaScene = {
  id: 'priya-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều mưa. Bạn đứng trú dưới mái hiên trụ sở; Priya đi ra, tay không cầm điện thoại nào.',
  lines: [
    L('rc', 1, 'them', 'Gianna asked about you. She still keeps the basket by the window.', 'Gianna hỏi thăm anh. Bà ấy vẫn để cái giỏ cạnh cửa sổ.'),
    L('rc', 2, 'them', 'Once, three phones sat in it right through dessert. Nobody checked them.', 'Có lần ba cái điện thoại nằm trong đó suốt bữa tráng miệng. Chẳng ai xem.'),
    L('rc', 3, 'them', "I haven't managed that since. Not once.", 'Từ đó tới giờ em chưa làm được thế lần nào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Priya đang nhắc lại chuyện gì?', options: [{ id: 'gianna', vi: 'Buổi hẹn đầu ở quán Gianna, không đụng tới điện thoại' }, { id: 'wheel', vi: 'Mười hai phút trên vòng đu quay không nghe máy' }, { id: 'mei', vi: 'Bữa há cảo ở chợ đêm' }], answer: 'gianna', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'priya',
  mediator: 'hana',
  birthdayDate: '07-19',
  promises: [promise1, promise2],
  kept: [kept1, kept2],
  arcs: {
    missed: { quarrel: quarrelMissed, cold: coldMissed, apology: apologyMissed },
    gift: { quarrel: quarrelGift, cold: coldGift, apology: apologyGift },
    outing: { quarrel: quarrelOuting, cold: coldOuting, apology: apologyOuting },
    neglect: { quarrel: quarrelNeglect, cold: coldNeglect, apology: apologyNeglect },
  },
  birthday: { tell: birthdayTell, day: birthdayDay },
  cool: [cool1, cool2],
  separation,
  mediation,
  consider: [consider1, consider2, consider3],
  parting,
  ex: {
    greet: {
      you: [L('ex', 1, 'them', "Oh. Hello. Sorry, I'm on a call. Sort of.", 'Ồ. Chào anh. Xin lỗi, em đang nghe điện thoại. Kiểu vậy.'), L('ex', 2, 'them', 'You look well. Good. Noted.', 'Anh trông khỏe. Tốt. Đã ghi nhận.')],
      them: [L('ex', 3, 'them', "Hi. Hana says you're keeping well. Good.", 'Chào anh. Hana bảo anh vẫn khỏe. Tốt.'), L('ex', 4, 'them', "I'm better. Busy, but better.", 'Em đỡ hơn rồi. Bận, nhưng đỡ hơn.')],
      kind: [L('ex', 5, 'them', 'There you are! The red phone still rings for you.', 'Anh đây rồi! Cái máy đỏ vẫn reo khi anh gọi đấy.'), L('ex', 6, 'them', "Come in. Hana's got biscuits behind the desk.", 'Vào đi. Hana có bánh quy giấu dưới quầy.')],
    },
    reconcile,
  },
};
