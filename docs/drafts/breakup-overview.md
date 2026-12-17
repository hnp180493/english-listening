# Drama chia tay: tổng quan 11 người (owner duyệt cả 11 ngày 2026-12-17)

Chưa viết code, chưa tạo clip, chưa commit, không đụng key. Emma và Mia là bản mày đã duyệt; 9 bản còn lại (Sarah, Kim, Lily, Zoe, Leo, Ben, Sam, Tom, Daniel) là bản mới, mỗi người một file `breakup-<tên>-draft.md`.

## Bảng 11 người

| Người | Nơi gặp | Đau kiểu nào | Câu "đúng người đó" nhất | Clip |
|---|---|---|---|---|
| Emma | quán cà phê, lật bảng "CLOSED" | im lặng, lạnh | "Latte, two sugars, right? ...Sorry. Old habit." | 35 |
| Mia | nhà cô ấy, gấp khăn quàng | nói nhiều, đùa rồi khóc | "I cry at dog movies. I don't even know how to cry at this." | 34 |
| Sarah | văn phòng, bàn mới trên tầng | biến nó thành một cuộc họp, rồi vỡ | "I stopped looking at the clock for you. Once." | 34 |
| Kim | phòng khám sau giờ đóng cửa | giận có kiểm soát, thẳng, mệt | "I give people bad news for a living. Go ahead." | 34 |
| Lily | ghế đá công viên, Pip dưới chân | tự trách, làm nhẹ cho người đi, không xin ở lại | "I told you people don't usually stay. I didn't think I'd be right." | 34 |
| Zoe | sảnh rạp sau suất cuối | nói bằng ngôn ngữ phim, hết thoại; Max hiện ra | "So this is what Max saw, standing in the doorway." | 34 |
| Leo | đài phun nước, quảng trường | nói thẳng nỗi đau, không giấu, không bỏ đi | "Okay. That hurts. I'm not going to pretend it doesn't." | 34 |
| Ben | tiệm sau giờ đóng cửa | đùa cạn, rồi có gai | "The last time I ran out of jokes was the best day of my life. This is the other kind." | 34 |
| Sam | bến xe sau chuyến cuối | ít lời, đau thể hiện bằng chăm sóc (chiếc ô) | "Ten fifteen's gone. ...You didn't come for the bus, did you?" | 35 |
| Tom | bảng tin, xấp giấy trong tay | ấp úng, xin tạm dừng, câu giờ | "I always thought I'd be the one who stayed. I didn't think I'd be the one left." | 34 |
| Daniel | lớp học vắng, ấm trà | lịch sự kiểu Anh đến nín thở, tay run | "In my novel, this is where the detective goes quiet. ...I rather understand him now." | 34 |

Mười một kiểu đau, không hai người nào giống nhau ở động từ chính: im, đùa-khóc, họp, giận, tự trách, kịch bản, nói thẳng, đùa cạn, chăm sóc, câu giờ, lịch sự.

## Tổng clip

Đếm bằng script (đếm câu của người đó trong các bảng và danh sách; dòng kể không tính, dòng của bạn không tính): Emma 31 + 4 (đã gồm 4 dòng thêm sau sửa), Mia 30 + 4, Sarah 30 + 4, Kim 30 + 4, Lily 30 + 4, Zoe 30 + 4, Leo 30 + 4, Ben 30 + 4, Sam 31 + 4 (31 vì có thêm câu "Take the umbrella" cho lý do C), Tom 30 + 4, Daniel 30 + 4. Phần "+ 4" là bốn dòng bàn tán của người ngoài, giọng đã có.

- 11 người: 35 + 34 + 34 + 34 + 34 + 34 + 34 + 34 + 35 + 34 + 34 = **376 clip**.
- Các dòng của bạn, **16 clip** (không phải 9): có **8 câu** nói (1 mở đầu, 3 lý do, "It's not you", "I've thought about it a lot", "Take care of yourself", "I hope we can still be friends someday"), và **hai giọng**: giọng nam (Puck) cho 6 người nữ, giọng nữ (Callirrhoe) cho 5 người nam (`romanceAudio.ts`). 8 × 2 = 16.
- **Tổng: 392 clip** (376 + 16). Số cũ trong nháp Emma ("khoảng 350", 11 × 31 + 9) thiếu vì tính 9 câu một giọng. Emma đã sửa theo 3 đề xuất bên dưới (2026-12-17, +3 dòng chờ riêng cho C, +1 câu đáp C).
- Theo `--bundle` 5 clip một gói, 10 request một ngày: khoảng 8 ngày. Chưa tính 357 clip còn tồn trong ghi chú pending. Tao không chạy gen.

## Dòng của bạn dùng chung (tạo clip một lần cho mỗi giọng)

Tiếng Anh giống hệt ở cả 11 nháp. Tiếng Việt đổi đại từ theo giới của bạn: 6 người nữ (bạn là nam) và 5 người nam (bạn là nữ).

| English | Bạn nam (Emma, Mia, Sarah, Kim, Lily, Zoe) | Bạn nữ (Leo, Ben, Sam, Tom, Daniel) |
|---|---|---|
| "I need to talk to you. It's serious." | Anh cần nói chuyện với em. Chuyện nghiêm túc. | Em cần nói chuyện với anh. Chuyện nghiêm túc. |
| "I don't think we're right for each other." | Anh nghĩ hai đứa không hợp nhau. | Em nghĩ hai đứa không hợp nhau. |
| "We keep fighting. I'm tired of it." | Mình cứ cãi nhau hoài. Anh mệt rồi. | Mình cứ cãi nhau hoài. Em mệt rồi. |
| "There's someone else. I'm sorry." | Có người khác rồi. Anh xin lỗi. | Có người khác rồi. Em xin lỗi. |
| "It's not you. I'm sorry." | Không phải tại em. Anh xin lỗi. | Không phải tại anh. Em xin lỗi. |
| "I've thought about it a lot. I'm sorry." | Anh đã nghĩ rất nhiều rồi. Anh xin lỗi. | Em đã nghĩ rất nhiều rồi. Em xin lỗi. |
| "Take care of yourself." | Em giữ gìn sức khỏe nhé. | Anh giữ gìn sức khỏe nhé. |
| "I hope we can still be friends someday." | Anh mong một ngày nào đó mình vẫn là bạn. | Em mong một ngày nào đó mình vẫn là bạn. |

Hai bản đã duyệt có khác nhau không: **chỉ một chỗ, ở nghĩa tiếng Việt**: Emma viết "Giữ gìn sức khỏe nhé." (không đại từ), Mia viết "Em giữ gìn sức khỏe nhé.". Tiếng Anh và tất cả các câu khác giống hệt. Tao dùng bản của Mia (có "Em") cho cả 6 người nữ.

## Quy tắc đã áp dụng cho 9 bản mới

- **Canon an toàn**: chỉ lấy cảnh tỏ tình và các tập mở trước 8 tim, vì tỏ tình chỉ mở khi đã nghe hết các tập đó (`romance.ts`, `untold`). Không dùng hẹn hò 1–10, hôn nhân, bí mật (mẹ Lily, túi hành lý của Tom, chuyện Leo về thành phố, "Max trả chân máy"...). Mỗi file ghi từng chi tiết lấy từ file nào.
- **Lý do C có bộ chờ riêng** (3 dòng) và bộ chờ A/B (3 dòng): người đó không tử tế, không đùa, không quan tâm mày.
- **Không đùa ở lúc đau nhất**: các câu đùa (Ben, Mia) chỉ ở chỗ mở đầu hoặc là cố đùa rồi hỏng; không câu đùa nào sau lý do C.
- **Bàn tán**: người nói thật sự quen người đó (ghi lý do trong từng file) và không bao giờ là chính người đó. Người bàn tán chọn theo giới: bạn nam hẹn hò người nữ nên người bàn tán là đàn ông, Grace hoặc Max; bạn nữ hẹn hò người nam nên người bàn tán là phụ nữ. Vậy người bàn tán không phải người bạn có thể đang hẹn hò cùng lúc. Không câu nào nói ai đó rời thị trấn, đóng tiệm, nghỉ làm, hay "không nói chuyện với ai", điều mày có thể thấy sai.
- Đặt tên cảnh trung tính khi chơi, như mày đã chốt ở Emma.

## Sửa Emma (đã áp dụng vào breakup-emma-draft.md)

1. **7 ngày chờ với lý do C**: bộ ba câu hiện tại dùng chung cho A/B/C. Câu 2 và 3 ("Customers are welcome", "I'll bring it over") quá tử tế sau lý do C. Đề xuất bộ riêng:
   - "What can I get you?" / Anh dùng gì?
   - "Table's free. I'll bring the order. Please don't talk to me about it." / Bàn còn trống. Em mang ra. Làm ơn đừng nói với em chuyện đó.
   - "I'm working. I'll talk when I'm ready." / Em đang làm. Khi nào sẵn sàng em sẽ nói.
   Giữ bộ cũ cho A/B. (+3 clip.)
2. **Bàn tán A/B**: "She's been closing early all week" có thể sai với cái mày thấy (quán vẫn mở khi mày vào). Đề xuất: "Poor Emma. She hasn't touched her own coffee all week." / Tội Emma. Cả tuần nay cô ấy không đụng tới ly cà phê của mình.
3. **Câu đáp "Nhẹ nhàng" của Emma**: thân cao "You too. Really." sau lý do C hơi ấm. Đề xuất cho C thân cao: "...You too." (bỏ "Really").
4. **Đếm sai một chút**: nháp Emma nói bạn có "khoảng 9 dòng", thật ra 8 câu nói, và mỗi câu cần 2 giọng (xem Tổng clip).
5. Không phát hiện câu đùa nào ở lúc đau nhất trong Emma.

## Chỗ tao không chắc về canon

- **Gate 8 tim**: tao coi "mọi tập mở trước 8 tim" là người chơi đã nghe. Nếu mày cho phép tỏ tình khi chưa nghe tập nào đó, vài chi tiết tập 5–6 (ví dụ Sarah lên bàn tầng trên, Kim "suýt bỏ nghề" tao không dùng) có thể chưa lộ. Tao chỉ dùng cái chắc chắn ở tập ≤ 6.
- **Max và Tom ở bàn tán của Zoe**: Max nói rất ít về Zoe trong canon ("không dễ với người chơi"). Câu của Max ("I'm not laughing") cho thấy anh biết cảm giác đó, không nói xấu. Mày xem có hợp không; nếu không thì thay bằng Grace.
- **Emma và Ben, Max và Sarah, Tom và Zoe quen nhau đến đâu**: canon chỉ nói họ ở cùng thị trấn; "quen" suy từ nghề nghiệp (Max sửa máy chiếu, Tom in áp phích, Ben và quán cà phê). Chưa có dòng canon nói họ thân.
- **Lily**: dùng đúng hai câu của scene tỏ tình bản mới ("People don't usually stay", "Funny, I was just thinking about you"). Nếu về sau confess đổi, hai câu này phải đổi theo.
- **Zoe**: câu "now I get it" dựa vào việc người chơi đã thấy Max bước vào cảnh tỏ tình. Đúng với mọi người chơi, vì tỏ tình Zoe luôn có Max.
- **Daniel**: "em" cho bạn nữ khớp với cảnh tỏ tình (anh gọi "em", em gọi "Daniel" sau khi hết lớp).
- **Cách gọi**: cả 11 nháp đều không dùng `{name}` (nhiều cảnh tỏ tình của Kim, Zoe có token này). Nếu mày muốn người đó gọi tên bạn một lần ở lúc đau nhất thì nói, tao thêm.

## Bản yếu nhất, theo tao

1. **Ben**: dễ thành truyện cười. Câu đùa hỏng ("Noodles and... more noodles") phải đọc đúng nhịp hỏng. Giọng AI có thể đọc nó như một câu đùa thật, mất ý. Nếu thấy không ổn thì bỏ câu đùa, giữ "...No. That was bad. Sorry." và cú "ngày đẹp nhất đời / kiểu kia".
2. **Tom**: sống nhờ "um" và câu bị cắt ngang. Giọng nói đọc "Um" và "..." rất dễ thành giả. Cần nghe thử một clip trước khi gen cả bộ.
3. **Sam**: câu rất ngắn ("Okay.", "Yeah.") dễ thành phẳng khi nghe, vì cái đau nằm ở hành động (chiếc ô), mà clip không có hình. Có thể cần thêm lời kể quanh chiếc ô.
4. **Sarah và Kim hơi gần nhau** ở chỗ cả hai là người làm việc nặng và nói gọn; khác nhau ở chỗ Sarah vỡ, Kim giận. Nếu mày thấy chúng chồng lên thì Kim nên giữ giận, Sarah nên đổi hẳn sang kiểu im lặng bận rộn.

Mạnh nhất, theo tao: Zoe (Max), Lily (hai câu của confess), Daniel (cái "detective goes quiet" quay lại), Leo.
