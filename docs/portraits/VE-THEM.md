# Vẽ thêm: MỘT ảnh cho mỗi người, đủ các mặt "nặng"

Giờ app cần nhất 9 vẻ mặt này mà hầu hết mọi người chưa có: **giận, khóc, sợ, nghiêm, xin lỗi, tổn thương, lo, hồi hộp, dịu**.
Chưa có thì app dùng mặt dỗi / mặt buồn thay. Riêng "lo" hiện giờ ai cũng là mặt cười gượng gãi đầu, Lily thì "tổn thương" /
"xin lỗi" cũng cười. Vẽ xong ảnh mới này thì mấy mặt đó thay bằng mặt thật, không cười.

Mỗi người **một ảnh** lưới 3 × 3 (9 ô), file `<tên>-nang.png`. Tổng cộng **20 ảnh** (12 người thị trấn + 8 người Westbay mà
bạn có thể hẹn hò). Người không trong danh sách (Grace, các người Westbay khác) chưa cần.

## 4 bước (mỗi người)

1. Mở **chat mới** với Gemini hoặc ChatGPT. **Đính kèm ảnh đầu của người đó** (cột "Đính kèm" dưới đây), để AI vẽ đúng
   người, đúng áo, đúng nền.
2. Mở file prompt của người đó (cột "Prompt"), copy **nguyên khối trong ba dấu ```**, dán vào chat, gửi.
3. Xem kỹ theo danh sách "Trước khi lưu" bên dưới. Sai chỗ nào thì bảo vẽ lại đúng chỗ đó (cuối mỗi file có câu mẫu).
4. Tải về, đặt tên đúng như cột "Lưu thành", bỏ vào đúng thư mục. Làm hết (hoặc làm tới đâu hay tới đó), rồi chạy lệnh ở cuối.

Mẹo: bản miễn phí giới hạn ảnh mỗi ngày, làm dần theo thứ tự dưới đây (người hay xuất hiện trong nhắn tin và cảnh cãi nhau
đứng trước). Dùng cả Gemini lẫn ChatGPT cũng được.

## Danh sách (tick khi xong)

Thư mục: `portraits-src\` ở gốc repo (cùng chỗ với `emma.png`…). Người Westbay: `portraits-src\westbay\`.

| ✓ | # | Người | Prompt | Đính kèm | Lưu thành |
|---|---|---|---|---|---|
| ✅ | 1 | Emma | `docs/portraits/emma-nang.md` | `emma.png` | `emma-nang.png` |
| ✅ | 2 | Mia | `docs/portraits/mia-nang.md` | `mia.png` | `mia-nang.png` |
| ✅ | 3 | Sarah | `docs/portraits/sarah-nang.md` | `sarah.png` | `sarah-nang.png` |
| ✅ | 4 | Kim | `docs/portraits/kim-nang.md` | `kim.png` | `kim-nang.png` |
| ✅ | 5 | Leo | `docs/portraits/leo-nang.md` | `leo.png` | `leo-nang.png` |
| ✅ | 6 | Ben | `docs/portraits/ben-nang.md` | `ben.png` | `ben-nang.png` |
| ✅ | 7 | Sam | `docs/portraits/sam-nang.md` | `sam.png` | `sam-nang.png` |
| ✅ | 8 | Tom | `docs/portraits/tom-nang.md` | `tom.png` | `tom-nang.png` |
| ✅ | 9 | Daniel | `docs/portraits/daniel-nang.md` | `daniel.png` | `daniel-nang.png` |
| ✅ | 10 | Max | `docs/portraits/max-nang.md` | `max.png` | `max-nang.png` |
| ✅ | 11 | Lily | `docs/portraits/lily-nang.md` | `lily.png` (tấm đầu, nhìn nghiêng) | `lily-nang.png` |
| ✅ | 12 | Zoe | `docs/portraits/zoe-nang.md` | `zoe.png` (tấm đầu, nhìn nghiêng) | `zoe-nang.png` |
| ✅ | 13 | Rico | `docs/portraits/westbay/rico-nang.md` | `westbay\rico.png` | `westbay\rico-nang.png` |
| ✅ | 14 | Jonah | `docs/portraits/westbay/jonah-nang.md` | `westbay\jonah.png` | `westbay\jonah-nang.png` |
| ✅ | 15 | Kit | `docs/portraits/westbay/kit-nang.md` | `westbay\kit.png` | `westbay\kit-nang.png` |
| ✅ | 16 | Marcus | `docs/portraits/westbay/marcus-nang.md` | `westbay\marcus.png` | `westbay\marcus-nang.png` |
| ✅ | 17 | Tess | `docs/portraits/westbay/tess-nang.md` | `westbay\tess.png` | `westbay\tess-nang.png` |
| ✅ | 18 | Claire | `docs/portraits/westbay/claire-nang.md` | `westbay\claire.png` | `westbay\claire-nang.png` |
| ✅ | 19 | Priya | `docs/portraits/westbay/priya-nang.md` | `westbay\priya.png` | `westbay\priya-nang.png` |
| ✅ | 20 | Amira | `docs/portraits/westbay/amira-nang.md` | `westbay\amira.png` | `westbay\amira-nang.png` |

Nếu ảnh đầu của ai không còn trong `portraits-src\` thì đính kèm ảnh vẽ của người đó ở chỗ khác (hay ô "bình thường" cắt ra
từ `public\portraits\<tên>.webp`); quan trọng là AI thấy mặt, tóc, áo và màu nền của người đó.

## Trước khi lưu: xem kỹ

- **Đủ 9 ô**, có đường kẻ trắng giữa các ô (script cắt theo đường kẻ đó).
- **Trọn đỉnh đầu ở cả 9 ô** (búi tóc, đuôi ngựa, mũ… không bị mép trên cắt).
- **Cùng một người** với ảnh đầu: cùng áo, cùng màu nền, cùng cỡ. (Script tự canh đầu và màu nền theo ảnh đầu, nhưng AI
  vẽ lệch quá thì canh không cứu nổi.)
- **Không ô nào cười**, trừ ô 9 "dịu" cười thoảng. Kiểm kỹ ô 5 xin lỗi, ô 6 tổn thương, ô 7 lo, ô 8 hồi hộp: không cười gượng,
  không giọt mồ hôi, không gãi đầu, không má phồng. Đây là chính cái cần sửa.
- **Người đàn ông vẫn là người đàn ông** khi giận và khi tổn thương: không dễ thương hóa, không mắt long lanh sao sáng.
- **Đúng thứ tự** (trái → phải, trên → dưới):
  1 giận · 2 khóc · 3 sợ / 4 nghiêm · 5 xin lỗi · 6 tổn thương / 7 lo · 8 hồi hộp · 9 dịu.
  Ba ô trong một hàng cùng loại: hàng 1 mạnh, hàng 2 nặng, hàng 3 lo và dịu.
- 9 ô khác nhau thật, không hai ô na ná.

## Chạy lệnh (cmd)

Mở cmd, đi vào gốc repo, chạy:

```
cd /d C:\Project\english-listening
npm run portraits
```

(Gốc repo là chỗ có `package.json` và `portraits-src\`; đổi đường dẫn cho đúng máy.) Script in ra mỗi người được mấy vẻ mặt
và ô nào trống; người có ảnh `-nang` sẽ ra thêm file `public\portraits\<tên>-hard.webp` và dòng "tấm cảm xúc nặng". Ảnh đầu
và các tấm cũ **không bị đụng**. Chỉ cần ảnh `-nang` mới, chạy lại bao nhiêu lần cũng được.

Ảnh để chỗ khác: `npm run portraits -- --from "D:\Downloads\avatar"` (người Westbay nằm trong thư mục con `westbay` của chỗ đó).
Muốn thử mà chưa đổi app: `npm run portraits -- --out "D:\thu"`.

**Sửa riêng một ô** (không vẽ lại cả lưới): vẽ ô đó thành ảnh lẻ, đặt tên `<tên>-nang-<mặt>.png` rồi chạy lại:
`-nang-gian` (giận), `-nang-khoc` (khóc), `-nang-so` (sợ), `-nang-nghiemtuc` (nghiêm), `-nang-xinloi` (xin lỗi),
`-nang-tonthuong` (tổn thương), `-nang-lolang` (lo), `-nang-hoihop` (hồi hộp), `-nang-diudang` (dịu); ví dụ
`emma-nang-xinloi.png`. Tên tiếng Anh cũng được (`emma-nang-sorry.png`).

## Rồi app dùng thế nào

Ai có ảnh `-nang` thì lúc nào app muốn mặt giận, khóc, sợ, nghiêm, xin lỗi, tổn thương, lo, hồi hộp hay dịu thì dùng mặt thật
này (nhắn tin, thị trấn, cảnh cãi nhau, cảnh xin lỗi), trước các ô cũ. Mặt "lo" hết cười gượng. Ai chưa có ảnh `-nang` thì
**y như bây giờ** (dỗi / buồn thay thế). Ô nào AI vẽ hỏng và bạn để trống thì ô đó tự lùi về mặt gần nhất như cũ. Trong các bộ
đồ riêng (váy cưới…) thì vẫn dùng 9 mặt cơ bản của bộ đó như cũ.
