// The wedding anniversary (docs/marriage-plan.md §4, core/town/drama.ts anniversaryNow): a week, a month, a hundred
// days, then every year after the wedding. Like the birthday it is HEARD: two days before (or the day before) the
// partner says it is coming in the day's talk and the learner notes when; on the day noted right, a short scene; if it
// went by while the learner was here, they bring it up the day after. Each partner has four lines in their own way
// (not one written for everybody and said in nineteen voices), and none says which anniversary it is, so the same
// lines serve every one: the day's talk says "tomorrow" or "the day after tomorrow", the day itself, the day after.
// A town resident's lines are clips in their own Gemini voice (connected only, core/town/dramaAudio); a Westbay
// person's are the browser's; the learner's three answers a browser voice (no clips). Ids never change.

import type { DramaLine } from '../../core/town/dramaTypes';

export interface AnniversaryPart {
  /** A town resident's place id or a Westbay id. */
  who: string;
  /** "…tomorrow" (said the day before). */
  tomorrow: DramaLine;
  /** "…the day after tomorrow" (said two days before). */
  dayAfter: DramaLine;
  /** On the day: with something in it the question asks about. */
  day: DramaLine;
  /** The question about the day's line, in Vietnamese; the first option is the right one. */
  q: string;
  options: readonly [string, string, string];
  /** The day after one forgotten. */
  forgot: DramaLine;
}

const TOWN = new Set(['cafe', 'friend', 'office', 'clinic', 'park', 'cinema', 'square', 'shop', 'station', 'board', 'school']);

function part(who: string, lines: readonly [string, string][], q: string, options: readonly [string, string, string]): AnniversaryPart {
  const pre = TOWN.has(who) ? 'dr' : 'drc';
  const l = (n: number): DramaLine => ({ id: `${pre}-${who}-anniv-${n + 1}`, who: 'them', en: lines[n][0], vi: lines[n][1] });
  return { who, tomorrow: l(0), dayAfter: l(1), day: l(2), q, options, forgot: l(3) };
}

export const ANNIVERSARY_PARTS: readonly AnniversaryPart[] = [
  // ── the town (Gemini clips) ──
  part(
    'cafe',
    [
      ["Don't forget, tomorrow is our anniversary. I'm closing early.", 'Đừng quên nhé, mai là ngày kỷ niệm của mình. Em sẽ đóng quán sớm.'],
      ['The day after tomorrow is our anniversary. Just so you know.', 'Ngày kia là kỷ niệm của mình đấy. Em nói để anh biết thôi.'],
      ['Happy anniversary. I made the lemon cake from our wedding.', 'Chúc mừng ngày kỷ niệm. Em làm cái bánh chanh y như hôm cưới.'],
      ['I kept the lights on late yesterday. It was our anniversary.', 'Hôm qua em để đèn quán sáng tới khuya. Hôm qua là ngày kỷ niệm của mình mà.'],
    ],
    'Emma làm bánh gì?',
    ['Bánh chanh như hôm cưới', 'Bánh dưa như hôm cưới', 'Bánh mì nướng như mọi ngày'],
  ),
  part(
    'friend',
    [
      ['Tomorrow is our anniversary. I already picked the movie.', 'Mai là ngày kỷ niệm của mình. Em chọn phim rồi đấy.'],
      ['Our anniversary is the day after tomorrow. Movie night, okay?', 'Ngày kia là kỷ niệm của mình. Tối đó xem phim nhé?'],
      ['Happy anniversary. I bought you a plant. Please keep it alive.', 'Chúc mừng ngày kỷ niệm. Em mua cho anh một chậu cây. Làm ơn đừng để nó chết.'],
      ['I sat through the whole movie alone yesterday. Our anniversary.', 'Hôm qua em ngồi xem hết bộ phim một mình. Ngày kỷ niệm của mình đấy.'],
    ],
    'Mia tặng bạn cái gì?',
    ['Một chậu cây', 'Một bộ phim', 'Một bó hoa'],
  ),
  part(
    'office',
    [
      ["Tomorrow is our anniversary. It's in both our calendars now.", 'Mai là ngày kỷ niệm của mình. Em đã ghi vào lịch của cả hai rồi.'],
      ['The day after tomorrow is our anniversary. I cleared my evening.', 'Ngày kia là kỷ niệm của mình. Em để trống buổi tối rồi.'],
      ['Happy anniversary. No laptop tonight, I promise. Dinner at eight.', 'Chúc mừng ngày kỷ niệm. Tối nay không máy tính, em hứa. Tám giờ ăn tối.'],
      ['Yesterday was our anniversary. The reminder went off. You missed it.', 'Hôm qua là ngày kỷ niệm của mình. Lịch có báo đấy. Anh bỏ lỡ rồi.'],
    ],
    'Mấy giờ ăn tối?',
    ['Tám giờ', 'Bảy giờ', 'Chín giờ'],
  ),
  part(
    'clinic',
    [
      ['Tomorrow is our anniversary. I swapped my shift to be free.', 'Mai là ngày kỷ niệm của mình. Em đã đổi ca để được nghỉ.'],
      ['Our anniversary is the day after tomorrow. Write it down, please.', 'Ngày kia là kỷ niệm của mình. Anh ghi lại giùm em nhé.'],
      ['Happy anniversary. Sunflowers again. I know, I know.', 'Chúc mừng ngày kỷ niệm. Lại hoa hướng dương. Em biết, em biết mà.'],
      ['I swapped a shift for yesterday. Our anniversary. Nobody came.', 'Em đã đổi ca để nghỉ hôm qua. Ngày kỷ niệm của mình. Chẳng ai tới.'],
    ],
    'Kim mang hoa gì?',
    ['Hoa hướng dương', 'Hoa hồng', 'Hoa cúc'],
  ),
  part(
    'park',
    [
      ['Tomorrow is our anniversary. Pip knows. He keeps wagging.', 'Mai là ngày kỷ niệm của mình. Pip biết đấy. Cứ vẫy đuôi suốt.'],
      ["The day after tomorrow is our anniversary. Don't you dare forget.", 'Ngày kia là kỷ niệm của mình. Anh mà quên thì biết tay em.'],
      ['Happy anniversary. I made you a flower crown. Wear it.', 'Chúc mừng ngày kỷ niệm. Em kết cho anh một vòng hoa đội đầu. Đội đi.'],
      ['Yesterday was our anniversary. Pip and I waited by the pond.', 'Hôm qua là ngày kỷ niệm của mình. Em với Pip đợi bên hồ.'],
    ],
    'Lily làm cho bạn cái gì?',
    ['Một vòng hoa đội đầu', 'Một cái bánh', 'Một bức tranh'],
  ),
  part(
    'cinema',
    [
      ['Tomorrow is our anniversary. I booked the back row for us.', 'Mai là ngày kỷ niệm của mình. Em đặt hàng ghế cuối cho hai đứa rồi.'],
      ['The day after tomorrow is our anniversary. Keep the evening free.', 'Ngày kia là kỷ niệm của mình. Để trống buổi tối nhé.'],
      ['Happy anniversary. I cut a little film of us. Ten minutes.', 'Chúc mừng ngày kỷ niệm. Em dựng một đoạn phim nhỏ về hai đứa. Mười phút.'],
      ['I sat in the back row yesterday. Our anniversary. Alone.', 'Hôm qua em ngồi hàng ghế cuối. Ngày kỷ niệm của mình. Một mình.'],
    ],
    'Đoạn phim dài bao lâu?',
    ['Mười phút', 'Hai phút', 'Một tiếng'],
  ),
  part(
    'square',
    [
      ['Tomorrow is our anniversary. I remember. Of course I remember.', 'Mai là ngày kỷ niệm của mình. Anh nhớ. Dĩ nhiên là anh nhớ.'],
      ["The day after tomorrow is our anniversary. I've got a plan.", 'Ngày kia là kỷ niệm của mình. Anh có kế hoạch rồi.'],
      ['Happy anniversary. A picnic on the square, like our first date.', 'Chúc mừng ngày kỷ niệm. Đi dã ngoại ở quảng trường, như buổi hẹn đầu tiên.'],
      ['Yesterday was our anniversary. I remembered. You did not.', 'Hôm qua là ngày kỷ niệm của mình. Anh nhớ. Em thì không.'],
    ],
    'Leo rủ bạn làm gì?',
    ['Dã ngoại ở quảng trường', 'Xem phim ở rạp', 'Ăn tối ở quán cà phê'],
  ),
  part(
    'shop',
    [
      ["Tomorrow is our anniversary. I'm shutting the shop at five.", 'Mai là ngày kỷ niệm của mình. Anh đóng cửa hàng lúc năm giờ.'],
      ['Our anniversary is the day after tomorrow. Big day. Well, medium.', 'Ngày kia là kỷ niệm của mình. Ngày trọng đại. À, vừa vừa thôi.'],
      ['Happy anniversary. I saved you the last box of chocolates.', 'Chúc mừng ngày kỷ niệm. Anh để dành cho em hộp sô cô la cuối cùng.'],
      ['I shut the shop early yesterday. Our anniversary. Funny, that.', 'Hôm qua anh đóng cửa hàng sớm. Ngày kỷ niệm của mình. Buồn cười thật.'],
    ],
    'Ben để dành cho bạn cái gì?',
    ['Hộp sô cô la cuối cùng', 'Bó hoa cuối cùng', 'Cái bánh cuối cùng'],
  ),
  part(
    'station',
    [
      ["Tomorrow is our anniversary. I've got the evening off.", 'Mai là ngày kỷ niệm của mình. Tối đó anh được nghỉ.'],
      ['The day after tomorrow is our anniversary. Mom reminded me. Twice.', 'Ngày kia là kỷ niệm của mình. Mẹ nhắc anh rồi. Hai lần.'],
      ['Happy anniversary. One ticket. Front seat. Just for you.', 'Chúc mừng ngày kỷ niệm. Một vé. Ghế đầu. Chỉ dành cho em.'],
      ['Yesterday. Our anniversary. I waited.', 'Hôm qua. Ngày kỷ niệm của mình. Anh đã chờ.'],
    ],
    'Sam dành cho bạn ghế nào?',
    ['Ghế đầu', 'Ghế cuối', 'Ghế cạnh cửa sổ'],
  ),
  part(
    'board',
    [
      ['Um, tomorrow is our anniversary. I made a plan. A short one.', 'Ừm, mai là ngày kỷ niệm của mình. Anh lên kế hoạch rồi. Một kế hoạch ngắn.'],
      ['The day after tomorrow is our anniversary. Um, I wrote it on the board.', 'Ngày kia là kỷ niệm của mình. Ừm, anh ghi lên bảng tin rồi.'],
      ['Happy anniversary. Um, I wrote you a letter. A real one.', 'Chúc mừng ngày kỷ niệm. Ừm, anh viết cho em một lá thư. Thư thật hẳn hoi.'],
      ['Um. Yesterday was our anniversary. It was on the board.', 'Ừm. Hôm qua là ngày kỷ niệm của mình. Có ghi trên bảng tin mà.'],
    ],
    'Tom tặng bạn cái gì?',
    ['Một lá thư', 'Một tấm áp phích', 'Một tấm vé'],
  ),
  part(
    'school',
    [
      ["Tomorrow is our anniversary. I've finished all my marking.", 'Mai là ngày kỷ niệm của mình. Anh chấm bài xong hết rồi.'],
      ['Our anniversary is the day after tomorrow. I wanted you to know.', 'Ngày kia là kỷ niệm của mình. Anh muốn em biết.'],
      ['Happy anniversary. I bought you a book. Page one is signed.', 'Chúc mừng ngày kỷ niệm. Anh mua cho em một cuốn sách. Trang đầu có chữ ký.'],
      ['Yesterday was our anniversary. I waited by the school gate.', 'Hôm qua là ngày kỷ niệm của mình. Anh đã đợi ở cổng trường.'],
    ],
    'Trang nào của cuốn sách có chữ ký?',
    ['Trang đầu', 'Trang cuối', 'Trang chín mươi'],
  ),
  // ── Westbay (browser voice) ──
  part(
    'rico',
    [
      ['Tomorrow is our anniversary. Half nine, our table. Got it?', 'Mai là ngày kỷ niệm của mình. Chín rưỡi, bàn quen. Nhớ chưa?'],
      ['The day after tomorrow is our anniversary. Somebody else takes my cars.', 'Ngày kia là kỷ niệm của mình. Xe của anh để người khác chạy.'],
      ['Happy anniversary. No phones tonight. Not even mine.', 'Chúc mừng ngày kỷ niệm. Tối nay không điện thoại. Kể cả của anh.'],
      ['Yesterday was our anniversary. I sat at half nine. Alone.', 'Hôm qua là ngày kỷ niệm của mình. Anh ngồi đó lúc chín rưỡi. Một mình.'],
    ],
    'Tối nay không có cái gì?',
    ['Điện thoại', 'Xe', 'Nhạc'],
  ),
  part(
    'jonah',
    [
      ["Tomorrow is our anniversary. I've learned a new song for you.", 'Mai là ngày kỷ niệm của mình. Anh tập một bài hát mới cho em.'],
      ['Our anniversary is the day after tomorrow. Clear your evening.', 'Ngày kia là kỷ niệm của mình. Để trống buổi tối nhé.'],
      ['Happy anniversary. I finished the song. The whole thing.', 'Chúc mừng ngày kỷ niệm. Anh viết xong bài hát rồi. Trọn cả bài.'],
      ["I played our song outside Gianna's yesterday. Our anniversary.", 'Hôm qua anh đàn bài của mình trước quán Gianna. Ngày kỷ niệm của mình.'],
    ],
    'Jonah đã làm xong cái gì?',
    ['Bài hát', 'Cây đàn', 'Bức thư'],
  ),
  part(
    'kit',
    [
      ["Tomorrow is our anniversary. I'm not working late. Promise.", 'Mai là ngày kỷ niệm của mình. Anh không làm muộn đâu. Hứa đấy.'],
      ['The day after tomorrow is our anniversary. I marked it on the desk.', 'Ngày kia là kỷ niệm của mình. Anh đánh dấu trên bàn làm việc rồi.'],
      ['Happy anniversary. I made you a tape. Just quiet sounds of the sea.', 'Chúc mừng ngày kỷ niệm. Anh làm cho em một cuộn băng. Chỉ có tiếng biển êm.'],
      ['Yesterday was our anniversary. I left the studio early. For nothing.', 'Hôm qua là ngày kỷ niệm của mình. Anh rời phòng thu sớm. Rốt cuộc chẳng để làm gì.'],
    ],
    'Trong cuộn băng có tiếng gì?',
    ['Tiếng biển', 'Tiếng mưa', 'Tiếng nhạc'],
  ),
  part(
    'marcus',
    [
      ['Tomorrow is our anniversary. Kit is doing the show for me.', 'Mai là ngày kỷ niệm của mình. Kit làm chương trình thay anh.'],
      ['The day after tomorrow is our anniversary. Westbay will hear about it.', 'Ngày kia là kỷ niệm của mình. Cả Westbay sẽ nghe chuyện này.'],
      ['Happy anniversary. Tonight I play only the songs you like.', 'Chúc mừng ngày kỷ niệm. Tối nay anh chỉ mở những bài em thích.'],
      ['Yesterday was our anniversary. I said so on air. Twice.', 'Hôm qua là ngày kỷ niệm của mình. Anh nói trên sóng rồi. Hai lần.'],
    ],
    'Tối nay Marcus mở bài gì?',
    ['Những bài bạn thích', 'Những bài anh ấy thích', 'Những bài mới nhất'],
  ),
  part(
    'tess',
    [
      ["Tomorrow is our anniversary. The cart's closed. All day.", 'Mai là ngày kỷ niệm của mình. Xe cà phê nghỉ. Cả ngày.'],
      ['The day after tomorrow is our anniversary. I want you to remember.', 'Ngày kia là kỷ niệm của mình. Em muốn anh nhớ.'],
      ['Happy anniversary. First coffee of the day is yours. Free.', 'Chúc mừng ngày kỷ niệm. Ly cà phê đầu tiên trong ngày là của anh. Miễn phí.'],
      ['I closed the cart yesterday. Our anniversary. You never came.', 'Hôm qua em đóng xe cà phê. Ngày kỷ niệm của mình. Anh chẳng tới.'],
    ],
    'Tess cho bạn cái gì?',
    ['Ly cà phê đầu tiên trong ngày', 'Ly cà phê cuối cùng trong ngày', 'Một cái bánh'],
  ),
  part(
    'claire',
    [
      ['Tomorrow is our anniversary. My brother says hello, by the way.', 'Mai là ngày kỷ niệm của mình. À, em trai em gửi lời chào.'],
      ['Our anniversary is the day after tomorrow. I booked a table.', 'Ngày kia là kỷ niệm của mình. Em đặt bàn rồi.'],
      ['Happy anniversary. I read your favourite page aloud for you.', 'Chúc mừng ngày kỷ niệm. Em đọc to trang anh thích nhất cho anh nghe.'],
      ['Yesterday was our anniversary. I kept the table for an hour.', 'Hôm qua là ngày kỷ niệm của mình. Em giữ bàn cả tiếng đồng hồ.'],
    ],
    'Claire làm gì cho bạn?',
    ['Đọc to trang bạn thích nhất', 'Viết cho bạn một trang sách', 'Đặt một bàn ở quán'],
  ),
  part(
    'priya',
    [
      ["Tomorrow is our anniversary. I'll even finish my coffee.", 'Mai là ngày kỷ niệm của mình. Em sẽ uống hết ly cà phê cho xem.'],
      ['The day after tomorrow is our anniversary. I left the office a note.', 'Ngày kia là kỷ niệm của mình. Em để lại giấy nhắn ở văn phòng rồi.'],
      ['Happy anniversary. Look, an empty cup. I finished it. For you.', 'Chúc mừng ngày kỷ niệm. Nhìn này, cốc rỗng. Em uống hết rồi. Vì anh đấy.'],
      ['Yesterday was our anniversary. I stayed late. Again. Because you forgot.', 'Hôm qua là ngày kỷ niệm của mình. Em lại ở văn phòng muộn. Vì anh quên.'],
    ],
    'Priya cho bạn xem cái gì?',
    ['Một cái cốc rỗng', 'Một tờ giấy nhắn', 'Một cái dập ghim'],
  ),
  part(
    'amira',
    [
      ['Tomorrow is our anniversary. Nora will mind the stall.', 'Mai là ngày kỷ niệm của mình. Nora sẽ trông quầy giùm em.'],
      ["The day after tomorrow is our anniversary. I'm cooking.", 'Ngày kia là kỷ niệm của mình. Em sẽ nấu ăn.'],
      ['Happy anniversary. I cooked the dish my mother made at weddings.', 'Chúc mừng ngày kỷ niệm. Em nấu món mẹ em hay làm trong đám cưới.'],
      ['Yesterday was our anniversary. The food went cold. I waited.', 'Hôm qua là ngày kỷ niệm của mình. Đồ ăn nguội cả rồi. Em đã đợi.'],
    ],
    'Amira nấu món gì?',
    ['Món mẹ cô ấy làm trong đám cưới', 'Món bà Grace hay nấu', 'Món ở quán Gianna'],
  ),
];

/** The learner's three answers the day after one forgotten (a browser voice of their character's sex). */
export const ANNIVERSARY_ANSWERS: readonly { line: DramaLine; label: string; right: boolean }[] = [
  { line: { id: 'dr-player-anniv-1', who: 'you', en: "I forgot. I'm really sorry. Let me make it up to you.", vi: 'Mình quên mất. Thật sự xin lỗi. Để mình bù lại nhé.' }, label: 'Nhận là quên, xin lỗi, hứa bù', right: true },
  { line: { id: 'dr-player-anniv-2', who: 'you', en: 'I remembered. I was just busy.', vi: 'Mình có nhớ mà. Chỉ là bận quá.' }, label: 'Bảo là có nhớ, chỉ bận', right: false },
  { line: { id: 'dr-player-anniv-3', who: 'you', en: "It's only a date on a calendar.", vi: 'Chỉ là một ngày trên lịch thôi mà.' }, label: 'Bảo chỉ là một ngày trên lịch', right: false },
];

export function anniversaryPartOf(who: string): AnniversaryPart | undefined {
  return ANNIVERSARY_PARTS.find((p) => p.who === who);
}
