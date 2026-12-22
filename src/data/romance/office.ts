// office · Sarah: courtship, wedding and married life (contract: core/town/romanceTypes.ts Suitor).
// Builds on her arc (data/stories/office.ts): "only five minutes", the projector that said no signal and Max's "turn
// it off and on again", the coffee she owed, the team-leader interview after eight years, her dozens of notebooks, the
// Friday deadline, spicy noodles at the desk, the plant on her new desk upstairs. After her yes she says "em" and he
// says "anh".
// Dates 4-10 (drama, 2026-12-22, written by a model; docs/drafts/dates-drama-office.md): the yellow notebook is "Mr. Duck Is
// Busy", a children's book begun eight years ago with no ending, and she shows it to the learner alone. It reaches Daniel
// (misheard and lent: `duck-lent`; else forgotten on a bench), who kindly reads it to his class: date 5, the first low
// point, "Noted." (`office-bad-5` when the second chance is thrown away too). Date 6 a date run like a meeting, Daniel's
// apology and his Tuesdays (`tuesday`); date 7 she hands him the notebook again, to open. Date 8 it is her turn: dinner moved nine times;
// "it's me or the phone" (`office-bad-8`) ends the evening. Date 9, her dad's farm (he is only told
// about, never heard): the page of debts. Date 10: the ending, read aloud because she asks, and "I love you. It's not on
// any list". Daniel's old letters, his unread novel, the job she turned down in Westbay and the minutes of
// data/gold/office.ts are not mentioned.
import type { Suitor } from '../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'office',
  courtedBy: 'male',
  confess: {
    id: 'office-confess',
    title: 'Chỉ cần một phút',
    scene: 'Cuối giờ chiều, văn phòng đã vắng, Sarah vẫn cắm cúi bên chồng giấy.',
    lines: [
      { who: 'them', en: "Hey! Sorry, I've only got five minutes.", vi: 'Này! Xin lỗi, tôi chỉ có năm phút thôi.' },
      { who: 'you', en: "That's fine. I only need one.", vi: 'Không sao. Tôi chỉ cần một phút.' },
      { who: 'you', en: 'These are for you. I like you, Sarah. I really do.', vi: 'Hoa này tặng bạn. Tôi thích bạn, Sarah. Thích thật lòng.' },
      { who: 'narr', vi: 'Sarah đặt chồng giấy xuống. Lần đầu tiên, cô không nhìn đồng hồ.', cg: 'sarah-cg-one-minute' },
      { who: 'them', en: "Wow. Okay. This wasn't in my calendar.", vi: 'Trời. Được rồi. Chuyện này không có trong lịch của em.' },
      { who: 'them', en: "But I'm really glad you said it. I like you too.", vi: 'Nhưng em mừng lắm vì anh nói ra. Em cũng thích anh.' },
      { who: 'you', en: 'So, dinner? When you have more than five minutes?', vi: 'Vậy đi ăn tối nhé? Khi nào em rảnh hơn năm phút?' },
      { who: 'them', en: "For you, I'll make a whole evening. I'm writing it down now.", vi: 'Với anh, em sẽ dành nguyên một buổi tối. Em ghi vào sổ ngay đây.' },
    ],
  },
  dates: [
    {
      id: 'office-date-1',
      title: 'Hẹn hò lần đầu: công viên, không điện thoại',
      scene: 'Chiều Chủ nhật ở công viên, bạn bắt Sarah để điện thoại ở nhà.',
      lines: [
        { who: 'them', en: 'I feel weird without my phone. What if work calls?', vi: 'Không có điện thoại em thấy lạ lắm. Lỡ công ty gọi thì sao?' },
        { who: 'you', en: "Then they can wait. It's Sunday, Sarah.", vi: 'Thì để họ chờ. Chủ nhật mà, Sarah.' },
        { who: 'them', en: 'Fine. But I brought a notebook. Just in case.', vi: 'Thôi được. Nhưng em có mang sổ. Phòng khi cần.' },
        { who: 'you', en: 'A work notebook? On a date?', vi: 'Sổ công việc á? Đi hẹn hò mà?' },
        { who: 'them', en: 'Not for work. Look. I draw in it. Ducks, mostly.', vi: 'Không phải công việc. Nhìn này. Em vẽ trong đó. Chủ yếu là vịt.' },
        { who: 'narr', vi: 'Trang nào cũng kín những chú vịt nhỏ, con nào cũng thắt cà vạt.', cg: 'sarah-cg-duck-notebook' },
        { who: 'you', en: 'These are really good. Why ducks?', vi: 'Vẽ đẹp thật. Sao lại là vịt?' },
        { who: 'them', en: "They look calm, but they're busy under the water. Like me.", vi: 'Trông chúng bình thản, nhưng dưới nước thì đạp chân liên tục. Giống em.' },
      ],
    },
    {
      id: 'office-date-2',
      title: 'Hẹn hò lần hai: thi câu cá',
      scene: 'Sáng sớm ở cầu câu bên hồ, Sarah mang theo hẳn một cuốn sổ ghi kế hoạch câu cá.',
      lines: [
        { who: 'them', en: 'I read three articles about fishing last night.', vi: 'Tối qua em đọc ba bài báo về câu cá đấy.' },
        { who: 'you', en: 'Of course you did. Any tips?', vi: 'Biết ngay mà. Có mẹo gì không?' },
        { who: 'them', en: 'Be patient. Which is, um, not my best skill.', vi: 'Kiên nhẫn. Mà cái đó, ờ, không phải thế mạnh của em.' },
        { who: 'narr', vi: 'Hai mươi phút trôi qua. Cần của bạn giật mạnh, còn cần của Sarah vẫn im lìm.' },
        { who: 'them', en: "You got one? Already? That's not fair!", vi: 'Anh câu được rồi á? Nhanh thế? Không công bằng!' },
        { who: 'narr', vi: 'Mười phút sau, Sarah kéo lên một con cá nhỏ xíu, chưa bằng bàn tay.' },
        { who: 'them', en: "Look! It's tiny, but it's mine!", vi: 'Nhìn này! Bé tí, nhưng là của em!', cg: 'sarah-cg-tiny-fish' },
        { who: 'you', en: 'Should we put it back?', vi: 'Mình thả nó về nhé?' },
        { who: 'them', en: 'Yes. Go on, little guy. Back to work.', vi: 'Ừ. Đi đi, bé con. Quay về làm việc đi.' },
      ],
      choice: {
        after: 4,
        q: 'Sarah đang tức anh ách. Bạn nói gì?',
        options: [
          {
            id: 'office-date-2-a',
            en: 'Slow down. Breathe. The fish can hear you thinking.',
            vi: 'Chậm lại. Thở đi. Cá nghe thấy em suy nghĩ đấy.',
            points: 20,
            reply: [{ who: 'them', en: "Okay. Slow. I'm good at slow now. Sort of.", vi: 'Rồi. Chậm lại. Giờ em chậm được rồi. Kiểu thế.' }],
          },
          {
            id: 'office-date-2-b',
            en: "Here, take my rod. Let's say it's your fish.",
            vi: 'Đây, cầm cần của anh. Coi như cá của em.',
            points: 15,
            reply: [{ who: 'them', en: "No way. I'm catching my own. Watch me.", vi: 'Không đời nào. Em tự câu con của em. Xem đây.' }],
          },
          {
            id: 'office-date-2-c',
            en: "Maybe fishing just isn't your thing.",
            vi: 'Chắc câu cá không hợp với em rồi.',
            points: -5,
            reply: [{ who: 'them', en: 'Excuse me? Give me ten more minutes.', vi: 'Gì cơ? Cho em thêm mười phút.' }],
          },
        ],
      },
    },
    {
      id: 'office-date-3',
      title: 'Hẹn hò lần ba: hái dâu ngoài đồng',
      scene: 'Cuối tuần, hai người ra cánh đồng phía bắc thị trấn hái dâu.',
      lines: [
        { who: 'you', en: "You're really fast at this. Have you done it before?", vi: 'Em hái nhanh thật. Em làm việc này rồi à?' },
        { who: 'them', en: "I grew up on a farm. Didn't I tell you?", vi: 'Em lớn lên ở trang trại mà. Em chưa kể à?' },
        { who: 'you', en: 'No! I thought you were born in an office.', vi: 'Chưa! Anh tưởng em sinh ra ở văn phòng luôn.' },
        { who: 'them', en: 'Ha. My dad woke me up at five to feed the chickens.', vi: 'Ha. Bố em gọi em dậy lúc năm giờ để cho gà ăn.' },
        { who: 'them', en: "That's why I'm never late. And never relaxed.", vi: 'Thế nên em chẳng bao giờ đi muộn. Và cũng chẳng bao giờ thư thả.' },
        { who: 'you', en: 'Well, you look relaxed right now.', vi: 'Nhưng giờ trông em thư thả lắm.' },
        { who: 'them', en: "I am. Maybe it's the strawberries. Or maybe it's you.", vi: 'Đúng thế. Chắc tại dâu. Hoặc tại anh.', cg: 'sarah-cg-strawberries' },
        { who: 'narr', vi: 'Sarah đút cho bạn một quả dâu, rồi bật cười.' },
      ],
    },
  ],
  // Dates 4-10 (Suitor.moreDates, docs/town.md §15): the outline is at the top of this file.
  moreDates: [
    {
      id: 'office-date-4',
      title: 'Hẹn hò lần bốn: cuốn sổ màu vàng',
      scene: 'Hơn sáu giờ tối, văn phòng đã về hết. Bữa trưa thứ Năm của hai người vừa mới bắt đầu, trên bàn làm việc của Sarah.',
      // the key line (7) turns on didn't / did; heard as a yes, the notebook goes to Daniel (`duck-lent`) and she never
      // knows it was misheard until date 5; heard right, it is left on a bench, and Daniel finds it
      lines: [
        { who: 'them', en: "Okay. Lunch. I know it's dark outside. It still counts.", vi: 'Rồi. Ăn trưa thôi. Em biết ngoài trời tối rồi. Vẫn tính là bữa trưa nhé.', mood: 'flustered', outfit: 'work' },
        { who: 'them', en: "You know what's funny? I've never once finished a list.", vi: 'Buồn cười lắm nhé. Em chưa bao giờ làm hết một danh sách nào.', mood: 'wistful' },
        { who: 'narr', vi: 'Sarah với lấy cái nĩa. Từ dưới chồng sổ xanh sổ đỏ, một cuốn sổ mỏng màu vàng rơi ra. Cô chụp lấy, nhét ngay vào ngăn kéo.' },
        { who: 'them', en: "Okay. Fine. It's a kids' book. 'Mr. Duck Is Busy.' There's no ending, though.", vi: 'Thôi được rồi. Đấy là sách thiếu nhi. "Ông Vịt Bận Rộn". Mà nó chưa có đoạn kết.', mood: 'flustered' },
        { who: 'them', en: "I started it eight years ago. You're the first person who's seen it.", vi: 'Em bắt đầu viết từ tám năm trước. Anh là người đầu tiên được xem đấy.', mood: 'nervous' },
        { who: 'them', en: "Oh no. That's head office. Here, take it home. Read it.", vi: 'Thôi chết. Trụ sở chính gọi. Đây, anh cầm về mà đọc.', mood: 'worried' },
        { who: 'you', en: "Can I show it to Daniel? He's a teacher. He'd love it.", vi: 'Anh cho thầy Daniel xem được không? Thầy ấy là giáo viên. Thầy ấy sẽ thích lắm.' },
        { who: 'them', en: "I'd rather you didn't.", vi: 'Em mong là anh đừng.', mood: 'nervous' },
        { who: 'narr', vi: 'Tối đó, trước giờ vào lớp, bạn đặt cuốn sổ màu vàng lên bàn thầy Daniel. Thầy mở ngay trang đầu, và mỉm cười.', if: 'duck-lent' },
        { who: 'narr', vi: 'Tối đó bạn ngồi đọc ở trạm xe, cười một mình. Xe tới, bạn vội chạy lên. Về tới nhà bạn mới nhớ: cuốn sổ còn nằm trên ghế đá.', unless: 'duck-lent' },
      ],
      choice: {
        after: 2,
        q: 'Màu xanh là công việc, màu đỏ là hoảng loạn. Còn màu vàng? Bạn nói gì?',
        options: [
          {
            id: 'office-date-4-a',
            en: "Blue for work, red for panic. What's yellow for?",
            vi: 'Xanh là công việc, đỏ là hoảng. Thế vàng là gì?',
            points: 15,
            reply: [{ who: 'them', en: 'Yellow is for later. Eat your sandwich.', vi: 'Vàng là để sau này. Anh ăn bánh đi.', mood: 'flustered' }],
          },
          {
            id: 'office-date-4-b',
            en: 'Let me see that. Is it about me?',
            vi: 'Đưa anh xem nào. Viết về anh à?',
            points: 0,
            reply: [{ who: 'them', en: "No! And it's locked. The drawer, I mean. It's locked now.", vi: 'Không! Mà khóa rồi. Ý em là cái ngăn kéo. Giờ khóa rồi.', mood: 'pout' }],
          },
          {
            id: 'office-date-4-c',
            en: "I like that one. It's got a duck on it.",
            vi: 'Anh thích cuốn đó. Bìa có con vịt.',
            points: 20,
            reply: [{ who: 'them', en: 'You saw the duck. Of course you saw the duck.', vi: 'Anh thấy con vịt rồi. Tất nhiên là anh phải thấy con vịt.', mood: 'love' }],
          },
        ],
      },
      choices: [
        {
          id: 'daniel',
          after: 7,
          hear: [7],
          q: 'Điện thoại vẫn reo. Sarah vừa trả lời vừa với tay nhấc máy. Bạn nói gì?',
          options: [
            {
              id: 'office-date-4-d',
              en: "I won't. It's safe with me.",
              vi: 'Anh không đưa đâu. Nó ở chỗ anh là yên tâm.',
              points: 15,
              heard: true,
              reply: [{ who: 'them', en: 'Thank you. Hello? Yes, this is Sarah.', vi: 'Cảm ơn anh. A lô? Vâng, Sarah đây ạ.', mood: 'gentle' }],
            },
            {
              id: 'office-date-4-e',
              en: "Great. I'll take it over tonight.",
              vi: 'Hay quá. Tối nay anh mang qua luôn.',
              points: -5,
              heard: false,
              sets: ['duck-lent'],
              reply: [
                { who: 'narr', vi: 'Sarah đã quay lưng, điện thoại áp vào tai. Cô không nghe thấy bạn.' },
                { who: 'them', en: "Hello? Yes, I'm still here. Of course I'm still here.", vi: 'A lô? Vâng, tôi vẫn ở đây. Tất nhiên là tôi vẫn ở đây.', mood: 'neutral' },
              ],
            },
            {
              id: 'office-date-4-f',
              en: "Why not? He's really nice!",
              vi: 'Sao lại không? Thầy ấy tốt lắm mà!',
              points: 0,
              heard: true,
              reply: [{ who: 'them', en: "Because it isn't finished. Please. Hello? Yes, this is Sarah.", vi: 'Vì nó chưa xong. Em xin anh đấy. A lô? Vâng, Sarah đây.', mood: 'serious' }],
            },
          ],
        },
      ],
    },
    {
      id: 'office-date-5',
      title: 'Hẹn hò lần năm: lớp học ngoài hồ',
      scene: 'Bên hồ, sáu giờ kém hai mươi chiều. Hiếm lắm Sarah mới tan làm trước sáu giờ.',
      // the first low point; the key line (10) turns on could've told / could tell. The way the second chance is thrown away
      // (`office-bad-5`) stops the scene early; date 6 opens differently for it, and Daniel is the one who gets her to the table
      lines: [
        { who: 'narr', vi: 'Sarah đi chân trần trên cỏ, giày cầm tay. Lớp của thầy Daniel ngồi quanh bờ hồ, đang cười.', outfit: 'work', mood: 'happy' },
        { who: 'other', as: 'school', en: 'Sarah! What luck. We were just talking about you.', vi: 'Sarah! May quá. Chúng tôi vừa nhắc tới cô.' },
        { who: 'them', en: 'About me? What did I do?', vi: 'Về tôi á? Tôi làm gì cơ?', mood: 'laugh' },
        { who: 'other', as: 'school', en: "Mr. Duck! I do hope you don't mind. I read them the first three pages.", vi: 'Ông Vịt ấy! Mong là cô không phiền. Tôi đọc cho cả lớp nghe ba trang đầu.' },
        { who: 'other', as: 'school', en: 'Your young man was kind enough to lend it to me.', vi: 'Bạn trai cô tốt bụng cho tôi mượn đấy.', if: 'duck-lent' },
        { who: 'other', as: 'school', en: 'It was on the bench by the bus stop. I only opened it to find a name.', vi: 'Nó nằm trên ghế đá ở trạm xe. Tôi chỉ mở ra tìm tên thôi.', unless: 'duck-lent' },
        { who: 'them', en: "How nice. I believe I said I'd rather you didn't.", vi: 'Hay quá. Hình như em có nói là em mong anh đừng.', if: 'duck-lent', mood: 'neutral' },
        { who: 'them', en: 'How nice.', vi: 'Hay quá.', unless: 'duck-lent', mood: 'neutral' },
        { who: 'narr', vi: 'Hôm đó cô đã bảo đừng. Giờ bạn mới hiểu mình nghe nhầm. Cô kéo bạn ra vài bước, giọng nhỏ hơn cả tiếng vịt.', if: 'duck-lent' },
        { who: 'narr', vi: 'Cô kéo bạn ra vài bước. Giọng cô nhỏ hơn cả tiếng vịt.', unless: 'duck-lent' },
        { who: 'them', en: "You could've told me. That's all. You could've told me.", vi: 'Đáng lẽ anh nói với em một tiếng. Thế thôi. Đáng lẽ anh phải nói với em.', mood: 'hurt' },
        { who: 'narr', vi: 'Cô cầm lại cuốn sổ, ngồi xuống xỏ giày, buộc dây hai lần. Sáu giờ kém mười. Cô quay về văn phòng.', mood: 'neutral' },
      ],
      choice: {
        after: 7,
        q: 'Sarah không nhìn bạn. Mười một học viên thì có. Bạn nói gì?',
        options: [
          {
            id: 'office-date-5-d',
            en: "That's my fault, Sarah. Not his.",
            vi: 'Lỗi của anh, Sarah. Không phải của thầy ấy.',
            points: 10,
            reply: [
              { who: 'them', en: 'Yes. I know whose it is.', vi: 'Vâng. Em biết là lỗi của ai.', mood: 'serious' },
              { who: 'other', as: 'school', en: 'Oh. Oh dear. Have I done something?', vi: 'Ồ. Thôi chết. Tôi làm gì sai à?' },
            ],
          },
          {
            id: 'office-date-5-e',
            en: "They loved it, though! Didn't they?",
            vi: 'Nhưng mọi người thích mà! Đúng không?',
            points: -5,
            reply: [
              { who: 'other', as: 'school', en: "They did, actually. They'd like to know how it ends.", vi: 'Thích thật đấy. Họ muốn biết truyện kết thế nào.' },
              { who: 'them', en: 'So would I.', vi: 'Tôi cũng muốn biết.', mood: 'sad' },
            ],
          },
          {
            id: 'office-date-5-f',
            en: "Daniel, you should've asked her.",
            vi: 'Thầy Daniel, đáng ra thầy phải hỏi cô ấy.',
            points: -10,
            reply: [
              { who: 'other', as: 'school', en: "You're quite right. I thought she knew.", vi: 'Em nói đúng. Thầy tưởng cô ấy biết rồi.' },
              { who: 'them', en: "No. She didn't.", vi: 'Không. Cô ấy không biết.', mood: 'hurt' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'told',
          after: 10,
          hear: [10],
          q: 'Cô đứng đợi. Bạn đáp thế nào?',
          options: [
            {
              id: 'office-date-5-g',
              en: "I should've. I didn't. I'm sorry.",
              vi: 'Đáng lẽ phải nói. Anh đã không nói. Anh xin lỗi.',
              points: 20,
              heard: true,
              reply: [
                { who: 'them', en: 'Noted.', vi: 'Đã ghi nhận.', mood: 'serious' },
                { who: 'them', en: 'Daniel? Could I have my notebook, please?', vi: 'Thầy Daniel? Cho tôi xin lại cuốn sổ được không?', mood: 'neutral' },
                { who: 'other', as: 'school', en: "Of course. It's very good, you know.", vi: 'Tất nhiên rồi. Truyện hay lắm, cô biết không.' },
              ],
            },
            {
              id: 'office-date-5-h',
              en: "Okay, I'll tell you now. They really want to hear the rest.",
              vi: 'Ừ, vậy giờ anh nói nhé. Mọi người muốn nghe nốt lắm.',
              points: -5,
              heard: false,
              reply: [
                { who: 'other', as: 'school', en: 'I think, perhaps, not.', vi: 'Thầy nghĩ, có lẽ, thôi vậy.' },
                { who: 'them', en: 'You could have told me. Before. Not now.', vi: 'Đáng lẽ anh nói với em. Từ trước kia. Không phải bây giờ.', mood: 'hurt', careful: true },
              ],
              then: {
                id: 'again',
                after: 1,
                q: 'Sarah nói lại, chậm hơn. Giờ bạn nói gì?',
                options: [
                  {
                    id: 'office-date-5-h1',
                    en: "Before. Yeah. I'm sorry, Sarah.",
                    vi: 'Từ trước. Ừ. Anh xin lỗi, Sarah.',
                    points: 10,
                    reply: [{ who: 'them', en: 'Thank you. Noted.', vi: 'Cảm ơn anh. Đã ghi nhận.', mood: 'serious' }],
                  },
                  {
                    id: 'office-date-5-h2',
                    en: "But it's so good! People should see it!",
                    vi: 'Nhưng nó hay thế cơ mà! Mọi người nên được xem chứ!',
                    points: -10,
                    sets: ['office-bad-5'],
                    rejoin: 'end',
                    reply: [
                      { who: 'them', en: "It wasn't for people. It was for you.", vi: 'Nó đâu phải cho mọi người. Nó là cho anh.', mood: 'hurt' },
                      { who: 'them', en: "Excuse me. I've got a call.", vi: 'Xin phép. Tôi có điện thoại.', mood: 'neutral' },
                      { who: 'narr', vi: 'Không có chuông nào reo cả. Cô cầm lấy cuốn sổ rồi đi chân trần về phía văn phòng.' },
                    ],
                  },
                ],
              },
            },
            {
              id: 'office-date-5-i',
              en: 'Are you angry?',
              vi: 'Em giận à?',
              points: -5,
              reply: [{ who: 'them', en: "I'm not angry. I'm just remembering it very clearly.", vi: 'Em không giận. Em chỉ đang nhớ thật kỹ thôi.', mood: 'serious' }],
            },
          ],
        },
      ],
    },
    {
      id: 'office-date-6',
      title: 'Hẹn hò lần sáu: biên bản họp',
      scene: 'Sáu giờ tối ở văn phòng. Sarah mời bạn ngồi phía bên kia bàn, chỗ dành cho khách.',
      // the key line (7) turns on won't / want to
      lines: [
        { who: 'them', en: 'Thank you for coming. Item one. Daniel asked me to do this. Twice.', vi: 'Cảm ơn anh đã tới. Mục một. Thầy Daniel xin em mở cuộc họp này. Hai lần.', if: 'office-bad-5', mood: 'serious', outfit: 'work' },
        { who: 'them', en: 'Thank you for coming. Item one. The duck.', vi: 'Cảm ơn anh đã tới. Mục một. Con vịt.', unless: 'office-bad-5', mood: 'serious', outfit: 'work' },
        { who: 'you', en: 'Is this a date or a meeting?', vi: 'Đây là hẹn hò hay là họp thế?' },
        { who: 'them', en: "It's in my calendar. It doesn't say which.", vi: 'Trong lịch của em có ghi. Mà không ghi rõ là cái nào.', mood: 'neutral' },
        { who: 'narr', vi: 'Có tiếng gõ cửa. Thầy Daniel đứng đó, ôm một xấp giấy.' },
        { who: 'other', as: 'school', en: "I owe you an apology, Sarah. And I'm afraid I've brought eleven more.", vi: 'Tôi nợ cô một lời xin lỗi, Sarah. Mà e là tôi mang theo mười một lời nữa.' },
        { who: 'other', as: 'school', en: 'They all ask the same thing. Does he ever get to the lake?', vi: 'Ai cũng hỏi đúng một câu. Rốt cuộc ông Vịt có tới được hồ không?' },
        { who: 'them', en: "I won't finish it for them.", vi: 'Em sẽ không viết nốt nó cho họ đâu.', mood: 'serious' },
        { who: 'other', as: 'school', en: "Well, I'm free on Tuesdays, after class. I'm rather good at endings. Other people's, anyway.", vi: 'À, tối thứ Ba tan lớp là tôi rảnh. Tôi khá giỏi viết đoạn kết. Ít ra là kết cho người khác.' },
        { who: 'them', en: 'My Tuesdays are free.', vi: 'Thứ Ba thì tôi trống lịch.', mood: 'thinking' },
      ],
      choice: {
        after: 7,
        hear: [7],
        q: 'Sarah đọc hết mười một tờ giấy, rồi xếp lại cho ngay ngắn. Bạn nói gì?',
        options: [
          {
            id: 'office-date-6-d',
            en: "Then don't. Who's it for?",
            vi: 'Vậy thì đừng. Thế nó là cho ai?',
            points: 20,
            heard: true,
            reply: [{ who: 'them', en: "I don't know. That's item two.", vi: 'Em không biết. Đó là mục hai.', mood: 'thinking' }],
          },
          {
            id: 'office-date-6-e',
            en: "That's great! They'll love it.",
            vi: 'Tuyệt quá! Họ sẽ thích lắm.',
            points: -5,
            heard: false,
            reply: [
              { who: 'other', as: 'school', en: "I don't think that's what she said.", vi: 'Thầy không nghĩ cô ấy nói thế đâu.' },
              { who: 'them', en: 'I will not finish it. Not for them.', vi: 'Em sẽ không viết nốt. Không phải cho họ.', mood: 'serious', careful: true },
            ],
          },
          {
            id: 'office-date-6-f',
            en: "That's fair. It's your duck.",
            vi: 'Cũng phải. Vịt của em mà.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: "It is my duck. Please put that in the notes.", vi: 'Đúng là vịt của em. Anh ghi câu đó vào biên bản đi.', mood: 'proud' }],
          },
        ],
      },
      choices: [
        {
          id: 'tuesday',
          after: 9,
          q: 'Bạn chưa bao giờ nghe Sarah nói mình trống lịch. Bạn nói gì?',
          options: [
            {
              id: 'office-date-6-g',
              en: 'You told me Tuesdays were full.',
              vi: 'Em bảo anh thứ Ba kín lịch mà.',
              points: -5,
              sets: ['tuesday'],
              reply: [{ who: 'them', en: "They were. I'm moving some meetings.", vi: 'Đúng là kín. Em đang dời mấy cuộc họp đi.', mood: 'neutral' }],
            },
            {
              id: 'office-date-6-h',
              en: 'Good. You should go.',
              vi: 'Tốt. Em nên đi.',
              points: 15,
              reply: [
                { who: 'them', en: 'Noted. Thank you.', vi: 'Đã ghi nhận. Cảm ơn anh.', mood: 'gentle' },
                { who: 'narr', vi: 'Cô chìa tay ra. Bạn bắt tay cô. Bắt tay thật.' },
              ],
            },
            {
              id: 'office-date-6-i',
              en: "Can I hold it? I'd like to give it back properly.",
              vi: 'Anh cầm cuốn sổ được không? Anh muốn trả lại em cho đàng hoàng.',
              points: 10,
              reply: [{ who: 'them', en: 'Until the end of the meeting.', vi: 'Tới khi họp xong thôi đấy.', mood: 'serious' }],
            },
          ],
        },
      ],
    },
    {
      id: 'office-date-7',
      title: 'Hẹn hò lần bảy: tối thứ Ba',
      scene: 'Chín giờ tối thứ Ba, hành lang trường học. Bạn tới đón Sarah.',
      // the key line (6) turns on can / can't: this time the careful answer is the miss
      lines: [
        { who: 'narr', vi: 'Qua cánh cửa lớp, bạn nghe Sarah cười. Lâu lắm rồi bạn mới nghe lại tiếng cười đó. Thầy Daniel bước ra trước.', outfit: 'work' },
        { who: 'other', as: 'school', en: "She's rather brilliant, you know.", vi: 'Cô ấy giỏi lắm đấy, em biết không.' },
        { who: 'other', as: 'school', en: "There's a new character. He wears glasses. He's always losing things.", vi: 'Có một nhân vật mới. Đeo kính. Lúc nào cũng làm mất đồ.' },
        { who: 'other', as: 'school', en: "I probably shouldn't have said that. I do keep doing this.", vi: 'Có lẽ thầy không nên kể chuyện đó. Thầy cứ thế mãi thôi.' },
        { who: 'them', en: "You could've come in, you know.", vi: 'Đáng lẽ anh cứ vào mà.', if: 'office-date-7-e', mood: 'gentle' },
        { who: 'you', en: "I didn't want to look. It's yours.", vi: 'Anh không muốn nhìn. Nó là của em.' },
        { who: 'them', en: "Hold this while I get my coat. You can open it.", vi: 'Cầm hộ em, em đi lấy áo khoác. Anh mở ra xem được đấy.', mood: 'nervous' },
        { who: 'them', en: "And don't walk off again. I can see the gate from that window.", vi: 'Và đừng có bỏ về nữa. Từ cửa sổ kia em nhìn thấy cổng trường đấy.', if: 'walked-off', mood: 'pout' },
        { who: 'them', en: "Walk me home? It's not in the calendar.", vi: 'Đưa em về nhé? Cái này không có trong lịch.', mood: 'gentle' },
      ],
      choice: {
        after: 3,
        q: 'Trong lớp, Sarah vẫn cúi trên cuốn sổ màu vàng. Bạn làm gì?',
        options: [
          {
            id: 'office-date-7-d',
            en: 'Knock knock. Can I come in?',
            vi: 'Cốc cốc. Anh vào được không?',
            points: 0,
            reply: [{ who: 'them', en: "You're already in. Why are you covering your eyes?", vi: 'Anh vào rồi còn gì. Sao anh lại bịt mắt?', mood: 'confused' }],
          },
          {
            id: 'office-date-7-e',
            act: 'stay',
            vi: 'Ngồi xuống băng ghế ngoài hành lang, đợi.',
            points: 10,
            reply: [
              { who: 'other', as: 'school', en: "Have my tea. There's honey in it. It helps.", vi: 'Uống trà của thầy đi. Có mật ong đấy. Đỡ lắm.' },
              { who: 'narr', vi: 'Tách trà nguội dần. Hai mươi phút sau, Sarah mở cửa.' },
            ],
          },
          {
            id: 'office-date-7-f',
            act: 'leave',
            vi: 'Đi về, không nói gì.',
            points: -10,
            sets: ['walked-off'],
            reply: [
              { who: 'narr', vi: 'Bạn ra tới cổng thì nghe tiếng chân chạy. Sarah đã thấy bạn từ cửa sổ lớp.' },
              { who: 'them', en: 'You came all this way, and you were just gonna leave?', vi: 'Anh tới tận đây, rồi cứ thế mà về à?', mood: 'hurt' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'shut',
          after: 6,
          hear: [6],
          q: 'Cô đặt cuốn sổ màu vàng vào tay bạn. Bạn làm gì?',
          options: [
            {
              id: 'office-date-7-j',
              act: 'touch',
              vi: 'Mở ra, lật từng trang thật khẽ.',
              points: 20,
              heard: true,
              reply: [{ who: 'narr', vi: 'Sarah mặc áo khoác rất chậm. Cô nhìn bạn đọc, và không đòi lại.', mood: 'moved' }],
            },
            {
              id: 'office-date-7-k',
              en: 'Really? Okay. Wait. Are those my glasses?',
              vi: 'Thật á? Rồi. Khoan. Kính của anh đây à?',
              points: 15,
              heard: true,
              reply: [{ who: 'them', en: "They're somebody's glasses. Turn the page.", vi: 'Kính của ai đó thôi. Lật trang đi.', mood: 'tease' }],
            },
            {
              id: 'office-date-7-l',
              en: "I won't. I'm not even breathing on it.",
              vi: 'Anh không mở. Anh còn không dám thở vào nó.',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: 'I said you can open it. I want you to.', vi: 'Em bảo là anh mở được mà. Em muốn anh xem.', mood: 'gentle', careful: true },
                { who: 'narr', vi: 'Cô tự tay mở trang đầu, rồi đặt cuốn sổ lại vào tay bạn.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'office-date-8',
      title: 'Hẹn hò lần tám: danh sách ngày mai',
      scene: 'Chín giờ tối ở văn phòng. Bữa tối hẹn lúc bảy giờ. Bạn mang hai hộp cơm lên tận bàn Sarah; cô đang nghe điện thoại, ra hiệu chờ thêm năm phút.',
      // her turn to be at fault. The key line (4) turns on "can't not" / "can't"; "me or the phone" (h) stops the scene, and
      // date 9 opens on it
      lines: [
        { who: 'narr', vi: 'Trên bàn, cuốn sổ xanh để mở. Dòng cuối trang: "Ăn tối với anh ấy", gạch đi, "chuyển sang mai". Trang trước cũng thế. Trang trước nữa cũng thế.', outfit: 'work' },
        { who: 'you', en: 'Nine times, Sarah. You moved me nine times.', vi: 'Chín lần, Sarah. Em dời anh chín lần.' },
        { who: 'them', en: "That's not... Oh no. I put you on the list. You were never supposed to be there.", vi: 'Không phải... Trời ơi. Em ghi anh vào danh sách. Đáng lẽ anh không bao giờ được nằm trong đó.', mood: 'cry' },
        { who: 'narr', vi: 'Điện thoại vừa đặt xuống lại reo. Sarah nhìn nó, rồi nhìn bạn.' },
        { who: 'them', en: "I can't not answer it.", vi: 'Em không thể không nghe máy được.', mood: 'scared' },
        { who: 'narr', vi: 'Mười phút sau cô đặt máy xuống. Hai tay cô vẫn để nguyên trên đó.', mood: 'sad' },
        { who: 'them', en: "I'm so tired. I don't know how to do less. Nobody ever showed me.", vi: 'Em mệt quá. Em không biết làm ít đi là làm thế nào. Chưa ai chỉ em cả.', mood: 'sad' },
        { who: 'them', en: "Can we eat it cold? I don't wanna put it off again.", vi: 'Mình ăn nguội được không? Em không muốn dời lại nữa.', mood: 'gentle' },
        { who: 'narr', vi: 'Sáng hôm sau, bàn của Sarah trống trơn, sạch bóng. Lần đầu tiên trong hai năm, cô nghỉ một ngày.' },
      ],
      choice: {
        after: 5,
        q: 'Sarah đứng im, chưa dám ngồi xuống. Bạn nói gì?',
        options: [
          {
            id: 'office-date-8-a',
            en: "I'm not angry. I just miss you.",
            vi: 'Anh không giận. Anh chỉ nhớ em thôi.',
            points: 20,
            reply: [{ who: 'them', en: "I'm right here. And I miss me too.", vi: 'Em ở ngay đây mà. Em cũng nhớ chính em nữa.', mood: 'cry' }],
          },
          {
            id: 'office-date-8-d',
            act: 'joke',
            en: 'Thank you for coming. Item one. Nine dinners.',
            vi: 'Cảm ơn em đã tới. Mục một. Chín bữa tối.',
            points: 15,
            reply: [
              { who: 'narr', vi: 'Cô bật cười, rồi vội lấy tay bụm miệng.', mood: 'laugh' },
              { who: 'them', en: 'Is that what I sound like?', vi: 'Em nói chuyện nghe như thế à?', mood: 'flustered' },
            ],
          },
          {
            id: 'office-date-8-h',
            en: "It's me or the phone. Pick one.",
            vi: 'Anh hoặc cái điện thoại. Em chọn đi.',
            points: -10,
            sets: ['office-bad-8'],
            rejoin: 'end',
            reply: [
              { who: 'them', en: "Don't do that. Don't make me fail at one more thing.", vi: 'Đừng làm thế. Đừng bắt em làm hỏng thêm một chuyện nữa.', mood: 'hurt' },
              { who: 'them', en: "You know what? I'll make it easy for you. Go home.", vi: 'Thôi thế này. Để em làm cho dễ. Anh về đi.', mood: 'serious' },
              { who: 'narr', vi: 'Bạn về. Hai hộp cơm ở lại trên bàn, cạnh cuốn sổ xanh.' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'phone',
          after: 4,
          hear: [4],
          q: 'Chuông reo tới hồi thứ ba. Bạn nói gì?',
          options: [
            {
              id: 'office-date-8-e',
              en: 'I know. Go on, pick it up.',
              vi: 'Anh biết. Em nghe đi.',
              points: 10,
              heard: true,
              reply: [{ who: 'them', en: "Hello? Yes. No, it's not too late. It's never too late.", vi: 'A lô? Vâng. Không, chưa muộn đâu ạ. Chẳng bao giờ muộn cả.', mood: 'neutral' }],
            },
            {
              id: 'office-date-8-f',
              en: "Then answer it. I'll find us some forks.",
              vi: 'Vậy em nghe đi. Anh đi kiếm nĩa cho hai đứa.',
              points: 15,
              heard: true,
              reply: [{ who: 'them', en: "Hello? No, nobody's here. I mean, somebody is. Somebody's here.", vi: 'A lô? Không, ở đây có ai đâu. À, có chứ. Có một người.', mood: 'flustered' }],
            },
            {
              id: 'office-date-8-g',
              en: "Thank you. Just let it ring. Let's eat.",
              vi: 'Cảm ơn em. Cứ để nó reo. Mình ăn thôi.',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: "No, I can't not answer it. I have to.", vi: 'Không, em không thể không nghe máy. Em phải nghe.', mood: 'sad', careful: true },
                { who: 'them', en: 'Hello? Yes, this is Sarah.', vi: 'A lô? Vâng, tôi là Sarah.', mood: 'neutral' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'office-date-9',
      title: 'Hẹn hò lần chín: tháng sau là hôm nay',
      scene: 'Cuối con đường chạy qua cánh đồng là nông trại của bố Sarah. Cô ngồi trên hàng rào, đi ủng, không đồng hồ. Dưới ao có đúng một con vịt.',
      // the key line (5) turns on fifty / fifteen
      lines: [
        { who: 'them', en: 'You said pick one. I left the phone in a drawer. Back in town.', vi: 'Anh bảo em chọn đi. Em để điện thoại trong ngăn kéo rồi. Ở tận thị trấn.', if: 'office-bad-8', mood: 'sad', outfit: 'everyday' },
        { who: 'them', en: "You came all this way? I didn't even send you the address.", vi: 'Anh đến tận đây á? Em còn chưa gửi địa chỉ cho anh.', unless: 'office-bad-8', mood: 'surprised', outfit: 'everyday' },
        { who: 'you', en: 'Your dad called the office. He asked me to bring gloves.', vi: 'Bố em gọi tới văn phòng. Bố dặn anh mang găng tay theo.' },
        { who: 'them', en: "I've been saying next month for two years. Today I just got on the bus.", vi: 'Em cứ hẹn bố tháng sau, suốt hai năm trời. Hôm nay em cứ thế lên xe thôi.', mood: 'wistful' },
        { who: 'them', en: 'I called my boss. No more meetings after five. He said, "Fine."', vi: 'Em gọi cho sếp rồi. Sau năm giờ là không họp hành gì nữa. Sếp bảo: "Được".', mood: 'relieved' },
        { who: 'them', en: "All I had to do was ask. Oh, and I've got fifty days off.", vi: 'Hóa ra chỉ cần hỏi một câu. À, mà em còn năm mươi ngày nghỉ nữa.', mood: 'relieved' },
        { who: 'them', en: "If I stop being busy, what if there's nobody there? Just an empty desk.", vi: 'Lỡ hết bận rồi mà bên trong chẳng còn ai thì sao? Chỉ là một cái bàn trống.', mood: 'sad' },
        { who: 'you', en: "There's somebody there. She draws ducks.", vi: 'Có người ở đó mà. Cô ấy hay vẽ vịt.' },
        { who: 'narr', vi: 'Cô im lặng một lúc, rồi rút trong túi áo ra một tờ giấy kẻ hai cột. Cột của bạn: "Vịt, một." Cột của cô: "Bữa tối, chín."', mood: 'moved' },
        { who: 'them', en: "I kept score. Nine dinners, one duck. I think I owe you eight.", vi: 'Em có ghi sổ. Chín bữa tối, một con vịt. Chắc em còn nợ anh tám.', mood: 'nervous' },
      ],
      choice: {
        after: 5,
        hear: [5],
        q: 'Sarah nhìn xuống ao, chân đung đưa. Bạn nói gì?',
        options: [
          {
            id: 'office-date-9-d',
            en: "Fifty? Move over, then. I'm sitting down.",
            vi: 'Năm mươi á? Vậy ngồi xích qua. Anh ngồi đây luôn.',
            points: 20,
            heard: true,
            reply: [{ who: 'them', en: "We don't have to talk. We can just look at the duck.", vi: 'Mình không cần nói gì đâu. Cứ ngồi ngắm con vịt thôi.', mood: 'love' }],
          },
          {
            id: 'office-date-9-e',
            en: "Fifty? That's nearly two months!",
            vi: 'Năm mươi á? Gần hai tháng còn gì!',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "I know. I don't have a list for that.", vi: 'Em biết. Em làm gì có danh sách cho chừng ấy ngày.', mood: 'worried' }],
          },
          {
            id: 'office-date-9-f',
            en: "Two weeks! Great. Let's plan every day.",
            vi: 'Hai tuần! Tuyệt. Mình lên kế hoạch từng ngày đi.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Not fifteen. Fifty. Five, zero.', vi: 'Không phải mười lăm. Năm mươi. Năm, không.', mood: 'tease', careful: true },
              { who: 'them', en: 'And no plans. That was the whole idea.', vi: 'Mà không kế hoạch gì hết. Ý em là thế đấy.', mood: 'pout' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'page',
          after: 9,
          q: 'Cô chìa tờ giấy cho bạn. Bạn làm gì?',
          options: [
            {
              id: 'office-date-9-g',
              act: 'touch',
              vi: 'Xé đôi tờ giấy.',
              points: 20,
              reply: [
                { who: 'them', en: 'That was my only copy.', vi: 'Em có mỗi bản đó thôi đấy.', mood: 'surprised' },
                { who: 'you', en: 'I know.', vi: 'Anh biết.' },
                { who: 'narr', vi: 'Sarah xé phần của mình làm đôi nữa, rất ngay ngắn, theo đúng nếp gấp.', mood: 'laugh' },
              ],
            },
            {
              id: 'office-date-9-h',
              en: "I'll take them one at a time.",
              vi: 'Anh nhận từng bữa một.',
              points: 15,
              reply: [{ who: 'them', en: "Then the first one's tonight. My dad's cooking. I'm sorry.", vi: 'Vậy bữa đầu là tối nay. Bố em nấu. Em xin lỗi trước.', mood: 'laugh' }],
            },
            {
              id: 'office-date-9-i',
              en: 'Nine. The duck was an accident.',
              vi: 'Chín chứ. Vụ con vịt là lỡ thôi mà.',
              points: 0,
              reply: [
                { who: 'them', en: 'Noted.', vi: 'Đã ghi nhận.', mood: 'serious' },
                { who: 'narr', vi: 'Rồi cô bật cười.', mood: 'laugh' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'office-date-10',
      title: 'Hẹn hò lần mười: trang cuối',
      scene: 'Chiều Chủ nhật trên ghế đá công viên. Sarah chỉ mang theo cuốn sổ màu vàng. Xa xa, lớp của thầy Daniel ngồi trên cỏ, ai cũng cố không nhìn sang.',
      lines: [
        { who: 'them', en: 'I finished it. The ending. It took me one afternoon.', vi: 'Em viết xong rồi. Đoạn kết ấy. Mất đúng một buổi chiều.', mood: 'excited' },
        { who: 'other', as: 'school', en: 'They were wondering. No pressure at all. I was wondering, mostly.', vi: 'Cả lớp đang thắc mắc. Không ép gì đâu nhé. Chủ yếu là tôi thắc mắc.' },
        { who: 'them', en: "You read it. Out loud. I'm asking you to.", vi: 'Anh đọc đi. Đọc to lên. Là em nhờ anh đấy.', mood: 'gentle' },
        { who: 'narr', vi: 'Trang cuối: hồ đóng băng, ông Vịt ngã oạch, cặp văng đi mất. Một chú vịt đeo kính chìa cánh ra đỡ ông dậy.' },
        { who: 'you', en: '"He loses his briefcase. And he doesn\'t go back for it."', vi: '"Ông ấy làm mất cái cặp. Và ông không quay lại lấy."' },
        { who: 'them', en: 'The one with the glasses kept waiting for him. That\'s you.', vi: 'Chú vịt đeo kính cứ chờ ông ấy mãi. Là anh đấy.', mood: 'love' },
        { who: 'them', en: "I love you. It's not on any list. I just wanted to say it.", vi: 'Em yêu anh. Câu này không có trong danh sách nào cả. Em chỉ muốn nói thôi.', mood: 'love' },
        { who: 'other', as: 'school', en: "Oh. That's rather good. Right, everyone, let's go and look at some ducks.", vi: 'Ồ. Hay đấy chứ. Nào, cả lớp, mình đi ngắm vịt thôi.' },
        { who: 'them', en: "Tuesdays are full again, by the way. It just says 'you.'", vi: 'À, thứ Ba của em lại kín rồi. Chỉ ghi mỗi chữ "anh".', if: 'tuesday', mood: 'tease' },
        { who: 'them', en: "Now sit here with me. We've got nothing to do until dark.", vi: 'Giờ ngồi đây với em. Tới tối mình chẳng có việc gì cả.', unless: 'tuesday', mood: 'gentle' },
      ],
      choice: {
        after: 6,
        q: 'Lần đầu tiên, Sarah nói yêu bạn, và cô không vội. Bạn trả lời sao?',
        options: [
          {
            id: 'office-date-10-a',
            en: "I love you too. I'd wait nine more times.",
            vi: 'Anh cũng yêu em. Có phải chờ thêm chín lần nữa anh cũng chờ.',
            points: 20,
            reply: [{ who: 'them', en: "You won't have to. Dinner's at seven. A real seven.", vi: 'Không phải chờ nữa đâu. Bảy giờ ăn tối. Bảy giờ thật.', mood: 'moved' }],
          },
          {
            id: 'office-date-10-b',
            en: 'Can I keep this page?',
            vi: 'Cho anh giữ trang này nhé?',
            points: 20,
            reply: [{ who: 'them', en: "You can keep the whole book. It's for you. Look inside the cover.", vi: 'Anh giữ cả cuốn luôn đi. Tặng anh đấy. Anh mở bìa ra xem.', mood: 'happy' }],
          },
          {
            id: 'office-date-10-c',
            en: 'Is there a sequel?',
            vi: 'Có phần hai không em?',
            points: 15,
            reply: [
              { who: 'them', en: "There might be. He's got a lot of free time now.", vi: 'Có thể lắm. Giờ ông ấy rảnh nhiều mà.', mood: 'tease' },
              { who: 'other', as: 'school', en: 'Oh, I do hope so.', vi: 'Ồ, tôi mong lắm đấy.' },
            ],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'office-proposal',
    title: 'Cuộc họp một trang chiếu',
    scene: 'Bạn hẹn Sarah vào phòng họp lúc bảy giờ tối, máy chiếu đã bật sẵn.',
    lines: [
      { who: 'them', en: 'A meeting at seven? Who books a meeting at seven?', vi: 'Họp lúc bảy giờ tối? Ai lại đặt lịch họp giờ này?' },
      { who: 'you', en: "Me. It's a short one. Just one slide.", vi: 'Anh. Họp ngắn thôi. Có một trang chiếu.' },
      { who: 'narr', vi: 'Màn chiếu báo không có tín hiệu. Bạn tắt máy đi rồi bật lại.' },
      { who: 'them', en: 'Ha! Turn it off and on again. Max would be proud.', vi: 'Ha! Tắt đi bật lại. Max mà thấy chắc tự hào lắm.' },
      { who: 'narr', vi: 'Trên màn hình hiện lên một dòng chữ: Sarah, em lấy anh nhé?' },
      { who: 'you', en: "I don't need five minutes. Just one word.", vi: 'Anh không cần năm phút. Chỉ cần một chữ thôi.' },
      { who: 'them', en: 'Yes. Yes! Put it in my calendar. Forever.', vi: 'Có. Em đồng ý! Ghi vào lịch của em đi. Mãi mãi.', cg: 'sarah-cg-one-slide' },
      { who: 'them', en: "Best meeting I've ever had.", vi: 'Cuộc họp tuyệt nhất đời em.' },
    ],
  },
  vows: {
    id: 'office-vows',
    title: 'Lời thề ở quảng trường',
    scene: 'Quảng trường buổi chiều, Sarah cầm một cuốn sổ nhỏ, bìa thắt nơ trắng. Sau lời thề: chiếu ảnh cưới — sổ, vịt, dâu và phòng họp.',
    // wedding-day cinema: notebook / ducks / office-teal language
    cinema: [
      'sarah-cg-wed-notebook',
      'sarah-cg-wed-office',
      'sarah-cg-wed-aisle',
      'sarah-cg-wedding',
      'sarah-cg-wed-rings',
      'sarah-cg-wed-kiss',
      'sarah-cg-wed-toast',
      'sarah-cg-wed-dance',
      'sarah-cg-wed-ducks',
      'sarah-cg-wed-fish',
      'sarah-cg-wed-strawberries',
      'sarah-cg-wed-slide',
      'sarah-cg-wed-home',
    ],
    lines: [
      { who: 'them', en: '{name}, I wrote my vows in my best notebook. Of course.', vi: '{name}, em viết lời thề vào cuốn sổ đẹp nhất. Tất nhiên rồi.', mood: 'gentle', pose: 'front', outfit: 'wedding' },
      { who: 'them', en: 'I promise to slow down, put my phone away, and listen to you.', vi: 'Em hứa sẽ sống chậm lại, cất điện thoại đi, và lắng nghe anh.', mood: 'moved', cg: 'sarah-cg-wedding' },
      { who: 'you', en: 'Sarah, I promise you all my time. Not just five minutes.', vi: 'Sarah, anh hứa dành cho em cả thời gian của anh. Không chỉ năm phút.' },
      { who: 'narr', vi: 'Cả văn phòng ngồi kín hàng ghế đầu. Hôm nay không ai ăn mì cay.' },
      { who: 'them', en: "I love you. And my phone is off. All day.", vi: 'Em yêu anh. Và điện thoại em tắt rồi. Cả ngày luôn.' },
    ],
  },
  daily: [
    {
      id: 'office-daily-1',
      title: 'Chìa khóa đâu rồi',
      scene: 'Bảy giờ sáng, Sarah chạy khắp nhà, áo khoác mới mặc một tay.',
      lines: [
        { who: 'them', en: "Have you seen my keys? I'm late!", vi: 'Anh có thấy chìa khóa của em đâu không? Em muộn rồi!' },
        { who: 'you', en: 'Your pocket. The left one.', vi: 'Trong túi em. Túi bên trái.' },
        { who: 'them', en: 'What would I do without you?', vi: 'Không có anh thì em biết làm sao?' },
      ],
    },
    {
      id: 'office-daily-2',
      title: 'Mùi mì cay',
      scene: 'Sarah vừa mở cửa nhà đã khựng lại, hít hít mũi.',
      lines: [
        { who: 'them', en: 'Why does the kitchen smell like spicy noodles?', vi: 'Sao trong bếp có mùi mì cay thế?' },
        { who: 'you', en: 'Um. Lunch. Sorry.', vi: 'Ờ. Bữa trưa. Anh xin lỗi.' },
        { who: 'them', en: "Open a window. You're lucky I love you.", vi: 'Mở cửa sổ ra đi. Anh may là em yêu anh đấy.' },
      ],
    },
    {
      id: 'office-daily-3',
      title: 'Con vịt mới',
      scene: 'Sarah lật cuốn sổ đến một trang mới, giơ lên cho bạn xem.',
      lines: [
        { who: 'them', en: 'I drew you a duck today.', vi: 'Hôm nay em vẽ cho anh một con vịt.' },
        { who: 'you', en: 'Why is it wearing my glasses?', vi: 'Sao nó lại đeo kính của anh?' },
        { who: 'them', en: "Because it's you. Obviously.", vi: 'Vì nó là anh. Rõ quá còn gì.' },
      ],
    },
    {
      id: 'office-daily-4',
      title: 'Luật của nhà mình',
      scene: 'Bữa tối, điện thoại của Sarah rung trên bàn.',
      lines: [
        { who: 'you', en: 'No phones at dinner. House rule.', vi: 'Không dùng điện thoại trong bữa tối. Luật nhà mình.' },
        { who: 'them', en: 'That was my rule.', vi: 'Luật đó là của em đặt mà.' },
        { who: 'you', en: "Then it's our rule. Pass the salt, please.", vi: 'Thì là luật của hai đứa. Đưa anh lọ muối nào.' },
      ],
    },
    {
      id: 'office-daily-5',
      title: 'Ba cuộc họp',
      scene: 'Sarah về muộn, thả túi xuống ghế rồi nằm dài ra sofa.',
      lines: [
        { who: 'you', en: 'Busy day?', vi: 'Hôm nay bận lắm à?' },
        { who: 'them', en: 'Three meetings and a projector problem.', vi: 'Ba cuộc họp và một vụ máy chiếu hỏng.' },
        { who: 'you', en: 'Did you try turning it off and on again?', vi: 'Em thử tắt đi bật lại chưa?' },
        { who: 'them', en: 'Very funny. Come here and give me a hug.', vi: 'Buồn cười ghê. Lại đây ôm em cái nào.' },
      ],
    },
    {
      id: 'office-daily-6',
      title: 'Sáng thứ Bảy',
      scene: 'Mới sáu giờ sáng thứ Bảy, Sarah đã dậy pha trà.',
      lines: [
        { who: 'you', en: "It's Saturday. Why are you up so early?", vi: 'Thứ Bảy mà. Sao em dậy sớm thế?' },
        { who: 'them', en: 'Farm habit. Go back to sleep.', vi: 'Thói quen từ hồi ở trang trại. Anh ngủ tiếp đi.' },
        { who: 'you', en: 'Only if you bring me some tea.', vi: 'Pha cho anh một cốc trà thì anh ngủ tiếp.' },
      ],
    },
    {
      id: 'office-daily-7',
      title: 'Chậu cây trên bàn làm việc',
      scene: 'Sarah gửi cho bạn ảnh chậu cây trên bàn làm việc, rồi gọi ngay sau đó.',
      lines: [
        { who: 'them', en: 'Look, my desk plant has a new leaf!', vi: 'Nhìn này, cây trên bàn làm việc của em ra lá mới!' },
        { who: 'you', en: 'Weren\'t you going to blame the job if it died?', vi: 'Chẳng phải em bảo nó mà chết thì đổ tại công việc mới à?' },
        { who: 'them', en: "It didn't die. So I'm taking the credit.", vi: 'Nó có chết đâu. Nên công là của em.' },
      ],
    },
    {
      id: 'office-daily-8',
      title: 'Cả buổi tối',
      scene: 'Tối muộn, Sarah ngồi xuống cạnh bạn, gác cuốn sổ sang một bên.',
      lines: [
        { who: 'them', en: "Can I tell you about my day? It's a long one.", vi: 'Em kể anh nghe chuyện hôm nay nhé? Dài lắm đấy.' },
        { who: 'you', en: "I've got all night. Not just five minutes.", vi: 'Anh có cả buổi tối. Không chỉ năm phút đâu.' },
        { who: 'them', en: "That's why I married you.", vi: 'Thế nên em mới lấy anh.' },
      ],
    },
  ],
};
