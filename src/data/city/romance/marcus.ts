// marcus · Bay FM's presenter: courtship, wedding, married life and its drama (docs/marriage-plan.md §7, M4; the
// contract in ./index and core/town/romanceTypes Suitor, core/town/dramaTypes DramaPack). Canon: docs/city.md §3, §6,
// §7 "Marcus", §10, §19, §21 and his own lines (data/city/episodesD.ts ct-marcus-*, chats.ts, events.ts): Tom's pen
// friend since they were nine, the shoebox of Tom's letters under the studio desk (one read before every show; Kit
// knows, Tom must not), twenty years on air, the Saturday night market show from the stage on the harbour, line three
// his own, the jumper he has had since fourteen, "Sorry, I sound different without the microphone". He says
// "Westbay" to his listeners and greets by the time of day; never "mate", never "partner" (docs/gta-story-3.md §2.2).
//
// His way of being hurt, and the listening it tests: he has two voices. On air he says it smoothly, through the show (a
// dedication, a listener's letter that is really about the two of them); off the microphone he is shy and halting. A
// quarrel is two talks at once (`threads`): "Marcus on air" carries the real message, "Marcus off the mic" says he is
// fine; the learner must hear what was hidden in the broadcast. A cold day: a link rehearsed out loud with the reason in
// one line. Kit (Bay FM's sound engineer) is the friend who sits the two down.
//
// Courted by a woman: before her yes "tôi" / "bạn", after it he is "anh" and she "em". Everybody here speaks in a browser
// voice (no clips); Tom comes up on the no. 9 for the wedding and is only narrated.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'marcus',
  courtedBy: 'female',
  confess: {
    id: 'marcus-confess',
    title: 'Khi cái mic đã tắt',
    scene: 'Chợ đêm vừa tan, sân khấu Bay FM trên bến cảng đã tắt bớt đèn. Marcus đang tháo mic; bạn đứng dưới bậc, giấu một bó hoa.',
    lines: [
      { who: 'them', en: "That's all from the harbour tonight, Westbay. This is Bay FM.", vi: 'Buổi tối từ bến cảng xin dừng ở đây, Westbay. Đây là Bay FM.' },
      { who: 'narr', vi: 'Đèn đỏ báo trên sóng tắt. Marcus quay lại, thấy bạn và bó hoa.' },
      { who: 'them', en: "Oh. Hello. You're still here. Um, are those for somebody?", vi: 'Ồ. Chào bạn. Bạn vẫn còn ở đây à. Ừm, hoa đó tặng ai thế?' },
      { who: 'you', en: "They're for you, Marcus. I like you. Not just your voice on the radio.", vi: 'Tặng bạn đấy, Marcus. Tôi thích bạn. Không chỉ cái giọng trên đài.' },
      { who: 'them', en: 'Me? Off the microphone? I sound like a nervous kettle.', vi: 'Tôi á? Lúc không có mic á? Giọng tôi nghe như cái ấm nước run run.' },
      { who: 'you', en: "I like that voice too. That's the one I came for.", vi: 'Tôi cũng thích giọng đó. Tôi đến vì chính giọng đó.' },
      { who: 'narr', vi: 'Marcus nhìn cái mic trong tay, rồi đặt nó xuống bậc sân khấu.' },
      { who: 'them', en: "Then I'll say this without it. Yes. Yes, please.", vi: 'Vậy anh sẽ nói mà không cần nó. Có. Anh đồng ý.' },
      { who: 'them', en: "Twenty years on air, and that's the best thing I've ever said.", vi: 'Hai mươi năm lên sóng, đó là câu hay nhất anh từng nói.' },
    ],
  },
  dates: [
    {
      id: 'marcus-date-1',
      title: 'Hẹn hò lần đầu: chiếc lồng đèn xanh',
      scene: 'Tối thứ Bảy, chợ đêm bến cảng. Còn mười lăm phút nữa Marcus mới lên sân khấu; hai người ghé sạp lồng đèn của Sol.',
      lines: [
        { who: 'them', en: 'Sol makes every lantern by hand. Leo from your town buys hundreds.', vi: 'Sol làm từng chiếc lồng đèn bằng tay. Leo dưới thị trấn em mua cả mấy trăm chiếc.' },
        { who: 'you', en: 'Which one would you pick for me?', vi: 'Anh sẽ chọn chiếc nào cho em?' },
        { who: 'them', en: "On air I'd say something clever. Off air, um, the blue one?", vi: 'Trên sóng thì anh sẽ nói gì đó thật hay. Ngoài sóng thì, ừm, chiếc màu xanh?' },
        { who: 'narr', vi: 'Sol gói chiếc lồng đèn xanh, không lấy tiền, chỉ nháy mắt với Marcus.' },
        { who: 'them', en: 'Fifteen minutes to the show. Will you watch from the front?', vi: 'Mười lăm phút nữa là lên sóng. Em xem ở hàng đầu nhé?' },
        { who: 'narr', vi: 'Trên sân khấu, Marcus mở chương trình như mọi tuần, rồi thêm một câu.' },
        { who: 'them', en: 'And a hello to whoever is holding a blue lantern tonight.', vi: 'Và xin gửi lời chào tới ai đó đang cầm một chiếc lồng đèn xanh tối nay.' },
        { who: 'you', en: 'Did half the market just turn round to look at me?', vi: 'Có phải nửa cái chợ vừa quay lại nhìn em không?' },
      ],
      choice: {
        after: 4,
        q: 'Marcus hỏi bạn có xem ở hàng đầu không. Bạn trả lời sao?',
        options: [
          {
            id: 'marcus-date-1-a',
            en: "Front row. And I'll wave every time you say um.",
            vi: 'Hàng đầu. Anh mà ừm lần nào là em vẫy tay lần đó.',
            points: 20,
            reply: [{ who: 'them', en: "Then I'd better not look at you at all.", vi: 'Thế thì anh không dám nhìn em luôn.' }],
          },
          {
            id: 'marcus-date-1-b',
            en: "I'd rather stand at the back and hear you properly.",
            vi: 'Em đứng cuối nghe cho rõ thì hơn.',
            points: 15,
            reply: [{ who: 'them', en: 'Fair. Kit says the sound is better back there anyway.', vi: 'Cũng phải. Kit bảo đằng sau nghe hay hơn mà.' }],
          },
          {
            id: 'marcus-date-1-c',
            en: "Do I have to? I'm hungry. Let's get dumplings.",
            vi: 'Phải xem à? Em đói. Đi ăn há cảo đi.',
            points: 0,
            reply: [{ who: 'them', en: "Oh. Right. I'll, um, see you after, then.", vi: 'Ồ. Ừ. Vậy, ừm, xong buổi anh gặp em sau.' }],
          },
        ],
      },
    },
    {
      id: 'marcus-date-2',
      title: 'Hẹn hò lần hai: im lặng ở rạp Lumen',
      scene: 'Tối thứ Sáu ở rạp Lumen trên phố Nghệ thuật. Iris chọn một phim cũ; Wren bán vé, nhìn Marcus đầy nghi ngờ.',
      lines: [
        { who: 'them', en: "Wren says I talk through films. I don't. Much.", vi: 'Wren bảo anh hay nói trong lúc xem phim. Làm gì có. Không nhiều.' },
        { who: 'you', en: "Tonight you're not allowed to say a single word.", vi: 'Tối nay anh không được nói một câu nào.' },
        { who: 'them', en: "Not one word. Fine. I'll do the whole film in silence.", vi: 'Không câu nào. Được. Anh sẽ im lặng suốt cả phim.' },
        { who: 'narr', vi: 'Đèn tắt. Ba phút sau, Marcus ghé sát tai bạn.' },
        { who: 'them', en: 'Sorry. The sound on this film is far too loud. Kit would cry.', vi: 'Xin lỗi. Âm thanh phim này to quá. Kit mà nghe chắc khóc mất.' },
        { who: 'you', en: 'That was three minutes, Marcus.', vi: 'Mới được ba phút thôi đấy, Marcus.' },
        { who: 'them', en: "I know. It's a terrible habit. Can I hold your hand instead?", vi: 'Anh biết. Thói xấu kinh khủng. Thế anh nắm tay em thay vào đó được không?' },
        { who: 'narr', vi: 'Từ đó đến hết phim, Marcus không nói thêm câu nào.' },
      ],
    },
    {
      id: 'marcus-date-3',
      title: 'Hẹn hò lần ba: chờ thư trên phố biển',
      scene: 'Sáng Chủ nhật, phố biển dọc vịnh Westbay. Gió to; Marcus mặc cái áo len cũ.',
      lines: [
        { who: 'them', en: 'When I was nine, I walked here every Saturday and waited for the post.', vi: 'Hồi chín tuổi, thứ Bảy nào anh cũng ra đây đi dạo và chờ thư.' },
        { who: 'you', en: "Waiting for Tom's letters?", vi: 'Chờ thư của Tom à?' },
        { who: 'them', en: 'Every one. The first was four lines and a drawing of a bus.', vi: 'Lá nào cũng chờ. Lá đầu tiên là bốn dòng và một hình vẽ xe buýt.' },
        { who: 'them', en: "Don't tell him I still remember that. He'd never write again.", vi: 'Đừng kể với cậu ấy là anh vẫn nhớ. Cậu ấy sẽ không bao giờ viết nữa.' },
        { who: 'narr', vi: 'Gió từ vịnh thổi mạnh; Marcus kéo cổ chiếc áo len lên tận cằm.' },
        { who: 'you', en: 'Is that the jumper from when you were fourteen?', vi: 'Đó là cái áo len từ hồi anh mười bốn tuổi à?' },
        { who: 'them', en: 'Tom told you. Of course he did. It still fits, mostly.', vi: 'Tom kể với em rồi. Dĩ nhiên rồi. Nó vẫn vừa, gần như thế.' },
        { who: 'them', en: "Walk with me to the jetty? I talk better when I'm walking.", vi: 'Đi với anh ra cầu cảng nhé? Vừa đi anh vừa nói dễ hơn.' },
      ],
      choice: {
        after: 3,
        q: 'Marcus vừa kể chuyện chờ thư hồi bé. Bạn nói gì?',
        options: [
          {
            id: 'marcus-date-3-a',
            en: "Then I'll write you one too. A real one, with a stamp.",
            vi: 'Vậy em cũng viết cho anh một lá. Thư thật, có dán tem.',
            points: 20,
            reply: [{ who: 'them', en: "You'd do that? I'd keep it forever.", vi: 'Em làm thế thật à? Anh sẽ giữ mãi.' }],
          },
          {
            id: 'marcus-date-3-b',
            en: "You don't need letters now. I'm right here.",
            vi: 'Giờ anh đâu cần thư. Em ở ngay đây mà.',
            points: 15,
            reply: [{ who: 'them', en: "True. But I'd still read it before a show.", vi: 'Đúng. Nhưng anh vẫn muốn có một lá để đọc trước giờ lên sóng.' }],
          },
          {
            id: 'marcus-date-3-c',
            en: "Letters are a bit old-fashioned, aren't they?",
            vi: 'Viết thư hơi cổ lỗ nhỉ?',
            points: 0,
            reply: [{ who: 'them', en: 'Oh. Um. Maybe. I like old-fashioned.', vi: 'Ồ. Ừm. Có lẽ. Anh thích cổ lỗ.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'marcus-proposal',
    title: 'Không có ai nghe, trừ em',
    scene: 'Khuya thứ Bảy, chợ đêm đã dọn. Sân khấu Bay FM tối om, chỉ còn một ngọn đèn; Marcus đã rút dây mic.',
    lines: [
      { who: 'them', en: "Kit's gone home. The mic's unplugged. I checked twice.", vi: 'Kit về rồi. Mic đã rút dây. Anh kiểm tra hai lần rồi.' },
      { who: 'you', en: 'Why does it matter if the mic is on?', vi: 'Mic bật hay tắt thì có sao đâu anh?' },
      { who: 'them', en: "Because this isn't for Westbay. It's only for you.", vi: 'Vì câu này không dành cho Westbay. Chỉ dành cho em thôi.' },
      { who: 'narr', vi: 'Marcus rút trong túi áo len ra một chiếc hộp nhỏ, tay run run.' },
      { who: 'them', en: "I've talked for a living for twenty years. Um. Will you marry me?", vi: 'Anh sống bằng nghề nói hai mươi năm rồi. Ừm. Em lấy anh nhé?' },
      { who: 'you', en: "Yes, Marcus. And you hardly said um at all.", vi: 'Có, Marcus. Mà anh có ừm mấy đâu.' },
      { who: 'them', en: 'Just once. Kit will never believe it. Tom neither.', vi: 'Có một lần thôi. Kit sẽ chẳng bao giờ tin. Tom cũng vậy.' },
      { who: 'them', en: 'Can I tell the city on Monday? On air? Just the good news.', vi: 'Thứ Hai anh báo cho cả thành phố được không? Trên sóng? Chỉ tin vui thôi.' },
    ],
  },
  vows: {
    id: 'marcus-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay giăng lồng đèn của Sol. Kit đứng sau bàn âm thanh; người quen đứng kín bờ kè.',
    lines: [
      { who: 'narr', vi: 'Tom lên bằng chuyến xe số 9 từ sáng, ngồi hàng ghế đầu, tay cầm một lá thư chưa dán tem. Sol, bà Mei, Iris và Wren đứng quanh.' },
      { who: 'them', en: "I've said good evening to this city every night for twenty years.", vi: 'Hai mươi năm nay tối nào anh cũng chào thành phố này.' },
      { who: 'them', en: "Tonight there's no microphone. Just the small voice. And it promises you everything.", vi: 'Tối nay không có mic. Chỉ có cái giọng nhỏ này. Và nó hứa với em tất cả.' },
      { who: 'you', en: 'I promise to listen. On air, off air, and in between.', vi: 'Em hứa sẽ lắng nghe. Trên sóng, ngoài sóng, và cả những lúc ở giữa.' },
      { who: 'narr', vi: 'Kit bật nhạc đúng lúc. Tom không nói câu nào, nhưng là người vỗ tay đầu tiên.' },
      { who: 'them', en: 'Kit, now you can switch it on. Good evening, Westbay. I got married.', vi: 'Kit, giờ thì bật lên được rồi. Chào buổi tối Westbay. Tôi vừa cưới.' },
    ],
  },
  daily: [
    {
      id: 'marcus-daily-1',
      title: 'Cái áo len bị co',
      scene: 'Chiều, sau sân khấu. Marcus giơ cái áo len cũ lên, nó ngắn hẳn đi.',
      lines: [
        { who: 'them', en: 'Did you wash my old jumper? It shrank.', vi: 'Em giặt cái áo len cũ của anh à? Nó co rồi.' },
        { who: 'you', en: 'Only a little. It was very old, Marcus.', vi: 'Có chút xíu thôi. Nó cũ lắm rồi, Marcus.' },
        { who: 'them', en: 'The fourteen-year-old in me is heartbroken. Never mind.', vi: 'Cậu bé mười bốn tuổi trong anh đang đau lòng. Thôi kệ.' },
      ],
    },
    {
      id: 'marcus-daily-2',
      title: 'Tập giọng buổi sáng',
      scene: 'Sáng sớm ở sân khấu. Marcus đi tới đi lui, lẩm nhẩm một câu.',
      lines: [
        { who: 'them', en: 'Red lorry, yellow lorry. Red lorry, yellow lorry.', vi: 'Xe tải đỏ, xe tải vàng. Xe tải đỏ, xe tải vàng.' },
        { who: 'you', en: 'Do you do this every single morning?', vi: 'Sáng nào anh cũng làm thế à?' },
        { who: 'them', en: "Every morning. My voice won't warm itself up.", vi: 'Sáng nào cũng vậy. Giọng anh đâu có tự ấm lên được.' },
      ],
    },
    {
      id: 'marcus-daily-3',
      title: 'Thư của Tom tuần này',
      scene: 'Trước giờ lên sóng. Marcus cầm một lá thư, mỉm cười một mình.',
      lines: [
        { who: 'them', en: "Tom's letter came. Your name is in it three times.", vi: 'Thư của Tom tới rồi. Tên em có trong đó ba lần.' },
        { who: 'you', en: 'Good things, I hope?', vi: 'Toàn chuyện tốt chứ?' },
        { who: 'them', en: 'He says you laugh louder than the cafe radio.', vi: 'Cậu ấy bảo em cười còn to hơn cái radio ở quán cà phê.' },
        { who: 'them', en: "Don't worry. This one goes in the box too.", vi: 'Đừng lo. Lá này cũng vào hộp.' },
      ],
    },
    {
      id: 'marcus-daily-4',
      title: 'Bài hát tối nay',
      scene: 'Sân khấu chợ đêm, mười phút trước giờ phát sóng. Kit ló đầu ra từ sau bàn âm thanh.',
      lines: [
        { who: 'them', en: 'I want to play a song for you tonight. Which one?', vi: 'Tối nay anh muốn mở một bài cho em. Bài nào đây?' },
        { who: 'narr', vi: 'Kit giả vờ chỉnh dây, nhưng rõ ràng đang nghe.' },
        { who: 'them', en: 'Kit, I can see you. And the speakers are on, remember.', vi: 'Kit, anh thấy cậu đấy. Mà loa đang bật, nhớ chưa.' },
      ],
      choice: {
        after: 0,
        q: 'Marcus muốn mở một bài tặng bạn. Bạn chọn sao?',
        options: [
          {
            id: 'marcus-daily-4-a',
            en: 'The one from our first night at the lanterns.',
            vi: 'Bài của buổi tối đầu tiên ở sạp lồng đèn.',
            points: 20,
            reply: [{ who: 'them', en: "Done. I'll say it's for the blue lantern.", vi: 'Xong. Anh sẽ nói bài này tặng chiếc lồng đèn xanh.' }],
          },
          {
            id: 'marcus-daily-4-b',
            en: 'Surprise me. You always pick well.',
            vi: 'Làm em bất ngờ đi. Anh lúc nào cũng chọn hay.',
            points: 15,
            reply: [{ who: 'them', en: "Dangerous. I'll pick something with a saxophone.", vi: 'Nguy hiểm đấy. Anh sẽ chọn bài nào có kèn saxophone.' }],
          },
          {
            id: 'marcus-daily-4-c',
            en: "Please don't. Everyone will know it's me.",
            vi: 'Thôi anh đừng. Ai cũng sẽ biết là em.',
            points: 0,
            reply: [{ who: 'them', en: "Oh. Okay. I'll, um, keep it to myself.", vi: 'Ồ. Được. Anh sẽ, ừm, giữ cho riêng mình.' }],
          },
        ],
      },
    },
    {
      id: 'marcus-daily-5',
      title: 'Đường dây số ba',
      scene: 'Buổi chiều ở sân khấu. Marcus viết một con số lên mu bàn tay bạn.',
      lines: [
        { who: 'them', en: 'Line three is mine. Ring it if you ever need me on air.', vi: 'Đường dây số ba là của anh. Lúc nào cần anh trên sóng thì cứ gọi.' },
        { who: 'you', en: 'What if I just want to say hello?', vi: 'Nếu em chỉ muốn chào một câu thì sao?' },
        { who: 'them', en: "Then I'll put you on, and the whole city says hello back.", vi: 'Thì anh cho em lên sóng, và cả thành phố chào lại em.' },
      ],
    },
    {
      id: 'marcus-daily-6',
      title: 'Ở nhà thì nói ít',
      scene: 'Tối không có chương trình. Hai người ngồi ở bậc sân khấu, nhìn ra vịnh.',
      lines: [
        { who: 'them', en: 'At home I hardly talk. Is that strange?', vi: 'Ở nhà anh gần như chẳng nói gì. Vậy có lạ không?' },
        { who: 'you', en: 'I like the quiet you. A lot.', vi: 'Em thích anh lúc im lặng. Thích lắm.' },
        { who: 'them', en: 'Good. The loud one is only for work.', vi: 'Tốt. Cái anh ồn ào kia chỉ để đi làm thôi.' },
      ],
    },
    {
      id: 'marcus-daily-7',
      title: 'Bữa tối muộn',
      scene: 'Gần nửa đêm, chương trình kéo dài. Marcus về tới, tay xách một túi giấy còn nóng.',
      lines: [
        { who: 'them', en: "The show ran late again. I brought Mei's dumplings.", vi: 'Chương trình lại kéo dài. Anh mua há cảo của bà Mei về đây.' },
        { who: 'you', en: 'You remembered I like the spicy ones.', vi: 'Anh nhớ em thích loại cay.' },
        { who: 'them', en: "I remember everything about you. It's a radio thing.", vi: 'Chuyện gì về em anh cũng nhớ. Bệnh nghề đài ấy mà.' },
      ],
    },
    {
      id: 'marcus-daily-8',
      title: 'Một tối không lên sóng',
      scene: 'Tối Chủ nhật, Bay FM phát nhạc tự động. Marcus không biết làm gì với hai bàn tay.',
      lines: [
        { who: 'them', en: 'No show tonight. What do normal people do in the evening?', vi: 'Tối nay không có chương trình. Người bình thường buổi tối làm gì nhỉ?' },
        { who: 'you', en: 'They sit together, and nobody talks.', vi: 'Họ ngồi cạnh nhau, và chẳng ai nói gì.' },
        { who: 'them', en: 'I can try that. Starting, um, now.', vi: 'Anh thử được. Bắt đầu từ, ừm, bây giờ.' },
        { who: 'narr', vi: 'Được đúng bốn phút.' },
      ],
    },
  ],
};

/** Married, the learner down in the town: the day's call to Westbay. */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'marcus-phone-1',
    title: 'Gọi trước giờ lên sóng',
    scene: 'Bạn ở dưới thị trấn, gọi lên Westbay lúc Marcus sắp vào chương trình.',
    lines: [
      { who: 'them', en: "Hello? Sorry, I've got four minutes before I'm on.", vi: 'A lô? Xin lỗi, còn bốn phút nữa là anh lên sóng.' },
      { who: 'you', en: 'I just wanted to hear your real voice.', vi: 'Em chỉ muốn nghe giọng thật của anh thôi.' },
      { who: 'them', en: 'This one? The small one? You are very strange. Thank you.', vi: 'Giọng này á? Cái giọng nhỏ này? Em lạ thật đấy. Cảm ơn em.' },
    ],
  },
  {
    id: 'marcus-phone-2',
    title: 'Nghe anh trên radio ở quán',
    scene: 'Buổi trưa, bạn gọi từ quán cà phê dưới thị trấn.',
    lines: [
      { who: 'you', en: 'I heard you on the cafe radio this morning.', vi: 'Sáng nay em nghe anh trên radio ở quán cà phê.' },
      { who: 'them', en: 'Did I sound alright? Kit said I rushed the weather.', vi: 'Anh nghe có ổn không? Kit bảo anh đọc thời tiết vội quá.' },
      { who: 'you', en: 'You sounded like you. Emma turned it up.', vi: 'Anh nghe đúng là anh. Emma còn vặn to lên.' },
      { who: 'them', en: "Tell Emma thank you. And don't tell me if I said um.", vi: 'Cảm ơn Emma giùm anh. Và đừng kể nếu anh có ừm nhé.' },
    ],
  },
  {
    id: 'marcus-phone-3',
    title: 'Mai lên bằng xe số 9',
    scene: 'Buổi tối, Marcus gọi xuống thị trấn.',
    lines: [
      { who: 'them', en: 'Are you coming up on the nine tomorrow?', vi: 'Mai em có lên bằng xe số 9 không?' },
      { who: 'you', en: 'The first one. Will you meet me at the station?', vi: 'Chuyến đầu tiên. Anh ra ga đón em nhé?' },
      { who: 'them', en: "I'll be there. I'll be the one practising hello.", vi: 'Anh sẽ có mặt. Anh là người đứng tập nói câu chào ấy.' },
    ],
  },
  {
    id: 'marcus-phone-4',
    title: 'Một lá thư đang tới',
    scene: 'Marcus gọi xuống, giọng hơi ngượng.',
    lines: [
      { who: 'them', en: "I posted you a letter today. Don't open it on the bus.", vi: 'Hôm nay anh gửi cho em một lá thư. Đừng mở trên xe buýt nhé.' },
      { who: 'you', en: 'Why not on the bus?', vi: 'Sao lại không được mở trên xe buýt?' },
      { who: 'them', en: 'Kit says I talk too much. In letters too, apparently.', vi: 'Kit bảo anh nói nhiều quá. Hóa ra viết thư cũng thế.' },
    ],
  },
];

// ───────────────────────────────────────── drama ─────────────────────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-marcus-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-marcus-${scene}-${n}`;

// ── meetings set in the day's talk: one on air, one off it ──

const promise1: DramaScene = {
  id: 'marcus-promise-1',
  title: 'Một lời nhắn trên sóng',
  scene: 'Tối thứ Bảy, bạn đứng dưới sân khấu chợ đêm. Marcus đang lên sóng, và có một câu dành riêng cho bạn.',
  lines: [
    L('p1', 1, 'them', 'Good evening, Westbay. This is Bay FM, live from the harbour.', 'Chào buổi tối Westbay. Đây là Bay FM, trực tiếp từ bến cảng.'),
    L('p1', 2, 'them', 'A message for someone special. Tomorrow at nine, by the big wheel.', 'Một lời nhắn cho một người đặc biệt. Chín giờ tối mai, ở chỗ vòng đu quay.'),
    L('p1', 3, 'them', 'Not the lanterns this time. The wheel. Fay says she will keep a cabin.', 'Lần này không phải chỗ lồng đèn. Vòng đu quay. Fay bảo sẽ giữ một cabin.'),
    L('p1', 4, 'them', 'And now, the weather. Clear skies over the bay tonight.', 'Còn bây giờ là thời tiết. Tối nay trời quang trên vịnh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Marcus ở đâu',
          line: id('p1', 2),
          answer: 'fay',
          options: [
            { value: 'fay', label: 'Vòng đu quay' },
            { value: 'sol', label: 'Sạp lồng đèn của Sol' },
            { value: 'mei', label: 'Sạp há cảo của bà Mei' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'marcus-promise-2',
  title: 'Một cái hẹn nói nhỏ',
  scene: 'Sau chương trình, Marcus đã tắt mic. Anh nói nhỏ, hơi lúng túng.',
  lines: [
    L('p2', 1, 'them', "Um. Sorry. I'm better at this with a microphone.", 'Ừm. Xin lỗi. Có mic thì anh nói khá hơn.'),
    L('p2', 2, 'them', 'Tomorrow evening, could we meet at the Lumen? Iris has a late film.', 'Tối mai mình gặp nhau ở rạp Lumen được không? Iris có một suất chiếu muộn.'),
    L('p2', 3, 'them', 'Not the karaoke bar. Bo always tries to make me sing.', 'Không phải quán karaoke đâu. Bo lúc nào cũng bắt anh hát.'),
    L('p2', 4, 'them', 'Is that, um, alright? Good. Okay. Good.', 'Vậy, ừm, được không? Tốt. Ừ. Tốt.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Marcus ở đâu',
          line: id('p2', 2),
          answer: 'iris',
          options: [
            { value: 'iris', label: 'Rạp Lumen' },
            { value: 'bo', label: 'Quán karaoke của Bo' },
            { value: 'kit', label: 'Đài Bay FM' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'marcus-kept-1',
  title: 'Đúng hẹn ở vòng đu quay',
  scene: 'Chín giờ, chân vòng đu quay. Marcus đứng đợi, tay đút túi áo len.',
  lines: [
    L('k1', 1, 'them', "You heard it! I wasn't sure anyone was listening tonight.", 'Em nghe thấy rồi! Anh không chắc tối nay có ai nghe đài không.'),
    L('k1', 2, 'them', "Fay kept us a cabin. She won't come up, though. Heights.", 'Fay giữ cho mình một cabin. Nhưng cô ấy không lên đâu. Sợ độ cao.'),
    L('k1', 3, 'you', 'I always listen. Every word.', 'Em lúc nào cũng nghe. Từng chữ một.'),
    L('k1', 4, 'them', 'Twelve minutes round. No microphone. Just us.', 'Một vòng mười hai phút. Không mic. Chỉ hai mình.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Vì sao Fay không lên cùng?', options: [{ id: 'heights', vi: 'Fay sợ độ cao' }, { id: 'tickets', vi: 'Fay phải ở lại bán vé' }, { id: 'cold', vi: 'Trên cao lạnh quá' }], answer: 'heights', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'marcus-kept-2',
  title: 'Đúng hẹn ở rạp Lumen',
  scene: 'Trước cửa rạp Lumen. Marcus cầm hai tấm vé, mặt hơi đỏ.',
  lines: [
    L('k2', 1, 'them', 'You came. I bought the tickets from Wren. She asked who for.', 'Em tới rồi. Anh mua vé của Wren. Cô ấy hỏi mua cho ai.'),
    L('k2', 2, 'them', 'I said for my wife, and I went red. In public.', 'Anh bảo mua cho vợ anh, rồi mặt đỏ lựng. Giữa chốn đông người.'),
    L('k2', 3, 'them', 'Iris picked a quiet film. I promise not to talk.', 'Iris chọn một phim nhẹ nhàng. Anh hứa không nói chuyện.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 1), q: 'Marcus mua vé của ai?', options: [{ id: 'wren', vi: 'Của Wren' }, { id: 'iris', vi: 'Của Iris' }, { id: 'kit', vi: 'Kit mua giùm' }], answer: 'wren', hit: 'kept-q' },
  ],
};

// ── quarrels (on air and off the mic at once), cold days, apologies ──

const quarrelMissed: DramaScene = {
  id: 'marcus-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Tối thứ Bảy, Marcus đang lên sóng ở sân khấu chợ đêm. Bạn đứng ở cánh gà; Kit ra hiệu đếm giờ.',
  third: 'kit',
  lines: [
    L('qm', 1, 'them', 'Good evening, Westbay. Lovely night, and a full harbour.', 'Chào buổi tối Westbay. Đêm đẹp trời, bến cảng chật kín người.'),
    L('qm', 2, 'them', "This one's for everybody who waited an hour last night, and nobody came.", 'Bài này dành cho tất cả những ai tối qua đã đợi cả tiếng mà chẳng có ai tới.'),
    L('qm', 3, 'them', "It happens. Even to people on the radio. Here's the music.", 'Chuyện đó vẫn xảy ra. Kể cả với người làm đài. Mời các bạn nghe nhạc.'),
    L('qm', 4, 'third', 'Thirty seconds, Marcus. Keep it light, please.', 'Ba mươi giây, Marcus. Nói nhẹ nhàng thôi nhé.'),
    L('qm', 5, 'them', "Um. Sorry. I'm, um, fine. Just tired. The cables.", 'Ừm. Xin lỗi. Anh, ừm, ổn. Chỉ mệt thôi. Mấy sợi dây.'),
    L('qm', 6, 'third', "He's not fine. He kept his coat on all night.", 'Anh ấy không ổn đâu. Cả tối anh ấy không cởi áo khoác.'),
    L('qm', 7, 'them', "The song's on. Three minutes. So, um, say something?", 'Nhạc đang chạy. Ba phút. Vậy, ừm, em nói gì đi?'),
    L('qm', 8, 'you', "I'm sorry I didn't come last night. You waited for me.", 'Em xin lỗi tối qua em không tới. Anh đã đợi em.'),
    L('qm', 9, 'you', 'You look tired. Should I come back after the show?', 'Anh trông mệt quá. Hay em quay lại sau buổi diễn?'),
    L('qm', 10, 'you', 'Lovely song. Who was the dedication for?', 'Bài hay quá. Lời đề tặng đó cho ai vậy?'),
    L('qm', 11, 'them', 'I did. An hour. Thank you for hearing it.', 'Ừ, anh đợi. Cả tiếng. Cảm ơn em đã nghe ra.'),
    L('qm', 12, 'them', "I'm not tired. Did you hear the song at all?", 'Anh không mệt. Em có nghe lời đề tặng không vậy?'),
    L('qm', 13, 'them', 'For you. About you. I said it to the whole city.', 'Cho em. Về em. Anh nói với cả thành phố rồi đấy.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Marcus trên sóng', lines: [id('qm', 1), id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Marcus ngoài mic', lines: [id('qm', 4), id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Xin lỗi vì tối qua không tới, để anh đợi', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Bảo anh trông mệt, hẹn quay lại sau', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Khen bài hát, hỏi lời đề tặng cho ai', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'marcus-cold-missed',
  title: 'Marcus đang giận',
  scene: 'Hôm sau. Marcus ngồi ở bậc sân khấu, đọc thử lời dẫn, không nhìn bạn.',
  lines: [
    L('cm', 1, 'them', 'Evening, Westbay. Wind from the west.', 'Chào buổi tối Westbay. Gió tây.'),
    L('cm', 2, 'them', 'Light rain later. Bring a coat.', 'Tối có mưa nhỏ. Nhớ mang áo khoác.'),
    L('cm', 3, 'them', 'The big wheel looks lovely at nine. I stood there an hour.', 'Vòng đu quay lúc chín giờ đẹp lắm. Tôi đứng đó cả tiếng.'),
    L('cm', 4, 'them', "Sorry. Just practising. I'm on soon.", 'Xin lỗi. Anh tập thôi. Sắp lên sóng rồi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'marcus-apology-missed',
  title: 'Xin lỗi Marcus',
  scene: 'Khuya, sân khấu đã tắt đèn. Marcus cuộn dây mic một mình.',
  lines: [
    L('am', 1, 'you', 'Marcus, I came to say sorry.', 'Marcus, em tới để xin lỗi.'),
    L('am', 2, 'them', "If you're saying sorry, um, say what it's for.", 'Nếu em xin lỗi thì, ừm, nói xem vì cái gì.'),
    L('am', 3, 'them', 'For leaving me an hour by the big wheel.', 'Vì để anh đứng cả tiếng ở chỗ vòng đu quay.'),
    L('am', 4, 'them', "Thank you. Off air, that's all I wanted.", 'Cảm ơn em. Ngoài sóng, anh chỉ muốn có vậy.'),
    L('am', 5, 'them', "Nearly. I'll take nearly. Come here.", 'Gần đúng. Gần đúng anh cũng nhận. Lại đây.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2), id('am', 3)] },
    { kind: 'typed', line: id('am', 3), chunk: 'the big wheel', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'marcus-quarrel-gift',
  title: 'Marcus có vẻ ghen',
  scene: 'Giữa chương trình chợ đêm. Marcus đọc thư thính giả, mắt nhìn về phía bạn.',
  lines: [
    L('qg', 1, 'them', "Now, a letter from a listener. He'd rather I didn't say his name.", 'Giờ là thư của một thính giả. Anh ấy muốn tôi giấu tên.'),
    L('qg', 2, 'them', 'He writes, my wife gave someone a present, and I read it in a letter.', 'Anh ấy viết: vợ tôi tặng quà cho ai đó, và tôi biết chuyện qua một lá thư.'),
    L('qg', 3, 'them', 'What would you do, Westbay? Ring line three.', 'Westbay, các bạn sẽ làm gì? Gọi đường dây số ba nhé.'),
    L('qg', 4, 'them', "Um. Tom's letter came this morning. A long one.", 'Ừm. Thư của Tom tới sáng nay. Dài lắm.'),
    L('qg', 5, 'them', "He, um, he says the town's fine. Everyone's, um, fine.", 'Cậu ấy, ừm, cậu ấy bảo thị trấn vẫn ổn. Mọi người, ừm, đều ổn.'),
    L('qg', 6, 'them', 'So. Um. Did you hear the letter?', 'Thế. Ừm. Em có nghe lá thư đó không?'),
    L('qg', 7, 'you', "It was only a present. I should have told you myself.", 'Chỉ là một món quà. Lẽ ra em phải tự kể với anh.'),
    L('qg', 8, 'you', "Is Tom alright? His letters always say fine.", 'Tom có ổn không? Thư anh ấy lúc nào cũng nói là ổn.'),
    L('qg', 9, 'you', 'Who was the listener? Do I know him?', 'Thính giả đó là ai vậy? Em có quen không?'),
    L('qg', 10, 'them', "Next time, tell me first. Not Tom's letter. You.", 'Lần sau kể anh nghe trước. Đừng để thư của Tom kể. Em kể.'),
    L('qg', 11, 'them', "Tom's fine. This isn't about Tom.", 'Tom ổn. Chuyện này không phải về Tom.'),
    L('qg', 12, 'them', "There's no listener. It was me. It was always me.", 'Làm gì có thính giả nào. Là anh. Từ đầu đã là anh.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Marcus trên sóng', lines: [id('qg', 1), id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Marcus ngoài mic', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Nhận là chỉ một món quà, lẽ ra phải tự kể', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Hỏi Tom có ổn không', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Hỏi thính giả viết thư là ai', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'marcus-cold-gift',
  title: 'Marcus đang giận',
  scene: 'Hôm sau. Marcus ngồi chọn nhạc cho chương trình, nói rất nhỏ.',
  lines: [
    L('cg', 1, 'them', "Hi. I'm picking tonight's songs.", 'Chào em. Anh đang chọn nhạc tối nay.'),
    L('cg', 2, 'them', 'Something old. Something slow.', 'Bài gì cũ. Bài gì chậm.'),
    L('cg', 3, 'them', 'Nobody gives a radio voice a present, do they?', 'Chẳng ai tặng quà cho một giọng nói trên đài, nhỉ?'),
    L('cg', 4, 'them', 'Anyway. Kit needs the list.', 'Thôi. Kit cần danh sách.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'marcus-apology-gift',
  title: 'Xin lỗi Marcus',
  scene: 'Phòng thu Bay FM sau giờ phát sóng. Marcus đang xếp lại mấy cái đĩa.',
  lines: [
    L('ag', 1, 'you', "I'm sorry, Marcus. Really.", 'Em xin lỗi, Marcus. Thật đấy.'),
    L('ag', 2, 'them', 'Okay. Sorry for which part, exactly?', 'Được. Xin lỗi chính xác là vì phần nào?'),
    L('ag', 3, 'them', "For letting me read it in Tom's letter first.", 'Vì để anh đọc chuyện đó trong thư của Tom trước.'),
    L('ag', 4, 'them', "Right. Then we're alright. Help me choose a song.", 'Ừ. Vậy thì mình ổn rồi. Giúp anh chọn một bài đi.'),
    L('ag', 5, 'them', 'Close. Close enough, I suppose.', 'Gần đúng. Chắc vậy cũng được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2), id('ag', 3)] },
    { kind: 'typed', line: id('ag', 3), chunk: "Tom's letter", hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'marcus-quarrel-outing',
  title: 'Marcus có vẻ ghen',
  scene: 'Tối thứ Bảy, chương trình chợ đêm đang phát. Bạn đứng cạnh sân khấu.',
  lines: [
    L('qo', 1, 'them', 'Evening, Westbay. Lots of visitors from down the coast this week.', 'Chào buổi tối Westbay. Tuần này nhiều khách từ vùng biển dưới kia lên.'),
    L('qo', 2, 'them', "This one's for whoever came up on the nine with someone and never stopped by.", 'Bài này dành cho ai đó đã lên bằng xe số 9 cùng một người khác mà chẳng ghé qua.'),
    L('qo', 3, 'them', "The stage is easy to find. It's the loud bit. Here's the music.", 'Sân khấu dễ tìm lắm. Chỗ ồn nhất ấy. Mời nghe nhạc.'),
    L('qo', 4, 'them', 'Um. Kit was at the station on Tuesday. For, um, cables.', 'Ừm. Thứ Ba Kit có ra ga. Để, ừm, lấy dây.'),
    L('qo', 5, 'them', "Sorry. My throat's a bit dry. It's nothing.", 'Xin lỗi. Họng anh hơi khô. Không sao đâu.'),
    L('qo', 6, 'them', 'The song is on. Um. Anything to tell me?', 'Nhạc đang chạy. Ừm. Em có gì muốn nói với anh không?'),
    L('qo', 7, 'you', "I came up and didn't find you. Next time, you're my first stop.", 'Em lên đây mà không tìm anh. Lần sau anh là chỗ em ghé đầu tiên.'),
    L('qo', 8, 'you', 'Is this about the present?', 'Có phải chuyện món quà không?'),
    L('qo', 9, 'you', 'Do you want some water for your throat?', 'Anh có muốn uống chút nước cho đỡ khô họng không?'),
    L('qo', 10, 'them', "First stop. I'll hold you to that.", 'Chỗ ghé đầu tiên. Anh giữ lời em đấy.'),
    L('qo', 11, 'them', "What present? I'm talking about the nine.", 'Quà gì? Anh đang nói chuyện xe số 9.'),
    L('qo', 12, 'them', 'My throat is fine. Did you hear the dedication?', 'Họng anh ổn. Em có nghe lời đề tặng không đấy?'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Marcus trên sóng', lines: [id('qo', 1), id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Marcus ngoài mic', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Nhận là lên Westbay mà không ghé, hứa lần sau ghé anh trước', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Hỏi có phải chuyện món quà', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Hỏi anh có muốn uống nước', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'marcus-cold-outing',
  title: 'Marcus đang giận',
  scene: 'Hôm sau. Marcus đang dán danh sách bài hát lên bàn âm thanh.',
  lines: [
    L('co', 1, 'them', 'Evening. Busy week at the station, I hear.', 'Chào em. Nghe nói tuần này ở ga đông lắm.'),
    L('co', 2, 'them', 'Mrs Okafor sold a lot of tickets.', 'Bà Okafor bán được nhiều vé lắm.'),
    L('co', 3, 'them', 'Some people come all the way up and never say hello.', 'Có người lên tận đây mà chẳng chào một câu.'),
    L('co', 4, 'them', "Anyway. Kit's waiting for me.", 'Thôi. Kit đang đợi anh.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'marcus-apology-outing',
  title: 'Xin lỗi Marcus',
  scene: 'Sáng Chủ nhật, phố biển. Marcus ngồi trên ghế đá, nhìn ra vịnh.',
  lines: [
    L('ao', 1, 'you', 'Can I sit down? I owe you a sorry.', 'Em ngồi được không? Em nợ anh một lời xin lỗi.'),
    L('ao', 2, 'them', 'Go on, then. Sorry for what?', 'Nói đi. Xin lỗi vì cái gì?'),
    L('ao', 3, 'them', 'For coming up on the nine and walking right past me.', 'Vì lên bằng xe số 9 mà đi ngang qua anh.'),
    L('ao', 4, 'them', 'Okay. Next Saturday, front row. Deal?', 'Được. Thứ Bảy tới, hàng đầu. Chốt nhé?'),
    L('ao', 5, 'them', 'Something like that. Fine.', 'Đại loại vậy. Thôi được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2), id('ao', 3)] },
    { kind: 'typed', line: id('ao', 3), chunk: 'walking right past me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'marcus-quarrel-neglect',
  title: 'Marcus có chuyện muốn nói',
  scene: 'Giữa chương trình chợ đêm. Marcus đọc lời nhắn của thính giả; bạn vừa tới sau một tuần không gọi.',
  lines: [
    L('qn', 1, 'them', "Ten past eight on Bay FM. Lovely to have you with us.", 'Tám giờ mười trên Bay FM. Rất vui có các bạn ở đây.'),
    L('qn', 2, 'them', "A shout to the listener who hasn't rung line three all week.", 'Xin gửi lời tới vị thính giả cả tuần nay chưa gọi đường dây số ba lần nào.'),
    L('qn', 3, 'them', "We're still here. Same time, same voice.", 'Chúng tôi vẫn ở đây. Vẫn giờ đó, vẫn giọng đó.'),
    L('qn', 4, 'them', "Um. Sorry. I'll be with you in, um, one song.", 'Ừm. Xin lỗi. Một bài nữa, ừm, anh ra với em.'),
    L('qn', 5, 'them', "How's the town? Tom says it rained.", 'Thị trấn sao rồi? Tom bảo dưới đó mưa.'),
    L('qn', 6, 'them', "So. Um. You came. That's nice.", 'Vậy. Ừm. Em tới rồi. Thế cũng tốt.'),
    L('qn', 7, 'you', "I haven't called you all week. I'm sorry, Marcus.", 'Cả tuần nay em không gọi cho anh. Em xin lỗi, Marcus.'),
    L('qn', 8, 'you', 'Yes, it rained all week down there.', 'Ừ, dưới đó mưa cả tuần.'),
    L('qn', 9, 'you', 'Did I miss a meeting?', 'Em lỡ cái hẹn nào à?'),
    L('qn', 10, 'them', 'Thank you. Ring line three tomorrow. Just to say hello.', 'Cảm ơn em. Mai gọi đường dây số ba đi. Chỉ để chào một câu thôi.'),
    L('qn', 11, 'them', "The rain. Right. So that's what you heard.", 'Mưa. Ừ. Thì ra em chỉ nghe được có thế.'),
    L('qn', 12, 'them', 'No meeting. Just a phone that never rang.', 'Không có hẹn nào. Chỉ có cái điện thoại chẳng bao giờ reo.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Marcus trên sóng', lines: [id('qn', 1), id('qn', 2), id('qn', 3)], key: id('qn', 2) },
        { label: 'Marcus ngoài mic', lines: [id('qn', 4), id('qn', 5)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 6)],
      options: [
        { label: 'Nhận cả tuần không gọi cho anh, xin lỗi', say: id('qn', 7), reply: [id('qn', 10)], right: true },
        { label: 'Kể dưới thị trấn mưa cả tuần', say: id('qn', 8), reply: [id('qn', 11)], right: false },
        { label: 'Hỏi có phải mình lỡ hẹn', say: id('qn', 9), reply: [id('qn', 12)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'marcus-cold-neglect',
  title: 'Marcus đang giận',
  scene: 'Hôm sau. Marcus đang thử âm ở sân khấu, đếm số vào mic.',
  lines: [
    L('cn', 1, 'them', "Oh. Hi. You're early.", 'Ồ. Chào em. Em tới sớm.'),
    L('cn', 2, 'them', 'Kit fixed the stage light at last.', 'Cuối cùng Kit cũng sửa được cái đèn sân khấu.'),
    L('cn', 3, 'them', 'Line three was very quiet this week. Very quiet.', 'Tuần này đường dây số ba im ắng lắm. Rất im ắng.'),
    L('cn', 4, 'them', 'Right. One, two. Sound check.', 'Rồi. Một, hai. Thử âm.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'marcus-apology-neglect',
  title: 'Xin lỗi Marcus',
  scene: 'Tối không có chương trình. Bạn gọi vào đường dây số ba; Marcus nhấc máy.',
  lines: [
    L('an', 1, 'you', "It's me. On line three. I'm sorry.", 'Em đây. Đường dây số ba. Em xin lỗi.'),
    L('an', 2, 'them', 'Sorry is nice. Um. Sorry for what?', 'Xin lỗi thì tốt. Ừm. Xin lỗi vì gì?'),
    L('an', 3, 'them', 'For a whole week without a call.', 'Vì cả một tuần không một cuộc gọi.'),
    L('an', 4, 'them', "Okay. I missed you, that's all. Off air and on.", 'Được rồi. Anh nhớ em, vậy thôi. Cả ngoài sóng lẫn trên sóng.'),
    L('an', 5, 'them', "Nearly. Ring again tomorrow and we're even.", 'Gần đúng. Mai gọi lại là mình huề.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2), id('an', 3)] },
    { kind: 'typed', line: id('an', 3), chunk: 'without a call', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 5)], when: { hit: 'apology-words' } },
  ],
};

// ── a cool day, the birthday ──

const cool1: DramaScene = {
  id: 'marcus-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Marcus vội vàng, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', 'Hi. Kit needs me at the studio. Sorry.', 'Chào em. Kit cần anh ở phòng thu. Xin lỗi.'),
    L('c1', 2, 'them', 'Maybe after the show. Maybe.', 'Có lẽ sau chương trình. Có lẽ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Marcus phải đi đâu?', options: [{ id: 'studio', vi: 'Tới phòng thu' }, { id: 'stage', vi: 'Lên sân khấu' }, { id: 'station', vi: 'Ra ga' }], answer: 'studio', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'marcus-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Marcus đang gõ gõ vào cái mic, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Evening. The microphone's playing up again.", 'Chào em. Cái mic lại trục trặc.'),
    L('c2', 2, 'them', "I'll be with Kit all night. Don't wait up.", 'Anh sẽ ở với Kit cả tối. Đừng thức đợi anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Cái gì đang trục trặc?', options: [{ id: 'mic', vi: 'Cái mic' }, { id: 'light', vi: 'Đèn sân khấu' }, { id: 'phone', vi: 'Đường dây điện thoại' }], answer: 'mic', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'marcus-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Sau chương trình, Marcus tắt mic rồi mới nói.',
  lines: [
    L('bt', 1, 'them', 'Kit wants to play a birthday song for me on air. Never.', 'Kit muốn mở một bài mừng sinh nhật anh trên sóng. Không đời nào.'),
    L('bt', 2, 'them', "It's the twelfth of October, if you want to know. No fuss.", 'Là ngày mười hai tháng Mười, nếu em muốn biết. Đừng bày vẽ.'),
    L('bt', 3, 'them', 'Just a quiet dinner. No microphones, no songs.', 'Chỉ một bữa tối yên tĩnh. Không mic, không nhạc.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Marcus',
          line: id('bt', 2),
          answer: '10-12',
          options: [
            { value: '10-12', label: '12 tháng 10' },
            { value: '10-20', label: '20 tháng 10' },
            { value: '12-10', label: '10 tháng 12' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'marcus-birthday-day',
  title: 'Sinh nhật Marcus',
  scene: 'Ngày mười hai tháng Mười. Bạn mang tới sân khấu một chiếc phong bì, không nến, không nhạc.',
  lines: [
    L('bd', 1, 'them', 'You remembered. And no microphone anywhere. Perfect.', 'Em nhớ. Mà chẳng có cái mic nào. Hoàn hảo.'),
    L('bd', 2, 'them', 'A letter? You wrote me a letter? With a stamp?', 'Một lá thư? Em viết thư cho anh à? Có cả tem?'),
    L('bd', 3, 'you', 'Read it later. Not now.', 'Để sau hãy đọc. Đừng đọc bây giờ.'),
    L('bd', 4, 'them', "I'll read it before tonight's show. Then it goes in the box, next to Tom's.", 'Anh sẽ đọc trước chương trình tối nay. Rồi cất vào hộp, cạnh thư của Tom.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3), id('bd', 4)] },
    { kind: 'question', about: id('bd', 4), q: 'Marcus sẽ đọc lá thư khi nào?', options: [{ id: 'before', vi: 'Trước chương trình tối nay' }, { id: 'after', vi: 'Sau khi xong chương trình' }, { id: 'air', vi: 'Đọc to trên sóng' }], answer: 'before', hit: 'birthday-q' },
  ],
};

// ── separation, mediation, a filing's three days ──

const separation: DramaScene = {
  id: 'marcus-separation',
  title: 'Marcus muốn nói chuyện nghiêm túc',
  scene: 'Khuya, sân khấu đã tắt đèn. Marcus ngồi ở mép sân khấu, không cầm mic.',
  lines: [
    L('sp', 1, 'them', "I've, um, I've been thinking. All week. Badly.", 'Anh, ừm, anh đã suy nghĩ. Cả tuần. Toàn nghĩ chuyện không hay.'),
    L('sp', 2, 'them', "I'll sleep on the sofa at the studio for a while. Kit doesn't mind.", 'Anh sẽ ngủ tạm trên ghế dài ở phòng thu một thời gian. Kit không phiền đâu.'),
    L('sp', 3, 'them', "It's not goodbye. I just can't keep talking to an empty room.", 'Không phải chia tay. Chỉ là anh không thể cứ nói chuyện với một căn phòng trống.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Marcus sẽ ở đâu?', options: [{ id: 'studio', vi: 'Trên ghế dài ở phòng thu' }, { id: 'kit', vi: 'Ở nhà Kit' }, { id: 'stage', vi: 'Ngủ ở sân khấu bến cảng' }], answer: 'studio', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'marcus-mediation',
  title: 'Kit ngồi ở giữa',
  scene: 'Phòng thu Bay FM sau giờ phát sóng. Kit ngồi giữa hai người, tay vẫn đặt trên bàn âm thanh.',
  third: 'kit',
  lines: [
    L('md', 1, 'third', 'Right. Mics off. You two talk, I just listen.', 'Được rồi. Tắt mic. Hai người nói, tôi chỉ nghe.'),
    L('md', 2, 'third', "Twenty years I've watched him say everything to the city.", 'Hai mươi năm nay tôi nhìn anh ấy nói mọi điều với cả thành phố.'),
    L('md', 3, 'third', 'And nothing to the person in the room. Ask him, not the radio.', 'Mà chẳng nói gì với người ngay trong phòng. Hỏi anh ấy, đừng hỏi cái đài.'),
    L('md', 4, 'them', "I want to be heard when I'm not on the radio.", 'Anh muốn được nghe cả những lúc anh không ở trên sóng.'),
    L('md', 5, 'them', 'The small voice. That one. Is that too much to ask?', 'Cái giọng nhỏ ấy. Giọng đó. Vậy có đòi hỏi quá không?'),
    L('md', 6, 'third', 'There. He said it without a microphone. Write that down.', 'Đấy. Anh ấy nói được mà không cần mic. Ghi lại đi.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Kit', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Marcus', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Marcus cần điều gì?', options: [{ id: 'heard', vi: 'Được lắng nghe cả khi không ở trên sóng' }, { id: 'show', vi: 'Có thêm giờ phát sóng' }, { id: 'town', vi: 'Chuyển xuống thị trấn sống' }], answer: 'heard', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `marcus-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Marcus vẫn lên sóng như thường, giọng trên đài vẫn vui.',
  ['I read a letter on air last night. A sad one. Not ours.', 'Tối qua anh đọc một lá thư trên sóng. Một lá thư buồn. Không phải của mình.'],
  ['So, um, what happens now?', 'Vậy, ừm, giờ thì sao?'],
  ["Let's take the papers back. I want to try again.", 'Mình rút lại giấy tờ đi. Em muốn thử lại.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này tốt hơn cho cả hai.'],
  ['Okay. Slowly. Like my very first show.', 'Được. Từ từ thôi. Như buổi lên sóng đầu tiên của anh.'],
  ['Maybe. I hope you are right.', 'Có lẽ. Mong là em đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Một lá thư của Tom nằm chưa bóc trên bàn âm thanh.',
  ['Tom wrote. He asks if we are alright. I have not answered.', 'Tom viết thư. Cậu ấy hỏi hai đứa mình có ổn không. Anh chưa trả lời.'],
  ['What do I write back?', 'Anh viết trả lời thế nào đây?'],
  ["Write that we're trying again. I want us back.", 'Anh viết là mình đang thử lại. Em muốn mình quay lại.'],
  ['Write him the truth. It is over.', 'Anh cứ viết thật cho anh ấy. Hết rồi.'],
  ["Then I'll write it tonight. In big handwriting.", 'Vậy tối nay anh viết. Chữ thật to.'],
  ['I will. My handwriting will be very small.', 'Anh sẽ viết. Chữ anh chắc sẽ bé tí.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Marcus ngồi một mình trên sân khấu tối.',
  ["Tomorrow it's signed. Last show of us, I suppose.", 'Mai là ký xong. Chắc là buổi phát sóng cuối của hai đứa mình.'],
  ['Anything you want to say? Off air?', 'Em có gì muốn nói không? Ngoài sóng ấy?'],
  ["Don't let it be signed. Please. Stay.", 'Đừng để nó có hiệu lực. Làm ơn. Ở lại đi.'],
  ['Let it be signed. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["That's the best thing I've heard all year.", 'Đó là câu hay nhất anh được nghe cả năm nay.'],
  ['We did. Look after yourself.', 'Ừ, mình đã cố. Em giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'marcus-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Marcus ngồi lần cuối ở bậc sân khấu, chợ đêm đang dọn.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, you can still ring line three.', 'Dù thế nào, em vẫn có thể gọi đường dây số ba.'),
    L('pt', 2, 'them', "I'll always put you on. First, before anyone.", 'Anh sẽ luôn cho em lên sóng. Đầu tiên, trước mọi người.'),
    L('pt', 3, 'you', 'Thank you, Marcus. For every song.', 'Cảm ơn anh, Marcus. Vì mọi bài hát.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Marcus hứa điều gì?', options: [{ id: 'first', vi: 'Luôn cho bạn lên sóng trước mọi người' }, { id: 'song', vi: 'Mỗi tối mở một bài tặng bạn' }, { id: 'letter', vi: 'Tháng nào cũng viết thư cho bạn' }], answer: 'first', hit: 'parting-q' },
  ],
};

// ── as an ex ──

const reconcile: DramaScene = {
  id: 'marcus-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối mưa, chợ đêm vắng. Marcus ngồi dưới mái sân khấu, cuộn dây mic.',
  lines: [
    L('rc', 1, 'them', "Blue lanterns are back at Sol's this week.", 'Tuần này sạp Sol lại có lồng đèn xanh.'),
    L('rc', 2, 'them', 'Somebody once held one up in the crowd while I was on.', 'Có lần có người giơ một chiếc lên giữa đám đông lúc anh đang lên sóng.'),
    L('rc', 3, 'them', 'I said hello to them on air. Worst-kept secret in Westbay.', 'Anh chào người đó trên sóng. Bí mật lộ nhất Westbay.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Marcus đang nhắc lại chuyện gì?', options: [{ id: 'lantern', vi: 'Buổi hẹn đầu với chiếc lồng đèn xanh và lời chào trên sóng' }, { id: 'wheel', vi: 'Cái hẹn ở vòng đu quay' }, { id: 'letter', vi: 'Lá thư sinh nhật' }], answer: 'lantern', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'marcus',
  mediator: 'kit',
  birthdayDate: '10-12',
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
      you: [L('ex', 1, 'them', "Oh. Evening. Sorry, I'm, um, between songs.", 'Ồ. Chào em. Xin lỗi, anh, ừm, đang giữa hai bài.'), L('ex', 2, 'them', "You're looking well. That's good.", 'Em trông khỏe. Vậy là tốt.')],
      them: [L('ex', 3, 'them', 'Hello. I hope the town is being kind to you.', 'Chào em. Mong là thị trấn đối xử tốt với em.'), L('ex', 4, 'them', "Tom says you're fine. I'm glad.", 'Tom bảo em vẫn ổn. Anh mừng.')],
      kind: [L('ex', 5, 'them', 'There you are! Line three still works, you know.', 'Em đây rồi! Đường dây số ba vẫn còn đấy nhé.'), L('ex', 6, 'them', 'Watch from the side. Kit saved you a chair.', 'Đứng cánh gà mà xem. Kit giữ cho em một cái ghế.')],
    },
    reconcile,
  },
};
