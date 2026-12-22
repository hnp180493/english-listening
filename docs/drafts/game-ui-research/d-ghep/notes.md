# D. Bản ghép (A làm nền, lấy thêm của B và C)

Vẽ ngày 2026-12-22 theo đề xuất ở `../README.md` mục 4. Ảnh tĩnh, **game chưa đổi gì**. Mỗi ảnh có `-phone` (390×844) và `-desk` (1280×800); ba ảnh `en-*-375` là tiếng Anh ở 375px.

| Ảnh | Là gì |
|---|---|
| `hud` | màn chính của thị trấn |
| `talk-nghe` | trước khi nghe: chưa có chữ |
| `talk-sai`, `talk-dung` | chọn sai / đúng ý chính |
| `talk-tung-cau`, `talk-lily` | nghe từng câu; người tóc nhạt trên cảnh sáng |
| `menu`, `tiem-qua` | Chơi gì bây giờ?, Tiệm quà |
| `nhan-vat`, `nhan-vat-moi-quen` | trang nhân vật: có tranh kỷ niệm (Emma) / chưa có tranh (Zoe) |
| `westbay` | màn chính của Westbay: cùng khung, màu xanh biển |

## Lấy gì của ai

- **A:** khung nâu ca cao, giấy kem cho thứ để đọc, mật ong cho nút phải bấm, icon đồ vật có màu, cạnh dưới dày 4px. Bỏ da khâu, băng dính, kệ gỗ. Mái hiên chỉ ở tiệm.
- **B:** trang nhân vật có tranh lớn, một hàng tim, dải kỷ niệm; khuôn mặt trên nhiệm vụ và nút nói chuyện.
- **C:** hàng khuôn mặt để đổi người, màu riêng từng người, đáp án còn hiện sau khi chọn, câu tiếng Anh là chữ lớn nhất.

## Khác A và C ở một chỗ quan trọng

A và C hiện câu tiếng Anh ngay sau câu hỏi ý chính. Game thật không làm vậy: lúc đó người học còn phải nghe từng câu. Ở đây chữ chỉ hiện ở bước "Nghe từng câu", sau khi trả lời câu đó.

## Màu

Ca cao `#3d2c32` / `#4d3a41`, cạnh `#231719`, chữ `#fff3df`, chữ phụ `#dcc8b2`. Giấy `#fdf1dc`, cạnh `#c9a877`, chữ `#3d281f`. Mật ong `#ffc552`, cạnh `#b8741b`. Đúng `#34774a`, sai `#a9503a`. Westbay `#21424f`. Emma `#a9e2c8`, Lily `#b9daf0`, Zoe `#ffc3cc`, Leo `#ffd0a6`. Chữ Be Vietnam Pro 500–800, nhỏ nhất 13px. Độ tương phản các cặp màu chính đo được từ 4,5 trở lên. Một bộ màu cho cả giao diện sáng và tối.

## Chân dung tách nền

Làm bằng `nguon/cut.mjs`, phải chỉnh theo từng người và soát bằng mắt:

- **Pete:** nền gần màu da nên bị ăn vào má; phải tắt bước dọn các ô kín.
- **Lily:** còn viền xanh nhẹ ở tóc.
- **Zoe:** búi tóc hơi răng cưa.
- **Leo:** vai chạm mép ảnh, nên chỉ dùng ở ô khuôn mặt.

## Chưa biết, là ví dụ, hoặc chưa đúng hẳn

- Số xu, tim, số việc, số tin nhắn, mức "đang có" là ví dụ. Hai đáp án sai ở `talk-tung-cau` do người vẽ đặt ra. Bản đồ nhỏ là hình minh họa.
- Trên điện thoại, bảng hội thoại vẫn chiếm khoảng nửa màn hình; bước nghe từng câu chiếm gần hai phần ba.
- Ở 375px tiếng Anh, menu dài hơn màn hình, phải cuộn mới thấy Tiệm quà, Tiệm trứng, Sưu tầm.
- Trang nhân vật trên điện thoại phải cuộn mới thấy Kỷ niệm. Các mục khác của trang (nghe lại, bạn đã chọn…) chưa vẽ.
- Chuyển động, âm thanh, cảm giác bấm và GPU thật chưa thử. Cảnh nền chụp bằng máy không có card đồ họa.

## Vẽ lại

Mã nguồn ở `nguon/`. Trang mở bằng `game.html?s=hud|talk|menu|gifts|person|west` (thêm `st=nghe|sai|dung|cau`, `who=emma|lily|zoe`, `lang=en`). Hai thư mục không chép vào đây: `font/` (woff2 của `@fontsource/be-vietnam-pro`) và `img/` (tranh kỷ niệm của Emma tên `emma-cg-*.webp`, chân dung `friend.webp`, `home.webp`); thiếu thì chữ và vài hình bị trống.
