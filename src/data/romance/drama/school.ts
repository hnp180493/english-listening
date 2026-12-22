// Daniel's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Daniel is the British teacher of
// the evening class (Tuesday at seven) and the Thursday conversation club, with honey in his tea and a mystery novel
// twelve years in the writing; he goes up to Westbay on Wednesdays, to his sister Claire's bookshop. When he is hurt he
// is politely English about it: "I'm sure it's nothing", "Not to worry", "I'm fine". His jealousy style is
// understatement (docs/marriage-plan.md §5), so the listening is to hear what he REALLY means under the polite words:
// a question after listening asks it, and the careless answer is the literal one.
//
// Third persons: Lily (a student of his evening class, data/scenes/overheard.ts, with her puppy Pip), Kim (comes to
// the club, data/stories/school.ts), Sam (the bus stop; three words at a time), Ben (bread for the club): their own
// Gemini voices. The mediator is Claire, his older sister in Westbay (docs/city.md §2): browser voice, no clip.
//
// His lines: his own Gemini voice (one clip each, connected); the learner's: a browser voice of her sex, no clip
// (docs/marriage-plan.md §9). The learner is a woman: he says "anh" and calls her "em".

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-school-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-school-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'school-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Sáng, ấm nước vừa sôi. Daniel rót trà, một chồng bài kiểm tra bên cạnh.',
  lines: [
    L('p1', 1, 'them', "The kettle's on. I've got a mountain of marking, I'm afraid.", 'Ấm nước đun rồi đấy. Anh có cả núi bài phải chấm, tiếc ghê.'),
    L('p1', 2, 'them', 'But tomorrow, after class, meet me down by the big lake.', 'Nhưng mai, tan lớp, mình gặp nhau ở bờ hồ lớn nhé.'),
    L('p1', 3, 'them', 'Not the pond up on the hill. The big one, with the ducks.', 'Không phải cái ao trên đồi đâu. Hồ lớn ấy, chỗ có mấy con vịt.'),
    L('p1', 4, 'them', "I'll bring a flask of tea. With honey, obviously.", 'Anh sẽ mang một bình trà. Có mật ong, tất nhiên rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Daniel ở đâu',
          line: id('p1', 2),
          answer: 'lake',
          options: [
            { value: 'lake', label: 'Bờ hồ lớn' },
            { value: 'pond', label: 'Cái ao trên đồi cỏ' },
            { value: 'pier', label: 'Cầu tàu' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'school-promise-2',
  title: 'Hẹn nghe một trang truyện',
  scene: 'Tối, Daniel ngồi bên bàn viết, hiếm hoi lắm mới thấy anh mỉm cười với trang giấy.',
  lines: [
    L('p2', 1, 'them', 'I wrote a page last night that I actually like. That never happens.', 'Tối qua anh viết được một trang mà anh thật sự thích. Chuyện chưa từng có.'),
    L('p2', 2, 'them', 'So tomorrow, around sunset, meet me up at the lighthouse.', 'Vậy mai, tầm hoàng hôn, mình gặp nhau ở ngọn hải đăng nhé.'),
    L('p2', 3, 'them', 'Not the pier. The lighthouse, right at the end of the cape.', 'Không phải cầu tàu. Ngọn hải đăng, tận cuối mũi đất ấy.'),
    L('p2', 4, 'them', "I'd like to read it to you somewhere with no students.", 'Anh muốn đọc nó cho em nghe ở chỗ nào không có học trò.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Daniel ở đâu',
          line: id('p2', 2),
          answer: 'lighthouse',
          options: [
            { value: 'lighthouse', label: 'Ngọn hải đăng' },
            { value: 'pier', label: 'Cầu tàu' },
            { value: 'beach', label: 'Bãi biển' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'school-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ hẹn. Daniel đã ngồi trên ghế đá bên hồ, bình trà trong tay.',
  lines: [
    L('k1', 1, 'them', "There you are. I was half afraid you'd gone to the pond.", 'Em đây rồi. Anh cứ sợ em ra cái ao trên đồi.'),
    L('k1', 2, 'them', "Tea's still hot. I wrapped the flask in my scarf.", 'Trà vẫn còn nóng. Anh quấn cái bình trong khăn quàng cổ.'),
    L('k1', 3, 'them', 'Twenty minutes of quiet with you. Better than any chapter.', 'Hai mươi phút yên tĩnh bên em. Còn hơn bất cứ chương truyện nào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Vì sao trà vẫn còn nóng?', options: [{ id: 'scarf', vi: 'Daniel quấn bình trong khăn quàng cổ' }, { id: 'new', vi: 'Daniel vừa pha ấm mới' }, { id: 'cafe', vi: 'Daniel mua ở quán Emma' }], answer: 'scarf', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'school-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Daniel đứng dưới chân ngọn hải đăng, cuốn sổ tay kẹp dưới nách.',
  lines: [
    L('k2', 1, 'them', "You found it. I'd have read it to the seagulls otherwise.", 'Em tìm ra rồi. Không thì anh đã đọc cho lũ hải âu nghe.'),
    L('k2', 2, 'them', 'Right. One page. A woman on a ferry, and the rain.', 'Nào. Một trang thôi. Một người phụ nữ trên chuyến phà, và cơn mưa.'),
    L('k2', 3, 'them', 'Be honest. Then be kind. In that order.', 'Nói thật nhé. Rồi hẵng nhẹ nhàng. Đúng thứ tự đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Trang truyện kể về điều gì?', options: [{ id: 'ferry', vi: 'Một người phụ nữ trên chuyến phà, trời mưa' }, { id: 'key', vi: 'Viên thám tử tìm ra chiếc chìa khóa' }, { id: 'gardener', vi: 'Ông làm vườn là thủ phạm' }], answer: 'ferry', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'school-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Hôm sau, lớp tối vừa tan. Daniel đang lau bảng; Lily còn nán lại hỏi bài.',
  third: 'park',
  lines: [
    L('qm', 1, 'them', 'Ah. Hello. Class has only just finished, give me a minute.', 'À. Chào em. Lớp vừa tan, cho anh một phút.'),
    L('qm', 2, 'third', 'Daniel, sorry, is the homework five sentences or ten?', 'Thầy Daniel, em xin lỗi, bài tập là năm câu hay mười câu ạ?'),
    L('qm', 3, 'them', 'Five, Lily. Five is plenty. See you on Tuesday.', 'Năm câu thôi, Lily. Năm là đủ rồi. Thứ Ba gặp lại em.'),
    L('qm', 4, 'third', 'Thanks! Oh, and Pip says hello.', 'Em cảm ơn thầy! À, Pip gửi lời chào thầy.'),
    L('qm', 5, 'them', 'Right. About last night. Not to worry, honestly.', 'Ừm. Chuyện tối qua. Em đừng bận tâm, thật đấy.'),
    L('qm', 6, 'them', 'I only stood there for an hour. I had a book, at least.', 'Anh chỉ đứng đó có một tiếng thôi. Ít ra anh còn có cuốn sách.'),
    L('qm', 7, 'them', "Anyway. I'm sure you had your reasons.", 'Thôi. Anh chắc là em có lý do của em.'),
    L('qm', 8, 'you', "I didn't. I forgot, and you waited an hour. I'm sorry.", 'Em chẳng có lý do nào. Em quên, còn anh thì chờ cả tiếng. Em xin lỗi.'),
    L('qm', 9, 'you', 'I thought you said Friday, not tomorrow.', 'Em tưởng anh nói thứ Sáu chứ không phải mai.'),
    L('qm', 10, 'you', 'Oh good. You said it was fine.', 'Ồ, may quá. Anh bảo không sao mà.'),
    L('qm', 11, 'them', "Thank you. That's rather nicer than an excuse.", 'Cảm ơn em. Thế dễ nghe hơn một lời bào chữa nhiều.'),
    L('qm', 12, 'them', 'I did say tomorrow. Twice, I believe.', 'Anh có nói là mai mà. Hai lần, anh nhớ thế.'),
    L('qm', 13, 'them', "I did say that. I didn't quite mean it.", 'Anh có nói thế. Nhưng anh không hẳn có ý đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3), id('qm', 4), id('qm', 5), id('qm', 6)] },
    {
      kind: 'question',
      about: id('qm', 6),
      q: 'Daniel thật ra muốn nói gì?',
      options: [
        { id: 'hurt', vi: 'Anh buồn vì đã đứng chờ cả tiếng mà chẳng ai tới' },
        { id: 'fine', vi: 'Anh thấy chờ một chút cũng chẳng sao' },
        { id: 'ducks', vi: 'Anh thích ra hồ ngắm vịt một mình' },
      ],
      answer: 'hurt',
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là mình quên, xin lỗi vì để anh chờ', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Bảo là tưởng hẹn hôm khác', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Tin lời anh nói là không sao', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'school-cold-missed',
  title: 'Daniel đang giận',
  scene: 'Hôm sau nữa. Daniel vẫn pha trà như mọi sáng, nhưng nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. Tea's in the pot.", 'Chào buổi sáng. Trà trong ấm đấy.'),
    L('cm', 2, 'them', "I've put the honey out, if you want it.", 'Anh để sẵn mật ong rồi, nếu em muốn.'),
    L('cm', 3, 'them', "I'm fine. A bit cold, after an evening by the water.", 'Anh ổn. Chỉ hơi lạnh, sau một buổi tối đứng bên mặt nước.'),
    L('cm', 4, 'them', "Right. I've got a lesson to plan.", 'Thôi. Anh còn phải soạn bài.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'school-apology-missed',
  title: 'Xin lỗi Daniel',
  scene: 'Tối, Daniel ngồi chấm bài dưới ngọn đèn bàn.',
  lines: [
    L('am', 1, 'them', "If this is an apology, I'd like to know what it's for.", 'Nếu đây là lời xin lỗi, anh muốn biết là xin lỗi vì điều gì.'),
    L('am', 2, 'them', 'For leaving me out there on my own for an hour.', 'Vì để anh đứng ngoài đó một mình cả tiếng.'),
    L('am', 3, 'them', "Thank you. That's all I wanted. More tea?", 'Cảm ơn em. Anh chỉ cần có vậy. Thêm trà nhé?'),
    L('am', 4, 'them', "Near enough. I'll give that a pass.", 'Cũng gần đúng. Anh cho qua.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'on my own', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'school-quarrel-gift',
  title: 'Daniel có vẻ ghen',
  scene: 'Tối thứ Năm, trước giờ câu lạc bộ hội thoại. Kim đang xếp ghế, Daniel nói với bạn mà mắt nhìn tờ danh sách.',
  third: 'clinic',
  lines: [
    L('qg', 1, 'them', "Kim mentioned you'd given someone a present the other day.", 'Kim có nhắc là hôm trước em tặng quà cho ai đó.'),
    L('qg', 2, 'them', "I'm sure it's nothing. It's just funny, hearing it from Kim.", 'Anh chắc là chẳng có gì đâu. Chỉ là nghe chuyện đó từ Kim thì thấy hơi lạ.'),
    L('qg', 3, 'third', 'Daniel, where do you want the chairs? In a circle again?', 'Thầy Daniel, xếp ghế ở đâu ạ? Lại xếp vòng tròn à?'),
    L('qg', 4, 'them', 'A circle, please, Kim. Thank you.', 'Vòng tròn nhé, Kim. Cảm ơn em.'),
    L('qg', 5, 'third', "And I've put the bread from Ben's on the table.", 'Em để bánh mì của tiệm Ben lên bàn rồi nhé.'),
    L('qg', 6, 'them', "Well. It's none of my business, really.", 'Thôi. Thật ra cũng chẳng phải việc của anh.'),
    L('qg', 7, 'you', 'It is your business. I should have told you myself.', 'Là việc của anh chứ. Lẽ ra em phải tự kể với anh.'),
    L('qg', 8, 'you', "You're right, it's nothing. Shall we start?", 'Anh nói đúng, chẳng có gì đâu. Mình bắt đầu nhé?'),
    L('qg', 9, 'you', 'Is this about the bus to Westbay?', 'Có phải chuyện chuyến xe lên Westbay không?'),
    L('qg', 10, 'them', "Thank you. That's all, really. Help me with the chairs?", 'Cảm ơn em. Thật ra chỉ có vậy. Phụ anh xếp ghế nhé?'),
    L('qg', 11, 'them', "Quite. Nothing at all. Let's start, then.", 'Phải. Chẳng có gì cả. Vậy thì bắt đầu thôi.'),
    L('qg', 12, 'them', 'The bus? No. I meant the present.', 'Xe buýt á? Không. Anh nói chuyện món quà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4), id('qg', 5)] },
    {
      kind: 'question',
      about: id('qg', 2),
      q: 'Điều gì làm Daniel thật sự buồn?',
      options: [
        { id: 'kim', vi: 'Anh nghe chuyện món quà từ Kim chứ không phải từ vợ' },
        { id: 'want', vi: 'Anh muốn được tặng một món quà giống thế' },
        { id: 'chairs', vi: 'Kim xếp ghế sai chỗ' },
      ],
      answer: 'kim',
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Bảo đó là việc của anh, nhận lẽ ra phải tự kể', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Đồng ý là chẳng có gì, bắt đầu buổi sinh hoạt', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Hỏi có phải chuyện chuyến xe lên Westbay', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'school-cold-gift',
  title: 'Daniel đang giận',
  scene: 'Hôm sau. Daniel ngồi bên bàn ăn sáng, trước mặt là chồng bài luận.',
  lines: [
    L('cg', 1, 'them', "Morning. You're up early.", 'Chào buổi sáng. Em dậy sớm thế.'),
    L('cg', 2, 'them', "I've got a stack of essays to get through.", 'Anh có một chồng bài luận phải chấm cho xong.'),
    L('cg', 3, 'them', 'Some people get presents on an ordinary day. Lucky them.', 'Có người được tặng quà vào một ngày bình thường. Sướng thật.'),
    L('cg', 4, 'them', "Anyway. The kettle's just boiled.", 'Thôi. Nước vừa sôi đấy.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'school-apology-gift',
  title: 'Xin lỗi Daniel',
  scene: 'Tối, Daniel đang xếp lại sách trên giá.',
  lines: [
    L('ag', 1, 'them', 'An apology? Lovely. What for, exactly?', 'Xin lỗi à? Tốt quá. Mà chính xác là vì điều gì?'),
    L('ag', 2, 'them', 'For letting me hear about the present from Kim.', 'Vì để anh nghe chuyện món quà từ Kim.'),
    L('ag', 3, 'them', 'Accepted. And for the record, I like presents too.', 'Anh nhận. Và nói cho rõ nhé, anh cũng thích được tặng quà.'),
    L('ag', 4, 'them', 'Roughly. I suppose that will do.', 'Đại khái thế. Chắc là được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'from Kim', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'school-quarrel-outing',
  title: 'Daniel có vẻ ghen',
  scene: 'Chiều thứ Tư ở bến xe. Daniel chờ xe số chín lên hiệu sách của chị Claire; Sam đứng trực bến.',
  third: 'station',
  lines: [
    L('qo', 1, 'third', "Nine's late. Ten minutes.", 'Xe số chín trễ. Mười phút.'),
    L('qo', 2, 'them', 'Thank you, Sam. Ten minutes. Lovely.', 'Cảm ơn Sam. Mười phút. Tuyệt thật.'),
    L('qo', 3, 'them', 'Sam told me you went up to Westbay. Three words, but I got the gist.', 'Sam kể là em lên Westbay. Có ba chữ thôi, nhưng anh hiểu ý.'),
    L('qo', 4, 'them', "With somebody else. I'm sure you had a lovely time.", 'Đi với người khác. Anh chắc là em đã có một ngày vui.'),
    L('qo', 5, 'them', 'I go up every Wednesday, you know. On my own, mostly.', 'Thứ Tư nào anh cũng lên đó, em biết mà. Phần lớn là đi một mình.'),
    L('qo', 6, 'third', 'Here it is. Finally.', 'Tới rồi. Cuối cùng.'),
    L('qo', 7, 'them', "There's my bus. I'm sure you'll manage without me.", 'Xe của anh tới rồi. Anh chắc là không có anh em vẫn ổn.'),
    L('qo', 8, 'you', 'Wait. Next Wednesday, take me with you. I mean it.', 'Khoan. Thứ Tư tới, cho em đi cùng. Em nói thật đấy.'),
    L('qo', 9, 'you', 'Good. You like going on your own anyway.', 'Tốt. Đằng nào anh cũng thích đi một mình mà.'),
    L('qo', 10, 'you', 'Is this about the library book I still have?', 'Có phải chuyện cuốn sách thư viện em chưa trả không?'),
    L('qo', 11, 'them', 'Next Wednesday, then. Claire will be delighted. So will I.', 'Vậy thứ Tư tới. Chị Claire sẽ mừng lắm. Anh cũng thế.'),
    L('qo', 12, 'them', 'Do I? I suppose I must.', 'Thế à? Chắc là vậy.'),
    L('qo', 13, 'them', 'The book can wait. I was talking about Westbay.', 'Cuốn sách để sau. Anh đang nói chuyện Westbay.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4), id('qo', 5)] },
    {
      kind: 'question',
      about: id('qo', 5),
      q: 'Daniel thật ra muốn nói gì?',
      options: [
        { id: 'together', vi: 'Anh muốn vợ cùng lên Westbay với mình' },
        { id: 'alone', vi: 'Anh thích đi một mình hơn' },
        { id: 'busy', vi: 'Thứ Tư anh quá bận, không đi cùng ai được' },
      ],
      answer: 'together',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6), id('qo', 7)],
      options: [
        { label: 'Xin thứ Tư tới được đi cùng anh', say: id('qo', 8), reply: [id('qo', 11)], right: true },
        { label: 'Bảo đằng nào anh cũng thích đi một mình', say: id('qo', 9), reply: [id('qo', 12)], right: false },
        { label: 'Hỏi có phải chuyện cuốn sách thư viện chưa trả', say: id('qo', 10), reply: [id('qo', 13)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'school-cold-outing',
  title: 'Daniel đang giận',
  scene: 'Sáng hôm sau. Daniel vừa đặt điện thoại xuống bàn.',
  lines: [
    L('co', 1, 'them', 'Morning. Claire rang. She sends her love.', 'Chào buổi sáng. Chị Claire gọi. Chị gửi lời hỏi thăm em.'),
    L('co', 2, 'them', 'The nine was late again, apparently. Nothing new.', 'Nghe nói xe số chín lại trễ. Chẳng có gì mới.'),
    L('co', 3, 'them', "She asked who you'd gone up with. I said I had no idea.", 'Chị hỏi em lên đó với ai. Anh bảo anh không biết.'),
    L('co', 4, 'them', 'Right. Shall I make some toast?', 'Thôi. Anh nướng bánh mì nhé?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'school-apology-outing',
  title: 'Xin lỗi Daniel',
  scene: 'Tối. Daniel đứng bên cửa sổ, tay cầm tách trà đã nguội.',
  lines: [
    L('ao', 1, 'them', "Go on. I'm listening. What are you sorry for?", 'Nói đi. Anh đang nghe. Em xin lỗi vì điều gì?'),
    L('ao', 2, 'them', "For going up to Westbay with someone who wasn't me.", 'Vì lên Westbay với một người không phải anh.'),
    L('ao', 3, 'them', "Wednesday, then. Booth three at Bo's. I'll show you where I write.", 'Vậy thứ Tư. Bàn số ba ở quán Bo. Anh sẽ chỉ em chỗ anh ngồi viết.'),
    L('ao', 4, 'them', "More or less. I'll take it.", 'Cũng tàm tạm. Anh nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'up to Westbay', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'school-quarrel-neglect',
  title: 'Daniel có chuyện muốn nói',
  scene: 'Chiều, trong lớp học vắng. Ben vừa mang bánh mì cho câu lạc bộ tới cửa.',
  third: 'shop',
  lines: [
    L('qn', 1, 'them', 'We seem to pass each other a lot lately. Like two buses.', 'Dạo này mình cứ lướt qua nhau. Như hai chiếc xe buýt.'),
    L('qn', 2, 'them', "Three days, and I think we've said about ten words.", 'Ba ngày rồi, mà hình như mình nói với nhau được chừng mười chữ.'),
    L('qn', 3, 'third', 'Two loaves for the club, Daniel. Still warm.', 'Hai ổ bánh mì cho câu lạc bộ đây, Daniel. Vẫn còn ấm.'),
    L('qn', 4, 'them', 'Lovely, Ben. Thank you. Just leave them on the desk.', 'Tuyệt, Ben. Cảm ơn anh. Cứ để lên bàn giúp tôi.'),
    L('qn', 5, 'third', "I'll leave you two to it. Looks serious.", 'Tôi để hai người nói chuyện. Trông có vẻ nghiêm trọng đấy.'),
    L('qn', 6, 'them', "Still. I expect it's just a busy week.", 'Dù sao. Chắc chỉ là một tuần bận rộn thôi.'),
    L('qn', 7, 'you', "It's not the week. I've been ignoring you, and that's not fair.", 'Không phải tại tuần này. Em đã lờ anh đi, thế là không công bằng.'),
    L('qn', 8, 'you', "Yes, just a busy week. It'll pass.", 'Ừ, chỉ là tuần bận thôi. Rồi sẽ qua.'),
    L('qn', 9, 'you', 'Did I miss the club on Thursday?', 'Em lỡ buổi câu lạc bộ tối thứ Năm à?'),
    L('qn', 10, 'them', 'Thank you. Tea tonight, then? Just the two of us.', 'Cảm ơn em. Vậy tối nay uống trà nhé? Chỉ hai đứa mình.'),
    L('qn', 11, 'them', 'Of course. It always does, apparently.', 'Tất nhiên. Lúc nào cũng qua, hình như thế.'),
    L('qn', 12, 'them', 'No. You missed me, rather. Every evening.', 'Không. Em lỡ anh thì đúng hơn. Tối nào cũng thế.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3), id('qn', 4), id('qn', 5)] },
    {
      kind: 'question',
      about: id('qn', 2),
      q: 'Daniel thật ra muốn nói gì?',
      options: [
        { id: 'ignored', vi: 'Mấy ngày nay vợ lờ anh đi' },
        { id: 'ten', vi: 'Anh muốn vợ tập nói mười câu mỗi ngày' },
        { id: 'buses', vi: 'Anh than xe buýt dạo này hay trễ' },
      ],
      answer: 'ignored',
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 6)],
      options: [
        { label: 'Nhận là mình đã lờ anh, như vậy không công bằng', say: id('qn', 7), reply: [id('qn', 10)], right: true },
        { label: 'Đồng ý chỉ là tuần bận', say: id('qn', 8), reply: [id('qn', 11)], right: false },
        { label: 'Hỏi có phải mình lỡ buổi câu lạc bộ', say: id('qn', 9), reply: [id('qn', 12)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'school-cold-neglect',
  title: 'Daniel đang giận',
  scene: 'Hôm sau. Daniel ngồi bên bàn viết, giấy vo tròn quanh chân.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hello, you.', 'Ồ. Chào em.'),
    L('cn', 2, 'them', "The heating's making that noise again.", 'Cái lò sưởi lại kêu như thế nữa rồi.'),
    L('cn', 3, 'them', 'I finished a chapter last night. Nobody asked, but there it is.', 'Tối qua anh viết xong một chương. Chẳng ai hỏi, nhưng nó xong rồi đấy.'),
    L('cn', 4, 'them', "Anyway. I'll be at my desk.", 'Thôi. Anh ngồi bàn viết đây.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'school-apology-neglect',
  title: 'Xin lỗi Daniel',
  scene: 'Tối muộn. Daniel vẫn ngồi bên bàn viết, đèn chỉ sáng một góc.',
  lines: [
    L('an', 1, 'them', 'Sorry? Right. Sorry for which bit?', 'Xin lỗi à? Được. Xin lỗi vì đoạn nào?'),
    L('an', 2, 'them', 'For three days of hello and goodbye, and nothing in between.', 'Vì ba ngày chỉ có chào và tạm biệt, ở giữa chẳng có gì.'),
    L('an', 3, 'them', 'Thank you. Now, would you like to hear the chapter?', 'Cảm ơn em. Giờ em có muốn nghe chương đó không?'),
    L('an', 4, 'them', "Nearly. I'll put the kettle on anyway.", 'Gần đúng. Dù sao anh cũng đi đun nước.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'hello and goodbye', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Daniel is politely English: "a little warning, that's all" means he is upset. The careless answer is the literal one.
const quarrelHome: DramaScene = {
  id: 'school-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Daniel vào nhà. Daniel đứng ngay ngắn cạnh cửa, cuốn sách kẹp dưới tay, cây dù chưa buông.',
  lines: [
    { ...L('qh', 1, 'them', 'Ah. I rather thought we were going to the library.', 'À. Anh cứ nghĩ là mình đang đi thư viện.'), mood: 'confused' },
    L('qh', 2, 'them', "It's a lovely house. I'm sure there's a good reason.", 'Nhà đẹp lắm. Chắc là có lý do chính đáng.'),
    { ...L('qh', 3, 'them', "I would've liked a little warning, that's all.", 'Anh chỉ mong được báo trước một chút, vậy thôi.'), mood: 'serious' },
    L('qh', 4, 'them', 'May I ask what this is about?', 'Anh hỏi được không, chuyện này là sao?'),
    L('qh', 5, 'you', 'You may. I should have asked you first. We can leave now.', 'Anh hỏi được chứ. Lẽ ra em phải hỏi anh trước. Mình ra ngoài ngay cũng được.'),
    L('qh', 6, 'you', 'I thought you needed a break from your books.', 'Em nghĩ anh cần nghỉ đọc sách một bữa.'),
    L('qh', 7, 'you', "It's nothing. Don't be so English about it.", 'Có gì đâu. Anh đừng có khách sáo kiểu Anh thế.'),
    { ...L('qh', 8, 'them', "Thank you. In that case, I'd love a cup of tea.", 'Cảm ơn em. Vậy thì anh rất muốn một tách trà.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', "How kind. You didn't mention it on the way, though.", 'Em chu đáo quá. Nhưng lúc đi em đâu có nhắc gì.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "Then I'll be very English, and say good night.", 'Vậy anh xin khách sáo đúng kiểu Anh, và chúc em ngủ ngon.'), mood: 'serious' },
    { ...L('qh', 11, 'them', "I'll be honest, for once. I didn't feel comfortable.", 'Để anh nói thật một lần. Anh thấy không thoải mái.'), mood: 'nervous' },
    L('qh', 12, 'you', "I'm sorry, Daniel. I didn't even notice. Thank you for telling me.", 'Em xin lỗi, Daniel. Em còn không nhận ra. Cảm ơn anh đã nói.'),
    L('qh', 13, 'you', "You'll get used to it.", 'Rồi anh sẽ quen thôi.'),
    { ...L('qh', 14, 'them', "That helps more than you'd think. Shall I put the kettle on?", 'Câu đó có ích hơn em tưởng đấy. Anh đun nước nhé?'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "I'd rather not. Good night.", 'Anh không muốn quen. Chúc em ngủ ngon.'), mood: 'serious' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Daniel thật sự thấy thế nào?', options: [{ id: 'upset', vi: 'Khó chịu vì bị đưa tới mà không được hỏi' }, { id: 'fine', vi: 'Không sao, chỉ góp ý nhỏ cho vui' }, { id: 'house', vi: 'Thích căn nhà và muốn xem thêm' }], answer: 'upset', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Nhận là phải hỏi Daniel trước, ra ngoài ngay cũng được', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Bảo có gì đâu, đừng khách sáo kiểu Anh', say: id('qh', 7), reply: [id('qh', 10)], right: false },
        { label: 'Bảo Daniel cần nghỉ đọc sách một bữa', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Xin lỗi vì không nhận ra, cảm ơn Daniel đã nói thật', say: id('qh', 12), reply: [id('qh', 14)], right: true },
        { label: 'Bảo rồi Daniel sẽ quen', say: id('qh', 13), reply: [id('qh', 15)], right: false },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'school-cold-home',
  title: 'Daniel còn giận',
  scene: 'Hôm sau, Daniel lau bảng sau giờ học, chào bạn lịch sự hơn mọi ngày một chút.',
  lines: [
    { ...L('ch', 1, 'them', "Good afternoon. Mind the floor, it's just been washed.", 'Chào em. Cẩn thận sàn, mới lau xong.'), mood: 'serious' },
    L('ch', 2, 'them', 'A good class today. Everyone did their homework.', 'Hôm nay lớp học tốt. Ai cũng làm bài tập.'),
    L('ch', 3, 'them', "We practised asking politely. May I, could I. It's not difficult, really.", 'Bọn anh luyện cách hỏi lịch sự. Xin phép, có thể không. Có khó gì đâu.'),
    L('ch', 4, 'them', 'Well. Thirty essays to mark.', 'Thôi. Anh còn ba mươi bài luận phải chấm.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'school-apology-home',
  title: 'Xin lỗi Daniel',
  scene: 'Daniel kéo một cái ghế học trò ra cho bạn, rồi ngồi xuống cái bên cạnh.',
  lines: [
    { ...L('ah', 1, 'them', 'In a full sentence, please. What are you sorry for?', 'Nói đủ câu giúp anh nhé. Em xin lỗi vì điều gì?'), mood: 'serious' },
    L('ah', 2, 'them', 'You took me to your house without a word of warning.', 'Em đưa anh về nhà em mà không báo trước một lời.'),
    { ...L('ah', 3, 'them', 'Full marks. Now, would you like to invite me properly?', 'Điểm tuyệt đối. Giờ em có muốn mời anh cho đàng hoàng không?'), mood: 'gentle' },
    { ...L('ah', 4, 'them', 'One small mistake, but I understood you. Do ask me next time.', 'Sai một chỗ nhỏ, nhưng anh hiểu ý em. Lần sau nhớ hỏi anh nhé.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'a word of warning', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'school-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Daniel cúi đầu trên trang giấy, trả lời mà không ngẩng lên.',
  lines: [
    L('c1', 1, 'them', "Hello. Sorry, I'm in the middle of a sentence.", 'Chào em. Xin lỗi, anh đang viết dở một câu.'),
    L('c1', 2, 'them', "Perhaps later. We'll see how the page goes.", 'Có lẽ để sau. Để xem trang này viết tới đâu.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Daniel không nói chuyện được?', options: [{ id: 'sentence', vi: 'Anh đang viết dở một câu' }, { id: 'class', vi: 'Anh sắp vào lớp' }, { id: 'phone', vi: 'Anh đang nghe điện thoại' }], answer: 'sentence', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'school-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Daniel đang xếp bài vào cặp, chuẩn bị đi.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. I've got thirty essays to mark by Tuesday.", 'Ồ, em đấy à. Anh có ba mươi bài luận phải chấm trước thứ Ba.'),
    L('c2', 2, 'them', "Don't wait up for me. I'll be late.", 'Đừng thức đợi anh. Anh về muộn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Daniel phải chấm bao nhiêu bài?', options: [{ id: 'thirty', vi: 'Ba mươi bài' }, { id: 'thirteen', vi: 'Mười ba bài' }, { id: 'three', vi: 'Ba bài' }], answer: 'thirty', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'school-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Daniel vừa nghe điện thoại của chị Claire xong, lắc đầu cười.',
  lines: [
    L('bt', 1, 'them', 'Claire rang to ask what I want for my birthday. I said nothing.', 'Chị Claire gọi hỏi sinh nhật anh muốn gì. Anh bảo chẳng cần gì.'),
    L('bt', 2, 'them', "It's the nineteenth of June, but honestly, it's no great occasion.", 'Là ngày mười chín tháng Sáu, nhưng thật lòng, cũng chẳng phải dịp gì to tát.'),
    L('bt', 3, 'them', 'A pot of tea and a quiet evening would be plenty.', 'Một ấm trà với một buổi tối yên tĩnh là đủ lắm rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Daniel',
          line: id('bt', 2),
          answer: '06-19',
          options: [
            { value: '06-19', label: '19 tháng 6' },
            { value: '07-19', label: '19 tháng 7' },
            { value: '06-09', label: '9 tháng 6' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'school-birthday-day',
  title: 'Sinh nhật Daniel',
  scene: 'Ngày mười chín tháng Sáu. Bạn đặt một cuốn sổ tay mới lên bàn viết của Daniel.',
  lines: [
    L('bd', 1, 'them', 'You remembered. I did say it was no great occasion.', 'Em nhớ. Anh đã bảo chẳng phải dịp gì to tát mà.'),
    L('bd', 2, 'them', "A proper notebook, with a ribbon. Oh, that's rather wonderful.", 'Một cuốn sổ tay tử tế, có cả dải ruy băng. Ôi, thế này thì tuyệt quá.'),
    L('bd', 3, 'them', 'The first page in it is yours. I promise.', 'Trang đầu tiên trong này là của em. Anh hứa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Món quà là gì?', options: [{ id: 'notebook', vi: 'Một cuốn sổ tay có dải ruy băng' }, { id: 'honey', vi: 'Một hũ mật ong' }, { id: 'novel', vi: 'Một cuốn tiểu thuyết' }], answer: 'notebook', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'school-separation',
  title: 'Daniel muốn nói chuyện nghiêm túc',
  scene: 'Tối, Daniel gấp cuốn sổ tay lại, ngồi xuống đối diện bạn.',
  lines: [
    L('sp', 1, 'them', "I've been thinking, and I believe we need a little time apart.", 'Anh đã nghĩ kỹ, và anh nghĩ mình cần xa nhau một thời gian.'),
    L('sp', 2, 'them', "I'll stay in Claire's spare room in Westbay for a while.", 'Anh sẽ ở tạm phòng trống nhà chị Claire trên Westbay một thời gian.'),
    L('sp', 3, 'them', "It's not the end of anything. I just can't keep saying I'm fine.", 'Không phải là kết thúc gì cả. Chỉ là anh không thể cứ nói mãi là anh ổn.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Daniel sẽ ở đâu?', options: [{ id: 'claire', vi: 'Phòng trống nhà chị Claire ở Westbay' }, { id: 'school', vi: 'Căn phòng sau lớp học' }, { id: 'grace', vi: 'Nhà bà Grace' }], answer: 'claire', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'school-mediation',
  title: 'Chị Claire ngồi ở giữa',
  scene: 'Chị Claire xuống thị trấn bằng xe số chín. Ba người ngồi quanh cái bàn trong lớp học, ấm trà ở giữa.',
  third: 'claire',
  lines: [
    L('md', 1, 'third', 'Right. I read manuscripts for a living. Let me hear you both.', 'Được rồi. Chị kiếm sống bằng nghề đọc bản thảo. Để chị nghe cả hai đứa nói.'),
    L('md', 2, 'third', "My brother says it's nothing when it's everything. Always has.", 'Em trai chị cứ bảo chẳng có gì trong khi đó là tất cả. Từ nhỏ đã thế.'),
    L('md', 3, 'third', "When he says I'm fine, he means please notice me.", 'Khi nó nói "anh ổn", ý nó là "để ý tới anh đi".'),
    L('md', 4, 'them', 'I just want to hear things from you first. Not from Kim, not from Sam.', 'Anh chỉ muốn được nghe chuyện từ em trước. Không phải từ Kim, không phải từ Sam.'),
    L('md', 5, 'them', "And a quiet evening together now and then. That's all.", 'Và thỉnh thoảng một buổi tối yên tĩnh bên nhau. Vậy thôi.'),
    L('md', 6, 'third', 'There. He said it plainly. Write the date down, it never happens.', 'Đấy. Nó nói thẳng rồi. Ghi ngày lại đi, chuyện hiếm lắm đấy.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Chị Claire', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Daniel', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Daniel cần điều gì?', options: [{ id: 'first', vi: 'Được nghe chuyện từ vợ trước tiên' }, { id: 'novel', vi: 'Có người đọc tiểu thuyết của mình' }, { id: 'move', vi: 'Chuyển lên Westbay sống' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'question', about: id('md', 3), q: 'Theo chị Claire, khi Daniel nói "anh ổn" thì nghĩa là gì?', options: [{ id: 'notice', vi: 'Anh muốn được để ý tới' }, { id: 'fine', vi: 'Anh thật sự ổn' }, { id: 'alone', vi: 'Anh muốn được ở một mình' }], answer: 'notice', hit: 'mediation-claire' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `school-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Daniel vẫn tới lớp như thường.',
  ["I still made two cups this morning. Habit, I'm afraid.", 'Sáng nay anh vẫn pha hai tách. Thói quen, biết làm sao.'],
  ['So. What happens now, do you think?', 'Vậy. Em nghĩ giờ sẽ thế nào?'],
  ["Let's take the papers back. I'd like to try again.", 'Mình rút lại giấy tờ đi. Em muốn thử lại.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này tốt hơn cho cả hai.'],
  ['Good. Slowly, mind. One chapter at a time.', 'Tốt. Nhưng từ từ thôi nhé. Từng chương một.'],
  ["Perhaps. I'm sure you're right.", 'Có lẽ. Anh chắc là em đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Daniel đứng ở bến xe, chờ xe số chín lên chỗ chị Claire.',
  ['Claire asked if we were alright. I said it was nothing.', 'Chị Claire hỏi hai đứa mình có ổn không. Anh bảo chẳng có gì.'],
  ['Was I wrong to say that?', 'Anh nói thế là sai à?'],
  ["It's not nothing. It's us, and I want us back.", 'Không phải chẳng có gì. Là chuyện của mình, và em muốn mình quay lại.'],
  ["No. Tell her it's over.", 'Không sai. Cứ bảo chị là hết rồi.'],
  ["Then I'll tell her that. She'll say she knew all along.", 'Vậy anh sẽ nói với chị thế. Chị sẽ bảo chị biết từ lâu rồi.'],
  ["Right. I'll tell her on Wednesday.", 'Ừ. Thứ Tư anh sẽ nói với chị.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Daniel đang xóa bảng trong lớp học vắng.',
  ["Tomorrow it's all signed. Funny, the board looks very empty.", 'Mai là ký xong hết. Lạ thật, cái bảng trông trống trải quá.'],
  ["Is there anything you'd like to write on it?", 'Em có muốn viết gì lên đó không?'],
  ["Don't let it go through. Will you stay? Question mark and all.", 'Đừng để nó có hiệu lực. Anh ở lại nhé? Có cả dấu hỏi đàng hoàng.'],
  ['No. Let it go through. We tried.', 'Không. Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["Full marks. I was hoping you'd say that.", 'Điểm tuyệt đối. Anh đã mong em nói vậy.'],
  ['We did. Look after yourself.', 'Ừ, mình đã cố. Em giữ gìn nhé.'],
);

const parting: DramaScene = {
  id: 'school-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Lần cuối, bạn và Daniel ngồi bên giá sách cuối lớp.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, the Thursday club is still yours. Bread included.', 'Dù thế nào, câu lạc bộ tối thứ Năm vẫn là của em. Có cả bánh mì.'),
    L('pt', 2, 'them', 'And if you ever want a book, you know where the shelf is.', 'Và nếu em muốn mượn sách, em biết giá sách ở đâu mà.'),
    L('pt', 3, 'you', 'Thank you, Daniel. For every page.', 'Cảm ơn anh, Daniel. Vì từng trang.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Daniel hứa điều gì?', options: [{ id: 'club', vi: 'Câu lạc bộ tối thứ Năm vẫn chào đón bạn' }, { id: 'honey', vi: 'Vẫn chia mật ong cho bạn' }, { id: 'class', vi: 'Cho bạn học lớp tối miễn phí' }], answer: 'club', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'school-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều mưa ở bến xe. Daniel đứng chờ dưới mái che, cặp sách ôm trước ngực.',
  lines: [
    L('rc', 1, 'them', 'The nine is late again. Some things never change.', 'Xe số chín lại trễ. Có những thứ chẳng bao giờ đổi.'),
    L('rc', 2, 'them', 'Someone once ran in late because of this bus. Best thing it ever did.', 'Từng có người chạy vào lớp muộn vì chiếc xe này. Việc tốt nhất nó từng làm.'),
    L('rc', 3, 'them', "I've missed having someone to be late with.", 'Anh nhớ cảm giác có người cùng trễ xe với mình.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Daniel đang nhắc lại chuyện gì?', options: [{ id: 'late', vi: 'Hôm bạn tới lớp muộn vì xe buýt không tới' }, { id: 'board', vi: 'Hôm cầu hôn trên bảng đen' }, { id: 'film', vi: 'Buổi xem phim anh đoán ra ông làm vườn' }], answer: 'late', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'school',
  mediator: 'claire',
  birthdayDate: '06-19',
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
      you: [L('ex', 1, 'them', "Ah. Good afternoon. I hope you're keeping well.", 'À. Chào em. Mong là em vẫn khỏe.'), L('ex', 2, 'them', "I'm fine. Really. Absolutely fine.", 'Anh ổn. Thật đấy. Hoàn toàn ổn.')],
      them: [L('ex', 3, 'them', "Hello. I hope you're looking after yourself.", 'Chào em. Mong là em vẫn tự chăm sóc mình.'), L('ex', 4, 'them', 'Claire asks after you, you know. Every Wednesday.', 'Chị Claire vẫn hỏi thăm em đấy. Thứ Tư nào cũng hỏi.')],
      kind: [L('ex', 5, 'them', 'There you are. Still doing your ten minutes?', 'Em đây rồi. Vẫn học đủ mười phút mỗi ngày chứ?'), L('ex', 6, 'them', 'The club misses you on Thursdays. So do I, a little.', 'Câu lạc bộ nhớ em vào tối thứ Năm. Anh cũng thế, một chút.')],
    },
    reconcile,
  },
};
