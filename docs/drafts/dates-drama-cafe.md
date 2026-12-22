# Hẹn 4–10 của Emma: "Ben's always at the door" (nháp, chờ owner duyệt, 2026-12-22)

Chưa viết code, chưa đụng dữ liệu game, chưa tạo clip. Hẹn 1–3 giữ nguyên từng chữ. Bốn tuyến và câu hỏi chung: [dates-drama-summary.md](dates-drama-summary.md). Lời do model viết, chưa có người bản xứ nào đọc.

## 1. Mạch truyện

1. **Rắc rối: Ben.** Sáu giờ sáng nào Ben cũng tự tay mang sữa tới. Anh yêu Emma, giấu trong mấy câu đùa, và ai cũng tưởng là đùa. Câu hẹn 3 "No customers, no Ben" tự nhiên có nghĩa khác.
2. Bạn biết trước Emma: Ben lỡ nói với bạn ở hẹn 6 và nhờ đừng kể. Từ đó bạn giữ bí mật **giùm tình địch**.
3. **Đáy ở hẹn 7**, giữa quán: Emma biết cả hai người đàn ông đều biết và đã quyết định thay cô. Cô giận hai người như nhau. Cô nói thẳng, to, rồi đi rửa chén (tính nóng của cô).
4. Hậu quả nhìn thấy được: **sáng thứ Hai không có sữa**. Làm lành bằng việc tay chân ở trang trại, không bằng lời xin lỗi hay.
5. Tin nhắn thoại của bà vẫn là đỉnh cảm xúc (hẹn 9), nhưng giờ có một cái bẫy: hai người đàn ông tử tế lại định quyết định thay cô lần nữa, bằng cách để cô nghe một mình.
6. **Kết:** Ben vẫn là bạn, giao sữa bảy giờ thay vì sáu. Không ai "thắng" Emma. Hợp với đám cưới đã có (Ben huýt sáo to nhất).

**Khác ba tuyến kia ở chỗ:** người thứ ba yêu cô ấy, và lỗi của bạn là *im lặng*.

**Nguồn canon:** Ben mang sữa, "Ben's always at the door", cái điện thoại cũ cắm sạc, tin nhắn của bà, "All you ever get is what's left" (`data/romance/cafe.ts`); Ben giao bột, lấy bánh trừ tiền (chuyện phố). **Mới bịa:** Ben yêu Emma. Tao tìm trong dữ liệu, không thấy đàn ông nào trong thị trấn thầm thích ai. Tuyến hẹn hò riêng của Ben chỉ dành cho người chơi nữ, nên không chạm nhau. Không đụng tới bí mật riêng của Ben (thẻ ghi câu đùa, nợ tiệm).

## 2. Bảy buổi hẹn

### Hẹn 4: năm giờ sáng · quán (`cafe`, có sẵn) · **Ben nói**
- **Giữ** phần bánh nướng, bột mì, "That's a muffin, not a swimming pool", ngăn kéo có điện thoại cũ. **Thêm:** sáu giờ Ben vào thật, gặp bạn mặc tạp dề. "Oh. You're… here. At six. In an apron." Anh vui hơi quá. Bạn với tay về ngăn kéo thì Ben nói trước Emma: "Not that one. She doesn't like people in that one."
- **Muốn gì:** Ben muốn vẫn là người đầu tiên cô gặp mỗi sáng.
- **Chọn:** hỏi Emma về cái điện thoại (0) · bảo Ben "You know this place better than I do" (+10, Ben: "I just know where stuff is.") · đùa "Do you live here, Ben?" (−5, Emma cười, Ben cười sau một nhịp; cờ `ben-stung`).
- **Câu khóa (Emma):** "I can't let him stand out in the cold." Bẫy *can*: "Good. He'll be fine out there." Nghe ngược thì Ben đứng ngoài thêm một lúc, sữa đóng đá.
- **Cơ chế:** dòng `other`, `choice` + `hear`, `sets`. Có sẵn.

### Hẹn 5: tối thứ Sáu chơi bài ở tiệm Ben · `shop` (đổi từ vườn cây) · **Ben, Leo nói**
- Emma nghỉ được hai tiếng ("Two hours. That's the deal" giữ lại, Joss trông quán). Ben đố vui "Who knows Emma best?" cho bạn đấu với anh. Anh trả lời hết: mật ong, ba quả chanh, ghét latte. Leo cười, rồi thôi cười: "Ben. Buddy. Let him have one."
- **Chọn:** ganh đua (−5) · nhận thua "He's got years on me. I'll catch up." (+15) · hỏi "How do you know about the phone?" (0; Ben: "The charger died. I sold her a new one. That's all."; cờ `phone-ben`).
- **Câu khóa (Emma), lúc về:** "He won't say it, but he likes you." Bẫy *will*: "Good. I'd like to hear him say it."
- **Cơ chế:** có sẵn. `shop` đã có điểm đứng.

### Hẹn 6: ngày nghỉ ở hồ · `lake` (có sẵn) · **Ben nói (thì thầm)**
- Bạn đọc sách, Emma ngủ trên ghế (**giữ** câu tiệm bánh, "I fall asleep every time I open this book"). Ben tới đưa hóa đơn bột mì. "Don't wake her." Anh đứng nhìn hơi lâu. "You ever wonder why the milk's never late?" Rồi: "Don't. Don't say anything. And don't tell her, okay?"
- **Chọn 1:** "I won't say a word." (0, cờ `ben-promise`) · "You should tell her yourself." (+10; Ben: "Yeah. I should do a lot of things.") · "She'd want to know, Ben." (+5).
- Emma dậy: "What did I miss?" **Chọn 2:** "Nothing. Ben brought the bill." (0 điểm, nhẹ như không, cờ `ben-cover`) · "Ask Ben." (+5, cờ `ben-nudge`; Emma: "About what? The flour?").
- Không câu nào báo là sai. Giá phải trả nằm ở hẹn 7.
- **Cơ chế:** hai `choices` trên trục chính, `sets`. Có sẵn. Không có câu khóa (người nói chính là Ben, xem mục engine).

### Hẹn 7: thứ Sáu ăn tối ở quán · `cafe` · **Ben nói** · **có kết xấu** → viết đủ ở phần 3
- Ben báo thứ Hai sẽ có người khác giao sữa. Emma hỏi vì sao, và thấy hai người nhìn nhau.
- **Kết xấu:** cờ `cafe-out`, bị đuổi ra ngoài cùng Ben. **Đường về:** hẹn 8.

### Hẹn 8: fifteen / fifty · trang trại (`FARM`, đổi từ quán) · chỉ hai người, **không có người thứ ba**
- 5 giờ sáng. Không ai giao sữa nên phải tự đi lấy. Nếu `cafe-out`: cô không gọi, bạn tự tới; "I didn't ask you to come." / "I know. You need somebody to carry it." Nếu không: cô nhắn một chữ: "Milk."
- **Câu khóa:** "Get fifteen. I'm paying." Bẫy *fifty*: "Fifty. Got it. That's a lot of milk." Nghe nhầm thì có năm mươi chai: cả thị trấn ăn bánh gạo sữa ba ngày, Emma cười lần đầu từ thứ Sáu. Mất điểm, được một chuyện đùa (cờ `fifty`, quay lại ở hẹn 10).
- Trên thùng xe cô kể chuyện bà: **giữ nguyên** ba câu cũ của hẹn 7 ("One Friday night she called, and I let it ring" …). Rồi về Ben, cộc lốc: "I went to see him. No, I'm not telling you what he said. That's his."
- **Chọn:** "When you're ready, I'll listen to it with you." (giữ, +20) · "What did he say?" (−10; "Did you hear me? It's his.") · im lặng, bê sữa (+10).
- **Cơ chế:** có sẵn, dòng `if: 'cafe-out'`.

### Hẹn 9: tin nhắn của bà · `PIER` (có sẵn) · **Ben nói** · **có kết xấu**
- Điện thoại cũ sập nguồn. Chỉ một người còn giữ sợi cáp đó. Ben ra tới cầu, thở hổn hển: "Wrong one, wrong one… this one." Lần đầu hai người gặp lại. "How's the milk?" "Heavy."
- **Câu khóa (Emma):** "I can't listen to it on my own." Bẫy *can*: "Of course. Take all the time you need. We'll be at the shop." Ben cũng nghe ra đúng như vậy: "Yeah, let's give her a minute." Hai người lại tử tế, lại sai.
- **Nghe đúng:** cô nắm tay bạn; Ben tự lui: "That's me, then. Shop's open." **Giữ nguyên** tin nhắn: "No rush, honey…", "The cafe can wait an hour", "It always does. I just called to say I'm proud of you."
- **Kết xấu:** cô gật, ngồi một mình với cái máy, không bấm. Cờ `not-played`. **Đường về:** đầu hẹn 10.
- **Cơ chế:** có sẵn (`rejoin: 'end'`, cờ). Chọn của hẹn 9 không có `then` dài.

### Hẹn 10: đóng cửa chiều Chủ nhật · `cafe` (có sẵn) · **Ben nói**
- Nếu `not-played`: mở đầu bằng cái điện thoại trên bàn. "I sat there for an hour. I didn't want a minute. I wanted you." Rồi hai người nghe (cùng nội dung tin nhắn). Sau đó như mọi đường.
- **Giữ** phần lớn: "You're closed? On a Sunday?", "I love you. I was always too busy to say it", ba câu trả lời. **Đổi** Ben ở cửa kính: "Emma? Are you open? I just need one muffin!" thành có thêm "I'm doing seven o'clock now. I sleep in. It's great." Emma mở cửa đưa bánh, rồi đóng lại.
- Nếu `fifty`: "And no milk, please. I'm good on milk."
- Không thể kết xấu. "I love you" luôn tới.

| Hẹn | Nơi | Người thứ ba nói | Có thể tệ | Khác nhánh |
|---|---|---|---|---|
| 4 | quán | Ben | | `ben-stung` |
| 5 | tiệm Ben | Ben, Leo | | `phone-ben` |
| 6 | hồ | Ben | | `ben-promise`, `ben-cover`, `ben-nudge` |
| **7** | quán | Ben | **có** | `cafe-out` |
| 8 | trang trại | | | `fifty` |
| 9 | cầu câu | Ben | **có** | `not-played` |
| 10 | quán | Ben | | |

## 3. Viết đủ: hẹn 7, "Whose milk is it?"

**Ở đâu:** quán, tối thứ Sáu, khách vừa về hết. 🔒 = câu bị giấu chữ khi hỏi. Tên tập không hiện lúc chơi.

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| 1 | (kể) | | Bữa tối thứ Sáu vừa tan. Ben đeo tạp dề rửa chén, dù không ai nhờ. | |
| 2 | Ben | So, uh, somebody else is gonna bring your milk. From Monday. | À, ờ, từ thứ Hai sẽ có người khác mang sữa cho bà. | |
| 3 | Emma | What do you mean, somebody else? Are you sick? | Người khác là sao? Ông ốm à? | |
| 4 | Ben | No, no. You've got a guy who gets up at five now. You don't need two. | Không, không. Giờ bà có người dậy lúc năm giờ rồi. Đâu cần tới hai người. | |
| 5 | Emma | Ha ha. Seriously, though. | Ha ha. Nói thật đi. | |
| 6 | Ben | Yeah. That was the serious one. | Ừ. Câu đó là thật đấy. | |
| 7 | Emma | Okay, why are you looking at him? Why is he looking at you? | Khoan, sao ông nhìn anh ấy? Sao anh ấy nhìn ông? | |

**Chọn 1** (sau dòng 7) — *Emma đặt cái khăn xuống. Bạn làm gì?*

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| A | Bạn | Tell her, Ben. | Nói đi, Ben. | +10 |
| A.1 | Ben | Every morning, Emma. Rain, snow, whatever. It was never about the milk. | Sáng nào cũng vậy, Emma. Mưa, tuyết, gì cũng tới. Có bao giờ là vì sữa đâu. | |
| B | Bạn | He's in love with you, Emma. | Ben yêu em đấy, Emma. | −5 (nói thay người ta) |
| B.1 | Ben | Wow. Okay. I was gonna do that. | Chà. Được rồi. Tôi đang định tự nói mà. | |
| B.2 | Emma | I didn't ask you. I asked him. | Em có hỏi anh đâu. Em hỏi Ben. | nhìn bạn |
| C | Bạn | Nobody's looking at anybody. Who wants cake? | Có ai nhìn ai đâu. Ai ăn bánh không? | đùa, −10 |
| C.1 | Emma | Don't. I've got one of those already. | Thôi. Em có sẵn một người như thế rồi. | |
| C.2 | Ben | It's me, Emma. Okay? It's not about the milk. It's me. | Là tôi, Emma. Được chưa? Không phải chuyện sữa. Là tôi. | |

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| 8a | Emma | At the lake I said, what did I miss? And you said, nothing. | Hôm ở hồ em hỏi em lỡ mất gì. Anh bảo không có gì. | `if: ben-cover` |
| 8b | Emma | "Ask Ben." That's what that was. I thought it was the flour bill. | "Hỏi Ben đi." Thì ra là chuyện này. Em cứ tưởng tiền bột. | `unless: ben-cover` |
| 9 | Emma | I'd have told you. That same night, I'd have told you. | Là em thì em đã kể anh rồi. Ngay tối hôm đó, em đã kể rồi. | 🔒 |

**Chọn 2** (sau dòng 9, `hear`) — *Bạn đáp thế nào?* Người Việt hay nuốt mất "'d have", còn lại "I told you… that same night": thành ra cô ấy **đã** kể. Câu bẫy là lời xin lỗi rất tử tế cho nghĩa đó.

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| D | Bạn | I know you would. I should've. | Anh biết là em sẽ kể. Đáng ra anh cũng phải thế. | ✔ +20 |
| D.1 | Emma | Yeah. You should've. | Ừ. Đáng ra phải thế. | |
| D.2 | (kể) | | Cô tháo tạp dề khỏi cổ Ben, gấp lại, gấp thêm lần nữa. | |
| D.3 | Emma | Go home. I'm not throwing you out. I've just got a lot of plates. | Anh về đi. Em không đuổi đâu. Tại em còn nhiều đĩa quá. | |
| D.4 | (kể) | | Ben đi trước. Lần đầu bạn thấy anh đi mà không huýt sáo. | hết cảnh |
| E | Bạn | You told me? I'm so sorry. I must've forgotten. | Em kể rồi á? Anh xin lỗi. Chắc anh quên mất. | ✘ −5 |
| E.1 | Emma | No. I would have told you. Would have. If it was me. | Không. Em nói là em sẽ kể. Nếu là em. | `careful` |
| F | Bạn | He asked me not to say anything. | Ben nhờ anh đừng nói. | ○ −10 |
| F.1 | Ben | I did. That one's on me. | Đúng thế. Cái đó lỗi tôi. | |
| F.2 | Emma | Oh, it's on both of you. Did you two have a meeting? | Ồ, lỗi cả hai. Hai người họp với nhau rồi à? | |
| F.3 | Emma | Out. The pair of you. Leave the apron. | Ra ngoài. Cả hai. Để cái tạp dề lại. | `cafe-out`, `rejoin: end` |

**Sau E** (`then`, một tầng):

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| E.a | Bạn | You would have. And I didn't. | Em thì sẽ kể. Còn anh thì không. | +10 |
| E.a1 | Emma | No. You didn't. Go home, okay? I've got plates. | Ừ. Anh thì không. Anh về đi nhé? Em còn đống đĩa. | hết cảnh |
| E.b | Bạn | Well, now you know. So it's fine, right? | Thì giờ em biết rồi. Vậy là ổn, đúng không? | −10 |
| E.b1 | Ben | Oh, buddy. No. | Ôi, ông bạn. Đừng. | |
| E.b2 | Emma | Out. Both of you. And take your milk. | Ra ngoài. Cả hai. Mang sữa của ông về luôn. | `cafe-out`, `rejoin: end` |

**Cố ý:** không ai nói "I feel betrayed". Ben nói thật bằng giọng đùa nên không ai tin; Emma nói về đĩa. Cô không trả lời lời tỏ tình của Ben trước mặt bạn, và bạn không bao giờ được biết cô đã trả lời gì.

## 4. Giá và phần giữ lại

**Câu có tiếng, bảy buổi, tính cả mọi nhánh** (hẹn 7 đếm thật, còn lại ước lượng):

| | Emma | Bạn | Ben | Leo | Cộng |
|---|---|---|---|---|---|
| Hẹn 4 | 11 | 6 | 5 |  | 22 |
| Hẹn 5 | 8 | 6 | 6 | 3 | 23 |
| Hẹn 6 | 8 | 9 | 7 |  | 24 |
| Hẹn 7 | 15 | 8 | 8 |  | 31 |
| Hẹn 8 | 14 | 9 |  |  | 23 |
| Hẹn 9 | 14 | 7 | 5 |  | 26 |
| Hẹn 10 | 12 | 6 | 2 |  | 20 |
| **Cộng** | **82** | **51** | **33** | **3** | **169** |

- **Giữ:** hẹn 4 (gần hết), câu sách ở hẹn 6, chuyện bà của hẹn 7 cũ (dời sang 8), toàn bộ tin nhắn ở 9, hầu hết hẹn 10.
- **Viết lại:** 5, 6 (nửa sau), 7, 8, nửa đầu 9.
- **Bỏ:** ngày làm lụng rã rời với cái tay đứt và tấm biển (hẹn 8 cũ), vườn táo giấu điện thoại (hẹn 5 cũ), Joss giao cái bánh lúc sáu giờ. Hai câu ở hẹn 9 và 10 nhắc chuyện cũ đó ("Even after I yelled at you", "Then turn the sign") phải bỏ theo.
- **Khi làm thật phải sửa theo:** `personas.ts` (Emma biết gì ở mốc 4–10), phiếu tóm tắt trong docs/town.md §15, bản dịch, `places.ts`, bài kiểm tra về `cafe-date-8-c`.

## 5. Engine

Không cần engine mới để chơi được; hẹn 7 có 31 câu tính cả nhánh, trần hiện nay là 26. Ba món chung cho cả bốn tuyến (Ben **đứng trong cảnh 3D**, tâm trạng sau buổi hẹn hỏng, câu khóa của người thứ ba) ghi ở [bản tóm tắt](dates-drama-summary.md).
