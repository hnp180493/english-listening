# Giao diện phần học mới (2026-12-23): danh sách thử kỹ lại

Chủ app dặn làm nhanh để deploy, phần thử kỹ để máy khác chạy. File này là việc cho máy đó.

- **Luật giao diện:** `docs/design-system.md`. **Vì sao làm vậy:** `docs/drafts/study-ui-research/README.md`.
- Bản trước khi đổi là commit `6555301c`: so bằng `git show 6555301c:<file>`.
- Dữ liệu thử là dữ liệu giả trong profile tạm. Không dùng dữ liệu thật của chủ app.
- Thử tới đâu đánh dấu tới đó. Gặp lỗi thì ghi: trang, các bước, thấy gì, đúng ra phải thế nào.

## 1. Làm trước: điểm và lịch ôn

Mỗi việc: ghi lại `localStorage` trước và sau, số lần ghi phải đúng một.

- [ ] Ôn tập, đủ 8 loại thẻ (câu, video, thị trấn, cụm từ, cặp âm, bài học, từ, câu viết): đúng, sai, bỏ qua, làm lại, × giữa chừng, tải lại trang giữa chừng.
- [ ] Chạm đúp vào "Lật thẻ", "Thẻ tiếp", nút tự chấm, "Kiểm tra", "Câu tiếp" trên **điện thoại thật**. Không được chấm hay lật thẻ kế khi chưa đọc. Đã sửa ngày 23/12 bằng `components/session/tapGuard.ts`; mới thử bằng chuột giả: thẻ từ, thẻ câu viết.
- [ ] Bấm rất nhanh nhưng cố ý (hai nút cách nhau dưới 0,4 giây): có bị cảm giác "bấm không ăn" không?
- [ ] "Câu của tôi": vừa kiểm tra xong, mở lại danh sách rồi bấm luyện tiếp thì phải sang câu khác, không hỏi lại câu cũ (sửa 23/12, chưa thử trong trình duyệt).
- [ ] Video thật: "Luyện lại từ đầu" ở màn cuối chỉ hiện khi đã xong hết các câu (sửa 23/12, chưa thử trong trình duyệt).
- [ ] Kiểm tra định kỳ: làm trọn một bài, thoát giữa chừng rồi vào lại, mở kết quả cũ. Số ở đầu trang phải bằng tổng các dòng bên dưới. Bài kiểm tra giữ cách chấm cũ (`plainTies`, `core/benchmark.ts`), các trang khác dùng cách mới.
- [ ] Nhật ký nghe: video YouTube tự ghi giờ, câu nghe lần đầu trong Video thật có được đếm.
- [ ] Đổi ngày lúc nửa đêm, "Ôn thêm 5 phút", số từ mới mỗi ngày.

## 2. Phím

Mở "Phím tắt" ở từng trang, bấm **mọi** phím nó ghi: trước khi trả lời, lúc đang gõ, sau khi trả lời, sau khi bấm chuột vào nút Nghe.

- [ ] Chép chính tả (Cả câu, Điền từ, Đến hạn, Câu của tôi), Thử thách, Ôn tập từng loại thẻ, Câu trong game, Cụm từ, Phân biệt âm, Bài học và bài tập, Nói nhại, Kiểm tra (cả phần hai, phím 1–4), Video thật (Xem và Chép), Giải mã.
- [ ] Sau khi kiểm tra: Tab tới ×, "Làm lại", "Nói nhại câu này" rồi Enter thì phải làm đúng việc của nút đó. Bấm **chuột** vào nút Nghe hoặc chữ có màu rồi Enter thì vẫn là "Câu tiếp" (`ownsEnter` trong `features/dictation/useDictationKeys.ts`).
- [ ] Gõ bằng Unikey, Firefox, Mac.
- [ ] Trình đọc màn hình: mỗi trang một `h1`, nút nào cũng có tên, kết quả được đọc lên.

## 3. Nhìn

390 px và 375 px, 320 px, 768, 1000, 1280, 1600, 1920, 2540 (màn của chủ app); sáng và tối; tiếng Việt và tiếng Anh.

- [ ] Không trang nào cuộn ngang, không nút nào bị thanh đáy che, câu rất dài vẫn đọc được.
- [ ] Tiếng Anh: không sót chữ Việt, không câu nào gãy vì con số. Chữ mới do model viết, chưa ai đọc.
- [ ] Trang ít người mở: Thêm video, trang kết quả bài tập, kết quả Kiểm tra, người mới tinh chưa có dữ liệu, lúc mất mạng.

## 4. Game phải y như trước

- [ ] Thị trấn và Westbay ở 1400×900, 1920×1080 và điện thoại: khung game nằm giữa, kéo rộng được như cũ, chỉ một nút menu.
- [ ] Nút cạnh lời mời (Tặng quà, Hẹn hò) trên điện thoại, danh sách "Tình huống" của Tess, công tắc trong Nhắn tin, ô gõ trong câu thoại, "Nhờ việc".
- Các chỗ này đã sửa 23/12 trong `features/town/skin/skin.css` và `App.layout.css`. Mới chụp lại cảnh thị trấn (1400×900 và 390×844) và so với bản cũ: khung, menu, thanh nút giống. **Chưa chụp lại:** Westbay, nút cạnh lời mời trên điện thoại, danh sách Tình huống, Nhắn tin, Nhờ việc.
- Lỗi có từ trước, không phải do đợt này: màn 1400×900, ô "Chưa có quà. Mua ở cửa hàng quà" đè lên nút Chơi.

## 5. Chỉ người thật thử được

- [ ] Nghe bằng tai: Nghe, Chậm, Rõ từng từ, "Như trong câu".
- [ ] Micro và nhận dạng giọng nói ở Nói nhại.
- [ ] Bàn phím iPhone có che thanh đáy không.
- [ ] Hỏi AI, Tạo bằng AI, nhận xét AI; đăng nhập Google và đồng bộ hai máy.

## 6. Còn để lại

- **Code thừa chưa dọn**, không ảnh hưởng gì khi chạy: `components/FilterButton.tsx` và CSS `.filter-*`, `.card-grid`, `.item-card`, `.row-between`, `.eyebrow`, `.callout-ok`, `.badge-warn` trong `src/index.css`; `chipLabel` trong `features/decoder/pageModel.ts`; `GROUP_LABEL` trong `core/nav.ts`; `asWritten` / `iconOnly` trong `components/ListenPair.tsx`; các prop `onAnnotation*` của `SpokenSentence`. Tìm lại trong `src` trước khi xóa.
- `docs/design-system.md` và `AGENTS.md` còn nhắc mấy thứ đó (FilterButton, thẻ lưới, PhTag, "Vì sao bạn nghe sai?").
- **Clip:** 25 clip của Kiểm tra định kỳ đang thiếu thật, rồi 1.517 clip không bắt buộc của phần học. Lệnh ở `docs/audio.md`, mục "The study part's optional clips". Tạo `study-spots` trước.
