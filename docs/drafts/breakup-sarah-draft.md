# Drama chia tay: nháp Sarah (owner duyệt 2026-12-17)

Chưa viết code, chưa tạo clip, chưa commit. Cùng khuôn với [Emma](breakup-emma-draft.md) và [Mia](breakup-mia-draft.md): mở đầu, chọn lý do, phản ứng theo độ thân (`BOND_LOW_FLAG`, dưới 40%), chọn cách rời đi, rồi một tin nhắn, dân thị trấn bàn tán, và 7 ngày chờ. Có tiếng Anh, nghĩa tiếng Việt, và bạn là **đàn ông** (Sarah là `courtedBy: 'male'`): Sarah xưng em, gọi bạn là anh.

## Sarah đau kiểu nào

**Biến chuyện chia tay thành một cuộc họp để khỏi vỡ.** Sarah lo liệu mọi thứ bằng lịch, danh sách, sổ tay: hỏi "một tuần tệ hay một tháng tệ", đòi hẹn giờ, rồi mới thấy mình không có kế hoạch nào cho chuyện này và vỡ ra. Khác Emma (im, lạnh) và Mia (nói nhiều, đùa rồi khóc): Sarah nói **gọn, thực tế, như biên bản**, và chỗ nào nó gãy là chỗ đau.

Chi tiết lấy từ đâu (chỉ những cái người chơi đã biết khi đã tỏ tình được, tức là mọi tập mở trước 8 tim):
- "Tôi chỉ có năm phút", "Chuyện này không có trong lịch của em" — `data/romance/office.ts` (confess).
- Lần đầu tiên cô không nhìn đồng hồ — `office.ts`, lời kể trong confess.
- Sổ tay: trang xanh cho công việc, trang đỏ cho lúc hoảng; "Don't be nice"; bàn mới ở tầng trên — `data/stories/office.ts` tập 2 và tập 6.
- Tính hay bận, giọng khô, ngắn gọn — `src/features/chat/personas.ts` (office).
- **Không dùng**: con vịt thắt cà vạt (hẹn hò 1), trang trại (hẹn hò 3), mọi thứ trong hôn nhân (`drama/office.ts`), vì người chơi chưa chắc đã biết.

## Cảnh

**Bối cảnh (vi):** Tối. Văn phòng đã vắng. Sarah ở bàn mới trên tầng, cuốn sổ mở sẵn, màn hình còn sáng.

### Mở đầu

| # | Ai | English | Việt |
|---|---|---|---|
| 1 | Sarah | "Hey, you. I've got five minutes. Is everything okay?" | Này anh. Em có năm phút. Mọi chuyện ổn chứ? |
| 2 | Bạn | "I need to talk to you. It's serious." | Anh cần nói chuyện với em. Chuyện nghiêm túc. (dùng chung) |
| 3 | Sarah | "Okay. Let me close the door." | Được. Để em đóng cửa lại. |
| 4 | (kể) | Sarah đóng cửa phòng, tắt màn hình, mở cuốn sổ ra một trang trắng, rồi gấp nó lại và đẩy sang một bên. | |
| 5 | Sarah | "No notes. Okay. Tell me." | Không ghi chép. Được rồi. Anh nói đi. |

### Lựa chọn 1: lý do (dùng chung)

- **A. Không hợp** — Bạn: "I don't think we're right for each other." / Anh nghĩ hai đứa không hợp nhau.
- **B. Cãi nhau nhiều** — Bạn: "We keep fighting. I'm tired of it." / Mình cứ cãi nhau hoài. Anh mệt rồi.
- **C. Có người khác** — Bạn: "There's someone else. I'm sorry." / Có người khác rồi. Anh xin lỗi.

### Phản ứng của Sarah

**A. Không hợp**

*Thân cao (hỏi như họp, tìm cách sửa):*
1. "Okay. Wait. Let me understand. Is this a bad week, or a bad month?" / Khoan. Để em hiểu đã. Đây là một tuần tệ, hay một tháng tệ?
2. "If it's my deadlines, I can move things. I can clear my whole calendar." / Nếu là do hạn chót của em thì em dời được. Em xóa sạch lịch cũng được.
3. "Tell me what to change. I'll make a list." / Anh nói em cần đổi gì. Em sẽ lập danh sách.
4. Bạn: "It's not you. I'm sorry." / Không phải tại em. Anh xin lỗi. (dùng chung)

*Thân thấp (gọn, nhận phần mình):*
1. "...Okay. I think I was too busy to see it coming." / ...Được. Chắc em bận quá nên không thấy nó đến.
2. "I'll say this once. I should have asked how you were. More often." / Em nói một lần thôi. Lẽ ra em phải hỏi thăm anh nhiều hơn.
3. "Thank you for telling me yourself. I'd rather hear it from you." / Cảm ơn anh đã tự nói với em. Em thà nghe từ anh.

**B. Cãi nhau nhiều**

*Thân cao:*
1. "Okay. So we have a problem. Problems have solutions." / Được. Vậy là mình có vấn đề. Vấn đề thì có cách giải.
2. "We'll set a time to talk. Once a week. Calmly. I'll put it in the calendar." / Mình hẹn giờ nói chuyện. Mỗi tuần một lần. Bình tĩnh. Em ghi vào lịch.
3. Bạn: "I've thought about it a lot. I'm sorry." / Anh đã nghĩ rất nhiều rồi. Anh xin lỗi. (dùng chung)

*Thân thấp:*
1. "Yes. We do. I counted. It's not good." / Ừ. Mình cãi nhau thật. Em đếm rồi. Không ổn.
2. "I kept telling myself it was just a busy month." / Em cứ tự nhủ chỉ là một tháng bận.
3. "I don't want to be someone you're tired of." / Em không muốn thành người khiến anh mệt.

**C. Có người khác** (không kế hoạch nào đỡ nổi, không đùa)

*Thân cao:*
1. "Sorry. I need a second. I can't... process that." / Xin lỗi. Em cần một chút. Em không... tiếp nhận nổi.
2. "I stopped looking at the clock for you. Once." / Em đã thôi nhìn đồng hồ vì anh. Một lần.
3. "Please don't explain. I can't listen and hold myself together." / Anh đừng giải thích. Em không vừa nghe vừa giữ nổi mình.
4. (kể) Sarah mở sổ ra rồi lại gấp lại. Tay cô run, không cầm nổi cây bút.

*Thân thấp:*
1. "...Okay." / ...Được rồi.
2. "Understood. That's all I need to know." / Em hiểu rồi. Em chỉ cần biết thế.
3. "I need to be alone for a bit. Please close the door on your way out." / Em cần ở một mình một lát. Anh nhớ đóng cửa khi ra.

### Lựa chọn 2: rời đi thế nào

- **Nhẹ nhàng** — Bạn: "Take care of yourself." / Em giữ gìn sức khỏe nhé. (dùng chung)
  - Thân cao: "Same to you. ...I don't have a plan for this, you know." / Anh cũng vậy. ...Em không có kế hoạch nào cho chuyện này đâu, anh biết không.
  - Thân thấp: "Same to you. That's everything, then." / Anh cũng vậy. Vậy là hết rồi.
- **Mong vẫn là bạn** (không có ở lý do C) — Bạn: "I hope we can still be friends someday." / Anh mong một ngày nào đó mình vẫn là bạn.
  - Thân cao: "Maybe. I'm not putting it in the calendar." / Có thể. Em sẽ không ghi nó vào lịch.
  - Thân thấp: "Maybe. Ask me again next year." / Có thể. Sang năm hỏi lại em.
- **Lặng lẽ đi** — (hành động `leave`): (kể) Bạn khẽ đóng cửa phòng. Sarah ngồi yên, cuốn sổ vẫn gấp, không ghi gì cả.

## Sau cảnh

**Sarah nhắn đúng một tin** (AI viết theo giọng và độ thân; tao đưa khung ý):
- Thân cao, lý do A/B: gọn, hơi vụng. Ý: "Em xếp lại lịch rồi. Thứ Năm em ăn trưa một mình lần đầu. Em ổn. Chắc vậy."
- Thân thấp, lý do A/B: lịch sự, ngắn. Ý: "Cảm ơn anh đã nói rõ. Chúc anh mọi điều tốt."
- Lý do C: rất ngắn. Ý: "Em cần thời gian. Đừng nhắn em. Khi nào em sẵn sàng em sẽ nói."

**Dân thị trấn bàn tán** (Max và Leo, đàn ông nên không phải người người chơi có thể đang hẹn hò; Max biết Sarah từ vụ máy chiếu, Leo "biết hết mọi người"; chỉ nói khi mày ở gần):

| Lý do | Ai | English | Việt |
|---|---|---|---|
| A/B | Max | "Sarah hasn't said 'five minutes' all week, mate. I don't like it." | Cả tuần nay Sarah không nói "năm phút" lần nào, bạn à. Tôi không thích thế. |
| A/B | Leo | "Give her a few days. She'll be back with her notebook." | Cho cô ấy vài ngày. Rồi cô ấy sẽ lại ôm cuốn sổ thôi. |
| C | Max | "Heard about Sarah. Not my business. Just be decent to her." | Nghe chuyện Sarah rồi. Không phải việc của tôi. Chỉ mong anh tử tế với cô ấy. |
| C | Leo | "Everyone knows. Let's not make it worse. She's a good one." | Ai cũng biết rồi. Đừng làm nó tệ hơn. Cô ấy là người tốt. |

(Không câu nào nói Sarah bỏ việc, bỏ bàn, hay không nói chuyện với ai: mày vẫn thấy cô ấy đi làm và nói chuyện với mày. Câu của Max khớp với 7 ngày chờ: Sarah ở đó không nói "five minutes".)

**Sarah trong 7 ngày chờ, lý do A/B** (khi mày gặp; mỗi lần một câu):
1. "Hi. Sorry. I'm fine. Everything's on schedule." / Chào. Xin lỗi. Em ổn. Mọi thứ vẫn đúng lịch.
2. "I've been taking a walk at lunch. Apparently that's what people do." / Dạo này em đi bộ lúc nghỉ trưa. Nghe nói người ta vẫn làm thế.
3. "I turned off my notifications yesterday. For a whole hour." / Hôm qua em tắt thông báo. Nguyên một tiếng đồng hồ.

**Sarah trong 7 ngày chờ, lý do C** (lạnh, bận thật, không quan tâm mày):
1. "I'm working. I can't talk right now." / Em đang làm việc. Giờ em không nói chuyện được.
2. "Please don't wait for me to be okay. That's not your job." / Anh đừng chờ em ổn. Đó không phải việc của anh.
3. "I have a meeting. Excuse me." / Em có cuộc họp. Xin phép anh.

Hết 7 ngày, Sarah nói chuyện bình thường như người quen, không tự động hòa lại.

## Đếm clip

Đếm bằng script (xem `docs/drafts/breakup-overview.md`): **Sarah 30 dòng + 4 dòng bàn tán (Max, Leo) = 34 clip**. Dòng của bạn dùng chung, không đếm ở đây.
