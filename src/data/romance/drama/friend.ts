// Mia's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Mia never says a hurt thing
// straight: she talks AROUND it, telling the plot of a film she watched (she cries at every film: data/romance/friend.ts),
// a line of a song she is writing (she had a band with Jonah: docs/city.md §6), or what the plant on the sill "feels"
// (she kills every plant, he waters them). The check is what she actually meant (a question after listening), the
// cold day hides the reason in one such line ("Đó!"), and an apology is accepted only with the real words ("Not a
// movie"); once made up she asks for the biggest bubble tea or a film ticket ("a movie ticket fixes everything").
// Bo, who keeps count of her wedding speech at his karaoke bar an hour before it opens (data/city/visits.ts
// cv-friend-1), is the one who sits the two down during a separation.
//
// Her lines: her own Gemini voice (one clip each, connected); the learner's: a browser voice of their sex, no clip
// (docs/marriage-plan.md §9); Bo's: Westbay's browser voice, no clip.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-friend-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-friend-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'friend-promise-1',
  title: 'Hẹn xem phim ngoài trời',
  scene: 'Sáng, Mia ngồi bên bậu cửa sổ, tay cầm ly trà, kể về tối mai.',
  lines: [
    L('p1', 1, 'them', 'Zoe is showing that old dog movie again tomorrow night.', 'Tối mai Zoe chiếu lại bộ phim con chó cũ ấy.'),
    L('p1', 2, 'them', 'Not at the cinema, though. Outside, by the big lake.', 'Nhưng không phải ở rạp đâu. Chiếu ngoài trời, bên hồ lớn.'),
    L('p1', 3, 'them', "Meet me there at eight. I'll bring the blanket and the tissues.", 'Tám giờ gặp em ở đó nhé. Em sẽ mang chăn với khăn giấy.'),
    L('p1', 4, 'them', "You know I'll cry at the end. I always do.", 'Anh biết là tới đoạn cuối em sẽ khóc mà. Lần nào cũng vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Mia ở đâu',
          line: id('p1', 2),
          answer: 'lake',
          options: [
            { value: 'lake', label: 'Bên hồ lớn' },
            { value: 'lane', label: 'Đường quê' },
            { value: 'cinema', label: 'Rạp phim' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'friend-promise-2',
  title: 'Hẹn lên đỉnh đồi',
  scene: 'Chiều, Mia vừa gấp đống khăn quàng vừa khẽ ngân nga.',
  lines: [
    L('p2', 1, 'them', "I've had the same song in my head all day. Bo would laugh.", 'Cả ngày em cứ vướng mãi một bài trong đầu. Bo mà biết chắc cười em.'),
    L('p2', 2, 'them', 'Tomorrow, around sunset, come up the hill with me. Our hill.', 'Mai, tầm hoàng hôn, lên đỉnh đồi với em nhé. Đồi của mình ấy.'),
    L('p2', 3, 'them', "Not the field below it. Right at the top, where it's windy.", 'Không phải cánh đồng dưới chân đồi. Lên tận đỉnh, chỗ lộng gió ấy.'),
    L('p2', 4, 'them', "I'll bring two scarves. You know which one is yours.", 'Em sẽ mang hai cái khăn. Anh biết cái nào là của anh rồi đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Mia ở đâu',
          line: id('p2', 2),
          answer: 'hill',
          options: [
            { value: 'hill', label: 'Đỉnh đồi' },
            { value: 'field', label: 'Cánh đồng dưới chân đồi' },
            { value: 'pier', label: 'Cầu tàu' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'friend-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Mia đã trải chăn trên bãi cỏ, màn chiếu sáng lên trong bóng tối.',
  lines: [
    L('k1', 1, 'them', 'You found us! Zoe saved the best spot at the front.', 'Anh tìm được rồi! Zoe giữ cho mình chỗ đẹp nhất ở hàng đầu.'),
    L('k1', 2, 'them', 'I brought popcorn, but I ate half of it waiting.', 'Em mang bắp rang, mà lúc chờ em ăn mất một nửa rồi.'),
    L('k1', 3, 'them', 'Sit closer. The sad part is coming, and I need a hand to hold.', 'Ngồi sát vào. Sắp tới đoạn buồn rồi, em cần một bàn tay để nắm.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Bắp rang của Mia thế nào rồi?', options: [{ id: 'half', vi: 'Mia ăn mất một nửa lúc chờ' }, { id: 'forgot', vi: 'Mia quên mang theo' }, { id: 'more', vi: 'Mia mua thêm một túi nữa' }], answer: 'half', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'friend-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn lên tới đỉnh đồi. Mia ngồi sẵn, hai chiếc khăn vắt trên đầu gối.',
  lines: [
    L('k2', 1, 'them', 'There you are. Pink one for you, red one for me.', 'Anh đây rồi. Cái hồng cho anh, cái đỏ cho em.'),
    L('k2', 2, 'them', 'When I was new here, I used to sit up here alone.', 'Hồi mới tới đây, em hay ngồi trên này một mình.'),
    L('k2', 3, 'them', 'Now look. The whole town, and you next to me.', 'Giờ nhìn xem. Cả thị trấn, và có anh ngồi cạnh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Hồi mới tới, Mia hay làm gì ở đây?', options: [{ id: 'alone', vi: 'Ngồi trên này một mình' }, { id: 'speech', vi: 'Tập bài phát biểu đám cưới' }, { id: 'emma', vi: 'Ngồi với Emma' }], answer: 'alone', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'friend-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau. Mia ngồi bên cửa sổ, ôm ly trà, kể chuyện như không có gì.',
  lines: [
    L('qm', 1, 'them', 'I watched a movie last night. Well, I watched half of one.', 'Tối qua em xem một bộ phim. À, xem được một nửa.'),
    L('qm', 2, 'them', 'A girl waits with a blanket and two hot chocolates. All night.', 'Một cô gái ngồi chờ với tấm chăn và hai cốc sô cô la nóng. Cả đêm.'),
    L('qm', 3, 'them', 'Everyone else goes home. Nobody comes for her.', 'Mọi người về hết. Chẳng ai tới với cô ấy.'),
    L('qm', 4, 'them', "I didn't cry, for once. Funny, that.", 'Lần này em lại không khóc. Lạ nhỉ.'),
    L('qm', 5, 'them', 'So. Do you think the girl should keep waiting?', 'Vậy. Anh nghĩ cô gái đó có nên chờ tiếp không?'),
    L('qm', 6, 'you', "That girl was you. I'm sorry I didn't come.", 'Cô gái đó là em. Anh xin lỗi vì đã không tới.'),
    L('qm', 7, 'you', 'Which movie was it? It sounds really sad.', 'Phim gì thế? Nghe buồn ghê.'),
    L('qm', 8, 'you', 'I thought we said a different place.', 'Anh tưởng mình hẹn chỗ khác cơ.'),
    L('qm', 9, 'them', 'Okay. Thank you for getting it the first time.', 'Được rồi. Cảm ơn anh đã hiểu ngay từ lần đầu.'),
    L('qm', 10, 'them', "Wow. You really don't see it, do you?", 'Trời. Anh thật sự không nhận ra à?'),
    L('qm', 11, 'them', "Then you weren't listening. I said it twice.", 'Vậy là anh không nghe em nói. Em nói tới hai lần.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3), id('qm', 4)] },
    { kind: 'question', about: id('qm', 2), q: 'Mia thật ra đang nói chuyện gì?', options: [{ id: 'missed', vi: 'Hôm qua anh không tới chỗ hẹn, Mia chờ cả buổi' }, { id: 'film', vi: 'Một bộ phim buồn Zoe vừa chiếu' }, { id: 'tired', vi: 'Tối qua Mia mệt nên bỏ dở phim' }], answer: 'missed', hit: 'missed-why' },
    {
      kind: 'intent',
      ask: [id('qm', 5)],
      options: [
        { label: 'Nhận ra cô gái trong phim là Mia, xin lỗi vì không tới', say: id('qm', 6), reply: [id('qm', 9)], right: true },
        { label: 'Hỏi đó là phim gì', say: id('qm', 7), reply: [id('qm', 10)], right: false },
        { label: 'Bảo là tưởng hẹn chỗ khác', say: id('qm', 8), reply: [id('qm', 11)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'friend-cold-missed',
  title: 'Mia đang giận',
  scene: 'Hôm sau nữa. Mia làm việc ở bàn ăn, laptop mở, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. Don't look at my hair.", 'Chào buổi sáng. Đừng nhìn tóc em.'),
    L('cm', 2, 'them', "There's cereal, if you want some.", 'Có ngũ cốc nếu anh muốn.'),
    L('cm', 3, 'them', 'I finished that movie on my own. The girl is still waiting.', 'Em xem nốt bộ phim đó một mình rồi. Cô gái vẫn đang chờ.'),
    L('cm', 4, 'them', "Anyway. I've got a call at ten.", 'Thôi. Mười giờ em có cuộc gọi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'friend-apology-missed',
  title: 'Xin lỗi Mia',
  scene: 'Tối. Mia ngồi trên sofa, chăn trùm tới cằm, ti vi tắt.',
  lines: [
    L('am', 1, 'them', 'If this is a sorry, I want the real words. Not a movie.', 'Nếu là xin lỗi thì em muốn nghe lời thật. Không phải phim.'),
    L('am', 2, 'them', 'Because I waited on my own, and you never came.', 'Vì em đã chờ một mình, mà anh thì không tới.'),
    L('am', 3, 'them', 'Thank you. Okay. Your turn to pick the next movie.', 'Cảm ơn anh. Được rồi. Phim tới đến lượt anh chọn.'),
    L('am', 4, 'them', "Close enough. A big bubble tea, and we're even.", 'Gần đúng. Một ly trà sữa thật to là mình huề.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'waited on my own', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'friend-quarrel-gift',
  title: 'Mia có vẻ ghen',
  scene: 'Chiều. Mia ngồi bên bậu cửa sổ, cạnh chậu cây, khẽ ngân nga một giai điệu mới.',
  lines: [
    L('qg', 1, 'them', 'Grace said something over the fence this morning. Nothing really.', 'Sáng nay bà Grace nói gì đó qua hàng rào. Chẳng có gì đâu.'),
    L('qg', 2, 'them', "I'm writing a little song. Want to hear the first line?", 'Em đang viết một bài hát nhỏ. Anh muốn nghe câu đầu không?'),
    L('qg', 3, 'them', "He bought a lovely present, and it wasn't meant for me.", 'Anh ấy mua một món quà thật xinh, mà không phải để tặng em.'),
    L('qg', 4, 'them', "I don't have a second line yet. Maybe you do.", 'Câu thứ hai em chưa có. Có khi anh có.'),
    L('qg', 5, 'them', 'So? Do you like it? Be honest.', 'Sao? Anh thấy hay không? Nói thật đi.'),
    L('qg', 6, 'you', 'It was only a thank-you. I should have told you myself.', 'Đó chỉ là quà cảm ơn thôi. Lẽ ra anh phải tự kể với em.'),
    L('qg', 7, 'you', "It's catchy. Is it for Jonah?", 'Nghe bắt tai đấy. Viết cho Jonah à?'),
    L('qg', 8, 'you', 'Is this about my trip to Westbay?', 'Có phải chuyện anh đi Westbay không?'),
    L('qg', 9, 'them', 'Okay. Next time, I hear it from you first.', 'Được. Lần sau em phải được nghe từ anh trước.'),
    L('qg', 10, 'them', "It's not about Jonah. Listen to the words.", 'Không phải về Jonah. Anh nghe lời bài hát kìa.'),
    L('qg', 11, 'them', "Westbay? No. A present. It's right there in the song.", 'Westbay á? Không. Món quà. Có ngay trong bài hát đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4)] },
    { kind: 'question', about: id('qg', 3), q: 'Câu hát của Mia thật ra muốn nói gì?', options: [{ id: 'gift', vi: 'Mia biết anh tặng quà cho người khác' }, { id: 'want', vi: 'Mia muốn được tặng quà sinh nhật' }, { id: 'band', vi: 'Mia viết bài hát cho ban nhạc cũ' }], answer: 'gift', hit: 'gift-why' },
    {
      kind: 'intent',
      ask: [id('qg', 5)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải tự kể', say: id('qg', 6), reply: [id('qg', 9)], right: true },
        { label: 'Khen bài hát, hỏi có phải viết cho Jonah', say: id('qg', 7), reply: [id('qg', 10)], right: false },
        { label: 'Hỏi có phải vì chuyến đi Westbay', say: id('qg', 8), reply: [id('qg', 11)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'friend-cold-gift',
  title: 'Mia đang giận',
  scene: 'Hôm sau. Mia đeo tai nghe làm việc, chỉ tháo ra một bên khi bạn đi qua.',
  lines: [
    L('cg', 1, 'them', 'Hi.', 'Chào.'),
    L('cg', 2, 'them', "Your tea's on the table.", 'Trà của anh trên bàn đấy.'),
    L('cg', 3, 'them', 'Some people get presents for no reason. Lucky them.', 'Có người được tặng quà chẳng cần lý do. Sướng ghê.'),
    L('cg', 4, 'them', "Anyway. I'm in a meeting till two.", 'Thôi. Em họp tới hai giờ.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'friend-apology-gift',
  title: 'Xin lỗi Mia',
  scene: 'Tối, Mia ngồi trên bậc cửa, cuốn sổ chép lời bài hát mở trên đầu gối.',
  lines: [
    L('ag', 1, 'them', 'Sorry for what? Say it like a person, not a card.', 'Xin lỗi vì cái gì? Nói như người thật ấy, đừng như tấm thiệp.'),
    L('ag', 2, 'them', 'For letting me hear about the present from Grace.', 'Vì để em nghe chuyện món quà từ bà Grace.'),
    L('ag', 3, 'them', "Okay. That's the second line of my song. Come here.", 'Được rồi. Đó là câu thứ hai của bài hát em. Lại đây.'),
    L('ag', 4, 'them', "Mm. Close. I'll finish the song on my own, then.", 'Ừm. Gần đúng. Vậy em tự viết nốt bài hát.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'about the present', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'friend-quarrel-outing',
  title: 'Mia có vẻ ghen',
  scene: 'Tối thứ Năm. Mia vừa đi xe số 9 từ Westbay về, tay cầm một bông hướng dương.',
  lines: [
    L('qo', 1, 'them', "Sam's bus was on time tonight. A small miracle.", 'Tối nay xe của Sam lại đúng giờ. Phép màu nhỏ.'),
    L('qo', 2, 'them', 'Every Thursday I go up for my office day. You know that.', 'Thứ Năm nào em cũng lên đó làm ở văn phòng. Anh biết mà.'),
    L('qo', 3, 'them', 'And I always take the ten fifteen back. Just me and one sunflower.', 'Và em luôn về chuyến mười giờ mười lăm. Chỉ em với một bông hướng dương.'),
    L('qo', 4, 'them', 'Sam says you went up on Tuesday. With somebody else.', 'Sam bảo hôm thứ Ba anh lên đó. Đi với người khác.'),
    L('qo', 5, 'them', 'So. Was the city nice on Tuesday?', 'Vậy. Thứ Ba thành phố có đẹp không?'),
    L('qo', 6, 'you', 'Let me come up with you next Thursday. Just us.', 'Thứ Năm tới để anh lên cùng em nhé. Chỉ hai đứa mình.'),
    L('qo', 7, 'you', 'Is this about the scarf I borrowed?', 'Có phải chuyện cái khăn anh mượn không?'),
    L('qo', 8, 'you', "It was one trip. It's not a big deal.", 'Có một chuyến thôi mà. Có gì to tát đâu.'),
    L('qo', 9, 'them', "Thursday. The ten fifteen back. Don't be late.", 'Thứ Năm. Chuyến mười giờ mười lăm về. Đừng có trễ.'),
    L('qo', 10, 'them', "My scarf? Keep it. I'm talking about the bus.", 'Khăn của em á? Giữ luôn đi. Em đang nói chuyện xe buýt.'),
    L('qo', 11, 'them', 'Then why does it feel like one to me?', 'Vậy sao em lại thấy nó to tát thế?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4)] },
    { kind: 'question', about: id('qo', 4), q: 'Mia buồn vì chuyện gì?', options: [{ id: 'other', vi: 'Anh lên Westbay với người khác, không phải với Mia' }, { id: 'thursday', vi: 'Anh không lên đón Mia hôm thứ Năm' }, { id: 'flower', vi: 'Anh quên mua hướng dương cho Mia' }], answer: 'other', hit: 'outing-why' },
    {
      kind: 'intent',
      ask: [id('qo', 5)],
      options: [
        { label: 'Xin thứ Năm tới lên Westbay cùng Mia', say: id('qo', 6), reply: [id('qo', 9)], right: true },
        { label: 'Hỏi có phải chuyện cái khăn đã mượn', say: id('qo', 7), reply: [id('qo', 10)], right: false },
        { label: 'Bảo chỉ một chuyến thôi, không có gì', say: id('qo', 8), reply: [id('qo', 11)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'friend-cold-outing',
  title: 'Mia đang giận',
  scene: 'Hôm sau. Mia cắm bông hướng dương vào lọ, quay lưng về phía bạn.',
  lines: [
    L('co', 1, 'them', "There's soup on the stove.", 'Có súp trên bếp đấy.'),
    L('co', 2, 'them', 'Dana wants me in the office on Monday too.', 'Dana muốn em lên văn phòng cả thứ Hai nữa.'),
    L('co', 3, 'them', "Maybe I'll find somebody else to ride the bus with. Who knows.", 'Có khi em cũng tìm người khác đi xe buýt cùng. Ai biết được.'),
    L('co', 4, 'them', 'Anyway. Night.', 'Thôi. Ngủ ngon.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'friend-apology-outing',
  title: 'Xin lỗi Mia',
  scene: 'Tối. Mia ngồi ở bậc cửa, bông hướng dương trong lọ đặt cạnh chân.',
  lines: [
    L('ao', 1, 'them', "If it's sorry, I want to hear exactly what for.", 'Nếu là xin lỗi thì em muốn nghe chính xác là vì cái gì.'),
    L('ao', 2, 'them', 'For taking the bus up with someone else, and not me.', 'Vì đi xe buýt lên đó với người khác, mà không phải với em.'),
    L('ao', 3, 'them', 'Okay. Thursday, then. Buy me a sunflower for the way home.', 'Được. Vậy thứ Năm. Mua cho em một bông hướng dương trên đường về nhé.'),
    L('ao', 4, 'them', 'Mm. Something like that, I suppose.', 'Ừm. Chắc là đại loại thế.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'someone else', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'friend-quarrel-neglect',
  title: 'Mia có chuyện muốn nói',
  scene: 'Tối. Mia đứng bên bậu cửa sổ, chậu cây nhỏ hơi rũ lá.',
  lines: [
    L('qn', 1, 'them', 'The plant is drooping. Look at it.', 'Cái cây đang rũ lá. Anh nhìn mà xem.'),
    L('qn', 2, 'them', "It's not used to being forgotten. It used to get watered every day.", 'Nó không quen bị bỏ quên. Trước đây ngày nào nó cũng được tưới.'),
    L('qn', 3, 'them', 'And the remote has dust on it. Real dust.', 'Cái điều khiển ti vi cũng bám bụi rồi. Bụi thật đấy.'),
    L('qn', 4, 'them', 'So who is going to water it, then?', 'Vậy giờ ai sẽ tưới nó đây?'),
    L('qn', 5, 'you', "I've been out every night. Movie night tonight, my pick?", 'Tối nào anh cũng đi đâu đó. Tối nay xem phim nhé, anh chọn?'),
    L('qn', 6, 'you', "I'll buy you a new one at the market.", 'Anh sẽ mua cho em cây mới ở chợ.'),
    L('qn', 7, 'you', 'Busy week. You know how it is.', 'Tuần này bận. Em biết mà.'),
    L('qn', 8, 'them', 'Your pick. But you water the plant first.', 'Anh chọn. Nhưng tưới cây trước đã.'),
    L('qn', 9, 'them', "I don't want a new one. I want this one looked after.", 'Em không cần cây mới. Em muốn cây này được chăm.'),
    L('qn', 10, 'them', 'I do. I live here too, remember?', 'Em biết chứ. Em cũng sống ở đây mà, nhớ không?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3)] },
    { kind: 'question', about: id('qn', 2), q: 'Mia thật ra muốn nói gì?', options: [{ id: 'me', vi: 'Mia thấy chính mình bị bỏ quên' }, { id: 'pot', vi: 'Cái cây cần thay chậu mới' }, { id: 'buy', vi: 'Mia muốn mua thêm cây' }], answer: 'me', hit: 'neglect-why' },
    {
      kind: 'intent',
      ask: [id('qn', 4)],
      options: [
        { label: 'Nhận là tối nào cũng đi vắng, rủ xem phim tối nay', say: id('qn', 5), reply: [id('qn', 8)], right: true },
        { label: 'Hứa mua cây mới ở chợ', say: id('qn', 6), reply: [id('qn', 9)], right: false },
        { label: 'Bảo tuần này bận', say: id('qn', 7), reply: [id('qn', 10)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'friend-cold-neglect',
  title: 'Mia đang giận',
  scene: 'Tối hôm sau. Bạn về nhà, Mia đang rửa chảo trong bếp.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hi. My sister says hello, by the way.', 'Ồ. Chào. À, chị em gửi lời chào đấy.'),
    L('cn', 2, 'them', "I made pasta. There's some left in the pan.", 'Em nấu mì Ý. Trong chảo còn một ít.'),
    L('cn', 3, 'them', 'The plant and I had a lovely evening. Just the two of us.', 'Em với cái cây đã có một buổi tối dễ chịu. Chỉ hai đứa thôi.'),
    L('cn', 4, 'them', "Anyway. I'm off to bed.", 'Thôi. Em đi ngủ đây.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'friend-apology-neglect',
  title: 'Xin lỗi Mia',
  scene: 'Khuya. Mia ngồi bên bậu cửa sổ, ngón tay chạm vào lá cây.',
  lines: [
    L('an', 1, 'them', 'A sorry needs words. Which ones?', 'Xin lỗi thì phải có lời. Lời gì nào?'),
    L('an', 2, 'them', 'For leaving me and the plant on our own every night.', 'Vì tối nào cũng để em với cái cây ở nhà một mình.'),
    L('an', 3, 'them', 'Okay. The plant forgives you. So do I.', 'Được rồi. Cái cây tha cho anh. Em cũng vậy.'),
    L('an', 4, 'them', 'Nearly. The plant wants a better sorry than that.', 'Gần đúng. Cái cây muốn một lời xin lỗi tử tế hơn cơ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'every night', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Mia talks around it as always: the plot of a film about a guy who promised bubble tea. The question asks what she meant.
const quarrelHome: DramaScene = {
  id: 'friend-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Mia vào nhà. Mia nhìn cánh cửa, nhìn bạn, rồi bắt đầu kể một bộ phim.',
  lines: [
    { ...L('qh', 1, 'them', "Oh. Your place. You know, I've seen this movie.", 'Ồ. Nhà anh. Anh biết không, phim này em xem rồi.'), mood: 'nervous' },
    L('qh', 2, 'them', "A guy says let's get bubble tea. Then there's no bubble tea.", 'Một anh rủ đi uống trà sữa. Rồi chẳng có trà sữa nào cả.'),
    { ...L('qh', 3, 'them', 'Everyone in the cinema is shouting at the girl to run.', 'Cả rạp la lên bảo cô gái chạy đi.'), mood: 'nervous' },
    L('qh', 4, 'them', 'So how does this one end?', 'Vậy phim này kết thúc thế nào?'),
    L('qh', 5, 'you', "She picks. We can go out again right now. I should've asked.", 'Cô ấy chọn. Mình ra ngoài lại ngay cũng được. Lẽ ra anh phải hỏi.'),
    L('qh', 6, 'you', "With bubble tea. I've got some in the fridge.", 'Bằng trà sữa. Trong tủ lạnh anh có sẵn.'),
    L('qh', 7, 'you', 'You watch too many movies, Mia.', 'Em xem phim nhiều quá rồi đấy, Mia.'),
    { ...L('qh', 8, 'them', 'Okay, I like that ending. The door stays open, though.', 'Được, em thích cái kết đó. Nhưng cửa thì để mở nhé.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', "That's what he says in the movie, too.", 'Trong phim anh ta cũng nói y như vậy.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "I wasn't talking about a movie. I'm going home.", 'Em có nói chuyện phim đâu. Em về đây.'), mood: 'hurt' },
    { ...L('qh', 11, 'them', 'Okay, no more movie. I got scared. Say something real.', 'Thôi, không phim nữa. Em sợ đấy. Anh nói gì thật lòng đi.'), mood: 'scared' },
    L('qh', 12, 'you', "I scared you, and I'm sorry. You never have to guess with me.", 'Anh làm em sợ, anh xin lỗi. Với anh, em không bao giờ phải đoán.'),
    L('qh', 13, 'you', "Scared of me? Come on, that's funny.", 'Sợ anh á? Thôi nào, buồn cười quá.'),
    { ...L('qh', 14, 'them', 'Thank you. Now I really do want that bubble tea.', 'Cảm ơn anh. Giờ thì em thèm trà sữa thật đấy.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "I'm not laughing. I'll get my own bubble tea.", 'Em có cười đâu. Em tự đi mua trà sữa.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Mia thật sự đang nói gì?', options: [{ id: 'trust', vi: 'Mia không yên tâm khi bạn đưa về nhà mà không nói' }, { id: 'film', vi: 'Mia muốn rủ bạn đi xem phim kinh dị' }, { id: 'run', vi: 'Mia muốn ra ngoài chạy bộ' }], answer: 'trust', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Nói Mia được chọn, mình ra ngoài lại ngay cũng được', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Trêu Mia xem phim nhiều quá', say: id('qh', 7), reply: [id('qh', 10)], right: false },
        { label: 'Bảo trong tủ lạnh có sẵn trà sữa', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Xin lỗi vì làm Mia sợ, hứa không để Mia phải đoán', say: id('qh', 12), reply: [id('qh', 14)], right: true },
        { label: 'Cười: sợ bạn thì buồn cười quá', say: id('qh', 13), reply: [id('qh', 15)], right: false },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'friend-cold-home',
  title: 'Mia còn giận',
  scene: 'Hôm sau, Mia ngồi ở bậc cửa, hát nhỏ mãi một câu trong bài đang viết.',
  lines: [
    { ...L('ch', 1, 'them', "Hi. I'm writing a song. Don't sit too close.", 'Chào anh. Em đang viết bài hát. Đừng ngồi sát quá.'), mood: 'pout' },
    L('ch', 2, 'them', "The plant's fine. Well, it's brown, but it's fine.", 'Cái cây vẫn ổn. À, nó ngả nâu rồi, nhưng vẫn ổn.'),
    L('ch', 3, 'them', "The chorus goes, you could've just asked me.", 'Điệp khúc là, anh chỉ cần hỏi em một câu thôi mà.'),
    L('ch', 4, 'them', 'It still needs a second verse. See you.', 'Còn thiếu lời hai. Gặp anh sau.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'friend-apology-home',
  title: 'Xin lỗi Mia',
  scene: 'Mia gấp cuốn sổ lời bài hát, dịch chậu cây sang một bên lấy chỗ cho bạn.',
  lines: [
    { ...L('ah', 1, 'them', 'No movies, no songs. Just say it. Sorry for what?', 'Không phim, không hát. Anh cứ nói thẳng. Xin lỗi vì cái gì?'), mood: 'serious' },
    L('ah', 2, 'them', 'You said bubble tea, and you took me to your house instead.', 'Anh nói đi uống trà sữa, vậy mà lại đưa em về nhà anh.'),
    { ...L('ah', 3, 'them', 'Okay. Happy ending. Next time, tell me the real plan.', 'Được rồi. Kết có hậu. Lần sau nói em nghe kế hoạch thật nhé.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "Nearly. Buy me a large one, and we'll call it a happy ending.", 'Gần đúng. Mua cho em một ly cỡ lớn, coi như kết có hậu.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'to your house', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'friend-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Mia ngồi trước laptop, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hi. Can't talk, I'm on a call in five minutes.", 'Chào. Em không nói chuyện được đâu, năm phút nữa em có cuộc gọi.'),
    L('c1', 2, 'them', 'Dana wants the slides by Thursday. Sorry.', 'Dana cần bản trình chiếu trước thứ Năm. Xin lỗi anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 2), q: 'Dana cần gì?', options: [{ id: 'thu', vi: 'Bản trình chiếu trước thứ Năm' }, { id: 'tue', vi: 'Bản trình chiếu trước thứ Ba' }, { id: 'karaoke', vi: 'Đi karaoke tối thứ Năm' }], answer: 'thu', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'friend-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Mia vừa về tới cửa, không tháo khăn quàng.',
  lines: [
    L('c2', 1, 'them', "Oh, hey. Sam's bus was late again.", 'Ồ, anh à. Xe của Sam lại muộn.'),
    L('c2', 2, 'them', "I'm going to have a bath and an early night.", 'Em đi tắm rồi đi ngủ sớm đây.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 2), q: 'Mia định làm gì?', options: [{ id: 'bath', vi: 'Tắm rồi đi ngủ sớm' }, { id: 'movie', vi: 'Xem phim rồi đi ngủ sớm' }, { id: 'walk', vi: 'Đi dạo một lát rồi về' }], answer: 'bath', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'friend-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Mia nằm dài trên sofa, điện thoại trên tay, đang chọn bài hát.',
  lines: [
    L('bt', 1, 'them', "I'm making a playlist for my birthday. Song forty-two goes first.", 'Em đang làm danh sách nhạc cho sinh nhật. Bài bốn mươi hai đứng đầu.'),
    L('bt', 2, 'them', "It's the thirtieth of September, if you're writing it down.", 'Là ngày ba mươi tháng Chín, nếu anh định ghi lại.'),
    L('bt', 3, 'them', 'No plants, please. A movie ticket fixes everything.', 'Đừng tặng cây nhé. Một tấm vé xem phim chữa được mọi thứ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Mia',
          line: id('bt', 2),
          answer: '09-30',
          options: [
            { value: '09-30', label: '30 tháng 9' },
            { value: '09-13', label: '13 tháng 9' },
            { value: '11-30', label: '30 tháng 11' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'friend-birthday-day',
  title: 'Sinh nhật Mia',
  scene: 'Ngày ba mươi tháng Chín. Bạn mang về một tấm vé xem phim và một hộp quà nhỏ.',
  lines: [
    L('bd', 1, 'them', 'You remembered! And no plant. You really do listen.', 'Anh nhớ! Lại không phải cây. Anh có nghe em nói thật.'),
    L('bd', 2, 'them', 'A ticket, and a scarf. Scarf number forty-one!', 'Một tấm vé, và một cái khăn. Cái khăn thứ bốn mươi mốt!'),
    L('bd', 3, 'them', "I'm crying. Don't look. It's a happy one.", 'Em khóc rồi. Đừng nhìn. Khóc vì vui thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Đây là chiếc khăn thứ mấy của Mia?', options: [{ id: '41', vi: 'Thứ bốn mươi mốt' }, { id: '14', vi: 'Thứ mười bốn' }, { id: '40', vi: 'Thứ bốn mươi' }], answer: '41', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'friend-separation',
  title: 'Mia muốn nói chuyện nghiêm túc',
  scene: 'Tối, nhà tắt bớt đèn. Mia ngồi ở mép sofa, cạnh một cái túi nhỏ đã xếp sẵn.',
  lines: [
    L('sp', 1, 'them', 'You know in movies, when someone packs one small bag?', 'Anh biết trong phim, lúc có người xếp một cái túi nhỏ không?'),
    L('sp', 2, 'them', 'Emma says I can have the room above the cafe for a while.', 'Emma bảo em ở tạm căn phòng trên lầu quán một thời gian.'),
    L('sp', 3, 'them', "It's not the end of the movie. I just need a quiet bit.", 'Chưa phải hết phim đâu. Em chỉ cần một đoạn lặng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Mia sẽ ở đâu?', options: [{ id: 'cafe', vi: 'Căn phòng trên lầu quán của Emma' }, { id: 'grace', vi: 'Nhà bà Grace' }, { id: 'city', vi: 'Một phòng gần quán của Bo ở Westbay' }], answer: 'cafe', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'friend-mediation',
  title: 'Bo ngồi ở giữa',
  scene: 'Sáu giờ ở quán karaoke của Bo trên Westbay, quán chưa mở. Bo ngồi ở quầy, Mia ngồi phía bên kia.',
  third: 'bo',
  lines: [
    L('md', 1, 'third', 'Sit down, both of you. Nobody sings till seven.', 'Ngồi xuống đi, cả hai. Bảy giờ mới có người hát.'),
    L('md', 2, 'third', "Room's yours for an hour. I'll keep count, like always.", 'Phòng là của hai người trong một tiếng. Tôi đếm hộ, như mọi khi.'),
    L('md', 3, 'third', "Twelve years in this bar, and I've learned one thing.", 'Mười hai năm ở quán này, tôi học được đúng một điều.'),
    L('md', 4, 'third', "People sing what they can't say. She does it every Thursday.", 'Người ta hát những gì không nói ra được. Thứ Năm nào cô ấy cũng vậy.'),
    L('md', 5, 'them', "Some days I feel like I'm new in town again. Knowing nobody.", 'Có những ngày em thấy như mình lại mới tới thị trấn. Chẳng quen ai.'),
    L('md', 6, 'them', 'I just need you to notice before I have to say it.', 'Em chỉ cần anh nhận ra trước khi em phải nói thành lời.'),
    L('md', 7, 'third', "There. That's the first true verse tonight. I counted.", 'Đấy. Câu thật lòng đầu tiên của tối nay. Tôi đếm rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('md', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Bo', lines: [id('md', 2), id('md', 3), id('md', 4)], key: id('md', 4) },
        { label: 'Mia', lines: [id('md', 5), id('md', 6)], key: id('md', 6) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 6), q: 'Mia cần điều gì?', options: [{ id: 'notice', vi: 'Anh nhận ra trước khi cô phải nói thành lời' }, { id: 'move', vi: 'Chuyển lên Westbay sống' }, { id: 'sing', vi: 'Anh đi karaoke cùng mỗi thứ Năm' }], answer: 'notice', hit: 'mediation-need' },
    { kind: 'question', about: id('md', 4), q: 'Theo Bo, người ta hát những gì?', options: [{ id: 'cant', vi: 'Những điều không nói ra được' }, { id: 'can', vi: 'Những điều nói ra được' }, { id: 'know', vi: 'Những bài họ thuộc lòng' }], answer: 'cant', hit: 'mediation-bo' },
    { kind: 'say', lines: [id('md', 7)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `friend-consider-${n}`,
  title: (['Ngày cân nhắc 1', 'Ngày cân nhắc 2', 'Ngày cân nhắc 3'] as const)[n - 1],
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
  'Ngày đầu sau khi nộp đơn. Mia ghé nhà lấy thêm mấy cái khăn.',
  ['I came for my scarves. Also, the plant looked thirsty.', 'Em về lấy mấy cái khăn. Với lại, cái cây trông khát nước.'],
  ['So. How does this movie end?', 'Vậy. Bộ phim này kết thúc thế nào?'],
  ["Not like this. Let's take the papers back.", 'Không phải thế này. Mình rút đơn lại đi.'],
  ['Maybe this is the ending.', 'Có lẽ đây là đoạn kết rồi.'],
  ['Okay. Slowly, though. Like a long film.', 'Được. Nhưng từ từ thôi. Như một bộ phim dài.'],
  ["Maybe. Don't let the plant die, okay?", 'Có lẽ. Đừng để cái cây chết nhé?'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Mia đứng ở trạm xe buýt, chờ xe của Sam.',
  ['My sister called. She asked how you were before she asked about me.', 'Chị em gọi. Chị hỏi anh dạo này thế nào trước cả hỏi về em.'],
  ['What do I tell her?', 'Em nói gì với chị đây?'],
  ["Tell her we're trying again. I want us back.", 'Bảo chị là mình đang thử lại. Anh muốn mình quay lại.'],
  ["Tell her the truth. It's over.", 'Cứ nói thật với chị. Hết rồi.'],
  ['Then you tell her. And this time, take yourself off mute.', 'Vậy anh tự nói với chị đi. Lần này nhớ bật tiếng lên.'],
  ["I will. She'll cry more than me.", 'Em sẽ nói. Chị sẽ khóc nhiều hơn em.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Mia ngồi một mình trên đỉnh đồi.',
  ["Tomorrow it's all signed. I came up here to think.", 'Mai là ký xong hết. Em lên đây để nghĩ.'],
  ['Is there anything you want to say?', 'Anh có điều gì muốn nói không?'],
  ["Don't let it go through. Please. Come home.", 'Đừng để giấy tờ có hiệu lực. Làm ơn. Về nhà đi.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["I was hoping you'd climb up here and say that.", 'Em đã mong anh sẽ leo lên đây và nói vậy.'],
  ['We did. Look after yourself, okay?', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe nhé?'],
);

const parting: DramaScene = {
  id: 'friend-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Mia ngồi lần cuối trên sofa, chăn đắp chung, ti vi tắt.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, movie night still happens. Once a month?', 'Dù thế nào, tối xem phim vẫn còn. Mỗi tháng một lần nhé?'),
    L('pt', 2, 'them', "You still pick. I'll still cry. Some things stay.", 'Anh vẫn chọn phim. Em vẫn khóc. Có những thứ vẫn còn.'),
    L('pt', 3, 'you', 'Thank you, Mia. For all of it.', 'Cảm ơn em, Mia. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Mia đề nghị gì?', options: [{ id: 'month', vi: 'Mỗi tháng vẫn xem phim cùng một lần' }, { id: 'week', vi: 'Mỗi tuần vẫn xem phim cùng một lần' }, { id: 'tea', vi: 'Mỗi tháng đi uống trà sữa một lần' }], answer: 'month', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'friend-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều lộng gió. Bạn gặp Mia ở chân đồi, cô cầm hai chiếc khăn.',
  lines: [
    L('rc', 1, 'them', "It's so windy. Here. I still had this one.", 'Gió quá. Đây. Em vẫn giữ cái này.'),
    L('rc', 2, 'them', 'One for me, and the pink one for you. Like that day up there.', 'Một cái cho em, còn cái hồng cho anh. Như hôm ấy trên kia.'),
    L('rc', 3, 'them', "I've missed having someone to give the second scarf to.", 'Em nhớ cảm giác có người để đưa chiếc khăn thứ hai.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Mia đang nhắc lại chuyện gì?', options: [{ id: 'hill', vi: 'Buổi hẹn trên đỉnh đồi lộng gió, hai chiếc khăn' }, { id: 'boat', vi: 'Lần hai người đi thuyền ra vịnh' }, { id: 'woods', vi: 'Lần hai người lạc trong rừng thông' }], answer: 'hill', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'friend',
  mediator: 'bo',
  birthdayDate: '09-30',
  promises: [promise1, promise2],
  kept: [kept1, kept2],
  arcs: {
    missed: { quarrel: quarrelMissed, cold: coldMissed, apology: apologyMissed },
    gift: { quarrel: quarrelGift, cold: coldGift, apology: apologyGift },
    outing: { quarrel: quarrelOuting, cold: coldOuting, apology: apologyOuting },
    neglect: { quarrel: quarrelNeglect, cold: coldNeglect, apology: apologyNeglect },
  },
  home: { quarrel: quarrelHome, cold: coldHome, apology: apologyHome },
  birthday: { tell: birthdayTell, day: birthdayDay },
  cool: [cool1, cool2],
  separation,
  mediation,
  consider: [consider1, consider2, consider3],
  parting,
  ex: {
    greet: {
      you: [L('ex', 1, 'them', "Oh. Hi. I'm fine. Totally fine.", 'Ồ. Chào. Em ổn. Hoàn toàn ổn.'), L('ex', 2, 'them', "The plant's still alive, if you were wondering.", 'Cái cây vẫn sống, nếu anh có thắc mắc.')],
      them: [L('ex', 3, 'them', "Hi. I hope you're picking good movies.", 'Chào. Mong là anh vẫn chọn được phim hay.'), L('ex', 4, 'them', "I'm doing better. Bo says my songs are less sad now.", 'Em đỡ hơn rồi. Bo bảo giờ em hát bớt buồn.')],
      kind: [L('ex', 5, 'them', "There you are! Movie night's still on, right?", 'Anh đây rồi! Tối xem phim vẫn còn chứ?'), L('ex', 6, 'them', 'Your pick this month. Bring tissues.', 'Tháng này anh chọn phim. Nhớ mang khăn giấy.')],
    },
    reconcile,
  },
};
