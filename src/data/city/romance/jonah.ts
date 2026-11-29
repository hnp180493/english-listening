// jonah · Jonah, the busker outside Gianna's on the market square (docs/city.md §3, §6, §10, §11, §23): courted by a
// woman, married life lived in two places (docs/marriage-plan.md §7), and his drama pack.
//
// Canon he stands on: Gianna pays him in pasta and hears every try of his half song through her kitchen window (eight
// years); he plays the night market late; he and Mia had a band (twelve gigs, nine in Mia's garage, split eight years
// ago); song forty-two, which Mia sings at Bo's, was their first; he keeps Thursdays free and listens at the back of
// Bo's; the song he never finishes is about that band and Mia has not heard it. It stays unfinished and unheard here:
// at the wedding he sings a DIFFERENT song, finished, for the learner. Mia comes up on the no. 9 and is only narrated.
//
// His way when hurt, and the listening it tests: he never says it straight. He says it half sung, as a line of a song,
// in pictures (a lantern going out, small change in a hat, a chord he cannot change), or leaves the sentence hanging.
// A half-listening ear answers the lyric (praises the line, asks about the tune); the right answer is what the lyric
// means. His cold days hide the reason in one picture line; his apologies want the words of that picture back.
//
// Everybody here: a browser voice, no clips. The third people (Gianna) are Westbay's. No town resident speaks.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'jonah',
  courtedBy: 'female',
  confess: {
    id: 'jonah-confess',
    title: 'Một bài chưa ai hát',
    scene: 'Chiều muộn trước quán của Gianna. Jonah ngồi trên bậc thềm ôm đàn, bạn giấu bó hoa sau lưng.',
    lines: [
      { who: 'them', en: "Any requests? You've got a look. Like a song nobody's played yet.", vi: 'Muốn nghe bài gì không? Trông bạn như một bài hát chưa ai hát.' },
      { who: 'you', en: 'No song tonight, Jonah. I came to tell you something.', vi: 'Tối nay không nghe hát đâu, Jonah. Tôi đến để nói với bạn một chuyện.' },
      { who: 'narr', vi: 'Bạn đưa bó hoa ra. Jonah dừng tay giữa một hợp âm.' },
      { who: 'you', en: 'I like you. More than a friend. I have for a while.', vi: 'Tôi thích bạn. Hơn cả bạn bè. Từ lâu rồi.' },
      { who: 'them', en: "I've written a hundred songs about a moment like this.", vi: 'Tôi đã viết cả trăm bài hát về một khoảnh khắc như thế này.' },
      { who: 'them', en: 'Never thought I would get to live one. So yes. Yes!', vi: 'Chưa bao giờ anh nghĩ mình được sống trong một bài như thế. Nên là có. Có chứ!' },
      { who: 'narr', vi: 'Ở cửa sổ bếp, Gianna gõ cái muôi vào nồi thay cho tiếng vỗ tay.' },
      { who: 'them', en: "That's Gianna clapping with a spoon. She's waited years for a happy song.", vi: 'Gianna đang vỗ tay bằng cái muôi đấy. Bà ấy chờ một bài vui mấy năm nay rồi.' },
    ],
  },
  dates: [
    {
      id: 'jonah-date-1',
      title: 'Hẹn hò lần đầu: ngồi bàn ở quán Gianna',
      scene: 'Tối ở quán Ý của Gianna. Lần đầu tiên Jonah ngồi vào một cái bàn trong quán, không phải bậc thềm ngoài cửa.',
      lines: [
        { who: 'narr', vi: 'Gianna thu điện thoại của hai người bỏ vào giỏ, như với mọi bàn khác.' },
        { who: 'them', en: "Eight years I've eaten her pasta. Never once at a table.", vi: 'Tám năm anh ăn mì của bà ấy. Chưa lần nào ngồi ở bàn.' },
        { who: 'you', en: 'Where do you usually eat it, then?', vi: 'Thế bình thường anh ăn ở đâu?' },
        { who: 'them', en: 'On the step outside, with the guitar on my knee.', vi: 'Ngoài bậc thềm, cây đàn gác trên đùi.' },
        { who: 'them', en: 'She told me to sit like a person tonight. So here I am.', vi: 'Bà ấy bảo tối nay ngồi cho ra dáng người. Thế nên anh ở đây.' },
        { who: 'narr', vi: 'Tới món tráng miệng, Gianna mới trả lại điện thoại cho hai người.' },
        { who: 'them', en: 'Dessert means phones back. Shame. I liked her rule tonight.', vi: 'Tráng miệng là được trả điện thoại. Tiếc thật. Tối nay anh thích luật của bà ấy.' },
      ],
      choice: {
        after: 4,
        q: 'Jonah có vẻ lúng túng khi ngồi trong quán. Bạn nói gì?',
        options: [
          {
            id: 'jonah-date-1-a',
            en: 'You look good at a table. Get used to it.',
            vi: 'Anh ngồi bàn trông được lắm. Tập quen đi.',
            points: 20,
            reply: [{ who: 'them', en: 'I might. If you keep sitting across from me.', vi: 'Có thể. Nếu em cứ ngồi đối diện anh thế này.' }],
          },
          {
            id: 'jonah-date-1-b',
            en: 'Want to take our plates out to your step?',
            vi: 'Hay mình bưng đĩa ra bậc thềm của anh?',
            points: 15,
            reply: [{ who: 'them', en: 'Gianna would chase us with a spoon. But thank you.', vi: 'Gianna sẽ cầm muôi đuổi theo mất. Nhưng cảm ơn em.' }],
          },
          {
            id: 'jonah-date-1-c',
            en: 'Does she ever pay you in real money?',
            vi: 'Bà ấy có bao giờ trả anh bằng tiền thật không?',
            points: 0,
            reply: [{ who: 'them', en: "Pasta is real. Ask anyone who's had it.", vi: 'Mì Ý là thật đấy. Hỏi ai ăn rồi thì biết.' }],
          },
        ],
      },
    },
    {
      id: 'jonah-date-2',
      title: 'Hẹn hò lần hai: phòng lớn ở quán Bo',
      scene: 'Một tối thứ Hai vắng khách ở quán karaoke của Bo, sau cánh cửa đèn tím. Cả phòng lớn chỉ có hai người.',
      lines: [
        { who: 'them', en: "Bo gave us the big room. On a Monday, it's all ours.", vi: 'Bo cho tụi mình phòng lớn. Tối thứ Hai, cả phòng là của mình.' },
        { who: 'you', en: 'Are you going to sing something?', vi: 'Anh có định hát gì không?' },
        { who: 'them', en: "Not forty-two. That one belongs to somebody else's Thursday.", vi: 'Không phải bài bốn mươi hai. Bài đó thuộc về tối thứ Năm của người khác.' },
        { who: 'them', en: "You pick. And you sing. I'll just play.", vi: 'Em chọn đi. Em hát. Anh chỉ đàn thôi.' },
        { who: 'you', en: "I can't sing at all. You'll hate it.", vi: 'Em hát dở lắm. Anh sẽ ghét cho xem.' },
        { who: 'narr', vi: 'Bạn hát lệch tông ngay từ câu đầu. Jonah đàn chậm lại cho kịp bạn.' },
        { who: 'them', en: 'You were flat the whole way. I loved every note.', vi: 'Em hát xuống tông suốt cả bài. Anh thích từng nốt một.' },
      ],
    },
    {
      id: 'jonah-date-3',
      title: 'Hẹn hò lần ba: hoàng hôn ở phố biển',
      scene: 'Phố biển lúc mặt trời lặn. Hôm nay Jonah không mang đàn.',
      lines: [
        { who: 'them', en: 'No guitar tonight. First time in years my hands are free.', vi: 'Tối nay không mang đàn. Lần đầu tiên sau mấy năm tay anh được rảnh.' },
        { who: 'you', en: 'So what do you do with free hands?', vi: 'Thế tay rảnh thì anh làm gì?' },
        { who: 'them', en: "Hold yours, I suppose. If that's all right.", vi: 'Nắm tay em, chắc vậy. Nếu em không phiền.' },
        { who: 'narr', vi: 'Mặt trời xuống dần sau mấy con thuyền ngoài vịnh.' },
        { who: 'them', en: "I've got a song that stops halfway. You know the one.", vi: 'Anh có một bài hát dừng ở giữa chừng. Em biết bài nào mà.' },
        { who: 'them', en: "I used to think it stopped because I'd lost something.", vi: 'Anh từng nghĩ nó dừng lại vì anh đã đánh mất một điều gì đó.' },
        { who: 'them', en: 'Tonight it feels like a pause. Not an ending.', vi: 'Tối nay anh thấy nó như một quãng nghỉ. Không phải đoạn kết.' },
      ],
      choice: {
        after: 5,
        q: 'Jonah nói về bài hát dang dở. Bạn đáp sao?',
        options: [
          {
            id: 'jonah-date-3-a',
            en: "Maybe it stops because the rest isn't written yet.",
            vi: 'Có khi nó dừng vì phần còn lại chưa được viết thôi.',
            points: 20,
            reply: [{ who: 'them', en: 'Not written yet. I like that much better.', vi: 'Chưa được viết thôi. Anh thích cách nói đó hơn nhiều.' }],
          },
          {
            id: 'jonah-date-3-b',
            en: "You don't have to finish it. It's yours.",
            vi: 'Anh không cần viết cho xong đâu. Nó là của anh mà.',
            points: 15,
            reply: [{ who: 'them', en: "Thanks. Nobody's ever said that to me before.", vi: 'Cảm ơn em. Chưa ai từng nói với anh như thế.' }],
          },
          {
            id: 'jonah-date-3-c',
            en: 'Just play it for Mia and get it over with.',
            vi: 'Cứ hát cho Mia nghe cho xong chuyện đi.',
            points: 0,
            reply: [{ who: 'them', en: "It's not that kind of song. Not yet.", vi: 'Nó không phải kiểu bài như thế. Chưa phải lúc.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'jonah-proposal',
    title: 'Một thứ rơi vào mũ',
    scene: 'Chợ vãn khách. Bạn đứng trước chỗ Jonah hát, chiếc mũ của anh đặt dưới đất với mấy đồng xu.',
    lines: [
      { who: 'you', en: 'Jonah, put the guitar down for a minute.', vi: 'Jonah, đặt cây đàn xuống một phút đi anh.' },
      { who: 'them', en: "Uh oh. That's what Gianna says before bad news.", vi: 'Thôi xong. Gianna hay nói câu đó trước khi báo tin xấu.' },
      { who: 'narr', vi: 'Bạn thả một chiếc hộp nhỏ vào mũ của Jonah, nằm giữa mấy đồng xu.' },
      { who: 'you', en: 'Look in your hat. Will you marry me?', vi: 'Nhìn vào mũ anh đi. Anh lấy em nhé?' },
      { who: 'them', en: 'A ring. In my hat. Of all the things to land in there.', vi: 'Một chiếc nhẫn. Trong mũ anh. Bao nhiêu thứ rơi vào đó, giờ lại là nó.' },
      { who: 'them', en: "Yes. I haven't got the words, so yes.", vi: 'Đồng ý. Anh không tìm ra lời, nên là đồng ý.' },
      { who: 'you', en: 'Not even a song?', vi: 'Không có lấy một bài hát à?' },
      { who: 'them', en: "Give me till the wedding. I'll have one by then.", vi: 'Cho anh tới đám cưới. Tới lúc đó anh sẽ có một bài.' },
    ],
  },
  vows: {
    id: 'jonah-vows',
    title: 'Một bài hát trọn vẹn',
    scene: 'Phố biển lúc hoàng hôn. Gianna, Bo, Dana, Amira và Hal đứng quanh hai người.',
    lines: [
      { who: 'narr', vi: 'Mia đi chuyến xe số 9 từ thị trấn lên, đứng ở hàng cuối, tay cầm một bông hướng dương.' },
      { who: 'them', en: 'I promised you a song. I finished one. Not that one. This one.', vi: 'Anh đã hứa với em một bài hát. Anh viết xong một bài rồi. Không phải bài đó. Bài này.' },
      { who: 'narr', vi: 'Jonah hát trọn một bài ngắn, có đủ đoạn kết. Bài về ban nhạc cũ vẫn nằm yên, chưa xong.' },
      { who: 'them', en: 'I promise to finish things with you. Starting with this.', vi: 'Anh hứa sẽ cùng em làm trọn mọi điều. Bắt đầu từ điều này.' },
      { who: 'you', en: 'I promise to listen to every song. Even the sad ones.', vi: 'Em hứa sẽ nghe mọi bài anh hát. Cả những bài buồn.' },
      { who: 'narr', vi: 'Cả phố biển vỗ tay. Gianna khóc to nhất, rồi bảo ai cũng phải vào quán ăn mì.' },
      { who: 'them', en: "Pasta at Gianna's, everyone. For once, I'm the one paying.", vi: 'Mời mọi người ăn mì ở quán Gianna. Lần này anh trả tiền.' },
    ],
  },
  daily: [
    {
      id: 'jonah-daily-1',
      title: 'Nửa câu hát buổi sáng',
      scene: 'Sáng sớm ở quảng trường chợ, Jonah đang lên dây đàn.',
      lines: [
        { who: 'them', en: "Morning. I wrote half a line about your hair. Don't ask.", vi: 'Chào buổi sáng. Anh viết được nửa câu về tóc em. Đừng hỏi.' },
        { who: 'you', en: "Only half? What's the other half?", vi: 'Có nửa câu thôi à? Nửa kia đâu?' },
        { who: 'them', en: 'Still asleep. Like you were.', vi: 'Vẫn còn ngủ. Như em lúc nãy.' },
      ],
    },
    {
      id: 'jonah-daily-2',
      title: 'Công trả gấp đôi',
      scene: 'Trưa, Jonah bưng hai đĩa mì từ cửa bếp của Gianna ra.',
      lines: [
        { who: 'them', en: "Gianna paid me double today. Two plates. One's yours.", vi: 'Hôm nay Gianna trả công gấp đôi. Hai đĩa. Một đĩa của em.' },
        { who: 'you', en: 'Did you play something happy for once?', vi: 'Hôm nay anh chịu đàn bài vui à?' },
        { who: 'them', en: 'Three happy songs in a row. She nearly fainted.', vi: 'Ba bài vui liền một lúc. Bà ấy suýt ngất.' },
      ],
    },
    {
      id: 'jonah-daily-3',
      title: 'Tối thứ Năm',
      scene: 'Chiều thứ Năm, Jonah cất đàn vào hộp sớm hơn mọi ngày.',
      lines: [
        { who: 'them', en: "It's Thursday. I'll be at Bo's, at the back, by the door.", vi: 'Hôm nay thứ Năm. Anh sẽ ở quán Bo, cuối phòng, cạnh cửa.' },
        { who: 'you', en: 'Still listening without being seen?', vi: 'Vẫn nghe mà không để ai thấy à?' },
        { who: 'them', en: 'Old habit. Come with me. You can be seen for both of us.', vi: 'Thói quen cũ. Đi với anh đi. Em cứ để người ta thấy, thay cho cả hai.' },
      ],
    },
    {
      id: 'jonah-daily-4',
      title: 'Trong mũ có gì',
      scene: 'Sau cơn mưa sáng, Jonah dốc chiếc mũ ra bậc thềm.',
      lines: [
        { who: 'them', en: 'Look. A button, a bus ticket and nine dollars.', vi: 'Nhìn này. Một cái cúc, một tấm vé xe buýt và chín đô.' },
        { who: 'you', en: 'Not bad for a rainy morning.', vi: 'Một buổi sáng mưa mà vậy là khá rồi.' },
        { who: 'them', en: "The ticket's from the number nine. Somebody came a long way to listen.", vi: 'Tấm vé là của xe số 9. Có người đi cả chặng đường xa để nghe đấy.' },
      ],
    },
    {
      id: 'jonah-daily-5',
      title: 'Đứt dây đàn',
      scene: 'Jonah giơ cây đàn lên, một sợi dây lủng lẳng.',
      lines: [
        { who: 'them', en: 'Snapped a string in the middle of a love song.', vi: 'Đứt một sợi dây ngay giữa một bài tình ca.' },
        { who: 'you', en: 'Oh no. What did you do?', vi: 'Ôi. Thế anh làm sao?' },
        { who: 'them', en: 'Sang the rest. People thought it was on purpose.', vi: 'Hát nốt phần còn lại. Người ta tưởng anh cố tình.' },
      ],
    },
    {
      id: 'jonah-daily-6',
      title: 'Đặt tên cho bài mới',
      scene: 'Jonah ghi mấy hợp âm lên mặt sau một tấm thực đơn cũ của Gianna.',
      lines: [
        { who: 'them', en: 'I need a name for the new song. The one about us.', vi: 'Anh cần một cái tên cho bài mới. Bài về hai đứa mình.' },
        { who: 'them', en: "Something short. Something you'd say in the morning.", vi: 'Ngắn thôi. Một câu em hay nói lúc sáng sớm.' },
        { who: 'them', en: 'Think about it. No rush. Songs wait.', vi: 'Em cứ nghĩ đi. Không vội. Bài hát biết chờ mà.' },
      ],
      choice: {
        after: 1,
        q: 'Bạn đặt tên bài hát là gì?',
        options: [
          {
            id: 'jonah-daily-6-a',
            en: "Call it Number Nine. That's how I come to you.",
            vi: 'Đặt là Số Chín. Em lên với anh bằng chuyến xe đó mà.',
            points: 20,
            reply: [{ who: 'them', en: 'Number Nine. Gianna will say it sounds like a bus. Perfect.', vi: 'Số Chín. Gianna sẽ bảo nghe như tên xe buýt. Hoàn hảo.' }],
          },
          {
            id: 'jonah-daily-6-b',
            en: "Call it Pasta. That's how you get paid.",
            vi: 'Đặt là Mì Ý. Anh được trả công bằng thứ đó mà.',
            points: 15,
            reply: [{ who: 'them', en: 'Ha. Honest, at least.', vi: 'Ha. Ít ra cũng thật thà.' }],
          },
          {
            id: 'jonah-daily-6-c',
            en: 'Just call it Untitled, like the old one.',
            vi: 'Cứ để Không Tên, như bài cũ ấy.',
            points: 0,
            reply: [{ who: 'them', en: "No. That one's sad enough without a twin.", vi: 'Thôi. Bài đó buồn đủ rồi, không cần thêm một bài sinh đôi.' }],
          },
        ],
      },
    },
    {
      id: 'jonah-daily-7',
      title: 'Chợ đêm',
      scene: 'Chạng vạng, Jonah đeo đàn lên vai, chuẩn bị ra chợ đêm.',
      lines: [
        { who: 'them', en: "I'm playing the night market late. Mei's dumplings, then till midnight.", vi: 'Tối nay anh chơi ở chợ đêm tới khuya. Ăn há cảo của Mei, rồi đàn tới nửa đêm.' },
        { who: 'you', en: 'Do you want me to stay up?', vi: 'Anh có muốn em thức chờ không?' },
        { who: 'them', en: 'No. Sleep. I will play you the last song in the morning.', vi: 'Không. Em ngủ đi. Sáng mai anh đàn lại bài cuối cho em nghe.' },
      ],
    },
    {
      id: 'jonah-daily-8',
      title: 'Bài vẫn còn chờ',
      scene: 'Buổi chiều yên ả. Jonah ngồi trên bậc thềm, không đàn, chỉ nhìn quảng trường.',
      lines: [
        { who: 'them', en: "I've stopped leaving songs half done. Mostly.", vi: 'Anh thôi bỏ bài hát dở dang rồi. Gần như thế.' },
        { who: 'you', en: 'Mostly?', vi: 'Gần như thôi à?' },
        { who: 'them', en: "One's still waiting. But that one isn't about us.", vi: 'Còn một bài vẫn chờ. Nhưng bài đó không phải về hai đứa mình.' },
      ],
    },
  ],
};

// ───────────────────────── married life, the learner down in the town ─────────────────────────

export const PHONE: readonly RomanceScene[] = [
  {
    id: 'jonah-phone-1',
    title: 'Gọi giữa giờ nghỉ',
    scene: 'Bạn ở dưới thị trấn. Điện thoại reo, đầu dây bên kia ồn tiếng chợ.',
    lines: [
      { who: 'them', en: "Hello? Hold on, the market's loud. There. Can you hear me?", vi: 'Alô? Chờ chút, chợ ồn quá. Rồi. Em nghe rõ không?' },
      { who: 'you', en: 'Just about. Are you still playing?', vi: 'Tạm nghe được. Anh vẫn đang đàn à?' },
      { who: 'them', en: 'Taking a break. I played your song twice today. Nobody paid. Worth it.', vi: 'Đang nghỉ. Hôm nay anh hát bài của em hai lần. Chẳng ai trả tiền. Vẫn đáng.' },
    ],
  },
  {
    id: 'jonah-phone-2',
    title: 'Về tới nhà chưa',
    scene: 'Tối, bạn vừa xuống xe số 9 ở thị trấn thì Jonah gọi.',
    lines: [
      { who: 'them', en: 'Did you get home all right? Bay FM said the number nine was late.', vi: 'Em về tới nhà ổn chứ? Đài Bay FM nói xe số 9 bị trễ.' },
      { who: 'you', en: 'Twenty minutes late. But I made it.', vi: 'Trễ hai mươi phút. Nhưng em về tới rồi.' },
      { who: 'them', en: "Good. I'll stop worrying now. Nearly.", vi: 'Tốt. Giờ anh thôi lo. Gần như thôi.' },
    ],
  },
  {
    id: 'jonah-phone-3',
    title: 'Tiếng chợ đêm',
    scene: 'Khuya, Jonah gọi từ chợ đêm, giơ điện thoại lên cho bạn nghe.',
    lines: [
      { who: 'them', en: "Listen. Hear that? That's the night market. Wish you were here.", vi: 'Nghe này. Nghe thấy không? Chợ đêm đấy. Ước gì em ở đây.' },
      { who: 'you', en: 'I can hear somebody shouting about dumplings.', vi: 'Em nghe có người đang rao há cảo.' },
      { who: 'them', en: 'That is Mei. She shouts at everyone. It means she likes you.', vi: 'Mei đấy. Bà ấy quát tất cả mọi người. Nghĩa là bà ấy quý em.' },
    ],
  },
  {
    id: 'jonah-phone-4',
    title: 'Giọng thứ',
    scene: 'Một chiều mưa. Jonah gọi, giọng trầm hơn mọi khi.',
    lines: [
      { who: 'them', en: "I'm on the step outside Gianna's. It's raining. I'm fine.", vi: 'Anh đang ngồi ở bậc thềm trước quán Gianna. Trời mưa. Anh ổn.' },
      { who: 'you', en: 'You sound a bit sad.', vi: 'Nghe giọng anh hơi buồn.' },
      { who: 'them', en: 'Not sad. Just a minor key. Come up on Saturday?', vi: 'Không buồn. Chỉ là giọng thứ thôi. Thứ Bảy em lên nhé?' },
    ],
  },
];

// ───────────────────────── the drama pack ─────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-jonah-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-jonah-${scene}-${n}`;

const promise1: DramaScene = {
  id: 'jonah-promise-1',
  title: 'Một cái hẹn dưới đèn lồng',
  scene: 'Chiều ở quảng trường chợ. Jonah vừa đàn vừa nói chuyện với bạn giữa hai bài.',
  lines: [
    L('p1', 1, 'them', "Tonight it's the night market till late. Mei's saving me dumplings.", 'Tối nay anh chơi chợ đêm tới khuya. Mei để dành há cảo cho anh.'),
    L('p1', 2, 'them', 'So tomorrow, come and find me by the, no, not the dumplings.', 'Nên mai em ra tìm anh ở chỗ, à không, không phải chỗ há cảo.'),
    L('p1', 3, 'them', "Sol's lanterns. Find me under the red ones.", 'Sạp đèn lồng của Sol. Tìm anh dưới mấy cái đèn đỏ.'),
    L('p1', 4, 'them', "I'll play the one about the lights on the water.", 'Anh sẽ hát bài về những ngọn đèn trên mặt nước.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Jonah ở đâu',
          line: id('p1', 3),
          answer: 'sol',
          options: [
            { value: 'sol', label: 'Sạp đèn lồng của Sol' },
            { value: 'mei', label: 'Sạp há cảo của Mei' },
            { value: 'fay', label: 'Vòng đu quay của Fay' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'jonah-promise-2',
  title: 'Hẹn chỗ cát giáp đường',
  scene: 'Trưa. Gianna mang ra cho Jonah một đĩa mì, anh ngồi ăn trên bậc thềm cạnh bạn.',
  lines: [
    L('p2', 1, 'them', "Gianna says I play better by the sea. She's wrong, but anyway.", 'Gianna bảo anh đàn ở biển hay hơn. Bà ấy sai, nhưng thôi kệ.'),
    L('p2', 2, 'them', 'Tomorrow at sunset, meet me where the sand meets the road.', 'Mai lúc hoàng hôn, mình gặp nhau ở chỗ cát giáp với đường nhé.'),
    L('p2', 3, 'them', 'Not the harbour, with the boats and the noise. The quiet bit.', 'Không phải bến cảng, đầy thuyền với ồn ào. Chỗ yên tĩnh ấy.'),
    L('p2', 4, 'them', "Bring nothing. I'll bring the sunset. Well, I'll be there for it.", 'Em không cần mang gì. Anh mang hoàng hôn tới. À, anh sẽ có mặt để ngắm nó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Jonah ở đâu',
          line: id('p2', 2),
          answer: 'w-bay',
          options: [
            { value: 'w-bay', label: 'Phố biển, chỗ cát giáp đường' },
            { value: 'w-harbour', label: 'Bến cảng, chỗ thuyền bè' },
            { value: 'gianna', label: 'Trước quán của Gianna' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'jonah-kept-1',
  title: 'Đúng hẹn dưới đèn lồng',
  scene: 'Chợ đêm. Bạn tìm thấy Jonah dưới dãy đèn lồng đỏ ở sạp của Sol.',
  lines: [
    L('k1', 1, 'them', 'You found me. Under the red ones, like I said.', 'Em tìm ra anh rồi. Dưới mấy cái đèn đỏ, đúng như anh nói.'),
    L('k1', 2, 'them', "Sol gave me a lantern for you. It's a bit bent.", 'Sol đưa anh một chiếc đèn lồng cho em. Nó hơi méo.'),
    L('k1', 3, 'you', "It's perfect. Bent is fine.", 'Đẹp mà. Méo cũng được.'),
    L('k1', 4, 'them', 'So are we, I suppose. A bit bent, but it works.', 'Tụi mình cũng thế, chắc vậy. Hơi méo, nhưng vẫn ổn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Sol gửi gì cho bạn?', options: [{ id: 'bent', vi: 'Một chiếc đèn lồng hơi méo' }, { id: 'new', vi: 'Một chiếc đèn lồng mới tinh' }, { id: 'dumplings', vi: 'Một hộp há cảo' }], answer: 'bent', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'jonah-kept-2',
  title: 'Đúng hẹn ở phố biển',
  scene: 'Hoàng hôn ở phố biển. Jonah ngồi trên bờ kè, đàn để bên cạnh.',
  lines: [
    L('k2', 1, 'them', 'There you are. The sun waited for you. So did I.', 'Em đây rồi. Mặt trời chờ em. Anh cũng vậy.'),
    L('k2', 2, 'them', "I used to busk here, before Gianna's. Nobody ever stopped.", 'Hồi chưa về quán Gianna, anh hát rong ở đây. Chẳng ai dừng lại cả.'),
    L('k2', 3, 'them', "Now somebody does. That's the whole song, really.", 'Giờ thì có người dừng lại. Cả bài hát chỉ có vậy thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Trước khi đàn ở quán Gianna, Jonah hát rong ở đâu?', options: [{ id: 'here', vi: 'Ở chính phố biển này' }, { id: 'bo', vi: 'Ở quán karaoke của Bo' }, { id: 'station', vi: 'Ở sảnh nhà ga' }], answer: 'here', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'jonah-quarrel-missed',
  title: 'Một câu hát mới',
  scene: 'Sáng hôm sau ở quảng trường chợ. Jonah đàn như không có gì, nhưng không nhìn bạn.',
  lines: [
    L('qm', 1, 'them', "Oh, hi. I've got a new one. Want to hear a line?", 'Ồ, chào em. Anh có bài mới. Nghe thử một câu không?'),
    L('qm', 2, 'them', 'I waited by the lanterns till the last one lost its light.', 'Anh đã đứng chờ bên những chiếc đèn lồng, cho tới khi chiếc cuối cùng tắt.'),
    L('qm', 3, 'them', 'Good line, right? Came to me last night. Around midnight.', 'Câu hay đúng không? Nó tới với anh tối qua. Tầm nửa đêm.'),
    L('qm', 4, 'them', 'So. What do you think of it?', 'Thế. Em thấy sao?'),
    L('qm', 5, 'you', "It's about me not coming. I'm sorry I left you waiting.", 'Câu đó nói về chuyện em không tới. Em xin lỗi vì để anh chờ.'),
    L('qm', 6, 'you', "It's lovely. Is it for the night market?", 'Hay lắm. Bài đó để hát ở chợ đêm à?'),
    L('qm', 7, 'you', 'Did Sol run out of lanterns?', 'Sol hết đèn lồng à?'),
    L('qm', 8, 'them', "Yes. That's the song. Thanks for hearing it.", 'Ừ. Bài đó là vậy. Cảm ơn em đã nghe ra.'),
    L('qm', 9, 'them', 'Nice tune, right? Shame nobody came to hear it.', 'Giai điệu hay đúng không? Tiếc là chẳng ai tới nghe.'),
    L('qm', 10, 'them', "Sol's fine. It was me who ran out. Of waiting.", 'Sol vẫn ổn. Người cạn là anh. Cạn sức chờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3)] },
    {
      kind: 'intent',
      ask: [id('qm', 4)],
      options: [
        { label: 'Nhận ra câu hát nói về cái hẹn mình lỡ, xin lỗi', say: id('qm', 5), reply: [id('qm', 8)], right: true },
        { label: 'Khen câu hát hay, hỏi để hát ở đâu', say: id('qm', 6), reply: [id('qm', 9)], right: false },
        { label: 'Hỏi có phải Sol hết đèn lồng', say: id('qm', 7), reply: [id('qm', 10)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'jonah-cold-missed',
  title: 'Jonah đang giận',
  scene: 'Hôm sau nữa. Jonah vẫn đàn ở chỗ cũ, nói ít hơn mọi khi.',
  lines: [
    L('cm', 1, 'them', 'Hey. Busy morning.', 'Chào. Sáng nay đông khách.'),
    L('cm', 2, 'them', "People want happy songs today. Can't think why.", 'Hôm nay ai cũng đòi bài vui. Chẳng hiểu sao.'),
    L('cm', 3, 'them', 'Funny how a lantern looks when you are the only one left.', 'Lạ thật, một chiếc đèn lồng trông thế nào khi chỉ còn mình mình đứng đó.'),
    L('cm', 4, 'them', 'Anyway. Next song.', 'Thôi. Bài tiếp theo.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'jonah-apology-missed',
  title: 'Xin lỗi Jonah',
  scene: 'Chợ tan. Jonah đang đếm mấy đồng xu trong mũ.',
  lines: [
    L('am', 1, 'you', "Jonah, I came to say sorry. Properly this time.", 'Jonah, em tới để xin lỗi. Lần này cho đàng hoàng.'),
    L('am', 2, 'them', "Sorry's a good first line. What's the second?", 'Xin lỗi là một câu mở đầu hay. Câu thứ hai là gì?'),
    L('am', 3, 'them', 'The bit where I stood under the lanterns till midnight on my own.', 'Cái đoạn anh đứng một mình dưới đèn lồng tới tận nửa đêm.'),
    L('am', 4, 'them', "Thank you. That's the verse I needed.", 'Cảm ơn em. Đó đúng là đoạn anh cần nghe.'),
    L('am', 5, 'them', "Close. Not quite the words, but the tune's right.", 'Gần đúng. Lời chưa trúng, nhưng giai điệu thì đúng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2), id('am', 3)] },
    { kind: 'typed', line: id('am', 3), chunk: 'till midnight', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'jonah-quarrel-gift',
  title: 'Một bài hát từ xe số 9',
  scene: 'Giữa trưa. Jonah gảy mấy hợp âm buồn, mắt nhìn xuống chiếc mũ.',
  lines: [
    L('qg', 1, 'them', 'A song came up on the number nine this morning. A little bird sang it.', 'Sáng nay có một bài hát đi xe số 9 lên đây. Một chú chim nhỏ hát.'),
    L('qg', 2, 'them', 'Something about a present. Wrapped nicely. For somebody down in the town.', 'Về một món quà. Gói đẹp lắm. Cho ai đó dưới thị trấn.'),
    L('qg', 3, 'them', "Me, I'm a hat on a step. People drop the small change in.", 'Còn anh, anh là cái mũ trên bậc thềm. Người ta thả tiền lẻ vào.'),
    L('qg', 4, 'them', 'Anyway. Good song or not?', 'Thôi. Bài đó hay hay dở?'),
    L('qg', 5, 'you', "You're not small change to me. I should have told you myself.", 'Với em, anh không phải tiền lẻ. Lẽ ra em phải tự kể với anh.'),
    L('qg', 6, 'you', 'Who sang it? Was it on Bay FM?', 'Ai hát vậy? Trên đài Bay FM à?'),
    L('qg', 7, 'you', 'Do you need more money in your hat?', 'Anh cần thêm tiền trong mũ à?'),
    L('qg', 8, 'them', "Okay. Then I'll stop writing that song.", 'Được. Vậy anh thôi viết bài đó.'),
    L('qg', 9, 'them', "Nobody sang it. That's not the point of the song.", 'Chẳng ai hát cả. Đó không phải ý của bài hát.'),
    L('qg', 10, 'them', "It's not about money. It was never about the hat.", 'Không phải chuyện tiền. Chưa bao giờ là chuyện cái mũ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3)] },
    {
      kind: 'intent',
      ask: [id('qg', 4)],
      options: [
        { label: 'Bảo Jonah không phải tiền lẻ, nhận lẽ ra phải tự kể', say: id('qg', 5), reply: [id('qg', 8)], right: true },
        { label: 'Hỏi ai hát, có phải trên đài', say: id('qg', 6), reply: [id('qg', 9)], right: false },
        { label: 'Hỏi có cần thêm tiền trong mũ', say: id('qg', 7), reply: [id('qg', 10)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'jonah-cold-gift',
  title: 'Jonah đang giận',
  scene: 'Hôm sau. Jonah ngồi ăn súp trên bậc thềm, chỉ gật đầu chào.',
  lines: [
    L('cg', 1, 'them', 'Morning. Nice coat.', 'Chào buổi sáng. Áo khoác đẹp đấy.'),
    L('cg', 2, 'them', 'Gianna gave me soup. Free, like always.', 'Gianna cho anh súp. Không lấy tiền, như mọi khi.'),
    L('cg', 3, 'them', 'Some people get presents. Some people get the soup.', 'Có người được quà. Có người được súp.'),
    L('cg', 4, 'them', "It's good soup, though.", 'Mà súp ngon đấy.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'jonah-apology-gift',
  title: 'Xin lỗi Jonah',
  scene: 'Chiều tối, Jonah đang cất đàn vào hộp.',
  lines: [
    L('ag', 1, 'you', "Jonah, I'm sorry. About the present.", 'Jonah, em xin lỗi. Về món quà.'),
    L('ag', 2, 'them', 'Sorry for the present, or for the way I heard about it?', 'Xin lỗi vì món quà, hay vì cái cách anh nghe được chuyện đó?'),
    L('ag', 3, 'them', 'I heard it from the number nine, not from you.', 'Anh nghe nó từ chuyến xe số 9, không phải từ em.'),
    L('ag', 4, 'them', 'Thank you. Next time, sing it to me yourself.', 'Cảm ơn em. Lần sau, tự hát cho anh nghe nhé.'),
    L('ag', 5, 'them', "Sort of. I'll take sort of, today.", 'Đại loại vậy. Hôm nay anh nhận đại loại vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2), id('ag', 3)] },
    { kind: 'typed', line: id('ag', 3), chunk: 'the number nine', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'jonah-quarrel-outing',
  title: 'Bài hát về xe số 9',
  scene: 'Sáng ở quảng trường chợ. Jonah đàn; Gianna ló ra ở cửa bếp, tay cầm khăn.',
  third: 'gianna',
  lines: [
    L('qo', 1, 'them', "There's a song about the number nine. Two people get off it, laughing.", 'Có một bài hát về chuyến xe số 9. Hai người bước xuống, cười vui.'),
    L('qo', 2, 'third', 'Jonah, move off the step. The bread is coming in.', 'Jonah, tránh khỏi bậc thềm. Bánh mì đang được mang vào.'),
    L('qo', 3, 'them', "They walk right past a busker. Don't even look at the hat.", 'Họ đi ngang qua một người hát rong. Chẳng thèm nhìn tới cái mũ.'),
    L('qo', 4, 'third', 'And play something cheerful, or nobody orders dessert.', 'Mà đàn bài gì vui lên, không thì chẳng ai gọi tráng miệng đâu.'),
    L('qo', 5, 'them', 'One of them was you. Last verse.', 'Một trong hai người là em. Đoạn cuối.'),
    L('qo', 6, 'them', 'So. Do you like it?', 'Thế. Em thích bài đó không?'),
    L('qo', 7, 'you', "I walked past you. I'm sorry. Next time I come up, it's to see you.", 'Em đã đi ngang qua anh. Em xin lỗi. Lần sau em lên là để gặp anh.'),
    L('qo', 8, 'you', "It's a sad one. Gianna won't like it.", 'Bài đó buồn quá. Gianna sẽ không thích đâu.'),
    L('qo', 9, 'you', 'Is this about the present?', 'Có phải chuyện món quà không?'),
    L('qo', 10, 'them', "Next time, to see me. I'll hold you to that.", 'Lần sau, lên để gặp anh. Anh giữ lời em đấy.'),
    L('qo', 11, 'them', "Gianna doesn't have to like it. You do.", 'Gianna không cần thích nó. Người cần nghe là em.'),
    L('qo', 12, 'them', "What present? I'm singing about the bus.", 'Quà gì? Anh đang hát về chuyến xe buýt mà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4), id('qo', 5)] },
    {
      kind: 'question',
      about: id('qo', 5),
      q: 'Bài hát của Jonah thật ra nói về chuyện gì?',
      options: [
        { id: 'bus', vi: 'Bạn xuống xe số 9 với người khác, đi ngang qua anh' },
        { id: 'bread', vi: 'Gianna đuổi anh khỏi bậc thềm' },
        { id: 'dessert', vi: 'Khách không gọi tráng miệng vì nhạc buồn' },
      ],
      answer: 'bus',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Nhận đã đi ngang qua anh, hứa lần sau lên để gặp anh', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Bảo bài buồn, Gianna không thích', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Hỏi có phải chuyện món quà', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'jonah-cold-outing',
  title: 'Jonah đang giận',
  scene: 'Hôm sau. Jonah đàn ở chỗ cũ, gật đầu khi thấy bạn.',
  lines: [
    L('co', 1, 'them', 'Hi. The bus was on time today.', 'Chào. Hôm nay xe buýt tới đúng giờ.'),
    L('co', 2, 'them', 'Lots of people got off. Lots of laughing.', 'Nhiều người xuống lắm. Cười nói rôm rả.'),
    L('co', 3, 'them', "Nobody looks at the busker when they've got someone to laugh with.", 'Đã có người để cười cùng thì chẳng ai nhìn tới người hát rong.'),
    L('co', 4, 'them', 'Right. Any requests?', 'Rồi. Có ai muốn nghe bài gì không?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'jonah-apology-outing',
  title: 'Xin lỗi Jonah',
  scene: 'Tối. Jonah ngồi trên bậc thềm, đàn để trong hộp.',
  lines: [
    L('ao', 1, 'you', "Jonah, I'm sorry about yesterday.", 'Jonah, em xin lỗi chuyện hôm qua.'),
    L('ao', 2, 'them', 'Sorry for the bus? The bus did nothing.', 'Xin lỗi vì chuyến xe à? Chuyến xe có làm gì đâu.'),
    L('ao', 3, 'them', 'You walked right past me and never looked at the hat.', 'Em đi ngang ngay trước mặt anh mà chẳng nhìn tới cái mũ.'),
    L('ao', 4, 'them', "Okay. Next time, look. I'll be the one playing.", 'Được rồi. Lần sau, nhìn nhé. Người đang đàn là anh đấy.'),
    L('ao', 5, 'them', 'Something like that. Look next time, all right?', 'Đại loại vậy. Lần sau nhìn anh một cái, được không?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2), id('ao', 3)] },
    { kind: 'typed', line: id('ao', 3), chunk: 'never looked', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'jonah-quarrel-neglect',
  title: 'Câu bỏ lửng',
  scene: 'Chiều. Bạn ghé chỗ Jonah sau mấy ngày không lên. Anh vẫn đàn, mắt không ngẩng lên.',
  lines: [
    L('qn', 1, 'them', "Oh, hello, stranger. That's a song title, by the way.", 'Ồ, chào người lạ. Nhân tiện, đó là tên một bài hát.'),
    L('qn', 2, 'them', 'Three days. I kept looking up between songs, and...', 'Ba ngày. Giữa mỗi bài anh lại ngẩng lên nhìn, rồi...'),
    L('qn', 3, 'them', "Never mind. You're busy. Everyone's busy.", 'Thôi bỏ đi. Em bận. Ai mà chẳng bận.'),
    L('qn', 4, 'them', 'So how have you been? Fine?', 'Thế dạo này em sao? Ổn chứ?'),
    L('qn', 5, 'you', "You kept looking for me, and I didn't come. I'm sorry.", 'Anh cứ ngẩng lên tìm em, mà em không tới. Em xin lỗi.'),
    L('qn', 6, 'you', 'Fine, thanks. Really busy, but fine.', 'Ổn, cảm ơn anh. Bận lắm, nhưng ổn.'),
    L('qn', 7, 'you', "What's the new song called?", 'Bài mới tên là gì vậy?'),
    L('qn', 8, 'them', 'Yeah. That was the end of the sentence. Thanks for finishing it.', 'Ừ. Đó là phần cuối của câu nói. Cảm ơn em đã nói nốt.'),
    L('qn', 9, 'them', "Good. That's good. That's, well. Good.", 'Tốt. Vậy là tốt. Vậy là, ừ. Tốt.'),
    L('qn', 10, 'them', "It hasn't got a title. Or an ending. Like this week.", 'Nó chưa có tên. Cũng chưa có đoạn kết. Như tuần này vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3)] },
    {
      kind: 'question',
      about: id('qn', 2),
      q: 'Ba ngày qua Jonah đã làm gì?',
      options: [
        { id: 'looked', vi: 'Giữa mỗi bài lại ngẩng lên tìm bạn' },
        { id: 'stopped', vi: 'Thôi không ra chợ đàn nữa' },
        { id: 'wrote', vi: 'Viết xong một bài hát mới' },
      ],
      answer: 'looked',
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 4)],
      options: [
        { label: 'Nói nốt câu anh bỏ lửng: anh chờ mà mình không tới', say: id('qn', 5), reply: [id('qn', 8)], right: true },
        { label: 'Trả lời là mình vẫn ổn, chỉ bận', say: id('qn', 6), reply: [id('qn', 9)], right: false },
        { label: 'Hỏi tên bài hát mới', say: id('qn', 7), reply: [id('qn', 10)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'jonah-cold-neglect',
  title: 'Jonah đang giận',
  scene: 'Hôm sau. Jonah đang nghỉ giữa hai bài, cây đàn trên đùi.',
  lines: [
    L('cn', 1, 'them', "Hey. Good timing. I'm on a break.", 'Chào. Đúng lúc đấy. Anh đang nghỉ.'),
    L('cn', 2, 'them', "Gianna says I've played the same chord all week.", 'Gianna bảo cả tuần nay anh chỉ đánh mỗi một hợp âm.'),
    L('cn', 3, 'them', "Hard to change the chord when you're waiting for someone.", 'Khó mà đổi hợp âm khi mình đang chờ một người.'),
    L('cn', 4, 'them', "Want some pasta? There's plenty.", 'Ăn mì không? Còn nhiều lắm.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'jonah-apology-neglect',
  title: 'Xin lỗi Jonah',
  scene: 'Chợ vãn. Jonah ngồi một mình trên bậc thềm, không đàn.',
  lines: [
    L('an', 1, 'you', "I'm sorry, Jonah. I've been away too long.", 'Em xin lỗi, Jonah. Em đi biệt lâu quá.'),
    L('an', 2, 'them', "Say the bit you're sorry for. The real bit.", 'Nói đúng cái đoạn em thấy có lỗi. Đoạn thật ấy.'),
    L('an', 3, 'them', 'I looked up after every song, and you were never there.', 'Hết mỗi bài anh lại ngẩng lên, mà chẳng lần nào có em.'),
    L('an', 4, 'them', "That's it. That's the bit. Thank you.", 'Đúng rồi. Đúng đoạn đó. Cảm ơn em.'),
    L('an', 5, 'them', "Nearly. Come by more, and I'll forget the rest.", 'Gần đúng. Em ghé nhiều hơn, rồi anh sẽ quên phần còn lại.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2), id('an', 3)] },
    { kind: 'typed', line: id('an', 3), chunk: 'after every song', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 5)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'jonah-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Jonah đang lên dây đàn, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Can't talk long. A string's going and I've got no spare.", 'Anh không nói lâu được. Một sợi dây sắp đứt mà anh hết dây dự phòng.'),
    L('c1', 2, 'them', 'Maybe tomorrow. If the string holds.', 'Có lẽ mai. Nếu sợi dây còn trụ được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Jonah không nói chuyện lâu được?', options: [{ id: 'string', vi: 'Dây đàn sắp đứt mà hết dây dự phòng' }, { id: 'gianna', vi: 'Gianna đang gọi anh vào bếp' }, { id: 'crowd', vi: 'Đang có đông người đứng nghe' }], answer: 'string', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'jonah-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Chiều muộn, Jonah đang gói đàn chuẩn bị đi.',
  lines: [
    L('c2', 1, 'them', "Oh, hi. I'm playing the night market late, so I'm saving my voice.", 'Ồ, chào. Tối nay anh đàn ở chợ đêm tới khuya, nên phải giữ giọng.'),
    L('c2', 2, 'them', "Don't wait up. Really.", 'Đừng thức chờ. Thật đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Tối nay Jonah làm gì?', options: [{ id: 'night', vi: 'Đàn ở chợ đêm tới khuya' }, { id: 'bo', vi: 'Hát ở quán karaoke của Bo' }, { id: 'gianna', vi: 'Phụ bếp cho Gianna' }], answer: 'night', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'jonah-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Jonah ngồi ăn mì trên bậc thềm, Gianna vừa đóng cửa sổ bếp.',
  lines: [
    L('bt', 1, 'them', 'Gianna asked when my birthday is. Every year she asks, every year she forgets.', 'Gianna hỏi sinh nhật anh là khi nào. Năm nào cũng hỏi, năm nào cũng quên.'),
    L('bt', 2, 'them', "It's the twenty-first of September. Write it down, I never do.", 'Là ngày hai mươi mốt tháng Chín. Em ghi lại đi, anh chẳng bao giờ ghi.'),
    L('bt', 3, 'them', 'No party. Just pasta, and maybe one candle in it.', 'Không cần tiệc. Chỉ một đĩa mì, có khi cắm một cây nến.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Jonah',
          line: id('bt', 2),
          answer: '09-21',
          options: [
            { value: '09-21', label: '21 tháng 9' },
            { value: '11-21', label: '21 tháng 11' },
            { value: '09-01', label: '1 tháng 9' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'jonah-birthday-day',
  title: 'Sinh nhật Jonah',
  scene: 'Ngày hai mươi mốt tháng Chín. Bạn tới quảng trường chợ, tay cầm một gói nhỏ.',
  lines: [
    L('bd', 1, 'them', 'You remembered. Even I forgot, and it is my birthday.', 'Em nhớ. Đến anh còn quên, mà là sinh nhật anh đấy.'),
    L('bd', 2, 'them', "Gianna put a candle in my spaghetti. It's still a bit waxy.", 'Gianna cắm một cây nến vào đĩa mì của anh. Giờ vẫn còn dính sáp.'),
    L('bd', 3, 'you', 'Happy birthday, Jonah. I brought you new strings.', 'Chúc mừng sinh nhật anh, Jonah. Em mang cho anh bộ dây đàn mới.'),
    L('bd', 4, 'them', "Strings. Proper ones. Now I've got no excuse to stop.", 'Dây đàn. Loại xịn. Giờ thì anh hết cớ để dừng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2)] },
    { kind: 'question', about: id('bd', 2), q: 'Gianna cắm nến vào đâu?', options: [{ id: 'pasta', vi: 'Vào đĩa mì Ý của Jonah' }, { id: 'cake', vi: 'Vào một cái bánh hình cây đàn' }, { id: 'tiramisu', vi: 'Vào đĩa tiramisu' }], answer: 'pasta', hit: 'birthday-q' },
    { kind: 'say', lines: [id('bd', 3), id('bd', 4)] },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'jonah-separation',
  title: 'Jonah muốn nói chuyện nghiêm túc',
  scene: 'Tối, quảng trường vắng. Jonah đặt cây đàn xuống, ngồi quay sang bạn.',
  lines: [
    L('sp', 1, 'them', 'I keep starting songs about us and stopping in the middle.', 'Anh cứ bắt đầu những bài hát về hai đứa mình rồi dừng ở giữa chừng.'),
    L('sp', 2, 'them', "So for a while, I'll play the night market. Every night. On my own.", 'Nên một thời gian, anh sẽ đàn ở chợ đêm. Tối nào cũng vậy. Một mình.'),
    L('sp', 3, 'them', "Don't come to the pitch for a bit. It's a rest, not the end.", 'Một thời gian em đừng tới chỗ anh đàn. Đây là quãng nghỉ, không phải đoạn kết.'),
    L('sp', 4, 'you', "If that's what you need, Jonah.", 'Nếu anh cần như vậy, Jonah.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Một thời gian tới Jonah sẽ làm gì?', options: [{ id: 'night', vi: 'Tối nào cũng đàn một mình ở chợ đêm' }, { id: 'town', vi: 'Xuống thị trấn ở cùng bạn' }, { id: 'bo', vi: 'Bỏ chỗ quán Gianna, sang đàn ở quán Bo' }], answer: 'night', hit: 'separation-q' },
    { kind: 'say', lines: [id('sp', 4)] },
  ],
};

const mediation: DramaScene = {
  id: 'jonah-mediation',
  title: 'Gianna ngồi ở giữa',
  scene: 'Quán của Gianna sau giờ đóng cửa. Ba đĩa mì trên bàn, Jonah ngồi phía bên kia.',
  third: 'gianna',
  lines: [
    L('md', 1, 'third', 'Sit. Both of you. Nobody leaves until the pasta is gone.', 'Ngồi xuống. Cả hai đứa. Chưa hết mì thì chưa ai được đi.'),
    L('md', 2, 'third', 'Eight years I have heard this boy through my kitchen window.', 'Tám năm cô nghe thằng bé này qua cửa sổ bếp rồi.'),
    L('md', 3, 'third', 'He never says it straight. Listen to the song, not the words.', 'Nó chẳng bao giờ nói thẳng. Nghe bài hát, đừng nghe chữ.'),
    L('md', 4, 'them', "I just want to be somebody's first song. Not the one at the end.", 'Anh chỉ muốn được là bài hát đầu tiên của một người. Không phải bài cuối chương trình.'),
    L('md', 5, 'them', 'Does that make any sense? It did in my head.', 'Nghe có hiểu không? Trong đầu anh thì nó rõ lắm.'),
    L('md', 6, 'third', 'There. That is the whole song. Now eat.', 'Đấy. Cả bài hát chỉ có vậy. Giờ thì ăn đi.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Gianna', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Jonah', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Jonah cần điều gì?', options: [{ id: 'first', vi: 'Thấy mình được bạn đặt lên đầu tiên' }, { id: 'band', vi: 'Được chơi lại với ban nhạc cũ' }, { id: 'money', vi: 'Được trả công bằng tiền thay vì mì' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `jonah-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Jonah vẫn ngồi ở bậc thềm, đàn rất khẽ.',
  ["I played the night market to nobody. Didn't feel like playing to anyone.", 'Anh đàn ở chợ đêm mà chẳng cho ai nghe. Không muốn đàn cho ai cả.'],
  ['So. Where does this song go now?', 'Thế. Giờ bài hát này đi về đâu?'],
  ['Back to the start. I want to take the papers back.', 'Về lại từ đầu. Em muốn rút lại giấy tờ.'],
  ['Maybe it just ends here.', 'Có lẽ nó kết thúc ở đây thôi.'],
  ['Okay. From the top, then. Slowly.', 'Được. Vậy mình bắt đầu lại từ đầu. Từ từ thôi.'],
  ['Maybe. Some songs do.', 'Có lẽ. Có những bài như thế.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Gianna mang ra hai đĩa mì rồi đứng lại ở cửa.',
  ['Gianna made two plates by mistake. Habit, she says.', 'Gianna lỡ làm hai đĩa. Bà ấy bảo là do quen tay.'],
  ['Should I tell her to stop making two?', 'Anh có nên bảo bà ấy thôi làm hai đĩa không?'],
  ['No. Tell her to keep making two.', 'Đừng. Bảo bà ấy cứ làm hai đĩa.'],
  ['Tell her one is enough now.', 'Bảo bà ấy giờ một đĩa là đủ.'],
  ["Two plates. She'll be so happy she'll shout.", 'Hai đĩa. Bà ấy sẽ mừng tới mức quát ầm lên.'],
  ["I'll tell her. She won't like it.", 'Anh sẽ nói. Bà ấy sẽ không vui đâu.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Jonah đang cất đàn vào hộp.',
  ["Tomorrow it's signed. Then it's a song I used to play.", 'Mai là ký xong. Rồi nó thành một bài anh từng hát.'],
  ['Anything you want to say before the last chord?', 'Em có muốn nói gì trước hợp âm cuối không?'],
  ["Don't let it end. Please. Let's keep playing.", 'Đừng để nó kết thúc. Làm ơn. Mình cứ chơi tiếp đi.'],
  ['Let it end. We did our best.', 'Cứ để nó kết thúc. Mình đã cố hết sức rồi.'],
  ['I was hoping you would say that. I really was.', 'Anh đã mong em nói vậy. Thật đấy.'],
  ['We did. Take care of yourself.', 'Ừ, mình đã cố. Em giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'jonah-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Jonah ngồi lần cuối trên bậc thềm trước quán Gianna.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, you can stop by the pitch. Any time.', 'Dù thế nào, em cứ ghé chỗ anh đàn. Lúc nào cũng được.'),
    L('pt', 2, 'them', 'Every request is free for you. Except that one song.', 'Em muốn nghe bài nào anh cũng đàn miễn phí. Trừ đúng một bài đó.'),
    L('pt', 3, 'you', 'Thank you, Jonah. For every song.', 'Cảm ơn anh, Jonah. Vì mọi bài hát.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Jonah hứa điều gì?', options: [{ id: 'free', vi: 'Bạn muốn nghe bài nào anh cũng đàn miễn phí' }, { id: 'finish', vi: 'Sẽ viết xong bài hát dang dở' }, { id: 'pasta', vi: 'Sẽ mời bạn ăn mì mỗi tuần' }], answer: 'free', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'jonah-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều thứ Hai vắng. Bạn đi ngang quảng trường, Jonah đang đàn một bài quen quen.',
  lines: [
    L('rc', 1, 'them', 'Hey. I was just playing something. You might know it.', 'Chào. Anh đang đàn một bài. Có khi em biết bài này.'),
    L('rc', 2, 'them', 'Flat the whole way, in a big empty room, on a Monday.', 'Lệch tông suốt cả bài, trong một căn phòng lớn trống trơn, vào một tối thứ Hai.'),
    L('rc', 3, 'them', 'I still like that version best.', 'Anh vẫn thích bản đó nhất.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Jonah đang nhắc lại chuyện gì?', options: [{ id: 'bo', vi: 'Tối thứ Hai bạn hát lệch tông ở quán Bo' }, { id: 'lanterns', vi: 'Lần hẹn dưới đèn lồng của Sol' }, { id: 'wedding', vi: 'Bài hát ở đám cưới trên phố biển' }], answer: 'bo', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'jonah',
  mediator: 'gianna',
  birthdayDate: '09-21',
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
      you: [L('ex', 1, 'them', 'Oh. Hi. Any requests? I know your old ones.', 'Ồ. Chào. Muốn nghe gì không? Anh vẫn nhớ mấy bài em hay chọn.'), L('ex', 2, 'them', "I still play the slow one sometimes. Don't worry about it.", 'Thỉnh thoảng anh vẫn đàn bài chậm đó. Em đừng bận tâm.')],
      them: [L('ex', 3, 'them', "Hey. You look well. That's good to see.", 'Chào. Trông em khỏe. Thấy vậy anh mừng.'), L('ex', 4, 'them', "I'm fine. Playing more. Sleeping less.", 'Anh ổn. Đàn nhiều hơn. Ngủ ít hơn.')],
      kind: [L('ex', 5, 'them', "There you are! Your request's still free.", 'Em đây rồi! Bài em chọn vẫn miễn phí nhé.'), L('ex', 6, 'them', "Sit on the step. It's still your step.", 'Ngồi xuống bậc thềm đi. Vẫn là chỗ của em mà.')],
    },
    reconcile,
  },
};
