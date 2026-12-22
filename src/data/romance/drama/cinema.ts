// Zoe's married life when it goes wrong and right (docs/marriage-plan.md §5, §8). Zoe runs the cinema and makes short
// films on her phone; she says what she feels in the language of film, by image and comparison, never straight ("I know
// how Max felt now"). So her checks are questions about what she MEANT behind the picture, and "Đó!" on the line where
// the meaning shows. Her jealousy is one kind: she left Max for the learner and knows what it is to be the one left, so
// whatever sets her off, the fear underneath is being left; her anger is a director's (she narrates the scene: a long
// take nobody walked into, an extra in her own house); her forgiveness is "Take two". Max is only talked about, never
// heard (docs/marriage-plan.md §5 "Tiền lệ Zoe – Max").
//
// Iris, who programmes the Lumen in Westbay and gave Zoe her honest notes (docs/city.md §2 "Iris", the long story
// `film`), is the one who sits the two down during a separation: she talks to them as she talked about Zoe's film.
//
// Her lines: her own Gemini voice (one clip each, connected); the learner's: a browser voice of their sex, no clip
// (docs/marriage-plan.md §9); Iris's: the browser voice (a Westbay person, no clip).

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `dr-cinema-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `dr-cinema-${scene}-${n}`;

// ───────────────────────── meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'cinema-promise-1',
  title: 'Một cảnh quay cho ngày mai',
  scene: 'Chiều vắng khách. Zoe ngồi ở quầy vé, xem lại mấy đoạn phim trên điện thoại.',
  lines: [
    L('p1', 1, 'them', "I need one more shot for the new film, and you're in it.", 'Em cần thêm một cảnh cho phim mới, và anh có mặt trong đó.'),
    L('p1', 2, 'them', 'Tomorrow at sunset, meet me at the lighthouse. The light is perfect there.', 'Mai lúc hoàng hôn, mình gặp nhau ở ngọn hải đăng nhé. Ánh sáng ở đó đẹp nhất.'),
    L('p1', 3, 'them', 'Not the harbour. The lighthouse, out on the cape.', 'Không phải bến cảng. Ngọn hải đăng, ngoài mũi đất ấy.'),
    L('p1', 4, 'them', 'Bring the little lamp. You promised to hold the lights, remember?', 'Mang theo cái đèn nhỏ nhé. Anh đã hứa sẽ cầm đèn cho em mà, nhớ không?'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Zoe ở đâu',
          line: id('p1', 2),
          answer: 'lighthouse',
          options: [
            { value: 'lighthouse', label: 'Ngọn hải đăng' },
            { value: 'harbour', label: 'Bến cảng' },
            { value: 'pier', label: 'Cầu câu' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'cinema-promise-2',
  title: 'Hẹn ngắm hoàng hôn',
  scene: 'Tối, rạp vừa hết suất. Zoe dán lịch chiếu tuần sau lên cửa kính.',
  lines: [
    L('p2', 1, 'them', "Friday's film is a love story. Old, black and white, very slow.", 'Phim thứ Sáu là chuyện tình. Phim cũ, đen trắng, chậm lắm.'),
    L('p2', 2, 'them', 'So tomorrow at seven, meet me at the bench by the big lake.', 'Vậy mai lúc bảy giờ, mình gặp nhau ở cái ghế cạnh hồ lớn nhé.'),
    L('p2', 3, 'them', 'The big lake, not the little pond up on the hill.', 'Hồ lớn ấy, không phải cái ao nhỏ trên đồi đâu.'),
    L('p2', 4, 'them', 'I want to watch the light go, like the last scene of a film.', 'Em muốn ngắm ánh sáng tắt dần, như cảnh cuối của một bộ phim.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Zoe ở đâu',
          line: id('p2', 2),
          answer: 'lake',
          options: [
            { value: 'lake', label: 'Cái ghế cạnh hồ lớn' },
            { value: 'pond', label: 'Cái ao nhỏ trên đồi' },
            { value: 'park', label: 'Cái ghế trong công viên' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'cinema-kept-1',
  title: 'Đúng hẹn',
  scene: 'Bạn tới ngọn hải đăng đúng giờ. Zoe đã dựng điện thoại lên chân máy.',
  lines: [
    L('k1', 1, 'them', 'You came. And you brought the lamp. My favorite crew.', 'Anh tới rồi. Lại còn mang đèn nữa. Đoàn làm phim em thích nhất.'),
    L('k1', 2, 'them', 'Stand there. No, a bit left. Perfect, the sun is right behind you.', 'Đứng đó. Không, sang trái chút. Hoàn hảo, mặt trời ở ngay sau lưng anh.'),
    L('k1', 3, 'them', 'Every film I make now has you somewhere in the frame.', 'Giờ phim nào em làm cũng có anh ở đâu đó trong khung hình.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Zoe muốn mặt trời ở đâu?', options: [{ id: 'behind', vi: 'Ngay sau lưng anh' }, { id: 'beside', vi: 'Ngay bên cạnh anh' }, { id: 'front', vi: 'Ngay trước mặt anh' }], answer: 'behind', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'cinema-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Bạn tới cái ghế cạnh hồ lớn. Zoe ngồi sẵn, mặt trời đang xuống.',
  lines: [
    L('k2', 1, 'them', "There you are. I brought chocolate. Don't tell the manager.", 'Anh đây rồi. Em mang sô-cô-la này. Đừng mách quản lý nhé.'),
    L('k2', 2, 'them', 'When I was little, I watched sunsets alone and called them films.', 'Hồi nhỏ, em ngắm hoàng hôn một mình rồi gọi đó là phim.'),
    L('k2', 3, 'them', 'This one has two people in it. Much better.', 'Lần này có hai người trong đó. Hay hơn nhiều.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Hồi nhỏ Zoe làm gì?', options: [{ id: 'alone', vi: 'Ngắm hoàng hôn một mình' }, { id: 'friends', vi: 'Ngắm hoàng hôn với bạn bè' }, { id: 'filmed', vi: 'Quay hoàng hôn bằng điện thoại' }], answer: 'alone', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'cinema-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Sáng hôm sau ở quầy vé. Zoe xếp vé thành từng xấp, nói mà không ngẩng lên.',
  lines: [
    L('qm', 1, 'them', 'Do you know what a long take is? One shot, no cuts.', 'Anh biết cảnh quay dài là gì không? Một cảnh, không cắt.'),
    L('qm', 2, 'them', 'I did one yesterday. Me, standing in the wind, for an hour.', 'Hôm qua em làm một cảnh như thế. Em, đứng trong gió, cả tiếng đồng hồ.'),
    L('qm', 3, 'them', 'Nobody walked into the frame. Not once.', 'Chẳng ai bước vào khung hình. Không một lần nào.'),
    L('qm', 4, 'them', 'So? Is this the part where you say your line?', 'Sao? Giờ tới đoạn anh nói lời thoại của anh rồi đấy?'),
    L('qm', 5, 'you', "You waited and I never came. I'm sorry. Can we try again?", 'Em đợi mà anh không tới. Anh xin lỗi. Mình hẹn lại được không?'),
    L('qm', 6, 'you', 'Wait, you were filming? I thought it was just a walk.', 'Khoan, em đang quay phim à? Anh tưởng chỉ là đi dạo.'),
    L('qm', 7, 'you', "It's only one evening. Why make a whole film out of it?", 'Chỉ là một buổi tối thôi. Sao phải làm thành cả bộ phim vậy?'),
    L('qm', 8, 'them', 'Okay. Take two, then. Tomorrow.', 'Được. Vậy mình quay lại lần hai. Mai nhé.'),
    L('qm', 9, 'them', "I wasn't filming. I was waiting. For you.", 'Em đâu có quay phim. Em đang đợi. Đợi anh.'),
    L('qm', 10, 'them', "To you it's one evening. To me it's the whole film.", 'Với anh là một buổi tối. Với em là cả bộ phim.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3)] },
    {
      kind: 'question',
      about: id('qm', 2),
      q: 'Zoe thật ra đang nói gì?',
      options: [
        { id: 'waited', vi: 'Zoe đã đứng đợi anh cả tiếng ở chỗ hẹn' },
        { id: 'filmed', vi: 'Zoe đã quay xong một cảnh dài một mình' },
        { id: 'cold', vi: 'Zoe bị lạnh vì quay phim ngoài gió' },
      ],
      answer: 'waited',
      hit: 'missed-why',
    },
    {
      kind: 'intent',
      ask: [id('qm', 4)],
      options: [
        { label: 'Nhận là mình đã để Zoe đợi, xin hẹn lại', say: id('qm', 5), reply: [id('qm', 8)], right: true },
        { label: 'Hỏi có phải Zoe đang quay phim', say: id('qm', 6), reply: [id('qm', 9)], right: false },
        { label: 'Bảo chỉ là một buổi tối thôi mà', say: id('qm', 7), reply: [id('qm', 10)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'cinema-cold-missed',
  title: 'Zoe đang giận',
  scene: 'Hôm sau nữa. Zoe vẫn ở quầy vé, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. There's coffee in the office.", 'Chào buổi sáng. Có cà phê trong phòng làm việc.'),
    L('cm', 2, 'them', "We're showing the old western tonight.", 'Tối nay rạp chiếu phim cao bồi cũ.'),
    L('cm', 3, 'them', 'The one where she waits at the station, and the train never comes.', 'Cái phim mà cô ấy đợi ở ga, còn tàu thì không bao giờ tới.'),
    L('cm', 4, 'them', 'Anyway. I have tickets to count.', 'Thôi. Em còn phải đếm vé.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'cinema-apology-missed',
  title: 'Xin lỗi Zoe',
  scene: 'Rạp đã đóng cửa. Zoe đang quét bỏng ngô giữa hai hàng ghế.',
  lines: [
    L('am', 1, 'them', "If this is an apology, tell me what it's for.", 'Nếu đây là lời xin lỗi thì nói xem là vì cái gì.'),
    L('am', 2, 'them', 'For leaving me standing in the wind for an hour.', 'Vì để em đứng trong gió cả tiếng đồng hồ.'),
    L('am', 3, 'them', 'Okay. Cut. We start again from the top.', 'Được. Cắt. Mình làm lại từ đầu.'),
    L('am', 4, 'them', "Close enough. It's a rough cut, but I'll take it.", 'Cũng gần đúng. Mới là bản dựng thô, nhưng em nhận.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'standing in the wind', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'cinema-quarrel-gift',
  title: 'Zoe có vẻ ghen',
  scene: 'Tối, suất cuối vừa tan. Zoe quét bỏng ngô ở sảnh, không nhìn bạn.',
  lines: [
    L('qg', 1, 'them', 'Funny thing about a cinema. Everyone talks in the queue.', 'Rạp phim có cái hay. Ai cũng nói chuyện lúc xếp hàng.'),
    L('qg', 2, 'them', 'Tonight the queue was talking about a present you gave someone.', 'Tối nay cả hàng người bàn về món quà anh tặng ai đó.'),
    L('qg', 3, 'them', "I know how Max felt now. I didn't, back then.", 'Giờ em hiểu Max đã thấy thế nào rồi. Hồi đó em không hiểu.'),
    L('qg', 4, 'them', 'Well? Do I get a scene, or just the credits?', 'Sao? Em có được một cảnh không, hay chỉ có dòng chữ cuối phim?'),
    L('qg', 5, 'you', 'It was only a thank-you. You should have heard it from me.', 'Chỉ là món quà cảm ơn thôi. Lẽ ra em phải được nghe từ anh.'),
    L('qg', 6, 'you', 'Who told you? People in this town talk too much.', 'Ai kể với em vậy? Người ở thị trấn này nhiều chuyện quá.'),
    L('qg', 7, 'you', 'Is this about Max again?', 'Lại là chuyện Max à?'),
    L('qg', 8, 'them', 'Okay. Next time, I hear it first. From you.', 'Được. Lần sau, em phải được nghe trước. Từ chính anh.'),
    L('qg', 9, 'them', "It doesn't matter who. I heard it from strangers.", 'Ai kể đâu có quan trọng. Em nghe từ người lạ.'),
    L('qg', 10, 'them', "It's not about Max. It's about being the one left.", 'Không phải chuyện Max. Là chuyện thành người bị bỏ lại.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3)] },
    {
      kind: 'question',
      about: id('qg', 3),
      q: 'Zoe thật ra muốn nói gì?',
      options: [
        { id: 'left', vi: 'Zoe sợ bị bỏ lại, như Max từng bị' },
        { id: 'maxgift', vi: 'Max cũng từng tặng quà cho Zoe' },
        { id: 'askmax', vi: 'Zoe vừa nói chuyện với Max tối nay' },
      ],
      answer: 'left',
      hit: 'gift-why',
    },
    {
      kind: 'intent',
      ask: [id('qg', 4)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra phải kể trước', say: id('qg', 5), reply: [id('qg', 8)], right: true },
        { label: 'Hỏi ai đã kể chuyện đó', say: id('qg', 6), reply: [id('qg', 9)], right: false },
        { label: 'Hỏi có phải lại chuyện Max', say: id('qg', 7), reply: [id('qg', 10)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'cinema-cold-gift',
  title: 'Zoe đang giận',
  scene: 'Hôm sau. Zoe đang dán áp phích mới lên tường sảnh.',
  lines: [
    L('cg', 1, 'them', 'Hi. The new posters came.', 'Chào. Áp phích mới về rồi.'),
    L('cg', 2, 'them', "Tom made them himself. He's very proud.", 'Tom tự làm đấy. Anh ấy tự hào lắm.'),
    L('cg', 3, 'them', 'In the films, nobody ever buys the girl at the ticket desk anything.', 'Trong phim, chẳng ai mua gì tặng cô gái ở quầy vé cả.'),
    L('cg', 4, 'them', "Anyway. The seven o'clock is starting.", 'Thôi. Suất bảy giờ sắp chiếu rồi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'cinema-apology-gift',
  title: 'Xin lỗi Zoe',
  scene: 'Tối, Zoe ngồi một mình ở hàng ghế cuối của rạp trống.',
  lines: [
    L('ag', 1, 'them', 'Sorry for what? Say it like you mean it.', 'Xin lỗi vì cái gì? Nói như anh thật lòng ấy.'),
    L('ag', 2, 'them', 'For letting me hear it from the ticket queue first.', 'Vì để em nghe chuyện đó từ hàng người xếp vé trước.'),
    L('ag', 3, 'them', 'Okay. Take two. Come and sit in the back row.', 'Được. Quay lại lần hai. Lại ngồi hàng ghế cuối với em đi.'),
    L('ag', 4, 'them', "Something like that. It'll do for a first cut.", 'Đại loại thế. Bản dựng đầu thì vậy là được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'the ticket queue', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'cinema-quarrel-outing',
  title: 'Zoe có vẻ ghen',
  scene: 'Trưa, rạp chưa mở cửa. Zoe ngồi trên bậc thềm, tay cầm tờ chương trình của rạp Lumen.',
  lines: [
    L('qo', 1, 'them', 'Sam told me who sat next to you on the number nine.', 'Sam kể em nghe ai ngồi cạnh anh trên xe số chín.'),
    L('qo', 2, 'them', "Westbay. With someone else. I've been saving the Lumen for us.", 'Westbay. Với người khác. Em đã để dành rạp Lumen cho hai đứa mình.'),
    L('qo', 3, 'them', "You don't take someone else to the premiere. You just don't.", 'Người ta không dẫn người khác đi buổi ra mắt. Không ai làm thế.'),
    L('qo', 4, 'them', 'So who was the lead in that one?', 'Vậy trong phim đó ai đóng vai chính?'),
    L('qo', 5, 'you', "Let's go up together. The Lumen, this Friday. Just us.", 'Mình lên đó với nhau đi. Rạp Lumen, thứ Sáu này. Chỉ hai đứa mình.'),
    L('qo', 6, 'you', "What lead? I didn't see a film up there.", 'Vai chính gì? Anh có xem phim nào trên đó đâu.'),
    L('qo', 7, 'you', 'Why does it matter who? It was one bus ride.', 'Ai thì có sao đâu? Chỉ một chuyến xe thôi mà.'),
    L('qo', 8, 'them', "Friday, nine o'clock. I'll save us two seats.", 'Thứ Sáu, chín giờ. Em giữ hai chỗ cho mình.'),
    L('qo', 9, 'them', "I don't mean a film. I mean who sat next to you.", 'Em không nói chuyện phim. Em nói ai ngồi cạnh anh.'),
    L('qo', 10, 'them', "It matters to the one who wasn't on it.", 'Có sao đấy, với người không được ngồi trên xe.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3)] },
    {
      kind: 'question',
      about: id('qo', 2),
      q: 'Zoe giận vì chuyện gì?',
      options: [
        { id: 'city', vi: 'Anh lên Westbay với người khác, không phải với Zoe' },
        { id: 'lumen', vi: 'Anh đi xem phim ở rạp Lumen mà không rủ Zoe' },
        { id: 'sam', vi: 'Sam ngồi cạnh anh trên xe số chín' },
      ],
      answer: 'city',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 4)],
      options: [
        { label: 'Rủ Zoe thứ Sáu này cùng lên rạp Lumen', say: id('qo', 5), reply: [id('qo', 8)], right: true },
        { label: 'Bảo trên đó có xem phim nào đâu', say: id('qo', 6), reply: [id('qo', 9)], right: false },
        { label: 'Bảo chỉ một chuyến xe thôi mà', say: id('qo', 7), reply: [id('qo', 10)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'cinema-cold-outing',
  title: 'Zoe đang giận',
  scene: 'Hôm sau. Zoe đang dán tờ chương trình mới lên cửa kính.',
  lines: [
    L('co', 1, 'them', 'The Lumen sent its new programme.', 'Rạp Lumen gửi chương trình mới tới.'),
    L('co', 2, 'them', 'Friday is short films again.', 'Thứ Sáu lại chiếu phim ngắn.'),
    L('co', 3, 'them', "I'll probably watch them on my own. I'm good at that.", 'Chắc em xem một mình thôi. Em giỏi khoản đó mà.'),
    L('co', 4, 'them', 'Can you pass me the tape? This keeps falling.', 'Anh đưa em cuộn băng dính được không? Cái này cứ rơi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'cinema-apology-outing',
  title: 'Xin lỗi Zoe',
  scene: 'Tối. Zoe ngồi trong phòng máy chiếu, cuộn lại một cuộn phim cũ.',
  lines: [
    L('ao', 1, 'them', 'Go on. What are you sorry for?', 'Nói đi. Anh xin lỗi vì cái gì?'),
    L('ao', 2, 'them', 'For taking someone else on the bus and leaving me the empty seat.', 'Vì dẫn người khác lên xe buýt mà để lại cho em cái ghế trống.'),
    L('ao', 3, 'them', 'Okay. Take two. Friday, the Lumen, you and me.', 'Được. Quay lại lần hai. Thứ Sáu, rạp Lumen, anh với em.'),
    L('ao', 4, 'them', "Mm. Close enough. Buy the popcorn and we're even.", 'Ừm. Gần đúng. Anh mua bỏng ngô là mình huề.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'the empty seat', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'cinema-quarrel-neglect',
  title: 'Zoe có chuyện muốn nói',
  scene: 'Tối, ở nhà. Zoe ôm gối trên sofa, cái máy tính dựng phim tắt từ lâu.',
  lines: [
    L('qn', 1, 'them', 'Lately I feel like an extra in my own house.', 'Dạo này em thấy mình như diễn viên quần chúng trong chính nhà mình.'),
    L('qn', 2, 'them', 'You know extras? Always in the back. Nobody looks at them.', 'Anh biết diễn viên quần chúng không? Lúc nào cũng ở phía sau. Chẳng ai nhìn tới.'),
    L('qn', 3, 'them', "Three days, and you haven't asked about the new film once.", 'Ba ngày rồi, anh chưa hỏi về phim mới của em lấy một lần.'),
    L('qn', 4, 'them', 'So? Am I the lead, or just the girl in the back?', 'Sao? Em là vai chính, hay chỉ là cô gái đứng phía sau?'),
    L('qn', 5, 'you', "You're the lead. I've been far away lately, and that's not fair.", 'Em là vai chính. Dạo này anh cứ để đầu óc đâu đâu, vậy là không công bằng với em.'),
    L('qn', 6, 'you', "I've been busy. You were editing all week anyway.", 'Anh bận. Mà cả tuần em cũng mải dựng phim còn gì.'),
    L('qn', 7, 'you', 'Do you want a part in a real film?', 'Em muốn đóng vai trong một bộ phim thật à?'),
    L('qn', 8, 'them', "Then ask me about the film tonight. I'll show you the new cut.", 'Vậy tối nay hỏi em về phim đi. Em cho anh xem bản dựng mới.'),
    L('qn', 9, 'them', "Busy. That's what the lead always says in act two.", 'Bận. Vai chính ở hồi hai lúc nào cũng nói thế.'),
    L('qn', 10, 'them', "I don't want a part. I want you to look at me.", 'Em đâu cần vai diễn. Em muốn anh nhìn em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3)] },
    {
      kind: 'question',
      about: id('qn', 1),
      q: 'Zoe thật ra thấy thế nào?',
      options: [
        { id: 'ignored', vi: 'Bị anh bỏ quên mấy ngày nay' },
        { id: 'role', vi: 'Muốn được đóng một vai trong phim' },
        { id: 'tired', vi: 'Mệt vì phải đi đóng phim' },
      ],
      answer: 'ignored',
      hit: 'neglect-why',
    },
    {
      kind: 'intent',
      ask: [id('qn', 4)],
      options: [
        { label: 'Nhận là dạo này lơ đãng, không công bằng với Zoe', say: id('qn', 5), reply: [id('qn', 8)], right: true },
        { label: 'Bảo ai cũng bận, Zoe cũng mải dựng phim', say: id('qn', 6), reply: [id('qn', 9)], right: false },
        { label: 'Hỏi Zoe có muốn đóng phim thật không', say: id('qn', 7), reply: [id('qn', 10)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'cinema-cold-neglect',
  title: 'Zoe đang giận',
  scene: 'Hôm sau. Zoe đứng trong phòng máy chiếu, gõ gõ vào cái máy.',
  lines: [
    L('cn', 1, 'them', 'Oh. Hi.', 'Ồ. Chào.'),
    L('cn', 2, 'them', "The projector's making that noise again.", 'Máy chiếu lại kêu cái tiếng đó.'),
    L('cn', 3, 'them', 'Some things only get noticed when they stop working.', 'Có những thứ chỉ được để ý tới khi chúng hỏng.'),
    L('cn', 4, 'them', 'Anyway. Doors open at seven.', 'Thôi. Bảy giờ mở cửa.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'cinema-apology-neglect',
  title: 'Xin lỗi Zoe',
  scene: 'Rạp đóng cửa. Zoe ngồi một mình trước màn hình máy tính, chưa dựng được gì.',
  lines: [
    L('an', 1, 'them', 'A sorry with no story is just a trailer. What for?', 'Xin lỗi mà không có câu chuyện thì chỉ là đoạn giới thiệu. Vì cái gì?'),
    L('an', 2, 'them', 'For walking past me like I was part of the set.', 'Vì đi ngang qua em như thể em là một phần của phông cảnh.'),
    L('an', 3, 'them', 'Okay. Take two. Sit with me while I edit?', 'Được. Quay lại lần hai. Ngồi với em lúc em dựng phim nhé?'),
    L('an', 4, 'them', "Close enough. It's not the final cut, but okay.", 'Gần đúng. Chưa phải bản dựng cuối, nhưng thôi được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'part of the set', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── dating: led into the house, unasked ─────────────────────────

// (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi nhau"; everybody's after Lily's, park.ts.) They never
// agreed to come in, so pushing or laughing it off is always the wrong answer, and the way back is to say what was wrong.
// Zoe directs it: the location changed and nobody sent her the script. A quiet scene for two is what worries her.
const quarrelHome: DramaScene = {
  id: 'cinema-quarrel-home',
  title: 'Cãi nhau: dắt về nhà không nói trước',
  scene: 'Bạn dắt tay Zoe vào nhà. Zoe giơ hai tay làm khung hình, nhìn cánh cửa qua đó, không cười.',
  lines: [
    { ...L('qh', 1, 'them', 'Cut. Who changed the location?', 'Cắt. Ai đổi bối cảnh vậy?'), mood: 'serious' },
    L('qh', 2, 'them', 'My script said the pier. Outside. Lots of light.', 'Kịch bản của em ghi là cầu tàu. Ngoài trời. Thật nhiều ánh sáng.'),
    { ...L('qh', 3, 'them', 'A closed door and no warning. I know what kind of scene this is.', 'Cửa đóng, không báo trước. Em biết đây là loại cảnh gì rồi.'), mood: 'confused' },
    L('qh', 4, 'them', "So what's my part in this one?", 'Vậy trong cảnh này em đóng vai gì?'),
    L('qh', 5, 'you', "I should've shown you the script. You say cut, we cut.", 'Lẽ ra anh phải đưa em xem kịch bản trước. Em bảo cắt là cắt.'),
    L('qh', 6, 'you', 'I just wanted a quiet scene for two.', 'Anh chỉ muốn một cảnh yên tĩnh cho hai người.'),
    L('qh', 7, 'you', "Don't be so dramatic. It's only a house.", 'Đừng làm quá lên vậy. Chỉ là cái nhà thôi.'),
    { ...L('qh', 8, 'them', "That's the line I needed. Okay, open that door, and action.", 'Em cần đúng câu thoại đó. Được, mở cửa ra, rồi diễn.'), mood: 'gentle' },
    { ...L('qh', 9, 'them', 'Quiet scenes are the ones I worry about.', 'Mấy cảnh yên tĩnh mới là thứ làm em lo.'), mood: 'hurt' },
    { ...L('qh', 10, 'them', 'Dramatic is my job. And this actress is leaving.', 'Làm quá là nghề của em. Và cô diễn viên này đi về.'), mood: 'angry' },
    { ...L('qh', 11, 'them', 'One more take. This time, no acting.', 'Quay thêm lần nữa. Lần này đừng diễn.'), mood: 'serious' },
    L('qh', 12, 'you', "I'm sorry. I put you in a scene you never agreed to.", 'Anh xin lỗi. Anh đưa em vào một cảnh mà em chưa hề đồng ý.'),
    L('qh', 13, 'you', "I'm not acting. You're just being difficult.", 'Anh có diễn đâu. Tại em khó tính thôi.'),
    { ...L('qh', 14, 'them', 'That, I believe. Show me around, slowly. One long take.', 'Câu này thì em tin. Dẫn em đi xem nhà đi, từ từ thôi. Một cảnh quay dài.'), mood: 'gentle' },
    { ...L('qh', 15, 'them', 'Then this film ends here.', 'Vậy phim này hết ở đây.'), mood: 'angry' },
  ],
  blocks: [
    { kind: 'say', lines: [id('qh', 1), id('qh', 2), id('qh', 3)] },
    { kind: 'question', about: id('qh', 3), q: 'Theo Zoe, đây là "loại cảnh" gì?', options: [{ id: 'intent', vi: 'Cảnh mà bạn có ý đồ nhưng không nói ra' }, { id: 'dark', vi: 'Cảnh thiếu ánh sáng, không quay được' }, { id: 'role', vi: 'Cảnh mà bạn xin được đóng vai chính' }], answer: 'intent', hit: 'home-why' },
    {
      kind: 'intent',
      ask: [id('qh', 4)],
      options: [
        { label: 'Nhận là phải cho Zoe biết trước, Zoe bảo dừng là dừng', say: id('qh', 5), reply: [id('qh', 8)], right: true },
        { label: 'Bảo Zoe làm quá, chỉ là cái nhà thôi', say: id('qh', 7), reply: [id('qh', 10)], right: false },
        { label: 'Bảo chỉ muốn một cảnh yên tĩnh cho hai người', say: id('qh', 6), reply: [id('qh', 9)], right: false, hit: 'home-late' },
      ],
      hit: 'home-left',
    },
    {
      kind: 'intent',
      ask: [id('qh', 11)],
      options: [
        { label: 'Bảo tại Zoe khó tính', say: id('qh', 13), reply: [id('qh', 15)], right: false },
        { label: 'Xin lỗi vì đưa Zoe vào chuyện Zoe chưa đồng ý', say: id('qh', 12), reply: [id('qh', 14)], right: true },
      ],
      hit: 'home-left',
      when: { hit: 'home-late' },
    },
  ],
  // they stay unless an answer sent them home: a question misheard does not
  lost: ['home-left'],
};

const coldHome: DramaScene = {
  id: 'cinema-cold-home',
  title: 'Zoe còn giận',
  scene: 'Hôm sau, Zoe dán áp phích ngoài rạp, lưng quay về phía bạn.',
  lines: [
    { ...L('ch', 1, 'them', 'Oh, hi. Mind the glue.', 'Ồ, chào anh. Coi chừng dính hồ dán.'), mood: 'hurt' },
    L('ch', 2, 'them', "We're changing the posters today.", 'Hôm nay rạp thay áp phích.'),
    L('ch', 3, 'them', "This one's about a girl nobody told the ending to.", 'Phim này kể về một cô gái không được ai báo trước đoạn kết.'),
    L('ch', 4, 'them', "Pass me the brush. Thanks. That's all.", 'Đưa em cái chổi quét hồ. Cảm ơn. Vậy thôi.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('ch', 1), id('ch', 2), id('ch', 3), id('ch', 4)], at: id('ch', 3), hit: 'cold-why' }],
};

const apologyHome: DramaScene = {
  id: 'cinema-apology-home',
  title: 'Xin lỗi Zoe',
  scene: 'Rạp trống. Zoe ngồi ở hàng ghế đầu, vỗ nhẹ vào ghế bên cạnh.',
  lines: [
    { ...L('ah', 1, 'them', 'Lights on, no music. What are you sorry for?', 'Đèn bật, không nhạc nền. Anh xin lỗi vì cái gì?'), mood: 'serious' },
    L('ah', 2, 'them', 'You changed the scene without telling me.', 'Anh đổi cảnh mà không báo em.'),
    { ...L('ah', 3, 'them', 'Take two, then. This time, send me the script first.', 'Vậy quay lại lần hai. Lần này gửi em kịch bản trước nhé.'), mood: 'gentle' },
    { ...L('ah', 4, 'them', "A bit off the script, but I'll keep it. Next time, ask.", 'Hơi lệch kịch bản, nhưng em giữ lại. Lần sau nhớ hỏi.'), mood: 'gentle' },
  ],
  blocks: [
    { kind: 'say', lines: [id('ah', 1), id('ah', 2)] },
    { kind: 'typed', line: id('ah', 2), chunk: 'without telling me', hit: 'apology-words' },
    { kind: 'say', lines: [id('ah', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ah', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'cinema-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Zoe bận ở quầy vé, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Hi. Can't talk. The seven o'clock is starting late.", 'Chào. Không nói chuyện được. Suất bảy giờ đang bị trễ.'),
    L('c1', 2, 'them', 'Maybe later. After the credits.', 'Có lẽ để sau. Hết phim đã.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Vì sao Zoe không nói chuyện được?', options: [{ id: 'seven', vi: 'Suất bảy giờ đang bị trễ' }, { id: 'eleven', vi: 'Suất mười một giờ đang bị trễ' }, { id: 'sold', vi: 'Suất bảy giờ đã bán hết vé' }], answer: 'seven', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'cinema-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Zoe ngồi trước máy tính, không quay lại.',
  lines: [
    L('c2', 1, 'them', "Oh, it's you. I'm cutting the trailer. I need to focus.", 'Ồ, anh à. Em đang dựng đoạn giới thiệu phim. Em cần tập trung.'),
    L('c2', 2, 'them', "Fifteen seconds left to fix. Don't wait up.", 'Còn mười lăm giây phải sửa. Đừng thức đợi em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 2), q: 'Zoe còn bao nhiêu giây phim phải sửa?', options: [{ id: 'fifteen', vi: 'Mười lăm giây' }, { id: 'fifty', vi: 'Năm mươi giây' }, { id: 'five', vi: 'Năm giây' }], answer: 'fifteen', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'cinema-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Zoe đang ghi lịch chiếu tháng sau lên tấm bảng sau quầy.',
  lines: [
    L('bt', 1, 'them', 'Tom asked when my birthday is. He wants to make a poster.', 'Tom hỏi sinh nhật em là khi nào. Anh ấy muốn làm áp phích.'),
    L('bt', 2, 'them', "It's the thirtieth of November. Please, no poster.", 'Là ngày ba mươi tháng Mười Một. Làm ơn, đừng làm áp phích.'),
    L('bt', 3, 'them', "Just a film, a bubble tea, and you. That's the whole plan.", 'Chỉ cần một bộ phim, một ly trà sữa trân châu, và anh. Thế là đủ kế hoạch.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Zoe',
          line: id('bt', 2),
          answer: '11-30',
          options: [
            { value: '11-30', label: '30 tháng 11' },
            { value: '11-13', label: '13 tháng 11' },
            { value: '09-30', label: '30 tháng 9' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'cinema-birthday-day',
  title: 'Sinh nhật Zoe',
  scene: 'Ngày ba mươi tháng Mười Một. Bạn mang một ly trà sữa tới quầy vé.',
  lines: [
    L('bd', 1, 'them', 'You remembered! And you brought my fuel!', 'Anh nhớ! Lại còn mang nhiên liệu của em tới!'),
    L('bd', 2, 'them', 'Brown sugar and extra pearls. You actually listened.', 'Đường nâu, thêm trân châu. Anh nghe em nói thật đấy.'),
    L('bd', 3, 'them', "Come on. I picked the film. You'll cry, I promise.", 'Đi nào. Em chọn phim rồi. Anh sẽ khóc, em hứa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Ly trà sữa thế nào?', options: [{ id: 'brown', vi: 'Đường nâu, thêm trân châu' }, { id: 'nosugar', vi: 'Không đường, thêm trân châu' }, { id: 'less', vi: 'Đường nâu, ít trân châu' }], answer: 'brown', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'cinema-separation',
  title: 'Zoe muốn nói chuyện nghiêm túc',
  scene: 'Tối, rạp tắt hết đèn, chỉ còn màn hình sáng. Zoe ngồi cách bạn một ghế.',
  lines: [
    L('sp', 1, 'them', 'I think we need an intermission. Not the end. A pause.', 'Em nghĩ mình cần một quãng nghỉ giữa phim. Không phải kết thúc. Chỉ tạm dừng.'),
    L('sp', 2, 'them', "I'll sleep in the little room behind the projector for a while.", 'Em sẽ ngủ ở căn phòng nhỏ sau máy chiếu một thời gian.'),
    L('sp', 3, 'them', "I've been the one who leaves before. I don't want to be the one left.", 'Em từng là người bỏ đi. Em không muốn thành người bị bỏ lại.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Zoe sẽ ở đâu?', options: [{ id: 'booth', vi: 'Căn phòng nhỏ sau máy chiếu' }, { id: 'lobby', vi: 'Trên ghế dài ở sảnh rạp' }, { id: 'grace', vi: 'Nhà bà Grace' }], answer: 'booth', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'cinema-mediation',
  title: 'Iris ngồi ở giữa',
  scene: 'Iris đi xe số chín xuống thị trấn. Sau suất cuối, ba người ngồi ở hàng ghế giữa rạp của Zoe.',
  third: 'iris',
  lines: [
    L('md', 1, 'third', "Zoe says I'm the only one who tells her the truth. So.", 'Zoe bảo tôi là người duy nhất nói thật với cô ấy. Vậy thì.'),
    L('md', 2, 'third', 'Your story has a good first minute and a messy middle.', 'Chuyện của hai người có phút đầu hay và đoạn giữa rối.'),
    L('md', 3, 'third', 'And you both keep explaining. Stop explaining. Say one true line each.', 'Mà cả hai cứ giải thích mãi. Thôi giải thích đi. Mỗi người nói một câu thật lòng.'),
    L('md', 4, 'them', "I don't need big scenes. I need to know you'll stay in the room.", 'Em không cần những cảnh lớn. Em cần biết anh sẽ ở lại trong phòng.'),
    L('md', 5, 'them', "When things get hard, don't walk out before the end.", 'Khi mọi chuyện khó khăn, đừng bỏ về trước khi phim hết.'),
    L('md', 6, 'third', 'Good. That line stays in the cut.', 'Tốt. Câu đó được giữ lại trong bản dựng.'),
    L('md', 7, 'third', 'House rules, like my screen two. No phones, no talking over each other.', 'Luật như phòng chiếu số hai của tôi. Không điện thoại, không nói chen nhau.'),
    L('md', 8, 'third', 'Now go home together. I have a bus to catch.', 'Giờ thì về nhà cùng nhau đi. Tôi còn phải bắt xe buýt.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('md', 7)] },
    {
      kind: 'threads',
      tracks: [
        { label: 'Iris', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Zoe', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 3), q: 'Iris bảo hai người làm gì?', options: [{ id: 'true', vi: 'Thôi giải thích, mỗi người nói một câu thật lòng' }, { id: 'cut', vi: 'Cắt bỏ đoạn giữa của bộ phim' }, { id: 'explain', vi: 'Giải thích cho nhau thật kỹ' }], answer: 'true', hit: 'mediation-advice' },
    { kind: 'question', about: id('md', 4), q: 'Zoe cần điều gì?', options: [{ id: 'stay', vi: 'Biết anh sẽ ở lại, không bỏ đi giữa chừng' }, { id: 'scenes', vi: 'Những cảnh lãng mạn thật lớn' }, { id: 'room', vi: 'Một căn phòng riêng để dựng phim' }], answer: 'stay', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6), id('md', 8)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `cinema-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Zoe vẫn mở rạp như thường.',
  ['I saved your seat again tonight. Back row, the middle. Old habit.', 'Tối nay em lại giữ ghế cho anh. Hàng cuối, chính giữa. Thói quen cũ.'],
  ['So how does this film end?', 'Vậy bộ phim này kết thúc thế nào?'],
  ["Not like this. Let's take the papers back and try again.", 'Không phải thế này. Mình rút lại giấy tờ rồi thử lại đi.'],
  ['Maybe some films are better short.', 'Có lẽ có những bộ phim ngắn thì hay hơn.'],
  ['Okay. Slowly, though. One scene at a time.', 'Được. Nhưng từ từ thôi. Từng cảnh một.'],
  ['Maybe. I just thought this one was a long one.', 'Có lẽ. Chỉ là em đã tưởng phim này sẽ dài.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Zoe ngồi ở bậc cửa rạp, ôm cuốn truyện tranh cũ.',
  ['Tom asked if he should take your poster down from the board.', 'Tom hỏi có nên gỡ tấm áp phích có mặt anh trên bảng tin xuống không.'],
  ['What should I tell him?', 'Em nên nói gì với anh ấy?'],
  ['Tell him to leave it up. I want us back.', 'Bảo anh ấy cứ để đó. Anh muốn mình quay lại.'],
  ["Tell him to take it down. It's over.", 'Bảo anh ấy gỡ xuống đi. Hết rồi.'],
  ["Then I'll tell him it stays. He'll be so relieved.", 'Vậy em sẽ bảo anh ấy là để nguyên. Anh ấy sẽ nhẹ cả người.'],
  ["Okay. I'll tell him. Gently.", 'Được. Em sẽ nói với anh ấy. Nhẹ nhàng thôi.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai giấy tờ có hiệu lực. Zoe đang tắt đèn sảnh rạp.',
  ['Tomorrow the credits roll. Last chance to change the ending.', 'Mai là hết phim. Cơ hội cuối để đổi đoạn kết.'],
  ['Do you have a last line?', 'Anh có câu thoại cuối nào không?'],
  ["Don't let it end. Please. Stay.", 'Đừng để nó kết thúc. Làm ơn. Ở lại đi.'],
  ['Let it end. We tried.', 'Cứ để nó kết thúc. Mình đã cố rồi.'],
  ["That's the line I was waiting for.", 'Đó là câu em đã chờ.'],
  ['We did. It was a good film, mostly.', 'Ừ, mình đã cố. Phần lớn đó là một bộ phim hay.'],
);

const parting: DramaScene = {
  id: 'cinema-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Zoe ngồi lần cuối ở hàng ghế cuối của rạp trống.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, there's always a seat for you here.", 'Dù thế nào, ở đây lúc nào cũng có một ghế cho anh.'),
    L('pt', 2, 'them', "Back row, the middle. And the popcorn's on me.", 'Hàng cuối, chính giữa. Bỏng ngô em mời.'),
    L('pt', 3, 'you', 'Thank you, Zoe. For every film.', 'Cảm ơn em, Zoe. Vì mọi bộ phim.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Ghế của anh ở đâu?', options: [{ id: 'back', vi: 'Hàng cuối, chính giữa' }, { id: 'front', vi: 'Hàng đầu, chính giữa' }, { id: 'side', vi: 'Hàng cuối, sát lối đi' }], answer: 'back', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

// Brings up the proposal (data/romance/cinema.ts `cinema-proposal`: the film he shot on his phone, "The shots are shaky.
// And the light is all wrong", "The music is way too loud", "I'm re-editing this") without naming it.
const reconcile: DramaScene = {
  id: 'cinema-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một tối mưa. Bạn ghé rạp, Zoe đang cuộn dây đèn sau quầy vé.',
  lines: [
    L('rc', 1, 'them', 'I found an old file on my phone last night.', 'Tối qua em tìm thấy một đoạn phim cũ trong điện thoại.'),
    L('rc', 2, 'them', 'Shaky shots, terrible light, and the music way too loud.', 'Khung hình rung, ánh sáng tệ, nhạc thì to quá trời.'),
    L('rc', 3, 'them', "I never did re-edit it. I didn't want to change a frame.", 'Em chưa bao giờ dựng lại nó. Em không muốn sửa một khung hình nào.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Zoe đang nhắc lại chuyện gì?', options: [{ id: 'proposal', vi: 'Phim ngắn anh tự quay để cầu hôn Zoe' }, { id: 'wheel', vi: 'Phim hai người quay trên vòng đu quay ở Westbay' }, { id: 'rain', vi: 'Phim hai người quay dưới mưa ở cầu tàu' }], answer: 'proposal', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'cinema',
  mediator: 'iris',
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
      you: [L('ex', 1, 'them', 'Oh. Hi. One ticket, I suppose?', 'Ồ. Chào. Một vé, chắc vậy?'), L('ex', 2, 'them', "Back row's free, if you still like it.", 'Hàng cuối còn trống, nếu anh vẫn thích.')],
      them: [L('ex', 3, 'them', 'Hi. I still have your laugh on one of my tapes.', 'Chào. Em vẫn còn giữ tiếng cười của anh trong một cuộn băng.'), L('ex', 4, 'them', "I'm making something new. It's going slowly.", 'Em đang làm một phim mới. Chậm lắm.')],
      kind: [L('ex', 5, 'them', 'There you are! Your seat is still your seat.', 'Anh đây rồi! Ghế của anh vẫn là của anh.'), L('ex', 6, 'them', "Come and see the new cut sometime. I'd like that.", 'Hôm nào ghé xem bản dựng mới nhé. Em thích vậy.')],
    },
    reconcile,
  },
};
