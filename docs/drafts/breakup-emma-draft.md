# Drama chia tay: nháp Emma (owner duyệt 2026-12-17)

Chưa viết code, chưa tạo clip, chưa commit. Đây chỉ là nháp lời thoại và nhánh để mày duyệt giọng và cách rẽ trước. Mày OK thì tao mới làm Mia và các người còn lại theo đúng khuôn này.

## 1. Hôm nay nó ra sao, và nháp này đổi gì

- Bây giờ bấm "Chia tay" chỉ có một hộp `window.confirm` ("Chia tay thật à? Một tuần sau mới tỏ tình được với người khác."), rồi xong, không có cảnh nào (`LovePanel.tsx`, `begin()`, `kind: 'break-up'`).
- Nháp này: sau khi mày xác nhận, vào **một cảnh thật** tại quán (Emma sau quầy, quán vãn khách). Mày chọn **lý do**, Emma phản ứng **khác nhau theo độ thân** (có cờ `BOND_LOW_FLAG` sẵn, độ thân < 40%) và theo lý do. Có một lựa chọn thứ hai: mày rời đi thế nào. Sau cảnh: Emma nhắn đúng một tin, người trong thị trấn bàn tán, và Emma vẫn ở quán nhưng đổi cách nói chuyện.
- Giữ nguyên luật hiện có: một tuần sau mới tỏ tình được với người khác. Chia tay vẫn là quyết định của mày, game không phạt thêm gì, không có thanh điểm, không có ghi chú chấm điểm (đúng quyết định của mày ngày 2026-12-10: không spoil, không ghi chú).
- Tên cảnh trung tính khi đang chơi: "Trò chuyện với Emma" (không để lộ chia tay trong tên). Tên thật chỉ hiện ở Kỷ niệm.

## 2. Giọng Emma (rút từ các cảnh đã có)

Ấm, hay trêu, nói thẳng, gọi bạn là "you" ("Hey, you!"), tiếng Việt xưng em/anh. Chủ quán cà phê nên hay có chi tiết quán: bảng "CLOSED", khăn lau quầy, máy pha cà phê. Tiếng Anh ngắn, đời thường, B1, có rút gọn (I'm, don't, didn't, kinda, gonna) để khớp mục đích học nối âm. Không câu nào có nội dung tình dục hay bạo lực. Chia tay buồn nhưng lành mạnh, không ai bị hạ nhục.

## 3. Cảnh (đúng khuôn `RomanceScene`: 5–9 dòng + hai lựa chọn)

**Bối cảnh (vi):** Quán đã vãn khách. Emma đang lau quầy, thấy bạn đứng ở cửa mà không gọi gì.

### Mở đầu (ai cũng nghe như nhau)

| # | Ai | English | Việt |
|---|---|---|---|
| 1 | Emma | "Hey, you. You haven't ordered. That's not like you." | Này anh. Anh chưa gọi gì. Không giống anh chút nào. |
| 2 | Bạn | "I need to talk to you. It's serious." | Anh cần nói chuyện với em. Chuyện nghiêm túc. (dùng chung cho cả 11 người, không có tên) |
| 3 | Emma | "Sure. Let me turn the sign around." | Được. Để em lật bảng đóng cửa. |
| 4 | (kể) | Emma lật tấm bảng sang "CLOSED", ngồi xuống đối diện bạn, hai tay đặt trên bàn. | |
| 5 | Emma | "Okay. I'm listening. What's going on?" | Rồi. Em nghe đây. Có chuyện gì thế? |

### Lựa chọn 1: lý do ("Bạn nói với Emma thế nào?")

Không có đúng hay sai; đây là quyết định của mày. Ba lựa chọn đều nói rõ, không ai bị gài.

- **A. Không hợp** — Bạn: "I don't think we're right for each other." / Anh nghĩ hai đứa không hợp nhau.
- **B. Cãi nhau nhiều** — Bạn: "We keep fighting. I'm tired of it." / Mình cứ cãi nhau hoài. Anh mệt rồi.
- **C. Có người khác** — Bạn: "There's someone else. I'm sorry." / Có người khác rồi. Anh xin lỗi.

### Phản ứng của Emma: theo lý do × độ thân

Độ thân cao = dòng `unless: BOND_LOW_FLAG` (sốc, níu kéo). Độ thân thấp = dòng `if: BOND_LOW_FLAG` (lạnh, nhẹ nhõm).

**A. Không hợp**

*Thân cao (sốc, xin ở lại):*
1. "Wait. What? We were fine last week." / Khoan. Gì cơ? Tuần trước mình còn ổn mà.
2. "Is this about something I did? Tell me. I can change it." / Có phải vì em làm gì không? Nói đi. Em sửa được mà.
3. "Please don't do this. Not like this." / Đừng làm vậy. Đừng như thế này.
4. Bạn: "It's not you. I'm sorry." / Không phải tại em. Anh xin lỗi.

*Thân thấp (lạnh, nhẹ nhõm):*
1. "...Yeah. I kind of felt that coming." / ...Ừ. Em cũng đoán được phần nào.
2. "We stopped really talking a while ago, didn't we?" / Mình thôi nói chuyện thật lòng từ lâu rồi, đúng không?
3. "Thanks for telling me to my face." / Cảm ơn anh đã nói thẳng với em.

**B. Cãi nhau nhiều**

*Thân cao:*
1. "I know. I hate it too. So let's fix it, not end it." / Em biết. Em cũng ghét thế. Vậy mình sửa nó, đừng kết thúc.
2. "Give me one more chance. Please. Just one." / Cho em thêm một cơ hội. Làm ơn. Chỉ một thôi.
3. Bạn: "I've thought about it a lot. I'm sorry." / Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.

*Thân thấp:*
1. "Honestly? Me too. It's exhausting." / Nói thật nhé? Em cũng vậy. Mệt lắm.
2. "Maybe we're better apart than like this." / Có khi xa nhau còn hơn như thế này.
3. "I don't want to hate you. So... okay." / Em không muốn ghét anh. Nên... được thôi.

**C. Có người khác** (giận và tổn thương, nhưng không chửi bới)

*Thân cao:*
1. "Someone else? Since when?" / Người khác? Từ bao giờ?
2. "I trusted you. I really did." / Em đã tin anh. Thật lòng đấy.
3. "Don't say sorry. Just... don't." / Đừng xin lỗi. Chỉ là... đừng.
4. (kể) Emma siết chặt chiếc khăn lau quầy, mắt nhìn xuống bàn.

*Thân thấp:*
1. "...Wow. Okay." / ...Ồ. Được rồi.
2. "At least you were honest. I'll give you that." / Ít ra anh nói thật. Em công nhận chuyện đó.
3. "Please go. I need a minute." / Anh đi đi. Em cần chút yên tĩnh.

### Lựa chọn 2: bạn rời đi thế nào

(Chọn xong thì Emma nói một câu, cũng theo độ thân.) Lựa chọn này quyết định giọng tin nhắn của Emma ở phần 4 (không có điểm, không ghi chú).

- **Nhẹ nhàng** — Bạn: "Take care of yourself." / Giữ gìn sức khỏe nhé. (không có tên người: dùng chung cho cả 11 người, tạo clip một lần)
  - Thân cao: "You too. Really." / Anh cũng vậy. Thật đấy. (với lý do C: "...You too." / ...Anh cũng vậy.)
  - Thân thấp: "You too." / Anh cũng vậy.
- **Mong vẫn là bạn** — Bạn: "I hope we can still be friends someday." / Anh mong một ngày nào đó mình vẫn là bạn.
  - Thân cao: "Maybe. Not today." / Có thể. Nhưng không phải hôm nay.
  - Thân thấp: "Ask me again in a while." / Một thời gian nữa hỏi lại em.
  - (Không hiện khi lý do là C: nói "vẫn là bạn" lúc có người khác nghe sai chỗ. Với C chỉ có hai lựa chọn.)
- **Lặng lẽ đi** — (hành động `leave`, không lời): (kể) Bạn đứng dậy, cúi đầu, đẩy cửa ra. Emma nhìn theo cánh cửa đang khép lại.

*Tùy chọn (nếu mày muốn có việc nghe):* ở lựa chọn 2, giấu chữ và nghĩa câu cuối của Emma ("hear") cho tới khi chọn, như các cảnh rẽ nhánh khác. Ví dụ câu "Do you want me to say it's fine? Because it's not." Tao đề xuất bỏ vì ở cảnh chia tay mày nên được chọn theo ý mình, không bị chấm đúng/sai.

## 4. Sau cảnh

**Emma nhắn đúng một tin** (Nhắn tin đã có tin của người cũ cách 3–5 ngày game; đây là tin đầu tiên của cô ấy, AI viết theo giọng và độ thân, tao chỉ cho nó khung ý):

- Thân cao, lý do A/B: nhẹ, hơi buồn, không níu. Ý: "Em ổn. Chủ yếu là ổn."
- Thân thấp, lý do A/B: lịch sự. Ý: "Không giận. Quán vẫn mở nếu anh muốn uống cà phê."
- Lý do C: ngắn, lạnh. Ý: "Em không kể với ai đâu. Nhưng thị trấn nhỏ lắm." (không hứa hẹn quay lại)

**Người trong thị trấn bàn tán** (Grace và Ben ở bàn góc; 2 dòng, đổi theo lý do; nói vài ngày):

| Lý do | Ai | English | Việt |
|---|---|---|---|
| A/B | Grace | "Poor Emma. She hasn't touched her own coffee all week." | Tội Emma. Cả tuần nay cô ấy không đụng tới ly cà phê của mình. |
| A/B | Ben | "These things happen. Give her time." | Chuyện này hay xảy ra. Cho cô ấy thời gian. |
| C | Grace | "Did you hear? He left Emma for someone else." | Nghe chưa? Anh ấy bỏ Emma vì người khác. |
| C | Ben | "Let's not say too much. It's their business." | Đừng nói nhiều. Là chuyện của họ. |

**Emma ở quán trong 7 ngày chờ, lý do A/B** (3 câu khi mày vào quán; mỗi lần một câu, không lặp):

1. "Latte, two sugars, right? ...Sorry. Old habit." / Latte, hai đường, đúng không? ...Xin lỗi. Thói quen cũ.
2. "It's fine. You're a customer. Customers are welcome." / Không sao. Anh là khách. Khách thì được chào đón.
3. "Table by the window's free. I'll bring it over." / Bàn cạnh cửa sổ còn trống. Em mang ra cho.

**Emma ở quán trong 7 ngày chờ, lý do C** (không tử tế, không quan tâm mày):

1. "What can I get you?" / Anh dùng gì?
2. "Table's free. I'll bring the order. Please don't talk to me about it." / Bàn còn trống. Em mang ra. Làm ơn đừng nói với em chuyện đó.
3. "I'm working. I'll talk when I'm ready." / Em đang làm. Khi nào sẵn sàng em sẽ nói.

Hết 7 ngày thì Emma quay về nói chuyện bình thường như người quen cũ (đường quay lại đã có sẵn), không tự động hòa lại.

## 5. Tiếng và công

- **Đếm clip của Emma (đếm đúng từ bảng trên):** mở đầu 3 dòng; phản ứng 17 dòng (A 3+3, B 2+3, C 3+3); câu đáp lựa chọn 2: 4 dòng; ở quán trong 7 ngày: 3 dòng (A/B) + 3 dòng (C). Tổng **31 dòng của Emma** (gồm câu "...You too." riêng cho lý do C). Thêm 4 dòng bàn tán của Grace và Ben (giọng cũ đã có), và các dòng của bạn (1 + 3 + 2 + 3, khoảng 9 dòng, giọng nhân vật của mày: dùng chung cho cả 11 người, chỉ tạo một lần). Vậy Emma cần **35 clip** (31 + 4), và 9 dòng của bạn chỉ tạo một lần.
- Nhân với 11 người: khoảng **350 clip** (11 × 31 + 9). Theo `--bundle` 5 clip một gói và 10 request/ngày thì khoảng 7 ngày. Trong lúc chưa có clip thì dùng giọng trình duyệt như mọi cảnh mới. Tao sẽ báo trước khi gen, không tự chạy.
- Số này chưa tính 357 clip còn tồn ở ghi chú pending (cộng dồn thì lâu hơn).
- English cho phần nghĩa tiếng Việt: thêm vào i18n qua `i18n-scan` như thường lệ.
- Mày có thể bớt 1 nhánh cho mỗi người (ví dụ bỏ lựa chọn "mong vẫn là bạn") để ra ít clip hơn.

## 6. Câu hỏi cho mày

1. Giọng Emma ổn chưa? (tao cố tránh làm cô ấy quá bi lụy hay quá lạnh.)
2. Ba lý do (không hợp, cãi nhau, có người khác) đủ chưa, hay muốn thêm một lý do?
3. Có muốn cảnh qua điện thoại như một phương án (thay vì gặp mặt) không?
4. Lý do C hiện có "người khác": đây là mày bỏ Emma vì người khác. Mày có muốn dân thị trấn nói nặng hơn không, hay để nhẹ như trên?
5. OK thì tao làm Mia tiếp theo (đúng như mày chốt ngày 2026-12-15), rồi tới 9 người còn lại.
