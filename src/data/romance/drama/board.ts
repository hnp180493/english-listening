// Tom's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Tom runs the notice board and
// every event, goes through a notebook a month, buys fresh bread at six, kills every plant, and moved every year as a
// child (nine towns, a bag packed every summer: data/romance/board.ts date 3). He hates speaking out loud about
// anything that matters ("um", "sorry", "honestly?"), so when he is hurt he hesitates, avoids, and is afraid of being
// left: the line that says what is wrong is the one broken by his ums (his jealousy style, docs/marriage-plan.md §5;
// DramaLine has no `broken`, so the ums are written into the words). Sam, at the bus station, says three words at a
// time (his own Gemini voice). Marcus of Bay FM, Tom's friend by letter since they were nine (docs/city.md), is the
// one who sits the two down during a separation, in his studio after the Sunday show: a Westbay person, browser voice.
//
// Tom's lines: his own Gemini voice (one clip each, connected); the learner's: a browser voice of her sex, no clip
// (docs/marriage-plan.md §9); Sam's: his own Gemini voice; Marcus's: the browser's voice, no clip.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-board-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-board-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'board-promise-1',
  title: 'Một cái hẹn trong sổ',
  scene: 'Sáng sớm, bánh mì nóng trên bàn. Tom lật cuốn sổ tay, vừa ăn vừa nói.',
  lines: [
    L('p1', 1, 'them', 'I made a plan for tomorrow. Sorry, I know. Another plan.', 'Anh lên kế hoạch cho ngày mai rồi. Xin lỗi, anh biết. Lại kế hoạch.'),
    L('p1', 2, 'them', 'Meet me at the lighthouse tomorrow, around seven. For the sunset.', 'Mai gặp anh ở ngọn hải đăng nhé, tầm bảy giờ. Để ngắm hoàng hôn.'),
    L('p1', 3, 'them', "I checked. The sun goes down at ten past seven.", 'Anh xem rồi. Mặt trời lặn lúc bảy giờ mười.'),
    L('p1', 4, 'them', "I'll bring lemon cake. Um. Most of a lemon cake.", 'Anh sẽ mang bánh chanh. Ừm. Gần hết cái bánh chanh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Tom ở đâu',
          line: id('p1', 2),
          answer: 'lighthouse',
          options: [
            { value: 'lighthouse', label: 'Ngọn hải đăng' },
            { value: 'harbour', label: 'Bến cảng' },
            { value: 'beach', label: 'Bãi biển' },
          ],
        },
        {
          key: 'when',
          label: 'Mấy giờ',
          line: id('p1', 2),
          answer: '19:00',
          options: [
            { value: '19:00', label: 'Tầm bảy giờ' },
            { value: '23:00', label: 'Tầm mười một giờ' },
            { value: '19:30', label: 'Bảy giờ rưỡi' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'board-promise-2',
  title: 'Hẹn trên đồi',
  scene: 'Tom vừa dán xong thông báo nhóm tình nguyện, quay sang nói với bạn.',
  lines: [
    L('p2', 1, 'them', "Saturday, after the volunteers, I'm free. Properly free.", 'Thứ Bảy, xong nhóm tình nguyện là anh rảnh. Rảnh thật sự.'),
    L('p2', 2, 'them', 'So meet me on the big hill in the woods. Around noon.', 'Vậy mình gặp nhau trên đồi lớn trong rừng thông nhé. Tầm trưa.'),
    L('p2', 3, 'them', 'Not the grassy hills by the pond. The one with the pines.', 'Không phải mấy đồi cỏ cạnh ao. Cái đồi có rặng thông ấy.'),
    L('p2', 4, 'them', 'You can see the whole town from up there. Every roof.', 'Từ trên đó nhìn thấy cả thị trấn. Từng mái nhà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Thứ Bảy gặp Tom ở đâu',
          line: id('p2', 2),
          answer: 'woods-hill',
          options: [
            { value: 'woods-hill', label: 'Đồi lớn trong rừng thông' },
            { value: 'pond-hills', label: 'Đồi cỏ cạnh ao' },
            { value: 'orchard', label: 'Vườn cây ăn trái' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'board-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới ngọn hải đăng đúng giờ. Tom ngồi trên tảng đá, hộp bánh trên đùi.',
  lines: [
    L('k1', 1, 'them', "You came! Seven o'clock exactly. I wrote it down, look.", 'Em tới rồi! Đúng bảy giờ. Anh ghi lại rồi đây, nhìn này.'),
    L('k1', 2, 'them', 'I ate one slice on the way. Two, honestly.', 'Anh ăn một miếng trên đường đi. Thật ra là hai miếng.'),
    L('k1', 3, 'you', "Two slices, Tom? It's a small cake.", 'Hai miếng hả Tom? Cái bánh có chút xíu.'),
    L('k1', 4, 'them', "I know. Sorry. Here's the sun, right on time.", 'Anh biết. Xin lỗi. Mặt trời lặn kìa, đúng giờ luôn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Tom đã ăn mấy miếng bánh trên đường?', options: [{ id: 'two', vi: 'Hai miếng' }, { id: 'one', vi: 'Một miếng' }, { id: 'none', vi: 'Chưa ăn miếng nào' }], answer: 'two', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'board-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Trưa trên đồi lớn trong rừng thông. Tom trải khăn, bày ổ bánh mì còn ấm.',
  lines: [
    L('k2', 1, 'them', 'There you are. I counted every roof while I waited.', 'Em đây rồi. Lúc chờ anh đếm hết các mái nhà.'),
    L('k2', 2, 'them', 'When I was nine, I never knew any town this well.', 'Hồi chín tuổi, anh chưa từng thuộc thị trấn nào được như thế này.'),
    L('k2', 3, 'you', 'And now you know every cat in it.', 'Còn giờ thì anh biết hết mọi con mèo ở đây.'),
    L('k2', 4, 'them', 'Every cat. Every umbrella. And where you live.', 'Mọi con mèo. Mọi cái ô. Và chỗ em ở.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2)] },
    { kind: 'question', about: id('k2', 2), q: 'Tom nói gì về hồi anh chín tuổi?', options: [{ id: 'never', vi: 'Chưa từng thuộc thị trấn nào như thế này' }, { id: 'here', vi: 'Hồi đó anh đã sống ở thị trấn này' }, { id: 'hill', vi: 'Hồi đó anh hay leo đồi này' }], answer: 'never', hit: 'kept-q' },
    { kind: 'say', lines: [id('k2', 3), id('k2', 4)] },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'board-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau, Tom đứng ở bảng tin ghim thông báo, không quay lại nhìn bạn.',
  lines: [
    L('qm', 1, 'them', "Oh. Hi. I'm just, um, putting up the bake sale.", 'Ồ. Chào em. Anh đang, ừm, dán thông báo bán bánh.'),
    L('qm', 2, 'them', "No, it's fine. Really. I waited there for two hours.", 'Không, không sao. Thật mà. Anh đợi ở đó hai tiếng.'),
    L('qm', 3, 'them', "I kept thinking you'd, um, changed your mind. About, um, us.", 'Anh cứ nghĩ là em đã, ừm, đổi ý. Về, ừm, chuyện hai đứa mình.'),
    L('qm', 4, 'them', 'So, um. What happened?', 'Thế, ừm. Có chuyện gì vậy?'),
    L('qm', 5, 'you', "I'm sorry, Tom. I let you down. And I'm not going anywhere.", 'Em xin lỗi, Tom. Em thất hứa. Và em không đi đâu cả.'),
    L('qm', 6, 'you', 'I thought you said another day.', 'Em tưởng anh nói hôm khác.'),
    L('qm', 7, 'you', 'Tom, it was only one evening.', 'Tom, chỉ là một buổi tối thôi mà.'),
    L('qm', 8, 'them', 'Okay. Um. Okay. Thank you for that last bit.', 'Được. Ừm. Được rồi. Cảm ơn em vì câu cuối.'),
    L('qm', 9, 'them', "I said tomorrow. Twice. It's in my notebook.", 'Anh nói là mai. Hai lần. Có ghi trong sổ anh đây.'),
    L('qm', 10, 'them', "One evening. Right. Sorry. I'll, um, go and finish these.", 'Một buổi tối. Ừ. Xin lỗi. Anh, ừm, đi dán nốt mấy tờ này.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3)] },
    { kind: 'question', about: id('qm', 3), q: 'Lúc chờ, Tom đã nghĩ gì?', options: [{ id: 'mind', vi: 'Em đã đổi ý về chuyện hai người' }, { id: 'lost', vi: 'Em bị lạc đường' }, { id: 'ill', vi: 'Em bị ốm' }], answer: 'mind', hit: 'missed-why' },
    {
      kind: 'intent',
      ask: [id('qm', 4)],
      options: [
        { label: 'Nhận là mình thất hứa, nói mình không đi đâu cả', say: id('qm', 5), reply: [id('qm', 8)], right: true },
        { label: 'Bảo là tưởng hẹn hôm khác', say: id('qm', 6), reply: [id('qm', 9)], right: false },
        { label: 'Bảo chỉ là một buổi tối thôi', say: id('qm', 7), reply: [id('qm', 10)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'board-cold-missed',
  title: 'Tom đang giận',
  scene: 'Hôm sau nữa. Tom ra khỏi nhà sớm hơn mọi khi, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. There's bread on the table.", 'Chào buổi sáng. Có bánh mì trên bàn.'),
    L('cm', 2, 'them', "I'm off to Grace's early. Shopping day.", 'Anh qua nhà bà Grace sớm. Hôm nay đi chợ giúp bà.'),
    L('cm', 3, 'them', 'The view was nice. Um. On my own, anyway.', 'Cảnh đẹp lắm. Ừm. Dù là ngắm một mình.'),
    L('cm', 4, 'them', "Anyway. Don't wait up.", 'Thôi. Em đừng thức chờ anh.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'board-apology-missed',
  title: 'Xin lỗi Tom',
  scene: 'Tối, Tom ngồi ở bàn bếp, cuốn sổ mở trước mặt mà không viết gì.',
  lines: [
    L('am', 1, 'them', "You don't have to say sorry. Um. Unless you know what for.", 'Em không cần xin lỗi đâu. Ừm. Trừ khi em biết là vì cái gì.'),
    L('am', 2, 'them', 'For leaving me there on my own with a whole lemon cake.', 'Vì để anh lại đó một mình với nguyên một cái bánh chanh.'),
    L('am', 3, 'them', 'Okay. Then I forgive you. I ate half of it anyway.', 'Được. Vậy anh tha cho em. Đằng nào anh cũng ăn hết nửa cái rồi.'),
    L('am', 4, 'them', 'Close enough. Honestly? I just wanted you to say it.', 'Cũng gần đúng. Nói thật nhé? Anh chỉ muốn nghe em nói ra thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'whole lemon cake', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'board-quarrel-gift',
  title: 'Tom có vẻ ghen',
  scene: 'Tối thứ Ba, Tom về sau buổi chơi cờ bàn của Leo ở quảng trường, đứng ở cửa bếp, tay vân vê cuốn sổ.',
  lines: [
    L('qg', 1, 'them', 'Leo said something tonight. At the, um, board games.', 'Tối nay Leo có nói một chuyện. Ở buổi, ừm, chơi cờ bàn.'),
    L('qg', 2, 'them', 'He saw you give somebody a present. A, um, really nice one.', 'Leo thấy em tặng quà cho ai đó. Một món, ừm, rất xịn.'),
    L('qg', 3, 'them', "I'm not angry. I just wondered why I heard it from Leo.", 'Anh không giận. Anh chỉ thắc mắc sao anh lại nghe chuyện đó từ Leo.'),
    L('qg', 4, 'them', 'Is there, um, something I should know?', 'Có, ừm, chuyện gì anh nên biết không?'),
    L('qg', 5, 'you', 'It was only a thank-you. I should have told you myself.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra em phải tự kể với anh.'),
    L('qg', 6, 'you', 'Leo talks too much.', 'Leo nhiều chuyện quá.'),
    L('qg', 7, 'you', 'Is this about the trip to Westbay?', 'Có phải chuyện chuyến đi Westbay không?'),
    L('qg', 8, 'them', "Okay. Next time tell me. Then I don't have to, um, guess.", 'Được. Lần sau kể anh nghe. Để anh khỏi phải, ừm, đoán.'),
    L('qg', 9, 'them', "Leo never makes things up. That's why it, um, stung.", 'Leo chẳng bao giờ bịa chuyện. Vì thế anh mới, ừm, thấy nhói.'),
    L('qg', 10, 'them', 'Westbay? No. Um. The present. Sorry, I mean the present.', 'Westbay á? Không. Ừm. Món quà. Xin lỗi, ý anh là món quà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3)] },
    { kind: 'question', about: id('qg', 2), q: 'Leo đã thấy gì?', options: [{ id: 'give', vi: 'Em tặng quà cho người khác' }, { id: 'get', vi: 'Em nhận quà của người khác' }, { id: 'buy', vi: 'Em mua quà cho Tom' }], answer: 'give', hit: 'gift-why' },
    {
      kind: 'intent',
      ask: [id('qg', 4)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải tự kể', say: id('qg', 5), reply: [id('qg', 8)], right: true },
        { label: 'Bảo Leo nhiều chuyện', say: id('qg', 6), reply: [id('qg', 9)], right: false },
        { label: 'Hỏi có phải vì chuyến đi Westbay', say: id('qg', 7), reply: [id('qg', 10)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'board-cold-gift',
  title: 'Tom đang giận',
  scene: 'Hôm sau. Tom đang dán thông báo đồ thất lạc, không ngẩng lên.',
  lines: [
    L('cg', 1, 'them', "Hi. I'm doing the lost and found.", 'Chào em. Anh đang làm bảng đồ thất lạc.'),
    L('cg', 2, 'them', "One umbrella, one glove. Nobody's come for them.", 'Một cái ô, một chiếc găng. Chưa ai tới nhận.'),
    L('cg', 3, 'them', 'Funny. Some people get presents, and some get, um, lost and found.', 'Buồn cười nhỉ. Có người được tặng quà, có người thì, ừm, nằm ở bảng đồ thất lạc.'),
    L('cg', 4, 'them', 'Sorry. Ignore me. Long day.', 'Xin lỗi. Kệ anh. Hôm nay dài quá.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'board-apology-gift',
  title: 'Xin lỗi Tom',
  scene: 'Tối, Tom đang xếp mấy cuốn sổ cũ lên kệ.',
  lines: [
    L('ag', 1, 'them', "Um. If this is sorry, what's it sorry for?", 'Ừm. Nếu đây là xin lỗi thì xin lỗi vì cái gì?'),
    L('ag', 2, 'them', 'For letting me hear about the present from Leo first.', 'Vì để anh nghe chuyện món quà từ Leo trước.'),
    L('ag', 3, 'them', "Thank you. Um. That's all I needed. Really.", 'Cảm ơn em. Ừm. Anh chỉ cần có vậy. Thật đấy.'),
    L('ag', 4, 'them', "Mm. Sort of. I'll take it.", 'Ừm. Gần như vậy. Anh nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'from Leo first', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'board-quarrel-outing',
  title: 'Tom có vẻ ghen',
  scene: 'Sáng ở bến xe. Tom ghim bảng giờ xe mới, Sam đứng cạnh chờ chuyến số 9.',
  third: 'station',
  lines: [
    L('qo', 1, 'third', 'Timetable changed. Pin it?', 'Giờ xe đổi rồi. Ghim lên nhé?'),
    L('qo', 2, 'third', 'Bus. Five minutes. Bye.', 'Xe buýt. Năm phút. Đi đây.'),
    L('qo', 3, 'them', 'Sam saw you on the number nine yesterday. Up to Westbay.', 'Hôm qua Sam thấy em trên xe số 9. Lên Westbay.'),
    L('qo', 4, 'them', 'With somebody. Um. Not with me. Which is, um, fine.', 'Đi với người khác. Ừm. Không phải với anh. Mà thôi, ừm, không sao.'),
    L('qo', 5, 'them', 'As a kid I was always the one, um, left behind.', 'Hồi nhỏ anh lúc nào cũng là đứa, ừm, bị bỏ lại.'),
    L('qo', 6, 'them', 'So, um. Was it fun? Up there?', 'Thế, ừm. Có vui không? Trên đó ấy?'),
    L('qo', 7, 'you', "Come up with me on Sunday. Marcus's show, then lunch.", 'Chủ nhật lên đó với em nhé. Nghe chương trình của Marcus, rồi đi ăn trưa.'),
    L('qo', 8, 'you', 'Is this about the festival posters?', 'Có phải chuyện mấy tấm áp phích lễ hội không?'),
    L('qo', 9, 'you', 'Sam should mind his own business.', 'Sam nên lo chuyện của mình thì hơn.'),
    L('qo', 10, 'them', "Sunday? Um. Yes. I'll write it down. In big letters.", 'Chủ nhật á? Ừm. Có. Anh ghi vào sổ ngay. Chữ thật to.'),
    L('qo', 11, 'them', 'The posters are fine. Um. I mean the bus.', 'Áp phích ổn mà. Ừm. Ý anh là chuyến xe.'),
    L('qo', 12, 'them', 'Sam says three words a day. He only said it because he cares.', 'Sam mỗi ngày nói có ba chữ. Anh ấy nói ra chỉ vì quan tâm thôi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4), id('qo', 5)] },
    { kind: 'question', about: id('qo', 4), q: 'Tom buồn vì chuyện gì?', options: [{ id: 'other', vi: 'Em lên Westbay với người khác, không phải với anh' }, { id: 'alone', vi: 'Em lên Westbay một mình' }, { id: 'sam', vi: 'Em đi với Sam' }], answer: 'other', hit: 'outing-why' },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Rủ Tom Chủ nhật cùng lên nghe Marcus', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Hỏi có phải chuyện mấy tấm áp phích lễ hội', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Trách Sam nhiều chuyện', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'board-cold-outing',
  title: 'Tom đang giận',
  scene: 'Hôm sau. Tom đứng trước bảng tin, chỉ vào tờ giờ xe mới.',
  lines: [
    L('co', 1, 'them', "The new timetable's up. Did you see?", 'Bảng giờ xe mới dán rồi đấy. Em thấy chưa?'),
    L('co', 2, 'them', 'Number nine, every hour. Plenty of seats, apparently.', 'Xe số 9, mỗi tiếng một chuyến. Nghe nói còn nhiều chỗ lắm.'),
    L('co', 3, 'them', 'Plenty of seats. Just never, um, one next to you.', 'Nhiều chỗ. Chỉ là chẳng bao giờ, ừm, có chỗ cạnh em.'),
    L('co', 4, 'them', "Sorry. Forget it. I've got posters to do.", 'Xin lỗi. Quên đi. Anh còn phải làm áp phích.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'board-apology-outing',
  title: 'Xin lỗi Tom',
  scene: 'Tối. Tom ngồi ở bậc cửa, tay cầm lá thư mới của Marcus chưa bóc.',
  lines: [
    L('ao', 1, 'them', 'Sorry for what, though? Um. I need to hear it.', 'Nhưng xin lỗi vì cái gì? Ừm. Anh cần được nghe.'),
    L('ao', 2, 'them', 'For going up to Westbay with somebody else and not asking me.', 'Vì lên Westbay với người khác mà không rủ anh.'),
    L('ao', 3, 'them', "Okay. Sunday, then. I'll bring the lemon cake.", 'Được. Vậy Chủ nhật nhé. Anh mang bánh chanh.'),
    L('ao', 4, 'them', 'Close. Um. Close enough.', 'Gần đúng. Ừm. Vậy cũng được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'not asking me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'board-quarrel-neglect',
  title: 'Tom có chuyện muốn nói',
  scene: 'Tối. Tom đứng giữa bếp, cuốn sổ trong tay, như sắp phải phát biểu.',
  lines: [
    L('qn', 1, 'them', 'Sorry. I count things, you know that. Five days.', 'Xin lỗi. Anh hay đếm, em biết mà. Năm ngày.'),
    L('qn', 2, 'them', "Five days and, um, we haven't really, um, talked.", 'Năm ngày rồi mà, ừm, hai đứa mình chưa thật sự, ừm, nói chuyện.'),
    L('qn', 3, 'them', "It's like being the new kid again. In my own house.", 'Cứ như lại làm đứa trẻ mới chuyển tới. Ngay trong nhà mình.'),
    L('qn', 4, 'them', 'Have I, um, done something? Just tell me.', 'Anh có, ừm, làm gì sai không? Em cứ nói đi.'),
    L('qn', 5, 'you', "No, Tom. I've been miles away. That's on me, not you.", 'Không đâu Tom. Dạo này em cứ để đầu óc đâu đâu. Lỗi ở em, không phải anh.'),
    L('qn', 6, 'you', "I've been busy. So have you.", 'Em bận. Anh cũng bận mà.'),
    L('qn', 7, 'you', 'Did I forget we were meeting?', 'Em quên hẹn gì à?'),
    L('qn', 8, 'them', "Oh. Okay. Um. Breakfast tomorrow? Six o'clock?", 'Ồ. Được. Ừm. Mai ăn sáng cùng nhé? Sáu giờ?'),
    L('qn', 9, 'them', "Busy. Right. Sorry. Busy is, um, what people say before they go.", 'Bận. Ừ. Xin lỗi. Bận là, ừm, câu người ta hay nói trước khi đi.'),
    L('qn', 10, 'them', 'No meeting. Um. Just me. In the kitchen.', 'Không có hẹn nào. Ừm. Chỉ có anh. Trong bếp.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3)] },
    { kind: 'question', about: id('qn', 2), q: 'Năm ngày qua thì sao?', options: [{ id: 'talk', vi: 'Hai người chưa thật sự nói chuyện' }, { id: 'away', vi: 'Tom đi vắng' }, { id: 'notebook', vi: 'Tom dùng hết năm cuốn sổ' }], answer: 'talk', hit: 'neglect-why' },
    {
      kind: 'intent',
      ask: [id('qn', 4)],
      options: [
        { label: 'Nhận là dạo này mình lơ đãng, lỗi ở mình', say: id('qn', 5), reply: [id('qn', 8)], right: true },
        { label: 'Bảo ai cũng bận', say: id('qn', 6), reply: [id('qn', 9)], right: false },
        { label: 'Hỏi có phải mình quên hẹn', say: id('qn', 7), reply: [id('qn', 10)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'board-cold-neglect',
  title: 'Tom đang giận',
  scene: 'Hôm sau. Bạn vừa ngủ dậy, Tom đang rửa hai cái đĩa.',
  lines: [
    L('cn', 1, 'them', "Oh. Um. You're up.", 'Ồ. Ừm. Em dậy rồi.'),
    L('cn', 2, 'them', 'I watered your plant. It will probably die now. Sorry.', 'Anh tưới cây của em rồi. Chắc giờ nó chết mất. Xin lỗi.'),
    L('cn', 3, 'them', 'I made breakfast for two again. Um. I ate both.', 'Anh lại làm bữa sáng cho hai người. Ừm. Anh ăn cả hai phần.'),
    L('cn', 4, 'them', 'Anyway. Notices. See you later.', 'Thôi. Đi dán thông báo. Gặp em sau.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'board-apology-neglect',
  title: 'Xin lỗi Tom',
  scene: 'Tối. Tom ngồi bên cửa sổ, ngoài trời yên ắng.',
  lines: [
    L('an', 1, 'them', 'Um. Okay. Sorry for which bit?', 'Ừm. Được. Xin lỗi vì chuyện nào?'),
    L('an', 2, 'them', 'For walking past me in my own kitchen for five days.', 'Vì đi ngang qua anh ngay trong bếp nhà mình suốt năm ngày.'),
    L('an', 3, 'them', "Okay. Six o'clock tomorrow. Fresh bread. Don't be late.", 'Được. Sáu giờ sáng mai. Bánh mì nóng. Đừng dậy trễ.'),
    L('an', 4, 'them', "Mm. Near enough. I'll, um, take near enough.", 'Ừm. Gần đúng. Anh, ừm, nhận gần đúng vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'five days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Tom is afraid of being left (nine towns): brought somewhere without a word, he expects bad news. His ums break the line that says it.
const quarrelHome: DramaScene = {
  id: 'board-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Tom vào nhà. Tom ôm chặt xấp thông báo trước ngực, tai đỏ lên, mắt nhìn xuống sàn.',
  lines: [
    { ...L('qh', 1, 'them', 'Oh. Um. This is your house. I thought we were putting up notices.', 'Ồ. Ừm. Đây là nhà em. Anh tưởng mình đi dán thông báo.'), mood: 'nervous' },
    L('qh', 2, 'them', "Sorry. I don't, um, know where to stand.", 'Xin lỗi. Anh không, ừm, biết phải đứng đâu.'),
    { ...L('qh', 3, 'them', 'Is this, um, where you tell me something bad?', 'Có phải, ừm, em đưa anh tới đây để báo tin không vui?'), mood: 'scared' },
    L('qh', 4, 'them', "You can just say it. I'd, um, rather know.", 'Em cứ nói đi. Anh, ừm, thà biết còn hơn.'),
    L('qh', 5, 'you', "It's nothing bad. I wanted time with you. I should've asked.", 'Không có tin xấu nào cả. Em muốn ở bên anh thôi. Lẽ ra em phải hỏi.'),
    L('qh', 6, 'you', "It's a surprise. Wait and see.", 'Bất ngờ mà. Chờ rồi biết.'),
    L('qh', 7, 'you', 'Tom, stop worrying and come in.', 'Tom, thôi lo đi, vào nhà nào.'),
    { ...L('qh', 8, 'them', "Oh. Okay. That's, um, nice, actually. Can the door stay open?", 'Ồ. Được. Vậy, ừm, cũng vui mà. Để cửa mở được không?'), mood: 'gentle' },
    { ...L('qh', 9, 'them', 'We moved nine times when I was a kid. It was always, um, a surprise.', 'Hồi nhỏ nhà anh dọn đi chín lần. Lần nào cũng, ừm, bất ngờ.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "I can't just stop. Sorry. I'm, um, going to go.", 'Anh đâu thể thôi lo được. Xin lỗi. Anh, ừm, đi đây.'), mood: 'hurt' },
    { ...L('qh', 11, 'them', 'Could you, um, tell me what happens now?', 'Em nói cho anh biết, ừm, giờ thì sao được không?'), mood: 'nervous' },
    L('qh', 12, 'you', "Tea, if you want it. I'm sorry I scared you, Tom.", 'Uống trà, nếu anh muốn. Em xin lỗi vì làm anh sợ, Tom.'),
    L('qh', 13, 'you', "Why can't you just trust me?", 'Sao anh không tin em được vậy?'),
    { ...L('qh', 14, 'them', 'Tea. Okay. I can do tea. Thank you for, um, telling me.', 'Trà. Được. Uống trà thì được. Cảm ơn em đã, ừm, nói cho anh biết.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', 'I do. I just, um, need to know things. Good night.', 'Anh tin chứ. Chỉ là anh, ừm, cần được biết. Chúc em ngủ ngon.'), mood: 'hurt' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Tom đang sợ điều gì?', options: [{ id: 'bad', vi: 'Bạn đưa Tom về để báo tin xấu' }, { id: 'late', vi: 'Hai người dán thông báo trễ' }, { id: 'dirty', vi: 'Giày của Tom làm bẩn sàn nhà' }], answer: 'bad', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Giữ bí mật: bất ngờ, chờ rồi biết', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nói không có tin xấu, chỉ muốn ở bên Tom, lẽ ra phải hỏi', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Bảo Tom thôi lo đi mà vào nhà', say: id('qh', 7), reply: [id('qh', 10)], right: false },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Mời trà nếu Tom muốn, xin lỗi vì làm Tom sợ', say: id('qh', 12), reply: [id('qh', 14)], right: true },
        { label: 'Trách Tom sao không tin bạn', say: id('qh', 13), reply: [id('qh', 15)], right: false },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'board-cold-home',
  title: 'Tom còn giận',
  scene: 'Hôm sau, Tom ghim thông báo lên bảng, ghim xong lại gỡ ra ghim lại.',
  lines: [
    { ...L('ch', 1, 'them', 'Oh. Um. Morning. Mind the pins.', 'Ồ. Ừm. Chào em. Coi chừng đinh ghim.'), mood: 'nervous' },
    L('ch', 2, 'them', "The choir's on Friday now. Not, um, Thursday.", 'Giờ dàn hợp xướng tập thứ Sáu. Không phải, ừm, thứ Năm.'),
    L('ch', 3, 'them', 'I always write the place on a notice. So nobody, um, gets scared.', 'Thông báo nào anh cũng ghi rõ địa điểm. Để không ai, ừm, phải sợ.'),
    L('ch', 4, 'them', "Anyway. I've, um, got ten more.", 'Thôi. Anh, ừm, còn mười tờ nữa.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'board-apology-home',
  title: 'Xin lỗi Tom',
  scene: 'Tom gấp cuốn sổ lại, giữ một ngón tay ở đúng trang đang mở.',
  lines: [
    { ...L('ah', 1, 'them', 'I wrote down what I, um, hoped you would say. You go first.', 'Anh đã ghi ra câu mà anh, ừm, mong em nói. Em nói trước đi.'), mood: 'sad' },
    L('ah', 2, 'them', "You didn't tell me what was happening.", 'Em không nói cho anh biết đang có chuyện gì.'),
    { ...L('ah', 3, 'them', "That's, um, what I wrote. Look. Thank you.", 'Đó, ừm, đúng câu anh ghi. Em xem này. Cảm ơn em.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "It's not what I wrote, but I, um, like it. Tell me next time.", 'Không giống câu anh ghi, nhưng anh, ừm, thích. Lần sau nói anh biết nhé.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'what was happening', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'board-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Tom đang vội, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hi. Sorry, the volunteers are waiting for me at Grace's.", 'Chào em. Xin lỗi, nhóm tình nguyện đang chờ anh ở nhà bà Grace.'),
    L('c1', 2, 'them', "Maybe tonight. Or, um, maybe not. We'll see.", 'Có lẽ tối nay. Hoặc, ừm, có lẽ không. Để xem.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Ai đang chờ Tom?', options: [{ id: 'volunteers', vi: 'Nhóm tình nguyện, ở nhà bà Grace' }, { id: 'grace', vi: 'Bà Grace, ở quán cà phê' }, { id: 'meeting', vi: 'Buổi họp tổ dân phố' }], answer: 'volunteers', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'board-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Tom đang gỡ mấy tờ thông báo ướt xuống, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. The rain got into the board again.", 'Ồ, em đấy à. Mưa lại lọt vào bảng tin.'),
    L('c2', 2, 'them', "I've got every notice to redo. Don't wait for me.", 'Anh phải làm lại hết thông báo. Đừng đợi anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Bảng tin bị sao?', options: [{ id: 'rain', vi: 'Mưa làm ướt thông báo' }, { id: 'wind', vi: 'Gió thổi bay thông báo' }, { id: 'cat', vi: 'Con mèo xé thông báo' }], answer: 'rain', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'board-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Tom đang ghi lịch tháng sau vào cuốn sổ mới.',
  lines: [
    L('bt', 1, 'them', "Grace asked when my birthday is. Um. I didn't say.", 'Bà Grace hỏi sinh nhật anh là khi nào. Ừm. Anh không nói.'),
    L('bt', 2, 'them', 'Honestly? We moved so much that nobody ever knew it.', 'Nói thật nhé? Nhà anh chuyển đi nhiều quá, nên chẳng ai biết ngày đó cả.'),
    L('bt', 3, 'them', "It's the seventeenth of June. Not that it, um, matters.", 'Là ngày mười bảy tháng Sáu. Cũng chẳng, ừm, quan trọng gì.'),
    L('bt', 4, 'them', 'Please, no speeches. Just, um, be there.', 'Làm ơn, đừng phát biểu gì. Chỉ cần, ừm, em ở đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3), id('bt', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Tom',
          line: id('bt', 3),
          answer: '06-17',
          options: [
            { value: '06-17', label: '17 tháng 6' },
            { value: '06-07', label: '7 tháng 6' },
            { value: '07-17', label: '17 tháng 7' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'board-birthday-day',
  title: 'Sinh nhật Tom',
  scene: 'Ngày mười bảy tháng Sáu. Bạn mang tới một cuốn sổ mới và một cái bánh chanh.',
  lines: [
    L('bd', 1, 'them', 'You remembered? Um. You actually remembered.', 'Em nhớ á? Ừm. Em nhớ thật à.'),
    L('bd', 2, 'them', 'Nine towns, and nobody ever knew. And now you.', 'Chín thị trấn, chưa ai từng biết. Vậy mà giờ có em.'),
    L('bd', 3, 'you', 'Happy birthday, Tom. Page one is yours.', 'Chúc mừng sinh nhật, Tom. Trang đầu là của anh.'),
    L('bd', 4, 'them', "I'm writing today on page one. In big letters.", 'Anh sẽ ghi hôm nay vào trang đầu. Chữ thật to.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3), id('bd', 4)] },
    { kind: 'question', about: id('bd', 4), q: 'Tom định ghi gì vào trang đầu?', options: [{ id: 'today', vi: 'Ngày hôm nay' }, { id: 'list', vi: 'Danh sách việc tuần sau' }, { id: 'speech', vi: 'Một bài phát biểu' }], answer: 'today', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'board-separation',
  title: 'Tom muốn nói chuyện nghiêm túc',
  scene: 'Tối, Tom ngồi đối diện bạn, tờ giấy ghi sẵn mấy dòng trên bàn mà anh không nhìn tới.',
  lines: [
    L('sp', 1, 'them', "I've, um, been thinking. Sorry. I've thought about it a lot.", 'Anh đã, ừm, suy nghĩ. Xin lỗi. Anh đã nghĩ về chuyện này nhiều lắm.'),
    L('sp', 2, 'them', "I'm going to stay at the inn for a while. Just a while.", 'Anh sẽ ra ở nhà trọ một thời gian. Chỉ một thời gian thôi.'),
    L('sp', 3, 'them', 'I used to pack a bag every summer. I, um, packed it again.', 'Hồi xưa hè nào anh cũng xếp sẵn một túi đồ. Anh, ừm, lại xếp nó rồi.'),
    L('sp', 4, 'you', "Tom, please. Let's not decide anything tonight.", 'Tom, đừng mà. Tối nay mình đừng quyết định gì cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Tom sẽ ở đâu?', options: [{ id: 'inn', vi: 'Nhà trọ trong thị trấn' }, { id: 'grace', vi: 'Nhà bà Grace' }, { id: 'marcus', vi: 'Ở Westbay với Marcus' }], answer: 'inn', hit: 'separation-q' },
    { kind: 'say', lines: [id('sp', 4)] },
  ],
};

const mediation: DramaScene = {
  id: 'board-mediation',
  title: 'Marcus ngồi ở giữa',
  scene: 'Phòng thu Bay FM ở Westbay, sau chương trình Chủ nhật. Marcus tắt micro, kéo ghế ngồi giữa hai người.',
  third: 'marcus',
  lines: [
    L('md', 1, 'third', "Right. The microphone's off. I'm much worse at this without it.", 'Rồi. Micro tắt rồi. Không có nó tôi kém hẳn khoản này.'),
    L('md', 2, 'third', "Tom writes me everything he can't say out loud.", 'Tom viết cho tôi mọi điều cậu ấy không nói thành lời được.'),
    L('md', 3, 'third', "So I'll say one thing for him. He's scared you'll leave.", 'Nên tôi nói hộ cậu ấy một điều. Cậu ấy sợ chị sẽ bỏ đi.'),
    L('md', 4, 'them', "I'm not asking for much. Um. Just tell me your plans.", 'Anh không đòi hỏi nhiều. Ừm. Chỉ cần em nói cho anh biết em định làm gì.'),
    L('md', 5, 'them', "Then I don't, um, sit there guessing if you're staying.", 'Để anh khỏi, ừm, ngồi đoán xem em có ở lại không.'),
    L('md', 6, 'third', "There. Twenty years of letters, and that's the clearest he's been.", 'Đấy. Hai mươi năm viết thư, chưa lần nào cậu ấy nói rõ được như thế.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Marcus', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Tom', lines: [id('md', 4), id('md', 5)], key: id('md', 5) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 5), q: 'Tom cần điều gì?', options: [{ id: 'plans', vi: 'Được biết em định làm gì, khỏi phải đoán em có ở lại không' }, { id: 'quiet', vi: 'Được ở một mình một thời gian' }, { id: 'move', vi: 'Chuyển lên Westbay sống' }], answer: 'plans', hit: 'mediation-need' },
    { kind: 'question', about: id('md', 3), q: 'Marcus nói Tom sợ điều gì?', options: [{ id: 'leave', vi: 'Em sẽ bỏ đi' }, { id: 'speech', vi: 'Phải phát biểu trước đám đông' }, { id: 'phone', vi: 'Phải nói chuyện điện thoại' }], answer: 'leave', hit: 'mediation-fear' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `board-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Tom vẫn ra dán thông báo như mọi sáng.',
  ['I still bought bread for two this morning. Um. Habit.', 'Sáng nay anh vẫn mua bánh mì cho hai người. Ừm. Thói quen.'],
  ['So, um. What happens now?', 'Thế, ừm. Giờ mình tính sao?'],
  ["Let's take the papers back. I want to try again.", 'Mình rút lại giấy tờ đi. Em muốn thử lại.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này lại tốt hơn cho cả hai.'],
  ['Okay. Um. Slowly, though. Let me breathe first.', 'Được. Ừm. Nhưng từ từ thôi. Để anh thở cái đã.'],
  ["Maybe. Sorry. I hope you're right.", 'Có lẽ. Xin lỗi. Mong là em đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Tom ngồi ở bậc cửa phòng sinh hoạt chung, tay cầm một lá thư.',
  ["Marcus wrote. Three pages. I haven't, um, opened it yet.", 'Marcus viết thư. Ba trang. Anh chưa, ừm, bóc ra.'],
  ['What do I, um, tell him?', 'Anh, ừm, viết gì cho cậu ấy đây?'],
  ["Tell him we're trying again. I want us back.", 'Anh viết là mình đang thử lại. Em muốn mình quay về với nhau.'],
  ["Tell Marcus the truth. It's over.", 'Cứ viết thật cho Marcus. Hết rồi.'],
  ["Then I'll write tonight. In big letters.", 'Vậy tối nay anh viết. Chữ thật to.'],
  ["I'll write it. It'll take me, um, a week.", 'Anh sẽ viết. Chắc mất, ừm, cả tuần.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Tom đứng trước bảng tin, tay cầm một tờ giấy chưa ghim.',
  ["Tomorrow it's all signed. I, um, don't know where to pin that.", 'Mai là ký xong hết. Anh, ừm, chẳng biết ghim chuyện đó vào đâu.'],
  ['Is there, um, anything you want to say?', 'Em có, ừm, điều gì muốn nói không?'],
  ["Don't let it go through. Stay, Tom. Please.", 'Đừng để giấy tờ có hiệu lực. Ở lại đi Tom. Làm ơn.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ['I hoped you would say that. I, um, really hoped.', 'Anh đã mong em nói vậy. Anh, ừm, mong lắm.'],
  ['We did. Um. Take care of yourself.', 'Ừ, mình đã cố. Ừm. Em giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'board-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Tom đứng lần cuối trước bảng tin, sáng sớm, phố còn vắng.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, um, you're still on my volunteer list.", 'Dù thế nào, ừm, tên em vẫn nằm trong danh sách tình nguyện của anh.'),
    L('pt', 2, 'them', 'Saturday mornings, if you want. Grace still asks about you.', 'Sáng thứ Bảy, nếu em muốn. Bà Grace vẫn hỏi thăm em.'),
    L('pt', 3, 'you', 'Thank you, Tom. For all of it.', 'Cảm ơn anh, Tom. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Tom vẫn mời em làm gì?', options: [{ id: 'volunteer', vi: 'Đi tình nguyện vào sáng thứ Bảy' }, { id: 'bread', vi: 'Ăn sáng bánh mì lúc sáu giờ' }, { id: 'radio', vi: 'Lên Westbay nghe Marcus' }], answer: 'volunteer', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'board-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một buổi chiều mưa. Bạn ghé phòng sinh hoạt chung, Tom đang tập bài phát biểu trước dãy ghế trống.',
  lines: [
    L('rc', 1, 'them', 'Funny. I still look at the same chair when I practice.', 'Buồn cười thật. Lúc tập anh vẫn nhìn đúng cái ghế đó.'),
    L('rc', 2, 'them', 'First seat, left side. Someone promised me once. Every time.', 'Ghế đầu, phía bên trái. Có người từng hứa với anh. Lần nào cũng vậy.'),
    L('rc', 3, 'them', "I've, um, missed having somebody there to look at.", 'Anh, ừm, nhớ cảm giác có ai đó ở đó để nhìn vào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Tom đang nhắc lại chuyện gì?', options: [{ id: 'front-row', vi: 'Lời hứa ngồi hàng ghế đầu mỗi lần anh phát biểu' }, { id: 'picnic', vi: 'Buổi dã ngoại theo kế hoạch trong sổ' }, { id: 'cake', vi: 'Cái bánh chanh dưới trời sao' }], answer: 'front-row', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'board',
  mediator: 'marcus',
  birthdayDate: '06-17',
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
      you: [L('ex', 1, 'them', "Oh. Hi. I'm, um, just doing the notices.", 'Ồ. Chào. Anh, ừm, đang dán thông báo thôi.'), L('ex', 2, 'them', "There's a lost umbrella, if it's yours. Sorry. Never mind.", 'Có cái ô thất lạc, nếu là của em. Xin lỗi. Thôi bỏ đi.')],
      them: [L('ex', 3, 'them', 'Hi. I, um, still write your name in my notebook. By mistake.', 'Chào em. Anh, ừm, vẫn lỡ tay ghi tên em vào sổ.'), L('ex', 4, 'them', "I'm doing better. Honestly. Thanks for asking.", 'Anh đỡ hơn rồi. Thật đấy. Cảm ơn em đã hỏi.')],
      kind: [L('ex', 5, 'them', "Hey! You're still on my volunteer list, you know.", 'Này! Em vẫn có tên trong danh sách tình nguyện của anh đấy.'), L('ex', 6, 'them', 'Saturday morning, the usual. Grace asks about you every week.', 'Sáng thứ Bảy, như mọi khi. Tuần nào bà Grace cũng hỏi thăm em.')],
    },
    reconcile,
  },
};
