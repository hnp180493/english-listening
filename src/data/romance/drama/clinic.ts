// Kim's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Kim is the town's doctor: long
// shifts, nights on call, and a first year in which she nearly quit (data/stories/clinic.ts clinic-6). When she is
// hurt she comes home after a night shift and says it fast, tired and clipped, the reason buried once in rapid speech
// while the clinic phone is on the speaker (Nell at the Westbay pharmacy, Bridget at the hospital, Rico about
// Saturday's lift): two talks at once. Her own kind of jealousy, anger and making up, from her canon: she "notices
// things, it's her job" (jealousy told like symptoms), she hides hurt inside doctor's orders (water, tea, sleep), and
// she accepts an apology by writing a "prescription" ("one walk round that lake, this Sunday"). She reads numbers
// digit by digit since Nell's fifteen-heard-as-fifty (docs/city.md §10), so her birthday comes "three, zero".
// Dr Osei, her mentor who stayed on the phone till five the night she nearly gave up, sits in on a separation by
// telephone, and starts with toast, as he did that night (docs/city.md §3, §11).
//
// Her lines: her own Gemini voice (one clip each, connected); the learner's: a browser voice of their sex, no clip
// (docs/marriage-plan.md §9); Nell's, Bridget's, Rico's and Dr Osei's: Westbay people, the browser's voice, no clip.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-clinic-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-clinic-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'clinic-promise-1',
  title: 'Một ngày nghỉ hiếm hoi',
  scene: 'Sáng, phòng khám chưa mở cửa. Kim vừa pha trà xanh vừa nói chuyện.',
  lines: [
    L('p1', 1, 'them', "For once I've actually got Sunday off. No phone, no patients.", 'Hiếm lắm em mới được nghỉ trọn Chủ nhật. Không điện thoại, không bệnh nhân.'),
    L('p1', 2, 'them', 'So Sunday, around ten, meet me down by the lake.', 'Vậy Chủ nhật, tầm mười giờ, mình gặp nhau ở bờ hồ nhé.'),
    L('p1', 3, 'them', "I'll bring green tea in a flask. You just bring yourself.", 'Em mang trà xanh trong bình. Anh chỉ cần mang mình tới thôi.'),
    L('p1', 4, 'them', "Two whole hours with nothing beeping. I can't even picture it.", 'Hai tiếng liền chẳng có gì kêu bíp bíp. Em còn chẳng tưởng tượng nổi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Chủ nhật gặp Kim ở đâu',
          line: id('p1', 2),
          answer: 'lake',
          options: [
            { value: 'lake', label: 'Bờ hồ' },
            { value: 'lane', label: 'Con đường quê' },
            { value: 'park', label: 'Công viên' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'clinic-promise-2',
  title: 'Hẹn ra biển',
  scene: 'Giữa hai bệnh nhân, Kim ló đầu ra khỏi phòng khám.',
  lines: [
    L('p2', 1, 'them', "I've been stuck inside for nine days straight. I need some sea air.", 'Em bị nhốt trong phòng khám chín ngày liền rồi. Em cần chút gió biển.'),
    L('p2', 2, 'them', 'Tomorrow evening, after my shift, meet me down on the beach.', 'Tối mai, hết ca, mình gặp nhau dưới bãi biển nhé.'),
    L('p2', 3, 'them', "I'll bring the apples. You bring a warm jacket, it gets cold.", 'Em mang táo. Anh mang áo khoác ấm, ngoài đó lạnh lắm.'),
    L('p2', 4, 'them', "And if I'm late, it's a patient, not you. Wait for me.", 'Mà nếu em trễ là vì bệnh nhân, không phải vì anh. Đợi em nhé.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Tối mai gặp Kim ở đâu',
          line: id('p2', 2),
          answer: 'beach',
          options: [
            { value: 'beach', label: 'Bãi biển' },
            { value: 'bench', label: 'Ghế dài trước phòng khám' },
            { value: 'pier', label: 'Cầu tàu' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'clinic-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới bờ hồ đúng giờ. Kim đã ngồi trên ghế, bình trà bên cạnh.',
  lines: [
    L('k1', 1, 'them', "You're here! And on time. I'm putting that in your notes.", 'Anh tới rồi! Lại còn đúng giờ. Em ghi vào hồ sơ của anh đấy.'),
    L('k1', 2, 'them', 'I got here early and nearly fell asleep on the bench.', 'Em tới sớm, suýt ngủ gật trên ghế.'),
    L('k1', 3, 'them', "This is better than any medicine. Don't tell my patients.", 'Cái này còn hơn mọi loại thuốc. Đừng kể với bệnh nhân của em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Lúc chờ, Kim suýt làm gì?', options: [{ id: 'sleep', vi: 'Ngủ gật trên ghế' }, { id: 'leave', vi: 'Bỏ về phòng khám' }, { id: 'swim', vi: 'Xuống hồ bơi' }], answer: 'sleep', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'clinic-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn xuống bãi biển đúng giờ. Kim đang ngồi trên cát, giỏ táo trong lòng.',
  lines: [
    L('k2', 1, 'them', 'There you are. Look, the lighthouse just came on.', 'Anh đây rồi. Nhìn kìa, ngọn hải đăng vừa bật đèn.'),
    L('k2', 2, 'them', "My grandma used to say the sea fixes what doctors can't.", 'Bà em hay nói biển chữa được những thứ bác sĩ chịu thua.'),
    L('k2', 3, 'them', 'She was right about most things. Here, have an apple.', 'Bà đúng gần như mọi chuyện. Đây, ăn quả táo đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Bà của Kim hay nói gì?', options: [{ id: 'sea', vi: 'Biển chữa được những thứ bác sĩ chịu thua' }, { id: 'apple', vi: 'Ngày một quả táo thì khỏi gặp bác sĩ' }, { id: 'sleep', vi: 'Ngủ đủ giấc là khỏi mọi bệnh' }], answer: 'sea', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'clinic-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau, Kim vừa xong ca đêm. Điện thoại phòng khám để loa ngoài: Nell ở nhà thuốc Westbay đang hỏi một đơn thuốc.',
  third: 'nell',
  lines: [
    L('qm', 1, 'them', "Sorry, Nell's on the line. Hang on. Yes, Nell, I'm here.", 'Xin lỗi, Nell đang gọi. Chờ chút. Vâng, Nell, tôi nghe đây.'),
    L('qm', 2, 'them', 'I sat by the lake for two hours and you never turned up.', 'Em ngồi ở bờ hồ hai tiếng mà anh không hề tới.'),
    L('qm', 3, 'them', "On my one day off. I could've slept. I didn't.", 'Vào đúng ngày nghỉ duy nhất của em. Em đã có thể ngủ. Mà em không ngủ.'),
    L('qm', 4, 'third', 'Kim, this dose here. Is that one five or five oh?', 'Kim, liều này. Là một-năm hay năm-không?'),
    L('qm', 5, 'third', "It's your writing again. I'll hold while you look.", 'Lại là chữ của chị. Tôi giữ máy trong lúc chị xem.'),
    L('qm', 6, 'them', 'One, five. Fifteen. Sorry, Nell. Bye.', 'Một, năm. Mười lăm. Xin lỗi Nell. Chào nhé.'),
    L('qm', 7, 'them', "So? I've been up all night. Just tell me.", 'Sao? Em thức trắng cả đêm rồi. Anh cứ nói đi.'),
    L('qm', 8, 'you', "You waited two hours on your day off. I'm sorry. Let me make it up.", 'Em đợi hai tiếng vào ngày nghỉ. Anh xin lỗi. Để anh bù cho em.'),
    L('qm', 9, 'you', 'I thought you said the lane, not the lake.', 'Anh tưởng em nói con đường quê chứ không phải bờ hồ.'),
    L('qm', 10, 'you', "You're tired. Let's talk when you've slept.", 'Em mệt rồi. Đợi em ngủ dậy rồi mình nói.'),
    L('qm', 11, 'them', "Okay. That's what I needed. Now I can sleep.", 'Được. Em cần đúng câu đó. Giờ em ngủ được rồi.'),
    L('qm', 12, 'them', 'The lake. I said the lake. I even said it slowly.', 'Bờ hồ. Em nói bờ hồ. Em còn nói chậm nữa cơ.'),
    L('qm', 13, 'them', "Don't tell me I'm tired. I know I'm tired. That's not it.", 'Đừng bảo em mệt. Em biết em mệt. Không phải chuyện đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Kim nói với bạn', lines: [id('qm', 2), id('qm', 3)], key: id('qm', 2) },
        { label: 'Nell trên loa điện thoại', lines: [id('qm', 4), id('qm', 5)] },
      ],
      hit: 'missed-why',
    },
    { kind: 'say', lines: [id('qm', 6)] },
    {
      kind: 'intent',
      ask: [id('qm', 7)],
      options: [
        { label: 'Nhận là để Kim đợi vào ngày nghỉ, xin bù lại', say: id('qm', 8), reply: [id('qm', 11)], right: true },
        { label: 'Bảo là tưởng hẹn chỗ khác', say: id('qm', 9), reply: [id('qm', 12)], right: false },
        { label: 'Bảo Kim mệt, để sau hãy nói', say: id('qm', 10), reply: [id('qm', 13)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'clinic-cold-missed',
  title: 'Kim đang giận',
  scene: 'Hôm sau nữa. Kim buộc dây giày, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. Kettle's on.", 'Chào buổi sáng. Em đun nước rồi.'),
    L('cm', 2, 'them', "Don't forget your water today.", 'Hôm nay đừng quên uống nước.'),
    L('cm', 3, 'them', 'The ducks on the lake were good company, at least.', 'Ít ra mấy con vịt ở bờ hồ cũng ngồi với em.'),
    L('cm', 4, 'them', 'Right. Clinic. See you tonight.', 'Thôi. Em đi phòng khám. Tối gặp.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'clinic-apology-missed',
  title: 'Xin lỗi Kim',
  scene: 'Tối, phòng khám đã đóng cửa. Kim đang lau bàn khám.',
  lines: [
    L('am', 1, 'them', 'If this is sorry, I want the diagnosis. Sorry for what?', 'Nếu là xin lỗi thì em muốn nghe chẩn đoán. Xin lỗi vì cái gì?'),
    L('am', 2, 'them', 'For leaving me at the lake on my only day off.', 'Vì để em ngồi một mình ở bờ hồ vào ngày nghỉ duy nhất.'),
    L('am', 3, 'them', 'Okay. Prescription. One walk round that lake, this Sunday. With me.', 'Được. Đơn thuốc đây. Một vòng quanh hồ, Chủ nhật này. Đi với em.'),
    L('am', 4, 'them', "Close enough. I'm too tired to argue. Come here.", 'Gần đúng. Em mệt quá không cãi nổi. Lại đây.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'only day off', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'clinic-quarrel-gift',
  title: 'Kim có vẻ ghen',
  scene: 'Giờ nghỉ trưa ở phòng khám. Kim vừa nói với bạn vừa nghe Bridget ở bệnh viện Westbay gọi xuống qua loa ngoài.',
  third: 'bridget',
  lines: [
    L('qg', 1, 'them', 'Okay, so. Three people mentioned it this morning. In the waiting room.', 'Rồi. Sáng nay có ba người nhắc chuyện đó. Ngay trong phòng chờ.'),
    L('qg', 2, 'them', 'You gave somebody a present. A nice one. And I heard it from patients.', 'Anh tặng quà cho ai đó. Quà đẹp. Mà em lại nghe từ bệnh nhân.'),
    L('qg', 3, 'them', "I'm not jealous. I notice things. It's literally my job.", 'Em không ghen. Em để ý thôi. Nghề của em mà.'),
    L('qg', 4, 'third', "Kim, Saturday's course starts at nine now, not ten.", 'Kim, khóa học thứ Bảy giờ bắt đầu lúc chín giờ, không phải mười giờ.'),
    L('qg', 5, 'third', "And bring your own lunch. The canteen's closed for painting.", 'Mang cơm theo nhé. Căng tin đóng cửa để sơn lại.'),
    L('qg', 6, 'them', "Well? I'm listening.", 'Sao? Em đang nghe đây.'),
    L('qg', 7, 'you', 'It was only a thank-you. But you should have heard it from me.', 'Chỉ là quà cảm ơn thôi. Nhưng lẽ ra em phải được nghe từ anh.'),
    L('qg', 8, 'you', "You're a doctor. You can't be jealous of a present.", 'Em là bác sĩ mà. Sao lại đi ghen vì một món quà.'),
    L('qg', 9, 'you', 'Is this about the course on Saturday?', 'Có phải chuyện khóa học thứ Bảy không?'),
    L('qg', 10, 'them', 'Thank you. Next time I hear it from you, not the waiting room.', 'Cảm ơn anh. Lần sau em nghe từ anh, không phải từ phòng chờ.'),
    L('qg', 11, 'them', "Doctors are people too. That's a really unhelpful thing to say.", 'Bác sĩ cũng là người. Nói thế chẳng giúp được gì đâu.'),
    L('qg', 12, 'them', 'The course? No, that was Bridget. I mean the present.', 'Khóa học á? Không, đó là Bridget. Em nói chuyện món quà.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Kim nói với bạn', lines: [id('qg', 1), id('qg', 2), id('qg', 3)], key: id('qg', 2) },
        { label: 'Bridget trên loa điện thoại', lines: [id('qg', 4), id('qg', 5)] },
      ],
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 6)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 7), reply: [id('qg', 10)], right: true },
        { label: 'Bảo bác sĩ thì không nên ghen', say: id('qg', 8), reply: [id('qg', 11)], right: false },
        { label: 'Hỏi có phải chuyện khóa học thứ Bảy', say: id('qg', 9), reply: [id('qg', 12)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'clinic-cold-gift',
  title: 'Kim đang giận',
  scene: 'Hôm sau. Kim tưới luống hướng dương trước cửa phòng khám, không ngẩng lên.',
  lines: [
    L('cg', 1, 'them', 'Hi. The sunflowers need water.', 'Chào. Mấy cây hướng dương cần tưới.'),
    L('cg', 2, 'them', "I'm fine. Long morning, that's all.", 'Em ổn. Buổi sáng dài thôi.'),
    L('cg', 3, 'them', 'Patients bring me fruit baskets. Nobody else seems to.', 'Bệnh nhân thì mang giỏ trái cây cho em. Chẳng thấy ai khác mang.'),
    L('cg', 4, 'them', "Anyway. Lunch is in the fridge.", 'Thôi. Cơm trưa trong tủ lạnh.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'clinic-apology-gift',
  title: 'Xin lỗi Kim',
  scene: 'Tối, Kim ngồi viết hồ sơ bệnh án ở bàn bếp.',
  lines: [
    L('ag', 1, 'them', 'Go on. Sorry for what, exactly? Be specific.', 'Nói đi. Xin lỗi chính xác vì cái gì? Nói cụ thể vào.'),
    L('ag', 2, 'them', 'For letting me hear about it in my own waiting room.', 'Vì để em nghe chuyện đó ngay trong phòng chờ của em.'),
    L('ag', 3, 'them', 'Right. Prescription. Tell me first, every time. Starting now.', 'Được. Đơn thuốc đây. Lần nào cũng kể em trước. Bắt đầu từ bây giờ.'),
    L('ag', 4, 'them', "Near enough. I'll take it. Come here.", 'Cũng gần đúng. Em nhận. Lại đây.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'my own waiting room', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'clinic-quarrel-outing',
  title: 'Kim có vẻ ghen',
  scene: 'Tối, Kim về sau một ca dài. Điện thoại để loa ngoài: Rico gọi từ Westbay hỏi giờ đón thứ Bảy.',
  third: 'rico',
  lines: [
    L('qo', 1, 'them', 'Rico saw you at the station up in Westbay. Last Saturday.', 'Rico thấy anh ở ga trên Westbay. Thứ Bảy tuần trước.'),
    L('qo', 2, 'them', 'You went up with someone else. Not with me.', 'Anh lên đó với người khác. Không phải với em.'),
    L('qo', 3, 'them', "I've been asking you to come to the Lumen with me for weeks.", 'Mấy tuần nay em rủ anh lên rạp Lumen với em suốt.'),
    L('qo', 4, 'third', 'Doctor! Saturday, half nine at the station, same as always?', 'Bác sĩ! Thứ Bảy, chín rưỡi ở ga, như mọi khi chứ?'),
    L('qo', 5, 'third', "Bring the cards. I've got new questions about the knee.", 'Mang xấp thẻ theo. Tôi có câu hỏi mới về cái đầu gối.'),
    L('qo', 6, 'them', "So what was up there that I couldn't come to?", 'Vậy trên đó có gì mà em không đi cùng được?'),
    L('qo', 7, 'you', 'Come up with me this Saturday. After your course, the Lumen.', 'Thứ Bảy này đi với anh nhé. Học xong, mình tới rạp Lumen.'),
    L('qo', 8, 'you', "Is this about me skipping the six o'clock run?", 'Có phải chuyện anh bỏ buổi chạy sáu giờ không?'),
    L('qo', 9, 'you', 'Rico talks too much. It was nothing.', 'Rico nói nhiều quá. Có gì đâu.'),
    L('qo', 10, 'them', "Row six. And this time I'll stay awake. Maybe.", 'Hàng sáu nhé. Lần này em sẽ thức. Chắc vậy.'),
    L('qo', 11, 'them', "The run? No. I'm talking about Westbay.", 'Buổi chạy á? Không. Em đang nói chuyện Westbay.'),
    L('qo', 12, 'them', "Rico does talk too much. He doesn't make things up, though.", 'Rico nói nhiều thật. Nhưng anh ấy không bịa chuyện.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Kim nói với bạn', lines: [id('qo', 1), id('qo', 2), id('qo', 3)], key: id('qo', 2) },
        { label: 'Rico trên loa điện thoại', lines: [id('qo', 4), id('qo', 5)] },
      ],
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Rủ Kim thứ Bảy này cùng lên Westbay, tới rạp Lumen', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Hỏi có phải vì bỏ buổi chạy sáu giờ', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Đổ cho Rico nói nhiều', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'clinic-cold-outing',
  title: 'Kim đang giận',
  scene: 'Hôm sau. Kim xếp hồ sơ vào túi, sắp đi trực.',
  lines: [
    L('co', 1, 'them', "Morning. I'm on the late shift.", 'Chào. Em trực ca muộn.'),
    L('co', 2, 'them', "There's soup in the pot.", 'Trong nồi có súp.'),
    L('co', 3, 'them', "I'll just sit in row six on my own again, I suppose.", 'Chắc em lại ngồi hàng sáu một mình thôi.'),
    L('co', 4, 'them', "Don't wait up.", 'Đừng thức đợi em.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'clinic-apology-outing',
  title: 'Xin lỗi Kim',
  scene: 'Tối. Kim ngồi ở bậc cửa phòng khám, tay ôm cốc trà xanh.',
  lines: [
    L('ao', 1, 'them', "If you're sorry, tell me what for. Properly.", 'Nếu anh xin lỗi thì nói xem vì cái gì. Cho đàng hoàng.'),
    L('ao', 2, 'them', 'For going up to Westbay with someone else, and not with me.', 'Vì lên Westbay với người khác mà không phải với em.'),
    L('ao', 3, 'them', "Saturday, then. Half nine, Rico's taxi. You're coming.", 'Vậy thứ Bảy. Chín rưỡi, taxi của Rico. Anh đi cùng.'),
    L('ao', 4, 'them', "Mm. Close. It'll do.", 'Ừm. Gần đúng. Tạm được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'with someone else', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'clinic-quarrel-neglect',
  title: 'Kim có chuyện muốn nói',
  scene: 'Sáng. Kim vừa về sau ca đêm thứ tư liền, điện thoại phòng khám lại reo: Nell ở nhà thuốc.',
  third: 'nell',
  lines: [
    L('qn', 1, 'them', "Four nights in a row, and you haven't asked me once how I am.", 'Bốn đêm liền, mà anh chưa hỏi em lấy một lần là em thế nào.'),
    L('qn', 2, 'them', 'I ask everybody in this town how they feel. Every single day.', 'Ngày nào em cũng hỏi cả thị trấn này xem họ thấy trong người ra sao.'),
    L('qn', 3, 'third', "Sorry, Kim, it's me again. Is that two tablets or three?", 'Xin lỗi Kim, lại là tôi. Đây là hai viên hay ba viên?'),
    L('qn', 4, 'third', "Never mind, I've found the note. Go to bed, Kim.", 'Thôi khỏi, tôi thấy ghi chú rồi. Đi ngủ đi Kim.'),
    L('qn', 5, 'them', 'Am I just the doctor in this house too?', 'Ở nhà này em cũng chỉ là bác sĩ thôi à?'),
    L('qn', 6, 'you', "You're right. I haven't asked. How are you, really?", 'Em nói đúng. Anh chưa hỏi. Thật ra em thế nào?'),
    L('qn', 7, 'you', 'You chose the night shifts. You could say no.', 'Em tự nhận ca đêm mà. Em có thể từ chối.'),
    L('qn', 8, 'you', 'Did I miss your birthday?', 'Anh quên sinh nhật em à?'),
    L('qn', 9, 'them', 'Tired. Really tired. Thank you for asking. Make me some tea?', 'Mệt. Mệt lắm. Cảm ơn anh đã hỏi. Pha cho em ấm trà nhé?'),
    L('qn', 10, 'them', "I know I could. That's not what I asked for.", 'Em biết là em có thể. Em có đòi chuyện đó đâu.'),
    L('qn', 11, 'them', 'My birthday? No. I just want somebody to ask about me.', 'Sinh nhật á? Không. Em chỉ muốn có người hỏi han em.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Kim nói với bạn', lines: [id('qn', 1), id('qn', 2)], key: id('qn', 1) },
        { label: 'Nell trên loa điện thoại', lines: [id('qn', 3), id('qn', 4)] },
      ],
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là chưa hỏi han, hỏi Kim thật sự thế nào', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Bảo Kim tự nhận ca đêm', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Hỏi có phải mình quên sinh nhật', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'clinic-cold-neglect',
  title: 'Kim đang giận',
  scene: 'Hôm sau. Kim đọc lại sổ khám bệnh trong bếp, cốc trà nguội bên cạnh.',
  lines: [
    L('cn', 1, 'them', 'Hello.', 'Chào anh.'),
    L('cn', 2, 'them', 'Grace has a cough. Ben cut his finger again.', 'Bà Grace bị ho. Ben lại đứt tay.'),
    L('cn', 3, 'them', "Nobody asks about the doctor, but that's normal.", 'Chẳng ai hỏi thăm bác sĩ cả, nhưng chuyện đó bình thường.'),
    L('cn', 4, 'them', "I'm going to bed.", 'Em đi ngủ đây.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'clinic-apology-neglect',
  title: 'Xin lỗi Kim',
  scene: 'Tối, Kim vừa ngủ dậy, ngồi bó gối trên ghế sofa.',
  lines: [
    L('an', 1, 'them', "I've done a twelve-hour shift. Sorry for what, exactly?", 'Em vừa trực mười hai tiếng. Chính xác là xin lỗi vì cái gì?'),
    L('an', 2, 'them', 'For never asking how I am after a night shift.', 'Vì chẳng bao giờ hỏi em thế nào sau ca đêm.'),
    L('an', 3, 'them', 'Okay. Prescription. One question a day. How are you, Kim?', 'Được. Đơn thuốc đây. Mỗi ngày một câu hỏi. Em thế nào rồi, Kim?'),
    L('an', 4, 'them', 'Close enough. Ask me tomorrow. And the day after.', 'Gần đúng. Mai hỏi em nhé. Cả ngày kia nữa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'night shift', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Kim notices things, it is her job: a sweating hand, no words since the corner. The question is the sign she saw.
const quarrelHome: DramaScene = {
  id: 'clinic-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Kim vào nhà. Kim còn đeo túi đồ nghề trên vai, đứng sát cửa.',
  lines: [
    { ...L('qh', 1, 'them', "Your hand's sweating, and you haven't said a word since the corner.", 'Tay anh đổ mồ hôi, mà từ góc đường tới giờ anh không nói câu nào.'), mood: 'serious' },
    L('qh', 2, 'them', "And now we're at your house. I notice things. It's my job.", 'Rồi giờ mình ở nhà anh. Em hay để ý lắm. Nghề của em mà.'),
    { ...L('qh', 3, 'them', 'Put that together, and it looks like a trick.', 'Gom hết lại thì trông như anh đang gài em.'), mood: 'serious' },
    L('qh', 4, 'them', "I'm too tired for guessing. What is this?", 'Em mệt quá, không đoán nổi. Chuyện này là sao?'),
    L('qh', 5, 'you', "I was nervous, so I said nothing. I should've asked you.", 'Anh hồi hộp nên không nói gì. Lẽ ra anh phải hỏi em.'),
    L('qh', 6, 'you', 'You looked tired. I thought you could rest here.', 'Trông em mệt. Anh nghĩ em có thể nghỉ ở đây.'),
    L('qh', 7, 'you', "You're overthinking it. Take your coat off.", 'Em nghĩ nhiều quá. Cởi áo khoác ra đi.'),
    { ...L('qh', 8, 'them', 'Okay, that sounds honest. Water for both of us, and the door open.', 'Được, nghe thật lòng đấy. Rót nước cho cả hai, và để cửa mở.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', 'Then say that outside, while I can still say no.', 'Vậy thì nói ở ngoài kia, lúc em còn từ chối được.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', "No. The coat stays on, and I'm walking home.", 'Không. Áo em vẫn mặc, và em đi bộ về.'), mood: 'serious' },
    { ...L('qh', 11, 'them', 'Try again. Slowly. What went wrong?', 'Nói lại đi. Từ từ thôi. Sai ở chỗ nào?'), mood: 'serious' },
    L('qh', 12, 'you', "I didn't give you a choice. I'm sorry, Kim.", 'Anh đã không cho em lựa chọn. Anh xin lỗi, Kim.'),
    L('qh', 13, 'you', "Nothing went wrong. We're here, aren't we?", 'Có sai gì đâu. Mình tới nơi rồi còn gì?'),
    { ...L('qh', 14, 'them', "Right. That's the cause. Now you can make me some tea.", 'Đúng. Nguyên nhân là đó. Giờ thì pha trà cho em được rồi.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', 'Wrong answer. My patients listen better than that.', 'Sai rồi. Bệnh nhân của em còn biết nghe hơn.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 1), q: 'Kim đã nhận ra dấu hiệu gì ở bạn?', options: [{ id: 'cough', vi: 'Bạn ho và hơi sốt' }, { id: 'sweat', vi: 'Tay đổ mồ hôi, và bạn im lặng' }, { id: 'limp', vi: 'Bạn đi khập khiễng' }], answer: 'sweat', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Bảo trông Kim mệt, nghỉ ở đây được', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
        { label: 'Nhận là bạn hồi hộp nên im lặng, lẽ ra phải hỏi', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Bảo Kim nghĩ nhiều quá, cởi áo khoác ra', say: id('qh', 7), reply: [id('qh', 10)], right: false },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Nhận là bạn đã không cho Kim lựa chọn', say: id('qh', 12), reply: [id('qh', 14)], right: true },
        { label: 'Bảo có sai gì đâu, tới nơi rồi mà', say: id('qh', 13), reply: [id('qh', 15)], right: false },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'clinic-cold-home',
  title: 'Kim còn giận',
  scene: 'Hôm sau, Kim đứng ở cửa phòng khám, vừa ghi hồ sơ vừa nói.',
  lines: [
    { ...L('ch', 1, 'them', "Hi. Quick, I've got somebody waiting.", 'Chào anh. Nhanh nhé, có người đang đợi em.'), mood: 'serious' },
    L('ch', 2, 'them', 'Drink some water. You look pale.', 'Uống nước đi. Trông anh xanh lắm.'),
    L('ch', 3, 'them', "I ask before I touch anybody's arm. It only takes a second.", 'Trước khi chạm vào tay ai, em cũng hỏi. Có mất mấy giây đâu.'),
    L('ch', 4, 'them', 'Next patient, please. Bye.', 'Mời người tiếp theo. Chào anh.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'clinic-apology-home',
  title: 'Xin lỗi Kim',
  scene: 'Kim ngồi xuống bậc thềm phòng khám, tháo ống nghe ra khỏi cổ.',
  lines: [
    { ...L('ah', 1, 'them', 'Okay, five minutes. Tell me what you did.', 'Được, năm phút. Anh nói xem anh đã làm gì.'), mood: 'serious' },
    L('ah', 2, 'them', "You didn't give me a choice.", 'Anh không cho em lựa chọn nào cả.'),
    { ...L('ah', 3, 'them', 'Good. Prescription. One question before every front door.', 'Tốt. Đơn thuốc đây. Trước mỗi cánh cửa, hỏi một câu.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "Not the full answer, but you'll live. Ask me next time.", 'Chưa đủ ý, nhưng anh qua khỏi. Lần sau hỏi em nhé.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'give me a choice', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'clinic-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Kim đi vội qua cửa, tay cầm xấp hồ sơ.',
  lines: [
    L('c1', 1, 'them', "Hi. Can't stop, there's a full waiting room.", 'Chào. Em không dừng được, phòng chờ kín người.'),
    L('c1', 2, 'them', "Tonight, maybe. If I'm still awake.", 'Có lẽ tối nay. Nếu em còn thức.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Kim không dừng lại nói chuyện được?', options: [{ id: 'room', vi: 'Phòng chờ đang kín người' }, { id: 'phone', vi: 'Điện thoại đang reo' }, { id: 'bus', vi: 'Sắp lỡ chuyến xe số chín' }], answer: 'room', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'clinic-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Kim ngồi ở bàn, không ngẩng lên khỏi tờ giấy.',
  lines: [
    L('c2', 1, 'them', "Oh, hi. I've got a pile of notes to write up.", 'Ồ, chào anh. Em còn cả chồng hồ sơ phải viết.'),
    L('c2', 2, 'them', "Don't wait for me for dinner.", 'Đừng đợi em ăn tối.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Kim đang phải làm gì?', options: [{ id: 'notes', vi: 'Viết một chồng hồ sơ' }, { id: 'calls', vi: 'Gọi lại cho một loạt bệnh nhân' }, { id: 'boxes', vi: 'Xếp một chồng hộp thuốc' }], answer: 'notes', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'clinic-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Kim đang lật cuốn lịch trực treo sau cửa phòng khám.',
  lines: [
    L('bt', 1, 'them', 'Grace asked when my birthday is. She wants to bake.', 'Bà Grace hỏi sinh nhật em là khi nào. Bà muốn nướng bánh.'),
    L('bt', 2, 'them', "It's the thirtieth of September. Three, zero. Sorry, work habit.", 'Là ngày ba mươi tháng Chín. Ba, không. Xin lỗi, thói quen nghề.'),
    L('bt', 3, 'them', 'Lemon cake, if anyone asks. And no singing in the clinic.', 'Ai hỏi thì cứ bánh chanh nhé. Và không hát hò trong phòng khám.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Kim',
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
  id: 'clinic-birthday-day',
  title: 'Sinh nhật Kim',
  scene: 'Ngày ba mươi tháng Chín. Bạn mang quà tới phòng khám đúng giờ nghỉ trưa.',
  lines: [
    L('bd', 1, 'them', "You remembered! I didn't even remember until lunch.", 'Anh nhớ! Em còn chẳng nhớ ra cho tới giờ trưa.'),
    L('bd', 2, 'them', "Lemon cake and sunflowers. Somebody's been listening.", 'Bánh chanh với hoa hướng dương. Có người chịu lắng nghe ghê.'),
    L('bd', 3, 'them', 'Best present ever. Even better than a fruit basket.', 'Món quà tuyệt nhất. Còn hơn cả giỏ trái cây.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Bạn mang gì tới cho Kim?', options: [{ id: 'lemon', vi: 'Bánh chanh và hoa hướng dương' }, { id: 'melon', vi: 'Bánh dưa và hoa hướng dương' }, { id: 'basket', vi: 'Một giỏ trái cây' }], answer: 'lemon', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'clinic-separation',
  title: 'Kim muốn nói chuyện nghiêm túc',
  scene: 'Tối, Kim ngồi đối diện bạn, áo blouse còn vắt trên ghế.',
  lines: [
    L('sp', 1, 'them', "I can't keep doing this. Work all night, then this all day.", 'Em không thể cứ thế này mãi. Làm cả đêm, rồi cả ngày lại thế này.'),
    L('sp', 2, 'them', "I'm going to sleep in the little room behind the clinic for a while.", 'Em sẽ ngủ ở căn phòng nhỏ sau phòng khám một thời gian.'),
    L('sp', 3, 'them', "My first year, I almost walked away from everything. I won't do that again.", 'Năm đầu, em suýt bỏ hết mọi thứ. Em sẽ không như thế nữa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Kim sẽ ở đâu?', options: [{ id: 'room', vi: 'Căn phòng nhỏ sau phòng khám' }, { id: 'grace', vi: 'Nhà bà Grace' }, { id: 'city', vi: 'Một phòng gần bệnh viện Westbay' }], answer: 'room', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'clinic-mediation',
  title: 'Bác sĩ Osei ở đầu dây',
  scene: 'Tối ở phòng khám. Điện thoại để loa ngoài giữa bàn: bác sĩ Osei gọi từ Westbay, Kim ngồi phía bên kia.',
  third: 'osei',
  lines: [
    L('md', 1, 'third', 'Right. First, both of you, go and make some toast.', 'Được rồi. Trước hết, cả hai người đi nướng bánh mì đi.'),
    L('md', 2, 'third', "It worked at three in the morning once. Didn't it, Kim?", 'Có lần ba giờ sáng nó hiệu nghiệm rồi. Phải không Kim?'),
    L('md', 3, 'third', 'She looks after everyone. Somebody has to look after her.', 'Cô ấy chăm sóc mọi người. Phải có ai đó chăm sóc cô ấy.'),
    L('md', 4, 'them', 'I just want to come home and not be the doctor.', 'Em chỉ muốn về nhà mà không phải làm bác sĩ.'),
    L('md', 5, 'them', 'Somebody to make the tea, for once. Is that too much?', 'Có người pha trà cho em, một lần thôi. Vậy có nhiều quá không?'),
    L('md', 6, 'third', "There. Now we're getting somewhere. Butter on that toast?", 'Đấy. Giờ mới ra chuyện. Bánh mì có phết bơ không?'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Bác sĩ Osei', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Kim', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Kim cần điều gì?', options: [{ id: 'home', vi: 'Về nhà mà không phải làm bác sĩ' }, { id: 'help', vi: 'Có người phụ việc ở phòng khám' }, { id: 'teach', vi: 'Lên Westbay dạy học' }], answer: 'home', hit: 'mediation-need' },
    { kind: 'question', about: id('md', 3), q: 'Bác sĩ Osei nói gì về Kim?', options: [{ id: 'care', vi: 'Phải có người chăm sóc lại cô ấy' }, { id: 'rest', vi: 'Cô ấy nên nghỉ việc một thời gian' }, { id: 'class', vi: 'Cô ấy là học trò giỏi nhất của ông' }], answer: 'care', hit: 'mediation-osei' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `clinic-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Kim vẫn mở phòng khám như thường.',
  ['I still made two cups of tea this morning. Old habit.', 'Sáng nay em vẫn pha hai cốc trà. Thói quen cũ.'],
  ['So what do we do now?', 'Vậy giờ mình làm gì?'],
  ["Let's tear up the papers. I want us to try again.", 'Mình xé giấy tờ đi. Anh muốn mình thử lại.'],
  ['Maybe this is better for both of us.', 'Có lẽ thế này tốt hơn cho cả hai.'],
  ['Okay. Slowly, like a sprained ankle. A few weeks of care.', 'Được. Từ từ thôi, như cổ chân bong gân. Vài tuần chăm sóc.'],
  ["Maybe. I hope you're right about that.", 'Có lẽ. Mong là anh đúng.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Kim ngồi ở bậc cửa phòng khám, cạnh luống hướng dương.',
  ["Doctor Osei rang again. He asked if I'm eating.", 'Bác sĩ Osei lại gọi. Ông ấy hỏi em có chịu ăn uống không.'],
  ['What should I tell him?', 'Em nên nói gì với ông ấy?'],
  ["Tell him I'm making you toast tonight. And tomorrow.", 'Bảo ông ấy là tối nay anh nướng bánh mì cho em. Cả mai nữa.'],
  ["Tell him the truth. It's over.", 'Cứ nói thật với ông ấy. Hết rồi.'],
  ["He'll laugh. Then he'll say he told me so.", 'Ông ấy sẽ cười. Rồi bảo đã nói rồi mà.'],
  ["I will. If that's really what you want.", 'Em sẽ nói. Nếu đó thật sự là điều anh muốn.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Kim đang khóa cửa phòng khám.',
  ['Tomorrow the papers are final. I keep checking the clock.', 'Mai giấy tờ có hiệu lực. Em cứ nhìn đồng hồ mãi.'],
  ['Is there anything you want to say before then?', 'Trước lúc đó anh có muốn nói gì không?'],
  ["Don't let it end. Please. Come home.", 'Đừng để nó kết thúc. Làm ơn. Về nhà đi em.'],
  ['Let it happen. We both tried.', 'Cứ để nó xảy ra. Mình đều cố rồi.'],
  ["I was hoping you'd say that. I'll get my things.", 'Em đã mong anh nói vậy. Để em đi lấy đồ.'],
  ['We did. Look after yourself. Drink your water.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe. Nhớ uống nước.'],
);

const parting: DramaScene = {
  id: 'clinic-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Kim ngồi lần cuối bên luống hướng dương trước phòng khám.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, I'm still your doctor. That doesn't change.", 'Dù thế nào, em vẫn là bác sĩ của anh. Chuyện đó không đổi.'),
    L('pt', 2, 'them', "Come in when you're ill. Front of the line, just once.", 'Ốm thì cứ tới. Được lên đầu hàng, một lần thôi.'),
    L('pt', 3, 'you', 'Thank you, Kim. For looking after me.', 'Cảm ơn em, Kim. Vì đã chăm sóc anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Kim hứa điều gì?', options: [{ id: 'line', vi: 'Một lần được khám trước, không phải xếp hàng' }, { id: 'free', vi: 'Thuốc miễn phí khi ốm' }, { id: 'run', vi: 'Vẫn chạy bộ cùng lúc sáu giờ' }], answer: 'line', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

// "Nói chuyện lại": she brings up the second date (data/romance/clinic.ts clinic-date-2: she fell asleep on his
// shoulder fifteen minutes into the film) without naming it.
const reconcile: DramaScene = {
  id: 'clinic-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối mưa. Bạn ghé phòng khám, Kim đang tắt đèn.',
  lines: [
    L('rc', 1, 'them', "We're closed. Oh, it's you. Come in out of the rain.", 'Hết giờ rồi. Ồ, anh à. Vào đi kẻo mưa.'),
    L('rc', 2, 'them', 'I went to see a film on my own last week.', 'Tuần trước em đi xem phim một mình.'),
    L('rc', 3, 'them', 'Fell asleep at minute fifteen. No shoulder to lean on, though.', 'Ngủ gật ở phút thứ mười lăm. Có điều chẳng có bờ vai nào để tựa.'),
    L('rc', 4, 'them', 'I miss that more than I thought I would.', 'Em nhớ cảm giác đó hơn em tưởng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3), id('rc', 4)] },
    { kind: 'question', about: id('rc', 3), q: 'Kim đang nhắc lại chuyện gì?', options: [{ id: 'shoulder', vi: 'Lần cô ngủ gục trên vai bạn ở rạp phim' }, { id: 'cake', vi: 'Lần hai người cùng nướng bánh chanh' }, { id: 'wheel', vi: 'Buổi hẹn trên vòng đu quay ở Westbay' }], answer: 'shoulder', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'clinic',
  mediator: 'osei',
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
      you: [L('ex', 1, 'them', 'Oh. Hi. Here for a check-up?', 'Ồ. Chào. Đến khám à?'), L('ex', 2, 'them', "You look well. That's good. Really.", 'Trông anh khỏe. Vậy là tốt. Thật đấy.')],
      them: [L('ex', 3, 'them', 'Hi. Are you sleeping okay these days?', 'Chào. Dạo này anh ngủ ổn chứ?'), L('ex', 4, 'them', "I'm doing better. Fewer night shifts now.", 'Em đỡ hơn rồi. Giờ ít ca đêm hơn.')],
      kind: [L('ex', 5, 'them', 'There you are! Drinking your water?', 'Anh đây rồi! Có uống đủ nước không đấy?'), L('ex', 6, 'them', 'Front of the line is still yours, you know.', 'Chỗ đầu hàng vẫn là của anh đấy.')],
    },
    reconcile,
  },
};
