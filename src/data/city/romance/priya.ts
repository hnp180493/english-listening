// priya · operations manager at Meridian's head office: courtship, wedding, married life and its drama
// (docs/marriage-plan.md §7, M4; the contract in ./index and core/town/romanceTypes Suitor, core/town/dramaTypes
// DramaPack). Canon: docs/city.md §7 "Priya", §8 `offer`, §10, §11, §23 and her own lines (data/city/episodesC.ts
// ct-priya-*, jobs/sideHana.ts): three phones (the green one is Mr Whitlock), never finishes a coffee, the stapler she and
// Sarah shared (Sarah says it was hers), Sarah the clever one and she the loud one, the job Sarah turned down four years
// ago and they never talked about properly, Hana at the information desk keeping her diary and her secrets, the Monday
// meeting at half nine on the pavement, room fourteen is a cupboard, a library book eleven weeks late, Mr Whitlock who
// names Sarah's town after a stop of the no. 9; Gianna's basket for phones until dessert, Sarah's soup at the window.
//
// Her wound (planted at Mei's on date 3, paid off by Sarah's note on date 9, the proposal and the vows): she took the
// job Sarah turned down, and some days it feels borrowed; so she is loud, never says how she is, and finishes every
// report and nothing that is just for her. Her crisis is her own and comes out of the `offer` story (docs/city.md §8):
// on the Friday she offers Sarah the new post at ten past four, she has typed a second letter, a handover of her own
// job, "the one they asked her first". The key line turns on wanna / won't: "And I wanna keep it." The proposal pays
// it off: asked first, in his own voice, "not because someone else said no" (Hana: "Ask her properly this time").
//
// The route (docs/romance-branching.md §12): confess (Hana booked him two minutes) → 1 Gianna's basket, Sarah's soup
// and the pudding / 2 twelve minutes on Fay's wheel / 3 Mei's: the borrowed job, KEY haven't / I've ("I haven't told
// her") → 4 the library book eleven weeks late: nothing just for her / 5 the Monday meeting in nine minutes, then
// room fourteen, KEY fourteen / forty / 6 karaoke at Bo's: "if I'm loud, nobody asks if I'm good"; Whitlock's new post /
// 7 Saturday lunch at her desk: draft seven, the small branches, "everyone sees who should have had my job" / 8 CRISIS,
// Friday 4:05 on the bottom stair, KEY wanna / won't / 9 Monday 7 a.m., Hana's old file: Sarah wrote "Ask Priya" on the
// back of the letter she turned down / 10 Odile's Sunday ferry: the first coffee finished in four years, "I love you,
// that's not an action item" / 11 Sarah's first Tuesday up, two desks pushed together → the proposal on the pavement (good / usual / "not yet"), two make-up dates (want /
// won't, seventeen / seventy), the vows, fourteen chapters of married life (one KEY: thirty / thirteen).
// Flags: priya-first-told (date 3) → 8, the good ending; priya-cupboard (5) → the last chapter; priya-kept-job (8) → 9;
// priya-left-at-four (8, walked out) → 9, "not yet", the return date; priya-date-9-a (asked for the real answer) → vows.
//
// Not a closed track for two (owner, 2026-12-10): the people round her speak in her scenes (`who: 'other'`, `as`), to
// her, to the learner and to each other, and what the learner does changes how they stand. Hana times every minute of
// her (confess, 8, 11, the party; runs the meeting a year on); Sarah is on line two at ten past four (8) and at the
// desk next to hers (11), and `priya-date-11-c` (leaving them to talk work) keeps the two polite: Sarah at the back at
// the wedding, "it took her a while" on Fridays; Vivian (her old friend at Loom) is still deciding about "the lunch man"
// (7: `priya-date-7-c` keeps her deciding until the vows); Mr Whitlock thanks everybody, knows room fourteen, waits five
// minutes for the ring; Gianna, Fay, Mei, Mr Finch, Bo, Captain Odile, Amira at her spice stall; her mum and dad (the
// walks book, the holiday agenda, the order of service); Claire and Tess in married life. The ties are listed in
// docs/romance-branching.md §12.
//
// Her way of being hurt, and the listening it tests: office-speak that hides the feeling ("let's take that offline",
// "action item", "I'll circle back", "noted"), said fast between phone calls. A quarrel is two talks at once (`threads`):
// "Priya to you" carries the real reproach in jargon, "Priya on the phone" is work; the learner must hear what the
// jargon really means. A cold day: business-like lines with the reason in one. She says to the learner the things she
// never said to Sarah. Hana is the one who sits the two down.
//
// Her faces are the one sheet of nine (docs/portraits/westbay/priya.md): neutral, happy, sad, love, surprised, moved,
// pout, thinking, worried. Courted by a man: before her yes "tôi" / "bạn", after it she is "em" and he "anh".
// Voices: hers is Gemini Achernar with a delivery and an accent of her own (core/town/cityVoices); a Westbay line
// without a clip plays the browser voice; Sarah, a town resident, speaks in the browser voice here.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'priya',
  courtedBy: 'male',
  confess: {
    id: 'priya-confess',
    title: 'Một phút ở cửa trụ sở',
    scene: 'Bảy giờ tối, cửa trụ sở Meridian ở cuối phố Chợ. Hana đã ghi vào lịch của Priya: "Bảy giờ. Hai phút. Việc riêng." Bạn đứng chờ, bó hoa cầm sẵn trên tay.',
    lines: [
      { who: 'other', as: 'hana', en: "Seven o'clock, Priya. Your two minutes. Private. I'm timing.", vi: 'Bảy giờ rồi, chị Priya. Hai phút của chị đây. Việc riêng. Em bấm giờ đấy.' },
      { who: 'them', en: 'And you brought flowers. To my office door. In front of everyone.', vi: 'Mà bạn còn mang hoa. Tới tận cửa văn phòng. Trước mặt mọi người.', mood: 'surprised' },
      { who: 'you', en: "They're for you. I'd like to be more than your lunch delivery.", vi: 'Hoa này tặng bạn. Tôi muốn được làm nhiều hơn người giao bữa trưa cho bạn.' },
      { who: 'narr', vi: 'Một trong ba cái điện thoại reo. Priya nhìn nó một giây, rồi tắt luôn.' },
      { who: 'them', en: "I just hung up on Mr Whitlock. I've never done that.", vi: 'Tôi vừa cúp máy ông Whitlock. Tôi chưa bao giờ làm thế.', mood: 'surprised', cg: 'priya-cg-hung-up' },
      { who: 'them', en: "Let's take this offline. No, sorry, that's work. I mean yes.", vi: 'Mình bàn chuyện này riêng nhé. Không, xin lỗi, lại nói giọng công việc. Ý em là đồng ý.', mood: 'love' },
      { who: 'you', en: 'Is that a yes, or an action item?', vi: 'Thế là đồng ý, hay là một đầu việc cần làm?' },
      { who: 'them', en: 'Both. Yes. Hana will be unbearable tomorrow.', vi: 'Cả hai. Đồng ý. Mai Hana sẽ làm quá lên cho xem.', mood: 'happy' },
      { who: 'other', as: 'hana', en: "One minute forty. I'm writing yes in your diary. In pen.", vi: 'Một phút bốn mươi giây. Em ghi chữ đồng ý vào lịch của chị. Bằng bút mực.' },
    ],
  },
  dates: [
    {
      id: 'priya-date-1',
      title: 'Hẹn hò lần đầu: cái giỏ điện thoại',
      scene: 'Tối thứ Năm ở quán Ý của Gianna. Như mọi khi, Gianna thu điện thoại của khách vào một cái giỏ.',
      lines: [
        { who: 'other', as: 'gianna', en: "All three phones in the basket, Priya. You'll get them back at dessert.", vi: 'Cả ba cái điện thoại vào giỏ, Priya. Tới món tráng miệng mới được lấy lại.' },
        { who: 'them', en: "All three. I feel like I've lost an arm.", vi: 'Cả ba. Em thấy như mất một cánh tay.', mood: 'pout' },
        { who: 'them', en: 'That window table. Sarah cried into her soup there, her first week.', vi: 'Cái bàn cạnh cửa sổ kia. Tuần đầu đi làm, Sarah đã khóc vào bát súp ở đó.', mood: 'thinking' },
        { who: 'them', en: 'I never told her I saw. I just ordered her a pudding.', vi: 'Em chưa bao giờ nói với cô ấy là em thấy. Em chỉ gọi cho cô ấy một đĩa bánh pudding.', mood: 'sad' },
        { who: 'narr', vi: 'Món tráng miệng tới, cái giỏ cũng tới. Priya không với lấy cái điện thoại nào.', cg: 'priya-cg-phone-basket' },
        { who: 'them', en: "Look at that. Dessert, and I haven't checked a single one.", vi: 'Nhìn này. Tới tráng miệng rồi mà em chưa xem cái nào.', mood: 'surprised' },
        { who: 'other', as: 'gianna', en: 'Four years she eats at my window with three phones. Tonight, none. Good.', vi: 'Bốn năm nay cô ấy ăn ở bàn cửa sổ của tôi với ba cái điện thoại. Tối nay, không cái nào. Tốt.' },
        { who: 'them', en: "Gianna! Don't. Okay. She's right. Don't tell her she's right.", vi: 'Gianna! Thôi mà. Được rồi. Bà ấy nói đúng. Đừng bảo bà ấy là bà ấy nói đúng.', mood: 'happy' },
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
            reply: [{ who: 'them', en: 'Maybe. You make me want to say things out loud.', vi: 'Có lẽ. Ở cạnh anh, em lại muốn nói mọi thứ ra.', mood: 'love' }],
          },
          {
            id: 'priya-date-1-b',
            en: 'You notice more than you let on.',
            vi: 'Em để ý nhiều hơn em tỏ ra đấy.',
            points: 15,
            reply: [{ who: 'them', en: "Don't tell anyone. I'm known for being loud.", vi: 'Đừng kể ai. Em nổi tiếng là đứa ồn ào mà.', mood: 'happy' }],
          },
          {
            id: 'priya-date-1-d',
            en: 'I see Sarah all the time. Shall I tell her you saw?',
            vi: 'Anh gặp Sarah suốt. Để anh kể với cô ấy là em đã thấy nhé?',
            points: 5,
            reply: [{ who: 'them', en: "No! Please don't. She'd hate that somebody saw.", vi: 'Đừng! Làm ơn đừng. Cô ấy sẽ ghét lắm nếu biết có người thấy.', mood: 'surprised' }],
          },
        ],
      },
    },
    {
      id: 'priya-date-2',
      title: 'Hẹn hò lần hai: mười hai phút không nghe máy',
      scene: 'Chiều Chủ nhật ở vòng đu quay bến cảng. Fay bán vé, cười với hai người.',
      lines: [
        { who: 'other', as: 'fay', en: "Twelve minutes round. Nine years I've sold tickets, and I've never been up.", vi: 'Mười hai phút một vòng. Tôi bán vé chín năm rồi mà chưa lên lần nào.' },
        { who: 'you', en: 'Have you ever been up, Priya?', vi: 'Còn em, Priya, em lên bao giờ chưa?' },
        { who: 'them', en: 'Once, my first year. With Sarah. We talked about work the whole way round.', vi: 'Một lần, năm đầu đi làm. Với Sarah. Cả vòng hai đứa chỉ nói chuyện công việc.', mood: 'thinking' },
        { who: 'narr', vi: 'Cabin lên gần tới đỉnh. Một cái điện thoại rung trong túi Priya.' },
        { who: 'them', en: "That's the green phone. That's Mr Whitlock. I'm not answering.", vi: 'Điện thoại xanh lá. Ông Whitlock đấy. Em không nghe đâu.', mood: 'worried' },
        { who: 'you', en: 'Twelve minutes without work. Can you do it?', vi: 'Mười hai phút không công việc. Em làm được không?' },
        { who: 'them', en: 'Watch me. This is me, not answering. Very relaxed. Look.', vi: 'Nhìn em này. Đây là em, không nghe máy. Rất thư thái. Thấy chưa.', mood: 'worried', cg: 'priya-cg-ferris-wheel' },
        { who: 'narr', vi: 'Cô nắm chặt tay bạn cho tới lúc cabin chạm đất, và điện thoại rung thêm bốn lần.' },
      ],
      choice: {
        after: 6,
        q: 'Priya ngồi thẳng lưng, cười gượng. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-2-a',
            en: 'Look down. That tiny roof is Meridian. Mr Whitlock is under it.',
            vi: 'Nhìn xuống đi. Cái mái nhà bé tí kia là Meridian. Ông Whitlock ở dưới đó đấy.',
            points: 20,
            reply: [{ who: 'them', en: "From up here he's the size of a stapler. I love it.", vi: 'Từ trên này ông ấy chỉ bằng cái dập ghim. Em mê ghê.', mood: 'happy' }],
          },
          {
            id: 'priya-date-2-b',
            en: 'You can hold my hand instead of the phone.',
            vi: 'Em nắm tay anh thay cho cái điện thoại cũng được.',
            points: 15,
            reply: [{ who: 'them', en: "Fine. But I'm squeezing very hard.", vi: 'Được thôi. Nhưng em sẽ bóp rất chặt đấy.', mood: 'love' }],
          },
          {
            id: 'priya-date-2-c',
            en: "Answer it if you need to. I don't mind.",
            vi: 'Cần thì em cứ nghe. Anh không phiền đâu.',
            points: 5,
            reply: [{ who: 'them', en: "I don't need to. I just really, really want to.", vi: 'Em đâu cần. Em chỉ muốn lắm, lắm thôi.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'priya-date-3',
      title: 'Hẹn hò lần ba: chuyện chưa nói với Sarah',
      scene: 'Tối thứ Bảy ở chợ đêm bến cảng. Bà Mei đứng sau xửng hấp; xa xa, Marcus đang nói trên sân khấu.',
      // branching (docs/romance-branching.md §12): her wound, said for the first time; the key line (6) turns on
      // "haven't" / "I've": she has never told Sarah. Heard as told, asking what Sarah said (or being glad she knows) is
      // the miss, as warm as the right answers. `priya-first-told`: the learner knew he was the first (date 8, the ending)
      lines: [
        { who: 'other', as: 'mei', en: 'Three portions. Your young man looks hungry, Priya.', vi: 'Ba phần nhé. Cậu bạn của cháu trông đói lắm, Priya.' },
        { who: 'them', en: "I come here every Saturday. It's the only meal I ever finish.", vi: 'Thứ Bảy nào em cũng ra đây. Đây là bữa duy nhất em ăn hết.', mood: 'happy' },
        { who: 'you', en: 'And the coffee?', vi: 'Còn cà phê thì sao?' },
        { who: 'them', en: 'The coffee is a lost cause. Ask Hana. She keeps count.', vi: 'Cà phê thì hết thuốc chữa. Hỏi Hana đi. Cô ấy đếm từng ly.', mood: 'pout' },
        { who: 'them', en: 'Can I tell you something? About Sarah.', vi: 'Em kể anh nghe một chuyện nhé? Về Sarah.', mood: 'worried' },
        { who: 'them', en: 'I took the job Sarah turned down. Some days it feels borrowed.', vi: 'Em nhận công việc Sarah đã từ chối. Có hôm em thấy như mình đang đi mượn.', mood: 'sad', cg: 'priya-cg-borrowed-job' },
        { who: 'them', en: "Four years, and I haven't told her that. Not once.", vi: 'Bốn năm rồi, và em chưa nói với cô ấy câu đó. Chưa một lần.', mood: 'sad' },
        { who: 'them', en: 'Okay. Enough feelings. Eat before Mei tells us off.', vi: 'Thôi. Đủ chuyện tình cảm rồi. Ăn đi kẻo bà Mei mắng.', mood: 'happy' },
        { who: 'narr', vi: 'Bà Mei gắp thêm cho Priya một cái há cảo, không nói gì. Priya ăn hết.' },
      ],
      choice: {
        after: 6,
        hear: [6],
        q: 'Bà Mei đặt xửng há cảo xuống bàn. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-3-a',
            en: "Then I'm the first to hear it. Thank you for telling me.",
            vi: 'Vậy anh là người đầu tiên được nghe. Cảm ơn em đã kể.',
            points: 20,
            heard: true,
            sets: ['priya-first-told'],
            reply: [{ who: 'them', en: 'You are. It feels lighter already. Strange.', vi: 'Đúng thế. Nói ra rồi thấy nhẹ hẳn. Lạ thật.', mood: 'moved' }],
          },
          {
            id: 'priya-date-3-b',
            act: 'joke',
            en: 'Not even a pudding? Four years is a long time to say nothing.',
            vi: 'Đến đĩa bánh pudding cũng không à? Bốn năm im lặng là lâu đấy.',
            points: 15,
            heard: true,
            sets: ['priya-first-told'],
            reply: [{ who: 'them', en: "I'm very good at puddings. Very bad at saying things.", vi: 'Em giỏi gọi bánh pudding lắm. Còn nói ra thì dở tệ.', mood: 'happy' }],
          },
          {
            id: 'priya-date-3-c',
            en: 'What did she say when you told her?',
            vi: 'Lúc em kể, cô ấy nói gì?',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Told her? I haven't. That's the whole problem.", vi: 'Kể á? Em có kể đâu. Vấn đề là ở chỗ đó.', mood: 'sad' },
              { who: 'them', en: "I haven't told her. Not in four years.", vi: 'Em chưa nói với cô ấy. Bốn năm rồi vẫn chưa.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Priya nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'priya-date-3-c1',
                  en: 'Sorry. Then it stays here, between us and the dumplings.',
                  vi: 'Xin lỗi em. Vậy chuyện này ở lại đây, giữa mình với mấy cái há cảo.',
                  points: 10,
                  sets: ['priya-first-told'],
                  reply: [{ who: 'them', en: 'Between us and the dumplings. Good. Dumplings never talk.', vi: 'Giữa mình với mấy cái há cảo. Tốt. Há cảo chẳng bao giờ kể lại.', mood: 'happy' }],
                },
                {
                  id: 'priya-date-3-c2',
                  en: "You should tell her soon. She'd want to know.",
                  vi: 'Em nên sớm kể với cô ấy. Chắc cô ấy muốn biết.',
                  points: -5,
                  reply: [{ who: 'them', en: 'Soon. Everyone says soon. Soon is a very long word.', vi: 'Sớm. Ai cũng bảo sớm. Chữ sớm dài lắm.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'priya-date-3-d',
            en: "Good. I'm glad she knows. That must feel lighter.",
            vi: 'Tốt. Anh mừng là cô ấy biết rồi. Chắc em nhẹ lòng lắm.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Lighter? She doesn't know. Nobody does. Except you, now.", vi: 'Nhẹ lòng á? Cô ấy có biết đâu. Chẳng ai biết. Giờ thì trừ anh.', mood: 'sad' }],
          },
        ],
      },
    },
  ],
  moreDates: [
    {
      id: 'priya-date-4',
      title: 'Hẹn hò lần bốn: cuốn sách trễ mười một tuần',
      scene: 'Sáng thứ Bảy ở thư viện Westbay. Priya ôm một cuốn sách dày, tem hạn trả đóng từ mùa xuân.',
      lines: [
        { who: 'them', en: 'Eleven weeks late. Mr Finch is going to give me the look.', vi: 'Trễ mười một tuần. Ông Finch sắp nhìn em bằng ánh mắt đó cho xem.', mood: 'worried' },
        { who: 'other', as: 'finch', en: "Sorry, sorry. Eleven weeks, Priya. That's a record, even for you.", vi: 'Xin lỗi, xin lỗi. Mười một tuần, Priya. Kỷ lục đấy, kể cả với cô.' },
        { who: 'you', en: "What's the book?", vi: 'Sách gì thế?' },
        { who: 'them', en: "A Hundred Walks Around the Bay. Dad's done them all. I've done none.", vi: 'Một trăm cuộc dạo quanh vịnh. Bố em đi hết rồi. Em chưa đi cuộc nào.', mood: 'pout', cg: 'priya-cg-eleven-weeks' },
        { who: 'them', en: 'I renew it every month. I never get past page four.', vi: 'Tháng nào em cũng gia hạn. Chưa bao giờ đọc quá trang bốn.', mood: 'thinking' },
        { who: 'them', en: "I finish every report and every meeting. Nothing that's just for me.", vi: 'Em làm xong mọi bản báo cáo, mọi cuộc họp. Còn cái gì chỉ cho riêng em thì chưa xong cái nào.', mood: 'sad' },
        { who: 'you', en: "Then let's do walk number one. Today.", vi: 'Vậy mình đi cuộc dạo số một. Ngay hôm nay.' },
        { who: 'them', en: 'Walk one is four minutes long. To the bakery. I think I can manage that.', vi: 'Cuộc dạo số một dài bốn phút. Tới tiệm bánh. Chắc em làm nổi.', mood: 'happy' },
        { who: 'narr', vi: 'Hai người đi hết bốn phút tới tiệm bánh. Priya đánh dấu trang năm bằng một tấm vé xe buýt.' },
      ],
    },
    {
      id: 'priya-date-5',
      title: 'Hẹn hò lần năm: phòng mười bốn',
      scene: 'Sáng thứ Hai, chín giờ hai mươi tám, vỉa hè trước trụ sở. Buổi họp sắp bắt đầu; Priya dúi vào tay bạn ly cà phê của cô.',
      // branching (docs/romance-branching.md §12): the key line (4) turns on a number, room fourteen (the cupboard she
      // goes to for quiet), not forty; `priya-cupboard`: he found her there (the last chapter remembers it)
      lines: [
        { who: 'them', en: "Hold this. I'll be back for it. I won't be back for it.", vi: 'Cầm hộ em cái này. Em sẽ quay lại lấy. Em sẽ không quay lại lấy đâu.', mood: 'happy' },
        { who: 'narr', vi: 'Chín giờ rưỡi. Priya đứng giữa vòng người, nói nhanh, đùa to. Chín phút sau, buổi họp xong.' },
        { who: 'other', as: 'whitlock', en: 'Nine minutes. Splendid, Priya. Thank you, everyone. Thank you.', vi: 'Chín phút. Tuyệt lắm, Priya. Cảm ơn mọi người. Cảm ơn.' },
        { who: 'them', en: 'Thank you, Mr Whitlock. Now I need ten minutes of nothing. Somewhere quiet.', vi: 'Cảm ơn ông Whitlock. Giờ em cần mười phút không làm gì cả. Ở chỗ nào yên tĩnh.', mood: 'worried' },
        { who: 'them', en: 'Come and find me in room fourteen.', vi: 'Lát nữa tìm em ở phòng mười bốn nhé.', mood: 'happy' },
        { who: 'narr', vi: 'Phòng mười bốn là một cái kho: chổi, giấy in, một cái ghế đẩu. Priya ngồi trên thùng giấy, nhắm mắt; bạn ngồi xuống cạnh cô.', if: 'priya-cupboard' },
        { who: 'them', en: "Nobody looks for me in a cupboard. That's why I love it.", vi: 'Chẳng ai đi tìm em trong cái kho. Vì thế em mới mê nó.', mood: 'happy', if: 'priya-cupboard', cg: 'priya-cg-room-fourteen' },
        { who: 'them', en: 'Some days these ten minutes are the only ones that are mine.', vi: 'Có hôm mười phút này là mười phút duy nhất thuộc về em.', mood: 'sad', if: 'priya-cupboard' },
        { who: 'narr', vi: 'Mười phút sau, Priya bước ra từ một cánh cửa hẹp cạnh cầu thang, tóc dính mạng nhện.', unless: 'priya-cupboard' },
        { who: 'other', as: 'whitlock', en: 'Room fourteen again, Priya? That is the cupboard, you know.', vi: 'Lại phòng mười bốn à, Priya? Đó là cái kho đấy, cô biết mà.', unless: 'priya-cupboard' },
        { who: 'them', en: 'Okay. Three phones, eleven calls. Back I go.', vi: 'Rồi. Ba cái điện thoại, mười một cuộc gọi. Em quay lại đây.', mood: 'happy' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Priya đã quay đi, điện thoại kẹp giữa vai và tai. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-5-a',
            en: "Fourteen. I'll knock twice, so you know it's me.",
            vi: 'Mười bốn. Anh gõ cửa hai lần để em biết là anh.',
            points: 20,
            heard: true,
            sets: ['priya-cupboard'],
            reply: [{ who: 'them', en: 'Twice. Good. Nobody ever knocks on fourteen.', vi: 'Hai lần. Được. Chẳng ai gõ cửa phòng mười bốn bao giờ.', mood: 'happy' }],
          },
          {
            id: 'priya-date-5-b',
            act: 'gift',
            en: "Fourteen it is. I'll bring your coffee. Still hot.",
            vi: 'Mười bốn nhé. Anh mang cà phê của em theo. Vẫn còn nóng.',
            points: 15,
            heard: true,
            sets: ['priya-cupboard'],
            reply: [{ who: 'them', en: "Still hot? Nobody's ever brought it to me hot.", vi: 'Vẫn còn nóng á? Chưa ai từng mang cà phê nóng tới cho em.', mood: 'surprised' }],
          },
          {
            id: 'priya-date-5-c',
            en: "Forty? I'll take the lift up and bring your coffee.",
            vi: 'Bốn mươi á? Anh đi thang máy lên, mang cà phê cho em.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Forty? We've only got four floors.", vi: 'Bốn mươi á? Tòa nhà có bốn tầng thôi mà.', mood: 'surprised' },
              { who: 'them', en: 'Fourteen. Room fourteen. Ground floor, by the stairs.', vi: 'Mười bốn. Phòng mười bốn. Tầng trệt, cạnh cầu thang.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Priya nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'priya-date-5-c1',
                  en: 'Fourteen, by the stairs. Two knocks. See you there.',
                  vi: 'Mười bốn, cạnh cầu thang. Gõ hai lần. Gặp em ở đó.',
                  points: 10,
                  sets: ['priya-cupboard'],
                  reply: [{ who: 'them', en: "Two knocks. I'll pretend to be surprised.", vi: 'Hai lần. Em sẽ giả vờ ngạc nhiên.', mood: 'happy' }],
                },
                {
                  id: 'priya-date-5-c2',
                  en: "I'll just wait for you in the lobby. Easier.",
                  vi: 'Thôi anh đợi em ở sảnh. Cho dễ.',
                  points: -5,
                  reply: [{ who: 'them', en: 'Oh. Okay. The lobby is where my phones find me.', vi: 'Ồ. Ừ. Sảnh là chỗ điện thoại tìm ra em.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'priya-date-5-d',
            en: "Forty minutes? Then I'll wait with Hana and her biscuits.",
            vi: 'Bốn mươi phút á? Vậy anh ngồi đợi với Hana và hộp bánh quy.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Forty minutes? I said room fourteen. I only get ten.', vi: 'Bốn mươi phút á? Em bảo phòng mười bốn mà. Em chỉ có mười phút thôi.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'priya-date-6',
      title: 'Hẹn hò lần sáu: tối thứ Năm ở quán Bo',
      scene: 'Tối thứ Năm, đêm karaoke ở quán Bo. Priya cầm micro như cầm điện thoại, chưa hát đã cười.',
      lines: [
        { who: 'them', en: "I can't sing. I never could. So I sing very loudly.", vi: 'Em không biết hát. Chưa bao giờ biết. Nên em hát thật to.', mood: 'happy' },
        { who: 'other', as: 'bo', en: 'The loudest wrong notes on Arts Street! Again, Priya! Again!', vi: 'Những nốt sai to nhất phố Nghệ thuật! Nữa đi, Priya! Nữa đi!' },
        { who: 'them', en: 'Sarah used to sing here. Beautifully. I held the coats.', vi: 'Hồi trước Sarah hay hát ở đây. Hay lắm. Em đứng giữ áo khoác.', mood: 'thinking' },
        { who: 'them', en: 'She was the clever one. I was the loud one.', vi: 'Cô ấy là đứa giỏi giang. Em là đứa ồn ào.', mood: 'thinking' },
        { who: 'them', en: "If I'm loud, nobody asks if I'm any good.", vi: 'Mình cứ ồn ào thì chẳng ai hỏi mình có giỏi không.', mood: 'sad', cg: 'priya-cg-karaoke' },
        { who: 'narr', vi: 'Điện thoại đen reo. Priya nghe, mắt sáng dần lên.' },
        { who: 'them', en: "Mr Whitlock's opening a new post. Head of all the branches.", vi: 'Ông Whitlock sắp mở một vị trí mới. Phụ trách tất cả các chi nhánh.', mood: 'surprised' },
        { who: 'them', en: "I want Sarah for it. And this time I'll ask her myself.", vi: 'Em muốn Sarah nhận. Và lần này em sẽ tự mình hỏi cô ấy.', mood: 'happy' },
        { who: 'them', en: 'Hana says properly. In my own voice. Not a letter.', vi: 'Hana bảo phải hỏi cho đàng hoàng. Bằng chính giọng của em. Không phải bằng thư.', mood: 'thinking' },
      ],
      choice: {
        after: 4,
        q: 'Priya đặt micro xuống, cười như không có gì. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-6-a',
            en: "You're good. I watched you run a meeting in nine minutes.",
            vi: 'Em giỏi mà. Anh xem em điều hành một cuộc họp trong chín phút rồi.',
            points: 20,
            reply: [{ who: 'them', en: 'You noticed that? Nobody notices the nine minutes.', vi: 'Anh để ý à? Chẳng ai để ý chín phút đó cả.', mood: 'surprised' }],
          },
          {
            id: 'priya-date-6-b',
            en: "Then sing quietly. I'll still be listening.",
            vi: 'Vậy hát nhỏ thôi. Anh vẫn nghe mà.',
            points: 15,
            reply: [{ who: 'them', en: "Quietly? I don't know how. Teach me sometime.", vi: 'Nhỏ á? Em không biết hát nhỏ. Hôm nào dạy em nhé.', mood: 'love' }],
          },
          {
            id: 'priya-date-6-c',
            en: 'Loud is good. Loud is fun.',
            vi: 'Ồn ào là tốt. Ồn ào thì vui.',
            points: 5,
            reply: [{ who: 'them', en: "Fun. Yes. That's me. The fun one.", vi: 'Vui. Ừ. Em đấy. Đứa vui vẻ.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'priya-date-7',
      title: 'Hẹn hò lần bảy: bữa trưa thứ Bảy ở bàn làm việc',
      scene: 'Trưa thứ Bảy. Trụ sở vắng tanh, chỉ bàn của Priya còn sáng đèn. Bạn mang lên hai hộp mì từ quán Gianna; Vivian của xưởng Loom bên kia đường đã ngồi sẵn ở mép bàn, như mọi thứ Bảy.',
      lines: [
        { who: 'them', en: "Lunch from Gianna's. On a Saturday. Like the day we met.", vi: 'Bữa trưa từ quán Gianna. Vào thứ Bảy. Y như hôm mình gặp nhau.', mood: 'happy' },
        { who: 'other', as: 'vivian', en: 'So this is the lunch man. Draft seven, Priya? Lose the smiley face.', vi: 'Vậy đây là anh chàng mang bữa trưa. Bản nháp thứ bảy hả Priya? Bỏ cái mặt cười đi.' },
        { who: 'them', en: "Vivian, be nice. If nobody takes the post, the small branches close. Sarah's is the smallest.", vi: 'Vivian, tử tế chút đi. Không ai nhận chức đó thì mấy chi nhánh nhỏ sẽ đóng cửa. Chi nhánh của Sarah nhỏ nhất.', mood: 'neutral' },
        { who: 'them', en: "And Mr Whitlock says I mustn't tell her. He wants a yes, not a rescue.", vi: 'Mà ông Whitlock bảo em không được nói với cô ấy. Ông ấy cần một lời đồng ý, không cần ai đi cứu.', mood: 'sad' },
        { who: 'other', as: 'vivian', en: "Then ask her like a friend, not a manager. You never have.", vi: 'Vậy hỏi cô ấy như một người bạn, đừng như sếp. Em chưa bao giờ làm thế cả.' },
        { who: 'them', en: "And if she says yes, she's up here every Monday. At the desk next to mine.", vi: 'Còn nếu cô ấy đồng ý, thứ Hai nào cô ấy cũng lên đây. Ngồi bàn ngay cạnh em.', mood: 'thinking' },
        { who: 'them', en: 'Then everyone sees who should have had my job. Me too.', vi: 'Lúc đó ai cũng thấy ai mới đáng ngồi chỗ của em. Cả em cũng thấy.', mood: 'sad', cg: 'priya-cg-saturday-desk' },
        { who: 'narr', vi: 'Ba người ăn mì trên bàn họp. Priya viết bản nháp thứ tám, chỉ ba dòng, không có mặt cười.' },
      ],
      choice: {
        after: 6,
        q: 'Priya xếp bảy bản nháp lại thành một chồng. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-7-a',
            en: 'Everyone will see two people who are good at their jobs.',
            vi: 'Mọi người sẽ thấy hai người giỏi việc của mình.',
            points: 20,
            reply: [
              { who: 'them', en: 'Two. You say it like it is simple.', vi: 'Hai người. Anh nói cứ như chuyện đó đơn giản lắm.', mood: 'moved' },
              { who: 'other', as: 'vivian', en: 'Two people. That was the right answer, lunch man.', vi: 'Hai người. Câu trả lời đúng đấy, anh chàng bữa trưa.' },
            ],
          },
          {
            id: 'priya-date-7-b',
            en: "Eat first. Then draft eight. I'll read it.",
            vi: 'Ăn trước đã. Rồi viết bản thứ tám. Anh đọc cho.',
            points: 15,
            reply: [
              { who: 'them', en: 'Draft eight. With food. Okay.', vi: 'Bản thứ tám. Có đồ ăn. Được.', mood: 'happy' },
              { who: 'other', as: 'vivian', en: 'He feeds you and he edits. I like him a little.', vi: 'Anh ta cho em ăn, lại còn biết sửa bài. Chị thấy thích anh ta một chút.' },
            ],
          },
          {
            id: 'priya-date-7-c',
            en: "Maybe let Mr Whitlock ask her. It's his post.",
            vi: 'Hay để ông Whitlock hỏi cô ấy. Chức của ông ấy mà.',
            points: 5,
            reply: [
              { who: 'other', as: 'vivian', en: "Whitlock? He calls her town Old Bridge. And I'm still deciding about you.", vi: 'Whitlock á? Ông ấy gọi thị trấn của cô ấy là Old Bridge. Còn cậu thì chị vẫn đang cân nhắc đấy.' },
              { who: 'them', en: 'Vivian is right. No, it has to be me.', vi: 'Vivian nói đúng. Không, phải là em hỏi.', mood: 'pout' },
            ],
          },
        ],
      },
    },
    {
      id: 'priya-date-8',
      title: 'Hẹn hò lần tám: bốn giờ mười chiều thứ Sáu',
      scene: 'Chiều thứ Sáu, bốn giờ năm phút, sảnh trụ sở. Priya ngồi ở bậc cầu thang dưới cùng, tay cầm hai tờ giấy. Hana đứng sau quầy; đường dây số hai chưa reo.',
      // branching, her crisis (docs/romance-branching.md §12): the offer to Sarah goes out at ten past four, and she has
      // typed a handover of her own job too. Date 3 remembered (4, 5); the key line (6) turns on wanna / won't ("And I
      // wanna keep it", written "wanna" so the browser voice says it reduced): heard as "won't", standing by her while
      // she gives it back (or letting Hana read it) is the miss, as warm as the right answers. Walking out after the
      // second chance is the only way she ends it (with the route's bond low). `priya-kept-job`: the handover in the bin
      lines: [
        { who: 'narr', vi: 'Tờ trên là thư mời Sarah, bản thứ tám. Tờ dưới chỉ có một dòng tiêu đề: Bàn giao công việc.' },
        { who: 'other', as: 'hana', en: "Five past four, Priya. Line two rings at ten past. It always does.", vi: 'Bốn giờ năm rồi, chị Priya. Bốn giờ mười đường dây số hai sẽ reo. Lúc nào cũng vậy.' },
        { who: 'them', en: "The new post for Sarah. And my handover. I'll offer her my job.", vi: 'Chức mới cho Sarah. Và tờ bàn giao của em. Em sẽ mời cô ấy nhận việc của em.', mood: 'sad' },
        { who: 'them', en: "You're the only one who knows it felt borrowed. It was always hers.", vi: 'Anh là người duy nhất biết em thấy như đi mượn. Nó vẫn luôn là của cô ấy.', mood: 'sad', if: 'priya-first-told' },
        { who: 'them', en: 'The job they asked her first. Four years in a borrowed chair. It was always hers.', vi: 'Cái việc người ta mời cô ấy trước. Bốn năm ngồi ghế đi mượn. Nó vẫn luôn là của cô ấy.', mood: 'sad', unless: 'priya-first-told' },
        { who: 'them', en: 'Four years of it. And I wanna keep it.', vi: 'Bốn năm rồi. Và em muốn giữ nó.', mood: 'sad', cg: 'priya-cg-handover' },
        { who: 'narr', vi: 'Bốn giờ mười. Đường dây số hai reo. Hana nhìn Priya; Priya gật đầu, nhấc máy.' },
        { who: 'other', as: 'office', en: "Priya? It's Friday, ten past four. You sound strange. Is it the stapler again?", vi: 'Priya? Thứ Sáu, bốn giờ mười đây. Giọng cậu lạ lắm. Lại chuyện cái dập ghim à?' },
        { who: 'them', en: "Sarah. It's Priya. I've got a job for you. Not mine. A new one.", vi: 'Sarah. Priya đây. Mình có một việc cho cậu. Không phải việc của mình. Một việc mới.', mood: 'happy', if: 'priya-kept-job' },
        { who: 'them', en: "Sarah. It's Priya. There's a new post. Can I tell you about it?", vi: 'Sarah. Priya đây. Có một chức mới. Mình kể cậu nghe nhé?', mood: 'worried', unless: 'priya-kept-job' },
        { who: 'other', as: 'office', en: "A new one? For me? Go on. Slowly. I'm sitting down.", vi: 'Việc mới á? Cho mình? Nói đi. Từ từ thôi. Mình đang ngồi xuống đây.', if: 'priya-kept-job' },
        { who: 'other', as: 'office', en: 'Go on. And Priya, why can I hear you folding paper?', vi: 'Nói đi. Mà Priya này, sao mình nghe tiếng cậu gấp giấy?', unless: 'priya-kept-job' },
      ],
      choice: {
        after: 5,
        hear: [5],
        q: 'Hana nhìn đồng hồ. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-8-a',
            en: 'Then keep it. Give Sarah the new post. Not your job.',
            vi: 'Vậy giữ lấy nó. Mời Sarah chức mới. Đừng đưa việc của em.',
            points: 25,
            heard: true,
            sets: ['priya-kept-job'],
            reply: [
              { who: 'narr', vi: 'Priya ngẩng lên nhìn bạn, như vừa nghe một câu chưa ai từng nói với cô. Hana lặng lẽ thả tờ Bàn giao vào thùng rác dưới quầy.' },
              { who: 'them', en: "Keep it. Just like that? I'm allowed?", vi: 'Giữ lấy nó. Đơn giản vậy thôi á? Em được phép à?', mood: 'surprised' },
            ],
          },
          {
            id: 'priya-date-8-b',
            act: 'touch',
            vi: 'Ngồi xuống bậc thang cạnh cô, rút tờ Bàn giao khỏi tay cô, gấp đôi lại.',
            points: 20,
            heard: true,
            sets: ['priya-kept-job'],
            reply: [{ who: 'them', en: "I want it. I've wanted it for four years. I never said.", vi: 'Em muốn nó. Em muốn nó suốt bốn năm nay. Chỉ là chưa bao giờ nói ra.', mood: 'moved' }],
          },
          {
            id: 'priya-date-8-c',
            en: "Then it's brave. I'll stand right here while you tell her.",
            vi: 'Vậy là can đảm lắm. Anh sẽ đứng ngay đây khi em nói với cô ấy.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Brave? Giving away the thing I love?', vi: 'Can đảm á? Đem cho đi cái mình yêu?', mood: 'pout' },
              { who: 'them', en: 'I want to keep it. I love this job.', vi: 'Em muốn giữ nó. Em yêu công việc này.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Priya nói lại, chậm hơn. Bạn làm gì?',
              options: [
                {
                  id: 'priya-date-8-c1',
                  en: 'Sorry. Then keep it. Offer her the new post, not yours.',
                  vi: 'Xin lỗi em. Vậy giữ lấy nó. Mời cô ấy chức mới, đừng đưa việc của em.',
                  points: 12,
                  sets: ['priya-kept-job'],
                  reply: [{ who: 'them', en: 'Not mine. Okay. Okay. One minute to fix draft eight.', vi: 'Không phải việc của em. Được. Được. Một phút để sửa bản nháp thứ tám.', mood: 'thinking' }],
                },
                {
                  id: 'priya-date-8-c2',
                  act: 'leave',
                  vi: 'Bảo đây là chuyện giữa cô và Sarah, đặt tay lên vai cô một giây, rồi đi ra cửa.',
                  points: -10,
                  sets: ['priya-left-at-four'],
                  ends: 'part',
                  reply: [
                    { who: 'them', en: "Don't come on Thursday. I think we should stop here.", vi: 'Thứ Năm anh đừng đến nữa. Em nghĩ mình nên dừng ở đây.', mood: 'sad', if: 'bond-low' },
                    { who: 'narr', vi: 'Cửa kính khép lại sau lưng bạn. Đường dây số hai bắt đầu reo.', if: 'bond-low' },
                    { who: 'narr', vi: 'Bạn ra tới vỉa hè thì điện thoại rung. Tin nhắn của Priya.', unless: 'bond-low' },
                    { who: 'them', en: "Fine. I'll take the call alone. I'm good at alone.", vi: 'Được. Em nghe máy một mình. Một mình thì em giỏi lắm.', mood: 'sad', unless: 'bond-low' },
                  ],
                },
              ],
            },
          },
          {
            id: 'priya-date-8-d',
            en: "Then let Hana read it to her. You don't have to do it alone.",
            vi: 'Vậy để Hana đọc cho cô ấy nghe. Em không phải làm một mình đâu.',
            points: -5,
            heard: false,
            reply: [
              { who: 'other', as: 'hana', en: "Me? I'm not reading anything. I'm the receptionist.", vi: 'Em á? Em không đọc gì hết. Em là lễ tân thôi.' },
              { who: 'them', en: "Nobody's reading it. I said I wanna keep it.", vi: 'Chẳng ai đọc nó cả. Em bảo em muốn giữ nó mà.', mood: 'pout' },
            ],
          },
        ],
      },
    },
    {
      id: 'priya-date-9',
      title: 'Hẹn hò lần chín: tập hồ sơ bốn năm trước',
      scene: 'Bảy giờ sáng thứ Hai. Sảnh trụ sở còn tối; Hana bật đèn quầy, đặt một tập hồ sơ cũ lên mặt kính.',
      lines: [
        { who: 'them', en: 'You left at nine minutes past four. I noticed. I notice everything.', vi: 'Anh đi lúc bốn giờ chín phút. Em để ý. Cái gì em cũng để ý.', mood: 'sad', if: 'priya-left-at-four' },
        { who: 'them', en: 'Hana rang me at six. She never rings me at six.', vi: 'Sáu giờ Hana gọi em. Cô ấy chưa bao giờ gọi em lúc sáu giờ.', mood: 'worried' },
        { who: 'other', as: 'hana', en: "I've kept this four years. In my drawer. I'm a receptionist, not a saint.", vi: 'Em giữ cái này bốn năm rồi. Trong ngăn kéo. Em là lễ tân, đâu phải thánh.' },
        { who: 'narr', vi: 'Trong tập hồ sơ là thư mời Sarah bốn năm trước, không ai ký. Mặt sau trang cuối, nét chữ tròn của Sarah: "Hỏi Priya. Cô ấy sẽ làm rất giỏi. S."' },
        { who: 'them', en: 'She said no, and then she wrote my name. She chose me.', vi: 'Cô ấy từ chối, rồi viết tên em. Cô ấy đã chọn em.', mood: 'moved', cg: 'priya-cg-ask-priya' },
        { who: 'narr', vi: 'Hana chìa tay. Priya lấy tờ Bàn giao trong túi xách ra đưa cô. Máy hủy giấy kêu rè rè.', unless: 'priya-kept-job' },
        { who: 'them', en: 'Four years I thought I was second choice. I was her choice.', vi: 'Bốn năm em cứ tưởng mình là lựa chọn thứ hai. Hóa ra em là lựa chọn của cô ấy.', mood: 'moved' },
        { who: 'narr', vi: 'Hana cất tập hồ sơ vào ngăn kéo của mình, khóa lại, rồi đưa chìa khóa cho Priya.' },
        { who: 'them', en: "Okay. Monday meeting in two hours. I'm going to be very loud.", vi: 'Rồi. Hai tiếng nữa họp thứ Hai. Em sẽ ồn ào lắm đây.', mood: 'happy' },
      ],
      choice: {
        after: 6,
        q: 'Priya ôm tập hồ sơ vào ngực. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-9-a',
            en: 'How are you? Not fine, not busy. The real answer.',
            vi: 'Em thấy sao? Không phải ổn, không phải bận. Câu trả lời thật.',
            points: 20,
            reply: [
              { who: 'them', en: "The real answer? I'm tired. And happy. And I want to cry a bit.", vi: 'Câu thật á? Em mệt. Mà vui. Và em muốn khóc một chút.', mood: 'moved' },
              { who: 'them', en: 'Nobody ever waits for that one. You waited.', vi: 'Chưa ai chờ câu đó bao giờ. Anh thì chờ.', mood: 'love' },
            ],
          },
          {
            id: 'priya-date-9-b',
            en: 'Ring her. Tell her you found it.',
            vi: 'Gọi cho cô ấy đi. Bảo em tìm thấy rồi.',
            points: 10,
            reply: [{ who: 'them', en: 'Not on the phone. In person. This one is in person.', vi: 'Không qua điện thoại. Gặp mặt. Chuyện này phải gặp mặt.', mood: 'thinking' }],
          },
          {
            id: 'priya-date-9-c',
            en: 'See? You were always good enough.',
            vi: 'Thấy chưa? Em luôn đủ giỏi mà.',
            points: 5,
            reply: [{ who: 'them', en: 'Maybe. I needed to read it in her writing, though.', vi: 'Có lẽ. Nhưng em cần đọc nó bằng chính nét chữ của cô ấy.', mood: 'thinking' }],
          },
        ],
      },
    },
    {
      id: 'priya-date-10',
      title: 'Hẹn hò lần mười: chuyến phà Chủ nhật',
      scene: 'Chủ nhật, chuyến phà vòng quanh vịnh của bà Odile. Ba cái điện thoại của Priya nằm trong ngăn kéo quầy Hana từ tối thứ Sáu.',
      lines: [
        { who: 'them', en: 'No phones since Friday. Hana has them in a drawer. With a lock.', vi: 'Từ tối thứ Sáu không điện thoại. Hana cất trong ngăn kéo. Có khóa.', mood: 'happy' },
        { who: 'them', en: "Mum rang Hana's desk twice. She thinks I've been kidnapped.", vi: 'Mẹ em gọi tới quầy Hana hai lần. Mẹ tưởng em bị bắt cóc.', mood: 'happy' },
        { who: 'other', as: 'odile', en: 'Two coffees, you two. Sit by the rail. This is crossing eleven thousand and twelve.', vi: 'Hai ly cà phê đây, hai đứa. Ngồi cạnh lan can đi. Đây là chuyến thứ mười một nghìn không trăm mười hai.' },
        { who: 'them', en: 'I used to think if I stopped, someone would notice I was borrowed.', vi: 'Em từng nghĩ mình mà dừng lại thì sẽ có người nhận ra em là đồ đi mượn.', mood: 'thinking' },
        { who: 'you', en: 'And now?', vi: 'Còn bây giờ?' },
        { who: 'them', en: 'Now I just want to stop sometimes. With you. On a boat.', vi: 'Giờ em chỉ muốn thỉnh thoảng được dừng lại. Với anh. Trên một con thuyền.', mood: 'love' },
        { who: 'narr', vi: 'Phà vòng qua mũi đất rồi quay về bến. Priya úp ly xuống: hết sạch.' },
        { who: 'them', en: "Look. Empty. The first coffee I've finished in four years.", vi: 'Nhìn này. Hết sạch. Ly cà phê đầu tiên em uống hết trong bốn năm.', mood: 'surprised', cg: 'priya-cg-empty-cup' },
        { who: 'them', en: "I love you. That's not an action item. It's just true.", vi: 'Em yêu anh. Đó không phải đầu việc gì cả. Chỉ là sự thật.', mood: 'love' },
      ],
    },
    {
      id: 'priya-date-11',
      title: 'Hẹn hò lần mười một: hai cái bàn kê sát',
      scene: 'Sarah đã trả lời: chi nhánh ở thị trấn thành văn phòng thật, mỗi tuần cô lên Westbay hai ngày. Sáng thứ Ba đầu tiên, ai đó đã kê hai cái bàn sát nhau như năm đầu. Hana giả vờ đang nghe điện thoại.',
      // Sarah and Priya at last at two desks again: the learner's word decides how warm they start (`priya-date-11-c`, the
      // polite way, is remembered at the vows and in married life)
      lines: [
        { who: 'other', as: 'office', en: "Two desks. Pushed together. Somebody's been busy.", vi: 'Hai cái bàn. Kê sát nhau. Có người chăm chỉ ghê.' },
        { who: 'them', en: 'Not me. I would never. Hana, was it you?', vi: 'Không phải mình. Mình đời nào. Hana, em làm à?', mood: 'surprised' },
        { who: 'other', as: 'hana', en: "I'm on the phone. To nobody. Very busy.", vi: 'Em đang nghe điện thoại. Với không ai cả. Bận lắm.' },
        { who: 'narr', vi: 'Cái dập ghim cũ nằm đúng giữa hai cái bàn. Không ai với lấy nó.', cg: 'priya-cg-two-desks' },
        { who: 'other', as: 'office', en: "That's my stapler, Priya. It was always my stapler.", vi: 'Đó là cái dập ghim của mình, Priya. Từ đầu đã là của mình.' },
        { who: 'them', en: 'On paper, maybe.', vi: 'Trên giấy tờ thì có lẽ.', mood: 'pout' },
        { who: 'narr', vi: 'Tới trưa, hai cái bàn vẫn kê sát nhau. Không ai kéo ra.' },
        { who: 'them', en: 'Same desks as our first year. Same window. Different jobs.', vi: 'Hai cái bàn y như năm đầu. Cùng một khung cửa sổ. Khác công việc.', mood: 'thinking' },
      ],
      choice: {
        after: 5,
        q: 'Sarah và Priya cùng nhìn cái dập ghim. Bạn nói gì?',
        options: [
          {
            id: 'priya-date-11-a',
            en: 'She kept it on her desk four years, Sarah. Every single day.',
            vi: 'Bốn năm nay cô ấy để nó trên bàn, Sarah ạ. Ngày nào cũng vậy.',
            points: 20,
            reply: [
              { who: 'other', as: 'office', en: 'Four years? Priya. You could have just rung me.', vi: 'Bốn năm á? Priya. Cậu gọi cho mình một tiếng là được mà.' },
              { who: 'them', en: "I know. I'm ringing you now. From one desk away.", vi: 'Mình biết. Giờ mình gọi đây. Từ cái bàn bên cạnh.', mood: 'moved' },
            ],
          },
          {
            id: 'priya-date-11-b',
            en: 'Put it in the middle. It belongs to both of you.',
            vi: 'Để nó ở giữa đi. Nó là của cả hai người.',
            points: 15,
            reply: [
              { who: 'narr', vi: 'Sarah bật cười trước. Rồi Priya cũng cười, to nhất sảnh.' },
              { who: 'other', as: 'office', en: 'Fine. It lives in the middle. Like us.', vi: 'Được. Nó ở giữa. Giống hai đứa mình.' },
            ],
          },
          {
            id: 'priya-date-11-c',
            en: "I'll leave you two to talk about work.",
            vi: 'Để hai người bàn công việc nhé.',
            points: 0,
            reply: [
              { who: 'them', en: "Work. Yes. We're very good at work.", vi: 'Công việc. Ừ. Hai đứa giỏi khoản đó lắm.', mood: 'sad' },
              { who: 'other', as: 'office', en: 'We are. Shall we start, then?', vi: 'Đúng thế. Vậy mình bắt đầu nhé?' },
            ],
          },
        ],
      },
    },
  ],
  // a second courtship after the crisis's break-up (Suitor.again): he walked out at nine past four and she ended it;
  // she took the call alone and never had date 9 with him, so this stands in for the first date's replay
  again: [
    {
      id: 'priya-again-1',
      title: 'Hẹn hò lại: hai phút ở quầy Hana',
      scene: 'Mấy tuần sau, chiều thứ Sáu. Bạn đứng ở quầy thông tin; Hana ghi tên bạn vào lịch của Priya, bằng bút chì.',
      if: 'priya-left-at-four',
      unless: 'priya-date-9',
      lines: [
        { who: 'other', as: 'hana', en: "Two minutes. In pencil. That's all I'm giving you.", vi: 'Hai phút. Bằng bút chì. Em chỉ cho anh chừng đó thôi.' },
        { who: 'you', en: 'Pencil, so you can rub me out.', vi: 'Bút chì, để em tẩy anh đi được.' },
        { who: 'them', en: 'You left at nine minutes past four. I took the call alone.', vi: 'Anh đi lúc bốn giờ chín phút. Em nghe máy một mình.', mood: 'sad' },
        { who: 'them', en: 'Sarah came back with her own answer. And I kept my job.', vi: 'Sarah quay lại với câu trả lời của riêng cô ấy. Còn em giữ việc của em.', mood: 'happy' },
        { who: 'narr', vi: 'Priya xoay xoay cây bút chì của Hana trong tay.' },
        { who: 'them', en: "I'm glad I did it alone. I'd rather not, next time.", vi: 'Em mừng là mình làm được một mình. Nhưng lần sau thì em không muốn thế.', mood: 'sad' },
        { who: 'them', en: 'Two minutes are up. You can have ten more. On the bench outside.', vi: 'Hết hai phút rồi. Anh được thêm mười phút. Ở ghế đá ngoài kia.', mood: 'happy' },
        { who: 'them', en: 'And next time, bring a pen. Not a pencil.', vi: 'Còn lần sau, mang bút mực. Đừng mang bút chì.', mood: 'love' },
      ],
      choice: {
        after: 3,
        q: 'Priya gõ cây bút chì lên mặt quầy. Bạn nói gì?',
        options: [
          {
            id: 'priya-again-1-a',
            en: "I'm sorry I left. I should have sat on that step with you.",
            vi: 'Anh xin lỗi vì đã đi. Đáng ra anh phải ngồi trên bậc thang đó với em.',
            points: 15,
            reply: [{ who: 'them', en: 'Yes. You should have. The step was cold.', vi: 'Ừ. Đáng ra là thế. Bậc thang lạnh lắm.', mood: 'pout' }],
          },
          {
            id: 'priya-again-1-b',
            en: "You kept it? Priya, that's wonderful.",
            vi: 'Em giữ được à? Priya, tuyệt quá.',
            points: 10,
            reply: [{ who: 'them', en: 'It is. I wanted you there for it.', vi: 'Tuyệt thật. Em chỉ muốn lúc đó có anh.', mood: 'sad' }],
          },
          {
            id: 'priya-again-1-c',
            en: 'Can I book two minutes every Friday?',
            vi: 'Anh đặt hai phút mỗi thứ Sáu được không?',
            points: 5,
            reply: [{ who: 'them', en: "Ask Hana. She'll say yes before I do.", vi: 'Hỏi Hana ấy. Cô ấy sẽ gật trước cả em.', mood: 'thinking' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'priya-proposal',
    title: 'Hỏi cho đàng hoàng',
    scene: 'Sáng thứ Hai, chín giờ hai mươi lăm, vỉa hè trước trụ sở Meridian. Năm phút nữa là buổi họp thứ Hai.',
    // asked again after a "not yet" (`priya-proposal-later`): the lines before the ring change
    lines: [
      { who: 'them', en: "Five minutes to the meeting. You're not in my diary. What's this?", vi: 'Năm phút nữa họp. Trong lịch của em không có anh. Chuyện gì thế?', mood: 'surprised', unless: 'priya-proposal-later' },
      { who: 'them', en: "You again, before the meeting. Hana's pretending not to watch.", vi: 'Lại là anh, trước giờ họp. Hana đang giả vờ không nhìn.', mood: 'worried', if: 'priya-proposal-later' },
      { who: 'you', en: 'I nearly wrote you a letter. Hana said ask her properly.', vi: 'Anh suýt viết cho em một lá thư. Hana bảo phải hỏi cho đàng hoàng.', unless: 'priya-proposal-later' },
      { who: 'you', en: "I said I'd ask again. Properly. In my own voice.", vi: 'Anh đã bảo sẽ hỏi lại. Cho đàng hoàng. Bằng chính giọng của anh.', if: 'priya-proposal-later' },
      { who: 'narr', vi: 'Bạn quỳ xuống trên vỉa hè. Sau ô kính quầy thông tin, Hana đứng bật dậy.' },
      { who: 'you', en: "Not because someone else said no. You're my first choice, Priya.", vi: 'Không phải vì có ai đó đã từ chối. Em là lựa chọn đầu tiên của anh, Priya.' },
      { who: 'you', en: 'Will you marry me?', vi: 'Em lấy anh nhé?' },
      { who: 'them', en: 'On the pavement? Before the Monday meeting?', vi: 'Trên vỉa hè? Trước buổi họp thứ Hai?', mood: 'surprised', cg: 'priya-cg-pavement' },
      { who: 'them', en: "Yes. Yes! Nobody's ever asked me first.", vi: 'Có. Có chứ! Chưa ai từng hỏi em đầu tiên cả.', mood: 'moved', unless: 'priya-proposal-later' },
      { who: 'them', en: "Yes. I'm sure this time. Yes!", vi: 'Có. Lần này em chắc rồi. Có!', mood: 'moved', if: 'priya-proposal-later' },
      { who: 'other', as: 'whitlock', en: 'Good morning. Do carry on. The meeting can wait five minutes.', vi: 'Chào buổi sáng. Cứ tiếp tục đi. Buổi họp đợi năm phút được.' },
      { who: 'them', en: "Hana's crying behind the glass. Okay. Meeting. I'm going to be useless in it.", vi: 'Hana đang khóc sau ô kính kìa. Thôi. Họp. Lát nữa em sẽ chẳng làm được gì ra hồn.', mood: 'happy' },
    ],
  },
  // the endings by the route's bond (docs/romance-branching.md §3): `good` when it is high, `later` (a gentle "not yet")
  // when it is low; the usual proposal above in between, and after a "not yet" once a make-up date was heard
  endings: {
    good: {
      id: 'priya-proposal-good',
      title: 'Hỏi cho đàng hoàng',
      scene: 'Sáng thứ Hai, chín giờ hai mươi lăm, vỉa hè trước trụ sở Meridian. Năm phút nữa là buổi họp thứ Hai.',
      lines: [
        { who: 'them', en: "Five minutes to the meeting. You're not in my diary. What's this?", vi: 'Năm phút nữa họp. Trong lịch của em không có anh. Chuyện gì thế?', mood: 'surprised' },
        { who: 'you', en: 'I nearly wrote you a letter. Hana said ask her properly.', vi: 'Anh suýt viết cho em một lá thư. Hana bảo phải hỏi cho đàng hoàng.' },
        { who: 'narr', vi: 'Bạn quỳ xuống trên vỉa hè. Sau ô kính quầy thông tin, Hana đứng bật dậy.' },
        { who: 'you', en: "Not because someone else said no. You're my first choice, Priya.", vi: 'Không phải vì có ai đó đã từ chối. Em là lựa chọn đầu tiên của anh, Priya.' },
        { who: 'you', en: 'Will you marry me?', vi: 'Em lấy anh nhé?' },
        { who: 'them', en: 'On the pavement? Before the Monday meeting?', vi: 'Trên vỉa hè? Trước buổi họp thứ Hai?', mood: 'surprised', cg: 'priya-cg-pavement' },
        { who: 'them', en: "I told you first, at Mei's. Now you've asked me first. Yes.", vi: 'Ở sạp bà Mei, em kể với anh đầu tiên. Giờ anh hỏi em đầu tiên. Có.', mood: 'moved', if: 'priya-first-told' },
        { who: 'them', en: "Yes. Yes! Nobody's ever asked me first.", vi: 'Có. Có chứ! Chưa ai từng hỏi em đầu tiên cả.', mood: 'moved', unless: 'priya-first-told' },
        { who: 'narr', vi: 'Cả vòng người họp thứ Hai trên vỉa hè vỗ tay. Ông Whitlock bỏ mũ, vỗ theo. Buổi họp bắt đầu muộn, lần đầu tiên sau bốn năm.' },
        { who: 'them', en: 'Late. The Monday meeting is late. Best item on the agenda, ever.', vi: 'Muộn. Buổi họp thứ Hai muộn rồi. Mục hay nhất từng có trong chương trình họp.', mood: 'happy' },
      ],
    },
    later: {
      id: 'priya-proposal-later',
      title: 'Hỏi cho đàng hoàng',
      scene: 'Sáng thứ Hai, chín giờ hai mươi lăm, vỉa hè trước trụ sở Meridian. Năm phút nữa là buổi họp thứ Hai.',
      lines: [
        { who: 'them', en: "Five minutes to the meeting. You're not in my diary. What's this?", vi: 'Năm phút nữa họp. Trong lịch của em không có anh. Chuyện gì thế?', mood: 'surprised' },
        { who: 'narr', vi: 'Bạn quỳ xuống, mở hộp nhẫn. Sau ô kính, Hana đứng bật dậy, rồi từ từ ngồi xuống.' },
        { who: 'you', en: 'Priya, will you marry me?', vi: 'Priya, em lấy anh nhé?' },
        { who: 'narr', vi: 'Priya nhìn chiếc nhẫn rất lâu. Rồi cô kéo bạn đứng dậy, ra khỏi lối đi của mọi người.' },
        { who: 'them', en: 'I love you. I do. Out loud, no agenda.', vi: 'Em yêu anh. Thật đấy. Nói thẳng ra, không chương trình họp nào cả.', mood: 'love' },
        { who: 'them', en: 'But not long ago I nearly gave my whole job away.', vi: 'Nhưng mới đây thôi em còn suýt đem cho cả công việc của mình.', mood: 'worried' },
        { who: 'them', en: 'And that Friday at four, you walked out. I still think about it.', vi: 'Mà chiều thứ Sáu hôm đó, lúc bốn giờ, anh bỏ đi. Em vẫn còn nghĩ về chuyện đó.', mood: 'sad', if: 'priya-left-at-four' },
        { who: 'them', en: 'And sometimes I talk in office words and you hear something else.', vi: 'Mà đôi khi em nói bằng giọng công việc, còn anh lại nghe ra chuyện khác.', mood: 'sad', unless: 'priya-left-at-four' },
        { who: 'narr', vi: 'Priya gập hộp nhẫn lại, đặt vào tay bạn, rồi nắm chặt lấy tay bạn.' },
        { who: 'them', en: "Ask me again. I'll be listening.", vi: 'Hỏi lại em nhé. Em sẽ lắng nghe.', mood: 'love' },
      ],
    },
  },
  // after a "not yet": make-up dates, one a day, each with a key line; one heard right and the ring may come back
  // three days after the "not yet" (else three days after the second)
  mends: [
    {
      id: 'priya-mend-1',
      title: 'Ba cái điện thoại trong ngăn kéo',
      scene: 'Sáu giờ chiều, sảnh trụ sở. Priya đứng ở quầy của Hana, ba cái điện thoại xếp hàng trên mặt kính.',
      // the key line (3) turns on want / won't: she wants the phones off tonight
      lines: [
        { who: 'them', en: "Hi. I've been thinking about the ring. Quite a lot.", vi: 'Chào anh. Em nghĩ về chiếc nhẫn. Khá nhiều.', mood: 'worried' },
        { who: 'you', en: 'Me too. Have you got an hour?', vi: 'Anh cũng vậy. Em có một tiếng không?' },
        { who: 'them', en: 'I have. Hana cleared my evening. In pen.', vi: 'Có. Hana dọn trống buổi tối cho em rồi. Bằng bút mực.', mood: 'happy' },
        { who: 'them', en: 'And I want the phones off tonight. All three.', vi: 'Và tối nay em muốn tắt điện thoại. Cả ba.', mood: 'thinking' },
        { who: 'narr', vi: 'Ba cái điện thoại nằm trong ngăn kéo của Hana. Hai người đi dọc phố Chợ, không ai vội.' },
        { who: 'other', as: 'amira', en: 'Priya, no phones? On a weekday? He must be special.', vi: 'Priya, không điện thoại à? Giữa tuần? Anh này chắc đặc biệt lắm.' },
        { who: 'them', en: 'Not yet was me being careful. Careful is my job.', vi: 'Câu "chưa" hôm đó là em đang cẩn thận. Cẩn thận là nghề của em mà.', mood: 'thinking' },
        { who: 'them', en: 'Ask me again soon. My diary is clear.', vi: 'Sớm hỏi lại em nhé. Lịch của em trống rồi.', mood: 'love', if: 'priya-mend-1-d' },
        { who: 'them', en: "Same time tomorrow? I'll bring the key to the drawer.", vi: 'Mai giờ này nhé? Em mang theo chìa khóa ngăn kéo.', mood: 'happy', unless: 'priya-mend-1-d' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Hana chờ, tay đặt trên ngăn kéo. Bạn nói gì?',
        options: [
          {
            id: 'priya-mend-1-d',
            en: 'Then off they go. Hana, the drawer, please.',
            vi: 'Vậy tắt hết. Hana, cho vào ngăn kéo giúp nhé.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'The drawer. With the lock. Thank you, Hana.', vi: 'Ngăn kéo. Có khóa. Cảm ơn em, Hana.', mood: 'happy' }],
          },
          {
            id: 'priya-mend-1-e',
            en: "Okay, keep them on. I'll wait while you take your calls.",
            vi: 'Ừ, cứ để máy. Em nghe điện thoại, anh đợi.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Keep them on? I want them off.', vi: 'Để máy á? Em muốn tắt mà.', mood: 'pout' },
              { who: 'them', en: 'I want them off. Tonight is ours.', vi: 'Em muốn tắt hết. Tối nay là của mình.', mood: 'love', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Priya nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'priya-mend-1-e1',
                  en: 'Sorry. Off, then. All three, in the drawer.',
                  vi: 'Xin lỗi em. Vậy tắt. Cả ba, cho vào ngăn kéo.',
                  points: 8,
                  reply: [{ who: 'them', en: 'All three. Hana, lock it before I change my mind.', vi: 'Cả ba. Hana, khóa lại trước khi chị đổi ý.', mood: 'happy' }],
                },
                {
                  id: 'priya-mend-1-e2',
                  en: 'Are you sure? What if Mr Whitlock rings?',
                  vi: 'Em chắc không? Lỡ ông Whitlock gọi thì sao?',
                  points: -5,
                  reply: [{ who: 'them', en: "Then he rings Hana. Tonight that's her job, not mine.", vi: 'Thì ông ấy gọi Hana. Tối nay đó là việc của cô ấy, không phải của em.', mood: 'pout' }],
                },
              ],
            },
          },
          {
            id: 'priya-mend-1-f',
            en: 'Fine by me. Just turn the red one up loud.',
            vi: 'Anh thấy ổn. Chỉ cần vặn to cái máy đỏ lên.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'The red one? I said off. All of them. Even yours.', vi: 'Cái máy đỏ á? Em bảo tắt mà. Tắt hết. Cả cái của anh.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'priya-mend-2',
      title: 'Danh sách mười bảy dòng',
      scene: 'Tối thứ Bảy ở sạp há cảo của bà Mei. Priya rút từ túi áo ra một tờ giấy gấp tư.',
      // the key line (2) turns on a number: seventeen reasons, not seventy
      lines: [
        { who: 'them', en: "Don't laugh. I made a list. It's what I do.", vi: 'Đừng cười. Em làm một danh sách. Em vốn thế mà.', mood: 'worried' },
        { who: 'you', en: 'A list of what?', vi: 'Danh sách gì?' },
        { who: 'them', en: 'Reasons. Seventeen of them. Why I want to say yes.', vi: 'Lý do. Mười bảy cái. Vì sao em muốn đồng ý.', mood: 'love' },
        { who: 'narr', vi: 'Bà Mei đặt thêm một xửng há cảo xuống, liếc tờ giấy, rồi gật đầu như đã đọc hết.' },
        { who: 'other', as: 'mei', en: 'Read him number one, Priya. I want to hear it too.', vi: 'Đọc cậu ấy nghe cái số một đi, Priya. Bà cũng muốn nghe.' },
        { who: 'them', en: "Ask me again soon. I'll bring the list. And a pen.", vi: 'Sớm hỏi lại em nhé. Em sẽ mang danh sách theo. Và một cây bút.', mood: 'love' },
      ],
      choice: {
        after: 2,
        hear: [2],
        q: 'Priya đẩy tờ giấy qua bàn. Bạn nói gì?',
        options: [
          {
            id: 'priya-mend-2-d',
            en: 'Seventeen. Read me number one.',
            vi: 'Mười bảy. Đọc anh nghe cái số một.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'Number one. You came back after I said not yet.', vi: 'Số một. Em nói chưa, mà anh vẫn quay lại.', mood: 'moved' }],
          },
          {
            id: 'priya-mend-2-e',
            act: 'joke',
            en: 'Only seventeen? I had eighteen for you.',
            vi: 'Có mười bảy thôi à? Anh có mười tám lý do cho em đấy.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: 'Eighteen was you stealing my dumplings. I crossed it out.', vi: 'Cái thứ mười tám là anh ăn trộm há cảo của em. Em gạch đi rồi.', mood: 'happy' }],
          },
          {
            id: 'priya-mend-2-f',
            en: "Seventy? You've been busy. Read me the best one.",
            vi: 'Bảy mươi á? Em chăm chỉ ghê. Đọc anh nghe cái hay nhất.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Seventy? I have a job.', vi: 'Bảy mươi á? Em còn phải đi làm.', mood: 'pout' },
              { who: 'them', en: 'Seventeen. Ten and seven. On one page.', vi: 'Mười bảy. Mười với bảy. Trên một trang giấy.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Priya nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'priya-mend-2-f1',
                  en: 'Sorry. Seventeen. Then read me number one.',
                  vi: 'Xin lỗi em. Mười bảy. Vậy đọc anh nghe cái số một.',
                  points: 8,
                  reply: [{ who: 'them', en: 'Number one. You came back after I said not yet.', vi: 'Số một. Em nói chưa, mà anh vẫn quay lại.', mood: 'moved' }],
                },
                {
                  id: 'priya-mend-2-f2',
                  en: "I'll read them all later. At home.",
                  vi: 'Để lát về nhà anh đọc hết.',
                  points: -5,
                  reply: [{ who: 'them', en: "Later. Okay. They'll keep. They're on paper.", vi: 'Để sau. Ừ. Không mất đâu. Giấy trắng mực đen mà.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'priya-mend-2-g',
            en: "Seventy reasons? I'll need more dumplings.",
            vi: 'Bảy mươi lý do á? Vậy anh cần thêm há cảo.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Seventy? I'm efficient. Seventeen. Very good ones.", vi: 'Bảy mươi á? Em làm việc gọn lắm. Mười bảy. Toàn cái hay.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  vows: {
    id: 'priya-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay, gió nhẹ từ vịnh. Đồng nghiệp ở Meridian và người quen ở chợ đứng kín bờ kè. Sơ đồ chỗ ngồi do Sarah vẽ trong một cuốn sổ của cô. Sau lời thề: chiếu ảnh cưới — điện thoại, dập ghim, đu quay và phòng mười bốn.',
    // wedding-day cinema: Meridian / phones / stapler / seafront language
    cinema: [
      'priya-cg-wed-seafront',
      'priya-cg-wed-hana-phones',
      'priya-cg-wedding',
      'priya-cg-wed-rings',
      'priya-cg-wed-kiss',
      'priya-cg-wed-stapler',
      'priya-cg-wed-whitlock',
      'priya-cg-wed-toast',
      'priya-cg-wed-dance',
      'priya-cg-wed-dessert',
      'priya-cg-wed-pavement',
      'priya-cg-wed-ferris',
      'priya-cg-wed-cupboard',
      'priya-cg-wed-sunset',
      'priya-cg-wed-home',
    ],
    lines: [
      { who: 'narr', vi: 'Hana giữ cả ba cái điện thoại của Priya, mặt nghiêm như giữ hồ sơ mật. Mẹ Priya ngồi hàng đầu, cầm bản chương trình buổi lễ do chính bà soạn. Sarah ngồi cạnh bà, trên đùi là cái dập ghim thắt nơ đỏ.', unless: 'priya-date-11-c' },
      { who: 'narr', vi: 'Hana giữ cả ba cái điện thoại của Priya, mặt nghiêm như giữ hồ sơ mật. Mẹ Priya ngồi hàng đầu, cầm bản chương trình buổi lễ do chính bà soạn. Sarah ngồi hàng cuối, sát bờ kè, cái dập ghim thắt nơ đỏ trong lòng.', if: 'priya-date-11-c' },
      { who: 'them', en: 'Four years ago I got a job somebody else said no to.', vi: 'Bốn năm trước, em nhận một công việc người khác đã từ chối.', mood: 'thinking' },
      { who: 'them', en: "Today I'm marrying somebody who asked me first.", vi: 'Hôm nay em lấy một người đã hỏi em đầu tiên.', mood: 'love', cg: 'priya-cg-wedding' },
      { who: 'them', en: 'You asked how I was, and waited for the real answer. I promise to give it.', vi: 'Anh hỏi em thấy sao, rồi chờ câu trả lời thật. Em hứa sẽ luôn nói câu thật.', mood: 'moved', if: 'priya-date-9-a' },
      { who: 'them', en: 'I promise to say what I mean. Not in office words.', vi: 'Em hứa sẽ nói đúng điều em nghĩ. Không bằng giọng công việc.', mood: 'moved', unless: 'priya-date-9-a' },
      { who: 'you', en: "I promise to keep asking, even when you say you're fine.", vi: 'Anh hứa sẽ cứ hỏi, kể cả khi em bảo em ổn.' },
      { who: 'narr', vi: 'Sarah vỗ tay trước tiên. Rồi cô đi lên, đặt cái dập ghim thắt nơ vào tay Priya: "Của cậu. Từ lâu rồi."' },
      { who: 'other', as: 'vivian', en: "I said I was still deciding about you. I've decided. You'll do.", vi: 'Chị đã bảo chị còn đang cân nhắc về cậu. Chị cân nhắc xong rồi. Được đấy.', if: 'priya-date-7-c' },
      { who: 'other', as: 'vivian', en: "I don't cry at weddings. This is the bay wind. Don't tell anyone.", vi: 'Chị không khóc ở đám cưới. Đây là gió ngoài vịnh. Đừng kể với ai.', unless: 'priya-date-7-c' },
      { who: 'them', en: "No phones until dessert. That's Gianna's rule, and now it's ours.", vi: 'Không điện thoại cho tới món tráng miệng. Luật của Gianna, giờ là luật của mình.', mood: 'happy' },
    ],
  },
  daily: [
    {
      id: 'priya-daily-1',
      title: 'Ly cà phê nguội thứ ba',
      scene: 'Giữa buổi sáng ở trụ sở. Trên bàn Priya có ba cái ly, cái nào cũng còn một nửa.',
      lines: [
        { who: 'them', en: "Hana says this is my third cold coffee today. Don't.", vi: 'Hana bảo đây là ly cà phê nguội thứ ba hôm nay. Anh đừng nói gì.', mood: 'pout' },
        { who: 'you', en: "I didn't say a word.", vi: 'Anh có nói câu nào đâu.' },
        { who: 'them', en: 'You were thinking it. Loudly.', vi: 'Anh đang nghĩ thế. Nghĩ to lắm.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-daily-2',
      title: 'Cái dập ghim',
      scene: 'Priya cầm cái dập ghim cũ, xoay xoay trong tay.',
      lines: [
        { who: 'them', en: 'Sarah rang. She wants the stapler back. Again.', vi: 'Sarah gọi. Cô ấy đòi lại cái dập ghim. Lại nữa.', mood: 'pout' },
        { who: 'you', en: 'Is it really hers?', vi: 'Nó có thật là của cô ấy không?' },
        { who: 'them', en: "On paper, maybe. In my heart, it's mine.", vi: 'Trên giấy tờ thì có lẽ. Trong lòng em thì nó là của em.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-daily-3',
      title: 'Ba cái điện thoại',
      scene: 'Ba cái điện thoại xếp hàng trên bàn: xanh lá, đen, đỏ.',
      lines: [
        { who: 'them', en: 'Green is Whitlock, black is work, red is you.', vi: 'Xanh lá là ông Whitlock, đen là công việc, đỏ là anh.', mood: 'neutral' },
        { who: 'you', en: 'Why am I the red one?', vi: 'Sao anh lại là cái màu đỏ?' },
        { who: 'them', en: 'Because the red one is the one I always pick up.', vi: 'Vì cái màu đỏ là cái em lúc nào cũng nghe.', mood: 'love', cg: 'priya-cg-red-phone' },
      ],
    },
    {
      id: 'priya-daily-4',
      title: 'Lại phòng mười bốn',
      scene: 'Priya bước ra từ một cánh cửa hẹp ở hành lang, tóc dính mạng nhện.',
      lines: [
        { who: 'them', en: "I sat in room fourteen again. It's still a cupboard.", vi: 'Em lại ngồi nhầm phòng mười bốn. Nó vẫn là cái kho.', mood: 'pout' },
        { who: 'narr', vi: 'Hana bên quầy thông tin lấy tay che miệng cười.' },
        { who: 'them', en: "Don't laugh. Mr Whitlock once ordered four hundred chairs.", vi: 'Đừng cười. Có lần ông Whitlock còn đặt bốn trăm cái ghế.', mood: 'happy' },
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
            reply: [{ who: 'them', en: 'Laminated, please. Hana will love it.', vi: 'Ép nhựa nhé. Hana sẽ thích lắm.', mood: 'happy' }],
          },
          {
            id: 'priya-daily-4-b',
            en: 'At least it was quiet in there.',
            vi: 'Ít ra trong đó cũng yên tĩnh.',
            points: 15,
            reply: [{ who: 'them', en: 'It was, actually. Ten whole minutes. Lovely.', vi: 'Ừ, công nhận. Trọn mười phút. Dễ chịu ghê.', mood: 'love' }],
          },
          {
            id: 'priya-daily-4-c',
            en: 'How do you run a whole office?',
            vi: 'Thế mà em điều hành được cả một văn phòng à?',
            points: 0,
            reply: [{ who: 'them', en: 'Very well, thank you. Rooms are a separate issue.', vi: 'Rất tốt, cảm ơn anh. Phòng ốc là chuyện khác.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'priya-daily-5',
      title: 'Thứ Sáu, bốn giờ mười',
      scene: 'Chiều thứ Sáu. Priya đứng nép ở cửa, nhìn về phía quầy của Hana.',
      lines: [
        { who: 'them', en: "It's ten past four on Friday. Sarah's ringing Hana now.", vi: 'Bốn giờ mười chiều thứ Sáu. Giờ này Sarah đang gọi cho Hana.', mood: 'thinking' },
        { who: 'you', en: 'Do you ever pick up when she rings?', vi: 'Có bao giờ em nghe máy khi cô ấy gọi không?' },
        { who: 'them', en: "Never. I just listen from the doorway. Don't tell her.", vi: 'Không bao giờ. Em chỉ đứng ở cửa nghe thôi. Đừng kể với cô ấy.', mood: 'love' },
      ],
    },
    {
      id: 'priya-daily-6',
      title: 'Về nhà đúng giờ',
      scene: 'Sáu giờ tối. Priya cầm ba cái điện thoại đã tắt, nhìn bạn nghi ngờ.',
      lines: [
        { who: 'them', en: 'Hana switched my phones off at six. All three.', vi: 'Sáu giờ Hana tắt hết điện thoại của em. Cả ba.', mood: 'surprised' },
        { who: 'you', en: "Good. Dinner's ready.", vi: 'Tốt. Bữa tối xong rồi.' },
        { who: 'them', en: 'You two planned this together. I see. Noted.', vi: 'Hai người bày chuyện này với nhau. Em hiểu rồi. Đã ghi nhận.', mood: 'pout' },
      ],
    },
    {
      id: 'priya-daily-7',
      title: 'Sách thư viện',
      scene: 'Priya đặt máy xuống, mặt hơi ngượng.',
      lines: [
        { who: 'them', en: 'Mr Finch rang. Another library book, five weeks late.', vi: 'Ông Finch gọi. Thêm một cuốn sách thư viện, trễ năm tuần.', mood: 'worried' },
        { who: 'you', en: 'Not eleven weeks this time?', vi: 'Lần này không phải mười một tuần à?' },
        { who: 'them', en: "Five. I'm growing as a person.", vi: 'Năm thôi. Em đang tiến bộ đấy.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-daily-8',
      title: 'Họp trên vỉa hè',
      scene: 'Sáng thứ Hai, đồng nghiệp đã đứng thành vòng trên vỉa hè trước trụ sở.',
      lines: [
        { who: 'them', en: 'Monday meeting at half nine. On the pavement, as usual.', vi: 'Họp thứ Hai lúc chín rưỡi. Trên vỉa hè, như mọi khi.', mood: 'neutral' },
        { who: 'you', en: 'Why on the pavement?', vi: 'Sao lại họp trên vỉa hè?' },
        { who: 'them', en: "Whitlock likes fresh air. And it's shorter when it's cold.", vi: 'Ông Whitlock thích không khí trong lành. Mà trời lạnh thì họp ngắn hơn.', mood: 'happy' },
      ],
    },
  ],
  // married life's story (Suitor.story): told one a day before the rotating `daily`, in person only (a day in the
  // town gets the phone call instead and the chapter waits); one key line (chapter 5: thirty / thirteen)
  story: [
    {
      id: 'priya-story-1',
      title: 'Ba cái điện thoại, một ổ cắm',
      scene: 'Đêm đầu ở nhà mới. Thùng các-tông còn chưa mở, nhưng ba cái điện thoại đã có chỗ sạc riêng trên bậu cửa sổ.',
      lines: [
        { who: 'them', en: 'Green on the left, black on the right. Red in the middle.', vi: 'Xanh lá bên trái, đen bên phải. Đỏ ở giữa.', mood: 'happy' },
        { who: 'you', en: 'Why is mine in the middle?', vi: 'Sao cái của anh lại ở giữa?' },
        { who: 'them', en: 'So I can reach it in the dark. Obviously.', vi: 'Để tối em với tới được. Rõ quá còn gì.', mood: 'love' },
        { who: 'narr', vi: 'Nửa đêm, cái máy xanh lá rung. Priya trở mình, úp nó xuống, rồi ngủ tiếp.' },
        { who: 'them', en: 'Whitlock can wait till seven. Married people sleep.', vi: 'Ông Whitlock đợi tới bảy giờ được. Người có vợ có chồng thì phải ngủ.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-story-2',
      title: 'Thứ Bảy không có cuộc họp tám giờ',
      scene: 'Tám giờ sáng thứ Bảy. Priya đã mặc áo khoác, đứng giữa phòng khách.',
      lines: [
        { who: 'them', en: "I'm dressed. I'm ready. For what? There's nothing at eight.", vi: 'Em mặc đồ rồi. Em sẵn sàng rồi. Để làm gì? Tám giờ chẳng có gì cả.', mood: 'surprised' },
        { who: 'them', en: "Hana deleted my Saturday eight o'clock. As a wedding present.", vi: 'Hana xóa cuộc họp tám giờ thứ Bảy của em. Coi như quà cưới.', mood: 'pout' },
        { who: 'you', en: 'So what do people do at eight on a Saturday?', vi: 'Thế người ta làm gì lúc tám giờ sáng thứ Bảy?' },
        { who: 'them', en: "I really don't know. Tell me. Quickly, before I check my email.", vi: 'Em thật sự không biết. Nói em nghe đi. Nhanh lên, trước khi em mở email.', mood: 'worried' },
        { who: 'narr', vi: 'Tới chín giờ, Priya mới nhớ ra là mình chưa xem email. Cô không xem.' },
      ],
      choice: {
        after: 3,
        q: 'Priya vẫn mặc nguyên áo khoác. Bạn đề nghị gì?',
        options: [
          {
            id: 'priya-story-2-a',
            en: "Back to bed. Coffee in bed. I'll bring it hot.",
            vi: 'Quay lại giường. Uống cà phê trên giường. Anh mang lên nóng hổi.',
            points: 10,
            reply: [{ who: 'them', en: 'Hot coffee in bed. I might actually finish it.', vi: 'Cà phê nóng trên giường. Có khi em uống hết thật.', mood: 'happy' }],
          },
          {
            id: 'priya-story-2-b',
            en: 'Walk number two from your library book. To the harbour.',
            vi: 'Cuộc dạo số hai trong cuốn sách thư viện của em. Ra bến cảng.',
            points: 10,
            reply: [{ who: 'them', en: "Walk two. Eleven minutes. I'll time it.", vi: 'Cuộc dạo số hai. Mười một phút. Em bấm giờ.', mood: 'happy' }],
          },
          {
            id: 'priya-story-2-c',
            en: "Let's go to Poppy's. First in the queue.",
            vi: 'Mình ra tiệm Poppy đi. Xếp hàng đầu tiên.',
            points: 5,
            reply: [{ who: 'them', en: 'First in a queue. Finally, something I am good at.', vi: 'Xếp hàng đầu tiên. Cuối cùng cũng có việc em giỏi.', mood: 'happy' }],
          },
        ],
      },
    },
    {
      id: 'priya-story-3',
      title: 'Hana ghi bằng bút mực',
      scene: 'Priya mở lịch làm việc trên bàn bếp. Mỗi ngày, ở ô sáu giờ chiều, Hana đã ghi sẵn bằng bút mực: Về nhà.',
      lines: [
        { who: 'them', en: "Six o'clock. Every day. In pen. Until December.", vi: 'Sáu giờ. Ngày nào cũng có. Bằng bút mực. Tới tận tháng Mười Hai.', mood: 'surprised' },
        { who: 'them', en: "I tried to move one. It won't move. It's pen.", vi: 'Em thử dời một cái. Không dời được. Bút mực mà.', mood: 'pout' },
        { who: 'you', en: "Good. Hana's on my side.", vi: 'Tốt. Hana đứng về phía anh.' },
        { who: 'them', en: "Hana's on everybody's side. That's the scary part.", vi: 'Hana đứng về phía tất cả mọi người. Thế mới đáng sợ.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-story-4',
      title: 'Lần đầu giận bằng lời thường',
      scene: 'Bạn quên mua sữa lần thứ ba trong tuần. Priya mở tủ lạnh, nhìn vào chỗ trống.',
      lines: [
        { who: 'them', en: 'Noted.', vi: 'Đã ghi nhận.', mood: 'pout' },
        { who: 'them', en: "No. Not noted. I'm cross. Properly cross. About milk.", vi: 'Không. Không phải ghi nhận. Em giận. Giận thật sự. Vì sữa.', mood: 'pout' },
        { who: 'you', en: "That's the first time you've said cross. Not noted.", vi: 'Đây là lần đầu em nói giận. Chứ không phải ghi nhận.' },
        { who: 'them', en: "Is it? Huh. It feels better. I'm still cross.", vi: 'Thế à? Ồ. Nói ra dễ chịu hơn. Em vẫn giận.', mood: 'happy' },
        { who: 'narr', vi: 'Mười phút sau bạn về với hai chai sữa. Trên cửa tủ lạnh đã có tờ giấy nhớ: Sữa. Gạch chân hai lần.' },
      ],
    },
    {
      id: 'priya-story-5',
      title: 'Nửa tiếng của Sarah',
      scene: 'Chiều thứ Sáu ở bờ biển. Thứ Sáu nào Sarah cũng ngồi đây một tiếng rồi mới bắt chuyến xe năm giờ bốn mươi; hôm nay Priya rủ bạn đi cùng.',
      // a key line in married life (docs/romance-branching.md §2): a number, thirty minutes, not thirteen
      lines: [
        { who: 'them', en: 'She says I can come on Fridays now. With conditions.', vi: 'Cô ấy bảo giờ thứ Sáu em được tới. Có điều kiện.', mood: 'happy', unless: 'priya-date-11-c' },
        { who: 'them', en: 'She says I can come on Fridays now. It took her a while.', vi: 'Cô ấy bảo giờ thứ Sáu em được tới. Phải lâu lắm cô ấy mới chịu.', mood: 'thinking', if: 'priya-date-11-c' },
        { who: 'them', en: 'She gives me thirty minutes. Then the bench is hers.', vi: 'Cô ấy cho em ba mươi phút. Sau đó ghế đá là của cô ấy.', mood: 'thinking' },
        { who: 'narr', vi: 'Ba mươi phút. Không ai xem điện thoại. Sarah đọc sách, Priya ngắm vịnh, bạn ngồi giữa.' },
        { who: 'other', as: 'office', en: 'Same time next Friday, you two. Out loud, so nobody forgets.', vi: 'Thứ Sáu tới giờ này nhé, hai người. Nói thành lời hẳn hoi để không ai quên.' },
        { who: 'them', en: 'She said it out loud. Four years, and she said it out loud.', vi: 'Cô ấy nói thành lời. Bốn năm, và cô ấy nói thành lời.', mood: 'moved' },
      ],
      choice: {
        after: 2,
        hear: [2],
        q: 'Priya đưa bạn cái đồng hồ đeo tay của cô. Bạn làm gì?',
        options: [
          {
            id: 'priya-story-5-a',
            en: "Thirty. I'll set the timer and say nothing for twenty-nine.",
            vi: 'Ba mươi. Anh hẹn giờ, rồi im lặng hai mươi chín phút.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: 'You, quiet for twenty-nine minutes? I want to see that.', vi: 'Anh mà im được hai mươi chín phút á? Em muốn xem lắm.', mood: 'happy' }],
          },
          {
            id: 'priya-story-5-b',
            act: 'quiet',
            vi: 'Hẹn giờ ba mươi phút, rồi ngồi xuống đầu ghế bên kia, im lặng.',
            points: 8,
            heard: true,
            reply: [{ who: 'narr', vi: 'Hai mươi chín phút sau, Priya là người lên tiếng trước. Sarah bật cười.' }],
          },
          {
            id: 'priya-story-5-c',
            en: "Thirteen minutes? Then let's not waste one. Sit.",
            vi: 'Mười ba phút á? Vậy đừng phí phút nào. Ngồi đi.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Thirteen? She's strict, not cruel.", vi: 'Mười ba á? Cô ấy nghiêm thôi, đâu có ác.', mood: 'pout' },
              { who: 'them', en: 'Thirty minutes. Half an hour. Then the bench is hers.', vi: 'Ba mươi phút. Nửa tiếng. Rồi ghế đá là của cô ấy.', mood: 'happy', careful: true },
            ],
          },
          {
            id: 'priya-story-5-d',
            en: "Thirteen? Then I'll buy the ice creams fast.",
            vi: 'Mười ba á? Vậy anh đi mua kem thật nhanh.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Thirteen? I said thirty. Buy them slowly.', vi: 'Mười ba á? Em bảo ba mươi mà. Cứ mua từ từ.', mood: 'happy' }],
          },
        ],
      },
    },
    {
      id: 'priya-story-6',
      title: 'Quà cưới của ông Whitlock',
      scene: 'Quà cưới của ông Whitlock tới muộn ba tuần. Trong hộp là một cái dập ghim mới tinh.',
      lines: [
        { who: 'them', en: 'A stapler. From Mr Whitlock. With a card.', vi: 'Một cái dập ghim. Của ông Whitlock. Có kèm thiệp.', mood: 'surprised' },
        { who: 'them', en: "To Priya and her husband, at Hill Farm. We don't live at Hill Farm.", vi: 'Gửi Priya và chồng, ở Trại Đồi. Nhà mình đâu có ở Trại Đồi.', mood: 'happy' },
        { who: 'you', en: 'Two staplers now. One from Sarah, one from Mr Whitlock.', vi: 'Giờ có hai cái dập ghim. Một của Sarah, một của ông Whitlock.' },
        { who: 'them', en: 'One each. Nobody in this house ever has to share a stapler.', vi: 'Mỗi người một cái. Nhà này không ai phải dùng chung dập ghim nữa.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-story-7',
      title: 'Bát súp',
      scene: 'Priya bị cảm. Ba cái điện thoại tắt, nằm trong ngăn kéo. Cô nằm trên sofa, nhìn trần nhà như nhìn một bản báo cáo.',
      lines: [
        { who: 'them', en: "I don't know how to be ill. Is there an agenda?", vi: 'Em không biết ốm thì phải làm gì. Có chương trình không?', mood: 'worried' },
        { who: 'you', en: "Item one, soup. Item two, sleep. That's the whole meeting.", vi: 'Mục một, ăn súp. Mục hai, ngủ. Cả buổi họp chỉ có thế.' },
        { who: 'narr', vi: 'Bạn đặt bát súp lên bàn. Priya nhìn nó một lúc lâu.' },
        { who: 'them', en: "Nobody's ever brought me soup. I'm the one who orders the pudding.", vi: 'Chưa ai từng mang súp cho em. Em toàn là người gọi bánh pudding cho người khác.', mood: 'moved' },
        { who: 'them', en: 'Is this how Sarah felt? At the window table?', vi: 'Hồi đó Sarah thấy thế này à? Ở cái bàn cạnh cửa sổ?', mood: 'thinking' },
        { who: 'them', en: "Don't answer. Soup. Then sleep. Then you can tell me.", vi: 'Đừng trả lời. Ăn súp. Rồi ngủ. Rồi anh hẵng kể.', mood: 'love' },
      ],
    },
    {
      id: 'priya-story-8',
      title: 'Cuốn sách trả đúng hạn',
      scene: 'Thư viện Westbay, sáng thứ Bảy. Priya đặt một cuốn sách lên quầy, trước hạn hai ngày.',
      lines: [
        { who: 'them', en: 'Two days early, Mr Finch. Two days.', vi: 'Sớm hai ngày, thưa ông Finch. Hai ngày đấy.', mood: 'happy' },
        { who: 'narr', vi: 'Ông Finch nhìn cuốn sách, nhìn Priya, rồi bắt tay cô. Lần đầu tiên.' },
        { who: 'them', en: "He shook my hand. I've had promotions that felt smaller.", vi: 'Ông ấy bắt tay em. Có lần em được thăng chức còn thấy nhỏ hơn thế.', mood: 'moved' },
        { who: 'you', en: 'Which book was it?', vi: 'Cuốn nào thế?' },
        { who: 'them', en: 'The walks book. Thirty-one done, with you. The rest next year.', vi: 'Cuốn sách đi dạo. Đi được ba mươi mốt cuộc, với anh. Phần còn lại để sang năm.', mood: 'love' },
        { who: 'them', en: 'And Claire at Harbour Press wants walk one hundred and one. Written by me.', vi: 'Mà Claire ở Harbour Press muốn có cuộc dạo thứ một trăm lẻ một. Do em viết.', mood: 'surprised' },
      ],
    },
    {
      id: 'priya-story-9',
      title: 'Sinh nhật Hana',
      scene: 'Priya trải ra bàn bếp một bản kế hoạch: tiệc bất ngờ cho Hana, mười bốn mục, có cả phương án dự phòng.',
      lines: [
        { who: 'them', en: "Hana keeps everybody's secrets. This one she mustn't know.", vi: 'Hana giữ bí mật của mọi người. Chuyện này thì cô ấy không được biết.', mood: 'thinking' },
        { who: 'you', en: 'Fourteen items for one party?', vi: 'Mười bốn mục cho một bữa tiệc?' },
        { who: 'them', en: 'Item fourteen is the cake. Not in room fourteen. Never again.', vi: 'Mục mười bốn là cái bánh. Không để trong phòng mười bốn. Không bao giờ nữa.', mood: 'happy' },
        { who: 'narr', vi: 'Hôm tiệc, Hana bước vào quán Gianna và nhìn quanh phòng.' },
        { who: 'other', as: 'hana', en: "Item eleven is a bit early, Priya. I've known since Tuesday.", vi: 'Mục mười một hơi sớm đấy, chị Priya. Em biết từ thứ Ba rồi.' },
        { who: 'them', en: 'She knew. Of course she knew. She cried anyway.', vi: 'Cô ấy biết. Dĩ nhiên là biết. Mà vẫn khóc.', mood: 'happy' },
      ],
      choice: {
        after: 2,
        q: 'Priya đưa bạn cây bút. Bạn nhận mục nào?',
        options: [
          {
            id: 'priya-story-9-a',
            en: "I'll keep Hana busy. I'll ask her about the diary.",
            vi: 'Anh lo giữ chân Hana. Anh hỏi cô ấy chuyện cuốn lịch.',
            points: 10,
            reply: [{ who: 'them', en: 'Perfect. She can talk about the diary for an hour.', vi: 'Hoàn hảo. Nói về cuốn lịch thì cô ấy nói được cả tiếng.', mood: 'happy' }],
          },
          {
            id: 'priya-story-9-b',
            en: "I'll ask Gianna to hide the cake under her counter.",
            vi: 'Anh nhờ Gianna giấu bánh dưới quầy của bà ấy.',
            points: 10,
            reply: [{ who: 'them', en: "Gianna's. Phones in the basket, cake under the counter. Good.", vi: 'Quán Gianna. Điện thoại trong giỏ, bánh dưới quầy. Được.', mood: 'happy' }],
          },
          {
            id: 'priya-story-9-c',
            en: 'Maybe just a card? Fourteen items is a lot.',
            vi: 'Hay chỉ tặng thiệp thôi? Mười bốn mục nhiều quá.',
            points: 5,
            reply: [{ who: 'them', en: "A card is item three. I'm not cutting items.", vi: 'Thiệp là mục ba. Em không cắt mục nào đâu.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'priya-story-10',
      title: 'Câu trả lời thật',
      scene: 'Chín giờ tối Priya mới về. Cô treo áo khoác, rồi đứng yên trong bếp.',
      lines: [
        { who: 'them', en: 'Fine. Busy. The usual.', vi: 'Ổn. Bận. Như mọi khi.', mood: 'neutral' },
        { who: 'narr', vi: 'Một lúc sau, Priya tựa đầu vào vai bạn. Cái máy đen reo; cô để nó reo.' },
        { who: 'them', en: "I used to say fine to everyone. I'm trying to stop with you.", vi: 'Ngày trước em bảo ổn với tất cả mọi người. Với anh thì em đang tập bỏ.', mood: 'love' },
      ],
      choice: {
        after: 0,
        q: 'Priya mở tủ lạnh rồi đóng lại, không lấy gì. Bạn nói gì?',
        options: [
          {
            id: 'priya-story-10-a',
            en: "That's the office answer. What's the real one?",
            vi: 'Đó là câu trả lời ở văn phòng. Còn câu thật?',
            points: 15,
            reply: [
              { who: 'them', en: 'The real one? Mr Whitlock shouted. I shouted back. I am shaking a bit.', vi: 'Câu thật á? Ông Whitlock quát. Em quát lại. Giờ em hơi run.', mood: 'sad' },
              { who: 'them', en: 'Can I just stand here a minute?', vi: 'Em đứng đây một phút được không?', mood: 'moved' },
            ],
          },
          {
            id: 'priya-story-10-b',
            en: "Sit down. I'll heat up dinner.",
            vi: 'Ngồi xuống đi. Anh hâm lại bữa tối.',
            points: 10,
            reply: [{ who: 'them', en: "Thank you. I'll tell you after. I need to eat first.", vi: 'Cảm ơn anh. Ăn xong em kể. Em phải ăn đã.', mood: 'moved' }],
          },
          {
            id: 'priya-story-10-c',
            en: 'Fine is good. Want to watch something?',
            vi: 'Ổn là tốt rồi. Xem gì không em?',
            points: 5,
            reply: [{ who: 'them', en: 'Sure. Something with no phones in it.', vi: 'Ừ. Phim gì không có điện thoại ấy.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'priya-story-11',
      title: 'Ngày nghỉ phép đầu tiên',
      scene: 'Ngày nghỉ phép đầu tiên của Priya sau bốn năm. Hana phải điền đơn giúp cô; mẹ cô gửi sang một bản chương trình cho cả kỳ nghỉ.',
      lines: [
        { who: 'them', en: "Ten o'clock. I've only rung the office twice. That's progress.", vi: 'Mười giờ. Em mới gọi về văn phòng có hai lần. Tiến bộ đấy.', mood: 'happy' },
        { who: 'you', en: 'And the third time?', vi: 'Còn lần thứ ba?' },
        { who: 'them', en: 'Hana picked up and said, this number is not in service.', vi: 'Hana nhấc máy rồi bảo: số máy này hiện không liên lạc được.', mood: 'pout' },
        { who: 'them', en: "Then Mum rang. She's sent an agenda for my holiday. Item one, sleep.", vi: 'Rồi mẹ gọi. Mẹ gửi cả chương trình cho kỳ nghỉ của em. Mục một, ngủ.', mood: 'pout' },
        { who: 'them', en: 'Now you know where I get it from.', vi: 'Giờ thì anh biết em giống ai rồi đấy.', mood: 'happy' },
        { who: 'you', en: "Hold my hand. That's item two.", vi: 'Nắm tay anh. Đó là mục hai.' },
      ],
    },
    {
      id: 'priya-story-12',
      title: 'Cái điện thoại đỏ đồ chơi',
      scene: 'Đứa nhỏ nhà mình tìm được một cái điện thoại đồ chơi màu đỏ, áp lên tai, nói líu lo.',
      kid: 'some',
      lines: [
        { who: 'them', en: 'Listen. Our little one is taking a call. Very important, by the look of it.', vi: 'Nghe kìa. Bé nhà mình đang nghe điện thoại. Trông quan trọng lắm.', mood: 'happy' },
        { who: 'them', en: "It's red. Of course it's red.", vi: 'Màu đỏ. Dĩ nhiên là màu đỏ rồi.', mood: 'love' },
        { who: 'you', en: 'Who do you think is on the other end?', vi: 'Em nghĩ đầu dây bên kia là ai?' },
        { who: 'them', en: 'Whoever it is, they picked up on the first ring. Like me.', vi: 'Ai thì ai, người đó cũng nhấc máy ngay hồi chuông đầu. Giống em.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-story-13',
      title: 'Ly cà phê thứ một trăm',
      scene: 'Hana gọi tới, giọng rất trịnh trọng.',
      lines: [
        { who: 'them', en: 'Hana says that was my hundredth finished coffee since the wedding.', vi: 'Hana bảo đó là ly cà phê thứ một trăm em uống hết kể từ đám cưới.', mood: 'surprised' },
        { who: 'them', en: "She's been counting. She made a chart.", vi: 'Cô ấy đếm từ đầu đến giờ. Còn vẽ cả biểu đồ.', mood: 'happy' },
        { who: 'them', en: 'And Tess at the cart gave me the hundredth for free.', vi: 'Mà Tess ở xe cà phê còn tặng em ly thứ một trăm.', mood: 'happy' },
        { who: 'you', en: 'Of course she did.', vi: 'Dĩ nhiên rồi.' },
        { who: 'them', en: 'She wants to frame it. Next to the stapler.', vi: 'Hana muốn đóng khung cái biểu đồ. Treo cạnh cái dập ghim.', mood: 'happy' },
      ],
    },
    {
      id: 'priya-story-14',
      title: 'Chín giờ hai mươi lăm',
      scene: 'Một năm sau. Sáng thứ Hai, chín giờ rưỡi, vỉa hè trước trụ sở. Priya đưa cuốn sổ họp cho Hana.',
      lines: [
        { who: 'them', en: "Hana, you're running it today. Nine minutes. No more.", vi: 'Hana, hôm nay em điều hành. Chín phút. Không hơn.', mood: 'happy' },
        { who: 'other', as: 'hana', en: "Eight. I've timed it. I've been timing you for five years.", vi: 'Tám thôi. Em bấm giờ rồi. Em bấm giờ cho chị năm năm nay.' },
        { who: 'them', en: 'This is the bit of pavement where you asked me. I pass it every morning.', vi: 'Đây là khúc vỉa hè anh đã hỏi em. Sáng nào em cũng đi ngang.', mood: 'love' },
        { who: 'them', en: 'Some mornings I still sit in fourteen for ten minutes. You still knock twice.', vi: 'Có sáng em vẫn ngồi phòng mười bốn mười phút. Anh vẫn gõ cửa hai lần.', mood: 'happy', if: 'priya-cupboard' },
        { who: 'you', en: 'Do you still think about it?', vi: 'Em vẫn còn nghĩ về lúc đó à?' },
        { who: 'them', en: "Every morning at nine twenty-five. I'm never late for it.", vi: 'Sáng nào cũng vậy, lúc chín giờ hai mươi lăm. Chưa bao giờ em trễ giờ đó.', mood: 'love' },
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
      { who: 'them', en: "Hi! Hang on, other phone. No, I'm back. Hi.", vi: 'A lô! Khoan, máy kia. Rồi, em đây. Chào anh.', mood: 'surprised' },
      { who: 'you', en: 'Busy day?', vi: 'Hôm nay bận không?' },
      { who: 'them', en: 'Three phones, no lunch. I love it. Mostly.', vi: 'Ba cái điện thoại, không bữa trưa. Em mê lắm. Phần lớn thời gian.', mood: 'happy' },
      { who: 'you', en: "Eat something. That's an action item.", vi: 'Ăn gì đi. Đó là một đầu việc đấy.' },
    ],
  },
  {
    id: 'priya-phone-2',
    title: 'Hỏi thăm Sarah',
    scene: 'Buổi chiều, Priya gọi xuống thị trấn.',
    lines: [
      { who: 'them', en: 'Did you see Sarah today? How did she look?', vi: 'Hôm nay anh có gặp Sarah không? Trông cô ấy thế nào?', mood: 'thinking' },
      { who: 'you', en: 'Happy. She was at her window.', vi: 'Vui. Cô ấy ngồi bên cửa sổ của mình.' },
      { who: 'them', en: "Good. Don't tell her I asked. Again.", vi: 'Tốt. Đừng kể với cô ấy là em hỏi. Lại nữa.', mood: 'love' },
    ],
  },
  {
    id: 'priya-phone-3',
    title: 'Chuyến xe đầu tiên',
    scene: 'Buổi tối, bạn gọi lên Westbay.',
    lines: [
      { who: 'you', en: "I'll come up on the nine tomorrow.", vi: 'Mai anh lên bằng xe số 9.' },
      { who: 'them', en: "The first bus? I'll ask Hana to clear my eight o'clock.", vi: 'Chuyến đầu à? Em sẽ nhờ Hana dời cuộc họp tám giờ của em.', mood: 'happy' },
      { who: 'you', en: "You have an eight o'clock on Saturday?", vi: 'Thứ Bảy mà em cũng có cuộc họp tám giờ à?' },
      { who: 'them', en: "I have an eight o'clock every day.", vi: 'Ngày nào em cũng có cuộc họp tám giờ.', mood: 'pout' },
    ],
  },
  {
    id: 'priya-phone-4',
    title: 'Một chuyện tốt',
    scene: 'Priya gọi xuống, nói rất nhanh.',
    lines: [
      { who: 'them', en: "Sorry, I've only got a minute. Whitlock's in the doorway.", vi: 'Xin lỗi, em chỉ có một phút. Ông Whitlock đang đứng ở cửa.', mood: 'worried' },
      { who: 'you', en: 'Then just tell me one nice thing.', vi: 'Thế thì kể anh nghe một chuyện vui thôi.' },
      { who: 'them', en: 'I finished a coffee today. All of it. Thinking of you.', vi: 'Hôm nay em uống hết một ly cà phê. Hết sạch. Vừa uống vừa nghĩ tới anh.', mood: 'love' },
    ],
  },
];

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
