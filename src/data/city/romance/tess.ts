// tess · Tess, the coffee cart on the terminal plaza: courtship, wedding, married life, her drama pack
// (docs/marriage-plan.md §5, §7, §8; canon docs/city.md §3, §6, §10, §15–§16, §24). Courted by a man. Learnt coffee at
// Emma's at seventeen (burnt the milk for two weeks; "the milk tells you when it's ready"); saving for a real cafe,
// "four walls and a lemon cake", and put that money into Rico's firm; drives the firm's second car in the evenings;
// leaves the office a spoken word a day with a sum in it. Dry, short, asks back.
//
// Her way of being hurt, and the listening it tests: she keeps score in numbers and dollars, and asks questions that
// are really statements ("Thursday. Westbay. With someone. Nice?"): the learner must hear the number, the day, and what
// the question really says (a quarrel: a question on the number, then an answer by intent where the literal answer is
// the wrong one). Her cold day is one-word answers while she serves the queue, the reason a number among the prices.
// Everybody here speaks in a browser voice (no clips); the third people are Westbay's (Pete in the queue, Rico in the
// mediation). Emma never speaks: she is narrated at the wedding and only mentioned elsewhere.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship, wedding, the days ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'tess',
  courtedBy: 'male',
  confess: {
    id: 'tess-confess',
    title: 'Bó hoa ở xe cà phê',
    scene: 'Xe cà phê của Tess ở quảng trường nhà ga, lúc dọn hàng. Bạn đợi tới khách cuối, tay cầm một bó hoa.',
    lines: [
      { who: 'them', en: "Last one. Flat white? You've had three today. Four's a lot.", vi: 'Ly cuối. Cà phê sữa à? Hôm nay bạn uống ba ly rồi. Bốn là nhiều đấy.' },
      { who: 'you', en: 'No coffee, Tess. These are for you.', vi: 'Không cà phê đâu, Tess. Hoa này tặng bạn.' },
      { who: 'them', en: "Flowers. From Nora's. Twenty dollars, at least. Why?", vi: 'Hoa. Của tiệm Nora. Ít nhất hai mươi đô. Sao thế?' },
      { who: 'you', en: 'Because I like you. More than the coffee. A lot more.', vi: 'Vì tôi thích bạn. Hơn cả cà phê. Hơn nhiều.' },
      { who: 'narr', vi: 'Tess đặt cái ca sữa xuống. Lần đầu tiên, cô quên lau vòi hơi.', cg: 'tess-cg-flowers' },
      { who: 'them', en: "Three coffees a day for a month. That's ninety coffees. I did wonder.", vi: 'Ngày ba ly suốt một tháng. Là chín mươi ly. Tôi cũng đã thắc mắc.' },
      { who: 'them', en: "So. Yes. Obviously yes. Did you think I'd say no?", vi: 'Thế. Đồng ý. Đồng ý chứ sao. Anh tưởng em sẽ từ chối à?' },
      { who: 'you', en: "I wasn't sure. You never say much.", vi: 'Anh không chắc. Em có bao giờ nói nhiều đâu.' },
      { who: 'them', en: 'Rico talks enough for all of us. Help me with the shutter?', vi: 'Rico nói đủ phần cả bọn rồi. Phụ em kéo cửa cuốn nhé?' },
    ],
  },
  dates: [
    {
      id: 'tess-date-1',
      title: 'Hẹn hò lần đầu: vòng đu quay',
      scene: 'Tối ở cảng, vòng đu quay sáng đèn. Fay bán vé, mắt không ngẩng lên.',
      lines: [
        { who: 'them', en: "Two tickets. Eight dollars. Fay sells them without looking up. Notice?", vi: 'Hai vé. Tám đô. Fay bán vé mà không ngẩng lên nhìn. Thấy không?' },
        { who: 'you', en: "Why doesn't she look up?", vi: 'Sao chị ấy không ngẩng lên?' },
        { who: 'them', en: "She's scared of heights. Nine years selling tickets. Never been on it.", vi: 'Chị ấy sợ độ cao. Chín năm bán vé. Chưa lên lần nào.' },
        { who: 'narr', vi: 'Cabin lên chậm. Dưới kia, ánh đèn xe cà phê của Tess chỉ còn là một chấm nhỏ.', cg: 'tess-cg-cabin-seven' },
        { who: 'them', en: 'My cart is down there. Tiny. Everything looks smaller from up here. Even rent.', vi: 'Xe của em ở dưới kia. Bé tí. Từ trên này cái gì cũng nhỏ. Cả tiền thuê.' },
        { who: 'them', en: 'Zoe filmed up here once. Cabin seven. Eleven turns for one sunset.', vi: 'Zoe từng quay phim trên này. Cabin số bảy. Mười một vòng cho một cảnh hoàng hôn.' },
        { who: 'them', en: "We're in cabin seven. Did you plan that? Or was it luck?", vi: 'Mình đang ở cabin số bảy. Anh tính trước à? Hay may mắn?' },
      ],
      choice: {
        after: 4,
        q: 'Tess nhìn xuống quảng trường. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-1-a',
            en: "One day it'll be four walls. And a lemon cake.",
            vi: 'Một ngày nó sẽ thành bốn bức tường. Và một cái bánh chanh.',
            points: 20,
            reply: [{ who: 'them', en: 'Eleven tries so far. Twelve on Sunday. Want to taste it?', vi: 'Đã thử mười một lần. Lần mười hai vào Chủ nhật. Anh muốn nếm không?' }],
          },
          {
            id: 'tess-date-1-b',
            en: 'Are you scared too?',
            vi: 'Em có sợ không?',
            points: 15,
            reply: [{ who: 'them', en: 'Of this? No. Of money? Every day.', vi: 'Cái này á? Không. Còn tiền thì ngày nào cũng sợ.' }],
          },
          {
            id: 'tess-date-1-c',
            en: "It's just a cart, Tess.",
            vi: 'Chỉ là cái xe đẩy thôi mà, Tess.',
            points: 0,
            reply: [{ who: 'them', en: "Just a cart. Okay. I'll remember you said that.", vi: 'Chỉ là cái xe đẩy. Ừ. Em sẽ nhớ anh nói câu đó.' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-2',
      title: 'Hẹn hò lần hai: bánh chanh ở Twin Ovens',
      scene: 'Chiều, tiệm bánh Twin Ovens. Poppy cho mượn bếp để Tess thử làm bánh chanh lần thứ mười hai.',
      lines: [
        { who: 'them', en: "Attempt twelve. Three lemons, lots of butter. That's my guess. Again.", vi: 'Lần thứ mười hai. Ba quả chanh, nhiều bơ. Em đoán vậy. Lại đoán.' },
        { who: 'narr', vi: 'Poppy đứng cạnh, khoanh tay. Từ phía sau bếp, Dot hét vọng ra một tiếng.' },
        { who: 'them', en: 'Poppy says eggs at room temperature. Emma said the same. Coincidence?', vi: 'Poppy bảo trứng phải để nhiệt độ phòng. Emma cũng nói y vậy. Trùng hợp à?' },
        { who: 'you', en: "Maybe it's just a good tip.", vi: 'Có khi đó đúng là mẹo hay thôi.' },
        { who: 'them', en: 'Or bakers talk. Dot just shouted one word. Honey.', vi: 'Hoặc thợ bánh hay nói chuyện với nhau. Dot vừa hét một chữ. Mật ong.' },
        { who: 'them', en: 'A spoon of honey. Do I trust a shout from the back?', vi: 'Một thìa mật ong. Có nên tin một tiếng hét từ sau bếp không?' },
        { who: 'narr', vi: 'Một giờ sau, chiếc bánh ra lò. Tess cắt hai miếng, nếm, rồi im lặng rất lâu.', cg: 'tess-cg-lemon-cake' },
        { who: 'them', en: "It's close. Not right. Close. Attempt thirteen, next week?", vi: 'Gần rồi. Chưa đúng. Nhưng gần. Lần mười ba, tuần sau nhé?' },
      ],
      choice: {
        after: 5,
        q: 'Tess hỏi có nên tin tiếng hét của Dot. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-2-a',
            en: 'Trust it. Dot knows cakes, and Emma loves honey.',
            vi: 'Tin đi. Dot rành bánh, còn Emma mê mật ong.',
            points: 20,
            reply: [{ who: 'them', en: 'Emma does put honey in everything. Fine. One spoon.', vi: 'Emma đúng là cho mật ong vào mọi thứ. Được. Một thìa.' }],
          },
          {
            id: 'tess-date-2-b',
            en: 'Make two cakes. One with, one without.',
            vi: 'Làm thử hai cái. Một cái có, một cái không.',
            points: 15,
            reply: [{ who: 'them', en: 'Two cakes. Double the butter. Six dollars more. Fine.', vi: 'Hai cái. Gấp đôi bơ. Thêm sáu đô. Được.' }],
          },
          {
            id: 'tess-date-2-c',
            en: 'Just buy one from Poppy.',
            vi: 'Cứ mua một cái của Poppy cho rồi.',
            points: 0,
            reply: [{ who: 'them', en: 'Buy one. Twelve tries, and you say buy one.', vi: 'Mua một cái. Thử mười hai lần, rồi anh bảo mua một cái.' }],
          },
        ],
      },
    },
    {
      id: 'tess-date-3',
      title: 'Hẹn hò lần ba: Chủ nhật ở phố biển',
      scene: 'Sáng Chủ nhật, phố biển. Tess không mở xe cà phê, lần đầu sau rất lâu.',
      lines: [
        { who: 'them', en: 'First Sunday off this year. I counted. Forty Sundays.', vi: 'Chủ nhật nghỉ đầu tiên trong năm. Em đếm rồi. Bốn mươi cái Chủ nhật.' },
        { who: 'you', en: 'What do you want to do with it?', vi: 'Em muốn làm gì với ngày nghỉ?' },
        { who: 'them', en: "Walk. Sit. Drink someone else's coffee. Judge it.", vi: 'Đi dạo. Ngồi. Uống cà phê người khác pha. Rồi chấm điểm.' },
        { who: 'narr', vi: 'Hai người đi dọc phố biển. Tess dừng trước một cửa hàng trống, ô kính dán tờ cho thuê.', cg: 'tess-cg-four-walls' },
        { who: 'them', en: 'Four walls. A window on the bay. Nine hundred a month. Too much?', vi: 'Bốn bức tường. Cửa sổ nhìn ra vịnh. Chín trăm một tháng. Đắt quá à?' },
        { who: 'them', en: 'Rico has my savings. In a gatehouse. With two phones. Funny, isn\'t it?', vi: 'Tiền dành dụm của em đang ở chỗ Rico. Trong một cái trạm gác. Với hai cái điện thoại. Buồn cười nhỉ?' },
        { who: 'them', en: "One day. Not today. Today I'm judging coffee.", vi: 'Một ngày nào đó. Không phải hôm nay. Hôm nay em đi chấm cà phê.' },
      ],
      choice: {
        after: 4,
        q: 'Tess hỏi cửa hàng có đắt quá không. Bạn nói gì?',
        options: [
          {
            id: 'tess-date-3-a',
            en: 'Not if we do the numbers together.',
            vi: 'Không đắt, nếu mình cùng tính.',
            points: 20,
            reply: [{ who: 'them', en: "Together. Okay. I'll bring the notebook. You bring the coffee.", vi: 'Cùng nhau. Được. Em mang sổ. Anh mang cà phê.' }],
          },
          {
            id: 'tess-date-3-b',
            en: "It's a lot. But it's a good window.",
            vi: 'Đắt thật. Nhưng cửa sổ đẹp.',
            points: 15,
            reply: [{ who: 'them', en: 'Good window. Bad rent. Story of my life.', vi: 'Cửa sổ đẹp. Tiền thuê tệ. Đời em là thế.' }],
          },
          {
            id: 'tess-date-3-c',
            en: 'Your cart is fine, Tess.',
            vi: 'Xe đẩy của em ổn mà, Tess.',
            points: 0,
            reply: [{ who: 'them', en: 'Fine. Fine is a word for weather.', vi: 'Ổn. Ổn là từ để nói về thời tiết.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'tess-proposal',
    title: 'Ly cà phê sữa bị cháy',
    scene: 'Sáu giờ sáng, quảng trường nhà ga. Bạn tới trước cả Tess, đứng sau xe cà phê.',
    lines: [
      { who: 'them', en: "You're at my cart before me. At six. Something wrong, or something right?", vi: 'Anh tới xe của em trước cả em. Lúc sáu giờ. Có chuyện xấu, hay chuyện tốt?' },
      { who: 'you', en: "I made you a coffee. Don't laugh.", vi: 'Anh pha cho em một ly. Đừng cười.' },
      { who: 'them', en: 'You burnt the milk. I can smell it from here. Two weeks, like me?', vi: 'Anh làm cháy sữa. Em ngửi thấy từ đây. Hai tuần, giống em hồi xưa à?' },
      { who: 'narr', vi: 'Trên nắp ly, buộc bằng một sợi chỉ đỏ, là một chiếc nhẫn nhỏ.' },
      { who: 'you', en: 'Tess, I want every morning with you. Will you marry me?', vi: 'Tess, anh muốn sáng nào cũng có em. Em lấy anh nhé?' },
      { who: 'them', en: "Yes. Did you really think I'd say no? Yes.", vi: 'Có. Anh tưởng em sẽ từ chối thật à? Có.', cg: 'tess-cg-burnt-milk' },
      { who: 'them', en: "And the milk tells you when it's ready. Listen to it next time.", vi: 'Còn sữa ấy, nó sẽ báo cho anh khi nào được. Lần sau nghe nó nhé.' },
      { who: 'you', en: "I'll listen. I promise.", vi: 'Anh sẽ nghe. Anh hứa.' },
      { who: 'them', en: "Good. Now move. First customer's at five past. Always Pete.", vi: 'Tốt. Giờ tránh ra. Khách đầu tới lúc sáu giờ năm. Lúc nào cũng là Pete.' },
    ],
  },
  vows: {
    id: 'tess-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay, gió nhẹ từ vịnh. Xe cà phê của Tess được đẩy tới tận đây, hôm nay cà phê miễn phí.',
    lines: [
      { who: 'narr', vi: 'Rico, Gus, bà Okafor, Pete và Poppy đứng quanh. Emma lên bằng chuyến xe số 9, tay ôm một hộp bánh, đứng hàng đầu.' },
      { who: 'them', en: "I wrote three lines. Thirty words. Rico said that's not enough.", vi: 'Em viết ba dòng. Ba mươi chữ. Rico bảo thế là không đủ.', cg: 'tess-cg-wedding' },
      { who: 'them', en: "I'll make your coffee every morning. Even when you burn the milk. Especially then.", vi: 'Em sẽ pha cà phê cho anh mỗi sáng. Kể cả khi anh làm cháy sữa. Nhất là những lúc đó.' },
      { who: 'you', en: 'Tess, I promise to listen. To you, and to the milk.', vi: 'Tess, anh hứa sẽ lắng nghe. Nghe em, và nghe cả sữa.' },
      { who: 'narr', vi: 'Rico phát biểu mười phút dù không ai nhờ. Emma mở hộp bánh: bánh chanh.' },
      { who: 'them', en: "Lemon cake. Emma brought it. She still won't tell me what's in it.", vi: 'Bánh chanh. Emma mang lên. Chị ấy vẫn không chịu nói trong đó có gì.' },
      { who: 'them', en: 'Coffee is free today. Only today. Rico, that means one.', vi: 'Hôm nay cà phê miễn phí. Chỉ hôm nay. Rico, nghĩa là một ly thôi.' },
    ],
  },
  daily: [
    {
      id: 'tess-daily-1',
      title: 'Ly đầu ngày',
      scene: 'Sáu giờ sáng, Tess vừa mở xe, đẩy một ly về phía bạn.',
      lines: [
        { who: 'them', en: 'Yours. Two dollars eighty. Joking. Family drinks free. Mostly.', vi: 'Của anh. Hai đô tám mươi. Đùa thôi. Người nhà uống miễn phí. Thường là thế.' },
        { who: 'you', en: 'What do you mean, mostly?', vi: 'Thường là thế nghĩa là sao?' },
        { who: 'them', en: 'Burn my milk again, and you pay. Deal?', vi: 'Làm cháy sữa của em lần nữa thì trả tiền. Chịu không?' },
      ],
    },
    {
      id: 'tess-daily-2',
      title: 'Sổ sách',
      scene: 'Tess ngồi trên thùng sữa, cuốn sổ mở trên đầu gối.',
      lines: [
        { who: 'them', en: 'Car two took three hundred and ten dollars last night. Good night?', vi: 'Tối qua xe số hai thu ba trăm mười đô. Một đêm tốt nhỉ?' },
        { who: 'you', en: "That's great, isn't it?", vi: 'Thế là tốt mà, phải không?' },
        { who: 'them', en: 'Fuel was ninety. So two twenty. Still good. Just less good.', vi: 'Xăng hết chín mươi. Vậy còn hai trăm hai mươi. Vẫn tốt. Chỉ là bớt tốt.' },
      ],
    },
    {
      id: 'tess-daily-3',
      title: 'Rico ghé qua',
      scene: 'Rico ghé xe cà phê, nói không ngớt. Tess đưa ly cho anh ấy, không nhìn.',
      lines: [
        { who: 'narr', vi: 'Rico nói một lèo về con ngỗng trên xe mình, về đường College, về bến phà, rồi lái đi.' },
        { who: 'them', en: 'Did you catch any of that? The goose bit?', vi: 'Anh nghe kịp đoạn nào không? Đoạn con ngỗng ấy?' },
        { who: 'you', en: 'Something about College Road?', vi: 'Gì đó về đường College?' },
        { who: 'them', en: "That was the goose's address. I think. He owes me four dollars.", vi: 'Đó là địa chỉ của con ngỗng. Chắc vậy. Anh ấy nợ em bốn đô.' },
      ],
    },
    {
      id: 'tess-daily-4',
      title: 'Hàng dài',
      scene: 'Giờ cao điểm sáng, hàng chờ dài tới tận cột đèn.',
      lines: [
        { who: 'them', en: 'Twelve in the queue. Can you do the lids? Small, medium, large.', vi: 'Mười hai người chờ. Anh đậy nắp giúp em nhé? Nhỏ, vừa, lớn.' },
        { who: 'you', en: "That's the last lid. Who's next?", vi: 'Cái nắp cuối rồi. Ai tiếp nữa?' },
        { who: 'them', en: "Done. Eleven minutes. Record. Don't tell Rico, he'll want a medal.", vi: 'Xong. Mười một phút. Kỷ lục. Đừng kể Rico, anh ấy lại đòi huy chương.' },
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
            reply: [{ who: 'them', en: "Large. Then two smalls. You're quick. Who taught you?", vi: 'Lớn. Rồi hai ly nhỏ. Anh nhanh đấy. Ai dạy thế?' }],
          },
          {
            id: 'tess-daily-4-b',
            en: "I'll take the money instead.",
            vi: 'Để anh thu tiền cho.',
            points: 15,
            reply: [{ who: 'them', en: "Fine. Three dollars each. Don't round down.", vi: 'Được. Ba đô một ly. Đừng làm tròn xuống.' }],
          },
          {
            id: 'tess-daily-4-c',
            en: "I'll just finish my coffee first.",
            vi: 'Để anh uống xong ly đã.',
            points: 0,
            reply: [{ who: 'them', en: 'Twelve people. One coffee. Interesting choice.', vi: 'Mười hai người. Một ly cà phê. Lựa chọn thú vị đấy.' }],
          },
        ],
      },
    },
    {
      id: 'tess-daily-5',
      title: 'Tiền thuê chỗ',
      scene: 'Tess nhìn tờ giấy báo tiền thuê chỗ đặt xe.',
      lines: [
        { who: 'them', en: "Pitch rent's going up. Forty dollars. A month. Did anyone ask me?", vi: 'Tiền thuê chỗ tăng. Bốn mươi đô. Mỗi tháng. Có ai hỏi em đâu?' },
        { who: 'you', en: "We'll manage. We always do.", vi: 'Mình sẽ xoay xở được. Lúc nào cũng thế mà.' },
        { who: 'them', en: 'We always do. Yes. With coffee and sums.', vi: 'Lúc nào cũng thế. Ừ. Bằng cà phê và tính nhẩm.' },
      ],
    },
    {
      id: 'tess-daily-6',
      title: 'Thử bánh lần nữa',
      scene: 'Tess đưa bạn một miếng bánh chanh gói giấy.',
      lines: [
        { who: 'them', en: 'Attempt fourteen. Honey in. Eggs warm. Taste it. Honestly?', vi: 'Lần mười bốn. Có mật ong. Trứng để ấm. Nếm đi. Thật lòng nhé?' },
        { who: 'narr', vi: 'Tess gói phần bánh còn lại, nhét vào tay bạn mang về.' },
        { who: 'them', en: 'Fifteen on Sunday. Bring your appetite.', vi: 'Lần mười lăm vào Chủ nhật. Nhớ để bụng nhé.' },
      ],
      choice: {
        after: 0,
        q: 'Bánh vẫn chưa giống của Emma. Bạn nói gì?',
        options: [
          {
            id: 'tess-daily-6-a',
            en: 'Closer than last time. A little more lemon?',
            vi: 'Gần hơn lần trước. Thêm chút chanh nữa?',
            points: 20,
            reply: [{ who: 'them', en: 'Four lemons, not three. Written down. Thank you.', vi: 'Bốn quả chanh, không phải ba. Ghi lại rồi. Cảm ơn anh.' }],
          },
          {
            id: 'tess-daily-6-b',
            en: "It's lovely. Really.",
            vi: 'Ngon lắm. Thật đấy.',
            points: 15,
            reply: [{ who: 'them', en: 'Really. You said that about thirteen. Thirteen was a brick.', vi: 'Thật đấy. Lần mười ba anh cũng nói vậy. Lần mười ba cứng như gạch.' }],
          },
          {
            id: 'tess-daily-6-c',
            en: "Emma's is better.",
            vi: 'Của Emma ngon hơn.',
            points: 0,
            reply: [{ who: 'them', en: 'Yes. I know. Everybody knows. Thank you.', vi: 'Ừ. Em biết. Ai cũng biết. Cảm ơn nhé.' }],
          },
        ],
      },
    },
    {
      id: 'tess-daily-7',
      title: 'Xe số hai',
      scene: 'Tối, Tess đóng xe cà phê, cầm chìa khóa xe số hai của hãng.',
      lines: [
        { who: 'them', en: "Cart's shut. Car two's on. Six hours. Back by midnight. Wait up?", vi: 'Đóng xe cà phê. Giờ lái xe số hai. Sáu tiếng. Nửa đêm về. Anh thức đợi không?' },
        { who: 'you', en: 'Of course. Drive safe.', vi: 'Tất nhiên. Lái cẩn thận nhé.' },
        { who: 'them', en: 'Always. Rico drives safe and loud. I drive safe and quiet.', vi: 'Luôn luôn. Rico lái cẩn thận và ồn ào. Em lái cẩn thận và im lặng.', cg: 'tess-cg-car-two' },
      ],
    },
    {
      id: 'tess-daily-8',
      title: 'Lời nhắn mỗi ngày',
      scene: 'Tess đọc lại lời nhắn hằng ngày cho văn phòng trước khi gửi.',
      lines: [
        { who: 'them', en: "Today's word for the office. Tyres, a hundred and sixty. Too dry?", vi: 'Lời nhắn hôm nay cho văn phòng. Lốp xe, một trăm sáu mươi. Khô khan quá à?' },
        { who: 'you', en: 'Add something nice.', vi: 'Thêm chút gì dễ thương vào.' },
        { who: 'them', en: 'Tyres, a hundred and sixty. Love, Tess. Happy? Sending it.', vi: 'Lốp xe, một trăm sáu mươi. Thương, Tess. Vui chưa? Gửi đây.' },
      ],
    },
  ],
};

/** Married, the learner down in the town: Tess rings from Westbay, between two customers or from car two. */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'tess-phone-1',
    title: 'Gọi từ Westbay',
    scene: 'Bạn đang ở thị trấn thì Tess gọi, tiếng máy xay cà phê phía sau.',
    lines: [
      { who: 'them', en: "Me. Quiet hour. How's the town? Still there?", vi: 'Em đây. Giờ vắng khách. Thị trấn sao? Vẫn còn đó chứ?' },
      { who: 'you', en: "Still here. I had coffee at Emma's.", vi: 'Vẫn đây. Anh vừa uống cà phê ở quán Emma.' },
      { who: 'them', en: "At Emma's. On a Tuesday. Better than mine?", vi: 'Ở quán Emma. Vào thứ Ba. Ngon hơn của em à?' },
      { who: 'you', en: 'Never better. Just different.', vi: 'Không bao giờ ngon hơn. Chỉ khác thôi.' },
      { who: 'them', en: 'Good answer. Say hi to Emma. Ask about the honey.', vi: 'Trả lời khéo đấy. Gửi lời chào Emma. Hỏi chị ấy chuyện mật ong.' },
    ],
  },
  {
    id: 'tess-phone-2',
    title: 'Lời mời của Rico',
    scene: 'Tess gọi, nói nhanh và gọn giữa hai lượt khách.',
    lines: [
      { who: 'them', en: "Quick. Rico wants you Saturday. Half nine. Gianna's. Can you?", vi: 'Nhanh nhé. Rico muốn anh thứ Bảy. Chín rưỡi. Quán bà Gianna. Được không?' },
      { who: 'you', en: "Saturday's fine. What's it for?", vi: 'Thứ Bảy được. Có chuyện gì thế?' },
      { who: 'them', en: 'Nothing. He just likes dinner with a crowd. Bring your ears.', vi: 'Không có gì. Anh ấy chỉ thích ăn tối đông người. Mang tai theo nhé.' },
    ],
  },
  {
    id: 'tess-phone-3',
    title: 'Tối muộn',
    scene: 'Gần nửa đêm, Tess gọi từ xe số hai, đang đợi khách trước rạp Lumen.',
    lines: [
      { who: 'them', en: 'Car two. Outside the Lumen. Film ends at eleven. You?', vi: 'Xe số hai. Trước rạp Lumen. Phim hết lúc mười một giờ. Còn anh?' },
      { who: 'you', en: 'On the beach. Looking at the sea.', vi: 'Ở bãi biển. Ngắm biển.' },
      { who: 'them', en: 'Same sea, other end. Not bad. Go to bed.', vi: 'Cùng một biển, khác đầu thôi. Không tệ. Đi ngủ đi.' },
    ],
  },
  {
    id: 'tess-phone-4',
    title: 'Một câu hỏi',
    scene: 'Tess gọi buổi sáng, giọng khô như mọi khi.',
    lines: [
      { who: 'them', en: 'Saturday. You. Coming up on the nine. Or not?', vi: 'Thứ Bảy. Anh. Đi xe số 9 lên. Hay không?' },
      { who: 'them', en: "Bring Emma's honey. The good kind.", vi: 'Mang mật ong của Emma theo. Loại ngon.' },
      { who: 'them', en: 'That was a list, not a question. Bye.', vi: 'Đó là danh sách, không phải câu hỏi. Chào anh.' },
    ],
    choice: {
      after: 0,
      q: 'Tess hỏi thứ Bảy bạn có lên không. Bạn nói gì?',
      options: [
        {
          id: 'tess-phone-4-a',
          en: "First bus. I'll be at the cart by nine.",
          vi: 'Chuyến đầu. Chín giờ anh có mặt ở xe cà phê.',
          points: 20,
          reply: [{ who: 'them', en: "Nine. I'll have it ready. Don't make it ten.", vi: 'Chín giờ. Em pha sẵn. Đừng để thành mười giờ.' }],
        },
        {
          id: 'tess-phone-4-b',
          en: "Probably. I'll text you.",
          vi: 'Chắc là có. Anh nhắn em.',
          points: 15,
          reply: [{ who: 'them', en: 'Probably. Okay. Text, then. Sam style.', vi: 'Chắc là. Được. Nhắn thì nhắn. Kiểu Sam.' }],
        },
        {
          id: 'tess-phone-4-c',
          en: 'Can you come down instead?',
          vi: 'Em xuống được không?',
          points: 0,
          reply: [{ who: 'them', en: 'Down. On a Saturday. With the cart? Think about it.', vi: 'Xuống. Thứ Bảy. Với cả xe đẩy à? Anh nghĩ thử xem.' }],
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
  ["Don't let it be signed. Stay, Tess.", 'Đừng để nó có hiệu lực. Ở lại đi, Tess.'],
  ['Let it be signed. We did our best.', 'Cứ để nó có hiệu lực. Mình đã cố hết sức.'],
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
    L('rc', 2, 'them', 'Remember the shout from the back? One word? I still use it.', 'Nhớ tiếng hét từ sau bếp không? Một chữ ấy? Em vẫn làm theo.'),
    L('rc', 3, 'them', 'One spoon. Every time. Since that day.', 'Một thìa. Lần nào cũng thế. Từ hôm đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Tess đang nhắc lại chuyện gì?', options: [{ id: 'honey', vi: 'Buổi thử bánh ở Twin Ovens, Dot hét chữ mật ong' }, { id: 'wheel', vi: 'Cabin số bảy trên vòng đu quay' }, { id: 'sunday', vi: 'Ngày Chủ nhật nghỉ ở phố biển' }], answer: 'honey', hit: 'reconcile-q' },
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
