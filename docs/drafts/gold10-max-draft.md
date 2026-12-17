# 10 tim vàng: nháp Max (phone, giọng Orus, Úc) — "Nhận ra bằng tai"

Chỉ là nháp, chưa viết code, chưa tạo clip, không đụng key. Khuôn chung ở [gold10-overview.md](gold10-overview.md); cách viết theo [gold10-sam-draft.md](gold10-sam-draft.md). Kiểu truyện: **tìm một người giữa chợ chỉ bằng giọng, với ba giọng gần giống nhau**. Một bản duy nhất (Max không phải bạn đời), và nó phải đứng được trong bốn trạng thái của drama (§43): bạn bè, đã nguội, đã bị đấm, và sau khi Zoe đã bỏ đi.

## 0. Truyện trong ba dòng

1. Sáng thứ Bảy, 10:30, phiên chợ thị trấn. Tiệm Max đóng cả ngày (mất khoảng sáu trăm đô). **Dev**, người bạn chơi game sáu năm của anh, chưa từng gặp mặt, nhắn đêm qua: "I'm coming to the market. Eleven. You'll know me by my voice." Max sợ mình **không nhận ra** anh.
2. Max đã quá quen giọng Dev qua tai nghe, nén lại thành tiếng đều; giữa chợ thì khác hẳn. Anh mang người chơi đi để có đôi tai thứ hai: **ba giọng đàn ông** cùng nói "right, so… go on then", chỉ một người là Dev. Người chơi phải nghe ba dấu hiệu Max kể (nói "right, so" đầu câu, cười hít vào, "go on then" ở cuối).
3. Dev nói tin: anh sắp chuyển tới Brisbane vào tháng Ba, đúng nơi mẹ Max muốn anh về. Và hỏi: "Anh có đi không?" Max không trả lời được. Cuối cảnh không có quyết định; Max chỉ nói câu cuối với người chơi, và câu đó **đổi theo những gì đã xảy ra giữa họ** (bốn biến thể ở §4).

## 1. Vì sao chỉ xảy ra với Max (canon đã kiểm)

| Chi tiết dùng | Lấy ở đâu |
|---|---|
| Max chơi game online với Dev mỗi tối Chủ nhật, **sáu năm, chưa gặp**; Dev ở cách bốn mươi phút | `docs/city.md` §5, §10 |
| Max người Úc, mẹ muốn anh về Brisbane; **chưa quyết** | `docs/city.md` §4, §11; facts `phone:misses-home`, `phone:staying-in-town` |
| Max sửa điện thoại, tính 40 một cái pin (Jun tính 30) | `docs/city.md` §5, §10 |
| Max tháo cái radio của bà nội lúc chín tuổi; bà bị lừa mất tiền | fact `phone:nan-scammed`, `docs/city.md` §10 |
| Max đang ở trong drama của tuyến Zoe (§43): cảnh S1 (cảnh cáo), S8 (đấm), tiệm đóng 14 ngày game, Zoe bỏ đi | `docs/town.md` §43 |
| **Dev đã là một người của Westbay** (`†`, kỹ thuật viên máy tính) | `docs/city.md` §5 |
| Phiên chợ thứ Bảy ở thị trấn (Leo dựng bảy giờ, Tom chạy từ tám giờ) | `docs/city.md` §12 (`home`) |

## 2. Trạng thái giữa Max và người chơi

Dữ liệu từ sổ của tuyến Zoe (`core/town/maxDrama.ts`, §43: tính từ sổ, không lưu). Bốn trạng thái, dùng để chọn **dòng mở (1–3)** và **dòng đóng (43–46)** của cảnh; phần giữa **y hệt** cho cả bốn.

| Trạng thái | Điều kiện |
|---|---|
| **F** (bạn bè) | Người chơi không có sổ Max (chưa hẹn Zoe), hoặc đã qua S1 với `maxThaw` ≥ 2 và không có S8 |
| **C** (nguội) | Có S1, `maxThaw` ≤ 1, không có S8 |
| **H** (đã bị đấm hay V2 của S8), Zoe **chưa** bỏ đi | có S8 |
| **L** (sau khi Zoe rời) | có `broke-up` `o: 'them'` và `zoe-left-exposed` |

**Cổng tâm trạng của Max ở tập này bị bỏ (ngoại lệ):** quy tắc chung (overview §2) là người đang *giận* thì không mời. Max thì được mời kể cả khi anh nguội hay giận, vì truyện của anh là đi nhờ một người anh không muốn nhờ. Đó là quyết định mày cần duyệt (§9).

## 3. Cảnh, giọng, người nói

- **Nơi:** quảng trường thị trấn, phiên chợ thứ Bảy (`square`, ngoài trời; sân khấu đã có chợ). Khung 10:30–12:00 giờ game. Tiệm của Max (cửa đóng, biển "Back Monday") nhìn thấy ở phía sau. Cần ba người phụ đứng ở ba sạp, mỗi người có một câu đã có sẵn trong cảnh (nền chợ).
- **Giọng Max (Orus, Úc):** ngắn, mỉa mai, "mate", "heaps", "reckon", "no worries". Với người chơi: "tôi / cậu" (§43: Max nói "tôi / cậu" với người chơi).
- **Dev (`†`, Westbay đã có):** nói qua `cityVoices` (clip nếu đã có, trình duyệt nếu chưa); **không tính clip**. Giọng nam, Anh-Úc nhẹ, nhanh, cười hít vào.
- **Nhân vật mới (giọng trình duyệt):** **người bán cá**, **người bán đèn lồng**, một **khách đi ngang** (mỗi người đóng một giọng "gần giống Dev"). Bịa.
- **Người chơi:** Puck.
- **Kiểm tra Westbay:** cảnh ở thị trấn, không cần máy móc mới.

## 4. Bản duy nhất (cơ sở: 46 dòng đánh số, ba câu hỏi nghe, ba lựa chọn)

Ký hiệu: `*` = nhân vật mới (giọng trình duyệt). `†` = người Westbay đã có. "(kể)" = dòng dẫn truyện, không đọc. Đại từ: Max "tôi", người chơi "cậu" (và ngược lại: tôi / cậu).

**Câu hỏi ý chính (sau lần nghe cả đoạn):** "Max đang cố làm gì ở chợ?"
- Tìm Dev, người bạn chơi game, chỉ bằng giọng nói *(đúng)*
- Tìm một chiếc điện thoại bị mất
- Tìm người thuê lại cửa tiệm

### A. Lời nhờ

**Dòng 1–3 là dòng mở, đổi theo trạng thái:**

| # | Trạng thái | Ai | English | Việt |
|---|---|---|---|---|
| 1 | F | Max | "Oi. You've got ears, yeah? Good ones? I need a pair." | Này. Cậu có tai, đúng không? Tai tốt? Tôi cần một đôi. |
| 2 | F | Max | "Not for the shop. The shop's shut. For something I can't do on my own." | Không phải cho tiệm. Tiệm đóng rồi. Cho một việc tôi không làm một mình được. |
| 3 | F | Max | "Saturday market. Ten thirty. Don't be late." | Phiên chợ thứ Bảy. Mười giờ rưỡi. Đừng đến muộn. |
| 1 | C | Max | "...I'm not asking as a mate. I want that clear." | ...Tôi không nhờ như một người bạn. Tôi muốn nói rõ điều đó. |
| 2 | C | Max | "I'm asking because you've got ears and I've got eleven stalls and no idea." | Tôi nhờ vì cậu có tai còn tôi có mười một sạp hàng và chẳng biết gì cả. |
| 3 | C | Max | "Saturday. The market. Ten thirty." | Thứ Bảy. Phiên chợ. Mười giờ rưỡi. |
| 1 | H | Max | "I'm not going to say sorry. ...Don't ask me to." | Tôi sẽ không xin lỗi. ...Đừng bảo tôi xin lỗi. |
| 2 | H | Max | "I'm asking you anyway. There's nobody else I can ask who wouldn't laugh." | Tôi vẫn nhờ cậu. Không có ai khác để nhờ mà không bị cười. |
| 3 | H | Max | "Saturday. The market. If you don't show, I'll understand." | Thứ Bảy. Phiên chợ. Nếu cậu không đến, tôi hiểu. |
| 1 | L | Max | "Zoe's gone. You're still here. ...I don't know why I'm asking you." | Zoe đi rồi. Cậu vẫn ở đây. ...Tôi không biết vì sao mình lại nhờ cậu. |
| 2 | L | Max | "She told me once: 'Ask somebody who isn't you.' You're what I've got." | Cô ấy từng bảo tôi: "Hãy nhờ một người không phải là anh." Cậu là người tôi có. |
| 3 | L | Max | "Saturday. The market. Ten thirty." | Thứ Bảy. Phiên chợ. Mười giờ rưỡi. |

Từ đây **y hệt** cho cả bốn trạng thái.

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Mười giờ rưỡi. Quảng trường chật người. Tiếng rao, tiếng cá đập xuống đá, tiếng nhạc từ một cái loa nhỏ. Tiệm của Max, cửa chớp kéo xuống, treo biển "Back Monday". | |
| 4 | Max | "Dev's coming. Eleven o'clock. He messaged last night." | Dev sẽ đến. Mười một giờ. Tối qua anh ấy nhắn. |
| 5 | Max | "Six years. Every Sunday night. I've never seen his face." | Sáu năm. Mỗi tối Chủ nhật. Tôi chưa bao giờ thấy mặt anh ấy. |
| 6 | Max | "He wrote: 'You'll know me by my voice.' ...Cheeky sod." | Anh ấy viết: "Cậu sẽ nhận ra tớ qua giọng." ...Đồ trơ tráo. |
| 7 | Max | "I shut the shop for it. A whole Saturday. That's six hundred bucks." | Tôi đóng tiệm vì chuyện này. Cả ngày thứ Bảy. Sáu trăm đô. |
| 8 | Max | "And I'm scared I won't know him." | Và tôi sợ mình sẽ không nhận ra anh ấy. |

### Lựa chọn 1: tại sao lại là bạn

Câu hỏi: "Max nhìn đám đông chứ không nhìn bạn. Bạn nói gì?"

- **A.** Bạn: "What am I listening for?" / Tôi cần nghe gì? (20) → Max: "Good. That's the right question. Listen to this." / Tốt. Đúng câu hỏi. Nghe cái này.
- **B.** Bạn: "Why me?" / Sao lại là tôi? (15) → Max: "Because you're here. And I can't ask anyone who knows me." / Vì cậu ở đây. Và tôi không nhờ được ai biết tôi.
- **C.** Bạn: "I'll come. But not as a favour." / Tôi sẽ đi. Nhưng không phải như một ân huệ. (25) → Max: "...Fine. Not a favour. Whatever. Just come." / ...Được. Không phải ân huệ. Sao cũng được. Cứ đi.

| # | Ai | English | Việt |
|---|---|---|---|
| 9 | Max | "I've heard him every Sunday for six years. In a headset. Squashed flat." | Sáu năm tôi nghe anh ấy mỗi Chủ nhật. Trong tai nghe. Bị nén dẹp lép. |
| 10 | Max | "Out here it's going to be different. It's air. It's got a room round it." | Ở đây sẽ khác. Đó là không khí. Có cả một căn phòng quanh nó. |
| 11 | Max | "Three things. He says 'right, so' before every sentence." | Ba điều. Anh ấy nói "right, so" trước mọi câu. |
| 12 | Max | "He laughs on the in-breath. Like a hiccup in reverse." | Anh ấy cười khi hít vào. Như nấc cụt ngược. |
| 13 | Max | "And he ends everything with 'go on then.' Everything. Even goodbye." | Và anh ấy kết mọi thứ bằng "go on then". Mọi thứ. Kể cả lời tạm biệt. |

**Câu hỏi nghe 2 (sau dòng 13):** "Dev có những dấu hiệu nào khi nói?"
- Nói "right, so" đầu câu, cười khi hít vào, kết bằng "go on then" *(đúng)*
- Nói rất nhỏ, ngắt ở giữa câu, hay ho
- Nói giọng Úc nặng, kết bằng "mate"

### B. Ba giọng

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Mười giờ năm mươi tám. Max và bạn đứng giữa ba sạp. Tiếng ồn dày như một tấm chăn. | |
| 14 (ẩn chữ) | giọng một* (người bán cá) | "Right! Three for ten! Come on, come on, go on then!" | (màn hình chỉ hiện "♪ giọng một": không tên, không chữ, không nghĩa cho tới sau lựa chọn 2) |
| 15 | Max | "...Is that him?" | ...Là anh ấy sao? |
| 16 (ẩn chữ) | giọng hai* (người bán đèn) | "Right, so, you want the blue one? Go on then. ...Mind the string." | (chỉ hiện "♪ giọng hai") |
| 17 | Max | "...Is it? Is it him?" | ...Đúng không? Là anh ấy? |
| 18 | Max | "I can't tell. I've got the words. I haven't got the voice." | Tôi không phân biệt được. Tôi có từ ngữ. Tôi không có giọng. |
| 19 (ẩn chữ) | giọng ba (là Dev†, nhưng màn hình **không ghi tên**) | "Right, so— sorry— (hít vào, cười) —is that the blue one? Go on then." | (chỉ hiện "♪ giọng ba"; tên, chữ, nghĩa chỉ hiện sau lựa chọn 2) |

**Giọng ba phải là giọng thật của Dev†** (cùng clip/voice mà dòng 21+ dùng), nếu không người chơi không thể nhận ra anh bằng tai. Hai giọng kia là giọng trình duyệt. **Rủi ro:** nghe khác kiểu (trình duyệt và clip) có thể lộ đáp án; xem §8.

### Lựa chọn 2: ai là Dev

Câu hỏi: "Max nhắm mắt, không dám đoán. 'You tell me. Which one?' Bạn nói gì?"

- **A.** Bạn: "The third. He laughed on the in-breath." / Người thứ ba. Anh ta cười khi hít vào. (25) → Max: "...The third. The one by the lanterns. ...Yeah. Yeah. That's him." / ...Người thứ ba. Người cạnh mấy cái đèn lồng. ...Ừ. Ừ. Là anh ấy.
- **B.** Bạn: "The second. He said 'right, so.'" / Người thứ hai. Anh ta nói "right, so". (0) → Max: "Two out of three. Close. Not close enough." / Hai trong ba. Gần rồi. Chưa đủ gần.
- **C.** Bạn: "The first. He said 'go on then.'" / Người đầu. Anh ta nói "go on then". (0) → Max: "He's a fishmonger. Dev's a nerd. He's never held a fish." / Ông ấy bán cá. Dev là dân công nghệ. Anh ấy chưa từng cầm một con cá.

| # | Ai | English | Việt |
|---|---|---|---|
| 20 | Max | "Dev?" | Dev? |
| 21 | Dev† | "...Right, so. Max?" | ...Right, so. Max à? |
| 22 | Max | "...It's you." | ...Là cậu. |
| 23 | Dev† | "I knew it. You've got the same voice. Out here, I mean. ...Same as the headset." | Tớ biết mà. Giọng cậu giống hệt. Ở ngoài này, ý tớ là vậy. ...Giống hệt trong tai nghe. |
| 24 | Max | "You sound different. You sound... taller." | Giọng cậu khác. Nghe... cao hơn. |
| 25 | Dev† | "(cười, hít vào) I'm five foot six. Go on then." | (cười, hít vào) Tớ cao một mét bảy. Thôi được. |

**Câu hỏi nghe 3 (sau dòng 25):** "Làm sao Max nhận ra Dev?"
- Qua cách Dev cười khi hít vào và nói "right, so" *(đúng)*
- Qua chiếc áo màu xanh của Dev
- Qua tên Dev ghi trên tai nghe

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Hai người đứng cách nhau một sải tay, không biết có nên bắt tay hay không. Người ta xô qua giữa họ. Họ không nhúc nhích. | |
| 26 | Dev† | "I'm not just here for the market. I've got news." | Tớ không chỉ đến vì phiên chợ. Tớ có tin. |
| 27 | Dev† | "I got the job. In Brisbane. I start in March." | Tớ nhận được việc. Ở Brisbane. Tháng Ba tớ bắt đầu. |
| 28 | Max | "...Brisbane." | ...Brisbane. |
| 29 | Dev† | "You said once you'd think about going back. Your mum. The whole thing." | Cậu từng nói cậu sẽ nghĩ chuyện về. Mẹ cậu. Cả chuyện đó. |
| 30 | Dev† | "I thought, I'll be there. You'd know someone." | Tớ nghĩ, tớ sẽ ở đó. Cậu sẽ có người quen. |
| 31 | Dev† | "So. Are you coming?" | Vậy. Cậu có đi không? |

### Lựa chọn 3: Max cứng người

Câu hỏi: "Max không trả lời được. Anh nhìn bạn, chỉ một giây. Bạn thì thầm gì?"

- **A.** Bạn: "Tell him the truth. You don't know." / Nói thật với anh ấy. Cậu không biết. (25) → Max: "...I don't know. ...Dev, I don't know." / ...Tôi không biết. ...Dev, tớ không biết.
- **B.** Bạn: "Say yes. You can change your mind." / Nói đồng ý. Cậu đổi ý sau cũng được. (0) → Max: "No. If I say yes to him I'll mean it." / Không. Nếu tôi nói đồng ý với anh ấy thì tôi sẽ thật lòng.
- **C.** Bạn: "Tell him Sunday. In the game. Like always." / Bảo anh ấy là Chủ nhật. Trong game. Như mọi khi. (15) → Max: "...Sunday. Yeah. That's — that's the one I can say." / ...Chủ nhật. Ừ. Đó— đó là điều tôi nói được.

| # | Ai | English | Việt |
|---|---|---|---|
| 32 | Max | "Dev. ...I'll tell you Sunday. In the game." | Dev. ...Tớ sẽ nói với cậu vào Chủ nhật. Trong game. |
| 33 | Dev† | "Sunday. Right, so. Go on then." | Chủ nhật. Right, so. Được thôi. |
| — | (kể) | Dev đứng lại, đưa tay ra. Max nhìn bàn tay đó, rồi bắt lấy, nhanh, như người chạm vào một cái nồi nóng. | |
| 34 | Dev† | "That's weird. That's the weirdest thing I've ever done." | Lạ thật. Đây là việc lạ nhất tớ từng làm. |
| 35 | Max | "Six years. And that's the first time you've said my name out loud." | Sáu năm. Và đó là lần đầu cậu gọi tên tớ thành tiếng. |
| 36 | Dev† | "You said mine first." | Cậu gọi tên tớ trước mà. |
| 37 | Max | "Did I?" | Vậy à? |
| 38 | Dev† | "Back there. You said 'Dev?' like you'd seen a ghost." | Ở đằng kia. Cậu nói "Dev?" như thấy ma. |

### C. Chuyến xe về

| # | Ai | English | Việt |
|---|---|---|---|
| 39 | Dev† | "I've got the twelve forty back. I should go." | Tớ có chuyến mười hai giờ bốn mươi về. Tớ nên đi. |
| 40 | Max | "...Go on then." | ...Đi đi. |
| 41 | Dev† | "(cười, hít vào) You stole my line." | (cười, hít vào) Cậu ăn cắp câu của tớ. |
| — | (kể) | Dev đi qua đám đông về phía chuyến xe số chín. Max đứng đó. Bạn không nói gì. Giọng Dev nhỏ dần lẫn vào tiếng chợ. | |
| 42 | Max | "He sounds exactly the same." | Anh ấy nghe y hệt. |
| 43 | Max | "Out loud. That's the worst part. I thought it'd be someone else." | Thành tiếng. Đó là phần tệ nhất. Tôi tưởng sẽ là một người khác. |

**Dòng 44–46 là dòng đóng, đổi theo trạng thái:**

| # | Trạng thái | Ai | English | Việt |
|---|---|---|---|---|
| 44 | F | Max | "Thanks. For the ears." | Cảm ơn. Vì đôi tai. |
| 45 | F | Max | "Don't tell anyone I stood in a market for an hour listening for a bloke's breathing." | Đừng nói với ai tôi đứng một tiếng trong chợ nghe hơi thở của một gã. |
| 46 | F | Max | "I'm opening the shop. It's twenty past. I've still got a day." | Tôi sẽ mở tiệm. Mười một giờ hai mươi rồi. Vẫn còn nửa ngày. |
| 44 | C | Max | "That's one. Don't read into it." | Vậy là một lần. Đừng đọc gì vào đó. |
| 45 | C | Max | "I needed ears. You had them. That's the whole deal." | Tôi cần tai. Cậu có. Chỉ có vậy thôi. |
| 46 | C | Max | "I'm opening the shop." | Tôi sẽ mở tiệm. |
| 44 | H | Max | "This doesn't change anything. I mean that." | Chuyện này không thay đổi gì cả. Tôi nói thật. |
| 45 | H | Max | "But you didn't laugh. ...I'd have laughed." | Nhưng cậu không cười. ...Tôi thì có thể đã cười. |
| 46 | H | Max | "The shop's shut anyway. I'm going home." | Dù sao tiệm cũng đóng. Tôi về nhà. |
| 44 | L | Max | "I'll tell Zoe you came. ...No. I won't. She wouldn't want to know." | Tôi sẽ nói với Zoe là cậu đã đến. ...Không. Tôi sẽ không nói. Cô ấy sẽ không muốn biết. |
| 45 | L | Max | "Don't ask me why I asked you. I don't have an answer yet." | Đừng hỏi tôi vì sao tôi nhờ cậu. Tôi chưa có câu trả lời. |
| 46 | L | Max | "...Thanks." | ...Cảm ơn. |

Cảnh dừng ở dòng 46. Không có câu nào sau đó. Cả bốn trạng thái kết thúc bằng một câu **của Max**, không có câu đùa nào.

## 5. Dòng thêm cho các nhánh lựa chọn

| Nhánh | Ai | English | Việt |
|---|---|---|---|
| Lựa chọn 2, nhánh B hay C (đoán sai) | Max | (sau câu đáp) "Listen again. Don't look. Listen." / Nghe lại. Đừng nhìn. Nghe. | |
| (sau đó) | Người bán cá* | "Right! Last three! Go on then!" | Nào! Ba con cuối! Mua đi! |
| Lựa chọn 3, nhánh B | Max | (sau câu đáp) "...Say that again and I'll punch— ...Sorry. Bad joke." / ...Nói lại thì tôi sẽ đấm— ...Xin lỗi. Đùa dở. | (**chỉ khi trạng thái là H**: bỏ dòng này; thay bằng im lặng ba giây (kể)) |

Nhánh sai của lựa chọn 2 **không** làm hỏng việc: Max nghe lại, bạn chọn lại. Không có thất bại.

## 6. Cái gì còn lại trong thế giới

1. **Ghế thứ hai.** Trong tiệm của Max có thêm một cái ghế đẩu thứ hai bên quầy (cạnh ghế của anh), và một cái tai nghe thứ hai. Nhìn thấy được. Một tài sản nhỏ.
2. **Chủ nhật.** Mỗi tối Chủ nhật khoảng 21:00 giờ game, từ tiệm Max vọng ra **tiếng game** (chiến đấu nhỏ, hai giọng đàn ông cười), nghe được ngoài đường nếu đi ngang. Đó là Max và Dev.
3. **Chào mới.** Hai câu chào mới của Max (bảng dưới), **không** nhắc đến người chơi, chỉ nhắc Dev.
4. **Dòng của Dev.** Dev thỉnh thoảng nhắn tin vào đóng ở trang Sổ tay của Max: một dòng Westbay (đã có voice).
5. **Gossip.** Ben và Tom (cả hai ở chợ hôm đó) mỗi người một câu.

### Các dòng mới của thế giới

| Loại | Ai | English | Việt |
|---|---|---|---|
| Chào mới (tầng 10 vàng) | Max | "Dev's coming down again. Third Saturday. I get the stool ready." | Dev lại xuống chơi. Thứ Bảy thứ ba. Tôi chuẩn bị sẵn cái ghế đẩu. |
| Chào mới | Max | "Six years of voice. Now a face. ...The face is a bit of a letdown. Don't tell him." | Sáu năm nghe giọng. Giờ có cả mặt. ...Mặt thì hơi thất vọng. Đừng nói với anh ấy. |
| Gossip, Ben | Ben | "Max shut the shop on a Saturday. I've never seen it. I almost cried." | Max đóng tiệm vào thứ Bảy. Tôi chưa từng thấy bao giờ. Tôi suýt khóc. |
| Gossip, Tom | Tom | "Max stood in my market for an hour with his eyes closed. I thought he was ill." | Max đứng trong chợ của tôi cả tiếng đồng hồ, nhắm mắt. Tôi tưởng anh ấy bệnh. |

## 7. Đếm clip (đếm từ bảng trên, ước tính)

Đếm tay từ các bảng (bảng có cột trạng thái không chạy được script). Dev (Westbay, `cityVoices`) và ba giọng chợ (mới) **không** tính.

- **Max (Orus):** 23 (bảng chính) + 9 (câu đáp lựa chọn) + 12 (dòng mở, 4 trạng thái) + 12 (dòng đóng) + 2 (nhánh) + 2 (chào mới) = **60**; một người chơi chỉ nghe một trạng thái.
- **Bạn (Puck):** 9 (3 câu cho mỗi lựa chọn).
- **Ben, Tom** (gossip): **2**.
- **Tổng: 60 + 9 + 2 = 71 clip.** Một lượt chơi bình thường nghe khoảng 45 clip (một bộ trạng thái).

## 8. Chỗ tao không chắc

- **Bốn trạng thái dùng sổ Zoe** (§43): tao đọc `docs/town.md` §43, chưa mở `maxDrama.ts` để khớp tên sự kiện hay cách tính `maxThaw`; điều kiện ở §2 là theo tài liệu.
- **"Tôi / cậu"** theo §43 ("Max says tôi / cậu to the learner"); Max với Dev: "tớ / cậu" (nói với bạn thân cùng tuổi).
- **Câu "I'll punch—" ở §5** là một câu đùa kém cố ý của Max ở trạng thái F/C/L và bị bỏ ở H. Nếu mày thấy đùa về đấm quá nhạy cả ở F, cắt luôn.
- **Dev nói "tớ cao một mét bảy"** (five foot six): bịa; không có trong canon.
- **Ba giọng "gần giống":** người bán cá, người bán đèn, và Dev (khách đi ngang): giọng người bán cá, người bán đèn là giọng trình duyệt hai kiểu; **Dev dùng giọng Westbay có sẵn**; nếu hai giọng này nghe giống nhau (cùng một giọng trình duyệt) thì câu đố không giải được bằng tai. Cần chọn giọng trình duyệt khác nhau (hoặc ba clip khác nhau).
- **Tiền 600 đô, ghế thứ hai, tiếng game Chủ nhật:** bịa/đề xuất.
- **Max không "thắng" gì:** cảnh kết thúc mà anh chưa quyết chuyện Brisbane; canon nói anh chưa quyết nên khớp.
- **Cổng tâm trạng:** xem §2. Owner đã duyệt (2026-12-17): Max được mời kể cả khi đang giận.
- **Dòng ẩn chữ (14, 16, 19):** màn hình không hiện tên, chữ hay nghĩa trước khi người chơi trả lời lựa chọn 2; chỉ "♪ giọng một / hai / ba". Rủi ro: hai giọng đầu là giọng trình duyệt, giọng ba là clip của Dev, nên nghe khác chất có thể lộ đáp án. Cách chữa: cho cả ba dòng chạy qua cùng một bộ lọc ồn chợ, hoặc dùng hai cư dân Westbay có clip cho hai giọng kia (mày chọn). Cần động cơ giấu chữ (xem §8 của Mia).
