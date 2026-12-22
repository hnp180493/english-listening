# Hẹn 4–10 của Kim: "I'd tell you if I could" (nháp, chờ owner duyệt, 2026-12-22)

Chưa viết code, chưa đụng dữ liệu game, chưa tạo clip. Hẹn 1–3 giữ nguyên từng chữ. Bốn tuyến và câu hỏi chung: [dates-drama-summary.md](dates-drama-summary.md). Lời do model viết, chưa có người bản xứ nào đọc, và **chi tiết y khoa chưa ai có chuyên môn xem**.

## 1. Mạch truyện

1. **Rắc rối: một bí mật nghề nghiệp về người bạn thương.** Grace, hàng xóm của bạn ("You're like family now, dear"), bị tim. Kim biết, Grace bắt hứa đừng nói với ai, nhất là bạn.
2. Bạn chỉ thấy Kim im bặt, gấp hồ sơ, từ nhà Grace ra lúc chín giờ tối, và nói dối rất dở. Đoán gì thì đoán, chưa đủ để biết.
3. **Vỡ ở hẹn 6**, giữa chợ: Grace khuỵu xuống, và Kim biết viên thuốc nằm túi nào.
4. Kim **không sai**. Cô không xin lỗi, vì lần sau cô vẫn làm vậy. Câu hỏi của tuyến này: bạn có sống được với một người mà có những thứ cô ấy sẽ không bao giờ kể?
5. Hẹn 7 đổi vai: Grace nhờ **bạn** giấu Kim một chuyện. Hẹn 8–9: ông Walsh từng bắt cô hứa đừng cho vợ biết ông nặng cỡ nào, và lời hứa đó có giá.
6. **Kết:** Grace khỏe, cầm điện thoại giùm một tối (giữ nguyên hẹn 10). Bạn không hỏi Grace nói gì. Kim tự hỏi "How are you?".

**Khác ba tuyến kia ở chỗ:** không có tình địch, không ai làm sai, và người thứ ba đang cần cứu. Đáy tới giữa tuyến, nửa sau là học cách tin.

**Nguồn canon:** cái giỏ trái cây, ông Walsh, câu "How are you?" (`data/romance/clinic.ts`); Grace là y tá bốn mươi năm, ngồi quầy phòng khám ngày thứ Năm (docs/city.md §11). **Mới bịa:** tim của Grace, lời hứa với ông Walsh. Bà Walsh vẫn chỉ được kể. **Không** hé lỗi năm đầu của Kim (tập vàng).

## 2. Bảy buổi hẹn (+ một cảnh bù)

### Hẹn 4: đổi ghế · `clinic` (có sẵn) · **Grace nói**
- **Giữ** trò bạn khám cho bác sĩ và cái giỏ rỗng. **Thêm:** cuối giờ Grace ló vào, thấy bạn, đổi giọng: "Oh! Don't mind me, dear. I was only bringing the keys." Bà không mang chìa khóa nào. Kim gấp một tập hồ sơ.
- **Câu khóa (Kim):** "I'd tell you if I could." Bẫy *I'll*: "Great. Tell me over dinner." Nghe đúng: "Then I won't ask." (cờ `no-ask`).
- **Cơ chế:** `other`, `hear`, `sets`. Có sẵn.

### Hẹn 5: chín giờ tối · trước nhà Grace (`home`, đổi từ hồ) · **Grace, Sam nói**
- Bạn hẹn Kim ăn tối, cô trễ một tiếng. Sam đi ngang: "Doctor? Saw her. Grace's." Cô bước ra từ cửa nhà Grace với cái túi. "Roses. We were… doing roses." Tối om. Grace từ cửa: "She's got a lovely hand with them, dear. Good night!"
- **Chọn:** "At nine o'clock? In the dark?" (−5; Kim: "They're night roses." Rồi: "Please don't.") · "Your dinner's cold. Come on." (+15) · gõ cửa hỏi Grace (−10; Grace: "What did she say? …Roses. Yes. Roses."; cờ `grace-pushed`).
- **Kéo dài từ cũ:** câu "I always say that, and then I go check again" (Oscar) chuyển sang đây, giờ nói về ai thì cô không nói.
- **Cơ chế:** có sẵn; `home` đã là một chỗ trong thị trấn, cần thêm vào `SCENE_SPOTS` (dữ liệu).

### Hẹn 6: thứ Năm ở quảng trường · `PLAZA` · **Grace, Sam nói** · **có kết xấu** → viết đủ ở phần 3
- Grace khuỵu xuống. Bạn phải nghe đúng lệnh của Kim lúc gấp. Rồi bạn hiểu là cô đã biết.
- **Kết xấu:** cờ `kim-shout`. **Đường về:** cảnh bù 6b.

### Cảnh bù 6b: ghế ngoài phòng khám · `clinic` · chỉ khi `kim-shout` · **Kim, ngắn**
- Mười giờ đêm, đèn còn sáng. Cô ra ngồi cạnh. "I'm not going to say sorry." "I know." "So why are you here?"
- **Chọn:** "I brought tea. That's all." (+15) · "I'm the one who's sorry." (+10; "You were scared. I've seen scared.") · "You could've told me something." (−5; "No. I couldn't. That's the job." nhưng cô không đứng dậy).
- Năm sáu câu, không thể kết xấu, đường nào cũng sang 7.
- **Cơ chế:** `if` cấp cảnh có sẵn. Bài kiểm tra "đúng bảy buổi" phải nới.

### Hẹn 7: đêm trực · trong `clinic` · **Grace nói**
- Grace nằm lại một đêm, dặn chuyện trà: "Not from the machine, dear. I'm ill, not desperate." Kim đi pha. Grace nói nhỏ với bạn: "She cried, you know. In my kitchen, over the onions. Don't you tell her I told you."
- Kim quay lại: "What did she say?" **Chọn:** "I can't tell you." (+20; Kim im, rồi cười tới chảy nước mắt: "Oh, that's… okay. Okay. That's fair.") · "She said you cried." (−15; cờ `told-kim`; Grace: "Well, that's the last secret *you're* getting.") · "Nothing. Tea, she wants tea." (+5; "You're a terrible liar. Worse than me.").
- Cảnh ấm nhất tuyến, và là chỗ bạn **hiểu** Kim mà không ai giảng.
- **Cơ chế:** có sẵn. Câu của Grace muốn làm câu khóa thì cần engine mới; ở đây không cần.

### Hẹn 8: ông Walsh · bãi biển (`beach`, chuyển từ hẹn 7 cũ) · chỉ hai người
- **Giữ** năm câu cũ về ông Walsh. **Thêm:** "He made me promise. She thought it was a cough. She was making plans for the spring." Bà gửi giỏ trái cây cảm ơn mỗi năm, vì bà không biết.
- **Câu khóa:** "Next time, I wouldn't tell you. I'd want to. And I wouldn't." Bẫy *would*: "Thank you. That's all I needed to hear." Cô nhìn bạn, biết là bạn chưa nghe: "I said wouldn't."
- **Chọn khi nghe đúng:** "I know. I can live with that." (+20) · "Even if it's me?" (+10; "*Especially* if it's you."). Khác: "Did you break your promise? To Mrs. Walsh?" (0; "No. That's the problem.").
- **Cơ chế:** có sẵn.

### Hẹn 9: cổng vườn táo · `orchard` (có sẵn) · bà Walsh chỉ được kể · **có kết xấu**
- Kim tới nói thật với bà Walsh. Hai mươi phút rồi cô chưa bấm chuông.
- **Câu khóa:** "I'd rather you waited here." Bẫy *we*: "Sure. We'll wait together. No rush." Rất dịu, và sai: hai người đứng chờ tới khi đèn trong nhà tắt. Cô về không nói gì.
- **Nghe đúng:** bạn đứng ở cổng, chỉ thấy cửa mở (kể). Lâu. Cô ra, mắt đỏ, hai quả táo. **Giữ:** "I cried, and I'm still a doctor.", "Here, have an apple. That's not an order. It's a present." **Thêm:** "She knew. She knew the whole time. She didn't want *me* to feel bad."
- **Kết xấu:** cờ `walsh-late`. **Đường về:** đầu hẹn 10, sáng hôm đó cô tự đi một mình, và kể lại bằng đúng hai câu trên.
- **Cơ chế:** có sẵn (`rejoin: 'end'`).

### Hẹn 10: mười giờ mới được về · `lake` (có sẵn) · **Grace nói**
- **Giữ** gần hết. **Thêm** Grace ở đầu cảnh, chìa tay: "Phone. Come on, dear, hand it over." "Grace, if anything…" "I was doing this before you were born." Nếu `told-kim`: bà nói với bạn "And you, not a word." Nếu `no-ask`: Kim nói "You never asked me again. I noticed."
- **Giữ:** "How are you, Kim?" "I'm happy. And I'm in love with you."

| Hẹn | Nơi | Người thứ ba nói | Có thể tệ | Khác nhánh |
|---|---|---|---|---|
| 4 | phòng khám | Grace | | `no-ask` |
| 5 | nhà Grace | Grace, Sam | | `grace-pushed` |
| **6** | quảng trường | Grace, Sam | **có** | `kim-shout` → 6b |
| 7 | phòng khám, đêm | Grace | | `told-kim` |
| 8 | bãi biển | | | |
| 9 | vườn táo | (bà Walsh, kể) | **có** | `walsh-late` |
| 10 | hồ | Grace | | |

## 3. Viết đủ: hẹn 6, "Left pocket"

**Ở đâu:** quảng trường, trưa thứ Năm có chợ. 🔒 = câu bị giấu chữ khi hỏi. Ở đây nghe đúng hay sai đổi ngay việc tay bạn làm.

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| 1 | (kể) | | Chợ thứ Năm, nắng gắt. Grace bán hoa hồng bên đài phun nước. | |
| 2 | Kim | Grace, you're sitting in the sun. We talked about this. | Bà Grace, bà ngồi giữa nắng kìa. Mình nói chuyện này rồi mà. | |
| 3 | Grace | We talk about a lot of things, dear. Oh. Oh, how silly. | Mình nói nhiều chuyện lắm, cháu ạ. Ôi. Ôi, vớ vẩn thật. | |
| 4 | (kể) | | Giỏ hoa rơi. Grace túm lấy tay áo bạn, trượt dần xuống bậc đá. | |
| 5 | Kim | Okay, Grace, I'm here. {name}, she can't lie down. | Rồi, bà Grace, cháu đây. {name}, bà không nằm được đâu. | 🔒 |

**Chọn 1** (sau dòng 5, `hear`) — *Grace đang trượt khỏi tay bạn. Bạn làm gì?* Trong câu nói nhanh, "can't lie" chỉ còn khác "can lie" ở một nhịp nghẹn. Bẫy là việc ai cũng làm theo phản xạ.

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| A | Bạn | Lean on me, Grace. I've got you. | Bà dựa vào cháu này. Cháu đỡ bà rồi. | ✔ +20 |
| A.1 | Grace | You're very bony, dear. | Cháu xương xẩu quá. | |
| A.2 | Kim | Good. Just like that. Don't move. | Tốt. Đúng thế. Đừng nhúc nhích. | |
| B | Bạn | Here, Grace. Lie back on my coat. | Đây, bà Grace. Bà nằm lên áo khoác cháu. | ✘ −5 |
| B.1 | Kim | No, no! She can not lie down. Sit her up! | Không, không! Bà không nằm được. Đỡ bà ngồi dậy! | `careful` |
| C | Bạn | Tell me what to do! | Em bảo anh phải làm gì đi! | ○ 0 |
| C.1 | Kim | Get behind her. You're a chair now. | Ra sau lưng bà. Giờ anh là cái ghế. | |

**Sau B** (`then`, một tầng):

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| B.a | Bạn | Up we go, Grace. Nice and slow. | Mình ngồi dậy nào, bà Grace. Từ từ thôi. | +10 |
| B.a1 | Kim | There. Hold her there. | Đó. Giữ bà như thế. | |
| B.b | Bạn | But she needs to rest! | Nhưng bà cần nghỉ mà! | −5 |
| B.b1 | Kim | She needs to breathe. Move. | Bà cần thở. Tránh ra. | |

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| 6 | Kim | Left pocket. There's a little white box. Give me one. | Túi bên trái. Có cái hộp trắng nhỏ. Đưa em một viên. | |
| 7 | (kể) | | Đúng là có cái hộp. Grace ngậm viên thuốc, nhắm mắt. Môi bà hồng lại từ từ. | |
| 8 | Bạn | You knew which pocket. | Em biết là túi nào. | |
| 9 | Kim | Not now. | Không phải lúc này. | |

**Chọn 2** (sau dòng 9) — *Tay Grace vẫn nắm tay áo bạn. Bạn…*

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| D | Bạn | | (nắm tay Grace, không hỏi nữa) | `act: touch`, +15 |
| D.1 | Grace | Three weeks, dear. I made her swear. | Ba tuần rồi, cháu ạ. Bà bắt nó thề. | |
| D.2 | Kim | Grace, please don't talk. | Bà Grace, bà đừng nói nữa. | |
| D.3 | Grace | I'll talk if I like. Look at him, he's gone gray. | Bà thích thì bà nói. Nhìn nó kìa, mặt xám ngoét. | |
| D.4 | Sam | Bus is here. Everybody's off. | Xe tới rồi. Tôi mời khách xuống hết. | hết cảnh |
| E | Bạn | How long have you known? | Em biết bao lâu rồi? | 0 |
| E.1 | Kim | I can't talk to you about that. | Chuyện đó em không nói với anh được. | |
| F | Bạn | Somebody should've told me. | Đáng ra phải có người nói với anh chứ. | −10 |
| F.1 | Grace | It's my heart, young man. I'll tell who I like. | Tim của bà mà, chàng trai. Bà thích nói với ai thì nói. | |
| F.2 | Kim | Sam! Can you bring the bus round? | Sam! Anh đánh xe lại đây được không? | |
| F.3 | Sam | Already did. | Đánh rồi. | hết cảnh |

**Sau E** (`then`, một tầng):

| # | Ai | English | Việt | Ghi chú |
|---|---|---|---|---|
| E.a | Bạn | Okay. What does she need? | Được rồi. Giờ bà cần gì? | +10 |
| E.a1 | Kim | A ride. And her roses, or I'll never hear the end of it. | Một chuyến xe. Và hoa của bà, không thì bà nhắc em tới già. | |
| E.a2 | Sam | Bus is right there. | Xe ngay kia. | hết cảnh |
| E.b | Bạn | I walk past her door every day, Kim! You just let me? | Ngày nào anh cũng đi qua cửa nhà bà, Kim! Em cứ để vậy thôi à? | −15 |
| E.b1 | Grace | Don't you shout at her. | Đừng có quát nó. | |
| E.b2 | Kim | It's fine. Go home, {name}. I'm working. | Không sao. Anh về đi, {name}. Em đang làm việc. | `kim-shout`, `rejoin: end` |

**Cố ý:** Kim không giải thích, cũng không xin lỗi. Người duy nhất nói ra sự thật là Grace, vì đó là chuyện của bà. Sau cảnh này Grace không biến khỏi thị trấn: bà chỉ nằm lại phòng khám một đêm trong truyện.

## 4. Giá và phần giữ lại

**Câu có tiếng, tính cả mọi nhánh** (hẹn 6 đếm thật, còn lại ước lượng):

| | Kim | Bạn | Grace | Sam | Cộng |
|---|---|---|---|---|---|
| Hẹn 4 | 12 | 8 | 3 |  | 23 |
| Hẹn 5 | 8 | 7 | 4 | 2 | 21 |
| Hẹn 6 | 14 | 10 | 6 | 3 | 33 |
| Hẹn 6b | 7 | 5 |  |  | 12 |
| Hẹn 7 | 9 | 8 | 7 |  | 24 |
| Hẹn 8 | 14 | 7 |  |  | 21 |
| Hẹn 9 | 13 | 6 |  |  | 19 |
| Hẹn 10 | 9 | 6 | 4 |  | 19 |
| **Cộng** | **86** | **57** | **24** | **5** | **172** |

- **Giữ:** hẹn 4 (gần hết), chuyện ông Walsh (dời từ 7 sang 8), kết của vườn táo (9), gần hết hẹn 10.
- **Viết lại:** 5, 6, 7, và nửa đầu 9.
- **Bỏ:** Oscar sốt, Kim sốt và bát súp, bà Hall mất, "I was mad at you. You were right, though."
- **Khi làm thật phải sửa theo:** `personas.ts`, phiếu tóm tắt docs/town.md §15, bản dịch, `places.ts`. Người chơi có thể nghe Grace nói chuyện thường ở phố cùng tuần đó, nên câu ở phố của bà không được nhắc bệnh.

## 5. Engine

Chơi được bằng cái đang có, trừ bài kiểm tra "đúng bảy buổi" phải nới cho 6b, và trần 26 câu mỗi cảnh (hẹn 6 có 33 câu tính cả nhánh). Ba món chung ghi ở [bản tóm tắt](dates-drama-summary.md). Ở tuyến này việc cho Grace **đứng trong cảnh 3D** đáng nhất, và engine hiện không cho ai ngã: cú khuỵu chỉ nằm trong lời kể.
