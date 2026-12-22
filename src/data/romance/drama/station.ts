// Sam's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Sam runs the bus stop, hates the
// phone and texts three words at a time; in person he is easy and warm, but when he is hurt he goes quiet: his lines
// shrink to three words, and the reason he will not say comes out sideways, through Chip ("Chip waited by the door")
// or through his cousin Rico, who rings "for him" (docs/city.md §2: Rico phones Sam's mom for him). The listening is
// what is NOT said: the line that gives the hurt away, the "I'm fine" that means the opposite, Rico's version.
// Mrs Okafor rings the station every morning to check the times (docs/city.md); Lily takes the nine to her job in the
// city. The mediator is Rico, the cousin (Westbay: a browser voice, no clip).
//
// Sam's lines: his own Gemini voice (one clip each, connected); the learner's: a browser voice of their sex, no clip
// (docs/marriage-plan.md §9); Lily's: her own Gemini voice; Rico's and Mrs Okafor's: browser voices (Westbay).

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-station-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-station-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'station-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Sáng sớm ở trạm xe buýt. Sam uống ly latte đá, Chip nằm dưới chân anh.',
  lines: [
    L('p1', 1, 'them', "The number nine's late again. Some things never change.", 'Xe số chín lại trễ. Có những thứ chẳng bao giờ đổi.'),
    L('p1', 2, 'them', "Tomorrow's quiet. Meet me on the beach at five thirty.", 'Mai vắng khách. Năm rưỡi chiều mình gặp nhau ở bãi biển nhé.'),
    L('p1', 3, 'them', 'I sit on a bench all day. I want sand and sea.', 'Cả ngày anh ngồi ghế đá rồi. Anh muốn cát với biển.'),
    L('p1', 4, 'them', "Chip's bringing his ball. He won't bring it back, though.", 'Chip sẽ mang bóng theo. Có điều nó sẽ không mang về đâu.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Sam ở đâu',
          line: id('p1', 2),
          answer: 'beach',
          options: [
            { value: 'beach', label: 'Bãi biển' },
            { value: 'bench', label: 'Ghế đá ở trạm xe' },
            { value: 'pier', label: 'Bến câu cá' },
          ],
        },
        {
          key: 'when',
          label: 'Mấy giờ',
          line: id('p1', 2),
          answer: '17:30',
          options: [
            { value: '17:30', label: '5 giờ 30 chiều' },
            { value: '17:13', label: '5 giờ 13 chiều' },
            { value: '21:30', label: '9 giờ 30 tối' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'station-promise-2',
  title: 'Hẹn sau chuyến xe cuối',
  scene: 'Tối, Sam về tới nhà, tháo khăn quàng. Chip chạy ra cửa đón.',
  lines: [
    L('p2', 1, 'them', 'Mrs Okafor rang this morning. She did all the talking, as usual.', 'Sáng nay bà Okafor gọi. Như mọi khi, bà nói hết phần.'),
    L('p2', 2, 'them', 'Tomorrow, after the last bus, meet me at the lighthouse.', 'Mai, sau chuyến xe cuối, mình gặp nhau ở ngọn hải đăng nhé.'),
    L('p2', 3, 'them', "Last bus goes at ten fifteen. I'll be there by half past.", 'Chuyến cuối chạy lúc mười giờ mười lăm. Mười giờ rưỡi anh có mặt.'),
    L('p2', 4, 'them', 'Bring your big scarf. The wind up there is no joke.', 'Mang cái khăn to của em theo. Gió trên đó không đùa được đâu.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Sam ở đâu',
          line: id('p2', 2),
          answer: 'lighthouse',
          options: [
            { value: 'lighthouse', label: 'Ngọn hải đăng' },
            { value: 'harbour', label: 'Bến cảng' },
            { value: 'station', label: 'Trạm xe buýt' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'station-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Sam đã ở đó, tay cầm hai ly trà sữa, Chip chạy vòng quanh.',
  lines: [
    L('k1', 1, 'them', "You came. Chip saw you first. He's been staring at the road.", 'Em tới rồi. Chip thấy em trước. Nó cứ nhìn chằm chằm ra đường.'),
    L('k1', 2, 'them', 'Here, your bubble tea. I only drank a little of it.', 'Đây, trà sữa của em. Anh chỉ uống một chút thôi.'),
    L('k1', 3, 'them', 'Okay, maybe half. It was a long walk.', 'Thôi được, chắc là một nửa. Đường đi xa mà.'),
    L('k1', 4, 'them', "This is the best bit of my week. Don't tell Chip.", 'Đây là lúc vui nhất trong tuần của anh. Đừng kể với Chip.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Ly trà sữa của bạn thế nào?', options: [{ id: 'drank', vi: 'Sam đã uống bớt' }, { id: 'new', vi: 'Sam vừa mua thêm ly mới' }, { id: 'forgot', vi: 'Sam để quên ở trạm xe' }], answer: 'drank', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'station-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Sam đứng chờ sẵn, gió thổi tung mép khăn quàng của anh.',
  lines: [
    L('k2', 1, 'them', "There you are. I've been here since twenty past. I'm good at waiting.", 'Em đây rồi. Anh ở đây từ mười giờ hai mươi. Anh giỏi chờ lắm.'),
    L('k2', 2, 'them', "Here, take the blue scarf. Not the green one. That one is Mom's.", 'Đây, quàng cái khăn xanh dương này. Không phải cái xanh lá. Cái đó của mẹ.'),
    L('k2', 3, 'them', "See those lights on the hill road? That's the last nine, going home.", 'Thấy mấy ánh đèn trên đường đồi không? Chuyến số chín cuối cùng đang về đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Sam đưa bạn cái khăn nào?', options: [{ id: 'blue', vi: 'Cái khăn xanh dương' }, { id: 'green', vi: 'Cái khăn xanh lá mẹ anh đan' }, { id: 'yellow', vi: 'Cái khăn vàng anh mới mua' }], answer: 'blue', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'station-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau ở trạm xe. Điện thoại bàn reo: bà Okafor gọi đối giờ như mọi sáng, loa ngoài bật sẵn.',
  third: 'okafor',
  lines: [
    L('qm', 1, 'them', "Hang on. That's Mrs Okafor. Every morning, seven sharp.", 'Chờ chút. Bà Okafor đấy. Sáng nào cũng đúng bảy giờ.'),
    L('qm', 2, 'them', 'I waited an hour. Chip waited too. He kept watching the road.', 'Anh đợi cả tiếng. Chip cũng đợi. Nó cứ nhìn ra đường mãi.'),
    L('qm', 3, 'them', 'Then the sun went down. So we walked home.', 'Rồi mặt trời lặn. Thế là hai đứa đi bộ về.'),
    L('qm', 4, 'third', 'Morning, Sam dear. Your first nine left here at six forty.', 'Chào cậu Sam. Chuyến số chín đầu tiên rời ga lúc sáu giờ bốn mươi.'),
    L('qm', 5, 'third', "It's seven minutes late, not ten. They always round it up.", 'Trễ bảy phút thôi, không phải mười. Lúc nào họ cũng làm tròn lên.'),
    L('qm', 6, 'third', "Sam? Say your three words, dear, and I'll let you go.", 'Sam? Nói ba chữ của cậu đi, rồi bà cho cậu đi.'),
    L('qm', 7, 'them', "I'm not mad. I'm just quiet today.", 'Anh không giận. Hôm nay anh chỉ ít nói thôi.'),
    L('qm', 8, 'you', "I didn't come, and you waited. I'm sorry, Sam.", 'Em không tới, còn anh thì đợi. Em xin lỗi, Sam.'),
    L('qm', 9, 'you', "You're not mad? Good. Then we're fine.", 'Anh không giận à? Tốt. Vậy là ổn rồi.'),
    L('qm', 10, 'you', 'Mrs Okafor keeps you busy, huh?', 'Bà Okafor làm anh bận rộn ghê nhỉ?'),
    L('qm', 11, 'them', 'Okay. Thanks for saying it. Chip forgives faster than me, though.', 'Được rồi. Cảm ơn em đã nói ra. Có điều Chip tha thứ nhanh hơn anh.'),
    L('qm', 12, 'them', "Sure. Fine. The nine's here.", 'Ừ. Ổn. Xe số chín tới rồi.'),
    L('qm', 13, 'them', "This isn't about Mrs Okafor.", 'Chuyện này đâu phải chuyện bà Okafor.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Sam nói với bạn', lines: [id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Bà Okafor trên loa', lines: [id('qm', 4), id('qm', 5), id('qm', 6)] },
      ],
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là mình không tới, để anh phải đợi', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Tin lời anh nói, coi như không sao', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Nói chuyện bà Okafor', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'station-cold-missed',
  title: 'Sam đang giận',
  scene: 'Hôm sau nữa. Sáng ở nhà, Sam quàng khăn chuẩn bị đi làm, nói rất ít.',
  lines: [
    L('cm', 1, 'them', 'Coffee. On the table.', 'Cà phê. Trên bàn.'),
    L('cm', 2, 'them', "Chip's fed. Don't worry.", 'Chip ăn rồi. Đừng lo.'),
    L('cm', 3, 'them', 'Chip still sits by the door at night. Just in case.', 'Tối Chip vẫn ngồi ở cửa. Phòng khi có ai về.'),
    L('cm', 4, 'them', "Nine's early. Got to go.", 'Xe chín tới sớm. Anh đi đây.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'station-apology-missed',
  title: 'Xin lỗi Sam',
  scene: 'Tối ở trạm xe, chuyến cuối vừa chạy. Sam đang khóa quầy vé.',
  lines: [
    L('am', 1, 'them', 'Sorry is one word. I need a few more.', 'Xin lỗi chỉ là một chữ. Anh cần thêm vài chữ nữa.'),
    L('am', 2, 'them', 'I waited an hour in the cold. That\'s the part that hurt.', 'Anh đợi cả tiếng trong gió lạnh. Anh buồn là vì chuyện đó đấy.'),
    L('am', 3, 'them', "Okay. That's all I needed. Share my umbrella home?", 'Được rồi. Anh chỉ cần có vậy. Che chung ô về nhà nhé?'),
    L('am', 4, 'them', 'Close enough. Come on, the last bus is gone anyway.', 'Cũng gần đúng. Đi thôi, đằng nào chuyến cuối cũng chạy rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'in the cold', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'station-quarrel-gift',
  title: 'Sam có vẻ ghen',
  scene: 'Tối ở nhà. Điện thoại của bạn reo: Rico gọi, loa ngoài. Sam ngồi ngay đó, gãi tai Chip, không nói gì.',
  third: 'rico',
  lines: [
    L('qg', 1, 'them', "That's Rico. I asked him to call. You know why.", 'Rico đấy. Anh nhờ anh ấy gọi. Em biết vì sao mà.'),
    L('qg', 2, 'third', "Hey, it's Rico. Sam texted me three words. Present. Not me.", 'Rico đây. Sam nhắn anh ba chữ. Quà. Không phải anh.'),
    L('qg', 3, 'third', "From Sam, that's a whole speech. He's hurt. I'm just the messenger.", 'Với Sam thế là cả bài diễn văn. Nó buồn đấy. Anh chỉ là người đưa tin.'),
    L('qg', 4, 'them', 'Half the town tells me things at the stop.', 'Nửa thị trấn kể chuyện cho anh nghe ở trạm xe.'),
    L('qg', 5, 'them', 'I just sell tickets and listen.', 'Anh chỉ bán vé và nghe thôi.'),
    L('qg', 6, 'them', "Rico talks too much. But he's not wrong.", 'Rico nói nhiều quá. Nhưng anh ấy nói không sai.'),
    L('qg', 7, 'you', 'It was only a thank-you gift. I should have told you first.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra em phải kể với anh trước.'),
    L('qg', 8, 'you', 'Why get Rico to call? You could just tell me.', 'Sao phải nhờ Rico gọi? Anh cứ nói thẳng với em là được.'),
    L('qg', 9, 'you', 'Is this about me going up to Westbay?', 'Có phải chuyện em lên Westbay không?'),
    L('qg', 10, 'them', 'Okay. Next time, tell me. Not the whole bus stop.', 'Được. Lần sau kể anh nghe. Đừng để cả trạm xe kể.'),
    L('qg', 11, 'them', "You know I can't. That's why Rico called.", 'Em biết anh không nói được mà. Thế nên Rico mới gọi.'),
    L('qg', 12, 'them', 'Westbay? No. The present. Rico said it.', 'Westbay á? Không. Món quà. Rico nói rồi đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico trên loa', lines: [id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Sam lẩm bẩm', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Hỏi sao không tự nói mà nhờ Rico', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Hỏi có phải vì chuyến đi Westbay', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'station-cold-gift',
  title: 'Sam đang giận',
  scene: 'Hôm sau. Sam ngồi trên sofa vuốt lông Chip, không nhìn bạn.',
  lines: [
    L('cg', 1, 'them', "Hey. Chip's had his walk.", 'Chào. Chip đi dạo rồi.'),
    L('cg', 2, 'them', 'Nine was late. Again.', 'Xe chín trễ. Lại thế.'),
    L('cg', 3, 'them', 'Chip likes presents too, you know. Just saying.', 'Chip cũng thích được tặng quà đấy, em biết không. Anh nói vậy thôi.'),
    L('cg', 4, 'them', 'Anyway. Bed. Early bus.', 'Thôi. Đi ngủ. Chuyến sớm.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'station-apology-gift',
  title: 'Xin lỗi Sam',
  scene: 'Tối, Sam ngồi ở bậc cửa, Chip nằm gác đầu lên giày anh.',
  lines: [
    L('ag', 1, 'them', "Okay. Sorry for what? Use words. I'm trying to.", 'Được. Xin lỗi vì cái gì? Nói thành lời đi. Anh cũng đang cố đây.'),
    L('ag', 2, 'them', 'For letting me hear it from people at the stop.', 'Vì để anh nghe chuyện đó từ người ta ở trạm xe.'),
    L('ag', 3, 'them', 'Okay. Good. Tell me first, next time. Deal?', 'Được. Tốt rồi. Lần sau kể anh trước. Chốt nhé?'),
    L('ag', 4, 'them', 'Close enough. Rico can stop calling now.', 'Cũng gần đúng. Giờ Rico khỏi phải gọi nữa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'people at the stop', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'station-quarrel-outing',
  title: 'Sam có vẻ ghen',
  scene: 'Sáng ở trạm xe. Sam đang bán vé; Lily xếp hàng mua vé lên thành phố đi làm.',
  third: 'park',
  lines: [
    L('qo', 1, 'them', 'Morning. One to Westbay, Lily? Same as always.', 'Chào buổi sáng. Một vé lên Westbay hả Lily? Như mọi khi.'),
    L('qo', 2, 'them', 'I watched you get on the nine yesterday. With someone. Not me.', 'Hôm qua anh thấy em lên xe số chín. Đi với người khác. Không phải anh.'),
    L('qo', 3, 'them', "It's my bus. I'd have come. I always come.", 'Đó là xe của anh mà. Anh sẽ đi cùng. Lần nào anh cũng đi.'),
    L('qo', 4, 'third', 'A return, please. My boss wants me in by nine.', 'Cho tôi vé khứ hồi. Sếp muốn tôi có mặt trước chín giờ.'),
    L('qo', 5, 'third', "Sorry, is this a bad time? I'll wait over here.", 'Xin lỗi, tôi tới không đúng lúc à? Tôi đứng đằng này chờ.'),
    L('qo', 6, 'them', "Whatever. It's just a bus.", 'Sao cũng được. Chỉ là chuyến xe thôi.'),
    L('qo', 7, 'you', "It's your bus. Next time I'll go up with you. Just us.", 'Đó là xe của anh. Lần sau em lên đó với anh. Chỉ hai đứa mình.'),
    L('qo', 8, 'you', "You're right. It's just a bus.", 'Anh nói đúng. Chỉ là chuyến xe thôi.'),
    L('qo', 9, 'you', 'Is this about Chip?', 'Có phải chuyện con Chip không?'),
    L('qo', 10, 'them', "Sunday, then. My day off. First bus. I'll save two seats.", 'Vậy Chủ nhật. Anh được nghỉ. Chuyến đầu. Anh giữ hai ghế.'),
    L('qo', 11, 'them', 'Yeah. Just a bus. Just my bus.', 'Ừ. Chỉ là chuyến xe. Chỉ là xe của anh thôi.'),
    L('qo', 12, 'them', 'Not Chip. The nine.', 'Không phải Chip. Xe số chín.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Sam nói với bạn', lines: [id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Lily ở quầy vé', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Hứa lần sau cùng Sam lên Westbay', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Đồng ý là chỉ một chuyến xe thôi', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Hỏi có phải chuyện con Chip', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'station-cold-outing',
  title: 'Sam đang giận',
  scene: 'Hôm sau. Sam đang dán tờ lịch chạy xe mới lên bảng ở trạm.',
  lines: [
    L('co', 1, 'them', "New timetable. Nine's still late.", 'Lịch chạy mới. Xe chín vẫn trễ.'),
    L('co', 2, 'them', "Sunday's my day off. As usual.", 'Chủ nhật anh nghỉ. Như mọi khi.'),
    L('co', 3, 'them', 'Chip and I might ride up on Sunday. Two seats. Him and me.', 'Chủ nhật chắc anh với Chip đi xe lên đó. Hai ghế. Nó với anh.'),
    L('co', 4, 'them', "Mind the glue. It's still wet.", 'Coi chừng keo. Còn ướt đấy.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'station-apology-outing',
  title: 'Xin lỗi Sam',
  scene: 'Tối, trạm xe vắng. Sam ngồi trên ghế đá chờ chuyến cuối về.',
  lines: [
    L('ao', 1, 'them', 'Go on, then. Sorry for which part?', 'Nói đi. Xin lỗi vì đoạn nào?'),
    L('ao', 2, 'them', 'For riding my bus up to the city with someone else.', 'Vì đi xe của anh lên thành phố với người khác.'),
    L('ao', 3, 'them', "Sunday, then. First bus. I'll drive it myself if I have to.", 'Vậy Chủ nhật. Chuyến đầu. Cần thì anh tự lái luôn.'),
    L('ao', 4, 'them', "Something like that. Sunday. Don't be late.", 'Đại loại thế. Chủ nhật. Đừng có trễ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'riding my bus', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'station-quarrel-neglect',
  title: 'Sam có chuyện muốn nói',
  scene: 'Tối. Sam ngồi ở bậc cửa với Chip. Điện thoại của bạn reo: lại là Rico, loa ngoài.',
  third: 'rico',
  lines: [
    L('qn', 1, 'them', "That'll be Rico. I texted him one word. Sorry.", 'Chắc Rico đấy. Anh nhắn anh ấy đúng một chữ. Xin lỗi.'),
    L('qn', 2, 'third', 'Rico again. Sam texted me one word. Fine. One word!', 'Lại Rico đây. Sam nhắn anh một chữ. Ổn. Có một chữ!'),
    L('qn', 3, 'third', 'Three words is normal Sam. One word means trouble. Talk to him.', 'Ba chữ là Sam bình thường. Một chữ là có chuyện. Nói chuyện với nó đi.'),
    L('qn', 4, 'them', 'You walked past the stop four days running. Not even a wave.', 'Bốn ngày liền em đi ngang trạm xe. Đến cái vẫy tay cũng không.'),
    L('qn', 5, 'them', 'Chip wagged at you every time. I counted.', 'Lần nào Chip cũng vẫy đuôi với em. Anh đếm rồi.'),
    L('qn', 6, 'them', "I'm fine. Really. I said fine.", 'Anh ổn. Thật mà. Anh nói ổn rồi.'),
    L('qn', 7, 'you', "I've been miles away lately. That isn't fair on you.", 'Dạo này em cứ để đầu óc đâu đâu. Vậy là không công bằng với anh.'),
    L('qn', 8, 'you', "Okay, if you're fine, I'll stop worrying.", 'Ừ, nếu anh ổn thì em thôi lo.'),
    L('qn', 9, 'you', 'Did I forget we were meeting?', 'Em quên cái hẹn nào à?'),
    L('qn', 10, 'them', 'Okay. Wave tomorrow. Chip needs it. So do I.', 'Được. Mai vẫy tay nhé. Chip cần. Anh cũng cần.'),
    L('qn', 11, 'them', 'Fine means not fine. Ask Rico.', 'Ổn nghĩa là không ổn. Hỏi Rico ấy.'),
    L('qn', 12, 'them', 'No meeting. Just the stop. Every day.', 'Chẳng có hẹn nào. Chỉ có trạm xe. Ngày nào cũng thế.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Sam nói với bạn', lines: [id('qn', 4), id('qn', 5)], key: id('qn', 4) },
        { label: 'Rico trên loa', lines: [id('qn', 2), id('qn', 3)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 6)],
      options: [
        { label: 'Nhận là dạo này lơ đãng, không công bằng với Sam', say: id('qn', 7), reply: [id('qn', 10)], right: true },
        { label: 'Tin là anh ổn thật', say: id('qn', 8), reply: [id('qn', 11)], right: false },
        { label: 'Hỏi có phải mình quên hẹn', say: id('qn', 9), reply: [id('qn', 12)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'station-cold-neglect',
  title: 'Sam đang giận',
  scene: 'Hôm sau. Bạn đi ngang trạm xe; Sam đang quét sân, Chip nằm dưới ghế.',
  lines: [
    L('cn', 1, 'them', "Oh. Hi. Nine's on time.", 'Ồ. Chào. Xe chín đúng giờ.'),
    L('cn', 2, 'them', 'First time this week.', 'Lần đầu trong tuần.'),
    L('cn', 3, 'them', 'Chip still wags when you walk past. Every time.', 'Em đi ngang là Chip vẫn vẫy đuôi. Lần nào cũng vậy.'),
    L('cn', 4, 'them', 'Anyway. Got to sweep.', 'Thôi. Anh phải quét sân.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'station-apology-neglect',
  title: 'Xin lỗi Sam',
  scene: 'Tối, Sam khóa quầy vé xong, đứng dưới mái che trạm xe.',
  lines: [
    L('an', 1, 'them', 'Sorry. Okay. For what?', 'Xin lỗi. Được. Vì cái gì?'),
    L('an', 2, 'them', "For walking past my stop like I wasn't there.", 'Vì đi ngang trạm của anh như thể anh không có ở đó.'),
    L('an', 3, 'them', "Okay. I missed you. That's the whole speech.", 'Được. Anh nhớ em. Cả bài diễn văn chỉ có thế.'),
    L('an', 4, 'them', 'Near enough. Walk me home, then.', 'Cũng gần đủ. Vậy đưa anh về nhà đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'past my stop', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Sam says it through Chip, who will not come in: the one who does not know what is going on is Sam. The question is who he means.
const quarrelHome: DramaScene = {
  id: 'station-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Sam vào nhà. Chip ngồi lì ngoài bậc cửa, không chịu vào. Sam đứng giữa, một chân trong một chân ngoài.',
  lines: [
    { ...L('qh', 1, 'them', "This isn't the park. Chip was looking forward to the park.", 'Đây đâu phải công viên. Chip mong đi công viên lắm.'), mood: 'confused' },
    L('qh', 2, 'them', "He won't come in. He's not sure why we're here.", 'Nó không chịu vào. Nó không biết mình tới đây làm gì.'),
    { ...L('qh', 3, 'them', "He gets nervous when people don't tell him things.", 'Không ai nói gì là nó lo.'), mood: 'nervous' },
    L('qh', 4, 'them', "So? What's going on?", 'Sao? Chuyện gì đây?'),
    L('qh', 5, 'you', "I should've asked you both. We can still go to the park.", 'Lẽ ra em phải hỏi cả hai. Giờ mình đi công viên vẫn được.'),
    L('qh', 6, 'you', "I've got food for Chip. You two could stay a while.", 'Em có đồ ăn cho Chip. Hai người ở lại một lát được mà.'),
    L('qh', 7, 'you', "He's a dog, Sam. He'll be fine.", 'Nó là chó mà Sam. Không sao đâu.'),
    { ...L('qh', 8, 'them', 'Okay. Chip says ten minutes. Then the park.', 'Được. Chip bảo mười phút. Rồi đi công viên.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', 'Thanks. But why not say that at the stop?', 'Cảm ơn em. Nhưng sao lúc ở trạm không nói?'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "Not Chip. Me. We're going.", 'Không phải Chip. Là anh. Bọn anh đi đây.'), mood: 'serious' },
    { ...L('qh', 11, 'them', "Okay, it's not about Chip. I don't like not knowing.", 'Thôi, không phải chuyện Chip. Anh không thích bị mù mờ.'), mood: 'serious' },
    L('qh', 12, 'you', "I get it. I'm sorry, Sam. I'll always tell you where we're going.", 'Em hiểu rồi. Em xin lỗi, Sam. Đi đâu em cũng sẽ nói với anh.'),
    L('qh', 13, 'you', "Come on. It's only a house.", 'Thôi mà. Chỉ là cái nhà thôi.'),
    { ...L('qh', 14, 'them', "Good. That's how buses work, too. Chip, come in.", 'Tốt. Xe buýt cũng chạy kiểu đó. Chip, vào đi.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', 'Yeah. Your house. Come on, Chip.', 'Ừ. Nhà của em. Đi thôi Chip.'), mood: 'hurt' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Sam thật ra đang nói về ai?', options: [{ id: 'chip', vi: 'Chip, vì nó sợ nhà lạ' }, { id: 'sam', vi: 'Chính Sam, vì bạn không nói gì trước' }, { id: 'rico', vi: 'Rico, vì Rico đang chờ ở trạm' }], answer: 'sam', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Bảo Chip là chó, không sao đâu', say: id('qh', 7), reply: [id('qh', 10)], right: false },
        { label: 'Bảo có đồ ăn cho Chip, cứ ở lại một lát', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nhận là phải hỏi cả Sam lẫn Chip, giờ đi công viên vẫn được', say: id('qh', 5), reply: [id('qh', 8)], right: true },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Bảo chỉ là cái nhà thôi mà', say: id('qh', 13), reply: [id('qh', 15)], right: false },
        { label: 'Xin lỗi, hứa đi đâu cũng nói trước với Sam', say: id('qh', 12), reply: [id('qh', 14)], right: true },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'station-cold-home',
  title: 'Sam còn giận',
  scene: 'Hôm sau ở trạm xe, Sam đáp bạn từng ba chữ một.',
  lines: [
    { ...L('ch', 1, 'them', 'Hi. Bus is late.', 'Chào. Xe tới trễ.'), mood: 'hurt' },
    L('ch', 2, 'them', "Chip's asleep. Don't wake him.", 'Chip đang ngủ. Đừng gọi nó.'),
    L('ch', 3, 'them', "Buses say where they're going. On the front. Big letters.", 'Xe buýt ghi rõ nơi đến. Ngay đầu xe. Chữ to.'),
    L('ch', 4, 'them', "That's it. Bus is here.", 'Vậy thôi. Xe tới rồi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'station-apology-home',
  title: 'Xin lỗi Sam',
  scene: 'Chuyến cuối đã đi. Chip nhích sang một bên, chừa chỗ cho bạn trên băng ghế.',
  lines: [
    { ...L('ah', 1, 'them', 'Rico told me to listen. So go on. Sorry for what?', 'Rico bảo anh phải nghe. Vậy em nói đi. Xin lỗi vì cái gì?'), mood: 'serious' },
    L('ah', 2, 'them', "You didn't say where we were going.", 'Em không nói là mình đang đi đâu.'),
    { ...L('ah', 3, 'them', "Yeah. That's the one. Come to the park with us.", 'Ừ. Đúng chuyện đó. Đi công viên với bọn anh đi.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', 'Not far off. Tell me the stop next time, okay?', 'Cũng gần trúng. Lần sau nói trước là xuống trạm nào nhé?'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'where we were going', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'station-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Sam đứng ở quầy vé, mắt dán vào cuốn sổ đồ thất lạc.',
  lines: [
    L('c1', 1, 'them', 'Hi. Busy. Someone left a backpack on the nine.', 'Chào. Bận. Có người để quên ba lô trên xe chín.'),
    L('c1', 2, 'them', "Later, maybe. Or tomorrow. We'll see.", 'Để sau. Hoặc mai. Để xem.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Sam đang bận việc gì?', options: [{ id: 'bag', vi: 'Có người để quên ba lô trên xe số chín' }, { id: 'broke', vi: 'Xe số chín bị hỏng giữa đường' }, { id: 'phone', vi: 'Đang nghe điện thoại bà Okafor' }], answer: 'bag', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'station-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Sam đang buộc dây giày ở cửa, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Chip took your sock again. I'll find it.", 'Chip lại lấy tất của em. Anh sẽ tìm.'),
    L('c2', 2, 'them', "Don't wait up. Late shift. Till the last bus.", 'Đừng thức chờ. Ca muộn. Tới chuyến cuối.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 2), q: 'Vì sao Sam bảo đừng chờ anh?', options: [{ id: 'late', vi: 'Anh làm ca muộn tới chuyến cuối' }, { id: 'rico', vi: 'Anh lên Westbay ở với Rico' }, { id: 'walk', vi: 'Anh dắt Chip đi dạo xa' }], answer: 'late', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'station-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Sam chìa điện thoại ra: một tin nhắn của mẹ anh, có hình cái bánh kem.',
  lines: [
    L('bt', 1, 'them', "Mom texted. She reminds me every year. Like I'd forget.", 'Mẹ nhắn. Năm nào mẹ cũng nhắc. Cứ như anh sẽ quên.'),
    L('bt', 2, 'them', "My birthday's November the thirtieth. Mom says don't let it pass.", 'Sinh nhật anh là ngày ba mươi tháng Mười Một. Mẹ dặn đừng để nó trôi qua.'),
    L('bt', 3, 'them', "That's why I've got so many scarves. Everyone gives me one.", 'Thế nên anh mới có nhiều khăn vậy. Ai cũng tặng anh một cái.'),
    L('bt', 4, 'them', 'No party. Bubble tea and a walk with Chip. Perfect.', 'Không tiệc tùng. Trà sữa với đi dạo cùng Chip. Hoàn hảo.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3), id('bt', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Sam',
          line: id('bt', 2),
          answer: '11-30',
          options: [
            { value: '11-30', label: '30 tháng 11' },
            { value: '11-13', label: '13 tháng 11' },
            { value: '12-30', label: '30 tháng 12' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'station-birthday-day',
  title: 'Sinh nhật Sam',
  scene: 'Ngày ba mươi tháng Mười Một. Bạn mang tới trạm xe một ly trà sữa trân châu còn nguyên.',
  lines: [
    L('bd', 1, 'them', 'You remembered. Even Rico forgot, and he never forgets anything.', 'Em nhớ. Đến Rico còn quên, mà anh ấy có bao giờ quên gì đâu.'),
    L('bd', 2, 'them', "And it's full. Nobody drank half of it on the way.", 'Lại còn đầy nguyên. Chẳng ai uống mất một nửa dọc đường.'),
    L('bd', 3, 'them', "Mom's going to call tonight. Will you answer it? Please?", 'Tối nay mẹ sẽ gọi. Em nghe máy giúp anh nhé? Đi mà?'),
    L('bd', 4, 'them', "Come on. Chip's waiting. The walk was part of the deal.", 'Đi nào. Chip đang chờ. Đi dạo cũng nằm trong giao kèo mà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2)] },
    { kind: 'question', about: id('bd', 2), q: 'Ly trà sữa thế nào?', options: [{ id: 'full', vi: 'Còn đầy nguyên' }, { id: 'half', vi: 'Đã vơi một nửa' }, { id: 'plain', vi: 'Không có trân châu' }], answer: 'full', hit: 'birthday-q' },
    { kind: 'say', lines: [id('bd', 3), id('bd', 4)] },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'station-separation',
  title: 'Sam muốn nói chuyện nghiêm túc',
  scene: 'Tối, Sam ngồi đối diện bạn ở bàn bếp. Chiếc khăn quàng gấp gọn bên cạnh.',
  lines: [
    L('sp', 1, 'them', "I'm bad with words. You know that. So I'll keep it short.", 'Anh vụng nói lắm. Em biết mà. Nên anh nói ngắn thôi.'),
    L('sp', 2, 'them', "I need some time. I'll stay at Rico's in the city for a bit.", 'Anh cần thời gian. Anh sẽ ở nhà Rico trên thành phố một thời gian.'),
    L('sp', 3, 'them', "Chip stays here with you. He'd miss you too much.", 'Chip ở lại với em. Nó sẽ nhớ em lắm.'),
    L('sp', 4, 'them', "It's not forever. I just don't know what to say anymore.", 'Không phải mãi mãi. Chỉ là anh không biết nói gì nữa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3), id('sp', 4)] },
    { kind: 'question', about: id('sp', 2), q: 'Sam sẽ ở đâu?', options: [{ id: 'rico', vi: 'Nhà Rico trên thành phố' }, { id: 'station', vi: 'Phòng chờ ở bến xe' }, { id: 'mom', vi: 'Về quê với mẹ' }], answer: 'rico', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'station-mediation',
  title: 'Rico ngồi ở giữa',
  scene: 'Rico lái taxi xuống thị trấn. Ba người ngồi trên ghế đá ở trạm xe, Chip nằm dưới chân.',
  third: 'rico',
  lines: [
    L('md', 1, 'third', 'Okay. I talk, you two listen. That is how this family works.', 'Được rồi. Anh nói, hai đứa nghe. Nhà này xưa nay vẫn thế.'),
    L('md', 2, 'third', "Sam texts three words. You need the other three hundred. I'm translating.", 'Sam nhắn ba chữ. Em cần ba trăm chữ còn lại. Anh dịch cho.'),
    L('md', 3, 'third', "He needs you to say hello. Every day. That's the whole trick.", 'Nó cần em chào nó một câu. Ngày nào cũng vậy. Bí quyết chỉ có thế.'),
    L('md', 4, 'them', 'I always wait for you. Sometimes I want someone to wait for me.', 'Anh lúc nào cũng chờ em. Thỉnh thoảng anh muốn có người chờ anh.'),
    L('md', 5, 'them', "That's it. That's my three hundred words.", 'Hết rồi. Đó là ba trăm chữ của anh.'),
    L('md', 6, 'third', 'See? That was a record. Auntie Rosa would cry.', 'Thấy chưa? Kỷ lục đấy. Dì Rosa mà nghe chắc khóc mất.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Rico', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Sam', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Sam cần điều gì?', options: [{ id: 'wait', vi: 'Thỉnh thoảng có người chờ anh' }, { id: 'move', vi: 'Chuyển lên Westbay ở với Rico' }, { id: 'phone', vi: 'Có người nghe điện thoại hộ anh' }], answer: 'wait', hit: 'mediation-need' },
    { kind: 'question', about: id('md', 3), q: 'Rico bảo bạn nên làm gì?', options: [{ id: 'hello', vi: 'Ngày nào cũng chào Sam một câu' }, { id: 'call', vi: 'Ngày nào cũng gọi điện cho Sam' }, { id: 'words', vi: 'Viết cho Sam ba trăm chữ' }], answer: 'hello', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `station-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Sam vẫn ra trạm xe như thường.',
  ['I still bought two bubble teas this morning. Habit.', 'Sáng nay anh vẫn mua hai ly trà sữa. Thói quen.'],
  ['So. What now?', 'Vậy. Giờ sao?'],
  ["Let's take the papers back. I want us back.", 'Mình rút giấy tờ lại đi. Em muốn mình quay lại.'],
  ["Maybe it's better this way.", 'Có lẽ thế này lại tốt hơn.'],
  ['Okay. Slowly, though. One bus at a time.', 'Được. Nhưng từ từ thôi. Từng chuyến một.'],
  ['Maybe. Okay. If you say so.', 'Có lẽ. Ừ. Nếu em nói vậy.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Sam ngồi trên ghế đá ở trạm, Chip gác đầu lên giày anh.',
  ['Rico rang me. Me! He says I have to say something.', 'Rico gọi cho anh. Gọi cho anh đấy! Anh ấy bảo anh phải nói gì đó.'],
  ['So I am. Do you really want this?', 'Nên anh nói đây. Em thật sự muốn thế này à?'],
  ["No, I don't want this. Come home, Sam.", 'Không, em không muốn. Về nhà đi, Sam.'],
  ["I think we have to. I'm sorry.", 'Em nghĩ mình phải vậy thôi. Em xin lỗi.'],
  ['Okay. Home. Chip is going to lose his mind.', 'Được. Về nhà. Chip sẽ mừng phát điên cho xem.'],
  ["Okay. I'll tell Rico. He can do the talking.", 'Được. Anh sẽ báo Rico. Để anh ấy nói hộ.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Sam đang khóa quầy sau chuyến xe cuối.',
  ["Last bus just left. Ten fifteen. Tomorrow it's all signed.", 'Chuyến cuối vừa chạy. Mười giờ mười lăm. Mai là ký xong hết.'],
  ['Say something. Anything. Please.', 'Nói gì đi. Gì cũng được. Làm ơn.'],
  ["Don't let it go through. Stay, Sam.", 'Đừng để giấy tờ có hiệu lực. Ở lại đi, Sam.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["I was hoping you'd say that. I'm bad at asking.", 'Anh đã mong em nói vậy. Anh dở khoản xin lắm.'],
  ["Okay. We did. Take a scarf. It's cold.", 'Ừ. Mình đã cố. Quàng khăn vào. Trời lạnh đấy.'],
);

const parting: DramaScene = {
  id: 'station-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Sam ngồi lần cuối trên ghế đá ở trạm xe, Chip nằm giữa hai người.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, Chip's still your friend. Come and see him.", 'Dù thế nào, Chip vẫn là bạn của em. Ghé thăm nó nhé.'),
    L('pt', 2, 'them', "And the last bus is still ten fifteen. Don't miss it.", 'Mà chuyến cuối vẫn là mười giờ mười lăm. Đừng lỡ đấy.'),
    L('pt', 3, 'you', 'Thank you, Sam. For all of it.', 'Cảm ơn anh, Sam. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Chuyến xe cuối chạy lúc mấy giờ?', options: [{ id: '1015', vi: 'Mười giờ mười lăm' }, { id: '1050', vi: 'Mười giờ năm mươi' }, { id: '1030', vi: 'Mười giờ rưỡi' }], answer: '1015', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'station-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối mưa. Bạn chạy tới trạm thì chuyến cuối vừa đi. Sam đang khóa cửa, tay cầm chiếc ô to.',
  lines: [
    L('rc', 1, 'them', 'Missed it again? Some things never change.', 'Lại lỡ chuyến à? Có những thứ chẳng bao giờ đổi.'),
    L('rc', 2, 'them', "Come on. I've got an umbrella, and it's on my way.", 'Đi nào. Anh có ô, mà cũng cùng đường với anh.'),
    L('rc', 3, 'them', "We're stopping for bubble tea, though. That part isn't optional.", 'Nhưng phải ghé mua trà sữa đấy. Khoản đó không bàn cãi.'),
    L('rc', 4, 'them', "I've missed this walk. It was always the best one.", 'Anh nhớ quãng đường này. Lúc nào nó cũng là quãng vui nhất.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3), id('rc', 4)] },
    { kind: 'question', about: id('rc', 2), q: 'Sam đang nhắc lại chuyện gì?', options: [{ id: 'rain', vi: 'Đêm mưa bạn lỡ chuyến cuối, anh che ô đưa về' }, { id: 'book', vi: 'Lần đọc truyện ở trạm, để xe số chín chạy mất' }, { id: 'sunrise', vi: 'Buổi bình minh ở bến câu, anh mang hai cái khăn' }], answer: 'rain', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'station',
  mediator: 'rico',
  birthdayDate: '11-30',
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
      you: [L('ex', 1, 'them', "Oh. Hi. The nine's late, if you're waiting.", 'Ồ. Chào. Xe chín trễ, nếu em đang chờ.'), L('ex', 2, 'them', 'Ticket? Exact change. Same as always.', 'Mua vé à? Đưa đúng tiền lẻ. Như mọi khi.')],
      them: [L('ex', 3, 'them', "Hi. You look well. That's good.", 'Chào em. Trông em khỏe. Vậy là tốt.'), L('ex', 4, 'them', 'Chip still looks for you. Just so you know.', 'Chip vẫn ngóng em. Anh nói để em biết.')],
      kind: [L('ex', 5, 'them', "Hey, you! Chip, look. It's our favorite person.", 'Ê, em! Chip, nhìn kìa. Người mình quý nhất đấy.'), L('ex', 6, 'them', "Bubble tea later? I'll only drink a little of yours.", 'Lát đi uống trà sữa không? Anh chỉ uống chút xíu ly của em thôi.')],
    },
    reconcile,
  },
};
