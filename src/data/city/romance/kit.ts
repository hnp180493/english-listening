// kit · Kit, Bay FM's sound engineer: courtship, wedding, married life and its drama (docs/marriage-plan.md §7, M4).
// Canon (docs/city.md §3, §6, §16, §19, §23; data/city/chats.ts ct-kit-1/2, episodesB.ts, episodesD.ts, overheard.ts
// co-8, jobs/sideKit.ts): he makes Marcus's show and minds the overnight music, reads the traffic news, keeps a tape
// archive in lettered boxes, tests a mic with "Testing, one, two, the kettle's on", knows the shoebox of Tom's letters
// under Marcus's desk and promised never to tell Tom, buys his paperbacks from Claire. Courted by a woman: before her
// yes he says "tôi" / "bạn", after it "anh" and she "em".
//
// His way when he is jealous, angry or sorry: brisk to the bone. Silence, then ONE short clipped line in radio words
// ("Copy", "levels", "dead air") among short nothings, said fast and reduced. The checks test exactly that: catch the
// one line that matters among the nothings (the "Đó!" of a cold day, the answer by intent after a quarrel).
//
// Browser voices only (no clips): Kit, the learner, and Marcus (the mediator, a Westbay person). Nobody of the town
// speaks; Tom, who comes up on the no. 9 for the wedding, is narrated.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-kit-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-kit-${scene}-${n}`;

// ───────────────────────── courtship ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'kit',
  courtedBy: 'female',
  confess: {
    id: 'kit-confess',
    title: 'Bó hoa giữa đống dây điện',
    scene: 'Đêm ở phòng thu Bay FM. Nhạc đêm đang tự phát, bạn đứng sau ghế của Kit, giấu một bó hoa sau lưng.',
    lines: [
      { who: 'them', en: "Mind the cables. The overnight music's on, so I've got a minute.", vi: 'Coi chừng dây điện. Nhạc đêm đang tự chạy, nên tôi rảnh được một phút.' },
      { who: 'you', en: "Kit, I didn't come up on the nine for a song.", vi: 'Kit, tôi không đi xe số 9 lên đây để xin bài hát.' },
      { who: 'them', en: "No? Then what's that behind your back?", vi: 'Không à? Thế sau lưng bạn là cái gì?' },
      { who: 'you', en: 'These are for you. I like you, Kit. A lot.', vi: 'Hoa này tặng bạn. Tôi thích bạn, Kit. Thích nhiều lắm.' },
      { who: 'narr', vi: 'Kit nhìn bó hoa, rồi nhìn đồng hồ trên tường. Bài hát đang phát còn ba phút.' },
      { who: 'them', en: "Okay. Dead air's the worst thing in radio, so I'll be quick.", vi: 'Được rồi. Trên sóng mà im lặng là tệ nhất, nên anh nói nhanh thôi.' },
      { who: 'them', en: "I've been hoping you'd say that. So yes. Copy that, yes.", vi: 'Anh vẫn mong em nói câu đó. Nên là có. Rõ rồi, anh đồng ý.' },
      { who: 'you', en: 'Copy that? Is that radio for yes?', vi: 'Rõ rồi á? Dân đài nói đồng ý kiểu đó à?' },
      { who: 'them', en: "It's radio for loud and clear. Now find a mug for these.", vi: 'Là dân đài nói nghe rõ, rất rõ. Giờ tìm giúp anh cái cốc cắm hoa đi.' },
    ],
  },
  dates: [
    {
      id: 'kit-date-1',
      title: 'Hẹn hò lần đầu: hiệu sách Harbour Press',
      scene: 'Sáng thứ Bảy ở hiệu sách Harbour Press. Claire vẫy tay từ sau quầy rồi để hai người tự đi xem.',
      lines: [
        { who: 'them', en: 'This is where my paperbacks come from. Claire saves me the cheap ones.', vi: 'Sách bìa mềm của anh là mua ở đây. Chị Claire hay để dành cho anh mấy cuốn rẻ.' },
        { who: 'you', en: 'Which shelf is yours?', vi: 'Kệ nào là của anh?' },
        { who: 'them', en: 'Bottom left. Sea stories. Ships, storms, and nobody dies till chapter nine.', vi: 'Dưới cùng bên trái. Truyện biển. Tàu thuyền, bão tố, tới chương chín mới có người chết.' },
        { who: 'them', en: "Here's a game. You pick one for me, I pick one for you.", vi: 'Chơi trò này nhé. Em chọn cho anh một cuốn, anh chọn cho em một cuốn.' },
        { who: 'narr', vi: 'Kit rút một cuốn mỏng có hình ngọn hải đăng trên bìa, giấu ra sau lưng.' },
        { who: 'them', en: "Mine's ready. Two dollars, and it smells like the sea.", vi: 'Anh chọn xong rồi. Hai đô, mà còn có mùi biển.' },
        { who: 'them', en: "Claire says we're the slowest customers she's ever had. That's a compliment.", vi: 'Chị Claire bảo tụi mình là khách chậm nhất chị từng gặp. Đó là lời khen đấy.' },
      ],
      choice: {
        after: 5,
        q: 'Tới lượt bạn chọn sách cho Kit. Bạn chọn gì?',
        options: [
          {
            id: 'kit-date-1-a',
            en: 'This one. A lighthouse keeper who talks to his radio.',
            vi: 'Cuốn này. Một người gác hải đăng nói chuyện với cái radio của mình.',
            points: 20,
            reply: [{ who: 'them', en: "That's me in forty years. I'm buying it.", vi: 'Bốn mươi năm nữa anh sẽ y vậy. Anh mua.' }],
          },
          {
            id: 'kit-date-1-b',
            en: 'A cookbook. You live on dumplings.',
            vi: 'Một cuốn sách nấu ăn. Anh sống nhờ há cảo mà.',
            points: 15,
            reply: [{ who: 'them', en: 'Fair. Mei would be offended, though.', vi: 'Cũng đúng. Nhưng bà Mei mà biết thì giận đấy.' }],
          },
          {
            id: 'kit-date-1-c',
            en: "I don't really read. Can we go?",
            vi: 'Em không đọc sách mấy. Mình đi được chưa?',
            points: 0,
            reply: [{ who: 'them', en: 'Oh. Right. Sure, two minutes.', vi: 'Ồ. Ừ. Được, hai phút nữa.' }],
          },
        ],
      },
    },
    {
      id: 'kit-date-2',
      title: 'Hẹn hò lần hai: há cảo ở chợ đêm',
      scene: 'Chợ đêm bến cảng, gần chín giờ. Bà Mei đặt xuống một đĩa há cảo nóng, gọi cả hai là cháu yêu của bà.',
      lines: [
        { who: 'them', en: "Six for five dollars. Pork, not prawn. Mei says prawn's for tourists.", vi: 'Sáu cái năm đô. Nhân thịt, không phải tôm. Bà Mei bảo tôm là cho khách du lịch.' },
        { who: 'you', en: 'She just called me dear. Twice.', vi: 'Bà vừa gọi em là cháu yêu. Hai lần.' },
        { who: 'them', en: 'She calls everyone dear. She called Marcus dear on air once.', vi: 'Bà gọi ai cũng là cháu yêu. Có lần bà gọi cả Marcus như thế ngay trên sóng.' },
        { who: 'them', en: "Careful, they're hot. Eighteen folds each, and she counts them.", vi: 'Cẩn thận, nóng đấy. Mỗi cái mười tám nếp, bà đếm từng cái.' },
        { who: 'narr', vi: 'Một chiếc há cảo tuột khỏi đũa, lăn xuống bàn. Bà Mei nhìn thấy.' },
        { who: 'them', en: "Don't look at her. Just eat it. Quick.", vi: 'Đừng nhìn bà. Ăn đi. Nhanh.' },
        { who: 'you', en: "Too late. She's coming over with another plate.", vi: 'Muộn rồi. Bà đang mang thêm một đĩa nữa tới kìa.' },
        { who: 'them', en: "That's the thing about Mei. Drop one, get six.", vi: 'Bà Mei là vậy đấy. Làm rơi một cái, được thêm sáu cái.' },
      ],
    },
    {
      id: 'kit-date-3',
      title: 'Hẹn hò lần ba: mười giây tiếng sóng',
      scene: 'Chiều tối trên phố biển. Kit mang theo cái máy ghi âm nhỏ, đặt nó lên lan can.',
      lines: [
        { who: 'them', en: "Testing, one, two, the kettle's on.", vi: 'Thử, một, hai, ấm nước đang đun.' },
        { who: 'you', en: "There's no kettle here, Kit.", vi: 'Ở đây làm gì có ấm nước, anh Kit.' },
        { who: 'them', en: "Habit. I'm taping the sea for the night show. Ten seconds of waves.", vi: 'Thói quen thôi. Anh đang thu tiếng biển cho chương trình đêm. Mười giây tiếng sóng.' },
        { who: 'them', en: 'So no talking. Ten seconds. Can you do it?', vi: 'Vậy là không nói gì. Mười giây. Em làm được không?' },
        { who: 'narr', vi: 'Sóng vỗ vào kè đá. Tới giây thứ bảy thì bạn bật cười.' },
        { who: 'them', en: "Seven seconds. That's a record for anyone I know.", vi: 'Bảy giây. Kỷ lục trong số những người anh quen đấy.' },
        { who: 'them', en: 'Ten seconds of you laughing. Best thing on my tape all year.', vi: 'Mười giây em cười. Thứ hay nhất trong băng của anh cả năm nay.' },
      ],
      choice: {
        after: 5,
        q: 'Tiếng cười của bạn đã lọt vào băng. Bạn nói gì?',
        options: [
          {
            id: 'kit-date-3-a',
            en: "Keep the laugh in. It's better than waves.",
            vi: 'Giữ luôn tiếng cười đó đi. Hay hơn tiếng sóng.',
            points: 20,
            reply: [{ who: 'them', en: "It is, actually. It's going on the show.", vi: 'Đúng thật. Anh sẽ cho nó lên sóng.' }],
          },
          {
            id: 'kit-date-3-b',
            en: "Sorry. Let's do it again. I'll be good.",
            vi: 'Xin lỗi. Thu lại nhé. Em sẽ ngoan.',
            points: 15,
            reply: [{ who: 'them', en: "No need. I'm keeping that one.", vi: 'Khỏi. Anh giữ bản đó.' }],
          },
          {
            id: 'kit-date-3-c',
            en: 'Waves are boring. Who wants to hear that?',
            vi: 'Tiếng sóng chán lắm. Ai mà muốn nghe chứ?',
            points: 0,
            reply: [{ who: 'them', en: 'Gus does. Every night at three.', vi: 'Ông Gus đấy. Đêm nào cũng nghe lúc ba giờ.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'kit-proposal',
    title: 'Hộp băng chữ Y',
    scene: 'Đêm khuya ở phòng thu Bay FM. Nhạc đêm đang tự phát, bạn đặt lên bàn chỉnh âm một hộp băng mới.',
    lines: [
      { who: 'them', en: "You're up late. The music's on its own till two.", vi: 'Em thức khuya thế. Nhạc tự chạy tới hai giờ.' },
      { who: 'you', en: 'I brought you something for the archive. A new box.', vi: 'Em mang cho anh một thứ để cất vào kho băng. Một hộp mới.' },
      { who: 'them', en: "Box Y? I haven't got a Y. What's Y for?", vi: 'Hộp Y à? Anh chưa có hộp Y nào. Y là gì?' },
      { who: 'narr', vi: 'Trong hộp không có cuộn băng nào. Chỉ có một chiếc nhẫn.' },
      { who: 'you', en: 'Y is for yes, I hope. Kit, will you marry me?', vi: 'Y là đồng ý, em mong vậy. Anh Kit, anh lấy em nhé?' },
      { who: 'them', en: 'Hold on. Hold on. I need to say this on a clean line.', vi: 'Khoan. Khoan đã. Câu này anh cần nói cho thật rõ.' },
      { who: 'them', en: 'Yes. Loud and clear. Yes.', vi: 'Có. Nghe rõ, rất rõ. Anh đồng ý.' },
      { who: 'them', en: 'Box Y goes on the top shelf. Next to M. Forever.', vi: 'Hộp Y sẽ nằm trên kệ cao nhất. Cạnh hộp M. Mãi mãi.' },
      { who: 'them', en: 'And somebody tell Marcus, before he reads it in a letter.', vi: 'Và ai đó báo cho Marcus đi, trước khi anh ấy đọc được trong thư.' },
    ],
  },
  vows: {
    id: 'kit-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay giăng đèn. Marcus cầm micro làm chủ hôn, người quen của Kit đứng kín lan can.',
    lines: [
      { who: 'narr', vi: 'Bà Mei, chị Claire và ông Gus đứng hàng đầu. Tom đi chuyến xe số 9 từ thị trấn lên, đứng tít phía sau, mừng ra mặt vì không phải nói câu nào.' },
      { who: 'them', en: "I'm not good at speeches. I make other people's speeches sound good.", vi: 'Anh không giỏi phát biểu. Anh chỉ làm cho bài phát biểu của người khác nghe hay thôi.' },
      { who: 'them', en: "So, short. You're the best thing I ever recorded. I promise to keep listening.", vi: 'Nên anh nói ngắn thôi. Em là thứ hay nhất anh từng thu. Anh hứa sẽ luôn lắng nghe em.' },
      { who: 'you', en: 'Kit, I promise to come up on the nine, and never leave dead air.', vi: 'Anh Kit, em hứa sẽ đi xe số 9 lên với anh, và không bao giờ để anh chờ trong im lặng.' },
      { who: 'narr', vi: 'Marcus tuyên bố hai người là vợ chồng, nói luôn vào micro cho cả Westbay cùng nghe.' },
      { who: 'them', en: "That's going out live, isn't it? Of course it is.", vi: 'Cái đó đang phát trực tiếp, phải không? Dĩ nhiên rồi.' },
      { who: 'them', en: "Right. Dumplings for everyone. Mei's paying, she insisted.", vi: 'Được rồi. Há cảo cho cả nhà. Bà Mei trả, bà nhất định đòi thế.' },
    ],
  },
  daily: [
    {
      id: 'kit-daily-1',
      title: 'Thử micro',
      scene: 'Sáng ở phòng thu. Kit gõ nhẹ vào cái micro mới.',
      lines: [
        { who: 'them', en: "Testing, one, two, the kettle's on.", vi: 'Thử, một, hai, ấm nước đang đun.' },
        { who: 'you', en: 'Is the kettle actually on?', vi: 'Thế ấm nước có đang đun thật không anh?' },
        { who: 'them', en: 'It is now. Marcus hears that and goes straight to the kitchen.', vi: 'Giờ thì có. Marcus nghe câu đó là đi thẳng vào bếp.' },
        { who: 'them', en: 'Works every single time.', vi: 'Lần nào cũng linh.' },
      ],
    },
    {
      id: 'kit-daily-2',
      title: 'Hộp băng mới',
      scene: 'Kit đang dán nhãn cho một hộp băng mới trong kho.',
      lines: [
        { who: 'them', en: 'New box. Letter W.', vi: 'Hộp mới. Chữ W.' },
        { who: 'you', en: 'W for what?', vi: 'W là gì vậy anh?' },
        { who: 'them', en: 'Wedding. Everything people said on the promenade. I taped it all.', vi: 'Đám cưới. Mọi lời mọi người nói ở phố biển. Anh thu hết rồi.' },
      ],
      choice: {
        after: 2,
        q: 'Bạn nói gì?',
        options: [
          {
            id: 'kit-daily-2-a',
            en: 'Can we listen to it tonight?',
            vi: 'Tối nay mình nghe lại được không anh?',
            points: 20,
            reply: [{ who: 'them', en: "After the traffic news. It's a date.", vi: 'Sau bản tin giao thông. Hẹn em đấy.' }],
          },
          {
            id: 'kit-daily-2-b',
            en: 'Did you get Marcus crying?',
            vi: 'Anh có thu được cảnh Marcus khóc không?',
            points: 15,
            reply: [{ who: 'them', en: "Twice. He'll deny it.", vi: 'Hai lần. Anh ấy sẽ chối cho xem.' }],
          },
          {
            id: 'kit-daily-2-c',
            en: "You record everything. It's a bit much.",
            vi: 'Anh cái gì cũng thu. Hơi quá rồi đấy.',
            points: 0,
            reply: [{ who: 'them', en: "Oh. Okay. I'll keep it in the box.", vi: 'Ồ. Ừ. Anh cất trong hộp vậy.' }],
          },
        ],
      },
    },
    {
      id: 'kit-daily-3',
      title: 'Sau ca đêm',
      scene: 'Bảy giờ sáng. Kit vừa xong ca nhạc đêm, ngủ gục trên bàn chỉnh âm.',
      lines: [
        { who: 'you', en: "Kit. Wake up. The morning show's coming in.", vi: 'Anh Kit. Dậy đi. Người của chương trình buổi sáng tới rồi.' },
        { who: 'them', en: 'Five more minutes. Turn me down a bit.', vi: 'Năm phút nữa thôi. Vặn nhỏ anh lại một chút.' },
        { who: 'you', en: "You're not a radio, Kit.", vi: 'Anh có phải cái radio đâu, anh Kit.' },
        { who: 'them', en: 'Tell that to Marcus. He keeps adjusting my levels.', vi: 'Nói với Marcus ấy. Anh ấy cứ chỉnh âm lượng của anh suốt.' },
      ],
    },
    {
      id: 'kit-daily-4',
      title: 'Cuốn sách kết buồn',
      scene: 'Kit đọc một cuốn bìa mềm cũ mua ở tiệm chị Claire, lật trang rất chậm.',
      lines: [
        { who: 'them', en: "Claire says this one ends badly. I'm reading it anyway.", vi: 'Chị Claire bảo cuốn này kết buồn. Anh vẫn đọc.' },
        { who: 'you', en: 'Why, if you know the ending?', vi: 'Biết kết rồi còn đọc làm gì anh?' },
        { who: 'them', en: "Same reason I play old songs. It's about the middle bit.", vi: 'Cũng như anh phát mấy bài hát cũ thôi. Cái hay nằm ở đoạn giữa.' },
      ],
    },
    {
      id: 'kit-daily-5',
      title: 'Bản tin giao thông',
      scene: 'Kit tập đọc bản tin giao thông trước giờ lên sóng.',
      lines: [
        { who: 'them', en: 'Arts Street, slow. Station Avenue, slower. Quay Street, clear.', vi: 'Arts Street, chậm. Station Avenue, chậm hơn. Quay Street, thông thoáng.' },
        { who: 'you', en: 'You read that like a poem.', vi: 'Anh đọc cái đó như đọc thơ vậy.' },
        { who: 'them', en: 'Traffic is the only poem anyone in Westbay listens to.', vi: 'Ở Westbay, giao thông là bài thơ duy nhất người ta chịu nghe.' },
      ],
    },
    {
      id: 'kit-daily-6',
      title: 'Lá thư trước giờ lên sóng',
      scene: 'Sau tấm kính, Marcus đang đọc một lá thư cũ. Kit hạ giọng.',
      lines: [
        { who: 'them', en: "He's reading one now. Don't look at him.", vi: 'Anh ấy đang đọc một lá đấy. Đừng nhìn anh ấy.' },
        { who: 'you', en: "Tom's letters? I'll never say a word.", vi: 'Thư của Tom à? Em sẽ không hé một lời.' },
        { who: 'them', en: 'Good. You see Tom every day. That makes you dangerous.', vi: 'Tốt. Ngày nào em cũng gặp Tom. Thế là nguy hiểm lắm.' },
      ],
    },
    {
      id: 'kit-daily-7',
      title: 'Há cảo gửi tới đài',
      scene: 'Bà Mei gửi một hộp há cảo tới phòng thu, kèm một mẩu giấy.',
      lines: [
        { who: 'them', en: 'Mei sent dumplings. The note says, for the newlyweds, dear.', vi: 'Bà Mei gửi há cảo. Mẩu giấy ghi, cho đôi vợ chồng mới cưới, cháu yêu.' },
        { who: 'you', en: 'Six of them. Three each?', vi: 'Sáu cái. Mỗi người ba cái nhé?' },
        { who: 'them', en: "Four and two. I've been on all night.", vi: 'Bốn với hai. Anh trực cả đêm mà.' },
      ],
      choice: {
        after: 2,
        q: 'Bạn chia há cảo thế nào?',
        options: [
          {
            id: 'kit-daily-7-a',
            en: 'Fine. Four for you, and I pick the song.',
            vi: 'Được. Anh bốn cái, còn em chọn bài.',
            points: 20,
            reply: [{ who: 'them', en: "Deal. Nothing too loud, the mic's open.", vi: 'Chốt. Đừng chọn bài ồn quá, micro đang mở.' }],
          },
          {
            id: 'kit-daily-7-b',
            en: "Three each, Kit. Fair's fair.",
            vi: 'Mỗi người ba cái, anh Kit. Công bằng chứ.',
            points: 15,
            reply: [{ who: 'them', en: 'Fine. Three. You drive a hard bargain.', vi: 'Thôi được. Ba. Em mặc cả ghê thật.' }],
          },
          {
            id: 'kit-daily-7-c',
            en: "I'll have five. You can have the box.",
            vi: 'Em ăn năm cái. Anh giữ cái hộp.',
            points: 0,
            reply: [{ who: 'them', en: "That's not even funny.", vi: 'Chẳng buồn cười tí nào.' }],
          },
        ],
      },
    },
    {
      id: 'kit-daily-8',
      title: 'Âm thanh hay nhất',
      scene: 'Nửa đêm, bài hát cuối vừa hết, phòng thu im phăng phắc.',
      lines: [
        { who: 'them', en: 'Can you hear that?', vi: 'Em nghe thấy không?' },
        { who: 'you', en: "Hear what? There's nothing.", vi: 'Nghe gì cơ? Có gì đâu.' },
        { who: 'them', en: 'Exactly. Nothing, and you next to me. Best sound there is.', vi: 'Đúng vậy. Không có gì, và em ở ngay cạnh. Âm thanh hay nhất trên đời.' },
      ],
    },
  ],
};

/** Married: a day the learner is down in the town and rings Kit in Westbay. */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'kit-phone-1',
    title: 'Đường dây xin bài',
    scene: 'Nửa đêm, bạn gọi lên Westbay từ thị trấn. Kit đang trực nhạc đêm.',
    lines: [
      { who: 'them', en: 'Bay FM, request line. What can I play you?', vi: 'Bay FM, đường dây xin bài đây. Bạn muốn nghe bài gì?' },
      { who: 'you', en: 'Something slow. For the sound man, from his wife.', vi: 'Một bài chậm. Tặng anh kỹ thuật viên, từ vợ anh ấy.' },
      { who: 'them', en: "Oh, it's you. Hang on, I'm putting it on now.", vi: 'Ồ, em đấy à. Chờ chút, anh phát ngay đây.' },
      { who: 'them', en: "It goes out to the whole bay. Don't tell anyone it's us.", vi: 'Cả vịnh nghe được đấy. Đừng nói với ai là tụi mình nhé.' },
    ],
  },
  {
    id: 'kit-phone-2',
    title: 'Tiếng sóng trong điện thoại',
    scene: 'Buổi tối, bạn gọi từ bến xe thị trấn. Đầu dây bên kia có tiếng sóng.',
    lines: [
      { who: 'you', en: 'Where are you? It sounds like the sea.', vi: 'Anh đang ở đâu thế? Nghe như ngoài biển.' },
      { who: 'them', en: "The promenade. I'm taping waves for tonight. Say something, quick.", vi: 'Phố biển. Anh đang thu tiếng sóng cho tối nay. Nói gì đi, nhanh lên.' },
      { who: 'you', en: 'Hello, Westbay. Is that good enough?', vi: 'Chào Westbay. Thế được chưa anh?' },
      { who: 'them', en: "Perfect. You're on the tape now. Box W.", vi: 'Hoàn hảo. Em có trong băng rồi. Hộp W.' },
    ],
  },
  {
    id: 'kit-phone-3',
    title: 'Tom lên chơi',
    scene: 'Bạn gọi cho Kit lúc trưa, kể là mai Tom lên Westbay.',
    lines: [
      { who: 'you', en: "Tom's coming up on the nine tomorrow.", vi: 'Mai Tom đi xe số 9 lên đấy.' },
      { who: 'them', en: "Tom? Okay. Whatever you do, don't mention the box.", vi: 'Tom á? Được. Em làm gì thì làm, đừng nhắc tới cái hộp.' },
      { who: 'you', en: 'What box? I know nothing about a box.', vi: 'Hộp nào? Em chẳng biết gì về hộp nào cả.' },
      { who: 'them', en: "Good. That's exactly how you say it.", vi: 'Tốt. Nói y như thế là chuẩn.' },
    ],
  },
  {
    id: 'kit-phone-4',
    title: 'Tối nay lên không?',
    scene: 'Chiều, bạn gọi hỏi tối nay có nên lên Westbay không.',
    lines: [
      { who: 'you', en: 'Should I come up tonight, or are you on nights?', vi: 'Tối nay em có nên lên không, hay anh trực đêm?' },
      { who: 'them', en: 'On nights. But come anyway. Bring a book.', vi: 'Trực đêm. Nhưng cứ lên đi. Mang theo cuốn sách.' },
      { who: 'them', en: "I'll play your song at ten. Listen for it on the bus.", vi: 'Mười giờ anh phát bài của em. Ngồi trên xe nhớ nghe nhé.' },
    ],
  },
];

// ───────────────────────── drama: meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'kit-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Phòng thu, giữa hai bản tin. Kit nói nhanh, mắt vẫn dán vào bàn chỉnh âm.',
  lines: [
    L('p1', 1, 'them', 'Busy night. Traffic news in four minutes, then the weather.', 'Tối nay bận. Bốn phút nữa là bản tin giao thông, rồi thời tiết.'),
    L('p1', 2, 'them', "Tomorrow at nine, meet me at Mei's stall. Dumplings on me.", 'Mai chín giờ, gặp anh ở sạp bà Mei nhé. Há cảo anh mời.'),
    L('p1', 3, 'them', "Nine sharp. I'm off air by ten to.", 'Chín giờ đúng. Chín giờ kém mười là anh xuống sóng rồi.'),
    L('p1', 4, 'them', 'Right, gotta go. Levels.', 'Thôi, anh phải đi. Còn chỉnh âm.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Kit ở đâu',
          line: id('p1', 2),
          answer: 'mei',
          options: [
            { value: 'mei', label: 'Sạp há cảo của bà Mei' },
            { value: 'sol', label: 'Sạp lồng đèn của Sol' },
            { value: 'hal', label: 'Hàng cá của Hal' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'kit-promise-2',
  title: 'Hẹn ở vòng đu quay',
  scene: 'Kit đứng ở cửa phòng thu, tay cầm một cuộn dây.',
  lines: [
    L('p2', 1, 'them', "Marcus has the late show tomorrow, so I'm free at six.", 'Mai Marcus làm chương trình khuya, nên sáu giờ anh rảnh.'),
    L('p2', 2, 'them', "Meet me at the bottom of the big wheel. Fay's saving us a cabin.", 'Gặp anh ở chân vòng đu quay nhé. Fay giữ cho tụi mình một khoang.'),
    L('p2', 3, 'them', "Six o'clock. Bring a jumper, it's windy up there.", 'Sáu giờ. Mang áo len nhé, trên đó gió lắm.'),
    L('p2', 4, 'them', 'Okay. Copy? Copy. Good.', 'Rồi. Rõ chưa? Rõ. Tốt.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Kit ở đâu',
          line: id('p2', 2),
          answer: 'fay',
          options: [
            { value: 'fay', label: 'Chân vòng đu quay' },
            { value: 'gus', label: 'Chòi gác của ông Gus' },
            { value: 'w-bay', label: 'Phố biển' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'kit-kept-1',
  title: 'Đúng hẹn',
  scene: 'Chín giờ tối, sạp bà Mei. Kit đã ngồi sẵn, trước mặt là một đĩa há cảo.',
  lines: [
    L('k1', 1, 'them', 'You came. On time, even.', 'Em tới rồi. Lại còn đúng giờ.'),
    L('k1', 2, 'them', 'Mei gave us eight. She says eight is lucky.', 'Bà Mei cho tụi mình tám cái. Bà bảo số tám là số may.'),
    L('k1', 3, 'them', "Best part of my week, this. Don't tell Marcus.", 'Đây là lúc vui nhất trong tuần của anh. Đừng kể với Marcus.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Bà Mei cho hai người mấy cái há cảo?', options: [{ id: 'eight', vi: 'Tám cái' }, { id: 'six', vi: 'Sáu cái' }, { id: 'eighteen', vi: 'Mười tám cái' }], answer: 'eight', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'kit-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Sáu giờ, chân vòng đu quay. Kit đứng chờ, tay cầm hai tấm vé.',
  lines: [
    L('k2', 1, 'them', "There you are. Fay won't come up with us. She's scared of heights.", 'Em đây rồi. Fay không lên cùng đâu. Cô ấy sợ độ cao.'),
    L('k2', 2, 'them', "Cabin seven. She says it's got the best view.", 'Khoang số bảy. Cô ấy bảo khoang đó ngắm cảnh đẹp nhất.'),
    L('k2', 3, 'them', "From the top you can see the studio roof. Small, isn't it?", 'Từ trên đỉnh nhìn thấy cả mái phòng thu. Bé xíu nhỉ?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Hai người ngồi khoang số mấy?', options: [{ id: 'seven', vi: 'Số bảy' }, { id: 'seventeen', vi: 'Số mười bảy' }, { id: 'eleven', vi: 'Số mười một' }], answer: 'seven', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'kit-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Phòng thu, tối hôm sau. Marcus đang lên sóng sau tấm kính; Kit nói với bạn qua tiếng nhạc, câu nào cũng cụt lủn.',
  third: 'marcus',
  lines: [
    L('qm', 1, 'them', "Hey. Hang on. Mic's live.", 'Ừ. Chờ chút. Micro đang mở.'),
    L('qm', 2, 'them', 'Levels look fine. Okay.', 'Âm lượng ổn. Được rồi.'),
    L('qm', 3, 'them', 'Stood there an hour. No call.', 'Anh đứng đó cả tiếng. Không một cuộc gọi.'),
    L('qm', 4, 'them', 'Anyway. Copy that.', 'Thôi. Rõ rồi.'),
    L('qm', 5, 'third', "Evening, Westbay. Here's one for the night owls.", 'Chào buổi tối, Westbay. Bài này dành cho những ai thức khuya.'),
    L('qm', 6, 'third', "Rain later, so take a coat if you're going out.", 'Lát nữa có mưa, ai ra ngoài nhớ mang áo khoác.'),
    L('qm', 7, 'them', 'So. Go on, then.', 'Sao. Nói đi chứ.'),
    L('qm', 8, 'you', "I didn't come, and I didn't ring. No excuses. I'm sorry.", 'Em không tới, cũng không gọi. Không bào chữa. Em xin lỗi.'),
    L('qm', 9, 'you', 'Wait, was it today? I thought it was tomorrow.', 'Khoan, là hôm nay à? Em tưởng là mai.'),
    L('qm', 10, 'you', "You were busy with the show anyway, weren't you?", 'Đằng nào anh cũng bận chương trình mà, đúng không?'),
    L('qm', 11, 'them', 'Okay. Copy. Thanks for not dressing it up.', 'Được. Rõ rồi. Cảm ơn em đã không vẽ chuyện.'),
    L('qm', 12, 'them', 'Yesterday. I said tomorrow, yesterday. You missed it.', 'Hôm qua. Hôm qua anh nói là mai. Em nghe sót rồi.'),
    L('qm', 13, 'them', 'I was off air. I said so. Off air, waiting.', 'Anh xuống sóng rồi. Anh nói rồi mà. Xuống sóng, đứng chờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Kit nói với bạn', lines: [id('qm', 2), id('qm', 3), id('qm', 4)], key: id('qm', 3) },
        { label: 'Marcus trên sóng', lines: [id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là không tới mà cũng không gọi, không bào chữa', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Hỏi có phải hẹn hôm nay không', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Bảo đằng nào anh cũng bận chương trình', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'kit-cold-missed',
  title: 'Kit đang giận',
  scene: 'Hôm sau nữa. Kit ngồi ở bàn chỉnh âm, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. Kettle's on.", 'Chào. Ấm nước đang đun.'),
    L('cm', 2, 'them', 'New cables came. Blue ones.', 'Dây mới về rồi. Dây xanh.'),
    L('cm', 3, 'them', 'Stood there an hour. Felt like dead air.', 'Anh đứng đó cả tiếng. Cứ như cả tiếng im lặng trên sóng.'),
    L('cm', 4, 'them', 'Anyway. Got a show to run.', 'Thôi. Anh còn chương trình phải chạy.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'kit-apology-missed',
  title: 'Xin lỗi Kit',
  scene: 'Chương trình vừa hết. Kit đang cuộn dây, không ngẩng lên.',
  lines: [
    L('am', 1, 'them', "Sorry for what? Say it. Short's fine.", 'Xin lỗi vì cái gì? Nói ra đi. Ngắn cũng được.'),
    L('am', 2, 'them', 'For leaving me standing there. An hour. No call.', 'Vì để anh đứng đó. Cả tiếng. Không một cuộc gọi.'),
    L('am', 3, 'them', "Copy. That's all I needed. Come here.", 'Rõ. Anh chỉ cần có vậy. Lại đây.'),
    L('am', 4, 'them', "Close enough. I'll take it.", 'Gần đúng. Anh nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'leaving me standing', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'kit-quarrel-gift',
  title: 'Kit có vẻ ghen',
  scene: 'Phòng thu, giữa hai bài hát. Kit không ngẩng lên khỏi bàn chỉnh âm.',
  lines: [
    L('qg', 1, 'them', 'Busy night. Phones were mad.', 'Tối nay bận. Điện thoại réo liên tục.'),
    L('qg', 2, 'them', "Marcus read me a bit of Tom's letter.", 'Marcus đọc cho anh nghe một đoạn thư của Tom.'),
    L('qg', 3, 'them', 'A bit about you. Giving someone a present. A nice one, apparently.', 'Có đoạn nói về em. Tặng quà cho ai đó. Nghe đâu là quà xịn.'),
    L('qg', 4, 'them', 'Anyway. Back to levels.', 'Thôi. Quay lại chỉnh âm.'),
    L('qg', 5, 'them', 'So? Anything to say?', 'Sao? Có gì không?'),
    L('qg', 6, 'you', 'It was only a thanks. You should have heard it from me first.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra anh phải được nghe từ em trước.'),
    L('qg', 7, 'you', 'Tom writes to Marcus? Since when?', 'Tom viết thư cho Marcus à? Từ bao giờ thế?'),
    L('qg', 8, 'you', 'Is this about me going up on the bus?', 'Có phải chuyện em đi xe buýt lên đây không?'),
    L('qg', 9, 'them', "Copy. Next time, me first. Not Tom's handwriting.", 'Rõ. Lần sau kể anh trước. Đừng để anh biết qua nét chữ của Tom.'),
    L('qg', 10, 'them', 'Twenty years. Not the point.', 'Hai mươi năm rồi. Không phải chuyện chính.'),
    L('qg', 11, 'them', 'Bus? No. The present.', 'Xe buýt á? Không. Món quà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4)] },
    {
      kind: 'intent',
      ask: [id('qg', 5)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải tự kể trước', say: id('qg', 6), reply: [id('qg', 9)], right: true },
        { label: 'Hỏi Tom viết thư cho Marcus từ bao giờ', say: id('qg', 7), reply: [id('qg', 10)], right: false },
        { label: 'Hỏi có phải chuyện đi xe buýt lên đây', say: id('qg', 8), reply: [id('qg', 11)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'kit-cold-gift',
  title: 'Kit đang giận',
  scene: 'Hôm sau. Kit đặt cốc trà xuống trước mặt bạn, không nói gì nhiều.',
  lines: [
    L('cg', 1, 'them', 'Your mug. Tea.', 'Cốc của em. Trà.'),
    L('cg', 2, 'them', "Mic's warm. All good.", 'Micro ấm rồi. Ổn cả.'),
    L('cg', 3, 'them', 'Nobody buys the sound man presents. Fine.', 'Chẳng ai mua quà cho anh kỹ thuật viên. Không sao.'),
    L('cg', 4, 'them', "Right. We're on in ten.", 'Rồi. Mười giây nữa lên sóng.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'kit-apology-gift',
  title: 'Xin lỗi Kit',
  scene: 'Tối. Kit ngồi một mình trong phòng thu, nhạc đêm phát khe khẽ.',
  lines: [
    L('ag', 1, 'them', 'Go on, then. Sorry for what?', 'Nói đi. Xin lỗi vì cái gì?'),
    L('ag', 2, 'them', 'For me hearing it from Marcus. Not from you.', 'Vì để anh nghe chuyện đó từ Marcus. Không phải từ em.'),
    L('ag', 3, 'them', "Copy. Loud and clear. We're good.", 'Rõ. Nghe rõ, rất rõ. Mình ổn rồi.'),
    L('ag', 4, 'them', 'Bit of static. Close enough, though.', 'Hơi rè. Nhưng cũng gần đúng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'from Marcus', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'kit-quarrel-outing',
  title: 'Kit có vẻ ghen',
  scene: 'Phòng thu, buổi chiều. Kit cuộn dây, nói từng mẩu một.',
  lines: [
    L('qo', 1, 'them', 'Tess says hello, by the way.', 'Tess gửi lời chào đấy.'),
    L('qo', 2, 'them', 'She saw you get off the nine. With someone.', 'Cô ấy thấy em xuống xe số 9. Đi với ai đó.'),
    L('qo', 3, 'them', "Two streets from here. Didn't come in.", 'Cách đây có hai con phố. Không ghé vào.'),
    L('qo', 4, 'them', 'Whatever. Cables to coil.', 'Kệ đi. Còn đống dây phải cuộn.'),
    L('qo', 5, 'them', 'Well? Anything to add?', 'Sao? Có gì nói không?'),
    L('qo', 6, 'you', "I was two streets away and didn't come in. That was wrong.", 'Em ở cách có hai con phố mà không ghé vào. Thế là sai.'),
    L('qo', 7, 'you', 'Tess? What else did Tess say?', 'Tess á? Tess còn nói gì nữa?'),
    L('qo', 8, 'you', 'Is this about the present?', 'Có phải chuyện món quà không?'),
    L('qo', 9, 'them', 'Copy. Next time, knock on the glass.', 'Rõ. Lần sau gõ vào tấm kính nhé.'),
    L('qo', 10, 'them', 'Nothing else. That was plenty.', 'Không gì nữa. Thế là đủ rồi.'),
    L('qo', 11, 'them', 'Present? No. The studio. Two streets.', 'Quà á? Không. Phòng thu. Hai con phố.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4)] },
    {
      kind: 'intent',
      ask: [id('qo', 5)],
      options: [
        { label: 'Nhận là lên tới gần mà không ghé vào', say: id('qo', 6), reply: [id('qo', 9)], right: true },
        { label: 'Hỏi Tess còn kể gì nữa', say: id('qo', 7), reply: [id('qo', 10)], right: false },
        { label: 'Hỏi có phải chuyện món quà', say: id('qo', 8), reply: [id('qo', 11)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'kit-cold-outing',
  title: 'Kit đang giận',
  scene: 'Hôm sau. Kit đang soạn bản tin giao thông, gõ bút lên bàn.',
  lines: [
    L('co', 1, 'them', "Hi. Tea's in the pot.", 'Chào. Trà trong ấm đấy.'),
    L('co', 2, 'them', "Arts Street's busy today.", 'Hôm nay Arts Street đông.'),
    L('co', 3, 'them', 'Not too busy to walk two streets, though.', 'Nhưng chưa đông tới mức không đi nổi hai con phố.'),
    L('co', 4, 'them', 'Anyway. Traffic news.', 'Thôi. Bản tin giao thông.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'kit-apology-outing',
  title: 'Xin lỗi Kit',
  scene: 'Tối. Kit đứng ngoài cửa đài, tay đút túi áo.',
  lines: [
    L('ao', 1, 'them', 'Sorry. Okay. What for, though?', 'Xin lỗi. Được. Nhưng vì cái gì?'),
    L('ao', 2, 'them', 'For being two streets away and not coming in.', 'Vì ở cách có hai con phố mà không ghé vào.'),
    L('ao', 3, 'them', 'Copy. Next time, I put the kettle on.', 'Rõ. Lần sau anh đun nước sẵn.'),
    L('ao', 4, 'them', "Near enough. Signal's fine.", 'Gần đúng. Sóng vẫn ổn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'two streets away', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'kit-quarrel-neglect',
  title: 'Kit có chuyện muốn nói',
  scene: 'Phòng thu, nửa đêm. Nhạc đêm đang tự chạy. Kit nói khẽ, rời rạc.',
  lines: [
    L('qn', 1, 'them', 'Quiet night. Two callers.', 'Đêm nay vắng. Hai người gọi.'),
    L('qn', 2, 'them', "Rosie's man rang. Wanted the harbour song again.", 'Ông cụ của bà Rosie gọi. Lại xin bài bến cảng.'),
    L('qn', 3, 'them', "Three days, nothing from you. Thirty seconds. That's all it takes.", 'Ba ngày, em chẳng gọi gì. Ba mươi giây thôi. Chỉ cần có vậy.'),
    L('qn', 4, 'them', 'Anyway. Next record.', 'Thôi. Đĩa tiếp theo.'),
    L('qn', 5, 'them', 'Say something, then.', 'Nói gì đi chứ.'),
    L('qn', 6, 'you', "Three days without a call. Thirty seconds was nothing. I'm sorry.", 'Ba ngày không gọi. Ba mươi giây có là bao. Em xin lỗi.'),
    L('qn', 7, 'you', "I was busy. You're busy too.", 'Em bận. Anh cũng bận mà.'),
    L('qn', 8, 'you', 'Did that old man ring again?', 'Ông cụ đó lại gọi à?'),
    L('qn', 9, 'them', 'Copy. Thirty seconds. Tomorrow. Deal?', 'Rõ. Ba mươi giây. Mai nhé. Chốt?'),
    L('qn', 10, 'them', "I time things for a living. Thirty seconds isn't busy.", 'Anh sống bằng nghề canh giờ. Ba mươi giây đâu phải là bận.'),
    L('qn', 11, 'them', "Every night. He's not the point. You are.", 'Đêm nào ông ấy cũng gọi. Ông ấy không phải chuyện chính. Em mới là chuyện chính.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3), id('qn', 4)] },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là ba ngày không gọi, ba mươi giây có là bao', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Bảo ai cũng bận', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Hỏi ông cụ kia lại gọi à', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'kit-cold-neglect',
  title: 'Kit đang giận',
  scene: 'Hôm sau. Kit ngồi bên bàn chỉnh âm, điện thoại của đài nằm cạnh tay.',
  lines: [
    L('cn', 1, 'them', 'Hey. Phones are quiet.', 'Ừ. Điện thoại im re.'),
    L('cn', 2, 'them', 'New record came in. Bit sad.', 'Đĩa mới về. Hơi buồn.'),
    L('cn', 3, 'them', 'Phone works fine, by the way. I checked twice.', 'Mà điện thoại vẫn chạy tốt nhé. Anh kiểm tra hai lần rồi.'),
    L('cn', 4, 'them', 'Okay. Back on in a minute.', 'Rồi. Một phút nữa anh lên sóng lại.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'kit-apology-neglect',
  title: 'Xin lỗi Kit',
  scene: 'Gần sáng. Kit tắt micro, xoay ghế về phía bạn.',
  lines: [
    L('an', 1, 'them', 'Sorry, yeah? For what, exactly?', 'Xin lỗi à? Chính xác là vì cái gì?'),
    L('an', 2, 'them', 'For three days of nothing on the phone.', 'Vì ba ngày điện thoại im re.'),
    L('an', 3, 'them', "Copy. Ring me at two. I'm up.", 'Rõ. Hai giờ gọi anh nhé. Anh còn thức.'),
    L('an', 4, 'them', "Close. I'll take close.", 'Gần đúng. Gần đúng anh cũng nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'three days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'kit-cool-1',
  title: 'Vài câu cụt lủn',
  scene: 'Kit bận, trả lời không ngẩng đầu.',
  lines: [
    L('c1', 1, 'them', "Can't talk. On air in two minutes.", 'Không nói chuyện được. Hai phút nữa lên sóng.'),
    L('c1', 2, 'them', "Later, maybe. We'll see.", 'Để sau. Xem đã.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Bao lâu nữa Kit lên sóng?', options: [{ id: 'two', vi: 'Hai phút' }, { id: 'ten', vi: 'Mười phút' }, { id: 'twenty', vi: 'Hai mươi phút' }], answer: 'two', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'kit-cool-2',
  title: 'Vài câu cụt lủn',
  scene: 'Kit đang tháo một hộp kỹ thuật, dây điện vương đầy bàn.',
  lines: [
    L('c2', 1, 'them', "Oh. Hi. The talkback's playing up again.", 'Ồ. Chào. Đường liên lạc nội bộ lại trục trặc.'),
    L('c2', 2, 'them', "Don't wait for me. Could be hours.", 'Đừng chờ anh. Có khi mất mấy tiếng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Cái gì đang trục trặc?', options: [{ id: 'talkback', vi: 'Đường liên lạc nội bộ của đài' }, { id: 'mic', vi: 'Cái micro' }, { id: 'kettle', vi: 'Cái ấm đun nước' }], answer: 'talkback', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'kit-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Kit đang lật cuốn lịch dán trên tường phòng thu.',
  lines: [
    L('bt', 1, 'them', 'Marcus wants to do a birthday cake on air. Never.', 'Marcus muốn làm bánh sinh nhật ngay trên sóng. Không đời nào.'),
    L('bt', 2, 'them', "It's the seventeenth of January. Middle of winter. Nobody's around.", 'Là ngày mười bảy tháng Một. Giữa mùa đông. Chẳng có ai.'),
    L('bt', 3, 'them', "No fuss. Dumplings and a quiet hour. That's plenty.", 'Không bày vẽ. Há cảo với một tiếng yên tĩnh. Thế là đủ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Kit',
          line: id('bt', 2),
          answer: '01-17',
          options: [
            { value: '01-17', label: '17 tháng 1' },
            { value: '01-07', label: '7 tháng 1' },
            { value: '06-17', label: '17 tháng 6' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'kit-birthday-day',
  title: 'Sinh nhật Kit',
  scene: 'Ngày mười bảy tháng Một. Bạn mang một hộp há cảo tới phòng thu.',
  lines: [
    L('bd', 1, 'them', 'You remembered. Middle of winter, and you remembered.', 'Em nhớ. Giữa mùa đông, mà em vẫn nhớ.'),
    L('bd', 2, 'them', 'And Mei folded these herself. I can tell. Eighteen folds.', 'Lại còn bà Mei tự tay gói. Anh nhìn là biết. Mười tám nếp.'),
    L('bd', 3, 'them', 'Right. One quiet hour. Phones off. Starting now.', 'Rồi. Một tiếng yên tĩnh. Tắt điện thoại. Bắt đầu từ giờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Mỗi chiếc há cảo có mấy nếp?', options: [{ id: 'eighteen', vi: 'Mười tám nếp' }, { id: 'eight', vi: 'Tám nếp' }, { id: 'eighty', vi: 'Tám mươi nếp' }], answer: 'eighteen', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'kit-separation',
  title: 'Kit muốn nói chuyện nghiêm túc',
  scene: 'Đêm khuya ở phòng thu. Kit tắt micro, xoay ghế về phía bạn.',
  lines: [
    L('sp', 1, 'them', 'I need a bit of quiet. Proper quiet.', 'Anh cần một chút yên tĩnh. Yên tĩnh thật sự.'),
    L('sp', 2, 'them', "Don't come up on the nine for a while. I'll ring you.", 'Một thời gian em đừng đi xe số 9 lên nhé. Anh sẽ gọi cho em.'),
    L('sp', 3, 'them', 'Not forever. I just gotta get the levels right.', 'Không phải mãi mãi. Anh chỉ cần chỉnh lại cho đúng mọi thứ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Kit dặn bạn điều gì?', options: [{ id: 'bus', vi: 'Một thời gian đừng lên Westbay' }, { id: 'ring', vi: 'Đừng gọi điện cho anh' }, { id: 'night', vi: 'Đừng tới phòng thu ban đêm' }], answer: 'bus', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'kit-mediation',
  title: 'Marcus ngồi ở giữa',
  scene: 'Phòng thu Bay FM sau chương trình. Marcus tắt micro, kéo ghế ngồi giữa hai người.',
  third: 'marcus',
  lines: [
    L('md', 1, 'third', "Right. The studio's ours till midnight. Both of you, sit.", 'Được rồi. Phòng thu là của chúng ta tới nửa đêm. Hai người ngồi xuống.'),
    L('md', 2, 'third', 'I talk for a living. Kit says about ten words a day.', 'Tôi sống bằng nghề nói. Kit thì một ngày nói chừng mười chữ.'),
    L('md', 3, 'third', "So when he says something short, that's the bit to keep.", 'Nên khi cậu ấy nói một câu ngắn, đó là câu phải giữ lấy.'),
    L('md', 4, 'them', "I don't need speeches. I need you to turn up.", 'Anh không cần những bài diễn văn. Anh cần em có mặt.'),
    L('md', 5, 'them', "When you say you'll come, come. That's the whole show.", 'Khi em nói sẽ tới, thì tới. Chỉ có vậy thôi.'),
    L('md', 6, 'third', "There. Short and true. That's good radio, Kit.", 'Đấy. Ngắn mà thật. Thế mới là chương trình hay, Kit.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Marcus', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Kit', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Kit cần điều gì?', options: [{ id: 'turnup', vi: 'Bạn có mặt như đã hứa' }, { id: 'talk', vi: 'Bạn nói chuyện với anh nhiều hơn' }, { id: 'move', vi: 'Bạn chuyển lên Westbay sống' }], answer: 'turnup', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `kit-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Kit vẫn trực ca đêm như thường.',
  ['I left your mug out. Habit.', 'Anh vẫn để cốc của em ra. Thói quen.'],
  ['So. Where are we, then?', 'Vậy giờ mình tính sao?'],
  ["Let's take the papers back. I want to try again.", 'Mình rút đơn đi anh. Em muốn thử lại.'],
  ["Maybe it's better this way.", 'Có lẽ thế này lại tốt hơn.'],
  ['Okay. Slowly, though. One song at a time.', 'Được. Nhưng từ từ. Từng bài một.'],
  ['Copy. If you say so.', 'Rõ. Nếu em nói vậy.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Kit đứng trong kho băng, trước kệ cao nhất.',
  ["Box Y's still on the top shelf. I didn't move it.", 'Hộp Y vẫn nằm trên kệ cao nhất. Anh không dời nó đi.'],
  ['Should I take it down?', 'Anh có nên cất nó xuống không?'],
  ['Leave it there. I want us back.', 'Cứ để đó anh. Em muốn mình quay lại.'],
  ["Take it down. It's over.", 'Cất xuống đi anh. Hết rồi.'],
  ['Okay. It stays. Top shelf.', 'Được. Nó ở lại. Kệ cao nhất.'],
  ["Copy. I'll do it tonight.", 'Rõ. Tối nay anh cất.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Kit đang tắt đèn phòng thu.',
  ["Tomorrow it's signed and done. Last chance, I guess.", 'Mai là ký xong hết. Chắc là cơ hội cuối.'],
  ['Anything you wanna say? Off air?', 'Em có điều gì muốn nói không? Ngoài sóng ấy?'],
  ["Don't let it be signed. Stay, Kit. Please.", 'Đừng để nó có hiệu lực. Ở lại đi anh Kit. Em xin anh.'],
  ['Let it be signed. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ['Copy. Loud and clear. I was hoping.', 'Rõ. Nghe rõ, rất rõ. Anh đã mong thế.'],
  ['We did. Mind how you go.', 'Ừ, mình đã cố. Em đi cẩn thận.'],
);

const parting: DramaScene = {
  id: 'kit-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Kit ngồi lần cuối trong phòng thu, nhạc đêm phát khe khẽ.',
  lines: [
    L('pt', 1, 'them', "The request line's always open. For you too.", 'Đường dây xin bài lúc nào cũng mở. Với em cũng vậy.'),
    L('pt', 2, 'them', "Ring at midnight, ask for anything. I'll play it.", 'Nửa đêm gọi tới, xin bài gì cũng được. Anh sẽ phát.'),
    L('pt', 3, 'you', 'Thank you, Kit. For all of it.', 'Cảm ơn anh, Kit. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Kit hứa điều gì?', options: [{ id: 'play', vi: 'Nửa đêm gọi xin bài gì anh cũng phát' }, { id: 'tape', vi: 'Giữ lại cuộn băng của hai người' }, { id: 'ring', vi: 'Nửa đêm anh sẽ gọi cho bạn' }], answer: 'play', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'kit-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối mưa. Bạn ghé phòng thu; Kit đang lau bụi kệ băng.',
  lines: [
    L('rc', 1, 'them', 'Pass me that box, would you? Top shelf.', 'Đưa anh cái hộp kia được không? Kệ trên cùng.'),
    L('rc', 2, 'them', 'Never did tape anything in this one. Still empty.', 'Hộp này anh chưa từng thu gì vào. Vẫn trống.'),
    L('rc', 3, 'them', 'Y was for something. I forget what.', 'Chữ Y từng có nghĩa gì đó. Anh quên mất rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 3), q: 'Kit đang nhắc lại chuyện gì?', options: [{ id: 'proposal', vi: 'Lần cầu hôn với chiếc hộp chữ Y' }, { id: 'waves', vi: 'Lần thu tiếng sóng ở phố biển' }, { id: 'mei', vi: 'Bữa há cảo ở sạp bà Mei' }], answer: 'proposal', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'kit',
  mediator: 'marcus',
  birthdayDate: '01-17',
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
      you: [L('ex', 1, 'them', "Oh. Hi. The studio's that way, if you need it.", 'Ồ. Chào. Phòng thu ở lối kia, nếu em cần.'), L('ex', 2, 'them', "Levels are fine. I'm fine. Thanks.", 'Âm lượng ổn. Anh ổn. Cảm ơn.')],
      them: [L('ex', 3, 'them', 'Hey. You okay? Eating properly?', 'Này. Em ổn chứ? Ăn uống đầy đủ không?'), L('ex', 4, 'them', "I'm doing better. Back on nights.", 'Anh đỡ hơn rồi. Lại trực đêm.')],
      kind: [L('ex', 5, 'them', "There you are. The request line's still open.", 'Em đây rồi. Đường dây xin bài vẫn mở đấy.'), L('ex', 6, 'them', "Tea's on. Your mug's still here.", 'Trà đang pha. Cốc của em vẫn còn đây.')],
    },
    reconcile,
  },
};
