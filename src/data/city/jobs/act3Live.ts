// Act III, job 6: "Chuyến tàu cuối" (docs/gta-story-3.md §4.6, §6). Friday: Duncan Kemp has asked for ten minutes on
// Marcus's show, and he plays Westbay his tapes. Whoever the learner kept through Act III answers one of them on air
// (Tess, Marcus, the firm's code, line twelve, Tom); whoever was lost cannot. Asked who made the tapes, Kemp tells the
// truth: he never made a tape; they came out of Shona's room, and she is leaving tonight. Then phone two rings, as on
// the first night of Act I: Kemp books Rico's car to Central Station, "seeing a colleague off on the last train". On
// the way he offers Tess's eight hundred in an envelope if the learner drives slowly. At the station the learner finds
// Shona by Mrs Okafor's slow ticket machine and has one sentence to keep her: Vane put Crane on a train, and Kemp is
// doing the same to her. Kept, she tells Marcus everything on air, Bayline's scanners included ("Nobody's behind me.
// I'm the one who listens"), and Kemp walks off. Gone, the tapes stand.
//
// The climax is not a detail heard and an official ruling (Acts I and II): it is a person persuaded, with Kemp in the
// car and on the platform. The stakes are the firm's own: the gatehouse lease ("Rico and partner") and Tess's café
// money, which the learner promised back in Act I (`job-tess:promised-tess`). Coastline's sale is settled in the news.
//
// The three endings are lines with conditions: Shona kept, and how many of Act III's five were kept (Cond `count` over
// ACT3_KEPT). A loss is for good: each of the five is its flag AND never its wrong choice's consequence in any run
// (town-jobs keeps the union of every run's flags and hits, so a replay that chooses right cannot take back the hit).
// The ending is kept as a flag (`end-best` / `end-middle` / `end-worst`: core/town/pirate.ts reads it), and so are the
// envelope (`took-envelope`: Tess refuses the money for good) and Shona's word (`shona-told`).
// Uses only steps the engine has: goto, scene, notebook via phone, pickup, ride with a talk, intent, phone, radio, flag.

import type { NoteEntry } from '../../../core/town/job';
import type { Cond, JobDoc, Said } from '../../../core/town/jobDoc';
import { JOB_FAME } from '../../../core/town/fame';

const id = (key: string) => `job-live-${key}`;

/** Kept, and never lost in any run: the flag of the right choice, and not the consequence of the wrong one. */
const keptFor = (job: string, kept: Cond, lost: string): Cond => ({ all: [kept, { not: { past: `${job}:hit:${lost}` } }] });
const KEPT_TESS = keptFor('job-forged', { past: 'job-forged:kept-tess' }, 'fooled');
const KEPT_MARCUS = keptFor('job-twomarcus', { past: 'job-twomarcus:kept-marcus' }, 'silent');
const KEPT_CODE = keptFor('job-samcall', { any: [{ past: 'job-samcall:code-safe' }, { past: 'job-samcall:asked-dog' }] }, 'gave');
const KEPT_PLAN = keptFor('job-splice', { past: 'job-splice:knows-plan' }, 'cut');
const KEPT_TOM = keptFor('job-tomcall', { past: 'job-tomcall:kept-tom' }, 'letter');

/** What the learner kept through Act III (gta-story-3 §6): one condition per person or thing, a loss for good. */
export const ACT3_KEPT: readonly Cond[] = [KEPT_TESS, KEPT_MARCUS, KEPT_CODE, KEPT_PLAN, KEPT_TOM];

/** Shona kept at the station (this run). */
const SHONA: Cond = { not: { hit: 'train' } };
const MANY: Cond = { count: ACT3_KEPT, min: 3 };
const BEST: Cond = { all: [SHONA, MANY] };
const MIDDLE_TOLD: Cond = { all: [SHONA, { not: MANY }] };
const MIDDLE_GONE: Cond = { all: [{ not: SHONA }, MANY] };
const MIDDLE: Cond = { any: [MIDDLE_TOLD, MIDDLE_GONE] };
const WORST: Cond = { all: [{ not: SHONA }, { not: MANY }] };
// the crew's trust (§7 item 4): Kit says so when Act II's warehouse was clean
const TRUSTED: Cond = { grade: 'job-warehouse', min: 'clean' };
// the player's own stake (gta-story.md §3): Tess's café money, promised back in Act I
const PROMISED: Cond = { past: 'job-tess:promised-tess' };
const TOOK: Cond = { any: [{ flag: 'took-envelope' }, { past: 'job-live:took-envelope' }] };
const PAID: Cond = { all: [PROMISED, KEPT_TESS, { not: WORST }, { not: TOOK }] };
// the learner's partner, not in the studio tonight, remembered at the end of the show (docs/westbay-web.md §6)
const PARTNERS_END = [
  { line: id('e06'), if: { partner: 'jonah' } },
  { line: id('e07'), if: { partner: 'amira' } },
  { line: id('e08'), if: { partner: 'priya' } },
] satisfies Said[];

const LINES = [
  // ── beat 1: the studio, Friday ──
  { id: id('a01'), who: 'marcus', text: "Friday. Duncan Kemp asked for ten minutes on my show. He's bringing tapes.", vi: 'Thứ Sáu. Duncan Kemp xin mười phút trên chương trình của tôi. Hắn mang băng tới.' },
  { id: id('a02'), who: 'kit', text: "Line twelve has a red light on it. If it rings, it's his actor.", vi: 'Đường dây mười hai có đèn đỏ. Nếu nó reo, là tay diễn viên của hắn.' },
  { id: id('a03'), who: 'kit', text: "Every line's open tonight. We'll have to listen to all of them.", vi: 'Tối nay đường nào cũng mở. Mình sẽ phải nghe hết.' },
  { id: id('a04'), who: 'tess', text: 'If the Trust believes his tapes, the gatehouse goes. And my eight hundred with it.', vi: 'Nếu Ban quản lý cảng tin băng của hắn thì mất trạm gác. Mất luôn tám trăm của tôi.' },
  { id: id('a05'), who: 'rico', text: "If the Trust believes his tapes, we lose the gatehouse. And Tess's cafe money.", vi: 'Nếu Ban quản lý cảng tin băng của hắn, mình mất trạm gác. Mất cả tiền mở quán của Tess.' },
  { id: id('a06'), who: 'marcus', text: "Sit by me tonight. Whatever he plays, I won't be on my own.", vi: 'Tối nay ngồi cạnh anh nhé. Hắn phát gì thì anh cũng không một mình.' },
  { id: id('a07'), who: 'kit', text: 'Stay by the desk with me. If he cuts in, I cut him off.', vi: 'Đứng cạnh bàn với anh. Hắn chen vào là anh cắt tiếng hắn.' },
  { id: id('a08'), who: 'rico', text: 'Stay close tonight. If Kemp looks at you, he looks at me.', vi: 'Tối nay đứng gần anh. Kemp nhìn em là nhìn anh.' },
  { id: id('a09'), who: 'rico', text: 'Kemp is about to meet my wife. Stay by phone two, love.', vi: 'Kemp sắp gặp vợ anh rồi. Em đứng cạnh điện thoại số hai nhé.' },
  { id: id('a10'), who: 'tess', text: "I'm here for you, not for Kemp's ten minutes.", vi: 'Em tới vì anh, không phải vì mười phút của Kemp.' },
  { id: id('a11'), who: 'tess', text: 'Husband, eyes on me. Not on Kemp.', vi: 'Ông xã, nhìn em đây. Đừng nhìn Kemp.' },
  // ── beat 2: Kemp on air ──
  { id: id('k01'), who: 'kemp', text: 'Good evening, Westbay. Two tapes. You can decide for yourselves what you hear.', vi: 'Chào buổi tối, Westbay. Hai cuộn băng. Các bạn tự quyết mình nghe thấy gì.' },
  { id: id('k02'), who: 'rico', as: 'lyle', text: "It's Rico. The listeners' money bought my new taxi. Sorry, partner.", vi: 'Rico đây. Tiền thính giả góp đã mua chiếc taxi mới của tôi. Xin lỗi, cộng sự.' },
  { id: id('k03'), who: 'marcus', as: 'splice', text: "This is Bay FM, and tonight's show is brought to you by Bayline.", vi: 'Đây là Bay FM, và chương trình tối nay do Bayline tài trợ.' },
  { id: id('k04'), who: 'kemp', text: 'Your Rico. Your Marcus. And their friends have had a busy month too.', vi: 'Rico của các bạn. Marcus của các bạn. Và bạn bè họ cũng bận rộn cả tháng nay.' },
  // who answers, by what Act III kept
  { id: id('r1'), who: 'tess', text: "That's not Rico. Rico says half nine, and he says everything twice.", vi: 'Đó không phải Rico. Rico nói "half nine", và nói gì cũng nói hai lần.' },
  { id: id('r1x'), who: 'kit', text: "Tess would know his voice. She hasn't spoken to us since that message.", vi: 'Tess sẽ nhận ra giọng anh ấy. Mà từ sau tin nhắn đó cô ấy chẳng nói gì với bọn mình.' },
  { id: id('r2'), who: 'marcus', text: "That's me, ten years ago. Bayline paid for the show then. Not now.", vi: 'Đó là tôi, mười năm trước. Hồi đó Bayline tài trợ chương trình. Giờ thì không.' },
  { id: id('r2x'), who: 'marcus', text: "That's my voice. I never played the old tape beside it. I should have.", vi: 'Đó là giọng tôi. Tôi chưa từng phát cuộn băng cũ bên cạnh nó. Lẽ ra tôi phải phát.' },
  { id: id('r3'), who: 'rico', text: 'And Sam never rang us for our code. Sam hates phones.', vi: 'Còn Sam chưa bao giờ gọi xin mã của bọn tôi. Sam ghét điện thoại.' },
  { id: id('r3x'), who: 'rico', text: "And somebody got our code in Sam's voice. We're still changing channels.", vi: 'Còn có kẻ lấy được mã của bọn tôi bằng giọng Sam. Bọn tôi vẫn đang đổi kênh.' },
  { id: id('r4'), who: 'kit', text: "Line twelve's red, Mr Kemp. Your actor's ringing it right now.", vi: 'Đường mười hai đỏ rồi, ông Kemp. Tay diễn viên của ông đang gọi vào đó.' },
  { id: id('r4x'), who: 'kit', text: "Line twelve keeps ringing. I don't know who it is, and I'm not answering.", vi: 'Đường mười hai cứ reo. Tôi không biết ai, và tôi không nghe.' },
  { id: id('r5'), who: 'marcus', text: 'And Tom rang this show himself last week. In his own voice.', vi: 'Còn Tom tự gọi lên chương trình này tuần trước. Bằng chính giọng mình.' },
  { id: id('r5x'), who: 'marcus', text: "Tom won't ring us now. After that letter, who could blame him?", vi: 'Giờ Tom sẽ không gọi cho mình nữa. Sau lá thư đó, trách sao được.' },
  // the question
  { id: id('k05'), who: 'marcus', text: 'So who made these tapes, Duncan?', vi: 'Vậy ai làm mấy cuộn băng này, Duncan?' },
  { id: id('k06'), who: 'kemp', text: "I've never made a tape in my life, Marcus. That's quite true.", vi: 'Cả đời tôi chưa làm cuộn băng nào, Marcus. Thật đấy.' },
  { id: id('k07'), who: 'kemp', text: "They came out of my assistant's room. Shona's. In her own hand.", vi: 'Chúng ra từ phòng của trợ lý tôi. Phòng Shona. Chữ của chính cô ấy.' },
  { id: id('k08'), who: 'kemp', text: "And she's leaving Westbay tonight, I'm told. Goodnight, everyone.", vi: 'Mà nghe nói tối nay cô ấy rời Westbay. Chúc mọi người ngủ ngon.' },
  { id: id('k09'), who: 'marcus', text: "He's putting it all on Shona. Like Vane put it all on Crane.", vi: 'Hắn đổ hết lên đầu Shona. Như bà Vane đổ hết lên đầu Crane.' },
  { id: id('k10'), who: 'rico', text: "If she's on a train, nobody can say otherwise. Partner, the car. Go.", vi: 'Cô ấy mà lên tàu thì chẳng ai nói ngược lại được. Cộng sự, lấy xe. Đi đi.' },
  // ── beat 3: phone two, as on the first night ──
  { id: id('b01'), who: 'kemp', text: "Rico's firm? Kemp. I'd like Rico's car, if it's free. Like the first night.", vi: 'Hãng của Rico phải không? Kemp đây. Tôi muốn thuê xe Rico, nếu rảnh. Như tối đầu tiên.' },
  { id: id('b02'), who: 'kemp', text: 'Pick me up at the back of the studio. The back, not the stage.', vi: 'Đón tôi ở cửa sau phòng thu. Cửa sau, không phải sân khấu.' },
  { id: id('b03'), who: 'kemp', text: "Central Station, please. I'm seeing a colleague off on the last train.", vi: 'Ra Ga trung tâm. Tôi tiễn một đồng nghiệp đi chuyến tàu cuối.' },
  { id: id('b02r'), who: 'kemp', text: "The back of the studio. Behind Kit's window.", vi: 'Cửa sau phòng thu. Phía sau cửa sổ chỗ Kit.' },
  { id: id('b03r'), who: 'kemp', text: 'Central Station. The trains, not the ferry.', vi: 'Ga trung tâm. Chỗ tàu hỏa, không phải bến phà.' },
  { id: id('b04'), who: 'kemp', text: "You never could hear me the first time. Rico's firm all over.", vi: 'Bạn chưa bao giờ nghe tôi ngay lần đầu. Đúng kiểu hãng của Rico.' },
  // the pickup
  { id: id('p01'), who: 'player', text: "Car for Mr Kemp? Rico's firm.", vi: 'Xe cho ông Kemp phải không? Hãng của Rico.' },
  { id: id('p02'), who: 'claire', text: "Not me, love. I'm off home to count pledges.", vi: 'Không phải tôi đâu. Tôi về nhà đếm tiền góp đây.' },
  { id: id('p03'), who: 'kit', text: "Me? I've got a show to run. He's right there.", vi: 'Tôi á? Tôi còn phải lo chương trình. Hắn đứng ngay đó kìa.' },
  { id: id('p04'), who: 'kemp', text: 'Rico\'s car again. It still smells of coffee. I find that comforting.', vi: 'Lại xe của Rico. Vẫn thơm mùi cà phê. Tôi thấy dễ chịu.' },
  { id: id('p05'), who: 'kemp', text: 'I said the back of the studio. I can see your lights from here.', vi: 'Tôi bảo cửa sau phòng thu mà. Tôi thấy đèn xe bạn từ đây.' },
  // Jun, already at the station
  { id: id('j01'), who: 'jun', text: "Jun at the station. Shona's here, in a green coat, with one small case.", vi: 'Jun ở ga đây. Shona ở đây, mặc áo khoác xanh lá, xách một cái va li nhỏ.' },
  { id: id('j01r'), who: 'jun', text: 'Green. A green coat. Like a bottle.', vi: 'Xanh lá. Áo khoác xanh lá. Như cái chai.' },
  { id: id('j02'), who: 'jun', text: "She's by the ticket window. Not the taxi rank, the window.", vi: 'Cô ấy đứng cạnh quầy vé. Không phải bến taxi, quầy vé.' },
  { id: id('j03'), who: 'jun', text: "Mrs Okafor's seen her. She says her machine is feeling slow tonight.", vi: 'Bà Okafor thấy cô ấy rồi. Bà bảo tối nay cái máy của bà chạy chậm.' },
  { id: id('j02r'), who: 'jun', text: "The ticket window. Mrs Okafor's window.", vi: 'Quầy vé. Quầy của bà Okafor.' },
  { id: id('j04'), who: 'jun', text: "I'm whispering, sorry. The station's full of ears tonight.", vi: 'Xin lỗi, tôi đang nói thầm. Tối nay ga đầy tai.' },
  // ── beat 4: the car, Kemp in the back ──
  { id: id('d00a'), who: 'kemp', text: 'You asked my terms once, at the dumpling stall. These are better.', vi: 'Có lần ở sạp há cảo bạn hỏi điều kiện của tôi. Lần này điều kiện tốt hơn.' },
  { id: id('d00b'), who: 'kemp', text: 'You told me to stay away from Bay FM. I did, in my way.', vi: 'Bạn từng bảo tôi tránh xa Bay FM. Tôi tránh rồi đấy, theo cách của tôi.' },
  { id: id('d01'), who: 'kemp', text: "You know why I'm going, I expect. Shona knows a great deal.", vi: 'Chắc bạn biết vì sao tôi đi. Shona biết nhiều chuyện lắm.' },
  { id: id('d02'), who: 'kemp', text: "And Tess is eight hundred short, I hear. You promised her, didn't you?", vi: 'Mà nghe nói Tess đang thiếu tám trăm. Bạn hứa với cô ấy rồi, đúng không?' },
  { id: id('d02b'), who: 'kemp', text: 'And Tess put her cafe money into your gatehouse, I hear. Eight hundred.', vi: 'Mà nghe nói Tess bỏ tiền mở quán vào trạm gác của các bạn. Tám trăm.' },
  { id: id('d03'), who: 'kemp', text: "Here. Eight hundred, in an envelope. Drive slowly, and it's hers.", vi: 'Đây. Tám trăm, trong phong bì. Chạy chậm thôi, và nó là của cô ấy.' },
  { id: id('d04a'), who: 'player', text: "Keep it, Mr Kemp. I'm taking the quick way.", vi: 'Ông cứ giữ lấy, ông Kemp. Tôi đi đường nhanh.' },
  { id: id('d05a'), who: 'kemp', text: 'Pity. Tess would have liked a cafe.', vi: 'Tiếc thật. Tess hẳn sẽ thích có một cái quán.' },
  { id: id('d04b'), who: 'player', text: "Fine. I'll take the long way round.", vi: 'Được. Tôi đi đường vòng.' },
  { id: id('d05b'), who: 'kemp', text: 'Sensible. Everybody has a price. Yours was a lemon cake.', vi: 'Biết điều. Ai cũng có giá. Giá của bạn là một cái bánh chanh.' },
  { id: id('d04c'), who: 'player', text: 'Why does Shona have to be on that train, Mr Kemp?', vi: 'Sao Shona phải lên chuyến tàu đó, ông Kemp?' },
  { id: id('d05c'), who: 'kemp', text: "Because she typed every word. Vane put Crane on a train. I'm more polite.", vi: 'Vì cô ấy gõ từng chữ. Bà Vane tống Crane lên tàu. Tôi thì lịch sự hơn.' },
  { id: id('d06x'), who: 'kemp', text: "This isn't the station. I'll walk from here. Do keep up.", vi: 'Đây đâu phải nhà ga. Tôi đi bộ từ đây. Theo kịp nhé.' },
  { id: id('d06'), who: 'kemp', text: 'The station. Thank you. Keep the change, and the coffee smell.', vi: 'Tới ga rồi. Cảm ơn. Giữ tiền thừa, cả mùi cà phê nữa.' },
  { id: id('d07'), who: 'okafor', text: "You took your time, dear. Lucky my machine's very slow tonight.", vi: 'Cháu tới chậm đấy. May mà tối nay máy của bà chạy rất chậm.' },
  // ── beat 5: the station ──
  { id: id('w01'), who: 'jun', text: "Wrong end of the station. She's at Mrs Okafor's ticket window.", vi: 'Nhầm đầu ga rồi. Cô ấy ở quầy vé của bà Okafor.' },
  { id: id('s00'), who: 'player', text: 'Shona? A word, before your train?', vi: 'Shona? Nói với cô một câu trước khi tàu chạy được không?' },
  { id: id('n01'), who: 'hana', text: "Not me, sorry. I'm only buying a ticket home.", vi: 'Không phải tôi, xin lỗi. Tôi chỉ mua vé về nhà.' },
  { id: id('n02'), who: 'dev', text: "Nah, I'm waiting for my mum's train.", vi: 'Không, tôi đợi tàu của mẹ tôi.' },
  { id: id('n03'), who: 'kemp', text: "Not me, I'm afraid. I'm only seeing her off.", vi: 'E là không phải tôi. Tôi chỉ tiễn cô ấy thôi.' },
  { id: id('g00'), who: 'shona', text: "It's green, this coat. You walked straight past me.", vi: 'Áo này màu xanh lá mà. Bạn đi ngang qua tôi luôn.' },
  { id: id('g01'), who: 'shona', text: 'You. Did Duncan send you to carry my case?', vi: 'Bạn à. Duncan sai bạn tới xách va li cho tôi à?' },
  { id: id('o01'), who: 'okafor', text: "One way to the city, dear. The machine's ever so slow tonight.", vi: 'Một chiều lên thành phố hả cháu. Tối nay cái máy chậm ơi là chậm.' },
  { id: id('s01'), who: 'shona', text: "Say it quickly. My train's in ten minutes.", vi: 'Nói nhanh đi. Mười phút nữa tàu chạy.' },
  { id: id('s02a'), who: 'player', text: "Vane put Crane on a train, one way. He's doing the same to you.", vi: 'Bà Vane tống Crane lên tàu, vé một chiều. Hắn đang làm y như vậy với cô.' },
  { id: id('s03a'), who: 'shona', text: 'One way. He bought the ticket himself. He even paid.', vi: 'Một chiều. Chính hắn mua vé. Hắn còn trả tiền nữa.' },
  { id: id('s02b'), who: 'player', text: 'You made those tapes. You should answer for them.', vi: 'Cô làm mấy cuộn băng đó. Cô phải chịu trách nhiệm.' },
  { id: id('s03b'), who: 'shona', text: "Then I'll answer from somewhere a long way from here.", vi: 'Vậy tôi sẽ chịu trách nhiệm từ một nơi thật xa đây.' },
  { id: id('s02c'), who: 'player', text: 'What do you want, Shona? Not what he wants. You.', vi: 'Cô muốn gì, Shona? Không phải hắn muốn gì. Cô kìa.' },
  { id: id('s03c'), who: 'shona', text: "To stop typing other people's words. That's all I ever wanted.", vi: 'Thôi gõ lời của người khác. Tôi chỉ muốn có vậy.' },
  // kept: Shona on air
  { id: id('t01'), who: 'shona', text: "Marcus, it's Shona. Put me on air, before I change my mind.", vi: 'Marcus, Shona đây. Cho tôi lên sóng đi, trước khi tôi đổi ý.' },
  { id: id('t02'), who: 'shona', text: 'I wrote the scripts. Duncan paid the actor. The receipts are in my case.', vi: 'Tôi viết kịch bản. Duncan trả tiền tay diễn viên. Hóa đơn nằm trong va li tôi.' },
  { id: id('t03'), who: 'shona', text: "And Bayline's scanners log every radio in Westbay. He sells what they hear.", vi: 'Còn máy quét của Bayline ghi lại mọi bộ đàm ở Westbay. Hắn bán những gì chúng nghe được.' },
  { id: id('t04'), who: 'shona', text: "Vane bought Rico's map from him. It's all in the night log.", vi: 'Bà Vane mua tấm bản đồ của Rico từ hắn. Có hết trong sổ ghi đêm.' },
  { id: id('t05'), who: 'kemp', text: "Nobody's behind me, if you were wondering. I'm the one who listens.", vi: 'Chẳng ai đứng sau tôi đâu, nếu bạn đang thắc mắc. Tôi là người ngồi nghe.' },
  { id: id('t06'), who: 'kemp', text: 'No car, thank you. I like a walk. Goodnight.', vi: 'Không cần xe, cảm ơn. Tôi thích đi bộ. Chúc ngủ ngon.' },
  // lost: the last train
  { id: id('u01'), who: 'shona', text: "Tell Marcus I'm sorry. I'm too tired to be brave.", vi: 'Nhắn Marcus là tôi xin lỗi. Tôi mệt quá, không can đảm nổi.' },
  { id: id('u02'), who: 'okafor', text: "She's gone, dear. One way. I printed it as slowly as I could.", vi: 'Cô ấy đi rồi cháu. Một chiều. Bà đã in vé chậm hết mức có thể.' },
  { id: id('u03'), who: 'kemp', text: 'Lovely night for a train. Goodnight.', vi: 'Đêm đẹp trời để đi tàu. Chúc ngủ ngon.' },
  // ── the outcome, on Bay FM ──
  { id: id('v01'), who: 'marcus', text: "Westbay, Bayline's scanners are off the air. The Harbour Trust switched them off tonight.", vi: 'Westbay ơi, máy quét của Bayline đã tắt. Ban quản lý cảng vừa cho tắt tối nay.' },
  { id: id('v02'), who: 'delaney', text: 'The Trust has asked me back. The gatehouse stays with Rico and partner.', vi: 'Ban quản lý cảng đã mời tôi trở lại. Trạm gác vẫn thuộc về Rico và cộng sự.' },
  { id: id('v03'), who: 'marcus', text: 'Shona told the truth tonight. Half of Westbay still believes the tapes.', vi: 'Tối nay Shona đã nói thật. Một nửa Westbay vẫn tin mấy cuộn băng.' },
  { id: id('v04'), who: 'marcus', text: "Westbay heard those tapes for what they are. But Shona's gone, and Kemp's still listening.", vi: 'Westbay đã nghe ra mấy cuộn băng đó là gì. Nhưng Shona đi rồi, và Kemp vẫn đang nghe.' },
  { id: id('v05'), who: 'kit', text: "The Trust says the gatehouse stays, for now. They'll look again in the spring.", vi: 'Ban quản lý cảng nói trạm gác được giữ, tạm thời. Mùa xuân họ xét lại.' },
  { id: id('v06'), who: 'kit', text: 'The Trust has suspended the gatehouse lease. Rico and partner have a week.', vi: 'Ban quản lý cảng đình chỉ hợp đồng thuê trạm gác. Rico và cộng sự có một tuần để dọn.' },
  { id: id('v07'), who: 'rico', text: "They're painting over our door tomorrow. It was nice while it lasted.", vi: 'Mai họ sơn đè lên cửa nhà mình. Được bao lâu hay bấy lâu.' },
  // ── the end ──
  { id: id('m01'), who: 'rico', text: 'Eight hundred, Tess. The first month of fares. Every cent, like we promised.', vi: 'Tám trăm đây, Tess. Tiền cuốc xe tháng đầu. Đủ từng xu, như đã hứa.' },
  { id: id('m02'), who: 'tess', text: "I'm framing the envelope. Then I'm buying lemons.", vi: 'Tôi sẽ đóng khung cái phong bì. Rồi đi mua chanh.' },
  { id: id('m03'), who: 'tess', text: "Is this Kemp's envelope? Give it back to him. Not my cafe, not like that.", vi: 'Đây là phong bì của Kemp à? Trả lại cho hắn. Quán của tôi không mở bằng cách đó.' },
  { id: id('e01'), who: 'rico', text: 'A firm of two, a radio, and a city that listens. Not bad, partner.', vi: 'Một hãng hai người, một cái đài, và một thành phố biết nghe. Không tệ, cộng sự.' },
  { id: id('e02'), who: 'marcus', text: "Goodnight, Westbay. Listen to the words. That's all we ask.", vi: 'Chúc ngủ ngon, Westbay. Nghe chữ. Chúng tôi chỉ xin vậy.' },
  { id: id('e03'), who: 'rico', text: 'Not pretty, but we got there. Westbay heard it.', vi: 'Không đẹp, nhưng xong. Westbay nghe ra rồi.' },
  { id: id('e04'), who: 'rico', text: "Half the city believed those tapes. Next time, partner, we're quicker.", vi: 'Nửa thành phố tin mấy cuộn băng đó. Lần sau, cộng sự, mình nhanh hơn.' },
  { id: id('e05'), who: 'kit', text: 'You found the reel in fifteen. I trusted your ears again tonight.', vi: 'Bạn tìm ra cuộn băng ở kho mười lăm. Tối nay tôi lại tin tai bạn.' },
  { id: id('e06'), who: 'marcus', text: 'Jonah plays us out tonight. Half a song, for the one he loves.', vi: 'Tối nay Jonah chơi nhạc kết chương trình. Nửa bài hát, cho người anh ấy yêu.' },
  { id: id('e07'), who: 'marcus', text: "Amira's spice stall shut early tonight. She's listening at Nora's.", vi: 'Tối nay sạp gia vị của Amira đóng sớm. Cô ấy đang nghe đài ở nhà Nora.' },
  { id: id('e08'), who: 'marcus', text: 'Goodnight to Meridian too. Priya says all three of her phones are off.', vi: 'Chúc ngủ ngon cả Meridian nữa. Priya bảo cả ba cái điện thoại của cô ấy đều tắt rồi.' },
  { id: id('n1'), who: 'marcus', text: "A word to Westbay. A voice can be borrowed. A habit can't.", vi: 'Một lời với Westbay. Giọng thì mượn được. Thói quen thì không.' },
  { id: id('n3'), who: 'kit', text: 'Coastline has sold Bay FM to its listeners. Signed this morning, in pen.', vi: 'Coastline đã bán Bay FM cho thính giả. Ký sáng nay, bằng bút mực.' },
];

const KEMP_CALL: NoteEntry[] = [
  {
    key: 'kpick',
    label: 'Đón Kemp ở đâu',
    line: id('b02'),
    answer: 'back',
    options: [
      { value: 'back', label: 'Cửa sau phòng thu Bay FM' },
      { value: 'stage', label: 'Sân khấu Bay FM ngoài bến' },
      { value: 'mei', label: 'Sạp há cảo của bà Mei' },
    ],
  },
];

KEMP_CALL.push({
  key: 'kdest',
  label: 'Kemp đi đâu',
  line: id('b03'),
  answer: 'station',
  options: [
    { value: 'station', label: 'Ga trung tâm' },
    { value: 'ferry', label: 'Bến phà' },
    { value: 'market', label: 'Chợ đêm' },
  ],
});

const JUN_CALL: NoteEntry[] = [
  {
    key: 'coat',
    label: 'Shona mặc áo màu gì',
    line: id('j01'),
    answer: 'green',
    options: [
      { value: 'green', label: 'Xanh lá' },
      { value: 'grey', label: 'Xám' },
      { value: 'blue', label: 'Xanh dương' },
    ],
  },
  {
    key: 'where',
    label: 'Shona đứng ở đâu trong ga',
    line: id('j02'),
    answer: 'window',
    options: [
      { value: 'window', label: 'Cạnh quầy vé (quầy bà Okafor)' },
      { value: 'rank', label: 'Ở bến taxi' },
      { value: 'cart', label: 'Ở xe cà phê' },
    ],
  },
];

export const JOB_LIVE: JobDoc = {
  id: 'job-live',
  title: 'Chuyến tàu cuối',
  blurb: 'Kemp lên sóng với mấy cuộn băng, rồi đặt xe của Rico ra ga để tiễn Shona đi chuyến tàu cuối. Bạn chỉ có một câu để giữ cô lại.',
  level: 3,
  order: 28,
  opens: ['ct-rico-1'],
  after: 'job-forged',
  afterAll: ['job-twomarcus', 'job-samcall', 'job-splice', 'job-tomcall'],
  // the finale asks for a name in the city first (core/town/fame.ts JOB_FAME, gta-plan §5 "Mở khóa"): a guess
  needs: { fame: JOB_FAME['job-live'] },
  from: 'marcus',
  lines: LINES,
  facts: [
    { id: 'kpick', label: 'Đón Kemp ở đâu', line: id('b02'), consequence: 'kpick' },
    { id: 'kdest', label: 'Kemp đi đâu', line: id('b03'), consequence: 'kdest' },
    { id: 'coat', label: 'Shona mặc áo màu gì', line: id('j01'), consequence: 'coat' },
    { id: 'where', label: 'Shona đứng ở đâu trong ga', line: id('j02'), consequence: 'where' },
    { id: 'envelope', label: 'Phong bì của Kemp', line: id('d03'), consequence: 'envelope', byAction: true },
    { id: 'shona', label: 'Một câu giữ Shona lại', line: id('s01'), consequence: 'train', byAction: true },
  ],
  consequences: {
    kpick: { name: 'Ghi sai chỗ đón Kemp: chờ nhầm chỗ', rejoin: 'Kemp gọi chỉ lại: cửa sau phòng thu.' },
    kdest: { name: 'Ghi sai nơi Kemp tới: chở nhầm chỗ, hắn đi bộ trước', rejoin: 'Bạn đi bộ theo hắn tới ga.' },
    coat: { name: 'Ghi sai màu áo của Shona: đi ngang qua cô', rejoin: 'Shona tự lên tiếng.' },
    where: { name: 'Ghi sai chỗ Shona đứng: tìm nhầm đầu ga', rejoin: 'Jun gọi: quầy vé của bà Okafor.' },
    asked: { name: 'Hỏi nhầm người', rejoin: 'Người đó chỉ đúng người cần tìm.' },
    envelope: { name: 'Nhận phong bì của Kemp và đi đường vòng', rejoin: 'Cái máy in vé "chậm" của bà Okafor giữ Shona lại.' },
    train: { name: 'Không giữ được Shona: cô lên chuyến tàu cuối', rejoin: 'Kemp đi bộ về; những gì Hồi III giữ được vẫn còn.' },
  },
  steps: [
    // beat 1: the studio
    { kind: 'goto', place: 'kit', label: 'Tới phòng thu Bay FM' },
    {
      kind: 'scene',
      at: 'kit',
      who: ['marcus', 'kit', 'rico'],
      lines: [
        id('a01'),
        { line: id('a02'), if: KEPT_PLAN },
        { line: id('a03'), if: { not: KEPT_PLAN } },
        { line: id('a05'), if: { not: { all: [PROMISED, KEPT_TESS] } } },
        // whoever the learner courts or married, here tonight (docs/westbay-web.md §6)
        { line: id('a06'), if: { partner: 'marcus' } },
        { line: id('a07'), if: { partner: 'kit' } },
        { line: id('a08'), if: { all: [{ partner: 'rico' }, { not: { partner: 'rico', married: true } }] } },
        { line: id('a09'), if: { partner: 'rico', married: true } },
      ],
    },
    { kind: 'scene', at: 'kit', who: ['tess'], lines: [id('a04')], if: { all: [PROMISED, KEPT_TESS] } },
    { kind: 'scene', at: 'kit', who: ['tess'], lines: [{ line: id('a10'), if: { not: { partner: 'tess', married: true } } }, { line: id('a11'), if: { partner: 'tess', married: true } }], if: { partner: 'tess' } },
    // beat 2: Kemp on air, and whoever Act III kept answers him
    { kind: 'scene', at: 'kit', who: ['marcus', 'kemp', 'kit', 'rico'], lines: ['k01', 'k02', 'k03', 'k04'].map(id) },
    { kind: 'scene', at: 'kit', who: ['tess'], lines: [id('r1')], if: KEPT_TESS },
    {
      kind: 'scene',
      at: 'kit',
      who: ['marcus', 'kemp', 'kit', 'rico'],
      lines: [
        { line: id('r1x'), if: { not: KEPT_TESS } },
        { line: id('r2'), if: KEPT_MARCUS },
        { line: id('r2x'), if: { not: KEPT_MARCUS } },
        { line: id('r3'), if: KEPT_CODE },
        { line: id('r3x'), if: { not: KEPT_CODE } },
        { line: id('r4'), if: KEPT_PLAN },
        { line: id('r4x'), if: { not: KEPT_PLAN } },
        { line: id('r5'), if: KEPT_TOM },
        { line: id('r5x'), if: { not: KEPT_TOM } },
        ...['k05', 'k06', 'k07', 'k08', 'k09', 'k10'].map(id),
      ],
    },
    // beat 3: to the car; phone two rings, Kemp books it, as on the first night (job-m2)
    { kind: 'goto', place: 'gus', label: 'Ra lấy xe của Rico ở trạm gác' },
    { kind: 'notebook', via: 'phone', call: ['b01', 'b02', 'b03'].map(id), entries: KEMP_CALL, repeat: { kpick: [id('b02r')], kdest: [id('b03r')] }, patience: { after: 2, line: id('b04') } },
    {
      kind: 'pickup',
      entry: 'kpick',
      places: { back: 'kit', stage: 'marcus', mei: 'mei' },
      place: 'kit',
      wrongPlace: { lines: [id('p05')], consequence: 'kpick' },
      crowd: ['claire', 'kit'],
      passenger: 'kemp',
      ask: [id('p01')],
      notMe: { claire: [id('p02')], kit: [id('p03')] },
      wrongPerson: 'asked',
      greet: [id('p04')],
    },
    { kind: 'notebook', via: 'phone', call: ['j01', 'j02', 'j03'].map(id), entries: JUN_CALL, repeat: { coat: [id('j01r')], where: [id('j02r')] }, patience: { after: 2, line: id('j04') } },
    // beat 4: the drive to the station's taxi rank, Kemp in the back with an envelope
    {
      kind: 'ride',
      entry: 'kdest',
      places: { station: 'rico', ferry: 'odile', market: 'mei' },
      place: 'rico',
      wrongStop: 'kdest',
      talk: [
        { line: id('d00a'), if: { past: 'job-sale:asked-terms' } },
        { line: id('d00b'), if: { all: [{ past: 'job-sale:told-kemp' }, { not: { past: 'job-sale:asked-terms' } }] } },
        id('d01'),
        { line: id('d02'), if: PROMISED },
        { line: id('d02b'), if: { not: PROMISED } },
        id('d03'),
        {
          intent: {
            who: 'kemp',
            ask: [],
            options: [
              { label: 'Từ chối, chạy đường nhanh', say: id('d04a'), reply: [id('d05a')] },
              { label: 'Nhận phong bì, đi đường vòng', say: id('d04b'), reply: [id('d05b')], flag: 'took-envelope' },
              { label: 'Hỏi thẳng vì sao Shona phải đi', say: id('d04c'), reply: [id('d05c')] },
            ],
            check: { right: [0, 2], consequence: 'envelope', fact: 'envelope' },
          },
        },
      ],
      arrive: { right: [id('d06'), { line: id('d07'), if: { hit: 'envelope' } }], ferry: [id('d06x')], market: [id('d06x')] },
    },
    // beat 5: Shona, found where Jun said; Mrs Okafor's slow machine (cs-bigdeal: it held Crane too)
    {
      kind: 'pickup',
      entry: 'where',
      places: { window: 'okafor', rank: 'rico', cart: 'tess' },
      place: 'okafor',
      wrongPlace: { lines: [id('w01')], consequence: 'where' },
      crowd: ['hana', 'dev', 'kemp'],
      passenger: 'shona',
      ask: [id('s00')],
      notMe: { hana: [id('n01')], dev: [id('n02')], kemp: [id('n03')] },
      wrongPerson: 'asked',
      greet: [{ line: id('g00'), if: { note: 'coat', is: 'wrong' } }, id('g01')],
      board: false,
    },
    { kind: 'scene', at: 'okafor', who: ['okafor', 'shona', 'kemp'], lines: [id('o01')] },
    {
      kind: 'intent',
      who: 'shona',
      ask: [id('s01')],
      options: [
        { label: 'Bà Vane tống Crane lên tàu, giờ hắn làm vậy với cô', say: id('s02a'), reply: [id('s03a')], flag: 'shona-told' },
        { label: 'Cô làm băng giả thì cô phải chịu', say: id('s02b'), reply: [id('s03b')] },
        { label: 'Hỏi cô ấy thật sự muốn gì', say: id('s02c'), reply: [id('s03c')], flag: 'shona-told' },
      ],
      check: { right: [0, 2], consequence: 'train', fact: 'shona' },
    },
    { kind: 'phone', lines: ['t01', 't02', 't03', 't04'].map(id), if: SHONA },
    { kind: 'scene', at: 'okafor', who: ['kemp'], lines: [id('t05'), id('t06')], if: SHONA },
    { kind: 'scene', at: 'okafor', who: ['shona', 'okafor', 'kemp'], lines: ['u01', 'u02', 'u03'].map(id), if: { not: SHONA } },
    // the outcome, on Bay FM: the gatehouse, Bayline's scanners, Mrs Delaney
    {
      kind: 'radio',
      lines: [
        { line: id('v01'), if: BEST },
        { line: id('v02'), if: BEST },
        { line: id('v03'), if: MIDDLE_TOLD },
        { line: id('v04'), if: MIDDLE_GONE },
        { line: id('v05'), if: MIDDLE },
        { line: id('v06'), if: WORST },
        { line: id('v07'), if: WORST },
      ],
    },
    // the ending kept for later (gta-story-3 §7 item 5; core/town/pirate.ts): one flag, said by nobody
    { kind: 'flag', set: 'end-best', if: BEST },
    { kind: 'flag', set: 'end-middle', if: MIDDLE },
    { kind: 'flag', set: 'end-worst', if: WORST },
    // Tess's eight hundred came back (a shared city event remembers it: data/city/gatherings.ts cs-gatehouse-2)
    { kind: 'flag', set: 'tess-paid', if: PAID },
  ],
  ending: {
    clean: [{ line: id('m01'), if: PAID }, { line: id('m02'), if: PAID }, { line: id('m03'), if: { all: [TOOK, KEPT_TESS] } }, { line: id('e01'), if: { not: WORST } }, { line: id('e04'), if: WORST }, { line: id('e05'), if: TRUSTED }, ...PARTNERS_END, id('e02')],
    messy: [{ line: id('m01'), if: PAID }, { line: id('m02'), if: PAID }, { line: id('m03'), if: { all: [TOOK, KEPT_TESS] } }, { line: id('e03'), if: { not: WORST } }, { line: id('e04'), if: WORST }, { line: id('e05'), if: TRUSTED }, ...PARTNERS_END, id('e02')],
    broken: [{ line: id('m01'), if: PAID }, { line: id('m02'), if: PAID }, { line: id('m03'), if: { all: [TOOK, KEPT_TESS] } }, { line: id('e03'), if: { not: WORST } }, { line: id('e04'), if: WORST }, ...PARTNERS_END, id('e02')],
  },
  news: { clean: [id('n3'), id('n1')], messy: [id('n3'), id('n1')], broken: [id('n3')] },
};
