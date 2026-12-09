// claire · Claire, editor at Harbour Press and its bookshop on Arts Street: courtship, wedding, married life and its
// drama (docs/marriage-plan.md §7, M4). Canon (docs/city.md §2, §6, §8 `manuscript`, §10–§12, §16, §19, §21;
// data/city/episodesB.ts ct-claire-1..3, overheard.ts co-8, seasonsA.ts, jobs/act2Callin.ts, sideProfessor.ts): Daniel's
// sister, a little older; reads forty books a year for work; would only use a pencil on her brother's pages; "it
// depends is what people say when they're scared to choose"; can't even answer the shop phone; Daniel rings her every
// Sunday; Kit buys his paperbacks from her; she went alone to Professor Adeyemi to ask whether to print Daniel's book.
// Courted by a man: before her yes she says "tôi" / "bạn", after it "em" and he "anh". Marrying her makes Daniel the
// learner's brother-in-law; he never speaks (narrated, or mentioned).
//
// Her way when she is jealous, angry or sorry: an editor's precision and dry understatement. She quotes the learner's
// exact words back and picks at ONE word ("I'm circling probably"). The checks test exactly that: hear the exact word
// (typed chunks, in the apologies and in one quarrel), and answer what that word meant to her, not the noise round it.
//
// Browser voices only (no clips): Claire, the learner, Kit (a customer in one quarrel) and Professor Adeyemi (the
// mediator), all Westbay people. Nobody of the town speaks; Daniel, who comes up on the no. 9 for the wedding, is narrated.

import type { DramaLine, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

const L = (scene: string, n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-claire-${scene}-${n}`, who, en, vi });
const id = (scene: string, n: number) => `drc-claire-${scene}-${n}`;

// ───────────────────────── courtship ─────────────────────────

export const SUITOR: Suitor = {
  placeId: 'claire',
  courtedBy: 'male',
  confess: {
    id: 'claire-confess',
    title: 'Cuốn sách cầm ngược',
    scene: 'Hiệu sách Harbour Press lúc sắp đóng cửa. Bạn đứng ở quầy, giấu một bó hoa sau lưng.',
    lines: [
      { who: 'them', en: "We close in five minutes. You've been on that shelf for an hour.", vi: 'Năm phút nữa tôi đóng cửa. Bạn đứng ở kệ đó cả tiếng rồi.' },
      { who: 'you', en: "I wasn't really reading, Claire.", vi: 'Thật ra tôi chẳng đọc gì cả, Claire.' },
      { who: 'them', en: "I know. You've held that book upside down since six.", vi: 'Tôi biết. Bạn cầm ngược cuốn đó từ sáu giờ rồi.' },
      { who: 'you', en: "These are for you. I think I'm falling for you.", vi: 'Hoa này tặng bạn. Tôi nghĩ là tôi đang phải lòng bạn.' },
      { who: 'them', en: "You think. I'm circling think. Try it again without it.", vi: 'Nghĩ là. Tôi khoanh chữ nghĩ là. Bạn nói lại đi, bỏ chữ đó ra.' },
      { who: 'you', en: "I'm falling for you, Claire.", vi: 'Tôi đang phải lòng bạn, Claire.' },
      { who: 'narr', vi: 'Claire đặt cây bút chì xuống quầy. Lần đầu tiên bạn thấy cô không biết nói gì.', cg: 'claire-cg-upside-down' },
      { who: 'them', en: "Much better. A clean copy. And yes, the answer's yes.", vi: 'Hay hơn nhiều. Bản sạch rồi. Và có, em đồng ý.' },
      { who: 'them', en: "Now turn the sign to closed. I'm not opening the door to anyone tonight.", vi: 'Giờ anh lật tấm biển sang đóng cửa đi. Tối nay em không mở cửa cho ai nữa.' },
    ],
  },
  dates: [
    {
      id: 'claire-date-1',
      title: 'Hẹn hò lần đầu: món nợ ở thư viện',
      scene: 'Thư viện đại học, chiều thứ Tư. Ông Finch thì thầm chào hai người ngay từ ngoài bậc cửa.',
      lines: [
        { who: 'them', en: 'He whispers even outside. Even at the football, his wife says.', vi: 'Ông ấy thì thầm cả ở ngoài trời. Vợ ông bảo xem bóng đá ông cũng thì thầm.' },
        { who: 'them', en: "I'm here on family business. Daniel owes this library one book.", vi: 'Em tới đây vì việc nhà. Daniel nợ thư viện này một cuốn sách.' },
        { who: 'you', en: "Only one? What's it about?", vi: 'Có một cuốn thôi à? Sách về gì vậy?' },
        { who: 'them', en: 'Commas. Twenty years overdue. I bought a new copy.', vi: 'Dấu phẩy. Trễ hạn hai mươi năm. Em mua một cuốn mới để trả thay.' },
        { who: 'narr', vi: 'Ông Finch cầm cuốn sách, lật vài trang, rồi thì thầm một con số rất to.', cg: 'claire-cg-library-fine' },
        { who: 'them', en: "He says the fine is ninety dollars. He's joking. I think.", vi: 'Ông bảo tiền phạt là chín mươi đô. Ông đùa thôi. Em nghĩ vậy.' },
        { who: 'them', en: "Let's go, before I start whispering too.", vi: 'Mình đi thôi, không thì em cũng bắt đầu thì thầm mất.' },
      ],
      choice: {
        after: 5,
        q: 'Tiền phạt chín mươi đô. Bạn nói gì?',
        options: [
          {
            id: 'claire-date-1-a',
            en: "I'll pay half. Daniel taught me, after all.",
            vi: 'Anh trả một nửa. Dù sao thầy Daniel cũng đã dạy anh.',
            points: 20,
            reply: [{ who: 'them', en: "Half. Fine. You're a dangerously good influence.", vi: 'Một nửa. Được. Anh tốt tới mức nguy hiểm.' }],
          },
          {
            id: 'claire-date-1-b',
            en: 'Tell him nineteen. It sounds smaller.',
            vi: 'Bảo ông là mười chín đi. Nghe nhỏ hơn.',
            points: 15,
            reply: [{ who: 'them', en: 'Ninety, not nineteen. Mr Finch never mumbles a number.', vi: 'Chín mươi, không phải mười chín. Ông Finch chưa bao giờ nói lí nhí một con số.' }],
          },
          {
            id: 'claire-date-1-c',
            en: "Can't Daniel pay his own fine?",
            vi: 'Thầy Daniel không tự trả được à?',
            points: 0,
            reply: [{ who: 'them', en: "He could. He won't. That's brothers.", vi: 'Được chứ. Nhưng nó sẽ không trả. Em trai là vậy.' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-2',
      title: 'Hẹn hò lần hai: biên tập trong bóng tối',
      scene: 'Tối thứ Sáu ở rạp Lumen. Iris xé vé, nhìn hai người từ đầu tới chân.',
      lines: [
        { who: 'them', en: 'Iris just told me my coat is a crime. She means it kindly.', vi: 'Iris vừa bảo cái áo khoác của em là một tội ác. Cô ấy có ý tốt đấy.' },
        { who: 'you', en: 'Is she always like that?', vi: 'Cô ấy lúc nào cũng thế à?' },
        { who: 'them', en: 'Always. She says the film runs twenty minutes too long.', vi: 'Lúc nào cũng thế. Cô ấy bảo phim này dài thừa hai mươi phút.' },
        { who: 'narr', vi: 'Đèn tắt. Tới giữa phim, Claire bắt đầu gõ cây bút chì lên đầu gối.' },
        { who: 'them', en: "She's right. This scene could go. And this one.", vi: 'Cô ấy nói đúng. Cảnh này cắt được. Cả cảnh này nữa.' },
        { who: 'you', en: 'Are you editing the film? In the dark?', vi: 'Em đang biên tập cả bộ phim à? Trong bóng tối?' },
        { who: 'them', en: "I can't help it. Hold my hand, then I'll have to stop.", vi: 'Em không nhịn được. Anh nắm tay em đi, thế là em phải thôi.', cg: 'claire-cg-cinema' },
      ],
      choice: {
        after: 6,
        q: 'Claire chìa tay ra. Bạn làm gì?',
        options: [
          {
            id: 'claire-date-2-a',
            en: 'Deal. No more editing tonight.',
            vi: 'Chốt. Tối nay không biên tập nữa.',
            points: 20,
            reply: [{ who: 'them', en: "Fine. But the ending's too long. I'm only saying.", vi: 'Được. Nhưng đoạn kết dài quá. Em chỉ nói vậy thôi.' }],
          },
          {
            id: 'claire-date-2-b',
            en: 'Only if you tell me which scene goes next.',
            vi: 'Chỉ khi em nói cho anh biết cảnh nào bị cắt tiếp theo.',
            points: 15,
            reply: [{ who: 'them', en: 'The kiss. Far too slow. Hold still.', vi: 'Cảnh hôn. Chậm quá. Ngồi yên nào.' }],
          },
          {
            id: 'claire-date-2-c',
            en: 'Shh. People are trying to watch.',
            vi: 'Suỵt. Người ta đang xem phim.',
            points: 0,
            reply: [{ who: 'them', en: 'Right. Of course. Sorry.', vi: 'Ừ. Phải rồi. Xin lỗi.' }],
          },
        ],
      },
    },
    {
      id: 'claire-date-3',
      title: 'Hẹn hò lần ba: mưa trên phố biển',
      scene: 'Chiều trên phố biển, trời đổ mưa bất chợt. Claire không mang ô.',
      lines: [
        { who: 'them', en: "I never carry an umbrella. Don't ask me why.", vi: 'Em không bao giờ mang ô. Đừng hỏi em vì sao.' },
        { who: 'you', en: 'Okay. Why not?', vi: 'Rồi. Sao lại không?' },
        { who: 'them', en: 'I leave them on the nine. Pete has three of mine in lost property.', vi: 'Em toàn để quên trên xe số 9. Pete đang giữ ba cái của em ở phòng đồ thất lạc.' },
        { who: 'them', en: "He's keeping them till I learn my lesson. I haven't.", vi: 'Anh ấy giữ chờ khi nào em rút kinh nghiệm. Em chưa rút.' },
        { who: 'narr', vi: 'Mưa nặng hạt hơn. Hai người đứng nép dưới mái hiên một quầy kem đã đóng cửa.', cg: 'claire-cg-rain' },
        { who: 'them', en: "So. We're soaked. What do you suggest?", vi: 'Vậy đó. Ướt sũng rồi. Anh tính sao?' },
        { who: 'them', en: "Best wet day I've had in years. Don't tell Pete.", vi: 'Ngày mưa vui nhất của em trong mấy năm nay. Đừng kể với Pete.' },
      ],
      choice: {
        after: 5,
        q: 'Bạn trả lời sao?',
        options: [
          {
            id: 'claire-date-3-a',
            en: "Walk anyway. It's only rain.",
            vi: 'Cứ đi thôi. Mưa thôi mà.',
            points: 20,
            reply: [{ who: 'them', en: "Only rain. I'm keeping that line.", vi: 'Mưa thôi mà. Em giữ câu đó.' }],
          },
          {
            id: 'claire-date-3-b',
            en: "Wait here. I'll run and find a taxi.",
            vi: 'Đứng đây chờ. Anh chạy đi tìm taxi.',
            points: 15,
            reply: [{ who: 'them', en: "Rico will charge us for the puddles. Fine.", vi: 'Rico sẽ tính thêm tiền vũng nước cho xem. Thôi được.' }],
          },
          {
            id: 'claire-date-3-c',
            en: 'You should probably buy an umbrella.',
            vi: 'Chắc em nên mua một cái ô đi.',
            points: 0,
            reply: [{ who: 'them', en: "Probably. I'm circling probably.", vi: 'Chắc. Em khoanh chữ chắc.' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'claire-proposal',
    title: 'Trang giấy không phải sửa',
    scene: 'Hiệu sách đã đóng cửa. Bạn đưa Claire một trang giấy, nhờ cô đọc như đọc bản thảo.',
    lines: [
      { who: 'them', en: 'A manuscript? From you? One page. Let me get my pencil.', vi: 'Bản thảo à? Của anh á? Một trang. Để em lấy bút chì.' },
      { who: 'you', en: 'Read it out loud. Please.', vi: 'Em đọc to lên đi. Anh xin em.' },
      { who: 'them', en: 'Claire. Every word I say to you, I mean. Will you marry me?', vi: 'Claire. Mọi lời anh nói với em, anh đều thật lòng. Em lấy anh nhé?' },
      { who: 'narr', vi: 'Dưới trang giấy, gài bằng một chiếc kẹp, là một chiếc nhẫn.' },
      { who: 'them', en: "I've read it twice. There's nothing to cut.", vi: 'Em đọc hai lần rồi. Chẳng có chữ nào để cắt.', cg: 'claire-cg-clean-page' },
      { who: 'you', en: 'Is that a yes?', vi: 'Thế là em đồng ý à?' },
      { who: 'them', en: "That's a yes. The first page I've ever left clean.", vi: 'Là đồng ý. Trang đầu tiên em để nguyên, không sửa một chữ.' },
      { who: 'them', en: "Daniel rings on Sunday. I'll tell him then. He'll drop the phone.", vi: 'Chủ nhật Daniel sẽ gọi. Lúc đó em báo nó. Nó sẽ đánh rơi điện thoại cho xem.' },
    ],
  },
  vows: {
    id: 'claire-vows',
    title: 'Lời thề trên phố biển',
    scene: 'Phố biển Westbay giăng đèn. Giáo sư Adeyemi làm chủ hôn; ông Finch, Kit và Iris đứng quanh lan can.',
    lines: [
      { who: 'narr', vi: 'Daniel đi chuyến xe số 9 từ thị trấn lên, áo vest hơi nhàu, tay ôm một hũ mật ong làm quà. Cả buổi Daniel đứng cạnh chị gái, không rời một bước.' },
      { who: 'them', en: "I edit for a living, so I've cut this down to three lines.", vi: 'Em sống bằng nghề biên tập, nên em đã cắt lời thề xuống còn ba dòng.', cg: 'claire-cg-wedding' },
      { who: 'them', en: "You listen. You mean what you say. I'll keep every word.", vi: 'Anh biết lắng nghe. Anh nói gì cũng thật lòng. Em sẽ giữ từng chữ.' },
      { who: 'you', en: 'Claire, no notes, no pencil. I promise to love you, plainly.', vi: 'Claire, không nhận xét, không bút chì. Anh hứa sẽ yêu em, giản dị vậy thôi.' },
      { who: 'narr', vi: 'Giáo sư Adeyemi tuyên bố hai người là vợ chồng. Ông Finch vỗ tay, và thì thầm lời chúc mừng.' },
      { who: 'them', en: "Daniel's crying. Don't look. He'll write about it for ten years.", vi: 'Daniel đang khóc. Đừng nhìn. Nó sẽ viết về chuyện này cả chục năm cho xem.' },
      { who: 'them', en: "Now, everyone, the bookshop's open. Cake among the mysteries.", vi: 'Giờ mời mọi người, hiệu sách mở cửa. Ăn bánh giữa mấy kệ truyện trinh thám.' },
    ],
  },
  daily: [
    {
      id: 'claire-daily-1',
      title: 'Dấu phẩy',
      scene: 'Sáng, Claire đang sửa một bản in thử ở quầy.',
      lines: [
        { who: 'them', en: 'The comma before and, in a list. For or against? Choose carefully.', vi: 'Dấu phẩy trước chữ và, khi liệt kê. Ủng hộ hay phản đối? Chọn cẩn thận nhé.' },
        { who: 'narr', vi: 'Cô gõ cây bút chì lên quầy, chờ.' },
        { who: 'them', en: "There's a right answer. I'll know if you guess.", vi: 'Có đáp án đúng đấy. Anh mà đoán là em biết ngay.' },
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
            reply: [{ who: 'them', en: 'Correct. I married well.', vi: 'Đúng. Em lấy chồng khéo thật.' }],
          },
          {
            id: 'claire-daily-1-b',
            en: "I'll go with whatever you say.",
            vi: 'Em nói sao anh theo vậy.',
            points: 15,
            reply: [{ who: 'them', en: 'Coward. A charming one, though.', vi: 'Đồ nhát. Nhưng nhát mà dễ thương.' }],
          },
          {
            id: 'claire-daily-1-c',
            en: 'Well, it depends.',
            vi: 'Thì, còn tùy.',
            points: 0,
            reply: [{ who: 'them', en: "It depends is what people say when they're scared to choose.", vi: 'Còn tùy là câu người ta nói khi sợ phải chọn.' }],
          },
        ],
      },
    },
    {
      id: 'claire-daily-2',
      title: 'Mật ong dưới quầy',
      scene: 'Claire xếp lại mấy hũ mật ong dưới gầm quầy.',
      lines: [
        { who: 'them', en: "Daniel's honey. It lives under the counter, for his tea.", vi: 'Mật ong của Daniel. Nó sống dưới gầm quầy, để pha trà cho nó.' },
        { who: 'you', en: 'Is there a jar for me?', vi: 'Có hũ nào cho anh không?' },
        { who: 'them', en: "Second shelf. Labelled. In pen, which means it's serious.", vi: 'Ngăn thứ hai. Có dán nhãn. Viết bằng bút mực, nghĩa là nghiêm túc đấy.' },
      ],
    },
    {
      id: 'claire-daily-3',
      title: 'Kit ghé lấy sách',
      scene: 'Mười giờ sáng. Kit vừa lấy cuốn sách bìa mềm rồi đi.',
      lines: [
        { who: 'them', en: 'Kit was in. Same time, same shelf, same two dollars.', vi: 'Kit vừa ghé. Cùng giờ, cùng kệ, cùng hai đô.' },
        { who: 'you', en: 'Does he ever buy anything new?', vi: 'Cậu ấy có bao giờ mua sách mới không?' },
        { who: 'them', en: 'Once. He brought it back. He said it was too clean.', vi: 'Một lần. Rồi đem trả lại. Bảo là nó sạch quá.' },
      ],
    },
    {
      id: 'claire-daily-4',
      title: 'Ngủ quên ở góc thơ',
      scene: 'Chiều vắng khách, bạn ngủ gục trên chiếc ghế bành ở góc sách thơ.',
      lines: [
        { who: 'them', en: 'You fell asleep in the poetry section. Again.', vi: 'Anh lại ngủ quên ở góc thơ rồi.' },
        { who: 'you', en: 'I was only resting my eyes.', vi: 'Anh chỉ nhắm mắt nghỉ chút thôi.' },
        { who: 'them', en: "Resting. I'm circling resting. You snored.", vi: 'Nghỉ. Em khoanh chữ nghỉ. Anh ngáy đấy.' },
      ],
    },
    {
      id: 'claire-daily-5',
      title: 'Chuông điện thoại',
      scene: 'Điện thoại của tiệm đổ chuông. Claire đứng nhìn nó.',
      lines: [
        { who: 'them', en: "It's ringing. Could you answer it? I hate the shop phone.", vi: 'Nó đang reo. Anh nghe giúp em được không? Em ghét cái điện thoại của tiệm.' },
        { who: 'you', en: "It's only a phone, Claire.", vi: 'Chỉ là cái điện thoại thôi mà, Claire.' },
        { who: 'them', en: "Only. Says the man who doesn't have to talk into it.", vi: 'Chỉ thôi. Nói thì dễ, vì anh đâu phải nói vào nó.' },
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
            reply: [{ who: 'them', en: "Every time. I'm writing that down.", vi: 'Lần nào cũng được. Em ghi lại đấy.' }],
          },
          {
            id: 'claire-daily-5-b',
            en: "Let's answer it together.",
            vi: 'Mình cùng nghe nhé.',
            points: 15,
            reply: [{ who: 'them', en: 'Together. Fine. You do the talking.', vi: 'Cùng nghe. Được. Anh nói nhé.' }],
          },
          {
            id: 'claire-daily-5-c',
            en: 'Just let it ring.',
            vi: 'Kệ nó reo đi.',
            points: 0,
            reply: [{ who: 'them', en: 'It might be a customer. Fine. Let it.', vi: 'Có khi là khách đấy. Thôi được. Kệ nó.' }],
          },
        ],
      },
    },
    {
      id: 'claire-daily-6',
      title: 'Danh sách đi chợ',
      scene: 'Claire cầm tờ giấy đi chợ bạn để trên quầy, tay cầm bút chì.',
      lines: [
        { who: 'them', en: "I've edited your shopping list. Lightly.", vi: 'Em đã sửa danh sách đi chợ của anh. Sửa nhẹ thôi.' },
        { who: 'you', en: "Lightly? It's covered in pencil.", vi: 'Nhẹ á? Kín cả bút chì rồi kìa.' },
        { who: 'them', en: 'Bread, not breads. And you wrote biscuits three times.', vi: 'Bánh mì, không phải mấy cái bánh mì. Mà anh viết bánh quy ba lần.' },
        { who: 'them', en: 'I left those. Clearly you meant it.', vi: 'Mấy chữ đó em để nguyên. Rõ ràng là anh thật lòng.' },
      ],
    },
    {
      id: 'claire-daily-7',
      title: 'Chủ nhật Daniel gọi',
      scene: 'Chủ nhật, Claire vừa gác máy sau cuộc gọi của Daniel.',
      lines: [
        { who: 'them', en: 'Daniel rang. He asked after you before he asked after me.', vi: 'Daniel vừa gọi. Nó hỏi chuyện anh trước cả chuyện em.' },
        { who: 'you', en: 'Is that a good sign?', vi: 'Thế là dấu hiệu tốt à?' },
        { who: 'them', en: "With Daniel, it's the best sign there is.", vi: 'Với Daniel, đó là dấu hiệu tốt nhất.' },
      ],
    },
    {
      id: 'claire-daily-8',
      title: 'Giờ đóng cửa',
      scene: 'Tối, hiệu sách vừa hết khách.',
      lines: [
        { who: 'them', en: 'Turn the sign to closed, would you?', vi: 'Anh lật tấm biển sang đóng cửa giúp em nhé?' },
        { who: 'you', en: 'Done. Now what?', vi: 'Xong rồi. Giờ sao?' },
        { who: 'them', en: 'Now we sit in the dark with the books. My favourite hour.', vi: 'Giờ mình ngồi trong bóng tối với sách. Giờ em thích nhất trong ngày.', cg: 'claire-cg-closing-hour' },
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
      { who: 'them', en: "Hello? Yes. It's me. I'm holding the phone like it's hot.", vi: 'Alô? Vâng. Em đây. Em cầm điện thoại như cầm cục than.' },
      { who: 'you', en: "You picked up. That's progress.", vi: 'Em nhấc máy rồi. Tiến bộ đấy.' },
      { who: 'them', en: 'For you. Only for you. The shop can keep ringing.', vi: 'Vì là anh. Chỉ anh thôi. Còn điện thoại của tiệm thì cứ reo đi.' },
    ],
  },
  {
    id: 'claire-phone-2',
    title: 'Nhắn Daniel',
    scene: 'Bạn gọi cho Claire từ trường học, lúc Daniel vừa tan lớp.',
    lines: [
      { who: 'you', en: "I'm at the school. Daniel says hello.", vi: 'Anh đang ở trường. Daniel gửi lời hỏi thăm em.' },
      { who: 'them', en: 'Tell him hello. And tell him pencil only, always.', vi: 'Nhắn nó là chị chào. Và bảo nó là chỉ dùng bút chì, luôn luôn.' },
      { who: 'you', en: "He'll know what that means?", vi: 'Thầy ấy hiểu ý em à?' },
      { who: 'them', en: "He's known since he was nine. He just likes hearing it.", vi: 'Nó biết từ hồi chín tuổi. Nó chỉ thích được nghe lại thôi.' },
    ],
  },
  {
    id: 'claire-phone-3',
    title: 'Một câu trong ngày',
    scene: 'Đêm, bạn gọi cho Claire trước khi đi ngủ.',
    lines: [
      { who: 'them', en: 'Tell me one line from your day. Just one. Make it good.', vi: 'Kể em nghe một câu trong ngày của anh. Một thôi. Chọn câu hay ấy.' },
      { who: 'you', en: 'I missed you at lunch, and at dinner.', vi: 'Anh nhớ em lúc ăn trưa, và cả lúc ăn tối.' },
      { who: 'them', en: 'Short. True. No notes. Goodnight.', vi: 'Ngắn. Thật. Không cần sửa. Ngủ ngon.' },
    ],
  },
  {
    id: 'claire-phone-4',
    title: 'Chuyến xe cuối',
    scene: 'Chiều, bạn gọi báo tối nay sẽ lên Westbay.',
    lines: [
      { who: 'you', en: "I'm coming up tonight. Is that all right?", vi: 'Tối nay anh lên nhé. Được không em?' },
      { who: 'them', en: "More than all right. Bring the book you're reading.", vi: 'Còn hơn cả được. Mang theo cuốn anh đang đọc nhé.' },
      { who: 'them', en: "And the last nine back is ten fifteen. Not ten. Ten fifteen.", vi: 'Mà chuyến số 9 cuối về là mười giờ mười lăm. Không phải mười giờ. Mười giờ mười lăm.' },
    ],
  },
];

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
  ["Tell him I'm still his brother in law. I want us back.", 'Bảo thầy ấy là anh vẫn là anh rể. Anh muốn mình quay lại.'],
  ["Tell him the truth. It's over.", 'Cứ nói thật với thầy ấy. Hết rồi.'],
  ["Then I'll tell him. He'll be relieved. So am I.", 'Vậy em sẽ nói. Nó sẽ nhẹ cả người. Em cũng vậy.'],
  ["I will. He'll write it down somewhere, I expect.", 'Em sẽ nói. Chắc nó lại ghi vào đâu đó.'],
);
const consider3 = consider(
  3,
  'Ngày cuối. Mai là giấy tờ có hiệu lực. Claire đang lật tấm biển sang đóng cửa.',
  ["Tomorrow it's signed and done. The last page, I suppose.", 'Mai là ký xong hết. Trang cuối rồi, chắc vậy.'],
  ["Is there anything you'd change?", 'Anh có muốn sửa gì không?'],
  ["Don't let it be signed. Stay, Claire. Please.", 'Đừng để nó có hiệu lực. Ở lại đi Claire. Anh xin em.'],
  ['Let it be signed. We tried.', 'Cứ để nó có hiệu lực. Mình đã cố rồi.'],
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
    L('rc', 2, 'them', 'Best wet day in years, I said once. On the promenade.', 'Ngày mưa vui nhất trong mấy năm, em từng nói vậy. Ở phố biển.'),
    L('rc', 3, 'them', 'I never did cross that line out.', 'Em chưa bao giờ gạch câu đó đi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id('rc', 1), id('rc', 2), id('rc', 3)] },
    { kind: 'question', about: id('rc', 2), q: 'Claire đang nhắc lại chuyện gì?', options: [{ id: 'rain', vi: 'Buổi chiều mắc mưa trên phố biển' }, { id: 'library', vi: 'Buổi hẹn ở thư viện ông Finch' }, { id: 'proposal', vi: 'Trang giấy cầu hôn' }], answer: 'rain', hit: 'reconcile-q' },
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
