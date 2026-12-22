// tess · Tess, the coffee cart on the terminal plaza: courtship, wedding, married life and her drama pack
// (docs/marriage-plan.md §5, §7, §8; the contract in ./index and core/town/romanceTypes Suitor, core/town/dramaTypes
// DramaPack). Canon: docs/city.md §3, §6, §10, §15–§16, §24 and her own lines (data/city/chats.ts ct-tess-*,
// jobs/tess.ts, gatherings.ts storm-2 / gatehouse-2): learnt coffee at Emma's at seventeen (burnt the milk for two
// weeks; "the milk tells you when it's ready"); dreams of "four walls and a lemon cake"; put her eight hundred into the
// deposit of Rico's firm; drives car two in the evenings; leaves the office a spoken word a day with a sum in it; knows
// every order on the plaza. Sunny and quick, as her portrait and her chats are (docs/portraits/westbay/tess.md): she
// talks to everybody, counts everything, and calls people "love".
//
// Her wound (planted on dates 1–3, paid off on date 8, the proposal and the vows): she and her mum moved nine times
// before she was sixteen, so she keeps everything ready to leave: a cart on wheels, a cake tin that has been in nine
// kitchens and never unpacked, four dollars twenty of bus fare in her apron, and once eight hundred dollars of leaving
// money, the money she gave to Rico's deposit without knowing why. She knows everybody's order; nobody asks hers (hot
// chocolate). Her crisis is her own: the night before her shop on the seafront opens, she has packed the cart back on
// the plaza. The key line turns on won't / wanna: "Tomorrow's the first morning in the shop. I won't be there." On
// date 8 she sees it: she gave away her leaving money and never left. The proposal pays it off: a hot chocolate he made
// (her order, the milk burnt), "Unpack here, with me", and she drops the bus fare into the tip jar.
//
// The route (docs/romance-branching.md §13): confess (thirty sunflowers from Nora's; "what do you drink, Tess?") → 1
// cabin seven on Fay's wheel, the station machine's hot chocolate / 2 Poppy's oven at night, the tin of nine kitchens /
// 3 Mrs Okafor's departures board, KEY eighteen / eighty ("Westbay's been eighteen months") / 4 a night in car two, Rico
// on the radio, Pete home / 5 the empty shop, KEY a quarter to / past nine (the agent) / 6 painting it primrose yellow,
// Rico, Claire's cookbooks, Priya's twelve coffees / 7 CRISIS, Sunday 11 p.m. at the packed cart, KEY won't / wanna /
// 8 the opening, Pete at five past six, Mrs Okafor, Emma on the phone → the proposal at ten to six (good / usual / "not
// yet"), two make-up dates (wanna / won't: Mum on the four forty; sixteen / sixty), the vows, ten chapters of married
// life. Flags: tess-eighteen (3) → the good ending, the vows; tess-on-time (5) → 7; tess-unpacked (7) → 8;
// tess-left-the-cart (7, went home) → 8, "not yet", the return date tess-again-1.
//
// Not a closed track for two: the people round her speak in her scenes (`who: 'other'`, `as`) and to each other: Rico
// (radio, paint, his speech and Gus's microphone, car two's keys), Fay, Poppy, Mrs Okafor (her board, a platform
// ticket, the punctual proposal), Pete (always first at five past six), Claire (cookbooks, the price board), Priya and
// Hana (twelve coffees; the hundredth), Amira (cardamom on Tuesdays), Gus, and Emma down in the town on the phone. Her
// mum is told, never heard.
//
// Her faces are the one sheet of nine (docs/portraits/westbay/tess.md): neutral, happy, sad, love (shy), surprised,
// moved, pout (sulking), thinking, worried. Courted by a man: before her yes "tôi" / "bạn", after it she is "em" and he
// "anh". Voices: hers is Gemini Pulcherrima with a delivery and an accent of her own (core/town/cityVoices); a Westbay
// line without a clip plays the browser voice; Emma, a town resident, speaks in her town voice.
//
// The drama pack below is the older, drier Tess (kept as it was, like Priya's).

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship, wedding, the days ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'tess',
  courtedBy: 'male',
  confess: {
    id: 'tess-confess',
    title: 'Bông hướng dương thứ ba mươi',
    scene: 'Sáu giờ chiều ở quảng trường nhà ga, Tess đang dọn hàng. Suốt một tháng, sáng nào bạn cũng mua một bông hướng dương ở góc hoa của Nora, cắm vào cái bình trên xe cà phê rồi đi, không nói gì. Hôm nay là bông thứ ba mươi.',
    lines: [
      { who: 'them', en: "That's thirty sunflowers in thirty mornings. Nora told me who buys them.", vi: 'Ba mươi bông hướng dương trong ba mươi buổi sáng. Nora kể với tôi ai mua rồi.', mood: 'surprised' },
      { who: 'you', en: 'Then you know. I wanted to ask you something before I said it.', vi: 'Vậy là bạn biết rồi. Tôi muốn hỏi bạn một câu trước khi nói ra.' },
      { who: 'them', en: 'Go on. I know everybody\'s order on this plaza. Ask away.', vi: 'Nói đi. Cả quảng trường này ai uống gì tôi cũng biết. Cứ hỏi.', mood: 'happy' },
      { who: 'you', en: 'What do you drink, Tess? Nobody ever asks you.', vi: 'Bạn uống gì, Tess? Chẳng ai hỏi bạn câu đó cả.' },
      { who: 'narr', vi: 'Tess dừng tay lau vòi hơi. Cô nhìn bình hoa, rồi nhìn bạn, lâu hơn mọi khi.', cg: 'tess-cg-flowers' },
      { who: 'them', en: "Nobody's ever asked me that. Hot chocolate. Please don't tell Rico.", vi: 'Chưa ai từng hỏi tôi câu đó. Sô-cô-la nóng. Làm ơn đừng kể với Rico.', mood: 'love' },
      { who: 'you', en: "I'd like to buy you one tomorrow, after you close. On a date.", vi: 'Mai, lúc bạn dọn hàng xong, tôi muốn mời bạn một ly. Một buổi hẹn.' },
      { who: 'them', en: "A date? Yes. Yes, I'd love that. Now help me with the shutter.", vi: 'Hẹn hò à? Có. Có chứ, em thích lắm. Giờ phụ em kéo cửa cuốn nào.', mood: 'happy' },
    ],
  },
  dates: [
    {
      id: 'tess-date-1',
      title: 'Hẹn hò lần đầu: cabin số bảy',
      scene: 'Tối hôm sau ở vòng đu quay bến cảng. Bạn mang theo hai ly sô-cô-la nóng mua ở máy bán hàng tự động trong ga. Fay đứng ở quầy vé.',
      lines: [
        { who: 'other', as: 'fay', en: 'Cabin seven for you two. Rico rang at lunchtime and booked it. Twice.', vi: 'Cabin số bảy cho hai người nhé. Rico gọi lúc trưa đặt chỗ rồi. Gọi hai lần.' },
        { who: 'them', en: 'Rico told Fay. So Rico told the whole harbour. Lovely.', vi: 'Rico kể với Fay. Tức là Rico kể cho cả bến cảng. Hay ghê.', mood: 'pout' },
        { who: 'narr', vi: 'Cabin số bảy lên chậm. Tess cầm ly sô-cô-la bằng hai tay, nhấp một ngụm, rồi nhướng mày.', cg: 'tess-cg-cabin-seven' },
        { who: 'them', en: "The station machine, button forty-two. That's actually the good one.", vi: 'Cái máy trong ga, nút số bốn mươi hai. Đúng là cái nút ngon nhất.', mood: 'surprised' },
        { who: 'them', en: "Look, my cart's down there. From up here it's a sugar cube.", vi: 'Nhìn kìa, xe của em ở dưới đó. Từ trên này nó chỉ bằng viên đường.', mood: 'happy' },
        { who: 'them', en: "I've had a lot of pitches. That's the first one I've kept a whole year.", vi: 'Em từng đặt xe ở nhiều chỗ lắm. Đó là chỗ đầu tiên em giữ được trọn một năm.', mood: 'thinking' },
        { who: 'narr', vi: 'Cabin lên tới đỉnh. Dưới kia, Fay ngẩng lên vẫy tay, rồi lại cúi xuống quầy vé.' },
        { who: 'them', en: "We're at the top. Okay, I'm holding your hand. Don't make it a thing.", vi: 'Lên đỉnh rồi. Thôi được, em nắm tay anh đây. Đừng làm như chuyện to tát.', mood: 'love' },
      ],
      choice: {
        after: 5,
        q: 'Tess nhìn xuống quảng trường nhà ga. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-1-a',
            en: 'A whole year? What made you stay?',
            vi: 'Trọn một năm à? Điều gì giữ em lại?',
            points: 20,
            reply: [{ who: 'them', en: "The people, I think. And Rico's coffee bill. Ask me again at the top.", vi: 'Chắc là vì mọi người. Với cả tiền cà phê Rico còn nợ. Lên tới đỉnh hỏi lại em nhé.', mood: 'happy' }],
          },
          {
            id: 'tess-date-1-b',
            en: "Then let's see if you keep it for two.",
            vi: 'Vậy mình xem em có giữ được hai năm không.',
            points: 15,
            reply: [{ who: 'them', en: "Two years? Nobody's ever said that to me. I like it.", vi: 'Hai năm á? Chưa ai từng nói với em câu đó. Em thích.', mood: 'love' }],
          },
          {
            id: 'tess-date-1-c',
            en: "It's a lovely cart. You could take it anywhere.",
            vi: 'Xe đẹp thật. Em đẩy nó đi đâu cũng được.',
            points: 5,
            reply: [{ who: 'them', en: "I could. I always could. That's the trouble with wheels.", vi: 'Được chứ. Lúc nào em cũng đi được. Bánh xe khổ thế đấy.', mood: 'thinking' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-2',
      title: 'Hẹn hò lần hai: cái khuôn bánh ở Twin Ovens',
      scene: 'Tối thứ Ba, bếp sau tiệm Twin Ovens. Poppy cho Tess mượn lò sau giờ đóng cửa; Dot đã đi ngủ từ chín giờ. Tess mang theo một cái khuôn bánh cũ, móp một góc.',
      lines: [
        { who: 'other', as: 'poppy', en: "Eggs at room temperature, Tess. Emma's rule, and mine. The oven's all yours.", vi: 'Trứng để nhiệt độ phòng nhé, Tess. Luật của Emma, cũng là luật của tôi. Lò của cô đấy.' },
        { who: 'them', en: "Thanks, Poppy. I'll leave it cleaner than I found it. Promise.", vi: 'Cảm ơn chị Poppy. Em sẽ trả lại sạch hơn lúc mượn. Hứa đấy.', mood: 'happy' },
        { who: 'you', en: "That tin's seen a few kitchens.", vi: 'Cái khuôn này chắc qua nhiều căn bếp lắm rồi.' },
        { who: 'them', en: "Nine kitchens. I've never baked in the same oven twice.", vi: 'Chín căn bếp. Em chưa bao giờ nướng bánh hai lần trong cùng một cái lò.', mood: 'thinking' },
        { who: 'them', en: 'Okay. Zest the lemons for me? Gently, just the yellow bit.', vi: 'Rồi. Anh bào vỏ chanh giúp em nhé? Nhẹ tay, chỉ lấy phần vàng thôi.', mood: 'happy' },
        { who: 'narr', vi: 'Một giờ sau, chiếc bánh ra lò. Cả bếp thơm mùi chanh. Tess cắt hai miếng, nếm, rồi im lặng một lúc lâu.', cg: 'tess-cg-lemon-cake' },
        { who: 'them', en: "It's close. Not Emma's, but close. Better than the station machine, anyway.", vi: 'Gần rồi. Chưa bằng của Emma, nhưng gần. Dù sao cũng ngon hơn cái máy trong ga.', mood: 'happy' },
        { who: 'other', as: 'poppy', en: "Leave me a slice for the morning. I'm judging it with my coffee.", vi: 'Để lại cho tôi một miếng ăn sáng. Tôi sẽ chấm điểm nó cùng ly cà phê.' },
        { who: 'them', en: 'Deal. And Poppy, thanks for the oven. Same one, next week?', vi: 'Chốt. Mà chị Poppy, cảm ơn chị cho mượn lò. Tuần sau, vẫn cái lò này nhé?', mood: 'love' },
      ],
      choice: {
        after: 4,
        q: 'Tess đưa bạn cái nạo và ba quả chanh. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-2-a',
            en: 'Just the yellow bit. Got it. Show me once?',
            vi: 'Chỉ phần vàng. Hiểu rồi. Em làm mẫu một lần nhé?',
            points: 20,
            reply: [{ who: 'them', en: 'Like this. Slowly. You listen with your hands.', vi: 'Thế này. Từ từ. Mình nghe bằng tay.', mood: 'happy' }],
          },
          {
            id: 'tess-date-2-b',
            en: 'Only if I get to taste the batter. For science.',
            vi: 'Với điều kiện anh được nếm bột. Vì khoa học.',
            points: 15,
            reply: [{ who: 'them', en: 'One spoon. For science. Then hands off.', vi: 'Một thìa. Vì khoa học. Rồi bỏ tay ra.', mood: 'happy' }],
          },
          {
            id: 'tess-date-2-c',
            en: 'Why not just buy one from Poppy?',
            vi: 'Sao không mua luôn một cái của Poppy?',
            points: 0,
            reply: [{ who: 'them', en: "Because then it's Poppy's cake. I want one that's mine.", vi: 'Vì thế thì là bánh của Poppy. Em muốn một cái của riêng em.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-3',
      title: 'Hẹn hò lần ba: bảng giờ tàu',
      scene: 'Mười giờ đêm ở ga trung tâm. Dọn xe xong, Tess kéo bạn vào sảnh ga, tới trước bảng giờ tàu. Bà Okafor đang đóng ô cửa bán vé.',
      // branching (docs/romance-branching.md §13): her wound, said for the first time; the key line (3) turns on a
      // number, eighteen months (her record), not eighty. Heard as eighty, calling Westbay her home (or asking why
      // there is still no shop) is the miss, as warm as the right answers. `tess-eighteen`: the good ending, the vows
      lines: [
        { who: 'other', as: 'okafor', en: 'Good evening, Tess. Reading my board again? She never buys a ticket, you know.', vi: 'Chào cô Tess. Lại đọc bảng giờ tàu của tôi à? Cô ấy chẳng bao giờ mua vé đâu, cậu biết không.' },
        { who: 'them', en: "I read it every night. Where I'd go, if I went.", vi: 'Đêm nào em cũng đọc. Em sẽ đi đâu, nếu em đi.', mood: 'thinking' },
        { who: 'them', en: 'Mum and I moved nine times before I was sixteen. New town, new smile.', vi: 'Hồi nhỏ em với mẹ chuyển nhà chín lần trước khi em mười sáu tuổi. Thị trấn mới, nụ cười mới.', mood: 'sad' },
        { who: 'them', en: "And Westbay's been eighteen months. That's the longest I've stayed anywhere.", vi: 'Còn Westbay mới được mười tám tháng. Đó là lâu nhất em từng ở một nơi.', mood: 'thinking', cg: 'tess-cg-timetable' },
        { who: 'them', en: 'I still keep the bus fare in my apron. Four dollars twenty. Just in case.', vi: 'Em vẫn giữ tiền vé xe trong túi tạp dề. Bốn đô hai mươi. Phòng khi cần.', mood: 'sad' },
        // the main story (data/city/jobs/tess.ts s05) has her call it "the cafe money": she did, and here she says what it was
        { who: 'them', en: 'The eight hundred I gave Rico? I called it cafe money. It was my leaving money.', vi: 'Tám trăm em đưa Rico ấy? Em gọi là tiền mở quán. Thật ra là tiền để ra đi.', mood: 'sad' },
        { who: 'them', en: "I gave it to him without thinking. I still don't know why.", vi: 'Em đưa anh ấy mà không nghĩ ngợi gì. Tới giờ em vẫn không hiểu vì sao.', mood: 'thinking' },
        { who: 'other', as: 'okafor', en: "The last train's gone, Tess. You'll have to stay. Goodnight, both of you.", vi: 'Chuyến tàu cuối đi rồi, Tess. Cô đành phải ở lại thôi. Chúc hai người ngủ ngon.' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Bà Okafor kéo tấm rèm ô cửa bán vé xuống. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-3-a',
            en: "Eighteen months. Then let's find out what nineteen looks like.",
            vi: 'Mười tám tháng. Vậy mình thử xem tháng thứ mười chín trông thế nào.',
            points: 20,
            heard: true,
            sets: ['tess-eighteen'],
            reply: [{ who: 'them', en: "Nineteen. Nobody's ever wanted to see nineteen with me.", vi: 'Mười chín. Chưa ai từng muốn cùng em đi tới tháng thứ mười chín.', mood: 'moved' }],
          },
          {
            id: 'tess-date-3-b',
            act: 'quiet',
            vi: 'Đứng cạnh cô trước bảng giờ tàu, không nói gì, chờ cô nói tiếp.',
            points: 15,
            heard: true,
            sets: ['tess-eighteen'],
            reply: [{ who: 'them', en: "You didn't say I'll love it here. Everyone says that. Thank you.", vi: 'Anh không bảo em sẽ thích ở đây. Ai cũng nói vậy. Cảm ơn anh.', mood: 'love' }],
          },
          {
            id: 'tess-date-3-c',
            en: "Eighty months? Nearly seven years! Westbay's your home, then.",
            vi: 'Tám mươi tháng á? Gần bảy năm rồi! Vậy Westbay là nhà em rồi còn gì.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Seven years? I wish. Not even close.', vi: 'Bảy năm á? Em ước. Còn lâu mới tới.', mood: 'pout' },
              { who: 'them', en: "Eighteen. A year and a half. That's my record.", vi: 'Mười tám. Một năm rưỡi. Đó là kỷ lục của em.', mood: 'thinking', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Tess nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'tess-date-3-c1',
                  en: "Sorry. Eighteen months, and the record's still going.",
                  vi: 'Xin lỗi em. Mười tám tháng, và kỷ lục vẫn đang tiếp tục.',
                  points: 10,
                  sets: ['tess-eighteen'],
                  reply: [{ who: 'them', en: 'Still going. I like that. Keep saying it.', vi: 'Vẫn đang tiếp tục. Em thích câu đó. Cứ nói hoài nhé.', mood: 'happy' }],
                },
                {
                  id: 'tess-date-3-c2',
                  en: 'Still, a year and a half is ages, Tess.',
                  vi: 'Dù sao một năm rưỡi cũng lâu lắm rồi, Tess.',
                  points: -5,
                  reply: [{ who: 'them', en: "Ages. Yes. That's what everyone says.", vi: 'Lâu. Ừ. Ai cũng nói vậy.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'tess-date-3-d',
            en: 'Eighty months here and still no shop? We should fix that.',
            vi: 'Ở đây tám mươi tháng mà vẫn chưa có cửa hàng à? Phải tính chuyện đó thôi.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Eighty? Eighteen. And shops are for people who stay.', vi: 'Tám mươi á? Mười tám. Mà cửa hàng là cho người ở lại.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  moreDates: [
    {
      id: 'tess-date-4',
      title: 'Hẹn hò lần bốn: một đêm trên xe số hai',
      scene: 'Tối thứ Sáu. Tess lái xe số hai của hãng taxi Rico tới nửa đêm; bạn ngồi ghế trước, cạnh cái bộ đàm. Ở cửa phòng đồ thất lạc, Pete vẫy xe.',
      lines: [
        { who: 'them', en: "Car two's mine till midnight. You're in the front, so you're the radio.", vi: 'Xe số hai là của em tới nửa đêm. Anh ngồi ghế trước, nên anh lo cái bộ đàm.', mood: 'happy' },
        { who: 'other', as: 'rico', en: "Car two, car two! Tess, is he there? Hello! It's Rico! Hello!", vi: 'Xe hai, xe hai! Tess, cậu ấy có đó không? Chào! Rico đây! Chào!' },
        { who: 'them', en: 'Rico, we can hear you. The whole station can hear you.', vi: 'Rico, bọn em nghe thấy rồi. Cả nhà ga nghe thấy anh rồi.', mood: 'pout' },
        { who: 'other', as: 'pete', en: 'Evening, Tess. You know the way. You always know the way.', vi: 'Chào Tess. Cô biết đường rồi. Lúc nào cô cũng biết đường.' },
        { who: 'them', en: 'I know everyone\'s street, everyone\'s order, and most of their cats.', vi: 'Em biết đường về nhà của mọi người, ai uống gì, và gần hết tên mèo của họ.', mood: 'happy' },
        { who: 'you', en: 'And who knows yours?', vi: 'Còn ai biết của em?' },
        { who: 'them', en: "You do. Hot chocolate. That's the whole list so far.", vi: 'Anh đấy. Sô-cô-la nóng. Tới giờ danh sách chỉ có thế.', mood: 'love' },
        { who: 'other', as: 'rico', en: "Car two, a fare at the Lumen. Unless you're busy being in love.", vi: 'Xe hai, có khách ở rạp Lumen. Trừ khi hai người đang bận yêu nhau.' },
        { who: 'narr', vi: 'Tess với tay tắt bộ đàm, mặt đỏ tới mang tai, rồi vẫn lái tới rạp Lumen.', cg: 'tess-cg-car-radio' },
      ],
      choice: {
        after: 6,
        q: 'Pete xuống xe, giơ cái ô chào. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-4-a',
            en: "Then I'll learn the rest. Starting with your street.",
            vi: 'Vậy anh sẽ học nốt phần còn lại. Bắt đầu từ đường nhà em.',
            points: 20,
            reply: [{ who: 'them', en: "My street changes a lot. I'll tell you when it stops.", vi: 'Đường nhà em hay đổi lắm. Khi nào nó thôi đổi em sẽ nói.', mood: 'thinking' }],
          },
          {
            id: 'tess-date-4-b',
            en: "Stop at the pier. The next hot chocolate's mine to buy.",
            vi: 'Dừng ở cầu tàu đi. Ly sô-cô-la nóng tới là anh mời.',
            points: 15,
            reply: [{ who: 'them', en: 'Button forty-two? You remembered. Okay, the pier.', vi: 'Nút số bốn mươi hai à? Anh nhớ cơ đấy. Được, ra cầu tàu.', mood: 'happy' }],
          },
          {
            id: 'tess-date-4-c',
            en: "You'd make a great taxi driver. Full time.",
            vi: 'Em mà làm tài xế taxi thì giỏi lắm. Làm hẳn luôn.',
            points: 5,
            reply: [{ who: 'them', en: "Rico says so. It's on wheels, though. Everything I do is on wheels.", vi: 'Rico cũng bảo thế. Nhưng nó có bánh xe. Việc gì em làm cũng có bánh xe.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-5',
      title: 'Hẹn hò lần năm: bốn bức tường, một ô cửa sổ',
      scene: 'Chiều thứ Năm ở bờ biển. Tess dẫn bạn tới trước một cửa hàng trống, tờ "Cho thuê" đã ngả vàng trên ô kính. Trong túi tạp dề cô có một lá thư của người môi giới.',
      // branching (docs/romance-branching.md §13): the key line (2) turns on a time, a quarter to nine, not a quarter
      // past; `tess-on-time`: he was there when she signed (date 7 remembers it)
      lines: [
        { who: 'them', en: 'There it is. Four walls, one window, and the whole bay in it.', vi: 'Nó đây. Bốn bức tường, một ô cửa sổ, và cả cái vịnh trong đó.', mood: 'happy', cg: 'tess-cg-four-walls' },
        { who: 'them', en: "Every evening of car two since Rico's office opened. Every dollar, in a jar.", vi: 'Từ hồi văn phòng Rico mở, tối nào lái xe số hai em cũng để dành. Từng đô một, trong một cái lọ.', mood: 'happy' },
        { who: 'them', en: "The agent's meeting me here at a quarter to nine tomorrow.", vi: 'Người môi giới hẹn gặp em ở đây lúc chín giờ kém mười lăm sáng mai.', mood: 'thinking' },
        { who: 'them', en: "Will you come? I'd rather not sign it on my own.", vi: 'Anh tới nhé? Em không muốn ký một mình.', mood: 'worried' },
        { who: 'narr', vi: 'Tám giờ rưỡi sáng hôm sau, bạn tới trước cửa hàng. Tess đã đứng đó, tay cầm cây bút.', if: 'tess-on-time' },
        { who: 'them', en: "You came early. Hold my hand while I sign. My writing's all shaky.", vi: 'Anh tới sớm. Nắm tay em lúc em ký nhé. Chữ em đang run.', mood: 'love', if: 'tess-on-time' },
        { who: 'narr', vi: 'Chín giờ năm, bạn chạy tới. Tess ngồi trên bậc cửa, bản hợp đồng đã ký nằm trên đầu gối.', unless: 'tess-on-time' },
        { who: 'them', en: "I signed at ten to nine. On my own. It's fine. Really.", vi: 'Em ký lúc chín giờ kém mười. Một mình. Không sao. Thật đấy.', mood: 'sad', unless: 'tess-on-time' },
        { who: 'them', en: "Four walls, and they're mine for a whole year. I've never had a year.", vi: 'Bốn bức tường, và chúng là của em trọn một năm. Em chưa từng có một năm nào như thế.', mood: 'moved' },
        { who: 'narr', vi: 'Tess bóc tờ "Cho thuê" xuống, gấp làm tư, bỏ vào túi tạp dề, cạnh bốn đô hai mươi tiền vé xe.' },
      ],
      choice: {
        after: 3,
        hear: [2],
        q: 'Tess gấp lá thư lại, cất vào túi tạp dề. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-5-a',
            en: "A quarter to nine. I'll be here at half past eight.",
            vi: 'Chín giờ kém mười lăm. Tám rưỡi anh sẽ có mặt ở đây.',
            points: 20,
            heard: true,
            sets: ['tess-on-time'],
            reply: [{ who: 'them', en: 'Half past eight. Bring a pen that works. Mine never do.', vi: 'Tám rưỡi. Mang theo cây bút nào viết được nhé. Bút của em chẳng cây nào ra mực.', mood: 'happy' }],
          },
          {
            id: 'tess-date-5-b',
            act: 'gift',
            en: 'A quarter to nine, with a hot chocolate. Your order, not mine.',
            vi: 'Chín giờ kém mười lăm, kèm một ly sô-cô-la nóng. Món của em, không phải của anh.',
            points: 15,
            heard: true,
            sets: ['tess-on-time'],
            reply: [{ who: 'them', en: "My order at a quarter to nine. That's the best plan I've heard.", vi: 'Món của em lúc chín giờ kém mười lăm. Kế hoạch hay nhất em từng nghe.', mood: 'love' }],
          },
          {
            id: 'tess-date-5-c',
            en: "A quarter past nine? Then I'll get us breakfast first.",
            vi: 'Chín giờ mười lăm à? Vậy anh mua bữa sáng cho hai đứa trước.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Past? No, no. Before nine.', vi: 'Mười lăm á? Không, không. Trước chín giờ.', mood: 'surprised' },
              { who: 'them', en: 'A quarter to nine. Fifteen minutes before nine.', vi: 'Chín giờ kém mười lăm. Mười lăm phút trước chín giờ.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Tess nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'tess-date-5-c1',
                  en: "Sorry. Fifteen minutes before nine. I'll come early.",
                  vi: 'Xin lỗi em. Mười lăm phút trước chín giờ. Anh sẽ tới sớm.',
                  points: 10,
                  sets: ['tess-on-time'],
                  reply: [{ who: 'them', en: "Early's good. Early's very good.", vi: 'Sớm là tốt. Sớm là tốt lắm.', mood: 'happy' }],
                },
                {
                  id: 'tess-date-5-c2',
                  en: "I'll come as soon as I can. Start without me.",
                  vi: 'Anh sẽ tới sớm nhất có thể. Em cứ bắt đầu trước.',
                  points: -5,
                  reply: [{ who: 'them', en: "Okay. I'll start without you. I'm good at that.", vi: 'Được. Em bắt đầu trước. Khoản đó em giỏi lắm.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'tess-date-5-d',
            en: "Quarter past? Perfect. I'll come straight after Poppy opens.",
            vi: 'Chín giờ mười lăm à? Tuyệt. Poppy mở cửa xong là anh tới ngay.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Past? I said a quarter to. Never mind.', vi: 'Mười lăm á? Em bảo kém mười lăm mà. Thôi, không sao.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-6',
      title: 'Hẹn hò lần sáu: tường màu vàng hoa anh thảo',
      scene: 'Chủ nhật trong cửa hàng ở bờ biển, mùi sơn mới. Rico sơn tường; Claire ở Harbour Press mang tới một thùng sách dạy nấu ăn cũ. Xe cà phê của Tess vẫn đỗ ngoài vỉa hè, đồ đạc chưa dỡ.',
      lines: [
        { who: 'other', as: 'rico', en: 'Primrose yellow, Tess! Three coats! And only a little bit on my ear!', vi: 'Vàng hoa anh thảo nhé, Tess! Ba lớp! Mà chỉ dính có tí lên tai anh thôi!' },
        { who: 'them', en: "Rico, it's on both ears. And on my window.", vi: 'Rico, dính cả hai tai rồi. Cả lên ô cửa sổ của em nữa.', mood: 'happy' },
        { who: 'other', as: 'claire', en: 'Old cookbooks from Harbour Press. For the shelf by the window. Nobody buys them.', vi: 'Sách nấu ăn cũ của Harbour Press. Cho cái kệ cạnh cửa sổ. Chẳng ai mua chúng cả.' },
        { who: 'them', en: "Claire, they're perfect. People can read while the milk heats up.", vi: 'Claire, đúng thứ em cần. Khách có cái đọc trong lúc chờ sữa nóng.', mood: 'happy' },
        { who: 'narr', vi: 'Điện thoại của Tess reo. Là Priya ở Meridian, nói nhanh như mọi khi; Tess ghi lên mu bàn tay.' },
        { who: 'them', en: 'Twelve flat whites for Meridian, Monday at twenty-five past nine. My first big order.', vi: 'Mười hai ly cà phê sữa cho Meridian, chín giờ hai mươi lăm sáng thứ Hai. Đơn lớn đầu tiên của em.', mood: 'surprised' },
        { who: 'narr', vi: 'Chiều tối, mọi người về hết. Tess đứng giữa cửa hàng, nhìn ra chiếc xe cà phê ngoài vỉa hè.' },
        { who: 'them', en: "Everyone's so sure. Rico, Claire, Priya. Everybody except me.", vi: 'Ai cũng chắc chắn ghê. Rico, Claire, Priya. Ai cũng chắc, trừ em.', mood: 'worried', cg: 'tess-cg-primrose' },
        { who: 'them', en: "I haven't even brought the tin in. It's still in the cart.", vi: 'Em còn chưa mang cái khuôn bánh vào. Nó vẫn nằm trong xe.', mood: 'thinking' },
      ],
      choice: {
        after: 8,
        q: 'Tess khoanh tay, nhìn chiếc xe ngoài vỉa hè. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-6-a',
            en: 'Bring one thing in tonight. Just the tin.',
            vi: 'Tối nay mang một thứ vào thôi. Chỉ cái khuôn bánh.',
            points: 20,
            reply: [{ who: 'them', en: 'Just the tin. Tomorrow. Maybe tomorrow.', vi: 'Chỉ cái khuôn. Mai. Có lẽ mai.', mood: 'thinking' }],
          },
          {
            id: 'tess-date-6-b',
            en: "I'll sit here with you. The paint can wait.",
            vi: 'Anh ngồi đây với em. Sơn đợi được.',
            points: 15,
            reply: [{ who: 'them', en: "The floor's mine too, you know. That's so strange.", vi: 'Cái sàn này cũng là của em đấy. Lạ ghê.', mood: 'happy' }],
          },
          {
            id: 'tess-date-6-c',
            en: "Of course they're sure. You'll be brilliant, Tess.",
            vi: 'Dĩ nhiên là họ chắc chắn rồi. Em sẽ làm tuyệt lắm, Tess.',
            points: 5,
            reply: [{ who: 'them', en: 'Brilliant. Everyone says brilliant. Nobody says stay.', vi: 'Tuyệt. Ai cũng bảo tuyệt. Chẳng ai bảo ở lại.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-7',
      title: 'Hẹn hò lần bảy: mười một giờ đêm Chủ nhật',
      scene: 'Mười một giờ đêm Chủ nhật, quảng trường nhà ga vắng tanh. Xe cà phê đỗ lại đúng chỗ cũ, đồ đạc chất đầy, cả cái khuôn bánh. Chùm chìa khóa cửa hàng nằm trên quầy.',
      // branching, her crisis (docs/romance-branching.md §13): the shop opens in the morning and she has packed the cart
      // back on the plaza, "keep the car packed, love". Date 5 remembered (1, 2); the key line (4) turns on won't /
      // wanna: heard as "wanna", turning up at six as her first customer (or bringing the whole station) is the miss, as
      // warm as the right answers. Going home after the second chance is the only way she ends it (with the route's
      // bond low). `tess-unpacked`: the two carry the cart down to the shop that night (date 8)
      lines: [
        { who: 'them', en: 'You came. I left the cart here tonight. Old spot. Old habit.', vi: 'Anh tới rồi. Tối nay em để xe ở đây. Chỗ cũ. Thói quen cũ.', mood: 'sad' },
        { who: 'them', en: 'You held my hand when I signed. I keep thinking about that.', vi: 'Lúc em ký, anh nắm tay em. Em cứ nghĩ mãi về chuyện đó.', mood: 'sad', if: 'tess-on-time' },
        { who: 'them', en: 'I signed it on my own. Maybe that was a sign.', vi: 'Em ký một mình. Có khi đó là một điềm báo.', mood: 'sad', unless: 'tess-on-time' },
        { who: 'them', en: 'Mum always said, keep the car packed, love. Just in case.', vi: 'Mẹ em lúc nào cũng dặn: luôn để xe chất sẵn đồ nhé con. Phòng khi cần.', mood: 'sad' },
        { who: 'them', en: "Tomorrow's the first morning in the shop. I won't be there.", vi: 'Mai là buổi sáng đầu tiên của cửa hàng. Em sẽ không có mặt ở đó.', mood: 'sad', cg: 'tess-cg-packed-cart' },
        { who: 'narr', vi: 'Nửa đêm, hai người đẩy xe cà phê bốn trăm bước xuống bờ biển, dỡ từng món vào cửa hàng. Cái khuôn bánh lên kệ đầu tiên.', if: 'tess-unpacked' },
        { who: 'them', en: "The tin's on a shelf. The first shelf it's ever had.", vi: 'Cái khuôn bánh nằm trên kệ rồi. Cái kệ đầu tiên nó từng có.', mood: 'moved', if: 'tess-unpacked' },
        { who: 'narr', vi: 'Tess ngồi lại một mình trên bậc xe, chùm chìa khóa trong tay.', unless: 'tess-unpacked' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Một chuyến tàu đêm chạy qua cầu phía sau ga. Bạn làm gì?',
        options: [
          {
            id: 'tess-date-7-a',
            en: "Won't? Then tell me what scares you. I'm not going anywhere.",
            vi: 'Không có mặt á? Vậy kể anh nghe em sợ điều gì. Anh không đi đâu cả.',
            points: 25,
            heard: true,
            sets: ['tess-unpacked'],
            reply: [
              { who: 'them', en: 'If it opens, it\'s real. Then I stay, or I fail and pack again.', vi: 'Nếu nó mở cửa, nó thành thật. Lúc đó em hoặc ở lại, hoặc thất bại rồi lại xếp đồ đi.', mood: 'sad' },
              { who: 'them', en: 'Help me carry the tin down there? Tonight, before I change my mind.', vi: 'Giúp em mang cái khuôn bánh xuống đó nhé? Ngay tối nay, trước khi em đổi ý.', mood: 'love' },
            ],
          },
          {
            id: 'tess-date-7-b',
            act: 'touch',
            vi: 'Lấy cái khuôn bánh ra khỏi xe, mở nắp, đặt nó lên quầy giữa hai người.',
            points: 20,
            heard: true,
            sets: ['tess-unpacked'],
            reply: [
              { who: 'them', en: 'Nine kitchens, and it never once came out of the box.', vi: 'Chín căn bếp, mà nó chưa một lần ra khỏi thùng.', mood: 'moved' },
              { who: 'them', en: 'Okay. Down to the shop. Tonight. You carry the tin.', vi: 'Được rồi. Xuống cửa hàng. Ngay tối nay. Anh cầm cái khuôn.', mood: 'love' },
            ],
          },
          {
            id: 'tess-date-7-c',
            en: "Then I'll be there at six, Tess. Your first customer.",
            vi: 'Vậy sáu giờ anh sẽ có mặt, Tess. Khách đầu tiên của em.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "No. Listen to me. I won't be there.", vi: 'Không. Nghe em này. Em sẽ không có mặt.', mood: 'pout' },
              { who: 'them', en: "I won't. I'm not opening it.", vi: 'Em sẽ không. Em không mở cửa hàng.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Tess nói lại, chậm hơn. Bạn làm gì?',
              options: [
                {
                  id: 'tess-date-7-c1',
                  en: "Sorry. Won't. Then tell me why. I'm listening.",
                  vi: 'Xin lỗi em. Không có mặt. Vậy nói anh nghe vì sao. Anh đang nghe đây.',
                  points: 12,
                  sets: ['tess-unpacked'],
                  reply: [{ who: 'them', en: "Because then I'd have to stay. I've never stayed. Help me carry it down?", vi: 'Vì thế thì em phải ở lại. Em chưa bao giờ ở lại. Giúp em đẩy nó xuống nhé?', mood: 'sad' }],
                },
                {
                  id: 'tess-date-7-c2',
                  act: 'leave',
                  vi: 'Bảo cô ngủ một giấc rồi mai tính, xoa vai cô một cái, rồi đi về.',
                  points: -10,
                  sets: ['tess-left-the-cart'],
                  ends: 'part',
                  reply: [
                    { who: 'them', en: "Don't come on Monday. I think we should stop here.", vi: 'Thứ Hai anh đừng tới. Em nghĩ mình nên dừng ở đây.', mood: 'sad', if: 'bond-low' },
                    { who: 'narr', vi: 'Bạn đi qua quảng trường. Sau lưng, Tess kéo cửa cuốn xuống, thật chậm.', if: 'bond-low' },
                    { who: 'narr', vi: 'Bạn ra tới trạm xe thì điện thoại rung. Tin nhắn của Tess.', unless: 'bond-low' },
                    { who: 'them', en: "Fine. I'll open it, or I won't. On my own.", vi: 'Được. Em sẽ mở, hoặc không. Một mình.', mood: 'sad', unless: 'bond-low' },
                  ],
                },
              ],
            },
          },
          {
            id: 'tess-date-7-d',
            en: "Then let's tell Rico. He'll bring the whole station at six.",
            vi: 'Vậy mình báo Rico. Sáu giờ anh ấy sẽ kéo cả nhà ga tới.',
            points: -5,
            heard: false,
            reply: [
              { who: 'other', as: 'rico', en: 'Did somebody say Rico? I\'m on the radio. I hear everything.', vi: 'Có ai vừa gọi tên Rico à? Anh đang trên bộ đàm. Anh nghe hết.' },
              { who: 'them', en: "Nobody's telling anyone. I said I won't be there.", vi: 'Chẳng ai báo ai cả. Em bảo em sẽ không có mặt mà.', mood: 'pout' },
            ],
          },
        ],
      },
    },
    {
      id: 'tess-date-8',
      title: 'Hẹn hò lần tám: sáu giờ năm phút',
      scene: 'Sáu giờ sáng thứ Hai ở bờ biển. Tờ "Sắp khai trương" trên ô kính đã được gỡ xuống.',
      lines: [
        { who: 'narr', vi: 'Đèn cửa hàng sáng từ năm giờ rưỡi. Xe cà phê đứng trong góc, cạnh quầy, như một món đồ đã về tới nhà.', if: 'tess-unpacked' },
        { who: 'narr', vi: 'Năm giờ năm mươi, từ trạm xe bạn thấy Tess một mình đẩy xe cà phê bốn trăm bước xuống bờ biển, rồi tự mở khóa cửa.', unless: 'tess-unpacked' },
        { who: 'them', en: 'You went home. I sat on that step till three. Then I came here myself.', vi: 'Anh về nhà. Em ngồi trên bậc xe tới ba giờ sáng. Rồi em tự mình xuống đây.', mood: 'sad', if: 'tess-left-the-cart' },
        { who: 'other', as: 'pete', en: 'Five past six. I walked four hundred steps for this, Tess. The usual, please.', vi: 'Sáu giờ năm. Tôi đi bốn trăm bước để tới đây đấy, Tess. Như mọi khi nhé.' },
        { who: 'them', en: 'Pete! You walked all the way down here? For me?', vi: 'Pete! Anh đi bộ tận xuống đây à? Vì em?', mood: 'surprised' },
        { who: 'other', as: 'okafor', en: 'I shut my window for ten minutes. The first time in twenty-two years.', vi: 'Tôi đóng ô cửa bán vé mười phút. Lần đầu tiên trong hai mươi hai năm.' },
        { who: 'other', as: 'cafe', en: "Tess? It's Emma. Sam told me. Four walls! Now listen to your milk.", vi: 'Tess à? Emma đây. Sam kể chị nghe rồi. Bốn bức tường nhé! Giờ thì nghe sữa của em đi.' },
        { who: 'them', en: 'I gave my leaving money to Rico, and I never left. I never even noticed.', vi: 'Em đưa tiền để ra đi cho Rico, rồi em chẳng đi đâu cả. Em còn không hề nhận ra.', mood: 'moved' },
        { who: 'them', en: "Hot chocolate, in my own shop. The first one I've made for me.", vi: 'Sô-cô-la nóng, trong cửa hàng của chính em. Ly đầu tiên em pha cho mình.', mood: 'happy', cg: 'tess-cg-first-cup' },
      ],
      choice: {
        after: 7,
        q: 'Emma cúp máy. Tess đứng sau quầy, hai tay ôm cái ca sữa. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-8-a',
            en: 'You stopped being ready to leave. I noticed.',
            vi: 'Em đã thôi sẵn sàng ra đi rồi. Anh để ý thấy.',
            points: 20,
            reply: [{ who: 'them', en: 'You noticed before I did. You always ask first.', vi: 'Anh nhận ra trước cả em. Lúc nào anh cũng hỏi trước.', mood: 'love' }],
          },
          {
            id: 'tess-date-8-b',
            en: "Make two. I'm paying, and I'm not taking the change.",
            vi: 'Pha hai ly. Anh trả tiền, và không lấy tiền thối.',
            points: 15,
            reply: [{ who: 'them', en: "No change? Fine. It's going straight in the tip jar.", vi: 'Không lấy tiền thối à? Được. Bỏ thẳng vào hũ tiền boa.', mood: 'happy' }],
          },
          {
            id: 'tess-date-8-c',
            en: "So when's the party? Rico's dying to give a speech.",
            vi: 'Thế bao giờ mở tiệc? Rico đang nóng lòng phát biểu đấy.',
            points: 5,
            reply: [{ who: 'them', en: "Party? I've got twelve coffees for Meridian at nine twenty-five.", vi: 'Tiệc á? Em còn mười hai ly cà phê cho Meridian lúc chín giờ hai mươi lăm.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  // a second courtship after the crisis's break-up (Suitor.again): he went home that Sunday night and she ended it; she
  // opened the shop alone and never had date 8 with him, so this stands in for the first date's replay
  again: [
    {
      id: 'tess-again-1',
      title: 'Hẹn hò lại: tiếng chuông cửa mới',
      scene: 'Vài tuần sau. Bạn đẩy cửa cửa hàng ở bờ biển; cái chuông mới treo kêu leng keng. Tess đứng sau quầy, cái khuôn bánh trên kệ.',
      if: 'tess-left-the-cart',
      unless: 'tess-date-8',
      lines: [
        { who: 'them', en: "Oh. It's you. Come in. The bell's new. So am I, a bit.", vi: 'Ồ. Anh à. Vào đi. Cái chuông mới đấy. Em cũng mới, một chút.', mood: 'thinking' },
        { who: 'them', en: 'You went home that Sunday night. I sat on the step till three.', vi: 'Tối Chủ nhật hôm đó anh về nhà. Em ngồi trên bậc xe tới ba giờ sáng.', mood: 'sad' },
        { who: 'them', en: 'Then I pushed the cart down here on my own, and I opened at six.', vi: 'Rồi em tự đẩy xe xuống đây, và sáu giờ em mở cửa.', mood: 'happy' },
        { who: 'other', as: 'pete', en: "She did. Five past six. I was first. I'm always first.", vi: 'Đúng thế. Sáu giờ năm. Tôi là khách đầu tiên. Lúc nào tôi cũng đầu tiên.' },
        { who: 'narr', vi: 'Tess pha một ly sô-cô-la nóng, đặt lên quầy trước mặt bạn, rồi lại kéo nó về phía mình một chút.' },
        { who: 'them', en: "It turns out I'm brave on my own. I'd just rather not be.", vi: 'Hóa ra một mình em cũng can đảm được. Chỉ là em không muốn thế.', mood: 'sad' },
        { who: 'them', en: 'One hot chocolate, on the house. You get one more chance, not two.', vi: 'Một ly sô-cô-la nóng, quán mời. Anh được thêm một cơ hội, không phải hai.', mood: 'love' },
      ],
      choice: {
        after: 3,
        q: 'Tess lau cái quầy vốn đã sạch. Bạn nói gì?',
        options: [
          {
            id: 'tess-again-1-a',
            en: 'I\'m sorry I went home. I should have stayed on that step.',
            vi: 'Anh xin lỗi vì đã về. Đáng ra anh phải ngồi lại trên bậc xe đó.',
            points: 15,
            reply: [{ who: 'them', en: 'Yes. You should have. It was cold.', vi: 'Ừ. Đáng ra là thế. Lạnh lắm.', mood: 'pout' }],
          },
          {
            id: 'tess-again-1-b',
            en: "You opened it yourself? Tess, that's brilliant.",
            vi: 'Em tự mở cửa hàng à? Tess, tuyệt quá.',
            points: 10,
            reply: [{ who: 'them', en: 'It was. I wanted you to see it, that\'s all.', vi: 'Tuyệt thật. Em chỉ muốn lúc đó anh được thấy.', mood: 'sad' }],
          },
          {
            id: 'tess-again-1-c',
            en: 'Could I come every morning at six?',
            vi: 'Sáng nào anh cũng tới lúc sáu giờ được không?',
            points: 5,
            reply: [{ who: 'them', en: "Six is Pete's. You could have ten past.", vi: 'Sáu giờ là của Pete. Anh lấy sáu giờ mười nhé.', mood: 'thinking' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'tess-proposal',
    title: 'Sô-cô-la nóng lúc sáu giờ kém mười',
    scene: 'Sáu giờ kém mười sáng, cửa hàng ở bờ biển chưa mở. Tuần trước Tess đưa bạn một chìa khóa riêng. Cô đẩy cửa bước vào thì thấy bạn đứng sau quầy của cô.',
    // asked again after a "not yet" (`tess-proposal-later`): her first and her answer change
    lines: [
      { who: 'them', en: "You're behind my counter at ten to six. And I can smell burnt milk.", vi: 'Sáu giờ kém mười mà anh đứng sau quầy của em. Lại còn có mùi sữa cháy.', mood: 'surprised', unless: 'tess-proposal-later' },
      { who: 'them', en: 'You again, behind my counter. I can smell the milk from the door.', vi: 'Lại là anh, đứng sau quầy của em. Em ngửi thấy mùi sữa từ ngoài cửa.', mood: 'thinking', if: 'tess-proposal-later' },
      { who: 'you', en: 'I made you a hot chocolate. Your order. I burnt the milk.', vi: 'Anh pha cho em một ly sô-cô-la nóng. Món của em. Anh làm cháy sữa.' },
      { who: 'narr', vi: 'Trên nắp ly, buộc bằng sợi dây buộc hộp bánh, là một chiếc nhẫn nhỏ.', cg: 'tess-cg-burnt-milk' },
      { who: 'you', en: 'You never unpacked anywhere, Tess. Unpack here, with me. Will you marry me?', vi: 'Em chưa từng dỡ đồ ở đâu cả, Tess. Dỡ đồ ở đây, với anh. Em lấy anh nhé?' },
      { who: 'them', en: "Yes. Yes! I'm staying. I'm not even keeping the bus fare.", vi: 'Có. Có chứ! Em ở lại. Em còn chẳng giữ tiền vé xe nữa.', mood: 'moved', unless: 'tess-proposal-later' },
      { who: 'them', en: "Yes. I've thought about it every morning since. Yes.", vi: 'Có. Từ hôm đó sáng nào em cũng nghĩ về chuyện này. Có.', mood: 'moved', if: 'tess-proposal-later' },
      { who: 'narr', vi: 'Tess rút trong túi tạp dề ra bốn đô hai mươi, khoản tiền vé xe cô giữ từ năm mười sáu tuổi, thả từng đồng vào hũ tiền boa.' },
      { who: 'them', en: "And next time, listen to the milk. It tells you when it's ready.", vi: 'Còn lần sau, nghe sữa nhé. Nó sẽ báo cho anh khi nào được.', mood: 'happy' },
      { who: 'other', as: 'pete', en: 'Five past six. Am I early? Tess, is that a ring?', vi: 'Sáu giờ năm. Tôi tới sớm à? Tess, đó là nhẫn à?' },
      { who: 'them', en: "Pete! Your usual's on me all week. I'm getting married!", vi: 'Pete! Cả tuần này em mời anh. Em sắp lấy chồng!', mood: 'happy' },
    ],
  },
  // the endings by the route's bond (docs/romance-branching.md §3): `good` when it is high, `later` (a gentle "not yet")
  // when it is low; the usual proposal above in between, and after a "not yet" once a make-up date was heard
  endings: {
    good: {
      id: 'tess-proposal-good',
      title: 'Sô-cô-la nóng lúc sáu giờ kém mười',
      scene: 'Sáu giờ kém mười sáng, cửa hàng ở bờ biển chưa mở. Tuần trước Tess đưa bạn một chìa khóa riêng. Cô đẩy cửa bước vào thì thấy bạn đứng sau quầy của cô.',
      lines: [
        { who: 'them', en: "You're behind my counter at ten to six. And I can smell burnt milk.", vi: 'Sáu giờ kém mười mà anh đứng sau quầy của em. Lại còn có mùi sữa cháy.', mood: 'surprised' },
        { who: 'you', en: 'I made you a hot chocolate. Your order. I burnt the milk.', vi: 'Anh pha cho em một ly sô-cô-la nóng. Món của em. Anh làm cháy sữa.' },
        { who: 'narr', vi: 'Trên nắp ly, buộc bằng sợi dây buộc hộp bánh, là một chiếc nhẫn nhỏ.', cg: 'tess-cg-burnt-milk' },
        { who: 'you', en: 'You never unpacked anywhere, Tess. Unpack here, with me. Will you marry me?', vi: 'Em chưa từng dỡ đồ ở đâu cả, Tess. Dỡ đồ ở đây, với anh. Em lấy anh nhé?' },
        { who: 'them', en: "You wanted to see month nineteen. I'd like to see all of them. Yes.", vi: 'Anh từng muốn xem tháng thứ mười chín. Em thì muốn xem hết mọi tháng. Có.', mood: 'moved', if: 'tess-eighteen' },
        { who: 'them', en: "Yes. Yes! I'm staying. I'm not even keeping the bus fare.", vi: 'Có. Có chứ! Em ở lại. Em còn chẳng giữ tiền vé xe nữa.', mood: 'moved', unless: 'tess-eighteen' },
        { who: 'narr', vi: 'Tess thả bốn đô hai mươi tiền vé xe vào hũ tiền boa. Ngoài ô kính, Pete, bà Okafor và Poppy đã đứng thành hàng từ lúc nào, cùng vỗ tay.' },
        { who: 'other', as: 'okafor', en: "Six o'clock exactly. A very punctual proposal. Congratulations, Tess.", vi: 'Đúng sáu giờ. Một lời cầu hôn rất đúng giờ. Chúc mừng cô, Tess.' },
        { who: 'them', en: "Everybody's coffee is free today. Rico's too. Don't tell Rico.", vi: 'Hôm nay cà phê của mọi người miễn phí. Cả của Rico. Đừng kể với Rico.', mood: 'happy' },
      ],
    },
    later: {
      id: 'tess-proposal-later',
      title: 'Sô-cô-la nóng lúc sáu giờ kém mười',
      scene: 'Sáu giờ kém mười sáng, cửa hàng ở bờ biển chưa mở. Tuần trước Tess đưa bạn một chìa khóa riêng. Cô đẩy cửa bước vào thì thấy bạn đứng sau quầy của cô.',
      lines: [
        { who: 'them', en: "You're behind my counter at ten to six. And I can smell burnt milk.", vi: 'Sáu giờ kém mười mà anh đứng sau quầy của em. Lại còn có mùi sữa cháy.', mood: 'surprised' },
        { who: 'you', en: "I made you a hot chocolate, Tess. And I'd like to marry you.", vi: 'Anh pha cho em một ly sô-cô-la nóng, Tess. Và anh muốn cưới em.' },
        { who: 'narr', vi: 'Tess nhìn chiếc nhẫn trên nắp ly rất lâu. Rồi cô tháo nó ra, đặt vào lòng bàn tay bạn, khép tay bạn lại.' },
        { who: 'them', en: "I love you. I do. I've never said that and stayed.", vi: 'Em yêu anh. Thật đấy. Em chưa từng nói câu đó mà vẫn ở lại.', mood: 'love' },
        { who: 'them', en: "But a few weeks ago, I nearly didn't open this shop.", vi: 'Nhưng mới vài tuần trước thôi, em suýt nữa đã không mở cửa hàng này.', mood: 'worried' },
        { who: 'them', en: 'And that Sunday night, you went home. I still think about it.', vi: 'Mà tối Chủ nhật hôm đó, anh về nhà. Em vẫn còn nghĩ về chuyện đó.', mood: 'sad', if: 'tess-left-the-cart' },
        { who: 'them', en: 'And sometimes I say one thing, and you hear the other.', vi: 'Mà đôi khi em nói một đằng, anh lại nghe một nẻo.', mood: 'sad', unless: 'tess-left-the-cart' },
        { who: 'them', en: "Ask me again. I'm not going anywhere. That's new for me.", vi: 'Hỏi lại em nhé. Em không đi đâu cả. Với em, chuyện đó mới lắm.', mood: 'love' },
      ],
    },
  },
  // after a "not yet": make-up dates, one a day, each with a key line; one heard right and the ring may come back
  // three days after the "not yet" (else three days after the second)
  mends: [
    {
      id: 'tess-mend-1',
      title: 'Chuyến tàu bốn giờ bốn mươi',
      scene: 'Trưa thứ Sáu ở ga trung tâm. Tess đứng trước bảng giờ tàu, lần này không đọc chuyến đi mà đọc chuyến đến.',
      // the key line (2) turns on wanna / want / won't: she wants to show her mum the shop
      lines: [
        { who: 'them', en: "You came. I'm reading the arrivals today, not the departures. That's new.", vi: 'Anh tới rồi. Hôm nay em đọc chuyến đến, không đọc chuyến đi. Chuyện mới đấy.', mood: 'thinking' },
        { who: 'them', en: "Mum's on the four forty tomorrow. She's between flats again.", vi: 'Mai mẹ em đi chuyến bốn giờ bốn mươi. Mẹ lại đang giữa hai căn hộ.', mood: 'thinking' },
        { who: 'them', en: 'I wanna show her the shop. And you.', vi: 'Em muốn cho mẹ xem cửa hàng. Và anh.', mood: 'love' },
        { who: 'other', as: 'okafor', en: 'The four forty is never late, Tess. I make sure of it.', vi: 'Chuyến bốn giờ bốn mươi chẳng bao giờ trễ đâu, Tess. Tôi lo việc đó.' },
        { who: 'narr', vi: 'Tess mua một vé vào sân ga ở ô cửa của bà Okafor. Lần đầu tiên sau mười tám tháng, cô mua một tấm vé.' },
        { who: 'them', en: "Ask me again soon. I'll be easy to find. Same spot.", vi: 'Sớm hỏi lại em nhé. Tìm em dễ lắm. Vẫn chỗ cũ.', mood: 'love' },
      ],
      choice: {
        after: 2,
        hear: [2],
        q: 'Bà Okafor đẩy một tờ lịch tàu qua ô cửa. Bạn nói gì?',
        options: [
          {
            id: 'tess-mend-1-a',
            en: "Then let's show her both. I'll meet the four forty with you.",
            vi: 'Vậy mình cho mẹ xem cả hai. Anh ra đón chuyến bốn giờ bốn mươi với em.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'The four forty. Platform two. Wear the blue shirt.', vi: 'Chuyến bốn giờ bốn mươi. Sân ga số hai. Mặc cái áo xanh nhé.', mood: 'happy' }],
          },
          {
            id: 'tess-mend-1-b',
            act: 'gift',
            en: "I'll bake for her. Your tin, Poppy's oven, and her first slice.",
            vi: 'Anh sẽ nướng bánh cho mẹ. Khuôn của em, lò của Poppy, và miếng đầu tiên cho mẹ.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "She's had worse cake. Mostly mine. She'll love it.", vi: 'Mẹ từng ăn bánh tệ hơn. Chủ yếu là bánh em làm. Mẹ sẽ thích lắm.', mood: 'happy' }],
          },
          {
            id: 'tess-mend-1-c',
            en: "That's okay. She doesn't have to see it yet.",
            vi: 'Không sao. Mẹ chưa cần xem vội đâu.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Doesn't have to? I want her to.", vi: 'Chưa cần á? Em muốn mẹ xem mà.', mood: 'pout' },
              { who: 'them', en: 'I want to show her. The shop, and you.', vi: 'Em muốn cho mẹ xem. Cửa hàng, và anh.', mood: 'love', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Tess nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'tess-mend-1-c1',
                  en: "Sorry. Then let's show her. Platform two, the four forty.",
                  vi: 'Xin lỗi em. Vậy mình cho mẹ xem. Sân ga số hai, chuyến bốn giờ bốn mươi.',
                  points: 8,
                  reply: [{ who: 'them', en: "Platform two. Don't be late. She's never late.", vi: 'Sân ga số hai. Đừng trễ. Mẹ chẳng bao giờ trễ.', mood: 'happy' }],
                },
                {
                  id: 'tess-mend-1-c2',
                  en: 'Are you sure? You said she always leaves.',
                  vi: 'Em chắc chứ? Em bảo mẹ lúc nào cũng đi mà.',
                  points: -5,
                  reply: [{ who: 'them', en: "She does. That's why I want her to see I didn't.", vi: 'Ừ. Vì thế em mới muốn mẹ thấy là em không đi.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'tess-mend-1-d',
            en: "Fine by me. I'll keep out of the way that day.",
            vi: 'Anh thấy ổn. Hôm đó anh sẽ tránh mặt.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Out of the way? I said I want her to meet you.', vi: 'Tránh mặt á? Em bảo em muốn mẹ gặp anh mà.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'tess-mend-2',
      title: 'Mười sáu người',
      scene: 'Bảy giờ tối, cửa hàng đã lật biển "Đóng cửa". Tess ngồi trên quầy, cuốn sổ mở trên đầu gối.',
      // the key line (2) turns on a number: sixteen came back for a second cup, not sixty
      lines: [
        { who: 'them', en: "Don't laugh. I counted today. I always count.", vi: 'Đừng cười. Hôm nay em đếm. Em lúc nào cũng đếm.', mood: 'happy' },
        { who: 'you', en: 'Counted what?', vi: 'Đếm gì?' },
        { who: 'them', en: 'Sixteen people came back for a second cup. Sixteen.', vi: 'Mười sáu người quay lại mua ly thứ hai. Mười sáu.', mood: 'happy' },
        { who: 'narr', vi: 'Tess khép cuốn sổ, kẹp cây bút vào giữa, rồi đặt nó lên kệ, cạnh cái khuôn bánh.' },
        { who: 'them', en: "Ask me again soon. Not tonight. Tonight I'm counting.", vi: 'Sớm hỏi lại em nhé. Không phải tối nay. Tối nay em bận đếm.', mood: 'love' },
      ],
      choice: {
        after: 2,
        hear: [2],
        q: 'Tess chìa cuốn sổ cho bạn xem. Bạn nói gì?',
        options: [
          {
            id: 'tess-mend-2-a',
            en: 'Sixteen! Last week it was nine.',
            vi: 'Mười sáu! Tuần trước mới có chín.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: "Nine, then sixteen. That's what staying looks like, I think.", vi: 'Chín, rồi mười sáu. Chắc ở lại trông như thế đấy.', mood: 'moved' }],
          },
          {
            id: 'tess-mend-2-b',
            act: 'joke',
            en: "Sixteen, and I'm one of them. Twice.",
            vi: 'Mười sáu, và anh là một trong số đó. Hai lần.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "Twice doesn't count. I counted you once. Rules.", vi: 'Hai lần không tính. Em chỉ đếm anh một lần. Luật đấy.', mood: 'happy' }],
          },
          {
            id: 'tess-mend-2-c',
            en: "Sixty? You'll need to hire someone!",
            vi: 'Sáu mươi á? Em phải thuê thêm người rồi!',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Sixty? It's a shop, not a station.", vi: 'Sáu mươi á? Đây là cửa hàng, đâu phải nhà ga.', mood: 'pout' },
              { who: 'them', en: 'Sixteen. Ten and six. A good number.', vi: 'Mười sáu. Mười với sáu. Một con số đẹp.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Tess nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'tess-mend-2-c1',
                  en: "Sorry. Sixteen. That's sixteen who'll be back tomorrow.",
                  vi: 'Xin lỗi em. Mười sáu. Là mười sáu người mai sẽ quay lại.',
                  points: 8,
                  reply: [{ who: 'them', en: 'Sixteen tomorrow. And you. Seventeen.', vi: 'Mai mười sáu người. Và anh. Mười bảy.', mood: 'love' }],
                },
                {
                  id: 'tess-mend-2-c2',
                  en: "Still, it's early days. Don't get your hopes up.",
                  vi: 'Dù sao cũng mới bắt đầu. Đừng hy vọng nhiều quá.',
                  points: -5,
                  reply: [{ who: 'them', en: "Early days. I know. I'm still counting.", vi: 'Mới bắt đầu. Em biết. Em vẫn đang đếm.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'tess-mend-2-d',
            en: 'Sixty? Rico must have sent the whole firm.',
            vi: 'Sáu mươi á? Chắc Rico gửi cả hãng tới.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Sixty? Sixteen. Rico sent two, and one of them was Rico.', vi: 'Sáu mươi á? Mười sáu. Rico gửi tới hai người, một trong hai là Rico.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  vows: {
    id: 'tess-vows',
    title: 'Lời thề bên bờ kè',
    scene: 'Mười giờ sáng trên phố biển, ngay sau ca sáng. Cửa hàng treo tấm biển Rico viết tay: "Đóng cửa tới trưa, chủ quán đi cưới". Pete đứng hàng đầu, cầm ô dù trời nắng.',
    // wedding-day cinema: coffee cart / sunflower / seafront shop language
    cinema: [
      'tess-cg-wed-cart',
      'tess-cg-wed-shop',
      'tess-cg-wedding',
      'tess-cg-wed-rings',
      'tess-cg-wed-kiss',
      'tess-cg-wed-rico',
      'tess-cg-wed-pete',
      'tess-cg-wed-toast',
      'tess-cg-wed-dance',
      'tess-cg-wed-cake',
      'tess-cg-wed-bay',
      'tess-cg-wed-mum',
      'tess-cg-wed-sunset',
      'tess-cg-wed-home',
    ],
    lines: [
      { who: 'narr', vi: 'Mẹ Tess ngồi cạnh bà Okafor. Bà tới từ tuần trước và vẫn chưa đi: lần đầu tiên bà ở một chỗ quá ba ngày. Gus đứng cạnh Rico, giữ chặt cái micro.' },
      { who: 'them', en: "I've said yes to everyone's order for years. Today I'm saying yes for me.", vi: 'Bao năm nay em nói vâng với món của mọi người. Hôm nay em nói vâng cho chính em.', mood: 'love', cg: 'tess-cg-wedding' },
      { who: 'them', en: "You asked to see month nineteen. I've stopped counting the months.", vi: 'Anh từng xin được xem tháng thứ mười chín. Giờ em thôi đếm tháng rồi.', mood: 'moved', if: 'tess-eighteen' },
      { who: 'them', en: 'I promise to stay. No bus fare, no packed car. Just here.', vi: 'Em hứa sẽ ở lại. Không tiền vé xe, không xe chất sẵn đồ. Chỉ ở đây.', mood: 'moved' },
      { who: 'you', en: 'I promise to ask your order every morning. And to listen to the milk.', vi: 'Anh hứa sáng nào cũng hỏi em uống gì. Và sẽ nghe sữa.' },
      { who: 'other', as: 'rico', en: 'And now, my speech! Three pages! Gus, the microphone, please!', vi: 'Và bây giờ là bài phát biểu của anh! Ba trang! Gus, đưa micro đây!' },
      { who: 'other', as: 'gus', en: 'No microphone, Rico. The bay can hear you fine from there.', vi: 'Không micro gì hết, Rico. Đứng đó cả vịnh cũng nghe rõ.' },
      { who: 'them', en: "The shop opens at twelve. Free coffee till one, and Pete's first.", vi: 'Mười hai giờ cửa hàng mở. Cà phê miễn phí tới một giờ, và Pete được trước.', mood: 'happy' },
    ],
  },
  daily: [
    {
      id: 'tess-daily-1',
      title: 'Ly đầu tiên trong ngày',
      scene: 'Sáu giờ sáng, cửa hàng vừa mở. Tess đẩy một ly về phía bạn.',
      lines: [
        { who: 'them', en: "Yours, love. You're the only one who gets served before Pete.", vi: 'Của anh đây, anh yêu. Chỉ mình anh được phục vụ trước Pete.', mood: 'happy' },
        { who: 'you', en: 'Does Pete know?', vi: 'Pete có biết không?' },
        { who: 'them', en: "He suspects. He's been coming at four minutes past to check.", vi: 'Anh ấy nghi rồi. Dạo này anh ấy tới lúc sáu giờ bốn phút để canh.', mood: 'happy' },
      ],
    },
    {
      id: 'tess-daily-2',
      title: 'Sổ sách',
      scene: 'Tess ngồi trên quầy, cuốn sổ mở trên đầu gối.',
      lines: [
        { who: 'them', en: 'Ninety-one cups today, and eleven slices of cake. Not bad for a Tuesday.', vi: 'Hôm nay chín mươi mốt ly, và mười một miếng bánh. Thứ Ba thế là không tệ.', mood: 'happy' },
        { who: 'you', en: 'And how many for you?', vi: 'Còn em được mấy ly?' },
        { who: 'them', en: 'One hot chocolate. You made it. It was terrible. I drank it all.', vi: 'Một ly sô-cô-la nóng. Anh pha. Dở tệ. Em uống hết.', mood: 'love' },
      ],
    },
    {
      id: 'tess-daily-3',
      title: 'Rico ghé qua',
      scene: 'Rico ghé cửa hàng, nói không ngớt.',
      lines: [
        { who: 'narr', vi: 'Rico kể một lèo chuyện con ngỗng chặn xe trên đường College, uống hết ly cà phê, rồi chạy ra xe.' },
        { who: 'them', en: 'Did you catch any of that? Something about a goose?', vi: 'Anh nghe kịp đoạn nào không? Gì đó về một con ngỗng?', mood: 'thinking' },
        { who: 'you', en: 'The goose won, I think.', vi: 'Chắc con ngỗng thắng.' },
        { who: 'them', en: 'The goose always wins. And he still hasn\'t paid for that coffee.', vi: 'Con ngỗng lúc nào cũng thắng. Mà anh ấy vẫn chưa trả tiền ly cà phê đó.', mood: 'pout' },
      ],
    },
    {
      id: 'tess-daily-4',
      title: 'Giờ cao điểm',
      scene: 'Bảy giờ rưỡi sáng, hàng chờ dài ra tới vỉa hè.',
      lines: [
        { who: 'them', en: 'Twelve in the queue! Lids, please. Small, medium, large, and smile.', vi: 'Mười hai người đang chờ! Đậy nắp giúp em. Nhỏ, vừa, lớn, và cười lên.', mood: 'happy' },
        { who: 'you', en: "That's the last lid. Who's next?", vi: 'Cái nắp cuối rồi. Ai tiếp nữa?' },
        { who: 'them', en: "Nobody! Eleven minutes. A record. Don't tell Rico, he'll want a medal.", vi: 'Hết rồi! Mười một phút. Kỷ lục. Đừng kể Rico, anh ấy lại đòi huy chương.', mood: 'happy' },
      ],
      choice: {
        after: 0,
        q: 'Tess đưa bạn chồng nắp ly. Bạn làm gì?',
        options: [
          {
            id: 'tess-daily-4-a',
            en: "Lids. On it. Which one's next?",
            vi: 'Đậy nắp. Có ngay. Ly nào tiếp?',
            points: 20,
            reply: [{ who: 'them', en: "Large, then two smalls. You're quick! Who taught you?", vi: 'Ly lớn, rồi hai ly nhỏ. Anh nhanh ghê! Ai dạy thế?', mood: 'happy' }],
          },
          {
            id: 'tess-daily-4-b',
            en: "I'll take the money. Three dollars each?",
            vi: 'Để anh thu tiền. Ba đô một ly nhé?',
            points: 15,
            reply: [{ who: 'them', en: "Three twenty for a large. Don't round down.", vi: 'Ly lớn ba đô hai mươi. Đừng làm tròn xuống.', mood: 'happy' }],
          },
          {
            id: 'tess-daily-4-c',
            en: "I'll just finish my coffee first.",
            vi: 'Để anh uống xong ly đã.',
            points: 0,
            reply: [{ who: 'them', en: 'Twelve people and one coffee. Interesting choice, love.', vi: 'Mười hai người và một ly cà phê. Lựa chọn thú vị đấy, anh yêu.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'tess-daily-5',
      title: 'Mẹ gọi',
      scene: 'Điện thoại của Tess reo. Mẹ cô gọi, từ một số mới.',
      lines: [
        { who: 'them', en: 'Mum rang from a new number. Her tenth flat. She sounds happy.', vi: 'Mẹ gọi từ một số mới. Căn hộ thứ mười của mẹ. Nghe mẹ vui lắm.', mood: 'thinking' },
        { who: 'you', en: 'Is she staying this time?', vi: 'Lần này mẹ có ở lại không?' },
        { who: 'them', en: "She says so. I told her there's a spare key for her. She cried.", vi: 'Mẹ bảo có. Em kể là có một chìa khóa dự phòng cho mẹ. Mẹ khóc.', mood: 'moved' },
      ],
    },
    {
      id: 'tess-daily-6',
      title: 'Mẻ bánh mới',
      scene: 'Tess đưa bạn một miếng bánh chanh gói giấy.',
      lines: [
        { who: 'them', en: 'New batch. Four lemons, not three. Be honest. Honest honest.', vi: 'Mẻ mới. Bốn quả chanh, không phải ba. Nói thật nhé. Thật lòng thật dạ.', mood: 'thinking' },
        { who: 'narr', vi: 'Tess gói phần bánh còn lại, nhét vào tay bạn mang về.' },
        { who: 'them', en: 'Next batch on Sunday. Bring your appetite.', vi: 'Mẻ sau vào Chủ nhật. Nhớ để bụng nhé.', mood: 'happy' },
      ],
      choice: {
        after: 0,
        q: 'Bánh vẫn chưa giống của Emma. Bạn nói gì?',
        options: [
          {
            id: 'tess-daily-6-a',
            en: 'Closer than ever. Maybe a little more zest?',
            vi: 'Gần hơn bao giờ hết. Thêm chút vỏ chanh nữa nhé?',
            points: 20,
            reply: [{ who: 'them', en: 'More zest. Written down. Thank you, love.', vi: 'Thêm vỏ chanh. Ghi lại rồi. Cảm ơn anh yêu.', mood: 'happy' }],
          },
          {
            id: 'tess-daily-6-b',
            en: "It's lovely. Really.",
            vi: 'Ngon lắm. Thật đấy.',
            points: 15,
            reply: [{ who: 'them', en: 'Really? You said really about the brick one, too.', vi: 'Thật á? Hôm cái bánh cứng như gạch anh cũng bảo thật đấy.', mood: 'pout' }],
          },
          {
            id: 'tess-daily-6-c',
            en: "Emma's is still better.",
            vi: 'Của Emma vẫn ngon hơn.',
            points: 0,
            reply: [{ who: 'them', en: 'Yes. I know. Everybody knows. Thank you.', vi: 'Ừ. Em biết. Ai cũng biết. Cảm ơn nhé.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'tess-daily-7',
      title: 'Xe số hai',
      scene: 'Tối, Rico gọi tới: hãng thiếu một tài xế. Tess cầm chìa khóa xe số hai lên.',
      lines: [
        { who: 'them', en: "Rico's a driver short tonight. One last run in car two?", vi: 'Tối nay Rico thiếu một tài xế. Lái xe số hai thêm một chuyến cuối nhé?', mood: 'thinking' },
        { who: 'you', en: 'Of course. Drive safe.', vi: 'Tất nhiên. Lái cẩn thận nhé.' },
        { who: 'them', en: 'Always. Rico drives safe and loud. I drive safe and sing.', vi: 'Luôn luôn. Rico lái cẩn thận và ồn ào. Em lái cẩn thận và hát.', mood: 'happy', cg: 'tess-cg-car-two' },
      ],
    },
    {
      id: 'tess-daily-8',
      title: 'Lời nhắn cho văn phòng',
      scene: 'Tess đọc lại lời nhắn hằng ngày gửi văn phòng hãng taxi trước khi gửi.',
      lines: [
        { who: 'them', en: "Today's word for Rico's office. Twelve coffees, sixty dollars, one goose. Too much?", vi: 'Lời nhắn hôm nay cho văn phòng của Rico. Mười hai ly cà phê, sáu mươi đô, một con ngỗng. Nhiều quá à?', mood: 'thinking' },
        { who: 'you', en: 'Add something nice.', vi: 'Thêm chút gì dễ thương vào.' },
        { who: 'them', en: 'Twelve coffees, sixty dollars, one goose. Love, Tess. Sending it.', vi: 'Mười hai ly cà phê, sáu mươi đô, một con ngỗng. Thương, Tess. Gửi đây.', mood: 'love' },
      ],
    },
  ],
  // married life's story (Suitor.story): told one a day before the rotating `daily`, in person only (a day in the
  // town gets the phone call instead and the chapter waits)
  story: [
    {
      id: 'tess-story-1',
      title: 'Một thùng đồ',
      scene: 'Ngày dọn lên căn hộ trên cửa hàng. Đồ của bạn chất đầy ba chuyến xe của Rico. Đồ của Tess vừa một thùng các-tông.',
      lines: [
        { who: 'them', en: "That's me. One box. Nine flats, and it was always one box.", vi: 'Của em đấy. Một thùng. Chín căn hộ, lúc nào cũng chỉ một thùng.', mood: 'happy' },
        { who: 'you', en: 'Where does the tin go?', vi: 'Cái khuôn bánh để đâu?' },
        { who: 'them', en: 'On the shelf. Not in the box. On the shelf, where I can see it.', vi: 'Lên kệ. Không để trong thùng. Lên kệ, chỗ em nhìn thấy.', mood: 'moved' },
        { who: 'narr', vi: 'Tess đặt cái khuôn bánh lên kệ bếp, lùi lại một bước, rồi xoay nó cho chỗ móp quay vào tường.' },
        { who: 'them', en: 'There. Now it lives here.', vi: 'Đấy. Giờ nó sống ở đây.', mood: 'love' },
      ],
    },
    {
      id: 'tess-story-2',
      title: 'Mẹ ở lại ba đêm',
      scene: 'Mẹ Tess lên chơi, ngủ trên sofa. Đêm thứ ba, va li của bà đã xếp sẵn cạnh cửa.',
      lines: [
        { who: 'them', en: "Mum's packed already. Three nights is her record, you know.", vi: 'Mẹ xếp đồ xong rồi. Ba đêm là kỷ lục của mẹ đấy.', mood: 'thinking' },
        { who: 'narr', vi: 'Mẹ Tess nói nhỏ với bạn: con bé giống mẹ, lúc nào cũng sẵn sàng đi.' },
        { who: 'them', en: "I'm not like her any more. I don't think I am.", vi: 'Em không còn giống mẹ nữa. Em nghĩ là không.', mood: 'worried' },
        { who: 'them', en: "Look. Mum's unpacking. Mum is unpacking a suitcase. In our flat.", vi: 'Nhìn kìa. Mẹ đang dỡ đồ. Mẹ đang dỡ va li. Trong căn hộ của mình.', mood: 'surprised' },
      ],
      choice: {
        after: 2,
        q: 'Mẹ Tess đứng ở cửa, tay đặt lên quai va li. Bạn làm gì?',
        options: [
          {
            id: 'tess-story-2-a',
            en: 'Stay till Sunday. The sofa\'s yours.',
            vi: 'Mẹ ở tới Chủ nhật nhé. Cái sofa là của mẹ.',
            points: 10,
            reply: [{ who: 'them', en: "Till Sunday. She'll say no. Then she'll stay.", vi: 'Tới Chủ nhật. Mẹ sẽ bảo không. Rồi mẹ sẽ ở.', mood: 'happy' }],
          },
          {
            id: 'tess-story-2-b',
            en: "Here's a spare key to the shop. For whenever you come back.",
            vi: 'Đây là chìa khóa dự phòng của cửa hàng. Để lúc nào mẹ quay lại.',
            points: 8,
            reply: [{ who: 'them', en: "A key. Nobody's ever given Mum a key. Look at her face.", vi: 'Một cái chìa khóa. Chưa ai từng đưa mẹ chìa khóa. Nhìn mặt mẹ kìa.', mood: 'moved' }],
          },
          {
            id: 'tess-story-2-c',
            en: "You're nothing like her. You've got a shop now.",
            vi: 'Em chẳng giống mẹ chút nào. Giờ em có cửa hàng rồi.',
            points: 2,
            reply: [{ who: 'them', en: "Don't say that in front of her. She's trying.", vi: 'Đừng nói thế trước mặt mẹ. Mẹ đang cố mà.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'tess-story-3',
      title: 'Ly thứ một trăm của Priya',
      scene: 'Mười giờ sáng, điện thoại cửa hàng reo. Hana ở quầy thông tin của Meridian, giọng rất trịnh trọng.',
      lines: [
        { who: 'other', as: 'hana', en: "Tess, it's Hana. Priya's on ninety-nine. The next one is the hundredth.", vi: 'Tess, Hana đây. Priya đang ở ly chín mươi chín. Ly tới là ly thứ một trăm.' },
        { who: 'them', en: "Her hundredth finished coffee? Then it's on the house. With a little flag.", vi: 'Ly thứ một trăm chị ấy uống hết á? Vậy quán mời. Cắm thêm một lá cờ nhỏ.', mood: 'happy' },
        { who: 'narr', vi: 'Hai mươi phút sau Priya chạy tới, hai cái điện thoại kẹp hai bên tai, uống cạn ly cà phê không chừa một giọt.' },
        { who: 'other', as: 'priya', en: "Empty! A hundred. Hana's making a chart. Tess, you're on it.", vi: 'Hết sạch! Một trăm. Hana đang vẽ biểu đồ. Tess, em có tên trong đó.' },
        { who: 'them', en: 'Frame the cup, Priya. Hang it next to the stapler.', vi: 'Đóng khung cái ly đi, chị Priya. Treo cạnh cái dập ghim ấy.', mood: 'happy' },
      ],
    },
    {
      id: 'tess-story-4',
      title: 'Bốn mươi lần "em ổn"',
      scene: 'Tối thứ Bảy. Tess lau quầy lần thứ ba, cười với cái quầy như cười với khách.',
      lines: [
        { who: 'them', en: "I'm fine! Honestly. I'm always fine. That's my thing.", vi: 'Em ổn mà! Thật đấy. Em lúc nào cũng ổn. Em là thế.', mood: 'happy' },
        { who: 'you', en: "You've said fine forty times this week. I counted, like you do.", vi: 'Tuần này em nói "ổn" bốn mươi lần rồi. Anh đếm đấy, như em vẫn đếm.' },
        { who: 'them', en: 'Forty? You counted? That\'s my job.', vi: 'Bốn mươi á? Anh đếm à? Việc đó là của em mà.', mood: 'surprised' },
        { who: 'narr', vi: 'Chủ nhật đó, cửa hàng đóng cửa. Pete đứng trước ô kính một lúc, rồi tự đi mua cà phê ở ga.' },
      ],
      choice: {
        after: 2,
        q: 'Tess lại cầm cái khăn lên. Bạn làm gì?',
        options: [
          {
            id: 'tess-story-4-a',
            en: "I'm turning the sign round. Tomorrow we're both off.",
            vi: 'Anh lật tấm biển lại đây. Mai cả hai mình nghỉ.',
            points: 10,
            reply: [{ who: 'them', en: "A whole Sunday off? I've never had one. Okay. Okay.", vi: 'Nghỉ trọn một ngày Chủ nhật á? Em chưa từng có. Được. Được.', mood: 'moved' }],
          },
          {
            id: 'tess-story-4-b',
            en: "So how are you, really? Say it badly. I don't mind.",
            vi: 'Vậy em thấy sao, thật lòng ấy? Nói vụng cũng được. Anh không sao.',
            points: 8,
            reply: [{ who: 'them', en: 'Tired. Happy. Tired of being happy at people. That\'s it.', vi: 'Mệt. Vui. Mệt vì phải vui với mọi người. Thế thôi.', mood: 'sad' }],
          },
          {
            id: 'tess-story-4-c',
            en: 'Fine is good. Fine is better than bad.',
            vi: 'Ổn là tốt mà. Ổn còn hơn tệ.',
            points: 2,
            reply: [{ who: 'them', en: "Fine is a word for weather. I'm not weather.", vi: 'Ổn là từ để nói thời tiết. Em đâu phải thời tiết.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'tess-story-5',
      title: 'Chìa khóa xe số hai',
      scene: 'Văn phòng hãng taxi ở trạm gác cũ cạnh chòi của Gus. Tess đặt chìa khóa xe số hai lên bàn Rico.',
      lines: [
        { who: 'them', en: "Car two's keys, Rico. It's somebody else's turn now.", vi: 'Chìa khóa xe số hai đây, Rico. Giờ tới lượt người khác.', mood: 'thinking' },
        { who: 'other', as: 'rico', en: "Never a scratch on her. And who's going to sing on my radio now?", vi: 'Chưa một vết xước. Mà giờ ai sẽ hát trên bộ đàm của anh đây?' },
        { who: 'them', en: "Pete. He sings in lost property. Nobody's ever told him.", vi: 'Pete. Anh ấy hát trong phòng đồ thất lạc. Chưa ai nói với anh ấy cả.', mood: 'happy' },
        { who: 'narr', vi: 'Rico treo chìa khóa lên móc, mở cuốn sổ ra trang có tên Tess, rồi viết thêm một dòng: Cảm ơn.' },
      ],
    },
    {
      id: 'tess-story-6',
      title: 'Bạch đậu khấu thứ Ba',
      scene: 'Thứ Ba, Amira ở sạp gia vị ngoài chợ ghé cửa hàng, tay cầm một túi giấy thơm nồng.',
      lines: [
        { who: 'other', as: 'amira', en: 'Cardamom for your coffee, Tess. Gianna pays me in shouting. You can pay in buns.', vi: 'Bạch đậu khấu cho cà phê của cô, Tess. Gianna trả tôi bằng tiếng la. Cô trả bằng bánh cũng được.' },
        { who: 'them', en: "Cardamom buns? I've never made anything twice. Not one thing.", vi: 'Bánh bạch đậu khấu á? Em chưa từng làm món gì tới lần thứ hai. Chưa món nào.', mood: 'surprised' },
        { who: 'other', as: 'amira', en: "Then make them every Tuesday. That's the deal.", vi: 'Vậy thứ Ba nào cũng làm. Giao kèo thế nhé.' },
        { who: 'them', en: 'Every Tuesday. Same oven, same day. I like the sound of that.', vi: 'Thứ Ba nào cũng làm. Cùng một lò, cùng một ngày. Nghe hay đấy.', mood: 'happy' },
      ],
    },
    {
      id: 'tess-story-7',
      title: 'Bảng giá đầu tiên',
      scene: 'Tess viết tấm bảng giá đầu tiên của đời mình. Claire ở Harbour Press ghé qua, đeo kính lên.',
      lines: [
        { who: 'them', en: 'My first price board. I never wrote prices down. I keep them in my head.', vi: 'Tấm bảng giá đầu tiên của em. Em chưa bao giờ ghi giá ra giấy. Em nhớ hết trong đầu.', mood: 'happy' },
        { who: 'other', as: 'claire', en: 'Cinnamon has two n\'s, Tess. And chocolate has no k.', vi: 'Quế viết có hai chữ n đấy, Tess. Còn sô-cô-la không có chữ k.' },
        { who: 'them', en: 'Rico wrote the chocolate bit. He said it looked friendlier.', vi: 'Chữ sô-cô-la là Rico viết. Anh ấy bảo trông thân thiện hơn.', mood: 'pout' },
        { who: 'other', as: 'claire', en: "It does. Leave it. I'll pretend I never saw it.", vi: 'Thân thiện thật. Cứ để vậy. Tôi sẽ giả vờ chưa thấy.' },
      ],
    },
    {
      id: 'tess-story-8',
      title: 'Trái tim trên ô kính',
      scene: 'Sáng mùa đông, ô kính cửa hàng mờ hơi nước. Pete tới lúc sáu giờ năm như mọi ngày.',
      lines: [
        { who: 'other', as: 'pete', en: 'Five past six. A cold one today, Tess. The usual, please.', vi: 'Sáu giờ năm. Hôm nay lạnh đấy, Tess. Như mọi khi nhé.' },
        { who: 'narr', vi: 'Trong lúc chờ, Pete vẽ một trái tim nhỏ lên ô kính mờ, rồi giả vờ như không phải mình.' },
        { who: 'them', en: "Pete, I saw that. Your coffee's on me today.", vi: 'Pete, em thấy rồi nhé. Hôm nay em mời anh.', mood: 'happy' },
        { who: 'other', as: 'pete', en: "I don't know what you mean. It was the steam.", vi: 'Tôi chẳng hiểu cô nói gì. Tại hơi nước đấy.' },
      ],
    },
    {
      id: 'tess-story-9',
      title: 'Vạch bút chì trên khung cửa',
      scene: 'Đứa nhỏ nhà mình đứng sát khung cửa bếp, kiễng chân. Tess cầm một cây bút chì.',
      kid: 'some',
      lines: [
        { who: 'them', en: 'Stand still. Heels down. No cheating, little one.', vi: 'Đứng yên nào. Hạ gót xuống. Không ăn gian nhé, con.', mood: 'happy' },
        { who: 'narr', vi: 'Tess kẻ một vạch bút chì ngang đỉnh đầu con, rồi đứng nhìn nó rất lâu.' },
        { who: 'them', en: "I've never marked a doorframe. We never stayed long enough.", vi: 'Em chưa từng kẻ vạch lên khung cửa nào. Hồi đó chẳng bao giờ ở đủ lâu.', mood: 'moved' },
      ],
      choice: {
        after: 2,
        q: 'Tess đưa cây bút chì cho bạn. Bạn làm gì?',
        options: [
          {
            id: 'tess-story-9-a',
            en: 'Then we mark it every birthday. Same door.',
            vi: 'Vậy sinh nhật nào mình cũng kẻ. Cùng một khung cửa.',
            points: 10,
            reply: [{ who: 'them', en: 'Same door. Every birthday. Even when the line is taller than me.', vi: 'Cùng một khung cửa. Sinh nhật nào cũng kẻ. Kể cả khi vạch cao hơn em.', mood: 'love' }],
          },
          {
            id: 'tess-story-9-b',
            en: "I'll write the date under it. Very small.",
            vi: 'Để anh ghi ngày tháng ngay dưới vạch. Thật nhỏ.',
            points: 8,
            reply: [{ who: 'them', en: 'You wrote the date. Now it\'s real. Now it\'s ours.', vi: 'Anh ghi ngày rồi. Giờ thì nó thật. Giờ nó là của mình.', mood: 'moved' }],
          },
          {
            id: 'tess-story-9-c',
            en: "One day we'll need a taller door.",
            vi: 'Rồi sẽ có ngày mình cần một khung cửa cao hơn.',
            points: 4,
            reply: [{ who: 'them', en: "Then we'll stay till we need one.", vi: 'Vậy mình ở lại tới khi cần.', mood: 'happy' }],
          },
        ],
      },
    },
    {
      id: 'tess-story-10',
      title: 'Một năm, sáu giờ năm phút',
      scene: 'Đúng một năm từ ngày cửa hàng mở. Sáu giờ kém mười, bạn đứng sau quầy, sữa đang lên hơi.',
      lines: [
        { who: 'them', en: "You're making my hot chocolate again. Every morning for a year.", vi: 'Anh lại pha sô-cô-la nóng cho em. Sáng nào cũng vậy, suốt một năm.', mood: 'love' },
        { who: 'you', en: 'Your order. I still ask.', vi: 'Món của em. Anh vẫn hỏi mà.' },
        { who: 'them', en: 'Then ask me. Go on.', vi: 'Vậy hỏi em đi. Nào.', mood: 'happy' },
        { who: 'you', en: 'What do you drink, Tess?', vi: 'Em uống gì, Tess?' },
        { who: 'them', en: "Hot chocolate. And you've stopped burning the milk. That's the whole list.", vi: 'Sô-cô-la nóng. Và anh đã thôi làm cháy sữa. Danh sách chỉ có thế.', mood: 'love' },
        { who: 'narr', vi: 'Sáu giờ năm. Chuông cửa kêu leng keng. Pete.' },
      ],
    },
  ],
};

/** Married, the learner down in the town: Tess rings from Westbay, between two customers or from the flat upstairs. */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'tess-phone-1',
    title: 'Gọi từ cửa hàng',
    scene: 'Bạn đang ở thị trấn thì Tess gọi, tiếng máy xay cà phê phía sau.',
    lines: [
      { who: 'them', en: "It's me! Quiet hour. How's the town? Still standing?", vi: 'Em đây! Giờ vắng khách. Thị trấn sao rồi? Vẫn còn nguyên chứ?', mood: 'happy' },
      { who: 'you', en: "Still here. I had a coffee at Emma's.", vi: 'Vẫn đây. Anh vừa uống cà phê ở quán Emma.' },
      { who: 'them', en: "At Emma's! Tell her my milk still talks. And ask about the cake.", vi: 'Ở quán Emma! Bảo chị ấy là sữa của em vẫn biết nói. Và hỏi chị ấy chuyện cái bánh.', mood: 'happy' },
    ],
  },
  {
    id: 'tess-phone-2',
    title: 'Lời mời của Rico',
    scene: 'Tess gọi, nói nhanh giữa hai lượt khách.',
    lines: [
      { who: 'them', en: "Quick, there's a queue. Rico wants us on Saturday at half nine. Gianna's.", vi: 'Nhanh nhé, đang có hàng chờ. Rico muốn mình tới vào thứ Bảy lúc chín rưỡi. Quán Gianna.', mood: 'happy' },
      { who: 'you', en: "Saturday's fine. What's it for?", vi: 'Thứ Bảy được. Có chuyện gì thế?' },
      { who: 'them', en: 'Nothing. He just likes dinner with a crowd. Bring your ears.', vi: 'Không có gì. Anh ấy chỉ thích ăn tối đông người. Mang tai theo nhé.', mood: 'happy' },
    ],
  },
  {
    id: 'tess-phone-3',
    title: 'Tối muộn',
    scene: 'Gần nửa đêm, Tess gọi từ căn hộ trên cửa hàng.',
    lines: [
      { who: 'them', en: "Shop's shut, cups are washed, and the tin's on its shelf. You?", vi: 'Cửa hàng đóng rồi, ly rửa xong, cái khuôn bánh nằm trên kệ. Còn anh?', mood: 'happy' },
      { who: 'you', en: 'On the beach. Looking at the sea.', vi: 'Ở bãi biển. Ngắm biển.' },
      { who: 'them', en: 'Same sea as my window, other end. Not bad. Go to bed, love.', vi: 'Cùng một biển với cửa sổ của em, khác đầu thôi. Không tệ. Đi ngủ đi, anh yêu.', mood: 'love' },
    ],
  },
  {
    id: 'tess-phone-4',
    title: 'Một câu hỏi',
    scene: 'Tess gọi buổi sáng, trước giờ mở cửa.',
    lines: [
      { who: 'them', en: 'Saturday. Are you coming up on the nine, or not?', vi: 'Thứ Bảy. Anh có đi xe số 9 lên không?', mood: 'thinking' },
      { who: 'them', en: "Bring Emma's honey. The good kind. See you, love.", vi: 'Mang mật ong của Emma theo. Loại ngon. Gặp anh sau nhé, anh yêu.', mood: 'love' },
      { who: 'you', en: 'Honey, the good kind. Got it.', vi: 'Mật ong, loại ngon. Nhớ rồi.' },
    ],
    choice: {
      after: 0,
      q: 'Tess hỏi thứ Bảy bạn có lên không. Bạn nói gì?',
      options: [
        {
          id: 'tess-phone-4-a',
          en: "First bus. I'll be at the shop by nine.",
          vi: 'Chuyến đầu. Chín giờ anh có mặt ở cửa hàng.',
          points: 20,
          reply: [{ who: 'them', en: "Nine. I'll have it ready. Don't make it ten.", vi: 'Chín giờ. Em pha sẵn. Đừng để thành mười giờ.', mood: 'happy' }],
        },
        {
          id: 'tess-phone-4-b',
          en: "Probably. I'll text you.",
          vi: 'Chắc là có. Anh nhắn em.',
          points: 15,
          reply: [{ who: 'them', en: 'Probably. Okay. Text, then. Like Sam.', vi: 'Chắc là. Được. Nhắn thì nhắn. Kiểu Sam.', mood: 'thinking' }],
        },
        {
          id: 'tess-phone-4-c',
          en: 'Could you come down instead?',
          vi: 'Em xuống được không?',
          points: 0,
          reply: [{ who: 'them', en: 'Down? On a Saturday? And who opens the shop?', vi: 'Xuống á? Thứ Bảy? Thế ai mở cửa hàng?', mood: 'pout' }],
        },
      ],
    },
  },
];

// ───────────────────────── the drama pack ─────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-tess-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-tess-${scene}-${n}`;

// meetings set in the day's talk: a time and a place, said once, like a line in her book

const promise1: DramaScene = {
  id: 'tess-promise-1',
  title: 'Một cái hẹn giữa hai lượt khách',
  scene: 'Sáng, Tess vừa pha cà phê vừa nói, mắt không rời cái ca sữa.',
  lines: [
    L('p1', 1, 'them', "Rico's got car two tonight, so I'm off. Rare.", 'Tối nay Rico lấy xe số hai, nên em được nghỉ. Hiếm lắm.'),
    L('p1', 2, 'them', "Tomorrow, four o'clock. Meet me at Hal's. Fish for dinner. Yes?", 'Mai, bốn giờ. Gặp em ở sạp của Hal. Tối ăn cá. Nhé?'),
    L('p1', 3, 'them', "Bring cash. Hal doesn't do cards. Nobody at the market does.", 'Mang tiền mặt. Hal không nhận thẻ. Ở chợ chẳng ai nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Tess ở đâu',
          line: id('p1', 2),
          answer: 'hal',
          options: [
            { value: 'hal', label: 'Sạp cá của Hal' },
            { value: 'sol', label: 'Sạp lồng đèn của Sol' },
            { value: 'poppy', label: 'Tiệm bánh của Poppy' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'tess-promise-2',
  title: 'Hẹn ở phố biển',
  scene: 'Trưa, Tess đếm tiền lẻ, nói như đọc sổ.',
  lines: [
    L('p2', 1, 'them', 'Takings were good. Two hundred and ten. So, a treat.', 'Thu khá. Hai trăm mười. Vậy thì, tự thưởng.'),
    L('p2', 2, 'them', "Friday at seven. The seafront. Ice cream. My treat. Don't argue.", 'Thứ Sáu, bảy giờ. Phố biển. Ăn kem. Em mời. Đừng cãi.'),
    L('p2', 3, 'them', "Rico says the harbour's prettier. Rico's wrong.", 'Rico bảo bến cảng đẹp hơn. Rico sai.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Thứ Sáu gặp Tess ở đâu',
          line: id('p2', 2),
          answer: 'w-bay',
          options: [
            { value: 'w-bay', label: 'Phố biển' },
            { value: 'w-harbour', label: 'Bến cảng' },
            { value: 'fay', label: 'Vòng đu quay' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'tess-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Tess đã đứng đó, nhìn đồng hồ.',
  lines: [
    L('k1', 1, 'them', 'Four minutes early. I noticed.', 'Sớm bốn phút. Em để ý đấy.'),
    L('k1', 2, 'them', "I brought two coffees. Mine, not someone else's. Obviously.", 'Em mang hai ly cà phê. Của em pha, không phải của ai khác. Hiển nhiên.'),
    L('k1', 3, 'them', "So. This is nice. Isn't it?", 'Thế. Thế này dễ chịu. Phải không?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 1), q: 'Bạn tới sớm bao nhiêu?', options: [{ id: 'four', vi: '4 phút' }, { id: 'fourteen', vi: '14 phút' }, { id: 'forty', vi: '40 phút' }], answer: 'four', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'tess-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Tess ngồi sẵn, tay cầm hai cây kem.',
  lines: [
    L('k2', 1, 'them', 'There you are. Vanilla or lemon? Lemon. Obviously lemon.', 'Anh đây rồi. Vani hay chanh? Chanh. Hiển nhiên là chanh.'),
    L('k2', 2, 'them', "Two scoops. Six dollars fifty. I'm writing it down. Joking.", 'Hai viên. Sáu đô năm mươi. Em ghi sổ đấy. Đùa thôi.'),
    L('k2', 3, 'them', "Sit. Nobody's waiting for coffee. Strange feeling.", 'Ngồi đi. Chẳng ai chờ cà phê. Cảm giác lạ thật.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Hai viên kem giá bao nhiêu?', options: [{ id: 'fifty', vi: '6 đô 50' }, { id: 'fifteen', vi: '6 đô 15' }, { id: 'five', vi: '5 đô 60' }], answer: 'fifty', hit: 'kept-q' },
  ],
};

// quarrels: the number first (a question on it), then a question that is really a statement

const quarrelMissed: DramaScene = {
  id: 'tess-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau, xe cà phê đông khách. Tess vừa phục vụ vừa nói với bạn; Pete đang chờ ly của mình.',
  third: 'pete',
  lines: [
    L('qm', 1, 'them', 'Flat white for Pete. One moment.', 'Một ly cà phê sữa cho Pete. Chờ chút.'),
    L('qm', 2, 'them', 'I waited one hour and forty minutes. I counted every one.', 'Em đợi một tiếng bốn mươi phút. Em đếm từng phút.'),
    L('qm', 3, 'them', "Two coffees went cold. Five dollars sixty, if you're asking.", 'Hai ly cà phê nguội ngắt. Năm đô sáu mươi, nếu anh muốn biết.'),
    L('qm', 4, 'third', "No rush, Tess. I'll just stand here with my umbrella.", 'Không vội đâu, Tess. Tôi đứng đây với cái ô.'),
    L('qm', 5, 'third', "Somebody left another one on the nine. That's three this week.", 'Lại có người bỏ quên một cái trên xe số 9. Tuần này ba cái rồi.'),
    L('qm', 6, 'them', "So. You were busy. Very busy. Weren't you?", 'Thế. Anh bận. Rất bận. Phải không?'),
    L('qm', 7, 'you', "I wasn't busy. I forgot. That's worse. I'm sorry, Tess.", 'Anh không bận. Anh quên. Thế còn tệ hơn. Anh xin lỗi, Tess.'),
    L('qm', 8, 'you', 'Yes, very busy. You know how it is.', 'Ừ, bận lắm. Em biết mà.'),
    L('qm', 9, 'you', 'Was it really that long?', 'Thật sự lâu thế à?'),
    L('qm', 10, 'them', 'Worse. Yes. But true. Thank you for true.', 'Tệ hơn. Ừ. Nhưng thật. Cảm ơn anh vì đã nói thật.'),
    L('qm', 11, 'them', "That wasn't a real question. You know that by now.", 'Đó đâu phải câu hỏi thật. Giờ anh phải biết rồi chứ.'),
    L('qm', 12, 'them', "One hour forty. I don't round numbers. Ever.", 'Một tiếng bốn mươi. Em không bao giờ làm tròn số.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Tess nói với bạn', lines: [id('qm', 1), id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Pete trong hàng', lines: [id('qm', 4), id('qm', 5)] },
      ],
      hit: 'missed-why',
    },
    { kind: 'question', about: id('qm', 2), q: 'Tess đã đợi bao lâu?', options: [{ id: 'forty', vi: 'Một tiếng bốn mươi phút' }, { id: 'fourteen', vi: 'Một tiếng mười bốn phút' }, { id: 'short', vi: 'Bốn mươi phút' }], answer: 'forty', hit: 'missed-time' },
    {
      kind: 'intent',
      ask: [id('qm', 6)],
      options: [
        { label: 'Nhận là mình không bận mà quên, xin lỗi', say: id('qm', 7), reply: [id('qm', 10)], right: true },
        { label: 'Đáp là đúng, bận lắm', say: id('qm', 8), reply: [id('qm', 11)], right: false },
        { label: 'Hỏi có thật lâu thế không', say: id('qm', 9), reply: [id('qm', 12)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'tess-cold-missed',
  title: 'Tess đang giận',
  scene: 'Hôm sau. Tess phục vụ hàng khách, trả lời bạn từng chữ.',
  lines: [
    L('cm', 1, 'them', 'Next, please. Large?', 'Người tiếp theo. Ly lớn à?'),
    L('cm', 2, 'them', 'Three dollars. Thanks.', 'Ba đô. Cảm ơn.'),
    L('cm', 3, 'them', 'One hour forty. Next.', 'Một tiếng bốn mươi. Người tiếp.'),
    L('cm', 4, 'them', 'Small? Two fifty.', 'Ly nhỏ? Hai đô năm mươi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'tess-apology-missed',
  title: 'Xin lỗi Tess',
  scene: 'Xe cà phê đã đóng. Tess đang lau vòi hơi.',
  lines: [
    L('am', 1, 'them', 'Sorry. Fine. For what? Be exact.', 'Xin lỗi. Được. Vì cái gì? Nói chính xác.'),
    L('am', 2, 'them', "For one hour and forty minutes I'll never get back.", 'Vì một tiếng bốn mươi phút em không bao giờ lấy lại được.'),
    L('am', 3, 'them', 'Exact. Good. Forgiven. Coffee?', 'Chính xác. Tốt. Tha rồi. Cà phê không?'),
    L('am', 4, 'them', "Roughly right. I'll accept roughly. Today.", 'Đại khái đúng. Em nhận đại khái. Hôm nay thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'forty minutes', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'tess-quarrel-gift',
  title: 'Tess có vẻ ghen',
  scene: 'Giữa trưa, Tess đếm tiền thối, nói như đọc sổ.',
  lines: [
    L('qg', 1, 'them', 'Sam texted Rico. Rico told me. Three words became three hundred.', 'Sam nhắn cho Rico. Rico kể em. Ba chữ thành ba trăm chữ.'),
    L('qg', 2, 'them', "A present. For someone. Rico guessed forty dollars. He's usually close.", 'Một món quà. Cho ai đó. Rico đoán bốn mươi đô. Anh ấy thường đoán sát.'),
    L('qg', 3, 'them', "Me, I got nothing this month. Zero dollars. Not that I'm counting.", 'Còn em, tháng này chẳng được gì. Không đô. Không phải em đếm đâu nhé.'),
    L('qg', 4, 'them', 'Was it nice? The present? Did they like it?', 'Có đẹp không? Món quà ấy? Người ta có thích không?'),
    L('qg', 5, 'you', "It was a thank-you. And I've given you nothing lately. That changes.", 'Đó là quà cảm ơn. Còn dạo này anh chẳng tặng em gì. Sẽ khác.'),
    L('qg', 6, 'you', 'Yes, they liked it a lot.', 'Có, người ta thích lắm.'),
    L('qg', 7, 'you', 'Rico talks too much.', 'Rico nói nhiều quá.'),
    L('qg', 8, 'them', "That changes. Okay. I'll be counting. Joking. Mostly.", 'Sẽ khác. Được. Em sẽ đếm đấy. Đùa thôi. Phần nào.'),
    L('qg', 9, 'them', 'Good. Lovely. That was not a real question.', 'Tốt. Hay quá. Đó đâu phải câu hỏi thật.'),
    L('qg', 10, 'them', "Rico always talks. Rico's not the point.", 'Rico lúc nào chả nói. Chuyện không nằm ở Rico.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3)] },
    { kind: 'question', about: id('qg', 2), q: 'Rico đoán món quà giá bao nhiêu?', options: [{ id: 'forty', vi: '40 đô' }, { id: 'fourteen', vi: '14 đô' }, { id: 'four', vi: '400 đô' }], answer: 'forty', hit: 'gift-number' },
    {
      kind: 'intent',
      ask: [id('qg', 4)],
      options: [
        { label: 'Nói đó là quà cảm ơn, và nhận dạo này chẳng tặng Tess gì', say: id('qg', 5), reply: [id('qg', 8)], right: true },
        { label: 'Đáp là người ta thích lắm', say: id('qg', 6), reply: [id('qg', 9)], right: false },
        { label: 'Đổ cho Rico nói nhiều', say: id('qg', 7), reply: [id('qg', 10)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'tess-cold-gift',
  title: 'Tess đang giận',
  scene: 'Hôm sau. Tess phục vụ khách, đẩy ly của bạn ra mà không ngẩng lên.',
  lines: [
    L('cg', 1, 'them', 'Yours. The usual.', 'Của anh. Như mọi khi.'),
    L('cg', 2, 'them', "Busy today. Queue's long.", 'Hôm nay bận. Hàng dài.'),
    L('cg', 3, 'them', 'Zero dollars this month. Still zero.', 'Tháng này không đô. Vẫn không.'),
    L('cg', 4, 'them', 'Next one, please.', 'Người tiếp theo.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'tess-apology-gift',
  title: 'Xin lỗi Tess',
  scene: 'Tối, Tess ngồi trên thùng sữa đếm tiền.',
  lines: [
    L('ag', 1, 'them', 'Sorry. For which part? Be exact.', 'Xin lỗi. Vì phần nào? Nói chính xác.'),
    L('ag', 2, 'them', 'For a present for someone, and zero for me.', 'Vì một món quà cho ai đó, còn em thì chẳng có gì.'),
    L('ag', 3, 'them', 'Exact. Fine. You can start with a coffee. Mine. Paid for.', 'Chính xác. Được. Anh có thể bắt đầu bằng một ly cà phê. Của em. Trả tiền hẳn hoi.'),
    L('ag', 4, 'them', "Near enough. I'll round up. Once.", 'Gần đủ. Em làm tròn lên. Một lần thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'zero for me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'tess-quarrel-outing',
  title: 'Tess có vẻ ghen',
  scene: 'Chiều, quảng trường nhà ga. Tess vừa rửa ca sữa vừa nói, không ngẩng lên.',
  lines: [
    L('qo', 1, 'them', 'Thursday. Westbay. With someone. Nice?', 'Thứ Năm. Westbay. Với ai đó. Vui không?'),
    L('qo', 2, 'them', 'You got off the nine at ten past eleven. I can see the stop from here.', 'Anh xuống xe số 9 lúc mười một giờ mười. Từ đây em nhìn thấy trạm.'),
    L('qo', 3, 'them', "Rico waved. You didn't come over. Forty steps. I counted.", 'Rico vẫy tay. Anh không ghé qua. Bốn mươi bước chân. Em đếm rồi.'),
    L('qo', 4, 'them', 'Forty steps. Too far, was it?', 'Bốn mươi bước. Xa quá hả?'),
    L('qo', 5, 'you', "Forty steps is nothing. I should have come over. I'm sorry.", 'Bốn mươi bước có là gì. Lẽ ra anh phải ghé qua. Anh xin lỗi.'),
    L('qo', 6, 'you', 'It was only a friend. Nothing happened.', 'Chỉ là bạn thôi. Có gì đâu.'),
    L('qo', 7, 'you', "I didn't see your cart.", 'Anh không thấy xe của em.'),
    L('qo', 8, 'them', 'Next time, coffee first. Then whoever. Deal?', 'Lần sau, cà phê trước. Rồi ai thì ai. Chịu không?'),
    L('qo', 9, 'them', 'Did I say anything happened? I said forty steps.', 'Em có nói có gì đâu? Em nói bốn mươi bước.'),
    L('qo', 10, 'them', "It's the only cart on the plaza. You didn't see it?", 'Cả quảng trường chỉ có mỗi xe của em. Anh không thấy à?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3)] },
    { kind: 'question', about: id('qo', 1), q: 'Chuyện xảy ra hôm nào?', options: [{ id: 'thu', vi: 'Thứ Năm' }, { id: 'tue', vi: 'Thứ Ba' }, { id: 'sat', vi: 'Thứ Bảy' }], answer: 'thu', hit: 'outing-day' },
    {
      kind: 'intent',
      ask: [id('qo', 4)],
      options: [
        { label: 'Nhận lẽ ra phải ghé qua xe của Tess, xin lỗi', say: id('qo', 5), reply: [id('qo', 8)], right: true },
        { label: 'Thanh minh chỉ là bạn, có gì đâu', say: id('qo', 6), reply: [id('qo', 9)], right: false },
        { label: 'Bảo không thấy xe của Tess', say: id('qo', 7), reply: [id('qo', 10)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'tess-cold-outing',
  title: 'Tess đang giận',
  scene: 'Hôm sau. Tess bận phục vụ, mỗi câu một hai chữ.',
  lines: [
    L('co', 1, 'them', 'Morning. Flat white?', 'Chào. Cà phê sữa?'),
    L('co', 2, 'them', 'Two eighty. Thanks.', 'Hai đô tám mươi. Cảm ơn.'),
    L('co', 3, 'them', 'Forty steps. Not far. Next.', 'Bốn mươi bước. Không xa. Người tiếp.'),
    L('co', 4, 'them', 'Large? Three dollars.', 'Ly lớn? Ba đô.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'tess-apology-outing',
  title: 'Xin lỗi Tess',
  scene: 'Tối, Tess đẩy xe về, bạn đi bên cạnh.',
  lines: [
    L('ao', 1, 'them', 'Sorry. For what? Exactly what?', 'Xin lỗi. Vì cái gì? Chính xác là cái gì?'),
    L('ao', 2, 'them', 'For walking past my cart on a Thursday with someone.', 'Vì đi ngang xe của em vào thứ Năm, cùng với ai đó.'),
    L('ao', 3, 'them', "Right. Exactly. Push the cart, then. It's heavy.", 'Đúng. Chính xác. Thế thì đẩy xe đi. Nặng lắm.'),
    L('ao', 4, 'them', 'Close. Push it anyway.', 'Gần đúng. Cứ đẩy đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'past my cart', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'tess-quarrel-neglect',
  title: 'Tess có chuyện muốn nói',
  scene: 'Sáng, Tess vừa ghi sổ vừa nói. Bạn đứng trước xe.',
  lines: [
    L('qn', 1, 'them', 'Six days. No call. Not one. I kept count.', 'Sáu ngày. Không một cuộc gọi. Không một. Em đếm hết.'),
    L('qn', 2, 'them', 'Rico called me eleven times. About tyres. Still, eleven.', 'Rico gọi em mười một lần. Về chuyện lốp xe. Dù sao cũng mười một.'),
    L('qn', 3, 'them', "The town keeps you busy. Doesn't it?", 'Thị trấn giữ anh bận rộn. Phải không?'),
    L('qn', 4, 'you', "Six days without a call. That's on me, not the town.", 'Sáu ngày không gọi. Lỗi ở anh, không phải ở thị trấn.'),
    L('qn', 5, 'you', "It does. It's been very busy.", 'Đúng vậy. Bận lắm.'),
    L('qn', 6, 'you', "Rico calls you a lot, doesn't he?", 'Rico gọi em nhiều nhỉ?'),
    L('qn', 7, 'them', 'On you. Yes. Call tomorrow. One minute is enough.', 'Ở anh. Đúng. Mai gọi đi. Một phút là đủ.'),
    L('qn', 8, 'them', "That wasn't a question. You know that by now.", 'Đó đâu phải câu hỏi. Giờ thì anh phải biết rồi chứ.'),
    L('qn', 9, 'them', 'About tyres. Rico is not my husband. You are.', 'Về chuyện lốp xe. Rico đâu phải chồng em. Anh mới là.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2)] },
    { kind: 'question', about: id('qn', 1), q: 'Bao nhiêu ngày bạn không gọi cho Tess?', options: [{ id: 'six', vi: 'Sáu ngày' }, { id: 'sixteen', vi: 'Mười sáu ngày' }, { id: 'eleven', vi: 'Mười một ngày' }], answer: 'six', hit: 'neglect-number' },
    {
      kind: 'intent',
      ask: [id('qn', 3)],
      options: [
        { label: 'Nhận sáu ngày không gọi là lỗi của mình', say: id('qn', 4), reply: [id('qn', 7)], right: true },
        { label: 'Đáp là đúng, bận lắm', say: id('qn', 5), reply: [id('qn', 8)], right: false },
        { label: 'Hỏi lại chuyện Rico gọi nhiều', say: id('qn', 6), reply: [id('qn', 9)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'tess-cold-neglect',
  title: 'Tess đang giận',
  scene: 'Hôm sau. Tess đang lau quầy, trả lời từng tiếng.',
  lines: [
    L('cn', 1, 'them', 'Oh. You. Hello.', 'Ồ. Anh. Chào.'),
    L('cn', 2, 'them', 'Busy morning. Forty cups.', 'Sáng bận. Bốn mươi ly.'),
    L('cn', 3, 'them', 'My phone works. Seven days, it works.', 'Điện thoại em vẫn chạy. Bảy ngày rồi, vẫn chạy.'),
    L('cn', 4, 'them', 'Next, please. Hello.', 'Người tiếp. Chào.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'tess-apology-neglect',
  title: 'Xin lỗi Tess',
  scene: 'Tối, bạn gọi lên Westbay. Tess bắt máy sau một hồi chuông.',
  lines: [
    L('an', 1, 'them', 'Calling. Good. Sorry for what? Be exact.', 'Gọi rồi. Tốt. Xin lỗi vì cái gì? Nói chính xác.'),
    L('an', 2, 'them', 'For seven days of a phone that worked fine.', 'Vì bảy ngày cái điện thoại vẫn chạy tốt.'),
    L('an', 3, 'them', 'Seven. Exact. Forgiven. Now tell me one thing about your day.', 'Bảy. Chính xác. Tha rồi. Giờ kể em nghe một chuyện trong ngày của anh.'),
    L('an', 4, 'them', "Roughly. I'll take it. Sleep well.", 'Đại khái. Em nhận. Ngủ ngon.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'seven days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// a cool day, the birthday

const cool1: DramaScene = {
  id: 'tess-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Tess bận, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Can't talk. Eighteen in the queue.", 'Không nói được. Mười tám người đang chờ.'),
    L('c1', 2, 'them', 'Later. Or tomorrow. Probably tomorrow.', 'Để sau. Hoặc mai. Chắc là mai.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Có bao nhiêu người đang chờ?', options: [{ id: 'eighteen', vi: 'Mười tám' }, { id: 'eighty', vi: 'Tám mươi' }, { id: 'eight', vi: 'Tám' }], answer: 'eighteen', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'tess-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Tess đang vặn cái vòi hơi, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Steam wand's broken. Twenty dollars to fix. Great.", 'Vòi đánh sữa hỏng. Sửa hết hai mươi đô. Hay ghê.'),
    L('c2', 2, 'them', "Don't wait. I'm driving car two tonight.", 'Đừng đợi. Tối nay em lái xe số hai.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Cái gì hỏng?', options: [{ id: 'wand', vi: 'Vòi đánh sữa' }, { id: 'grinder', vi: 'Máy xay cà phê' }, { id: 'car', vi: 'Xe số hai' }], answer: 'wand', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'tess-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Tess lật cuốn sổ, chỉ vào một trang có khoanh tròn.',
  lines: [
    L('bt', 1, 'them', 'Rico wants a party. For me. I said no. He heard yes.', 'Rico muốn làm tiệc. Cho em. Em bảo không. Anh ấy nghe thành có.'),
    L('bt', 2, 'them', "It's the second of June. Write it down. Will you?", 'Là ngày mùng hai tháng Sáu. Ghi lại đi. Nhé?'),
    L('bt', 3, 'them', "No party. One coffee I didn't make. That's the present.", 'Không tiệc. Một ly cà phê không phải em pha. Thế là quà rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Tess',
          line: id('bt', 2),
          answer: '06-02',
          options: [
            { value: '06-02', label: '2 tháng 6' },
            { value: '07-02', label: '2 tháng 7' },
            { value: '06-22', label: '22 tháng 6' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'tess-birthday-day',
  title: 'Sinh nhật Tess',
  scene: 'Ngày mùng hai tháng Sáu. Bạn tới xe cà phê từ sớm, tay cầm một ly mua ở chỗ khác.',
  lines: [
    L('bd', 1, 'them', "A coffee I didn't make. You listened. That's rare.", 'Một ly cà phê không phải em pha. Anh có nghe. Hiếm đấy.'),
    L('bd', 2, 'them', "From Gianna's? Three fifty. Too much milk. Perfect.", 'Của quán bà Gianna à? Ba đô năm mươi. Nhiều sữa quá. Hoàn hảo.'),
    L('bd', 3, 'them', "Rico's party is at eight anyway. He didn't hear no.", 'Đằng nào tám giờ cũng có tiệc của Rico. Anh ấy không nghe chữ không.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 3), q: 'Tiệc của Rico lúc mấy giờ?', options: [{ id: 'eight', vi: '8 giờ' }, { id: 'half8', vi: '8 giờ 30' }, { id: 'six', vi: '6 giờ' }], answer: 'eight', hit: 'birthday-q' },
  ],
};

// separation, mediation (Rico), a filing's three days

const separation: DramaScene = {
  id: 'tess-separation',
  title: 'Tess muốn nói chuyện nghiêm túc',
  scene: 'Tối, Tess đã đóng xe, ngồi trên bậc thềm nhà ga đối diện bạn.',
  lines: [
    L('sp', 1, 'them', "I did the numbers. On us. They don't add up right now.", 'Em tính rồi. Về hai đứa mình. Lúc này không cộng ra được.'),
    L('sp', 2, 'them', "I'm taking extra nights in car two. Three a week. For a while.", 'Em sẽ lái thêm ca đêm xe số hai. Ba đêm một tuần. Một thời gian.'),
    L('sp', 3, 'them', 'Not forever. I just need the sum to make sense.', 'Không phải mãi mãi. Em chỉ cần phép tính có nghĩa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Tess sẽ làm gì?', options: [{ id: 'three', vi: 'Lái thêm ba ca đêm mỗi tuần' }, { id: 'two', vi: 'Lái thêm hai ca đêm mỗi tuần' }, { id: 'shut', vi: 'Đóng xe cà phê một thời gian' }], answer: 'three', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'tess-mediation',
  title: 'Rico ngồi ở giữa',
  scene: 'Văn phòng điều xe cạnh chòi Gus. Rico kéo hai cái ghế lại gần nhau, Tess ngồi phía bên kia.',
  third: 'rico',
  lines: [
    L('md', 1, 'third', "Right. Sit. Both of you. I'll talk first, I always do.", 'Rồi. Ngồi. Cả hai. Tôi nói trước, tôi lúc nào cũng nói trước.'),
    L('md', 2, 'third', 'She put her cafe money in this office. Every dollar. Without asking.', 'Cô ấy bỏ tiền mở quán vào văn phòng này. Từng đô. Không hỏi lại câu nào.'),
    L('md', 3, 'third', "And she's never once asked for it back. Not once.", 'Mà cô ấy chưa từng đòi lại. Chưa một lần.'),
    L('md', 4, 'them', 'I want to plan something together. Not alone. Just once.', 'Em muốn cùng lên kế hoạch một chuyện. Không phải một mình. Một lần thôi.'),
    L('md', 5, 'them', 'The cafe, the money, the days. All of it, together.', 'Cái quán, tiền bạc, ngày tháng. Tất cả, cùng nhau.'),
    L('md', 6, 'third', "There. She said it. Once. That's a lot, for Tess.", 'Đấy. Cô ấy nói rồi. Một lần. Với Tess thế là nhiều đấy.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Tess', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Tess cần điều gì?', options: [{ id: 'together', vi: 'Cùng nhau lên kế hoạch' }, { id: 'money', vi: 'Lấy lại tiền mở quán' }, { id: 'rest', vi: 'Được nghỉ lái xe số hai' }], answer: 'together', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `tess-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Tess vẫn mở xe cà phê như thường.',
  ['Day one of three. I made two coffees out of habit.', 'Ngày thứ nhất trong ba ngày. Em pha hai ly theo thói quen.'],
  ['So. What now? You tell me.', 'Thế. Giờ sao? Anh nói đi.'],
  ["Let's take the papers back. I want to try again.", 'Mình rút đơn đi. Anh muốn thử lại.'],
  ["Maybe it's better like this.", 'Có lẽ thế này tốt hơn.'],
  ["Okay. Slowly. One day at a time. I'll count.", 'Được. Từ từ. Từng ngày một. Em sẽ đếm.'],
  ['Maybe. You could be right. Could be.', 'Có lẽ. Anh có thể đúng. Có thể.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Tess ngồi trên thùng sữa, cuốn sổ mở.',
  ["Day two. I wrote us in the book. Then I crossed it out. Then I didn't.", 'Ngày thứ hai. Em ghi hai đứa mình vào sổ. Rồi gạch đi. Rồi lại không gạch.'],
  ['Which is it? In the book, or out?', 'Thế là sao? Ghi vào sổ hay gạch đi?'],
  ['In the book. Please. I want us back.', 'Ghi vào sổ. Làm ơn. Anh muốn mình quay lại.'],
  ["Cross it out, Tess. It's over.", 'Gạch đi, Tess. Hết rồi.'],
  ['In the book. In pen. Not pencil.', 'Ghi vào sổ. Bằng bút mực. Không phải bút chì.'],
  ["Okay. I'll use a ruler. A neat line.", 'Được. Em sẽ dùng thước. Gạch cho thẳng.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Tess đang kéo cửa cuốn xe cà phê.',
  ["Tomorrow at ten it's done. Mrs Penrose said ten. Not eleven.", 'Mai mười giờ là xong. Bà Penrose bảo mười giờ. Không phải mười một.'],
  ["Anything to say? Last chance. I'm not asking twice.", 'Có gì muốn nói không? Cơ hội cuối. Em không hỏi lần hai đâu.'],
  ["Don't let it go through. Stay, Tess.", 'Đừng để nó có hiệu lực. Ở lại đi, Tess.'],
  ['Let it go through. We did our best.', 'Cứ để nó có hiệu lực. Mình đã cố hết sức.'],
  ["Good. I was hoping you'd say that. Once was enough.", 'Tốt. Em đã mong anh nói câu đó. Một lần là đủ.'],
  ['We did. Look after yourself.', 'Ừ, mình đã cố. Giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'tess-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Tess đứng lần cuối cạnh xe cà phê.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, your coffee's here. Six o'clock, every day.", 'Dù thế nào, cà phê của anh vẫn ở đây. Sáu giờ, mỗi ngày.'),
    L('pt', 2, 'them', "Full price, though. Three dollars. I'm not a charity.", 'Có điều giá đầy đủ. Ba đô. Em đâu phải hội từ thiện.'),
    L('pt', 3, 'you', 'Thank you, Tess. For every morning.', 'Cảm ơn em, Tess. Vì mọi buổi sáng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Từ nay ly cà phê của bạn giá bao nhiêu?', options: [{ id: 'three', vi: '3 đô' }, { id: 'free', vi: 'Miễn phí' }, { id: 'two80', vi: '2 đô 80' }], answer: 'three', hit: 'parting-q' },
  ],
};

// as an ex

const reconcile: DramaScene = {
  id: 'tess-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều mưa, bạn ghé xe cà phê. Tess đang nếm thử một miếng bánh.',
  lines: [
    L('rc', 1, 'them', 'Attempt twenty. Still not right. Want a slice?', 'Lần thứ hai mươi. Vẫn chưa đúng. Anh ăn một miếng không?'),
    L('rc', 2, 'them', "Remember the lemons at Poppy's? Just the yellow bit? I still do that.", 'Nhớ mấy quả chanh ở bếp Poppy không? Chỉ lấy phần vàng ấy? Em vẫn làm thế.'),
    L('rc', 3, 'them', 'Gently. Every time. Since that night.', 'Nhẹ tay. Lần nào cũng thế. Từ tối hôm đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Tess đang nhắc lại chuyện gì?', options: [{ id: 'honey', vi: 'Buổi tối nướng bánh chanh ở bếp Twin Ovens' }, { id: 'wheel', vi: 'Cabin số bảy trên vòng đu quay' }, { id: 'sunday', vi: 'Ngày Chủ nhật nghỉ ở phố biển' }], answer: 'honey', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'tess',
  mediator: 'rico',
  birthdayDate: '06-02',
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
      you: [L('ex', 1, 'them', 'Hello. Flat white. Three dollars.', 'Chào. Cà phê sữa. Ba đô.'), L('ex', 2, 'them', 'Exact change, if you have it.', 'Đưa tiền vừa đủ, nếu có.')],
      them: [L('ex', 3, 'them', 'Hi. You look tired. Sleeping?', 'Chào. Trông anh mệt. Có ngủ được không?'), L('ex', 4, 'them', "I'm fine. Better. The numbers are better.", 'Em ổn. Khá hơn. Các con số khá hơn.')],
      kind: [L('ex', 5, 'them', 'You. Good. The usual? On the house. Once.', 'Anh. Tốt. Như mọi khi? Miễn phí. Một lần.'), L('ex', 6, 'them', 'The milk still talks. I still listen.', 'Sữa vẫn biết nói. Em vẫn nghe.')],
    },
    reconcile,
  },
};
