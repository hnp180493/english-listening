// clinic · Kim: courtship, wedding and married life (contract: core/town/romanceTypes.ts Suitor).
// Builds on her arc (data/stories/clinic.ts): the sore throat and "drink lots of water", iced lattes as "sugar in a cup",
// five cups of green tea ("do as I say, not as I do"), the hay fever pills (twice a day, with food), the twisted ankle,
// her six o'clock runs round the park, the fruit basket, the sunflowers she plants for her grandma, who worked in a
// clinic too. After her yes she says "em" and he says "anh".
// Dates 4-10 (docs/drafts/dates-drama-clinic.md, approved 2026-12-22; written by a model, read by nobody with medical
// training): Grace has heart trouble, Kim has known for three weeks and may not say so. Date 4: Grace at the door with no
// keys, "I'd tell you if I could" (no-ask). Date 5: Kim out of Grace's house at nine at night, "doing roses"
// (grace-pushed). Date 6: Grace goes down in the market, the learner must hear Kim's orders right, then learns she knew;
// shouting at her ends it (clinic-bad-6), made up on the bench of 6b. She never says sorry: she was not wrong. Date 7: Grace
// has the learner keep a secret from Kim (told-kim). Date 8: an old patient she will
// not name made her promise the same about his wife, whose thank-you basket comes every year (the fruit basket of her
// arc). Date 9: she goes to tell Mrs. Walsh; not hearing that
// she wants to go in alone keeps her at the gate (clinic-bad-9, told on date 10). Date 10: Grace, well again, takes her
// phone; "How are you, Kim?" and "I love you". Grace is told about as ill only here, never in the street. Kim's first-year
// mistake (data/gold/clinic.ts) stays that episode's secret and is not told here.
import type { Suitor } from '../../core/town/romanceTypes';

export const SUITOR: Suitor = {
  placeId: 'clinic',
  courtedBy: 'male',
  confess: {
    id: 'clinic-confess',
    title: 'Không phải đến khám',
    scene: 'Phòng khám vừa đóng cửa, Kim đang tắt đèn thì bạn gõ cửa, tay cầm một bó hướng dương.',
    lines: [
      { who: 'them', en: "Hi! We're closed, but are you okay? You look nervous.", vi: 'Chào! Hết giờ khám rồi, nhưng bạn ổn chứ? Trông bạn căng thẳng thế.' },
      { who: 'you', en: "I'm not sick. These are for you.", vi: 'Tôi không ốm. Hoa này tặng bạn.' },
      { who: 'them', en: "Sunflowers? They're my favorite.", vi: 'Hướng dương á? Hoa tôi thích nhất đấy.' },
      { who: 'you', en: 'Kim, I like you. And not because you\'re my doctor.', vi: 'Kim, tôi thích bạn. Không phải vì bạn là bác sĩ của tôi đâu.' },
      { who: 'narr', vi: 'Kim cầm lấy cổ tay bạn, như đang bắt mạch.' },
      { who: 'them', en: "Your heart's beating really fast. Mine too, actually.", vi: 'Tim anh đập nhanh quá. Mà tim em cũng thế.', cg: 'kim-cg-pulse' },
      { who: 'them', en: 'I like you too, {name}. A lot.', vi: 'Em cũng thích anh, {name}. Nhiều lắm.' },
      { who: 'you', en: 'Is that your professional opinion?', vi: 'Đó là ý kiến chuyên môn của em à?' },
      { who: 'them', en: "Doctor's orders. Dinner with me on Friday.", vi: 'Lệnh của bác sĩ. Tối thứ Sáu đi ăn với em.' },
    ],
  },
  dates: [
    {
      id: 'clinic-date-1',
      title: 'Hẹn hò lần đầu: chạy bộ lúc sáu giờ',
      scene: 'Sáu giờ sáng, công viên còn sương, Kim đã khởi động xong từ lâu.',
      lines: [
        { who: 'them', en: "Morning! Ready for our first date? It's a run.", vi: 'Chào buổi sáng! Sẵn sàng cho buổi hẹn đầu chưa? Là chạy bộ đấy.' },
        { who: 'you', en: 'Most people go to dinner on a first date.', vi: 'Người ta hẹn đầu toàn đi ăn tối mà.' },
        { who: 'them', en: 'Dinner is later. Stretch first, remember?', vi: 'Ăn tối để sau. Khởi động trước đã, nhớ không?' },
        { who: 'narr', vi: 'Mới hết một vòng hồ, bạn đã thở không ra hơi.' },
        { who: 'you', en: 'Can we walk for a minute?', vi: 'Mình đi bộ một lúc được không?' },
        { who: 'them', en: 'Of course. Honestly, I like walking with you more.', vi: 'Tất nhiên. Thật ra em thích đi bộ với anh hơn.', cg: 'kim-cg-morning-run' },
        { who: 'them', en: "When I run alone, I think about work. With you, I don't.", vi: 'Chạy một mình thì em nghĩ chuyện công việc. Có anh thì không.' },
        { who: 'you', en: "So I'm good medicine?", vi: 'Vậy anh là thuốc tốt à?' },
        { who: 'them', en: 'The best. Twice a day, with food.', vi: 'Tốt nhất. Ngày hai lần, dùng cùng bữa ăn.' },
      ],
    },
    {
      id: 'clinic-date-2',
      title: 'Hẹn hò lần hai: ngủ quên ở rạp',
      scene: 'Tối thứ Bảy ở rạp phim, Kim vừa trực xong ca đêm hôm trước.',
      lines: [
        { who: 'them', en: "Sorry, I worked last night. But I'm wide awake. Totally.", vi: 'Xin lỗi, đêm qua em trực. Nhưng giờ em tỉnh như sáo. Hoàn toàn.' },
        { who: 'you', en: 'Are you sure? We can do this another day.', vi: 'Chắc không? Để hôm khác cũng được mà.' },
        { who: 'them', en: 'No way. Zoe saved us the best seats.', vi: 'Không đời nào. Zoe giữ cho mình chỗ đẹp nhất rồi.' },
        { who: 'narr', vi: 'Phim chiếu được mười lăm phút, đầu Kim đã tựa lên vai bạn. Cô ngủ say.', cg: 'kim-cg-asleep-shoulder' },
        { who: 'them', en: "Did I miss the whole movie? I'm so sorry.", vi: 'Em bỏ lỡ cả bộ phim à? Em xin lỗi nhiều.' },
        { who: 'you', en: 'You missed a lot. You snore, by the way.', vi: 'Em bỏ lỡ nhiều lắm. Mà em ngáy đấy.' },
        { who: 'them', en: 'I do not! Okay, maybe a little. Doctors get tired too.', vi: 'Làm gì có! Thôi được, chắc hơi hơi. Bác sĩ cũng biết mệt chứ.' },
      ],
      choice: {
        after: 3,
        q: 'Kim ngủ gục trên vai bạn. Bạn làm gì?',
        options: [
          {
            id: 'clinic-date-2-a',
            en: "Sleep well, Kim. I've got you.",
            vi: 'Ngủ ngon nhé, Kim. Có anh đây.',
            points: 20,
            reply: [{ who: 'narr', vi: 'Kim ngủ đến hết phim, tay vẫn nắm tay bạn.' }],
          },
          {
            id: 'clinic-date-2-b',
            en: "Want to go home? I'll walk you.",
            vi: 'Em muốn về không? Anh đưa em về.',
            points: 15,
            reply: [{ who: 'them', en: 'Mm. Yes, please. Sorry, {name}.', vi: 'Ừm. Về thôi. Em xin lỗi anh, {name}.' }],
          },
          {
            id: 'clinic-date-2-c',
            en: "Kim? Kim, wake up. The movie's really good.",
            vi: 'Kim? Kim ơi, dậy đi. Phim hay lắm đấy.',
            points: 0,
            reply: [{ who: 'them', en: "Mm? I'm awake. I saw everything.", vi: 'Hửm? Em thức mà. Em xem hết rồi.' }],
          },
        ],
      },
    },
    {
      id: 'clinic-date-3',
      title: 'Hẹn hò lần ba: vườn táo',
      scene: 'Chiều nắng ở vườn cây ăn quả, Kim xách một cái giỏ to.',
      lines: [
        { who: 'them', en: 'An apple a day keeps the doctor away. But not this doctor.', vi: 'Ngày một quả táo thì khỏi gặp bác sĩ. Nhưng bác sĩ này thì không đi đâu.' },
        { who: 'you', en: "Good. I don't want this doctor to go away.", vi: 'Tốt. Anh không muốn bác sĩ này đi đâu cả.' },
        { who: 'them', en: 'Smooth. Here, hold the basket.', vi: 'Khéo miệng ghê. Đây, cầm giỏ đi.' },
        { who: 'you', en: 'Can I ask you something? Why did you become a doctor?', vi: 'Anh hỏi cái này nhé? Sao em lại làm bác sĩ?' },
        { who: 'them', en: 'My grandma. She worked at a clinic and knew everyone\'s name.', vi: 'Vì bà em. Bà làm ở phòng khám, biết tên từng người.' },
        { who: 'them', en: 'I wanted to be like her. Someone people trust.', vi: 'Em muốn được như bà. Một người ai cũng tin cậy.', cg: 'kim-cg-orchard' },
        { who: 'you', en: 'Well, this whole town trusts you. Me too.', vi: 'Thì cả thị trấn này tin em. Cả anh nữa.' },
        { who: 'narr', vi: 'Kim cúi xuống nhặt táo, nhưng bạn vẫn kịp thấy cô đỏ mặt.' },
      ],
    },
  ],
  // Dates 4-10 (Suitor.moreDates, docs/town.md §15): the outline is at the top of this file.
  moreDates: [
    {
      id: 'clinic-date-4',
      title: 'Hẹn hò lần bốn: khám cho bác sĩ',
      scene: 'Phòng khám vừa hết khách. Kim ngồi trên giường khám, còn bạn đeo ống nghe của cô. Trên nóc tủ có một cái giỏ mây rỗng.',
      // the key line (8) turns on "I'd" / "I'll": she would tell him if she could; heard as "I'll tell you", waiting for
      // the story over dinner is the miss
      lines: [
        { who: 'them', en: "Okay, doctor. I'm all yours. So, what's wrong with me?", vi: 'Rồi, bác sĩ. Em giao cho anh đấy. Em bị gì nào?', mood: 'tease', outfit: 'work' },
        { who: 'you', en: "Let's see. When did you last eat something?", vi: 'Để xem nào. Lần cuối em ăn gì là lúc nào?' },
        { who: 'them', en: 'I had an apple. That was, um, yesterday.', vi: 'Em ăn một quả táo. Hình như là, ừm, hôm qua.', mood: 'thinking' },
        { who: 'you', en: "And when did anybody last ask how you're feeling?", vi: 'Thế lần cuối có người hỏi em thấy thế nào là lúc nào?' },
        { who: 'narr', vi: 'Cửa hé mở. Bà Grace ló đầu vào, thấy bạn thì khựng lại. Kim gấp vội một tập hồ sơ.' },
        { who: 'other', as: 'home', en: "Oh! Don't mind me, dear. I was only bringing the keys.", vi: 'Ôi! Cứ kệ bà, cháu ạ. Bà chỉ mang chìa khóa tới thôi.' },
        { who: 'you', en: 'What keys, Grace?', vi: 'Chìa khóa nào hả bà?' },
        { who: 'other', as: 'home', en: 'Silly me. I must have left them at home. Good night!', vi: 'Bà lẩm cẩm quá. Chắc bà để quên ở nhà rồi. Chào hai đứa nhé!' },
        { who: 'them', en: "I'd tell you if I could.", vi: 'Kể được thì em kể rồi.', mood: 'serious' },
      ],
      choice: {
        after: 3,
        q: 'Kim nhìn cái giỏ mây rỗng rất lâu. Bạn nói gì?',
        options: [
          {
            id: 'clinic-date-4-a',
            en: "What's in the basket?",
            vi: 'Trong giỏ có gì thế?',
            points: 0,
            reply: [{ who: 'them', en: "Nothing. It's just a basket. Give me my stethoscope back.", vi: 'Có gì đâu. Cái giỏ thôi mà. Trả ống nghe cho em.', mood: 'flustered' }],
          },
          {
            id: 'clinic-date-4-b',
            en: "You need a sandwich. That's my diagnosis.",
            vi: 'Em cần một cái bánh mì kẹp. Anh chẩn đoán thế.',
            points: 15,
            reply: [{ who: 'them', en: "That's a very good diagnosis. Is there cheese in it?", vi: 'Chẩn đoán chuẩn đấy. Có phô mai không?', mood: 'laugh' }],
          },
          {
            id: 'clinic-date-4-c',
            en: "I'm asking now. How are you, Kim?",
            vi: 'Giờ anh hỏi đây. Em thấy thế nào, Kim?',
            points: 20,
            reply: [{ who: 'them', en: 'Tired. Wow. I never say that out loud.', vi: 'Mệt. Ôi. Em chưa bao giờ nói ra thành lời.', mood: 'moved' }],
          },
        ],
      },
      choices: [
        {
          id: 'keys',
          after: 8,
          hear: [8],
          q: 'Kim nói xong thì với tay lấy áo khoác. Bạn nói gì?',
          options: [
            {
              id: 'clinic-date-4-d',
              en: 'Great. Tell me over dinner.',
              vi: 'Hay quá. Ăn tối rồi kể anh nghe nhé.',
              points: -5,
              heard: false,
              reply: [
                { who: 'them', en: "Over dinner? No, that's not what I said.", vi: 'Lúc ăn tối á? Không, em đâu có nói thế.', mood: 'confused' },
                { who: 'them', en: "I would tell you if I could. But I can't.", vi: 'Nếu kể được thì em sẽ kể. Nhưng em không kể được.', mood: 'serious', careful: true },
              ],
              then: {
                id: 'again',
                after: 1,
                q: 'Kim nói lại, chậm hơn. Giờ bạn nói gì?',
                options: [
                  {
                    id: 'clinic-date-4-d1',
                    en: "Oh. Sorry. Then I won't ask.",
                    vi: 'À. Anh xin lỗi. Vậy anh không hỏi nữa.',
                    points: 10,
                    sets: ['no-ask'],
                    reply: [{ who: 'them', en: "It's okay. Come on, I'm starving.", vi: 'Không sao đâu. Đi thôi, em đói lắm rồi.', mood: 'relieved' }],
                  },
                  {
                    id: 'clinic-date-4-d2',
                    en: "You can tell me. I won't tell anyone.",
                    vi: 'Em cứ kể anh nghe. Anh không nói với ai đâu.',
                    points: -5,
                    reply: [{ who: 'them', en: "That's what everybody says. Get your coat.", vi: 'Ai cũng nói thế cả. Lấy áo khoác đi anh.', mood: 'sad' }],
                  },
                ],
              },
            },
            {
              id: 'clinic-date-4-e',
              en: "Then I won't ask.",
              vi: 'Vậy anh không hỏi nữa.',
              points: 20,
              heard: true,
              sets: ['no-ask'],
              reply: [{ who: 'them', en: "Thank you. You don't know how much that helps.", vi: 'Cảm ơn anh. Anh không biết thế là giúp em nhiều cỡ nào đâu.', mood: 'moved' }],
            },
            {
              id: 'clinic-date-4-f',
              en: "That's okay. You look tired, though.",
              vi: 'Không sao. Mà trông em mệt lắm đấy.',
              points: 15,
              heard: true,
              reply: [{ who: 'them', en: 'Tired and hungry. So what do I owe you, doctor? Dinner?', vi: 'Vừa mệt vừa đói. Thế em nợ bác sĩ bao nhiêu đây? Một bữa tối nhé?', mood: 'tease' }],
            },
          ],
        },
      ],
    },
    {
      id: 'clinic-date-5',
      title: 'Hẹn hò lần năm: hoa hồng lúc chín giờ tối',
      scene: 'Chín giờ tối, trên con đường trước nhà bà Grace. Kim hẹn ăn tối với bạn lúc tám giờ. Cặp lồng súp trên tay bạn đã nguội ngắt.',
      lines: [
        { who: 'you', en: "Sam! Have you seen Kim? She's an hour late.", vi: 'Sam ơi! Anh có thấy Kim đâu không? Cô ấy trễ một tiếng rồi.' },
        { who: 'other', as: 'station', en: "Doctor? Saw her. She's at Grace's.", vi: 'Bác sĩ hả? Có thấy. Ở nhà bà Grace.' },
        { who: 'narr', vi: 'Cửa nhà bà Grace mở. Kim bước ra, vai đeo túi khám bệnh, thấy bạn thì đứng sững.' },
        { who: 'them', en: 'Oh. Hi! Roses. We were, um, doing roses.', vi: 'Ơ. Chào anh! Hoa hồng. Bà với em đang, ừm, làm vườn hồng.', mood: 'flustered', outfit: 'work' },
        { who: 'other', as: 'home', en: "She's got a lovely hand with them, dear. Good night!", vi: 'Con bé trồng hoa mát tay lắm, cháu ạ. Chào hai đứa nhé!' },
        { who: 'them', en: "It's gonna be fine. I always say that, and then I go check again.", vi: 'Sẽ ổn thôi mà. Lần nào em cũng nói thế, rồi em lại đi xem lại.', mood: 'wistful' },
        { who: 'you', en: 'Your hands are freezing. Sit down and have some soup.', vi: 'Tay em lạnh cóng rồi. Ngồi xuống ăn chút súp đi.' },
        { who: 'them', en: "It's cold. It's the best thing I've had all day.", vi: 'Súp nguội rồi. Mà là món ngon nhất em ăn hôm nay.', mood: 'relieved' },
        { who: 'narr', vi: 'Kim ăn hết cặp lồng súp ngay trên bậc thềm. Ba lần, cô ngoái lại nhìn cửa sổ nhà bà Grace.' },
      ],
      choice: {
        after: 4,
        q: 'Trời tối đen, mà tay Kim chẳng dính tí đất nào. Bạn làm gì?',
        options: [
          {
            id: 'clinic-date-5-d',
            en: "At nine o'clock? In the dark?",
            vi: 'Lúc chín giờ tối á? Tối om thế này?',
            points: -5,
            reply: [
              { who: 'them', en: "They're night roses.", vi: 'Hồng này trồng ban đêm.', mood: 'flustered' },
              { who: 'them', en: "Please don't. Not tonight.", vi: 'Anh đừng hỏi. Tối nay thì đừng.', mood: 'sad' },
            ],
          },
          {
            id: 'clinic-date-5-e',
            en: "Your dinner's cold. Come on.",
            vi: 'Bữa tối của em nguội rồi. Đi thôi.',
            points: 15,
            reply: [{ who: 'them', en: "You waited for me? You should've started without me.", vi: 'Anh đợi em à? Đáng lẽ anh cứ ăn trước đi chứ.', mood: 'moved' }],
          },
          {
            id: 'clinic-date-5-f',
            en: 'Grace? What were you two really doing?',
            vi: 'Bà Grace ơi? Thật ra hai người vừa làm gì thế ạ?',
            points: -10,
            sets: ['grace-pushed'],
            reply: [
              { who: 'narr', vi: 'Bạn gõ cửa. Cửa chỉ hé ra một khe nhỏ.' },
              { who: 'other', as: 'home', en: 'What did she say? Roses. Yes. Roses.', vi: 'Nó bảo sao? Hoa hồng. Ừ. Hoa hồng.' },
              { who: 'them', en: 'Can you leave it alone? Please?', vi: 'Anh bỏ qua chuyện này được không? Em xin anh đấy.', mood: 'hurt' },
            ],
          },
        ],
      },
    },
    {
      id: 'clinic-date-6',
      title: 'Hẹn hò lần sáu: túi bên trái',
      scene: 'Phiên chợ giữa trưa ở quảng trường, nắng gắt. Bà Grace ngồi bán hoa hồng bên đài phun nước. Bạn và Kim ghé lại.',
      // the key line (3) turns on "can't" / "can": Grace must not lie down; heard as "can", laying her down is the miss,
      // and it is what anybody would do. The second choice: shouting at Kim ends the date (clinic-bad-6, made up in 6b)
      lines: [
        { who: 'them', en: "Grace, you're sitting in the sun. We talked about this.", vi: 'Bà Grace, bà ngồi giữa nắng kìa. Mình nói chuyện này rồi mà.', mood: 'worried', outfit: 'everyday' },
        { who: 'other', as: 'home', en: 'We talk about a lot of things, dear. Oh. Oh, how silly.', vi: 'Mình nói nhiều chuyện lắm, cháu ạ. Ôi. Ôi, vớ vẩn thật.' },
        { who: 'narr', vi: 'Giỏ hoa rơi. Grace túm lấy tay áo bạn, trượt dần xuống bậc đá. Mặt bà tái xám, bà thở dốc từng hơi ngắn, cố ngồi thẳng lên.' },
        { who: 'them', en: "Okay, Grace, I'm here. {name}, she can't lie down.", vi: 'Rồi, bà Grace, cháu đây. {name}, bà không nằm được đâu.', mood: 'serious' },
        { who: 'them', en: "Her pills are in her left pocket. A little white box. Give it to me.", vi: 'Thuốc của bà ở túi bên trái. Cái hộp trắng nhỏ. Đưa cho em.', mood: 'determined' },
        { who: 'narr', vi: 'Đúng là có cái hộp, trên nhãn ghi tên Grace: thuốc Kim kê riêng cho bà. Kim đưa bà một viên. Bà vẫn ngồi, ngậm thuốc, nhắm mắt. Môi bà hồng lại từ từ.' },
        { who: 'narr', vi: 'Có người trong chợ đã gọi xe cấp cứu, nhưng hai mươi phút nữa xe mới tới. Phòng khám chỉ cách đây hai phút. Kim quyết định đưa bà về đó đợi xe.' },
        { who: 'you', en: 'You knew which pocket.', vi: 'Em biết là túi nào.' },
        { who: 'them', en: 'Not now. The ambulance can meet us at the clinic.', vi: 'Không phải lúc này. Xe cấp cứu sẽ tới phòng khám gặp mình.', mood: 'serious' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Grace đang trượt khỏi tay bạn. Bạn làm gì?',
        options: [
          {
            id: 'clinic-date-6-d',
            en: "Lean on me, Grace. I've got you.",
            vi: 'Bà dựa vào cháu này. Cháu đỡ bà rồi.',
            points: 20,
            heard: true,
            reply: [
              { who: 'other', as: 'home', en: "You're very bony, dear.", vi: 'Cháu xương xẩu quá.' },
              { who: 'them', en: "Good. Just like that. Don't move.", vi: 'Tốt. Đúng thế. Đừng nhúc nhích.', mood: 'serious' },
            ],
          },
          {
            id: 'clinic-date-6-e',
            en: 'Here, Grace. Lie back on my coat.',
            vi: 'Đây, bà Grace. Bà nằm lên áo khoác cháu.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'No, no! She cannot lie down. Sit her up!', vi: 'Không, không! Bà không nằm được. Đỡ bà ngồi dậy!', mood: 'scared', careful: true }],
            then: {
              id: 'again',
              after: 0,
              q: 'Kim hét lên, từng chữ một. Giờ bạn làm gì?',
              options: [
                {
                  id: 'clinic-date-6-e1',
                  en: 'Up we go, Grace. Nice and slow.',
                  vi: 'Mình ngồi dậy nào, bà Grace. Từ từ thôi.',
                  points: 10,
                  reply: [{ who: 'them', en: 'There. Hold her there.', vi: 'Đó. Giữ bà như thế.', mood: 'serious' }],
                },
                {
                  id: 'clinic-date-6-e2',
                  en: 'But she needs to rest!',
                  vi: 'Nhưng bà cần nghỉ mà!',
                  points: -5,
                  reply: [{ who: 'them', en: 'She needs to breathe. Move.', vi: 'Bà cần thở. Tránh ra.', mood: 'angry' }],
                },
              ],
            },
          },
          {
            id: 'clinic-date-6-f',
            en: 'Tell me what to do!',
            vi: 'Em bảo anh phải làm gì đi!',
            points: 0,
            reply: [{ who: 'them', en: "Get behind her. You're a chair now.", vi: 'Ra sau lưng bà. Giờ anh là cái ghế.', mood: 'determined' }],
          },
        ],
      },
      choices: [
        {
          id: 'pocket',
          after: 8,
          q: 'Tay Grace vẫn nắm tay áo bạn. Bạn làm gì?',
          options: [
            {
              id: 'clinic-date-6-g',
              act: 'touch',
              vi: 'Nắm tay bà Grace, không hỏi nữa',
              points: 15,
              reply: [
                { who: 'other', as: 'home', en: 'Three weeks, dear. I made her swear.', vi: 'Ba tuần rồi, cháu ạ. Bà bắt nó thề.' },
                { who: 'them', en: "Grace, please don't talk.", vi: 'Bà Grace, bà đừng nói nữa.', mood: 'worried' },
                { who: 'other', as: 'home', en: "I'll talk if I like. Look at him, he's gone gray.", vi: 'Bà thích thì bà nói. Nhìn nó kìa, mặt xám ngoét.' },
                { who: 'narr', vi: 'Có tiếng còi xe buýt. Sam đỗ sát đài phun nước, cửa mở sẵn.' },
                { who: 'other', as: 'station', en: "Bus is here. Everybody's off.", vi: 'Xe tới rồi. Tôi mời khách xuống hết.' },
              ],
            },
            {
              id: 'clinic-date-6-h',
              en: 'How long have you known?',
              vi: 'Em biết bao lâu rồi?',
              points: 0,
              reply: [{ who: 'them', en: "I can't talk to you about that.", vi: 'Chuyện đó em không nói với anh được.', mood: 'serious' }],
              then: {
                id: 'known',
                after: 0,
                q: 'Kim không ngẩng lên. Ngón tay cô vẫn đặt trên cổ tay bà Grace. Bạn nói gì?',
                options: [
                  {
                    id: 'clinic-date-6-h1',
                    en: 'Okay. What does she need?',
                    vi: 'Được rồi. Giờ bà cần gì?',
                    points: 10,
                    reply: [
                      { who: 'them', en: "A ride. And her roses, or I'll never hear the end of it.", vi: 'Một chuyến xe. Và hoa của bà, không thì bà nhắc em tới già.', mood: 'relieved' },
                      { who: 'other', as: 'station', en: 'Bus is right there.', vi: 'Xe ngay kia.' },
                    ],
                  },
                  {
                    id: 'clinic-date-6-h2',
                    en: 'I walk past her door every day, Kim! And you never said a word?',
                    vi: 'Ngày nào anh cũng đi qua cửa nhà bà, Kim! Vậy mà em không nói câu nào?',
                    points: -15,
                    sets: ['clinic-bad-6'],
                    rejoin: 'end',
                    reply: [
                      { who: 'other', as: 'home', en: "Don't you shout at her.", vi: 'Đừng có quát nó.' },
                      { who: 'them', en: "It's fine. Go home, {name}. I'm working.", vi: 'Không sao. Anh về đi, {name}. Em đang làm việc.', mood: 'hurt' },
                    ],
                  },
                ],
              },
            },
            {
              id: 'clinic-date-6-i',
              en: "Somebody should've told me.",
              vi: 'Đáng ra phải có người nói với anh chứ.',
              points: -10,
              reply: [
                { who: 'other', as: 'home', en: "It's my heart, young man. I'll tell who I like.", vi: 'Tim của bà mà, chàng trai. Bà thích nói với ai thì nói.' },
                { who: 'them', en: 'Sam! Can you bring the bus around?', vi: 'Sam! Anh đánh xe lại đây được không?', mood: 'determined' },
                { who: 'other', as: 'station', en: 'Already did.', vi: 'Đánh rồi.' },
              ],
            },
          ],
        },
      ],
    },
    {
      // the make-up date (docs/drafts/dates-drama-contract.md): only after date 6 went badly; it cannot go badly itself
      id: 'clinic-date-6b',
      title: 'Ghế ngoài phòng khám',
      scene: 'Mười giờ đêm, đèn phòng khám vẫn sáng. Bạn ngồi ở băng ghế ngoài cửa. Kim bước ra, ngồi xuống cạnh bạn.',
      if: 'clinic-bad-6',
      lines: [
        { who: 'them', en: "I'm not gonna say sorry.", vi: 'Em sẽ không xin lỗi đâu.', mood: 'serious', outfit: 'work' },
        { who: 'you', en: 'I know.', vi: 'Anh biết.' },
        { who: 'them', en: 'So why are you here?', vi: 'Thế anh tới đây làm gì?', mood: 'sad' },
        { who: 'them', en: "She's asleep. She told me to tell you that. Only that.", vi: 'Bà ngủ rồi. Bà dặn em nói với anh thế. Chỉ thế thôi.', mood: 'gentle' },
        { who: 'you', en: "So that one's not a secret?", vi: 'Vậy chuyện đó không phải bí mật à?' },
        { who: 'them', en: 'Not that one. Go get some sleep. And come back tomorrow.', vi: 'Chuyện đó thì không. Anh về ngủ đi. Rồi mai lại tới nhé.', mood: 'gentle' },
      ],
      choice: {
        after: 2,
        q: 'Kim nhìn thẳng ra đường, không nhìn bạn. Bạn trả lời sao?',
        options: [
          {
            id: 'clinic-date-6b-a',
            en: "I brought tea. That's all.",
            vi: 'Anh mang trà tới. Thế thôi.',
            points: 15,
            reply: [{ who: 'them', en: 'Is it green? Okay. You can stay.', vi: 'Trà xanh à? Được. Anh ở lại đi.', mood: 'moved' }],
          },
          {
            id: 'clinic-date-6b-b',
            en: "I'm the one who's sorry.",
            vi: 'Người phải xin lỗi là anh.',
            points: 10,
            reply: [{ who: 'them', en: "You were scared. I've seen scared.", vi: 'Lúc đó anh sợ. Em gặp người đang sợ nhiều rồi.', mood: 'gentle' }],
          },
          {
            id: 'clinic-date-6b-c',
            en: "You could've told me something.",
            vi: 'Em có thể nói với anh chút gì đó mà.',
            points: -5,
            reply: [
              { who: 'them', en: "No. I couldn't. That's the job.", vi: 'Không. Không thể. Nghề của em là thế.', mood: 'serious' },
              { who: 'narr', vi: 'Nhưng Kim không đứng dậy.' },
            ],
          },
        ],
      },
    },
    {
      id: 'clinic-date-7',
      title: 'Hẹn hò lần bảy: đêm trực',
      scene: 'Đêm, phòng khám chỉ còn một ngọn đèn. Người trên xe cấp cứu đã khám cho bà Grace và đồng ý để bà ở lại đây, có Kim theo dõi. Bà đỡ nhiều rồi, ngồi dựa vào ba cái gối. Kim cầm cái cốc giấy, định ra máy bán nước lấy trà cho bà.',
      lines: [
        { who: 'other', as: 'home', en: "Not from the machine, dear. I'm ill, not desperate.", vi: 'Đừng lấy trà ở cái máy, cháu ạ. Bà ốm chứ đã đến nỗi nào đâu.' },
        { who: 'them', en: "Fine. I'll make real tea. Don't move, either of you.", vi: 'Thôi được. Cháu đi pha trà thật. Hai người ngồi yên đấy.', mood: 'pout', outfit: 'work' },
        { who: 'other', as: 'home', en: "Is she gone? It's my heart, dear. It's old and stubborn, like me.", vi: 'Nó đi chưa? Bà bị tim, cháu ạ. Tim già rồi, mà bướng, y như bà.' },
        { who: 'other', as: 'home', en: "You knocked on my door, and I said roses. I'm sorry, dear.", vi: 'Cháu gõ cửa hỏi, mà bà lại bảo là hoa hồng. Bà xin lỗi cháu.', if: 'grace-pushed' },
        { who: 'other', as: 'home', en: "Roses, at nine at night. We weren't very good, were we?", vi: 'Hoa hồng, lúc chín giờ tối. Hai bà cháu nói dối dở quá nhỉ?', unless: 'grace-pushed' },
        { who: 'other', as: 'home', en: "She cried, you know. In my kitchen. Don't you tell her I told you.", vi: 'Nó khóc đấy, cháu biết không. Trong bếp nhà bà. Cấm cháu mách nó là bà kể.' },
        { who: 'them', en: "One real tea. So, what did she say?", vi: 'Một tách trà thật đây. Thế bà nói gì với anh?', mood: 'thinking' },
        { who: 'other', as: 'home', en: 'Go home, both of you. I know where the bell is.', vi: 'Hai đứa về đi. Bà biết cái chuông ở đâu mà.' },
        { who: 'them', en: "Not a chance. You're doing better. Now drink your tea.", vi: 'Còn lâu ạ. Bà đang đỡ rồi. Giờ bà uống trà đi.', mood: 'gentle' },
        { who: 'narr', vi: 'Trà chưa nguội mà Grace đã ngủ. Kim tắt bớt đèn, rồi ngồi xuống cạnh bạn, tựa đầu vào vai bạn.', mood: 'gentle' },
      ],
      choice: {
        after: 6,
        q: 'Grace nhắm tịt mắt, giả vờ ngủ. Bạn trả lời Kim sao?',
        options: [
          {
            id: 'clinic-date-7-d',
            en: 'She said you cried.',
            vi: 'Bà bảo em khóc.',
            points: -15,
            sets: ['told-kim'],
            reply: [
              { who: 'them', en: 'That was the onions, Grace!', vi: 'Tại hành tây đấy bà Grace!', mood: 'flustered' },
              { who: 'other', as: 'home', en: "Well, that's the last secret you're getting.", vi: 'Rồi, từ nay bà chẳng kể bí mật nào cho cháu nữa.' },
            ],
          },
          {
            id: 'clinic-date-7-e',
            en: "I can't tell you.",
            vi: 'Anh không nói được.',
            points: 20,
            reply: [
              { who: 'narr', vi: 'Kim im một giây. Rồi cô cười, cười tới chảy nước mắt.', mood: 'laugh' },
              { who: 'them', en: "Oh. Okay. Okay, that's fair.", vi: 'À. Được. Được rồi, thế là công bằng.', mood: 'laugh' },
            ],
          },
          {
            id: 'clinic-date-7-f',
            en: 'Nothing. She wants tea.',
            vi: 'Có gì đâu. Bà muốn uống trà.',
            points: 5,
            reply: [{ who: 'them', en: "You're a terrible liar. Worse than me.", vi: 'Anh nói dối dở tệ. Còn dở hơn em.', mood: 'tease' }],
          },
        ],
      },
    },
    {
      id: 'clinic-date-8',
      title: 'Hẹn hò lần tám: một lời hứa cũ',
      scene: 'Hoàng hôn trên bãi biển, buổi chiều nghỉ đầu tiên của Kim sau nhiều tuần. Cô khoác áo của bạn, tay xoay một quả táo.',
      // the key line (7) turns on "wouldn't" / "would": she would keep a secret from him again; heard as "would", a
      // thank-you is the miss
      lines: [
        { who: 'them', en: "My second winter here, I had a patient. I won't tell you his name.", vi: 'Mùa đông thứ hai ở đây, em có một bệnh nhân. Tên ông thì em không nói đâu.', mood: 'gentle' },
        { who: 'them', en: 'He brought me an apple every single visit.', vi: 'Lần nào đến khám ông cũng mang cho em một quả táo.', mood: 'wistful' },
        { who: 'them', en: 'He made me promise not to tell his wife. She thought it was a cough.', vi: 'Ông bắt em hứa đừng nói cho vợ ông biết. Bà cứ tưởng là ho thôi.', mood: 'serious' },
        { who: 'them', en: 'I did everything right, and he died anyway.', vi: 'Em đã làm đúng hết mọi thứ, mà ông vẫn mất.', mood: 'sad' },
        { who: 'them', en: "I washed my hands and called the next patient. I didn't even cry.", vi: 'Em rửa tay rồi gọi bệnh nhân tiếp theo. Em còn chẳng khóc.', mood: 'sad' },
        { who: 'you', en: "And she still doesn't know?", vi: 'Tới giờ bà vẫn chưa biết à?' },
        { who: 'them', en: 'No. Every year she leaves a fruit basket at my door, to say thank you.', vi: 'Chưa. Năm nào bà cũng để một giỏ trái cây trước cửa phòng khám, để cảm ơn em.', mood: 'cry' },
        { who: 'them', en: "If it happened again, I wouldn't tell you.", vi: 'Nếu chuyện như thế xảy ra lần nữa, em sẽ không nói với anh đâu.', mood: 'serious' },
        { who: 'narr', vi: 'Ngọn hải đăng sáng lên. Kim cắn một miếng táo, và không nói gì thêm nữa.' },
      ],
      choice: {
        after: 7,
        hear: [7],
        q: 'Kim nhìn bạn, chờ. Bạn nói gì?',
        options: [
          {
            id: 'clinic-date-8-d',
            en: 'I know. I can live with that.',
            vi: 'Anh biết. Anh sống được với chuyện đó.',
            points: 20,
            heard: true,
            reply: [
              { who: 'them', en: "I'd want to tell you. I just wouldn't.", vi: 'Em sẽ muốn nói với anh lắm. Chỉ là em sẽ không nói.', mood: 'gentle' },
              { who: 'narr', vi: 'Kim đặt quả táo vào tay bạn, rồi nắm luôn cả tay lẫn táo.', mood: 'moved' },
            ],
          },
          {
            id: 'clinic-date-8-e',
            en: "Thank you. That's all I needed to hear.",
            vi: 'Cảm ơn em. Anh chỉ cần nghe thế thôi.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'What do you think I just said?', vi: 'Anh nghĩ em vừa nói gì?', mood: 'confused' },
              { who: 'them', en: "I said I wouldn't. I would not tell you.", vi: 'Em nói là không. Em sẽ không nói với anh.', mood: 'serious', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Kim nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'clinic-date-8-e1',
                  en: "Oh. Okay. I can live with that.",
                  vi: 'À. Được. Anh chấp nhận được.',
                  points: 10,
                  reply: [{ who: 'them', en: "Are you sure? You can think about it.", vi: 'Anh chắc không? Anh cứ nghĩ thêm cũng được.', mood: 'gentle' }],
                },
                {
                  id: 'clinic-date-8-e2',
                  en: "But I'm not just anybody, Kim.",
                  vi: 'Nhưng anh đâu phải người dưng, Kim.',
                  points: -5,
                  reply: [{ who: 'them', en: "No, you're not. And I still wouldn't.", vi: 'Ừ, không phải. Mà em vẫn sẽ không nói.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'clinic-date-8-f',
            en: 'Not even a hint?',
            vi: 'Một chút gợi ý cũng không à?',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "Not even a hint. The whole town would see it on your face.", vi: 'Một chút cũng không. Nhìn mặt anh là cả thị trấn biết ngay.', mood: 'tease' }],
          },
          {
            id: 'clinic-date-8-g',
            en: 'Do you ever want to tell her?',
            vi: 'Có khi nào em muốn kể cho bà không?',
            points: 0,
            reply: [{ who: 'them', en: 'Every year. When the basket comes.', vi: 'Năm nào cũng muốn. Cứ lúc giỏ trái cây tới.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'clinic-date-9',
      title: 'Hẹn hò lần chín: bà Walsh',
      scene: 'Sáng Chủ nhật ở vườn cây. Tấm biển gỗ trên cổng ghi "Walsh". Kim đứng bên ngoài, tay ôm cái giỏ mây rỗng, không dám bước vào.',
      // the key line (4) turns on "you" / "we": she wants to go in alone; heard as "we waited", the kind miss keeps her at
      // the gate. Not noticing it twice ends the date (clinic-bad-9): she goes by herself, told on date 10
      lines: [
        { who: 'them', en: "You came. I've been standing here for twenty minutes.", vi: 'Anh đến rồi. Em đứng đây hai mươi phút rồi.', mood: 'nervous', outfit: 'everyday' },
        { who: 'you', en: 'Is this his orchard?', vi: 'Đây là vườn của ông ấy à?' },
        { who: 'them', en: "It's his wife's now. What do I even say to her?", vi: 'Giờ là của vợ ông ấy. Em biết nói gì với bà đây?', mood: 'sad' },
        { who: 'you', en: 'The truth. You came all this way for it.', vi: 'Nói thật. Em tới tận đây là vì thế mà.' },
        { who: 'them', en: "I'd rather you waited here.", vi: 'Em muốn anh đợi ở đây thì hơn.', mood: 'nervous' },
        { who: 'narr', vi: 'Bạn đứng lại ở cổng. Phía xa, cửa mở. Một bà cụ nhìn cái giỏ, rồi nhìn Kim. Rất lâu sau Kim mới ra, mắt đỏ hoe, hai tay hai quả táo.' },
        { who: 'them', en: "She knew the whole time. She just didn't want me to feel bad.", vi: 'Bà biết từ đầu tới cuối. Bà chỉ không muốn em áy náy thôi.', mood: 'cry' },
        { who: 'them', en: "I cried, and I'm still a doctor.", vi: 'Em khóc rồi, mà em vẫn là bác sĩ.', mood: 'gentle' },
        { who: 'them', en: "Here, have an apple. That's not an order. It's a present.", vi: 'Đây, anh ăn táo đi. Không phải lệnh đâu. Quà đấy.', mood: 'happy' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Kim nhìn cánh cửa ở cuối lối đi. Bạn nói gì?',
        options: [
          {
            id: 'clinic-date-9-d',
            en: "Okay. I'll be right here.",
            vi: 'Ừ. Anh ở ngay đây.',
            points: 20,
            heard: true,
            reply: [{ who: 'them', en: "Right here. Don't go anywhere.", vi: 'Ngay đây nhé. Đừng đi đâu đấy.', mood: 'moved' }],
          },
          {
            id: 'clinic-date-9-e',
            en: "Sure. We'll wait together. No rush.",
            vi: 'Ừ. Mình cùng đợi. Không vội đâu.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Oh. Okay. Together.', vi: 'À. Vâng. Cùng đợi.', mood: 'confused' },
              { who: 'narr', vi: 'Hai người đứng cạnh nhau ở cổng. Mười phút, rồi hai mươi phút. Kim nhìn cửa nhà, rồi nhìn bạn.', mood: 'nervous' },
            ],
            then: {
              id: 'gate',
              after: 1,
              q: 'Kim siết chặt quai giỏ, không nói gì. Bạn nói gì?',
              options: [
                {
                  id: 'clinic-date-9-e1',
                  en: 'Wait. Do you want to go in alone?',
                  vi: 'Khoan. Em muốn vào một mình à?',
                  points: 10,
                  reply: [{ who: 'them', en: "Yes. Please. That's what I was trying to say.", vi: 'Vâng. Cho em vào một mình nhé. Nãy giờ em định nói thế đấy.', mood: 'relieved' }],
                },
                {
                  id: 'clinic-date-9-e2',
                  en: 'We can always come back another day.',
                  vi: 'Hôm khác mình quay lại cũng được mà.',
                  points: -10,
                  sets: ['clinic-bad-9'],
                  rejoin: 'end',
                  reply: [
                    { who: 'them', en: 'Yeah. Another day.', vi: 'Ừ. Hôm khác.', mood: 'sad' },
                    { who: 'narr', vi: 'Trong nhà, ai đó kéo rèm lại. Kim ôm cái giỏ rỗng về, cả đường không nói câu nào.', mood: 'sad' },
                  ],
                },
              ],
            },
          },
          {
            id: 'clinic-date-9-f',
            en: "Go on. I'll look after the gate.",
            vi: 'Em vào đi. Anh trông cổng cho.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: "It's a gate. It'll be fine. But thank you.", vi: 'Cái cổng thôi mà. Nó không sao đâu. Nhưng cảm ơn anh.', mood: 'laugh' }],
          },
        ],
      },
    },
    {
      id: 'clinic-date-10',
      title: 'Hẹn hò lần mười: không mang điện thoại',
      scene: 'Chiều tối bên hồ, một tấm khăn trải và một bình trà xanh. Bà Grace, đã khỏe hẳn, đi bộ ra tận đây chỉ để chìa tay ra trước mặt Kim.',
      lines: [
        { who: 'other', as: 'home', en: 'Phone. Come on, dear, hand it over.', vi: 'Điện thoại. Nào cháu, đưa đây cho bà.' },
        { who: 'them', en: 'But Grace, what if somebody needs me?', vi: 'Nhưng bà Grace, lỡ có ai cần cháu thì sao?', mood: 'nervous' },
        { who: 'other', as: 'home', en: "I was doing this before you were born. Don't come back before ten.", vi: 'Bà làm việc này từ hồi cháu chưa đẻ. Cấm về trước mười giờ.' },
        { who: 'other', as: 'home', en: 'And you, young man. Not a word.', vi: 'Còn cháu nữa, chàng trai. Cấm mách lẻo.', if: 'told-kim' },
        { who: 'them', en: "I saw Mrs. Walsh this morning. She knew the whole time. I cried, and I'm still a doctor.", vi: 'Sáng nay em tự đi gặp bà Walsh rồi. Bà biết từ đầu tới cuối. Em khóc, mà em vẫn là bác sĩ.', mood: 'relieved', if: 'clinic-bad-9' },
        { who: 'them', en: "You didn't ask about the keys. I noticed. Now ask me the other one.", vi: 'Chuyện chìa khóa, anh đã không hỏi. Em để ý đấy. Giờ hỏi em câu kia đi.', mood: 'gentle', if: 'no-ask' },
        { who: 'them', en: 'Ask me. The question. You know which one.', vi: 'Hỏi em đi. Câu đó đó. Anh biết câu nào mà.', mood: 'gentle', unless: 'no-ask' },
        { who: 'you', en: 'How are you, Kim?', vi: 'Em thấy thế nào, Kim?' },
        { who: 'them', en: "I'm happy. And I'm in love with you. That's the whole answer.", vi: 'Em hạnh phúc. Và em yêu anh. Câu trả lời chỉ có thế thôi.', mood: 'love' },
        { who: 'them', en: "It's ten past nine. We've got fifty minutes. More tea?", vi: 'Chín giờ mười rồi. Mình còn năm mươi phút. Thêm trà không anh?', mood: 'happy' },
      ],
      choice: {
        after: 8,
        q: 'Lần đầu tiên, Kim nói yêu bạn. Bạn trả lời sao?',
        options: [
          {
            id: 'clinic-date-10-a',
            en: "I love you too. That's a real answer.",
            vi: 'Anh cũng yêu em. Câu này là thật đấy.',
            points: 20,
            reply: [{ who: 'them', en: "Good. I'm writing that one down. In pen.", vi: 'Tốt. Câu này em phải ghi lại. Bằng bút mực.', mood: 'moved' }],
          },
          {
            id: 'clinic-date-10-b',
            en: "Your heart's beating really fast. Mine too.",
            vi: 'Tim em đập nhanh quá. Tim anh cũng thế.',
            points: 20,
            reply: [{ who: 'them', en: "You're stealing my best line again. I'll allow it.", vi: 'Anh lại cướp câu hay nhất của em rồi. Lần này em cho qua.', mood: 'laugh' }],
          },
          {
            id: 'clinic-date-10-c',
            en: 'Is it serious, doctor?',
            vi: 'Có nghiêm trọng không, bác sĩ?',
            points: 15,
            reply: [{ who: 'them', en: "Very serious. There's no cure. I checked.", vi: 'Rất nghiêm trọng. Không có thuốc chữa. Em tra rồi.', mood: 'tease' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'clinic-proposal',
    title: 'Bông hướng dương ở giữa',
    scene: 'Sáng sớm trước cửa phòng khám, luống hướng dương đã nở vàng rực.',
    lines: [
      { who: 'them', en: 'They bloomed! Look how tall they are this year.', vi: 'Nở rồi! Xem năm nay cao chưa kìa.' },
      { who: 'you', en: 'Kim, look closer. The one in the middle.', vi: 'Kim, nhìn kỹ đi. Cây ở giữa ấy.' },
      { who: 'narr', vi: 'Trên cuống bông hướng dương lớn nhất có buộc một chiếc nhẫn bằng sợi ruy băng.' },
      { who: 'them', en: 'Is that a ring? {name}?', vi: 'Đó là nhẫn à? {name}?' },
      { who: 'you', en: 'You keep this town healthy. You make me happy. Will you marry me?', vi: 'Em giữ cho cả thị trấn khỏe mạnh. Em làm anh hạnh phúc. Em lấy anh nhé?' },
      { who: 'them', en: "Yes. Yes! I'm a doctor and I can't breathe.", vi: 'Có. Em đồng ý! Em là bác sĩ mà giờ thở không nổi.', cg: 'kim-cg-sunflower-ring' },
      { who: 'you', en: 'Should I call a doctor?', vi: 'Có cần anh gọi bác sĩ không?' },
      { who: 'them', en: 'Very funny. Come here.', vi: 'Buồn cười ghê. Lại đây nào.' },
    ],
  },
  vows: {
    id: 'clinic-vows',
    title: 'Lời thề ở quảng trường',
    scene: 'Quảng trường rực hoa hướng dương, cả những bệnh nhân cũ của Kim cũng đến dự. Sau lời thề: chiếu ảnh cưới — hướng dương, mạch đập, vườn táo và buổi chạy sáng.',
    // wedding-day cinema: sunflower / pulse / orchard language
    cinema: [
      'kim-cg-wed-sunflower',
      'kim-cg-wed-pulse',
      'kim-cg-wed-run',
      'kim-cg-wedding',
      'kim-cg-wed-rings',
      'kim-cg-wed-kiss',
      'kim-cg-wed-toast',
      'kim-cg-wed-dance',
      'kim-cg-wed-orchard',
      'kim-cg-wed-asleep',
      'kim-cg-wed-home',
    ],
    lines: [
      { who: 'them', en: "{name}, I promise to take care of you. Even when you won't drink water.", vi: '{name}, em hứa sẽ chăm sóc anh. Kể cả khi anh không chịu uống nước.', mood: 'gentle', pose: 'front', outfit: 'wedding' },
      { who: 'you', en: 'Kim, I promise to run with you at six. Most days.', vi: 'Kim, anh hứa sẽ chạy bộ với em lúc sáu giờ. Gần như mọi ngày.' },
      { who: 'you', en: 'And to love you, in sickness and in health.', vi: 'Và yêu em, lúc ốm đau cũng như khi khỏe mạnh.' },
      { who: 'them', en: "That's my favorite part. I love you.", vi: 'Đó là đoạn em thích nhất. Em yêu anh.', mood: 'moved', cg: 'kim-cg-wedding' },
      { who: 'narr', vi: 'Emma mang ra một chiếc bánh chanh ba tầng. Kim không từ chối miếng nào.' },
    ],
  },
  daily: [
    {
      id: 'clinic-daily-1',
      title: 'Uống nước đi',
      scene: 'Kim đặt một chai nước to tướng trước mặt bạn.',
      lines: [
        { who: 'them', en: 'Drink your water.', vi: 'Uống nước đi anh.' },
        { who: 'you', en: "I'm drinking. See?", vi: 'Anh đang uống đây. Thấy chưa?' },
        { who: 'them', en: "That's coffee. Nice try.", vi: 'Đấy là cà phê. Khéo lừa ghê.' },
      ],
    },
    {
      id: 'clinic-daily-2',
      title: 'Sáu giờ rồi',
      scene: 'Trời còn tối, Kim đã buộc xong dây giày.',
      lines: [
        { who: 'them', en: "Six o'clock. Shoes on.", vi: 'Sáu giờ rồi. Đi giày vào.' },
        { who: 'you', en: 'Five more minutes?', vi: 'Thêm năm phút nữa thôi?' },
        { who: 'them', en: "Doctor's orders. Up you get!", vi: 'Lệnh của bác sĩ. Dậy nào!' },
      ],
    },
    {
      id: 'clinic-daily-3',
      title: 'Sau ca đêm',
      scene: 'Kim về nhà sau ca trực đêm, mắt díp lại.',
      lines: [
        { who: 'you', en: 'Long night at the clinic?', vi: 'Đêm qua ở phòng khám vất vả lắm à?' },
        { who: 'them', en: "Three colds, a broken arm, and Ben's finger.", vi: 'Ba ca cảm, một ca gãy tay, và ngón tay của Ben.' },
        { who: 'you', en: "Ben's finger? What did he do?", vi: 'Ngón tay của Ben? Anh ấy làm gì thế?' },
        { who: 'them', en: "Don't ask. Is there any tea?", vi: 'Đừng hỏi. Nhà còn trà không anh?' },
      ],
    },
    {
      id: 'clinic-daily-4',
      title: 'Cốc trà thứ sáu',
      scene: 'Kim rót thêm một cốc trà xanh, giả vờ không thấy bạn đang nhìn.',
      lines: [
        { who: 'you', en: "That's your sixth cup of green tea today.", vi: 'Cốc trà xanh thứ sáu trong hôm nay rồi đấy.' },
        { who: 'them', en: 'Fifth. Okay, sixth.', vi: 'Thứ năm. Thôi được, thứ sáu.' },
        { who: 'you', en: 'Do as I say, not as I do?', vi: 'Cứ làm theo lời em, đừng làm theo việc em à?' },
        { who: 'them', en: 'Exactly. You learn fast.', vi: 'Chính xác. Anh học nhanh đấy.' },
      ],
    },
    {
      id: 'clinic-daily-5',
      title: 'Lại mùa phấn hoa',
      scene: 'Bạn hắt hơi liền ba cái, Kim ngẩng lên khỏi cuốn sách.',
      lines: [
        { who: 'you', en: 'Achoo! Is it spring again?', vi: 'Hắt xì! Lại sang xuân rồi à?' },
        { who: 'them', en: 'Hay fever. One pill twice a day, with food.', vi: 'Dị ứng phấn hoa. Ngày hai lần, mỗi lần một viên, uống cùng bữa ăn.' },
        { who: 'you', en: 'Yes, doctor.', vi: 'Vâng, thưa bác sĩ.' },
      ],
    },
    {
      id: 'clinic-daily-6',
      title: 'Hướng dương trước cửa nhà',
      scene: 'Chiều Chủ nhật, Kim quỳ bên luống đất mới trước cửa nhà.',
      lines: [
        { who: 'them', en: 'I planted sunflowers by our door.', vi: 'Em trồng hướng dương ngay cạnh cửa nhà mình rồi.' },
        { who: 'you', en: 'Just like your grandma.', vi: 'Giống hệt bà em.' },
        { who: 'them', en: 'Just like her. Now this place really feels like home.', vi: 'Giống hệt bà. Giờ chỗ này mới thật sự là nhà.' },
      ],
    },
    {
      id: 'clinic-daily-7',
      title: 'Bữa tối của bác sĩ',
      scene: 'Kim bày lên bàn một đĩa táo cắt lát và hai lát bánh mì nướng.',
      lines: [
        { who: 'them', en: 'I made dinner!', vi: 'Em nấu bữa tối rồi này!' },
        { who: 'you', en: 'You did? What is it?', vi: 'Thật à? Món gì thế?' },
        { who: 'them', en: "Apples. And toast. I'm a doctor, not a chef.", vi: 'Táo. Với bánh mì nướng. Em là bác sĩ, đâu phải đầu bếp.' },
      ],
    },
    {
      id: 'clinic-daily-8',
      title: 'Nhảy trong bếp',
      scene: 'Radio trong bếp đang mở một bài hát vui, bạn đang đung đưa theo nhạc.',
      lines: [
        { who: 'them', en: 'Are you dancing in the kitchen?', vi: 'Anh đang nhảy trong bếp đấy à?' },
        { who: 'you', en: 'Maybe.', vi: 'Có lẽ.' },
        { who: 'them', en: 'Careful with that ankle. Actually, wait for me.', vi: 'Cẩn thận cái cổ chân đấy. À mà khoan, chờ em nhảy với.' },
      ],
    },
  ],
};
