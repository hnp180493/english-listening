# Giao diện trong game: vì sao trông phèn, nâng cấp được tới đâu

## 1. Trả lời ngắn

Nâng cấp được, khác rõ chứ không chỉ đổi màu, nhưng phải dựng lại màn chính (HUD), hội thoại và menu. Chỉ thay màu, nút, icon thì khá hơn ở mức vừa. Giao diện không sửa được cảnh 3D, người 3D, giọng đọc hay độ hay của trò chơi. Chân dung và tranh giữ nguyên.

## 2. Vì sao hiện tại trông "phèn"

1. **Màu chọi với cảnh** (HUD): cảnh ấm, khung lại xanh đen lạnh.
2. **Một màu tím cho mọi nút** (Phụ quầy cà phê, Westbay): kiểu app AI.
3. **Menu "Chơi gì bây giờ?" như bảng quản trị:** 16 icon nét mảnh giống nhau.
4. **Hội thoại không có sân khấu:** Emma như ảnh thẻ, nút "Nghe cả đoạn" lại bé.
5. **Tiệm quà không có hình món quà:** chỉ có chữ và giá.
6. **Sổ tay như danh bạ:** dòng nào cũng "10/10 tim vàng · tri kỷ".
7. **Chữ na ná một cỡ** (HUD): tên, tiền, nút như nhau; "97549" thiếu dấu chấm.
8. **Game bị nhốt trong app** (máy tính): cảnh chỉ chiếm khoảng 58% màn hình.

Nên giữ: đồng xu, tim vàng, bản đồ nhỏ, trang Kỷ niệm.

## 3. Ba hướng đã dựng thử

Hai người chấm đều là AI, thang 10. Ảnh ở thư mục cùng tên bên cạnh file này; ảnh giao diện hiện tại ở `hien-tai/`. Ảnh thử là HTML tĩnh dựng trên máy, không phải game.

### A. Ấm áp (`a-am-ap`): 7,5 và 7,5

- **Ý tưởng:** khung nâu ca cao, giấy kem cho lời nói, nút vàng mật ong, icon đồ vật có màu.
- **Ảnh:** `hud`, `menu`, `talk`, `talk-right`, `journal`, mỗi loại có `-phone.webp` và `-desk.webp`.
- **Mạnh:** hợp cảnh nhất, HUD gọn. Trả lời đúng thì Emma cười, xu bay.
- **Yếu:** mái hiên, kệ gỗ dễ thành game trẻ con. Sổ da khâu chỉ trông cũ. Vai Emma bị cắt thẳng. Hình người chơi trông rẻ.

### B. Visual novel (`b-visual-novel`): 7 và 5

- **Ý tưởng:** tranh dẫn đầu, khung nghiêng, nút san hô.
- **Ảnh:** `hud-phone`, `hud-desk`, `menu-phone`, `talk-phone`, `talk-desk`, `talk-right-phone`, `journal-phone` (.webp).
- **Mạnh:** `journal-phone` là trang nhân vật đẹp nhất. Đáp án nền kem dễ đọc.
- **Yếu:** khung nghiêng nhanh mệt. Emma che gần hết cảnh trên điện thoại, mềm nét trên máy tính. Tranh menu tối, khó đoán trò gì. Tốn công nhất.

### C. Tinh gọn (`c-tinh-gon`): 6 và 7

- **Ý tưởng:** nền mận tối, một nút kem nổi bật, mỗi người một màu.
- **Ảnh:** `hud`, `menu`, `talk`, `talk-done`, `journal`, mỗi loại có `-phone.webp` và `-desk.webp`.
- **Mạnh:** dễ đọc, dễ làm đồng đều. Trả lời xong, câu tiếng Anh là chữ lớn nhất.
- **Yếu:** vẫn là thẻ tối bo góc, dễ bị coi là "như cũ, đổi màu". `journal-desk` trống nhiều, viền Emma răng cưa.

## 4. Đề xuất

**Chọn A, bỏ đạo cụ.** Cả hai người chấm đều chọn vậy. A hơn hiện tại rõ ở HUD, hội thoại, menu; riêng cuốn sổ thì không chắc.

- **Giữ của A:** màu, nút cạnh dày, HUD, icon, hội thoại, màn trả lời đúng.
- **Bỏ:** da khâu, băng dính, kệ gỗ. Mái hiên chỉ cho quán và tiệm. Menu thành lưới thẳng.
- **Lấy của B:** trang nhân vật có tranh lớn, một hàng tim, dải kỷ niệm (thẻ thẳng); khuôn mặt trên nhiệm vụ và nút nói chuyện.
- **Lấy của C:** hàng khuôn mặt để đổi người, màu riêng từng người, đáp án còn hiện sau khi chọn.

Bản ghép đã vẽ ngày 2026-12-22, ở `d-ghep/` (ghi chú trong `d-ghep/notes.md`), đã dựng vào game cùng ngày (docs/town.md §56). Ảnh mẫu đẹp một phần nhờ cảnh phủ kín màn hình và chân dung lớn; thiếu hai thứ đó sẽ kém hơn.

## 5. Lộ trình

Bước nào cũng xem ảnh, duyệt rồi mới áp vào game.

**Trước hết, vẽ bản ghép:** HUD, hội thoại, menu, Tiệm quà; thêm câu trả lời sai, một người tóc nhạt (Lily hoặc Zoe), Westbay, cảnh ban ngày.

**Cỡ 1. Lớp áo: 10–15 file, rủi ro thấp.** Màu, nút, chữ, icon làm cùng lúc. Trang học không đổi. Dễ hỏng: độ tương phản, bảng tên trên đầu nhân vật. Cần ghi ngoại lệ cho game vào `docs/design-system.md`.

**Cỡ 2. Thêm HUD và hội thoại: tổng 30–45 file, rủi ro vừa.** Thứ tự: HUD (gộp thị trấn với Westbay), hội thoại, menu, Sổ tay, hình cho Tiệm quà. Dễ hỏng: người đứng khuất sau nút, phím số, tự cuộn tới đáp án, xu bay, nhãn tiếng Anh dài. Chân dung phải tách nền và soát từng tấm; tấm hỏng thì để trên ô màu.

**Cỡ 3. Chế độ game: thêm 8–12 file, rủi ro cao nhất.** Máy tính mở toàn màn hình ngay, có đường về app (điện thoại đã mở toàn màn hình sẵn). Dễ hỏng: Esc, nút Back, chuyển thị trấn và Westbay, iPhone. Làm sau cùng.

Nên đi hết cỡ 2; dừng ở cỡ 1 dễ vẫn thấy chưa đủ. Test hầu như không bắt được lỗi hình, phải chụp lại.

## 6. Chưa biết, chưa thử

- Chưa xem trên GPU hay điện thoại thật. Cảnh 3D mờ, vỡ là do máy chụp.
- Ảnh điện thoại hiện tại chưa toàn màn hình, nên chật hơn thực tế.
- Chưa đánh giá chuyển động, âm thanh, cảm giác bấm.
- Ảnh mẫu là HTML tĩnh, không phải game; số xu, tim là ví dụ.
- Độ nhẹ trên điện thoại là suy luận, chưa đo.
- Giao diện sáng chưa vẽ. Đề xuất game dùng một bộ màu cố định.
- Tiếng Anh mới thử một phần ở 375px; có nhãn xuống dòng, tên tập ở C bị cắt.
- Trên điện thoại, bảng hội thoại vẫn chiếm khoảng nửa màn hình. Cần chọn: thấy cảnh nhiều hơn hay chữ to hơn.
