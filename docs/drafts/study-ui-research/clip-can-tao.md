# Clip cần tạo thêm cho phần học

Đối chiếu ngày 2026-12-23. Phần học dùng 5.638 clip, **chỉ thiếu 25**. Ngoài ra có bốn nhóm clip *mới* cho các cải thiện trong đề xuất. Từng câu nằm trong `clip-can-tao.json`.

## Tạo được ngay: 25 clip

Của bài Kiểm tra định kỳ: giọng Puck 20 clip, giọng Charon (Anh nhẹ) 5 clip. Tổng 1,4 phút. Giờ mấy câu đó đang đọc bằng giọng trình duyệt.

Mở PowerShell ở `D:\Test\nghe-noi-am-source`. Đặt key trước (dán key của mày vào giữa hai dấu nháy, đừng gửi key cho tao):

```powershell
$env:GEMINI_API_KEY = "..."
```

```powershell
node scripts/generate-audio.mjs --only checkup --mode sequential --bundle 4 --limit 10 --concurrency 1
```

Mỗi lần gọi đọc 4 câu, nên cần ít nhất 7 lần gọi, vừa một ngày key miễn phí (10 lần).

- **Hết lượt trong ngày:** mai chạy lại y lệnh đó, clip có rồi không làm lại.
- **Máy dừng với mã 5:** có gói cắt không chắc. Đừng chạy lại, nghe `.audio-gen/bundle-halt.wav` rồi báo tao.
- **Xong:** phải commit và đẩy lên thì bản web mới có tiếng.

Tao mới chạy thử không tạo gì (`--dry-run`), máy báo đúng 25 clip.

## Tạo thêm: 1.517 clip mới, app đã biết dùng

Từ bản làm lại giao diện (đêm 23/12/2026), bốn nhóm này có trong danh sách của app. Lệnh tạo bình thường **không** đụng tới chúng, phải gọi tên nhóm. Làm theo thứ tự này, thích dừng ở đâu cũng được.

| Thứ tự | Nhóm | Clip | Để làm gì | Chưa có clip thì |
|---|---|---|---|---|
| 1 | `study-spots` | 590 | Sai chỗ nào thì nghe chỗ đó hai kiểu: `Did you` đọc rõ rồi `didja` nói thật (giọng Kore) | giọng trình duyệt đọc |
| 2 | `study-pairs` | 249 | Phân biệt âm: câu cách câu đổi sang giọng nam | giọng Kore như cũ |
| 3 | `study-sentences` | 300 | Câu quay lại trong Ôn tập: lần cách lần đổi giọng | giọng Kore như cũ |
| 4 | `study-phrases` | 378 | Như dòng trên, cho thẻ cụm từ | giọng Kore như cũ |

```powershell
node scripts/generate-audio.mjs --source study-spots --mode sequential --bundle 4 --limit 10 --concurrency 1
```

Đổi `study-spots` thành tên nhóm sau khi nhóm trước đã đủ. Cả bốn nhóm khoảng 49 phút tiếng.

Key miễn phí làm được khoảng 40 clip một ngày, cả bốn nhóm là hơn một tháng. Thêm khoảng 14 MB vào 528 MB đang có. Chưa có clip thì nút vẫn chạy, đọc bằng giọng trình duyệt.

**Giọng nam: chọn Fenrir** (giọng của Leo). Không dùng Puck, vì bài Kiểm tra định kỳ đang đọc bằng Puck: luyện đúng giọng đó thì điểm tăng nhờ quen giọng, không phải nhờ nghe giỏi hơn. Chọn giọng Mỹ vì cách nói trong app viết theo giọng Mỹ (T đọc gần như D).

**Nhiều giọng có chắc nghe giỏi hơn không? Không chắc.** Luyện nghe cặp âm thì có tác dụng, nhưng nhiều giọng hơn một giọng tới đâu thì nghiên cứu còn trái nhau: [bản làm lại 2022](https://qmro.qmul.ac.uk/xmlui/handle/123456789/79292?show=full) không cho kết luận rõ, [bản 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5452958) không thấy lợi. Tao vẫn đề nghị vì ngoài đời không ai nói bằng giọng Kore. Trong ba nhóm giọng nam, làm Phân biệt âm trước, dùng thử, thấy được mới làm tiếp.

**Đừng đưa `clip-can-tao.json` vào `--inventory`.** File này không đúng khuôn nên máy báo lỗi. Sửa cho đúng khuôn rồi chạy còn tệ hơn: máy coi mọi clip ngoài file là thừa và bỏ khỏi danh sách phát.

## Nên nghe lại 20 clip đang dùng

Không gấp. Máy chỉ so độ dài với số chữ, tao **chưa nghe bằng tai**. Lần trước soi kiểu này ra 42 clip, máy bảo đủ chữ cả nhưng mày vẫn nghe ra một cái bị cụt, nên phải nghe bằng tai mới biết. Mấy dòng cụt như "an I think I" là một khúc của câu, không phải viết sai.

Nghe file `public/audio/<tên>.mp3`. Cái nào hỏng thì gom tên lại, thay vào lệnh này (mỗi clip một lần gọi):

```powershell
node scripts/generate-audio.mjs --mode sequential --keys tghjqw7k9gnf,2yl36hwli5lnm
```

| Chậm lạ | Giây | Tên |
|---|---|---|
| an I think I | 2,9 | `tghjqw7k9gnf` |
| same excuses. | 2,6 | `2yl36hwli5lnm` |
| My back hurts a | 3,0 | `ad63fsq3rt60` |
| hafta cancel our | 2,9 | `1zydjrqf62n18` |
| I know this, | 2,2 | `3euq630cpdsxy` |
| I ate all of | 2,1 | `3boha94cc45md` |
| I'm gonna be | 2,1 | `2uc3habsivphj` |
| yuh something. | 2,4 | `35leza4iz0o8o` |
| work on Saturday. | 2,8 | `1bbqhrx711i3p` |
| night studying, | 2,5 | `1yvynmyesmhez` |
| Look at this. | 2,1 | `6j6idlcyprza` |
| the hotel an | 1,9 | `2u73xxnu28p5o` |

| Nhanh lạ | Giây | Tên |
|---|---|---|
| Is there anything I kin getcha while you're waiting? | 2,1 | `2952z397eaxvj` |
| Didja remember to lock the door when yuh left? | 1,9 | `m6m75bi623i2` |
| The match was called off cuz of the rain, so we jusst went to the pub. | 2,9 | `1p41gbxmucb8o` |
| They're thinking about moving outta the ciddy next year. | 2,3 | `7qzxj99yowak` |
| I wouldn't bother, to be honest. | 1,3 | `1yyyexi4j4t8h` |
| Whatcha gonna do about it if they dohn get back to you? | 2,2 | `herxsqn8b1li` |
| Did he tell yuh what time we're sposta meetem tomorrow? | 2,2 | `3lk6wnhxy3yex` |
| I thought you bought enough bread. | 1,3 | `32vj0mcoef405` |
