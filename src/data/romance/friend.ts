// friend · Mia: courtship, wedding and married life (contract: core/town/romanceTypes.ts Suitor).
// Builds on her arc (data/stories/friend.ts): the first movie night (a comedy, the pizza an hour late, the learner
// picking the film), the haircut, bubble tea, her thirty scarves, killing every plant, Emma's lemon cake, her sister's
// wedding speech and the video call, coming to town knowing nobody. After her yes she says "em" and he says "anh".
// Dates 4-10 (2026-12-22, written by a model; the approved draft: docs/drafts/dates-drama-friend.md): "Yeah, no, totally". She
// says yes to everybody (Leo, Tom, Sam, the man with the owl, her sister), so her yes to the learner may not be a real one, and
// hearing exactly what she said is the plot. Leo (`as: 'square'`) sees it first and is not sure of the learner; Tom and Sam speak
// too, her sister is only told about. 4: three plans in one evening; 5: Tom's fair, everything at two; 6: the night before the
// wedding (offstage, between 6 and 7), the two alone; 7: she froze at page four, and the last bus: "I'm good! You go." is not
// "I'm fine"; 8: boxes in the hall, she has said yes to moving near her sister and told Leo first; 9, the low point: "Do you want a
// break?" "Yeah. Sure. If you want."; believing it loses her for a night, and she comes to his door to say no (9b, only then);
// 10: she has called her sister, says no to Leo, and "I love you" without a joke. No real break-up.
// Flags: `left-mia` (7), `stay-yes` (8), `mia-break` (9), `leo-cold` (5). Her thirty scarves stay thirty (the 31st is the
// proposal); the band and Jonah (data/gold/friend.ts) are not mentioned.
import type { Suitor } from '../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'friend',
  courtedBy: 'male',
  // the wedding happens on date 7: nobody talks of it as still to come once the two are together
  past: ['friend:sister-wedding'],
  confess: {
    id: 'friend-confess',
    title: 'Bó hoa trước cửa',
    scene: 'Tối muộn, bạn gõ cửa nhà Mia, tay cầm một bó hoa.',
    lines: [
      { who: 'them', en: 'Hey! Did we plan a movie night? I totally forgot.', vi: 'Ơ! Mình có hẹn xem phim à? Mình quên béng mất.' },
      { who: 'you', en: 'No movie tonight. These are for you.', vi: 'Tối nay không xem phim. Hoa này tặng bạn.' },
      { who: 'them', en: 'Flowers? You know I kill everything I touch, right?', vi: 'Hoa á? Bạn biết cây nào qua tay mình cũng chết mà?' },
      { who: 'you', en: "I know. I'll water them. I like you, Mia. A lot.", vi: 'Biết chứ. Mình sẽ tưới. Mình thích bạn, Mia. Thích lắm.' },
      { who: 'you', en: 'Not as a friend. More than that.', vi: 'Không phải kiểu bạn bè. Hơn thế cơ.' },
      { who: 'narr', vi: 'Mia kéo chiếc khăn quàng lên che nửa khuôn mặt.', cg: 'mia-cg-doorstep' },
      { who: 'them', en: "Oh my gosh. I've been telling my sister about you for months.", vi: 'Trời ơi. Em kể với chị em về anh mấy tháng nay rồi.' },
      { who: 'them', en: 'So yes. Obviously yes, {name}!', vi: 'Nên là có. Tất nhiên là có rồi, {name}!' },
      { who: 'them', en: "But you're watering these. Every day.", vi: 'Nhưng anh phải tưới hoa đấy. Ngày nào cũng tưới.' },
    ],
  },
  dates: [
    {
      id: 'friend-date-1',
      title: 'Hẹn hò lần đầu: phim hài ở rạp',
      scene: 'Buổi hẹn thật sự đầu tiên, hai người ngồi giữa rạp phim, Zoe vừa chọn giúp một phim hài.',
      lines: [
        { who: 'them', en: 'Zoe says this is the funniest movie of the year.', vi: 'Zoe bảo đây là phim hài hay nhất năm.' },
        { who: 'you', en: 'Better than our first movie night?', vi: 'Hay hơn tối xem phim đầu tiên của mình không?' },
        { who: 'them', en: 'Nothing beats that. The pizza came an hour late!', vi: 'Không gì bằng tối đó. Pizza tới muộn cả tiếng!' },
        { who: 'narr', vi: 'Hai tiếng sau, đèn bật sáng. Mia đang khóc.', cg: 'mia-cg-comedy-tears' },
        { who: 'you', en: 'Mia, are you crying? It was a comedy!', vi: 'Mia, em khóc à? Phim hài mà!' },
        { who: 'them', en: 'The dog found his family! That was so sweet!', vi: 'Con chó tìm được gia đình rồi! Cảm động thế còn gì!' },
        { who: 'them', en: 'Okay, fine. I cry at every movie. Now you know.', vi: 'Thôi được. Phim nào em cũng khóc. Giờ anh biết rồi đấy.' },
        { who: 'you', en: "Good to know. I'll bring tissues next time.", vi: 'Biết thế là tốt. Lần sau anh mang khăn giấy.' },
      ],
    },
    {
      id: 'friend-date-2',
      title: 'Hẹn hò lần hai: đỉnh đồi lộng gió',
      scene: 'Chiều lộng gió, hai người leo lên đỉnh đồi ngắm toàn thị trấn, Mia mang theo hai cái khăn.',
      lines: [
        { who: 'them', en: 'Look, you can see the whole town from here!', vi: 'Nhìn kìa, từ đây thấy cả thị trấn!' },
        { who: 'you', en: "There's your house. And Emma's café.", vi: 'Nhà em kia. Cả quán Emma nữa.' },
        { who: 'them', en: "It's so windy, though. Good thing I brought scarves.", vi: 'Mà gió quá. May mà em mang khăn theo.' },
        { who: 'you', en: 'Of course you did. How many?', vi: 'Tất nhiên rồi. Mấy cái?' },
        { who: 'them', en: 'Just two. One for me, and the pink one for you.', vi: 'Hai thôi. Một cái cho em, còn cái màu hồng cho anh.' },
        { who: 'narr', vi: 'Mặt trời lặn dần sau mặt hồ, hai người ngồi sát lại gần nhau.', cg: 'mia-cg-windy-hill' },
        { who: 'them', en: 'When I moved here, I came up here alone a lot.', vi: 'Hồi mới chuyển tới, em hay lên đây một mình.' },
        { who: 'them', en: "It's much better with you.", vi: 'Có anh thì vui hơn nhiều.' },
      ],
      choice: {
        after: 4,
        q: 'Mia đưa bạn cái khăn màu hồng. Bạn nói sao?',
        options: [
          {
            id: 'friend-date-2-a',
            en: 'Pink? I love it. Put it on me.',
            vi: 'Hồng à? Thích lắm. Quàng cho anh đi.',
            points: 20,
            reply: [{ who: 'them', en: 'Wow. You look really cute in pink.', vi: 'Chà. Anh quàng màu hồng dễ thương ghê.' }],
          },
          {
            id: 'friend-date-2-b',
            en: 'Can I wear your red one instead?',
            vi: 'Cho anh quàng cái khăn đỏ của em được không?',
            points: 15,
            reply: [{ who: 'them', en: "My red one? Okay. Only because it's you.", vi: 'Khăn đỏ của em á? Được. Vì là anh thôi đấy.' }],
          },
          {
            id: 'friend-date-2-c',
            en: "I'm fine. I don't really get cold.",
            vi: 'Thôi, anh không lạnh đâu.',
            points: 0,
            reply: [{ who: 'them', en: 'Your ears are red, {name}. Just wear it.', vi: 'Tai anh đỏ hết rồi kìa, {name}. Quàng vào đi.' }],
          },
        ],
      },
    },
    {
      id: 'friend-date-3',
      title: 'Hẹn hò lần ba: bài phát biểu ở trạm xe buýt',
      scene: 'Sáng sớm ở trạm xe buýt, Mia cầm tờ giấy viết bài phát biểu, xe của Sam vẫn chưa tới.',
      lines: [
        { who: 'them', en: "Sam's bus is late. Of course it is.", vi: 'Xe của Sam lại muộn. Lúc nào chả thế.' },
        { who: 'you', en: 'Perfect. Read me your speech while we wait.', vi: 'Càng tốt. Đọc bài phát biểu cho anh nghe trong lúc chờ đi.' },
        { who: 'them', en: "Okay. 'My sister taught me how to ride a bike.'", vi: 'Rồi. "Chị tôi đã dạy tôi đi xe đạp."' },
        { who: 'them', en: "'And she taught me that love is worth the wait.'", vi: '"Và chị dạy tôi rằng tình yêu đáng để chờ đợi."', cg: 'mia-cg-bus-stop-speech' },
        { who: 'you', en: "That's beautiful, Mia. Really.", vi: 'Hay lắm, Mia. Thật đấy.' },
        { who: 'them', en: 'So, um. Will you come to the wedding with me?', vi: 'Thế, ờ. Anh đi đám cưới chị em cùng em nhé?' },
        { who: 'you', en: "I'd love to. Do I have to wear a scarf?", vi: 'Anh rất muốn. Có phải quàng khăn không?' },
        { who: 'them', en: "Obviously. I'll pick one for you.", vi: 'Đương nhiên. Em sẽ chọn cho anh một cái.' },
        { who: 'narr', vi: 'Xe buýt của Sam cuối cùng cũng tới, muộn đúng mười phút.' },
      ],
    },
  ],
  // Dates 4-10 (Suitor.moreDates): the arc is at the top of this file. Three of her lines come back word for word on a later
  // date and must stay identical: "Yeah. Sure. If you want." (4 to Sam, 5 to Tom, 9 to the learner), "No, no, I'm good! You go."
  // (7, 9) and, close to it, "Sure! I mean, if you want." (6). Never change one without the others.
  moreDates: [
    {
      id: 'friend-date-4',
      title: 'Hẹn hò lần bốn: ba cuộc hẹn một tối',
      scene: 'Tối thứ Ba ở nhà Mia. Màn hình đã tắt, Mia đứng trên ghế sofa, cầm cái điều khiển làm micrô.',
      // the key line (8): "Yeah, no" is a no; heard as the "yeah", another chair for Leo is the miss
      lines: [
        { who: 'them', en: 'Ladies and gentlemen! And you, on the sofa, with the popcorn!', vi: 'Thưa quý ông quý bà! Và cả anh nữa, cái anh ôm bỏng ngô trên sofa!', mood: 'excited' },
        { who: 'you', en: "You're standing on my popcorn, Mia.", vi: 'Em đang giẫm lên bỏng ngô của anh đấy, Mia.' },
        { who: 'narr', vi: 'Mia đọc trơn tru ba trang diễn văn. Tới trang thứ tư, cô gấp lại, nhét vào túi áo. Đúng lúc đó có người gõ cửa.' },
        { who: 'other', as: 'square', en: "Hey, Mia. It's Tuesday. Game night at yours, remember?", vi: 'Chào Mia. Thứ Ba rồi. Tối nay chơi cờ ở nhà cậu, nhớ không?' },
        { who: 'them', en: 'Is it? It is! Come in, come in!', vi: 'Thế à? Ừ nhỉ! Vào đi, vào đi!', mood: 'surprised' },
        { who: 'them', en: "Hang on, it's Sam. Can he leave Chip here tonight?", vi: 'Khoan, Sam nhắn. Tối nay cho Sam gửi Chip ở đây được không á?', mood: 'happy' },
        { who: 'them', en: 'Yeah. Sure. If you want.', vi: 'Ừ. Được. Nếu anh muốn.', mood: 'happy' },
        { who: 'other', as: 'square', en: "So that's a movie, a dog and me. Is tonight still okay?", vi: 'Vậy là một bộ phim, một con chó, với tớ. Tối nay còn tiện không đấy?' },
        { who: 'them', en: "Yeah, no, tonight's not great.", vi: 'Ừ, thôi, tối nay không tiện lắm.', mood: 'flustered' },
        { who: 'narr', vi: 'Khuya. Chỉ còn hai người, và Chip ngáy dưới gầm ghế.' },
        { who: 'you', en: 'You skipped a page.', vi: 'Em bỏ mất một trang.' },
        { who: 'them', en: "What page? There's no page. Oh, look, popcorn!", vi: 'Trang nào? Làm gì có trang nào. Ơ kìa, bỏng ngô!', mood: 'flustered' },
      ],
      choice: {
        after: 8,
        hear: [8],
        q: 'Mia vừa nói với Leo, vừa kéo cái ghế thứ ba ra cho anh. Bạn nói gì?',
        options: [
          {
            id: 'friend-date-4-d',
            en: "Great! I'll get another chair.",
            vi: 'Tuyệt! Để tôi lấy thêm cái ghế nữa.',
            points: -5,
            heard: false,
            reply: [
              { who: 'other', as: 'square', en: 'Wait. Did she say great, or not great?', vi: 'Khoan. Cô ấy bảo tiện hay không tiện?' },
              { who: 'them', en: 'Both!', vi: 'Cả hai!', mood: 'nervous' },
              { who: 'narr', vi: 'Leo thắng ba ván liền. Mia ngáp sau mấy lá bài, và ván nào cũng gật khi anh hỏi chơi nữa không.' },
            ],
          },
          {
            id: 'friend-date-4-e',
            en: 'I think that was a no, Leo.',
            vi: 'Tôi nghĩ câu đó là "không" đấy, Leo.',
            points: 20,
            heard: true,
            reply: [
              { who: 'other', as: 'square', en: 'Huh. You speak Mia.', vi: 'Hừm. Cậu biết tiếng Mia cơ à.' },
              { who: 'them', en: 'What? I said yeah! Then I said no. Oh. I did say no.', vi: 'Gì cơ? Mình bảo ừ mà! Xong mình bảo thôi. Ồ. Mình có nói không thật.', mood: 'surprised' },
              { who: 'other', as: 'square', en: "Next Tuesday, then. Your dog's here, by the way.", vi: 'Vậy thứ Ba tuần sau. À, con chó của cậu tới rồi kìa.' },
            ],
          },
          {
            id: 'friend-date-4-f',
            act: 'joke',
            en: 'Take the popcorn, Leo. She means good night.',
            vi: 'Cầm bỏng ngô về đi, Leo. Ý cô ấy là chúc ngủ ngon.',
            points: 10,
            heard: true,
            reply: [
              { who: 'other', as: 'square', en: "Was that a no? I've never got a no from her.", vi: 'Câu đó là "không" à? Tớ chưa từng nghe cô ấy nói không.' },
              { who: 'them', en: 'You can stay! Or go! I love both!', vi: 'Cậu ở lại cũng được! Về cũng được! Mình thích cả hai!', mood: 'nervous' },
            ],
          },
        ],
      },
    },
    {
      id: 'friend-date-5',
      title: 'Hẹn hò lần năm: hội chợ của Tom',
      scene: 'Chiều thứ Bảy, gần hai giờ, hội chợ của Tom ở quảng trường. Mia chạy tới, tay ôm một con cú bằng gỗ.',
      // the key line (7): she should have told him, so she did not; heard as told, congratulating her is the miss.
      // `leo-cold`: the learner called Leo jealous (date 10)
      lines: [
        { who: 'you', en: 'Mia, why did you buy an owl?', vi: 'Mia, sao em lại mua con cú?' },
        { who: 'them', en: 'The man was so nice! He asked me twice! What was I supposed to say?', vi: 'Chú ấy dễ thương quá! Chú hỏi em tận hai lần! Em biết nói gì bây giờ?', mood: 'flustered' },
        { who: 'other', as: 'board', en: "Um, so, Mia. At two, you're on the stage. And the cakes. And, um. The dogs.", vi: 'Ờm, Mia này. Hai giờ là bạn lên sân khấu. Với bán bánh. Với, ờm. Chấm thi chó.' },
        { who: 'them', en: 'All at two? Great! I love dogs!', vi: 'Cả ba lúc hai giờ? Tuyệt! Mình mê chó lắm!', mood: 'excited' },
        { who: 'other', as: 'board', en: 'Is it too much? I could, um, ask somebody else.', vi: 'Có nhiều quá không? Mình có thể, ờm, nhờ người khác.' },
        { who: 'them', en: 'Yeah. Sure. If you want.', vi: 'Ừ. Được. Nếu anh muốn.', mood: 'happy' },
        { who: 'other', as: 'board', en: "Brilliant! So that's a yes. I'll write it down.", vi: 'Hay quá! Vậy là đồng ý nhé. Mình ghi vào sổ đây.' },
        { who: 'them', en: "I should've told him I can't do all three.", vi: 'Đáng lẽ em phải nói với anh ấy là em không làm cả ba được.', mood: 'worried' },
        { who: 'narr', vi: 'Mia chạy lên sân khấu, khăn bay sau lưng. Con cú ở lại với bạn. Leo tới đứng cạnh, mắt nhìn theo cô.' },
        { who: 'other', as: 'square', en: 'She said yes to you, too. You ever think about that?', vi: 'Cô ấy cũng gật với cậu đấy. Có bao giờ cậu nghĩ tới chuyện đó không?' },
        { who: 'narr', vi: 'Ba giờ. Mia ngồi phịch xuống cạnh bạn, tóc dính kem, tay còn cầm cái nơ giải nhì.' },
        { who: 'them', en: 'I gave first prize to a cat. He looked so sad.', vi: 'Em trao giải nhất cho một con mèo. Trông nó buồn quá.', mood: 'laugh' },
        { who: 'them', en: "When you say yes, people like you. It's easy. They stay.", vi: 'Cứ gật đầu là người ta quý mình. Dễ mà. Người ta sẽ ở lại.', mood: 'wistful' },
      ],
      choice: {
        after: 7,
        hear: [7],
        q: 'Tom vừa đi khỏi, Mia ghé tai bạn nói nhanh. Bạn nói gì?',
        options: [
          {
            id: 'friend-date-5-d',
            act: 'stay',
            en: "Then you do the stage. I'll do the cakes.",
            vi: 'Vậy em lo sân khấu đi. Anh lo bán bánh.',
            points: 20,
            heard: true,
            reply: [
              { who: 'them', en: "You'd do that? You don't even know the prices!", vi: 'Anh làm giùm em á? Anh còn chẳng biết giá!', mood: 'moved' },
              { who: 'narr', vi: 'Bạn buộc tạp dề. Mười phút sau hết sạch bánh, và bạn thối tiền nhầm ba lần.' },
            ],
          },
          {
            id: 'friend-date-5-e',
            en: 'Good for you! So who gets the dogs?',
            vi: 'Giỏi lắm! Thế ai chấm thi chó?',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Me! I get the dogs! It's fine!", vi: 'Em! Em chấm! Ổn mà!', mood: 'nervous' },
              { who: 'narr', vi: 'Loa gọi tên Mia ba lần liền, từ ba góc quảng trường.' },
            ],
          },
          {
            id: 'friend-date-5-f',
            en: "It's not too late. He's right there.",
            vi: 'Chưa muộn đâu. Anh ấy ngay kia mà.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: "I can't! Look how happy he is! He's drawing a little star!", vi: 'Không được đâu! Nhìn anh ấy vui chưa kìa! Đang vẽ ngôi sao nhỏ nữa kìa!', mood: 'flustered' }],
          },
        ],
      },
      choices: [
        {
          id: 'leo',
          after: 9,
          q: 'Leo không nhìn bạn. Bạn trả lời sao?',
          options: [
            {
              id: 'friend-date-5-g',
              en: 'She means it with me.',
              vi: 'Với tôi thì cô ấy gật thật.',
              points: 0,
              reply: [{ who: 'other', as: 'square', en: "Yeah. That's what Tom thinks, too.", vi: 'Ừ. Tom cũng nghĩ thế đấy.' }],
            },
            {
              id: 'friend-date-5-h',
              en: 'Every day.',
              vi: 'Ngày nào cũng nghĩ.',
              points: 15,
              reply: [{ who: 'other', as: 'square', en: "Good answer. I don't like it, but good.", vi: 'Trả lời được đấy. Tôi không thích, nhưng được.' }],
            },
            {
              id: 'friend-date-5-i',
              en: 'Are you jealous, Leo?',
              vi: 'Cậu ghen à, Leo?',
              points: -10,
              sets: ['leo-cold'],
              reply: [{ who: 'other', as: 'square', en: "No, man. I'm her friend. It's a real job.", vi: 'Không, ông ơi. Tôi là bạn cô ấy. Việc này cũng cực lắm.' }],
            },
          ],
        },
      ],
    },
    {
      id: 'friend-date-6',
      title: 'Hẹn hò lần sáu: khán giả là đàn vịt',
      scene: 'Đêm trước ngày bay đi dự đám cưới. Hai người ngồi trên cầu câu, đèn thị trấn in xuống mặt hồ.',
      lines: [
        { who: 'them', en: "Tomorrow. It's tomorrow. Why did I say I'd do this?", vi: 'Ngày mai rồi. Mai luôn đó. Sao em lại nhận lời làm chuyện này nhỉ?', mood: 'nervous' },
        { who: 'you', en: 'Because she asked you. And because you love her.', vi: 'Vì chị nhờ em. Và vì em thương chị.' },
        { who: 'them', en: 'She used to do my hair every morning before school.', vi: 'Hồi trước sáng nào chị cũng tết tóc cho em trước khi đi học.', mood: 'wistful' },
        { who: 'them', en: 'Then she got a job on the other side of the world. I was sixteen.', vi: 'Rồi chị đi làm ở tận nửa bên kia trái đất. Hồi đó em mười sáu.', mood: 'sad' },
        { who: 'them', en: "I told her, go, I'll be fine! I even made a joke. A good one.", vi: 'Em bảo chị, đi đi, em ổn mà! Em còn pha trò nữa. Mà trò hay lắm nhé.', mood: 'laugh' },
        { who: 'narr', vi: 'Mia đứng dậy, đọc bài phát biểu cho đàn vịt nghe. Cô lại dừng ở cuối trang ba.' },
        { who: 'them', en: 'They loved it. Tough crowd, ducks.', vi: 'Chúng nó mê lắm đấy. Khán giả vịt là khó tính lắm nhé.', mood: 'tease' },
        { who: 'you', en: 'Do you still want me there tomorrow?', vi: 'Mai em vẫn muốn anh tới chứ?' },
        { who: 'them', en: 'Sure! I mean, if you want.', vi: 'Có chứ! Ý em là, nếu anh muốn.', mood: 'happy' },
        { who: 'them', en: 'Will you sit in the front row? So I can look at you?', vi: 'Anh ngồi hàng đầu nhé? Để em nhìn thấy anh?', mood: 'gentle' },
      ],
      choice: {
        after: 4,
        q: 'Mia cười, nhưng không nhìn bạn. Bạn nói gì?',
        options: [
          {
            id: 'friend-date-6-a',
            en: 'And were you fine?',
            vi: 'Thế lúc đó em có ổn không?',
            points: 20,
            reply: [{ who: 'them', en: "No. I wasn't. I've never told her that.", vi: 'Không. Em không ổn. Em chưa bao giờ nói với chị.', mood: 'sad' }],
          },
          {
            id: 'friend-date-6-b',
            en: 'What was the joke?',
            vi: 'Trò đó là gì thế?',
            points: 15,
            reply: [{ who: 'them', en: 'I said, great, now I get your room. She laughed. I cried in it.', vi: 'Em bảo, hay quá, giờ phòng chị là của em. Chị cười. Còn em vào đó khóc.', mood: 'wistful' }],
          },
          {
            id: 'friend-date-6-c',
            en: 'That was a long time ago, though.',
            vi: 'Chuyện cũng lâu lắm rồi mà.',
            points: 0,
            reply: [{ who: 'them', en: "Yeah. Funny how it doesn't feel like it.", vi: 'Vâng. Lạ là em chẳng thấy lâu gì cả.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'friend-date-7',
      title: 'Hẹn hò lần bảy: chuyến mười giờ mười lăm',
      scene: 'Hơn mười giờ đêm ở bến xe. Đám cưới đã xong, hai người vừa từ sân bay về, vali còn dính hoa giấy, chờ chuyến cuối về nhà.',
      // the key line (7): "I'm good" is a no, not "I'm well"; heard as well, leaving her there is the miss, with a second
      // chance on the bus. `left-mia`: he stayed on it (dates 8 and 9)
      lines: [
        { who: 'them', en: 'So! Great wedding. Good cake. Nobody fell in the pool.', vi: 'Thế là xong! Đám cưới tuyệt vời. Bánh ngon. Chẳng ai rơi xuống hồ bơi.', mood: 'tease' },
        { who: 'you', en: "Mia. You haven't stopped joking since the airport.", vi: 'Mia. Từ sân bay về tới giờ em cứ pha trò suốt.' },
        { who: 'narr', vi: 'Mia ngồi xuống băng ghế ở trạm. Tiếng cười tắt hẳn.' },
        { who: 'them', en: 'I got to page four, and I looked at her, and I froze.', vi: 'Tới trang bốn, em nhìn chị, và em cứng người.', mood: 'sad' },
        { who: 'them', en: 'So I did the bit about the dog. Everybody laughed. She did, too.', vi: 'Nên em kể luôn chuyện con chó. Ai cũng cười. Chị em cũng cười.', mood: 'sad' },
        { who: 'them', en: 'It says the house got so quiet when she left, I had to get loud.', vi: 'Trang đó viết là chị đi rồi, nhà im quá, nên em phải ồn ào lên.', mood: 'cry' },
        { who: 'other', as: 'station', en: 'Last bus. Ten fifteen.', vi: 'Chuyến cuối. Mười giờ mười lăm.' },
        { who: 'them', en: "No, no, I'm good! You go.", vi: 'Thôi, thôi, em ổn! Anh đi đi.', mood: 'happy' },
        { who: 'you', en: "You can still tell her. It's not too late.", vi: 'Em vẫn nói với chị được mà. Chưa muộn đâu.' },
        { who: 'them', en: "You think so? I don't even know how to start.", vi: 'Anh nghĩ thế à? Em còn chẳng biết bắt đầu thế nào.', mood: 'moved' },
        { who: 'narr', vi: 'Điện thoại Mia sáng lên: chị gọi. Mia nhìn màn hình thật lâu, rồi úp máy xuống.' },
      ],
      choice: {
        after: 7,
        hear: [7],
        q: 'Sam giữ cửa xe. Mia vẫn ngồi trên băng ghế. Bạn làm gì?',
        options: [
          {
            id: 'friend-date-7-d',
            act: 'stay',
            en: "Then I'm good, too.",
            vi: 'Vậy anh cũng ổn.',
            points: 20,
            heard: true,
            reply: [
              { who: 'narr', vi: 'Bạn dựng vali lại, ngồi xuống cạnh cô.' },
              { who: 'other', as: 'station', en: 'I can wait. Four minutes.', vi: 'Tôi đợi được. Bốn phút.' },
              { who: 'them', en: 'He never waits. For anybody.', vi: 'Anh ấy có đợi ai bao giờ đâu. Không ai cả.', mood: 'moved' },
            ],
          },
          {
            id: 'friend-date-7-e',
            en: "Okay. Glad you're good. Text me when you're home.",
            vi: 'Ừ. Em ổn là anh mừng. Về tới nhà nhắn anh nhé.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Will do! Night night!', vi: 'Vâng ạ! Ngủ ngon nha!', mood: 'happy' },
              { who: 'other', as: 'station', en: "She's not coming?", vi: 'Cô ấy không lên à?' },
            ],
            then: {
              id: 'door',
              after: 1,
              q: 'Bạn đã lên xe. Sam chưa đóng cửa, nhìn bạn qua gương. Bạn làm gì?',
              options: [
                {
                  id: 'friend-date-7-e1',
                  act: 'leave',
                  vi: 'Lắc đầu, ngồi xuống ghế. Cô ấy bảo ổn mà.',
                  points: -10,
                  sets: ['left-mia'],
                  rejoin: 'end',
                  reply: [{ who: 'narr', vi: 'Xe chạy. Qua cửa kính, bạn thấy Mia vẫy tay, cười, rồi thôi cười.' }],
                },
                {
                  id: 'friend-date-7-e2',
                  act: 'stay',
                  en: "Hang on, Sam. I'm getting off.",
                  vi: 'Khoan đã, Sam. Tôi xuống.',
                  points: 10,
                  reply: [{ who: 'them', en: "You came back. I said I'm good.", vi: 'Anh quay lại. Em bảo em ổn rồi mà.', mood: 'moved' }],
                },
              ],
            },
          },
          {
            id: 'friend-date-7-f',
            act: 'touch',
            en: "You don't have to be good. Not with me.",
            vi: 'Em đâu cần phải ổn. Với anh thì không cần.',
            points: 15,
            heard: true,
            reply: [
              { who: 'narr', vi: 'Mia vùi mặt vào vai bạn. Lần này cô khóc, mà không có bộ phim nào cả.', mood: 'cry' },
              { who: 'other', as: 'station', en: "I'll check the tires. Take your time.", vi: 'Tôi đi xem lốp xe. Cứ từ từ.' },
            ],
          },
        ],
      },
    },
    {
      id: 'friend-date-8',
      title: 'Hẹn hò lần tám: mấy cái thùng giấy',
      scene: 'Tối thứ Sáu, đêm xem phim. Cửa nhà Mia mở sẵn. Bên trong, Leo đang dán thùng giấy, cạnh ba mươi chiếc khăn đã xếp gọn.',
      // two branch points: the key line (7), "couldn't" heard as "could", asks to be answered with a phone call; then what the
      // learner says to her (the scene's first choice, kept under the scene id as before). `stay-yes`: he asked her to stay and
      // got one more yes (date 9)
      lines: [
        { who: 'other', as: 'square', en: 'She sat there till midnight. Sam drove back for her.', vi: 'Cô ấy ngồi đó tới nửa đêm. Sam phải lái xe quay lại đón.', if: 'left-mia' },
        { who: 'them', en: "It's fine! I love buses!", vi: 'Không sao mà! Em mê xe buýt lắm!', mood: 'nervous', if: 'left-mia' },
        { who: 'you', en: "What's all this?", vi: 'Mấy thứ này là sao?' },
        { who: 'other', as: 'square', en: "She didn't tell you. She told me three weeks ago.", vi: 'Cô ấy chưa nói với cậu. Cô ấy nói với tôi từ ba tuần trước rồi.' },
        { who: 'them', en: 'I was gonna tell you! After the movie. Or next week.', vi: 'Em định nói với anh mà! Xem phim xong. Hoặc tuần sau.', mood: 'flustered' },
        { who: 'them', en: 'My sister asked me to come and live near her. And I said yes.', vi: 'Chị rủ em qua sống gần chị. Và em đã đồng ý.', mood: 'sad' },
        { who: 'them', en: "She was so happy. I couldn't say no.", vi: 'Chị vui lắm. Em không nói không được.', mood: 'cry' },
        { who: 'them', en: 'I made everybody happy. So why do I feel sick?', vi: 'Em làm ai cũng vui hết. Thế sao em lại khó chịu thế này?', mood: 'sad' },
        { who: 'them', en: "Can you both go? I can't be funny tonight. I've got nothing.", vi: 'Hai người về được không? Tối nay em không pha trò nổi. Em cạn rồi.', mood: 'hurt', unless: 'stay-yes' },
        { who: 'narr', vi: 'Mia đóng cửa. Lần đầu tiên, đêm xem phim chẳng có bộ phim nào.', unless: 'stay-yes' },
        { who: 'them', en: 'So! Who wants a movie? I want a movie!', vi: 'Nào! Ai muốn xem phim? Em muốn xem phim!', mood: 'happy', if: 'stay-yes' },
        { who: 'narr', vi: 'Phim chạy tới hết. Phim nào Mia cũng khóc. Tối nay cô không khóc lần nào.', if: 'stay-yes' },
      ],
      choice: {
        after: 7,
        q: 'Mia đứng giữa mấy cái thùng, tay xoắn chiếc khăn đỏ. Bạn nói gì?',
        options: [
          {
            id: 'friend-date-8-a',
            en: 'Forget her, and forget me. What do you want?',
            vi: 'Khoan nghĩ tới chị, khoan nghĩ tới anh. Em muốn gì?',
            points: 20,
            reply: [{ who: 'them', en: "What do I want? Nobody's ever asked me that.", vi: 'Em muốn gì á? Chưa ai từng hỏi em câu đó.', mood: 'surprised' }],
          },
          {
            id: 'friend-date-8-b',
            en: 'Please stay here with me.',
            vi: 'Ở lại đây với anh đi.',
            points: 0,
            sets: ['stay-yes'],
            reply: [
              { who: 'them', en: "Okay! Yeah. I'll stay, then.", vi: 'Vâng! Ừ. Vậy em ở lại.', mood: 'happy' },
              { who: 'other', as: 'square', en: "So now you're moving and you're staying.", vi: 'Vậy giờ cậu vừa chuyển đi vừa ở lại.' },
            ],
          },
          {
            id: 'friend-date-8-c',
            en: 'You told Leo and not me?',
            vi: 'Em nói với Leo mà không nói với anh?',
            points: -10,
            reply: [
              { who: 'other', as: 'square', en: "Don't put me in this. I'm holding a lamp.", vi: 'Đừng lôi tôi vào. Tôi đang bê cái đèn.' },
              { who: 'them', en: "Leo's easy to tell. Leo doesn't make that face.", vi: 'Nói với Leo dễ hơn. Leo không làm cái mặt đó.', mood: 'hurt' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'heard',
          after: 6,
          hear: [6],
          q: 'Leo thôi dán, nhìn bạn. Bạn làm gì?',
          options: [
            {
              id: 'friend-date-8-d',
              act: 'joke',
              en: "I know. I've met the owl.",
              vi: 'Anh biết. Anh gặp con cú rồi mà.',
              points: 15,
              heard: true,
              reply: [{ who: 'them', en: "He's in that box. I put a scarf on him.", vi: 'Nó ở trong thùng kia. Em quàng khăn cho nó rồi.', mood: 'moved' }],
            },
            {
              id: 'friend-date-8-e',
              en: "Then say it! Let's call her right now.",
              vi: 'Vậy thì nói đi! Mình gọi cho chị ngay bây giờ.',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: "I couldn't say no. I never can.", vi: 'Em không nói không được. Em có bao giờ nói được đâu.', mood: 'sad', careful: true },
                { who: 'other', as: 'square', en: 'Put the phone down, man.', vi: 'Cất điện thoại đi, ông ơi.' },
              ],
            },
            {
              id: 'friend-date-8-f',
              act: 'touch',
              vi: 'Lấy cuộn băng dính khỏi tay Leo, đặt xuống bàn.',
              points: 10,
              heard: true,
              reply: [{ who: 'other', as: 'square', en: 'Thank you. I hate this job.', vi: 'Cảm ơn. Tôi ghét việc này lắm.' }],
            },
          ],
        },
      ],
    },
    {
      id: 'friend-date-9',
      title: 'Hẹn hò lần chín: nếu anh muốn',
      scene: 'Gần tối, gió lớn trên đỉnh đồi. Bạn đã đợi bốn mươi phút với một bình trà. Có người đi lên, nhưng không phải Mia.',
      // the low point. The key line (8) is the "Yeah. Sure. If you want." of dates 4 and 5, word for word: it does not answer
      // the question. Taking it as a yes, or leaving her to guess, has one way back each; after the second miss: `mia-break`
      // (she comes to his door, friend-date-9b)
      lines: [
        { who: 'other', as: 'square', en: 'Oh. Hey. She asked you, too?', vi: 'Ồ. Chào. Cô ấy rủ cả cậu à?', unless: 'friend-date-8-c' },
        { who: 'other', as: 'square', en: 'Oh. Hey. Are we good? She asked you, too?', vi: 'Ồ. Chào. Tôi với cậu ổn chứ? Cô ấy rủ cả cậu à?', if: 'friend-date-8-c' },
        { who: 'you', en: 'What do you mean, too?', vi: 'Cả tôi là sao?' },
        { who: 'them', en: "Hey! You're both here! That's great! Isn't that great?", vi: 'Ê! Cả hai tới rồi! Tuyệt! Tuyệt không?', mood: 'excited', outfit: 'everyday' },
        { who: 'other', as: 'square', en: 'Mia. He thought it was a date.', vi: 'Mia. Cậu ấy tưởng đây là buổi hẹn hò.' },
        { who: 'them', en: "It is! It's a date! It's, like, a date with snacks.", vi: 'Đúng mà! Hẹn hò mà! Kiểu hẹn hò có đồ ăn vặt.', mood: 'nervous' },
        { who: 'them', en: "I said I'd stay, didn't I? I said yes! What else do you want?", vi: 'Em nói em ở lại rồi mà? Em gật rồi! Anh còn muốn gì nữa?', mood: 'hurt', if: 'stay-yes' },
        { who: 'you', en: "I don't know what your yes means, Mia. Do you want a break?", vi: 'Anh không biết cái gật của em nghĩa là gì, Mia. Em có muốn tạm dừng không?' },
        { who: 'them', en: 'Yeah. Sure. If you want.', vi: 'Ừ. Được. Nếu anh muốn.', mood: 'happy' },
      ],
      choice: {
        after: 5,
        q: 'Leo nhìn bạn. Mia nhìn cả hai, vẫn cười. Bạn nói gì?',
        options: [
          {
            id: 'friend-date-9-d',
            en: 'It was supposed to be us, Mia.',
            vi: 'Đáng ra chỉ có hai đứa mình thôi, Mia.',
            points: 10,
            reply: [
              { who: 'them', en: 'I know! I know. He looked lonely, so I said yes.', vi: 'Em biết! Em biết. Nhìn cậu ấy cô đơn nên em gật.', mood: 'flustered' },
              { who: 'other', as: 'square', en: 'I was eating a sandwich.', vi: 'Lúc đó tôi đang ăn bánh mì.' },
              { who: 'narr', vi: 'Leo đặt hộp bài xuống cỏ rồi đi xuống đồi.' },
            ],
          },
          {
            id: 'friend-date-9-e',
            en: "It's fine. Sit down, Leo. There's tea.",
            vi: 'Không sao. Ngồi đi, Leo. Có trà.',
            points: 0,
            reply: [
              { who: 'other', as: 'square', en: "See, now you're doing it.", vi: 'Đấy, giờ tới lượt cậu làm thế.' },
              { who: 'other', as: 'square', en: "I'm going. Somebody say something true, okay?", vi: 'Tôi về đây. Ai đó nói một câu thật đi, nhé?' },
            ],
          },
          {
            id: 'friend-date-9-f',
            act: 'joke',
            en: 'Is Sam coming, too? He could bring the bus.',
            vi: 'Sam có tới không? Ảnh chở cả xe buýt lên được đấy.',
            points: -5,
            reply: [
              { who: 'them', en: "He can't. I asked.", vi: 'Anh ấy bận rồi. Em hỏi rồi.', mood: 'happy' },
              { who: 'other', as: 'square', en: 'Wow. Okay. Good night, you two.', vi: 'Chà. Rồi. Chúc hai người ngủ ngon.' },
            ],
          },
        ],
      },
      choices: [
        {
          id: 'break',
          after: 8,
          hear: [8],
          q: 'Bạn đáp thế nào?',
          options: [
            {
              id: 'friend-date-9-g',
              en: 'Okay. A break, then. Thanks for being honest.',
              vi: 'Ừ. Vậy mình tạm dừng. Cảm ơn em đã nói thật.',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: 'Sure! No problem! Any time!', vi: 'Dạ! Không có gì! Lúc nào cũng được!', mood: 'nervous' },
                { who: 'narr', vi: 'Cô quay đi buộc lại cái khăn. Buộc mãi không xong.' },
              ],
              then: {
                id: 'again',
                after: 1,
                q: 'Mia vẫn quay lưng lại. Bạn nói gì?',
                options: [
                  {
                    id: 'friend-date-9-g1',
                    en: "Come on. I'll walk you down.",
                    vi: 'Đi. Anh đưa em xuống.',
                    points: -10,
                    sets: ['mia-break'],
                    rejoin: 'end',
                    reply: [
                      { who: 'them', en: "No, no, I'm good! You go.", vi: 'Thôi, thôi, em ổn! Anh đi đi.', mood: 'happy' },
                      { who: 'narr', vi: 'Lần này bạn đi thật. Xuống tới đường mới nhớ mình từng nghe câu đó ở đâu.', unless: 'left-mia' },
                      { who: 'narr', vi: 'Bạn lại đi. Xuống tới đường mới nhớ mình từng nghe câu đó ở đâu.', if: 'left-mia' },
                    ],
                  },
                  {
                    id: 'friend-date-9-g2',
                    en: 'Mia. Look at me. Yes or no?',
                    vi: 'Mia. Nhìn anh này. Có hay không?',
                    points: 10,
                    reply: [{ who: 'them', en: "No. Okay? No. I don't want one.", vi: 'Không. Được chưa? Không. Em không muốn.', mood: 'cry' }],
                  },
                ],
              },
            },
            {
              id: 'friend-date-9-h',
              en: 'You said that to Tom. And Sam. Do you want it?',
              vi: 'Em nói y vậy với Tom. Với Sam. Còn em có muốn không?',
              points: 20,
              heard: true,
              reply: [
                { who: 'narr', vi: 'Gió thổi tuột khăn. Cô không nhặt.' },
                { who: 'them', en: 'No.', vi: 'Không.', mood: 'sad' },
                { who: 'them', en: "No! I don't want a break. I hate it! Why would you even ask me that?", vi: 'Không! Em không muốn dừng. Em ghét nó! Sao anh lại hỏi em câu đó?', mood: 'cry' },
                { who: 'them', en: 'Oh my gosh. I just said no.', vi: 'Trời ơi. Em vừa nói không kìa.', mood: 'surprised' },
              ],
            },
            {
              id: 'friend-date-9-i',
              act: 'quiet',
              vi: 'Im lặng, nhìn cô.',
              points: 0,
              reply: [{ who: 'them', en: 'Was that the wrong one? Which one do you want me to say?', vi: 'Câu đó sai rồi à? Anh muốn em nói câu nào?', mood: 'worried' }],
              then: {
                id: 'true',
                after: 0,
                q: 'Mia chờ bạn chọn giùm. Bạn nói gì?',
                options: [
                  {
                    id: 'friend-date-9-i1',
                    en: 'The true one.',
                    vi: 'Câu thật ấy.',
                    points: 15,
                    reply: [
                      { who: 'them', en: "Then no. No break. That's the true one.", vi: 'Vậy thì không. Không dừng gì hết. Đó là câu thật.', mood: 'cry' },
                      { who: 'them', en: "It's really windy up here for this, you know.", vi: 'Trên này gió quá, không hợp mấy chuyện này đâu nha.', mood: 'moved' },
                    ],
                  },
                  {
                    id: 'friend-date-9-i2',
                    en: 'Whatever makes you happy.',
                    vi: 'Sao em vui là được.',
                    points: -10,
                    sets: ['mia-break'],
                    rejoin: 'end',
                    reply: [
                      { who: 'them', en: "Great! Then I'm happy! Good talk!", vi: 'Tuyệt! Vậy em vui! Nói chuyện vui ghê!', mood: 'happy' },
                      { who: 'narr', vi: 'Cô chạy xuống đồi, vẫy tay suốt đường. Cái khăn hồng nằm lại trên cỏ.' },
                    ],
                  },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      // the make-up scene, only after the bad way of date 9: she does the making up, and it cannot go wrong
      id: 'friend-date-9b',
      if: 'mia-break',
      title: 'Mười một giờ đêm',
      scene: 'Mười một giờ đêm, trước cửa nhà bạn. Có tiếng đập cửa, rất to.',
      lines: [
        { who: 'narr', vi: 'Bạn mở cửa. Mia đứng đó, khăn quàng lệch một bên, thở hổn hển.' },
        { who: 'them', en: 'No.', vi: 'Không.', mood: 'determined' },
        { who: 'you', en: 'Mia?', vi: 'Mia?' },
        { who: 'them', en: "That's it. That's what I came to say. No. I meant no.", vi: 'Thế thôi. Em tới để nói vậy đó. Không. Ý em là không.', mood: 'determined' },
        { who: 'them', en: "I've been saying it on the bus. Ask Sam.", vi: 'Em tập nói suốt trên xe buýt. Anh hỏi Sam mà xem.', mood: 'flustered' },
        { who: 'you', en: "I heard the words up there. I didn't hear you.", vi: 'Trên đồi anh chỉ nghe chữ. Anh không nghe ra em.' },
        { who: 'them', en: "Can I come in? It's freezing, and I'd like to say yes to something.", vi: 'Cho em vào nhà nhé? Lạnh cóng rồi, mà em cũng muốn gật với một thứ gì đó.', mood: 'gentle' },
      ],
      choice: {
        after: 4,
        q: 'Mia đứng chờ, hai tay nắm chặt đầu khăn. Bạn nói gì?',
        options: [
          {
            id: 'friend-date-9b-a',
            en: 'Say it one more time.',
            vi: 'Nói lại lần nữa đi.',
            points: 15,
            reply: [{ who: 'them', en: "No! No, no, no. Oh, it's so good.", vi: 'Không! Không, không, không. Ôi, đã quá.', mood: 'laugh' }],
          },
          {
            id: 'friend-date-9b-b',
            en: "So, you don't want a break?",
            vi: 'Vậy là, em không muốn tạm dừng?',
            points: 5,
            reply: [{ who: 'them', en: 'No! Keep up!', vi: 'Không! Theo cho kịp đi chứ!', mood: 'laugh' }],
          },
          {
            id: 'friend-date-9b-c',
            en: "I should've asked you twice.",
            vi: 'Đáng lẽ anh phải hỏi em hai lần.',
            points: 15,
            reply: [{ who: 'them', en: "Yeah. You should've. Ask me everything twice.", vi: 'Ừ. Đáng lẽ thế. Chuyện gì cũng hỏi em hai lần nhé.', mood: 'moved' }],
          },
        ],
      },
    },
    {
      id: 'friend-date-10',
      title: 'Hẹn hò lần mười: đêm không có phim',
      scene: 'Tối thứ Ba ở nhà Mia. Khăn đã treo lại trên móc, con cú gỗ đứng trên kệ. Màn hình tắt.',
      lines: [
        { who: 'you', en: 'What are we watching tonight?', vi: 'Tối nay mình xem gì?' },
        { who: 'them', en: 'Nothing. I called my sister.', vi: 'Không xem gì cả. Em gọi cho chị rồi.', mood: 'gentle' },
        { who: 'them', en: "I said, I'm not moving. And I missed you so much.", vi: 'Em nói, em không chuyển đâu. Mà em nhớ chị lắm.', mood: 'moved' },
        { who: 'them', en: "I read her page four. All of it. She's coming next year.", vi: 'Em đọc trang bốn cho chị nghe. Đọc hết. Sang năm chị qua chơi.', mood: 'relieved' },
        { who: 'narr', vi: 'Có tiếng gõ cửa. Leo thò đầu vào, tay ôm hộp bài.' },
        { who: 'other', as: 'square', en: "Hey, Mia. It's Tuesday.", vi: 'Chào Mia. Thứ Ba rồi.' },
        { who: 'them', en: 'No!', vi: 'Không!', mood: 'determined' },
        { who: 'other', as: 'square', en: 'No?', vi: 'Không á?' },
        { who: 'them', en: "No! I'm busy! I love you! Go away!", vi: 'Không! Mình bận! Mình quý cậu lắm! Về đi!', mood: 'laugh' },
        { who: 'other', as: 'square', en: 'Finally.', vi: 'Cuối cùng cũng nói được.' },
        { who: 'other', as: 'square', en: "And you. Okay. You're okay.", vi: 'Còn cậu. Ừ. Cậu được đấy.', if: 'leo-cold' },
        { who: 'narr', vi: 'Cửa đóng lại. Một phút trôi qua, rồi hai phút. Mia không pha trò lần nào.' },
        { who: 'them', en: "Okay. This is page five. I wrote it myself. It's one line.", vi: 'Rồi. Đây là trang năm. Em tự viết đấy. Có một dòng thôi.', mood: 'nervous' },
        { who: 'them', en: "I love you. That's it. That's not a bit.", vi: 'Em yêu anh. Thế thôi. Không phải trò đùa đâu.', mood: 'love' },
        { who: 'them', en: "Okay, that's enough being serious. Pizza? It'll be here by midnight.", vi: 'Thôi, nghiêm túc thế đủ rồi. Pizza nhé? Chắc nửa đêm là tới.', mood: 'tease' },
      ],
      choice: {
        after: 13,
        q: 'Lần đầu tiên, Mia nói thật mà không pha trò. Bạn trả lời sao?',
        options: [
          {
            id: 'friend-date-10-a',
            en: "I love you too. That's my whole speech.",
            vi: 'Anh cũng yêu em. Bài phát biểu của anh chỉ có thế.',
            points: 20,
            reply: [{ who: 'them', en: "Short. Beautiful. Ten out of ten. I'm crying.", vi: 'Ngắn. Hay. Mười điểm. Em khóc đây.', mood: 'moved' }],
          },
          {
            id: 'friend-date-10-b',
            en: "Read it again. I'm in the front row.",
            vi: 'Đọc lại đi em. Anh ngồi hàng đầu mà.',
            points: 20,
            reply: [{ who: 'them', en: "I love you. See? I didn't freeze.", vi: 'Em yêu anh. Thấy chưa? Em có cứng người đâu.', mood: 'love' }],
          },
          {
            id: 'friend-date-10-c',
            en: 'Can I keep that page?',
            vi: 'Cho anh giữ trang đó nhé?',
            points: 15,
            reply: [{ who: 'them', en: "It's yours. Don't let the owl eat it.", vi: 'Của anh đấy. Đừng để con cú ăn mất nhé.', mood: 'happy' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'friend-proposal',
    title: 'Chiếc khăn thứ ba mươi mốt',
    scene: 'Tối thứ Sáu, lại là đêm xem phim ở nhà Mia, lần này bạn mang theo một hộp quà nhỏ.',
    lines: [
      { who: 'them', en: 'Okay, your turn to pick the movie. No pressure.', vi: 'Rồi, đến lượt anh chọn phim. Không áp lực đâu.' },
      { who: 'you', en: "First, open this. Then we'll pick.", vi: 'Mở cái này trước đã. Rồi mình chọn phim.' },
      { who: 'them', en: "A scarf! Number thirty-one. Wait, there's something inside.", vi: 'Khăn quàng! Cái thứ ba mươi mốt. Khoan, bên trong có gì này.' },
      { who: 'narr', vi: 'Trong nếp khăn là một chiếc nhẫn.' },
      { who: 'you', en: "Mia, you're my favorite person. Will you marry me?", vi: 'Mia, em là người anh thương nhất. Em lấy anh nhé?' },
      { who: 'them', en: "Are you serious? Yes! Yes! I'm already crying!", vi: 'Anh nói thật à? Có! Có chứ! Em khóc rồi đây này!', cg: 'mia-cg-scarf-ring' },
      { who: 'you', en: 'You cry at everything.', vi: 'Cái gì em cũng khóc mà.' },
      { who: 'them', en: 'This one counts more. Now call my sister. Right now!', vi: 'Lần này đáng khóc hơn. Giờ gọi cho chị em đi. Ngay bây giờ!' },
    ],
  },
  vows: {
    id: 'friend-vows',
    title: 'Lời thề ở quảng trường',
    scene: 'Quảng trường giăng đèn dây, Mia mặc váy cưới, quàng thêm một chiếc khăn mỏng. Sau lời thề: chiếu ảnh cưới — khăn, đồi gió, trạm xe và chị gọi hình.',
    // wedding-day cinema: scarf / twin-tails / sister-call language
    cinema: [
      'mia-cg-wed-scarf',
      'mia-cg-wed-twins',
      'mia-cg-wed-doorstep',
      'mia-cg-wed-aisle',
      'mia-cg-wedding',
      'mia-cg-wed-sister',
      'mia-cg-wed-rings',
      'mia-cg-wed-kiss',
      'mia-cg-wed-confetti',
      'mia-cg-wed-toast',
      'mia-cg-wed-dance',
      'mia-cg-wed-hill',
      'mia-cg-wed-bus',
      'mia-cg-wed-lanterns',
      'mia-cg-wed-sunset',
      'mia-cg-wed-home',
    ],
    lines: [
      { who: 'them', en: '{name}, I wrote fifty speeches. This one is the shortest.', vi: '{name}, em viết năm mươi bài phát biểu rồi. Bài này ngắn nhất.', mood: 'gentle', pose: 'front', outfit: 'wedding' },
      { who: 'them', en: 'You make me laugh, and you water my plants. I love you.', vi: 'Anh làm em cười, và anh tưới cây cho em. Em yêu anh.', mood: 'moved', cg: 'mia-cg-wedding' },
      { who: 'you', en: 'Mia, I promise to pick good movies and always bring tissues.', vi: 'Mia, anh hứa sẽ chọn phim hay, và luôn mang theo khăn giấy.' },
      { who: 'you', en: 'And to love you more every day.', vi: 'Và yêu em nhiều hơn mỗi ngày.' },
      { who: 'narr', vi: 'Chị gái Mia gọi hình từ nước ngoài, khóc còn nhiều hơn cả cô dâu.' },
    ],
  },
  daily: [
    {
      id: 'friend-daily-1',
      title: 'Cái cây còn sống',
      scene: 'Mia đứng bên bậu cửa sổ, chỉ vào một chậu cây nhỏ.',
      lines: [
        { who: 'them', en: "Look! The plant's still alive. Day ten!", vi: 'Nhìn này! Cái cây vẫn sống. Ngày thứ mười rồi!' },
        { who: 'you', en: 'Because I water it.', vi: 'Vì anh tưới nó đấy.' },
        { who: 'them', en: "Teamwork. I'm counting it as mine.", vi: 'Làm việc nhóm mà. Em tính công cho em.' },
      ],
    },
    {
      id: 'friend-daily-2',
      title: 'Tối nay xem gì',
      scene: 'Mia ôm chăn ra sofa, điều khiển ti vi trong tay.',
      lines: [
        { who: 'them', en: 'Movie tonight? Your turn to pick.', vi: 'Tối nay xem phim nhé? Đến lượt anh chọn.' },
        { who: 'you', en: 'A comedy. So you only cry a little.', vi: 'Phim hài. Để em chỉ khóc một chút thôi.' },
        { who: 'them', en: 'No promises.', vi: 'Không hứa trước đâu.' },
      ],
    },
    {
      id: 'friend-daily-3',
      title: 'Pizza lại muộn',
      scene: 'Đã gần chín giờ tối, bụng hai người cùng réo.',
      lines: [
        { who: 'them', en: 'I ordered pizza an hour ago.', vi: 'Em gọi pizza từ một tiếng trước rồi.' },
        { who: 'you', en: 'Some things never change.', vi: 'Có những thứ chẳng bao giờ đổi.' },
        { who: 'them', en: 'Want some cereal while we wait?', vi: 'Ăn tạm ngũ cốc trong lúc chờ nhé?' },
      ],
    },
    {
      id: 'friend-daily-4',
      title: 'Cái khăn xanh',
      scene: 'Mia lục tung tủ quần áo, khăn quàng rơi đầy sàn.',
      lines: [
        { who: 'them', en: '{name}, have you seen my blue scarf?', vi: '{name}, anh có thấy cái khăn xanh của em đâu không?' },
        { who: 'you', en: 'Which one? You have forty now.', vi: 'Cái nào? Giờ em có bốn mươi cái rồi.' },
        { who: 'them', en: 'The blue one with the tiny stars.', vi: 'Cái màu xanh có mấy ngôi sao bé xíu ấy.' },
        { who: 'you', en: "It's on your neck.", vi: 'Nó đang ở trên cổ em đấy.' },
      ],
    },
    {
      id: 'friend-daily-5',
      title: 'Một ngày tệ',
      scene: 'Mia về nhà, thả túi xuống sàn, ngồi phịch xuống ghế.',
      lines: [
        { who: 'them', en: 'Bad day at work. Like, really bad.', vi: 'Hôm nay ở chỗ làm tệ lắm. Tệ thật sự ấy.' },
        { who: 'you', en: 'Big bubble tea?', vi: 'Một ly trà sữa trân châu thật to nhé?' },
        { who: 'them', en: 'The biggest. You know me.', vi: 'To nhất luôn. Anh hiểu em mà.' },
      ],
    },
    {
      id: 'friend-daily-6',
      title: 'Chị gọi',
      scene: 'Điện thoại của Mia đổ chuông, màn hình hiện ảnh chị gái.',
      lines: [
        { who: 'them', en: "My sister's calling. She wants to see you.", vi: 'Chị em gọi này. Chị muốn gặp anh.' },
        { who: 'you', en: 'Me? Again? Okay, hold on. My hair!', vi: 'Anh á? Lại nữa à? Khoan đã. Tóc anh!' },
        { who: 'them', en: "She says hi. And she says you're on mute.", vi: 'Chị chào anh đấy. Mà chị bảo anh đang tắt tiếng kìa.' },
      ],
    },
    {
      id: 'friend-daily-7',
      title: 'Ở nhà thôi',
      scene: 'Tối thứ Bảy, ngoài trời lất phất mưa.',
      lines: [
        { who: 'them', en: 'Can we stay in tonight? Just us?', vi: 'Tối nay mình ở nhà nhé? Chỉ hai đứa mình thôi?' },
        { who: 'you', en: 'Blanket, sofa, and that movie you love?', vi: 'Chăn, sofa, và bộ phim em thích?' },
        { who: 'them', en: 'You know me too well.', vi: 'Anh hiểu em quá rồi đấy.' },
      ],
    },
    {
      id: 'friend-daily-8',
      title: 'Nhà vui nhất phố',
      scene: 'Bà Grace vẫy tay chào qua hàng rào, rồi quay vào nhà.',
      lines: [
        { who: 'them', en: 'Grace says our house is the happiest on the street.', vi: 'Bà Grace bảo nhà mình là nhà vui nhất phố.' },
        { who: 'you', en: "That's because you sing in the shower.", vi: 'Tại em hát trong lúc tắm đấy.' },
        { who: 'them', en: 'Badly. Very badly.', vi: 'Hát dở. Dở lắm luôn.' },
        { who: 'you', en: "That's my favorite part.", vi: 'Đó lại là đoạn anh thích nhất.' },
      ],
    },
  ],
};
