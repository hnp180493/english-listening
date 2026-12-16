// "Mọi người đã biết chuyện" (docs/marriage-plan.md M5): the learner dated two or three people at once, the town talked
// (data/gossip 'two'), and they come to have it out together, as in Stardew's group event but with what they say to be
// heard. Each person says four lines in their own way: two said at the same time as the others (the scene's talks at
// once), the second of them what hurt them (a key line); what they want now; what they say as they go; and four more for
// the fight with each other (./confrontFights). The lines never
// name the others (the group is whoever it is), so the scene is put together at run time (core/town/confront.ts).
// A town resident's lines are clips in their own Gemini voice (connected only, core/town/dramaAudio); a Westbay
// person's are the browser's. The learner's three answers are a browser voice (never clips). Ids never change.

import type { DramaLine } from '../../core/town/dramaTypes';
import type { FaceMood } from '../../core/town/faceMood';
import { CONFRONT_FIGHTS } from './confrontFights';

export interface ConfrontPart {
  /** A town resident's place id or a Westbay id. */
  who: string;
  /** Said with the others at once: how they take it. */
  open: DramaLine;
  /** Said with the others at once: what hurt them (the key line of their talk). */
  hurt: DramaLine;
  /** What hurt them, in a few Vietnamese words (the options of "who was hurt by what"). */
  about: string;
  /** What they want now. */
  want: DramaLine;
  /** As they go. */
  part: DramaLine;
  /** Thrown at a rival, and what it blames them for (the right one first, then two misreadings). */
  jab: DramaLine;
  blames: readonly [string, string, string];
  /** Their answer to a rival's jab. */
  back: DramaLine;
  /** To the learner, after a poor answer. */
  turn: DramaLine;
  /** To the rival, once it is over. */
  truce: DramaLine;
}

/** Every line a person has in the scene (the clip list and the review cards read them all). */
export const confrontLines = (p: ConfrontPart): DramaLine[] => [p.open, p.hurt, p.want, p.part, p.jab, p.back, p.turn, p.truce];

const MOODS: readonly FaceMood[] = ['serious', 'hurt', 'serious', 'sad', 'angry', 'hurt', 'angry', 'gentle'];

function part(who: string, about: string, lines: readonly [string, string][]): ConfrontPart {
  const pre = TOWN.has(who) ? 'dr' : 'drc';
  const fight = CONFRONT_FIGHTS[who];
  const all = [...lines, ...fight.lines];
  const l = (n: number): DramaLine => ({ id: `${pre}-${who}-group-${n + 1}`, who: 'them', speaker: who, en: all[n][0], vi: all[n][1], mood: MOODS[n] });
  return { who, open: l(0), hurt: l(1), about, want: l(2), part: l(3), jab: l(4), back: l(5), turn: l(6), truce: l(7), blames: fight.about };
}

/** The town's courtable residents (their lines are clips). */
const TOWN = new Set(['cafe', 'friend', 'office', 'clinic', 'park', 'cinema', 'square', 'shop', 'station', 'board', 'school']);

export const CONFRONT_PARTS: readonly ConfrontPart[] = [
  // ── the town (Gemini clips) ──
  part('cafe', 'Bạn nói thứ Bảy dành cho gia đình', [
    ['So this is why you stopped coming in for breakfast.', 'Thì ra đây là lý do bạn không ghé ăn sáng nữa.'],
    ['You told me Saturday was for your family.', 'Bạn bảo thứ Bảy là để dành cho gia đình.'],
    ["I'm not angry. I just want the truth.", 'Tôi không giận. Tôi chỉ muốn biết sự thật.'],
    ['Come by the cafe when you know what you want.', 'Khi nào biết mình muốn gì thì ghé quán nhé.'],
  ]),
  part('friend', 'Bạn bảo mệt quá, không xem phim tối được', [
    ['Wow. I did not see this coming. Okay, maybe a little.', 'Trời. Mình không ngờ đấy. Thôi được, có ngờ một chút.'],
    ['You said you were too tired for our movie night.', 'Bạn bảo mệt quá nên không xem phim tối với mình được.'],
    ['Just pick someone, and be honest about it.', 'Cứ chọn một người đi, mà nói thật vào.'],
    ["I'll be at home. Text me. Or don't.", 'Mình ở nhà. Nhắn cho mình. Hoặc thôi.'],
  ]),
  part('office', 'Bạn hủy bữa trưa vì một cuộc họp không có thật', [
    ['I had this in my calendar as a quiet week.', 'Trong lịch của em tuần này là một tuần yên ả cơ.'],
    ['You cancelled our lunch for a meeting that never happened.', 'Anh hủy bữa trưa của mình vì một cuộc họp chẳng hề có.'],
    ['I need an answer, and I need it soon.', 'Em cần một câu trả lời, và cần sớm.'],
    ["Let me know when you've decided. Not before.", 'Khi nào quyết rồi thì báo em. Chưa quyết thì thôi.'],
  ]),
  part('clinic', 'Bạn lỡ hai lần ăn tối sau ca trực muộn', [
    ['I know a bad sign when I see one.', 'Dấu hiệu xấu thì tôi nhìn là biết.'],
    ['You missed my late shift dinner. Twice.', 'Bạn lỡ bữa tối sau ca trực muộn của tôi. Hai lần rồi.'],
    ['Tell me straight. I can take it.', 'Nói thẳng với tôi đi. Tôi chịu được.'],
    ['Take a few days. Then come and talk to me.', 'Bạn cứ nghĩ vài ngày. Rồi đến nói chuyện với tôi.'],
  ]),
  part('park', 'Bạn không đến ngắm hoa hồng', [
    ["I felt something was wrong. I just didn't know what.", 'Mình đã thấy có gì đó không ổn. Chỉ là không biết là gì.'],
    ['You never came to see the roses with me.', 'Bạn chẳng bao giờ đến ngắm hoa hồng cùng mình.'],
    ["Please don't make this harder than it is.", 'Làm ơn đừng làm chuyện này khó hơn nữa.'],
    ['I will be by the pond. I need some time.', 'Mình sẽ ở bên hồ. Mình cần một chút thời gian.'],
  ]),
  part('cinema', 'Bạn hứa đến xem phim hôm thứ Sáu', [
    ['I left Max for you. Did you know that?', 'Tôi bỏ Max vì bạn đấy. Bạn có biết không?'],
    ["You said you'd be at my film on Friday.", 'Bạn bảo thứ Sáu sẽ đến xem phim của tôi.'],
    ["I'm done being the second choice.", 'Tôi không làm lựa chọn thứ hai nữa đâu.'],
    ["Don't come to the cinema for a while.", 'Một thời gian đừng đến rạp phim nhé.'],
  ]),
  part('square', 'Bạn nói Chủ nhật ở nhà chị gái', [
    ['I remember everything you tell me. Remember?', 'Em kể gì anh cũng nhớ. Nhớ không?'],
    ["You said you were at your sister's on Sunday.", 'Em bảo Chủ nhật em ở nhà chị gái.'],
    ['So which one of us do you actually want?', 'Thế rốt cuộc em muốn ai trong bọn anh?'],
    ["I'll be on the square. Come and find me later.", 'Anh ở quảng trường. Lát nữa đến tìm anh.'],
  ]),
  part('shop', 'Bạn mua hoa ở cửa hàng để tặng người khác', [
    ['Last customer of the day, and this is what I get.', 'Khách cuối cùng trong ngày, mà anh nhận được thế này đây.'],
    ["You bought flowers in my shop. They weren't for me.", 'Em mua hoa ở cửa hàng anh. Mà không phải để tặng anh.'],
    ["Just be straight with us. That's all.", 'Cứ nói thẳng với bọn anh. Thế thôi.'],
    ["The shop's open tomorrow. I'll be there.", 'Mai cửa hàng vẫn mở. Anh ở đó.'],
  ]),
  part('station', 'Bạn đi chuyến xe cuối với người khác', [
    ['Chip, are you hearing this?', 'Chip ơi, mày có nghe thấy không?'],
    ['You took the last bus with someone else.', 'Em đi chuyến xe cuối với người khác.'],
    ['No more games, okay? Choose.', 'Đừng đùa nữa, được không? Chọn đi.'],
    ['My bus leaves at six. Think about it.', 'Sáu giờ xe anh chạy. Em nghĩ kỹ đi.'],
  ]),
  part('board', 'Bạn bận, không đi dạo hôm thứ Năm', [
    ['Um. I had a plan for this week. This was not in it.', 'Ừm. Anh có kế hoạch cho tuần này. Chuyện này không có trong đó.'],
    ['You were too busy for our walk on Thursday.', 'Thứ Năm em bận quá nên không đi dạo với anh.'],
    ['Um, I think we all deserve an answer.', 'Ừm, anh nghĩ ai ở đây cũng đáng được trả lời.'],
    ["I'll be at the board. Um. Come and talk.", 'Anh ở chỗ bảng tin. Ừm. Đến nói chuyện nhé.'],
  ]),
  part('school', 'Bạn nói học cả cuối tuần', [
    ['Goodness. I did not expect a lesson like this.', 'Trời đất. Anh không ngờ lại có một bài học thế này.'],
    ['You said you were studying all weekend.', 'Em bảo cả cuối tuần em ngồi học.'],
    ["Honesty, please. That's all I ask.", 'Thành thật nhé. Anh chỉ xin có thế.'],
    ['You know where the school is. Take your time.', 'Em biết trường ở đâu rồi. Cứ từ từ.'],
  ]),
  // ── Westbay (browser voice) ──
  part('rico', 'Bạn hẹn chín rưỡi ở bến tàu rồi không đến', [
    ['I run eight cars. I know when someone is lying.', 'Anh điều tám chiếc xe. Ai nói dối anh biết ngay.'],
    ['You said half nine at the pier. You never came.', 'Em hẹn chín rưỡi ở bến tàu. Rồi em chẳng đến.'],
    ["So tell me. Who's it going to be?", 'Vậy nói đi. Em chọn ai?'],
    ["I'm on the night shift. Call when you're sure.", 'Anh trực ca đêm. Chắc chắn rồi thì gọi.'],
  ]),
  part('jonah', 'Bạn đi ngang qua ở chợ cùng người khác', [
    ['Funny. I almost wrote a song about this.', 'Buồn cười thật. Anh suýt viết một bài hát về chuyện này.'],
    ['You walked past me at the market with someone else.', 'Em đi ngang qua anh ở chợ cùng người khác.'],
    ["Don't play games with me. Just say it.", 'Đừng giỡn với anh. Cứ nói ra đi.'],
    ["I'll be outside Gianna's, playing. As always.", 'Anh sẽ đàn ở trước quán Gianna. Như mọi khi.'],
  ]),
  part('kit', 'Bạn bảo không đến tiệc ở phòng thu được', [
    ['I hear everything on a tape. And I heard this.', 'Trên băng có gì anh cũng nghe ra. Và anh nghe ra chuyện này.'],
    ["You said you couldn't come to the studio party.", 'Em bảo không đến tiệc ở phòng thu được.'],
    ['Keep it simple. One name. Who?', 'Đơn giản thôi. Một cái tên. Ai?'],
    ["I'll be at the studio late. Think it over.", 'Anh ở phòng thu tới khuya. Em nghĩ lại đi.'],
  ]),
  part('marcus', 'Bạn không nghe chương trình có bài hát mở cho bạn', [
    ['Good evening, Westbay. Oh, wait. This is not the show.', 'Chào buổi tối, Westbay. Ơ, khoan. Đây đâu phải chương trình.'],
    ['You missed the show I played your song on.', 'Em bỏ lỡ buổi anh mở bài hát của em trên sóng.'],
    ['No more surprises, please. Just the truth.', 'Đừng bất ngờ gì nữa nhé. Chỉ cần sự thật.'],
    ["You know my show. Call in when you've decided.", 'Em biết chương trình của anh rồi. Quyết xong thì gọi vào.'],
  ]),
  part('tess', 'Bạn không ghé xe cà phê buổi sáng nữa', [
    ["The milk tells you when it's ready. So did this.", 'Sữa tự báo khi nào được. Chuyện này cũng thế.'],
    ['You stopped coming to my cart in the mornings.', 'Buổi sáng anh không ghé xe cà phê của em nữa.'],
    ["Just tell me. I'd rather know.", 'Cứ nói với em. Em thà biết còn hơn.'],
    ['The cart opens at seven. Come or not, your choice.', 'Bảy giờ xe mở. Đến hay không là tùy anh.'],
  ]),
  part('claire', 'Bạn nói bận việc cả tuần', [
    ['My brother said something was going on. He was right.', 'Em trai tôi bảo có chuyện gì đó. Nó nói đúng.'],
    ['You told me you were busy with work all week.', 'Anh bảo cả tuần anh bận việc.'],
    ['I want a clear answer, not a nice one.', 'Tôi muốn câu trả lời rõ ràng, không cần dễ nghe.'],
    ['Call me when you know. Not before.', 'Biết rồi thì gọi cho tôi. Chưa biết thì thôi.'],
  ]),
  part('priya', 'Bạn nhắn hủy bữa tối trước giờ hẹn mười phút', [
    ['I left my coffee to come here. That says a lot.', 'Tôi bỏ dở cốc cà phê để đến đây. Thế là đủ hiểu rồi.'],
    ['You cancelled dinner by text. Ten minutes before.', 'Anh nhắn tin hủy bữa tối. Trước giờ hẹn mười phút.'],
    ['Decide. Then tell us all. Fairly.', 'Quyết đi. Rồi nói với tất cả. Cho công bằng.'],
    ["I'll be at the office. Late, as usual.", 'Tôi ở văn phòng. Tới muộn, như mọi khi.'],
  ]),
  part('amira', 'Bạn hứa phụ quầy hôm thứ Bảy', [
    ['I sell spices. I know when something smells wrong.', 'Tôi bán gia vị. Có gì không ổn là tôi ngửi thấy.'],
    ['You promised to help at my stall on Saturday.', 'Anh hứa thứ Bảy phụ quầy cho tôi.'],
    ['Please, just be honest with us.', 'Làm ơn, cứ thành thật với chúng tôi.'],
    ["The stall is open every day. Come when you're ready.", 'Quầy mở cửa hằng ngày. Sẵn sàng thì đến.'],
  ]),
];

/** The learner's three answers (a browser voice of their character's sex). */
export const CONFRONT_ANSWERS: readonly { line: DramaLine; label: string; right: boolean }[] = [
  { line: { id: 'dr-player-group-1', who: 'you', en: "You're right. I should have told you. I'm sorry.", vi: 'Mọi người nói đúng. Lẽ ra mình phải nói. Xin lỗi.' }, label: 'Nhận là mình sai, xin lỗi mọi người', right: true },
  { line: { id: 'dr-player-group-2', who: 'you', en: "It's not what it looks like.", vi: 'Không phải như mọi người nghĩ đâu.' }, label: 'Bảo mọi người hiểu lầm rồi', right: false },
  { line: { id: 'dr-player-group-3', who: 'you', en: 'People in this town talk too much.', vi: 'Người ở thị trấn này nhiều chuyện quá.' }, label: 'Đổ cho thị trấn hay chuyện', right: false },
];

/** While they fight, the learner steps in, or does not (the same browser voice). */
export const CONFRONT_STEP_IN: readonly { line: DramaLine; label: string; right: boolean }[] = [
  { line: { id: 'dr-player-group-4', who: 'you', en: "Stop, please. Don't blame each other. Blame me.", vi: 'Thôi, xin đấy. Đừng trách nhau nữa. Trách mình đây này.' }, label: 'Đứng ra can, nhận lỗi về mình', right: true },
  { line: { id: 'dr-player-group-5', who: 'you', en: "Wow. You're fighting over me?", vi: 'Trời. Mọi người giành nhau vì mình à?' }, label: 'Thấy oai vì có người giành mình', right: false },
  { line: { id: 'dr-player-group-6', who: 'you', en: 'Can you do this somewhere else? People are looking.', vi: 'Ra chỗ khác mà cãi được không? Người ta nhìn kìa.' }, label: 'Bảo ra chỗ khác mà cãi', right: false },
];

/** A wrong option when only two are in the scene (the question has three). */
export const CONFRONT_OTHER_ABOUT = 'Bạn quên sinh nhật của người ấy';

export function confrontPartOf(who: string): ConfrontPart | undefined {
  return CONFRONT_PARTS.find((p) => p.who === who);
}
