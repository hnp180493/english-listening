# 10 tim vàng: nháp Zoe (cinema, giọng Zephyr) — "Bản dựng thô"

Chỉ là nháp, chưa viết code, chưa tạo clip, không đụng key. Khuôn chung ở [gold10-overview.md](gold10-overview.md); cách viết theo [gold10-sam-draft.md](gold10-sam-draft.md). Kiểu truyện: **người chơi xem một bộ phim làm từ chính những ngày của mình và được phép nói "cắt"**. Đây là cảnh duy nhất trong 13 tập dùng chính dữ liệu tiến độ của người chơi làm nguyên liệu; mọi chỗ dùng dữ liệu đều ghi rõ dữ liệu nào và dòng thay thế khi thiếu (§2).

## 0. Truyện trong ba dòng

1. Mười một giờ đêm, rạp của thị trấn vắng. Zoe, người chưa bao giờ cho ai xem phim khi nó chưa xong, cho người chơi xem **bản dựng thô** của một phim về người đã bước vào thị trấn và lắng nghe. Cô trả tiền hòa âm và một bản chép thật bằng **toàn bộ tiền dành cho phim tiếp theo** (cô gái trong truyện tranh bước ra khỏi trang). Nếu người chơi ghét nó, cô không có phim tiếp theo.
2. Phim có năm cuộn, mỗi cuộn lấy từ cái người chơi thật sự đã làm: những ngày đi lại, cái đầu tiên họ biết về ai đó, **câu nghe họ làm đi làm lại nhiều nhất** (người chơi nghe nó lần cuối, bằng chính clip của câu đó, và phải hiểu ngay lần nghe này), và một cảnh có **Max**, người cô chưa dám hỏi xem được dùng giọng anh không. Cảnh đó đổi theo những gì đã xảy ra giữa Max và người chơi (drama §43), kể cả sau khi Zoe đã bỏ đi.
3. Cái giá thật xảy ra ở khung cuối: cuộn cuối là mặt người chơi đang xem (máy quay trên buồng chiếu đã bật từ lúc họ ngồi xuống; cô xin phép **sau**). Rồi **bóng đèn máy chiếu nổ**. Bốn trăm đô cô không có. Cô nói "đừng bật đèn vội", đưa người chơi cây đèn pin, rồi leo lên buồng chiếu tháo cái bóng cháy ra: cảnh dừng ở động tác đó.

## 1. Vì sao chỉ xảy ra với Zoe (canon đã kiểm)

| Chi tiết dùng | Lấy ở đâu |
|---|---|
| Zoe làm phim, nhút nhát hồi nhỏ, lo buổi ra mắt (46 người trong 40 ghế, Grace mang ghế riêng) | facts `cinema:makes-films`, `cinema:shy-as-kid`, `cinema:nervous-premiere`, `cinema:premiere-done`; `docs/city.md` §11 |
| Phim tiếp theo: "cô gái truyện tranh lớn lên bước ra khỏi trang", **chưa có tiền** | `docs/city.md` §11 (Zoe), route `cinema` date 4 |
| Max sửa âm thanh ở rạp của Zoe; Max đã có cảnh trong phim (cabin bảy, "Fay, who kept count"); "Max khóc sai chỗ" là bịa | `docs/city.md` §8 (`film`, §11) |
| Zoe đọc truyện tranh, đọc tiểu thuyết, trà sữa | facts `cinema:loves-comics`, `cinema:likes-novels`, `cinema:loves-bubble-tea` |
| Max sửa điện thoại, tính 40 một cái pin (Jun tính 30) | `docs/city.md` §10, `phone:*` facts |
| Max và người chơi: drama của Max trên tuyến Zoe (§43), kể cả cú đấm, cửa tiệm đóng, Zoe bỏ đi | `docs/town.md` §43 |
| Zoe nhút nhát với người *được quay*: "I never show anyone" (một đặc điểm tao đặt, hợp `shy-as-kid`) | bịa (§8) |

## 2. Dữ liệu của người chơi đi vào phim (chỉ những gì thật sự được lưu)

Mỗi chỗ ghi: **dữ liệu**, **ở đâu**, **cách dùng trong cảnh** và **dòng thay khi thiếu**. Zoe **không nói số** (clip không đọc được con số tuỳ ý): dùng "băng" (ít / vài / nhiều), số thật chỉ hiện trên thẻ chữ.

| Cuộn | Dữ liệu thật | Lưu ở | Cách dùng | Khi thiếu |
|---|---|---|---|---|
| 1 | **Số ngày đã học**: `days` (các ngày địa phương có ít nhất một câu trả lời; giữ 400 ngày mới nhất) | `town-progress.days` (docs/town.md §4) | ba băng: < 7 ngày, 7–60, > 60 → một trong 3 dòng của cuộn 1 | `days` rỗng (admin / sandbox): dòng "ít" |
| 2 | **Điều đầu tiên người chơi biết về ai đó**: sự kiện sớm nhất trong `facts` (`first` nhỏ nhất) | `town-progress.facts` (§12 "Facts"; mỗi fact có nội dung `vi`/`en` trong `townFriends.ts`) | thẻ chữ hiện nội dung của fact (text, không đọc) | không có fact: thẻ trắng + dòng 14b |
| 3 | **Câu nghe đã làm nhiều lần nhất**: dòng có `tries` lớn nhất trong `lines` mà `best ≥ 1` (đã hiểu), loại các câu trong tập; bằng nhau thì dòng có `at` muộn nhất | `town-progress.lines` (§4) | phát **chính clip có sẵn của câu đó** (không cần clip mới), rồi câu hỏi nghe lấy nghĩa đúng từ `choicesFor` | không có câu nào `tries ≥ 2`: lấy câu hiểu **đầu tiên** (`at` nhỏ nhất) + dòng 17b |
| 4 | **Chuyện giữa Max và người chơi**: các sự kiện sổ của tuyến Zoe (`max-exposed-told`, `max-a2`, `max-a2n`, `max-a2-met`, `max-a2-missed`, `max-d3-kept`, `max-d3-broke`, `zoe-left-exposed`, `broke-up` với `o: 'them'`) và `maxThaw` | sổ của tuyến cinema, `core/town/maxDrama.ts` (§43: "counted from the book, never stored") | chọn một trong **5 trạng thái** (§3.B) | không có sổ (người chơi chưa hẹn Zoe): trạng thái `N` |
| 5 | **Nhật ký nghe tự khai** (giờ nghe thật) | `listening-log` (`core/listening.ts`; **tự đánh giá**) | thẻ chữ nhỏ "hours listened" (không đọc, ghi "tự khai") | log rỗng: bỏ thẻ |

Không dùng: tên người chơi (cần một clip cho mỗi tên: §43 đã ghi), điểm tim, tiền xu (đó là điểm trò chơi, không phải đo đạc), số điểm đúng/sai.

## 3. Cảnh, giọng, người nói

- **Nơi:** rạp của thị trấn (`cinema`), bên trong, khán phòng tối. Thứ Sáu 23:00–23:40 giờ game (sau suất cuối). Màn ảnh vẽ bằng lời kể (cảnh trong phim không phát hình, chỉ phát tiếng + thẻ chữ).
- **Giọng Zoe (Zephyr):** thấp, ngập ngừng, càng căng càng nói nhanh. Xưng "tôi / bạn" (bạn bè), "em / anh" (người yêu: Zoe `courtedBy: 'male'`, người chơi là nam).
- **Giọng trong phim:** Max (Orus, hai dòng), và các cư dân (clip có sẵn của câu thính nhất).
- **Nhân vật mới:** không có.
- **Người chơi:** Puck.
- **Kiểm tra Westbay:** cảnh ở thị trấn, không cần.

## 4. Bản "bạn bè" (cơ sở: 46 dòng đánh số, ba câu hỏi nghe, ba lựa chọn)

Ký hiệu: "(phim)" = tiếng trong phim. "(kể)" = dòng dẫn truyện, không đọc. Đại từ bạn bè: tôi / bạn.

**Câu hỏi ý chính (sau lần nghe cả đoạn):** "Zoe cho người chơi xem gì?"
- Bản dựng thô của một phim làm từ những ngày người chơi ở thị trấn *(đúng)*
- Phim tiếp theo của cô, về cô gái bước ra khỏi trang truyện
- Một đoạn quảng cáo cho rạp

### A. Rạp vắng

| # | Ai | English | Việt |
|---|---|---|---|
| 1 | Zoe | "Come in. Don't turn the lights on. Sit anywhere. Not the seat with the broken spring." | Vào đi. Đừng bật đèn. Ngồi đâu cũng được. Trừ cái ghế gãy lò xo. |
| 2 | Bạn | "It's eleven at night." | Mười một giờ đêm rồi. |
| 3 | Zoe | "It's the only time the hall's empty. And the only time I can say this out loud." | Đây là lúc duy nhất khán phòng trống. Và là lúc duy nhất tôi nói được thành tiếng. |
| 4 | Zoe | "I made a film. About somebody who walked into this town one day and just listened." | Tôi làm một bộ phim. Về một người bước vào thị trấn này một ngày nọ và chỉ... lắng nghe. |
| 5 | Zoe | "It's about you." | Nó nói về bạn. |
| 6 | Bạn | "You never showed me anything before it was finished." | Bạn chưa bao giờ cho tôi xem gì khi nó chưa xong. |
| 7 | Zoe | "I never show anyone. I showed Max the end of the last one. He cried in the wrong place." | Tôi không cho ai xem. Tôi cho Max xem đoạn cuối phim trước. Anh ấy khóc sai chỗ. |
| 8 | Zoe | "This is a rough cut. No music. If you say 'cut', I cut. That's the whole reason you're here." | Đây là bản dựng thô. Chưa có nhạc. Nếu bạn nói "cắt", tôi cắt. Đó là lý do duy nhất bạn ở đây. |
| 9 | Zoe | "I paid for the sound mix. And one real copy. ...That was the money for the next film. All of it." | Tôi trả tiền hòa âm. Và một bản chép thật. ...Đó là tiền cho phim tiếp theo. Toàn bộ. |
| 10 | Zoe | "So if you hate it, I don't get another one. ...No pressure." | Nên nếu bạn ghét nó, tôi không có phim nào nữa. ...Không áp lực đâu. |

**Câu hỏi nghe 2 (sau dòng 10):** "Zoe đã dùng tiền để làm bộ phim này, tiền đó vốn để làm gì?"
- Làm phim tiếp theo của cô *(đúng)*
- Sửa máy chiếu
- Mua thêm ghế cho rạp

### Lựa chọn 1: tay Zoe trên công tắc

Câu hỏi: "Tay Zoe dừng trên công tắc máy chiếu. Cô không nhìn bạn. Bạn nói gì?"

- **A.** Bạn: "Whatever's on it, I'm glad you made it." / Dù trên đó có gì, tôi mừng vì bạn đã làm nó. (15) → Zoe: "You haven't seen it. ...Thank you anyway." / Bạn chưa xem mà. ...Dù sao cũng cảm ơn.
- **B.** Bạn: "Why me?" / Sao lại là tôi? (25) → Zoe: "Because you watched me work and you never once looked away." / Vì bạn nhìn tôi làm việc và chưa một lần quay đi.
- **C.** Bạn: "Play it." / Chiếu đi. (10) → Zoe: "Okay. Okay. Breathing." / Được rồi. Được rồi. Thở nào.

### B. Năm cuộn

| # | Ai | English | Việt |
|---|---|---|---|
| 11 | Zoe | "Reel one." | Cuộn một. |
| 12 (băng ít) | Zoe | "It starts small. A few days. You say good morning to everybody and nobody knows your name." | Nó bắt đầu nhỏ thôi. Vài ngày. Bạn chào buổi sáng mọi người và chẳng ai biết tên bạn. |
| 12 (băng vài) | Zoe | "It's the first weeks. You, walking down a street, saying good morning to people who don't know you yet." | Đó là mấy tuần đầu. Bạn đi dọc một con phố, chào buổi sáng những người chưa biết bạn. |
| 12 (băng nhiều) | Zoe | "It's months. I had fourteen minutes of you walking. I got it down to ninety seconds. It still felt long." | Đó là nhiều tháng. Tôi có mười bốn phút cảnh bạn đi bộ. Tôi cắt xuống còn chín mươi giây. Vẫn thấy dài. |
| 13 | Zoe | "No dialogue. You just walk. And somewhere in the middle, people start to nod." | Không có thoại. Bạn chỉ đi. Và đâu đó giữa chừng, người ta bắt đầu gật đầu chào. |
| 14 | Zoe | "Reel two. A title card. 'The first thing you learned about somebody here.'" | Cuộn hai. Một tấm thẻ chữ. "Điều đầu tiên bạn biết về một người ở đây." |
| 14b (không có fact) | Zoe | "There's nothing in your notebook yet. So the card is blank. I kept it blank on purpose." | Sổ tay bạn chưa có gì. Nên tấm thẻ để trống. Tôi cố tình để trống. |
| 15 | Zoe | "I didn't make it up. It's in your notebook. ...Sorry. It was open on the counter." | Tôi không bịa. Nó nằm trong sổ tay của bạn. ...Xin lỗi. Nó mở sẵn trên quầy. |
| 16 | Zoe | "It's the most ordinary sentence in the whole film. It's the one I'd keep." | Đó là câu bình thường nhất trong cả bộ phim. Và là câu tôi muốn giữ nhất. |
| 17 | Zoe | "Reel three. The scene you did over and over." | Cuộn ba. Cảnh bạn làm đi làm lại. |
| 17b (không có câu nhiều lần) | Zoe | "It's the first line you ever understood. I put it in because the first one always matters." | Đó là câu đầu tiên bạn từng hiểu. Tôi đưa nó vào vì cái đầu tiên bao giờ cũng quan trọng. |
| — | (kể) | Từ loa của rạp, một cư dân nói đúng câu đó, bằng clip có sẵn, một lần. | |

**Câu hỏi nghe 3 (động, sau câu phim ở cuộn ba):** "Người đó nói gì?" Đáp án và hai đáp án sai lấy từ `choicesFor` của chính dòng đó (cùng kiểu câu hỏi nghĩa của tập thường). Đây là chỗ người chơi **nghe một câu đã từng khó, ngay lần nghe này**.

| # | Ai | English | Việt |
|---|---|---|---|
| 18 | Zoe | "You came back to that one more than any other. Nobody made you." | Bạn quay lại câu đó nhiều hơn mọi câu khác. Không ai bắt bạn. |
| 19 | Zoe | "That's the scene people will laugh at. They'll be laughing at the wrong thing." | Đó là cảnh người ta sẽ cười. Họ sẽ cười nhầm chỗ. |
| 20 | Zoe | "Reel four. Max." | Cuộn bốn. Max. |

**Cuộn bốn (Max):** dòng 21–26 đổi theo **trạng thái** (bảng dưới); dòng 27 là chung.

| Trạng thái | Điều kiện (từ sổ tuyến Zoe, §2 dòng 4) |
|---|---|
| **N** | Không có sổ Max (người chơi chưa hẹn Zoe), hoặc không có sự kiện `max-*` nào |
| **W** | Đã có S1; `maxThaw` ≥ 4 ("warm") hoặc 2–3 ("mid") và **không có** S8 |
| **C** | Đã có S1; `maxThaw` ≤ 1 ("cold"), **không có** S8 |
| **H** | Đã có S8 (bị đấm hay V2 của S8), Zoe **chưa** bỏ đi |
| **L** | Zoe đã rời (`broke-up` `o: 'them'` kèm `zoe-left-exposed`), tức người chơi là người cũ ở tuyến Zoe |

Dòng 21–26 theo trạng thái:

| # | Ai | English | Việt |
|---|---|---|---|
| 21 N/W | Zoe | "I filmed him in the shop this spring, fixing your phone. I never asked if I could use it." | Tôi quay anh ấy trong tiệm hồi xuân, sửa điện thoại của bạn. Tôi chưa hỏi có được dùng không. |
| 22 N/W | Max (phim) | "Screen's cracked. Battery's tired. I can do both. Forty for the battery." | Màn hình nứt. Pin yếu. Tôi sửa được cả hai. Bốn mươi cho cái pin. |
| 23 N/W | Max (phim) | "Everything's fixable, mate. You've just got to hand it over." | Cái gì cũng sửa được, anh bạn. Chỉ cần đưa nó cho tôi. |
| 24 N | Zoe | "He doesn't know it's in. It's the best scene. I need to ask him, and I haven't." | Anh ấy không biết nó có trong phim. Đó là cảnh hay nhất. Tôi cần hỏi anh ấy, mà tôi chưa hỏi. |
| 24 W | Zoe | "He'd say yes. He's been nice to you since it thawed. ...I don't trust it. I'm still using it." | Anh ấy sẽ đồng ý. Từ khi băng tan, anh ấy tử tế với bạn. ...Tôi không tin nổi. Tôi vẫn dùng nó. |
| 21 C | Zoe | "Max asked me in the spring to take his scenes out. After he stopped talking to you. I didn't." | Max nhờ tôi hồi xuân cắt các cảnh của anh ấy ra. Sau khi anh ấy thôi nói chuyện với bạn. Tôi đã không cắt. |
| 22 C | Max (phim) | "Screen's cracked. Battery's tired. I can do both. Forty for the battery." | Màn hình nứt. Pin yếu. Tôi sửa được cả hai. Bốn mươi cho cái pin. |
| 23 C | Max (phim) | "Everything's fixable, mate. You've just got to hand it over." | Cái gì cũng sửa được, anh bạn. Chỉ cần đưa nó cho tôi. |
| 24 C | Zoe | "He said that to you. Before. I filmed it before. I'm sorry it's his voice saying it." | Anh ấy nói câu đó với bạn. Hồi trước. Tôi quay hồi trước. Tôi xin lỗi vì người nói là giọng anh ấy. |
| 21 H | Zoe | "I took his scene out. There's four seconds of black where he was. I couldn't cut the black." | Tôi đã cắt cảnh của anh ấy ra. Còn bốn giây màn đen ở chỗ anh ấy từng đứng. Tôi không cắt nổi màn đen. |
| 22 H | (kể) | Bốn giây im lặng trong phòng. Chỉ có tiếng quạt máy chiếu. | |
| 24 H | Zoe | "I don't know what to do with the silence. Put him back? Leave it?" | Tôi không biết làm gì với khoảng lặng đó. Đưa anh ấy vào lại? Hay để vậy? |
| 21 L | Zoe | "You and I aren't what we were. I know. I wanted one person to see this who was in it. It's a short list." | Tôi và bạn không còn như trước. Tôi biết. Tôi muốn một người từng ở trong nó xem phim này. Danh sách đó ngắn lắm. |
| 22 L | (kể) | Màn ảnh tối trong bốn giây. Zoe không nhìn bạn. | |
| 24 L | Zoe | "His scene's cut. I cut yours, too, last week. Then I put it back. I didn't know whose it was to cut." | Cảnh của anh ấy đã cắt. Tuần trước tôi cũng cắt cảnh của bạn. Rồi tôi đặt lại. Tôi không biết cắt là quyền của ai. |

Với **H và L** dòng 25–26 không có (bỏ qua); với N/W/C dòng 25–26:

| # | Ai | English | Việt |
|---|---|---|---|
| 25 | Zoe | "Do I keep it?" | Tôi có giữ nó không? |
| 26 | Zoe | "I'll do what you say. I mean it." | Tôi sẽ làm theo bạn nói. Tôi nói thật. |

### Lựa chọn 2: cảnh có Max

Câu hỏi (cùng một câu cho mọi trạng thái): "Zoe quay sang bạn. 'Say it. Keep or cut.' Bạn nói gì?" Các lựa chọn dùng chung:

- **A.** Bạn: "Keep it. And ask him before Friday." / Giữ lại. Và hỏi anh ấy trước thứ Sáu. (25) → Zoe: "Before Friday. Yes. I'll ask him." / Trước thứ Sáu. Ừ. Tôi sẽ hỏi.
- **B.** Bạn: "Cut it. It's his voice. He should say." / Cắt đi. Đó là giọng anh ấy. Anh ấy nên là người quyết. (15) → Zoe: "He should say. ...Okay. That's fair." / Anh ấy nên quyết. ...Được. Công bằng.
- **C.** Bạn: "I'll ask him myself." / Tôi sẽ tự hỏi anh ấy. (10) → xem bảng dưới.

Câu đáp của **C** theo trạng thái:

| Trạng thái | Ai | English | Việt |
|---|---|---|---|
| N, W | Zoe | "You'd do that? ...No. It's mine to ask. But thank you." | Bạn sẽ làm vậy à? ...Không. Tôi hỏi mới đúng. Nhưng cảm ơn bạn. |
| C | Zoe | "He won't talk to you. ...Don't. I'll ask. I'll take the blame." | Anh ấy không nói chuyện với bạn đâu. ...Đừng. Tôi sẽ hỏi. Tôi chịu trách nhiệm. |
| H | Zoe | "After what he did to you? ...No. Don't. Not yet. Maybe never." | Sau những gì anh ấy làm với bạn? ...Không. Đừng. Chưa. Có khi không bao giờ. |
| L | Zoe | "That's not yours to carry any more. ...But thank you." | Chuyện đó không còn là việc của bạn nữa. ...Nhưng cảm ơn bạn. |

Với H và L, **A** nghĩa là "để khoảng lặng" (câu hỏi đổi: "Keep the silence?"), **B** nghĩa là "đưa anh ấy vào lại"; câu đáp A/B của H/L: Zoe: "The silence stays." / "Back in. His voice. All of it." (hai dòng thêm, §6).

### C. Cuộn cuối

| # | Ai | English | Việt |
|---|---|---|---|
| 27 | Zoe | "Last reel. ...You won't like this. I wanted to be honest." | Cuộn cuối. ...Bạn sẽ không thích đâu. Tôi muốn thành thật. |
| 28 | Zoe | "The last shot is you. Right now. In the dark. Watching." | Cảnh cuối là bạn. Ngay lúc này. Trong bóng tối. Đang xem. |
| 29 | Zoe | "The camera in the booth's been on since you sat down. I should've asked. I'm asking now." | Máy quay trong buồng chiếu bật từ lúc bạn ngồi xuống. Lẽ ra tôi phải hỏi. Giờ tôi hỏi đây. |

**Câu hỏi nghe 4 (sau dòng 29):** "Cảnh cuối của bộ phim là gì?"
- Gương mặt người chơi đang xem phim *(đúng)*
- Con phố của thị trấn
- Zoe đứng cạnh máy chiếu

### Lựa chọn 3: giữ cảnh cuối hay không

Câu hỏi: "Zoe chờ. Máy quay vẫn đỏ đèn. Bạn nói gì?"

- **A.** Bạn: "Keep it. I'd like to see it, too." / Giữ đi. Tôi cũng muốn xem nó. (20) → Zoe: "...Thank you. I was ready for a no." / ...Cảm ơn. Tôi đã sẵn sàng cho một tiếng không.
- **B.** Bạn: "Cut it. I didn't say yes." / Cắt đi. Tôi chưa đồng ý. (10) → Zoe: "Fair. It's gone tomorrow. I won't keep the file." / Công bằng. Ngày mai sẽ biến mất. Tôi sẽ không giữ tệp.
- **C.** Bạn: "Show the town on Friday. All of it." / Chiếu cho thị trấn vào thứ Sáu. Toàn bộ. (25) → Zoe: "Forty seats. Forty-six people. ...Okay." / Bốn mươi ghế. Bốn mươi sáu người. ...Được.

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Zoe ấn công tắc. Cuộn cuối chạy: gương mặt bạn, hai mươi giây, ánh sáng của phim phản lên má. Không có tiếng. Bạn không biết mình sẽ trông như vậy. | |
| 30 | Zoe | "That's all of it." | Hết rồi. |
| — | (kể) | Hình trên màn đứng lại ở khung cuối. Rồi một tiếng nổ nhỏ, giòn, trong buồng chiếu. Màn trắng, rồi đen. Mùi khét. | |
| 31 | Zoe | "That's the bulb." | Đó là bóng đèn. |
| 32 | Zoe | "That was four hundred dollars." | Bóng đó giá bốn trăm đô. |
| 33 | Zoe | "I don't have four hundred dollars. I spent it. ...On this." | Tôi không có bốn trăm đô. Tôi tiêu hết rồi. ...Cho cái này. |
| 34 | Bạn | "Is the film all right?" | Phim có sao không? |
| 35 | Zoe | "The film's on the drive. The film's fine. It's the room that isn't." | Phim nằm trong ổ cứng. Phim không sao. Cái phòng thì không ổn. |
| 36 | Bạn | "How long till you can show anything?" | Bao lâu nữa bạn mới chiếu được gì? |
| 37 | Zoe | "Until I can pay for a bulb. ...Friday's off. There's no Friday." | Tới khi tôi trả nổi một cái bóng đèn. ...Thứ Sáu hủy. Không có thứ Sáu nào cả. |
| 38 | Zoe | "Forty seats. Forty-six people. I thought that was a lot." | Bốn mươi ghế. Bốn mươi sáu người. Tôi tưởng thế là nhiều. |
| 39 | Zoe | "It's the first time anyone's seen a thing of mine before I could change it." | Đây là lần đầu có người xem một thứ của tôi trước khi tôi kịp sửa. |
| 40 | Zoe | "I still don't know if I wanted that." | Tôi vẫn không biết mình có muốn thế không. |
| 41 | Bạn | "I do." | Tôi thì có. |
| 42 | Zoe | "You do?" | Bạn có à? |
| 43 | Bạn | "I'd want to see what's next." | Tôi muốn xem cái tiếp theo. |
| 44 | Zoe | "There isn't a next. ...There's the money, and there isn't any." | Chưa có cái tiếp theo. ...Có tiền, và rồi không còn xu nào. |
| 45 | Zoe | "Don't turn the lights on yet." | Đừng bật đèn vội. |
| — | (kể) | Bạn không bật. Phòng tối đen. Quạt máy chiếu quay chậm dần rồi ngưng. | |
| 46 | (kể) | Zoe lấy cây đèn pin từ ngăn bàn, đặt vào tay bạn, rồi leo lên buồng chiếu. Trong bóng tối có tiếng thủy tinh cháy lách cách khi cô tháo cái bóng cũ ra. | |

Cảnh dừng ở đó. Không có câu nào sau dòng 46.

## 5. Biến thể theo quan hệ

Cùng sự kiện, cùng cảnh, cùng cái giá. **Người chơi là nam (Puck).** Zoe "em", người chơi "anh" ở bản người yêu. Không đổi trạng thái Max.

| Chỗ | Bạn bè | Người yêu (hẹn hò, đính hôn, cưới) | Người cũ (**cũng là trạng thái L** nếu Zoe đã rời) |
|---|---|---|---|
| Dòng 1 | "Come in…" | "You're early. ...I said eleven. I'm not ready. Come in." / Anh đến sớm. ...Em hẹn mười một giờ. Em chưa sẵn sàng. Vào đi. | "...Sit anywhere. Not near me. I didn't think you'd actually walk in." / ...Ngồi đâu cũng được. Đừng gần em. Em không nghĩ anh thật sự bước vào. |
| Dòng 5 | "It's about you." | "It's about you. I mean it's about us. I mean... it's about you, and I'm in it." / Nó nói về anh. Ý em là về mình. Ý em... nó về anh, và em có trong đó. | "It's about the person who listened. That's all. It doesn't say who." / Nó nói về một người đã lắng nghe. Vậy thôi. Nó không nói là ai. |
| Sau lựa chọn 1 | — | (kể) Zoe ngồi xuống cạnh bạn. Cô để tay trên tay ghế, không chạm. "Okay. Start." / Được rồi. Chiếu đi. | — (Zoe ở lại buồng chiếu) |
| Dòng 40–45 | như bảng | thêm sau 40, Zoe: "Next to you is the only place I could stand it." / Ngồi cạnh anh là chỗ duy nhất em chịu được. | bỏ 41–43; Zoe: "Thank you for watching." / Cảm ơn đã xem. (một dòng, thay cho 39–44) |
| Dòng 46 (cuối) | (kể) như bảng | Hẹn hò: Zoe trước khi leo lên: "Hold this. Stay." / Cầm cái này. Ở lại. Đính hôn: "Hold this. I'll be quick." / Cầm cái này. Em làm nhanh thôi. Đã cưới: "Hold this. Don't go anywhere." / Cầm cái này. Đừng đi đâu. | như bạn bè; (kể) bạn ra khỏi rạp một mình, cửa đóng sau lưng |

Với **bản người cũ**, trạng thái Max thường là **L** hoặc **H**; nếu Zoe và người chơi đã chia tay nhưng **không** vì drama Max (chia tay thường), trạng thái là N/W/C như dòng 4 của §2 và dòng người cũ ở bảng trên.

## 6. Dòng thêm cho các nhánh lựa chọn

| Nhánh | Ai | English | Việt |
|---|---|---|---|
| Lựa chọn 2, A ở H/L (giữ khoảng lặng) | Zoe | "The silence stays. It's the most honest four seconds in the film." | Khoảng lặng ở lại. Đó là bốn giây thành thật nhất trong phim. |
| Lựa chọn 2, B ở H/L (đưa anh ấy vào lại) | Zoe | "Back in. His voice. All of it. ...I'll tell him it's his to say." | Đưa vào lại. Giọng anh ấy. Toàn bộ. ...Tôi sẽ nói với anh ấy là quyền của anh ấy. |
| Lựa chọn 3, nhánh C | Zoe | "Friday's off. I mean— I'll find the bulb. I will." | Thứ Sáu hủy rồi. Ý tôi là— tôi sẽ tìm ra cái bóng. Tôi sẽ tìm. |

Không có nhánh làm hỏng cảnh: bóng đèn nổ ở khung cuối **trong mọi nhánh**.

## 7. Cái gì còn lại trong thế giới

1. **Bóng đèn.** Từ đêm đó rạp **không chiếu**: tấm biển "No show Friday. Bulb." dán ở cửa (nhìn thấy), cho tới khi... (đề xuất: một **lọ** trên quầy ghi "BULB"; cư dân bỏ xu vào theo ngày game, người chơi có thể bỏ thêm xu thật; đủ thì rạp mở lại và một thông báo vui lên bảng của Tom. **Số xu là con số chưa chỉnh**, owner quyết). Nếu không muốn chuyện đó, biển chỉ đứng ba ngày game rồi tự gỡ.
2. **Poster.** Trong sảnh có tấm áp phích phim, tên người chơi hiện ở phần credits (chữ). Nếu người chơi chọn "cắt" ở lựa chọn 3, tấm poster **không có tên**.
3. **Tiếng.** Từ loa ở sảnh, chín mươi giây của cuộn một (tiếng bước chân và câu chào, giọng Puck có sẵn); nghe được khi đứng gần cửa rạp.
4. **Chào mới.** Hai câu của Zoe thay hai câu cũ về buổi ra mắt (bảng dưới).
5. **Max.** Trạng thái đã xảy ra (N/W/C/H/L) được ghi như một sự kiện sổ (**tao đề xuất, không bắt buộc**): nếu Zoe nói với Max về cảnh của anh ấy, Max có một câu chào mới ở tiệm. Ở H và L câu đó **không** xuất hiện (anh không nói về phim).

### Các dòng mới của thế giới

| Loại | Ai | English | Việt |
|---|---|---|---|
| Chào mới (tầng 10 vàng) | Zoe | "I got a bulb in my head. It's four hundred dollars. It's got a name now." | Trong đầu tôi có cái bóng đèn. Bốn trăm đô. Giờ nó có tên rồi. |
| Chào mới | Zoe | "You can watch the end of the film any time. Standing in the lobby. It's just your face." | Bạn xem đoạn cuối lúc nào cũng được. Đứng ngoài sảnh. Chỉ có gương mặt bạn thôi. |
| Max (N/W/C), nếu Zoe đã hỏi | Max | "Zoe asked if she could use my voice. I said sure. ...I sound like a tradesman." | Zoe hỏi tôi có cho dùng giọng không. Tôi bảo được. ...Nghe như thợ sửa đồ. |
| Gossip, Emma | Emma | "No film Friday. Zoe put a jar on the counter. I put in my tips. Twice." | Thứ Sáu không chiếu. Zoe để một cái lọ trên quầy. Tôi bỏ tiền boa vào. Hai lần. |

## 8. Đếm clip (đếm từ bảng trên, ước tính)

Đếm bằng script từ các bảng (không còn người mới nào), kể cả **mọi trạng thái Max** (N/W/C/H/L) và **mọi băng ngày**, vì mỗi dòng của trạng thái là một clip riêng (người chơi chỉ nghe một trạng thái, nhưng phải có đủ năm).

- **Zoe (Zephyr):** 59 (bảng chính + các dòng theo trạng thái Max + 3 dòng băng ngày + 2 dòng thay khi thiếu dữ liệu + 2 chào mới), cộng bản người yêu 7 (hai câu 1, hai câu 5, "Okay. Start.", "Next to you…", ba câu 46 thay nhau: 2 trong 3 là câu mới) và người cũ 3, cộng 3 dòng nhánh lựa chọn (§6) = **71** (dòng 46 giờ là lời kể).
- **Max (Orus):** 2 dòng trong phim (mỗi dòng dùng chung cho N/W/C) + 1 chào mới = **3**.
- **Bạn (Puck):** 15 (người chơi nam, dùng chung cho cả bản người yêu).
- **Emma** (gossip): **1**.
- **Câu cuộn ba:** dùng lại clip có sẵn của câu gốc, **không tính**.
- **Tổng: 71 + 3 + 15 + 1 = 90 clip** (dòng 46 giờ là lời kể, không còn clip). Bản bạn bè với một trạng thái: khoảng 60. Zoe là bản đắt nhất vì năm trạng thái Max.

## 9. Chỗ tao không chắc

- **Dữ liệu dùng được chưa đủ để kiểm trong một lần:** tao đã đọc `docs/town.md` §4/§12/§43 chứ chưa mở `core/town/progress.ts` để xác nhận tên field (`tries`, `at`, `first` của facts). Tên khớp với doc; **nếu field thật tên khác, đổi ở §2**.
- **Câu hỏi động (cuộn ba):** nó cần sinh nghĩa đúng + hai nghĩa sai từ `choicesFor`; tập thường đã có sẵn bộ sinh đó, nhưng một tập riêng chưa gọi nó với "một dòng chọn theo `tries`". Một chỗ phải code mới.
- **Clip của câu cuộn ba:** dùng lại clip của câu gốc (mỗi cư dân một clip của họ). **Không tính vào số clip** vì clip đã có.
- **"Số ngày" bằng băng** để khỏi cần clip theo số: ba dòng cho cuộn một, thẻ chữ hiện số thật. Chữ "mười bốn phút", "chín mươi giây" trong dòng băng nhiều là **một con số cố định** (không phải số của người chơi).
- **Trạng thái Max L:** tao hiểu "Zoe đã rời" = `broke-up` `o:'them'` + `zoe-left-exposed` (§43). Nếu người chơi đã quay lại được với Zoe (`cinema-again-2`), trạng thái là H (đã có S8) chứ không L. Dòng 21 H ("I took his scene out") đúng cả khi Zoe đã quay lại.
- **Máy quay bật lén trên buồng chiếu:** Zoe thừa nhận sau, hỏi xin phép. Tao nghĩ nó hợp tính cách (đạo diễn nhút nhát làm điều không dám hỏi trước) và là một rủi ro đạo đức thật, nhưng mày có thể thấy nó "hơi rợn". Nếu thế, đổi: Zoe **bảo trước** máy quay đang bật; cảnh vẫn đứng.
- **Bóng đèn bốn trăm đô, 46 người trong 40 ghế:** con số 46/40 từ canon; 400 bịa.
- **Max "khóc sai chỗ":** bịa.
- **Chưa kiểm** cảnh trong phim được phát bằng clip có sẵn trong một tập riêng (không có màn ảnh).
