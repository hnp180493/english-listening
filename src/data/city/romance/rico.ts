// rico · Rico, the taxi driver at the station rank (Sam's cousin): courtship, wedding, married life, his drama pack
// (docs/marriage-plan.md §5, §7, §8; canon docs/city.md §2, §14–§16, §21; speech habits docs/gta-story-3.md §2.1).
// Courted by a woman. He talks ten times as much as Sam and never says anything just once; calls the learner
// "partner" (in his firm she IS his partner, so "Rico and partner" gets a second meaning); says "half nine", never
// "nine thirty"; on the radio "Copy", "Over"; never "dear" or "Goodnight".
//
// His way of being hurt, and the listening it tests: a torrent of words, street names and tangents, with the one thing
// he is hurt about said ONCE in the middle (quarrels: two talks at once, Rico and the car radio or phone two); his cold
// day is the alarming thing, Rico quiet, a few short lines, the reason slipped in once; he forgives fast and talks again
// at once. Everybody here speaks in a browser voice (no clips); the third people are Westbay's (Theo on car three, Mrs
// Okafor on phone two, Tess on car two, Gus in the mediation). Sam and Auntie Rosa never speak: Sam is narrated and his
// three-word texts are read out by Rico, as in canon.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship, wedding, the days ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'rico',
  courtedBy: 'female',
  confess: {
    id: 'rico-confess',
    title: 'Bó hoa ở bến taxi',
    scene: 'Bến taxi trước nhà ga, cuối ca. Rico đang lau kính xe, bạn đứng đó với một bó hoa.',
    lines: [
      { who: 'them', en: "Partner! You're early. Or I'm late. Probably both. Get in, get in.", vi: 'Cộng sự! Bạn tới sớm. Hay tôi trễ. Chắc cả hai. Lên xe, lên xe đi.' },
      { who: 'you', en: "Rico, wait. I'm not here for a ride tonight.", vi: 'Rico, khoan. Tối nay tôi không tới để đi xe.' },
      { who: 'them', en: "Not a ride? Then flowers? For the taxi? She'll love them, she never gets any.", vi: 'Không đi xe à? Vậy hoa à? Tặng chiếc taxi à? Nó sẽ thích lắm, có ai tặng hoa nó bao giờ đâu.' },
      { who: 'you', en: "They're for you. I like you, Rico. More than a partner.", vi: 'Hoa tặng bạn. Tôi thích bạn, Rico. Hơn cả cộng sự.' },
      { who: 'narr', vi: 'Lần đầu tiên từ khi bạn quen anh ấy, Rico im lặng.' },
      { who: 'them', en: "Me? Say that again. No, don't. I heard it. I heard it the first time.", vi: 'Tôi á? Nói lại đi. Thôi, khỏi. Tôi nghe rồi. Nghe ngay từ lần đầu.' },
      { who: 'them', en: "Yes. Yes, yes. I'm saying it twice because that's what I do.", vi: 'Đồng ý. Đồng ý, đồng ý. Anh nói hai lần vì anh vốn thế mà.' },
      { who: 'you', en: "I know. That's one of the things I like.", vi: 'Em biết. Đó là một trong những điều em thích.' },
      { who: 'them', en: 'Rico and partner. Now it means two things. Mrs Okafor will love this.', vi: 'Rico và cộng sự. Giờ thì có hai nghĩa rồi. Bà Okafor sẽ khoái lắm cho xem.' },
    ],
  },
  dates: [
    {
      id: 'rico-date-1',
      title: 'Hẹn hò lần đầu: cà phê lúc rạng sáng',
      scene: 'Sáu giờ sáng, Rico vừa hết ca đêm. Xe cà phê của Tess vừa mở, hai người đứng cạnh nhau ở quảng trường nhà ga.',
      lines: [
        { who: 'them', en: 'Twelve hours, two hundred miles, and the best part is right now.', vi: 'Mười hai tiếng, hai trăm dặm, mà lúc hay nhất là bây giờ.' },
        { who: 'you', en: 'You must be so tired. We could do this another day.', vi: 'Chắc anh mệt lắm. Hôm khác mình đi cũng được.' },
        { who: 'them', en: "Tired? I'm never tired at six. I'm tired at four. Six is coffee.", vi: 'Mệt á? Sáu giờ anh chẳng bao giờ mệt. Bốn giờ mới mệt. Sáu giờ là giờ cà phê.' },
        { who: 'narr', vi: 'Tess đặt hai ly lên quầy, nhìn hai người một cái, rồi quay đi pha tiếp, không nói gì.' },
        { who: 'them', en: "She knows. She always knows. She just doesn't say anything.", vi: 'Cô ấy biết rồi. Lúc nào cô ấy cũng biết. Có điều cô ấy không nói ra.' },
        { who: 'them', en: "Look, the sun's coming up over Station Road. Every morning, and I never stop to watch.", vi: 'Nhìn kìa, mặt trời đang lên trên đường Nhà Ga. Sáng nào cũng thế, mà anh chẳng bao giờ dừng lại ngắm.' },
        { who: 'them', en: "Same time tomorrow? I'm buying. Tess says I owe her for life anyway.", vi: 'Mai giờ này nhé? Anh mời. Đằng nào Tess cũng bảo anh nợ cô ấy cả đời.' },
      ],
      choice: {
        after: 5,
        q: 'Rico ngắm mặt trời mọc, ly cà phê trong tay. Bạn nói gì?',
        options: [
          {
            id: 'rico-date-1-a',
            en: "Then stop today. I'll watch it with you.",
            vi: 'Thì hôm nay dừng lại đi. Em ngắm cùng anh.',
            points: 20,
            reply: [{ who: 'them', en: 'Okay. Two minutes. No, five. Five minutes, no talking.', vi: 'Được. Hai phút. À không, năm. Năm phút, không nói gì.' }],
          },
          {
            id: 'rico-date-1-b',
            en: 'Tell me about your night. Every fare.',
            vi: 'Kể em nghe về đêm qua đi. Từng cuốc một.',
            points: 15,
            reply: [{ who: 'them', en: "Every fare? Partner, you don't know what you've started.", vi: 'Từng cuốc á? Cộng sự ơi, em không biết mình vừa mở ra cái gì đâu.' }],
          },
          {
            id: 'rico-date-1-c',
            en: "Can we go? I've got a busy day.",
            vi: 'Đi được chưa anh? Hôm nay em bận lắm.',
            points: 0,
            reply: [{ who: 'them', en: "Sure. Sure. Of course. Busy day. I'll drive you.", vi: 'Ừ. Ừ. Tất nhiên. Ngày bận. Anh chở em đi.' }],
          },
        ],
      },
    },
    {
      id: 'rico-date-2',
      title: 'Hẹn hò lần hai: chạy đêm quanh cảng',
      scene: 'Gần nửa đêm, Rico tắt bộ đàm, chở bạn một vòng quanh cảng, đèn tàu lấp lánh trên mặt nước.',
      lines: [
        { who: 'them', en: "Radio's off. First time in a month. Don't tell Gus.", vi: 'Tắt bộ đàm rồi. Lần đầu tiên trong một tháng. Đừng mách Gus nhé.' },
        { who: 'them', en: "That's Quay Street. Warehouses on the left, the ferry on the right.", vi: 'Đây là phố Quay. Bên trái là dãy nhà kho, bên phải là bến phà.' },
        { who: 'you', en: "You know every street, don't you?", vi: 'Anh thuộc từng con phố, phải không?' },
        { who: 'them', en: "Every street, every corner, every pothole. That one's called Big Dave.", vi: 'Từng con phố, từng góc, từng ổ gà. Cái ổ đó tên là Dave Bự.' },
        { who: 'narr', vi: 'Xe chạy chậm dọc bến cảng. Rico tấp vào một chỗ nhìn ra vịnh rồi tắt máy.' },
        { who: 'them', en: "This is where I come when the night's too long. Nobody knows. Now you do.", vi: 'Đây là chỗ anh tới khi đêm dài quá. Không ai biết. Giờ thì em biết.' },
        { who: 'you', en: "It's beautiful. Thank you for showing me.", vi: 'Đẹp quá. Cảm ơn anh đã chỉ cho em.' },
        { who: 'them', en: "Five minutes of quiet. Then I'll tell you about the lighthouse. It's a long story.", vi: 'Năm phút yên lặng. Rồi anh kể em nghe chuyện ngọn hải đăng. Chuyện dài lắm.' },
      ],
    },
    {
      id: 'rico-date-3',
      title: 'Hẹn hò lần ba: vòng đu quay',
      scene: 'Buổi tối ở cảng, vòng đu quay sáng đèn. Fay bán vé mà không ngẩng lên nhìn.',
      lines: [
        { who: 'them', en: "Two for the wheel, Fay. No, you don't have to look up. Just the tickets.", vi: 'Hai vé đu quay, Fay. Không, chị không cần ngẩng lên. Cứ đưa vé thôi.' },
        { who: 'narr', vi: 'Hai người vào cabin. Vòng quay chầm chậm đưa cả hai lên cao.' },
        { who: 'them', en: "From up here you can see the whole firm. All three cars. Look, that's Theo.", vi: 'Từ trên này nhìn thấy cả hãng. Cả ba xe. Nhìn kìa, Theo đó.' },
        { who: 'you', en: 'Rico. Do you ever stop working?', vi: 'Rico. Có bao giờ anh thôi nghĩ chuyện làm không?' },
        { who: 'them', en: 'Sorry. Yes. Stopping. Look at the bay instead. Look at the bay.', vi: 'Xin lỗi. Có. Đang thôi đây. Nhìn vịnh đi. Nhìn vịnh đi em.' },
        { who: 'them', en: 'Auntie Rosa brought me up here once. I talked the whole way round.', vi: 'Có lần dì Rosa dẫn anh lên đây. Anh nói suốt cả vòng.' },
        { who: 'them', en: "Last ride's at quarter to ten. We've got two more goes. Let's not waste them.", vi: 'Chuyến cuối lúc mười giờ kém mười lăm. Mình còn hai lượt. Đừng phí nhé.' },
      ],
      choice: {
        after: 5,
        q: 'Cabin lên tới đỉnh. Rico im lặng nhìn bạn. Bạn nói gì?',
        options: [
          {
            id: 'rico-date-3-a',
            en: "I'm glad you talk. Don't ever stop.",
            vi: 'Em mừng là anh nói nhiều. Đừng bao giờ thôi nhé.',
            points: 20,
            reply: [{ who: 'them', en: "Somebody told me that once. Now I've heard it twice.", vi: 'Từng có người bảo anh thế. Giờ anh được nghe hai lần rồi.' }],
          },
          {
            id: 'rico-date-3-b',
            en: 'Can we go round again?',
            vi: 'Mình đi thêm vòng nữa được không anh?',
            points: 15,
            reply: [{ who: 'them', en: "Fay! One more! She can't hear me. She never looks up.", vi: 'Fay ơi! Thêm vòng nữa! Chị ấy không nghe đâu. Chẳng bao giờ ngẩng lên.' }],
          },
          {
            id: 'rico-date-3-c',
            en: "It's not that high, really.",
            vi: 'Thật ra cũng đâu có cao lắm.',
            points: 0,
            reply: [{ who: 'them', en: "Don't let Fay hear you. She hates this thing.", vi: 'Đừng để Fay nghe thấy. Chị ấy sợ cái này lắm.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'rico-proposal',
    title: 'Những chiếc ghim vàng',
    scene: 'Văn phòng cũ cạnh chòi của Gus, nửa đêm. Hai cái điện thoại, tấm bản đồ Westbay trên tường, Rico đứng trước nó.',
    lines: [
      { who: 'them', en: 'Partner, come here. Look at the map. Look at the pins.', vi: 'Cộng sự, lại đây. Nhìn tấm bản đồ đi. Nhìn mấy cái ghim.' },
      { who: 'them', en: "Blue for fares. Red for roadworks. And these gold ones, they're new.", vi: 'Xanh là cuốc khách. Đỏ là đường đang sửa. Còn mấy cái màu vàng này, mới cắm.' },
      { who: 'you', en: 'Three gold pins. The cart, the harbour, the wheel.', vi: 'Ba cái ghim vàng. Xe cà phê, bến cảng, vòng đu quay.' },
      { who: 'them', en: 'Our three dates. And one more, right here. The office. Where it all started.', vi: 'Ba buổi hẹn của mình. Và thêm một cái, ngay đây. Văn phòng. Nơi mọi chuyện bắt đầu.' },
      { who: 'narr', vi: 'Rico quỳ xuống giữa hai cái điện thoại, tay cầm một chiếc nhẫn. Đúng lúc đó điện thoại số hai reo.' },
      { who: 'them', en: 'Let it ring. Let it ring! For once. Will you marry me? Will you?', vi: 'Kệ nó reo. Kệ nó! Một lần thôi. Em lấy anh nhé? Có không em?' },
      { who: 'you', en: 'Yes. Yes! Now answer the phone, Rico.', vi: 'Có. Có chứ! Giờ thì nghe máy đi, Rico.' },
      { who: 'them', en: "Rico and partner, how can we help? Sorry, we're getting married. Where to?", vi: 'Rico và cộng sự xin nghe, giúp gì được ạ? Xin lỗi, tụi tôi sắp cưới. Đi đâu ạ?' },
    ],
  },
  vows: {
    id: 'rico-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay, nắng chiều trên mặt vịnh. Bến taxi nghỉ nửa ngày, ai cũng tới.',
    lines: [
      { who: 'narr', vi: 'Gus, Tess, Theo và Nora bế bé Maya, bà Okafor đứng hàng đầu. Sam lên bằng chuyến xe số 9, đứng cạnh Rico, không nói câu nào.' },
      { who: 'them', en: "Partner. I've got a speech. It's eleven pages. Gus took ten of them.", vi: 'Cộng sự. Anh có viết bài phát biểu. Mười một trang. Gus lấy mất mười trang rồi.' },
      { who: 'them', en: "One page, then. I'll drive you anywhere, and I'll listen as much as I talk.", vi: 'Vậy còn một trang. Anh sẽ chở em đi bất cứ đâu, và sẽ nghe nhiều như anh nói.' },
      { who: 'you', en: 'Rico, I promise to answer every time you call. Even at four.', vi: 'Rico, em hứa lần nào anh gọi em cũng bắt máy. Kể cả lúc bốn giờ sáng.' },
      { who: 'narr', vi: 'Điện thoại của Rico rung. Một tin nhắn của Sam, người đang đứng ngay cạnh: ba chữ.' },
      { who: 'them', en: "Sam says, Proud. Of. You. That's his longest letter ever.", vi: 'Sam nhắn: Tự. Hào. Lắm. Lá thư dài nhất đời nó đấy.' },
      { who: 'them', en: 'Auntie Rosa rang me twice already. Happy crying, both times.', vi: 'Dì Rosa gọi anh hai lần rồi. Khóc vì vui, cả hai lần.' },
      { who: 'them', en: "Everybody, coffee's on Tess, cake's on Gianna, and the taxi's on me!", vi: 'Mọi người ơi, cà phê Tess lo, bánh bà Gianna lo, còn taxi anh lo!' },
    ],
  },
  daily: [
    {
      id: 'rico-daily-1',
      title: 'Ba ly cà phê',
      scene: 'Sáng ở bến taxi, Rico vừa hết ca, đưa bạn một ly cà phê của Tess.',
      lines: [
        { who: 'them', en: "Morning, partner. One for you, one for me, one for Tess. I owe her.", vi: 'Chào buổi sáng, cộng sự. Một ly cho em, một ly cho anh, một ly cho Tess. Anh nợ cô ấy mà.' },
        { who: 'you', en: 'You bought Tess a coffee from her own cart?', vi: 'Anh mua cà phê cho Tess từ chính xe của cô ấy à?' },
        { who: 'them', en: 'Every morning. That was the deal. She charges me, too.', vi: 'Sáng nào cũng thế. Giao kèo mà. Cô ấy còn tính tiền anh nữa.' },
      ],
    },
    {
      id: 'rico-daily-2',
      title: 'Chỗ số ba',
      scene: 'Bến taxi. Loa nhà ga gọi tài xế ở chỗ số ba dời xe.',
      lines: [
        { who: 'them', en: "That's Mrs Okafor. Bay three. That's me. It's always me.", vi: 'Bà Okafor đấy. Chỗ số ba. Là anh. Lúc nào cũng là anh.' },
        { who: 'you', en: 'Then move the car, Rico.', vi: 'Thì dời xe đi anh.' },
        { who: 'them', en: "Moving, moving. She says I park like a pirate. Pirates don't even park.", vi: 'Dời đây, dời đây. Bà bảo anh đỗ xe như cướp biển. Cướp biển có đỗ xe bao giờ đâu.' },
      ],
    },
    {
      id: 'rico-daily-3',
      title: 'Ông khách và con ngỗng',
      scene: 'Rico ngồi trên nắp ca-pô, kể lại ca đêm qua.',
      lines: [
        { who: 'them', en: 'Last night, a man got in with a goose. A real goose, partner.', vi: 'Tối qua, có ông khách ôm theo một con ngỗng lên xe. Ngỗng thật đấy, cộng sự.' },
        { who: 'them', en: 'College Road to the ferry. The goose sat in the front. Good passenger.', vi: 'Từ đường College tới bến phà. Con ngỗng ngồi ghế trước. Khách ngoan.' },
        { who: 'them', en: 'Anyway. Same time tonight? Half nine at the office.', vi: 'Mà thôi. Tối nay giờ cũ nhé? Chín rưỡi ở văn phòng.' },
      ],
      choice: {
        after: 1,
        q: 'Rico đợi bạn hỏi tiếp. Bạn nói gì?',
        options: [
          {
            id: 'rico-daily-3-a',
            en: 'Did the goose pay?',
            vi: 'Con ngỗng có trả tiền không?',
            points: 20,
            reply: [{ who: 'them', en: "Better. It tipped. One feather. It's on the map now.", vi: 'Còn hơn thế. Nó boa. Một cái lông. Giờ cắm trên tấm bản đồ rồi.' }],
          },
          {
            id: 'rico-daily-3-b',
            en: 'You made that up.',
            vi: 'Anh bịa.',
            points: 15,
            reply: [{ who: 'them', en: 'I never make anything up. I just tell it twice.', vi: 'Anh chẳng bao giờ bịa. Anh chỉ kể hai lần thôi.' }],
          },
          {
            id: 'rico-daily-3-c',
            en: 'Can you tell me later?',
            vi: 'Để lúc khác kể được không anh?',
            points: 0,
            reply: [{ who: 'them', en: "Later. Sure. I'll save it. I'll save it for later.", vi: 'Lúc khác. Được. Anh để dành. Để dành lúc khác.' }],
          },
        ],
      },
    },
    {
      id: 'rico-daily-4',
      title: 'Ngày gọi dì Rosa',
      scene: 'Chủ nhật. Rico cầm điện thoại, chưa bấm số.',
      lines: [
        { who: 'them', en: 'Sunday. Auntie Rosa day. Want to say hello? She asks after you now.', vi: 'Chủ nhật. Ngày gọi dì Rosa. Em muốn chào dì không? Giờ dì hỏi cả em nữa.' },
        { who: 'you', en: 'Me? What do I say?', vi: 'Em á? Em nói gì bây giờ?' },
        { who: 'them', en: "You say hello. That's the whole trick. Sam still hasn't learned it.", vi: 'Cứ nói xin chào. Bí quyết chỉ có thế. Sam vẫn chưa học được.' },
      ],
    },
    {
      id: 'rico-daily-5',
      title: 'Tin nhắn ba chữ',
      scene: 'Điện thoại Rico kêu ting. Anh đọc to, như mọi khi.',
      lines: [
        { who: 'them', en: "Sam. Three words. Bus. Is. Late. That's big news, from Sam.", vi: 'Sam. Ba chữ. Xe. Bị. Trễ. Với Sam thế là tin nóng đấy.' },
        { who: 'you', en: 'Should we call him back?', vi: 'Mình gọi lại cho chú ấy không anh?' },
        { who: 'them', en: "Call Sam? He'd hate that. I'll text back. Four words. Showing off.", vi: 'Gọi cho Sam á? Nó ghét lắm. Anh nhắn lại. Bốn chữ. Cho nó biết tay.' },
      ],
    },
    {
      id: 'rico-daily-6',
      title: 'Ca đêm dài',
      scene: 'Rico ngáp dài sau mười hai tiếng lái xe.',
      lines: [
        { who: 'them', en: 'Twelve hours. Station, Lumen, hospital, station, ferry, station. My eyes are square.', vi: 'Mười hai tiếng. Nhà ga, rạp Lumen, bệnh viện, nhà ga, bến phà, nhà ga. Mắt anh vuông luôn rồi.' },
        { who: 'you', en: "Go home and sleep. I'll mind phone two.", vi: 'Về ngủ đi anh. Em trông điện thoại số hai cho.' },
        { who: 'them', en: "You'd do that? Partner. Partner! I'm going. I'm going. Thank you.", vi: 'Em làm thật à? Cộng sự. Cộng sự ơi! Anh đi đây. Đi đây. Cảm ơn em.' },
      ],
    },
    {
      id: 'rico-daily-7',
      title: 'Dave Bự',
      scene: 'Rico về muộn, mặt nhăn nhó.',
      lines: [
        { who: 'them', en: 'Big Dave got bigger. The pothole on Quay Street. He ate a tyre.', vi: 'Dave Bự to thêm rồi. Cái ổ gà trên phố Quay ấy. Nó ăn mất một cái lốp.' },
        { who: 'you', en: 'How much is a new tyre?', vi: 'Lốp mới bao nhiêu tiền hả anh?' },
        { who: 'them', en: 'Ask Tess. She knows every cent. I just know every street.', vi: 'Hỏi Tess ấy. Cô ấy thuộc từng xu. Anh chỉ thuộc từng con phố.' },
      ],
    },
    {
      id: 'rico-daily-8',
      title: 'Ghim mới',
      scene: 'Văn phòng vắng, Rico đứng trước tấm bản đồ, tay cầm một cái ghim.',
      lines: [
        { who: 'them', en: "New pin. Where should it go? Somewhere we haven't been yet.", vi: 'Ghim mới. Cắm ở đâu nhỉ? Một chỗ mình chưa từng đi.' },
        { who: 'them', en: 'Gold, of course. Gold is for us.', vi: 'Màu vàng, tất nhiên. Vàng là của hai đứa mình.' },
        { who: 'them', en: "Pin's in. That makes it a promise.", vi: 'Cắm rồi. Thế là thành lời hứa.' },
      ],
      choice: {
        after: 1,
        q: 'Bạn muốn ghim mới cắm ở đâu?',
        options: [
          {
            id: 'rico-daily-8-a',
            en: 'The lighthouse. You still owe me that long story.',
            vi: 'Ngọn hải đăng. Anh còn nợ em câu chuyện dài đó.',
            points: 20,
            reply: [{ who: 'them', en: "I do. It's very long. Bring sandwiches.", vi: 'Đúng thế. Dài lắm đấy. Mang theo bánh mì kẹp nhé.' }],
          },
          {
            id: 'rico-daily-8-b',
            en: 'Anywhere. As long as you drive.',
            vi: 'Đâu cũng được. Miễn là anh lái.',
            points: 15,
            reply: [{ who: 'them', en: "I always drive. That's not a plan, partner.", vi: 'Anh lúc nào chẳng lái. Thế đâu phải kế hoạch, cộng sự.' }],
          },
          {
            id: 'rico-daily-8-c',
            en: 'Do we need a pin for everything?',
            vi: 'Cái gì cũng phải cắm ghim à?',
            points: 0,
            reply: [{ who: 'them', en: "Yes. That's how I remember. Pins and talking.", vi: 'Có chứ. Anh nhớ bằng cách đó. Ghim và nói.' }],
          },
        ],
      },
    },
  ],
};

/** Married, the learner down in the town: Rico rings from Westbay (the radio and phone two behind him). */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'rico-phone-1',
    title: 'Điện thoại từ Westbay',
    scene: 'Bạn đang ở thị trấn thì điện thoại reo. Rico gọi từ xe, tiếng bộ đàm lẫn phía sau.',
    lines: [
      { who: 'them', en: "Partner! You picked up! Where are you? No, let me guess. Sam's bench.", vi: 'Cộng sự! Em bắt máy rồi! Em đang ở đâu? Khoan, để anh đoán. Ghế của Sam.' },
      { who: 'you', en: "Close. Emma's place. She says hello.", vi: 'Gần đúng. Quán của Emma. Chị ấy gửi lời chào.' },
      { who: 'them', en: "Tell Emma Tess's milk still talks. Hang on. Copy, Theo. Over. Sorry, where was I?", vi: 'Nói Emma là sữa của Tess vẫn biết nói. Khoan. Rõ, Theo. Hết. Xin lỗi, anh đang nói tới đâu rồi?' },
      { who: 'you', en: 'You were missing me.', vi: 'Anh đang nhớ em.' },
      { who: 'them', en: "I was. I am. Saturday I'm coming down on the nine. Don't tell Sam.", vi: 'Đúng. Vẫn đang nhớ. Thứ Bảy anh đi xe số 9 xuống. Đừng nói với Sam.' },
    ],
  },
  {
    id: 'rico-phone-2',
    title: 'Sương mù trên vịnh',
    scene: 'Buổi tối, Rico gọi xuống. Phía sau có tiếng radio Bay FM.',
    lines: [
      { who: 'them', en: "Marcus just said the fog's coming in over the bay. Is it foggy down there?", vi: 'Marcus vừa bảo sương mù đang kéo vào vịnh. Dưới đó có sương không em?' },
      { who: 'you', en: "No, it's clear. I can see stars.", vi: 'Không, trời trong. Em thấy cả sao.' },
      { who: 'them', en: 'Stars. Lucky. Up here I can see Big Dave and a bus shelter. Miss you.', vi: 'Sao cơ đấy. Sướng nhé. Trên này anh chỉ thấy Dave Bự với cái mái chờ xe buýt. Nhớ em.' },
    ],
  },
  {
    id: 'rico-phone-3',
    title: 'Ba cái máy cùng reo',
    scene: 'Đêm khuya, Rico gọi từ văn phòng, điện thoại số hai reo liên hồi.',
    lines: [
      { who: 'them', en: "Phone two's ringing, phone one's ringing, and I'm ringing you. Priorities.", vi: 'Máy hai reo, máy một reo, còn anh thì gọi cho em. Biết cái nào quan trọng mà.' },
      { who: 'you', en: 'Rico! Answer them! People need taxis!', vi: 'Rico! Nghe máy đi! Người ta cần taxi!' },
      { who: 'them', en: "They can wait one minute. You can't. Okay, you can. Bye, bye, bye!", vi: 'Họ đợi một phút được. Em thì không. Thôi, em cũng được. Chào, chào, chào nhé!' },
    ],
  },
  {
    id: 'rico-phone-4',
    title: 'Hỏi thăm Sam',
    scene: 'Rico gọi lúc trưa, đang đỗ xe ở bến.',
    lines: [
      { who: 'them', en: "Quick one. How's the town? How's Sam? Did he say anything?", vi: 'Nhanh thôi. Thị trấn sao rồi? Sam sao rồi? Nó có nói gì không?' },
      { who: 'them', en: 'Got to go. Fare at the Lumen. Love you. Love you! Over.', vi: 'Anh phải đi đây. Có cuốc ở rạp Lumen. Yêu em. Yêu em! Hết.' },
      { who: 'them', en: 'Sorry. Habit. Not over. Never over. Bye.', vi: 'Xin lỗi. Thói quen. Không hết. Chẳng bao giờ hết. Chào em.' },
    ],
    choice: {
      after: 0,
      q: 'Rico hỏi về Sam. Bạn kể gì?',
      options: [
        {
          id: 'rico-phone-4-a',
          en: 'He waved at me. Twice.',
          vi: 'Chú ấy vẫy tay chào em. Hai lần.',
          points: 20,
          reply: [{ who: 'them', en: "Twice? From Sam? That's a speech. I'm telling Auntie Rosa.", vi: 'Hai lần á? Sam á? Thế là cả bài diễn văn. Anh phải kể dì Rosa mới được.' }],
        },
        {
          id: 'rico-phone-4-b',
          en: 'He said three words, as usual.',
          vi: 'Chú ấy nói ba chữ, như mọi khi.',
          points: 15,
          reply: [{ who: 'them', en: "Three words. Good. He's well, then.", vi: 'Ba chữ. Tốt. Vậy là nó khỏe.' }],
        },
        {
          id: 'rico-phone-4-c',
          en: "I didn't see him today.",
          vi: 'Hôm nay em không gặp chú ấy.',
          points: 0,
          reply: [{ who: 'them', en: 'Then go and look. He sits on the same bench every day.', vi: 'Thì đi tìm đi. Ngày nào nó cũng ngồi đúng cái ghế đó.' }],
        },
      ],
    },
  },
];

// ───────────────────────── the drama pack ─────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-rico-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-rico-${scene}-${n}`;

// meetings set in the day's talk: the place said in the middle of his corrections

const promise1: DramaScene = {
  id: 'rico-promise-1',
  title: 'Một cái hẹn giữa hai cuốc',
  scene: 'Rico gọi vào giờ nghỉ, vừa nói vừa lái.',
  lines: [
    L('p1', 1, 'them', 'Okay, tomorrow. Tomorrow, after my shift, we eat. Somewhere good.', 'Rồi, mai nhé. Mai, hết ca, mình đi ăn. Chỗ nào ngon ngon.'),
    L('p1', 2, 'them', "Not Hal's. I love Hal, but the fish smell gets in the car.", 'Không phải chỗ Hal. Anh quý Hal, nhưng mùi cá ám vào xe.'),
    L('p1', 3, 'them', "Gianna's. Gianna's at half nine. She'll save us the window table.", 'Quán bà Gianna. Chín rưỡi ở quán bà Gianna. Bà sẽ giữ bàn cạnh cửa sổ.'),
    L('p1', 4, 'them', "Or Mei's dumplings? No. Gianna's. Final answer. Final, final.", 'Hay há cảo của bà Mei? Thôi. Quán bà Gianna. Chốt. Chốt hẳn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Rico ở đâu',
          line: id('p1', 3),
          answer: 'gianna',
          options: [
            { value: 'gianna', label: 'Quán bà Gianna' },
            { value: 'hal', label: 'Sạp cá của Hal' },
            { value: 'mei', label: 'Sạp há cảo của bà Mei' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'rico-promise-2',
  title: 'Hẹn ở chợ đêm',
  scene: 'Sáng, Rico đứng ở bến taxi, kể một lèo.',
  lines: [
    L('p2', 1, 'them', "Theo's got the ferry tonight, Tess has car two, so I'm free at ten.", 'Tối nay Theo trực phà, Tess lái xe số hai, nên mười giờ anh rảnh.'),
    L('p2', 2, 'them', "Meet me by the lantern stalls. Sol's, at the night market. Not the wheel.", 'Gặp anh ở mấy sạp lồng đèn nhé. Sạp của Sol, ở chợ đêm. Không phải vòng đu quay.'),
    L('p2', 3, 'them', "Fay shuts the wheel at quarter to ten anyway. She'd be gone.", 'Đằng nào Fay cũng đóng vòng đu quay lúc mười giờ kém mười lăm. Chị ấy về rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Tối nay gặp Rico ở đâu',
          line: id('p2', 2),
          answer: 'sol',
          options: [
            { value: 'sol', label: 'Sạp lồng đèn của Sol' },
            { value: 'fay', label: 'Vòng đu quay' },
            { value: 'mei', label: 'Sạp há cảo của bà Mei' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'rico-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Rico đã đứng đó, chìa khóa xe xoay xoay trên ngón tay.',
  lines: [
    L('k1', 1, 'them', "You're here! Right place, right time. I told Theo you would be.", 'Em tới rồi! Đúng chỗ, đúng giờ. Anh đã bảo Theo là em sẽ tới mà.'),
    L('k1', 2, 'them', 'I switched the radio off for this. Fully off. Not even the firm channel.', 'Anh tắt bộ đàm để tới đây. Tắt hẳn. Kênh của hãng cũng tắt.'),
    L('k1', 3, 'them', "So. Tell me everything. Then I'll tell you everything. Twice.", 'Rồi. Kể anh nghe hết đi. Rồi anh kể em nghe hết. Hai lần.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Rico đã làm gì để tới đây?', options: [{ id: 'radio', vi: 'Tắt hẳn bộ đàm' }, { id: 'swap', vi: 'Nhờ Theo chạy thay' }, { id: 'fare', vi: 'Bỏ một cuốc khách' }], answer: 'radio', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'rico-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Rico vẫy tay từ xa, tay kia cầm hai ly cà phê.',
  lines: [
    L('k2', 1, 'them', 'There she is! Right on time. Tess made these. Extra hot, she said.', 'Em đây rồi! Đúng giờ luôn. Tess pha đấy. Cô ấy bảo nóng hơn mọi khi.'),
    L('k2', 2, 'them', 'I nearly took a fare to the hospital. Then I thought, no. Not tonight.', 'Suýt nữa anh nhận một cuốc ra bệnh viện. Rồi anh nghĩ, thôi. Tối nay thì không.'),
    L('k2', 3, 'them', "Tonight the meter's off and the partner's on.", 'Tối nay tắt đồng hồ tính tiền, bật chế độ cộng sự.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Rico suýt nhận cuốc đi đâu?', options: [{ id: 'hospital', vi: 'Ra bệnh viện' }, { id: 'station', vi: 'Ra nhà ga' }, { id: 'ferry', vi: 'Ra bến phà' }], answer: 'hospital', hit: 'kept-q' },
  ],
};

// quarrels: Rico's torrent and the car radio (or phone two) at once; the one thing he is hurt about said once

const quarrelMissed: DramaScene = {
  id: 'rico-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau, Rico ngồi trong xe ở bến, bộ đàm kêu liên tục. Theo gọi từ xe số ba.',
  third: 'theo',
  lines: [
    L('qm', 1, 'them', "Morning. Sit. Radio's busy, I'm busy, everybody's busy, so let's talk.", 'Chào buổi sáng. Ngồi đi. Bộ đàm bận, anh bận, ai cũng bận, nên nói chuyện luôn đi.'),
    L('qm', 2, 'them', 'Station Road was shut again, so I went round by College Road. Fine.', 'Đường Nhà Ga lại bị chặn, nên anh vòng qua đường College. Cũng được.'),
    L('qm', 3, 'them', 'I sat there forty minutes with the meter off, and you never came.', 'Anh ngồi đó bốn mươi phút, tắt đồng hồ, mà em không tới.'),
    L('qm', 4, 'them', 'Then a man wanted the ferry, then Gus wanted a chat, then the rain.', 'Rồi có ông khách muốn ra bến phà, rồi Gus muốn tán gẫu, rồi trời mưa.'),
    L('qm', 5, 'third', 'Car three. Station. Two bags. Over.', 'Xe ba. Nhà ga. Hai túi. Hết.'),
    L('qm', 6, 'them', 'So. Go on. Your turn. You talk, for once.', 'Rồi. Nói đi. Tới lượt em. Một lần em nói đi.'),
    L('qm', 7, 'you', "I didn't come. You waited for nothing. I'm sorry, Rico.", 'Em không tới. Anh đợi uổng công. Em xin lỗi, Rico.'),
    L('qm', 8, 'you', 'Was College Road very slow?', 'Đường College có tắc lắm không anh?'),
    L('qm', 9, 'you', 'You talk so much, I thought you said next week.', 'Anh nói nhiều quá, em tưởng anh nói tuần sau.'),
    L('qm', 10, 'them', "Okay. Okay. Thank you. That's all I wanted. That's all.", 'Được. Được rồi. Cảm ơn em. Anh chỉ cần thế. Chỉ thế thôi.'),
    L('qm', 11, 'them', "College Road? Partner, forget College Road. You weren't there.", 'Đường College á? Cộng sự ơi, quên đường College đi. Em không có ở đó.'),
    L('qm', 12, 'them', 'Next week? I said tomorrow. I said it three times.', 'Tuần sau á? Anh nói ngày mai. Anh nói ba lần.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico nói với bạn', lines: [id('qm', 2), id('qm', 3), id('qm', 4)], key: id('qm', 3) },
        { label: 'Bộ đàm: Theo ở xe số ba', lines: [id('qm', 5)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 6)],
      options: [
        { label: 'Nhận là mình không tới, xin lỗi', say: id('qm', 7), reply: [id('qm', 10)], right: true },
        { label: 'Hỏi đường College có tắc không', say: id('qm', 8), reply: [id('qm', 11)], right: false },
        { label: 'Bảo anh nói nhiều quá nên tưởng là tuần sau', say: id('qm', 9), reply: [id('qm', 12)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'rico-cold-missed',
  title: 'Rico im lặng',
  scene: 'Hôm sau. Rico đứng tựa xe ở bến, nói ít tới lạ.',
  lines: [
    L('cm', 1, 'them', "Morning, partner. Coffee's there.", 'Chào cộng sự. Cà phê đây.'),
    L('cm', 2, 'them', 'Got a fare at ten.', 'Mười giờ anh có cuốc.'),
    L('cm', 3, 'them', "I waited forty minutes. That's all.", 'Anh đợi bốn mươi phút. Thế thôi.'),
    L('cm', 4, 'them', 'Right. Off I go.', 'Rồi. Anh đi đây.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'rico-apology-missed',
  title: 'Xin lỗi Rico',
  scene: 'Tối, văn phòng cạnh chòi Gus. Rico ngồi canh điện thoại số hai.',
  lines: [
    L('am', 1, 'them', 'Sorry, is it? Sorry for what, partner? Say it.', 'Xin lỗi hả? Xin lỗi vì cái gì, cộng sự? Nói đi.'),
    L('am', 2, 'them', 'Because I sat there on my own with the meter off.', 'Vì anh ngồi đó một mình, tắt đồng hồ.'),
    L('am', 3, 'them', 'Done. Forgiven. Now listen, Theo found a cat in car three last night.', 'Xong. Tha rồi. Giờ nghe này, tối qua Theo tìm thấy một con mèo trong xe ba.'),
    L('am', 4, 'them', "Near enough. You'll get it next time. Come here.", 'Cũng gần đúng. Lần sau em sẽ nói đúng. Lại đây.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'meter off', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'rico-quarrel-gift',
  title: 'Rico có vẻ ghen',
  scene: 'Văn phòng điều xe, buổi tối. Rico vừa nói vừa nghe máy hai; bà Okafor gọi từ ô bán vé.',
  third: 'okafor',
  lines: [
    L('qg', 1, 'them', "Busy night. The Lumen's out at nine, the ferry's late, and Sam texted.", 'Tối nay đông. Rạp Lumen tan lúc chín giờ, phà trễ, rồi Sam nhắn tin.'),
    L('qg', 2, 'them', 'Three words. Gift. Someone. Nice. So I heard it from Sam, not you.', 'Ba chữ. Quà. Ai đó. Đẹp. Vậy là anh nghe chuyện từ Sam, không phải từ em.'),
    L('qg', 3, 'them', "Anyway, Mrs Okafor's on phone two. She wants bay three cleared again.", 'Mà thôi, bà Okafor đang gọi máy hai. Bà muốn dọn chỗ số ba nữa.'),
    L('qg', 4, 'them', "Bay three. Always bay three. Even when I'm in bay four.", 'Chỗ số ba. Lúc nào cũng chỗ số ba. Kể cả khi anh đỗ ở chỗ số bốn.'),
    L('qg', 5, 'third', "Rico? Bay three. There's a taxi in it. Move it, please.", 'Rico hả? Chỗ số ba. Có một chiếc taxi đỗ ở đó. Dời đi giùm.'),
    L('qg', 6, 'third', "I'll ring again in five minutes. I always do.", 'Năm phút nữa tôi gọi lại. Lần nào tôi cũng gọi.'),
    L('qg', 7, 'them', 'Well? Nothing? You can talk, partner. Everybody else does.', 'Sao? Không nói gì à? Em nói được mà, cộng sự. Ai cũng nói.'),
    L('qg', 8, 'you', "You should have heard it from me first. I'm sorry.", 'Lẽ ra anh phải nghe chuyện đó từ em trước. Em xin lỗi.'),
    L('qg', 9, 'you', 'Do you want me to move the car in bay three?', 'Anh muốn em dời cái xe ở chỗ số ba à?'),
    L('qg', 10, 'you', 'Is this about the trip up on the nine?', 'Có phải chuyện em đi xe số 9 lên đây không?'),
    L('qg', 11, 'them', "Yes. From you. Not from Sam's text. Thank you.", 'Đúng. Từ em. Không phải từ tin nhắn của Sam. Cảm ơn em.'),
    L('qg', 12, 'them', "Bay three? Forget bay three! I'm talking about Sam's text.", 'Chỗ số ba á? Quên chỗ số ba đi! Anh đang nói chuyện tin nhắn của Sam.'),
    L('qg', 13, 'them', 'The bus? No. The gift. Sam said gift.', 'Xe buýt á? Không. Món quà. Sam nói là quà.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico nói với bạn', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4)], key: id('qg', 2) },
        { label: 'Máy hai: bà Okafor', lines: [id('qg', 5), id('qg', 6)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 7)],
      options: [
        { label: 'Nhận lẽ ra anh phải nghe từ mình trước', say: id('qg', 8), reply: [id('qg', 11)], right: true },
        { label: 'Hỏi có cần dời xe ở chỗ số ba không', say: id('qg', 9), reply: [id('qg', 12)], right: false },
        { label: 'Hỏi có phải chuyện đi xe số 9 lên đây', say: id('qg', 10), reply: [id('qg', 13)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'rico-cold-gift',
  title: 'Rico im lặng',
  scene: 'Hôm sau. Rico ngồi trong xe, kính hạ một nửa.',
  lines: [
    L('cg', 1, 'them', 'Hi. Busy day today.', 'Chào. Hôm nay bận.'),
    L('cg', 2, 'them', "Sam's well. He texted.", 'Sam khỏe. Nó nhắn tin.'),
    L('cg', 3, 'them', "I'd rather hear things from you.", 'Anh muốn nghe chuyện từ em hơn.'),
    L('cg', 4, 'them', 'Fare. Got to go.', 'Có cuốc. Anh phải đi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'rico-apology-gift',
  title: 'Xin lỗi Rico',
  scene: 'Tối, Rico đậu xe bên phố biển, đợi bạn.',
  lines: [
    L('ag', 1, 'them', 'Go on, partner. Sorry for which bit?', 'Nói đi, cộng sự. Xin lỗi vì đoạn nào?'),
    L('ag', 2, 'them', "For letting me find out from Sam's text.", 'Vì để anh biết chuyện qua tin nhắn của Sam.'),
    L('ag', 3, 'them', "That's it. That's exactly it. Right, forgiven, and guess who got in my car today?", 'Đúng rồi. Chính xác là thế. Rồi, tha rồi, đoán xem hôm nay ai lên xe anh?'),
    L('ag', 4, 'them', 'Something like that. Close enough for me.', 'Đại loại thế. Với anh vậy là đủ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: "Sam's text", hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'rico-quarrel-outing',
  title: 'Rico có vẻ ghen',
  scene: 'Tối ở bến taxi. Rico vừa nói vừa nghe bộ đàm; Tess gọi từ xe số hai.',
  third: 'tess',
  lines: [
    L('qo', 1, 'them', 'Evening rush. Six for the Lumen, two for the ferry, one goose.', 'Giờ cao điểm tối. Sáu người đi rạp Lumen, hai người ra phà, một con ngỗng.'),
    L('qo', 2, 'them', 'You came up on the nine today, with someone, and walked right past my rank.', 'Hôm nay em đi xe số 9 lên, đi với ai đó, rồi đi ngang bến taxi của anh luôn.'),
    L('qo', 3, 'them', 'Not a wave. I was in bay four. Mrs Okafor saw. Everybody saw.', 'Không một cái vẫy tay. Anh đỗ ở chỗ số bốn. Bà Okafor thấy. Ai cũng thấy.'),
    L('qo', 4, 'them', "Anyway, the Lumen lot want two cars, so that's Tess and me.", 'Mà thôi, đám khách rạp Lumen cần hai xe, vậy là Tess với anh.'),
    L('qo', 5, 'third', 'Car two. Lumen. Four people, one umbrella. Copy?', 'Xe hai. Rạp Lumen. Bốn người, một cái ô. Rõ chưa?'),
    L('qo', 6, 'third', "Rico, you're shouting again. Over.", 'Rico, anh lại hét rồi đấy. Hết.'),
    L('qo', 7, 'them', "So? What was so good that you couldn't wave?", 'Sao? Có gì hay đến mức em không vẫy tay nổi?'),
    L('qo', 8, 'you', "I walked right past you. Next time, you're my first stop.", 'Em đi ngang qua anh. Lần sau, anh là trạm đầu tiên của em.'),
    L('qo', 9, 'you', 'Does Tess need help with the Lumen people?', 'Tess có cần giúp với đám khách rạp Lumen không anh?'),
    L('qo', 10, 'you', 'Is this about the present?', 'Có phải chuyện món quà không?'),
    L('qo', 11, 'them', "First stop. I'll hold you to that. Bay four, every time.", 'Trạm đầu tiên. Anh nhớ đấy. Chỗ số bốn, lần nào cũng thế.'),
    L('qo', 12, 'them', "Tess? Tess is fine. Tess waved. You didn't.", 'Tess á? Tess ổn. Tess còn vẫy tay. Em thì không.'),
    L('qo', 13, 'them', "What present? I'm talking about the rank. My rank.", 'Quà gì? Anh đang nói chuyện bến taxi. Bến của anh.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico nói với bạn', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4)], key: id('qo', 2) },
        { label: 'Bộ đàm: Tess ở xe số hai', lines: [id('qo', 5), id('qo', 6)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 7)],
      options: [
        { label: 'Nhận là đã đi ngang anh, hứa lần sau ghé anh trước', say: id('qo', 8), reply: [id('qo', 11)], right: true },
        { label: 'Hỏi Tess có cần giúp không', say: id('qo', 9), reply: [id('qo', 12)], right: false },
        { label: 'Hỏi có phải chuyện món quà', say: id('qo', 10), reply: [id('qo', 13)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'rico-cold-outing',
  title: 'Rico im lặng',
  scene: 'Hôm sau. Rico đứng ở chỗ số bốn, nhìn xe số 9 vào bến.',
  lines: [
    L('co', 1, 'them', "Hello. The nine's in.", 'Chào. Xe số 9 vào rồi.'),
    L('co', 2, 'them', "I'm in bay four. As always.", 'Anh ở chỗ số bốn. Như mọi khi.'),
    L('co', 3, 'them', 'Easy to see, if you look.', 'Dễ thấy lắm, nếu chịu nhìn.'),
    L('co', 4, 'them', 'Right. Next fare.', 'Rồi. Cuốc tiếp.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'rico-apology-outing',
  title: 'Xin lỗi Rico',
  scene: 'Tối, Rico đợi bạn ở bến, máy xe vẫn nổ.',
  lines: [
    L('ao', 1, 'them', 'Sorry? Okay. Sorry for what, exactly? Say it, partner.', 'Xin lỗi à? Được. Xin lỗi chính xác vì cái gì? Nói đi, cộng sự.'),
    L('ao', 2, 'them', 'For walking past my rank like I was a lamp post.', 'Vì đi ngang bến của anh như anh là cái cột đèn.'),
    L('ao', 3, 'them', "There it is. Forgiven. Get in, I'll show you the new shortcut by the market.", 'Đấy. Tha rồi. Lên xe, anh chỉ em đường tắt mới gần chợ.'),
    L('ao', 4, 'them', 'More or less. Fine. Get in.', 'Cũng tạm. Được. Lên xe đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'past my rank', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'rico-quarrel-neglect',
  title: 'Rico có chuyện muốn nói',
  scene: 'Văn phòng điều xe, nửa đêm. Rico vừa trực máy vừa nói; Theo gọi từ xe số ba.',
  third: 'theo',
  lines: [
    L('qn', 1, 'them', 'Quiet night. Two to the hospital, one to the station, one lost dog.', 'Đêm yên. Hai cuốc ra bệnh viện, một ra nhà ga, một con chó lạc.'),
    L('qn', 2, 'them', 'Phone two rang forty times tonight. My own phone, not once in four days.', 'Tối nay máy hai reo bốn mươi lần. Máy của anh thì bốn ngày chẳng reo lần nào.'),
    L('qn', 3, 'them', "The dog's fine. Theo found its owner on East Road.", 'Con chó ổn rồi. Theo tìm được chủ nó ở đường East.'),
    L('qn', 4, 'third', "Car three. Dog's home. Over.", 'Xe ba. Chó về nhà rồi. Hết.'),
    L('qn', 5, 'them', "So. How's the town? Busy, I expect. Very busy.", 'Rồi. Thị trấn sao? Chắc là bận. Bận lắm.'),
    L('qn', 6, 'you', "I haven't rung you in four days. That's not fair on you.", 'Bốn ngày rồi em không gọi cho anh. Vậy là không công bằng với anh.'),
    L('qn', 7, 'you', "Did the dog's owner give Theo a tip?", 'Chủ con chó có boa cho Theo không anh?'),
    L('qn', 8, 'you', 'The town keeps me busy. You know how it is.', 'Thị trấn bận lắm. Anh biết mà.'),
    L('qn', 9, 'them', "Thank you. Ring me tomorrow. Just to say hello. That's the whole trick.", 'Cảm ơn em. Mai gọi anh đi. Chỉ để chào thôi. Bí quyết chỉ có thế.'),
    L('qn', 10, 'them', "The dog? Partner. I'm not talking about the dog.", 'Con chó á? Cộng sự ơi. Anh không nói chuyện con chó.'),
    L('qn', 11, 'them', "Busy. Sure. Phone two's busy too, and it still rings.", 'Bận. Ừ. Máy hai cũng bận, mà nó vẫn reo.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico nói với bạn', lines: [id('qn', 1), id('qn', 2), id('qn', 3)], key: id('qn', 2) },
        { label: 'Bộ đàm: Theo ở xe số ba', lines: [id('qn', 4)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là bốn ngày rồi không gọi cho anh', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Hỏi chủ con chó có boa cho Theo không', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Bảo thị trấn bận lắm', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'rico-cold-neglect',
  title: 'Rico im lặng',
  scene: 'Hôm sau. Rico ngồi trong xe ở bến, cái điện thoại úp trên đùi.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hi, partner.', 'Ồ. Chào cộng sự.'),
    L('cn', 2, 'them', "Battery's full. Signal's fine.", 'Pin đầy. Sóng tốt.'),
    L('cn', 3, 'them', "It still doesn't ring, though.", 'Có điều nó vẫn không reo.'),
    L('cn', 4, 'them', 'Fare. See you.', 'Có cuốc. Gặp sau.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'rico-apology-neglect',
  title: 'Xin lỗi Rico',
  scene: 'Tối, bạn gọi lên Westbay. Rico bắt máy ngay hồi chuông đầu.',
  lines: [
    L('an', 1, 'them', 'You rang! Okay. Sorry for what, though? Tell me.', 'Em gọi rồi! Được. Nhưng xin lỗi vì cái gì? Nói anh nghe.'),
    L('an', 2, 'them', 'For four days of a phone that never rang.', 'Vì bốn ngày cái điện thoại không reo lần nào.'),
    L('an', 3, 'them', 'Exactly. Forgiven. Now, four days of news. Day one, Big Dave got bigger.', 'Chính xác. Tha rồi. Giờ thì tin của bốn ngày. Ngày thứ nhất, Dave Bự to thêm.'),
    L('an', 4, 'them', 'Close enough. Ring tomorrow too.', 'Gần đúng. Mai cũng gọi nhé.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'four days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// a cool day (Rico saying little is the alarming thing), the birthday

const cool1: DramaScene = {
  id: 'rico-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Rico nói ngắn, chuyện lạ với anh.',
  lines: [
    L('c1', 1, 'them', "Hi. I'm on the radio all day today.", 'Chào. Hôm nay anh trực bộ đàm cả ngày.'),
    L('c1', 2, 'them', "Tess is off, so it's just Theo and me.", 'Tess nghỉ, nên chỉ có Theo với anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 2), q: 'Hôm nay ai nghỉ?', options: [{ id: 'tess', vi: 'Tess' }, { id: 'theo', vi: 'Theo' }, { id: 'gus', vi: 'Gus' }], answer: 'tess', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'rico-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Rico hạ kính xe, không tắt máy.',
  lines: [
    L('c2', 1, 'them', "Can't stop. Station Avenue's got roadworks again.", 'Không dừng được. Station Avenue lại đang sửa đường.'),
    L('c2', 2, 'them', "I'll ring you. Maybe. Later on.", 'Anh sẽ gọi. Có lẽ. Để sau.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Đường nào đang sửa?', options: [{ id: 'avenue', vi: 'Station Avenue' }, { id: 'road', vi: 'Station Road' }, { id: 'quay', vi: 'Quay Street' }], answer: 'avenue', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'rico-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Rico lật cuốn lịch dán sau tấm bản đồ ở văn phòng.',
  lines: [
    L('bt', 1, 'them', "Auntie Rosa rang. She's planning my birthday already. Months early.", 'Dì Rosa gọi. Dì đã lên kế hoạch sinh nhật anh rồi. Sớm cả mấy tháng.'),
    L('bt', 2, 'them', "It's the sixteenth of August. Sixteenth. Not the sixth, Sam always says the sixth.", 'Là ngày mười sáu tháng Tám. Mười sáu. Không phải mùng sáu, Sam lúc nào cũng nói mùng sáu.'),
    L('bt', 3, 'them', "No party. Okay, a small party. Okay, Gianna's doing a party.", 'Không tiệc tùng. Thôi, tiệc nhỏ. Thôi được, bà Gianna làm tiệc.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Rico',
          line: id('bt', 2),
          answer: '08-16',
          options: [
            { value: '08-16', label: '16 tháng 8' },
            { value: '08-06', label: '6 tháng 8' },
            { value: '04-16', label: '16 tháng 4' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'rico-birthday-day',
  title: 'Sinh nhật Rico',
  scene: 'Ngày mười sáu tháng Tám. Bạn tới bến taxi với một gói quà.',
  lines: [
    L('bd', 1, 'them', 'You remembered! The sixteenth! Not the sixth! Sam owes me a dollar.', 'Em nhớ! Mười sáu! Không phải mùng sáu! Sam nợ anh một đô.'),
    L('bd', 2, 'them', "What's this? A new map for the wall? Partner, that's perfect.", 'Gì đây? Tấm bản đồ mới treo tường à? Cộng sự ơi, hoàn hảo luôn.'),
    L('bd', 3, 'them', "Gianna's at half nine. Everybody's coming. Even Fay, if we stay on the ground.", 'Chín rưỡi ở quán bà Gianna. Ai cũng tới. Cả Fay nữa, miễn là mình ở dưới đất.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 3), q: 'Tiệc ở quán bà Gianna lúc mấy giờ?', options: [{ id: 'half9', vi: '9 giờ 30' }, { id: 'half8', vi: '8 giờ 30' }, { id: 'nine', vi: '9 giờ' }], answer: 'half9', hit: 'birthday-q' },
  ],
};

// separation, mediation (Gus), a filing's three days

const separation: DramaScene = {
  id: 'rico-separation',
  title: 'Rico muốn nói chuyện nghiêm túc',
  scene: 'Đêm, văn phòng tắt bớt đèn. Rico ngồi đối diện bạn, bộ đàm tắt.',
  lines: [
    L('sp', 1, 'them', "I've been quiet all week. You noticed. Everybody noticed.", 'Cả tuần nay anh ít nói. Em để ý rồi. Ai cũng để ý.'),
    L('sp', 2, 'them', "I won't come down on Saturdays for a while. I'll take the night shifts.", 'Một thời gian thứ Bảy anh sẽ không xuống. Anh nhận ca đêm.'),
    L('sp', 3, 'them', "It's not the end. I just can't keep talking to a phone that doesn't answer.", 'Không phải là hết. Chỉ là anh không thể cứ nói chuyện với cái điện thoại không ai bắt máy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Rico sẽ làm gì?', options: [{ id: 'nights', vi: 'Thôi xuống thị trấn thứ Bảy, nhận ca đêm' }, { id: 'office', vi: 'Ngủ lại ở văn phòng' }, { id: 'rosa', vi: 'Về ở với dì Rosa' }], answer: 'nights', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'rico-mediation',
  title: 'Gus ngồi ở giữa',
  scene: 'Chòi của Gus trên đường Pier. Cái ấm hỏng, ba cái ghế, Rico ngồi phía bên kia.',
  third: 'gus',
  lines: [
    L('md', 1, 'third', "Gus here. Sit down, both of you. Kettle's broken, so no tea.", 'Gus đây. Ngồi xuống, cả hai. Ấm hỏng rồi, nên không có trà.'),
    L('md', 2, 'third', 'Twenty years of notes on the fridge, me and the wife. Short ones.', 'Hai mươi năm viết giấy dán tủ lạnh, tôi với bà nhà. Toàn tờ ngắn.'),
    L('md', 3, 'third', "He talks too much, mate. Always has. It's how he says he cares.", 'Cậu ta nói nhiều quá, bạn ạ. Từ xưa đã thế. Đó là cách cậu ta nói là mình quan tâm.'),
    L('md', 4, 'them', 'I just want to be the first one you ring. Not the last.', 'Anh chỉ muốn là người đầu tiên em gọi. Không phải người cuối cùng.'),
    L('md', 5, 'them', 'Not every day. Just first. Is that a lot?', 'Không phải ngày nào. Chỉ cần là đầu tiên. Vậy có nhiều quá không?'),
    L('md', 6, 'third', 'There. Write that on the fridge.', 'Đấy. Viết cái đó lên tủ lạnh đi.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Gus', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 2) },
        { label: 'Rico', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Rico cần điều gì?', options: [{ id: 'first', vi: 'Là người đầu tiên bạn gọi' }, { id: 'saturday', vi: 'Bạn lên Westbay mỗi thứ Bảy' }, { id: 'phone', vi: 'Bạn trực máy hai giúp anh' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `rico-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Rico vẫn ở bến taxi như thường.',
  ["I parked in bay three this morning. On purpose. Mrs Okafor didn't even shout.", 'Sáng nay anh cố tình đỗ chỗ số ba. Bà Okafor còn chẳng thèm la.'],
  ['So. Where do we go from here, partner?', 'Rồi. Giờ mình đi đâu đây, cộng sự?'],
  ["Let's take the papers back. I want us back.", 'Mình rút đơn lại đi. Em muốn mình quay lại.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này tốt hơn cho cả hai.'],
  ["Okay. Okay! Slowly, though. I'll try to talk slowly too.", 'Được. Được! Nhưng từ từ thôi. Anh cũng sẽ cố nói chậm lại.'],
  ["Maybe. You might be right. I hope you're right.", 'Có lẽ. Em có thể đúng. Mong là em đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Rico đứng trước tấm bản đồ ở văn phòng.',
  ["I haven't taken the gold pins out. I keep meaning to.", 'Anh vẫn chưa gỡ mấy cái ghim vàng. Cứ định gỡ mãi.'],
  ['Should I? Take them out?', 'Anh có nên gỡ không? Gỡ ra nhé?'],
  ['Leave them in. I want to try again.', 'Cứ để đó. Em muốn thử lại.'],
  ["Take them out. It's over, Rico.", 'Gỡ ra đi. Hết rồi, Rico.'],
  ['Leaving them. Not touching them. Not even dusting them.', 'Để nguyên. Không động vào. Lau bụi cũng không.'],
  ["Okay. I'll do it tonight. Not now. Tonight.", 'Được. Tối nay anh gỡ. Không phải bây giờ. Tối nay.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Rico ngồi trong xe, máy tắt.',
  ["Tomorrow it's signed. Mrs Penrose said ten o'clock. I wrote it down twice.", 'Mai là ký xong. Bà Penrose bảo mười giờ. Anh ghi lại hai lần.'],
  ['Anything you want to say? You can say it once. Once is enough.', 'Em có gì muốn nói không? Nói một lần thôi. Một lần là đủ.'],
  ["Don't let it be signed. Stay, Rico. Please.", 'Đừng để giấy tờ có hiệu lực. Ở lại đi, Rico. Làm ơn.'],
  ['Let it be signed. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ['Once is enough. I heard it. I heard it the first time.', 'Một lần là đủ. Anh nghe rồi. Nghe ngay từ lần đầu.'],
  ['We did. Look after yourself, partner.', 'Ừ, mình đã cố. Giữ gìn sức khỏe nhé, cộng sự.'],
);

const parting: DramaScene = {
  id: 'rico-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Rico ngồi lần cuối trên nắp ca-pô xe, ở bến taxi.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, you ring this number, and a car comes. Any time.', 'Dù thế nào, em cứ gọi số này là có xe tới. Bất cứ lúc nào.'),
    L('pt', 2, 'them', "I mean it. First ride's always free. The second one, Tess decides.", 'Anh nói thật. Cuốc đầu luôn miễn phí. Cuốc thứ hai thì Tess quyết.'),
    L('pt', 3, 'you', 'Thank you, Rico. For every street.', 'Cảm ơn anh, Rico. Vì từng con phố.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Rico hứa điều gì?', options: [{ id: 'free', vi: 'Cuốc xe đầu luôn miễn phí' }, { id: 'tess', vi: 'Tess sẽ trả tiền xe' }, { id: 'map', vi: 'Giữ tấm bản đồ cho bạn' }], answer: 'free', hit: 'parting-q' },
  ],
};

// as an ex

const reconcile: DramaScene = {
  id: 'rico-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối muộn. Rico tấp xe vào cạnh bạn ở phố biển.',
  lines: [
    L('rc', 1, 'them', "Get in. No meter. I'm going the long way round the harbour.", 'Lên xe. Không tính tiền. Anh đi đường vòng quanh cảng.'),
    L('rc', 2, 'them', "There's a spot by the water where I switch the engine off. You know it.", 'Có một chỗ sát mặt nước anh hay tắt máy. Em biết chỗ đó mà.'),
    L('rc', 3, 'them', 'Nobody else knows it. Still. Just so you know.', 'Vẫn không ai khác biết. Nói để em biết vậy thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Rico đang nhắc lại chuyện gì?', options: [{ id: 'drive', vi: 'Buổi chạy đêm quanh cảng hồi hẹn hò' }, { id: 'wheel', vi: 'Lần đi vòng đu quay' }, { id: 'coffee', vi: 'Ly cà phê lúc rạng sáng' }], answer: 'drive', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'rico',
  mediator: 'gus',
  birthdayDate: '08-16',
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
      you: [L('ex', 1, 'them', "Oh. Hi. Need a cab? I'll call you one.", 'Ồ. Chào. Cần taxi không? Anh gọi xe khác cho.'), L('ex', 2, 'them', "Bay three's free. Take that one.", 'Chỗ số ba trống. Đi xe đó đi.')],
      them: [L('ex', 3, 'them', 'Hello, partner. Sorry. Old habit. Hello.', 'Chào cộng sự. Xin lỗi. Thói quen cũ. Chào em.'), L('ex', 4, 'them', "You look well. I hope the town's being kind.", 'Trông em khỏe. Mong là thị trấn đối tốt với em.')],
      kind: [L('ex', 5, 'them', "Partner! Get in, get in. First ride's still free.", 'Cộng sự! Lên xe, lên xe. Cuốc đầu vẫn miễn phí.'), L('ex', 6, 'them', 'I kept a gold pin on the map. Just the one.', 'Anh vẫn giữ một cái ghim vàng trên bản đồ. Chỉ một cái thôi.')],
    },
    reconcile,
  },
};
