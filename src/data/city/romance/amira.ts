// amira · Amira, the spice stall on Market Street (docs/city.md §3, §6, §10, §22, §23): courted by a man, married life
// lived in two places (docs/marriage-plan.md §7), and her drama pack. Rewritten 2026-12-10 to the standard of Zoe's and
// Priya's routes (docs/romance-branching.md §15), leaner than Priya's.
//
// Canon she stands on: she supplies Gianna, who shouts about the saffron price every Tuesday (twenty-eight a box) and
// then feeds her; she came to Nora's school from another country at eleven, with no English, her lunch smelled of her
// mum's cumin, Nora sat beside her and ate half of it; their teacher was Mrs Long; she still counts on her fingers; Hal's
// fish stall is next door (his ice drips into her cinnamon; they send each other customers); her mum's ring is small,
// gold, with a green stone, and loose; it fell into Jonah's hat in his rain song (data/city/jobs/sideJonah.ts) and she had
// it made smaller; her mum is alive (Hal gives her a mackerel "for your mother"); she calls people "love"; she makes
// everybody smell cardamom with their eyes shut. Her corner of the market was once the seed stall where Leo was sent for
// sunflower seeds. The learner's own small stall next to hers is only ever "whoever owns the little stall next to mine".
//
// Her wound (planted on date 3, paid off on date 8, the proposal and the last chapter): she arrived at eleven with no
// English; numbers were the only words she had, and on the first day her mum walked her to the ferry steps and said
// "count the boats, and you won't be scared": fourteen. So she counts, and she never says a thing straight: she tells a
// story round it, the point at the end. Her crisis is her own (date 7): the ring is gone, the stall is shut, and she
// won't tell her mum "until it's back on my hand", the girl who walked home from school with one cold hand rather than
// ask. Date 8 pays it off: she tells her mum straight, and her mum says she counted the boats that day too, so her
// daughter wouldn't see her cry. The proposal is on those steps, asked in her mum's words (if the learner asked her mum
// to teach him a sentence) and answered "No story. Just yes."; in the good ending her mum counts the yeses in English.
//
// The route (KEY = a key line, heard before the meaning shows): confess (nine customers bring nine flowers, the ninth is
// his) → 1 Nora's shop: Nora and Theo look him over / 2 Sol's lantern at the night market / 3 the ferry steps: eleven, no
// English, KEY fourteen / forty → 4 a Tuesday at Gianna's: her roundabout story about "a man at my stall", KEY haven't /
// I've ("You haven't had Mum's") / 5 Sunday at her mum's: the red soup, the loose ring / 6 Jonah's rain song: coins in
// his hat / 7 CRISIS, the stall shut, KEY wanna / won't ("I won't tell Mum") / 8 Sunday again, no story → the proposal
// (good / usual / "not yet"), two make-up dates (sixteen / sixty, ten to / ten past), the vows, nine chapters of married
// life (one KEY: Leo / Theo).
// Flags: amira-fourteen (3) → 8, mend 2, the last chapter; amira-heard-point (4) → 5, the vows; amira-searched (7) → 8;
// amira-left-at-gate (7, walked out) → "not yet", the return date; amira-date-8-a (8, asked her mum for a sentence) → the proposal and its good
// ending; amira-date-2-c (left the lantern) → chapter 1; amira-date-5-b (asked for the recipe) → chapter 4.
//
// Not a closed track for two: the people round her speak in her scenes (`who: 'other'`, `as`) and to each other: Nora
// and Theo (1), Hal (confess, 7, the return date, chapter 3), Sol (2), Captain Odile (3, mend 2, the proposal), Gianna (4,
// mend 1), Jonah (6, 7), Claire (chapter 4), Leo from the town (`as: 'square'`, chapter 5), Tess and Priya at the stall
// (chapter 7). Her mum speaks her own language: she is narrated, and Amira translates (kindly, not always truly).
//
// Her way when hurt, and the listening it tests (the drama pack, kept): she tells a roundabout story (her mum, Mrs Long,
// a neighbour, a customer, a spice) whose POINT is the complaint, and she counts aloud on her fingers. A half-listening
// ear answers the story (asks how it ended, gives advice about the basil); the right answer is its point. The checks ask
// for the count she gave and the point of the story; the apologies want her number back.
//
// Her faces are the sheet of nine (docs/portraits/westbay/amira.md): neutral, happy, sad, love (the shy one), surprised,
// moved, pout, thinking, worried. Before her yes "tôi" / "bạn", after it she is "em" and he "anh".
// Voices: hers is Gemini Callirrhoe with a delivery and an accent of her own (core/town/cityVoices); a Westbay line without
// a clip plays the browser voice; Leo, a town resident, speaks in the browser voice here.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'amira',
  courtedBy: 'male',
  confess: {
    id: 'amira-confess',
    title: 'Chín bông hoa',
    scene: 'Chiều muộn ở phố Chợ. Từ trưa tới giờ, cứ mỗi người khách ghé sạp gia vị lại đưa cho Amira một bông hoa, không ai chịu nói của ai.',
    lines: [
      { who: 'them', en: 'Seven flowers. Seven customers. And nobody will tell me who from.', vi: 'Bảy bông hoa. Bảy người khách. Mà chẳng ai chịu nói của ai.', mood: 'surprised' },
      { who: 'other', as: 'hal', en: "Number eight, Amira. Don't look at me. I only sell fish.", vi: 'Bông thứ tám đây, Amira. Đừng nhìn tôi. Tôi chỉ bán cá thôi.' },
      { who: 'them', en: 'It smells of mackerel, Hal. The flower smells of mackerel.', vi: 'Nó có mùi cá thu, Hal. Bông hoa có mùi cá thu.', mood: 'pout' },
      { who: 'narr', vi: 'Bạn bước tới quầy, tay cầm bông thứ chín. Ở cuối dãy, Nora đứng trước cửa tiệm hoa, khoanh tay nhìn sang.' },
      { who: 'you', en: 'Number nine is from me. They were all from me.', vi: 'Bông thứ chín là của tôi. Cả chín bông đều là của tôi.' },
      { who: 'you', en: 'I like you, Amira. Not the cardamom. You.', vi: 'Tôi thích bạn, Amira. Không phải bạch đậu khấu. Là bạn.' },
      { who: 'them', en: "Nine flowers. And one of you. That's ten.", vi: 'Chín bông hoa. Cộng thêm bạn. Thành mười.', mood: 'love', cg: 'amira-cg-nine-flowers' },
      { who: 'them', en: "Yes. I'm saying it straight, so Nora can hear. Yes!", vi: 'Đồng ý. Em nói thẳng luôn, cho Nora nghe thấy. Đồng ý!', mood: 'happy' },
      { who: 'other', as: 'nora', en: 'I heard! The whole street heard!', vi: 'Nghe rồi! Cả con phố nghe rồi!' },
    ],
  },
  dates: [
    {
      id: 'amira-date-1',
      title: 'Hẹn hò lần đầu: ra mắt Nora',
      scene: 'Sáng thứ Bảy ở tiệm hoa Sunflower Corner của Nora. Bé Maya ngủ trong nôi sau quầy; Theo ngồi ở góc tiệm, sửa cái bản lề cửa.',
      lines: [
        { who: 'them', en: 'This is Nora. She ate half my lunch when I was eleven.', vi: 'Đây là Nora. Hồi em mười một tuổi, cậu ấy ăn mất nửa hộp cơm của em.', mood: 'happy' },
        { who: 'other', as: 'nora', en: "Half a lunch, and her mum's cumin. I've never got over it.", vi: 'Nửa hộp cơm, với món thì là của mẹ cậu ấy. Tôi nhớ tới tận giờ.' },
        { who: 'them', en: 'She sat down next to me. Nobody else would. I had no English.', vi: 'Cậu ấy ngồi xuống cạnh em. Chẳng ai khác chịu ngồi. Hồi đó em chưa biết tiếng Anh.', mood: 'thinking' },
        { who: 'narr', vi: 'Nora đặt kéo xuống, khoanh tay, nhìn bạn từ đầu tới chân.', cg: 'amira-cg-meeting-nora' },
        { who: 'other', as: 'nora', en: "So you're the nine flowers. Theo, come and look at him.", vi: 'Vậy ra anh là người chín bông hoa. Theo, ra đây mà xem này.' },
        { who: 'other', as: 'theo', en: 'Hello.', vi: 'Chào.' },
        { who: 'them', en: 'Theo said one word. That means he likes you.', vi: 'Theo nói được một chữ. Nghĩa là anh ấy quý anh đấy.', mood: 'happy' },
        { who: 'narr', vi: 'Lúc hai người ra về, Nora nháy mắt với bạn, giơ một ngón cái.' },
      ],
      choice: {
        after: 5,
        q: 'Nora và Theo đứng nhìn bạn. Bạn làm gì?',
        options: [
          {
            id: 'amira-date-1-a',
            en: "Nora, I'd like your best flowers. For Amira's mum.",
            vi: 'Nora, cho tôi bó hoa đẹp nhất. Để tặng mẹ của Amira.',
            points: 20,
            reply: [{ who: 'them', en: "You've passed the test. And my mum will cry.", vi: 'Anh qua bài kiểm tra rồi. Mà mẹ em sẽ khóc mất.', mood: 'moved' }],
          },
          {
            id: 'amira-date-1-b',
            en: "Hello, Nora! I've heard all about the lunch.",
            vi: 'Chào Nora! Tôi nghe kể hết chuyện hộp cơm rồi.',
            points: 15,
            reply: [{ who: 'them', en: "She loves that story. You've made her day.", vi: 'Cậu ấy mê chuyện đó lắm. Anh làm cậu ấy vui cả ngày.', mood: 'happy' }],
          },
          {
            id: 'amira-date-1-c',
            en: "Why aren't there any sunflowers in a sunflower shop?",
            vi: 'Sao tiệm hướng dương mà chẳng có bông hướng dương nào?',
            points: 0,
            reply: [{ who: 'them', en: "Shh! Not till July. She's very touchy about it.", vi: 'Suỵt! Phải tới tháng Bảy. Cậu ấy nhạy cảm chuyện đó lắm.', mood: 'worried' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-2',
      title: 'Hẹn hò lần hai: đèn lồng màu nghệ',
      scene: 'Chợ đêm bên cảng, trước sạp đèn lồng của Sol. Bà Mei bán há cảo ở sạp bên cạnh, hơi nước bay mù mịt.',
      lines: [
        { who: 'them', en: "Sol's lanterns! Every year I say I'll buy one. Every year I don't.", vi: 'Đèn lồng của Sol! Năm nào em cũng bảo sẽ mua một cái. Năm nào cũng không mua.', mood: 'happy' },
        { who: 'you', en: 'Why not this year?', vi: 'Sao năm nay không mua?' },
        { who: 'them', en: 'I count everything. Twelve dollars is a whole sack of cumin.', vi: 'Em đếm mọi thứ. Mười hai đô là cả một bao thì là đấy.', mood: 'thinking' },
        { who: 'other', as: 'sol', en: "Then don't buy one. Just hold it for a minute.", vi: 'Vậy đừng mua. Cầm thử một phút thôi.' },
        { who: 'narr', vi: 'Sol thắp một chiếc đèn lồng màu vàng nghệ, đặt vào tay Amira.' },
        { who: 'them', en: "That one's the colour of saffron. Oh, that's not fair.", vi: 'Cái đó đúng màu nghệ tây. Ôi, thế thì chơi xấu quá.', mood: 'surprised', cg: 'amira-cg-saffron-lantern' },
        { who: 'narr', vi: 'Hai người đi tiếp dọc chợ đêm, qua sạp há cảo của bà Mei. Đèn lồng của Sol nối nhau sáng tới tận mép nước.' },
      ],
      choice: {
        after: 5,
        q: 'Amira cầm chiếc đèn lồng, chưa chịu trả. Bạn làm gì?',
        options: [
          {
            id: 'amira-date-2-a',
            en: "Then it's mine to buy. For you.",
            vi: 'Vậy để anh mua. Tặng em.',
            points: 20,
            reply: [{ who: 'them', en: "You can't! Well. You can. Thank you.", vi: 'Không được! À. Thì được. Cảm ơn anh.', mood: 'love' }],
          },
          {
            id: 'amira-date-2-b',
            en: "Let's split it. Six dollars each. Half a sack of cumin.",
            vi: 'Mình chia đôi. Mỗi người sáu đô. Nửa bao thì là.',
            points: 15,
            reply: [{ who: 'them', en: 'Six each. You count like me. That worries me a little.', vi: 'Mỗi người sáu đô. Anh đếm giống em. Em hơi lo đấy.', mood: 'happy' }],
          },
          {
            id: 'amira-date-2-c',
            en: "You're right. Save the money for saffron.",
            vi: 'Em nói đúng. Để dành tiền mua nghệ tây.',
            points: 0,
            reply: [{ who: 'them', en: "Yes. Sensible. I'm always very sensible.", vi: 'Ừ. Biết điều. Em lúc nào cũng biết điều lắm.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-3',
      title: 'Hẹn hò lần ba: mười bốn chiếc thuyền',
      scene: 'Chiều muộn ở bậc thang bến phà. Tàu của thuyền trưởng Odile vừa cập bến; hai người ngồi trên tường chắn sóng, chân đung đưa trên mặt nước.',
      // branching (docs/romance-branching.md §15): her wound, planted; the key line (3) turns on a number, fourteen
      // boats, not forty. `amira-fourteen`: he heard her count (date 8, mend 2 and the last chapter remember it)
      lines: [
        { who: 'them', en: 'My first day in Westbay, Mum walked me down to these steps.', vi: 'Ngày đầu tiên em tới Westbay, mẹ dắt em xuống đúng mấy bậc thang này.', mood: 'thinking' },
        { who: 'them', en: 'I was eleven. I had no English. Numbers were the only words I had.', vi: 'Em mười một tuổi. Chưa biết tiếng Anh. Con số là những chữ duy nhất em có.', mood: 'sad' },
        { who: 'them', en: "She said, count the boats, and you won't be scared.", vi: 'Mẹ bảo, cứ đếm thuyền đi, rồi con sẽ không sợ nữa.', mood: 'thinking' },
        { who: 'them', en: "So I counted. Fourteen boats. By fourteen, I wasn't scared any more.", vi: 'Thế là em đếm. Mười bốn chiếc thuyền. Đếm tới mười bốn, em hết sợ.', mood: 'moved' },
        { who: 'narr', vi: 'Thuyền trưởng Odile buộc xong dây chuyến cuối, đi ngang qua, liếc hai người.' },
        { who: 'other', as: 'odile', en: "Last crossing's done. The steps are yours, you two.", vi: 'Chuyến cuối xong rồi. Bậc thang là của hai người đấy.' },
        { who: 'them', en: 'Seven boats, one sunset. And one of you.', vi: 'Bảy chiếc thuyền, một hoàng hôn. Và một anh.', mood: 'love', cg: 'amira-cg-counting-boats' },
        { who: 'them', en: "That's a good count. I'm not scared of anything tonight.", vi: 'Đếm vậy là đẹp rồi. Tối nay em chẳng sợ gì hết.', mood: 'happy' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Amira nhìn ra bến. Bạn nói gì?',
        options: [
          {
            id: 'amira-date-3-a',
            en: 'Fourteen. Shall we see how many there are tonight?',
            vi: 'Mười bốn. Mình xem tối nay có bao nhiêu chiếc nhé?',
            points: 20,
            heard: true,
            sets: ['amira-fourteen'],
            reply: [{ who: 'them', en: 'Tonight? Yes. Count with me. You do the left side.', vi: 'Tối nay á? Ừ. Đếm với em. Anh đếm bên trái.', mood: 'happy' }],
          },
          {
            id: 'amira-date-3-b',
            act: 'touch',
            vi: 'Lấy ngón tay viết số 14 lên mặt tường chắn sóng còn ướt.',
            points: 15,
            heard: true,
            sets: ['amira-fourteen'],
            reply: [{ who: 'them', en: 'One and four. You were listening. Nobody listens to the numbers.', vi: 'Một với bốn. Anh nghe thật. Chẳng ai chịu nghe mấy con số.', mood: 'moved' }],
          },
          {
            id: 'amira-date-3-c',
            en: "Forty boats! Westbay's harbour must have been busy then.",
            vi: 'Bốn mươi chiếc! Hồi đó bến cảng Westbay chắc đông lắm.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Forty? On a Tuesday? This isn't a big city, love.", vi: 'Bốn mươi á? Vào một ngày thứ Ba? Đây đâu phải thành phố lớn, anh.', mood: 'pout' },
              { who: 'them', en: 'Fourteen. Ten and four. That was all there were.', vi: 'Mười bốn. Mười với bốn. Hôm đó chỉ có chừng đó.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Amira nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'amira-date-3-c1',
                  en: "Fourteen, then. Let's count tonight's together.",
                  vi: 'Vậy là mười bốn. Mình cùng đếm thuyền tối nay.',
                  points: 10,
                  sets: ['amira-fourteen'],
                  reply: [{ who: 'them', en: 'Together. Good. You do the left side.', vi: 'Cùng đếm. Được. Anh đếm bên trái.', mood: 'happy' }],
                },
                {
                  id: 'amira-date-3-c2',
                  en: 'Fourteen or forty, you were very brave.',
                  vi: 'Mười bốn hay bốn mươi thì em cũng dũng cảm lắm.',
                  points: -5,
                  reply: [{ who: 'them', en: 'The number was the brave part. Never mind.', vi: 'Con số mới là phần dũng cảm. Thôi bỏ đi.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'amira-date-3-d',
            en: "Forty? That's a long count for a little girl.",
            vi: 'Bốn mươi á? Một cô bé mà đếm được lâu thế.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Forty? I'd still be counting. Fourteen, love. Fourteen.", vi: 'Bốn mươi á? Thế thì giờ em vẫn còn đang đếm. Mười bốn, anh à. Mười bốn.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  moreDates: [
    {
      id: 'amira-date-4',
      title: 'Hẹn hò lần bốn: chuyện một người khách',
      scene: 'Trưa thứ Ba ở quán Ý của Gianna. Amira vừa giao nghệ tây; Gianna la về giá như mọi tuần, rồi dọn cho hai người hai đĩa mì.',
      // branching: her way of telling things (a story round it, the point at the end) as the listening trap; the key line
      // (4) is the point and turns on haven't / I've. Answering the story is the miss. `amira-heard-point` → date 5, vows
      lines: [
        { who: 'other', as: 'gianna', en: 'Twenty-eight for that little box! Sit. Eat. Both of you.', vi: 'Hai mươi tám cho cái hộp bé tí đó! Ngồi. Ăn. Cả hai đứa.' },
        { who: 'them', en: 'Let me tell you about a man at my stall this week.', vi: 'Để em kể anh nghe về một người đàn ông ghé sạp em tuần này.', mood: 'thinking' },
        { who: 'them', en: "He's had Gianna's pasta, Mei's dumplings and Poppy's bears. The whole market feeds him.", vi: 'Anh ta đã ăn mì của Gianna, há cảo của bà Mei, bánh gấu của Poppy. Cả cái chợ nuôi anh ta.', mood: 'happy' },
        { who: 'other', as: 'gianna', en: 'Cara, the point. Get to the point before it gets cold.', vi: 'Cưng à, ý chính. Nói vào ý chính trước khi mì nguội.' },
        { who: 'them', en: "So I said to him. You've had everybody's cooking. You haven't had Mum's.", vi: 'Thế là em bảo anh ta. Anh ăn món của cả chợ rồi. Còn món của mẹ em thì chưa.', mood: 'pout', cg: 'amira-cg-gianna-point' },
        { who: 'other', as: 'gianna', en: 'Every Tuesday a story. The point is always at the end.', vi: 'Thứ Ba nào cũng một câu chuyện. Ý chính lúc nào cũng nằm ở cuối.' },
        { who: 'them', en: "Mum will ask a hundred questions. I'll translate the nice ones.", vi: 'Mẹ sẽ hỏi cả trăm câu. Em chỉ dịch mấy câu dễ nghe thôi.', mood: 'happy' },
        { who: 'narr', vi: 'Gianna đặt thêm một đĩa tiramisu giữa bàn, không tính tiền. Như mọi thứ Ba.' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Gianna rót nước, chờ. Bạn nói gì?',
        options: [
          {
            id: 'amira-date-4-a',
            en: "That man is me. Sunday, at your mum's?",
            vi: 'Người đó là anh. Chủ nhật, ở nhà mẹ em nhé?',
            points: 20,
            heard: true,
            sets: ['amira-heard-point'],
            reply: [{ who: 'them', en: "Sunday. One o'clock. Come hungry. Very hungry.", vi: 'Chủ nhật. Một giờ. Nhớ đến lúc đói. Thật đói.', mood: 'happy' }],
          },
          {
            id: 'amira-date-4-b',
            act: 'joke',
            en: "Then he's a fool. Tell him Sunday, one o'clock.",
            vi: 'Vậy anh ta ngốc thật. Bảo anh ta Chủ nhật, một giờ.',
            points: 15,
            heard: true,
            sets: ['amira-heard-point'],
            reply: [{ who: 'them', en: "He is a fool. A nice one. I'll tell him.", vi: 'Ngốc thật. Mà ngốc dễ thương. Em sẽ bảo anh ta.', mood: 'love' }],
          },
          {
            id: 'amira-date-4-c',
            en: "Lucky man. Was your mum's cooking the best of all?",
            vi: 'Anh ta may thật. Món của mẹ em là ngon nhất phải không?',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "The best? He hasn't tasted it. That's my whole story.", vi: 'Ngon nhất á? Anh ta đã được nếm đâu. Cả câu chuyện của em là ở chỗ đó.', mood: 'pout' },
              { who: 'them', en: "You haven't had Mum's cooking. Not once.", vi: 'Anh chưa ăn món mẹ em nấu. Chưa lần nào.', mood: 'thinking', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Amira nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'amira-date-4-c1',
                  en: 'Then I haven\'t. Ask her if I can come on Sunday.',
                  vi: 'Vậy là anh chưa. Hỏi mẹ xem Chủ nhật anh tới được không.',
                  points: 10,
                  sets: ['amira-heard-point'],
                  reply: [{ who: 'them', en: "Sunday. She'll cook for twelve. She always does.", vi: 'Chủ nhật. Mẹ sẽ nấu cho mười hai người. Lần nào cũng thế.', mood: 'happy' }],
                },
                {
                  id: 'amira-date-4-c2',
                  en: 'Ask him if he liked her lamb.',
                  vi: 'Hỏi anh ta xem có thích món thịt cừu của mẹ em không.',
                  points: -5,
                  reply: [{ who: 'them', en: "There's no lamb, love. There's no him. It's you.", vi: 'Làm gì có thịt cừu, anh à. Cũng chẳng có anh ta nào. Là anh đấy.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'amira-date-4-d',
            en: 'Good. I hope he told her it was wonderful.',
            vi: 'Tốt. Mong là anh ta đã khen mẹ em nấu tuyệt lắm.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Told her? He's never met her. That's the point of the story.", vi: 'Khen á? Anh ta đã gặp mẹ em bao giờ đâu. Đó mới là ý chính của câu chuyện.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-5',
      title: 'Hẹn hò lần năm: bữa trưa Chủ nhật của mẹ',
      scene: 'Một giờ chiều Chủ nhật, căn hộ nhỏ của mẹ Amira gần phố Chợ. Bàn bày chín món. Mẹ cô nói rất ít tiếng Anh; Amira dịch.',
      lines: [
        { who: 'them', en: 'You heard the end of my story. You came.', vi: 'Anh nghe ra đoạn cuối câu chuyện của em. Anh tới rồi.', mood: 'love', if: 'amira-heard-point' },
        { who: 'them', en: "Gianna told you, didn't she? Never mind. You came.", vi: 'Gianna nói cho anh biết đúng không? Thôi kệ. Anh tới rồi.', mood: 'happy', unless: 'amira-heard-point' },
        { who: 'narr', vi: 'Mẹ Amira nói một tràng dài bằng tiếng của bà, tay chỉ vào bạn, rồi vào chín cái đĩa.' },
        { who: 'them', en: 'Mum says welcome. And other things. Mostly welcome.', vi: 'Mẹ bảo chào mừng anh. Và mấy chuyện khác. Chủ yếu là chào mừng.', mood: 'pout' },
        { who: 'narr', vi: 'Mẹ cô đặt trước mặt bạn một bát súp đỏ au, rồi ngồi xuống, khoanh tay chờ.' },
        { who: 'them', en: "That's the hot one. She's testing you. Everybody fails.", vi: 'Món cay nhất đấy. Mẹ đang thử anh. Ai cũng trượt.', mood: 'worried', cg: 'amira-cg-sunday-soup' },
        { who: 'narr', vi: 'Rửa bát xong, mẹ Amira cầm tay con gái, xoay xoay chiếc nhẫn vàng đá xanh trên ngón tay cô, nói gì đó.' },
        { who: 'them', en: "Mum says the ring's loose. She says it every Sunday.", vi: 'Mẹ bảo cái nhẫn lỏng. Chủ nhật nào mẹ cũng nói thế.', mood: 'thinking' },
        { who: 'them', en: 'It was her mum\'s. She put it on my hand the day I opened the stall.', vi: 'Nó là nhẫn của bà ngoại em. Mẹ đeo nó vào tay em hôm em mở sạp.', mood: 'moved' },
      ],
      choice: {
        after: 5,
        q: 'Mẹ Amira nhìn bạn, chờ. Bạn làm gì?',
        options: [
          {
            id: 'amira-date-5-a',
            en: "That was wonderful. Could I have some more?",
            vi: 'Ngon tuyệt. Cho anh xin thêm một bát được không?',
            points: 20,
            reply: [
              { who: 'narr', vi: 'Bát súp đã hết sạch. Mẹ Amira nhìn cái bát rỗng, rồi cười lần đầu tiên trong ngày.' },
              { who: 'them', en: "She says you're too thin. But you'll do.", vi: 'Mẹ bảo anh gầy quá. Nhưng được đấy.', mood: 'happy' },
            ],
          },
          {
            id: 'amira-date-5-b',
            en: 'Can you ask her to teach me how to make it?',
            vi: 'Em hỏi giúp mẹ dạy anh nấu món này được không?',
            points: 15,
            reply: [{ who: 'them', en: "She says yes. She says nobody's ever asked.", vi: 'Mẹ bảo được. Mẹ bảo chưa ai từng hỏi.', mood: 'surprised' }],
          },
          {
            id: 'amira-date-5-c',
            en: 'Could I have some water first, please?',
            vi: 'Cho anh xin ít nước trước được không?',
            points: 5,
            reply: [{ who: 'them', en: "She says water makes it worse. She's right.", vi: 'Mẹ bảo uống nước còn cay hơn. Mẹ nói đúng đấy.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-6',
      title: 'Hẹn hò lần sáu: bài hát mưa',
      scene: 'Tối thứ Sáu, mưa lất phất trên phố Chợ. Jonah đứng dưới mái hiên tiệm Poppy, ôm đàn, cái mũ ngửa dưới chân.',
      lines: [
        { who: 'other', as: 'jonah', en: "This one's slow. It's about the rain. Seems fair tonight.", vi: 'Bài này chậm. Về cơn mưa. Tối nay hát là hợp.' },
        { who: 'them', en: 'Jonah plays this one every time it rains. I know all the words.', vi: 'Trời mưa là Jonah hát bài này. Em thuộc hết lời.', mood: 'happy' },
        { who: 'narr', vi: 'Amira đứng sát vào bạn dưới mái hiên, hát theo khe khẽ, sai lời ở câu thứ hai.', cg: 'amira-cg-rain-song' },
        { who: 'them', en: "I don't know all the words. I know the first four.", vi: 'Em không thuộc hết đâu. Em thuộc bốn chữ đầu.', mood: 'pout' },
        { who: 'narr', vi: 'Hết bài, Amira lục túi lấy một nắm xu, thả vào mũ Jonah, rồi vẩy vẩy bàn tay cho khô.' },
        { who: 'other', as: 'jonah', en: "Thanks, Amira. Second verse next time. I'm still writing it.", vi: 'Cảm ơn Amira. Lần sau có đoạn hai. Tôi vẫn đang viết.' },
        { who: 'them', en: 'Walk me home? Slowly. I like it when it rains.', vi: 'Đưa em về nhé? Đi chậm thôi. Em thích lúc trời mưa.', mood: 'love' },
        { who: 'narr', vi: 'Hai người đi chậm qua phố Chợ ướt, tay Amira đút trong túi áo bạn cho ấm.' },
      ],
      choice: {
        after: 3,
        q: 'Mưa nặng hạt hơn. Bạn làm gì?',
        options: [
          {
            id: 'amira-date-6-a',
            en: 'Come closer. Have my coat.',
            vi: 'Lại gần đây. Khoác áo anh vào.',
            points: 20,
            reply: [{ who: 'them', en: 'Your coat smells of my stall. Cumin. I like that.', vi: 'Áo anh có mùi sạp của em. Mùi thì là. Em thích.', mood: 'love' }],
          },
          {
            id: 'amira-date-6-b',
            en: 'Sing the rest anyway. Make up the words.',
            vi: 'Cứ hát nốt đi. Tự chế lời cũng được.',
            points: 15,
            reply: [{ who: 'them', en: "Rain, rain, Hal's ice is in my cinnamon. Like that?", vi: 'Mưa ơi, mưa à, đá của Hal chảy vào quế của em. Kiểu vậy hả?', mood: 'happy' }],
          },
          {
            id: 'amira-date-6-c',
            en: "Let's run for Gianna's before we get soaked.",
            vi: 'Mình chạy sang quán Gianna đi, kẻo ướt hết.',
            points: 5,
            reply: [{ who: 'them', en: 'Not yet. One more song. Then we run.', vi: 'Chưa. Thêm một bài nữa. Rồi hẵng chạy.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-7',
      title: 'Hẹn hò lần bảy: sạp đóng cửa',
      scene: 'Sáng thứ Bảy, giờ chợ đông nhất. Sạp gia vị của Amira kéo bạt kín, treo tấm bìa "Đóng cửa". Bên trong, bao gia vị nào cũng bị đổ ra.',
      // branching, her crisis (docs/romance-branching.md §15): her mum's ring is gone, and she won't tell her mum till it
      // is back on her hand. She starts, as always, with a story (the glove at eleven). The key line (5) turns on
      // wanna / won't: heard as "I wanna tell Mum", taking her to her mum now (or handing her a phone) is the miss, as warm
      // as the right answers. Walking out after the second chance is the only way she ends it (with the bond low).
      // `amira-searched`: he stayed and looked; `amira-left-at-gate`: he went
      lines: [
        { who: 'other', as: 'hal', en: "She's been under there since six. Not one word to me.", vi: 'Cô ấy chui dưới đó từ sáu giờ. Không nói với tôi câu nào.' },
        { who: 'them', en: 'When I was eleven, I lost a glove on my first day of school.', vi: 'Hồi em mười một tuổi, ngày đầu đi học em làm mất một chiếc găng tay.', mood: 'sad' },
        { who: 'them', en: "I didn't have the English to ask. So I walked home with one cold hand.", vi: 'Em không biết tiếng Anh để hỏi. Thế là em đi bộ về nhà, một bàn tay lạnh cóng.', mood: 'sad' },
        { who: 'narr', vi: 'Amira chìa bàn tay ra. Ngón tay trống trơn, chỉ còn một vệt da nhạt màu nơi chiếc nhẫn từng nằm.', cg: 'amira-cg-empty-finger' },
        { who: 'them', en: "Mum's ring. It's gone. I've looked in every sack. Twice.", vi: 'Nhẫn của mẹ. Mất rồi. Em lục từng bao. Hai lần.', mood: 'sad' },
        { who: 'them', en: "And I won't tell Mum. Not until it's back on my hand.", vi: 'Và em sẽ không nói với mẹ. Chừng nào nó chưa về lại tay em.', mood: 'sad' },
        { who: 'narr', vi: 'Trưa, Jonah hát ở góc chợ như mọi ngày. Bạn kéo Amira tới, len qua đám đông.' },
        { who: 'other', as: 'jonah', en: 'Small, gold, a green stone? It came in during the rain song.', vi: 'Nhỏ, vàng, đá xanh lá à? Nó rơi vào mũ tôi lúc hát bài mưa.' },
        { who: 'them', en: 'Jonah! I could kiss your hat. Your whole hat.', vi: 'Jonah! Em hôn cái mũ của anh được đấy. Hôn cả cái mũ.', mood: 'moved' },
      ],
      choice: {
        after: 5,
        hear: [5],
        q: 'Hal đứng ngoài tấm bạt, chờ. Bạn nói gì?',
        options: [
          {
            id: 'amira-date-7-a',
            en: "Then we don't tell her. We find it. Where were you last night?",
            vi: 'Vậy mình chưa nói. Mình đi tìm. Tối qua em ở đâu?',
            points: 25,
            heard: true,
            sets: ['amira-searched'],
            reply: [
              { who: 'them', en: "Last night? Gianna's. Then the rain. Then Jonah.", vi: 'Tối qua á? Quán Gianna. Rồi trời mưa. Rồi Jonah.', mood: 'thinking' },
              { who: 'narr', vi: 'Hai người cùng nhớ ra một lúc: nắm xu, bàn tay ướt, cái mũ ngửa dưới chân Jonah.' },
            ],
          },
          {
            id: 'amira-date-7-b',
            act: 'stay',
            vi: 'Chui vào dưới tấm bạt, ngồi xuống sàn cạnh cô, bắt đầu nhặt từng nắm thì là vào bao.',
            points: 20,
            heard: true,
            sets: ['amira-searched'],
            reply: [{ who: 'them', en: "You didn't tell me to ring her. Thank you. Now think. Last night.", vi: 'Anh không bảo em gọi cho mẹ. Cảm ơn anh. Giờ nghĩ đi. Tối qua.', mood: 'moved' }],
          },
          {
            id: 'amira-date-7-c',
            en: "Then let's tell her now. I'll come with you. She'll understand.",
            vi: 'Vậy mình đi nói với mẹ ngay. Anh đi cùng em. Mẹ sẽ hiểu.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Tell her? I said I won't. Not like this.", vi: 'Nói với mẹ á? Em bảo là em không nói mà. Không phải thế này.', mood: 'pout' },
              { who: 'them', en: "I won't tell her. Not till I find it.", vi: 'Em sẽ không nói với mẹ. Chừng nào em chưa tìm thấy nó.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Amira nói lại, chậm hơn. Bạn làm gì?',
              options: [
                {
                  id: 'amira-date-7-c1',
                  en: "Sorry. Then we find it first. Where were you last night?",
                  vi: 'Anh xin lỗi. Vậy mình tìm nó trước. Tối qua em ở đâu?',
                  points: 12,
                  sets: ['amira-searched'],
                  reply: [{ who: 'them', en: "Gianna's. Then the rain. Then Jonah. Oh.", vi: 'Quán Gianna. Rồi trời mưa. Rồi Jonah. Ôi.', mood: 'surprised' }],
                },
                {
                  id: 'amira-date-7-c2',
                  act: 'leave',
                  vi: 'Bảo cô cứ bình tĩnh, mai gặp lại, rồi vén bạt bước ra ngoài.',
                  points: -10,
                  sets: ['amira-left-at-gate'],
                  ends: 'part',
                  reply: [
                    { who: 'them', en: "Don't come up on Saturday. I'll find it on my own.", vi: 'Thứ Bảy anh đừng lên nữa. Em tự tìm một mình.', mood: 'sad', if: 'bond-low' },
                    { who: 'narr', vi: 'Tấm bạt khép lại sau lưng bạn. Bên trong, Amira bắt đầu đếm lại từng bao.', if: 'bond-low' },
                    { who: 'narr', vi: 'Bạn ra tới góc phố thì nghe tiếng cô gọi với theo qua tấm bạt.', unless: 'bond-low' },
                    { who: 'them', en: "Go on, then. I'm good at walking home with one cold hand.", vi: 'Thì anh đi đi. Đi về với một bàn tay lạnh thì em quen rồi.', mood: 'sad', unless: 'bond-low' },
                  ],
                },
              ],
            },
          },
          {
            id: 'amira-date-7-d',
            en: 'Then ring her now. Here, use my phone.',
            vi: 'Vậy gọi cho mẹ ngay đi. Đây, dùng máy anh.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Ring her? No. I said I won\'t tell her yet.', vi: 'Gọi cho mẹ á? Không. Em bảo là em chưa nói mà.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-date-8',
      title: 'Hẹn hò lần tám: Chủ nhật, không vòng vo',
      scene: 'Chủ nhật. Chiếc nhẫn đã được thu nhỏ lại, nằm chặt trên ngón tay Amira. Trên bàn ăn nhà mẹ cô có chín cái đĩa, và một bát súp đỏ đặt sẵn trước chỗ bạn.',
      // her wound paid off: she tells her mum straight, and her mum counted the boats too. Date 3 (`amira-fourteen`) and
      // date 7 (`amira-searched`) remembered; `amira-date-8-a`: her mum taught him a sentence (the proposal)
      lines: [
        { who: 'them', en: "I'm telling Mum. All of it. No story first.", vi: 'Em sẽ kể với mẹ. Hết. Không kể vòng vo trước.', mood: 'neutral', cg: 'amira-cg-no-story' },
        { who: 'narr', vi: 'Amira nói bằng tiếng của mẹ, chậm và thẳng: chiếc nhẫn, cái mũ của Jonah, một sáng thứ Bảy lục tung sạp. Mẹ cô nghe hết, không ngắt lời.' },
        { who: 'them', en: 'She knew. Hal sent her a mackerel and the whole story.', vi: 'Mẹ biết rồi. Hal gửi mẹ một con cá thu, kèm nguyên câu chuyện.', mood: 'pout' },
        { who: 'narr', vi: 'Rồi mẹ cô nói một tràng dài. Amira nghe, rồi im rất lâu.' },
        { who: 'them', en: 'Our first day here, she said count the boats so I wouldn\'t see her cry.', vi: 'Ngày đầu tới đây, mẹ bảo em đếm thuyền là để em không thấy mẹ khóc.', mood: 'moved' },
        { who: 'them', en: 'She was counting too. Fourteen. All these years, I thought I was the only one.', vi: 'Mẹ cũng đếm. Mười bốn chiếc. Bao năm nay em cứ tưởng chỉ có mình em đếm.', mood: 'moved', if: 'amira-fourteen' },
        { who: 'them', en: 'She was counting too. All these years, I thought I was the only scared one.', vi: 'Mẹ cũng đếm. Bao năm nay em cứ tưởng chỉ có mình em sợ.', mood: 'moved', unless: 'amira-fourteen' },
        { who: 'them', en: "Thank you for looking with me. And for not making me ring her.", vi: 'Cảm ơn anh đã cùng em đi tìm. Và đã không bắt em gọi cho mẹ.', mood: 'love', if: 'amira-searched' },
        { who: 'them', en: "Next time I lose something, stay. Even if I'm cross.", vi: 'Lần sau em có làm mất gì, anh ở lại nhé. Kể cả khi em đang cáu.', mood: 'sad', unless: 'amira-searched' },
      ],
      choice: {
        after: 6,
        q: 'Mẹ Amira quay sang nhìn bạn. Bạn làm gì?',
        options: [
          {
            id: 'amira-date-8-a',
            en: 'Ask her to teach me one sentence. In her words.',
            vi: 'Em nhờ mẹ dạy anh một câu. Bằng tiếng của mẹ.',
            points: 20,
            reply: [
              { who: 'narr', vi: 'Mẹ cô dạy bạn một câu. Bạn nói sai ba lần; lần thứ tư, bà gật đầu.' },
              { who: 'them', en: "You said it right. She won't tell me what it means.", vi: 'Anh nói đúng rồi. Mẹ không chịu nói cho em biết nó nghĩa là gì.', mood: 'surprised' },
            ],
          },
          {
            id: 'amira-date-8-b',
            en: 'Tell her thank you. For the boats, and for you.',
            vi: 'Em nói với mẹ là anh cảm ơn. Vì mấy chiếc thuyền, và vì em.',
            points: 15,
            reply: [{ who: 'them', en: "She says you're welcome. She's crying again. It's a good cry.", vi: 'Mẹ bảo không có gì. Mẹ lại khóc rồi. Khóc vui thôi.', mood: 'love' }],
          },
          {
            id: 'amira-date-8-c',
            en: 'And now the ring fits. A happy ending.',
            vi: 'Giờ thì nhẫn vừa rồi. Một cái kết có hậu.',
            points: 5,
            reply: [{ who: 'them', en: "It isn't an ending, love. It's a Sunday.", vi: 'Đâu phải cái kết, anh à. Chỉ là một ngày Chủ nhật.', mood: 'thinking' }],
          },
        ],
      },
    },
  ],
  // a second courtship after the crisis's break-up (Suitor.again): he walked out from under the tarp and she ended it;
  // she found the ring and told her mum alone, and never had date 8 with him, so this stands in for the first date's
  // replay
  again: [
    {
      id: 'amira-again-1',
      title: 'Hẹn hò lại: một bàn tay lạnh',
      scene: 'Mấy tuần sau. Bạn đứng trước sạp gia vị lúc chợ vãn. Hal thấy bạn trước, hắng giọng rất to.',
      if: 'amira-left-at-gate',
      unless: 'amira-date-8',
      lines: [
        { who: 'other', as: 'hal', en: 'Amira. Him. With a face like a wet cod.', vi: 'Amira. Anh ta kìa. Mặt như con cá tuyết ướt.' },
        { who: 'them', en: 'Jonah found the ring. I told Mum myself. All of it.', vi: 'Jonah tìm ra chiếc nhẫn. Em tự kể với mẹ. Hết mọi chuyện.', mood: 'happy' },
        { who: 'them', en: "I walked home with one cold hand again. I'd rather not, next time.", vi: 'Em lại đi về với một bàn tay lạnh. Lần sau thì em không muốn thế.', mood: 'sad' },
        { who: 'narr', vi: 'Amira xoay chiếc nhẫn đã thu nhỏ trên ngón tay, nhìn bạn rất lâu.' },
        { who: 'them', en: 'Close your eyes. Smell this one. Go on.', vi: 'Nhắm mắt lại. Ngửi cái này. Thử đi.', mood: 'thinking' },
        { who: 'them', en: 'Cardamom. You always get cardamom. Come on Sunday. Mum asks.', vi: 'Bạch đậu khấu. Lần nào anh cũng đoán trúng. Chủ nhật tới nhé. Mẹ hỏi đấy.', mood: 'love' },
      ],
      choice: {
        after: 3,
        q: 'Amira chờ, tay vẫn xoay chiếc nhẫn. Bạn nói gì?',
        options: [
          {
            id: 'amira-again-1-a',
            en: "I'm sorry I walked away. I should have stayed under that tarp.",
            vi: 'Anh xin lỗi vì đã bỏ đi. Đáng ra anh phải ở lại dưới tấm bạt đó.',
            points: 15,
            reply: [{ who: 'them', en: 'Yes. It was cold under there.', vi: 'Ừ. Dưới đó lạnh lắm.', mood: 'pout' }],
          },
          {
            id: 'amira-again-1-b',
            en: "You told her yourself? Amira, that's wonderful.",
            vi: 'Em tự kể với mẹ à? Amira, tuyệt quá.',
            points: 10,
            reply: [{ who: 'them', en: 'It was. Mum cried. Then she fed me.', vi: 'Tuyệt thật. Mẹ khóc. Rồi mẹ cho em ăn.', mood: 'happy' }],
          },
          {
            id: 'amira-again-1-c',
            en: 'Can I come up on Saturdays again?',
            vi: 'Thứ Bảy anh lên lại được không?',
            points: 5,
            reply: [{ who: 'them', en: 'Saturdays are busy. Ask me again on a quiet day.', vi: 'Thứ Bảy bận lắm. Hôm nào vắng khách thì hỏi lại em.', mood: 'thinking' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'amira-proposal',
    title: 'Không vòng vo',
    scene: 'Chiều muộn ở bậc thang bến phà, nơi Amira đếm mười bốn chiếc thuyền năm mười một tuổi. Thuyền trưởng Odile buộc xong chuyến cuối, đi lên dốc, không ngoái lại.',
    // asked again after a "not yet" (`amira-proposal-later`): her first line changes. In her mum's words when her mum
    // taught him a sentence on date 8 (`amira-date-8-a`)
    lines: [
      { who: 'them', en: "The steps again. You're quiet. You're never quiet. What is it?", vi: 'Lại là mấy bậc thang này. Anh im lặng. Anh có bao giờ im lặng đâu. Chuyện gì thế?', mood: 'thinking', unless: 'amira-proposal-later' },
      { who: 'them', en: 'The steps again. You came back. I promised to say it straight.', vi: 'Lại là mấy bậc thang này. Anh quay lại. Em đã hứa sẽ nói thẳng.', mood: 'worried', if: 'amira-proposal-later' },
      { who: 'narr', vi: 'Bạn nói câu mẹ cô đã dạy, bằng tiếng của mẹ cô. Amira đứng sững.', if: 'amira-date-8-a' },
      { who: 'them', en: "That's Mum's sentence. She taught you that? She told me it was about soup.", vi: 'Đó là câu của mẹ. Mẹ dạy anh câu đó á? Mẹ bảo em đó là câu về món súp.', mood: 'surprised', if: 'amira-date-8-a' },
      { who: 'you', en: 'And in English. Will you marry me?', vi: 'Còn bằng tiếng Anh. Em lấy anh nhé?', if: 'amira-date-8-a' },
      { who: 'you', en: 'No story this time, Amira. Just the question. Will you marry me?', vi: 'Lần này không có câu chuyện nào, Amira. Chỉ có một câu hỏi. Em lấy anh nhé?', unless: 'amira-date-8-a' },
      { who: 'narr', vi: 'Bạn đặt một chiếc hộp nhỏ vào lòng bàn tay trái của cô.' },
      { who: 'them', en: "My mum's ring is on this hand. Yours can have the other one.", vi: 'Nhẫn của mẹ em ở tay này. Nhẫn của anh sẽ ở tay kia.', mood: 'moved', cg: 'amira-cg-two-rings' },
      { who: 'them', en: 'Yes. No story. Just yes.', vi: 'Đồng ý. Không vòng vo. Chỉ đồng ý thôi.', mood: 'love' },
      { who: 'other', as: 'odile', en: "I wasn't looking. Congratulations, both of you.", vi: 'Tôi có nhìn đâu. Chúc mừng cả hai.' },
    ],
  },
  // the endings by the route's bond (docs/romance-branching.md §3): `good` when it is high, `later` (a gentle "not yet")
  // when it is low; the usual proposal above in between, and after a "not yet" once a make-up date was heard
  endings: {
    good: {
      id: 'amira-proposal-good',
      title: 'Không vòng vo',
      scene: 'Chiều muộn ở bậc thang bến phà, nơi Amira đếm mười bốn chiếc thuyền năm mười một tuổi. Thuyền trưởng Odile buộc xong chuyến cuối, đi lên dốc, không ngoái lại.',
      lines: [
        { who: 'them', en: "The steps again. You're quiet. You're never quiet. What is it?", vi: 'Lại là mấy bậc thang này. Anh im lặng. Anh có bao giờ im lặng đâu. Chuyện gì thế?', mood: 'thinking' },
        { who: 'narr', vi: 'Bạn nói câu mẹ cô đã dạy, bằng tiếng của mẹ cô. Sau quầy vé bến phà, có ai đó hít vào rất khẽ.', if: 'amira-date-8-a' },
        { who: 'you', en: 'And in English. Will you marry me?', vi: 'Còn bằng tiếng Anh. Em lấy anh nhé?', if: 'amira-date-8-a' },
        { who: 'you', en: 'No story this time, Amira. Just the question. Will you marry me?', vi: 'Lần này không có câu chuyện nào, Amira. Chỉ có một câu hỏi. Em lấy anh nhé?', unless: 'amira-date-8-a' },
        { who: 'them', en: "My mum's ring is on this hand. Yours can have the other one.", vi: 'Nhẫn của mẹ em ở tay này. Nhẫn của anh sẽ ở tay kia.', mood: 'moved', cg: 'amira-cg-two-rings' },
        { who: 'narr', vi: 'Mẹ Amira bước ra từ sau quầy vé, Nora theo sau, bế bé Maya. Hal xách một con cá thu thắt nơ.' },
        { who: 'them', en: 'Mum? Nora? Hal brought a fish. Who told everybody?', vi: 'Mẹ? Nora? Hal còn mang cả cá. Ai kể cho cả làng thế?', mood: 'surprised' },
        { who: 'narr', vi: 'Mẹ cô giơ tay lên, đếm bằng tiếng Anh, chậm từng chữ: "One. Two." Rồi bà chỉ vào con gái.' },
        { who: 'them', en: "Mum's counting in English. That's two yeses. Yes, and yes!", vi: 'Mẹ đếm bằng tiếng Anh kìa. Thế là hai lần đồng ý. Đồng ý, và đồng ý!', mood: 'moved' },
      ],
    },
    later: {
      id: 'amira-proposal-later',
      title: 'Không vòng vo',
      scene: 'Chiều muộn ở bậc thang bến phà, nơi Amira đếm mười bốn chiếc thuyền năm mười một tuổi. Thuyền trưởng Odile buộc xong chuyến cuối, đi lên dốc, không ngoái lại.',
      lines: [
        { who: 'them', en: "The steps again. You're quiet. You're never quiet. What is it?", vi: 'Lại là mấy bậc thang này. Anh im lặng. Anh có bao giờ im lặng đâu. Chuyện gì thế?', mood: 'thinking' },
        { who: 'narr', vi: 'Bạn mở hộp nhẫn. Amira nhìn chiếc nhẫn, rồi nhìn xuống mặt nước rất lâu.' },
        { who: 'you', en: 'Will you marry me, Amira?', vi: 'Amira, em lấy anh nhé?' },
        { who: 'them', en: "I love you. I'll say that one straight.", vi: 'Em yêu anh. Câu đó thì em nói thẳng.', mood: 'love' },
        { who: 'them', en: 'But that Saturday, under the tarp, you walked away. I walked home cold.', vi: 'Nhưng sáng thứ Bảy đó, dưới tấm bạt, anh bỏ đi. Em lại đi về một mình, lạnh cóng.', mood: 'sad', if: 'amira-left-at-gate' },
        { who: 'them', en: 'But I tell you stories, and you still answer the story, not the end.', vi: 'Nhưng em kể chuyện, còn anh vẫn trả lời câu chuyện, chứ không phải đoạn cuối.', mood: 'sad', unless: 'amira-left-at-gate' },
        { who: 'narr', vi: 'Amira đóng hộp nhẫn lại, đặt vào tay bạn, rồi nắm cả bàn tay bạn trong hai tay mình.' },
        { who: 'them', en: "Ask me again. I'll say it straight. You listen to the end.", vi: 'Hỏi lại em nhé. Em sẽ nói thẳng. Anh nghe tới cuối.', mood: 'love' },
      ],
    },
  },
  // after a "not yet": make-up dates, one a day, each with a key line; one heard right and the ring may come back
  // three days after the "not yet" (else three days after the second)
  mends: [
    {
      id: 'amira-mend-1',
      title: 'Mười sáu hũ nghệ tây',
      scene: 'Sáng thứ Ba. Amira xếp hũ nghệ tây vào một thùng gỗ, chuẩn bị mang sang quán Gianna.',
      // the key line (2) turns on a number: sixteen jars, not sixty
      lines: [
        { who: 'them', en: "Morning. I've been thinking about the ring. Quite a lot.", vi: 'Chào anh. Em nghĩ về chiếc nhẫn. Khá nhiều.', mood: 'worried' },
        { who: 'you', en: 'Me too. Can I help with anything?', vi: 'Anh cũng vậy. Anh giúp gì được không?' },
        { who: 'them', en: "You can. Carry sixteen jars to Gianna's with me. Then we talk.", vi: 'Được. Khiêng giúp em mười sáu hũ sang quán Gianna. Rồi mình nói chuyện.', mood: 'thinking' },
        { who: 'narr', vi: 'Hai người khiêng thùng gỗ qua phố Chợ. Gianna đứng chờ ở cửa, tay chống nạnh.' },
        { who: 'other', as: 'gianna', en: 'Twenty-eight a jar! Thief! Sit down, both of you.', vi: 'Hai mươi tám một hũ! Đồ ăn cướp! Ngồi xuống, cả hai đứa.' },
        { who: 'them', en: 'Not yet was me, walking home with one cold hand.', vi: 'Câu "chưa" hôm đó là em, đang đi về với một bàn tay lạnh.', mood: 'sad' },
        { who: 'them', en: 'Ask me again soon. My hands are warm now.', vi: 'Sớm hỏi lại em nhé. Giờ tay em ấm rồi.', mood: 'love', if: 'amira-mend-1-d' },
        { who: 'them', en: "Same time Thursday? Gianna wants more saffron. She'll shout again.", vi: 'Thứ Năm giờ này nhé? Gianna muốn thêm nghệ tây. Bà ấy sẽ lại la.', mood: 'happy', unless: 'amira-mend-1-d' },
      ],
      choice: {
        after: 2,
        hear: [2],
        q: 'Amira đẩy thùng gỗ về phía bạn. Bạn nói gì?',
        options: [
          {
            id: 'amira-mend-1-d',
            en: "Sixteen. I'll take eight, you take eight.",
            vi: 'Mười sáu. Anh cầm tám, em cầm tám.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'Eight each. You count like me now.', vi: 'Mỗi người tám hũ. Giờ anh đếm giống em rồi.', mood: 'happy' }],
          },
          {
            id: 'amira-mend-1-e',
            en: "Sixty jars? I'll borrow Hal's trolley.",
            vi: 'Sáu mươi hũ á? Để anh mượn xe đẩy của Hal.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Sixty? Gianna would faint. Then shout.', vi: 'Sáu mươi á? Gianna sẽ ngất. Rồi la.', mood: 'pout' },
              { who: 'them', en: 'Sixteen jars. Ten and six. One box.', vi: 'Mười sáu hũ. Mười với sáu. Một thùng.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Amira nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'amira-mend-1-e1',
                  en: "Sorry. Sixteen, one box. I'll take the heavy end.",
                  vi: 'Xin lỗi em. Mười sáu, một thùng. Anh khiêng đầu nặng.',
                  points: 8,
                  reply: [{ who: 'them', en: 'The heavy end. Good man.', vi: 'Đầu nặng. Giỏi lắm.', mood: 'happy' }],
                },
                {
                  id: 'amira-mend-1-e2',
                  en: "Let's take a few now and come back for the rest.",
                  vi: 'Mình mang một ít trước, rồi quay lại lấy chỗ còn lại.',
                  points: -5,
                  reply: [{ who: 'them', en: "There is no rest, love. It's one box.", vi: 'Làm gì có chỗ còn lại, anh à. Có một thùng thôi.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'amira-mend-1-f',
            en: "Sixty? Then we'll need all morning.",
            vi: 'Sáu mươi á? Vậy mất cả buổi sáng.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Sixty? I said sixteen. One box. Ten minutes.', vi: 'Sáu mươi á? Em bảo mười sáu mà. Một thùng. Mười phút.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-mend-2',
      title: 'Chuyến phà cuối',
      scene: 'Chiều tối ở bến phà. Amira cầm hai tấm vé chuyến vòng quanh vịnh của thuyền trưởng Odile.',
      // the key line (1) turns on the time: ten to eight, not ten past
      lines: [
        { who: 'them', en: "Two tickets. Odile's last crossing. I've never been on it.", vi: 'Hai tấm vé. Chuyến cuối của bà Odile. Em chưa đi chuyến đó bao giờ.', mood: 'happy' },
        { who: 'them', en: 'It goes at ten to eight. Odile never waits, not even for me.', vi: 'Phà chạy lúc tám giờ kém mười. Bà Odile chẳng bao giờ chờ ai, kể cả em.', mood: 'thinking' },
        { who: 'narr', vi: 'Phà rời bến đúng tám giờ kém mười. Bà Odile không nhìn ai, nhưng đẩy cho hai người hai cốc trà nóng.' },
        { who: 'other', as: 'odile', en: 'Fourteen boats out tonight, Amira. I counted them for you.', vi: 'Tối nay có mười bốn chiếc thuyền ngoài vịnh, Amira. Tôi đếm hộ cô rồi.', if: 'amira-fourteen' },
        { who: 'other', as: 'odile', en: "Sit by the rail, you two. The tea's on the house.", vi: 'Ngồi cạnh lan can đi, hai người. Trà tôi mời.', unless: 'amira-fourteen' },
        { who: 'them', en: "Ask me again soon. I'll say yes before you finish.", vi: 'Sớm hỏi lại em nhé. Anh chưa nói hết câu em đã đồng ý rồi.', mood: 'love' },
      ],
      choice: {
        after: 1,
        hear: [1],
        q: 'Amira đưa bạn một tấm vé. Bạn nói gì?',
        options: [
          {
            id: 'amira-mend-2-d',
            en: "Ten to eight. I'll be on the steps at half past seven.",
            vi: 'Tám giờ kém mười. Bảy rưỡi anh có mặt ở bậc thang.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'Half past seven. Good. Early is my favourite time.', vi: 'Bảy rưỡi. Được. Đến sớm là giờ em thích nhất.', mood: 'happy' }],
          },
          {
            id: 'amira-mend-2-e',
            act: 'joke',
            en: 'Ten to eight. I hold the tickets, you hold my hand.',
            vi: 'Tám giờ kém mười. Anh giữ vé, em giữ tay anh.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: 'Deal. You lose them, you swim.', vi: 'Chốt. Anh làm mất vé thì anh bơi.', mood: 'happy' }],
          },
          {
            id: 'amira-mend-2-f',
            en: "Ten past eight? Then there's time for Gianna's first.",
            vi: 'Tám giờ mười á? Vậy còn kịp ghé quán Gianna trước.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Ten past? We'd be waving at the boat.", vi: 'Tám giờ mười á? Lúc đó mình chỉ còn đứng vẫy tay chào cái phà.', mood: 'pout' },
              { who: 'them', en: 'Ten to eight. Before eight. Seven fifty.', vi: 'Tám giờ kém mười. Trước tám giờ. Bảy giờ năm mươi.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Amira nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'amira-mend-2-f1',
                  en: 'Sorry. Ten to eight. We go now, Gianna later.',
                  vi: 'Xin lỗi em. Tám giờ kém mười. Mình đi ngay, quán Gianna để sau.',
                  points: 8,
                  reply: [{ who: 'them', en: 'Now. Good. Gianna can wait. She hates waiting.', vi: 'Đi ngay. Được. Gianna chờ được. Dù bà ấy ghét chờ.', mood: 'happy' }],
                },
                {
                  id: 'amira-mend-2-f2',
                  en: "We'll make it. Odile always waits a minute.",
                  vi: 'Mình kịp mà. Bà Odile lúc nào chẳng chờ một phút.',
                  points: -5,
                  reply: [{ who: 'them', en: "She doesn't, love. That's the whole point of Odile.", vi: 'Bà ấy không chờ đâu, anh à. Bà Odile là vậy đó.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'amira-mend-2-g',
            en: "Ten past? Good, I'll finish my tea first.",
            vi: 'Tám giờ mười á? Tốt, để anh uống hết trà đã.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Ten past? Drink fast. I said ten to.', vi: 'Tám giờ mười á? Uống nhanh lên. Em bảo kém mười mà.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  vows: {
    id: 'amira-vows',
    title: 'Lời hứa ở phố biển',
    scene: 'Phố biển lúc chiều. Mẹ Amira ngồi hàng đầu, cạnh Nora bế bé Maya và Theo; Gianna, Hal, Poppy, Jonah và Sol đứng quanh.',
    // wedding-day cinema: spice / orange scarf / ferry / market language
    cinema: [
      'amira-cg-wed-stall',
      'amira-cg-wed-scarf',
      'amira-cg-wedding',
      'amira-cg-wed-rings',
      'amira-cg-wed-kiss',
      'amira-cg-wed-mum',
      'amira-cg-wed-nora',
      'amira-cg-wed-hal',
      'amira-cg-wed-jonah',
      'amira-cg-wed-toast',
      'amira-cg-wed-dance',
      'amira-cg-wed-lantern',
      'amira-cg-wed-sunset',
    ],
    lines: [
      { who: 'narr', vi: 'Jonah chơi bài hát mưa, lần này đủ cả đoạn hai. Trên trời không một gợn mây.' },
      { who: 'them', en: 'No story today. Just the point. I love you.', vi: 'Hôm nay không kể chuyện. Chỉ có ý chính thôi. Em yêu anh.', mood: 'love', cg: 'amira-cg-wedding' },
      { who: 'them', en: 'You heard the end of my very first story. I promise to keep telling them.', vi: 'Anh đã nghe ra đoạn cuối câu chuyện đầu tiên em kể. Em hứa sẽ còn kể mãi.', mood: 'moved', if: 'amira-heard-point' },
      { who: 'them', en: 'I promise to put the point first. Then the story.', vi: 'Em hứa sẽ nói ý chính trước. Rồi mới kể chuyện.', mood: 'happy', unless: 'amira-heard-point' },
      { who: 'you', en: 'I promise to listen to the whole story. Every time.', vi: 'Anh hứa sẽ nghe hết cả câu chuyện. Lần nào cũng vậy.' },
      { who: 'narr', vi: 'Mẹ Amira đứng dậy, nói một câu bằng tiếng Anh, chậm và rõ từng chữ: câu đầu tiên bà nói trước đông người như thế.' },
      { who: 'them', en: "Mum said welcome to the family. In English. She's been practising for a month.", vi: 'Mẹ nói chào mừng anh vào gia đình. Bằng tiếng Anh. Mẹ tập cả tháng nay rồi.', mood: 'moved' },
      { who: 'narr', vi: 'Nora khóc trước tiên. Hal tặng một con cá thu thắt nơ; Gianna mắng anh ta, rồi cũng bật cười.' },
    ],
  },
  daily: [
    {
      id: 'amira-daily-1',
      title: 'Thiếu một hũ',
      scene: 'Sáng sớm ở sạp gia vị. Amira đang đếm hũ nghệ tây.',
      lines: [
        { who: 'them', en: "Morning, love. I've counted the saffron. Twenty jars.", vi: 'Chào buổi sáng, anh. Em đếm nghệ tây rồi. Hai mươi hũ.', mood: 'thinking' },
        { who: 'you', en: 'Is that good?', vi: 'Thế là tốt hả em?' },
        { who: 'them', en: 'It was twenty-one last night. And Gianna came by at six.', vi: 'Tối qua là hai mươi mốt. Mà sáu giờ sáng Gianna có ghé qua.', mood: 'pout' },
      ],
    },
    {
      id: 'amira-daily-2',
      title: 'Thứ Ba của Gianna',
      scene: 'Amira xếp gói nghệ tây vào giỏ, chuẩn bị mang sang quán Gianna.',
      lines: [
        { who: 'them', en: "It's Tuesday. Gianna will shout about the saffron price today.", vi: 'Hôm nay thứ Ba. Gianna sẽ la về giá nghệ tây cho xem.', mood: 'neutral' },
        { who: 'you', en: 'Every Tuesday?', vi: 'Thứ Ba nào cũng thế à?' },
        { who: 'them', en: "Every Tuesday. Then she feeds me. I've never once paid for lunch.", vi: 'Thứ Ba nào cũng thế. Xong rồi bà ấy cho em ăn. Em chưa trả tiền bữa trưa lần nào.', mood: 'happy' },
      ],
    },
    {
      id: 'amira-daily-3',
      title: 'Bữa Chủ nhật của mẹ',
      scene: 'Amira đưa bạn một mẩu giấy nhỏ, nét chữ của mẹ cô.',
      lines: [
        { who: 'them', en: "Mum's cooking for us on Sunday. She asks what you don't eat.", vi: 'Chủ nhật mẹ nấu cho hai đứa mình. Mẹ hỏi anh không ăn được món gì.', mood: 'happy' },
        { who: 'you', en: 'Tell her I eat everything.', vi: 'Bảo mẹ là anh ăn được hết.' },
        { who: 'them', en: "Don't say that to her. She'll test it.", vi: 'Đừng nói thế với mẹ. Mẹ sẽ thử thật đấy.', mood: 'worried' },
      ],
    },
    {
      id: 'amira-daily-4',
      title: 'Quế vị cá',
      scene: 'Amira nhấc một bao quế lên, nhăn mặt nhìn sang sạp của Hal.',
      lines: [
        { who: 'them', en: "Hal's ice box is leaking again. My cinnamon smells of fish.", vi: 'Thùng đá của Hal lại rỉ nước. Quế của em bốc mùi cá.', mood: 'pout' },
        { who: 'you', en: 'Do you want me to talk to him?', vi: 'Em có muốn anh nói chuyện với anh ấy không?' },
        { who: 'them', en: "No, I like shouting at him. It's our thing.", vi: 'Thôi, em thích tự mắng anh ta. Chuyện riêng của hai sạp đấy.', mood: 'happy' },
      ],
    },
    {
      id: 'amira-daily-5',
      title: 'Đếm bằng ngón tay',
      scene: 'Chiều, Amira ngồi trên chiếc ghế đẩu sau sạp, xòe hai bàn tay ra nhìn.',
      lines: [
        { who: 'them', en: 'A customer asked me to add up six things today.', vi: 'Hôm nay có bà khách nhờ em cộng sáu món.', mood: 'thinking' },
        { who: 'them', en: 'I did it on my fingers. She laughed. I did not.', vi: 'Em cộng bằng ngón tay. Bà ấy cười. Em thì không.', mood: 'pout' },
        { who: 'them', en: 'And the sum was right, of course. It always is.', vi: 'Mà tính đúng nhé, tất nhiên. Lúc nào chẳng đúng.', mood: 'happy' },
      ],
      choice: {
        after: 1,
        q: 'Bạn nói gì với Amira?',
        options: [
          {
            id: 'amira-daily-5-a',
            en: "Your fingers have never been wrong. That's what counts.",
            vi: 'Ngón tay em chưa sai bao giờ. Thế mới đáng kể.',
            points: 20,
            reply: [{ who: 'them', en: "That's what counts. Oh, you made a joke. I like it.", vi: 'Thế mới đáng kể. Ôi, anh chơi chữ đấy à. Em thích.', mood: 'happy' }],
          },
          {
            id: 'amira-daily-5-b',
            en: "Next time, I'll count with you.",
            vi: 'Lần sau anh đếm cùng em.',
            points: 15,
            reply: [{ who: 'them', en: "Then we'll have twenty fingers. Perfect.", vi: 'Thế là mình có hai mươi ngón. Hoàn hảo.', mood: 'love' }],
          },
          {
            id: 'amira-daily-5-c',
            en: 'Maybe just use a calculator?',
            vi: 'Hay em dùng máy tính cho xong?',
            points: 0,
            reply: [{ who: 'them', en: "Mrs Long said that too. I didn't listen to her either.", vi: 'Cô Long cũng nói vậy. Em cũng chẳng nghe cô.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'amira-daily-6',
      title: 'Sạp nhỏ bên cạnh',
      scene: 'Cuối ngày, Amira đứng chống nạnh nhìn dãy sạp trên phố Chợ.',
      lines: [
        { who: 'them', en: 'Whoever owns the little stall next to mine sold six jars today.', vi: 'Ai đó có cái sạp nhỏ cạnh sạp em, hôm nay bán được sáu hũ.', mood: 'thinking' },
        { who: 'you', en: 'You counted their jars too?', vi: 'Em đếm cả hũ của sạp người ta à?' },
        { who: 'them', en: 'Of course. I count everything on this street. Even the pigeons.', vi: 'Tất nhiên. Em đếm mọi thứ trên con phố này. Cả bồ câu.', mood: 'happy' },
      ],
    },
    {
      id: 'amira-daily-7',
      title: 'Bé Maya và hạt tiêu',
      scene: 'Amira vừa tiễn Nora và bé Maya đi, tay còn cầm hũ tiêu.',
      lines: [
        { who: 'them', en: 'Nora brought Maya to the stall. She sneezed at the pepper.', vi: 'Nora bế Maya tới sạp. Con bé hắt hơi vì hạt tiêu.', mood: 'surprised' },
        { who: 'you', en: 'Oh no. Is she all right?', vi: 'Ôi. Con bé có sao không?' },
        { who: 'them', en: 'She laughed. Then sneezed again. Then laughed. Twice each.', vi: 'Con bé cười. Rồi lại hắt hơi. Rồi lại cười. Mỗi thứ hai lần.', mood: 'happy' },
      ],
    },
    {
      id: 'amira-daily-8',
      title: 'Mùi của nhà',
      scene: 'Chợ tan. Bạn phụ Amira kéo tấm bạt che sạp xuống.',
      lines: [
        { who: 'them', en: "You smell of cumin. That means you've been here too long.", vi: 'Người anh thơm mùi thì là. Nghĩa là anh ở đây lâu quá rồi.', mood: 'happy' },
        { who: 'you', en: 'Is that a bad thing?', vi: 'Thế là không hay à?' },
        { who: 'them', en: "No. It means you're home.", vi: 'Không. Nghĩa là anh đang ở nhà.', mood: 'love', cg: 'amira-cg-home' },
      ],
    },
  ],
  // married life's story (Suitor.story): told one a day before the rotating `daily`, in person only (a day in the
  // town gets the phone call instead and the chapter waits); one key line (chapter 5: Leo / Theo)
  story: [
    {
      id: 'amira-story-1',
      title: 'Hai thứ chữ trên hũ gia vị',
      scene: 'Đêm đầu ở nhà mới. Thùng các-tông còn chất đống, nhưng ngăn gia vị đã xếp xong: hai mươi bốn hũ, nhãn viết bằng hai thứ chữ.',
      lines: [
        { who: 'them', en: "Top line is Mum's alphabet. Bottom line is English. For you.", vi: 'Dòng trên là chữ của mẹ. Dòng dưới là tiếng Anh. Cho anh đấy.', mood: 'happy' },
        { who: 'you', en: "Where's the salt?", vi: 'Muối đâu em?' },
        { who: 'them', en: "Salt isn't a spice, love. It's in the cupboard with the ordinary things.", vi: 'Muối đâu phải gia vị, anh. Nó nằm trong tủ, cùng mấy thứ tầm thường.', mood: 'pout' },
        { who: 'narr', vi: 'Trên ngăn gia vị, chiếc đèn lồng màu nghệ của Sol treo trên một cái đinh, sáng hơn cả bóng đèn trần.', unless: 'amira-date-2-c' },
        { who: 'them', en: "Twenty-four jars, one lantern, one husband. I've counted. We're home.", vi: 'Hai mươi bốn hũ, một đèn lồng, một ông chồng. Em đếm rồi. Mình về nhà rồi.', mood: 'love', unless: 'amira-date-2-c' },
        { who: 'them', en: "Twenty-four jars and one husband. I've counted. We're home.", vi: 'Hai mươi bốn hũ và một ông chồng. Em đếm rồi. Mình về nhà rồi.', mood: 'love', if: 'amira-date-2-c' },
      ],
    },
    {
      id: 'amira-story-2',
      title: 'Mẹ tới chơi',
      scene: 'Mẹ Amira tới thăm nhà mới lần đầu. Mười phút sau, mọi thứ trong bếp đã đổi chỗ.',
      lines: [
        { who: 'them', en: "Mum's moved the plates. And the cups. And, somehow, the window.", vi: 'Mẹ dời chỗ đĩa. Rồi cốc. Rồi, chẳng hiểu sao, cả cái cửa sổ.', mood: 'surprised' },
        { who: 'narr', vi: 'Mẹ cô nói một tràng, tay chỉ vào cái tủ lạnh.' },
        { who: 'them', en: "She says the fridge is lovely. She doesn't. I'm not translating that.", vi: 'Mẹ bảo cái tủ lạnh đẹp. Mẹ không bảo thế đâu. Câu đó em không dịch.', mood: 'pout' },
        { who: 'them', en: "She's staying for dinner. She brought the dinner. Of course.", vi: 'Mẹ ở lại ăn tối. Mẹ mang cả bữa tối theo. Dĩ nhiên rồi.', mood: 'happy' },
      ],
      choice: {
        after: 2,
        q: 'Mẹ Amira chờ con gái dịch. Bạn nói gì?',
        options: [
          {
            id: 'amira-story-2-a',
            en: 'Tell her she can move anything she likes.',
            vi: 'Em bảo mẹ cứ dời gì cũng được.',
            points: 10,
            reply: [{ who: 'narr', vi: 'Amira dịch. Mẹ cô bật cười, rồi dời luôn cái tủ lạnh về chỗ cũ.' }],
          },
          {
            id: 'amira-story-2-b',
            en: 'Tell me what she really said. I can take it.',
            vi: 'Nói anh nghe mẹ thật ra bảo gì. Anh chịu được mà.',
            points: 10,
            reply: [{ who: 'them', en: "She said the fridge is too far from the stove. She's right.", vi: 'Mẹ bảo tủ lạnh xa bếp quá. Mẹ nói đúng.', mood: 'thinking' }],
          },
          {
            id: 'amira-story-2-c',
            en: 'Ask her where the plates live now.',
            vi: 'Hỏi mẹ giờ đĩa để ở đâu.',
            points: 5,
            reply: [{ who: 'them', en: "She says you'll learn. Slowly. Like English.", vi: 'Mẹ bảo anh sẽ biết. Từ từ. Như học tiếng Anh vậy.', mood: 'happy' }],
          },
        ],
      },
    },
    {
      id: 'amira-story-3',
      title: 'Hal sửa thùng đá',
      scene: 'Một buổi sáng, Hal khệ nệ khiêng tới một cái thùng đá mới tinh, không rỉ một giọt.',
      lines: [
        { who: 'other', as: 'hal', en: "New ice box. No more drips in your cinnamon. You're welcome.", vi: 'Thùng đá mới. Hết nhỏ nước vào quế của cô rồi nhé. Khỏi cảm ơn.' },
        { who: 'them', en: 'Hal. What will we shout about now?', vi: 'Hal. Thế giờ mình la nhau chuyện gì?', mood: 'surprised' },
        { who: 'other', as: 'hal', en: "I'll think of something. Your prices. Your husband's face.", vi: 'Tôi sẽ nghĩ ra thôi. Giá của cô. Cái mặt chồng cô.' },
        { who: 'them', en: "My cinnamon smells of cinnamon. It's strange. I miss the fish.", vi: 'Quế của em có mùi quế. Lạ ghê. Em nhớ mùi cá.', mood: 'thinking' },
        { who: 'narr', vi: 'Chiều đó, Amira lỡ tay đổ nửa bao quế sang sạp cá. Hal la to nhất phố Chợ. Cả hai đều cười.' },
      ],
    },
    {
      id: 'amira-story-4',
      title: 'Một nắm của mẹ',
      scene: 'Claire ở Harbour Press muốn in các món của mẹ Amira thành một cuốn sách nhỏ. Mẹ đọc, Amira dịch, Claire ghi.',
      lines: [
        { who: 'other', as: 'claire', en: 'One handful of cumin. How big a handful, exactly?', vi: 'Một nắm thì là. Chính xác thì một nắm là bao nhiêu?' },
        { who: 'them', en: "Mum's handful or mine? Mine is smaller. Hers is famous.", vi: 'Nắm của mẹ hay của em? Nắm của em nhỏ hơn. Nắm của mẹ thì nổi tiếng.', mood: 'happy' },
        { who: 'them', en: "You asked her for the red soup, our first Sunday. It's page one.", vi: 'Chủ nhật đầu tiên anh đã xin mẹ món súp đỏ. Nó nằm ở trang một.', mood: 'love', if: 'amira-date-5-b' },
        { who: 'other', as: 'claire', en: 'Then I shall write two handfuls. One small, one famous.', vi: 'Vậy tôi sẽ ghi hai nắm. Một nắm nhỏ, một nắm nổi tiếng.' },
      ],
      choice: {
        after: 1,
        q: 'Claire nhìn bạn, bút giơ lưng chừng. Bạn nói gì?',
        options: [
          {
            id: 'amira-story-4-a',
            en: "Call it Mum's Handful. That's the title.",
            vi: 'Đặt tên là Một nắm của mẹ. Tên sách đấy.',
            points: 10,
            reply: [{ who: 'them', en: "Mum's Handful. She'll pretend not to like it.", vi: 'Một nắm của mẹ. Mẹ sẽ giả vờ không thích.', mood: 'moved' }],
          },
          {
            id: 'amira-story-4-b',
            en: 'Weigh both handfuls. Write the grams small, underneath.',
            vi: 'Cân cả hai nắm. Ghi số gam nhỏ nhỏ ở dưới.',
            points: 10,
            reply: [{ who: 'them', en: 'Grams. You married a spice seller. It shows.', vi: 'Số gam. Anh lấy vợ bán gia vị. Lộ rõ luôn.', mood: 'happy' }],
          },
          {
            id: 'amira-story-4-c',
            en: 'Just write a little. People can taste it.',
            vi: 'Cứ ghi một ít thôi. Người ta nếm là biết.',
            points: 5,
            reply: [{ who: 'other', as: 'claire', en: "Editors don't write a little. We write exactly.", vi: 'Biên tập viên không ghi một ít. Chúng tôi ghi chính xác.' }],
          },
        ],
      },
    },
    {
      id: 'amira-story-5',
      title: 'Sinh nhật bé Maya',
      scene: 'Bé Maya tròn một tuổi. Nora mở tiệc ở tiệm hoa, chật kín người; Theo còn kẹt ca phà ngoài vịnh.',
      // a key line in married life (docs/romance-branching.md §2): a name, Leo (Nora's brother, on the bus), not Theo
      lines: [
        { who: 'them', en: "Nora's got thirty people in a flower shop. And one cake.", vi: 'Nora nhét ba mươi người vào một tiệm hoa. Với một cái bánh.', mood: 'happy' },
        { who: 'them', en: "Leo's on the four o'clock bus. Can you meet him at the stop?", vi: 'Leo đi chuyến xe bốn giờ. Anh ra trạm đón cậu ấy được không?', mood: 'thinking' },
        { who: 'narr', vi: 'Bốn giờ mười, Leo bước xuống xe số 9, ôm một chiếc đèn lồng hình con cá và một gói hạt hướng dương.' },
        { who: 'other', as: 'square', en: 'Mum sent me to your corner for these once. It was a seed stall.', vi: 'Hồi bé, mẹ sai tôi tới đúng góc của chị mua mấy hạt này. Hồi đó nó là sạp hạt giống.' },
        { who: 'them', en: 'I sell cumin where you bought seeds. Westbay is very small.', vi: 'Chị bán thì là đúng chỗ cậu từng mua hạt. Westbay nhỏ thật.', mood: 'happy' },
      ],
      choice: {
        after: 1,
        hear: [1],
        q: 'Nora giơ ngón cái về phía bạn. Bạn nói gì?',
        options: [
          {
            id: 'amira-story-5-a',
            en: "Leo, the four o'clock. I'll be at the stop.",
            vi: 'Leo, chuyến bốn giờ. Anh sẽ ra trạm.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "Thank you. He'll have a lantern bigger than Maya.", vi: 'Cảm ơn anh. Cậu ấy sẽ mang theo một cái đèn lồng to hơn cả Maya.', mood: 'happy' }],
          },
          {
            id: 'amira-story-5-b',
            en: 'Theo? I\'ll wait for him at the ferry steps.',
            vi: 'Theo á? Anh ra bậc thang bến phà đợi anh ấy.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Theo's stuck on the ferry. Leo, love. Nora's brother.", vi: 'Theo kẹt trên phà rồi. Leo cơ, anh. Em trai Nora.', mood: 'pout' },
              { who: 'them', en: "Leo. Nora's brother. On the four o'clock bus.", vi: 'Leo. Em trai Nora. Đi chuyến xe bốn giờ.', mood: 'happy', careful: true },
            ],
          },
          {
            id: 'amira-story-5-c',
            en: "Theo's coming by bus? Then I'll save him some cake.",
            vi: 'Theo đi xe buýt à? Vậy anh để dành bánh cho anh ấy.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Theo's on the ferry. Leo's on the bus. Two men, one cake.", vi: 'Theo trên phà. Leo trên xe buýt. Hai người, một cái bánh.', mood: 'happy' }],
          },
        ],
      },
    },
    {
      id: 'amira-story-6',
      title: 'Cô bé mười một tuổi',
      scene: 'Một sáng thứ Bảy, một người mẹ dừng trước sạp, nói một thứ tiếng không ai ở chợ hiểu. Cô con gái chừng mười một tuổi nép sau lưng mẹ.',
      lines: [
        { who: 'them', en: "She's eleven. Her first week here. Not a word of English yet.", vi: 'Con bé mười một tuổi. Tuần đầu ở đây. Chưa biết chữ tiếng Anh nào.', mood: 'thinking' },
        { who: 'narr', vi: 'Amira ngồi thụp xuống ngang tầm cô bé, xòe mười ngón tay ra.' },
        { who: 'them', en: 'One, two, three. Numbers are the same everywhere. Count with me.', vi: 'Một, hai, ba. Ở đâu con số cũng giống nhau. Đếm với cô nào.', mood: 'happy' },
        { who: 'narr', vi: 'Cô bé đếm theo, bằng tiếng của mình. Tới mười, cô bé cười.' },
        { who: 'them', en: "Somebody counted with me once. Now it's my turn.", vi: 'Ngày xưa có người đếm cùng em. Giờ tới lượt em.', mood: 'moved' },
      ],
      choice: {
        after: 3,
        q: 'Người mẹ nhìn bạn, lo lắng. Bạn làm gì?',
        options: [
          {
            id: 'amira-story-6-a',
            en: 'Give her some cardamom. On me.',
            vi: 'Gói cho con bé ít bạch đậu khấu. Anh trả.',
            points: 10,
            reply: [{ who: 'them', en: 'Cardamom. Now she knows one English word. A hard one.', vi: 'Bạch đậu khấu. Giờ con bé biết một chữ tiếng Anh rồi. Chữ khó hẳn hoi.', mood: 'happy' }],
          },
          {
            id: 'amira-story-6-b',
            en: 'Take them down to the ferry steps. Show her the boats.',
            vi: 'Dẫn hai mẹ con xuống bậc thang bến phà. Cho con bé xem thuyền.',
            points: 10,
            reply: [{ who: 'them', en: "The boats. Yes. On Sunday, with Mum. She'll know what to say.", vi: 'Xem thuyền. Ừ. Chủ nhật này, đi cùng mẹ em. Mẹ sẽ biết nói gì.', mood: 'love' }],
          },
          {
            id: 'amira-story-6-c',
            en: 'Ask Nora to find her a seat next to someone kind.',
            vi: 'Nhờ Nora tìm cho con bé một chỗ ngồi cạnh người tử tế.',
            points: 10,
            reply: [{ who: 'them', en: "Nora will find her one. She's done it before.", vi: 'Nora sẽ tìm được. Cậu ấy từng làm thế rồi.', mood: 'moved' }],
          },
        ],
      },
    },
    {
      id: 'amira-story-7',
      title: 'Khách quen trên phố Chợ',
      scene: 'Giữa trưa, hai khách quen cùng đứng trước sạp: Tess của xe cà phê ở nhà ga, và Priya của trụ sở Meridian, một cái điện thoại kẹp ở vai.',
      lines: [
        { who: 'other', as: 'tess', en: 'Cardamom. Two pinches a cup. Not twenty. Last time you gave me twenty.', vi: 'Bạch đậu khấu. Hai nhúm một cốc. Không phải hai mươi. Lần trước cô đưa tôi hai mươi.' },
        { who: 'them', en: 'Twenty was a present, Tess. You sold every cup.', vi: 'Hai mươi là quà đấy, Tess. Cô bán sạch mọi cốc còn gì.', mood: 'happy' },
        { who: 'other', as: 'priya', en: "Fourteen grams for Hana's cake, please. Hana weighed it. She'll check.", vi: 'Cho tôi mười bốn gam làm bánh của Hana. Hana cân rồi. Cô ấy sẽ kiểm tra.' },
        { who: 'other', as: 'tess', en: 'Priya. Your coffee. Hot. Drink it before it stops being hot.', vi: 'Priya. Cà phê của chị. Nóng. Uống trước khi nó hết nóng.' },
        { who: 'other', as: 'priya', en: "Hot. I'll try. Amira, put it on my tab.", vi: 'Nóng. Tôi sẽ cố. Amira, ghi sổ cho tôi nhé.' },
        { who: 'them', en: 'Priya has no tab. Priya has three phones. Off you go, both of you.', vi: 'Priya làm gì có sổ. Priya chỉ có ba cái điện thoại. Thôi đi đi, cả hai người.', mood: 'happy' },
      ],
    },
    {
      id: 'amira-story-8',
      title: 'Đếm bằng ngón tay',
      scene: 'Bé nhà mình ngồi trên quầy sạp gia vị, xòe hai bàn tay, đếm hũ nghệ tây.',
      kid: 'some',
      lines: [
        { who: 'them', en: 'Listen. Our little one is counting the saffron. On fingers. Like me.', vi: 'Nghe kìa. Bé nhà mình đang đếm nghệ tây. Bằng ngón tay. Giống em.', mood: 'happy' },
        { who: 'narr', vi: 'Tới hũ thứ mười một, bé hết ngón tay, nhìn mẹ cầu cứu.' },
        { who: 'them', en: "Eleven? Borrow one of Daddy's fingers. That's what they're for.", vi: 'Mười một à? Mượn một ngón của bố đi con. Ngón tay bố để làm thế mà.', mood: 'love' },
        { who: 'you', en: 'And when we run out of mine?', vi: 'Thế lúc hết cả ngón tay của anh?' },
        { who: 'them', en: 'Then Hal. Hal has ten fingers and nothing to do.', vi: 'Thì mượn Hal. Hal có mười ngón tay mà chẳng có việc gì làm.', mood: 'happy' },
      ],
    },
    {
      id: 'amira-story-9',
      title: 'Mười bốn chiếc thuyền',
      scene: 'Một năm sau. Chiều muộn ở bậc thang bến phà. Mẹ Amira ngồi giữa hai người, tay cầm chiếc khăn cam của con gái.',
      lines: [
        { who: 'them', en: "Mum wants to count today. In English. She's been practising.", vi: 'Hôm nay mẹ muốn đếm. Bằng tiếng Anh. Mẹ tập mãi rồi.', mood: 'happy' },
        { who: 'narr', vi: 'Mẹ cô chỉ từng chiếc thuyền, đếm chậm, đọc sai số ba, rồi tự sửa lại.' },
        { who: 'them', en: 'Fourteen. She got to fourteen. Same as our first day.', vi: 'Mười bốn. Mẹ đếm tới mười bốn. Y như ngày đầu tiên.', mood: 'moved', if: 'amira-fourteen' },
        { who: 'them', en: "She got to twelve. Then she said, enough boats, let's eat.", vi: 'Mẹ đếm tới mười hai. Rồi mẹ bảo, đủ thuyền rồi, đi ăn thôi.', mood: 'happy', unless: 'amira-fourteen' },
        { who: 'you', en: 'And you? Are you scared of anything today?', vi: 'Còn em? Hôm nay em có sợ gì không?' },
        { who: 'them', en: 'Only of running out of saffron. And of Mum driving.', vi: 'Chỉ sợ hết nghệ tây. Với sợ mẹ lái xe.', mood: 'happy' },
      ],
    },
  ],
};

// ───────────────────────── married life, the learner down in the town ─────────────────────────

export const PHONE: readonly RomanceScene[] = [
  {
    id: 'amira-phone-1',
    title: 'Gọi lúc chợ đông',
    scene: 'Bạn ở dưới thị trấn. Amira gọi, sau lưng là tiếng Hal rao cá.',
    lines: [
      { who: 'them', en: "Love? It's me. Hal's shouting, so I'll be quick.", vi: 'Anh à? Em đây. Hal đang rao ầm lên, nên em nói nhanh thôi.', mood: 'happy' },
      { who: 'you', en: 'How was the market this morning?', vi: 'Sáng nay chợ thế nào em?' },
      { who: 'them', en: 'Seven customers before nine. I counted. Then I stopped counting and missed you.', vi: 'Bảy khách trước chín giờ. Em đếm đấy. Rồi em thôi đếm, và nhớ anh.', mood: 'love' },
    ],
  },
  {
    id: 'amira-phone-2',
    title: 'Mẹ hỏi',
    scene: 'Tối, Amira gọi từ nhà mẹ cô.',
    lines: [
      { who: 'them', en: "Did you eat? Mum asked. I'm only asking because she asked.", vi: 'Anh ăn chưa? Mẹ hỏi đấy. Em hỏi chỉ vì mẹ hỏi thôi.', mood: 'thinking' },
      { who: 'you', en: 'I had some soup.', vi: 'Anh ăn ít súp rồi.' },
      { who: 'them', en: "Soup is not dinner. Mum says. I'm only saying.", vi: 'Súp không phải bữa tối. Mẹ bảo thế. Em chỉ nói lại thôi.', mood: 'pout' },
    ],
  },
  {
    id: 'amira-phone-3',
    title: 'Theo nấu ăn',
    scene: 'Chiều, Amira gọi xuống thị trấn, giọng như đang nén cười.',
    lines: [
      { who: 'them', en: "Nora wants us both for dinner on Friday. Theo's cooking.", vi: 'Nora mời hai đứa mình ăn tối thứ Sáu. Theo nấu.', mood: 'happy' },
      { who: 'you', en: 'Theo cooks?', vi: 'Theo biết nấu à?' },
      { who: 'them', en: 'Theo cooks one thing, twice a year. This is one of the times.', vi: 'Theo nấu đúng một món, mỗi năm hai lần. Lần này là một trong hai lần đó.', mood: 'happy' },
    ],
  },
  {
    id: 'amira-phone-4',
    title: 'Cùng một cơn mưa',
    scene: 'Một chiều mưa. Amira gọi khi đang kéo bạt che sạp.',
    lines: [
      { who: 'them', en: "It's raining up here. Is it raining down there?", vi: 'Trên này đang mưa. Dưới đó có mưa không anh?', mood: 'thinking' },
      { who: 'you', en: 'It just started.', vi: 'Vừa mới bắt đầu.' },
      { who: 'them', en: "Then we're under the same rain. That's something.", vi: 'Vậy là mình đứng dưới cùng một cơn mưa. Thế cũng là gì đó rồi.', mood: 'love' },
    ],
  },
];

// ───────────────────────── the drama pack ─────────────────────────

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-amira-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-amira-${scene}-${n}`;

const promise1: DramaScene = {
  id: 'amira-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Sáng ở sạp gia vị. Amira vừa cân thì là vừa nói chuyện.',
  lines: [
    L('p1', 1, 'them', 'Mum says a promise is like saffron. A little goes a long way.', 'Mẹ bảo lời hứa giống nghệ tây. Một chút thôi mà đi được xa.'),
    L('p1', 2, 'them', "So, a little one. Tomorrow, after the market, meet me at Poppy's bakery.", 'Vậy thì một lời hứa nhỏ. Mai chợ tan, mình gặp nhau ở tiệm bánh của Poppy nhé.'),
    L('p1', 3, 'them', "Not Hal's. Hal's is next door to me, so that's work, not a date.", 'Không phải sạp của Hal. Sạp Hal sát vách em, ở đó là đi làm chứ không phải hẹn hò.'),
    L('p1', 4, 'them', 'Poppy saves me the gingerbread bears. Two of them, one each.', 'Poppy để dành bánh gừng hình gấu cho em. Hai cái, mỗi người một cái.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Amira ở đâu',
          line: id('p1', 2),
          answer: 'poppy',
          options: [
            { value: 'poppy', label: 'Tiệm bánh của Poppy' },
            { value: 'hal', label: 'Sạp cá của Hal' },
            { value: 'gianna', label: 'Quán của Gianna' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'amira-promise-2',
  title: 'Hẹn ở bến phà',
  scene: 'Trưa vắng khách. Amira ngồi xuống chiếc ghế đẩu cạnh bạn.',
  lines: [
    L('p2', 1, 'them', 'Mrs Long used to take us to the ferry on the last day of school.', 'Hồi xưa, ngày cuối năm học cô Long hay dẫn tụi em ra bến phà.'),
    L('p2', 2, 'them', "So, Sunday morning. Meet me at the ferry, by Captain Odile's boat.", 'Nên sáng Chủ nhật, mình gặp nhau ở bến phà nhé, cạnh tàu của thuyền trưởng Odile.'),
    L('p2', 3, 'them', "Not the big wheel. I'm not getting on the big wheel. I counted the seats once.", 'Không phải vòng đu quay. Em không lên vòng đu quay đâu. Có lần em đếm số ghế rồi.'),
    L('p2', 4, 'them', 'We can count the boats, like my mum and I did.', 'Mình đếm thuyền, như em với mẹ ngày xưa.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Chủ nhật gặp Amira ở đâu',
          line: id('p2', 2),
          answer: 'odile',
          options: [
            { value: 'odile', label: 'Bến phà, cạnh tàu của Odile' },
            { value: 'fay', label: 'Vòng đu quay của Fay' },
            { value: 'w-bay', label: 'Bờ kè phố biển' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'amira-kept-1',
  title: 'Đúng hẹn ở tiệm bánh',
  scene: 'Bạn tới tiệm Twin Ovens đúng giờ. Amira đã đứng đó, tay cầm túi giấy.',
  lines: [
    L('k1', 1, 'them', "You came! Poppy saved the bears. Look at their noses.", 'Anh tới rồi! Poppy để dành bánh gấu đây. Nhìn cái mũi kìa.'),
    L('k1', 2, 'them', 'Raisins. Dot does the noses, from the back. Poppy says Dot counts them too.', 'Nho khô đấy. Dot gắn mũi, ở trong bếp. Poppy bảo Dot cũng đếm từng hạt.'),
    L('k1', 3, 'you', 'So there are two of you who count.', 'Vậy là có hai người hay đếm.'),
    L('k1', 4, 'them', 'Exactly. I like Dot already, and I have never seen her.', 'Đúng thế. Em quý Dot rồi, dù chưa thấy mặt cô ấy bao giờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Ai gắn mũi cho bánh gấu?', options: [{ id: 'dot', vi: 'Dot, ở trong bếp' }, { id: 'poppy', vi: 'Poppy, ở quầy' }, { id: 'amira', vi: 'Amira tự gắn' }], answer: 'dot', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3), id('k1', 4)] },
  ],
};

const kept2: DramaScene = {
  id: 'amira-kept-2',
  title: 'Đúng hẹn ở bến phà',
  scene: 'Sáng Chủ nhật ở bến phà. Amira đứng cạnh tàu của thuyền trưởng Odile.',
  lines: [
    L('k2', 1, 'them', "There you are. Odile is never late, so I worried you'd be.", 'Anh đây rồi. Odile chẳng bao giờ trễ, nên em lo anh trễ.'),
    L('k2', 2, 'them', 'Count with me. One, two, three, four boats out today.', 'Đếm với em đi. Một, hai, ba, bốn chiếc thuyền ra khơi hôm nay.'),
    L('k2', 3, 'them', 'Four boats, the sun and you. Good morning.', 'Bốn chiếc thuyền, mặt trời và anh. Chào buổi sáng.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Sáng nay có mấy chiếc thuyền ra khơi?', options: [{ id: 'four', vi: 'Bốn chiếc' }, { id: 'fourteen', vi: 'Mười bốn chiếc' }, { id: 'two', vi: 'Hai chiếc' }], answer: 'four', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'amira-quarrel-missed',
  title: 'Chuyện bà khách sáng nay',
  scene: 'Sáng hôm sau ở sạp gia vị. Amira vừa xúc thì là vào túi vừa kể chuyện.',
  lines: [
    L('qm', 1, 'them', 'Let me tell you about a customer this morning. A woman.', 'Để em kể anh nghe chuyện một bà khách sáng nay.'),
    L('qm', 2, 'them', 'She bought cumin and said her husband would come and pay.', 'Bà ấy mua thì là, rồi bảo chồng sẽ tới trả tiền.'),
    L('qm', 3, 'them', 'Then she waited, counting on her fingers. Ten, twenty, forty minutes.', 'Rồi bà ấy đứng chờ, đếm trên đầu ngón tay. Mười, hai mươi, bốn mươi phút.'),
    L('qm', 4, 'them', "And he never came. Forty minutes, outside Poppy's. Funny, isn't it?", 'Mà ông ấy chẳng tới. Bốn mươi phút, trước cửa tiệm Poppy. Buồn cười nhỉ?'),
    L('qm', 5, 'them', 'So. What do you think of my customer?', 'Thế. Anh thấy bà khách của em thế nào?'),
    L('qm', 6, 'you', "That was you, waiting for me. I'm sorry. I should have come.", 'Người đó là em, đứng chờ anh. Anh xin lỗi. Lẽ ra anh phải tới.'),
    L('qm', 7, 'you', 'Poor woman. Did her husband ever pay?', 'Tội bà ấy. Thế rốt cuộc ông chồng có tới trả tiền không?'),
    L('qm', 8, 'you', "Cumin's selling well this week, isn't it?", 'Tuần này thì là bán chạy nhỉ?'),
    L('qm', 9, 'them', 'Yes. That was me. Thank you for hearing it.', 'Ừ. Người đó là em. Cảm ơn anh đã nghe ra.'),
    L('qm', 10, 'them', 'There was no husband, love. There was no cumin. There was me.', 'Làm gì có ông chồng nào, anh à. Cũng chẳng có thì là. Chỉ có em thôi.'),
    L('qm', 11, 'them', "It's not about the cumin. Listen to the end of my stories.", 'Đâu phải chuyện thì là. Nghe hết câu chuyện của em đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3), id('qm', 4)] },
    { kind: 'question', about: id('qm', 3), q: 'Người phụ nữ trong chuyện đã chờ bao lâu?', options: [{ id: 'forty', vi: 'Bốn mươi phút' }, { id: 'fourteen', vi: 'Mười bốn phút' }, { id: 'twenty', vi: 'Hai mươi phút' }], answer: 'forty', hit: 'missed-count' },
    {
      kind: 'intent',
      ask: [id('qm', 5)],
      options: [
        { label: 'Nhận ra người chờ là Amira, xin lỗi vì không tới', say: id('qm', 6), reply: [id('qm', 9)], right: true },
        { label: 'Hỏi ông chồng có tới trả tiền không', say: id('qm', 7), reply: [id('qm', 10)], right: false },
        { label: 'Nói chuyện thì là bán chạy', say: id('qm', 8), reply: [id('qm', 11)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'amira-cold-missed',
  title: 'Amira đang giận',
  scene: 'Hôm sau nữa. Amira đứng sau sạp, nói rất ít.',
  lines: [
    L('cm', 1, 'them', "Morning. The pepper's in.", 'Chào buổi sáng. Tiêu về rồi.'),
    L('cm', 2, 'them', 'Poppy asked after you. I said you were busy.', 'Poppy hỏi thăm anh. Em bảo anh bận.'),
    L('cm', 3, 'them', 'Forty minutes is long enough to count every brick on a bakery.', 'Bốn mươi phút đủ để đếm hết từng viên gạch trên một tiệm bánh.'),
    L('cm', 4, 'them', 'Anyway. Black pepper or white?', 'Thôi. Tiêu đen hay tiêu trắng?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'amira-apology-missed',
  title: 'Xin lỗi Amira',
  scene: 'Chợ tan. Amira đang buộc miệng các bao gia vị.',
  lines: [
    L('am', 1, 'you', "I'm sorry, Amira. About yesterday.", 'Anh xin lỗi, Amira. Chuyện hôm qua.'),
    L('am', 2, 'them', 'Mm. Which part of yesterday? There were a lot of parts.', 'Ừm. Phần nào của hôm qua? Hôm qua nhiều phần lắm.'),
    L('am', 3, 'them', "The part where I stood outside Poppy's for forty minutes.", 'Cái phần em đứng trước cửa tiệm Poppy bốn mươi phút ấy.'),
    L('am', 4, 'them', "Forty. Yes. Thank you. That's the right number.", 'Bốn mươi. Đúng. Cảm ơn anh. Đúng con số đó.'),
    L('am', 5, 'them', 'Something like that. The number was wrong, but the sorry is fine.', 'Đại loại vậy. Con số sai rồi, nhưng lời xin lỗi thì được.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2), id('am', 3)] },
    { kind: 'typed', line: id('am', 3), chunk: 'forty minutes', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'amira-quarrel-gift',
  title: 'Chuyện ông hàng xóm',
  scene: 'Giữa trưa ở sạp gia vị. Amira lau mặt cân rất kỹ, không nhìn bạn.',
  lines: [
    L('qg', 1, 'them', 'Hal heard it from a bus driver. Somebody in the town got a lovely present.', 'Hal nghe một bác tài xe buýt kể. Có người dưới thị trấn được một món quà rất đẹp.'),
    L('qg', 2, 'them', 'It reminds me of a neighbour of ours, when I was small.', 'Nó làm em nhớ tới một ông hàng xóm, hồi em còn nhỏ.'),
    L('qg', 3, 'them', 'He gave presents to the whole street. Bread, flowers, a scarf for the postman.', 'Ông ấy tặng quà cho cả phố. Bánh mì, hoa, một chiếc khăn quàng cho bác đưa thư.'),
    L('qg', 4, 'them', 'And his wife, at home? Nothing. Mum said, that man only looks out of the window.', 'Còn vợ ông ấy, ở nhà? Chẳng có gì. Mẹ bảo, ông ấy chỉ biết nhìn ra ngoài cửa sổ.'),
    L('qg', 5, 'them', "Funny story, isn't it?", 'Chuyện buồn cười nhỉ?'),
    L('qg', 6, 'you', "You mean me. I'm sorry. You come first, and I should show it.", 'Em đang nói anh. Anh xin lỗi. Em là người quan trọng nhất, và anh phải cho em thấy điều đó.'),
    L('qg', 7, 'you', 'What happened to the neighbour in the end?', 'Rồi cuối cùng ông hàng xóm ra sao?'),
    L('qg', 8, 'you', 'Who told Hal? That bus driver talks too much.', 'Ai kể với Hal vậy? Bác tài xế đó nhiều chuyện quá.'),
    L('qg', 9, 'them', "Mm. Mum would like you. She'd still make you wash up.", 'Ừm. Mẹ sẽ quý anh đấy. Nhưng vẫn bắt anh rửa bát.'),
    L('qg', 10, 'them', 'He moved away. That was not the point of the story, love.', 'Ông ấy chuyển đi rồi. Đó đâu phải ý chính của câu chuyện, anh à.'),
    L('qg', 11, 'them', 'Never mind who told. Listen to the end of the story.', 'Ai kể thì kệ. Nghe hết câu chuyện đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4)] },
    { kind: 'question', about: id('qg', 3), q: 'Ông hàng xóm tặng bác đưa thư cái gì?', options: [{ id: 'scarf', vi: 'Một chiếc khăn quàng' }, { id: 'bread', vi: 'Bánh mì' }, { id: 'flowers', vi: 'Một bó hoa' }], answer: 'scarf', hit: 'gift-detail' },
    {
      kind: 'intent',
      ask: [id('qg', 5)],
      options: [
        { label: 'Nhận ra câu chuyện nói về mình, xin lỗi', say: id('qg', 6), reply: [id('qg', 9)], right: true },
        { label: 'Hỏi rốt cuộc ông hàng xóm ra sao', say: id('qg', 7), reply: [id('qg', 10)], right: false },
        { label: 'Trách bác tài xế nhiều chuyện', say: id('qg', 8), reply: [id('qg', 11)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'amira-cold-gift',
  title: 'Amira đang giận',
  scene: 'Hôm sau. Amira đang dán nhãn giá mới lên mấy hũ nghệ tây.',
  lines: [
    L('cg', 1, 'them', "Hello. Saffron's gone up again this week.", 'Chào. Tuần này nghệ tây lại lên giá.'),
    L('cg', 2, 'them', 'Gianna will shout on Tuesday. Same as always.', 'Thứ Ba Gianna sẽ la cho xem. Như mọi khi.'),
    L('cg', 3, 'them', 'Some people get lovely presents. Some people get shouted at about saffron.', 'Có người được quà đẹp. Có người bị la vì giá nghệ tây.'),
    L('cg', 4, 'them', 'Anyway. Do you need anything?', 'Thôi. Anh có cần gì không?'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'amira-apology-gift',
  title: 'Xin lỗi Amira',
  scene: 'Chiều tối, Amira đang đếm tiền trong hộp thiếc.',
  lines: [
    L('ag', 1, 'you', "Amira, I'm sorry. About the present.", 'Amira, anh xin lỗi. Về món quà.'),
    L('ag', 2, 'them', "Tell me what you're sorry for. Properly, like a story.", 'Kể em nghe anh xin lỗi vì cái gì. Cho đàng hoàng, như kể chuyện ấy.'),
    L('ag', 3, 'them', 'Hearing it from Hal, who heard it from a bus driver.', 'Vì em phải nghe chuyện đó từ Hal, mà Hal lại nghe từ bác tài xế.'),
    L('ag', 4, 'them', 'Good. Next time, I hear it from you. First.', 'Được. Lần sau, em nghe từ anh. Trước tiên.'),
    L('ag', 5, 'them', 'Close enough. You can carry the pepper home.', 'Cũng gần đúng. Thôi anh xách giùm em bao tiêu về.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2), id('ag', 3)] },
    { kind: 'typed', line: id('ag', 3), chunk: 'a bus driver', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'amira-quarrel-outing',
  title: 'Cô bé ở cổng trường',
  scene: 'Sáng ở sạp gia vị. Amira kể chuyện; Hal ở sạp bên cạnh cứ chen vào.',
  third: 'hal',
  lines: [
    L('qo', 1, 'them', 'Do you know what Mrs Long did on our school trip?', 'Anh có biết cô Long đã làm gì trong chuyến đi chơi của lớp em không?'),
    L('qo', 2, 'third', 'Amira, a lady wants to know what goes with mackerel.', 'Amira, có bà khách muốn biết cá thu thì nêm gì.'),
    L('qo', 3, 'them', 'She took the whole class to the beach, and forgot one girl at the gate.', 'Cô dẫn cả lớp ra biển, mà bỏ quên một cô bé ở cổng trường.'),
    L('qo', 4, 'third', "Never mind, I'll tell her lemon. I always say lemon.", 'Thôi khỏi, để tôi bảo bà ấy chanh. Lúc nào tôi cũng bảo chanh.'),
    L('qo', 5, 'them', 'Then yesterday, two people got off the number nine together. Laughing.', 'Rồi hôm qua, có hai người cùng bước xuống xe số 9. Cười nói vui vẻ.'),
    L('qo', 6, 'them', 'One of them was you. And I thought of that girl at the gate.', 'Một người là anh. Và em nghĩ tới cô bé ở cổng trường.'),
    L('qo', 7, 'them', 'Anyway. How was your day yesterday?', 'Thôi. Hôm qua của anh thế nào?'),
    L('qo', 8, 'you', "You were the girl at the gate. Next time I come up, it's for you.", 'Em là cô bé ở cổng trường. Lần sau anh lên đây là vì em.'),
    L('qo', 9, 'you', 'Great, thanks. The weather was lovely.', 'Vui lắm, cảm ơn em. Trời đẹp lắm.'),
    L('qo', 10, 'you', 'Mrs Long forgot someone? That is terrible.', 'Cô Long bỏ quên một học sinh à? Tệ thật.'),
    L('qo', 11, 'them', "Next time, then. I'll meet the bus myself.", 'Vậy lần sau nhé. Em sẽ tự ra đón xe.'),
    L('qo', 12, 'them', "Lovely. Good. I'm glad somebody had a lovely day.", 'Đẹp. Tốt. Em mừng là có người được một ngày đẹp trời.'),
    L('qo', 13, 'them', "That's not the point of the story. It never is, with me.", 'Đó không phải ý chính của câu chuyện. Chuyện của em chẳng bao giờ ở chỗ đó.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4), id('qo', 5), id('qo', 6)] },
    {
      kind: 'question',
      about: id('qo', 6),
      q: 'Hôm qua Amira đã thấy gì?',
      options: [
        { id: 'bus', vi: 'Bạn cùng một người khác bước xuống xe số 9' },
        { id: 'beach', vi: 'Cô Long dẫn cả lớp ra biển' },
        { id: 'lemon', vi: 'Hal bảo khách nêm cá thu bằng chanh' },
      ],
      answer: 'bus',
      hit: 'outing-why',
    },
    {
      kind: 'intent',
      ask: [id('qo', 7)],
      options: [
        { label: 'Nhận ra Amira thấy mình bị bỏ lại, hứa lần sau lên vì cô', say: id('qo', 8), reply: [id('qo', 11)], right: true },
        { label: 'Kể hôm qua vui, trời đẹp', say: id('qo', 9), reply: [id('qo', 12)], right: false },
        { label: 'Bàn chuyện cô Long bỏ quên học sinh', say: id('qo', 10), reply: [id('qo', 13)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'amira-cold-outing',
  title: 'Amira đang giận',
  scene: 'Hôm sau. Amira đang xếp lại mấy bao thì là, không ngẩng lên.',
  lines: [
    L('co', 1, 'them', 'Morning. The bus was early today.', 'Chào buổi sáng. Hôm nay xe buýt tới sớm.'),
    L('co', 2, 'them', 'Hal says it was full. Lots of people.', 'Hal bảo xe chật kín. Đông người lắm.'),
    L('co', 3, 'them', "I know all about being left at the gate. I'm very good at it.", 'Bị bỏ lại ở cổng thì em rành lắm. Em giỏi khoản đó.'),
    L('co', 4, 'them', 'Do you want cumin? We have lots.', 'Anh lấy thì là không? Còn nhiều lắm.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'amira-apology-outing',
  title: 'Xin lỗi Amira',
  scene: 'Tối. Amira ngồi trên chiếc ghế đẩu sau sạp, ôm ly trà.',
  lines: [
    L('ao', 1, 'you', "I'm sorry about the bus, Amira.", 'Anh xin lỗi chuyện chuyến xe, Amira.'),
    L('ao', 2, 'them', 'The bus did nothing wrong, love. Say the real bit.', 'Chuyến xe có làm gì sai đâu, anh. Nói cái phần thật ấy.'),
    L('ao', 3, 'them', 'You came up to the city with someone, and walked past my stall.', 'Anh lên thành phố với người khác, rồi đi ngang qua sạp của em.'),
    L('ao', 4, 'them', 'Yes. Thank you. Come up with me next time.', 'Đúng. Cảm ơn anh. Lần sau lên đây với em nhé.'),
    L('ao', 5, 'them', "More or less. I'll take more or less.", 'Cũng tàm tạm. Em nhận tàm tạm vậy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2), id('ao', 3)] },
    { kind: 'typed', line: id('ao', 3), chunk: 'walked past my stall', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 5)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'amira-quarrel-neglect',
  title: 'Chậu húng của mẹ',
  scene: 'Chiều. Bạn ghé sạp sau mấy ngày không lên. Amira vừa xếp hàng vừa kể chuyện.',
  lines: [
    L('qn', 1, 'them', 'My mum has a basil plant on her windowsill.', 'Mẹ em có một chậu húng quế trên bậu cửa sổ.'),
    L('qn', 2, 'them', 'She went to see my aunt, and nobody watered it.', 'Mẹ đi thăm dì em, mà chẳng ai tưới nó.'),
    L('qn', 3, 'them', 'One, two, three, four, five days. It went all yellow.', 'Một, hai, ba, bốn, năm ngày. Nó vàng úa hết.'),
    L('qn', 4, 'them', "Five days. Funny, I've been counting something else as well.", 'Năm ngày. Lạ ghê, em cũng đang đếm một thứ khác nữa.'),
    L('qn', 5, 'them', 'So. Do you know a good way to bring a plant back?', 'Thế. Anh có biết cách nào cứu một cái cây không?'),
    L('qn', 6, 'you', "I haven't come by for five days. I'm sorry. I'll come every day.", 'Năm ngày rồi anh không ghé. Anh xin lỗi. Anh sẽ tới mỗi ngày.'),
    L('qn', 7, 'you', 'Water it every morning, and put it in the sun.', 'Sáng nào cũng tưới, rồi để ra chỗ có nắng.'),
    L('qn', 8, 'you', 'Your aunt should have watered it.', 'Lẽ ra dì em phải tưới chứ.'),
    L('qn', 9, 'them', "Every day. I'll count. You know I will.", 'Mỗi ngày. Em sẽ đếm đấy. Anh biết mà.'),
    L('qn', 10, 'them', "Good advice. For plants. I wasn't only talking about plants.", 'Lời khuyên hay. Cho cây. Em đâu chỉ nói chuyện cây.'),
    L('qn', 11, 'them', "My aunt was with my mum. That's not the point, love.", 'Dì em đi cùng mẹ mà. Không phải ý đó đâu, anh à.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3), id('qn', 4)] },
    { kind: 'question', about: id('qn', 3), q: 'Chậu húng bị bỏ không ai tưới mấy ngày?', options: [{ id: 'five', vi: 'Năm ngày' }, { id: 'fifteen', vi: 'Mười lăm ngày' }, { id: 'four', vi: 'Bốn ngày' }], answer: 'five', hit: 'neglect-count' },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Hiểu năm ngày là năm ngày mình không ghé, xin lỗi', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Khuyên cách chăm cây húng', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Bảo lẽ ra dì phải tưới', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'amira-cold-neglect',
  title: 'Amira đang giận',
  scene: 'Hôm sau. Amira đứng sau sạp, đang nhặt mấy hạt bạch đậu khấu rơi.',
  lines: [
    L('cn', 1, 'them', "Hi. Oh, you're here.", 'Chào. Ồ, anh tới à.'),
    L('cn', 2, 'them', "Mum's basil came back, by the way. It just needed water.", 'Nhân tiện, chậu húng của mẹ sống lại rồi. Nó chỉ cần nước thôi.'),
    L('cn', 3, 'them', 'Funny how fast things go yellow when nobody comes to look.', 'Lạ thật, mọi thứ vàng úa nhanh thế nào khi chẳng ai ghé nhìn.'),
    L('cn', 4, 'them', "Anyway. Cardamom's on offer.", 'Thôi. Bạch đậu khấu đang giảm giá.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'amira-apology-neglect',
  title: 'Xin lỗi Amira',
  scene: 'Chợ tan. Amira ngồi một mình sau sạp, xòe bàn tay ra nhìn.',
  lines: [
    L('an', 1, 'you', "Amira, I'm sorry. I've stayed away too long.", 'Amira, anh xin lỗi. Anh bỏ đi lâu quá.'),
    L('an', 2, 'them', "How long, though? You know I'll check your number.", 'Nhưng mà bao lâu? Anh biết em sẽ kiểm tra con số đấy.'),
    L('an', 3, 'them', 'Five days. I counted them on one hand. All five fingers.', 'Năm ngày. Em đếm trên một bàn tay. Đủ cả năm ngón.'),
    L('an', 4, 'them', 'Five. Right number. Right sorry. Come here.', 'Năm. Đúng con số. Đúng lời xin lỗi. Lại đây.'),
    L('an', 5, 'them', "Wrong number. But I'll count it as a sorry.", 'Sai số rồi. Nhưng em vẫn tính đó là một lời xin lỗi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2), id('an', 3)] },
    { kind: 'typed', line: id('an', 3), chunk: 'five days', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 4)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 5)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'amira-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Amira đang cân gia vị, trả lời ngắn gọn.',
  lines: [
    L('c1', 1, 'them', "Can't talk, love. Gianna wants three bags by twelve.", 'Em không nói chuyện được, anh à. Gianna cần ba túi trước mười hai giờ.'),
    L('c1', 2, 'them', "And I've only filled two. So I'm counting again.", 'Mà em mới đóng được hai. Nên em lại phải đếm.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Gianna cần gì?', options: [{ id: 'three', vi: 'Ba túi, trước mười hai giờ' }, { id: 'two', vi: 'Hai túi, trước mười hai giờ' }, { id: 'late', vi: 'Ba túi, trước hai giờ chiều' }], answer: 'three', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'amira-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Amira đang lau một bao quế ướt, không ngẩng lên.',
  lines: [
    L('c2', 1, 'them', "Oh, hello. Hal's ice is in my cinnamon again.", 'Ồ, chào. Đá bên Hal lại chảy vào quế của em.'),
    L('c2', 2, 'them', "I'll be a while sorting it out. Don't wait.", 'Em còn lâu mới dọn xong. Anh đừng chờ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 1), q: 'Chuyện gì xảy ra ở sạp?', options: [{ id: 'ice', vi: 'Đá bên sạp Hal chảy vào quế' }, { id: 'cumin', vi: 'Hal làm đổ bao thì là' }, { id: 'gianna', vi: 'Gianna trả lại bao quế' }], answer: 'ice', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'amira-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Amira đang ghi sổ hàng, bỗng dừng bút.',
  lines: [
    L('bt', 1, 'them', 'Mrs Long always made a cake on our birthdays. Mine was a disaster.', 'Cô Long lúc nào cũng làm bánh vào sinh nhật học trò. Sinh nhật em thì hỏng bét.'),
    L('bt', 2, 'them', "It's the eighth of November. She wrote down the eighteenth, and I cried.", 'Sinh nhật em là ngày mùng tám tháng Mười Một. Cô ghi nhầm thành mười tám, thế là em khóc.'),
    L('bt', 3, 'them', "So don't get it wrong, love. You know I'll check.", 'Nên anh đừng nhầm nhé. Anh biết em sẽ kiểm tra mà.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Amira',
          line: id('bt', 2),
          answer: '11-08',
          options: [
            { value: '11-08', label: '8 tháng 11' },
            { value: '11-18', label: '18 tháng 11' },
            { value: '09-08', label: '8 tháng 9' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'amira-birthday-day',
  title: 'Sinh nhật Amira',
  scene: 'Ngày mùng tám tháng Mười Một. Bạn tới sạp gia vị, tay cầm một bó hoa.',
  lines: [
    L('bd', 1, 'them', 'You got the date right! The eighth! Not the eighteenth!', 'Anh nhớ đúng ngày! Mùng tám! Không phải mười tám!'),
    L('bd', 2, 'them', 'Nora brought cumin biscuits. She baked them herself, which is brave.', 'Nora mang bánh quy thì là tới. Tự tay cậu ấy nướng, gan thật.'),
    L('bd', 3, 'you', 'Happy birthday, Amira. These are from me.', 'Chúc mừng sinh nhật em, Amira. Hoa của anh đây.'),
    L('bd', 4, 'them', "Flowers! I'll count them later. No, now. One, two.", 'Hoa! Lát em đếm. À không, đếm luôn. Một, hai.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2)] },
    { kind: 'question', about: id('bd', 2), q: 'Nora mang gì tới?', options: [{ id: 'biscuits', vi: 'Bánh quy thì là tự nướng' }, { id: 'flowers', vi: 'Một bó hướng dương' }, { id: 'bears', vi: 'Bánh gừng hình gấu của Poppy' }], answer: 'biscuits', hit: 'birthday-q' },
    { kind: 'say', lines: [id('bd', 3), id('bd', 4)] },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'amira-separation',
  title: 'Amira muốn nói chuyện nghiêm túc',
  scene: 'Tối, chợ đã đóng. Amira ngồi đối diện bạn trên hai chiếc ghế đẩu.',
  lines: [
    L('sp', 1, 'them', 'Mum says when two spices fight in a pot, you take one out for a while.', 'Mẹ bảo hai thứ gia vị mà cãi nhau trong nồi, thì nhấc một thứ ra một lúc.'),
    L('sp', 2, 'them', "So I'll stay at Mum's for a while. Two weeks, maybe.", 'Nên em sẽ về ở với mẹ một thời gian. Chắc hai tuần.'),
    L('sp', 3, 'them', "I'm not counting it as an ending. Just a while.", 'Em không tính đây là kết thúc. Chỉ một thời gian thôi.'),
    L('sp', 4, 'you', "If that's what you need, Amira.", 'Nếu em cần như vậy, Amira.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Amira sẽ làm gì?', options: [{ id: 'mum', vi: 'Về ở với mẹ chừng hai tuần' }, { id: 'nora', vi: 'Sang ở nhà Nora hai tháng' }, { id: 'close', vi: 'Đóng sạp gia vị một thời gian' }], answer: 'mum', hit: 'separation-q' },
    { kind: 'say', lines: [id('sp', 4)] },
  ],
};

const mediation: DramaScene = {
  id: 'amira-mediation',
  title: 'Nora ngồi ở giữa',
  scene: 'Phòng sau tiệm hoa Sunflower Corner. Ấm trà giữa ba người, Amira ngồi phía bên kia.',
  third: 'nora',
  lines: [
    L('md', 1, 'third', "Right. Amira tells stories, so I'll be quick.", 'Được rồi. Amira hay kể chuyện, nên tôi nói nhanh thôi.'),
    L('md', 2, 'third', "Since we were eleven, she's never once said the thing straight.", 'Từ hồi tụi tôi mười một tuổi, cậu ấy chưa lần nào nói thẳng điều mình muốn.'),
    L('md', 3, 'third', 'Listen to the end of her story. The end is where she hides it.', 'Nghe tới cuối câu chuyện của cậu ấy. Điều cậu ấy giấu nằm ở cuối.'),
    L('md', 4, 'them', 'I just want to be the first person you tell things to.', 'Em chỉ muốn là người đầu tiên được anh kể mọi chuyện.'),
    L('md', 5, 'them', 'Not the last. Not after Hal and the bus driver.', 'Không phải người cuối cùng. Không phải sau Hal và bác tài xế.'),
    L('md', 6, 'third', "There. That's the end of the story. Was that so hard?", 'Đấy. Hết câu chuyện rồi. Khó lắm à?'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Nora', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Amira', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Amira cần điều gì?', options: [{ id: 'first', vi: 'Là người đầu tiên được bạn kể mọi chuyện' }, { id: 'move', vi: 'Bạn chuyển hẳn lên Westbay ở' }, { id: 'hal', vi: 'Bạn thôi nói chuyện với Hal' }], answer: 'first', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `amira-consider-${n}`,
  title: (['Ngày cân nhắc đầu tiên', 'Ngày cân nhắc thứ hai', 'Ngày cân nhắc cuối cùng'] as const)[n - 1],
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
  'Ngày đầu sau khi nộp đơn. Amira vẫn mở sạp như thường.',
  ['I made tea for two this morning. Habit.', 'Sáng nay em pha trà hai cốc. Quen tay.'],
  ['So, love. How does this story end?', 'Vậy, anh à. Câu chuyện này kết thúc thế nào?'],
  ['Not here. I want to take the papers back.', 'Không phải ở đây. Anh muốn rút lại giấy tờ.'],
  ['Maybe it ends here.', 'Có lẽ nó kết thúc ở đây.'],
  ["Then we'll make it a longer story. Slowly.", 'Vậy mình kể nó dài thêm. Từ từ thôi.'],
  ["Maybe. I hope it's a good ending, at least.", 'Có lẽ. Mong ít ra đó là một cái kết đẹp.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Amira đứng sau sạp, tay cầm mẩu giấy của mẹ.',
  ['Mum asked if she should still cook for you on Sunday.', 'Mẹ hỏi Chủ nhật này có nên nấu phần anh nữa không.'],
  ['What should I tell her?', 'Em nên trả lời mẹ thế nào?'],
  ["Tell her yes. I'll be there on Sunday.", 'Bảo mẹ là có. Chủ nhật anh sẽ tới.'],
  ['Tell her not to cook for me.', 'Bảo mẹ đừng nấu phần anh.'],
  ["She'll make enough for twelve. She always does.", 'Mẹ sẽ nấu đủ cho mười hai người. Lần nào cũng thế.'],
  ["I'll tell her. She'll cook anyway.", 'Em sẽ nói. Nhưng kiểu gì mẹ cũng nấu.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Amira đang kéo bạt che sạp.',
  ["Tomorrow it's signed. I've counted the hours. Twenty-two left.", 'Mai là ký xong. Em đếm từng giờ rồi. Còn hai mươi hai tiếng.'],
  ['Is there anything you want to say?', 'Anh có điều gì muốn nói không?'],
  ["Don't let them sign it. Please stay.", 'Đừng để người ta ký. Làm ơn ở lại.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ['I was hoping. I was counting on it.', 'Em đã mong thế. Em đã trông vào điều đó.'],
  ['We did. Look after yourself, love.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe nhé.'],
);

const parting: DramaScene = {
  id: 'amira-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Amira ngồi lần cuối sau sạp gia vị, mùi thì là còn vương.',
  lines: [
    L('pt', 1, 'them', 'Whatever happens, your cardamom is always half price here.', 'Dù thế nào, bạch đậu khấu của anh ở đây luôn nửa giá.'),
    L('pt', 2, 'them', 'And if you ever guess it with your eyes shut, it is free.', 'Còn nếu anh nhắm mắt mà đoán trúng, thì miễn phí.'),
    L('pt', 3, 'you', 'Thank you, Amira. For everything.', 'Cảm ơn em, Amira. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 1), q: 'Amira hứa điều gì?', options: [{ id: 'cardamom', vi: 'Bạch đậu khấu luôn nửa giá' }, { id: 'saffron', vi: 'Nghệ tây luôn miễn phí' }, { id: 'cinnamon', vi: 'Quế luôn nửa giá' }], answer: 'cardamom', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'amira-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều vắng. Bạn đi ngang sạp gia vị, Amira giơ một nắm gì đó lên.',
  lines: [
    L('rc', 1, 'them', 'Close your eyes. Smell this one. Go on.', 'Nhắm mắt lại. Ngửi cái này. Thử đi.'),
    L('rc', 2, 'them', "Seven boats and a sunset. That's what it smells like to me.", 'Bảy chiếc thuyền và một buổi hoàng hôn. Với em, nó có mùi như thế.'),
    L('rc', 3, 'them', 'Funny what a smell brings back.', 'Lạ thật, một mùi hương gợi lại bao nhiêu chuyện.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Amira đang nhắc lại chuyện gì?', options: [{ id: 'boats', vi: 'Buổi chiều hai người đếm thuyền ở bến phà' }, { id: 'cardamom', vi: 'Lần đầu bạn đoán ra bạch đậu khấu' }, { id: 'lantern', vi: 'Chiếc đèn lồng màu nghệ ở sạp của Sol' }], answer: 'boats', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'amira',
  mediator: 'nora',
  birthdayDate: '11-08',
  promises: [promise1, promise2],
  kept: [kept1, kept2],
  arcs: {
    missed: { quarrel: quarrelMissed, cold: coldMissed, apology: apologyMissed },
    gift: { quarrel: quarrelGift, cold: coldGift, apology: apologyGift },
    outing: { quarrel: quarrelOuting, cold: coldOuting, apology: apologyOuting },
    neglect: { quarrel: quarrelNeglect, cold: coldNeglect, apology: apologyNeglect },
  },
  birthday: { tell: birthdayTell, day: birthdayDay },
  cool: [cool1, cool2],
  separation,
  mediation,
  consider: [consider1, consider2, consider3],
  parting,
  ex: {
    greet: {
      you: [L('ex', 1, 'them', 'Oh. Hello. Cardamom, as usual?', 'Ồ. Chào. Bạch đậu khấu, như mọi khi hả?'), L('ex', 2, 'them', "Mum asks about you. I tell her you're fine.", 'Mẹ hay hỏi thăm anh. Em bảo anh vẫn khỏe.')],
      them: [L('ex', 3, 'them', "Hi. You look well. I'm glad.", 'Chào. Trông anh khỏe. Em mừng.'), L('ex', 4, 'them', "I'm doing better. I count less these days.", 'Em đỡ hơn rồi. Dạo này em đếm ít hơn.')],
      kind: [L('ex', 5, 'them', 'There you are, love! Half price, like I said.', 'Anh đây rồi! Nửa giá, như em đã nói.'), L('ex', 6, 'them', 'Come and smell the new saffron. Eyes closed.', 'Lại đây ngửi nghệ tây mới về. Nhắm mắt lại.')],
    },
    reconcile,
  },
};
