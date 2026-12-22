// Lily's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Lily works weekdays at the Loom
// design studio up in Westbay (docs/city.md: Vivian, the creative director, is her demanding but fair boss) and still
// feels like the new girl; so when she is upset she says it in a rush while a work call cuts in: two talks at once,
// Vivian's on the phone and hers to him (docs/marriage-plan.md §5). Her own kind of hurt comes from her canon: she came
// to town knowing nobody and sat alone on a bench (data/stories/park.ts park-7) until he asked if she was okay
// (townStories park-1); her jealousy is the fear of being left out and new again, her anger is the rush and then "Sorry,
// that came out fast. But…" (data/city/seasonsB.ts), and the sign of it is her hand: before a big day she writes her
// number on it and, under it, his name (data/romance/park.ts date 3). Sarah, her friend who told her to turn the phone
// off at seven (data/scenes/events.ts ev-dinner-2) and who draws three columns for every hard choice (seasonsB), sits
// the two down during a separation. Since her route (2026-12-06, data/romance/park.ts): her mother left when she was
// seven and she learned to leave first, so her hurt in married life is that old fear coming back (a separation is her
// "leaving first again"), and the last of a filing's three days is at the bus stop, as the night of the crisis was.
//
// Her lines: her own Gemini voice (one clip each, connected); the learner's: a browser voice of his sex, no clip
// (docs/marriage-plan.md §9); Vivian's: the browser voice (a Westbay person, no clip); Sarah's: her own Gemini voice.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-park-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-park-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'park-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Tối, Lily vừa về chuyến xe số 9, vừa cởi giày vừa nói một mạch.',
  lines: [
    { ...L('p1', 1, 'them', "Sorry, I'm talking fast. The bus took forever tonight.", 'Xin lỗi, em nói nhanh quá. Tối nay xe buýt đi lâu kinh khủng.'), mood: 'flustered', outfit: 'work' },
    L('p1', 2, 'them', 'Okay, listen. Tomorrow at six, meet me on the pier by the lake.', 'Được rồi, nghe này. Mai sáu giờ, mình gặp nhau ở cầu câu bên hồ nhé.'),
    { ...L('p1', 3, 'them', 'Pip wants to see his fish friends again. And so do I.', 'Pip muốn gặp lại mấy người bạn cá của nó. Em cũng muốn.'), mood: 'happy' },
    L('p1', 4, 'them', 'My phone stays in my bag. I promise.', 'Điện thoại em để yên trong túi. Em hứa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Lily ở đâu',
          line: id('p1', 2),
          answer: 'pier',
          options: [
            { value: 'pier', label: 'Cầu câu bên hồ' },
            { value: 'park', label: 'Công viên' },
            { value: 'square', label: 'Quảng trường' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'park-promise-2',
  title: 'Hẹn ở chuyến xe về',
  scene: 'Sáng sớm, Lily đứng ở cửa, túi đồ đi làm trên vai, nói vội trước khi chạy ra xe.',
  lines: [
    { ...L('p2', 1, 'them', "Vivian said my posters go to print. I can't stop smiling.", 'Vivian bảo mấy tấm áp phích của em được đem in. Em cứ cười mãi.'), mood: 'excited', outfit: 'work' },
    L('p2', 2, 'them', 'So tomorrow, meet me at the bus stop when the nine gets in.', 'Vậy mai, lúc xe số 9 về, anh ra bến xe buýt đón em nhé.'),
    L('p2', 3, 'them', 'Then we walk Pip home the long way, past the lake.', 'Rồi mình dắt Pip về theo đường vòng, qua hồ.'),
    { ...L('p2', 4, 'them', 'I want you to be the first one to see them.', 'Em muốn anh là người đầu tiên được xem chúng.'), mood: 'love' },
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Lily ở đâu',
          line: id('p2', 2),
          answer: 'stop',
          options: [
            { value: 'stop', label: 'Bến xe buýt' },
            { value: 'shop', label: 'Cửa hàng' },
            { value: 'square', label: 'Quảng trường' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'park-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới cầu câu đúng giờ. Lily đã ở đó, Pip đang nhìn chằm chằm xuống nước.',
  lines: [
    { ...L('k1', 1, 'them', 'You came! Pip, look, he came!', 'Anh tới rồi! Pip, nhìn kìa, anh tới rồi!'), mood: 'happy', outfit: 'work' },
    L('k1', 2, 'them', 'I left the studio at four. Four! I never leave at four.', 'Em rời xưởng lúc bốn giờ. Bốn giờ đấy! Em chưa bao giờ về lúc bốn giờ.'),
    { ...L('k1', 3, 'them', 'This is the part of the week I wait for.', 'Đây là lúc trong tuần em mong nhất.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Lily rời chỗ làm lúc mấy giờ?', options: [{ id: 'four', vi: '4 giờ' }, { id: 'fourforty', vi: '4 giờ 40' }, { id: 'five', vi: '5 giờ' }], answer: 'four', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'park-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn chờ ở bến xe. Xe số 9 về, Lily bước xuống, ôm một ống giấy to.',
  lines: [
    { ...L('k2', 1, 'them', 'There you are. The nine was early for once.', 'Anh đây rồi. Hiếm lắm mới có hôm xe số 9 về sớm.'), mood: 'happy', outfit: 'work' },
    { ...L('k2', 2, 'them', 'Look. Three posters, for the night market at the harbour.', 'Nhìn này. Ba tấm áp phích, cho chợ đêm ở bến cảng.'), mood: 'proud' },
    L('k2', 3, 'them', 'Vivian kept my lettering. Every letter is drawn by hand.', 'Vivian giữ nguyên phần chữ của em. Chữ nào cũng vẽ tay.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 3), q: 'Vivian giữ nguyên điều gì?', options: [{ id: 'letters', vi: 'Phần chữ vẽ tay của Lily' }, { id: 'lanterns', vi: 'Mấy cái lồng đèn của Lily' }, { id: 'colours', vi: 'Màu xanh của Lily' }], answer: 'letters', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'park-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Tối hôm sau, Lily ngồi ở bàn bếp, điện thoại kẹp trên vai: Vivian gọi về bản in.',
  third: 'vivian',
  lines: [
    { ...L('qm', 1, 'them', "Hang on, it's Vivian. Sorry. Yes, I'm here.", 'Chờ chút, Vivian gọi. Xin lỗi anh. Dạ, em nghe đây.'), mood: 'angry', outfit: 'work' },
    L('qm', 2, 'them', "You weren't at the pier. Pip and I waited until it got dark.", 'Anh không có ở cầu câu. Em với Pip đợi tới lúc trời tối.'),
    { ...L('qm', 3, 'them', "Sorry, that came out fast. But you weren't there.", 'Xin lỗi, em nói nhanh quá. Nhưng anh đã không tới.'), mood: 'sad' },
    L('qm', 4, 'third', 'Lily, the printer wants the files by nine tomorrow.', 'Lily, bên in cần file trước chín giờ sáng mai.'),
    L('qm', 5, 'third', 'Not the lanterns, the letters. Check the letters again.', 'Không phải lồng đèn, mà là phần chữ. Kiểm lại phần chữ nhé.'),
    L('qm', 6, 'third', "That's all. Go and have your evening.", 'Vậy thôi. Đi nghỉ tối đi em.'),
    L('qm', 7, 'them', "Okay, she's gone. So? Say something.", 'Rồi, chị ấy cúp máy rồi. Sao? Anh nói gì đi.'),
    L('qm', 8, 'you', "You waited in the dark, and I didn't come. I'm sorry.", 'Em đợi tới tối mà anh không tới. Anh xin lỗi.'),
    L('qm', 9, 'you', 'I thought you said the park, not the pier.', 'Anh tưởng em nói công viên chứ không phải cầu câu.'),
    L('qm', 10, 'you', "You're always on the phone anyway.", 'Đằng nào em cũng suốt ngày nghe điện thoại mà.'),
    { ...L('qm', 11, 'them', 'Thank you. I just hate waiting on my own. I did enough of that.', 'Cảm ơn anh. Em chỉ ghét phải đợi một mình. Em đợi như thế đủ rồi.'), mood: 'sad' },
    { ...L('qm', 12, 'them', 'I said the pier. Twice. I even wrote it on my hand.', 'Em nói cầu câu. Hai lần. Em còn viết lên tay nữa.'), mood: 'pout' },
    { ...L('qm', 13, 'them', "That was work. This is us. It's not the same thing.", 'Đó là công việc. Còn đây là hai đứa mình. Không giống nhau.'), mood: 'serious' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Lily nói với bạn', lines: [id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Vivian trong điện thoại', lines: [id('qm', 4), id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là để Lily đợi tới tối, xin lỗi', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Bảo là tưởng hẹn chỗ khác', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Trách Lily suốt ngày nghe điện thoại', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'park-cold-missed',
  title: 'Lily đang giận',
  scene: 'Sáng hôm sau nữa. Lily buộc dây giày chạy, nói rất ít.',
  lines: [
    { ...L('cm', 1, 'them', "Morning. Pip's been out already.", 'Chào buổi sáng. Pip được dắt đi rồi.'), mood: 'pout' },
    L('cm', 2, 'them', "There's tea in the pot. The honey's on the table.", 'Trà trong ấm. Mật ong trên bàn.'),
    L('cm', 3, 'them', "It's fine. Pip and I watched the fish until dark.", 'Không sao. Em với Pip ngắm cá tới tối mà.'),
    L('cm', 4, 'them', "Anyway. I'll miss the nine.", 'Thôi. Em sắp lỡ chuyến số 9 rồi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'park-apology-missed',
  title: 'Xin lỗi Lily',
  scene: 'Tối, Lily ngồi trên bậc cửa, Pip nằm gác đầu lên chân cô.',
  lines: [
    { ...L('am', 1, 'them', 'Sorry for what? Say it slowly. I talk fast enough for two.', 'Xin lỗi vì cái gì? Nói chậm thôi. Em nói nhanh đủ cho cả hai rồi.'), mood: 'serious' },
    L('am', 2, 'them', 'For leaving me and Pip on the pier until dark.', 'Vì để em với Pip ở cầu câu tới tận lúc trời tối.'),
    { ...L('am', 3, 'them', 'Okay. Come here. Pip forgives you first, then me.', 'Được rồi. Lại đây. Pip tha cho anh trước, rồi tới em.'), mood: 'gentle' },
    { ...L('am', 4, 'them', 'Close enough. Pip says that will do.', 'Cũng gần đúng. Pip bảo vậy là được.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'on the pier', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'park-quarrel-gift',
  title: 'Lily có vẻ ghen',
  scene: 'Tối, Lily vừa về, máy tính còn mở: cuộc gọi với Vivian chưa xong.',
  third: 'vivian',
  lines: [
    { ...L('qg', 1, 'them', 'Hold on, Vivian, two seconds. Sorry.', 'Chị Vivian chờ em hai giây. Xin lỗi chị.'), mood: 'flustered', outfit: 'work' },
    { ...L('qg', 2, 'them', 'You gave somebody a present. A really nice one, people said.', 'Anh tặng quà cho ai đó. Nghe người ta nói là quà đẹp lắm.'), mood: 'sad' },
    L('qg', 3, 'them', 'I heard it on the bus, from people I hardly know.', 'Em nghe chuyện đó trên xe buýt, từ mấy người em gần như không quen.'),
    L('qg', 4, 'third', 'Lily, are you still there? The client wants green, not blue.', 'Lily, em còn đó không? Khách muốn màu xanh lá, không phải xanh dương.'),
    L('qg', 5, 'third', 'Bay green. Not swimming pool green. You know what I mean.', 'Xanh màu vịnh. Không phải xanh bể bơi. Em hiểu ý chị mà.'),
    L('qg', 6, 'them', "Sorry. She's on mute. So, a present?", 'Xin lỗi. Em tắt tiếng rồi. Vậy, quà à?'),
    L('qg', 7, 'you', 'It was only a thank-you. I should have told you first.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra anh phải kể với em trước.'),
    L('qg', 8, 'you', 'Who told you that? People here talk too much.', 'Ai kể với em vậy? Ở đây người ta nhiều chuyện quá.'),
    L('qg', 9, 'you', 'Is this about my trip to Westbay?', 'Có phải chuyện anh đi Westbay không?'),
    { ...L('qg', 10, 'them', 'Okay. When strangers tell me things, I feel new here again.', 'Được. Mỗi lần người lạ kể chuyện cho em, em lại thấy mình như người mới đến.'), mood: 'sad' },
    L('qg', 11, 'them', "That's not the point. I don't want to hear it from them.", 'Đó không phải chuyện chính. Em không muốn nghe chuyện đó từ họ.'),
    { ...L('qg', 12, 'them', "Westbay? No, the present. Sorry, I'm going too fast.", 'Westbay á? Không, chuyện món quà. Xin lỗi, em nói nhanh quá.'), mood: 'confused' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Lily nói với bạn', lines: [id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Vivian trong máy tính', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Hỏi ai đã kể chuyện đó', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Hỏi có phải vì chuyến đi Westbay', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'park-cold-gift',
  title: 'Lily đang giận',
  scene: 'Hôm sau. Lily đặt cốc trà xuống trước mặt bạn, không nói gì nhiều.',
  lines: [
    { ...L('cg', 1, 'them', 'Your tea. Green, with honey.', 'Trà của anh. Trà xanh, có mật ong.'), mood: 'pout' },
    L('cg', 2, 'them', "I'm fine. Just a long day at the studio.", 'Em ổn. Chỉ là một ngày dài ở xưởng thôi.'),
    L('cg', 3, 'them', 'Nobody brings me flowers. I grow my own, so it is fine.', 'Chẳng ai tặng hoa cho em cả. Em tự trồng, nên cũng không sao.'),
    L('cg', 4, 'them', 'Drink it before Pip does.', 'Uống đi kẻo Pip uống mất.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'park-apology-gift',
  title: 'Xin lỗi Lily',
  scene: 'Tối, Lily ngồi bên luống hướng dương sau nhà, cốc trà đã nguội.',
  lines: [
    { ...L('ag', 1, 'them', 'Go on, then. What are you sorry for?', 'Nói đi. Anh xin lỗi vì cái gì?'), mood: 'serious' },
    L('ag', 2, 'them', 'For letting me hear it from strangers on the bus.', 'Vì để em nghe chuyện đó từ người lạ trên xe buýt.'),
    { ...L('ag', 3, 'them', 'Okay. Next time, I hear it from you. Deal?', 'Được. Lần sau em được nghe từ anh. Chốt nhé?'), mood: 'gentle' },
    L('ag', 4, 'them', 'Something like that. It will do for tonight.', 'Đại loại vậy. Tối nay thế là được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'on the bus', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'park-quarrel-outing',
  title: 'Lily có vẻ ghen',
  scene: 'Lily đi làm về, vừa vào cửa điện thoại đã reo: Vivian gọi về buổi họp sáng mai.',
  third: 'vivian',
  lines: [
    { ...L('qo', 1, 'them', "Sorry, it's Vivian again. One minute.", 'Xin lỗi, lại là Vivian. Một phút thôi.'), mood: 'flustered', outfit: 'work' },
    L('qo', 2, 'them', 'Sam said you took the nine up to Westbay. With someone else.', 'Sam bảo anh đi xe số 9 lên Westbay. Đi với người khác.'),
    { ...L('qo', 3, 'them', 'And I was right there, on my bench by the fountain, alone.', 'Mà em ở ngay trên đó, trên chiếc ghế cạnh đài phun nước, một mình.'), mood: 'sad' },
    L('qo', 4, 'third', 'Lily, the meeting is at nine thirty now, not ten.', 'Lily, buổi họp giờ là chín rưỡi, không phải mười giờ.'),
    L('qo', 5, 'third', 'Bring the market posters. All three, please.', 'Mang mấy tấm áp phích chợ đêm theo. Cả ba tấm nhé.'),
    L('qo', 6, 'them', 'So what was so great up there?', 'Vậy trên đó có gì hay lắm à?'),
    L('qo', 7, 'you', "Next time I go up, I'll find your bench. Lunch together.", 'Lần sau anh lên, anh sẽ tìm tới ghế của em. Mình ăn trưa cùng nhau.'),
    L('qo', 8, 'you', 'Is this about Pip chewing my shoes?', 'Có phải chuyện con Pip gặm giày anh không?'),
    L('qo', 9, 'you', "You go up every day. Why can't I go up once?", 'Ngày nào em cũng lên đó. Sao anh không được đi một lần?'),
    L('qo', 10, 'them', "My bench, one o'clock. I'll save you half my sandwich.", 'Ghế của em, một giờ trưa. Em để dành cho anh nửa cái bánh kẹp.'),
    L('qo', 11, 'them', "Pip? No. I'm talking about the bus.", 'Pip á? Không. Em đang nói chuyện xe buýt.'),
    { ...L('qo', 12, 'them', "Because you didn't go with me. That is the whole thing.", 'Vì anh không đi với em. Chuyện chỉ có vậy.'), mood: 'pout' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Lily nói với bạn', lines: [id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Vivian trong điện thoại', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Hứa lần sau lên sẽ tìm Lily, ăn trưa cùng', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Hỏi có phải chuyện con Pip gặm giày', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Cãi là Lily ngày nào cũng lên đó', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'park-cold-outing',
  title: 'Lily đang giận',
  scene: 'Hôm sau. Lily đứng ở cửa, tay cầm hộp cơm trưa.',
  lines: [
    L('co', 1, 'them', "The nine's late again. Typical.", 'Xe số 9 lại trễ. Lúc nào chả thế.'),
    L('co', 2, 'them', 'Theo says hello, by the way.', 'À, Theo gửi lời chào anh.'),
    { ...L('co', 3, 'them', 'I ate lunch on my own again. Nothing new there.', 'Em lại ăn trưa một mình. Có gì lạ đâu.'), mood: 'sad' },
    L('co', 4, 'them', "I'd better run. Bye, Pip.", 'Em phải chạy đây. Tạm biệt Pip.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'park-apology-outing',
  title: 'Xin lỗi Lily',
  scene: 'Tối. Lily ngồi ở bến xe, vừa xuống chuyến số 9, chưa muốn về.',
  lines: [
    { ...L('ao', 1, 'them', 'Pip, sit. Good boy. Now, sorry for which part?', 'Pip, ngồi. Ngoan. Giờ thì, xin lỗi vì phần nào?'), mood: 'serious' },
    L('ao', 2, 'them', 'For going up to Westbay with someone else, and not with me.', 'Vì lên Westbay với người khác, mà không phải với em.'),
    { ...L('ao', 3, 'them', "Okay. Tuesday, my bench, one o'clock. Don't be late.", 'Được. Thứ Ba, ghế của em, một giờ trưa. Đừng có trễ.'), mood: 'gentle' },
    L('ao', 4, 'them', 'Mm. Near enough.', 'Ừm. Cũng gần đúng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'with someone else', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'park-quarrel-neglect',
  title: 'Lily có chuyện muốn nói',
  scene: 'Tối muộn, Lily ngồi ôm gối trên ghế. Điện thoại rung: Vivian gọi.',
  third: 'vivian',
  lines: [
    L('qn', 1, 'them', "Sorry, it's the studio. Just a second.", 'Xin lỗi, xưởng gọi. Một giây thôi.'),
    L('qn', 2, 'them', "All week, you haven't asked me if I'm okay. Not once.", 'Cả tuần nay anh chưa hỏi em có ổn không. Một lần cũng không.'),
    L('qn', 3, 'them', "That's how we started. You asked. Now you just walk past.", 'Mình bắt đầu từ đó mà. Anh đã hỏi. Giờ anh chỉ đi ngang qua.'),
    L('qn', 4, 'third', "Lily, sorry, I know it's late. Did the proofs come back?", 'Lily, xin lỗi, chị biết là muộn rồi. Bản in thử về chưa em?'),
    L('qn', 5, 'third', 'Good. Then turn your phone off. That is an order.', 'Tốt. Vậy tắt điện thoại đi. Lệnh đấy.'),
    { ...L('qn', 6, 'them', 'Do you even see me anymore?', 'Anh có còn nhìn thấy em nữa không?'), mood: 'sad' },
    L('qn', 7, 'you', "I stopped asking. That's not fair on you. Are you okay?", 'Anh thôi không hỏi nữa. Vậy là không công bằng với em. Em có ổn không?'),
    L('qn', 8, 'you', "You're busy too. You're always at work.", 'Em cũng bận mà. Em lúc nào cũng ở chỗ làm.'),
    L('qn', 9, 'you', 'Is this about the posters?', 'Có phải chuyện mấy tấm áp phích không?'),
    { ...L('qn', 10, 'them', 'No. But I will be now. Thank you for asking.', 'Không. Nhưng giờ thì em sẽ ổn. Cảm ơn anh đã hỏi.'), mood: 'moved' },
    L('qn', 11, 'them', "I know I'm busy. That's when I need you to ask.", 'Em biết em bận. Chính lúc đó em mới cần anh hỏi.'),
    L('qn', 12, 'them', "No, it's not about work. It's about us.", 'Không, không phải chuyện công việc. Là chuyện hai đứa mình.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Lily nói với bạn', lines: [id('qn', 2), id('qn', 3)], key: id('qn', 2) },
        { label: 'Vivian trong điện thoại', lines: [id('qn', 4), id('qn', 5)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 6)],
      options: [
        { label: 'Nhận là đã thôi hỏi han, hỏi Lily có ổn không', say: id('qn', 7), reply: [id('qn', 10)], right: true },
        { label: 'Bảo Lily cũng bận suốt', say: id('qn', 8), reply: [id('qn', 11)], right: false },
        { label: 'Hỏi có phải chuyện áp phích', say: id('qn', 9), reply: [id('qn', 12)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'park-cold-neglect',
  title: 'Lily đang giận',
  scene: 'Sáng hôm sau, trước một buổi họp lớn. Lily đang viết gì đó lên lòng bàn tay.',
  lines: [
    { ...L('cn', 1, 'them', 'Oh. Hi.', 'Ồ. Chào anh.'), mood: 'sad' },
    L('cn', 2, 'them', 'Pip needs a walk. I will take him.', 'Pip cần đi dạo. Để em dắt.'),
    { ...L('cn', 3, 'them', 'Just my number on my hand today. No other name.', 'Hôm nay trên tay em chỉ có số điện thoại. Không có tên ai khác.'), mood: 'sad' },
    L('cn', 4, 'them', 'Back in an hour. Maybe.', 'Một tiếng nữa em về. Chắc vậy.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'park-apology-neglect',
  title: 'Xin lỗi Lily',
  scene: 'Tối, Lily ngồi trên chiếc ghế đá cũ trong công viên, Pip ngủ dưới chân.',
  lines: [
    L('an', 1, 'them', "Hold on, I'm muting Vivian. Okay. Sorry for what?", 'Khoan, để em tắt tiếng Vivian. Rồi. Xin lỗi vì cái gì?'),
    L('an', 2, 'them', 'For not asking if I was okay, all week long.', 'Vì cả tuần không hỏi em có ổn không.'),
    { ...L('an', 3, 'them', "I'm okay now. Mostly. Ask me again tomorrow.", 'Giờ em ổn rồi. Gần như thế. Mai hỏi em lần nữa nhé.'), mood: 'gentle' },
    L('an', 4, 'them', "Close enough. My phone's going in the drawer tonight.", 'Cũng gần đúng. Tối nay điện thoại của em vào ngăn kéo.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'if I was okay', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into his house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau", "cãi vì nghi ngờ có ý đồ xấu".) She never agreed
// to come in, so pushing her or laughing it off is always the wrong answer, and the way back is to say what was wrong.
const quarrelHome: DramaScene = {
  id: 'park-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Lily vào nhà. Cửa vừa đóng, Lily rút tay ra, lùi lại một bước.',
  lines: [
    { ...L('qh', 1, 'them', 'Wait. Why did you close the door?', 'Khoan. Sao anh đóng cửa?'), mood: 'flustered' },
    L('qh', 2, 'them', "You said we were going for a walk. Now we're at your place.", 'Anh bảo mình đi dạo mà. Giờ lại ở nhà anh.'),
    { ...L('qh', 3, 'them', 'Sorry, that came out fast. But what did you think was going to happen here?', 'Xin lỗi, em nói nhanh quá. Nhưng anh nghĩ ở đây sẽ xảy ra chuyện gì?'), mood: 'serious' },
    L('qh', 4, 'them', 'Just tell me the truth.', 'Anh cứ nói thật với em đi.'),
    L('qh', 5, 'you', "Nothing you don't want. I should have asked you first.", 'Không có gì em không muốn cả. Lẽ ra anh phải hỏi em trước.'),
    L('qh', 6, 'you', 'I just wanted to show you my house.', 'Anh chỉ muốn cho em xem nhà thôi.'),
    L('qh', 7, 'you', "Come on, we're dating. What's the big deal?", 'Thôi nào, mình đang hẹn hò mà. Có gì to tát đâu?'),
    { ...L('qh', 8, 'them', 'Thank you. Then leave the door open, and put the kettle on.', 'Cảm ơn anh. Vậy anh để cửa mở, rồi đun ấm nước đi.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', "Then why didn't you say so? I was scared for a second.", 'Vậy sao anh không nói? Em sợ mất một lúc đấy.'), mood: 'relieved' },
    { ...L('qh', 10, 'them', "The big deal is you didn't ask. I'm going home.", 'To tát ở chỗ anh không hỏi em. Em về đây.'), mood: 'angry' },
    { ...L('qh', 11, 'them', "I'm waiting. So say something.", 'Em đang đợi đây. Anh nói gì đi.'), mood: 'serious' },
    L('qh', 12, 'you', "I'm sorry I scared you. Next time, I'll ask first.", 'Anh xin lỗi vì làm em sợ. Lần sau anh sẽ hỏi trước.'),
    L('qh', 13, 'you', 'You worry too much. Nothing happened.', 'Em lo xa quá. Có chuyện gì đâu.'),
    { ...L('qh', 14, 'them', 'Okay. Now show me this house of yours.', 'Được rồi. Giờ cho em xem nhà anh đi.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "I was scared, and you're not listening. Good night.", 'Em đã sợ, mà anh không chịu nghe. Em về đây.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Lily đang lo chuyện gì?', options: [{ id: 'bus', vi: 'Lỡ chuyến xe số 9' }, { id: 'intent', vi: 'Bạn có ý đồ gì đó với cô ấy' }, { id: 'mess', vi: 'Nhà bạn bừa bộn quá' }], answer: 'intent', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Bảo chỉ muốn cho Lily xem nhà', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nói sẽ không có gì Lily không muốn, nhận là phải hỏi trước', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Bảo hẹn hò rồi thì có gì to tát', say: id('qh', 7), reply: [id('qh', 10)], right: false },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Bảo Lily lo xa quá', say: id('qh', 13), reply: [id('qh', 15)], right: false },
        { label: 'Xin lỗi vì làm Lily sợ, lần sau sẽ hỏi trước', say: id('qh', 12), reply: [id('qh', 14)], right: true },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // she stays unless an answer sent her home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'park-cold-home',
  title: 'Lily còn giận',
  scene: 'Hôm sau, Lily ngồi ở ghế công viên với Pip, nhìn xuống sổ vẽ, nói rất ít.',
  lines: [
    { ...L('ch', 1, 'them', "Oh. Hi. Pip's had his walk already.", 'Ồ. Chào anh. Pip được dắt đi dạo rồi.'), mood: 'pout' },
    L('ch', 2, 'them', "I'm just drawing. Letters, mostly.", 'Em đang vẽ thôi. Chủ yếu là chữ.'),
    L('ch', 3, 'them', "It's fine. I just like to know where I'm going.", 'Không sao. Chỉ là em muốn biết mình đang được dẫn đi đâu.'),
    L('ch', 4, 'them', 'Anyway. I should finish this.', 'Thôi. Em phải vẽ cho xong cái này.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'park-apology-home',
  title: 'Xin lỗi Lily',
  scene: 'Lily gấp sổ vẽ lại, nhích sang một bên cho bạn ngồi. Pip nằm giữa hai người.',
  lines: [
    { ...L('ah', 1, 'them', "Okay, you can sit. What are you sorry for?", 'Được rồi, anh ngồi đi. Anh xin lỗi vì chuyện gì?'), mood: 'serious' },
    L('ah', 2, 'them', 'You took me to your place without asking.', 'Anh dắt em về nhà anh mà không hỏi.'),
    { ...L('ah', 3, 'them', "Thank you. Ask me next time, and I'll probably say yes.", 'Cảm ơn anh. Lần sau hỏi em, chắc là em đồng ý thôi.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', 'Not quite, but Pip likes you. Just ask me next time.', 'Chưa đúng lắm, nhưng Pip quý anh. Lần sau nhớ hỏi em.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'without asking', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'park-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Lily bận, trả lời ngắn gọn, mắt không rời điện thoại.',
  lines: [
    { ...L('c1', 1, 'them', "Hi. I can't talk, I've got a call with the studio at eight.", 'Chào. Em không nói chuyện được, tám giờ em có cuộc gọi với xưởng.'), mood: 'sad' },
    L('c1', 2, 'them', 'Maybe later. Or tomorrow. Sorry.', 'Có lẽ để sau. Hoặc mai. Xin lỗi anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Lily không nói chuyện được?', options: [{ id: 'call', vi: 'Tám giờ có cuộc gọi với xưởng' }, { id: 'walk', vi: 'Phải dắt Pip đi dạo' }, { id: 'run', vi: 'Sắp đi chạy với câu lạc bộ' }], answer: 'call', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'park-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Lily ngồi bệt ở hành lang, cầm một chiếc giày chạy bị gặm nham nhở.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. Pip ate my running shoe again.", 'Ồ, anh đấy à. Pip lại gặm giày chạy của em.'),
    L('c2', 2, 'them', "I've got a lot on. Don't wait up for me.", 'Em đang nhiều việc lắm. Đừng thức chờ em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Pip đã làm gì?', options: [{ id: 'shoe', vi: 'Gặm giày chạy của Lily' }, { id: 'lead', vi: 'Gặm dây dắt của nó' }, { id: 'sandwich', vi: 'Ăn mất bánh kẹp của Lily' }], answer: 'shoe', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'park-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Lily vừa về, cầm một tờ lịch của xưởng, mặt hơi đỏ.',
  lines: [
    { ...L('bt', 1, 'them', 'The studio wants my birthday for the office calendar. So embarrassing.', 'Xưởng hỏi sinh nhật em để ghi vào lịch văn phòng. Ngại chết đi được.'), mood: 'flustered' },
    L('bt', 2, 'them', "It's the thirtieth of June, since you're asking.", 'Là ngày ba mươi tháng Sáu, vì anh hỏi.'),
    { ...L('bt', 3, 'them', 'No party. Just a long walk with you and Pip.', 'Không tiệc tùng gì. Chỉ cần đi dạo thật lâu với anh và Pip.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Lily',
          line: id('bt', 2),
          answer: '06-30',
          options: [
            { value: '06-30', label: '30 tháng 6' },
            { value: '06-13', label: '13 tháng 6' },
            { value: '07-30', label: '30 tháng 7' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'park-birthday-day',
  title: 'Sinh nhật Lily',
  scene: 'Ngày ba mươi tháng Sáu. Bạn mang một bó hoa tới cửa, Pip đã đứng chờ sẵn.',
  lines: [
    { ...L('bd', 1, 'them', "You remembered! I didn't even have to write it on your hand.", 'Anh nhớ! Em còn chẳng phải viết lên tay anh.'), mood: 'excited', outfit: 'date' },
    { ...L('bd', 2, 'them', 'And sunflowers. My favourite. Of course you knew.', 'Lại còn hoa hướng dương. Hoa em thích nhất. Dĩ nhiên là anh biết.'), mood: 'love' },
    L('bd', 3, 'them', 'Come on. Pip has been sitting by the door all morning.', 'Đi nào. Pip ngồi chờ ở cửa cả buổi sáng rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Bạn mang hoa gì tới?', options: [{ id: 'sunflowers', vi: 'Hoa hướng dương' }, { id: 'lilies', vi: 'Hoa ly' }, { id: 'roses', vi: 'Hoa hồng' }], answer: 'sunflowers', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'park-separation',
  title: 'Lily muốn nói chuyện nghiêm túc',
  scene: 'Tối, Lily tắt điện thoại, đặt lên bàn, rồi ngồi đối diện bạn.',
  lines: [
    { ...L('sp', 1, 'them', "I've thought about this all week. I need some space.", 'Cả tuần nay em suy nghĩ chuyện này. Em cần một chút khoảng lặng.'), mood: 'serious' },
    L('sp', 2, 'them', "Pip and I will stay in my old flat by the park.", 'Em với Pip sẽ về ở căn hộ cũ của em cạnh công viên.'),
    { ...L('sp', 3, 'them', "It's not forever. I know, I'm leaving first again. I'm sorry.", 'Không phải mãi mãi. Em biết, em lại bỏ đi trước. Em xin lỗi.'), mood: 'sorry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Lily sẽ ở đâu?', options: [{ id: 'flat', vi: 'Căn hộ cũ của Lily cạnh công viên' }, { id: 'sarah', vi: 'Nhà Sarah' }, { id: 'city', vi: 'Một phòng trọ ở Westbay' }], answer: 'flat', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'park-mediation',
  title: 'Sarah ngồi ở giữa',
  scene: 'Phòng khách nhà Sarah, buổi tối. Sarah đặt một tờ giấy kẻ ba cột lên bàn; Lily ngồi phía bên kia.',
  third: 'office',
  lines: [
    L('md', 1, 'third', "Right. Three columns. What's wrong, what's right, and something in between.", 'Được rồi. Ba cột. Cái gì sai, cái gì đúng, và một cái ở giữa.'),
    L('md', 2, 'third', 'Lily, slowly this time. And you, no talking until she is done.', 'Lily, lần này nói chậm thôi. Còn cậu, đừng chen vào cho tới khi Lily nói xong.'),
    L('md', 3, 'third', "She doesn't need fixing. She needs you to ask.", 'Lily không cần ai sửa. Lily cần cậu hỏi han.'),
    { ...L('md', 4, 'them', 'I just want to feel like I belong somewhere. With you.', 'Em chỉ muốn thấy mình thuộc về một nơi nào đó. Bên anh.'), mood: 'sad' },
    { ...L('md', 5, 'them', "Up there I'm the new girl. I don't want to be new at home too.", 'Trên đó em là người mới. Em không muốn ở nhà cũng là người mới.'), mood: 'sad' },
    L('md', 6, 'third', 'There. That goes in the middle column.', 'Đấy. Cái đó ghi vào cột giữa.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Sarah', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Lily', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Lily cần điều gì?', options: [{ id: 'belong', vi: 'Thấy mình thuộc về một nơi, bên anh' }, { id: 'job', vi: 'Một công việc ở dưới thị trấn' }, { id: 'move', vi: 'Chuyển hẳn lên Westbay sống' }], answer: 'belong', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `park-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Sáng sớm, Lily dắt Pip đi ngang qua nhà như mọi khi.',
  ['Pip pulled me this way. He still thinks he lives here.', 'Pip kéo em về lối này. Nó vẫn tưởng nó sống ở đây.'],
  ['So what happens now?', 'Vậy giờ mình tính sao?'],
  ["Let's take the papers back. Pip is right. Come home.", 'Mình rút lại giấy tờ đi. Pip nói đúng đấy. Về nhà đi em.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này tốt hơn cho cả hai.'],
  ["Okay. Slowly, though. I'm still a bit scared.", 'Được. Nhưng từ từ thôi. Em vẫn còn hơi sợ.'],
  ["Maybe. Pip won't think so.", 'Có lẽ. Pip thì không nghĩ vậy đâu.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Lily ngồi trên chiếc ghế đá cũ trong công viên, cốc trà xanh trên tay.',
  ["Vivian asked why I look so tired. I didn't know what to say.", 'Vivian hỏi sao trông em mệt thế. Em không biết nói gì.'],
  ['What do I tell her tomorrow?', 'Mai em nói gì với chị ấy?'],
  ["Tell her we're trying again. I want us back.", 'Bảo chị ấy là mình đang thử lại. Anh muốn mình quay lại.'],
  ["Tell her the truth. It's over.", 'Cứ nói thật với chị ấy. Hết rồi.'],
  ["Then I'll tell her. She'll say, about time.", 'Vậy em sẽ nói. Chị ấy sẽ bảo, cũng đến lúc rồi.'],
  ["I will. If that's really what you want.", 'Em sẽ nói. Nếu đó thật sự là điều anh muốn.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Lily đứng ở bến xe, chờ chuyến số 9.',
  ['The nine comes in ten minutes. Tomorrow it is all signed.', 'Mười phút nữa xe số 9 tới. Mai là ký xong hết.'],
  ['Is there anything you want to say before it comes?', 'Anh có điều gì muốn nói trước khi xe tới không?'],
  ["Don't get on the bus. Don't let it go through. Stay.", 'Đừng lên xe. Đừng để giấy tờ có hiệu lực. Ở lại đi em.'],
  ['Let it go through. We tried our best.', 'Cứ để nó có hiệu lực. Mình đã cố hết sức rồi.'],
  ["Then I'm missing the nine. Vivian can wait.", 'Vậy em lỡ chuyến số 9. Vivian chờ được.'],
  ['We did. Take care of yourself. Really.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe nhé. Thật đấy.'],
);

const parting: DramaScene = {
  id: 'park-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Lily ngồi lần cuối trên chiếc ghế đá cũ, Pip nằm giữa hai người.',
  lines: [
    { ...L('pt', 1, 'them', 'Whatever happens, Pip will still run to you in the park.', 'Dù thế nào, gặp anh trong công viên Pip vẫn sẽ chạy tới.'), mood: 'gentle' },
    { ...L('pt', 2, 'them', 'And my bench is your bench. Any time you need it.', 'Còn ghế của em cũng là ghế của anh. Lúc nào anh cần cũng được.'), mood: 'moved' },
    L('pt', 3, 'you', 'Thank you, Lily. For all of it.', 'Cảm ơn em, Lily. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Lily nói gì về chiếc ghế?', options: [{ id: 'share', vi: 'Ghế của Lily cũng là ghế của anh' }, { id: 'never', vi: 'Lily sẽ không ngồi ghế đó nữa' }, { id: 'paint', vi: 'Lily muốn anh sơn lại ghế' }], answer: 'share', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'park-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một buổi tối, bạn đi ngang đài phun nước ở quảng trường. Lily ngồi đó, vẫn mặc đồ đi làm.',
  lines: [
    { ...L('rc', 1, 'them', "Big meeting tomorrow. I'm writing on my hand again. Old habit.", 'Mai có buổi họp lớn. Em lại viết lên tay. Thói quen cũ.'), mood: 'nervous', outfit: 'work' },
    L('rc', 2, 'them', 'Just a number this time. There used to be something under it.', 'Lần này chỉ có số thôi. Ngày trước bên dưới còn có một thứ nữa.'),
    { ...L('rc', 3, 'them', 'Sit down for a minute. Pip has missed you. So have I.', 'Ngồi xuống một lát đi. Pip nhớ anh. Em cũng vậy.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Lily đang nhắc lại chuyện gì?', options: [{ id: 'name', vi: 'Lần cô viết tên anh dưới số điện thoại trên tay' }, { id: 'swim', vi: 'Lần anh dạy cô bơi ở hồ' }, { id: 'ring', vi: 'Lần cô đánh rơi nhẫn xuống hồ' }], answer: 'name', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'park',
  mediator: 'office',
  birthdayDate: '06-30',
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
      you: [L('ex', 1, 'them', 'Oh. Hi. Pip, stay. Stay here.', 'Ồ. Chào anh. Pip, đứng yên. Ở đây.'), L('ex', 2, 'them', "I'm fine. Busy. Always busy.", 'Em ổn. Bận. Lúc nào cũng bận.')],
      them: [L('ex', 3, 'them', 'Hi. Are you okay? I hope you are okay.', 'Chào anh. Anh ổn không? Mong là anh ổn.'), L('ex', 4, 'them', "I'm doing better. I'm running again.", 'Em đỡ hơn rồi. Em chạy bộ lại rồi.')],
      kind: [L('ex', 5, 'them', 'There you are! Pip, look who it is!', 'Anh đây rồi! Pip ơi, xem ai này!'), L('ex', 6, 'them', 'Sit for a minute. The bench still has your side.', 'Ngồi một lát đi. Ghế vẫn chừa phần của anh.')],
    },
    reconcile,
  },
};
