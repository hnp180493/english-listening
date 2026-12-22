// Emma's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Emma runs the café that was her
// grandmother's; she is always at the counter, so when she is upset she says it WHILE she serves: two talks at once,
// a customer's and hers (her jealousy style, docs/marriage-plan.md §5). Ben comes in for his morning coffee (his own
// Gemini voice); Grace, the town's grandmother, is the one who sits the two down during a separation.
//
// Her lines: her own Gemini voice (one clip each, connected); the learner's: a browser voice of their sex, no clip
// (docs/marriage-plan.md §9); Ben's and Grace's: their own Gemini voices.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-cafe-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-cafe-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'cafe-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Sáng, quán vừa mở. Emma vừa lau quầy vừa nói chuyện.',
  lines: [
    L('p1', 1, 'them', "The milkman was late again, so I'm a bit behind today.", 'Ông giao sữa lại tới muộn, nên hôm nay em hơi chậm việc.'),
    L('p1', 2, 'them', 'Here is a thought. Tomorrow, after I close, meet me down at the pier.', 'Em có ý này. Mai, đóng quán xong, mình gặp nhau ở cầu tàu nhé.'),
    L('p1', 3, 'them', "I'll bring two coffees and the last of the lemon cake.", 'Em sẽ mang hai ly cà phê với miếng bánh chanh cuối cùng.'),
    L('p1', 4, 'them', 'Just us and the boats for an hour. I miss that.', 'Chỉ hai đứa mình với mấy con thuyền trong một tiếng. Em nhớ cảm giác đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Emma ở đâu',
          line: id('p1', 2),
          answer: 'pier',
          options: [
            { value: 'pier', label: 'Cầu tàu' },
            { value: 'park', label: 'Công viên' },
            { value: 'plaza', label: 'Quảng trường' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'cafe-promise-2',
  title: 'Hẹn ngắm hoa hướng dương',
  scene: 'Trưa vắng khách. Emma ngồi xuống cạnh bạn một chút.',
  lines: [
    L('p2', 1, 'them', 'Grace says the sunflowers on the farm are finally out.', 'Bà Grace bảo hoa hướng dương ở nông trại cuối cùng cũng nở rồi.'),
    L('p2', 2, 'them', 'So tomorrow, around sunset, meet me by the farm field.', 'Vậy mai, tầm hoàng hôn, mình gặp nhau ở cánh đồng nông trại nhé.'),
    L('p2', 3, 'them', 'Not the orchard. The field with the old scarecrow.', 'Không phải vườn cây ăn trái. Cánh đồng có con bù nhìn cũ ấy.'),
    L('p2', 4, 'them', "I've wanted to sit there with you all week.", 'Cả tuần nay em cứ muốn được ngồi đó với anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Emma ở đâu',
          line: id('p2', 2),
          answer: 'field',
          options: [
            { value: 'field', label: 'Cánh đồng nông trại' },
            { value: 'orchard', label: 'Vườn cây ăn trái' },
            { value: 'pier', label: 'Cầu tàu' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'cafe-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Emma đã ở đó, hai ly cà phê trên tay.',
  lines: [
    L('k1', 1, 'them', "You came! I was half sure you'd forget.", 'Anh tới rồi! Em cứ nghĩ chắc anh sẽ quên.'),
    L('k1', 2, 'them', "Here, it's still warm. I ran the whole way.", 'Đây, vẫn còn ấm. Em chạy suốt cả đoạn đường.'),
    L('k1', 3, 'them', 'This is the bit of the day I look forward to now.', 'Giờ đây là lúc trong ngày em mong nhất.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Vì sao cà phê vẫn còn ấm?', options: [{ id: 'ran', vi: 'Emma chạy suốt đường tới' }, { id: 'new', vi: 'Emma vừa pha ly mới' }, { id: 'flask', vi: 'Emma đựng trong bình giữ nhiệt' }], answer: 'ran', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'cafe-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Emma ngồi sẵn, chiếc khăn trải ra trên cỏ.',
  lines: [
    L('k2', 1, 'them', 'There you are. I saved you the side without ants.', 'Anh đây rồi. Em chừa cho anh phía không có kiến đấy.'),
    L('k2', 2, 'them', 'My gran used to bring me here on Sundays.', 'Hồi xưa bà em hay dẫn em ra đây vào Chủ nhật.'),
    L('k2', 3, 'them', 'She said the cafe can wait an hour. It always does.', 'Bà bảo quán chờ một tiếng cũng được. Lúc nào nó cũng chờ được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Ai từng dẫn Emma ra đây?', options: [{ id: 'gran', vi: 'Bà của Emma' }, { id: 'grace', vi: 'Bà Grace' }, { id: 'mum', vi: 'Mẹ của Emma' }], answer: 'gran', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'cafe-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau, quán đông. Emma vừa đứng quầy vừa nói với bạn; Ben đang chờ ly cà phê của mình.',
  third: 'shop',
  lines: [
    L('qm', 1, 'them', 'Morning. One flat white for Ben, then I want a word with you.', 'Chào buổi sáng. Một ly flat white cho Ben, xong em muốn nói chuyện với anh.'),
    L('qm', 2, 'them', "It's not about the coffee. You said you'd come, and you didn't.", 'Không phải chuyện cà phê. Anh nói sẽ tới, rồi lại không tới.'),
    L('qm', 3, 'them', 'I waited an hour with two cups going cold.', 'Em đợi cả tiếng với hai ly cà phê nguội dần.'),
    L('qm', 4, 'third', 'Is that oat milk or the normal one? Sorry, Emma.', 'Cái đó là sữa yến mạch hay sữa thường? Xin lỗi nha Emma.'),
    L('qm', 5, 'third', "No rush. I'll just read the paper over here.", 'Không vội đâu. Anh ngồi đọc báo đằng này.'),
    L('qm', 6, 'third', 'Actually, could I get a muffin with that as well?', 'À mà cho anh thêm một cái bánh muffin nữa nhé?'),
    L('qm', 7, 'them', 'So? Go on. Say something.', 'Sao? Nói đi. Nói gì đi chứ.'),
    L('qm', 8, 'you', "You're right. I let you down. Can we try again?", 'Em nói đúng. Là anh thất hứa. Mình hẹn lại được không?'),
    L('qm', 9, 'you', 'I thought you said the park, not the pier.', 'Anh tưởng em nói công viên chứ không phải cầu tàu.'),
    L('qm', 10, 'you', "It's only coffee. Why is it such a big deal?", 'Chỉ là ly cà phê thôi mà. Sao phải làm to chuyện vậy?'),
    L('qm', 11, 'them', 'Okay. Thank you for not making excuses.', 'Được rồi. Cảm ơn vì đã không bào chữa.'),
    L('qm', 12, 'them', "Then you weren't listening. That's the whole problem.", 'Vậy là anh không nghe em nói. Chuyện là ở chỗ đó đấy.'),
    L('qm', 13, 'them', "It's never only coffee. Not to me.", 'Với em thì chẳng bao giờ chỉ là ly cà phê.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Emma nói với bạn', lines: [id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Ben ở quầy', lines: [id('qm', 4), id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là mình thất hứa, xin hẹn lại', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Bảo là tưởng hẹn chỗ khác', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Bảo chỉ là ly cà phê thôi mà', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'cafe-cold-missed',
  title: 'Emma đang giận',
  scene: 'Hôm sau nữa. Emma vẫn đứng quầy, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. I've a queue, so be quick.", 'Chào buổi sáng. Khách đang xếp hàng, nói nhanh nhé.'),
    L('cm', 2, 'them', "There's toast if you want some.", 'Có bánh mì nướng nếu anh muốn.'),
    L('cm', 3, 'them', "It's fine. I just sat on the pier like an idiot.", 'Không sao. Em chỉ ngồi ở cầu tàu như một con ngốc thôi.'),
    L('cm', 4, 'them', 'Anyway. I have customers.', 'Thôi. Em còn khách.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'cafe-apology-missed',
  title: 'Xin lỗi Emma',
  scene: 'Quán vừa đóng cửa. Emma đang lật ghế lên bàn.',
  lines: [
    L('am', 1, 'them', 'If you came to say sorry, say what for.', 'Nếu anh tới để xin lỗi thì nói xem xin lỗi vì cái gì.'),
    L('am', 2, 'them', 'Because I waited an hour at the pier for nobody.', 'Vì em đã đợi cả tiếng ở cầu tàu mà chẳng có ai tới.'),
    L('am', 3, 'them', 'Thank you. That is all I needed to hear.', 'Cảm ơn anh. Em chỉ cần nghe có vậy thôi.'),
    L('am', 4, 'them', "Close enough. Help me with these chairs, then.", 'Cũng gần đúng. Thế thì phụ em lật mấy cái ghế này đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'waited an hour', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'cafe-quarrel-gift',
  title: 'Emma có vẻ ghen',
  scene: 'Giờ cao điểm buổi sáng. Emma pha cà phê cho Ben, mắt không nhìn bạn.',
  third: 'shop',
  lines: [
    L('qg', 1, 'them', 'Three customers told me today. Three. Before nine.', 'Hôm nay có ba khách kể với em rồi. Ba người. Trước chín giờ.'),
    L('qg', 2, 'them', 'They saw you give somebody a present. A nice one, apparently.', 'Họ thấy anh tặng quà cho ai đó. Nghe nói là quà xịn.'),
    L('qg', 3, 'them', 'I just think I should hear it from you first.', 'Em chỉ nghĩ lẽ ra em phải được nghe từ chính anh trước.'),
    L('qg', 4, 'third', 'Same as always, Emma. No sugar, I promise.', 'Như mọi khi nhé Emma. Không đường, anh hứa.'),
    L('qg', 5, 'third', 'Did you change the music? I like this one.', 'Em đổi nhạc à? Anh thích bài này.'),
    L('qg', 6, 'them', 'Well?', 'Sao?'),
    L('qg', 7, 'you', 'It was only a thank-you. You should have heard it from me.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra anh phải tự kể với em.'),
    L('qg', 8, 'you', "Who told you that? People talk too much here.", 'Ai kể với em vậy? Ở đây người ta nhiều chuyện quá.'),
    L('qg', 9, 'you', 'Is this about the trip to Westbay?', 'Có phải chuyện chuyến đi Westbay không?'),
    L('qg', 10, 'them', 'Okay. Next time, tell me first. That is all.', 'Được. Lần sau kể em nghe trước. Vậy thôi.'),
    L('qg', 11, 'them', "That's not the point, and you know it.", 'Đó không phải chuyện chính, anh biết mà.'),
    L('qg', 12, 'them', "Westbay? No. I'm talking about the present.", 'Westbay á? Không. Em đang nói chuyện món quà.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Emma nói với bạn', lines: [id('qg', 1), id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Ben ở quầy', lines: [id('qg', 4), id('qg', 5)] },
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
  id: 'cafe-cold-gift',
  title: 'Emma đang giận',
  scene: 'Hôm sau. Emma đặt ly cà phê xuống trước mặt bạn, không nói gì nhiều.',
  lines: [
    L('cg', 1, 'them', 'Your usual.', 'Như mọi khi.'),
    L('cg', 2, 'them', "I'm not cross. I'm just busy.", 'Em không giận. Em chỉ bận thôi.'),
    L('cg', 3, 'them', 'Nobody ever brings me anything nice, that is all.', 'Chỉ là chẳng ai mang tặng em thứ gì đẹp cả, vậy thôi.'),
    L('cg', 4, 'them', 'Drink it before it gets cold.', 'Uống đi kẻo nguội.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'cafe-apology-gift',
  title: 'Xin lỗi Emma',
  scene: 'Tối, Emma đang đếm tiền ở quầy.',
  lines: [
    L('ag', 1, 'them', 'Go on, then. Sorry for what, exactly?', 'Nói đi. Xin lỗi chính xác là vì cái gì?'),
    L('ag', 2, 'them', 'For letting me hear it from the customers first.', 'Vì để em nghe chuyện đó từ khách trước.'),
    L('ag', 3, 'them', "Right. I can live with that. Come here.", 'Ừ. Vậy thì em bỏ qua được. Lại đây.'),
    L('ag', 4, 'them', 'Something like that. I suppose it will do.', 'Đại loại vậy. Chắc là tạm được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'from the customers', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'cafe-quarrel-outing',
  title: 'Emma có vẻ ghen',
  scene: 'Quán đông khách trưa. Ben đứng chờ, Emma vừa đóng hộp bánh vừa nói.',
  third: 'shop',
  lines: [
    L('qo', 1, 'them', 'Sam mentioned something at the bus stop this morning.', 'Sáng nay Sam có nhắc một chuyện ở bến xe.'),
    L('qo', 2, 'them', 'You took the bus up to Westbay. With someone. Not with me.', 'Anh lên Westbay bằng xe buýt. Đi với người khác. Không phải với em.'),
    L('qo', 3, 'them', "I've asked you to go up with me three times.", 'Em đã rủ anh đi cùng ba lần rồi.'),
    L('qo', 4, 'third', 'Two of the cinnamon ones, please. For my dad.', 'Cho anh hai cái bánh quế nhé. Mua cho bố anh.'),
    L('qo', 5, 'third', 'He says yours are better than the city ones.', 'Ổng bảo bánh của em ngon hơn bánh trên thành phố.'),
    L('qo', 6, 'them', 'So what was so good up there?', 'Vậy trên đó có gì hay lắm à?'),
    L('qo', 7, 'you', "Let's go up together this weekend. Just us.", 'Cuối tuần này mình lên đó với nhau nhé. Chỉ hai đứa mình.'),
    L('qo', 8, 'you', "Is this about the lemon cake I didn't finish?", 'Có phải chuyện miếng bánh chanh anh ăn dở không?'),
    L('qo', 9, 'you', "Sam talks too much. It was nothing.", 'Sam nói nhiều quá. Có gì đâu mà.'),
    L('qo', 10, 'them', 'This weekend. I will hold you to that.', 'Cuối tuần này. Anh hứa thì phải giữ lời đấy.'),
    L('qo', 11, 'them', "The cake? No. I'm talking about the bus.", 'Bánh á? Không. Em đang nói chuyện xe buýt.'),
    L('qo', 12, 'them', "Sam hardly talks at all. That's why I believed him.", 'Sam gần như chẳng nói gì. Vì thế em mới tin.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Emma nói với bạn', lines: [id('qo', 1), id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Ben ở quầy', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Rủ Emma cuối tuần cùng lên Westbay', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Hỏi có phải chuyện miếng bánh chanh ăn dở', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Đổ cho Sam nói nhiều', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'cafe-cold-outing',
  title: 'Emma đang giận',
  scene: 'Hôm sau. Emma đang viết bảng thực đơn bằng phấn.',
  lines: [
    L('co', 1, 'them', 'Soup of the day is tomato.', 'Súp hôm nay là súp cà chua.'),
    L('co', 2, 'them', 'I might close early on Saturday.', 'Thứ Bảy chắc em đóng cửa sớm.'),
    L('co', 3, 'them', 'Maybe I will take the bus somewhere too. On my own.', 'Có khi em cũng bắt xe buýt đi đâu đó. Một mình.'),
    L('co', 4, 'them', 'Mind the chalk. It gets everywhere.', 'Coi chừng phấn. Nó dính khắp nơi đấy.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'cafe-apology-outing',
  title: 'Xin lỗi Emma',
  scene: 'Tối. Emma ngồi ở bậc cửa quán, tay cầm ly trà.',
  lines: [
    L('ao', 1, 'them', "If it's sorry, I want to know what for.", 'Nếu là xin lỗi thì em muốn biết xin lỗi vì cái gì.'),
    L('ao', 2, 'them', 'For going up to the city with someone else and not me.', 'Vì lên thành phố với người khác mà không phải với em.'),
    L('ao', 3, 'them', 'Saturday, then. The first bus. Do not be late.', 'Vậy thứ Bảy. Chuyến xe đầu tiên. Đừng có trễ.'),
    L('ao', 4, 'them', 'Mm. Something like that.', 'Ừm. Đại loại thế.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'someone else', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'cafe-quarrel-neglect',
  title: 'Emma có chuyện muốn nói',
  scene: 'Sáng. Ben đọc báo ở bàn góc. Emma đặt khay xuống mạnh hơn mọi khi.',
  third: 'shop',
  lines: [
    L('qn', 1, 'them', 'You walked past the window three days running.', 'Ba ngày liền anh đi ngang qua cửa sổ.'),
    L('qn', 2, 'them', "Not even a wave. I'm right here, you know.", 'Đến cái vẫy tay cũng không. Em ở ngay đây mà.'),
    L('qn', 3, 'third', 'Emma, the crossword wants a word for a big wave.', 'Emma ơi, ô chữ hỏi một từ chỉ con sóng lớn.'),
    L('qn', 4, 'third', 'Seven letters. Never mind, I will ask Grace.', 'Bảy chữ cái. Thôi khỏi, để anh hỏi bà Grace.'),
    L('qn', 5, 'them', 'Is the town more interesting than me now?', 'Giờ thị trấn thú vị hơn em rồi à?'),
    L('qn', 6, 'you', "I've been miles away. That's not fair on you.", 'Dạo này anh cứ để đầu óc đâu đâu. Vậy là không công bằng với em.'),
    L('qn', 7, 'you', 'I was busy. You were busy too.', 'Anh bận. Em cũng bận mà.'),
    L('qn', 8, 'you', 'Did I forget we were meeting?', 'Anh quên một cái hẹn à?'),
    L('qn', 9, 'them', 'Thank you. Come by tomorrow. Just say hello.', 'Cảm ơn anh. Mai ghé qua đi. Chỉ cần chào một câu.'),
    L('qn', 10, 'them', 'Busy enough to walk past me? Right.', 'Bận tới mức đi ngang qua em à? Ừ.'),
    L('qn', 11, 'them', 'No meeting. Just me, at the window.', 'Không có hẹn nào cả. Chỉ có em, ở bên cửa sổ.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Emma nói với bạn', lines: [id('qn', 1), id('qn', 2)], key: id('qn', 1) },
        { label: 'Ben ở bàn góc', lines: [id('qn', 3), id('qn', 4)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là dạo này lơ đãng, không công bằng với Emma', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Bảo ai cũng bận', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Hỏi có phải mình quên hẹn', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'cafe-cold-neglect',
  title: 'Emma đang giận',
  scene: 'Hôm sau. Emma đứng sau quầy, đang tưới chậu húng quế.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hello.', 'Ồ. Chào.'),
    L('cn', 2, 'them', 'The basil needs more sun, I think.', 'Em nghĩ chậu húng quế cần thêm nắng.'),
    L('cn', 3, 'them', 'Things you walk past every day still need looking at.', 'Những thứ ngày nào đi ngang cũng vẫn cần được nhìn tới.'),
    L('cn', 4, 'them', 'Anyway. Coffee?', 'Thôi. Cà phê không?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'cafe-apology-neglect',
  title: 'Xin lỗi Emma',
  scene: 'Quán đóng cửa. Emma ngồi một mình ở bàn cạnh cửa sổ.',
  lines: [
    L('an', 1, 'them', "Sorry isn't on the menu. Tell me what it's for.", 'Xin lỗi đâu có trong thực đơn. Nói em nghe là vì cái gì.'),
    L('an', 2, 'them', 'For walking past my window like I was not there.', 'Vì đi ngang qua cửa sổ của em như thể em không có ở đó.'),
    L('an', 3, 'them', 'Okay. I missed you, that is all it was.', 'Được. Chỉ là em nhớ anh, vậy thôi.'),
    L('an', 4, 'them', "Close. Close enough for tonight.", 'Gần đúng. Tối nay vậy là được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'past my window', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Emma asks every guest what they want before they sit down: deciding for her is what hurts. She closed early for lemons.
const quarrelHome: DramaScene = {
  id: 'cafe-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Emma vào nhà. Emma đứng lại ngay trên tấm thảm chùi chân, không cởi áo khoác.',
  lines: [
    { ...L('qh', 1, 'them', "Hold on. This isn't the way to the market.", 'Khoan đã. Đây đâu phải đường ra chợ.'), mood: 'serious' },
    L('qh', 2, 'them', 'I closed early for you. I thought we were buying lemons.', 'Em đóng quán sớm vì anh. Em cứ tưởng mình đi mua chanh.'),
    { ...L('qh', 3, 'them', 'When people go quiet and shut the door, they usually want something.', 'Người ta mà im re rồi đóng cửa lại thì thường là đang muốn gì đó.'), mood: 'serious' },
    L('qh', 4, 'them', "So what was the plan? And don't sugar-coat it.", 'Vậy anh tính sao? Đừng có nói ngọt.'),
    L('qh', 5, 'you', 'No plan. I should have asked before I opened the door.', 'Anh chẳng tính gì cả. Lẽ ra anh phải hỏi trước khi mở cửa.'),
    L('qh', 6, 'you', "It was a surprise. I thought you'd like it.", 'Anh muốn làm em bất ngờ. Anh tưởng em sẽ thích.'),
    L('qh', 7, 'you', "You're my girlfriend. Do I need to ask?", 'Em là bạn gái anh mà. Anh cũng phải hỏi à?'),
    { ...L('qh', 8, 'them', "Good answer. Then I'll stay for one coffee, and I'm making it.", 'Trả lời được đấy. Vậy em ở lại một ly cà phê, mà để em pha.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', 'A surprise is a cake. This is a closed door.', 'Bất ngờ là cái bánh kem. Còn đây là cánh cửa đóng kín.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "You ask before you pull up a chair at my counter. I'm going.", 'Ở quầy của em, kéo cái ghế anh còn hỏi. Em về đây.'), mood: 'angry' },
    { ...L('qh', 11, 'them', "I'm still standing on your doormat. Your turn.", 'Em vẫn đang đứng trên thảm chùi chân nhà anh. Tới lượt anh nói.'), mood: 'serious' },
    L('qh', 12, 'you', "You're right. It wasn't fair to decide for you.", 'Em nói đúng. Anh tự quyết thay em như vậy là không phải.'),
    L('qh', 13, 'you', "Relax. Sit down, you're here now.", 'Thoải mái đi. Ngồi xuống, đằng nào cũng tới rồi.'),
    { ...L('qh', 14, 'them', 'Thank you. Now, where do you keep your cups?', 'Cảm ơn anh. Giờ thì cốc nhà anh để đâu?'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "I'm not a parcel. You can't just put me down somewhere.", 'Em đâu phải bưu kiện. Anh không thể cứ đặt em xuống đâu cũng được.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Emma đang nghi ngờ điều gì?', options: [{ id: 'lemons', vi: 'Bạn quên mất chuyện mua chanh' }, { id: 'intent', vi: 'Bạn có ý gì đó mà không nói với Emma' }, { id: 'cook', vi: 'Bạn muốn Emma nấu bữa tối' }], answer: 'intent', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Bảo bạn muốn làm Emma bất ngờ', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nói bạn không tính gì, nhận là phải hỏi trước khi mở cửa', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Hỏi lại: bạn gái rồi mà cũng phải hỏi à', say: id('qh', 7), reply: [id('qh', 10)], right: false },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Bảo Emma cứ thoải mái, đằng nào cũng tới rồi', say: id('qh', 13), reply: [id('qh', 15)], right: false },
        { label: 'Nhận là tự quyết thay Emma thì không phải', say: id('qh', 12), reply: [id('qh', 14)], right: true },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'cafe-cold-home',
  title: 'Emma còn giận',
  scene: 'Hôm sau, Emma lau quầy, chỉ ngước lên đúng một lần.',
  lines: [
    { ...L('ch', 1, 'them', 'Hello. The usual?', 'Chào anh. Như mọi khi chứ?'), mood: 'pout' },
    L('ch', 2, 'them', 'The lemons came this morning. I bought them myself.', 'Sáng nay chanh tới rồi. Em tự đi mua.'),
    L('ch', 3, 'them', 'In here, people say what they want before they sit down.', 'Ở đây, ai cũng nói mình muốn gì rồi mới ngồi xuống.'),
    L('ch', 4, 'them', "That's two fifty. Next, please.", 'Hai đồng rưỡi. Mời khách tiếp theo.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'cafe-apology-home',
  title: 'Xin lỗi Emma',
  scene: 'Cuối ngày, Emma lật ghế lên bàn, chừa lại đúng một cái.',
  lines: [
    { ...L('ah', 1, 'them', "One chair left. Sit, and tell me what you're sorry for.", 'Còn đúng một cái ghế. Anh ngồi xuống, rồi nói xem xin lỗi vì cái gì.'), mood: 'serious' },
    L('ah', 2, 'them', 'You decided for me, and then you shut the door.', 'Anh tự quyết thay em, rồi đóng cửa lại.'),
    { ...L('ah', 3, 'them', "Thank you. Ask me on Sunday. I'll bring the cake.", 'Cảm ơn anh. Chủ nhật hỏi em đi. Em mang bánh theo.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "Not quite the recipe, but it'll do. Ask first next time.", 'Chưa đúng công thức lắm, nhưng tạm được. Lần sau hỏi trước nhé.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'decided for me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'cafe-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Emma bận, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hi. I can't really talk, the oven's on.", 'Chào. Em không nói chuyện được đâu, lò đang bật.'),
    L('c1', 2, 'them', 'Maybe later. Or maybe tomorrow. We will see.', 'Có lẽ để sau. Hoặc mai. Để xem.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Emma không nói chuyện được?', options: [{ id: 'oven', vi: 'Lò nướng đang bật' }, { id: 'customer', vi: 'Có khách đang chờ' }, { id: 'phone', vi: 'Đang nghe điện thoại' }], answer: 'oven', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'cafe-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Emma đang xếp ly, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. The coffee machine is playing up again.", 'Ồ, anh đấy à. Máy pha cà phê lại trục trặc.'),
    L('c2', 2, 'them', "I've got a lot on. Don't wait around for me.", 'Em đang nhiều việc lắm. Đừng đợi em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Cái gì đang trục trặc?', options: [{ id: 'machine', vi: 'Máy pha cà phê' }, { id: 'oven', vi: 'Lò nướng' }, { id: 'fridge', vi: 'Tủ lạnh' }], answer: 'machine', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'cafe-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Emma đang lật cuốn lịch treo sau quầy.',
  lines: [
    L('bt', 1, 'them', "Grace asked when my birthday is. I said, don't you dare.", 'Bà Grace hỏi sinh nhật em là khi nào. Em bảo bà đừng có mà bày vẽ.'),
    L('bt', 2, 'them', "It's the thirteenth of March, if you must know.", 'Là ngày mười ba tháng Ba, nếu anh nhất định muốn biết.'),
    L('bt', 3, 'them', 'No fuss. A slice of cake and a walk is plenty.', 'Không cần bày vẽ. Một miếng bánh với đi dạo là đủ rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Emma',
          line: id('bt', 2),
          answer: '03-13',
          options: [
            { value: '03-13', label: '13 tháng 3' },
            { value: '03-30', label: '30 tháng 3' },
            { value: '05-13', label: '13 tháng 5' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'cafe-birthday-day',
  title: 'Sinh nhật Emma',
  scene: 'Ngày mười ba tháng Ba. Bạn mang một miếng bánh tới quán.',
  lines: [
    L('bd', 1, 'them', 'You remembered! I said no fuss, and you remembered.', 'Anh nhớ! Em bảo không bày vẽ, mà anh vẫn nhớ.'),
    L('bd', 2, 'them', "And it's lemon. Of course it's lemon.", 'Lại còn vị chanh nữa. Dĩ nhiên là vị chanh rồi.'),
    L('bd', 3, 'them', 'Come on. The walk was part of the deal.', 'Đi nào. Đi dạo cũng nằm trong giao kèo mà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Bánh vị gì?', options: [{ id: 'lemon', vi: 'Vị chanh' }, { id: 'melon', vi: 'Vị dưa' }, { id: 'chocolate', vi: 'Sô cô la' }], answer: 'lemon', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'cafe-separation',
  title: 'Emma muốn nói chuyện nghiêm túc',
  scene: 'Tối, quán tắt bớt đèn. Emma ngồi đối diện bạn.',
  lines: [
    L('sp', 1, 'them', "I've been thinking all week, and I need some space.", 'Cả tuần nay em suy nghĩ, và em cần một chút khoảng lặng.'),
    L('sp', 2, 'them', "I'll stay in Gran's old flat above the cafe for a while.", 'Em sẽ ở tạm căn hộ cũ của bà, trên lầu quán, một thời gian.'),
    L('sp', 3, 'them', "It's not forever. I just can't keep waiting for you.", 'Không phải mãi mãi. Chỉ là em không thể cứ đợi anh mãi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Emma sẽ ở đâu?', options: [{ id: 'flat', vi: 'Căn hộ cũ của bà, trên lầu quán' }, { id: 'grace', vi: 'Nhà bà Grace' }, { id: 'city', vi: 'Một phòng trọ ở Westbay' }], answer: 'flat', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'cafe-mediation',
  title: 'Bà Grace ngồi ở giữa',
  scene: 'Bàn bếp nhà bà Grace. Ấm trà giữa ba người, Emma ngồi phía bên kia.',
  third: 'home',
  lines: [
    L('md', 1, 'third', 'Right. Tea first. Then everybody says one true thing.', 'Được rồi. Uống trà trước. Rồi mỗi người nói một điều thật lòng.'),
    L('md', 2, 'third', "I nursed for forty years. I know when people aren't listening.", 'Bà làm y tá bốn mươi năm. Bà biết khi nào người ta không chịu nghe nhau.'),
    L('md', 3, 'third', 'She needs to be asked, love. Not told.', 'Con bé cần được hỏi, con à. Không phải bị bảo.'),
    L('md', 4, 'them', 'I just want to feel like I come first sometimes.', 'Em chỉ muốn có lúc thấy mình được đặt lên đầu tiên.'),
    L('md', 5, 'them', 'Not every day. Just sometimes. Is that too much?', 'Không phải ngày nào. Chỉ thỉnh thoảng thôi. Vậy có nhiều quá không?'),
    L('md', 6, 'third', 'There. Now we are getting somewhere.', 'Đấy. Giờ thì mới ra chuyện.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Bà Grace', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Emma', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Emma cần điều gì?', options: [{ id: 'first', vi: 'Thỉnh thoảng được đặt lên đầu tiên' }, { id: 'help', vi: 'Có người phụ việc ở quán' }, { id: 'move', vi: 'Chuyển lên Westbay sống' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
/** The three days' titles (written out: a title is translated whole). */
const CONSIDER_TITLES = ['Ngày cân nhắc đầu tiên', 'Ngày cân nhắc thứ hai', 'Ngày cân nhắc cuối cùng'] as const;
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `cafe-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Emma vẫn mở quán như thường.',
  ['I kept the window table free this morning. Old habit.', 'Sáng nay em vẫn chừa cái bàn cạnh cửa sổ. Thói quen cũ.'],
  ['So where do we go from here?', 'Vậy giờ mình tính sao?'],
  ["Let's take the papers back. I want to try again.", 'Mình rút lại giấy tờ đi. Anh muốn thử lại.'],
  ["Maybe it's better this way.", 'Có lẽ thế này lại tốt hơn.'],
  ['Okay. Slowly, though. Very slowly.', 'Được. Nhưng từ từ thôi. Thật từ từ.'],
  ['Maybe. I hope you are right.', 'Có lẽ. Mong là anh đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Emma đứng ngoài hiên quán, ôm ly trà.',
  ['Ben asked if we were alright. I said ask me on Friday.', 'Ben hỏi hai đứa mình có ổn không. Em bảo thứ Sáu hỏi lại.'],
  ['And what do I tell him on Friday?', 'Thế thứ Sáu em nói gì với anh ấy?'],
  ['Tell him we\'re trying again. I want us back.', 'Bảo anh ấy là mình đang thử lại. Anh muốn mình quay lại.'],
  ["Tell Ben the truth. It's over.", 'Cứ nói thật với Ben. Hết rồi.'],
  ['Then tell him yourself. He will be pleased.', 'Vậy anh tự nói với anh ấy đi. Anh ấy sẽ mừng lắm.'],
  ['I will. If that is really what you want.', 'Em sẽ nói. Nếu đó thật sự là điều anh muốn.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Emma đang đóng cửa quán.',
  ['Tomorrow it is all signed and done. Last chance, I suppose.', 'Mai là ký xong hết. Chắc là cơ hội cuối.'],
  ['Is there anything you want to say?', 'Anh có điều gì muốn nói không?'],
  ["Don't let it go through. Please. Stay.", 'Đừng để giấy tờ có hiệu lực. Làm ơn. Ở lại đi.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ['I was hoping you would say that.', 'Em đã mong anh sẽ nói vậy.'],
  ['We did. Take care of yourself.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'cafe-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Emma ngồi lần cuối ở cái bàn cạnh cửa sổ.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, you are always welcome for a coffee.', 'Dù thế nào, anh lúc nào ghé uống cà phê cũng được.'),
    L('pt', 2, 'them', 'I mean it. On the house, the first one anyway.', 'Em nói thật. Miễn phí, ít nhất là ly đầu tiên.'),
    L('pt', 3, 'you', 'Thank you, Emma. For all of it.', 'Cảm ơn em, Emma. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Emma hứa điều gì?', options: [{ id: 'free', vi: 'Ly cà phê đầu tiên miễn phí' }, { id: 'cake', vi: 'Giữ phần bánh chanh' }, { id: 'table', vi: 'Giữ bàn cạnh cửa sổ' }], answer: 'free', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'cafe-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một buổi chiều mưa. Bạn ghé quán, Emma đang kéo ghế ngoài hiên vào.',
  lines: [
    L('rc', 1, 'them', 'Grab the other end, would you? Like you used to.', 'Phụ em đầu bên kia được không? Như hồi trước ấy.'),
    L('rc', 2, 'them', 'The first time it rained, we got soaked doing this.', 'Lần đầu trời mưa, mình ướt sũng vì vụ này.'),
    L('rc', 3, 'them', "I've missed having someone on the other end.", 'Em nhớ cảm giác có người ở đầu bên kia.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Emma đang nhắc lại chuyện gì?', options: [{ id: 'chairs', vi: 'Lần đầu cùng kéo ghế vào lúc trời mưa' }, { id: 'pier', vi: 'Buổi hẹn ở cầu tàu' }, { id: 'cake', vi: 'Lần làm cháy bánh chanh' }], answer: 'chairs', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'cafe',
  mediator: 'home',
  birthdayDate: '03-13',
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
      you: [L('ex', 1, 'them', 'Oh. Hello. The usual, I suppose?', 'Ồ. Chào. Như mọi khi hả?'), L('ex', 2, 'them', 'Still black, no sugar. Some things stay the same.', 'Vẫn đen, không đường. Có những thứ vẫn y nguyên.')],
      them: [L('ex', 3, 'them', 'Hi. I hope you are looking after yourself.', 'Chào. Mong là anh vẫn tự chăm sóc mình.'), L('ex', 4, 'them', "I'm doing better. Thanks for asking.", 'Em đỡ hơn rồi. Cảm ơn đã hỏi.')],
      kind: [L('ex', 5, 'them', "There you are! First one's still on the house.", 'Anh đây rồi! Ly đầu tiên vẫn miễn phí nhé.'), L('ex', 6, 'them', 'Sit at the window. It is still your table.', 'Ngồi bàn cạnh cửa sổ đi. Vẫn là bàn của anh mà.')],
    },
    reconcile,
  },
};
