// Leo's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Leo looks after the square and runs
// Tuesday's board-game night at Emma's; he says things straight, and when he is upset he puts a condition in the
// sentence ("I'll let it go, but only if…"): the key words sit inside the condition (his listening kind,
// docs/marriage-plan.md §5). Tom (at the notice board, "um") and Ben (his shop on the square) are the ones around while
// he says it; Nora, his older sister in Westbay (docs/city.md §2), comes down on the no. 9 to sit the two down during a
// separation.
//
// His lines: his own Gemini voice (one clip each, connected); the learner's (a woman: Leo says "anh" / "em"): a browser
// voice, no clip (docs/marriage-plan.md §9); Tom's and Ben's: their own Gemini voices; Nora's: a browser voice (Westbay).

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-square-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-square-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'square-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Chiều thứ Ba. Leo đang chất mấy hộp cờ lên xe đẩy để mang sang quán Emma.',
  lines: [
    L('p1', 1, 'them', "Tuesday tonight, so I'm at Emma's with the board games till late.", 'Tối nay thứ Ba, nên anh ở quán Emma với mấy hộp cờ tới khuya.'),
    L('p1', 2, 'them', 'So tomorrow night, after dinner, meet me by the fountain.', 'Nên tối mai, ăn tối xong, mình gặp nhau ở đài phun nước nhé.'),
    L('p1', 3, 'them', "Not the bench by Ben's shop. The fountain itself.", 'Không phải cái ghế cạnh tiệm Ben. Ngay đài phun nước ấy.'),
    L('p1', 4, 'them', "I'll bring the bubble tea, but only if you bring the jokes.", 'Anh mang trà sữa, nhưng em phải mang chuyện vui theo đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Leo ở đâu',
          line: id('p1', 2),
          answer: 'fountain',
          options: [
            { value: 'fountain', label: 'Đài phun nước' },
            { value: 'bench', label: 'Ghế đá cạnh tiệm Ben' },
            { value: 'cafe', label: 'Quán của Emma' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'square-promise-2',
  title: 'Hẹn lên đồi',
  scene: 'Trưa. Leo ngồi trên thành đài phun nước, một tờ danh sách dài trên đùi.',
  lines: [
    L('p2', 1, 'them', 'I finally finished the lantern list for the festival.', 'Cuối cùng anh cũng xong danh sách đèn lồng cho lễ hội.'),
    L('p2', 2, 'them', 'So tomorrow, around five, meet me on the hill in the pine woods.', 'Vậy mai, tầm năm giờ, mình gặp nhau trên ngọn đồi trong rừng thông nhé.'),
    L('p2', 3, 'them', 'Not the grassy hills by the pond. The one up in the pines.', 'Không phải mấy đồi cỏ cạnh cái ao. Ngọn đồi trong rừng thông ấy.'),
    L('p2', 4, 'them', "You can see the whole town from up there, as long as it's clear.", 'Từ trên đó nhìn thấy cả thị trấn, miễn là trời quang.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Leo ở đâu',
          line: id('p2', 2),
          answer: 'woods-hill',
          options: [
            { value: 'woods-hill', label: 'Ngọn đồi trong rừng thông' },
            { value: 'grass-hills', label: 'Đồi cỏ cạnh cái ao' },
            { value: 'lake', label: 'Hồ lớn' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'square-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Leo đã ngồi đó, hai ly trà sữa đặt cạnh bên.',
  lines: [
    L('k1', 1, 'them', 'There she is! Right on time, too.', 'Em đây rồi! Lại còn đúng giờ nữa.'),
    L('k1', 2, 'them', 'Taro for you, brown sugar for me. Neither of them spicy.', 'Khoai môn cho em, đường nâu cho anh. Chẳng ly nào cay cả.'),
    L('k1', 3, 'them', "This is still my favorite spot in town. Now more than ever.", 'Đây vẫn là chỗ anh thích nhất thị trấn. Giờ còn hơn trước.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Ly trà sữa của em vị gì?', options: [{ id: 'taro', vi: 'Khoai môn' }, { id: 'brown', vi: 'Đường nâu' }, { id: 'mango', vi: 'Xoài' }], answer: 'taro', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'square-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Leo đã trải áo khoác ra cỏ, cả thị trấn nằm dưới chân đồi.',
  lines: [
    L('k2', 1, 'them', 'You found it! I was about to come down and get you.', 'Em tìm được rồi! Anh vừa định xuống đón em đấy.'),
    L('k2', 2, 'them', "Look, there's the square, and the school, and Emma's roof.", 'Nhìn kìa, quảng trường, trường học, cả mái quán Emma nữa.'),
    L('k2', 3, 'them', 'When I need to think, I come up here. Nobody else does.', 'Mỗi khi cần suy nghĩ, anh lên đây. Chẳng ai khác lên cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 3), q: 'Leo hay lên đây khi nào?', options: [{ id: 'think', vi: 'Khi cần suy nghĩ' }, { id: 'lanterns', vi: 'Khi muốn ngắm đèn lồng' }, { id: 'sister', vi: 'Khi gọi điện cho chị gái' }], answer: 'think', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'square-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Tối thứ Ba ở quán Emma. Leo bày cờ ra bàn, Tom đang kê bàn ghế giúp anh.',
  third: 'board',
  lines: [
    L('qm', 1, 'them', 'Tom, set up the big table, would you? Then you and I need to talk.', 'Tom, kê giùm cái bàn lớn nhé. Còn em với anh thì cần nói chuyện.'),
    L('qm', 2, 'them', "You said you'd meet me. I waited two hours, on my own.", 'Em nói sẽ tới gặp anh. Anh đợi hai tiếng, một mình.'),
    L('qm', 3, 'them', "I'll let it go, but only if you tell me what happened.", 'Anh sẽ bỏ qua, nhưng chỉ khi em nói cho anh biết chuyện gì đã xảy ra.'),
    L('qm', 4, 'third', 'Um, the big table or the round one, Leo?', 'Ờm, bàn lớn hay bàn tròn hả Leo?'),
    L('qm', 5, 'third', "Um, I'll just do both. It's fine.", 'Ờm, tôi kê cả hai luôn. Không sao.'),
    L('qm', 6, 'third', 'Somebody took the dice again. Um, never mind, found them.', 'Ai lại lấy mất xúc xắc rồi. Ờm, thôi, thấy rồi.'),
    L('qm', 7, 'them', "So? I'm listening. What happened?", 'Sao? Anh đang nghe đây. Chuyện gì vậy?'),
    L('qm', 8, 'you', "Nothing happened. I forgot, and I'm sorry. It won't happen again.", 'Chẳng có chuyện gì cả. Em quên, em xin lỗi. Sẽ không có lần sau.'),
    L('qm', 9, 'you', 'I thought you said a different place.', 'Em tưởng anh hẹn chỗ khác.'),
    L('qm', 10, 'you', "It's not a big deal, is it? We see each other every day.", 'Có gì to tát đâu anh? Ngày nào mình chẳng gặp nhau.'),
    L('qm', 11, 'them', "Okay. Thanks for being straight with me. That's all I wanted.", 'Được. Cảm ơn em đã nói thẳng. Anh chỉ cần thế.'),
    L('qm', 12, 'them', "I said it twice, clear as day. You weren't listening.", 'Anh nói hai lần, rõ ràng lắm. Em không nghe thôi.'),
    L('qm', 13, 'them', 'Every day, sure. But that night was meant to be ours.', 'Ngày nào cũng gặp, ừ. Nhưng tối đó lẽ ra là của riêng hai đứa mình.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Leo nói với bạn', lines: [id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Tom kê bàn', lines: [id('qm', 4), id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nói thật là mình quên, xin lỗi', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Bảo là tưởng hẹn chỗ khác', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Bảo có gì to tát đâu', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'square-cold-missed',
  title: 'Leo đang giận',
  scene: 'Hôm sau. Leo đứng bên đài phun nước, tay cầm cây vợt vớt lá.',
  lines: [
    L('cm', 1, 'them', 'Hey.', 'Chào em.'),
    L('cm', 2, 'them', 'Kids threw another ball in the fountain.', 'Bọn nhỏ lại ném bóng xuống đài phun nước.'),
    L('cm', 3, 'them', "I'm fine. I just sat there two hours on my own, that's all.", 'Anh ổn. Chỉ là anh ngồi đó một mình hai tiếng, vậy thôi.'),
    L('cm', 4, 'them', "Anyway. I've got a ball to fish out.", 'Thôi. Anh còn phải vớt quả bóng.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'square-apology-missed',
  title: 'Xin lỗi Leo',
  scene: 'Tối muộn, quảng trường vắng. Leo đang tắt từng ngọn đèn quanh đài phun nước.',
  lines: [
    L('am', 1, 'them', "If you're sorry, fine. But only if you say what for.", 'Em xin lỗi thì được. Nhưng phải nói rõ là vì cái gì.'),
    L('am', 2, 'them', 'Because I sat there for two hours, waiting for you.', 'Vì anh đã ngồi đó hai tiếng, đợi em.'),
    L('am', 3, 'them', "Okay. Apology accepted. Bubble tea's on you, though.", 'Được. Anh nhận lời xin lỗi. Nhưng trà sữa em trả nhé.'),
    L('am', 4, 'them', 'Close enough. Come here, you.', 'Vậy cũng gần đúng. Lại đây nào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'for two hours', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'square-quarrel-gift',
  title: 'Leo có vẻ ghen',
  scene: 'Ở tiệm Ben bên quảng trường. Leo đang mua băng keo treo đèn lồng, Ben đứng sau quầy.',
  third: 'shop',
  lines: [
    L('qg', 1, 'them', "Ben's been telling me about your shopping yesterday.", 'Ben vừa kể anh nghe chuyện hôm qua em đi mua đồ.'),
    L('qg', 2, 'them', "You bought a present and gave it to someone else. Someone who isn't me.", 'Em mua một món quà rồi tặng cho người khác. Không phải anh.'),
    L('qg', 3, 'them', "I don't mind presents. I mind hearing about it from Ben.", 'Anh không để bụng chuyện quà. Anh để bụng chuyện phải nghe từ Ben.'),
    L('qg', 4, 'third', "Leo, that's three rolls of tape. Want a bag?", 'Leo, ba cuộn băng keo đấy. Lấy túi không?'),
    L('qg', 5, 'third', 'And sorry, mate. I thought you already knew.', 'Mà xin lỗi nhé, ông bạn. Tôi tưởng anh biết rồi.'),
    L('qg', 6, 'them', 'So. Who was it for?', 'Vậy. Quà đó cho ai?'),
    L('qg', 7, 'you', 'Just a thank-you gift. I should have told you first.', 'Chỉ là quà cảm ơn thôi. Lẽ ra em phải kể anh trước.'),
    L('qg', 8, 'you', 'Is this about me going up to Westbay?', 'Có phải chuyện em lên Westbay không?'),
    L('qg', 9, 'you', "Ben shouldn't gossip like that.", 'Ben không nên buôn chuyện như thế.'),
    L('qg', 10, 'them', "As long as you tell me first next time, we're good.", 'Miễn lần sau em kể anh trước là ổn.'),
    L('qg', 11, 'them', "Westbay? No. I'm talking about the present.", 'Westbay á? Không. Anh đang nói chuyện món quà.'),
    L('qg', 12, 'them', "Ben didn't gossip. He thought I knew. I should have.", 'Ben đâu có buôn chuyện. Cậu ấy tưởng anh biết rồi. Lẽ ra anh phải biết.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Leo nói với bạn', lines: [id('qg', 1), id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Ben ở quầy', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Hỏi có phải vì chuyến đi Westbay', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Trách Ben buôn chuyện', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'square-cold-gift',
  title: 'Leo đang giận',
  scene: 'Hôm sau. Leo đứng trên thang, treo đèn lồng quanh quảng trường.',
  lines: [
    L('cg', 1, 'them', 'Oh. Hi.', 'Ồ. Chào em.'),
    L('cg', 2, 'them', 'Pass me that lantern, the red one.', 'Đưa anh cái đèn lồng kia, cái màu đỏ.'),
    L('cg', 3, 'them', 'Some people get surprise presents. Must be nice.', 'Có người được tặng quà bất ngờ. Chắc thích lắm.'),
    L('cg', 4, 'them', 'Never mind. Hold the ladder, please.', 'Thôi bỏ đi. Giữ cái thang giùm anh.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'square-apology-gift',
  title: 'Xin lỗi Leo',
  scene: 'Tối. Leo ngồi một mình bên đài phun nước, đếm lại số đèn lồng.',
  lines: [
    L('ag', 1, 'them', "Sorry's good. Only if you know what for, though.", 'Xin lỗi thì tốt. Nhưng phải biết là vì cái gì.'),
    L('ag', 2, 'them', 'For letting me find out about it from Ben.', 'Vì để anh biết chuyện đó qua Ben.'),
    L('ag', 3, 'them', "Okay. Done. I'm not mad anymore.", 'Được. Xong. Anh hết giận rồi.'),
    L('ag', 4, 'them', "Something like that. I'll take it.", 'Đại loại thế. Anh chấp nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'from Ben', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'square-quarrel-outing',
  title: 'Leo có vẻ ghen',
  scene: 'Bên bảng tin. Tom đang dán tờ thông báo tối chơi cờ, Leo đứng cạnh, khoanh tay.',
  third: 'board',
  lines: [
    L('qo', 1, 'them', 'Sam hardly ever talks. This morning he did.', 'Sam hiếm khi nói. Sáng nay thì có.'),
    L('qo', 2, 'them', 'You took the number nine up to Westbay with someone. Not with me.', 'Em đi xe số chín lên Westbay với người khác. Không phải với anh.'),
    L('qo', 3, 'them', "My sister lives up there. I'd have shown you everything.", 'Chị anh sống trên đó. Anh đã có thể dẫn em đi khắp nơi.'),
    L('qo', 4, 'third', 'Um, Leo, does this go above the lost cat?', 'Ờm, Leo, tờ này dán trên tờ tìm mèo hả?'),
    L('qo', 5, 'third', 'Um, below it. Yeah, below is better.', 'Ờm, dán dưới. Ừ, dưới thì hơn.'),
    L('qo', 6, 'them', "So what's up there that I can't show you?", 'Vậy trên đó có gì mà anh không dẫn em đi được?'),
    L('qo', 7, 'you', "Come with me next Saturday. We'll visit Nora and Maya.", 'Thứ Bảy tới anh đi với em nhé. Mình ghé thăm chị Nora với bé Maya.'),
    L('qo', 8, 'you', 'Is this about me drinking your bubble tea?', 'Có phải chuyện em uống mất ly trà sữa của anh không?'),
    L('qo', 9, 'you', 'Sam should mind his own business.', 'Sam nên lo chuyện của mình thôi.'),
    L('qo', 10, 'them', 'Saturday. Only if we take the first bus, though.', 'Thứ Bảy. Nhưng phải đi chuyến đầu tiên đấy.'),
    L('qo', 11, 'them', "Bubble tea? No. I'm talking about the bus.", 'Trà sữa á? Không. Anh đang nói chuyện xe buýt.'),
    L('qo', 12, 'them', "Sam told me because he likes us. That's not the point.", 'Sam kể vì quý hai đứa mình. Đó không phải chuyện chính.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Leo nói với bạn', lines: [id('qo', 1), id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Tom bên bảng tin', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Rủ Leo thứ Bảy cùng lên thăm chị Nora', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Hỏi có phải vì uống mất ly trà sữa của Leo', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Trách Sam nhiều chuyện', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'square-cold-outing',
  title: 'Leo đang giận',
  scene: 'Hôm sau. Leo ngồi bên đài phun nước, điện thoại vừa tắt.',
  lines: [
    L('co', 1, 'them', "Morning. Lanterns won't hang themselves.", 'Chào buổi sáng. Đèn lồng đâu tự treo lên được.'),
    L('co', 2, 'them', "Nora called. Maya's got a new tooth.", 'Chị Nora gọi. Bé Maya mọc răng mới.'),
    L('co', 3, 'them', "She asked if you liked the city. I didn't know what to say.", 'Chị hỏi em có thích thành phố không. Anh chẳng biết trả lời sao.'),
    L('co', 4, 'them', 'Anyway. The fountain needs cleaning.', 'Thôi. Đài phun nước cần lau rồi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'square-apology-outing',
  title: 'Xin lỗi Leo',
  scene: 'Tối. Leo đứng ở bến xe buýt, nhìn chuyến số chín cuối ngày chạy đi.',
  lines: [
    L('ao', 1, 'them', 'Go on, then. Sorry for what?', 'Nói đi. Xin lỗi vì cái gì?'),
    L('ao', 2, 'them', 'For going up to Westbay without me, and not saying a word.', 'Vì lên Westbay mà không có anh, lại chẳng nói một lời.'),
    L('ao', 3, 'them', 'Okay. Next time we go together. Deal?', 'Được. Lần sau mình đi cùng nhau. Chịu không?'),
    L('ao', 4, 'them', "Hmm. Close. I'll take close.", 'Ừm. Gần đúng. Gần đúng cũng được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'without me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'square-quarrel-neglect',
  title: 'Leo có chuyện muốn nói',
  scene: 'Sáng, trước tiệm Ben. Ben đang xếp thùng táo, Leo chặn bạn lại giữa quảng trường.',
  third: 'shop',
  lines: [
    L('qn', 1, 'them', "Three days you've walked across my square without a word.", 'Ba ngày liền em đi ngang quảng trường của anh mà không nói câu nào.'),
    L('qn', 2, 'them', 'I wave, you look at your phone. Every time.', 'Anh vẫy tay, em nhìn điện thoại. Lần nào cũng vậy.'),
    L('qn', 3, 'third', "Leo, want an apple? They're good this week.", 'Leo, ăn táo không? Tuần này táo ngon.'),
    L('qn', 4, 'third', "Okay, I'll leave you two to it.", 'Thôi, để hai người nói chuyện.'),
    L('qn', 5, 'them', "Is something wrong, or am I just not interesting anymore?", 'Có chuyện gì không, hay anh hết thú vị rồi?'),
    L('qn', 6, 'you', "Nothing's wrong. I've been in my own head. That's not fair on you.", 'Không có chuyện gì cả. Dạo này em cứ mải nghĩ chuyện riêng. Vậy là không công bằng với anh.'),
    L('qn', 7, 'you', "I've been busy. You've been busy too.", 'Em bận. Anh cũng bận mà.'),
    L('qn', 8, 'you', 'Did I miss a meeting or something?', 'Em lỡ hẹn gì à?'),
    L('qn', 9, 'them', "Okay. Then say hi tomorrow, as long as I'm not up a ladder.", 'Được. Vậy mai chào anh một câu, miễn là anh không đang leo thang.'),
    L('qn', 10, 'them', 'Too busy to wave? Right.', 'Bận tới mức không vẫy tay được à? Ừ.'),
    L('qn', 11, 'them', 'No meeting. Just me, in the middle of the square.', 'Không có hẹn nào. Chỉ có anh, giữa quảng trường.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Leo nói với bạn', lines: [id('qn', 1), id('qn', 2)], key: id('qn', 1) },
        { label: 'Ben trước tiệm', lines: [id('qn', 3), id('qn', 4)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là dạo này mải nghĩ chuyện riêng, không công bằng với Leo', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Bảo ai cũng bận', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Hỏi có phải mình lỡ hẹn', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'square-cold-neglect',
  title: 'Leo đang giận',
  scene: 'Hôm sau. Leo đang mở mấy thùng đèn lồng vừa chở tới.',
  lines: [
    L('cn', 1, 'them', 'Hi.', 'Chào.'),
    L('cn', 2, 'them', 'The lanterns came. Sixty of them.', 'Đèn lồng tới rồi. Sáu mươi cái.'),
    L('cn', 3, 'them', "I'm easy to miss, I guess. I'm only in the middle of town.", 'Chắc anh dễ bị bỏ qua lắm. Anh chỉ đứng giữa thị trấn thôi mà.'),
    L('cn', 4, 'them', 'Anyway. Lots to hang.', 'Thôi. Còn nhiều cái phải treo.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'square-apology-neglect',
  title: 'Xin lỗi Leo',
  scene: 'Chiều tối. Leo ngồi giữa đống đèn lồng chưa treo.',
  lines: [
    L('an', 1, 'them', "Sorry's good. I'm an organiser, though. I need details.", 'Xin lỗi thì tốt. Nhưng anh là dân tổ chức. Anh cần chi tiết.'),
    L('an', 2, 'them', 'For walking past me three days in a row.', 'Vì đi ngang qua anh ba ngày liền.'),
    L('an', 3, 'them', "Okay. I missed you, that's all. Help me with these lanterns?", 'Được. Chỉ là anh nhớ em thôi. Phụ anh treo mấy cái đèn lồng nhé?'),
    L('an', 4, 'them', 'Close enough. Grab the other end.', 'Vậy là được. Cầm đầu bên kia đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'three days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Leo says it straight and puts a condition on it ("I'll stay, but only if…"): the question is the condition.
const quarrelHome: DramaScene = {
  id: 'square-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Leo vào nhà. Leo dừng ở cửa, khoanh tay, vẫn bình tĩnh nhưng không cười.',
  lines: [
    { ...L('qh', 1, 'them', "You said you had something to show me on the square. This isn't the square.", 'Em bảo có cái này cho anh xem ở quảng trường. Đây đâu phải quảng trường.'), mood: 'serious' },
    L('qh', 2, 'them', "I left sixty chairs out there, and it's going to rain.", 'Anh còn để sáu mươi cái ghế ngoài đó, mà trời sắp mưa.'),
    { ...L('qh', 3, 'them', "I'll stay, but only if you tell me what you're after.", 'Anh ở lại, nhưng chỉ khi em nói cho anh biết em muốn gì.'), mood: 'serious' },
    L('qh', 4, 'them', 'So? Straight, please.', 'Sao? Nói thẳng nhé.'),
    L('qh', 5, 'you', "I wanted time alone with you. I should've asked, not pulled you along.", 'Em muốn có lúc riêng với anh. Lẽ ra em phải hỏi chứ không kéo anh đi.'),
    L('qh', 6, 'you', "You work too hard. I'm saving you from the chairs.", 'Anh làm việc nhiều quá. Em đang cứu anh khỏi đống ghế.'),
    L('qh', 7, 'you', "Are you scared of me, Leo? You're twice my size.", 'Anh sợ em à, Leo? Anh to gấp đôi em mà.'),
    { ...L('qh', 8, 'them', "Okay. That's fair. I'll stay, as long as the door stays open.", 'Được. Vậy thì được. Anh ở lại, miễn là cửa để mở.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', "That's kind, but it's not what I asked.", 'Em tốt quá, nhưng anh đâu có hỏi chuyện đó.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "Size has nothing to do with it. I'm going back to my chairs.", 'Chuyện này đâu liên quan tới to hay nhỏ. Anh quay lại với đống ghế đây.'), mood: 'serious' },
    { ...L('qh', 11, 'them', 'One more try. If you were me, what would you want to hear?', 'Thử lại lần nữa. Nếu em là anh, em muốn nghe câu gì?'), mood: 'serious' },
    L('qh', 12, 'you', "That it was your choice, and I took it. I'm sorry, Leo.", 'Rằng đó là quyền chọn của anh, mà em đã lấy mất. Em xin lỗi, Leo.'),
    L('qh', 13, 'you', "That dinner's nearly ready?", 'Rằng cơm tối sắp xong rồi?'),
    { ...L('qh', 14, 'them', "That's the one. I'm in, if you're making the tea.", 'Đúng câu đó. Anh ở lại, nếu em pha trà.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "No. I'd want the truth. Good night.", 'Không. Anh sẽ muốn nghe sự thật. Chúc em ngủ ngon.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Leo đặt điều kiện gì để ở lại?', options: [{ id: 'chairs', vi: 'Bạn phụ Leo dọn ghế trước' }, { id: 'truth', vi: 'Bạn nói cho Leo biết bạn muốn gì' }, { id: 'rain', vi: 'Trời phải tạnh mưa đã' }], answer: 'truth', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Trêu Leo to gấp đôi mà cũng sợ', say: id('qh', 7), reply: [id('qh', 10)], right: false },
        { label: 'Bảo Leo làm nhiều quá, bạn đang cứu khỏi đống ghế', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nói muốn có lúc riêng với Leo, nhận là phải hỏi chứ không kéo đi', say: id('qh', 5), reply: [id('qh', 8)], right: true },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Xin lỗi vì đã lấy mất quyền chọn của Leo', say: id('qh', 12), reply: [id('qh', 14)], right: true },
        { label: 'Đánh trống lảng: cơm tối sắp xong', say: id('qh', 13), reply: [id('qh', 15)], right: false },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'square-cold-home',
  title: 'Leo còn giận',
  scene: 'Hôm sau, Leo sơn lại băng ghế ở quảng trường, không dừng cọ khi bạn tới.',
  lines: [
    { ...L('ch', 1, 'them', 'Morning. Mind the wet paint.', 'Chào em. Coi chừng sơn ướt.'), mood: 'serious' },
    L('ch', 2, 'them', "The bench is green now. It wasn't my idea.", 'Băng ghế giờ màu xanh lá. Không phải ý anh đâu.'),
    L('ch', 3, 'them', 'I put up a sign. Ask before you sit. Some people need signs.', 'Anh dựng cái biển rồi. Hỏi trước khi ngồi. Có người phải có biển mới nhớ.'),
    L('ch', 4, 'them', "Right. I've got two more to paint.", 'Thôi. Anh còn hai cái nữa phải sơn.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'square-apology-home',
  title: 'Xin lỗi Leo',
  scene: 'Leo đặt cọ xuống, chỉ vào đầu băng ghế đã khô.',
  lines: [
    { ...L('ah', 1, 'them', "I'll listen, but only if you tell me what you did.", 'Anh sẽ nghe, nhưng chỉ khi em nói ra em đã làm gì.'), mood: 'serious' },
    L('ah', 2, 'them', 'You pulled me into your house, and I never said yes.', 'Em kéo anh vào nhà em, mà anh có đồng ý đâu.'),
    { ...L('ah', 3, 'them', "Okay. We're good. Invite me, and I'll bring a board game.", 'Được. Vậy là ổn rồi. Mời anh đi, anh mang cờ bàn tới.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "Close enough. I'll let it go, if you ask next time.", 'Cũng gần đúng. Anh cho qua, nếu lần sau em hỏi.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'never said yes', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'square-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Leo bận, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hey. Can't talk, Sol's on the phone about the lanterns.", 'Chào. Không nói được, Sol đang gọi về vụ đèn lồng.'),
    L('c1', 2, 'them', "Later, maybe. If there's time.", 'Để sau đi. Nếu có thời gian.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Leo không nói chuyện được?', options: [{ id: 'sol', vi: 'Sol đang gọi về vụ đèn lồng' }, { id: 'tom', vi: 'Tom đang cần giúp' }, { id: 'kids', vi: 'Bọn trẻ rơi xuống đài phun nước' }], answer: 'sol', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'square-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Leo đang sửa tờ thông báo trên bảng tin, không quay lại.',
  lines: [
    L('c2', 1, 'them', "Oh, hi. Tuesday's board games are moved to Wednesday.", 'Ồ, chào. Tối chơi cờ thứ Ba dời sang thứ Tư.'),
    L('c2', 2, 'them', 'Come if you want. Or not. Up to you.', 'Muốn thì tới. Không thì thôi. Tùy em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Tối chơi cờ dời sang hôm nào?', options: [{ id: 'wed', vi: 'Thứ Tư' }, { id: 'thu', vi: 'Thứ Năm' }, { id: 'next', vi: 'Thứ Ba tuần sau' }], answer: 'wed', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'square-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Leo đang đọc tin nhắn của chị gái, vừa đọc vừa lắc đầu cười.',
  lines: [
    L('bt', 1, 'them', 'Nora keeps asking what I want for my birthday. I never know.', 'Chị Nora cứ hỏi anh muốn quà sinh nhật gì. Anh chẳng bao giờ biết.'),
    L('bt', 2, 'them', "It's the fourteenth of July, by the way. Write it down.", 'À mà sinh nhật anh là ngày mười bốn tháng Bảy. Ghi lại đi.'),
    L('bt', 3, 'them', 'Only one rule. No cake with chili in it. Nora tried that once.', 'Luật duy nhất: không bánh nào có ớt. Chị Nora từng thử rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Leo',
          line: id('bt', 2),
          answer: '07-14',
          options: [
            { value: '07-14', label: '14 tháng 7' },
            { value: '07-04', label: '4 tháng 7' },
            { value: '06-14', label: '14 tháng 6' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'square-birthday-day',
  title: 'Sinh nhật Leo',
  scene: 'Ngày mười bốn tháng Bảy. Bạn mang một chiếc bánh ra đài phun nước.',
  lines: [
    L('bd', 1, 'them', "You remembered! Nora's going to be so jealous.", 'Em nhớ! Chị Nora sẽ ghen tị lắm cho xem.'),
    L('bd', 2, 'them', 'A sunflower cake? With little lanterns on top?', 'Bánh hình hoa hướng dương à? Lại có đèn lồng nhỏ ở trên nữa?'),
    L('bd', 3, 'them', 'Okay, best birthday ever. But only if you share it.', 'Được rồi, sinh nhật tuyệt nhất. Nhưng chỉ khi em ăn chung.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Trên bánh có gì?', options: [{ id: 'lanterns', vi: 'Đèn lồng nhỏ' }, { id: 'candles', vi: 'Nến' }, { id: 'dice', vi: 'Xúc xắc' }], answer: 'lanterns', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'square-separation',
  title: 'Leo muốn nói chuyện nghiêm túc',
  scene: 'Tối, quảng trường đã tắt đèn. Leo ngồi xuống cạnh bạn, túi đồ dưới chân.',
  lines: [
    L('sp', 1, 'them', "I've thought about it all week. I need a bit of space.", 'Cả tuần nay anh suy nghĩ. Anh cần chút khoảng lặng.'),
    L('sp', 2, 'them', "I'll stay at Nora's in Westbay for a while. Theo's got a sofa.", 'Anh sẽ ở nhà chị Nora trên Westbay một thời gian. Theo có cái ghế sofa.'),
    L('sp', 3, 'them', "I'll come back down. But only when we can really talk.", 'Anh sẽ về lại. Nhưng chỉ khi mình thật sự nói chuyện được với nhau.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Leo sẽ ở đâu?', options: [{ id: 'nora', vi: 'Nhà chị Nora ở Westbay' }, { id: 'grace', vi: 'Nhà bà Grace' }, { id: 'bakery', vi: 'Căn hộ trên tiệm bánh ở Westbay' }], answer: 'nora', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'square-mediation',
  title: 'Chị Nora ngồi ở giữa',
  scene: 'Nora xuống bằng xe buýt số chín. Ba người ngồi ở cái bàn cạnh đài phun nước.',
  third: 'nora',
  lines: [
    L('md', 1, 'third', "I came down on the number nine, so you've both got one hour.", 'Chị xuống bằng xe số chín, nên hai đứa có một tiếng thôi.'),
    L('md', 2, 'third', "He always says he's fine. He isn't, by the way.", 'Nó lúc nào cũng bảo ổn. Mà nó không ổn đâu.'),
    L('md', 3, 'third', 'He needs to hear it, not guess it. Tell him straight.', 'Nó cần được nghe, không phải đoán. Nói thẳng với nó đi.'),
    L('md', 4, 'them', "I just want to know you'd pick me, if you had to.", 'Anh chỉ muốn biết, nếu phải chọn, em sẽ chọn anh.'),
    L('md', 5, 'them', 'Not every day. Just when it counts.', 'Không phải ngày nào. Chỉ những lúc quan trọng.'),
    L('md', 6, 'third', 'There. Was that so hard? Now hug, both of you.', 'Đấy. Có khó gì đâu? Giờ ôm nhau đi, cả hai.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Chị Nora', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Leo', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Leo cần điều gì?', options: [{ id: 'pick', vi: 'Biết rằng nếu phải chọn, em sẽ chọn anh' }, { id: 'move', vi: 'Em chuyển lên Westbay sống cùng' }, { id: 'games', vi: 'Em tới chơi cờ mỗi tối thứ Ba' }], answer: 'pick', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
/** The three days' titles (written out: a title is translated whole). */
const CONSIDER_TITLES = ['Ngày cân nhắc đầu tiên', 'Ngày cân nhắc thứ hai', 'Ngày cân nhắc cuối cùng'] as const;
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `square-consider-${n}`,
  title: CONSIDER_TITLES[n - 1],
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
  'Ngày đầu sau khi nộp đơn. Leo vẫn ra quảng trường như thường.',
  ['I still put two cups out this morning. Habit.', 'Sáng nay anh vẫn bày ra hai cái ly. Thói quen.'],
  ['So, where do we go from here?', 'Vậy giờ mình tính sao?'],
  ["Let's take the papers back. I want to try again.", 'Mình rút đơn đi anh. Em muốn thử lại.'],
  ["Maybe it's better this way.", 'Có lẽ thế này lại tốt hơn.'],
  ['Okay. But only if we actually talk this time.', 'Được. Nhưng chỉ khi lần này mình thật sự nói chuyện với nhau.'],
  ["Maybe. I hope you're right about that.", 'Có lẽ. Mong là em đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Leo ngồi bên đài phun nước, điện thoại trên tay.',
  ['Nora called. She asked if she should come down again.', 'Chị Nora gọi. Chị hỏi có cần xuống nữa không.'],
  ['What do I tell her?', 'Anh nói gì với chị đây?'],
  ["Tell her we're trying again. I want us back.", 'Anh bảo chị là mình đang thử lại. Em muốn mình quay lại.'],
  ["Tell her the truth. It's over.", 'Anh cứ nói thật với chị. Hết rồi.'],
  ['Then you tell her. She likes you better anyway.', 'Vậy em tự nói với chị đi. Đằng nào chị cũng quý em hơn.'],
  ["I will. If that's really what you want.", 'Anh sẽ nói. Nếu đó thật sự là điều em muốn.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Leo đang tắt đèn quảng trường.',
  ["Tomorrow it's all signed. Last chance, I guess.", 'Mai là ký xong hết. Chắc là cơ hội cuối.'],
  ['Anything you want to say before then?', 'Trước lúc đó em có muốn nói gì không?'],
  ["Don't let it go through. Please. Stay.", 'Đừng để nó có hiệu lực. Làm ơn. Ở lại đi anh.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["I was hoping you'd say that. I really was.", 'Anh đã mong em nói vậy. Mong thật đấy.'],
  ['We did. Look after yourself, okay?', 'Ừ, mình đã cố. Em giữ gìn sức khỏe nhé?'],
);

const parting: DramaScene = {
  id: 'square-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Leo ngồi lần cuối bên đài phun nước.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, Tuesday nights are still open to you.', 'Dù thế nào, tối thứ Ba vẫn luôn chào đón em.'),
    L('pt', 2, 'them', 'I mean it. Your seat at the big table stays yours.', 'Anh nói thật. Chỗ của em ở bàn lớn vẫn là của em.'),
    L('pt', 3, 'you', 'Thank you, Leo. For everything.', 'Cảm ơn anh, Leo. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Leo hứa điều gì?', options: [{ id: 'seat', vi: 'Giữ chỗ của em ở bàn lớn' }, { id: 'tea', vi: 'Mời trà sữa mỗi tuần' }, { id: 'flowers', vi: 'Gửi hoa hướng dương' }], answer: 'seat', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'square-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một sáng Chủ nhật. Leo đứng cạnh đài phun nước, như đang đợi ai.',
  lines: [
    L('rc', 1, 'them', 'Hey. Got a minute? Walk with me.', 'Này. Có rảnh một chút không? Đi với anh một đoạn.'),
    L('rc', 2, 'them', 'You stood right here once and told me this fountain was old.', 'Có lần em đứng ngay đây, bảo anh đài phun nước này lâu đời lắm.'),
    L('rc', 3, 'them', 'You stole my line that day. I still think about it.', 'Hôm đó em cướp lời anh. Anh vẫn hay nghĩ về nó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Leo đang nhắc lại chuyện gì?', options: [{ id: 'tour', vi: 'Lần em làm hướng dẫn viên, dẫn anh đi một vòng thị trấn' }, { id: 'proposal', vi: 'Đêm cầu hôn bên đài phun nước' }, { id: 'game', vi: 'Ván cờ đầu tiên em thắng' }], answer: 'tour', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'square',
  mediator: 'nora',
  birthdayDate: '07-14',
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
      you: [L('ex', 1, 'them', "Oh. Hi. Still Tuesdays at Emma's, if you were wondering.", 'Ồ. Chào. Vẫn tối thứ Ba ở quán Emma, nếu em thắc mắc.'), L('ex', 2, 'them', "I'm fine. Nora says I always say that.", 'Anh ổn. Chị Nora bảo lúc nào anh cũng nói thế.')],
      them: [L('ex', 3, 'them', "Hey. Maya's got two teeth now. Thought you'd want to know.", 'Chào em. Bé Maya mọc được hai cái răng rồi. Anh nghĩ em muốn biết.'), L('ex', 4, 'them', 'Nora says hi, by the way.', 'À, chị Nora gửi lời chào em.')],
      kind: [L('ex', 5, 'them', "There she is! Big table, Tuesday. Your seat's still free.", 'Em đây rồi! Bàn lớn, thứ Ba. Chỗ của em vẫn trống.'), L('ex', 6, 'them', "Bubble tea's on me today. Like old times.", 'Hôm nay anh mời trà sữa. Như hồi xưa.')],
    },
    reconcile,
  },
};
