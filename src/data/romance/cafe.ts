// cafe · Emma: courtship, wedding and married life (contract: core/town/romanceTypes.ts Suitor).
// Builds on her arc (data/stories/cafe.ts): the learner's first iced latte, her being sick of lattes, honey in
// everything, Friday dinner nights, the plate mix-up with Ben, her grandma's lemon cake (three lemons, lots of butter, a
// spoon of honey), the novel and the whole day off she wished for. After her yes she says "em" and he says "anh".
// Dates 4-10 (2026-12-22, written by a model, docs/drafts/dates-drama-cafe.md): "Ben's always at the door". Ben is in love with
// her and has always made it sound like a joke. 4: the learner is in the café at six when Ben brings the milk, and Ben
// knows the drawer with the old phone. 5: two hours of cards at Ben's; he answers every question about her. 6: by the
// lake, with her asleep, he all but says it and asks the learner to keep quiet. 7, the low point: she finds out that two
// men knew and decided for her, and is as angry with the one as with the other; she may throw both out (`cafe-out`). 8: nobody
// brings Monday's milk; the way back is carrying it, at the farm, and there she tells of the call she let ring. 9: Ben
// brings the charger to the pier of the boot; heard right, they play Grandma's voicemail together ("The cafe can wait an
// hour. It always does", the line her drama pack's kept-2 quotes), heard wrong and left, she never presses play
// (`not-played`) until date 10. 10: closed on Sunday afternoons, "I love you"; Ben stays their friend and sleeps in.
// What Ben said to her when she went to see him is never told. Between the two of them Ben and Emma say "ông / bà".
// Flags: ben-stung (4), phone-ben (5), ben-promise, ben-cover, ben-nudge (6), cafe-out (7), fifty (8), not-played (9).
import type { Suitor } from '../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'cafe',
  courtedBy: 'male',
  confess: {
    id: 'cafe-confess',
    title: 'Bó hoa sau lưng',
    scene: 'Quán đã vãn khách, bạn đứng ở quầy, giấu một bó hoa sau lưng.',
    lines: [
      { who: 'them', en: "Hey, you! We're closing, but for you I'm still open.", vi: 'Chào bạn! Quán sắp đóng rồi, nhưng với bạn thì vẫn mở.' },
      { who: 'you', en: "Emma, I didn't come for coffee tonight.", vi: 'Emma, tối nay tôi không đến uống cà phê.' },
      { who: 'them', en: "No? Then what's behind your back?", vi: 'Không à? Thế sau lưng bạn có gì đấy?' },
      { who: 'you', en: 'These are for you. I really like you, Emma. More than a friend.', vi: 'Hoa này tặng bạn. Tôi thích bạn lắm, Emma. Hơn cả bạn bè.' },
      { who: 'narr', vi: 'Emma đứng im, tay vẫn cầm chiếc khăn lau quầy.' },
      { who: 'them', en: "Wait. Are you serious? I've been hoping you'd say that.", vi: 'Khoan. Anh nói thật à? Em vẫn mong anh nói câu đó.', cg: 'emma-cg-closing-time' },
      { who: 'you', en: 'Very serious. So, what do you say?', vi: 'Thật lòng mà. Thế em nghĩ sao?' },
      { who: 'them', en: 'I say yes. Yes, {name}!', vi: 'Em đồng ý. Đồng ý, {name}!' },
      { who: 'them', en: 'Now help me find a vase. An old latte cup will do.', vi: 'Giờ phụ em tìm cái bình cắm hoa đi. Cái ly latte cũ cũng được.' },
    ],
  },
  dates: [
    {
      id: 'cafe-date-1',
      title: 'Hẹn hò lần đầu: ngày nghỉ ở cầu câu',
      scene: 'Ngày nghỉ trọn vẹn đầu tiên của Emma, hai người ngồi ở cầu câu bên hồ.',
      lines: [
        { who: 'them', en: 'So this is a day off. What do people do all day?', vi: 'Thì ra đây là ngày nghỉ. Mọi người làm gì cả ngày nhỉ?' },
        { who: 'you', en: 'They relax. Like this. Just sit and wait for a fish.', vi: 'Họ thư giãn. Như thế này. Cứ ngồi chờ cá cắn câu.' },
        { who: 'them', en: 'I keep thinking about the milk. Did Ben bring it?', vi: 'Em cứ nghĩ đến chuyện sữa. Ben mang tới chưa nhỉ?' },
        { who: 'you', en: 'Emma. No work today. You promised.', vi: 'Emma. Hôm nay không nghĩ chuyện quán. Em hứa rồi mà.' },
        { who: 'them', en: "Okay, okay. Oh! Something's pulling! Help me!", vi: 'Rồi, rồi. Ôi! Có gì kéo này! Giúp em với!' },
        { who: 'narr', vi: 'Một chiếc ủng cũ, đầy bùn, được kéo lên khỏi mặt nước.' },
        { who: 'them', en: "It's a boot. My first fish is a boot.", vi: 'Một chiếc ủng. Con cá đầu tiên của em là chiếc ủng.', cg: 'emma-cg-boot' },
        { who: 'you', en: "Hey, it's a big one. I'm proud of you.", vi: 'Này, to đấy chứ. Anh tự hào về em.' },
        { who: 'them', en: 'Best day off in two years. Seriously.', vi: 'Ngày nghỉ vui nhất trong hai năm nay. Thật đấy.' },
      ],
    },
    {
      id: 'cafe-date-2',
      title: 'Hẹn hò lần hai: phim kinh dị',
      scene: 'Tối thứ Bảy ở rạp phim, Zoe vừa xé vé vừa nháy mắt với hai người.',
      lines: [
        { who: 'them', en: 'Okay, I have to tell you something. I hate scary movies.', vi: 'Rồi, em phải thú thật. Em ghét phim kinh dị.' },
        { who: 'you', en: 'Now you tell me? Zoe said this one is really scary.', vi: 'Giờ mới nói à? Zoe bảo phim này sợ lắm.' },
        { who: 'them', en: 'I know. I wanted to look brave. For you.', vi: 'Em biết. Em muốn tỏ ra dũng cảm. Vì anh.' },
        { who: 'them', en: "Also, I brought lemon cake. Don't tell Zoe.", vi: 'Còn nữa, em lén mang bánh chanh vào. Đừng mách Zoe nhé.' },
        { who: 'narr', vi: 'Đèn tắt. Mười phút sau, Emma đã lấy hộp bánh che mắt.', cg: 'emma-cg-cake-box' },
        { who: 'them', en: 'Next time, I pick the movie. Something with cake in it.', vi: 'Lần sau em chọn phim. Phim nào có bánh ấy.' },
        { who: 'you', en: "Deal. And I'll bring the honey.", vi: 'Chốt. Còn anh mang mật ong.' },
      ],
      choice: {
        after: 4,
        q: 'Emma sợ run cả người. Bạn nói gì?',
        options: [
          {
            id: 'cafe-date-2-a',
            en: "Here, hold my hand. I've got you.",
            vi: 'Đây, nắm tay anh này. Có anh đây.',
            points: 20,
            reply: [{ who: 'them', en: "Okay. That's actually much better.", vi: 'Ừ. Thế này dễ chịu hơn hẳn.' }],
          },
          {
            id: 'cafe-date-2-b',
            en: 'Want to leave and get dinner instead?',
            vi: 'Hay mình ra về, đi ăn tối nhé?',
            points: 15,
            reply: [{ who: 'them', en: "Yes, please. Is that terrible? I don't care.", vi: 'Có, đi thôi. Thế có tệ không nhỉ? Kệ.' }],
          },
          {
            id: 'cafe-date-2-c',
            en: "Don't worry. It's just ketchup.",
            vi: 'Đừng lo. Máu giả thôi, tương cà ấy mà.',
            points: 0,
            reply: [{ who: 'them', en: 'That is not helping, {name}.', vi: 'Chẳng giúp được gì đâu, {name}.' }],
          },
        ],
      },
    },
    {
      id: 'cafe-date-3',
      title: 'Hẹn hò lần ba: chợ phiên và đài phun nước',
      scene: 'Sáng thứ Bảy, chợ phiên họp ở quảng trường, Emma xách giỏ đi chọn chanh.',
      lines: [
        { who: 'them', en: 'These lemons are perfect. Smell this!', vi: 'Chanh này ngon quá. Anh ngửi thử xem!' },
        { who: 'you', en: 'Smells like your café. Like home.', vi: 'Thơm như quán em. Như ở nhà.' },
        { who: 'them', en: 'Aw. Okay, now honey. The good kind, not the cheap kind.', vi: 'Ôi. Rồi, giờ đến mật ong. Loại ngon, không lấy loại rẻ.' },
        { who: 'you', en: 'How many cakes are you making?', vi: 'Em định làm bao nhiêu cái bánh?' },
        { who: 'them', en: 'Just one. For us. No customers, no Ben.', vi: 'Một cái thôi. Cho hai đứa mình. Không khách, không Ben.' },
        { who: 'narr', vi: 'Đi ngang đài phun nước, Emma rút trong túi ra một đồng xu.' },
        { who: 'them', en: 'Make a wish with me. On three.', vi: 'Ước cùng em đi. Đếm đến ba nhé.', cg: 'emma-cg-fountain-wish' },
        { who: 'you', en: 'What did you wish for?', vi: 'Em ước gì thế?' },
        { who: 'them', en: "Not telling. But you're in it.", vi: 'Không nói đâu. Nhưng có anh trong đó.' },
      ],
    },
  ],
  // Dates 4-10 (Suitor.moreDates, docs/town.md §15): the outline is at the top of this file. An option that changed its
  // meaning from the first version of these dates has a new letter (d, e, f…): a pick kept under an old id names nothing.
  moreDates: [
    {
      id: 'cafe-date-4',
      title: 'Hẹn hò lần bốn: năm giờ sáng',
      scene: 'Năm giờ sáng, ngoài trời còn tối. Emma hẹn bạn vào giờ duy nhất mà quán chưa có khách.',
      // the key line (4) turns on can't / can: heard as "can", leaving Ben outside is the miss, and it sounds like love
      lines: [
        { who: 'them', en: "You actually came! Okay, wash your hands. You're on muffins.", vi: 'Anh đến thật này! Rồi, rửa tay đi. Anh lo bánh nướng.', mood: 'happy' },
        { who: 'them', en: "It's the only hour I've got to myself. I wanted to give it to you.", vi: 'Cả ngày em chỉ có giờ này là của riêng mình. Em muốn dành cho anh.', mood: 'love' },
        { who: 'them', en: "Pour it in slowly. Slowly! That's a muffin, not a swimming pool.", vi: 'Đổ vào từ từ thôi. Từ từ! Bánh nướng chứ có phải hồ bơi đâu.', mood: 'laugh' },
        { who: 'them', en: "Six o'clock. Ben's at the door. Ben's always at the door.", vi: 'Sáu giờ rồi. Ben đứng ngoài cửa kìa. Lúc nào cũng là Ben.', mood: 'laugh' },
        { who: 'them', en: "I can't let him stand out in the cold.", vi: 'Em không để anh ấy đứng ngoài lạnh được.', mood: 'gentle' },
        { who: 'other', as: 'shop', en: "Morning! Oh. You're here. At six. In an apron.", vi: 'Chào buổi sáng! Ồ. Ông cũng ở đây. Lúc sáu giờ. Còn đeo tạp dề.' },
        { who: 'narr', vi: 'Emma cần tiền lẻ trả tiền sữa. Bạn với tay mở ngăn kéo dưới máy tính tiền: bên trong có một chiếc điện thoại cũ, vẫn cắm sạc.' },
        { who: 'other', as: 'shop', en: "Not that one. She doesn't like people in that one.", vi: 'Đừng mở ngăn đó. Emma không thích ai đụng vào ngăn đó đâu.' },
        { who: 'them', en: 'All right. Same time tomorrow?', vi: 'Rồi. Mai giờ này nhé?', mood: 'happy' },
        { who: 'narr', vi: 'Bạn và Ben cùng gật đầu một lúc. Rồi cả hai cùng nhìn đi chỗ khác.' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Emma nhìn ra cửa kính. Bạn nói gì?',
        options: [
          {
            id: 'cafe-date-4-d',
            en: "I'll get the door. You watch the muffins.",
            vi: 'Để anh ra mở cửa. Em trông bánh đi.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: "Thank you. And don't let him near the chocolate ones.", vi: 'Cảm ơn anh. Mà đừng để anh ấy lại gần mấy cái sô-cô-la nhé.', mood: 'laugh' }],
          },
          {
            id: 'cafe-date-4-e',
            act: 'joke',
            en: "Let him in. But he's not getting my apron.",
            vi: 'Cho anh ấy vào đi. Nhưng cái tạp dề này là của anh đấy.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: 'Nobody wants that apron. Not even Ben.', vi: 'Chẳng ai thèm cái tạp dề đó đâu. Ben cũng không.', mood: 'laugh' }],
          },
          {
            id: 'cafe-date-4-f',
            en: "Good. This is our hour. He'll be fine out there.",
            vi: 'Tốt. Giờ này là của hai đứa mình mà. Anh ấy đứng ngoài đó không sao đâu.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Fine? It's freezing! And he's got my milk!", vi: 'Không sao á? Lạnh cóng thế kia! Mà anh ấy đang giữ sữa của em!', mood: 'surprised' },
              { who: 'them', en: "I can't let him stand there. I can't.", vi: 'Em không để anh ấy đứng đó được. Không được.', mood: 'serious', careful: true },
              { who: 'narr', vi: 'Bạn mở cửa. Trong thùng, mặt sữa đã đóng một lớp đá mỏng.' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'drawer',
          after: 7,
          q: 'Ben nói trước cả Emma. Bạn nói gì?',
          options: [
            {
              id: 'cafe-date-4-g',
              en: 'Whose phone is that, Emma?',
              vi: 'Điện thoại của ai thế, Emma?',
              points: 0,
              reply: [{ who: 'them', en: "Nobody's. It's just old. Ben, do you want a muffin?", vi: 'Chẳng của ai cả. Đồ cũ thôi mà. Ben, ông ăn bánh không?', mood: 'flustered' }],
            },
            {
              id: 'cafe-date-4-h',
              en: 'You know this place better than I do.',
              vi: 'Ông rành chỗ này hơn tôi nhỉ.',
              points: 10,
              reply: [{ who: 'other', as: 'shop', en: "I just know where stuff is. That's all.", vi: 'Tôi chỉ biết đồ để đâu thôi. Có thế thôi mà.' }],
            },
            {
              id: 'cafe-date-4-i',
              act: 'joke',
              en: 'Do you live here, Ben?',
              vi: 'Ông sống ở đây luôn à, Ben?',
              points: -5,
              sets: ['ben-stung'],
              reply: [
                { who: 'narr', vi: 'Emma bật cười. Ben cũng cười, chậm mất một nhịp.' },
                { who: 'other', as: 'shop', en: 'Ha. No. I just bring the milk.', vi: 'Ha. Đâu có. Tôi chỉ mang sữa tới thôi.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'cafe-date-5',
      title: 'Hẹn hò lần năm: đúng hai tiếng',
      scene: 'Chín giờ tối thứ Sáu ở tiệm Ben. Bữa tối ở quán vừa xong, Joss ở lại rửa chén. Ben và Leo đã bày bài ra quầy.',
      // the key line (8) turns on won't / will: Ben never says it. Heard as "will", waiting to hear him say it is the miss
      lines: [
        { who: 'them', en: "Two hours. That's the deal. Joss has my number, just in case.", vi: 'Hai tiếng. Thỏa thuận thế nhé. Joss có số của em rồi, phòng khi có chuyện.', mood: 'worried' },
        { who: 'other', as: 'shop', en: 'Welcome in! I do live here, by the way. This is the one I live in.', vi: 'Mời vào! Nhân tiện, chỗ này thì tôi sống thật. Tôi sống ở đây này.', if: 'ben-stung' },
        { who: 'other', as: 'shop', en: 'Welcome in! Phones in the bowl. That means you, Emma.', vi: 'Mời vào! Điện thoại bỏ hết vào bát. Nói bà đấy, Emma.', unless: 'ben-stung' },
        { who: 'other', as: 'square', en: 'New game. Who knows Emma best? What does she put in everything?', vi: 'Trò mới đây. Ai hiểu Emma nhất? Món gì cô ấy cũng cho thêm cái gì vào?' },
        { who: 'other', as: 'shop', en: "Honey. She's sick of lattes. And she's been on chapter two since March.", vi: 'Mật ong. Cô ấy ngán latte. Và cô ấy đọc mãi chương hai từ hồi tháng Ba.' },
        { who: 'narr', vi: 'Leo cười, nhìn Ben, rồi thôi cười.' },
        { who: 'other', as: 'square', en: 'Ben. Buddy. Let him have one.', vi: 'Ben. Ông bạn. Nhường anh ấy một câu đi.' },
        { who: 'narr', vi: 'Mười giờ rưỡi, Ben tiễn hai người ra tận cửa, dúi vào tay Emma một hộp trà. Loại cô thích.' },
        { who: 'them', en: "He won't say it, but he likes you.", vi: 'Anh ấy không nói ra đâu, nhưng anh ấy quý anh đấy.', mood: 'gentle' },
        { who: 'them', en: "Wait. We've still got half an hour. Don't take me home yet.", vi: 'Khoan. Mình còn nửa tiếng mà. Đừng đưa em về vội.', mood: 'love' },
      ],
      choice: {
        after: 6,
        q: 'Cả bàn nhìn bạn. Bạn nói gì?',
        options: [
          {
            id: 'cafe-date-5-d',
            en: 'Okay, next question. And this time I go first.',
            vi: 'Rồi, câu tiếp theo. Lần này để tôi trả lời trước.',
            points: -5,
            reply: [
              { who: 'other', as: 'square', en: "Easy, man. It's just cards.", vi: 'Bình tĩnh ông ơi. Chơi bài thôi mà.' },
              { who: 'other', as: 'shop', en: 'No, go ahead. Sorry. Bad habit.', vi: 'Không, ông trả lời đi. Xin lỗi. Tôi quen miệng.' },
            ],
          },
          {
            id: 'cafe-date-5-e',
            en: "He's got years on me. I'll catch up.",
            vi: 'Ben hơn tôi mấy năm rồi. Tôi sẽ đuổi kịp.',
            points: 15,
            reply: [{ who: 'them', en: "You're doing fine. He had a head start.", vi: 'Anh giỏi rồi mà. Ben xuất phát trước thôi.', mood: 'love' }],
          },
          {
            id: 'cafe-date-5-f',
            en: 'How do you know about the phone, Ben?',
            vi: 'Sao ông biết chuyện cái điện thoại, Ben?',
            points: 0,
            sets: ['phone-ben'],
            reply: [
              { who: 'other', as: 'shop', en: "The charger died. I sold her a new one. That's all.", vi: 'Dây sạc hỏng. Tôi bán cho cô ấy sợi mới. Thế thôi.' },
              { who: 'narr', vi: 'Emma cúi xuống xếp lại mấy lá bài. Không ai hỏi thêm.' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'home',
          after: 8,
          hear: [8],
          q: 'Trên đường về, Emma nói về Ben. Bạn đáp sao?',
          options: [
            {
              id: 'cafe-date-5-g',
              en: "He doesn't have to. He gave me the good chair.",
              vi: 'Không cần đâu. Ben nhường anh cái ghế xịn mà.',
              points: 15,
              heard: true,
              reply: [{ who: 'them', en: 'He did! Nobody gets that chair.', vi: 'Ừ nhỉ! Có ai được ngồi cái ghế đó đâu.', mood: 'laugh' }],
            },
            {
              id: 'cafe-date-5-h',
              act: 'joke',
              en: "Good. I like him too, and I won't say it either.",
              vi: 'Tốt. Anh cũng quý Ben, và anh cũng không nói đâu.',
              points: 10,
              heard: true,
              reply: [{ who: 'them', en: "You're both terrible at this.", vi: 'Hai người dở khoản này như nhau.', mood: 'tease' }],
            },
            {
              id: 'cafe-date-5-i',
              en: "That's nice. I'd like to hear him say it.",
              vi: 'Vui thế. Anh cũng muốn nghe Ben nói câu đó.',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: "Ben? You'll be waiting a long time.", vi: 'Ben á? Thế thì anh chờ dài cổ.', mood: 'laugh' },
                { who: 'them', en: "He won't say it. He never says the real thing.", vi: 'Anh ấy không nói đâu. Chuyện thật lòng thì chẳng bao giờ nói.', mood: 'gentle', careful: true },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'cafe-date-6',
      title: 'Hẹn hò lần sáu: đọc sách bên hồ',
      scene: 'Chiều muộn bên hồ. Emma mang theo tấm khăn trải, hộp bánh và cuốn tiểu thuyết đọc mãi chưa xong.',
      // Ben tells the learner, not her. The key line (8) turns on could / couldn't: she heard his voice, not his words.
      // Heard as "could", comforting her is the miss: it all but gives the secret away
      lines: [
        { who: 'them', en: 'I fall asleep every time I open this book. So you read it to me.', vi: 'Cứ mở cuốn này ra là em ngủ mất. Nên anh đọc cho em nghe đi.', mood: 'tease' },
        { who: 'you', en: 'All right. "The bakery was the first light on the street."', vi: 'Được rồi. "Tiệm bánh là ngọn đèn sáng đầu tiên trên con phố."' },
        { who: 'narr', vi: 'Chưa hết trang, Emma đã ngủ trên vai bạn. Ben huýt sáo đi dọc bờ hồ tới, tay cầm một tờ hóa đơn. Thấy cô ngủ, anh thôi huýt sáo.' },
        { who: 'other', as: 'shop', en: "It's just the flour bill. No, no, don't wake her.", vi: 'Hóa đơn bột mì thôi mà. Đừng, đừng gọi cô ấy dậy.' },
        { who: 'other', as: 'shop', en: 'You ever wonder why I bring the milk myself?', vi: 'Có bao giờ ông thắc mắc sao tôi tự tay mang sữa tới không?' },
        { who: 'other', as: 'shop', en: "Don't. Don't say anything. And don't tell her, okay?", vi: 'Thôi. Ông đừng nói gì. Mà cũng đừng kể với cô ấy, nhé?' },
        { who: 'narr', vi: 'Ben để tờ hóa đơn dưới hộp bánh rồi đi. Một lúc sau Emma mới ngồi dậy, tóc dính đầy cỏ.' },
        { who: 'them', en: 'Hey. What did I miss?', vi: 'Này. Em lỡ mất gì rồi?', mood: 'sleepy' },
        { who: 'them', en: "I could hear Ben. I couldn't hear what he said.", vi: 'Em nghe thấy tiếng Ben. Em không nghe được anh ấy nói gì.', mood: 'sleepy' },
        { who: 'them', en: 'Okay, where were we? The first light on the street.', vi: 'Rồi, mình đọc tới đâu nhỉ? Ngọn đèn đầu tiên trên con phố.', mood: 'gentle' },
      ],
      choice: {
        after: 5,
        q: 'Ben nói khẽ, mắt nhìn ra hồ. Bạn nói gì?',
        options: [
          {
            id: 'cafe-date-6-d',
            en: "I won't say a word.",
            vi: 'Tôi sẽ không nói một lời.',
            points: 0,
            sets: ['ben-promise'],
            reply: [{ who: 'other', as: 'shop', en: "Thanks. You make it really hard not to like you.", vi: 'Cảm ơn. Muốn ghét ông mà khó quá.' }],
          },
          {
            id: 'cafe-date-6-e',
            en: 'You should tell her yourself.',
            vi: 'Ông nên tự nói với cô ấy.',
            points: 10,
            reply: [{ who: 'other', as: 'shop', en: 'Yeah. I should do a lot of things.', vi: 'Ừ. Tôi nên làm nhiều thứ lắm.' }],
          },
          {
            id: 'cafe-date-6-f',
            en: "She'd want to know, Ben.",
            vi: 'Cô ấy sẽ muốn biết đấy, Ben.',
            points: 5,
            reply: [{ who: 'other', as: 'shop', en: "I know. That's why I'm asking you.", vi: 'Tôi biết. Thế nên tôi mới phải nhờ ông.' }],
          },
        ],
      },
      choices: [
        {
          id: 'wake',
          after: 8,
          hear: [8],
          q: 'Emma ngáp, nhìn bạn chờ. Bạn nói gì?',
          options: [
            {
              id: 'cafe-date-6-g',
              en: 'Nothing. Ben brought the bill.',
              vi: 'Không có gì. Ben mang hóa đơn tới.',
              points: 0,
              heard: true,
              sets: ['ben-cover'],
              reply: [{ who: 'them', en: 'On my day off? That man never stops.', vi: 'Ngày nghỉ của em mà? Cái ông này chẳng bao giờ nghỉ.', mood: 'laugh' }],
            },
            {
              id: 'cafe-date-6-h',
              en: 'Ask Ben.',
              vi: 'Em hỏi Ben đi.',
              points: 5,
              heard: true,
              sets: ['ben-nudge'],
              reply: [{ who: 'them', en: 'About what? The flour?', vi: 'Hỏi gì? Bột mì á?', mood: 'confused' }],
            },
            {
              id: 'cafe-date-6-i',
              en: 'So you heard all that. Are you okay?',
              vi: 'Vậy là em nghe hết rồi. Em có sao không?',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: "Heard all what? Why wouldn't I be okay?", vi: 'Nghe hết cái gì? Sao em lại có sao được?', mood: 'confused' },
                { who: 'them', en: "I couldn't hear what he said. What did he say?", vi: 'Em không nghe được anh ấy nói gì. Anh ấy nói gì thế?', mood: 'serious', careful: true },
              ],
              then: {
                id: 'again',
                after: 1,
                q: 'Emma tỉnh hẳn. Giờ bạn nói gì?',
                options: [
                  {
                    id: 'cafe-date-6-i1',
                    en: 'Nothing. It was just the flour bill.',
                    vi: 'Không có gì. Hóa đơn bột mì thôi.',
                    points: 0,
                    sets: ['ben-cover'],
                    reply: [{ who: 'them', en: "You're being weird. You and Ben.", vi: 'Anh cứ lạ lạ sao ấy. Cả anh lẫn Ben.', mood: 'thinking' }],
                  },
                  {
                    id: 'cafe-date-6-i2',
                    en: "Ask Ben. It's better coming from him.",
                    vi: 'Em hỏi Ben đi. Để anh ấy nói thì hơn.',
                    points: 5,
                    sets: ['ben-nudge'],
                    reply: [{ who: 'them', en: 'Ooh, a secret. Are you two planning a party?', vi: 'Ồ, có bí mật. Hai người định mở tiệc à?', mood: 'happy' }],
                  },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: 'cafe-date-7',
      title: 'Hẹn hò lần bảy: sữa của ai?',
      scene: 'Tối thứ Sáu ở quán. Khách vừa về hết, trên quầy còn một chồng đĩa cao.',
      // the low point. The key line (9) turns on "I'd have told you" / "I told you": what she would have done, not what
      // she did; the kindest apology goes with the wrong one. `cafe-out`: she throws both men out (i, h2)
      lines: [
        { who: 'narr', vi: 'Bữa tối thứ Sáu vừa tan. Ben đeo tạp dề rửa chén, dù không ai nhờ.' },
        { who: 'other', as: 'shop', en: 'So, uh, somebody else is gonna bring your milk. From Monday.', vi: 'À, ờ, từ thứ Hai sẽ có người khác mang sữa cho bà.' },
        { who: 'them', en: 'What do you mean, somebody else? Are you sick?', vi: 'Người khác là sao? Ông ốm à?', mood: 'surprised' },
        { who: 'other', as: 'shop', en: "No, no. You've got a guy who gets up at five now. You don't need two.", vi: 'Không, không. Giờ bà có người dậy lúc năm giờ rồi. Đâu cần tới hai người.' },
        { who: 'them', en: 'Ha ha. Seriously, though.', vi: 'Ha ha. Nói thật đi.', mood: 'laugh' },
        { who: 'other', as: 'shop', en: 'Yeah. That was the serious one.', vi: 'Ừ. Câu đó là thật đấy.' },
        { who: 'them', en: 'Okay, why are you looking at him? Why is he looking at you?', vi: 'Khoan, sao ông nhìn anh ấy? Sao anh ấy nhìn ông?', mood: 'confused' },
        { who: 'them', en: 'At the lake I said, what did I miss? And you said, nothing.', vi: 'Hôm ở hồ em hỏi em lỡ mất gì. Anh bảo không có gì.', if: 'ben-cover', mood: 'hurt' },
        { who: 'them', en: '"Ask Ben." That\'s what that was. I thought it was the flour bill.', vi: '"Hỏi Ben đi." Thì ra là chuyện này. Em cứ tưởng tiền bột.', if: 'ben-nudge', mood: 'hurt' },
        { who: 'them', en: "I'd have told you. That same night, I'd have told you.", vi: 'Là em thì em đã kể anh rồi. Ngay tối hôm đó, em đã kể rồi.', mood: 'serious' },
      ],
      choice: {
        after: 6,
        q: 'Emma đặt cái khăn xuống. Bạn làm gì?',
        options: [
          {
            id: 'cafe-date-7-d',
            en: 'Tell her, Ben.',
            vi: 'Nói đi, Ben.',
            points: 10,
            reply: [{ who: 'other', as: 'shop', en: 'Every morning, Emma. Rain, snow, whatever. It was never about the milk.', vi: 'Sáng nào cũng vậy, Emma. Mưa, tuyết, gì cũng tới. Có bao giờ là vì sữa đâu.' }],
          },
          {
            id: 'cafe-date-7-e',
            en: "He's in love with you, Emma.",
            vi: 'Ben yêu em đấy, Emma.',
            points: -5,
            reply: [
              { who: 'other', as: 'shop', en: 'Wow. Okay. I was gonna do that.', vi: 'Chà. Được rồi. Tôi đang định tự nói mà.' },
              { who: 'them', en: "I didn't ask you. I asked him.", vi: 'Em có hỏi anh đâu. Em hỏi Ben.', mood: 'angry' },
            ],
          },
          {
            id: 'cafe-date-7-f',
            act: 'joke',
            en: "Nobody's looking at anybody. Who wants cake?",
            vi: 'Có ai nhìn ai đâu. Ai ăn bánh không?',
            points: -10,
            reply: [
              { who: 'them', en: "Don't. I've got one of those already.", vi: 'Thôi. Em có sẵn một người như thế rồi.', mood: 'serious' },
              { who: 'other', as: 'shop', en: "It's me, Emma. Okay? It's not about the milk. It's me.", vi: 'Là tôi, Emma. Được chưa? Không phải chuyện sữa. Là tôi.' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'told',
          after: 9,
          hear: [9],
          q: 'Emma nhìn thẳng vào bạn. Bạn đáp thế nào?',
          options: [
            {
              id: 'cafe-date-7-g',
              en: "I know you would. I should've.",
              vi: 'Anh biết là em sẽ kể. Đáng ra anh cũng phải thế.',
              points: 20,
              heard: true,
              reply: [
                { who: 'them', en: "Yeah. You should've.", vi: 'Ừ. Đáng ra phải thế.', mood: 'sad' },
                { who: 'narr', vi: 'Cô tháo tạp dề khỏi cổ Ben, gấp lại, gấp thêm lần nữa.' },
                { who: 'them', en: "Go home. I'm not throwing you out. I've just got a lot of plates.", vi: 'Anh về đi. Em không đuổi đâu. Tại em còn nhiều đĩa quá.', mood: 'sad' },
                { who: 'narr', vi: 'Ben đi trước. Lần đầu bạn thấy anh đi mà không huýt sáo.' },
              ],
            },
            {
              id: 'cafe-date-7-h',
              en: "You told me? I'm so sorry. I must've forgotten.",
              vi: 'Em kể rồi á? Anh xin lỗi. Chắc anh quên mất.',
              points: -5,
              heard: false,
              reply: [{ who: 'them', en: 'No. I would have told you. Would have. If it was me.', vi: 'Không. Em nói là em sẽ kể. Nếu là em.', mood: 'hurt', careful: true }],
              then: {
                id: 'again',
                after: 0,
                q: 'Emma nói lại, chậm hơn. Giờ bạn đáp sao?',
                options: [
                  {
                    id: 'cafe-date-7-h1',
                    en: "You would have. And I didn't.",
                    vi: 'Em thì sẽ kể. Còn anh thì không.',
                    points: 10,
                    reply: [{ who: 'them', en: "No. You didn't. Go home, okay? I've got plates.", vi: 'Ừ. Anh thì không. Anh về đi nhé? Em còn đống đĩa.', mood: 'sad' }],
                  },
                  {
                    id: 'cafe-date-7-h2',
                    en: "Well, now you know. So it's fine, right?",
                    vi: 'Thì giờ em biết rồi. Vậy là ổn, đúng không?',
                    points: -10,
                    sets: ['cafe-out'],
                    rejoin: 'end',
                    reply: [
                      { who: 'other', as: 'shop', en: 'Oh, buddy. No.', vi: 'Ôi, ông bạn. Đừng.' },
                      { who: 'them', en: 'Out. Both of you. And take your milk.', vi: 'Ra ngoài. Cả hai. Mang sữa của ông về luôn.', mood: 'angry' },
                    ],
                  },
                ],
              },
            },
            {
              id: 'cafe-date-7-i',
              en: 'He asked me not to say anything.',
              vi: 'Ben nhờ anh đừng nói.',
              points: -10,
              sets: ['cafe-out'],
              rejoin: 'end',
              reply: [
                { who: 'other', as: 'shop', en: "I did. That one's on me.", vi: 'Đúng thế. Cái đó lỗi tôi.' },
                { who: 'them', en: "Oh, it's on both of you. Did you two have a meeting?", vi: 'Ồ, lỗi cả hai. Hai người họp với nhau rồi à?', mood: 'angry' },
                { who: 'them', en: 'Out. The pair of you. Leave the apron.', vi: 'Ra ngoài. Cả hai. Để cái tạp dề lại.', mood: 'angry' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'cafe-date-8',
      title: 'Hẹn hò lần tám: mười lăm chai',
      scene: 'Năm giờ sáng thứ Hai ở nông trại. Không còn ai mang sữa tới quán, nên phải tự đi lấy.',
      // the way back after date 7: carrying, not talking. The key line (4) turns on fifteen / fifty; heard as fifty, the
      // town eats rice pudding for three days and she laughs for the first time (`fifty`, date 10)
      lines: [
        { who: 'narr', vi: 'Emma không gọi bạn. Bạn tự tới, đứng chờ ở cổng từ lúc trời còn tối.', if: 'cafe-out' },
        { who: 'them', en: "I didn't ask you to come.", vi: 'Em có nhờ anh tới đâu.', if: 'cafe-out', mood: 'serious', outfit: 'work' },
        { who: 'you', en: 'I know. You need somebody to carry it.', vi: 'Anh biết. Nhưng em cần người bê sữa.', if: 'cafe-out' },
        { who: 'narr', vi: 'Tối qua Emma nhắn cho bạn đúng một chữ: "Milk."', unless: 'cafe-out', mood: 'serious' },
        { who: 'them', en: "Get fifteen. I'm paying.", vi: 'Lấy mười lăm chai. Em trả tiền.', mood: 'serious', outfit: 'work' },
        { who: 'them', en: 'You know why I got so mad? I found out too late once before.', vi: 'Anh biết sao em giận thế không? Đã có một lần em biết chuyện quá muộn.', mood: 'wistful' },
        { who: 'them', en: 'I was working in the city. One Friday night Grandma called, and I let it ring.', vi: 'Hồi đó em làm trên thành phố. Một tối thứ Sáu bà gọi, mà em cứ để chuông reo.', mood: 'sad' },
        { who: 'them', en: "She died that weekend. She left a voicemail on that old phone. I've never played it.", vi: 'Cuối tuần đó bà mất. Bà để lại lời nhắn trong cái điện thoại cũ ấy. Em chưa bao giờ dám nghe.', mood: 'cry' },
        { who: 'them', en: "And I went to see Ben. No, I'm not telling you what he said. That's his.", vi: 'Em có qua gặp Ben rồi. Không, em không kể anh ấy nói gì đâu. Chuyện của anh ấy.', mood: 'serious' },
        { who: 'them', en: 'You gave him your word, and you kept it. I hate that I like that.', vi: 'Anh đã hứa với anh ấy, và anh giữ lời. Bực là em lại quý chỗ đó.', if: 'ben-promise', mood: 'pout' },
        { who: 'them', en: "Come on, we open in an hour. And next time, tell me. Even if it's bad.", vi: 'Đi thôi, một tiếng nữa mở quán rồi. Mà lần sau thì kể em nghe. Chuyện dở cũng kể.', mood: 'gentle' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Người ở nông trại chờ bạn báo số chai. Bạn nói gì?',
        options: [
          {
            id: 'cafe-date-8-d',
            en: "Fifteen, please. And I'll carry them.",
            vi: 'Cho mười lăm chai. Để anh bê.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: "Ten for you, five for me. I'm still angry.", vi: 'Anh mười, em năm. Em vẫn đang giận đấy.', mood: 'pout' }],
          },
          {
            id: 'cafe-date-8-e',
            en: 'Fifteen? Ben makes it look easy.',
            vi: 'Mười lăm á? Nhìn Ben bê nhẹ tênh mà.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "Ben makes everything look easy. That's the problem with Ben.", vi: 'Chuyện gì Ben cũng làm như nhẹ lắm. Ben dở ở chỗ đó.', mood: 'wistful' }],
          },
          {
            id: 'cafe-date-8-f',
            en: "Fifty, please. Wow, that's a lot of milk.",
            vi: 'Cho năm mươi chai. Trời, nhiều sữa thế.',
            points: -5,
            heard: false,
            sets: ['fifty'],
            reply: [
              { who: 'them', en: 'Fifteen. Not fifty. Fifteen.', vi: 'Mười lăm. Không phải năm mươi. Mười lăm.', mood: 'surprised', careful: true },
              { who: 'narr', vi: 'Muộn rồi. Năm mươi chai sữa đã xếp thành hàng trước mặt hai người.' },
              { who: 'them', en: 'What am I gonna do with fifty? Open a swimming pool?', vi: 'Năm mươi chai em biết làm gì? Mở hồ bơi à?', mood: 'laugh' },
              { who: 'narr', vi: 'Từ tối thứ Sáu tới giờ Emma mới cười. Ba ngày sau đó, cả thị trấn ăn bánh gạo sữa.' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'crate',
          after: 9,
          q: 'Emma ngồi trên thùng sữa, xoa hai bàn tay lạnh cóng. Bạn làm gì?',
          options: [
            {
              id: 'cafe-date-8-g',
              en: "When you're ready, I'll listen to it with you.",
              vi: 'Khi nào em sẵn sàng, anh sẽ nghe cùng em.',
              points: 20,
              reply: [{ who: 'them', en: "I don't know when that'll be. But okay. With you.", vi: 'Em không biết là bao giờ. Nhưng vâng. Cùng với anh.', mood: 'moved' }],
            },
            {
              id: 'cafe-date-8-h',
              en: 'So what did Ben say?',
              vi: 'Thế Ben nói gì?',
              points: -10,
              reply: [{ who: 'them', en: "Did you hear me? It's his.", vi: 'Anh có nghe em nói không? Chuyện của anh ấy mà.', mood: 'angry' }],
            },
            {
              id: 'cafe-date-8-i',
              act: 'quiet',
              vi: 'Không nói gì, bê tiếp mấy thùng sữa.',
              points: 10,
              reply: [{ who: 'narr', vi: 'Emma nhìn bạn đi đi về về. Rồi cô đứng dậy, bê đầu bên kia.', mood: 'gentle' }],
            },
          ],
        },
      ],
    },
    {
      id: 'cafe-date-9',
      title: 'Hẹn hò lần chín: lời nhắn của bà',
      scene: 'Cuối cầu câu, chỗ Emma từng kéo lên chiếc ủng. Chiếc điện thoại cũ nằm trong tay cô, hết pin. Bạn đã gọi cho người duy nhất còn bán loại dây sạc này.',
      // the key line (4) turns on can't / can: heard as "can", two kind men decide for her again and leave her alone with
      // it; walking on (f2) is `not-played`, and date 10 opens with it
      lines: [
        { who: 'them', en: "I was finally gonna play it. And the charger's dead again.", vi: 'Cuối cùng em cũng định mở lên nghe. Mà dây sạc lại hỏng nữa.', if: 'phone-ben', mood: 'sad', outfit: 'everyday' },
        { who: 'them', en: "I was finally gonna play it. And now it's dead.", vi: 'Cuối cùng em cũng định mở lên nghe. Mà giờ nó hết pin.', unless: 'phone-ben', mood: 'sad', outfit: 'everyday' },
        { who: 'other', as: 'shop', en: "Wrong one, wrong one... this one. So, how's the milk?", vi: 'Không phải sợi này, cũng không phải... sợi này. Thế, chuyện sữa sao rồi?' },
        { who: 'them', en: 'Heavy.', vi: 'Nặng lắm.', mood: 'gentle' },
        { who: 'them', en: "I can't listen to it on my own.", vi: 'Em không nghe một mình được.', mood: 'serious' },
        { who: 'narr', vi: 'Tiếng một bà cụ cười khẽ. Emma áp điện thoại vào tai, rồi nhắc lại từng câu cho bạn.' },
        { who: 'them', en: 'She says, "No rush, honey. I know you\'re busy."', vi: 'Bà bảo: "Không vội đâu con. Bà biết con bận mà."', mood: 'cry' },
        { who: 'them', en: '"I closed early. I\'m going for a walk. The cafe can wait an hour."', vi: '"Hôm nay bà đóng quán sớm. Bà đi dạo đây. Quán chờ một tiếng cũng được."', mood: 'moved' },
        { who: 'them', en: '"It always does. I just called to say I\'m proud of you."', vi: '"Lúc nào nó cũng chờ được. Bà gọi chỉ để nói là bà tự hào về con."', mood: 'moved' },
        { who: 'them', en: "She didn't need anything. She was just saying hi.", vi: 'Bà có cần gì đâu. Bà chỉ gọi hỏi thăm thôi.', mood: 'relieved' },
        { who: 'them', en: 'Do you want to hear it again? I do.', vi: 'Anh muốn nghe lại không? Em thì muốn.', mood: 'gentle' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Màn hình điện thoại sáng lên. Bạn làm gì?',
        options: [
          {
            id: 'cafe-date-9-d',
            en: "Then you won't. Move over.",
            vi: 'Vậy thì không nghe một mình. Em ngồi xích qua đi.',
            points: 20,
            heard: true,
            reply: [
              { who: 'narr', vi: 'Emma ngồi xích qua, nắm chặt tay bạn.', mood: 'moved' },
              { who: 'other', as: 'shop', en: "That's me, then. The shop's open.", vi: 'Thế tôi về nhé. Tiệm đang mở cửa.' },
            ],
          },
          {
            id: 'cafe-date-9-e',
            act: 'touch',
            vi: 'Ngồi xuống cạnh cô, nắm tay cô.',
            points: 15,
            heard: true,
            reply: [
              { who: 'other', as: 'shop', en: "I'm gonna go. I left the kettle on.", vi: 'Tôi về đây. Tôi quên tắt ấm nước.' },
              { who: 'narr', vi: 'Ai cũng biết Ben chẳng quên gì cả. Emma vẫy tay chào anh.', mood: 'gentle' },
            ],
          },
          {
            id: 'cafe-date-9-f',
            en: "Of course. Take all the time you need. We'll be at the shop.",
            vi: 'Tất nhiên rồi. Em cứ thong thả. Tụi anh chờ ở tiệm.',
            points: -5,
            heard: false,
            reply: [
              { who: 'other', as: 'shop', en: "Yeah. Let's give her a minute.", vi: 'Ừ. Để cô ấy yên một lát.' },
              { who: 'narr', vi: 'Emma gật đầu, không nói gì. Bạn và Ben đi được nửa cây cầu. Sau lưng vẫn im lặng.', mood: 'sad' },
            ],
            then: {
              id: 'bridge',
              after: 1,
              q: 'Bạn ngoái lại. Emma vẫn chưa bấm nút. Bạn làm gì?',
              options: [
                {
                  id: 'cafe-date-9-f1',
                  act: 'stay',
                  vi: 'Quay lại, ngồi xuống cạnh cô.',
                  points: 10,
                  reply: [{ who: 'them', en: "I can't do it on my own. That's what I said.", vi: 'Em không làm một mình được. Em nói thế mà.', mood: 'cry', careful: true }],
                },
                {
                  id: 'cafe-date-9-f2',
                  act: 'leave',
                  vi: 'Đi tiếp, để cô được yên.',
                  points: -10,
                  sets: ['not-played'],
                  rejoin: 'end',
                  reply: [{ who: 'narr', vi: 'Bạn và Ben ngồi ở tiệm tới tối. Hai ly trà nguội ngắt. Emma không tới.' }],
                },
              ],
            },
          },
        ],
      },
      choices: [
        {
          id: 'after',
          after: 9,
          q: 'Emma vừa khóc vừa cười. Bạn nói gì?',
          options: [
            {
              id: 'cafe-date-9-a',
              en: 'She sounds happy. She knew you loved her.',
              vi: 'Giọng bà vui mà. Bà biết em thương bà.',
              points: 20,
              reply: [{ who: 'them', en: "She did, didn't she? You can hear it.", vi: 'Bà biết, đúng không anh? Nghe là thấy mà.', mood: 'moved' }],
            },
            {
              id: 'cafe-date-9-b',
              en: "Come here. We've got all day.",
              vi: 'Lại đây em. Mình có cả ngày mà.',
              points: 15,
              reply: [{ who: 'narr', vi: 'Emma tựa vào bạn. Mặt trời lên cao dần, và lần đầu tiên cô không xem giờ.', mood: 'gentle' }],
            },
            {
              id: 'cafe-date-9-c',
              en: 'See? You were worried about nothing.',
              vi: 'Thấy chưa? Em lo hão bao lâu nay.',
              points: 0,
              reply: [{ who: 'them', en: "It wasn't nothing. It was her.", vi: 'Không phải lo hão. Đó là bà em mà.', mood: 'sad' }],
            },
          ],
        },
      ],
    },
    {
      id: 'cafe-date-10',
      title: 'Hẹn hò lần mười: chiều Chủ nhật quán nghỉ',
      scene: 'Chiều Chủ nhật. Trên cửa kính có tấm bảng mới: "Chiều Chủ nhật quán nghỉ". Trên bàn cạnh cửa sổ có đúng hai phần ăn.',
      // `not-played` (date 9): they play the message first, the same words; then the scene goes the one way it can
      lines: [
        { who: 'them', en: "I sat there for an hour. I didn't want a minute. I wanted you.", vi: 'Em ngồi đó cả tiếng. Em đâu cần một lát yên tĩnh. Em cần anh.', if: 'not-played', mood: 'hurt' },
        { who: 'narr', vi: 'Chiếc điện thoại cũ nằm giữa bàn. Bạn kéo ghế sang ngồi cạnh Emma. Lần này cô bấm nút, rồi nhắc lại từng câu của bà.', if: 'not-played' },
        { who: 'them', en: '"I closed early. I\'m going for a walk. The cafe can wait an hour."', vi: '"Hôm nay bà đóng quán sớm. Bà đi dạo đây. Quán chờ một tiếng cũng được."', if: 'not-played', mood: 'moved' },
        { who: 'them', en: '"It always does. I just called to say I\'m proud of you."', vi: '"Lúc nào nó cũng chờ được. Bà gọi chỉ để nói là bà tự hào về con."', if: 'not-played', mood: 'cry' },
        { who: 'them', en: 'An hour, Grandma? I can do better. Sunday afternoons are ours now.', vi: 'Một tiếng thôi hả bà? Con làm hơn được. Từ giờ chiều Chủ nhật là của tụi mình.', if: 'not-played', mood: 'proud' },
        { who: 'them', en: 'Come in, quick, before somebody sees the light.', vi: 'Vào nhanh đi anh, kẻo có người thấy đèn sáng.', unless: 'not-played', mood: 'tease' },
        { who: 'you', en: "You're closed? On a Sunday? Is everything okay?", vi: 'Em đóng cửa á? Chủ nhật á? Có chuyện gì không?', unless: 'not-played' },
        { who: 'them', en: "It's better than okay. Sunday afternoons are ours now.", vi: 'Hơn cả ổn ấy chứ. Từ giờ chiều Chủ nhật là của tụi mình.', unless: 'not-played', mood: 'proud' },
        { who: 'other', as: 'shop', en: 'Emma? Are you open? I just need one muffin!', vi: 'Emma ơi? Quán mở không? Tôi chỉ cần một cái bánh nướng thôi!' },
        { who: 'narr', vi: 'Ben áp mũi vào cửa kính. Emma mở hé cửa, đưa cho anh một cái bánh.' },
        { who: 'other', as: 'shop', en: 'Milk comes at seven now. I sleep in. It\'s great.', vi: 'Giờ bảy giờ sữa mới tới nhé. Tôi được ngủ nướng. Sướng lắm.', unless: 'fifty' },
        { who: 'other', as: 'shop', en: 'Milk comes at seven now. Fifteen bottles. I heard about the fifty.', vi: 'Giờ bảy giờ sữa mới tới nhé. Mười lăm chai. Tôi nghe vụ năm mươi chai rồi.', if: 'fifty' },
        { who: 'them', en: "Bye, Ben. I'm having dinner with somebody.", vi: 'Chào Ben nhé. Tôi đang ăn tối với một người.', mood: 'laugh' },
        { who: 'them', en: 'I love you. I was always too busy to say it.', vi: 'Em yêu anh. Trước giờ em cứ bận quá, chẳng kịp nói.', mood: 'love' },
        { who: 'them', en: "Now eat. It's hot, and nobody's calling me away.", vi: 'Giờ thì ăn đi. Đồ ăn còn nóng, mà chẳng ai gọi em đi đâu cả.', mood: 'happy' },
      ],
      choice: {
        after: 13,
        q: 'Lần đầu tiên, Emma nói "em yêu anh". Bạn trả lời sao?',
        options: [
          {
            id: 'cafe-date-10-a',
            en: 'I love you too. Take all the time you want.',
            vi: 'Anh cũng yêu em. Em cứ thong thả.',
            points: 20,
            reply: [{ who: 'them', en: "I'm going to. That's the whole idea.", vi: 'Em sẽ thong thả. Mục đích là thế mà.', mood: 'moved' }],
          },
          {
            id: 'cafe-date-10-b',
            en: 'The cafe can wait an hour. And I can wait for you.',
            vi: 'Quán chờ một tiếng cũng được. Còn anh thì chờ em được.',
            points: 20,
            reply: [{ who: 'them', en: "Hey! Don't make me cry into my pasta.", vi: 'Này! Đừng làm em khóc vào đĩa mì chứ.', mood: 'moved' }],
          },
          {
            id: 'cafe-date-10-c',
            en: 'Can you say that again? I want to be sure.',
            vi: 'Em nói lại được không? Anh muốn nghe cho chắc.',
            points: 15,
            reply: [{ who: 'them', en: 'I love you. There. No extra charge.', vi: 'Em yêu anh. Đấy. Không tính thêm tiền.', mood: 'laugh' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'cafe-proposal',
    title: 'Chiếc bánh chanh hơi xẹp',
    scene: 'Quán đóng cửa, bạn mượn bếp của Emma một tối, trên bàn là chiếc bánh chanh hơi xẹp.',
    lines: [
      { who: 'them', en: 'You made a lemon cake? For me?', vi: 'Anh làm bánh chanh à? Cho em á?' },
      { who: 'you', en: "I tried. It's a little flat. Okay, very flat.", vi: 'Anh thử thôi. Hơi xẹp. À, xẹp lắm.' },
      { who: 'them', en: "It's perfect. Wait, what's that on top?", vi: 'Hoàn hảo mà. Khoan, cái gì trên mặt bánh thế?' },
      { who: 'narr', vi: 'Giữa lớp kem chanh là một chiếc nhẫn nhỏ.' },
      { who: 'you', en: 'Emma, you make every morning better. Will you marry me?', vi: 'Emma, có em mà sáng nào cũng vui hơn. Em lấy anh nhé?' },
      { who: 'them', en: 'Oh my gosh. {name}... yes! Yes, yes, yes!', vi: 'Trời ơi. {name}... có! Em đồng ý, đồng ý!', cg: 'emma-cg-lemon-cake-ring' },
      { who: 'them', en: "But next time, use more butter. That's Grandma's rule.", vi: 'Nhưng lần sau cho thêm bơ nhé. Luật của bà em đấy.' },
      { who: 'you', en: 'More butter. Got it. Anything else?', vi: 'Thêm bơ. Nhớ rồi. Còn gì nữa không?' },
      { who: 'them', en: 'Just one thing. Never stop coming in for coffee.', vi: 'Một điều thôi. Đừng bao giờ thôi ghé quán uống cà phê.' },
    ],
  },
  vows: {
    id: 'cafe-vows',
    title: 'Lời thề ở quảng trường',
    scene: 'Quảng trường giăng đèn, Leo đứng làm chủ hôn, cả thị trấn ngồi kín ghế. Sau lời thề: chiếu ảnh cưới — quán, bánh chanh, chợ phiên và cầu câu.',
    // wedding-day cinema: café / lemon / apron language (features/town/cg/CgCinema)
    cinema: [
      'emma-cg-wed-apron',
      'emma-cg-wed-ribbon',
      'emma-cg-wed-counter',
      'emma-cg-wed-aisle',
      'emma-cg-wedding',
      'emma-cg-wed-leo',
      'emma-cg-wed-rings',
      'emma-cg-wed-kiss',
      'emma-cg-wed-confetti',
      'emma-cg-wed-bouquet',
      'emma-cg-wed-toast',
      'emma-cg-wed-cake',
      'emma-cg-wed-dance',
      'emma-cg-wed-steam',
      'emma-cg-wed-market',
      'emma-cg-wed-fountain',
      'emma-cg-wed-pier',
      'emma-cg-wed-lanterns',
      'emma-cg-wed-sunset',
      'emma-cg-wed-home',
    ],
    lines: [
      { who: 'them', en: '{name}, the first day you came in, you ordered an iced latte.', vi: '{name}, ngày đầu anh đến quán, anh gọi một ly latte đá.', mood: 'gentle', pose: 'front', outfit: 'wedding' },
      { who: 'them', en: "I'm sick of lattes, but never of you. I promise to love you, always.", vi: 'Em ngán latte lắm rồi, nhưng chẳng bao giờ ngán anh. Em hứa sẽ yêu anh, mãi mãi.', mood: 'moved', cg: 'emma-cg-wedding' },
      { who: 'you', en: 'Emma, I promise to try every new recipe and love you every day.', vi: 'Emma, anh hứa sẽ nếm mọi món mới của em, và yêu em mỗi ngày.' },
      { who: 'narr', vi: 'Leo tuyên bố hai người là vợ chồng, Ben huýt sáo to nhất.' },
      { who: 'them', en: 'Now everyone, cake! Lemon, of course.', vi: 'Giờ thì mời cả nhà ăn bánh! Bánh chanh, tất nhiên rồi.' },
    ],
  },
  daily: [
    {
      id: 'cafe-daily-1',
      title: 'Ly nước buổi sáng',
      scene: 'Sáng sớm, Emma đặt một cái cốc bốc khói lên bàn.',
      lines: [
        { who: 'them', en: 'Morning, sleepyhead. I made you something.', vi: 'Chào buổi sáng, anh ngủ nướng. Em pha cho anh cái này.' },
        { who: 'you', en: "Hot water with honey? Where's my coffee?", vi: 'Nước nóng pha mật ong á? Cà phê của anh đâu?' },
        { who: 'them', en: 'Trust me. Kim says it\'s better for you.', vi: 'Tin em đi. Kim bảo uống thế tốt hơn.' },
      ],
    },
    {
      id: 'cafe-daily-2',
      title: 'Tối thứ Sáu ở quán',
      scene: 'Tối thứ Sáu, quán đông khách, bạn đeo tạp dề chạy bàn giúp vợ.',
      lines: [
        { who: 'them', en: "It's busy tonight. Can you take table four?", vi: 'Tối nay đông quá. Anh lo bàn số bốn giúp em nhé?' },
        { who: 'you', en: "Sure. Please tell me it's not Ben's steak again.", vi: 'Được. Làm ơn nói đó không phải đĩa bít tết của Ben nữa đi.' },
        { who: 'them', en: "Ha! It is Ben's steak. Don't give it to anyone else.", vi: 'Ha! Đúng là bít tết của Ben đấy. Đừng mang nhầm cho ai nhé.' },
      ],
    },
    {
      id: 'cafe-daily-3',
      title: 'Cuốn tiểu thuyết',
      scene: 'Buổi tối, Emma ngủ quên trên ghế sofa, cuốn tiểu thuyết úp trên ngực.',
      lines: [
        { who: 'you', en: 'You fell asleep reading again.', vi: 'Em lại ngủ quên lúc đọc sách rồi.' },
        { who: 'them', en: 'I was just resting my eyes. What chapter was I on?', vi: 'Em chỉ nhắm mắt nghỉ chút thôi. Em đọc đến chương mấy rồi nhỉ?' },
        { who: 'you', en: 'Chapter two. Same as last week.', vi: 'Chương hai. Y như tuần trước.' },
      ],
    },
    {
      id: 'cafe-daily-4',
      title: 'Thêm một chậu cây',
      scene: 'Emma bê về một chậu cây xanh to gần bằng người.',
      lines: [
        { who: 'them', en: 'I bought another plant for the café!', vi: 'Em mua thêm một chậu cây cho quán này!' },
        { who: 'you', en: "That's the fifth one this month.", vi: 'Chậu thứ năm trong tháng này rồi đấy.' },
        { who: 'them', en: 'They make me happy. Like you.', vi: 'Có cây em thấy vui. Giống như có anh.' },
        { who: 'you', en: 'Good. But I need less water.', vi: 'Tốt. Nhưng anh thì không cần tưới nhiều thế đâu.' },
      ],
    },
    {
      id: 'cafe-daily-5',
      title: 'Lại hết sữa',
      scene: 'Emma mở tủ lạnh của quán, rồi thở dài.',
      lines: [
        { who: 'them', en: "We're out of milk. Again.", vi: 'Hết sữa rồi. Lại nữa.' },
        { who: 'you', en: "I'll call Ben. Should I tell him to start the van early?", vi: 'Để anh gọi Ben. Có cần dặn anh ấy nổ máy xe sớm không?' },
        { who: 'them', en: 'Yes. Tell him the whole town is counting on him.', vi: 'Có. Bảo anh ấy là cả thị trấn đang trông vào anh ấy đấy.' },
      ],
    },
    {
      id: 'cafe-daily-6',
      title: 'Hôm nay anh nấu',
      scene: 'Emma về nhà sau một ngày dài, đá đôi giày sang một bên.',
      lines: [
        { who: 'them', en: 'My feet hurt. A hundred customers today.', vi: 'Em đau chân quá. Hôm nay cả trăm khách.' },
        { who: 'you', en: "Sit down. I'm making dinner tonight.", vi: 'Ngồi xuống đi. Tối nay anh nấu.' },
        { who: 'them', en: 'You? Cooking? Should I call Kim now?', vi: 'Anh á? Nấu ăn á? Em có nên gọi sẵn cho Kim không?' },
        { who: 'you', en: "Very funny. It's mushroom pasta. Your favorite.", vi: 'Buồn cười ghê. Mì Ý sốt nấm đấy. Món em thích nhất.' },
      ],
    },
    {
      id: 'cafe-daily-7',
      title: 'Thủ phạm ăn vụng',
      scene: 'Emma cầm cái vỏ sô-cô-la rỗng, nheo mắt nhìn bạn.',
      lines: [
        { who: 'them', en: 'Someone ate my chocolate.', vi: 'Có người ăn mất sô-cô-la của em.' },
        { who: 'you', en: "Wasn't me. Probably a mouse.", vi: 'Không phải anh. Chắc là chuột.' },
        { who: 'them', en: 'A mouse with chocolate on his face?', vi: 'Chuột mà dính sô-cô-la trên mặt à?' },
      ],
    },
    {
      id: 'cafe-daily-8',
      title: 'Cuốn sổ của bà',
      scene: 'Quán đã đóng cửa, Emma lật cuốn sổ công thức cũ dưới ánh đèn bếp.',
      lines: [
        { who: 'them', en: "Grandma's book should stay in the family.", vi: 'Cuốn sổ của bà phải được giữ trong gia đình.' },
        { who: 'you', en: 'It will. Our family.', vi: 'Sẽ được giữ mà. Trong gia đình mình.' },
        { who: 'them', en: 'Our family. I like the sound of that.', vi: 'Gia đình mình. Em thích nghe câu đó.' },
        { who: 'them', en: "Now come on. Let's go home.", vi: 'Thôi nào. Mình về nhà thôi.' },
      ],
    },
  ],
};
