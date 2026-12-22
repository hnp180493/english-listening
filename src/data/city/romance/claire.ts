// claire · Claire, editor at Harbour Press and its bookshop on Arts Street: courtship, wedding, married life and its
// drama (docs/marriage-plan.md §7, M4; the contract in ./index and core/town/romanceTypes Suitor, core/town/dramaTypes
// DramaPack). Canon (docs/city.md §2, §6, §8 `manuscript`, §10–§12, §16, §19, §21; data/city/episodesB.ts
// ct-claire-1..3, overheard.ts co-8, seasonsA.ts, jobs/act2Callin.ts, sideProfessor.ts): Daniel's sister, a little
// older; reads forty books a year for work; would only use a pencil on her brother's pages ("pencil only, always: he's
// known since he was nine"); "it depends is what people say when they're scared to choose"; hates the shop phone;
// Daniel rings her every Sunday; Kit buys his two-dollar paperbacks from her; Daniel writes in booth three at Bo's and Bo
// kept a napkin page; Mr Finch has kept Daniel's library card twenty years; Pete keeps her umbrellas; page ninety, the
// umbrella page; she went alone to Professor Adeyemi to ask whether to print Daniel's book.
//
// Her wound (planted at Bo's on date 3, paid off at the bus door on date 8, the proposal and the vows): at fourteen she
// gave her nine-year-old brother's first story back covered in red pen, and he has not handed her a page since (the
// first chapter he left on her counter, ct-claire-2, and went; the book he sent up on the no. 9); so she
// uses a pencil ("a pencil rubs out") and circles words instead of crossing them out. Her crisis is her own (date 7):
// Daniel's whole book came up "only for you"; she has written sixty pages of notes on it, the red pen all over again,
// and means to give everything to Professor Adeyemi at nine the next morning, behind Daniel's back, and let him tell
// Daniel. The key line turns on sixty / sixteen. Heard right, the editor cuts her own notes, sixty pages to one. On
// date 8 she gets on the no. 9 to take that page down herself, and Daniel gets off it with the eleven red pages he
// kept for twenty years. The proposal pays it off: a page written in pen, and her yes in pen, her first since fourteen.
//
// The route (docs/romance-branching.md §14): confess (the book upside down, "I'm circling think") → 1 Mr Finch, the
// twenty-year library card / 2 the Lumen, editing the film in the dark / 3 booth three at Bo's: the red pen, KEY
// hasn't ("He hasn't handed me a page since") / 4 Pete's three umbrellas, rain at Tess's cart / 5 Sunday eleven
// o'clock, the shop phone: Daniel's book is finished, the club on Thursday, KEY won't / wanna ("I won't go") / 6
// Professor Adeyemi's tea: "a chapter is finished when somebody else has read it", a second reader / 7 CRISIS, KEY
// sixty / sixteen / 8 the bus door: two envelopes → the proposal (good / usual / "not yet"), two make-up dates
// (nineteen / ninety, wanna / won't), the vows, nine chapters of married life.
// Flags: claire-told-pen (date 3) → the good ending, the vows; claire-ears (5: he goes to the club and listens for
// her) → 6; claire-cut-notes (7) → 7, 8; claire-left-notes (7, walked out) → 8, the return date, "not yet";
// claire-shelved (make-up 1).
//
// Not a closed track for two: Daniel (a town resident, `as: 'school'`, on the shop phone, at the bus door, at the
// wedding, married Sundays), Professor Adeyemi (6, the wedding), Mr Finch, Iris, Bo, Pete, Tess, Gianna and Kit speak
// in her scenes; Priya brings walk one hundred and one, Amira her spice labels (married life).
//
// Her way when she is jealous, angry or sorry: an editor's precision and dry understatement. She quotes the learner's
// exact words back and picks at ONE word ("I'm circling probably"). The drama checks test exactly that: hear the exact
// word (typed chunks, in the apologies and in one quarrel), and answer what that word meant to her.
//
// Her faces are the one sheet of nine (docs/portraits/westbay/claire.md). Courted by a man: before her yes "tôi" /
// "bạn", after it she is "em" and he "anh". Voices: hers is Gemini Erinome with a delivery and an accent of her own
// (core/town/cityVoices); a Westbay line without a clip plays the browser voice; Daniel speaks in his town voice.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

// ───────────────────────── courtship ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'claire',
  courtedBy: 'male',
  confess: {
    id: 'claire-confess',
    title: 'Cuốn sách cầm ngược',
    scene: 'Hiệu sách Harbour Press lúc sắp đóng cửa. Bạn đứng ở kệ truyện trinh thám đã một tiếng, tay cầm một cuốn sách.',
    lines: [
      { who: 'them', en: "We close in five minutes. You've been at that shelf for an hour.", vi: 'Năm phút nữa tôi đóng cửa. Bạn đứng ở kệ đó cả tiếng rồi.', mood: 'neutral' },
      { who: 'you', en: "I wasn't really reading, Claire.", vi: 'Thật ra tôi chẳng đọc gì cả, Claire.' },
      { who: 'them', en: "I know. You've held that book upside down since six.", vi: 'Tôi biết. Bạn cầm ngược cuốn đó từ sáu giờ rồi.', mood: 'thinking' },
      { who: 'you', en: "I didn't come for a book. I think I'm falling for you.", vi: 'Tôi đâu có đến vì sách. Tôi nghĩ là tôi đang phải lòng bạn.' },
      { who: 'them', en: "You think. I'm circling think. Try it again without it.", vi: 'Nghĩ là. Tôi khoanh chữ nghĩ là. Bạn nói lại đi, bỏ chữ đó ra.', mood: 'thinking' },
      { who: 'you', en: "I'm falling for you, Claire.", vi: 'Tôi đang phải lòng bạn, Claire.' },
      { who: 'narr', vi: 'Claire đặt cây bút chì xuống quầy. Lần đầu tiên bạn thấy cô không biết nói gì.', cg: 'claire-cg-upside-down' },
      { who: 'them', en: "Much better. A clean copy. And yes, the answer's yes.", vi: 'Hay hơn nhiều. Bản sạch rồi. Và có, em đồng ý.', mood: 'love' },
      { who: 'them', en: "Now turn the sign to closed. I'm not opening the door to anyone tonight.", vi: 'Giờ anh lật tấm biển sang đóng cửa đi. Tối nay em không mở cửa cho ai nữa.', mood: 'happy' },
    ],
  },
  dates: [
    {
      id: 'claire-date-1',
      title: 'Hẹn hò lần đầu: món nợ ở thư viện',
      scene: 'Thư viện đại học, chiều thứ Tư. Ông Finch thì thầm chào hai người ngay từ ngoài bậc cửa.',
      lines: [
        { who: 'them', en: 'He whispers even outside. Even at the football, his wife says.', vi: 'Ông ấy thì thầm cả ở ngoài trời. Vợ ông bảo xem bóng đá ông cũng thì thầm.', mood: 'happy' },
        { who: 'them', en: "I'm here on family business. Daniel owes this library one book.", vi: 'Em tới đây vì việc nhà. Daniel nợ thư viện này một cuốn sách.', mood: 'neutral' },
        { who: 'you', en: "Only one? What's it about?", vi: 'Có một cuốn thôi à? Sách về gì vậy?' },
        { who: 'them', en: 'Commas. Twenty years overdue. I bought a new copy.', vi: 'Dấu phẩy. Trễ hạn hai mươi năm. Em mua một cuốn mới để trả thay.', mood: 'pout' },
        { who: 'narr', vi: 'Ông Finch cầm cuốn sách mới, lật vài trang, rồi rút từ ngăn kéo ra một tấm thẻ thư viện đã ố vàng.', cg: 'claire-cg-library-fine' },
        { who: 'other', as: 'finch', en: "Sorry, sorry. Daniel's card. I've kept it twenty years. The fine is ninety dollars.", vi: 'Xin lỗi, xin lỗi. Thẻ của Daniel. Tôi giữ nó hai mươi năm rồi. Tiền phạt là chín mươi đô.' },
        { who: 'them', en: "He's joking. I think. Twenty years, and he kept the card.", vi: 'Ông đùa thôi. Em nghĩ vậy. Hai mươi năm, mà ông vẫn giữ tấm thẻ.', mood: 'surprised' },
        { who: 'them', en: "Let's go, before I start whispering too.", vi: 'Mình đi thôi, không thì em cũng bắt đầu thì thầm mất.', mood: 'happy' },
      ],
      choice: {
        after: 6,
        q: 'Tiền phạt chín mươi đô. Bạn nói gì?',
        options: [
          {
            id: 'claire-date-1-a',
            en: "I'll pay half. Daniel taught me, after all.",
            vi: 'Anh trả một nửa. Dù sao thầy Daniel cũng đã dạy anh.',
            points: 20,
            reply: [{ who: 'them', en: "Half. Fine. You're a dangerously good influence.", vi: 'Một nửa. Được. Ở gần anh, em nhiễm thói tốt nhanh quá, đáng lo đấy.', mood: 'love' }],
          },
          {
            id: 'claire-date-1-b',
            en: 'Tell him nineteen. It sounds smaller.',
            vi: 'Bảo ông là mười chín đi. Nghe nhỏ hơn.',
            points: 15,
            reply: [{ who: 'them', en: 'Ninety, not nineteen. Mr Finch never mumbles a number.', vi: 'Chín mươi, không phải mười chín. Ông Finch chưa bao giờ nói lí nhí một con số.', mood: 'happy' }],
          },
          {
            id: 'claire-date-1-c',
            en: "Can't Daniel pay his own fine?",
            vi: 'Thầy Daniel không tự trả được à?',
            points: 0,
            reply: [{ who: 'them', en: "He could. He won't. That's brothers.", vi: 'Được chứ. Nhưng nó sẽ không trả. Em trai là vậy.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-2',
      title: 'Hẹn hò lần hai: biên tập trong bóng tối',
      scene: 'Tối thứ Sáu ở rạp Lumen. Iris xé vé, nhìn hai người từ đầu tới chân.',
      lines: [
        { who: 'other', as: 'iris', en: 'Two tickets. And Claire, that coat is a crime. I say it kindly.', vi: 'Hai vé. Mà Claire này, cái áo khoác đó là một tội ác. Tôi nói với ý tốt đấy.' },
        { who: 'them', en: "She says it every Friday. It's the same coat.", vi: 'Thứ Sáu nào cô ấy cũng nói thế. Vẫn cái áo đó.', mood: 'happy' },
        { who: 'you', en: 'Is she always like that?', vi: 'Cô ấy lúc nào cũng thế à?' },
        { who: 'them', en: 'Always. She says the film runs twenty minutes too long.', vi: 'Lúc nào cũng thế. Cô ấy bảo phim này dài thừa hai mươi phút.', mood: 'neutral' },
        { who: 'narr', vi: 'Đèn tắt. Tới giữa phim, Claire bắt đầu gõ cây bút chì lên đầu gối.' },
        { who: 'them', en: "She's right. This scene could go. And this one.", vi: 'Cô ấy nói đúng. Cảnh này cắt được. Cả cảnh này nữa.', mood: 'thinking' },
        { who: 'you', en: 'Are you editing the film? In the dark?', vi: 'Em đang biên tập cả bộ phim à? Trong bóng tối?' },
        { who: 'them', en: "I can't help it. Hold my hand, then I'll have to stop.", vi: 'Em không nhịn được. Anh nắm tay em đi, thế là em phải thôi.', mood: 'love', cg: 'claire-cg-cinema' },
      ],
      choice: {
        after: 7,
        q: 'Claire chìa tay ra. Bạn làm gì?',
        options: [
          {
            id: 'claire-date-2-a',
            en: 'Deal. No more editing tonight.',
            vi: 'Chốt. Tối nay không biên tập nữa.',
            points: 20,
            reply: [{ who: 'them', en: "Fine. But the ending's too long. I'm only saying.", vi: 'Được. Nhưng đoạn kết dài quá. Em chỉ nói vậy thôi.', mood: 'happy' }],
          },
          {
            id: 'claire-date-2-b',
            en: 'Only if you tell me which scene goes next.',
            vi: 'Chỉ khi em nói cho anh biết cảnh nào bị cắt tiếp theo.',
            points: 15,
            reply: [{ who: 'them', en: 'The kiss. Far too slow. Hold still.', vi: 'Cảnh hôn. Chậm quá. Ngồi yên nào.', mood: 'love' }],
          },
          {
            id: 'claire-date-2-c',
            en: 'Shh. People are trying to watch.',
            vi: 'Suỵt. Người ta đang xem phim.',
            points: 0,
            reply: [{ who: 'them', en: 'Right. Of course. Sorry.', vi: 'Ừ. Phải rồi. Xin lỗi.', mood: 'sad' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-3',
      title: 'Hẹn hò lần ba: ô ghế số ba',
      scene: 'Chiều thứ Năm, quán karaoke của Bo chưa mở cửa. Bo đang lau ly sau quầy; Claire dẫn bạn tới ô ghế số ba trong góc.',
      // branching (docs/romance-branching.md §14): her wound, told for the first time; the key line (7) turns on
      // "hasn't": her brother has not handed her a page since (he leaves them on the counter, ct-claire-2). Heard as "he has", glad he forgave her or trusts her again
      // is the miss, as warm as the right answers. `claire-told-pen`: the learner knew the red pen (the good ending, vows)
      lines: [
        { who: 'other', as: 'bo', en: "Booth three, Claire? That's your brother's. Wednesdays, before we open.", vi: 'Ô số ba hả Claire? Chỗ của em trai cô đấy. Chiều thứ Tư nào cũng ngồi, trước giờ mở cửa.' },
        { who: 'them', en: 'I know. I wanted to sit where he writes. Just once.', vi: 'Em biết. Em muốn ngồi chỗ nó viết. Một lần thôi.', mood: 'thinking' },
        { who: 'other', as: 'bo', en: 'He left a page on a napkin once. I kept it. Want to see?', vi: 'Có lần cậu ấy viết một trang lên khăn giấy rồi để lại. Tôi giữ đấy. Cô muốn xem không?' },
        { who: 'them', en: "No. Thank you, Bo. It isn't mine to read.", vi: 'Không ạ. Cảm ơn anh Bo. Cái đó không phải để em đọc.', mood: 'sad' },
        { who: 'you', en: 'You read forty books a year. Why never his?', vi: 'Năm nào em cũng đọc bốn mươi cuốn sách. Sao chưa bao giờ đọc của thầy ấy?' },
        { who: 'them', en: 'When he was nine, he gave me his first story. Eleven pages.', vi: 'Hồi nó chín tuổi, nó đưa em đọc truyện đầu tiên của nó. Mười một trang.', mood: 'thinking' },
        { who: 'them', en: 'I was fourteen and very clever. I gave it back covered in red pen.', vi: 'Em mười bốn tuổi, giỏi giang lắm. Em trả lại nó, trang nào cũng đỏ lòm mực đỏ.', mood: 'sad' },
        { who: 'them', en: "He hasn't handed me a page since. Not one.", vi: 'Từ đó tới giờ nó chưa tự tay đưa em trang nào. Không một trang.', mood: 'sad', cg: 'claire-cg-booth-three' },
        { who: 'them', en: 'So I use a pencil. A pencil rubs out.', vi: 'Nên em dùng bút chì. Bút chì thì tẩy được.', mood: 'thinking' },
      ],
      choice: {
        after: 7,
        hear: [7],
        q: 'Bo lặng lẽ cất cái khăn giấy vào ngăn kéo. Bạn nói gì?',
        options: [
          {
            id: 'claire-date-3-d',
            en: "Not one page since? Then you've carried that pen a long time.",
            vi: 'Từ đó tới giờ không một trang nào? Vậy là em đã mang cây bút đỏ đó theo lâu lắm rồi.',
            points: 20,
            heard: true,
            sets: ['claire-told-pen'],
            reply: [{ who: 'them', en: "Twenty years. You're the first person I've told.", vi: 'Hai mươi năm. Anh là người đầu tiên em kể.', mood: 'moved' }],
          },
          {
            id: 'claire-date-3-e',
            en: 'Then ask him for one page. Just one. In pencil.',
            vi: 'Vậy em xin thầy ấy một trang đi. Một trang thôi. Bằng bút chì.',
            points: 15,
            heard: true,
            sets: ['claire-told-pen'],
            reply: [{ who: 'them', en: 'One page. I might be brave enough for one.', vi: 'Một trang. Một trang thì có khi em đủ can đảm.', mood: 'thinking' }],
          },
          {
            id: 'claire-date-3-f',
            en: "Then he forgave you. You read his pages now, don't you?",
            vi: 'Vậy là thầy ấy tha thứ cho em rồi. Giờ em được đọc các trang của thầy ấy, phải không?',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Forgave me? He hasn't handed me a single page.", vi: 'Tha thứ á? Nó có tự tay đưa em trang nào đâu.', mood: 'pout' },
              { who: 'them', en: "He hasn't handed me a page. Not since he was nine.", vi: 'Nó chưa tự tay đưa em trang nào. Từ năm nó chín tuổi.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Claire nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'claire-date-3-f1',
                  en: "Sorry. Not one page. Then I'm glad you told me.",
                  vi: 'Xin lỗi em. Không một trang nào. Vậy anh mừng là em đã kể với anh.',
                  points: 10,
                  sets: ['claire-told-pen'],
                  reply: [{ who: 'them', en: "So am I. I've never said it out loud.", vi: 'Em cũng vậy. Em chưa bao giờ nói chuyện này thành lời.', mood: 'moved' }],
                },
                {
                  id: 'claire-date-3-f2',
                  en: 'Maybe he just likes to finish things first.',
                  vi: 'Có khi thầy ấy chỉ muốn viết xong rồi mới cho xem.',
                  points: -5,
                  reply: [{ who: 'them', en: 'Twelve years. He never finishes. That is the point.', vi: 'Mười hai năm rồi. Nó có viết xong bao giờ đâu. Vấn đề là ở đó.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'claire-date-3-g',
            en: 'Good. So he trusts you again, after all that.',
            vi: 'Tốt. Vậy là sau chừng ấy chuyện, thầy ấy lại tin em rồi.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Trusts me? He hasn't handed me one page. Not one.", vi: 'Tin em á? Nó chưa tự tay đưa em trang nào. Không một trang.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  moreDates: [
    {
      id: 'claire-date-4',
      title: 'Hẹn hò lần bốn: ba cái ô của Pete',
      scene: 'Sáng thứ Bảy ở Ga trung tâm, trời sắp mưa. Claire dẫn bạn tới phòng đồ thất lạc của Pete; xe cà phê của Tess đứng ngay ngoài cửa.',
      lines: [
        { who: 'other', as: 'pete', en: "Claire! Three umbrellas, two years. I've given them names.", vi: 'Claire! Ba cái ô, hai năm rồi. Tôi đặt tên cho chúng luôn rồi.' },
        { who: 'them', en: "I leave one on the nine every spring. It's a tradition now.", vi: 'Mùa xuân nào em cũng để quên một cái trên xe số 9. Giờ thành lệ rồi.', mood: 'happy' },
        { who: 'other', as: 'pete', en: "This black one's your brother's. He left it the same week as you.", vi: 'Cái màu đen này là của em trai cô. Cậu ấy để quên cùng tuần với cô.' },
        { who: 'them', en: "Of course he did. He's put an umbrella in his book too.", vi: 'Đương nhiên rồi. Nó còn cho cả một cái ô vào sách của nó.', mood: 'pout' },
        { who: 'them', en: "A woman who leaves hers behind on purpose. He swears it isn't me.", vi: 'Một người phụ nữ cố tình để quên ô. Nó thề đó không phải em.', mood: 'thinking' },
        { who: 'narr', vi: 'Ra tới cửa ga thì mưa đổ xuống. Hai người đứng nép dưới mái hiên cạnh xe cà phê của Tess, ba cái ô vẫn kẹp dưới nách Claire.', cg: 'claire-cg-rain' },
        { who: 'other', as: 'tess', en: "Three umbrellas, and you're both soaked. Two coffees. On the house.", vi: 'Ba cái ô mà hai người vẫn ướt sũng. Hai ly cà phê. Tôi mời.' },
        { who: 'them', en: 'So. Three umbrellas, two people. What do you suggest?', vi: 'Vậy đó. Ba cái ô, hai người. Anh tính sao?', mood: 'happy' },
      ],
      choice: {
        after: 7,
        q: 'Mưa vẫn rơi. Bạn tính sao?',
        options: [
          {
            id: 'claire-date-4-a',
            en: 'Open one. Leave it on the nine next spring. Tradition.',
            vi: 'Mở một cái. Mùa xuân tới để quên nó trên xe số 9. Theo lệ.',
            points: 20,
            reply: [{ who: 'them', en: "Best wet day I've had in years. Don't tell Pete.", vi: 'Ngày mưa vui nhất của em trong mấy năm nay. Đừng kể với Pete.', mood: 'love' }],
          },
          {
            id: 'claire-date-4-b',
            en: "Give two back to Pete. He'll miss them.",
            vi: 'Trả lại Pete hai cái đi. Anh ấy sẽ nhớ chúng đấy.',
            points: 15,
            reply: [
              { who: 'other', as: 'pete', en: "I would, actually. The green one's called Wednesday.", vi: 'Nhớ thật đấy. Cái màu xanh tên là Thứ Tư.' },
              { who: 'them', en: 'Wednesday. Of course it is. Hand it over, Pete.', vi: 'Thứ Tư. Tất nhiên rồi. Đưa đây, Pete.', mood: 'happy' },
            ],
          },
          {
            id: 'claire-date-4-c',
            en: "Walk anyway. It's only rain.",
            vi: 'Cứ đi thôi. Mưa thôi mà.',
            points: 5,
            reply: [{ who: 'them', en: 'Only rain. Says the man without a single umbrella.', vi: 'Mưa thôi mà. Nói thế vì anh chẳng có lấy một cái ô.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-5',
      title: 'Hẹn hò lần năm: mười một giờ Chủ nhật',
      scene: 'Chủ nhật, hiệu sách nghỉ. Mười một giờ, giờ Daniel gọi điện hằng tuần; Claire đứng cách cái điện thoại của tiệm hai bước.',
      // branching (docs/romance-branching.md §14): Daniel's book is finished and he reads its last page at his club on
      // Thursday; the key line (6) turns on won't / wanna: she will not go. Heard as "I wanna go", booking the bus or
      // ringing him back with a yes is the miss. `claire-ears`: the learner goes down to listen for her (date 6)
      lines: [
        { who: 'narr', vi: 'Chuông reo. Claire nhìn bạn, rồi nhìn cái điện thoại.' },
        { who: 'them', en: "It's Daniel. Eleven o'clock, every Sunday. You answer it.", vi: 'Daniel đấy. Mười một giờ, Chủ nhật nào cũng vậy. Anh nghe đi.', mood: 'worried' },
        { who: 'other', as: 'school', en: "Hello? Oh, it's you! Is my sister hiding behind the counter?", vi: 'A lô? Ồ, em đấy à! Chị thầy đang trốn sau quầy phải không?' },
        { who: 'other', as: 'school', en: "Tell her the book's finished. All of it. Twelve years.", vi: 'Nhắn chị ấy là cuốn sách xong rồi. Toàn bộ. Mười hai năm.' },
        { who: 'other', as: 'school', en: "I'm reading the last page at my club on Thursday. Ask her to come.", vi: 'Tối thứ Năm thầy sẽ đọc trang cuối ở câu lạc bộ. Em rủ chị ấy xuống nhé.' },
        { who: 'narr', vi: 'Bạn chuyển lời. Claire cầm lấy ống nghe, nói "Chị nghe rồi", rồi đặt máy xuống thật nhẹ.' },
        { who: 'them', en: "Thursday. He wants me there. I won't go.", vi: 'Thứ Năm. Nó muốn em có mặt. Em sẽ không đi.', mood: 'sad', cg: 'claire-cg-wont-go' },
        { who: 'them', en: "If I'm in the room, he'll read it to my pencil.", vi: 'Có em ngồi đó, nó sẽ đọc cho cây bút chì của em nghe.', mood: 'thinking' },
        { who: 'them', en: 'So go for me. Then come back and tell me his face.', vi: 'Vậy anh đi thay em. Rồi về kể em nghe mặt nó lúc đọc.', mood: 'love', if: 'claire-ears' },
        { who: 'them', en: "I'll ring him next Sunday. Like always.", vi: 'Chủ nhật tới em sẽ gọi cho nó. Như mọi khi.', mood: 'sad', unless: 'claire-ears' },
      ],
      choice: {
        after: 6,
        hear: [6],
        q: 'Claire đặt ống nghe lên quầy. Bạn nói gì?',
        options: [
          {
            id: 'claire-date-5-d',
            en: "Then I'll go. I'll listen for you, and tell you every word.",
            vi: 'Vậy anh đi. Anh nghe thay em, rồi kể em nghe từng chữ.',
            points: 20,
            heard: true,
            sets: ['claire-ears'],
            reply: [{ who: 'them', en: 'Every word? Even the commas?', vi: 'Từng chữ á? Cả dấu phẩy à?', mood: 'surprised' }],
          },
          {
            id: 'claire-date-5-e',
            en: "Why not? You're the one he wants there.",
            vi: 'Sao lại không? Em là người thầy ấy muốn có mặt nhất mà.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "That's exactly why.", vi: 'Chính vì thế đấy.', mood: 'sad' }],
          },
          {
            id: 'claire-date-5-f',
            en: "Good. I'll get two tickets for the nine on Thursday.",
            vi: 'Tốt. Anh sẽ mua hai vé xe số 9 cho thứ Năm.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Two tickets? I said I won't go.", vi: 'Hai vé á? Em bảo em không đi mà.', mood: 'pout' },
              { who: 'them', en: "I won't go. I'm staying here.", vi: 'Em sẽ không đi. Em ở lại đây.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Claire nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'claire-date-5-f1',
                  en: "Sorry. Then I'll go alone, and tell you every word.",
                  vi: 'Xin lỗi em. Vậy anh đi một mình, rồi kể em nghe từng chữ.',
                  points: 10,
                  sets: ['claire-ears'],
                  reply: [{ who: 'them', en: 'Every word. Even the commas.', vi: 'Từng chữ. Cả dấu phẩy.', mood: 'moved' }],
                },
                {
                  id: 'claire-date-5-f2',
                  en: "He'll be hurt, Claire. Think about it.",
                  vi: 'Thầy ấy sẽ buồn đấy, Claire. Em nghĩ lại đi.',
                  points: -5,
                  reply: [{ who: 'them', en: "I've thought about it for twenty years.", vi: 'Em đã nghĩ về chuyện đó hai mươi năm rồi.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'claire-date-5-g',
            en: 'Great. Shall I ring him back and tell him yes?',
            vi: 'Tuyệt. Để anh gọi lại báo thầy ấy là em đồng ý nhé?',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "No! I said I won't go. Put that phone down.", vi: 'Đừng! Em bảo em không đi mà. Đặt cái điện thoại đó xuống.', mood: 'surprised' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-6',
      title: 'Hẹn hò lần sáu: trà mật ong của giáo sư',
      scene: 'Chiều thứ Sáu, phòng thí nghiệm ngữ âm ở trường đại học. Giáo sư Adeyemi rót trà có mật ong; một ngăn kéo đầy vé phà cũ để mở trên bàn.',
      lines: [
        { who: 'them', en: 'You went to the club. So? How did he read it?', vi: 'Anh đi câu lạc bộ rồi. Sao? Nó đọc thế nào?', mood: 'worried', if: 'claire-ears' },
        { who: 'you', en: 'His voice shook the whole time. He says only he could hear it.', vi: 'Giọng thầy ấy run suốt. Thầy bảo chỉ mình thầy nghe ra.', if: 'claire-ears' },
        { who: 'them', en: "Only he could hear it. That's him exactly.", vi: 'Chỉ mình nó nghe ra. Đúng là nó.', mood: 'moved', if: 'claire-ears' },
        { who: 'them', en: "He read his last page on Thursday. I wasn't there.", vi: 'Thứ Năm nó đọc trang cuối. Em không có mặt.', mood: 'sad', unless: 'claire-ears' },
        { who: 'them', en: 'And yesterday the whole book came up on the nine. Only for me.', vi: 'Rồi hôm qua cả cuốn sách theo xe số 9 lên. Chỉ gửi cho mình em.', mood: 'thinking' },
        { who: 'other', as: 'adeyemi', en: 'Only for you. A chapter is finished when somebody else has read it.', vi: 'Chỉ cho cô. Một chương chỉ xong khi có người khác đọc nó.' },
        { who: 'other', as: 'adeyemi', en: "And you, Claire says you're training your ear. How long each day?", vi: 'Còn cậu, Claire bảo cậu đang luyện tai. Mỗi ngày bao lâu?' },
        { who: 'other', as: 'adeyemi', en: 'If Daniel ever wants a second reader, my door is open. Tell him.', vi: 'Nếu Daniel cần thêm một người đọc, cửa phòng tôi luôn mở. Cô nhắn cậu ấy nhé.' },
        { who: 'them', en: "A second reader. I'll keep that. In pencil.", vi: 'Một người đọc thứ hai. Em ghi nhớ. Bằng bút chì.', mood: 'thinking', cg: 'claire-cg-honey-tea' },
      ],
      choice: {
        after: 6,
        q: 'Giáo sư Adeyemi chờ, tay cầm tách trà. Bạn trả lời sao?',
        options: [
          {
            id: 'claire-date-6-a',
            en: 'Twenty minutes. Every day, even the days I hear nothing.',
            vi: 'Hai mươi phút. Ngày nào cũng nghe, kể cả hôm chẳng nghe ra gì.',
            points: 20,
            reply: [
              { who: 'other', as: 'adeyemi', en: "Good. Hours, not talent. Nobody is lazy. It's rhythm.", vi: 'Tốt. Là số giờ, không phải năng khiếu. Không ai lười cả. Là nhịp điệu thôi.' },
              { who: 'them', en: "He's never said that so kindly to me.", vi: 'Ông chưa bao giờ nói với em nhẹ nhàng như thế.', mood: 'happy' },
            ],
          },
          {
            id: 'claire-date-6-b',
            en: 'Not enough. But I listen to Claire every day.',
            vi: 'Chưa đủ. Nhưng ngày nào tôi cũng nghe Claire nói.',
            points: 15,
            reply: [{ who: 'them', en: 'He does. He even hears my commas.', vi: 'Thật đấy. Anh ấy nghe ra cả dấu phẩy của em.', mood: 'love' }],
          },
          {
            id: 'claire-date-6-c',
            en: "I'm hoping to be fluent by the summer.",
            vi: 'Tôi mong tới mùa hè là nghe nói trôi chảy.',
            points: 5,
            reply: [{ who: 'other', as: 'adeyemi', en: "I promise nothing. Come back in a year, and we'll see.", vi: 'Tôi không hứa gì cả. Một năm nữa quay lại đây, rồi ta xem.' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-7',
      title: 'Hẹn hò lần bảy: sáu mươi trang bút chì',
      scene: 'Đêm thứ Sáu, một tuần sau. Hiệu sách đã tắt đèn, chỉ còn ngọn đèn bàn ở quầy. Cửa chưa khóa; Claire ngồi đó, trước mặt là bản thảo của Daniel và một xấp giấy viết bút chì dày cộm.',
      // branching, her crisis (docs/romance-branching.md §14): the key line (4) turns on a number, sixty pages of notes
      // (the red pen again), not sixteen. Heard right, the editor cuts her own notes (`claire-cut-notes`) and the plan to
      // hand it all to Adeyemi behind Daniel's back is over; heard as sixteen, telling her to send them is the miss, as
      // warm as the right answers. Walking out after the second chance (`claire-left-notes`) is the only way she ends it
      // (with the route's bond low); she lies to Daniel on the phone unless the notes were cut
      lines: [
        { who: 'them', en: "Don't turn the big light on. Please.", vi: 'Đừng bật đèn lớn. Em xin anh.', mood: 'sad' },
        { who: 'them', en: "I finished it on Tuesday. It's good. It's really good.", vi: 'Em đọc xong từ thứ Ba. Hay lắm. Hay thật sự.', mood: 'sad' },
        { who: 'narr', vi: 'Cạnh bản thảo là một cây bút bi đỏ của quầy thu ngân, nắp vẫn đóng. Bạn chưa từng thấy cây bút mực nào nằm trên quầy này.' },
        { who: 'them', en: 'And then I wrote him notes. In pencil, like always.', vi: 'Rồi em viết nhận xét cho nó. Bằng bút chì, như mọi khi.', mood: 'thinking' },
        { who: 'them', en: "Sixty pages of notes. It's the red pen all over again.", vi: 'Sáu mươi trang nhận xét. Lại cây bút đỏ năm nào.', mood: 'sad', cg: 'claire-cg-sixty-pages' },
        { who: 'them', en: "Tomorrow at nine I'll give it all to Professor Adeyemi. Let him tell Daniel.", vi: 'Chín giờ sáng mai em sẽ đưa hết cho giáo sư Adeyemi. Để ông ấy nói với Daniel.', mood: 'neutral', unless: 'claire-cut-notes' },
        { who: 'them', en: 'I nearly gave it all to Professor Adeyemi. Behind his back.', vi: 'Em suýt nữa đã đưa hết cho giáo sư Adeyemi. Sau lưng nó.', mood: 'sad', if: 'claire-cut-notes' },
        { who: 'narr', vi: 'Điện thoại của tiệm reo. Hôm nay không phải Chủ nhật. Claire nhìn nó, rồi nhìn bạn, rồi tự nhấc máy.' },
        { who: 'other', as: 'school', en: "Claire? I know it's Friday. I can't sleep. Have you got to the end?", vi: 'Chị à? Em biết hôm nay là thứ Sáu. Em không ngủ được. Chị đọc tới cuối chưa?' },
        { who: 'them', en: "I have, Daniel. Give me till Sunday. One page, from me.", vi: 'Rồi, Daniel. Cho chị tới Chủ nhật. Một trang, của chính chị.', mood: 'moved', if: 'claire-cut-notes' },
        { who: 'them', en: 'Not yet, Daniel. Soon. Go to sleep.', vi: 'Chưa, Daniel. Sắp rồi. Em ngủ đi.', mood: 'sad', unless: 'claire-cut-notes' },
      ],
      choice: {
        after: 4,
        hear: [4],
        q: 'Claire đặt tay lên xấp giấy. Bạn nói gì?',
        options: [
          {
            id: 'claire-date-7-d',
            en: "Sixty? Then you're the editor. Cut your own notes.",
            vi: 'Sáu mươi trang á? Vậy em là biên tập viên mà. Cắt bớt chính ghi chú của em đi.',
            points: 25,
            heard: true,
            sets: ['claire-cut-notes'],
            reply: [
              { who: 'narr', vi: 'Claire nhìn bạn rất lâu. Rồi cô cầm cây bút chì lên, gạch một đường ngang trang đầu tiên.' },
              { who: 'them', en: "Fifty-nine to go. Don't you dare leave.", vi: 'Còn năm mươi chín trang nữa. Anh không được về đâu đấy.', mood: 'moved' },
            ],
          },
          {
            id: 'claire-date-7-e',
            act: 'touch',
            vi: 'Không nói gì, nhấc cả xấp giấy lên, đặt vào tay cô cùng cây bút chì.',
            points: 20,
            heard: true,
            sets: ['claire-cut-notes'],
            reply: [
              { who: 'them', en: 'You want me to edit my own notes.', vi: 'Anh muốn em biên tập chính ghi chú của em.', mood: 'thinking' },
              { who: 'them', en: "Sixty pages down to one. That's the job, isn't it?", vi: 'Sáu mươi trang rút còn một. Nghề của em là thế, phải không?', mood: 'moved' },
            ],
          },
          {
            id: 'claire-date-7-f',
            en: "Only sixteen pages? That's kind, for twelve years. Send them.",
            vi: 'Có mười sáu trang thôi à? Vậy là nhẹ tay lắm, so với mười hai năm. Gửi đi em.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Sixteen? Look at this pile.', vi: 'Mười sáu á? Anh nhìn chồng giấy này đi.', mood: 'pout' },
              { who: 'them', en: 'Sixty. Sixty pages. More than his whole chapter three.', vi: 'Sáu mươi. Sáu mươi trang. Dài hơn cả chương ba của nó.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Claire nói lại, chậm hơn. Bạn làm gì?',
              options: [
                {
                  id: 'claire-date-7-f1',
                  en: 'Sorry. Sixty. Then cut them, Claire. Down to one page.',
                  vi: 'Xin lỗi em. Sáu mươi. Vậy cắt bớt đi, Claire. Còn một trang thôi.',
                  points: 12,
                  sets: ['claire-cut-notes'],
                  reply: [{ who: 'them', en: "One page. You make it sound easy. It's my job.", vi: 'Một trang. Anh nói cứ như dễ lắm. Mà đó là nghề của em thật.', mood: 'thinking' }],
                },
                {
                  id: 'claire-date-7-f2',
                  act: 'leave',
                  vi: 'Bảo cô cứ để giáo sư Adeyemi lo chuyện này, rồi chào cô ra về.',
                  points: -10,
                  sets: ['claire-left-notes'],
                  ends: 'part',
                  reply: [
                    { who: 'them', en: "Then let's stop here. I'm no good at second drafts.", vi: 'Vậy mình dừng ở đây. Em dở khoản viết lại lắm.', mood: 'sad', if: 'bond-low' },
                    { who: 'narr', vi: 'Cửa tiệm khép lại sau lưng bạn. Ngọn đèn bàn ở quầy vẫn sáng.', if: 'bond-low' },
                    { who: 'narr', vi: 'Bạn ra tới phố Nghệ thuật thì nghe tiếng chuông cửa tiệm sau lưng. Claire đứng ở bậc cửa.', unless: 'bond-low' },
                    { who: 'them', en: 'Fine. Adeyemi at nine, then. Goodnight.', vi: 'Được. Vậy chín giờ gặp Adeyemi. Chúc anh ngủ ngon.', mood: 'sad', unless: 'bond-low' },
                  ],
                },
              ],
            },
          },
          {
            id: 'claire-date-7-g',
            en: "Sixteen? I'll help. Read me the worst one first.",
            vi: 'Mười sáu trang á? Anh giúp cho. Đọc anh nghe trang tệ nhất trước.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Sixteen? Sixty. Every one of them is the worst.', vi: 'Mười sáu á? Sáu mươi. Trang nào cũng tệ như nhau.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-8',
      title: 'Hẹn hò lần tám: hai phong bì ở cửa xe',
      scene: 'Sáng Chủ nhật, bến xe số 9 trước Ga trung tâm. Claire đứng ở cửa xe, tay cầm một phong bì mỏng: lần đầu tiên, cô định tự xuống thị trấn.',
      lines: [
        { who: 'them', en: "Professor Adeyemi wouldn't take it. He sent me home with it.", vi: 'Giáo sư Adeyemi không chịu nhận. Ông bảo em mang về.', mood: 'pout', unless: 'claire-cut-notes' },
        { who: 'them', en: 'Sixty pages, cut to one. I am taking it down to him myself.', vi: 'Sáu mươi trang, cắt còn một. Em tự mang xuống cho nó.', mood: 'happy', unless: 'claire-left-notes' },
        { who: 'them', en: 'You left that night. I cut sixty pages to one alone. Two nights.', vi: 'Tối hôm đó anh về. Một mình em cắt sáu mươi trang còn một. Mất hai đêm.', mood: 'sad', if: 'claire-left-notes' },
        { who: 'narr', vi: 'Xe số 9 vào bến, cửa mở. Người bước xuống đầu tiên là Daniel, ôm một phong bì nâu đã cũ.' },
        { who: 'other', as: 'school', en: "Claire? You're getting on the nine? You never come down.", vi: 'Chị? Chị định lên xe số 9 à? Chị có bao giờ xuống đâu.' },
        { who: 'them', en: "And you're getting off it. On a Sunday. With no honey.", vi: 'Còn em thì đang xuống xe. Vào Chủ nhật. Mà không mang mật ong.', mood: 'surprised' },
        { who: 'other', as: 'school', en: "I couldn't wait. I brought you this. I've kept it twenty years.", vi: 'Em không đợi được. Em mang cho chị cái này. Em giữ nó hai mươi năm rồi.' },
        { who: 'narr', vi: 'Trong phong bì là mười một trang giấy kẻ ô, chữ trẻ con, kín mực đỏ đã phai. Claire đứng yên. Daniel nghiêng đầu, đọc to dòng bút chì ngoài phong bì của chị.', cg: 'claire-cg-two-envelopes' },
        { who: 'other', as: 'school', en: 'Cut the rain, keep page ninety, the rest is good. That\'s all?', vi: 'Cắt bớt cơn mưa, giữ trang chín mươi, phần còn lại hay. Chỉ có vậy thôi à?' },
        { who: 'them', en: "That's all. I'm circling good.", vi: 'Chỉ vậy thôi. Chị khoanh chữ hay.', mood: 'moved' },
      ],
      choice: {
        after: 7,
        q: 'Claire đứng yên, tay cầm mười một trang giấy cũ. Bạn làm gì?',
        options: [
          {
            id: 'claire-date-8-a',
            en: 'Go on, Claire. One step. He came all this way.',
            vi: 'Đi đi, Claire. Một bước thôi. Thầy ấy lên tận đây mà.',
            points: 20,
            reply: [{ who: 'narr', vi: 'Claire bước tới. Hai chị em ôm nhau giữa bến xe, hai phong bì kẹp giữa hai người. Daniel mở phong bì mỏng, đọc ngay tại chỗ.' }],
          },
          {
            id: 'claire-date-8-b',
            en: 'Give him your page, Claire. Same as he gave you his.',
            vi: 'Đưa thầy ấy trang của em đi, Claire. Như thầy ấy vừa đưa em trang của thầy.',
            points: 15,
            reply: [{ who: 'narr', vi: 'Claire đưa phong bì mỏng cho Daniel. Daniel mở ra, đọc ngay giữa bến xe.' }],
          },
          {
            id: 'claire-date-8-c',
            en: "I'll get us three coffees from Tess.",
            vi: 'Để anh ra xe Tess mua ba ly cà phê.',
            points: 5,
            reply: [
              { who: 'other', as: 'tess', en: "Three coffees. I'll bring them over. Take your time.", vi: 'Ba ly cà phê. Tôi mang ra cho. Cứ từ từ.' },
              { who: 'narr', vi: 'Lúc bạn quay lại, Daniel đang đọc trang giấy của Claire, môi mấp máy theo từng chữ.' },
            ],
          },
        ],
      },
    },
  ],
  // a second courtship after the crisis's break-up (Suitor.again): he walked out with her sixty pages on the counter and
  // she ended it; she cut them alone and never had date 8 with him, so this stands in for the first date's replay
  again: [
    {
      id: 'claire-again-1',
      title: 'Hẹn hò lại: cuốn sách hai đô',
      scene: 'Vài tuần sau, chiều thứ Tư. Bạn ghé Harbour Press; Kit đang tựa quầy, cuốn sách bìa mềm hai đô trên tay.',
      if: 'claire-left-notes',
      unless: 'claire-date-8',
      lines: [
        { who: 'other', as: 'kit', en: "Oh. Hi. I'll, um, pay for this later, Claire.", vi: 'Ồ. Chào anh. Em, ừm, lát nữa trả tiền nhé chị Claire.' },
        { who: 'them', en: 'He says later. He means never. Hello.', vi: 'Cậu ấy nói để lát nữa. Ý là không bao giờ. Chào anh.', mood: 'pout' },
        { who: 'them', en: "Professor Adeyemi wouldn't take the book. So I cut the notes alone.", vi: 'Giáo sư Adeyemi không chịu nhận cuốn sách. Nên em tự cắt chỗ nhận xét một mình.', mood: 'sad' },
        { who: 'them', en: "Daniel rang from the bus. He's cutting the rain.", vi: 'Daniel gọi từ trên xe buýt. Nó đang cắt bớt cơn mưa.', mood: 'happy' },
        { who: 'narr', vi: 'Claire xoay cây bút chì trong tay.' },
        { who: 'them', en: "You left that night. I've been circling that word for weeks.", vi: 'Tối hôm đó anh bỏ về. Mấy tuần nay em cứ khoanh tròn chữ đó.', mood: 'thinking' },
        { who: 'them', en: 'Sit in the poetry chair. Ten minutes. Then we will see.', vi: 'Ngồi xuống ghế bành góc thơ đi. Mười phút. Rồi tính.', mood: 'neutral' },
      ],
      choice: {
        after: 5,
        q: 'Claire chờ, cây bút chì đứng yên. Bạn nói gì?',
        options: [
          {
            id: 'claire-again-1-a',
            en: "I'm sorry I left. I should have helped you cut.",
            vi: 'Anh xin lỗi vì đã bỏ về. Đáng ra anh phải ngồi cắt cùng em.',
            points: 15,
            reply: [{ who: 'them', en: 'Yes. You should have. It took two nights.', vi: 'Ừ. Đáng ra là thế. Mất những hai đêm.', mood: 'pout' }],
          },
          {
            id: 'claire-again-1-b',
            en: "Daniel's cutting the rain? Claire, that's wonderful.",
            vi: 'Thầy Daniel đang cắt cơn mưa à? Claire, tuyệt quá.',
            points: 10,
            reply: [{ who: 'them', en: "It is. I'd have liked to tell you first.", vi: 'Tuyệt thật. Em chỉ muốn được kể với anh đầu tiên.', mood: 'sad' }],
          },
          {
            id: 'claire-again-1-c',
            en: 'Can I buy a book? Any book?',
            vi: 'Anh mua một cuốn sách được không? Cuốn nào cũng được?',
            points: 5,
            reply: [{ who: 'them', en: 'A book. You came in for a book. Again.', vi: 'Một cuốn sách. Anh vào đây vì sách. Lại thế.', mood: 'thinking' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'claire-proposal',
    title: 'Trang giấy không phải sửa',
    scene: 'Hiệu sách đã đóng cửa. Bạn đưa Claire một trang giấy viết bằng bút mực, nhờ cô đọc như đọc bản thảo.',
    // asked again after a "not yet" (`claire-proposal-later`): her first line changes
    lines: [
      { who: 'them', en: 'A manuscript? From you? One page. Let me get my pencil.', vi: 'Bản thảo à? Của anh á? Một trang. Để em lấy bút chì.', mood: 'surprised', unless: 'claire-proposal-later' },
      { who: 'them', en: 'Another page? In pen again. Let me get my pencil.', vi: 'Thêm một trang à? Lại bút mực. Để em lấy bút chì.', mood: 'worried', if: 'claire-proposal-later' },
      { who: 'you', en: 'Read it out loud. Please.', vi: 'Em đọc to lên đi. Anh xin em.' },
      { who: 'them', en: 'Claire. Every word I say to you, I mean. Will you marry me?', vi: 'Claire. Mọi lời anh nói với em, anh đều thật lòng. Em lấy anh nhé?', mood: 'surprised' },
      { who: 'narr', vi: 'Dưới trang giấy, gài bằng một chiếc kẹp, là một chiếc nhẫn.' },
      { who: 'them', en: "I've read it twice. There's nothing to cut.", vi: 'Em đọc hai lần rồi. Chẳng có chữ nào để cắt.', mood: 'moved', cg: 'claire-cg-clean-page' },
      { who: 'narr', vi: 'Claire đặt cây bút chì xuống. Cô cầm lấy cây bút mực của bạn, viết một chữ vào cuối trang.' },
      { who: 'them', en: "Yes. In pen. My first pen mark on anyone's page since I was fourteen.", vi: 'Đồng ý. Bằng bút mực. Từ năm mười bốn tuổi, đây là lần đầu em viết bút mực lên trang giấy của người khác.', mood: 'love' },
      { who: 'them', en: "I'm ringing Daniel. Tonight. Myself. Hand me that horrible phone.", vi: 'Em sẽ gọi cho Daniel. Ngay tối nay. Tự em gọi. Đưa em cái điện thoại đáng ghét đó.', mood: 'happy' },
    ],
  },
  // the endings by the route's bond (docs/romance-branching.md §3): `good` when it is high, `later` (a gentle "not yet")
  // when it is low; the usual proposal above in between, and after a "not yet" once a make-up date was heard
  endings: {
    good: {
      id: 'claire-proposal-good',
      title: 'Trang giấy không phải sửa',
      scene: 'Hiệu sách đã đóng cửa. Bạn đưa Claire một trang giấy viết bằng bút mực, nhờ cô đọc như đọc bản thảo.',
      lines: [
        { who: 'them', en: 'A manuscript? From you? One page. Let me get my pencil.', vi: 'Bản thảo à? Của anh á? Một trang. Để em lấy bút chì.', mood: 'surprised' },
        { who: 'you', en: 'Read it out loud. Please.', vi: 'Em đọc to lên đi. Anh xin em.' },
        { who: 'them', en: 'Claire. Every word I say to you, I mean. Will you marry me?', vi: 'Claire. Mọi lời anh nói với em, anh đều thật lòng. Em lấy anh nhé?', mood: 'surprised' },
        { who: 'narr', vi: 'Dưới trang giấy, gài bằng một chiếc kẹp, là một chiếc nhẫn.' },
        { who: 'them', en: "I've read it twice. There's nothing to cut.", vi: 'Em đọc hai lần rồi. Chẳng có chữ nào để cắt.', mood: 'moved', cg: 'claire-cg-clean-page' },
        { who: 'them', en: 'You were the first I told about the red pen. Now this.', vi: 'Anh là người đầu tiên em kể chuyện cây bút đỏ. Giờ thì thế này.', mood: 'moved', if: 'claire-told-pen' },
        { who: 'them', en: 'Twenty years of pencil. And you bring me a page in pen.', vi: 'Hai mươi năm dùng bút chì. Rồi anh mang tới cho em một trang viết bút mực.', mood: 'moved', unless: 'claire-told-pen' },
        { who: 'narr', vi: 'Claire cầm cây bút mực của bạn, viết một chữ thật to vào cuối trang. Rồi cô ra mở cửa tiệm, dù đã quá giờ đóng.' },
        { who: 'them', en: 'Yes. In pen. Now open the door. I want the whole street to know.', vi: 'Đồng ý. Bằng bút mực. Giờ mở cửa ra. Em muốn cả con phố biết.', mood: 'happy' },
        { who: 'other', as: 'kit', en: 'Claire? The sign says closed. Oh. Oh! Congratulations!', vi: 'Chị Claire? Biển ghi đóng cửa mà. Ồ. Ồ! Chúc mừng!' },
      ],
    },
    later: {
      id: 'claire-proposal-later',
      title: 'Trang giấy không phải sửa',
      scene: 'Hiệu sách đã đóng cửa. Bạn đưa Claire một trang giấy viết bằng bút mực, nhờ cô đọc như đọc bản thảo.',
      lines: [
        { who: 'them', en: 'A manuscript? From you? One page. Let me get my pencil.', vi: 'Bản thảo à? Của anh á? Một trang. Để em lấy bút chì.', mood: 'surprised' },
        { who: 'you', en: 'Read it out loud. Please.', vi: 'Em đọc to lên đi. Anh xin em.' },
        { who: 'them', en: 'Claire. Every word I say to you, I mean. Will you marry me?', vi: 'Claire. Mọi lời anh nói với em, anh đều thật lòng. Em lấy anh nhé?', mood: 'surprised' },
        { who: 'narr', vi: 'Dưới trang giấy là một chiếc nhẫn. Claire nhìn nó rất lâu, cây bút chì đứng yên trong tay.' },
        { who: 'them', en: 'It is a good page. I love you. That part needs no pencil.', vi: 'Trang này hay. Em yêu anh. Chỗ đó không cần sửa gì.', mood: 'love' },
        { who: 'them', en: 'But that Friday, with the notes, you left. I keep reading that line.', vi: 'Nhưng tối thứ Sáu hôm đó, với xấp nhận xét, anh đã bỏ về. Em cứ đọc đi đọc lại dòng đó.', mood: 'sad', if: 'claire-left-notes' },
        { who: 'them', en: 'But I say one thing, and too often you hear another.', vi: 'Nhưng em nói một đằng, mà nhiều khi anh lại nghe một nẻo.', mood: 'sad', unless: 'claire-left-notes' },
        { who: 'narr', vi: 'Claire gỡ chiếc nhẫn khỏi kẹp giấy, đặt vào tay bạn, rồi khép tay bạn lại.' },
        { who: 'them', en: "Not no. Not yet. Ask me again. I'll leave the pen out.", vi: 'Không phải không. Chỉ là chưa. Hỏi lại em nhé. Em sẽ để sẵn cây bút mực.', mood: 'love' },
      ],
    },
  },
  // after a "not yet": make-up dates, one a day, each with a key line; one heard right and the ring may come back
  // three days after the "not yet" (else three days after the second)
  mends: [
    {
      id: 'claire-mend-1',
      title: 'Mười chín thùng sách',
      scene: 'Tối thứ Sáu, hiệu sách mở muộn tới chín giờ như mọi thứ Sáu. Thùng các-tông chất đầy lối đi giữa hai kệ.',
      // the key line (2) turns on a number: nineteen boxes, not ninety
      lines: [
        { who: 'them', en: "You came. I wasn't sure, after the ring.", vi: 'Anh tới. Sau chuyện chiếc nhẫn, em không chắc anh sẽ tới.', mood: 'worried' },
        { who: 'you', en: "I said I'd ask again. Can I help first?", vi: 'Anh đã bảo sẽ hỏi lại mà. Cho anh giúp em trước nhé?' },
        { who: 'them', en: 'Nineteen boxes of books came today. Help me shelve them?', vi: 'Hôm nay về mười chín thùng sách. Giúp em xếp lên kệ nhé?', mood: 'thinking' },
        { who: 'narr', vi: 'Tới tám giờ năm mươi, thùng cuối cùng đã rỗng. Claire ngồi xuống bậc thang gỗ ở góc thơ.' },
        { who: 'them', en: "I said not yet. I've been rubbing it out all week.", vi: 'Em đã nói "chưa". Cả tuần nay em cứ tẩy đi tẩy lại chữ đó.', mood: 'thinking' },
        { who: 'them', en: "Ask me again soon. I've left the pen on the counter.", vi: 'Sớm hỏi lại em nhé. Em để sẵn cây bút mực trên quầy rồi.', mood: 'love', if: 'claire-shelved' },
        { who: 'them', en: "Same time next Friday? There's always another box.", vi: 'Thứ Sáu tuần sau giờ này nhé? Lúc nào chẳng có thêm một thùng.', mood: 'sad', unless: 'claire-shelved' },
      ],
      choice: {
        after: 2,
        hear: [2],
        q: 'Claire đưa bạn con dao rọc giấy. Bạn nói gì?',
        options: [
          {
            id: 'claire-mend-1-d',
            en: "Nineteen. I'll take the top shelves. You do the alphabet.",
            vi: 'Mười chín. Anh lo mấy kệ trên cao. Em lo xếp theo vần.',
            points: 15,
            heard: true,
            sets: ['claire-shelved'],
            reply: [{ who: 'them', en: 'The alphabet is the fun part. You know me too well.', vi: 'Xếp theo vần là phần vui nhất. Anh hiểu em quá rồi.', mood: 'happy' }],
          },
          {
            id: 'claire-mend-1-e',
            act: 'joke',
            en: 'Nineteen boxes and a late opening. How romantic.',
            vi: 'Mười chín thùng sách và một tối mở cửa muộn. Lãng mạn ghê.',
            points: 10,
            heard: true,
            sets: ['claire-shelved'],
            reply: [{ who: 'them', en: "For an editor? This is a candlelit dinner.", vi: 'Với biên tập viên á? Thế này là bữa tối dưới nến rồi.', mood: 'happy' }],
          },
          {
            id: 'claire-mend-1-f',
            en: "Ninety boxes? We'll need Kit and half of Bay FM.",
            vi: 'Chín mươi thùng á? Phải gọi cả Kit với nửa đài Bay FM tới mất.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Ninety? This is a bookshop, not a warehouse.', vi: 'Chín mươi á? Đây là hiệu sách, đâu phải nhà kho.', mood: 'pout' },
              { who: 'them', en: "Nineteen boxes. One, nine. We'll be done by nine.", vi: 'Mười chín thùng. Một, chín. Chín giờ là xong.', mood: 'happy', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Claire nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'claire-mend-1-f1',
                  en: 'Sorry. Nineteen. The top shelves are mine.',
                  vi: 'Xin lỗi em. Mười chín. Mấy kệ trên cao để anh.',
                  points: 8,
                  sets: ['claire-shelved'],
                  reply: [{ who: 'them', en: 'The top shelves are yours. Mind the poetry.', vi: 'Kệ trên cao là của anh. Cẩn thận chỗ thơ.', mood: 'happy' }],
                },
                {
                  id: 'claire-mend-1-f2',
                  en: "Let's leave them till Monday.",
                  vi: 'Để tới thứ Hai rồi xếp.',
                  points: -5,
                  reply: [{ who: 'them', en: 'Monday. Of course. Everything waits till Monday.', vi: 'Thứ Hai. Dĩ nhiên rồi. Việc gì cũng chờ tới thứ Hai.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'claire-mend-1-g',
            en: "Ninety? Then we'd better get started right now.",
            vi: 'Chín mươi thùng á? Vậy phải bắt tay vào ngay thôi.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "Ninety? Nineteen. We'll be done by supper.", vi: 'Chín mươi á? Mười chín thôi. Trước bữa tối là xong.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-mend-2',
      title: 'Bốn dòng của chính cô',
      scene: 'Tối thứ Ba ở quán Gianna, bàn cạnh cửa sổ. Claire đến trước, áo khoác vắt trên ghế.',
      // the key line (3) turns on wanna / won't: she wants to read him something she wrote herself, for once
      lines: [
        { who: 'other', as: 'gianna', en: 'Claire! The window table. You look thin. Fifteen years I say it.', vi: 'Claire! Bàn cạnh cửa sổ. Trông cô gầy quá. Mười lăm năm nay tôi nói câu đó.' },
        { who: 'them', en: "And fifteen years I've ordered the soup. Sit, please.", vi: 'Còn em thì mười lăm năm nay gọi súp. Anh ngồi đi.', mood: 'happy' },
        { who: 'narr', vi: 'Claire rút từ túi áo một tờ giấy gấp đôi. Chữ của chính cô, viết bằng bút mực, không một vết tẩy.' },
        { who: 'them', en: 'I wanna read you something. I wrote it. Me, for once.', vi: 'Em muốn đọc cho anh nghe một thứ. Em tự viết. Lần này là em.', mood: 'worried' },
        { who: 'them', en: 'It starts with your line. Every word I say to you, I mean.', vi: 'Nó mở đầu bằng câu của anh. Mọi lời em nói với anh, em đều thật lòng.', mood: 'love' },
        { who: 'them', en: "Ask me again. I'll answer in pen.", vi: 'Hỏi lại em nhé. Em sẽ trả lời bằng bút mực.', mood: 'love' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Gianna đặt hai bát súp xuống rồi lui đi. Bạn nói gì?',
        options: [
          {
            id: 'claire-mend-2-d',
            en: "You wrote something? Read it. I'm listening.",
            vi: 'Em viết à? Đọc đi. Anh đang nghe đây.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'Four lines. No notes allowed.', vi: 'Bốn dòng. Cấm nhận xét.', mood: 'happy' }],
          },
          {
            id: 'claire-mend-2-e',
            act: 'quiet',
            vi: 'Đặt thìa xuống, chống cằm, chờ cô đọc.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: "Don't look at me like that. Fine. Here goes.", vi: 'Đừng nhìn em kiểu đó. Thôi được. Em đọc đây.', mood: 'happy' }],
          },
          {
            id: 'claire-mend-2-f',
            en: "That's all right. You don't have to read me anything.",
            vi: 'Không sao. Em không phải đọc gì cho anh đâu.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Don't have to? I want to.", vi: 'Không phải á? Em muốn mà.', mood: 'pout' },
              { who: 'them', en: 'I want to read you something. I wrote it myself.', vi: 'Em muốn đọc cho anh nghe một thứ. Em tự viết.', mood: 'love', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Claire nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'claire-mend-2-f1',
                  en: 'Sorry. Then read it. Every word.',
                  vi: 'Xin lỗi em. Vậy đọc đi. Từng chữ.',
                  points: 8,
                  reply: [{ who: 'them', en: 'Every word. In pen.', vi: 'Từng chữ. Bằng bút mực.', mood: 'happy' }],
                },
                {
                  id: 'claire-mend-2-f2',
                  en: "Read it to Daniel first. He's the writer.",
                  vi: 'Đọc cho thầy Daniel nghe trước đi. Thầy ấy mới là nhà văn.',
                  points: -5,
                  reply: [{ who: 'them', en: 'Daniel has his own book. This one is for you.', vi: 'Daniel có sách của nó rồi. Cái này là cho anh.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'claire-mend-2-g',
            en: "Then I'll read you the menu instead. Soup?",
            vi: 'Vậy anh đọc thực đơn cho em nghe. Súp nhé?',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'The menu? I said I wanna read you something.', vi: 'Thực đơn á? Em bảo em muốn đọc cho anh nghe một thứ mà.', mood: 'pout' }],
          },
        ],
      },
    },
  ],
  vows: {
    id: 'claire-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay, chiều gió nhẹ. Giáo sư Adeyemi đứng chủ hôn; ông Finch, Kit, Iris và Pete đứng dọc lan can.',
    // wedding-day cinema: bookshop / pencil / mysteries language
    cinema: [
      'claire-cg-wed-bookshop',
      'claire-cg-wed-aisle',
      'claire-cg-wedding',
      'claire-cg-wed-rings',
      'claire-cg-wed-kiss',
      'claire-cg-wed-daniel',
      'claire-cg-wed-adeyemi',
      'claire-cg-wed-pencil',
      'claire-cg-wed-toast',
      'claire-cg-wed-dance',
      'claire-cg-wed-mysteries',
      'claire-cg-wed-finch',
      'claire-cg-wed-sunset',
      'claire-cg-wed-home',
    ],
    lines: [
      { who: 'narr', vi: 'Daniel ngồi hàng đầu, một cuốn sổ nhỏ mở sẵn trên đùi. Pete mang tới một cái ô, phòng khi trời mưa: cái thứ tư.' },
      { who: 'other', as: 'adeyemi', en: 'I study how people say things. Today, please, say them slowly.', vi: 'Tôi nghiên cứu cách người ta nói. Hôm nay, làm ơn, nói thật chậm.' },
      { who: 'them', en: 'You heard what I meant, even when I said it badly.', vi: 'Anh nghe ra điều em muốn nói, kể cả khi em nói vụng.', mood: 'moved', cg: 'claire-cg-wedding' },
      { who: 'them', en: "I told you about the red pen first. I'll tell you everything first.", vi: 'Chuyện cây bút đỏ, em kể với anh đầu tiên. Chuyện gì em cũng sẽ kể với anh đầu tiên.', mood: 'love', if: 'claire-told-pen' },
      { who: 'them', en: 'I promise to say the word I mean. Not just circle it.', vi: 'Em hứa sẽ nói đúng chữ em muốn nói. Không chỉ khoanh tròn nó.', mood: 'love', unless: 'claire-told-pen' },
      { who: 'you', en: 'I promise to answer the shop phone. Every time.', vi: 'Anh hứa sẽ nghe điện thoại của tiệm. Lần nào cũng nghe.' },
      { who: 'narr', vi: 'Giáo sư Adeyemi tuyên bố hai người là vợ chồng. Ông Finch vỗ tay, rồi thì thầm lời chúc mừng.' },
      { who: 'other', as: 'school', en: "Don't look at me. I'm not crying. I'm taking notes.", vi: 'Đừng nhìn em. Em không khóc đâu. Em đang ghi chép thôi.' },
      { who: 'them', en: "In pen, I hope. Now, everyone, the bookshop's open. Cake among the mysteries.", vi: 'Bằng bút mực đấy nhé. Giờ mời mọi người, hiệu sách mở cửa. Ăn bánh giữa mấy kệ truyện trinh thám.', mood: 'happy' },
    ],
  },
  daily: [
    {
      id: 'claire-daily-1',
      title: 'Dấu phẩy',
      scene: 'Sáng, Claire đang sửa một bản in thử ở quầy.',
      lines: [
        { who: 'them', en: 'The comma before and, in a list. For or against? Choose carefully.', vi: 'Dấu phẩy trước chữ và, khi liệt kê. Ủng hộ hay phản đối? Chọn cẩn thận nhé.', mood: 'thinking' },
        { who: 'narr', vi: 'Cô gõ cây bút chì lên quầy, chờ.' },
        { who: 'them', en: "There's a right answer. I'll know if you guess.", vi: 'Có đáp án đúng đấy. Anh mà đoán là em biết ngay.', mood: 'happy' },
      ],
      choice: {
        after: 2,
        q: 'Bạn chọn bên nào?',
        options: [
          {
            id: 'claire-daily-1-a',
            en: 'For it. Always.',
            vi: 'Ủng hộ. Luôn luôn.',
            points: 20,
            reply: [{ who: 'them', en: 'Correct. I married well.', vi: 'Đúng. Em lấy chồng khéo thật.', mood: 'love' }],
          },
          {
            id: 'claire-daily-1-b',
            en: "I'll go with whatever you say.",
            vi: 'Em nói sao anh theo vậy.',
            points: 15,
            reply: [{ who: 'them', en: 'Coward. A charming one, though.', vi: 'Đồ nhát. Nhưng nhát mà dễ thương.', mood: 'happy' }],
          },
          {
            id: 'claire-daily-1-c',
            en: 'Well, it depends.',
            vi: 'Thì, còn tùy.',
            points: 0,
            reply: [{ who: 'them', en: "It depends is what people say when they're scared to choose.", vi: 'Còn tùy là câu người ta nói khi sợ phải chọn.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-daily-2',
      title: 'Mật ong dưới quầy',
      scene: 'Claire xếp lại mấy hũ mật ong dưới gầm quầy.',
      lines: [
        { who: 'them', en: "Daniel's honey. It lives under the counter, for his tea.", vi: 'Mật ong của Daniel. Lúc nào cũng để dưới gầm quầy, cho nó pha trà.', mood: 'neutral' },
        { who: 'you', en: 'Is there a jar for me?', vi: 'Có hũ nào cho anh không?' },
        { who: 'them', en: "Second shelf. Labelled. In pen, which means it's serious.", vi: 'Ngăn thứ hai. Có dán nhãn. Viết bằng bút mực, nghĩa là nghiêm túc đấy.', mood: 'love' },
      ],
    },
    {
      id: 'claire-daily-3',
      title: 'Kit ghé lấy sách',
      scene: 'Mười giờ sáng. Kit vừa lấy cuốn sách bìa mềm rồi đi.',
      lines: [
        { who: 'them', en: 'Kit was in. Same time, same shelf, same two dollars.', vi: 'Kit vừa ghé. Cùng giờ, cùng kệ, cùng hai đô.', mood: 'happy' },
        { who: 'you', en: 'Does he ever buy anything new?', vi: 'Cậu ấy có bao giờ mua sách mới không?' },
        { who: 'them', en: 'Once. He brought it back. He said it was too clean.', vi: 'Một lần. Rồi đem trả lại. Bảo là nó sạch quá.', mood: 'thinking' },
      ],
    },
    {
      id: 'claire-daily-4',
      title: 'Ngủ quên ở góc thơ',
      scene: 'Chiều vắng khách, bạn ngủ gục trên chiếc ghế bành ở góc sách thơ.',
      lines: [
        { who: 'them', en: 'You fell asleep in the poetry section. Again.', vi: 'Anh lại ngủ quên ở góc thơ rồi.', mood: 'pout' },
        { who: 'you', en: 'I was only resting my eyes.', vi: 'Anh chỉ nhắm mắt nghỉ chút thôi.' },
        { who: 'them', en: "Resting. I'm circling resting. You snored.", vi: 'Nghỉ. Em khoanh chữ nghỉ. Anh ngáy đấy.', mood: 'happy' },
      ],
    },
    {
      id: 'claire-daily-5',
      title: 'Chuông điện thoại',
      scene: 'Điện thoại của tiệm đổ chuông. Claire đứng nhìn nó.',
      lines: [
        { who: 'them', en: "It's ringing. Could you answer it? I hate the shop phone.", vi: 'Nó đang reo. Anh nghe giúp em được không? Em ghét cái điện thoại của tiệm.', mood: 'worried' },
        { who: 'you', en: "It's only a phone, Claire.", vi: 'Chỉ là cái điện thoại thôi mà, Claire.' },
        { who: 'them', en: "Only. Says the man who doesn't have to talk into it.", vi: 'Chỉ thôi. Nói thì dễ, vì anh đâu phải nói vào nó.', mood: 'pout' },
      ],
      choice: {
        after: 2,
        q: 'Bạn làm gì?',
        options: [
          {
            id: 'claire-daily-5-a',
            en: "I'll answer it. Every time, if you like.",
            vi: 'Anh nghe. Lần nào cũng được, nếu em muốn.',
            points: 20,
            reply: [{ who: 'them', en: "Every time. I'm writing that down.", vi: 'Lần nào cũng được. Em ghi lại đấy.', mood: 'love' }],
          },
          {
            id: 'claire-daily-5-b',
            en: "Let's answer it together.",
            vi: 'Mình cùng nghe nhé.',
            points: 15,
            reply: [{ who: 'them', en: 'Together. Fine. You do the talking.', vi: 'Cùng nghe. Được. Anh nói nhé.', mood: 'happy' }],
          },
          {
            id: 'claire-daily-5-c',
            en: 'Just let it ring.',
            vi: 'Kệ nó reo đi.',
            points: 0,
            reply: [{ who: 'them', en: 'It might be a customer. Fine. Let it.', vi: 'Có khi là khách đấy. Thôi được. Kệ nó.', mood: 'worried' }],
          },
        ],
      },
    },
    {
      id: 'claire-daily-6',
      title: 'Danh sách đi chợ',
      scene: 'Claire cầm tờ giấy đi chợ bạn để trên quầy, tay cầm bút chì.',
      lines: [
        { who: 'them', en: "I've edited your shopping list. Lightly.", vi: 'Em đã sửa danh sách đi chợ của anh. Sửa nhẹ thôi.', mood: 'happy' },
        { who: 'you', en: "Lightly? It's covered in pencil.", vi: 'Nhẹ á? Kín cả bút chì rồi kìa.' },
        { who: 'them', en: 'Bread, not breads. And you wrote biscuits three times.', vi: 'Bánh mì, không phải mấy cái bánh mì. Mà anh viết bánh quy ba lần.', mood: 'thinking' },
        { who: 'them', en: 'I left those. Clearly you meant it.', vi: 'Mấy chữ đó em để nguyên. Rõ ràng là anh thật lòng.', mood: 'love' },
      ],
    },
    {
      id: 'claire-daily-7',
      title: 'Chủ nhật Daniel gọi',
      scene: 'Chủ nhật, Claire vừa gác máy sau cuộc gọi của Daniel.',
      lines: [
        { who: 'them', en: 'Daniel rang. He asked after you before he asked after me.', vi: 'Daniel vừa gọi. Nó hỏi chuyện anh trước cả chuyện em.', mood: 'pout' },
        { who: 'you', en: 'Is that a good sign?', vi: 'Thế là dấu hiệu tốt à?' },
        { who: 'them', en: "With Daniel, it's the best sign there is.", vi: 'Với Daniel, đó là dấu hiệu tốt nhất.', mood: 'love' },
      ],
    },
    {
      id: 'claire-daily-8',
      title: 'Giờ đóng cửa',
      scene: 'Tối, hiệu sách vừa hết khách.',
      lines: [
        { who: 'them', en: 'Turn the sign to closed, would you?', vi: 'Anh lật tấm biển sang đóng cửa giúp em nhé?', mood: 'neutral' },
        { who: 'you', en: 'Done. Now what?', vi: 'Xong rồi. Giờ sao?' },
        { who: 'them', en: 'Now we sit in the dark with the books. My favourite hour.', vi: 'Giờ mình ngồi trong bóng tối với sách. Giờ em thích nhất trong ngày.', mood: 'love', cg: 'claire-cg-closing-hour' },
      ],
    },
  ],
  // married life's story (Suitor.story): told one a day before the rotating `daily`, in person only (a day in the
  // town gets the phone call instead and the chapter waits)
  story: [
    {
      id: 'claire-story-1',
      title: 'Bốn mươi mốt thùng',
      scene: 'Tuần đầu sau cưới. Căn hộ trên tầng hai Harbour Press chật kín thùng các-tông; thùng nào cũng nặng như đá.',
      lines: [
        { who: 'them', en: 'Forty-one boxes. Thirty-eight are books. Three are yours.', vi: 'Bốn mươi mốt thùng. Ba mươi tám thùng là sách. Ba thùng là của anh.', mood: 'happy' },
        { who: 'you', en: 'Where do my clothes go?', vi: 'Quần áo của anh để đâu?' },
        { who: 'them', en: "Under the stairs. With the cookbooks I'll never edit.", vi: 'Dưới gầm cầu thang. Chung với mấy cuốn sách nấu ăn em sẽ chẳng bao giờ biên tập.', mood: 'pout' },
        { who: 'narr', vi: 'Trên mỗi thùng là chữ của Claire, viết bằng bút mực: Bếp. Thơ. Anh.' },
        { who: 'them', en: "Pen. I'm getting used to it. It's very final.", vi: 'Bút mực. Em đang tập quen. Viết là không xóa được.', mood: 'thinking' },
      ],
    },
    {
      id: 'claire-story-2',
      title: 'Anh rể',
      scene: 'Chủ nhật đầu tiên sau cưới, mười một giờ. Điện thoại của tiệm reo; Claire đẩy nó về phía bạn.',
      lines: [
        { who: 'other', as: 'school', en: "Hello? Is that my brother-in-law? Good. How's she sleeping?", vi: 'A lô? Anh rể em đấy à? Tốt. Chị em dạo này ngủ có ngon không?' },
        { who: 'them', en: 'He asked after you first. Then my sleep. Then me.', vi: 'Nó hỏi anh trước. Rồi tới giấc ngủ của em. Rồi mới tới em.', mood: 'pout' },
        { who: 'you', en: 'He says hello. And pencil only, always.', vi: 'Thầy ấy gửi lời chào. Và dặn chỉ dùng bút chì, luôn luôn.' },
        { who: 'them', en: "He's known since he was nine. He just likes hearing it.", vi: 'Nó biết từ hồi chín tuổi. Nó chỉ thích được nghe lại thôi.', mood: 'love' },
      ],
    },
    {
      id: 'claire-story-3',
      title: 'Bốn mươi cuốn, chín người lạ',
      scene: 'Sách của Daniel đã nằm trên kệ đầu tiên của Harbour Press được một tháng. Claire đếm sổ bán hàng lần thứ ba.',
      lines: [
        { who: 'them', en: "Forty copies sold. Nine to strangers. I've counted twice.", vi: 'Bán được bốn mươi cuốn. Chín cuốn cho người lạ. Em đếm hai lần rồi.', mood: 'happy' },
        { who: 'them', en: 'A stranger bought one this morning. She read page ninety at the counter.', vi: 'Sáng nay một người lạ mua một cuốn. Cô ấy đứng đọc trang chín mươi ngay ở quầy.', mood: 'moved' },
        { who: 'them', en: "Then she left her umbrella behind. I'm not making this up.", vi: 'Rồi cô ấy để quên cái ô. Em không bịa đâu.', mood: 'surprised' },
      ],
      choice: {
        after: 2,
        q: 'Claire cầm cái ô người khách bỏ quên. Bạn nói gì?',
        options: [
          {
            id: 'claire-story-3-a',
            en: "Give it to Pete. He'll give it a name.",
            vi: 'Đưa cho Pete. Anh ấy sẽ đặt tên cho nó.',
            points: 10,
            reply: [{ who: 'them', en: "Thursday. He'll call it Thursday.", vi: 'Thứ Năm. Anh ấy sẽ gọi nó là Thứ Năm.', mood: 'happy' }],
          },
          {
            id: 'claire-story-3-b',
            en: 'Ring Daniel. Tell him a stranger cried at page ninety.',
            vi: 'Gọi cho Daniel đi. Bảo thầy ấy có người lạ khóc ở trang chín mươi.',
            points: 10,
            reply: [{ who: 'them', en: "She didn't cry. Well. A little. I'll ring him.", vi: 'Cô ấy đâu có khóc. Thì. Một chút. Để em gọi cho nó.', mood: 'love' }],
          },
          {
            id: 'claire-story-3-c',
            en: 'Keep it. Your turn to carry an umbrella.',
            vi: 'Giữ lấy. Tới lượt em mang ô rồi đấy.',
            points: 5,
            reply: [{ who: 'them', en: 'Me, carry an umbrella? Read the vows again.', vi: 'Em mà mang ô á? Anh đọc lại lời thề đi.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-story-4',
      title: 'Cuộc dạo thứ một trăm lẻ một',
      scene: 'Chín giờ hai mươi sáng, Priya ghé Harbour Press trên đường tới buổi họp thứ Hai, ba cái điện thoại trong túi, tay cầm một trang giấy.',
      lines: [
        { who: 'other', as: 'priya', en: 'Walk one hundred and one. Four minutes, to your door. Is that a walk?', vi: 'Cuộc dạo thứ một trăm lẻ một. Bốn phút, tới tận cửa nhà chị. Thế có tính là một cuộc dạo không?' },
        { who: 'them', en: 'It is the best walk in the book. It ends at a bookshop.', vi: 'Đó là cuộc dạo hay nhất cả cuốn. Nó kết thúc ở một hiệu sách.', mood: 'happy' },
        { who: 'other', as: 'priya', en: "You haven't touched it with your pencil. Is something wrong?", vi: 'Chị chưa đụng bút chì vào nó. Có gì không ổn à?' },
        { who: 'them', en: "Nothing's wrong. That's what's wrong. It's perfect.", vi: 'Chẳng có gì không ổn. Đó mới là chỗ không ổn. Nó hoàn hảo.', mood: 'surprised' },
      ],
    },
    {
      id: 'claire-story-5',
      title: 'Ghi bằng bút mực',
      scene: 'Mười giờ sáng. Kit tới đúng giờ, lấy đúng cuốn sách bìa mềm hai đô ở đúng cái kệ cũ.',
      lines: [
        { who: 'other', as: 'kit', en: 'Two dollars. And Claire, Marcus wants you on the show again. Thursday.', vi: 'Hai đô đây. Mà chị Claire, anh Marcus muốn mời chị lên chương trình lần nữa. Thứ Năm.' },
        { who: 'them', en: 'Last time I said put me down in pencil.', vi: 'Lần trước chị bảo ghi tên chị bằng bút chì thôi.', mood: 'thinking' },
        { who: 'other', as: 'kit', en: 'So, pencil again?', vi: 'Vậy lần này cũng bút chì?' },
        { who: 'them', en: 'Pen. Put me down in pen.', vi: 'Bút mực. Ghi tên chị bằng bút mực.', mood: 'happy' },
      ],
    },
    {
      id: 'claire-story-6',
      title: 'Nhãn gia vị ba thứ tiếng',
      scene: 'Amira ở sạp gia vị chợ cũ ghé tiệm, ôm một hộp nhãn dán mới in, mặt hớn hở.',
      lines: [
        { who: 'other', as: 'amira', en: 'Three hundred labels. Three languages. Nora says check the English first.', vi: 'Ba trăm cái nhãn. Ba thứ tiếng. Nora bảo nhờ chị soát phần tiếng Anh trước.' },
        { who: 'them', en: 'Saffron has a double F. Everything else is lovely.', vi: 'Chữ saffron có hai chữ F. Còn lại đều đẹp.', mood: 'thinking' },
        { who: 'other', as: 'amira', en: 'Two hundred are printed already. Every single one.', vi: 'Hai trăm cái in xong rồi. Không sót cái nào.' },
        { who: 'them', en: 'Nobody reads a label as closely as I do. Probably.', vi: 'Chẳng ai đọc nhãn kỹ như chị đâu. Chắc vậy.', mood: 'worried' },
      ],
      choice: {
        after: 3,
        q: 'Amira nhìn hộp nhãn dán, mặt méo xệch. Bạn nói gì?',
        options: [
          {
            id: 'claire-story-6-a',
            en: 'Sell those jars cheaper. Call them rare.',
            vi: 'Bán mấy hũ đó rẻ hơn. Gọi là hàng hiếm.',
            points: 10,
            reply: [{ who: 'other', as: 'amira', en: 'Rare saffron! Hal will be so jealous.', vi: 'Nghệ tây hàng hiếm! Hal sẽ ghen tị lắm cho xem.' }],
          },
          {
            id: 'claire-story-6-b',
            en: "I'll help you fix them. I've got a pen.",
            vi: 'Anh giúp em sửa. Anh có bút mực đây.',
            points: 10,
            reply: [{ who: 'them', en: "He's got a pen. He's very proud of that.", vi: 'Anh ấy có bút mực. Anh ấy tự hào chuyện đó lắm.', mood: 'happy' }],
          },
          {
            id: 'claire-story-6-c',
            en: 'Nobody will notice, Amira.',
            vi: 'Chẳng ai để ý đâu, Amira.',
            points: 5,
            reply: [{ who: 'them', en: 'I noticed. That is my whole job.', vi: 'Em để ý. Nghề của em là thế mà.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'claire-story-7',
      title: 'Truyện bốn dòng',
      scene: 'Bé nhà mình viết xong truyện đầu tiên: bốn dòng, về một con chó tự lên xe buýt. Bé đặt tờ giấy lên quầy, trước mặt mẹ, rồi đứng chờ.',
      kid: 'some',
      lines: [
        { who: 'narr', vi: 'Claire cầm cây bút chì lên. Rồi đặt xuống.' },
        { who: 'them', en: 'Help me. What do I say to a writer of four lines?', vi: 'Giúp em với. Em nói gì với một tác giả bốn dòng đây?', mood: 'worried' },
        { who: 'narr', vi: 'Claire khoanh tròn đúng một chữ bằng bút chì, viết bên lề hai chữ: Viết tiếp. Bé chạy đi lấy thêm giấy.' },
        { who: 'them', en: 'One circle. One note. More, please. That is all an editor should say.', vi: 'Một vòng tròn. Một lời nhắn. Viết thêm nhé. Biên tập viên chỉ nên nói chừng đó.', mood: 'moved' },
      ],
      choice: {
        after: 1,
        q: 'Bé đứng chờ, nhìn mẹ không chớp mắt. Bạn nói gì?',
        options: [
          {
            id: 'claire-story-7-a',
            en: 'Say what you wish Daniel had heard at nine.',
            vi: 'Nói điều em ước gì hồi chín tuổi thầy Daniel được nghe.',
            points: 10,
            reply: [{ who: 'them', en: 'Then I say one thing. The best one.', vi: 'Vậy em chỉ nói một điều. Điều hay nhất.', mood: 'moved' }],
          },
          {
            id: 'claire-story-7-b',
            en: 'Circle the best word. Only the best one.',
            vi: 'Khoanh chữ hay nhất. Chỉ một chữ hay nhất thôi.',
            points: 10,
            reply: [{ who: 'them', en: "The best word is bus. It's a wonderful bus.", vi: 'Chữ hay nhất là xe buýt. Một chiếc xe buýt tuyệt vời.', mood: 'happy' }],
          },
          {
            id: 'claire-story-7-c',
            en: 'Tell the truth. Commas and all.',
            vi: 'Nói thật đi. Cả dấu phẩy.',
            points: 5,
            reply: [{ who: 'them', en: 'Not at four lines. Commas can wait twenty years.', vi: 'Mới bốn dòng thì chưa. Dấu phẩy chờ hai mươi năm cũng được.', mood: 'thinking' }],
          },
        ],
      },
    },
    {
      id: 'claire-story-8',
      title: 'Mười giờ năm mươi chín',
      scene: 'Chủ nhật, mười giờ năm mươi chín. Claire đứng cạnh cái điện thoại của tiệm, tay đặt trên ống nghe.',
      lines: [
        { who: 'them', en: "One minute early. This time I'm ringing him.", vi: 'Sớm một phút. Lần này em gọi cho nó.', mood: 'worried' },
        { who: 'you', en: 'You hate the phone.', vi: 'Em ghét điện thoại mà.' },
        { who: 'them', en: 'I hate it a little less every Sunday.', vi: 'Mỗi Chủ nhật em ghét nó bớt đi một chút.', mood: 'thinking' },
        { who: 'narr', vi: 'Mười một giờ. Claire nhấc máy, quay số. Dưới thị trấn, Daniel nhấc máy ngay hồi chuông đầu.' },
        { who: 'other', as: 'school', en: 'Claire? You rang me? Has something happened?', vi: 'Chị à? Chị gọi cho em á? Có chuyện gì à?' },
        { who: 'them', en: 'Nothing happened. I just wanted to hear your voice.', vi: 'Chẳng có chuyện gì. Chị chỉ muốn nghe giọng em.', mood: 'love' },
      ],
    },
    {
      id: 'claire-story-9',
      title: 'Mười một trang trong khung kính',
      scene: 'Một năm sau đám cưới, giờ đóng cửa. Trên tường sau quầy, trong một khung kính nhỏ, là mười một trang giấy kẻ ô kín mực đỏ, treo cạnh cuốn sách của Daniel.',
      lines: [
        { who: 'them', en: 'Daniel framed it. The red pen and all. For our anniversary.', vi: 'Daniel đóng khung nó. Cả vết mực đỏ. Làm quà kỷ niệm ngày cưới.', mood: 'happy' },
        { who: 'them', en: 'He says every writer needs one bad editor, and one good one.', vi: 'Nó bảo nhà văn nào cũng cần một biên tập viên tệ, và một biên tập viên giỏi.', mood: 'thinking' },
        { who: 'you', en: 'And which one were you?', vi: 'Còn em là người nào?' },
        { who: 'them', en: 'Both. Turn the sign to closed. My favourite hour.', vi: 'Cả hai. Anh lật biển sang đóng cửa đi. Giờ em thích nhất.', mood: 'love' },
      ],
    },
  ],
};

/** Married: a day the learner is down in the town and rings Claire in Westbay (she hates the phone, and picks up). */
export const PHONE: readonly RomanceScene[] = [
  {
    id: 'claire-phone-1',
    title: 'Cái điện thoại nóng tay',
    scene: 'Tối, bạn gọi lên Westbay từ thị trấn. Chuông reo rất lâu mới có người nhấc máy.',
    lines: [
      { who: 'them', en: "Hello? Yes. It's me. I'm holding the phone like it's hot.", vi: 'Alô? Vâng. Em đây. Em cầm điện thoại như cầm cục than.', mood: 'worried' },
      { who: 'you', en: "You picked up. That's progress.", vi: 'Em nhấc máy rồi. Tiến bộ đấy.' },
      { who: 'them', en: 'For you. Only for you. The shop can keep ringing.', vi: 'Vì là anh. Chỉ anh thôi. Còn điện thoại của tiệm thì cứ reo đi.', mood: 'love' },
    ],
  },
  {
    id: 'claire-phone-2',
    title: 'Nhắn Daniel',
    scene: 'Bạn gọi cho Claire từ trường học, lúc Daniel vừa tan lớp.',
    lines: [
      { who: 'you', en: "I'm at the school. Daniel says hello.", vi: 'Anh đang ở trường. Daniel gửi lời hỏi thăm em.' },
      { who: 'them', en: 'Tell him hello. And tell him pencil only, always.', vi: 'Nhắn nó là chị chào. Và bảo nó là chỉ dùng bút chì, luôn luôn.', mood: 'happy' },
      { who: 'you', en: "He'll know what that means?", vi: 'Thầy ấy hiểu ý em à?' },
      { who: 'them', en: "He's known since he was nine. He just likes hearing it.", vi: 'Nó biết từ hồi chín tuổi. Nó chỉ thích được nghe lại thôi.', mood: 'love' },
    ],
  },
  {
    id: 'claire-phone-3',
    title: 'Một câu trong ngày',
    scene: 'Đêm, bạn gọi cho Claire trước khi đi ngủ.',
    lines: [
      { who: 'them', en: 'Tell me one line from your day. Just one. Make it good.', vi: 'Kể em nghe một câu trong ngày của anh. Một thôi. Chọn câu hay ấy.', mood: 'thinking' },
      { who: 'you', en: 'I missed you at lunch, and at dinner.', vi: 'Anh nhớ em lúc ăn trưa, và cả lúc ăn tối.' },
      { who: 'them', en: 'Short. True. No notes. Goodnight.', vi: 'Ngắn. Thật. Không cần sửa. Ngủ ngon.', mood: 'love' },
    ],
  },
  {
    id: 'claire-phone-4',
    title: 'Chuyến xe cuối',
    scene: 'Chiều, bạn gọi báo tối nay sẽ lên Westbay.',
    lines: [
      { who: 'you', en: "I'm coming up tonight. Is that all right?", vi: 'Tối nay anh lên nhé. Được không em?' },
      { who: 'them', en: "More than all right. Bring the book you're reading.", vi: 'Còn hơn cả được. Mang theo cuốn anh đang đọc nhé.', mood: 'happy' },
      { who: 'them', en: "And the last nine back is ten fifteen. Not ten. Ten fifteen.", vi: 'Mà chuyến số 9 cuối về là mười giờ mười lăm. Không phải mười giờ. Mười giờ mười lăm.', mood: 'thinking' },
    ],
  },
];

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-claire-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-claire-${scene}-${n}`;

// ───────────────────────── drama: meetings set in the day's talk ─────────────────────────

const promise1: DramaScene = {
  id: 'claire-promise-1',
  title: 'Một cái hẹn cho ngày mai',
  scene: 'Hiệu sách, buổi sáng. Claire vừa xếp sách mới lên kệ vừa nói.',
  lines: [
    L('p1', 1, 'them', "The new mysteries came. I've read two already, which is unprofessional.", 'Truyện trinh thám mới về rồi. Em đọc hai cuốn rồi, thế là không chuyên nghiệp.'),
    L('p1', 2, 'them', 'Tomorrow at six, meet me at the library. Mr Finch is lending me a rare book.', 'Mai sáu giờ, gặp em ở thư viện nhé. Ông Finch cho em mượn một cuốn sách hiếm.'),
    L('p1', 3, 'them', 'Six, not seven. He locks up at half past.', 'Sáu giờ, không phải bảy. Sáu rưỡi là ông khóa cửa.'),
    L('p1', 4, 'them', 'And bring nothing that rustles. He whispers at rustling.', 'Mà đừng mang gì sột soạt. Có tiếng sột soạt là ông thì thầm nhắc.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p1', 1), id('p1', 2), id('p1', 3), id('p1', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Claire ở đâu',
          line: id('p1', 2),
          answer: 'finch',
          options: [
            { value: 'finch', label: 'Thư viện của ông Finch' },
            { value: 'adeyemi', label: 'Văn phòng giáo sư Adeyemi' },
            { value: 'iris', label: 'Rạp Lumen' },
          ],
        },
      ],
    },
  ],
};

const promise2: DramaScene = {
  id: 'claire-promise-2',
  title: 'Hẹn ăn tối',
  scene: 'Claire đặt cây bút chì xuống, ngẩng lên nhìn bạn.',
  lines: [
    L('p2', 1, 'them', "I've been editing a cookbook all day. Now I'm starving.", 'Cả ngày em biên tập một cuốn sách nấu ăn. Giờ đói lả.'),
    L('p2', 2, 'them', "Tomorrow, eight o'clock, Gianna's. The table by the window.", 'Mai, tám giờ, quán Gianna. Bàn cạnh cửa sổ.'),
    L('p2', 3, 'them', 'Her bread comes from the bakery next door anyway.', 'Đằng nào bánh mì của bà ấy cũng từ tiệm bánh bên cạnh qua.'),
    L('p2', 4, 'them', "I'll wear the coat Iris hates.", 'Em sẽ mặc cái áo khoác Iris ghét.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('p2', 1), id('p2', 2), id('p2', 3), id('p2', 4)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'place',
          label: 'Mai gặp Claire ở đâu',
          line: id('p2', 2),
          answer: 'gianna',
          options: [
            { value: 'gianna', label: 'Quán Ý của Gianna' },
            { value: 'poppy', label: 'Tiệm bánh Twin Ovens' },
            { value: 'iris', label: 'Rạp Lumen' },
          ],
        },
      ],
    },
  ],
};

const kept1: DramaScene = {
  id: 'claire-kept-1',
  title: 'Đúng hẹn',
  scene: 'Sáu giờ, thư viện. Claire đã ngồi sẵn ở bàn dài, trước mặt là một cuốn sách bìa da.',
  lines: [
    L('k1', 1, 'them', "You're on time. Mr Finch noticed. He whispered his approval.", 'Anh đúng giờ. Ông Finch để ý đấy. Ông thì thầm khen.'),
    L('k1', 2, 'them', "It's a dictionary from eighteen ninety. Look, they spelled things differently.", 'Một cuốn từ điển từ năm một nghìn tám trăm chín mươi. Nhìn này, hồi đó người ta viết khác.'),
    L('k1', 3, 'them', 'This is my idea of a perfect evening. You and old words.', 'Với em, buổi tối hoàn hảo là thế này. Anh và mấy chữ cũ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k1', 1), id('k1', 2)] },
    { kind: 'question', about: id('k1', 2), q: 'Cuốn từ điển từ năm nào?', options: [{ id: '1890', vi: 'Năm 1890' }, { id: '1819', vi: 'Năm 1819' }, { id: '1990', vi: 'Năm 1990' }], answer: '1890', hit: 'kept-q' },
    { kind: 'say', lines: [id('k1', 3)] },
  ],
};

const kept2: DramaScene = {
  id: 'claire-kept-2',
  title: 'Đúng hẹn, lần nữa',
  scene: 'Tám giờ, quán Gianna. Claire ngồi ở bàn cạnh cửa sổ, bánh mì đã có sẵn trên bàn.',
  lines: [
    L('k2', 1, 'them', 'There you are. Gianna brought the bread before I asked.', 'Anh đây rồi. Gianna mang bánh mì ra trước khi em kịp gọi.'),
    L('k2', 2, 'them', "She says I look thin. She's said it for fifteen years.", 'Bà bảo em gầy. Bà nói câu đó mười lăm năm nay rồi.'),
    L('k2', 3, 'them', "Order the soup. Trust me. I've read the whole menu twice.", 'Gọi súp đi. Tin em. Em đọc cả thực đơn hai lượt rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('k2', 1), id('k2', 2), id('k2', 3)] },
    { kind: 'question', about: id('k2', 2), q: 'Gianna nói câu đó bao lâu rồi?', options: [{ id: 'fifteen', vi: 'Mười lăm năm' }, { id: 'fifty', vi: 'Năm mươi năm' }, { id: 'five', vi: 'Năm năm' }], answer: 'fifteen', hit: 'kept-q' },
  ],
};

// ───────────────────────── quarrels, cold days, apologies ─────────────────────────

const quarrelMissed: DramaScene = {
  id: 'claire-quarrel-missed',
  title: 'Cãi nhau: cái hẹn bị lỡ',
  scene: 'Hiệu sách, sáng hôm sau. Claire đứng sau quầy, cây bút chì trong tay.',
  lines: [
    L('qm', 1, 'them', "You said, and I'm quoting you exactly, I'll be there.", 'Anh nói, em trích nguyên văn, anh sẽ có mặt.'),
    L('qm', 2, 'them', "Not I'll try. Not probably. I'll be there.", 'Không phải anh sẽ cố. Không phải chắc là. Mà là anh sẽ có mặt.'),
    L('qm', 3, 'them', "There. I'm circling there. Because you weren't.", 'Có mặt. Em khoanh hai chữ đó. Vì anh đã không có mặt.'),
    L('qm', 4, 'them', 'I waited till they turned the lights off. Politely.', 'Em chờ tới lúc người ta tắt đèn. Rất lịch sự.'),
    L('qm', 5, 'them', "Well? I'm listening. Choose your words.", 'Sao? Em đang nghe đây. Chọn lời cho cẩn thận.'),
    L('qm', 6, 'you', "I said I'd be there, and I wasn't. I'm sorry.", 'Anh nói sẽ có mặt, rồi lại không. Anh xin lỗi.'),
    L('qm', 7, 'you', "I said I'd try, didn't I?", 'Anh nói là anh sẽ cố mà, phải không?'),
    L('qm', 8, 'you', 'It was only one evening, Claire.', 'Chỉ là một buổi tối thôi mà, Claire.'),
    L('qm', 9, 'them', "Thank you. No adjectives. That's the right edit.", 'Cảm ơn anh. Không thêm thắt. Sửa thế là đúng.'),
    L('qm', 10, 'them', "Try? You didn't say try. I'd have circled it.", 'Cố á? Anh có nói chữ cố đâu. Có thì em đã khoanh rồi.'),
    L('qm', 11, 'them', "Only. Now I'm circling only, as well.", 'Chỉ là. Giờ em khoanh luôn cả chữ chỉ là.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qm', 1), id('qm', 2), id('qm', 3), id('qm', 4)] },
    {
      kind: 'intent',
      ask: [id('qm', 5)],
      options: [
        { label: 'Nhận đúng lời mình nói: hứa có mặt mà không có mặt', say: id('qm', 6), reply: [id('qm', 9)], right: true },
        { label: 'Bảo mình chỉ nói là sẽ cố', say: id('qm', 7), reply: [id('qm', 10)], right: false },
        { label: 'Bảo chỉ là một buổi tối thôi', say: id('qm', 8), reply: [id('qm', 11)], right: false },
      ],
      hit: 'missed-answer',
    },
  ],
};

const coldMissed: DramaScene = {
  id: 'claire-cold-missed',
  title: 'Claire đang giận',
  scene: 'Hôm sau nữa. Claire đứng quầy, nói đúng những gì cần nói.',
  lines: [
    L('cm', 1, 'them', 'Good morning. Tea?', 'Chào buổi sáng. Trà không?'),
    L('cm', 2, 'them', 'The new mysteries came in.', 'Truyện trinh thám mới về rồi.'),
    L('cm', 3, 'them', "I've crossed out a word this week. You know the one.", 'Tuần này em gạch bỏ một chữ. Anh biết chữ nào mà.'),
    L('cm', 4, 'them', "Excuse me. I've got proofs to read.", 'Xin lỗi. Em còn bản in thử phải đọc.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cm', 1), id('cm', 2), id('cm', 3), id('cm', 4)], at: id('cm', 3), hit: 'cold-why' }],
};

const apologyMissed: DramaScene = {
  id: 'claire-apology-missed',
  title: 'Xin lỗi Claire',
  scene: 'Hiệu sách vừa đóng cửa. Claire ngồi ở quầy, cây bút chì đặt ngang trang sách.',
  lines: [
    L('am', 1, 'them', "If it's an apology, be precise. I'll know.", 'Nếu là xin lỗi thì nói cho chính xác. Em biết ngay.'),
    L('am', 2, 'them', "You're sorry for saying you'd be there, and not being there.", 'Anh xin lỗi vì nói sẽ có mặt mà lại không có mặt.'),
    L('am', 3, 'them', 'Precisely that. Thank you. Accepted, in pen.', 'Đúng như thế. Cảm ơn anh. Em chấp nhận, ghi bằng bút mực.'),
    L('am', 4, 'them', 'Near enough. Accepted, in pencil.', 'Gần đúng. Em chấp nhận, ghi bằng bút chì.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('am', 1), id('am', 2)] },
    { kind: 'typed', line: id('am', 2), chunk: 'not being there', hit: 'apology-words' },
    { kind: 'say', lines: [id('am', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('am', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelGift: DramaScene = {
  id: 'claire-quarrel-gift',
  title: 'Claire có vẻ ghen',
  scene: 'Hiệu sách, buổi chiều. Claire đang dán nhãn giá, không ngẩng lên.',
  lines: [
    L('qg', 1, 'them', 'Daniel rang on Sunday. As he does.', 'Chủ nhật Daniel gọi. Như mọi khi.'),
    L('qg', 2, 'them', 'He said you gave someone a present. A rather nice one, he said.', 'Nó kể là anh tặng quà cho ai đó. Một món khá xịn, nó bảo thế.'),
    L('qg', 3, 'them', 'Rather nice. Daniel has never called anything rather nice.', 'Khá xịn. Daniel chưa bao giờ khen cái gì là khá xịn.'),
    L('qg', 4, 'them', "My brother knew before I did. That's the part I'd edit.", 'Em trai em biết trước cả em. Đó là đoạn em muốn sửa.'),
    L('qg', 5, 'them', 'So? Your version, please.', 'Sao? Anh kể phiên bản của anh đi.'),
    L('qg', 6, 'you', 'It was a thank you. You should have heard it from me first.', 'Chỉ là quà cảm ơn. Lẽ ra em phải được nghe từ anh trước.'),
    L('qg', 7, 'you', 'Daniel said that? What else did he say?', 'Thầy Daniel nói thế à? Thầy ấy còn nói gì nữa?'),
    L('qg', 8, 'you', "Honestly, it wasn't that nice.", 'Thật ra nó cũng không xịn lắm đâu.'),
    L('qg', 9, 'them', "First. Yes. That's the word I wanted.", 'Trước. Đúng. Đó là chữ em cần.'),
    L('qg', 10, 'them', "That's not the point, and you know it.", 'Đó không phải chuyện chính, anh biết mà.'),
    L('qg', 11, 'them', "Nice isn't the word I circled.", 'Xịn không phải chữ em khoanh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qg', 1), id('qg', 2), id('qg', 3), id('qg', 4)] },
    { kind: 'typed', line: id('qg', 2), chunk: 'rather nice', hit: 'gift-word' },
    {
      kind: 'intent',
      ask: [id('qg', 5)],
      options: [
        { label: 'Giải thích là quà cảm ơn, nhận lẽ ra Claire phải được biết trước', say: id('qg', 6), reply: [id('qg', 9)], right: true },
        { label: 'Hỏi Daniel còn kể gì nữa', say: id('qg', 7), reply: [id('qg', 10)], right: false },
        { label: 'Bảo món quà cũng không xịn lắm', say: id('qg', 8), reply: [id('qg', 11)], right: false },
      ],
      hit: 'gift-answer',
    },
  ],
};

const coldGift: DramaScene = {
  id: 'claire-cold-gift',
  title: 'Claire đang giận',
  scene: 'Hôm sau. Claire rót trà cho bạn, không nói gì nhiều.',
  lines: [
    L('cg', 1, 'them', "Hello. The kettle's just boiled.", 'Chào anh. Nước vừa sôi.'),
    L('cg', 2, 'them', 'Kit bought his paperback. Same as ever.', 'Kit mua cuốn bìa mềm. Như mọi khi.'),
    L('cg', 3, 'them', "I'd have liked to hear it first. That's all.", 'Em chỉ muốn được nghe đầu tiên. Vậy thôi.'),
    L('cg', 4, 'them', "Anyway. The shelves won't sort themselves.", 'Thôi. Kệ sách đâu có tự xếp được.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cg', 1), id('cg', 2), id('cg', 3), id('cg', 4)], at: id('cg', 3), hit: 'cold-why' }],
};

const apologyGift: DramaScene = {
  id: 'claire-apology-gift',
  title: 'Xin lỗi Claire',
  scene: 'Tối. Claire đang đếm tiền ở quầy.',
  lines: [
    L('ag', 1, 'them', 'Precisely, please. Sorry for what?', 'Chính xác nhé. Xin lỗi vì cái gì?'),
    L('ag', 2, 'them', 'For letting my brother tell me first.', 'Vì để em trai em kể cho em trước.'),
    L('ag', 3, 'them', "Yes. That's the sentence. Come here.", 'Đúng. Chính câu đó. Lại đây.'),
    L('ag', 4, 'them', "Close. I'll pencil it in.", 'Gần đúng. Em ghi tạm bằng bút chì.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ag', 1), id('ag', 2)] },
    { kind: 'typed', line: id('ag', 2), chunk: 'my brother', hit: 'apology-words' },
    { kind: 'say', lines: [id('ag', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ag', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelOuting: DramaScene = {
  id: 'claire-quarrel-outing',
  title: 'Claire có vẻ ghen',
  scene: 'Hiệu sách, buổi trưa. Kit đang trả tiền cuốn sách bìa mềm; Claire nói với bạn qua vai cậu ấy.',
  third: 'kit',
  lines: [
    L('qo', 1, 'them', 'Kit came in at ten. He saw you get off the nine.', 'Kit tới lúc mười giờ. Cậu ấy thấy anh xuống xe số 9.'),
    L('qo', 2, 'third', "I'll, um, come back for the book, Claire.", 'Em, ừm, lát quay lại lấy sách nhé chị Claire.'),
    L('qo', 3, 'them', 'With someone. Up here. On Tuesday.', 'Đi với ai đó. Lên tận đây. Hôm thứ Ba.'),
    L('qo', 4, 'third', 'Two dollars on the counter. Bye.', 'Hai đô trên quầy nhé. Em đi đây.'),
    L('qo', 5, 'them', 'On Monday you told me you were too busy. Busy. I underlined busy.', 'Hôm thứ Hai anh bảo em là anh bận quá. Bận. Em gạch chân chữ bận.'),
    L('qo', 6, 'them', 'So which is it? Busy, or not?', 'Vậy là sao? Bận, hay không bận?'),
    L('qo', 7, 'you', 'I said I was busy, then came up anyway. That was unfair.', 'Anh bảo bận, rồi vẫn lên đây. Thế là không công bằng.'),
    L('qo', 8, 'you', 'Kit talks too much.', 'Kit nhiều chuyện quá.'),
    L('qo', 9, 'you', 'Is this about the present?', 'Có phải chuyện món quà không?'),
    L('qo', 10, 'them', "Thank you. That's the honest version.", 'Cảm ơn anh. Đó là phiên bản thật.'),
    L('qo', 11, 'them', "Kit hardly said a thing. He didn't need to.", 'Kit có nói gì nhiều đâu. Chẳng cần.'),
    L('qo', 12, 'them', 'The present? No. Busy. Do keep up.', 'Quà á? Không. Bận. Theo kịp đi chứ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qo', 1), id('qo', 2), id('qo', 3), id('qo', 4), id('qo', 5)] },
    {
      kind: 'intent',
      ask: [id('qo', 6)],
      options: [
        { label: 'Nhận là đã bảo bận rồi vẫn lên Westbay', say: id('qo', 7), reply: [id('qo', 10)], right: true },
        { label: 'Đổ cho Kit nhiều chuyện', say: id('qo', 8), reply: [id('qo', 11)], right: false },
        { label: 'Hỏi có phải chuyện món quà', say: id('qo', 9), reply: [id('qo', 12)], right: false },
      ],
      hit: 'outing-answer',
    },
  ],
};

const coldOuting: DramaScene = {
  id: 'claire-cold-outing',
  title: 'Claire đang giận',
  scene: 'Hôm sau. Claire đứng ở cửa tiệm, nhìn ra Arts Street.',
  lines: [
    L('co', 1, 'them', "It's a quiet day.", 'Hôm nay vắng.'),
    L('co', 2, 'them', 'The new travel books came in.', 'Sách du lịch mới về rồi.'),
    L('co', 3, 'them', 'Busy people still find time for the nine, it seems.', 'Có vẻ người bận vẫn kiếm được thời gian đi xe số 9.'),
    L('co', 4, 'them', 'Never mind me. Shelves to sort.', 'Kệ em. Còn kệ sách phải xếp.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('co', 1), id('co', 2), id('co', 3), id('co', 4)], at: id('co', 3), hit: 'cold-why' }],
};

const apologyOuting: DramaScene = {
  id: 'claire-apology-outing',
  title: 'Xin lỗi Claire',
  scene: 'Tối. Claire ngồi ở bậc cửa tiệm, tay cầm tách trà.',
  lines: [
    L('ao', 1, 'them', 'Go on. What are you sorry for, exactly?', 'Nói đi. Chính xác là anh xin lỗi vì cái gì?'),
    L('ao', 2, 'them', 'For saying busy, then catching the nine with someone else.', 'Vì bảo là bận, rồi lại đi xe số 9 với người khác.'),
    L('ao', 3, 'them', "That's the sentence. Next time, the truth first.", 'Đúng câu đó. Lần sau, nói thật trước.'),
    L('ao', 4, 'them', "Close. I'll allow it.", 'Gần đúng. Em cho qua.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('ao', 1), id('ao', 2)] },
    { kind: 'typed', line: id('ao', 2), chunk: 'catching the nine', hit: 'apology-words' },
    { kind: 'say', lines: [id('ao', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('ao', 4)], when: { hit: 'apology-words' } },
  ],
};

const quarrelNeglect: DramaScene = {
  id: 'claire-quarrel-neglect',
  title: 'Claire có chuyện muốn nói',
  scene: 'Hiệu sách, cuối ngày. Điện thoại của tiệm nằm ngay cạnh tay Claire.',
  lines: [
    L('qn', 1, 'them', 'I hate the phone. You know I hate the phone.', 'Em ghét điện thoại. Anh biết là em ghét điện thoại mà.'),
    L('qn', 2, 'them', 'I rang you three times this week. Three.', 'Tuần này em gọi cho anh ba lần. Ba lần.'),
    L('qn', 3, 'them', "Each time you said, call you back. And you didn't.", 'Lần nào anh cũng nói, để anh gọi lại. Rồi anh không gọi.'),
    L('qn', 4, 'them', 'Call you back. Three little words. They mean nothing at all.', 'Để anh gọi lại. Ba chữ nhỏ xíu. Chẳng có nghĩa gì cả.'),
    L('qn', 5, 'them', 'Am I wrong? Show me where.', 'Em sai à? Chỉ em chỗ sai đi.'),
    L('qn', 6, 'you', 'You hate the phone and still rang, and I never rang back.', 'Em ghét điện thoại mà vẫn gọi, còn anh thì không gọi lại.'),
    L('qn', 7, 'you', "I was busy. You're busy too.", 'Anh bận. Em cũng bận mà.'),
    L('qn', 8, 'you', 'You could have just sent a text.', 'Em nhắn tin cũng được mà.'),
    L('qn', 9, 'them', 'Thank you. You heard the whole sentence. Ring me tomorrow.', 'Cảm ơn anh. Anh nghe trọn cả câu. Mai gọi em nhé.'),
    L('qn', 10, 'them', 'Busy. That word again.', 'Bận. Lại chữ đó.'),
    L('qn', 11, 'them', 'A text. I wanted your voice, not your thumbs.', 'Nhắn tin. Em muốn nghe giọng anh, không phải ngón tay anh.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('qn', 1), id('qn', 2), id('qn', 3), id('qn', 4)] },
    {
      kind: 'intent',
      ask: [id('qn', 5)],
      options: [
        { label: 'Nhận là Claire ghét điện thoại mà vẫn gọi, còn mình không gọi lại', say: id('qn', 6), reply: [id('qn', 9)], right: true },
        { label: 'Bảo ai cũng bận', say: id('qn', 7), reply: [id('qn', 10)], right: false },
        { label: 'Bảo Claire nhắn tin cũng được', say: id('qn', 8), reply: [id('qn', 11)], right: false },
      ],
      hit: 'neglect-answer',
    },
  ],
};

const coldNeglect: DramaScene = {
  id: 'claire-cold-neglect',
  title: 'Claire đang giận',
  scene: 'Hôm sau. Claire tiếp bạn như tiếp một vị khách lạ.',
  lines: [
    L('cn', 1, 'them', 'Hello. Can I help you find anything?', 'Chào anh. Anh cần tìm sách gì không?'),
    L('cn', 2, 'them', "We've a new shelf of travel books.", 'Tiệm mới có một kệ sách du lịch.'),
    L('cn', 3, 'them', "I've stopped jumping when the phone rings. It's restful.", 'Em thôi giật mình mỗi lần điện thoại reo rồi. Thấy nhẹ cả người.'),
    L('cn', 4, 'them', 'Anyway. We close at six.', 'Thôi. Sáu giờ tiệm đóng cửa.'),
  ],
  blocks: [{ kind: 'spot', lines: [id('cn', 1), id('cn', 2), id('cn', 3), id('cn', 4)], at: id('cn', 3), hit: 'cold-why' }],
};

const apologyNeglect: DramaScene = {
  id: 'claire-apology-neglect',
  title: 'Xin lỗi Claire',
  scene: 'Claire ngồi một mình ở chiếc ghế bành góc thơ, điện thoại của tiệm đặt trên đùi.',
  lines: [
    L('an', 1, 'them', 'An apology. Lovely. For what, exactly?', 'Xin lỗi à. Hay đấy. Chính xác là vì cái gì?'),
    L('an', 2, 'them', 'For every call you back that never came.', 'Vì mỗi câu để anh gọi lại mà chẳng bao giờ có cuộc gọi nào.'),
    L('an', 3, 'them', "Exactly that. Now ring me tonight. I'll pick up.", 'Đúng như thế. Giờ tối nay gọi em nhé. Em sẽ nhấc máy.'),
    L('an', 4, 'them', 'Close enough. Pencil, not pen.', 'Cũng gần. Bút chì, chưa phải bút mực.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('an', 1), id('an', 2)] },
    { kind: 'typed', line: id('an', 2), chunk: 'call you back', hit: 'apology-words' },
    { kind: 'say', lines: [id('an', 3)], when: { not: 'apology-words' } },
    { kind: 'say', lines: [id('an', 4)], when: { hit: 'apology-words' } },
  ],
};

// ───────────────────────── a cool day, the birthday ─────────────────────────

const cool1: DramaScene = {
  id: 'claire-cool-1',
  title: 'Vài câu ngắn',
  scene: 'Claire không ngẩng lên khỏi trang sách.',
  lines: [
    L('c1', 1, 'them', "I can't talk now. I'm halfway through a chapter.", 'Giờ em không nói chuyện được. Em đang đọc dở một chương.'),
    L('c1', 2, 'them', 'Maybe later. Or tomorrow. It depends.', 'Có lẽ để sau. Hoặc mai. Còn tùy.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c1', 1), id('c1', 2)] },
    { kind: 'question', about: id('c1', 1), q: 'Claire đang làm gì?', options: [{ id: 'chapter', vi: 'Đang đọc dở một chương' }, { id: 'phone', vi: 'Đang nghe điện thoại' }, { id: 'shelves', vi: 'Đang xếp kệ sách' }], answer: 'chapter', hit: 'cool-q' },
  ],
};

const cool2: DramaScene = {
  id: 'claire-cool-2',
  title: 'Vài câu ngắn',
  scene: 'Claire đang lật một xấp giấy dày trên quầy.',
  lines: [
    L('c2', 1, 'them', "Oh. It's you. The printer sent the wrong proofs.", 'Ồ. Anh đấy à. Nhà in gửi nhầm bản in thử.'),
    L('c2', 2, 'them', "I've got forty pages to check. Don't wait.", 'Em còn bốn mươi trang phải soát. Đừng chờ em.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('c2', 1), id('c2', 2)] },
    { kind: 'question', about: id('c2', 2), q: 'Claire còn bao nhiêu trang phải soát?', options: [{ id: 'forty', vi: 'Bốn mươi trang' }, { id: 'fourteen', vi: 'Mười bốn trang' }, { id: 'four', vi: 'Bốn trang' }], answer: 'forty', hit: 'cool-q' },
  ],
};

const birthdayTell: DramaScene = {
  id: 'claire-birthday-tell',
  title: 'Chuyện sinh nhật',
  scene: 'Claire đang ghi lịch giao sách vào cuốn sổ trên quầy.',
  lines: [
    L('bt', 1, 'them', 'Daniel always forgets my birthday. He sends a card in May.', 'Daniel lúc nào cũng quên sinh nhật em. Nó gửi thiệp vào tháng Năm.'),
    L('bt', 2, 'them', "It's the thirtieth of April. Write it down. In pen.", 'Là ngày ba mươi tháng Tư. Ghi lại đi. Bằng bút mực.'),
    L('bt', 3, 'them', "No party. A new book and a quiet supper. That's plenty.", 'Không tiệc tùng. Một cuốn sách mới và bữa tối yên tĩnh. Thế là đủ.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bt', 1), id('bt', 2), id('bt', 3)] },
    {
      kind: 'notebook',
      entries: [
        {
          key: 'birthday',
          label: 'Sinh nhật Claire',
          line: id('bt', 2),
          answer: '04-30',
          options: [
            { value: '04-30', label: '30 tháng 4' },
            { value: '04-13', label: '13 tháng 4' },
            { value: '05-30', label: '30 tháng 5' },
          ],
        },
      ],
    },
  ],
};

const birthdayDay: DramaScene = {
  id: 'claire-birthday-day',
  title: 'Sinh nhật Claire',
  scene: 'Ngày ba mươi tháng Tư. Bạn mang tới tiệm một cuốn sách gói giấy nâu.',
  lines: [
    L('bd', 1, 'them', 'You remembered. In April, not May. Daniel could learn from you.', 'Anh nhớ. Vào tháng Tư, chứ không phải tháng Năm. Daniel nên học anh.'),
    L('bd', 2, 'them', 'And a book with a pencil tucked inside. You know me far too well.', 'Lại còn cuốn sách kẹp sẵn cây bút chì. Anh hiểu em quá rồi đấy.'),
    L('bd', 3, 'them', "Supper at Gianna's. I booked it myself, just in case.", 'Bữa tối ở quán Gianna. Em tự đặt bàn rồi, phòng khi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('bd', 1), id('bd', 2), id('bd', 3)] },
    { kind: 'question', about: id('bd', 2), q: 'Kẹp trong cuốn sách có gì?', options: [{ id: 'pencil', vi: 'Một cây bút chì' }, { id: 'pen', vi: 'Một cây bút mực' }, { id: 'card', vi: 'Một tấm thiệp' }], answer: 'pencil', hit: 'birthday-q' },
  ],
};

// ───────────────────────── separation, mediation, a filing's three days ─────────────────────────

const separation: DramaScene = {
  id: 'claire-separation',
  title: 'Claire muốn nói chuyện nghiêm túc',
  scene: 'Tối, hiệu sách đã tắt bớt đèn. Claire ngồi đối diện bạn, hai tay đặt trên quầy.',
  lines: [
    L('sp', 1, 'them', 'I think we need an interval. Like at the theatre.', 'Em nghĩ mình cần một quãng nghỉ. Như giờ giải lao ở nhà hát.'),
    L('sp', 2, 'them', "Don't come up on the nine for a fortnight. Two weeks.", 'Hai tuần tới anh đừng đi xe số 9 lên. Nửa tháng.'),
    L('sp', 3, 'them', "I'll ring you. Which, for me, is saying something.", 'Em sẽ gọi cho anh. Mà với em, thế đã là nhiều lắm.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('sp', 1), id('sp', 2), id('sp', 3)] },
    { kind: 'question', about: id('sp', 2), q: 'Claire muốn tạm xa nhau bao lâu?', options: [{ id: 'twoweeks', vi: 'Hai tuần' }, { id: 'twodays', vi: 'Hai ngày' }, { id: 'fourweeks', vi: 'Bốn tuần' }], answer: 'twoweeks', hit: 'separation-q' },
  ],
};

const mediation: DramaScene = {
  id: 'claire-mediation',
  title: 'Giáo sư Adeyemi ngồi ở giữa',
  scene: 'Văn phòng giáo sư Adeyemi, giữa những xấp vé phà cũ. Ông rót trà, ngồi giữa hai người.',
  third: 'adeyemi',
  lines: [
    L('md', 1, 'third', 'Sit. I study how people say things. Today I study you two.', 'Ngồi đi. Tôi nghiên cứu cách người ta nói. Hôm nay tôi nghiên cứu hai người.'),
    L('md', 2, 'third', 'Claire chooses every word. So when she says one twice, it matters.', 'Claire chọn từng chữ. Nên chữ nào cô ấy nói hai lần, chữ đó quan trọng.'),
    L('md', 3, 'third', "Listen for the word she repeats. That's the whole lesson.", 'Hãy nghe chữ cô ấy nhắc lại. Cả bài học chỉ có vậy.'),
    L('md', 4, 'them', "I don't need flowers. I need you to mean your words.", 'Em không cần hoa. Em cần anh nói chữ nào thì thật lòng chữ đó.'),
    L('md', 5, 'them', "Mean them. That's all. Mean them.", 'Thật lòng. Vậy thôi. Thật lòng.'),
    L('md', 6, 'third', 'There. She said it twice. Now you know.', 'Đấy. Cô ấy nói hai lần rồi. Giờ thì cậu biết.'),
  ],
  blocks: [
    {
      kind: 'threads',
      tracks: [
        { label: 'Giáo sư Adeyemi', lines: [id('md', 1), id('md', 2), id('md', 3)], key: id('md', 3) },
        { label: 'Claire', lines: [id('md', 4), id('md', 5)], key: id('md', 4) },
      ],
      hit: 'mediation-threads',
    },
    { kind: 'question', about: id('md', 4), q: 'Claire cần điều gì?', options: [{ id: 'mean', vi: 'Anh nói gì thì thật lòng điều đó' }, { id: 'flowers', vi: 'Anh tặng hoa nhiều hơn' }, { id: 'move', vi: 'Anh chuyển lên Westbay sống' }], answer: 'mean', hit: 'mediation-need' },
    { kind: 'say', lines: [id('md', 6)] },
  ],
};

type Pair = readonly [string, string];
const consider = (n: 1 | 2 | 3, setting: string, a: Pair, ask: Pair, stayWord: Pair, goWord: Pair, stay: Pair, go: Pair): DramaScene => ({
  id: `claire-consider-${n}`,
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
  'Ngày đầu sau khi nộp đơn. Hiệu sách vẫn mở cửa như thường.',
  ['I kept your chair in the poetry corner. Habit, I suppose.', 'Em vẫn để cái ghế của anh ở góc thơ. Thói quen, chắc vậy.'],
  ["So. What's the next sentence?", 'Vậy. Câu tiếp theo là gì?'],
  ["Let's take the papers back. I want to try again.", 'Mình rút đơn đi em. Anh muốn thử lại.'],
  ["Maybe it's better this way.", 'Có lẽ thế này lại tốt hơn.'],
  ['All right. Slowly. One chapter at a time.', 'Được. Từ từ thôi. Từng chương một.'],
  ["Maybe. I'll circle maybe, and leave it there.", 'Có lẽ. Em khoanh chữ có lẽ, rồi để đó.'],
);
const consider2 = consider(
  2,
  'Ngày thứ hai. Claire gọi cho bạn, giọng hơi run vì ghét điện thoại.',
  ['Daniel rang. He wants to know what to call you now.', 'Daniel gọi. Nó muốn biết giờ nên gọi anh là gì.'],
  ['What should I tell him?', 'Em nên nói gì với nó?'],
  ["Tell him I'm still his brother-in-law. I want us back.", 'Bảo thầy ấy là anh vẫn là anh rể. Anh muốn mình quay lại.'],
  ["Tell him the truth. It's over.", 'Cứ nói thật với thầy ấy. Hết rồi.'],
  ["Then I'll tell him. He'll be relieved. So am I.", 'Vậy em sẽ nói. Nó sẽ nhẹ cả người. Em cũng vậy.'],
  ["I will. He'll write it down somewhere, I expect.", 'Em sẽ nói. Chắc nó lại ghi vào đâu đó.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Claire đang lật tấm biển sang đóng cửa.',
  ["Tomorrow it's signed and done. The last page, I suppose.", 'Mai là ký xong hết. Trang cuối rồi, chắc vậy.'],
  ["Is there anything you'd change?", 'Anh có muốn sửa gì không?'],
  ["Don't let it go through. Stay, Claire. Please.", 'Đừng để nó có hiệu lực. Ở lại đi Claire. Anh xin em.'],
  ['Let it go through. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
  ["Then strike it out. I was hoping you'd say that.", 'Vậy thì gạch nó đi. Em đã mong anh nói vậy.'],
  ['We did. Look after yourself.', 'Ừ, mình đã cố. Anh giữ gìn sức khỏe.'],
);

const parting: DramaScene = {
  id: 'claire-parting',
  title: 'Chia tay cho tử tế',
  scene: 'Bạn và Claire ngồi lần cuối ở chiếc ghế bành góc thơ.',
  lines: [
    L('pt', 1, 'them', "Whatever happens, there's always a book here for you.", 'Dù thế nào, ở đây lúc nào cũng có một cuốn sách cho anh.'),
    L('pt', 2, 'them', "Half price. Forever. Don't tell Kit, he pays full.", 'Giảm nửa giá. Mãi mãi. Đừng kể với Kit, cậu ấy trả đủ tiền.'),
    L('pt', 3, 'you', 'Thank you, Claire. For all of it.', 'Cảm ơn em, Claire. Vì tất cả.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('pt', 1), id('pt', 2), id('pt', 3)] },
    { kind: 'question', about: id('pt', 2), q: 'Claire hứa điều gì?', options: [{ id: 'half', vi: 'Sách giảm nửa giá, mãi mãi' }, { id: 'free', vi: 'Sách tặng không lấy tiền' }, { id: 'chair', vi: 'Giữ cái ghế ở góc thơ' }], answer: 'half', hit: 'parting-q' },
  ],
};

// ───────────────────────── as an ex ─────────────────────────

const reconcile: DramaScene = {
  id: 'claire-reconcile',
  title: 'Nói chuyện lại',
  scene: 'Một chiều mưa. Bạn ghé tiệm, tóc ướt sũng; Claire đang đứng ở cửa nhìn ra phố.',
  lines: [
    L('rc', 1, 'them', "You're soaked. Some people never learn.", 'Anh ướt sũng rồi. Có người chẳng bao giờ rút kinh nghiệm.'),
    L('rc', 2, 'them', 'Best wet day in years, I said once. At the station.', 'Ngày mưa vui nhất trong mấy năm, em từng nói vậy. Ở ga.'),
    L('rc', 3, 'them', 'I never did cross that line out.', 'Em chưa bao giờ gạch câu đó đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Claire đang nhắc lại chuyện gì?', options: [{ id: 'rain', vi: 'Buổi sáng mắc mưa ở cửa ga' }, { id: 'library', vi: 'Buổi hẹn ở thư viện ông Finch' }, { id: 'proposal', vi: 'Trang giấy cầu hôn' }], answer: 'rain', hit: 'reconcile-q' },
  ],
};

export const PACK: DramaPack = {
  who: 'claire',
  mediator: 'adeyemi',
  birthdayDate: '04-30',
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
      you: [L('ex', 1, 'them', 'Oh. Hello. The mysteries are where they always were.', 'Ồ. Chào anh. Truyện trinh thám vẫn ở chỗ cũ.'), L('ex', 2, 'them', "I'm fine, thank you. Perfectly fine.", 'Em ổn, cảm ơn. Hoàn toàn ổn.')],
      them: [L('ex', 3, 'them', "Hello. I hope you're well. Truly.", 'Chào anh. Mong là anh khỏe. Thật lòng.'), L('ex', 4, 'them', "I'm doing better. I'm reading again.", 'Em đỡ hơn rồi. Em lại đọc sách được.')],
      kind: [L('ex', 5, 'them', 'There you are. Half price, as promised.', 'Anh đây rồi. Giảm nửa giá, như đã hứa.'), L('ex', 6, 'them', "Sit in your chair. It's still yours.", 'Ngồi ghế của anh đi. Vẫn là ghế của anh mà.')],
    },
    reconcile,
  },
};
