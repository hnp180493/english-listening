// amira · Amira, the spice stall on Market Street (docs/city.md §3, §6, §10, §22, §23): courted by a man, married life
// lived in two places (docs/marriage-plan.md §7), and her drama pack.
//
// Canon she stands on: she supplies Gianna, who shouts about the saffron price every Tuesday and then feeds her; she came
// to Nora's school from another country at eleven, her lunch smelled of her mum's cumin, Nora sat beside her and ate
// half of it; their teacher was Mrs Long; she still counts on her fingers; Hal's fish stall is next door (his ice drips
// into her cinnamon; they send each other customers); her mum's ring is small, gold, with a green stone; her mum is
// alive (Hal gives her a mackerel "for your mother"); she calls people "love"; she makes everybody smell cardamom with
// their eyes shut. Her corner of the market was once the seed stall where Leo was sent for sunflower seeds: Leo comes
// up on the no. 9 for the wedding and is only narrated. The learner's own small stall next to hers is only ever named
// as "whoever owns the little stall next to mine" (the learner may not own it).
//
// Her way when hurt, and the listening it tests: she tells a roundabout story (her mum, Mrs Long, a neighbour, a
// customer, a spice) whose POINT is the complaint, and she counts aloud on her fingers. A half-listening ear answers
// the story (asks how it ended, gives advice about the basil); the right answer is its point. The checks ask for the
// count she gave and the point of the story; the apologies want her number back.
//
// Everybody here: a browser voice, no clips. The third people (Hal, Nora) are Westbay's. No town resident speaks.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'amira',
  courtedBy: 'male',
  confess: {
    id: 'amira-confess',
    title: 'Chín bông hoa',
    scene: 'Chợ vãn khách. Bạn đứng trước sạp gia vị của Amira, giấu một bó hoa sau lưng.',
    lines: [
      { who: 'them', en: 'Close your eyes. Smell this one. What is it?', vi: 'Nhắm mắt lại. Ngửi cái này. Là gì đây?' },
      { who: 'you', en: "Cardamom. You taught me. But I didn't come for spices.", vi: 'Bạch đậu khấu. Bạn dạy tôi mà. Nhưng hôm nay tôi không đến vì gia vị.' },
      { who: 'narr', vi: 'Bạn đưa bó hoa ra. Amira nhìn bó hoa, rồi liếc sang sạp cá của Hal.' },
      { who: 'you', en: 'I like you, Amira. A lot. More than a friend.', vi: 'Tôi thích bạn, Amira. Nhiều lắm. Hơn cả bạn bè.' },
      { who: 'them', en: "Wait. I'm counting the flowers. One, two, three. Sorry, it's a habit.", vi: 'Khoan. Tôi đang đếm hoa. Một, hai, ba. Xin lỗi, thói quen ấy mà.' },
      { who: 'them', en: 'Nine flowers. And one of me. Yes. Of course yes!', vi: 'Chín bông. Và một em. Đồng ý. Đồng ý chứ!', cg: 'amira-cg-nine-flowers' },
      { who: 'narr', vi: 'Ở sạp bên cạnh, Hal giả vờ xếp cá, miệng cười toe.' },
      { who: 'them', en: 'Hal, stop smiling at your fish. Yes, I said yes!', vi: 'Hal, thôi cười với mấy con cá đi. Ừ, em đồng ý rồi!' },
    ],
  },
  dates: [
    {
      id: 'amira-date-1',
      title: 'Hẹn hò lần đầu: ra mắt Nora',
      scene: 'Tiệm hoa Sunflower Corner của Nora. Nora vừa gói hoa vừa liếc sang hai người.',
      lines: [
        { who: 'them', en: "This is Nora's shop. She's the one who ate half my lunch.", vi: 'Tiệm của Nora đấy. Người đã ăn mất nửa hộp cơm của em.' },
        { who: 'them', en: "Years ago, and she still talks about my mum's cumin.", vi: 'Bao nhiêu năm rồi, mà cậu ấy vẫn nhắc món thì là của mẹ em.' },
        { who: 'you', en: 'So is this where you bring all your dates?', vi: 'Thế em dẫn ai hẹn hò cũng tới đây à?' },
        { who: 'them', en: 'Only the ones Nora has to check. One, two. You are the first.', vi: 'Chỉ những người Nora cần kiểm tra. Một, hai. Anh là người đầu tiên.' },
        { who: 'narr', vi: 'Nora đặt kéo xuống, khoanh tay, nhìn bạn từ đầu tới chân.', cg: 'amira-cg-meeting-nora' },
        { who: 'them', en: 'Nora sat next to me when I was eleven. Mrs Long let her stay there.', vi: 'Hồi em mười một tuổi, Nora ngồi xuống cạnh em. Cô Long để cậu ấy ngồi luôn chỗ đó.' },
        { who: 'narr', vi: 'Lúc hai người ra về, Nora nháy mắt với bạn, giơ một ngón cái.' },
      ],
      choice: {
        after: 4,
        q: 'Nora đang nhìn bạn. Bạn làm gì?',
        options: [
          {
            id: 'amira-date-1-a',
            en: "Nora, I'd like your best flowers. For Amira's mum.",
            vi: 'Nora, cho tôi bó hoa đẹp nhất. Để tặng mẹ của Amira.',
            points: 20,
            reply: [{ who: 'them', en: "You've passed the test. And my mum will cry.", vi: 'Anh qua bài kiểm tra rồi. Mà mẹ em sẽ khóc mất.' }],
          },
          {
            id: 'amira-date-1-b',
            en: "Hello, Nora! I've heard all about the lunch.",
            vi: 'Chào Nora! Tôi nghe kể hết chuyện hộp cơm rồi.',
            points: 15,
            reply: [{ who: 'them', en: "She loves that story. You've made her day.", vi: 'Cậu ấy mê chuyện đó lắm. Anh làm cậu ấy vui cả ngày.' }],
          },
          {
            id: 'amira-date-1-c',
            en: "Why aren't there any sunflowers in a sunflower shop?",
            vi: 'Sao tiệm hướng dương mà chẳng có bông hướng dương nào?',
            points: 0,
            reply: [{ who: 'them', en: "Shh! Not till July. She's very touchy about it.", vi: 'Suỵt! Phải tới tháng Bảy. Cậu ấy nhạy cảm chuyện đó lắm.' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-2',
      title: 'Hẹn hò lần hai: đèn lồng màu nghệ',
      scene: 'Chợ đêm bên cảng, trước sạp đèn lồng của Sol.',
      lines: [
        { who: 'them', en: "Sol's lanterns! Every year I say I'll buy one. Every year I don't.", vi: 'Đèn lồng của Sol! Năm nào em cũng bảo sẽ mua một cái. Năm nào cũng không mua.' },
        { who: 'you', en: 'Why not this year?', vi: 'Sao năm nay không mua?' },
        { who: 'them', en: 'Because I count everything. Twelve dollars is a lot of saffron.', vi: 'Vì em đếm mọi thứ. Mười hai đô là nhiều nghệ tây lắm đấy.' },
        { who: 'narr', vi: 'Sol thắp một chiếc đèn lồng màu vàng nghệ, giơ lên cho hai người xem.' },
        { who: 'them', en: "That one's the colour of saffron. Oh, that's not fair.", vi: 'Cái đó đúng màu nghệ tây. Ôi, thế thì chơi xấu quá.' },
        { who: 'you', en: "Then it's mine to buy. For you.", vi: 'Vậy để anh mua. Tặng em.' },
        { who: 'them', en: "You can't! Well. You can. Thank you.", vi: 'Không được! À. Thì được. Cảm ơn anh.', cg: 'amira-cg-saffron-lantern' },
      ],
    },
    {
      id: 'amira-date-3',
      title: 'Hẹn hò lần ba: đếm thuyền ở phố biển',
      scene: 'Chiều muộn ở phố biển. Hai người ngồi trên bờ kè, nhìn ra vịnh.',
      lines: [
        { who: 'them', en: 'My first day in Westbay, my mum walked me along here.', vi: 'Ngày đầu tiên em tới Westbay, mẹ dắt em đi dọc chỗ này.' },
        { who: 'them', en: "She said, count the boats, and you won't be scared.", vi: 'Mẹ bảo, cứ đếm thuyền đi, rồi con sẽ không sợ nữa.' },
        { who: 'them', en: "One, two, three. I counted fourteen. I wasn't scared.", vi: 'Một, hai, ba. Em đếm được mười bốn chiếc. Thế là em hết sợ.' },
        { who: 'you', en: 'How many can you see now?', vi: 'Thế giờ em thấy mấy chiếc?' },
        { who: 'them', en: 'Let me see. One, two. Seven. And one of you.', vi: 'Để em xem. Một, hai. Bảy chiếc. Và một anh.', cg: 'amira-cg-counting-boats' },
        { who: 'them', en: "Seven boats, one sunset, one you. That's a good count.", vi: 'Bảy chiếc thuyền, một hoàng hôn, một anh. Đếm vậy là đẹp rồi.' },
      ],
      choice: {
        after: 4,
        q: 'Amira kể chuyện ngày đầu tới Westbay. Bạn nói gì?',
        options: [
          {
            id: 'amira-date-3-a',
            en: "Your mum was right. I'm counting boats now too.",
            vi: 'Mẹ em nói đúng. Giờ anh cũng đang đếm thuyền đây.',
            points: 20,
            reply: [{ who: 'them', en: 'See? It works on everyone.', vi: 'Thấy chưa? Ai đếm cũng hiệu nghiệm.' }],
          },
          {
            id: 'amira-date-3-b',
            en: "I'd like to meet your mum properly.",
            vi: 'Anh muốn được gặp mẹ em cho đàng hoàng.',
            points: 15,
            reply: [{ who: 'them', en: "Sunday. She'll cook. You'll be full for a week.", vi: 'Chủ nhật nhé. Mẹ sẽ nấu. Anh sẽ no cả tuần.' }],
          },
          {
            id: 'amira-date-3-c',
            en: "Fourteen? There are only seven out there now.",
            vi: 'Mười bốn á? Giờ ngoài kia chỉ có bảy chiếc thôi.',
            points: 0,
            reply: [{ who: 'them', en: 'Not the point, love. But yes, seven.', vi: 'Không phải ý đó, anh à. Nhưng ừ, bảy chiếc.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'amira-proposal',
    title: 'Nhắm mắt lại',
    scene: 'Chợ vãn. Amira đang buộc miệng mấy bao gia vị cuối cùng.',
    lines: [
      { who: 'you', en: 'Close your eyes, Amira. And hold out your hand.', vi: 'Nhắm mắt lại đi, Amira. Rồi chìa tay ra.' },
      { who: 'them', en: "Is it a spice? Please say it's not cardamom. You always get cardamom.", vi: 'Là gia vị à? Đừng bảo là bạch đậu khấu nhé. Lần nào anh cũng đoán trúng bạch đậu khấu.' },
      { who: 'narr', vi: 'Bạn đặt một chiếc hộp nhỏ vào lòng bàn tay cô.' },
      { who: 'you', en: "It's a ring. Will you marry me?", vi: 'Là một chiếc nhẫn. Em lấy anh nhé?' },
      { who: 'them', en: "My mum's ring is on this hand. Yours can have the other one.", vi: 'Nhẫn của mẹ em ở tay này. Nhẫn của anh sẽ ở tay kia.', cg: 'amira-cg-two-rings' },
      { who: 'them', en: "Yes. Yes! Count them. That's two yeses.", vi: 'Đồng ý. Đồng ý! Anh đếm đi. Hai lần đồng ý đấy.' },
      { who: 'narr', vi: 'Ở sạp bên cạnh, Hal đánh rơi cả một con cá thu.' },
    ],
  },
  vows: {
    id: 'amira-vows',
    title: 'Lời hứa ở phố biển',
    scene: 'Phố biển lúc chiều. Nora bế bé Maya đứng hàng đầu cạnh Theo; Gianna, Hal và Sol đứng quanh.',
    lines: [
      { who: 'narr', vi: 'Từ thị trấn, Leo đi chuyến xe số 9 lên, cầm một túi hạt hướng dương: hồi bé, mẹ anh sai anh đi mua hạt ở đúng góc chợ giờ là sạp của Amira.' },
      { who: 'narr', vi: 'Mẹ Amira đứng cạnh Nora, chiếc nhẫn vàng đá xanh của bà giờ nằm trên tay con gái.' },
      { who: 'them', en: 'I counted everyone here. Twenty-three. And my mum twice, she keeps moving.', vi: 'Em đếm hết mọi người rồi. Hai mươi ba. Mẹ em thì đếm hai lần, vì mẹ cứ đi tới đi lui.', cg: 'amira-cg-wedding' },
      { who: 'them', en: 'I promise to tell you the point of my stories. Eventually.', vi: 'Em hứa sẽ nói cho anh biết ý chính trong mọi câu chuyện của em. Sớm muộn gì cũng nói.' },
      { who: 'you', en: 'I promise to listen to the whole story. Every time.', vi: 'Anh hứa sẽ nghe hết cả câu chuyện. Lần nào cũng vậy.' },
      { who: 'them', en: 'And I promise to count every day with you. On my fingers.', vi: 'Và em hứa sẽ đếm từng ngày bên anh. Bằng ngón tay.' },
      { who: 'narr', vi: 'Nora khóc trước tiên. Hal tặng một con cá thu thắt nơ, Gianna mắng anh ta rồi cũng bật cười.' },
    ],
  },
  daily: [
    {
      id: 'amira-daily-1',
      title: 'Thiếu một hũ',
      scene: 'Sáng sớm ở sạp gia vị. Amira đang đếm hũ nghệ tây.',
      lines: [
        { who: 'them', en: "Morning, love. I've counted the saffron. Twenty jars.", vi: 'Chào buổi sáng, anh. Em đếm nghệ tây rồi. Hai mươi hũ.' },
        { who: 'you', en: 'Is that good?', vi: 'Thế là tốt hả em?' },
        { who: 'them', en: 'It was twenty-one last night. And Gianna came by at six.', vi: 'Tối qua là hai mươi mốt. Mà sáu giờ sáng Gianna có ghé qua.' },
      ],
    },
    {
      id: 'amira-daily-2',
      title: 'Thứ Ba của Gianna',
      scene: 'Amira xếp gói nghệ tây vào giỏ, chuẩn bị mang sang quán Gianna.',
      lines: [
        { who: 'them', en: "It's Tuesday. Gianna will shout about the saffron price today.", vi: 'Hôm nay thứ Ba. Gianna sẽ la về giá nghệ tây cho xem.' },
        { who: 'you', en: 'Every Tuesday?', vi: 'Thứ Ba nào cũng thế à?' },
        { who: 'them', en: "Every Tuesday. Then she feeds me. I've never once paid for lunch.", vi: 'Thứ Ba nào cũng thế. Xong rồi bà ấy cho em ăn. Em chưa trả tiền bữa trưa lần nào.' },
      ],
    },
    {
      id: 'amira-daily-3',
      title: 'Bữa Chủ nhật của mẹ',
      scene: 'Amira đưa bạn một mẩu giấy nhỏ, nét chữ của mẹ cô.',
      lines: [
        { who: 'them', en: "Mum's cooking for us on Sunday. She asks what you don't eat.", vi: 'Chủ nhật mẹ nấu cho hai đứa mình. Mẹ hỏi anh không ăn được món gì.' },
        { who: 'you', en: 'Tell her I eat everything.', vi: 'Bảo mẹ là anh ăn được hết.' },
        { who: 'them', en: "Don't say that to her. She'll test it.", vi: 'Đừng nói thế với mẹ. Mẹ sẽ thử thật đấy.' },
      ],
    },
    {
      id: 'amira-daily-4',
      title: 'Quế vị cá',
      scene: 'Amira nhấc một bao quế lên, nhăn mặt nhìn sang sạp của Hal.',
      lines: [
        { who: 'them', en: "Hal's ice box is leaking again. My cinnamon smells of fish.", vi: 'Thùng đá của Hal lại rỉ nước. Quế của em bốc mùi cá.' },
        { who: 'you', en: 'Do you want me to talk to him?', vi: 'Em có muốn anh nói chuyện với anh ấy không?' },
        { who: 'them', en: "No, I like shouting at him. It's our thing.", vi: 'Thôi, em thích tự mắng anh ta. Chuyện riêng của hai sạp đấy.' },
      ],
    },
    {
      id: 'amira-daily-5',
      title: 'Đếm bằng ngón tay',
      scene: 'Chiều, Amira ngồi trên chiếc ghế đẩu sau sạp, xòe hai bàn tay ra nhìn.',
      lines: [
        { who: 'them', en: 'A customer asked me to add up six things today.', vi: 'Hôm nay có bà khách nhờ em cộng sáu món.' },
        { who: 'them', en: 'I did it on my fingers. She laughed. I did not.', vi: 'Em cộng bằng ngón tay. Bà ấy cười. Em thì không.' },
        { who: 'them', en: 'And the sum was right, of course. It always is.', vi: 'Mà tính đúng nhé, tất nhiên. Lúc nào chẳng đúng.' },
      ],
      choice: {
        after: 1,
        q: 'Bạn nói gì với Amira?',
        options: [
          {
            id: 'amira-daily-5-a',
            en: "Your fingers have never been wrong. That's what counts.",
            vi: 'Ngón tay em chưa sai bao giờ. Thế mới đáng kể.',
            points: 20,
            reply: [{ who: 'them', en: "That's what counts. Oh, you made a joke. I like it.", vi: 'Thế mới đáng kể. Ôi, anh chơi chữ đấy à. Em thích.' }],
          },
          {
            id: 'amira-daily-5-b',
            en: "Next time, I'll count with you.",
            vi: 'Lần sau anh đếm cùng em.',
            points: 15,
            reply: [{ who: 'them', en: "Then we'll have twenty fingers. Perfect.", vi: 'Thế là mình có hai mươi ngón. Hoàn hảo.' }],
          },
          {
            id: 'amira-daily-5-c',
            en: 'Maybe just use a calculator?',
            vi: 'Hay em dùng máy tính cho xong?',
            points: 0,
            reply: [{ who: 'them', en: "Mrs Long said that too. I didn't listen to her either.", vi: 'Cô Long cũng nói vậy. Em cũng chẳng nghe cô.' }],
          },
        ],
      },
    },
    {
      id: 'amira-daily-6',
      title: 'Sạp nhỏ bên cạnh',
      scene: 'Cuối ngày, Amira đứng chống nạnh nhìn dãy sạp trên phố Chợ.',
      lines: [
        { who: 'them', en: 'Whoever owns the little stall next to mine sold six jars today.', vi: 'Ai đó có cái sạp nhỏ cạnh sạp em, hôm nay bán được sáu hũ.' },
        { who: 'you', en: 'You counted their jars too?', vi: 'Em đếm cả hũ của sạp người ta à?' },
        { who: 'them', en: 'Of course. I count everything on this street. Even the pigeons.', vi: 'Tất nhiên. Em đếm mọi thứ trên con phố này. Cả bồ câu.' },
      ],
    },
    {
      id: 'amira-daily-7',
      title: 'Bé Maya và hạt tiêu',
      scene: 'Amira vừa tiễn Nora và bé Maya đi, tay còn cầm hũ tiêu.',
      lines: [
        { who: 'them', en: 'Nora brought Maya to the stall. She sneezed at the pepper.', vi: 'Nora bế Maya tới sạp. Con bé hắt hơi vì hạt tiêu.' },
        { who: 'you', en: 'Oh no. Is she all right?', vi: 'Ôi. Con bé có sao không?' },
        { who: 'them', en: 'She laughed. Then sneezed again. Then laughed. Twice each.', vi: 'Con bé cười. Rồi lại hắt hơi. Rồi lại cười. Mỗi thứ hai lần.' },
      ],
    },
    {
      id: 'amira-daily-8',
      title: 'Mùi của nhà',
      scene: 'Chợ tan. Bạn phụ Amira kéo tấm bạt che sạp xuống.',
      lines: [
        { who: 'them', en: "You smell of cumin. That means you've been here too long.", vi: 'Người anh thơm mùi thì là. Nghĩa là anh ở đây lâu quá rồi.' },
        { who: 'you', en: 'Is that a bad thing?', vi: 'Thế là không hay à?' },
        { who: 'them', en: "No. It means you're home.", vi: 'Không. Nghĩa là anh đang ở nhà.', cg: 'amira-cg-home' },
      ],
    },
  ],
};

// ───────────────────────── married life, the learner down in the town ─────────────────────────

export const PHONE: readonly RomanceScene[] = [
  {
    id: 'amira-phone-1',
    title: 'Gọi lúc chợ đông',
    scene: 'Bạn ở dưới thị trấn. Amira gọi, sau lưng là tiếng Hal rao cá.',
    lines: [
      { who: 'them', en: "Love? It's me. Hal's shouting, so I'll be quick.", vi: 'Anh à? Em đây. Hal đang rao ầm lên, nên em nói nhanh thôi.' },
      { who: 'you', en: 'How was the market this morning?', vi: 'Sáng nay chợ thế nào em?' },
      { who: 'them', en: 'Seven customers before nine. I counted. Then I stopped counting and missed you.', vi: 'Bảy khách trước chín giờ. Em đếm đấy. Rồi em thôi đếm, và nhớ anh.' },
    ],
  },
  {
    id: 'amira-phone-2',
    title: 'Mẹ hỏi',
    scene: 'Tối, Amira gọi từ nhà mẹ cô.',
    lines: [
      { who: 'them', en: "Did you eat? Mum asked. I'm only asking because she asked.", vi: 'Anh ăn chưa? Mẹ hỏi đấy. Em hỏi chỉ vì mẹ hỏi thôi.' },
      { who: 'you', en: 'I had some soup.', vi: 'Anh ăn ít súp rồi.' },
      { who: 'them', en: "Soup is not dinner. Mum says. I'm only saying.", vi: 'Súp không phải bữa tối. Mẹ bảo thế. Em chỉ nói lại thôi.' },
    ],
  },
  {
    id: 'amira-phone-3',
    title: 'Theo nấu ăn',
    scene: 'Chiều, Amira gọi xuống thị trấn, giọng như đang nén cười.',
    lines: [
      { who: 'them', en: "Nora wants us both for dinner on Friday. Theo's cooking.", vi: 'Nora mời hai đứa mình ăn tối thứ Sáu. Theo nấu.' },
      { who: 'you', en: 'Theo cooks?', vi: 'Theo biết nấu à?' },
      { who: 'them', en: 'Theo cooks one thing, twice a year. This is one of the times.', vi: 'Theo nấu đúng một món, mỗi năm hai lần. Lần này là một trong hai lần đó.' },
    ],
  },
  {
    id: 'amira-phone-4',
    title: 'Cùng một cơn mưa',
    scene: 'Một chiều mưa. Amira gọi khi đang kéo bạt che sạp.',
    lines: [
      { who: 'them', en: "It's raining up here. Is it raining down there?", vi: 'Trên này đang mưa. Dưới đó có mưa không anh?' },
      { who: 'you', en: 'It just started.', vi: 'Vừa mới bắt đầu.' },
      { who: 'them', en: "Then we're under the same rain. That's something.", vi: 'Vậy là mình đứng dưới cùng một cơn mưa. Thế cũng là gì đó rồi.' },
    ],
  },
];

// ───────────────────────── the drama pack ─────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-amira-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-amira-${scene}-${n}`;

const promise1: DramaScene = {
  id: 'amira-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Sáng ở sạp gia vị. Amira vừa cân thì là vừa nói chuyện.',
  lines: [
    L('p1', 1, 'them', 'Mum says a promise is like saffron. A little goes a long way.', 'Mẹ bảo lời hứa giống nghệ tây. Một chút thôi mà đi được xa.'),
    L('p1', 2, 'them', "So, a little one. Tomorrow, after the market, meet me at Poppy's bakery.", 'Vậy thì một lời hứa nhỏ. Mai chợ tan, mình gặp nhau ở tiệm bánh của Poppy nhé.'),
    L('p1', 3, 'them', "Not Hal's. Hal's is next door to me, so that's work, not a date.", 'Không phải sạp của Hal. Sạp Hal sát vách em, ở đó là đi làm chứ không phải hẹn hò.'),
    L('p1', 4, 'them', 'Poppy saves me the gingerbread bears. Two of them, one each.', 'Poppy để dành bánh gừng hình gấu cho em. Hai cái, mỗi người một cái.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Amira ở đâu',
          line: id('p1', 2),
          answer: 'poppy',
          options: [
            { value: 'poppy', label: 'Tiệm bánh của Poppy' },
            { value: 'hal', label: 'Sạp cá của Hal' },
            { value: 'gianna', label: 'Quán của Gianna' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'amira-promise-2',
  title: 'Hẹn ở bến phà',
  scene: 'Trưa vắng khách. Amira ngồi xuống chiếc ghế đẩu cạnh bạn.',
  lines: [
    L('p2', 1, 'them', 'Mrs Long used to take us to the ferry on the last day of school.', 'Hồi xưa, ngày cuối năm học cô Long hay dẫn tụi em ra bến phà.'),
    L('p2', 2, 'them', "So, Sunday morning. Meet me at the ferry, by Captain Odile's boat.", 'Nên sáng Chủ nhật, mình gặp nhau ở bến phà nhé, cạnh tàu của thuyền trưởng Odile.'),
    L('p2', 3, 'them', "Not the big wheel. I'm not getting on the big wheel. I counted the seats once.", 'Không phải vòng đu quay. Em không lên vòng đu quay đâu. Có lần em đếm số ghế rồi.'),
    L('p2', 4, 'them', 'We can count the boats, like my mum and I did.', 'Mình đếm thuyền, như em với mẹ ngày xưa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Chủ nhật gặp Amira ở đâu',
          line: id('p2', 2),
          answer: 'odile',
          options: [
            { value: 'odile', label: 'Bến phà, cạnh tàu của Odile' },
            { value: 'fay', label: 'Vòng đu quay của Fay' },
            { value: 'w-bay', label: 'Bờ kè phố biển' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'amira-kept-1',
  title: 'Đúng hẹn ở tiệm bánh',
  scene: 'Bạn tới tiệm Twin Ovens đúng giờ. Amira đã đứng đó, tay cầm túi giấy.',
  lines: [
    L('k1', 1, 'them', "You came! Poppy saved the bears. Look at their noses.", 'Anh tới rồi! Poppy để dành bánh gấu đây. Nhìn cái mũi kìa.'),
    L('k1', 2, 'them', 'Raisins. Dot does the noses, from the back. Poppy says Dot counts them too.', 'Nho khô đấy. Dot gắn mũi, ở trong bếp. Poppy bảo Dot cũng đếm từng hạt.'),
    L('k1', 3, 'you', 'So there are two of you who count.', 'Vậy là có hai người hay đếm.'),
    L('k1', 4, 'them', 'Exactly. I like Dot already, and I have never seen her.', 'Đúng thế. Em quý Dot rồi, dù chưa thấy mặt cô ấy bao giờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Ai gắn mũi cho bánh gấu?', options: [{ id: 'dot', vi: 'Dot, ở trong bếp' }, { id: 'poppy', vi: 'Poppy, ở quầy' }, { id: 'amira', vi: 'Amira tự gắn' }], answer: 'dot', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'amira-kept-2',
  title: 'Đúng hẹn ở bến phà',
  scene: 'Sáng Chủ nhật ở bến phà. Amira đứng cạnh tàu của thuyền trưởng Odile.',
  lines: [
    L('k2', 1, 'them', "There you are. Odile is never late, so I worried you'd be.", 'Anh đây rồi. Odile chẳng bao giờ trễ, nên em lo anh trễ.'),
    L('k2', 2, 'them', 'Count with me. One, two, three, four boats out today.', 'Đếm với em đi. Một, hai, ba, bốn chiếc thuyền ra khơi hôm nay.'),
    L('k2', 3, 'them', 'Four boats, the sun and you. Good morning.', 'Bốn chiếc thuyền, mặt trời và anh. Chào buổi sáng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Sáng nay có mấy chiếc thuyền ra khơi?', options: [{ id: 'four', vi: 'Bốn chiếc' }, { id: 'fourteen', vi: 'Mười bốn chiếc' }, { id: 'two', vi: 'Hai chiếc' }], answer: 'four', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'amira-quarrel-missed',
  title: 'Chuyện bà khách sáng nay',
  scene: 'Sáng hôm sau ở sạp gia vị. Amira vừa xúc thì là vào túi vừa kể chuyện.',
  lines: [
    L('qm', 1, 'them', 'Let me tell you about a customer this morning. A woman.', 'Để em kể anh nghe chuyện một bà khách sáng nay.'),
    L('qm', 2, 'them', 'She bought cumin and said her husband would come and pay.', 'Bà ấy mua thì là, rồi bảo chồng sẽ tới trả tiền.'),
    L('qm', 3, 'them', 'Then she waited, counting on her fingers. Ten, twenty, forty minutes.', 'Rồi bà ấy đứng chờ, đếm trên đầu ngón tay. Mười, hai mươi, bốn mươi phút.'),
    L('qm', 4, 'them', "And he never came. Forty minutes, outside Poppy's. Funny, isn't it?", 'Mà ông ấy chẳng tới. Bốn mươi phút, trước cửa tiệm Poppy. Buồn cười nhỉ?'),
    L('qm', 5, 'them', 'So. What do you think of my customer?', 'Thế. Anh thấy bà khách của em thế nào?'),
    L('qm', 6, 'you', "That was you, waiting for me. I'm sorry. I should have come.", 'Người đó là em, đứng chờ anh. Anh xin lỗi. Lẽ ra anh phải tới.'),
    L('qm', 7, 'you', 'Poor woman. Did her husband ever pay?', 'Tội bà ấy. Thế rốt cuộc ông chồng có tới trả tiền không?'),
    L('qm', 8, 'you', "Cumin's selling well this week, isn't it?", 'Tuần này thì là bán chạy nhỉ?'),
    L('qm', 9, 'them', 'Yes. That was me. Thank you for hearing it.', 'Ừ. Người đó là em. Cảm ơn anh đã nghe ra.'),
    L('qm', 10, 'them', 'There was no husband, love. There was no cumin. There was me.', 'Làm gì có ông chồng nào, anh à. Cũng chẳng có thì là. Chỉ có em thôi.'),
    L('qm', 11, 'them', "It's not about the cumin. Listen to the end of my stories.", 'Đâu phải chuyện thì là. Nghe hết câu chuyện của em đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3), id('qm', 4)] },
    { kind: 'question', about: id('qm', 3), q: 'Người phụ nữ trong chuyện đã chờ bao lâu?', options: [{ id: 'forty', vi: 'Bốn mươi phút' }, { id: 'fourteen', vi: 'Mười bốn phút' }, { id: 'twenty', vi: 'Hai mươi phút' }], answer: 'forty', hit: 'missed-count' },
    {
      kind: 'intent',
      ask: [id('qm', 5)],
      options: [
        { label: 'Nhận ra người chờ là Amira, xin lỗi vì không tới', say: id('qm', 6), reply: [id('qm', 9)], right: true },
        { label: 'Hỏi ông chồng có tới trả tiền không', say: id('qm', 7), reply: [id('qm', 10)], right: false },
        { label: 'Nói chuyện thì là bán chạy', say: id('qm', 8), reply: [id('qm', 11)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'amira-cold-missed',
  title: 'Amira đang giận',
  scene: 'Hôm sau nữa. Amira đứng sau sạp, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. The pepper's in.", 'Chào buổi sáng. Tiêu về rồi.'),
    L('cm', 2, 'them', 'Poppy asked after you. I said you were busy.', 'Poppy hỏi thăm anh. Em bảo anh bận.'),
    L('cm', 3, 'them', 'Forty minutes is long enough to count every brick on a bakery.', 'Bốn mươi phút đủ để đếm hết từng viên gạch trên một tiệm bánh.'),
    L('cm', 4, 'them', 'Anyway. Black pepper or white?', 'Thôi. Tiêu đen hay tiêu trắng?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'amira-apology-missed',
  title: 'Xin lỗi Amira',
  scene: 'Chợ tan. Amira đang buộc miệng các bao gia vị.',
  lines: [
    L('am', 1, 'you', "I'm sorry, Amira. About yesterday.", 'Anh xin lỗi, Amira. Chuyện hôm qua.'),
    L('am', 2, 'them', 'Mm. Which part of yesterday? There were a lot of parts.', 'Ừm. Phần nào của hôm qua? Hôm qua nhiều phần lắm.'),
    L('am', 3, 'them', "The part where I stood outside Poppy's for forty minutes.", 'Cái phần em đứng trước cửa tiệm Poppy bốn mươi phút ấy.'),
    L('am', 4, 'them', "Forty. Yes. Thank you. That's the right number.", 'Bốn mươi. Đúng. Cảm ơn anh. Đúng con số đó.'),
    L('am', 5, 'them', 'Something like that. The number was wrong, but the sorry is fine.', 'Đại loại vậy. Con số sai rồi, nhưng lời xin lỗi thì được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2), id('am', 3)] },
    { kind: 'typed', line: id('am', 3), chunk: 'forty minutes', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'amira-quarrel-gift',
  title: 'Chuyện ông hàng xóm',
  scene: 'Giữa trưa ở sạp gia vị. Amira lau mặt cân rất kỹ, không nhìn bạn.',
  lines: [
    L('qg', 1, 'them', 'Hal heard it from a bus driver. Somebody in the town got a lovely present.', 'Hal nghe một bác tài xe buýt kể. Có người dưới thị trấn được một món quà rất đẹp.'),
    L('qg', 2, 'them', 'It reminds me of a neighbour of ours, when I was small.', 'Nó làm em nhớ tới một ông hàng xóm, hồi em còn nhỏ.'),
    L('qg', 3, 'them', 'He gave presents to the whole street. Bread, flowers, a scarf for the postman.', 'Ông ấy tặng quà cho cả phố. Bánh mì, hoa, một chiếc khăn quàng cho bác đưa thư.'),
    L('qg', 4, 'them', 'And his wife, at home? Nothing. Mum said, that man only looks out of the window.', 'Còn vợ ông ấy, ở nhà? Chẳng có gì. Mẹ bảo, ông ấy chỉ biết nhìn ra ngoài cửa sổ.'),
    L('qg', 5, 'them', "Funny story, isn't it?", 'Chuyện buồn cười nhỉ?'),
    L('qg', 6, 'you', "You mean me. I'm sorry. You come first, and I should show it.", 'Em đang nói anh. Anh xin lỗi. Em là người quan trọng nhất, và anh phải cho em thấy điều đó.'),
    L('qg', 7, 'you', 'What happened to the neighbour in the end?', 'Rồi cuối cùng ông hàng xóm ra sao?'),
    L('qg', 8, 'you', 'Who told Hal? That bus driver talks too much.', 'Ai kể với Hal vậy? Bác tài xế đó nhiều chuyện quá.'),
    L('qg', 9, 'them', "Mm. Mum would like you. She'd still make you wash up.", 'Ừm. Mẹ sẽ quý anh đấy. Nhưng vẫn bắt anh rửa bát.'),
    L('qg', 10, 'them', 'He moved away. That was not the point of the story, love.', 'Ông ấy chuyển đi rồi. Đó đâu phải ý chính của câu chuyện, anh à.'),
    L('qg', 11, 'them', 'Never mind who told. Listen to the end of the story.', 'Ai kể thì kệ. Nghe hết câu chuyện đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4)] },
    { kind: 'question', about: id('qg', 3), q: 'Ông hàng xóm tặng bác đưa thư cái gì?', options: [{ id: 'scarf', vi: 'Một chiếc khăn quàng' }, { id: 'bread', vi: 'Bánh mì' }, { id: 'flowers', vi: 'Một bó hoa' }], answer: 'scarf', hit: 'gift-detail' },
    {
      kind: 'intent',
      ask: [id('qg', 5)],
      options: [
        { label: 'Nhận ra câu chuyện nói về mình, xin lỗi', say: id('qg', 6), reply: [id('qg', 9)], right: true },
        { label: 'Hỏi rốt cuộc ông hàng xóm ra sao', say: id('qg', 7), reply: [id('qg', 10)], right: false },
        { label: 'Trách bác tài xế nhiều chuyện', say: id('qg', 8), reply: [id('qg', 11)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'amira-cold-gift',
  title: 'Amira đang giận',
  scene: 'Hôm sau. Amira đang dán nhãn giá mới lên mấy hũ nghệ tây.',
  lines: [
    L('cg', 1, 'them', "Hello. Saffron's gone up again this week.", 'Chào. Tuần này nghệ tây lại lên giá.'),
    L('cg', 2, 'them', 'Gianna will shout on Tuesday. Same as always.', 'Thứ Ba Gianna sẽ la cho xem. Như mọi khi.'),
    L('cg', 3, 'them', 'Some people get lovely presents. Some people get shouted at about saffron.', 'Có người được quà đẹp. Có người bị la vì giá nghệ tây.'),
    L('cg', 4, 'them', 'Anyway. Do you need anything?', 'Thôi. Anh có cần gì không?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'amira-apology-gift',
  title: 'Xin lỗi Amira',
  scene: 'Chiều tối, Amira đang đếm tiền trong hộp thiếc.',
  lines: [
    L('ag', 1, 'you', "Amira, I'm sorry. About the present.", 'Amira, anh xin lỗi. Về món quà.'),
    L('ag', 2, 'them', "Tell me what you're sorry for. Properly, like a story.", 'Kể em nghe anh xin lỗi vì cái gì. Cho đàng hoàng, như kể chuyện ấy.'),
    L('ag', 3, 'them', 'Hearing it from Hal, who heard it from a bus driver.', 'Vì em phải nghe chuyện đó từ Hal, mà Hal lại nghe từ bác tài xế.'),
    L('ag', 4, 'them', 'Good. Next time, I hear it from you. First.', 'Được. Lần sau, em nghe từ anh. Trước tiên.'),
    L('ag', 5, 'them', 'Close enough. You can carry the pepper home.', 'Cũng gần đúng. Thôi anh xách giùm em bao tiêu về.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2), id('ag', 3)] },
    { kind: 'typed', line: id('ag', 3), chunk: 'a bus driver', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'amira-quarrel-outing',
  title: 'Cô bé ở cổng trường',
  scene: 'Sáng ở sạp gia vị. Amira kể chuyện; Hal ở sạp bên cạnh cứ chen vào.',
  third: 'hal',
  lines: [
    L('qo', 1, 'them', 'Do you know what Mrs Long did on our school trip?', 'Anh có biết cô Long đã làm gì trong chuyến đi chơi của lớp em không?'),
    L('qo', 2, 'third', 'Amira, a lady wants to know what goes with mackerel.', 'Amira, có bà khách muốn biết cá thu thì nêm gì.'),
    L('qo', 3, 'them', 'She took the whole class to the beach, and forgot one girl at the gate.', 'Cô dẫn cả lớp ra biển, mà bỏ quên một cô bé ở cổng trường.'),
    L('qo', 4, 'third', "Never mind, I'll tell her lemon. I always say lemon.", 'Thôi khỏi, để tôi bảo bà ấy chanh. Lúc nào tôi cũng bảo chanh.'),
    L('qo', 5, 'them', 'Then yesterday, two people got off the number nine together. Laughing.', 'Rồi hôm qua, có hai người cùng bước xuống xe số 9. Cười nói vui vẻ.'),
    L('qo', 6, 'them', 'One of them was you. And I thought of that girl at the gate.', 'Một người là anh. Và em nghĩ tới cô bé ở cổng trường.'),
    L('qo', 7, 'them', 'Anyway. How was your day yesterday?', 'Thôi. Hôm qua của anh thế nào?'),
    L('qo', 8, 'you', 'You were the girl at the gate. Next time I come up, it is for you.', 'Em là cô bé ở cổng trường. Lần sau anh lên đây là vì em.'),
    L('qo', 9, 'you', 'Great, thanks. The weather was lovely.', 'Vui lắm, cảm ơn em. Trời đẹp lắm.'),
    L('qo', 10, 'you', 'Mrs Long forgot someone? That is terrible.', 'Cô Long bỏ quên một học sinh à? Tệ thật.'),
    L('qo', 11, 'them', "Next time, then. I'll meet the bus myself.", 'Vậy lần sau nhé. Em sẽ tự ra đón xe.'),
    L('qo', 12, 'them', "Lovely. Good. I'm glad somebody had a lovely day.", 'Đẹp. Tốt. Em mừng là có người được một ngày đẹp trời.'),
    L('qo', 13, 'them', "That's not the point of the story. It never is, with me.", 'Đó không phải ý chính của câu chuyện. Chuyện của em chẳng bao giờ ở chỗ đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4), id('qo', 5), id('qo', 6)] },
    {
      kind: 'question',
      about: id('qo', 6),
      q: 'Hôm qua Amira đã thấy gì?',
      options: [
        { id: 'bus', vi: 'Bạn cùng một người khác bước xuống xe số 9' },
        { id: 'beach', vi: 'Cô Long dẫn cả lớp ra biển' },
        { id: 'lemon', vi: 'Hal bảo khách nêm cá thu bằng chanh' },
      ],
      answer: 'bus',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 7)],
      options: [
        { label: 'Nhận ra Amira thấy mình bị bỏ lại, hứa lần sau lên vì cô', say: id('qo', 8), reply: [id('qo', 11)], right: true },
        { label: 'Kể hôm qua vui, trời đẹp', say: id('qo', 9), reply: [id('qo', 12)], right: false },
        { label: 'Bàn chuyện cô Long bỏ quên học sinh', say: id('qo', 10), reply: [id('qo', 13)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'amira-cold-outing',
  title: 'Amira đang giận',
  scene: 'Hôm sau. Amira đang xếp lại mấy bao thì là, không ngẩng lên.',
  lines: [
    L('co', 1, 'them', 'Morning. The bus was early today.', 'Chào buổi sáng. Hôm nay xe buýt tới sớm.'),
    L('co', 2, 'them', 'Hal says it was full. Lots of people.', 'Hal bảo xe chật kín. Đông người lắm.'),
    L('co', 3, 'them', "I know all about being left at the gate. I'm very good at it.", 'Bị bỏ lại ở cổng thì em rành lắm. Em giỏi khoản đó.'),
    L('co', 4, 'them', 'Do you want cumin? We have lots.', 'Anh lấy thì là không? Còn nhiều lắm.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'amira-apology-outing',
  title: 'Xin lỗi Amira',
  scene: 'Tối. Amira ngồi trên chiếc ghế đẩu sau sạp, ôm ly trà.',
  lines: [
    L('ao', 1, 'you', "I'm sorry about the bus, Amira.", 'Anh xin lỗi chuyện chuyến xe, Amira.'),
    L('ao', 2, 'them', 'The bus did nothing wrong, love. Say the real bit.', 'Chuyến xe có làm gì sai đâu, anh. Nói cái phần thật ấy.'),
    L('ao', 3, 'them', 'You came up to the city with someone, and walked past my stall.', 'Anh lên thành phố với người khác, rồi đi ngang qua sạp của em.'),
    L('ao', 4, 'them', 'Yes. Thank you. Come up with me next time.', 'Đúng. Cảm ơn anh. Lần sau lên đây với em nhé.'),
    L('ao', 5, 'them', "More or less. I'll take more or less.", 'Cũng tàm tạm. Em nhận tàm tạm vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2), id('ao', 3)] },
    { kind: 'typed', line: id('ao', 3), chunk: 'walked past my stall', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'amira-quarrel-neglect',
  title: 'Chậu húng của mẹ',
  scene: 'Chiều. Bạn ghé sạp sau mấy ngày không lên. Amira vừa xếp hàng vừa kể chuyện.',
  lines: [
    L('qn', 1, 'them', 'My mum has a basil plant on her windowsill.', 'Mẹ em có một chậu húng quế trên bậu cửa sổ.'),
    L('qn', 2, 'them', 'She went to see my aunt, and nobody watered it.', 'Mẹ đi thăm dì em, mà chẳng ai tưới nó.'),
    L('qn', 3, 'them', 'One, two, three, four, five days. It went all yellow.', 'Một, hai, ba, bốn, năm ngày. Nó vàng úa hết.'),
    L('qn', 4, 'them', "Five days. Funny, I've been counting something else as well.", 'Năm ngày. Lạ ghê, em cũng đang đếm một thứ khác nữa.'),
    L('qn', 5, 'them', 'So. Do you know a good way to bring a plant back?', 'Thế. Anh có biết cách nào cứu một cái cây không?'),
    L('qn', 6, 'you', "I haven't come by for five days. I'm sorry. I'll come every day.", 'Năm ngày rồi anh không ghé. Anh xin lỗi. Anh sẽ tới mỗi ngày.'),
    L('qn', 7, 'you', 'Water it every morning, and put it in the sun.', 'Sáng nào cũng tưới, rồi để ra chỗ có nắng.'),
    L('qn', 8, 'you', 'Your aunt should have watered it.', 'Lẽ ra dì em phải tưới chứ.'),
    L('qn', 9, 'them', "Every day. I'll count. You know I will.", 'Mỗi ngày. Em sẽ đếm đấy. Anh biết mà.'),
    L('qn', 10, 'them', "Good advice. For plants. I wasn't only talking about plants.", 'Lời khuyên hay. Cho cây. Em đâu chỉ nói chuyện cây.'),
    L('qn', 11, 'them', "My aunt was with my mum. That's not the point, love.", 'Dì em đi cùng mẹ mà. Không phải ý đó đâu, anh à.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3), id('qn', 4)] },
    { kind: 'question', about: id('qn', 3), q: 'Chậu húng bị bỏ không ai tưới mấy ngày?', options: [{ id: 'five', vi: 'Năm ngày' }, { id: 'fifteen', vi: 'Mười lăm ngày' }, { id: 'four', vi: 'Bốn ngày' }], answer: 'five', hit: 'neglect-count' },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Hiểu năm ngày là năm ngày mình không ghé, xin lỗi', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Khuyên cách chăm cây húng', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Bảo lẽ ra dì phải tưới', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'amira-cold-neglect',
  title: 'Amira đang giận',
  scene: 'Hôm sau. Amira đứng sau sạp, đang nhặt mấy hạt bạch đậu khấu rơi.',
  lines: [
    L('cn', 1, 'them', "Hi. Oh, you're here.", 'Chào. Ồ, anh tới à.'),
    L('cn', 2, 'them', "Mum's basil came back, by the way. It just needed water.", 'Nhân tiện, chậu húng của mẹ sống lại rồi. Nó chỉ cần nước thôi.'),
    L('cn', 3, 'them', 'Funny how fast things go yellow when nobody comes to look.', 'Lạ thật, mọi thứ vàng úa nhanh thế nào khi chẳng ai ghé nhìn.'),
    L('cn', 4, 'them', "Anyway. Cardamom's on offer.", 'Thôi. Bạch đậu khấu đang giảm giá.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'amira-apology-neglect',
  title: 'Xin lỗi Amira',
  scene: 'Chợ tan. Amira ngồi một mình sau sạp, xòe bàn tay ra nhìn.',
  lines: [
    L('an', 1, 'you', "Amira, I'm sorry. I've stayed away too long.", 'Amira, anh xin lỗi. Anh bỏ đi lâu quá.'),
    L('an', 2, 'them', "How long, though? You know I'll check your number.", 'Nhưng mà bao lâu? Anh biết em sẽ kiểm tra con số đấy.'),
    L('an', 3, 'them', 'Five days. I counted them on one hand. All five fingers.', 'Năm ngày. Em đếm trên một bàn tay. Đủ cả năm ngón.'),
    L('an', 4, 'them', 'Five. Right number. Right sorry. Come here.', 'Năm. Đúng con số. Đúng lời xin lỗi. Lại đây.'),
    L('an', 5, 'them', "Wrong number. But I'll count it as a sorry.", 'Sai số rồi. Nhưng em vẫn tính đó là một lời xin lỗi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2), id('an', 3)] },
    { kind: 'typed', line: id('an', 3), chunk: 'five days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 5)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'amira-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Amira đang cân gia vị, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Can't talk, love. Gianna wants three bags by twelve.", 'Em không nói chuyện được, anh à. Gianna cần ba túi trước mười hai giờ.'),
    L('c1', 2, 'them', "And I've only filled two. So I'm counting again.", 'Mà em mới đóng được hai. Nên em lại phải đếm.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Gianna cần gì?', options: [{ id: 'three', vi: 'Ba túi, trước mười hai giờ' }, { id: 'two', vi: 'Hai túi, trước mười hai giờ' }, { id: 'late', vi: 'Ba túi, trước hai giờ chiều' }], answer: 'three', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'amira-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Amira đang lau một bao quế ướt, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Oh, hello. Hal's ice is in my cinnamon again.", 'Ồ, chào. Đá bên Hal lại chảy vào quế của em.'),
    L('c2', 2, 'them', "I'll be a while sorting it out. Don't wait.", 'Em còn lâu mới dọn xong. Anh đừng chờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Chuyện gì xảy ra ở sạp?', options: [{ id: 'ice', vi: 'Đá bên sạp Hal chảy vào quế' }, { id: 'cumin', vi: 'Hal làm đổ bao thì là' }, { id: 'gianna', vi: 'Gianna trả lại bao quế' }], answer: 'ice', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'amira-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Amira đang ghi sổ hàng, bỗng dừng bút.',
  lines: [
    L('bt', 1, 'them', 'Mrs Long always made a cake on our birthdays. Mine was a disaster.', 'Cô Long lúc nào cũng làm bánh vào sinh nhật học trò. Sinh nhật em thì hỏng bét.'),
    L('bt', 2, 'them', "It's the eighth of November. She wrote down the eighteenth, and I cried.", 'Sinh nhật em là ngày mùng tám tháng Mười Một. Cô ghi nhầm thành mười tám, thế là em khóc.'),
    L('bt', 3, 'them', "So don't get it wrong, love. You know I'll check.", 'Nên anh đừng nhầm nhé. Anh biết em sẽ kiểm tra mà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Amira',
          line: id('bt', 2),
          answer: '11-08',
          options: [
            { value: '11-08', label: '8 tháng 11' },
            { value: '11-18', label: '18 tháng 11' },
            { value: '09-08', label: '8 tháng 9' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'amira-birthday-day',
  title: 'Sinh nhật Amira',
  scene: 'Ngày mùng tám tháng Mười Một. Bạn tới sạp gia vị, tay cầm một bó hoa.',
  lines: [
    L('bd', 1, 'them', 'You got the date right! The eighth! Not the eighteenth!', 'Anh nhớ đúng ngày! Mùng tám! Không phải mười tám!'),
    L('bd', 2, 'them', 'Nora brought cumin biscuits. She baked them herself, which is brave.', 'Nora mang bánh quy thì là tới. Tự tay cậu ấy nướng, gan thật.'),
    L('bd', 3, 'you', 'Happy birthday, Amira. These are from me.', 'Chúc mừng sinh nhật em, Amira. Hoa của anh đây.'),
    L('bd', 4, 'them', "Flowers! I'll count them later. No, now. One, two.", 'Hoa! Lát em đếm. À không, đếm luôn. Một, hai.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2)] },
    { kind: 'question', about: id('bd', 2), q: 'Nora mang gì tới?', options: [{ id: 'biscuits', vi: 'Bánh quy thì là tự nướng' }, { id: 'flowers', vi: 'Một bó hướng dương' }, { id: 'bears', vi: 'Bánh gừng hình gấu của Poppy' }], answer: 'biscuits', hit: 'birthday-q' },
    { kind: 'say', lines: [id('bd', 3), id('bd', 4)] },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'amira-separation',
  title: 'Amira muốn nói chuyện nghiêm túc',
  scene: 'Tối, chợ đã đóng. Amira ngồi đối diện bạn trên hai chiếc ghế đẩu.',
  lines: [
    L('sp', 1, 'them', 'Mum says when two spices fight in a pot, you take one out for a while.', 'Mẹ bảo hai thứ gia vị mà cãi nhau trong nồi, thì nhấc một thứ ra một lúc.'),
    L('sp', 2, 'them', "So I'll stay at Mum's for a while. Two weeks, maybe.", 'Nên em sẽ về ở với mẹ một thời gian. Chắc hai tuần.'),
    L('sp', 3, 'them', "I'm not counting it as an ending. Just a while.", 'Em không tính đây là kết thúc. Chỉ một thời gian thôi.'),
    L('sp', 4, 'you', "If that's what you need, Amira.", 'Nếu em cần như vậy, Amira.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Amira sẽ làm gì?', options: [{ id: 'mum', vi: 'Về ở với mẹ chừng hai tuần' }, { id: 'nora', vi: 'Sang ở nhà Nora hai tháng' }, { id: 'close', vi: 'Đóng sạp gia vị một thời gian' }], answer: 'mum', hit: 'separation-q' },
    { kind: 'say', lines: [id('sp', 4)] },
  ],
};

const mediation: DramaScene = {
  id: 'amira-mediation',
  title: 'Nora ngồi ở giữa',
  scene: 'Phòng sau tiệm hoa Sunflower Corner. Ấm trà giữa ba người, Amira ngồi phía bên kia.',
  third: 'nora',
  lines: [
    L('md', 1, 'third', "Right. Amira tells stories, so I'll be quick.", 'Được rồi. Amira hay kể chuyện, nên tôi nói nhanh thôi.'),
    L('md', 2, 'third', "Since we were eleven, she's never once said the thing straight.", 'Từ hồi tụi tôi mười một tuổi, cậu ấy chưa lần nào nói thẳng điều mình muốn.'),
    L('md', 3, 'third', 'Listen to the end of her story. The end is where she hides it.', 'Nghe tới cuối câu chuyện của cậu ấy. Điều cậu ấy giấu nằm ở cuối.'),
    L('md', 4, 'them', 'I just want to be the first person you tell things to.', 'Em chỉ muốn là người đầu tiên được anh kể mọi chuyện.'),
    L('md', 5, 'them', 'Not the last. Not after Hal and the bus driver.', 'Không phải người cuối cùng. Không phải sau Hal và bác tài xế.'),
    L('md', 6, 'third', "There. That's the end of the story. Was that so hard?", 'Đấy. Hết câu chuyện rồi. Khó lắm à?'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Nora', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Amira', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Amira cần điều gì?', options: [{ id: 'first', vi: 'Là người đầu tiên được bạn kể mọi chuyện' }, { id: 'move', vi: 'Bạn chuyển hẳn lên Westbay ở' }, { id: 'hal', vi: 'Bạn thôi nói chuyện với Hal' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `amira-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Amira vẫn mở sạp như thường.',
  ['I made tea for two this morning. Habit.', 'Sáng nay em pha trà hai cốc. Quen tay.'],
  ['So, love. How does this story end?', 'Vậy, anh à. Câu chuyện này kết thúc thế nào?'],
  ['Not here. I want to take the papers back.', 'Không phải ở đây. Anh muốn rút lại giấy tờ.'],
  ['Maybe it ends here.', 'Có lẽ nó kết thúc ở đây.'],
  ["Then we'll make it a longer story. Slowly.", 'Vậy mình kể nó dài thêm. Từ từ thôi.'],
  ["Maybe. I hope it's a good ending, at least.", 'Có lẽ. Mong ít ra đó là một cái kết đẹp.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Amira đứng sau sạp, tay cầm mẩu giấy của mẹ.',
  ['Mum asked if she should still cook for you on Sunday.', 'Mẹ hỏi Chủ nhật này có nên nấu phần anh nữa không.'],
  ['What should I tell her?', 'Em nên trả lời mẹ thế nào?'],
  ["Tell her yes. I'll be there on Sunday.", 'Bảo mẹ là có. Chủ nhật anh sẽ tới.'],
  ['Tell her not to cook for me.', 'Bảo mẹ đừng nấu phần anh.'],
  ["She'll make enough for twelve. She always does.", 'Mẹ sẽ nấu đủ cho mười hai người. Lần nào cũng thế.'],
  ["I'll tell her. She'll cook anyway.", 'Em sẽ nói. Nhưng kiểu gì mẹ cũng nấu.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Amira đang kéo bạt che sạp.',
  ["Tomorrow it's signed. I've counted the hours. Twenty-two left.", 'Mai là ký xong. Em đếm từng giờ rồi. Còn hai mươi hai tiếng.'],
  ['Is there anything you want to say?', 'Anh có điều gì muốn nói không?'],
  ["Don't let them sign it. Please stay.", 'Đừng để người ta ký. Làm ơn ở lại.'],
  ['Let it be signed. We tried.', 'Cứ để người ta ký. Mình đã cố rồi.'],
  ['I was hoping. I was counting on it.', 'Em đã mong thế. Em đã trông vào điều đó.'],
  ['We did. Look after yourself, love.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'amira-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Amira ngồi lần cuối sau sạp gia vị, mùi thì là còn vương.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, your cardamom is always half price here.', 'Dù thế nào, bạch đậu khấu của anh ở đây luôn nửa giá.'),
    L('pt', 2, 'them', 'And if you ever guess it with your eyes shut, it is free.', 'Còn nếu anh nhắm mắt mà đoán trúng, thì miễn phí.'),
    L('pt', 3, 'you', 'Thank you, Amira. For everything.', 'Cảm ơn em, Amira. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Amira hứa điều gì?', options: [{ id: 'cardamom', vi: 'Bạch đậu khấu luôn nửa giá' }, { id: 'saffron', vi: 'Nghệ tây luôn miễn phí' }, { id: 'cinnamon', vi: 'Quế luôn nửa giá' }], answer: 'cardamom', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'amira-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều vắng. Bạn đi ngang sạp gia vị, Amira giơ một nắm gì đó lên.',
  lines: [
    L('rc', 1, 'them', 'Close your eyes. Smell this one. Go on.', 'Nhắm mắt lại. Ngửi cái này. Thử đi.'),
    L('rc', 2, 'them', "Seven boats and a sunset. That's what it smells like to me.", 'Bảy chiếc thuyền và một buổi hoàng hôn. Với em, nó có mùi như thế.'),
    L('rc', 3, 'them', 'Funny what a smell brings back.', 'Lạ thật, một mùi hương gợi lại bao nhiêu chuyện.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Amira đang nhắc lại chuyện gì?', options: [{ id: 'boats', vi: 'Buổi chiều hai người đếm thuyền ở phố biển' }, { id: 'cardamom', vi: 'Lần đầu bạn đoán ra bạch đậu khấu' }, { id: 'lantern', vi: 'Chiếc đèn lồng màu nghệ ở sạp của Sol' }], answer: 'boats', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'amira',
  mediator: 'nora',
  birthdayDate: '11-08',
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
      you: [L('ex', 1, 'them', 'Oh. Hello. Cardamom, as usual?', 'Ồ. Chào. Bạch đậu khấu, như mọi khi hả?'), L('ex', 2, 'them', "Mum asks about you. I tell her you're fine.", 'Mẹ hay hỏi thăm anh. Em bảo anh vẫn khỏe.')],
      them: [L('ex', 3, 'them', "Hi. You look well. I'm glad.", 'Chào. Trông anh khỏe. Em mừng.'), L('ex', 4, 'them', "I'm doing better. I count less these days.", 'Em đỡ hơn rồi. Dạo này em đếm ít hơn.')],
      kind: [L('ex', 5, 'them', 'There you are, love! Half price, like I said.', 'Anh đây rồi! Nửa giá, như em đã nói.'), L('ex', 6, 'them', 'Come and smell the new saffron. Eyes closed.', 'Lại đây ngửi nghệ tây mới về. Nhắm mắt lại.')],
    },
    reconcile,
  },
};
