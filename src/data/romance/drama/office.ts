// Sarah's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Eight years at one company, a
// weekly meeting, dozens of notebooks: when she is hurt she does not shout, she reads you the minutes. What happened,
// by the time, by the day, with the numbers, and "Noted" at the end (her jealousy style, docs/marriage-plan.md §5).
// So her checks are numbers, times and days (-teen / -ty, ten past / ten to, Monday / Sunday). Her apology is an
// item closed; her cold day is a status report with the one line that gives it away.
//
// The third persons are from Westbay, so they cost no clip (docs/marriage-plan.md §9): Hana at head office's desk on
// Sarah's Friday call at ten past four (docs/city.md §10), Mr Whitlock ringing the branch and getting the town's name
// wrong again (§11), and Priya, her desk-mate of her first year (§4b), who sits the two down at Gianna's window table,
// where Sarah cried into her soup in her first week (§10).
//
// Her lines: her own Gemini voice (one clip each, connected); the learner's: a browser voice of his sex, no clip;
// Hana's, Mr Whitlock's and Priya's: the browser's voice.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-office-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-office-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'office-promise-1',
  title: 'Một cuộc hẹn trong lịch',
  scene: 'Sáng, Sarah đứng ở cửa, áo khoác mặc dở, tay cầm cuốn sổ.',
  lines: [
    L('p1', 1, 'them', "Before I run. I've booked us something for tomorrow.", 'Trước khi em chạy đi. Em đặt lịch cho hai đứa mình ngày mai rồi.'),
    L('p1', 2, 'them', 'Tomorrow evening, seven fifteen, the hill in the woods. Not the lake.', 'Tối mai, bảy giờ mười lăm, trên ngọn đồi trong rừng. Không phải bờ hồ.'),
    L('p1', 3, 'them', 'You told me about it once. One quiet hour, no phones.', 'Có lần anh kể em nghe về chỗ đó. Một tiếng yên tĩnh, không điện thoại.'),
    L('p1', 4, 'them', "It's in my calendar. Put it in yours.", 'Em ghi vào lịch rồi. Anh ghi vào lịch của anh đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Sarah ở đâu',
          line: id('p1', 2),
          answer: 'hill',
          options: [
            { value: 'hill', label: 'Ngọn đồi trong rừng' },
            { value: 'lake', label: 'Bờ hồ lớn' },
            { value: 'field', label: 'Cánh đồng' },
          ],
        },
        {
          key: 'time',
          label: 'Mấy giờ',
          line: id('p1', 2),
          answer: '19:15',
          options: [
            { value: '19:15', label: '7 giờ 15 tối' },
            { value: '19:50', label: '7 giờ 50 tối' },
            { value: '18:50', label: '6 giờ 50 tối' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'office-promise-2',
  title: 'Một bữa trưa được khóa lịch',
  scene: 'Tối, Sarah ngồi lật cuốn sổ, đánh dấu một trang bằng bút đỏ.',
  lines: [
    L('p2', 1, 'them', "I moved two meetings, so I'm free for lunch tomorrow.", 'Em dời hai cuộc họp, nên mai em rảnh ăn trưa.'),
    L('p2', 2, 'them', 'Half past twelve, at the fishing pier by the lake. Not the bus stop.', 'Mười hai giờ rưỡi, ở cầu câu bên hồ. Không phải bến xe.'),
    L('p2', 3, 'them', "I'll bring sandwiches. You bring the rods.", 'Em mang bánh mì kẹp. Anh mang cần câu.'),
    L('p2', 4, 'them', "One whole hour. I've blocked it out already.", 'Nguyên một tiếng. Em khóa lịch rồi đấy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Sarah ở đâu',
          line: id('p2', 2),
          answer: 'pier',
          options: [
            { value: 'pier', label: 'Cầu câu bên hồ' },
            { value: 'bus', label: 'Bến xe buýt' },
            { value: 'beach', label: 'Bãi biển' },
          ],
        },
        {
          key: 'time',
          label: 'Mấy giờ',
          line: id('p2', 2),
          answer: '12:30',
          options: [
            { value: '12:30', label: '12 giờ 30 trưa' },
            { value: '14:30', label: '2 giờ 30 chiều' },
            { value: '12:50', label: '12 giờ 50 trưa' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'office-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới đúng chỗ, đúng giờ. Sarah đã ngồi đó, cuốn sổ mở trên đùi.',
  lines: [
    L('k1', 1, 'them', "You're here. Two minutes early. I wrote that down.", 'Anh tới rồi. Sớm hai phút. Em ghi lại rồi đấy.'),
    L('k1', 2, 'them', 'My phone is at home, switched off. Look, nothing in my hands.', 'Điện thoại em để ở nhà, tắt rồi. Nhìn này, tay không.'),
    L('k1', 3, 'them', 'This is the only meeting I never want to end.', 'Đây là cuộc họp duy nhất em không bao giờ muốn kết thúc.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Điện thoại của Sarah đâu?', options: [{ id: 'home', vi: 'Để ở nhà, đã tắt' }, { id: 'pocket', vi: 'Trong túi, để im lặng' }, { id: 'office', vi: 'Để quên ở văn phòng' }], answer: 'home', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'office-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới đúng chỗ. Sarah đang vẽ gì đó vào sổ, không hề nhìn đồng hồ.',
  lines: [
    L('k2', 1, 'them', 'Hello. I drew the two of us while I waited.', 'Chào anh. Lúc chờ em vẽ hai đứa mình.'),
    L('k2', 2, 'them', 'Two ducks on the water. One is wearing your glasses.', 'Hai con vịt trên mặt nước. Một con đeo kính của anh.'),
    L('k2', 3, 'them', 'My dad says I only sit still when I am happy. He is right.', 'Bố em bảo em chỉ ngồi yên khi đang vui. Bố nói đúng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Sarah vẽ gì?', options: [{ id: 'ducks', vi: 'Hai con vịt, một con đeo kính của anh' }, { id: 'fish', vi: 'Hai con cá dưới hồ, một con đeo kính' }, { id: 'boats', vi: 'Hai chiếc thuyền trên mặt nước' }], answer: 'ducks', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'office-quarrel-missed',
  title: 'Cãi nhau: biên bản cái hẹn bị lỡ',
  scene: 'Sáng hôm sau. Sarah đứng ở bàn bếp, cuốn sổ mở sẵn, như sắp đọc biên bản.',
  lines: [
    L('qm', 1, 'them', 'Sit down, please. I want to go through yesterday.', 'Anh ngồi xuống đi. Em muốn điểm lại chuyện hôm qua.'),
    L('qm', 2, 'them', 'I got there five minutes early. As always.', 'Em tới sớm năm phút. Như mọi khi.'),
    L('qm', 3, 'them', 'I rang you twice. Then I waited forty minutes on my own.', 'Em gọi anh hai lần. Rồi em đợi một mình bốn mươi phút.'),
    L('qm', 4, 'them', 'Then I went home and wrote it all down. Here.', 'Rồi em về nhà và ghi lại hết. Đây.'),
    L('qm', 5, 'them', 'So. Any comments before I close the item?', 'Rồi. Anh có ý kiến gì trước khi em khép mục này lại không?'),
    L('qm', 6, 'you', "None. I let you down, and I'm sorry. Book me again?", 'Không có. Anh thất hứa, anh xin lỗi. Em đặt lịch lại cho anh nhé?'),
    L('qm', 7, 'you', "That's not fair. I thought you said somewhere else.", 'Không công bằng. Anh tưởng em nói chỗ khác.'),
    L('qm', 8, 'you', 'Forty minutes? You wait longer than that for the printer.', 'Bốn mươi phút á? Em chờ máy in còn lâu hơn.'),
    L('qm', 9, 'them', "Noted. Yes. Same time next week, and I'll text you the place.", 'Ghi nhận. Được. Tuần sau cùng giờ, em sẽ nhắn chỗ cho anh.'),
    L('qm', 10, 'them', 'I said it twice. I always say things twice for you.', 'Em nói hai lần rồi. Với anh, em lúc nào cũng nói hai lần.'),
    L('qm', 11, 'them', "The printer doesn't make me promises.", 'Máy in đâu có hứa hẹn gì với em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3), id('qm', 4)] },
    { kind: 'question', about: id('qm', 3), q: 'Sarah đã đợi bao lâu?', options: [{ id: 'forty', vi: 'Bốn mươi phút' }, { id: 'fourteen', vi: 'Mười bốn phút' }, { id: 'four', vi: 'Bốn tiếng' }], answer: 'forty', hit: 'missed-why' },
    {
      kind: 'intent',
      ask: [id('qm', 5)],
      options: [
        { label: 'Nhận là mình thất hứa, xin hẹn lại', say: id('qm', 6), reply: [id('qm', 9)], right: true },
        { label: 'Bảo là tưởng hẹn chỗ khác', say: id('qm', 7), reply: [id('qm', 10)], right: false },
        { label: 'Bảo bốn mươi phút có là bao', say: id('qm', 8), reply: [id('qm', 11)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'office-cold-missed',
  title: 'Sarah đang giận',
  scene: 'Hôm sau nữa. Sarah trả lời như đọc báo cáo, mắt không rời màn hình.',
  lines: [
    L('cm', 1, 'them', "Morning. Coffee's in the pot.", 'Chào buổi sáng. Cà phê trong bình đấy.'),
    L('cm', 2, 'them', 'Bins go out tonight. Your turn.', 'Tối nay đổ rác. Đến lượt anh.'),
    L('cm', 3, 'them', "It's fine. It was only forty minutes of my life.", 'Không sao. Chỉ là bốn mươi phút của đời em thôi.'),
    L('cm', 4, 'them', "I've got a call at nine. Close the door, please.", 'Chín giờ em có cuộc gọi. Anh đóng cửa giúp em.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'office-apology-missed',
  title: 'Xin lỗi Sarah',
  scene: 'Tối. Sarah ngồi bên bàn, cây bút trong tay, cuốn sổ đóng.',
  lines: [
    L('am', 1, 'them', "If this is an apology, I'd like it on the record. For what?", 'Nếu đây là lời xin lỗi thì em muốn nó được ghi lại. Vì chuyện gì?'),
    L('am', 2, 'them', 'For leaving me waiting forty minutes. On my own.', 'Vì để em đợi bốn mươi phút. Một mình.'),
    L('am', 3, 'them', 'Thank you. Item closed. Come and sit with me.', 'Cảm ơn anh. Khép mục này. Lại ngồi với em đi.'),
    L('am', 4, 'them', "Close enough. I'll accept it. Mostly.", 'Cũng gần đúng. Em chấp nhận. Gần như vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'waiting forty minutes', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'office-quarrel-gift',
  title: 'Sarah có vẻ ghen',
  scene: 'Thứ Sáu, bốn giờ mười. Sarah gọi lên trụ sở như mọi tuần, loa ngoài bật, và vừa nói với bạn.',
  third: 'hana',
  lines: [
    L('qg', 1, 'them', 'You gave someone a present yesterday. A nice one, I hear.', 'Hôm qua anh tặng quà cho ai đó. Nghe nói là quà xịn.'),
    L('qg', 2, 'them', 'Ben told me at ten. Grace at twelve. Max at two.', 'Mười giờ Ben kể. Mười hai giờ bà Grace kể. Hai giờ Max kể.'),
    L('qg', 3, 'them', "That's three reports. And not one of them from you.", 'Ba bản báo cáo. Không bản nào từ anh.'),
    L('qg', 4, 'third', 'Head office, Hana speaking. Oh, Sarah. Ten past four, right on time.', 'Trụ sở nghe, Hana đây. À, Sarah. Bốn giờ mười, đúng giờ luôn.'),
    L('qg', 5, 'third', "Priya's in a meeting. Shall I take a message for her?", 'Priya đang họp. Tôi ghi lời nhắn cho cô ấy nhé?'),
    L('qg', 6, 'them', "Hold on, Hana. Well? I'm listening.", 'Chờ chút, Hana. Sao? Em đang nghe đây.'),
    L('qg', 7, 'you', 'It was a small thank-you. I should have told you first.', 'Chỉ là món quà cảm ơn nhỏ. Lẽ ra anh phải kể với em trước.'),
    L('qg', 8, 'you', 'Is this about the bus to Westbay?', 'Có phải chuyện chuyến xe lên Westbay không?'),
    L('qg', 9, 'you', "Ben, Grace and Max? Don't they have jobs?", 'Ben, bà Grace với Max á? Họ không có việc gì làm à?'),
    L('qg', 10, 'them', 'Thank you. Next time, you are the first report. Not the fourth.', 'Cảm ơn anh. Lần sau anh là bản báo cáo đầu tiên. Không phải thứ tư.'),
    L('qg', 11, 'them', 'The bus? No. A present. Keep up.', 'Xe buýt á? Không. Món quà. Theo kịp đi chứ.'),
    L('qg', 12, 'them', 'They do. They still found the time to tell me.', 'Có chứ. Vậy mà họ vẫn có thời gian kể với em.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Sarah nói với bạn', lines: [id('qg', 1), id('qg', 2), id('qg', 3)], key: id('qg', 1) },
        { label: 'Hana trên loa ngoài', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Hỏi có phải vì chuyến đi Westbay', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Trách mấy người kia nhiều chuyện', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'office-cold-gift',
  title: 'Sarah đang giận',
  scene: 'Hôm sau. Sarah sắp xếp lại giấy tờ, giọng đều đều.',
  lines: [
    L('cg', 1, 'them', 'Your post is on the table.', 'Thư của anh trên bàn.'),
    L('cg', 2, 'them', 'Dinner at seven. Pasta.', 'Bảy giờ ăn tối. Mì Ý.'),
    L('cg', 3, 'them', "I've got dozens of notebooks. I bought every one myself.", 'Em có mấy chục cuốn sổ. Cuốn nào cũng tự em mua.'),
    L('cg', 4, 'them', "Anyway. I've got emails.", 'Thôi. Em còn email.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'office-apology-gift',
  title: 'Xin lỗi Sarah',
  scene: 'Tối, Sarah đang tưới chậu cây, lưng quay về phía bạn.',
  lines: [
    L('ag', 1, 'them', 'Go on. Sorry for which part, exactly?', 'Nói đi. Xin lỗi vì phần nào, chính xác?'),
    L('ag', 2, 'them', 'For me being the fourth to know. After Ben, Grace and Max.', 'Vì em là người thứ tư được biết. Sau Ben, bà Grace và Max.'),
    L('ag', 3, 'them', "Right. That's the whole item. Come here.", 'Ừ. Mục này chỉ có vậy. Lại đây.'),
    L('ag', 4, 'them', 'Something like that. It will do for now.', 'Đại loại vậy. Tạm thời vậy là được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'the fourth to know', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'office-quarrel-outing',
  title: 'Sarah có vẻ ghen',
  scene: 'Tối, Sarah vừa về tới nhà, chưa cởi áo khoác đã mở cuốn sổ.',
  lines: [
    L('qo', 1, 'them', 'Sam drives the number nine. Sam notices things.', 'Sam lái xe số chín. Sam để ý mọi thứ.'),
    L('qo', 2, 'them', 'You took the bus up to Westbay with someone. Not with me.', 'Anh bắt xe lên Westbay với người khác. Không phải với em.'),
    L('qo', 3, 'them', "I've asked you four times to come up on a Monday. Four.", 'Em đã rủ anh lên đó vào thứ Hai bốn lần rồi. Bốn lần.'),
    L('qo', 4, 'them', 'So. What was so good about that bus?', 'Vậy. Chuyến xe đó có gì hay thế?'),
    L('qo', 5, 'you', "Next Monday, I'm on your bus. Put me in the calendar.", 'Thứ Hai tới anh đi cùng chuyến với em. Ghi anh vào lịch đi.'),
    L('qo', 6, 'you', 'Is this about Thursday lunch?', 'Có phải chuyện bữa trưa thứ Năm không?'),
    L('qo', 7, 'you', 'Sam told you? Sam hardly says three words.', 'Sam kể với em á? Sam nói chẳng được ba chữ.'),
    L('qo', 8, 'them', "Monday, then. We'll come back on the five forty. I'll show you something.", 'Vậy thứ Hai. Mình về chuyến năm giờ bốn mươi. Em sẽ cho anh xem một chỗ.'),
    L('qo', 9, 'them', "Lunch is fine. I'm talking about the bus.", 'Bữa trưa thì ổn. Em đang nói chuyện xe buýt.'),
    L('qo', 10, 'them', 'He said exactly three. Westbay, someone, smiling.', 'Anh ấy nói đúng ba chữ. Westbay, ai đó, cười tươi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3)] },
    {
      kind: 'question',
      about: id('qo', 3),
      q: 'Sarah đã rủ bạn lên Westbay mấy lần, vào ngày nào?',
      options: [
        { id: 'mon4', vi: 'Bốn lần, vào thứ Hai' },
        { id: 'sun4', vi: 'Bốn lần, vào Chủ nhật' },
        { id: 'mon14', vi: 'Mười bốn lần, vào thứ Hai' },
      ],
      answer: 'mon4',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 4)],
      options: [
        { label: 'Hứa thứ Hai tới đi cùng chuyến xe với Sarah', say: id('qo', 5), reply: [id('qo', 8)], right: true },
        { label: 'Hỏi có phải chuyện bữa trưa thứ Năm', say: id('qo', 6), reply: [id('qo', 9)], right: false },
        { label: 'Ngạc nhiên vì Sam lại đi kể', say: id('qo', 7), reply: [id('qo', 10)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'office-cold-outing',
  title: 'Sarah đang giận',
  scene: 'Hôm sau. Sarah đọc lịch tuần tới, giọng như đọc biên bản.',
  lines: [
    L('co', 1, 'them', 'Monday, head office. Tuesday, the dentist.', 'Thứ Hai, trụ sở. Thứ Ba, nha sĩ.'),
    L('co', 2, 'them', 'Wednesday, nothing yet.', 'Thứ Tư, chưa có gì.'),
    L('co', 3, 'them', "Monday's bus has two seats. I only ever need one.", 'Xe thứ Hai có hai ghế. Em lúc nào cũng chỉ cần một.'),
    L('co', 4, 'them', "Thursday, the printer man. That's all.", 'Thứ Năm, thợ sửa máy in. Hết.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'office-apology-outing',
  title: 'Xin lỗi Sarah',
  scene: 'Tối. Sarah ngồi ở bậc cửa, cuốn sổ trên đầu gối.',
  lines: [
    L('ao', 1, 'them', "If it's sorry, I want the details. For what?", 'Nếu là xin lỗi thì em muốn chi tiết. Vì chuyện gì?'),
    L('ao', 2, 'them', 'For going up with somebody else, after I asked you four times.', 'Vì lên đó với người khác, sau bốn lần em rủ anh.'),
    L('ao', 3, 'them', "Monday, then. The early bus up. Don't be late.", 'Vậy thứ Hai. Chuyến xe sớm lên đó. Đừng trễ.'),
    L('ao', 4, 'them', "Mm. Roughly. I'll take it.", 'Ừm. Đại khái thế. Em nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'four times', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'office-quarrel-neglect',
  title: 'Sarah có chuyện muốn nói',
  scene: 'Sáng ở văn phòng. Ông Whitlock gọi xuống, loa ngoài bật; Sarah tắt tiếng máy, quay sang nói với bạn.',
  third: 'whitlock',
  lines: [
    L('qn', 1, 'them', "Nine days. I've counted. Nine days since you asked about my day.", 'Chín ngày. Em đếm rồi. Chín ngày anh không hỏi ngày của em thế nào.'),
    L('qn', 2, 'them', 'I tell the printer more than I tell you now.', 'Giờ em kể với máy in còn nhiều hơn kể với anh.'),
    L('qn', 3, 'third', 'Sarah? Whitlock here. Lovely morning down in Old Bridge?', 'Sarah à? Whitlock đây. Sáng nay dưới Old Bridge đẹp trời chứ?'),
    L('qn', 4, 'third', 'The figures by Friday, please. Good, good. Carry on.', 'Số liệu trước thứ Sáu nhé. Tốt, tốt. Cứ làm tiếp đi.'),
    L('qn', 5, 'them', 'Is my day not interesting any more?', 'Ngày của em hết thú vị rồi à?'),
    L('qn', 6, 'you', "It is. I stopped asking, and that's on me. Tell me tonight?", 'Có chứ. Anh thôi không hỏi, đó là lỗi của anh. Tối nay kể anh nghe nhé?'),
    L('qn', 7, 'you', "You're always on the phone. When could I ask?", 'Em lúc nào cũng nghe điện thoại. Anh hỏi lúc nào được?'),
    L('qn', 8, 'you', 'Did I miss a meeting?', 'Anh lỡ cuộc hẹn nào à?'),
    L('qn', 9, 'them', "Tonight. All of it. It's a long one.", 'Tối nay. Kể hết. Dài lắm đấy.'),
    L('qn', 10, 'them', 'I put my phone away for you. Every single dinner.', 'Em cất điện thoại vì anh. Bữa tối nào cũng vậy.'),
    L('qn', 11, 'them', 'No meeting. Nine days of not asking.', 'Không có cuộc hẹn nào. Chín ngày không hỏi han.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Sarah nói với bạn', lines: [id('qn', 1), id('qn', 2)], key: id('qn', 1) },
        { label: 'Ông Whitlock trên loa ngoài', lines: [id('qn', 3), id('qn', 4)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là mình thôi không hỏi han, hẹn tối nay nghe kể', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Đổ tại Sarah lúc nào cũng nghe điện thoại', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Hỏi có phải mình lỡ hẹn', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'office-cold-neglect',
  title: 'Sarah đang giận',
  scene: 'Hôm sau. Sarah ăn sáng, mắt dán vào cuốn sổ.',
  lines: [
    L('cn', 1, 'them', "Morning. I've moved my nine o'clock to ten.", 'Chào buổi sáng. Em dời cuộc chín giờ sang mười giờ rồi.'),
    L('cn', 2, 'them', "There's tea. The milk's nearly gone.", 'Có trà đấy. Sữa sắp hết rồi.'),
    L('cn', 3, 'them', "My day was fine. Not that it's on anybody's agenda.", 'Ngày của em ổn. Mà có ai đưa nó vào chương trình họp đâu.'),
    L('cn', 4, 'them', "I'll be late tonight. Don't wait.", 'Tối nay em về muộn. Đừng chờ.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'office-apology-neglect',
  title: 'Xin lỗi Sarah',
  scene: 'Tối. Sarah ngồi trên sofa, cuốn sổ gác sang một bên.',
  lines: [
    L('an', 1, 'them', 'I moved two meetings for this. Sorry for what?', 'Em dời hai cuộc họp để nghe đây. Xin lỗi vì cái gì?'),
    L('an', 2, 'them', 'For nine days of not asking about my day.', 'Vì chín ngày không hỏi han ngày của em.'),
    L('an', 3, 'them', "Okay. Then ask me now. I've saved it all up.", 'Được. Vậy giờ hỏi em đi. Em để dành hết rồi.'),
    L('an', 4, 'them', 'Close enough. Ask me tomorrow, too.', 'Gần đúng. Mai cũng hỏi em nữa nhé.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'nine days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Sarah reads the minutes: fifteen minutes round the square (the question is the number, -teen / -ty), and what was left out.
const quarrelHome: DramaScene = {
  id: 'office-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Sarah vào nhà. Sarah nhìn quanh phòng khách, rồi lấy cuốn sổ nhỏ trong túi ra.',
  lines: [
    { ...L('qh', 1, 'them', 'You said fifteen minutes. Once round the square and back.', 'Anh nói mười lăm phút. Một vòng quảng trường rồi về.'), mood: 'confused' },
    L('qh', 2, 'them', "Now I'm in your living room, and you've shut the door.", 'Giờ em đang ở phòng khách nhà anh, còn cửa thì anh đóng rồi.'),
    { ...L('qh', 3, 'them', "This wasn't on the agenda, so I have to ask what you're after.", 'Cái này không có trong chương trình, nên em phải hỏi là anh đang muốn gì.'), mood: 'serious' },
    L('qh', 4, 'them', 'For the record, what did you have in mind?', 'Để ghi vào biên bản, anh đang tính gì?'),
    L('qh', 5, 'you', "Nothing without your say. I changed the plan, and I didn't tell you.", 'Không gì cả nếu em chưa đồng ý. Anh đổi kế hoạch mà không báo em.'),
    L('qh', 6, 'you', 'Just tea. I forgot to mention it.', 'Chỉ uống trà thôi. Anh quên nói.'),
    L('qh', 7, 'you', "It's a date, Sarah, not a meeting.", 'Đây là hẹn hò mà, Sarah, có phải họp đâu.'),
    { ...L('qh', 8, 'them', 'Noted. Thank you. Door open, and you have thirty minutes.', 'Ghi nhận. Cảm ơn anh. Để cửa mở, và anh có ba mươi phút.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', "People don't forget that. They leave it out.", 'Chuyện đó không ai quên. Người ta cố tình không nói.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "In a meeting, at least people tell me where it is. I'm leaving.", 'Họp thì ít ra người ta còn báo em ở đâu. Em về đây.'), mood: 'angry' },
    { ...L('qh', 11, 'them', "I'll give you one more chance to answer. Take your time.", 'Em cho anh trả lời thêm một lần. Cứ từ từ.'), mood: 'serious' },
    L('qh', 12, 'you', "I left it out, and that was wrong. I'm sorry I worried you.", 'Anh đã cố tình không nói, vậy là sai. Anh xin lỗi vì làm em lo.'),
    L('qh', 13, 'you', 'Can we skip this part?', 'Mình bỏ qua đoạn này được không?'),
    { ...L('qh', 14, 'them', 'Good. Correction accepted. Now, where is this tea?', 'Tốt. Em nhận lời đính chính. Giờ thì trà đâu?'), mood: 'gentle' },
    { ...L('qh', 15, 'them', "No, we can't. Meeting over.", 'Không, không bỏ qua được. Họp xong rồi.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 1), q: 'Bạn đã nói với Sarah là đi bao lâu?', options: [{ id: '50', vi: 'Năm mươi phút' }, { id: '15', vi: 'Mười lăm phút' }, { id: '5', vi: 'Năm phút' }], answer: '15', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Nhắc Sarah đây là hẹn hò, không phải họp', say: id('qh', 7), reply: [id('qh', 10)], right: false },
        { label: 'Bảo chỉ uống trà, bạn quên nói', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nhận là đổi kế hoạch mà không báo, Sarah chưa đồng ý thì không làm gì', say: id('qh', 5), reply: [id('qh', 8)], right: true },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Xin bỏ qua đoạn này', say: id('qh', 13), reply: [id('qh', 15)], right: false },
        { label: 'Nhận là cố tình không nói, xin lỗi vì làm Sarah lo', say: id('qh', 12), reply: [id('qh', 14)], right: true },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'office-cold-home',
  title: 'Sarah còn giận',
  scene: 'Hôm sau, Sarah gõ máy không ngừng tay, nói như đọc báo cáo.',
  lines: [
    { ...L('ch', 1, 'them', "Hello. I've got eleven emails and one coffee.", 'Chào anh. Em có mười một email và một ly cà phê.'), mood: 'serious' },
    L('ch', 2, 'them', "The printer's working. That's the good news.", 'Máy in chạy rồi. Đó là tin vui.'),
    L('ch', 3, 'them', 'I like surprises less than I did last week. Just so you know.', 'Em bớt thích bất ngờ hơn tuần trước rồi. Nói để anh biết.'),
    L('ch', 4, 'them', "That's everything. I've got a call.", 'Hết rồi. Em có cuộc gọi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'office-apology-home',
  title: 'Xin lỗi Sarah',
  scene: 'Sarah đóng máy tính, mở một trang sổ trắng, đặt cây bút vào giữa hai người.',
  lines: [
    { ...L('ah', 1, 'them', "There's one item today. What are you sorry for?", 'Hôm nay có đúng một mục. Anh xin lỗi vì chuyện gì?'), mood: 'serious' },
    L('ah', 2, 'them', "You changed the plan, and you didn't tell me.", 'Anh đổi kế hoạch mà không nói với em.'),
    { ...L('ah', 3, 'them', "Agreed. Item closed. Send me an invitation, and I'll accept it.", 'Nhất trí. Khép mục này. Gửi em lời mời đi, em sẽ nhận.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "Almost. I'll fill in the rest. Next time, ask me first.", 'Gần đúng. Phần còn lại để em điền. Lần sau hỏi em trước nhé.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'changed the plan', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'office-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Sarah đang cầm điện thoại, che ống nghe nói vội với bạn.',
  lines: [
    L('c1', 1, 'them', 'Not now. I ring head office at ten past four.', 'Không phải lúc này. Bốn giờ mười em gọi lên trụ sở.'),
    L('c1', 2, 'them', "After that, maybe. I'll see how the call goes.", 'Sau đó thì có lẽ. Để xem cuộc gọi thế nào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Mấy giờ Sarah gọi lên trụ sở?', options: [{ id: '1610', vi: 'Bốn giờ mười' }, { id: '1550', vi: 'Bốn giờ kém mười' }, { id: '1620', vi: 'Bốn giờ hai mươi' }], answer: '1610', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'office-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Sarah đứng cạnh máy in, tay đầy giấy kẹt, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "The printer's jammed. Thirteenth time this month.", 'Máy in kẹt giấy. Lần thứ mười ba trong tháng.'),
    L('c2', 2, 'them', "I can't talk. Write it down and leave it on my desk.", 'Em không nói chuyện được. Anh ghi ra rồi để trên bàn em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Máy in kẹt lần thứ mấy trong tháng?', options: [{ id: '13', vi: 'Lần thứ mười ba' }, { id: '30', vi: 'Lần thứ ba mươi' }, { id: '3', vi: 'Lần thứ ba' }], answer: '13', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'office-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Điện thoại của bạn rung: Sarah vừa gửi một lời mời họp vào lịch của bạn.',
  lines: [
    L('bt', 1, 'them', "I've sent you a calendar invite. Don't laugh.", 'Em vừa gửi lời mời vào lịch của anh. Đừng cười.'),
    L('bt', 2, 'them', 'My birthday. The thirteenth of September. All day.', 'Sinh nhật em. Ngày mười ba tháng Chín. Cả ngày.'),
    L('bt', 3, 'them', 'Dad rings at five in the morning. Farm hours, every year.', 'Năm nào bố em cũng gọi lúc năm giờ sáng. Giờ nhà nông.'),
    L('bt', 4, 'them', 'So the rest of the day is yours. Please accept.', 'Nên phần còn lại của ngày là của anh. Nhấn đồng ý đi nhé.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3), id('bt', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Sarah',
          line: id('bt', 2),
          answer: '09-13',
          options: [
            { value: '09-13', label: '13 tháng 9' },
            { value: '09-30', label: '30 tháng 9' },
            { value: '11-13', label: '13 tháng 11' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'office-birthday-day',
  title: 'Sinh nhật Sarah',
  scene: 'Ngày mười ba tháng Chín. Bạn đặt một món quà nhỏ lên bàn làm việc của Sarah.',
  lines: [
    L('bd', 1, 'them', 'You accepted the invite. And you actually came.', 'Anh đồng ý lời mời. Và anh tới thật.'),
    L('bd', 2, 'them', 'A new notebook. With a little duck on the cover.', 'Một cuốn sổ mới. Có con vịt nhỏ trên bìa.'),
    L('bd', 3, 'them', "The first page is today. I'm writing you in.", 'Trang đầu tiên là hôm nay. Em ghi anh vào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Trên bìa cuốn sổ có gì?', options: [{ id: 'duck', vi: 'Một con vịt nhỏ' }, { id: 'dock', vi: 'Một cái bến tàu nhỏ' }, { id: 'truck', vi: 'Một chiếc xe tải nhỏ' }], answer: 'duck', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'office-separation',
  title: 'Sarah muốn nói chuyện nghiêm túc',
  scene: 'Tối. Sarah ngồi đối diện bạn, trước mặt là một trang sổ kẻ ba cột.',
  lines: [
    L('sp', 1, 'them', "I've drawn three columns. Stay, go, and something in between.", 'Em kẻ ba cột. Ở lại, đi, và một cái ở giữa.'),
    L('sp', 2, 'them', "I'm taking the middle one. A week at my dad's farm.", 'Em chọn cột giữa. Một tuần ở trang trại của bố.'),
    L('sp', 3, 'them', "Seven days. I've never taken seven days off for anything.", 'Bảy ngày. Em chưa bao giờ nghỉ bảy ngày vì bất cứ chuyện gì.'),
    L('sp', 4, 'them', "It's not the end. I need to hear myself think.", 'Không phải là hết. Em cần nghe được chính mình nghĩ gì.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3), id('sp', 4)] },
    { kind: 'question', about: id('sp', 2), q: 'Sarah sẽ ở đâu?', options: [{ id: 'farm', vi: 'Trang trại của bố, một tuần' }, { id: 'priya', vi: 'Nhà Priya trên Westbay, một tuần' }, { id: 'inn', vi: 'Nhà trọ trong thị trấn, một tuần' }], answer: 'farm', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'office-mediation',
  title: 'Priya ngồi ở giữa',
  scene: 'Thứ Hai ở Westbay. Bàn cạnh cửa sổ quán Gianna; Priya ngồi giữa, điện thoại của cả ba nằm trong giỏ.',
  third: 'priya',
  lines: [
    L('md', 1, 'third', "Phones in the basket. All three of mine, too. Gianna's rule.", 'Điện thoại bỏ vào giỏ. Cả ba cái của tôi nữa. Luật của Gianna.'),
    L('md', 2, 'third', "I've known her since our first year. One desk, one stapler.", 'Tôi biết cô ấy từ năm đầu đi làm. Chung một bàn, chung một cái dập ghim.'),
    L('md', 3, 'third', "When she reads you numbers, she's not angry. She's hurt.", 'Khi cô ấy đọc số cho anh nghe, không phải cô ấy giận. Cô ấy đang tổn thương.'),
    L('md', 4, 'them', "I don't need flowers. I need to be on your list.", 'Em không cần hoa. Em cần có tên trong danh sách của anh.'),
    L('md', 5, 'them', 'Near the top. Not every day. Most days.', 'Gần đầu danh sách. Không phải ngày nào. Hầu hết các ngày.'),
    L('md', 6, 'third', "There. Write that down, Sarah. That's the whole meeting.", 'Đấy. Ghi cái đó lại đi, Sarah. Cả buổi họp chỉ có vậy.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Priya', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Sarah', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Sarah cần điều gì?', options: [{ id: 'list', vi: 'Có tên gần đầu danh sách của anh, hầu hết các ngày' }, { id: 'flowers', vi: 'Được tặng hoa mỗi tuần' }, { id: 'job', vi: 'Nhận việc trên trụ sở Westbay' }], answer: 'list', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `office-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Sarah vẫn đi làm như thường, cuốn sổ kẹp dưới tay.',
  ["Day one. I went to work. I didn't write a single thing down.", 'Ngày thứ nhất. Em vẫn đi làm. Em không ghi được chữ nào.'],
  ['So. What happens next, do you think?', 'Vậy. Anh nghĩ tiếp theo sẽ thế nào?'],
  ["Let's tear the forms up. I want us to try again.", 'Mình xé giấy tờ đi. Anh muốn hai đứa mình thử lại.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này tốt hơn cho cả hai.'],
  ['Okay. Slowly. One item at a time.', 'Được. Từ từ thôi. Từng mục một.'],
  ["Maybe. I'll write that down, then.", 'Có lẽ. Vậy em ghi lại điều đó.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Sarah đứng bên cửa sổ văn phòng, ôm ly trà.',
  ['Hana rang from head office. She heard it in my voice.', 'Hana ở trụ sở gọi xuống. Cô ấy nghe giọng em là biết.'],
  ['She asked what to tell Priya. What do I tell her?', 'Cô ấy hỏi nên nói gì với Priya. Em nói gì với cô ấy đây?'],
  ["Tell her we're working on it. Together.", 'Bảo cô ấy là mình đang cố gắng. Cùng nhau.'],
  ["Tell her the truth. It's finished.", 'Cứ nói thật đi. Hết rồi.'],
  ["Then I'll tell her. She will be so pleased.", 'Vậy em sẽ nói. Cô ấy sẽ mừng lắm.'],
  ["Fine. I'll find the words. I always do.", 'Được. Em sẽ tìm ra cách nói. Em lúc nào cũng tìm ra.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Sarah ngồi một mình trong phòng họp, máy chiếu tắt.',
  ["Tomorrow morning it's all signed. The last item on the agenda.", 'Sáng mai là ký xong hết. Mục cuối cùng trong chương trình.'],
  ['Is there any other business?', 'Còn việc gì khác không?'],
  ["Yes. Don't sign it. Please stay.", 'Có. Đừng ký. Ở lại đi em.'],
  ['No. Let it go through. We tried.', 'Không. Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["Then the meeting is over. And we're not.", 'Vậy cuộc họp kết thúc. Còn hai đứa mình thì chưa.'],
  ['We did. Look after yourself.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'office-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Sarah ngồi lần cuối bên cửa sổ văn phòng.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, you've got five minutes with me. Any day.", 'Dù thế nào, ngày nào anh cũng có năm phút với em.'),
    L('pt', 2, 'them', "A real five minutes. I'll even turn my phone off.", 'Năm phút thật. Em còn tắt cả điện thoại.'),
    L('pt', 3, 'you', 'Thank you, Sarah. For every minute.', 'Cảm ơn em, Sarah. Vì từng phút một.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Sarah hứa điều gì?', options: [{ id: 'five', vi: 'Năm phút với cô ấy, ngày nào cũng được' }, { id: 'fifteen', vi: 'Mười lăm phút với cô ấy, mỗi thứ Hai' }, { id: 'lunch', vi: 'Một bữa trưa mỗi tuần như cũ' }], answer: 'five', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'office-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều muộn, văn phòng vắng. Sarah đứng trong phòng họp, màn chiếu báo không có tín hiệu.',
  lines: [
    L('rc', 1, 'them', 'No signal again. I turned it off and on, like someone taught me.', 'Lại không có tín hiệu. Em tắt đi bật lại, như có người từng dạy em.'),
    L('rc', 2, 'them', 'The last time it came back on, someone only needed one word.', 'Lần trước nó bật lại được, có người chỉ cần đúng một chữ.'),
    L('rc', 3, 'them', 'I still think about that meeting. More than I should.', 'Em vẫn nghĩ về cuộc họp đó. Nhiều hơn em nên nghĩ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Sarah đang nhắc lại chuyện gì?', options: [{ id: 'proposal', vi: 'Lần anh cầu hôn bằng một trang chiếu' }, { id: 'cinema', vi: 'Lần hai người đi xem phim ở rạp của Zoe' }, { id: 'rain', vi: 'Lần hai người trú mưa ở bến xe' }], answer: 'proposal', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'office',
  mediator: 'priya',
  birthdayDate: '09-13',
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
      you: [L('ex', 1, 'them', "Oh. Hello. I've only got five minutes.", 'Ồ. Chào. Em chỉ có năm phút thôi.'), L('ex', 2, 'them', "I'm fine. Busy. Always busy.", 'Em ổn. Bận. Lúc nào cũng bận.')],
      them: [L('ex', 3, 'them', 'Hi. Are you sleeping properly? You look tired.', 'Chào. Anh có ngủ đủ không? Trông anh mệt.'), L('ex', 4, 'them', "I'm doing better. My dad says hello.", 'Em đỡ hơn rồi. Bố em gửi lời hỏi thăm.')],
      kind: [L('ex', 5, 'them', 'There you are! Got five minutes? I mean a real five.', 'Anh đây rồi! Rảnh năm phút không? Năm phút thật ấy.'), L('ex', 6, 'them', 'I drew a duck today. It made me think of you.', 'Hôm nay em vẽ một con vịt. Làm em nhớ tới anh.')],
    },
    reconcile,
  },
};
