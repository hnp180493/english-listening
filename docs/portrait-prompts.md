# Vẽ chân dung người dân bằng chat AI miễn phí

Avatar của 13 người dân Thị trấn là ảnh vẽ (nửa người, kiểu anime visual novel), tạo bằng Gemini (gemini.google.com)
hoặc ChatGPT bản miễn phí. Ai chưa có ảnh thì app vẫn dùng avatar 3D. Nhân vật người chơi tự tạo luôn dùng avatar 3D
(quá nhiều kiểu tóc / màu da để vẽ trước).

**Người Westbay (nhân vật mới, 37 người):** prompt riêng ở `docs/portraits/westbay/`, ảnh tải về bỏ vào
`portraits-src/westbay/`, cùng `npm run portraits` (xem `README.md` trong đó).

**Mỗi người MỘT ảnh: 9 vẻ mặt xếp lưới 3 × 3.** Mỗi người có một file riêng, dán là xong: `docs/portraits/<tên>.md`
(`emma.md`, `leo.md`…). Phần dưới là bản gộp (khung chung + mô tả từng người) để sửa cho tất cả một lần; sửa ở đây
thì tạo lại các file riêng cho khớp.

## Cách làm

1. Mở **một cuộc chat mới cho mỗi người**, dán nguyên khung trong file của người đó, gửi.
2. Xem kỹ: đủ 9 ô có đường kẻ trắng giữa các ô, **cả 9 ô thấy trọn đỉnh đầu** (búi tóc, đuôi ngựa, mũ, kính trên đầu
   không bị mép ô cắt), cùng một người / áo / màu nền / cỡ, đúng thứ tự. Sai chỗ nào thì bảo vẽ lại đúng chỗ đó.
3. Tải về, đặt tên `<tên>.png` (ví dụ `zoe.png`), bỏ vào thư mục `portraits-src/` ở gốc repo (thư mục này không lên git),
   rồi chạy:

   ```
   npm run portraits
   ```

   Script tìm đường kẻ trắng, cắt 9 ô, ghép lại thành một ảnh `public/portraits/<nơi>.webp` (không còn đường kẻ, mỗi ô
   384 px) và ghi danh sách vào `src/features/town/portraitFiles.ts`. Nó in ra mỗi người được mấy vẻ mặt, ô nào trống.
   Ảnh để chỗ khác thì: `npm run portraits -- --from "D:\Downloads\avatar"`. Script dùng Microsoft Edge (có sẵn trên
   Windows) để cắt ảnh, không tải gì thêm.

Khi script báo "một mặt" cho một ảnh lưới (không thấy đường kẻ, ví dụ AI vẽ các ô dính nhau), đổi tên thành
`<tên>-luoi.png`: script chia đều 3 phần mỗi chiều. Muốn sửa riêng một mặt mà không vẽ lại cả lưới: vẽ một ảnh lẻ, đặt
tên `<tên>-cuoi.png`, `-buon`, `-ngai`, `-ngac`, `-camdong`, `-doi`, `-suynghi` hoặc `-lolang`, chạy lại; mặt đó thay vào
đúng ô của nó, các ô khác giữ nguyên.

Mẹo: bản miễn phí giới hạn số ảnh mỗi ngày, làm dần, dùng cả Gemini lẫn ChatGPT cũng được. Đây là nhân vật riêng
của app: đừng bảo AI vẽ "giống Stardew" hay giống nhân vật của game nào, chỉ tả như dưới đây.

## Thứ tự 9 ô

| Ô | Vẻ mặt | Khi nào hiện |
|---|---|---|
| 1 | Bình thường | lúc nghe, mặc định |
| 2 | Cười | trả lời đúng, quà thích |
| 3 | Buồn | trả lời sai |
| 4 | Ngại ngùng | tăng thiện cảm sau một cuộc trò chuyện / một tập, quà rất thích, câu ngọt khi hẹn hò, tỏ tình |
| 5 | Bất ngờ | lúc được cầu hôn |
| 6 | Cảm động | nhận lời tỏ tình / cầu hôn, đám cưới |
| 7 | Dỗi | quà không thích, câu vụng khi hẹn hò, đưa sai món ở quầy cà phê |
| 8 | Suy nghĩ | nhân chứng trong Vụ án lúc đang kể lại |
| 9 | Lo lắng | khách ở quầy cà phê sắp hết kiên nhẫn; nhân chứng có lời bạn vừa nghe sót (đến khi nghe lại) |

Thiếu ô nào (AI vẽ hỏng, ô trống) thì app dùng vẻ mặt gần nhất: cảm động → ngại → cười; ngại → cười; dỗi → buồn;
lo lắng → buồn; suy nghĩ → bình thường; bất ngờ → bình thường.

Chỉ 9 ô, không 12: ảnh vuông 3 × 3 là kiểu chat AI vẽ ổn nhất. 12 ô thì mỗi mặt nhỏ lại (khoảng 250 px trên ảnh
1024 px) và AI hay vẽ lệch người hoặc lẫn thứ tự hơn. Cần nhiều mặt hơn thì vẽ thêm TẤM, mỗi tấm vẫn 3 × 3 (dưới đây).

## Nhiều tấm cho một người (nữ chính)

Lily có thêm 2 tấm, mỗi tấm 9 vẻ mặt mới: `docs/portraits/lily-2.md` (cảm xúc mạnh), `docs/portraits/lily-3.md`
(cảm xúc lặng). Cách làm:

1. Mỗi tấm một cuộc chat MỚI. Đính kèm ảnh tấm đầu (`lily.png`) để AI vẽ đúng người, dán khung, gửi.
2. Tải về, đặt tên `lily-2.png`, `lily-3.png` (tấm đầu là `lily.png`, gọi `lily-1.png` cũng được), bỏ vào
   `portraits-src/` cùng chỗ với `lily.png`.
3. Chạy `npm run portraits`.

Script cắt từng tấm như cũ, rồi canh cả 27 mặt theo tấm đầu: đỉnh đầu, tâm mặt, cỡ đầu (AI vẽ mỗi tấm to nhỏ, lệch
khác nhau) và màu nền, để mặt ở tấm 3 nằm đúng chỗ mặt ở tấm 1, đổi vẻ mặt không bị "nhảy". Ảnh ra vẫn là
`public/portraits/park.webp`, cao gấp 3 (tấm 2 nằm dưới tấm 1, tấm 3 dưới tấm 2). Chỉ có tấm đầu thì không canh gì,
ảnh y như trước. Một tấm đưa vào chỉ thay 9 ô của tấm đó; các tấm khác giữ nguyên, nên vẽ lại riêng tấm 3 thì chỉ
cần bỏ `lily-3.png` vào rồi chạy lại. Sửa một mặt lẻ: `lily-<vẻ mặt>.png` như cũ, vẻ mặt mới viết bằng tên tiếng Anh
ở bảng dưới (`lily-cry.png`) hoặc tiếng Việt không dấu (`lily-khoc.png`, `lily-tonthuong.png`). Muốn thử mà không đổi
app: `npm run portraits -- --out "D:\thu"` (ảnh và danh sách ra thư mục đó).

Tay giơ cao quá đỉnh đầu làm script canh nhầm ô đó; script bỏ qua số đo lệch quá xa các ô khác cùng tấm, nhưng vẫn
nên bảo AI vẽ lại ô đó.

## Tấm "cảm xúc nặng" (mọi người, một ảnh mỗi người)

Ai cũng thiếu mặt giận, khóc, sợ, nghiêm, xin lỗi, tổn thương, lo, hồi hộp (mà tâm trạng, nhắn tin và cảnh cãi nhau dùng
nhiều), và mọi ô `worried` hiện có là mặt cười gượng. Cách vẽ và danh sách 20 người: `docs/portraits/VE-THEM.md`; prompt
`docs/portraits/<tên>-nang.md` (Westbay: `docs/portraits/westbay/<tên>-nang.md`).

- Một ảnh 3 × 3 riêng, tên `<tên>-nang.png` (Westbay: `portraits-src/westbay/<id>-nang.png`), không nằm trong ảnh 27 ô: script
  làm ra `public/portraits/<placeId>-hard.webp` (3 hàng) và mục `hard` trong `portraitFiles.ts`.
- Thứ tự 9 ô (`HARD_LAYOUT` ở cả `scripts/portraits.mjs` và `portraitSheet.ts`, có test so khớp): giận, khóc, sợ / nghiêm,
  xin lỗi, tổn thương / lo, hồi hộp, dịu. Không ô nào cười, trừ "dịu" cười thoảng.
- Script cắt và canh đầu, cỡ, màu nền theo tấm đầu như tấm 2, 3. Sửa một ô: `<tên>-nang-<mặt>.png` (`-nang-khoc`, `-nang-gian`…).
- `sheetCell`: với ai có tấm này, mặt của chín mood trên lấy ở đây TRƯỚC các ô cũ của cùng mood (thay `worried` cười gượng,
  `hurt` / `sorry` của Lily, `nervous` của Zoe); một ô cũ GẦN hơn trong chuỗi lùi (`MOOD_FALLBACK`) vẫn thắng ô xa hơn của
  tấm này (`determined` thật của Lily hơn `serious`); ô trống thì lùi như cũ; bộ đồ riêng giữ luật riêng (9 mặt cơ bản
  của bộ đó). Ai không có tấm này: y như trước.
- `plainFace(mood, người)` (core/town/faceMood.ts) không đổi mood nghiêm thành `sad` với người có mặt thật cho mood đó
  (`portraitSheet.ts` đăng ký qua `setRealFace`).

## Trang phục theo cảnh

Kiểu galgame: mỗi bộ đồ một tấm 3 × 3 riêng, 9 vẻ mặt CƠ BẢN (thứ tự như tấm đầu), và mỗi tấm có thể có hai dáng:
nhìn nghiêng 3/4 (như mọi người dân) và nhìn thẳng vào người chơi. Lily (vẽ đủ ngày 2026-12-06, 14 tấm):

| `outfit` | Nhìn nghiêng | Nhìn thẳng | Ảnh ra | Mặc khi (mặc định của app) |
|---|---|---|---|---|
| `everyday` | `lily.png`, `lily-2.png`, `lily-3.png` | `lily-1.1.png`, `lily-2.1.png`, `lily-3.1.png` | `park.webp`, `park-front.webp` | mọi cảnh khác |
| `work` | (không có) | `lily-work.png` (đặt tên `lily-work-1.1.png`) | `park-work-front.webp` | cảnh gắn `outfit: 'work'` |
| `run` | `lily-run.png` | (không có) | `park-run.webp` | cảnh gắn `outfit: 'run'` |
| `date` | `lily-date.png` | `lily-date-1.1.png` | `park-date.webp`, `park-date-front.webp` | buổi hẹn, cầu hôn, ngày kỷ niệm |
| `home` | `lily-home.png` | `lily-home-1.1.png` | `park-home.webp`, `park-home-front.webp` | chuyện mỗi ngày khi đã cưới, chơi với con, lúc có em bé |
| `wedding` | `lily-wedding.png` | `lily-wedding1.png` (đặt tên `lily-wedding-1.1.png`) | `park-wedding.webp`, `park-wedding-front.webp` | đám cưới |

`date` là áo len tím, `home` là váy hướng dương (chủ app đổi chéo so với prompt đầu: áo len hợp đi hẹn hơn). Prompt:
`docs/portraits/lily-<bộ>.md`; bản nhìn thẳng là cùng khung, thay `three-quarter view` bằng `front view` (ghi trong từng
file). `lily-work.png` vẽ khác nét hẳn (nét đậm, màu sáng, băng đô mảnh): dùng được, nhưng nhìn ra khác bộ.

Cách làm: mỗi tấm một chat mới, đính kèm `lily.png`, dán khung trong file prompt, lưu đúng tên vào `portraits-src/`,
chạy `npm run portraits`. Tên tấm nhìn thẳng: số tấm rồi `.1` (`lily-1.1.png`, `lily-date-1.1.png`) hoặc thêm
`-thang` (`lily-date-thang.png`). Script cắt 9 ô rồi canh đầu, cỡ mặt, màu nền mọi tấm cho khớp tấm đầu; cỡ của một
bộ đồ được so từng mặt với cùng mặt ở tấm đầu cùng dáng (vẽ to nhỏ khác nhau tới 25% vẫn về đúng cỡ); ảnh không có
gì mới thì không bị lưu đè. Tên tiếng Việt cũng được (`lily-ao-cuoi.png`, `lily-chay-bo.png`, `lily-hen-ho.png`,
`lily-o-nha.png`, `lily-cong-so.png`); "cưới" phải viết "áo cưới" hoặc `wedding` (không dấu thì "cưới" trùng
"cười"). Sửa một mặt lẻ của một bộ: `lily-wedding-cuoi.png`, `lily-run-lolang.png`…

Trong app: một câu thoại có thể gắn `outfit` và `pose` (`'side'` nghiêng / `'front'` thẳng; trường tùy chọn, trên cùng
các kiểu câu như `mood`). Cả hai giữ từ câu đó tới hết cảnh, đến khi một câu khác gắn cái khác; gắn ở câu đầu tiên là
cả cảnh. Không câu nào gắn thì app chọn theo bối cảnh: bộ đồ theo cột cuối; dáng nhìn thẳng ở mọi cảnh hẹn hò, cưới,
sống chung (nói với người chơi), nhìn nghiêng ở chỗ khác. Bộ / dáng nào chưa vẽ thì: bộ đó dáng kia, rồi đồ thường
cùng dáng, rồi đồ thường dáng kia. Trong một bộ, vẻ mặt của tấm 2–3 (khóc, cười lớn…) dùng mặt cơ bản gần nhất của
chính bộ đó (khóc → buồn trong váy cưới), không đổi về đồ thường. Nhân vật 3D trong thị trấn không đổi đồ.

## Vẻ mặt theo câu thoại

Mỗi câu thoại có thể mang một vẻ mặt: trường `mood` (tùy chọn) trên câu của tập truyện (`StoryLine`), trò chuyện
nhanh (`QuickChatLine`), chuyện ngoài đường (`StreetTalkLine`), cảnh hẹn hò / cưới / sống chung (`ChatLine`), drama
(`DramaLine`) và cảnh nghe / cảnh Westbay (`SceneLine`, `CityLine`). Ví dụ:

```ts
{ who: 'them', en: "Don't wait for me.", vi: 'Đừng đợi em.', mood: 'hurt' },
```

Khi câu đó đang hiện (đang nói, hoặc là câu cuối trên màn), chân dung lấy vẻ mặt đó; nhân vật 3D trong thị trấn
cũng đổi mặt theo (trong lúc trò chuyện, xong thì về mặt thường). Vẻ mặt giữ qua lời dẫn và câu của người chơi, đến
câu kế tiếp của chính người đó: câu không có `mood` thì về mặt mặc định của màn (mặt mở cảnh, hoặc mặt phản ứng với
câu trả lời). Phản ứng với câu trả lời (đúng thì cười, sai thì buồn, chọn câu ngọt thì ngại) vẫn như cũ và thắng
mặt của các câu TRƯỚC câu trả lời; câu đáp lại sau đó có `mood` thì lấy `mood` đó. Lời dẫn (`who: 'narr'`) cũng có
thể mang `mood` (kể nét mặt người đó). `mood` trên câu của người khác (người chơi, đứa con, hàng xóm ghé qua) không
đổi mặt người đang hiện chân dung.

Ai chưa vẽ tấm 2–3 thì app dùng mặt gần nhất có sẵn (cột cuối), nên gắn `mood` cho mọi người đều an toàn.

| `mood` | Tấm, ô | Vẻ mặt | Dùng khi | Thiếu thì dùng |
|---|---|---|---|---|
| `neutral` | 1, 1 | bình thường | mặc định, không cần gắn | |
| `happy` | 1, 2 | cười | vui, đồng ý, khen | bình thường |
| `sad` | 1, 3 | buồn | thất vọng nhẹ, tiếc | bình thường |
| `love` | 1, 4 | ngại, đỏ mặt | được khen, nói lời thích, câu ngọt | cười |
| `surprised` | 1, 5 | bất ngờ | tin bất ngờ, được tặng quà, cầu hôn | bình thường |
| `moved` | 1, 6 | cảm động, rưng rưng cười | nhận lời, đám cưới, được nhớ tới | ngại → cười |
| `pout` | 1, 7 | dỗi | hờn nhẹ, trách yêu | buồn |
| `thinking` | 1, 8 | suy nghĩ | nhớ lại, cân nhắc, kể chuyện cũ | bình thường |
| `worried` | 1, 9 | lo lắng, ngượng | lo, bối rối nhẹ, ngại nhờ | buồn |
| `laugh` | 2, 1 | cười lớn | chuyện buồn cười, đùa qua lại | cười |
| `tease` | 2, 2 | nháy mắt trêu | trêu người chơi, nói đùa có ý | cười |
| `flustered` | 2, 3 | bối rối đỏ mặt | bị trêu, bị bắt quả tang thích ai | ngại → cười |
| `cry` | 2, 4 | khóc | đau lòng, tin dữ, khóc thật | buồn |
| `angry` | 2, 5 | giận thật | cãi nhau, bị xúc phạm (không đáng yêu) | dỗi → buồn |
| `scared` | 2, 6 | sợ | hoảng (chó lạc, đuối nước), tin xấu đột ngột | lo lắng → bất ngờ |
| `excited` | 2, 7 | háo hức | rủ đi chơi, tin vui lớn | cười lớn → cười |
| `determined` | 2, 8 | quyết tâm | quyết định lớn, hứa làm bằng được | nghiêm túc → bình thường |
| `relieved` | 2, 9 | nhẹ nhõm | qua cơn lo, mọi chuyện ổn | dịu dàng → cười |
| `gentle` | 3, 1 | dịu dàng | lời yêu thương lặng lẽ, cảm ơn thật lòng | bình thường |
| `wistful` | 3, 2 | bâng khuâng | nhớ chuyện cũ, nói về người đã xa | buồn |
| `sleepy` | 3, 3 | buồn ngủ | sáng sớm, khuya, sau ngày dài | bình thường |
| `proud` | 3, 4 | tự hào | khoe việc làm được, khen người chơi | cười |
| `serious` | 3, 5 | nghiêm túc | sắp nói điều quan trọng | quyết tâm → bình thường |
| `confused` | 3, 6 | khó hiểu | không hiểu ý, nghe lạ | suy nghĩ |
| `sorry` | 3, 7 | xin lỗi | xin lỗi, nhận lỗi | lo lắng → buồn |
| `nervous` | 3, 8 | hồi hộp | trước câu tỏ tình, trước buổi hẹn, chờ tin | lo lắng |
| `hurt` | 3, 9 | tổn thương, cười gượng | giấu buồn, "đừng đợi em", chia tay | khóc → buồn |

Mẹo cho người viết: đừng gắn mọi câu; gắn ở câu cảm xúc đổi (thường 2–4 câu một cảnh), câu sau không gắn thì mặt về
mặc định. Mặt hiện trước khi người học trả lời ý nghĩa câu, nên mặt có thể gợi ý: đó là chủ ý (ngoài đời cũng nhìn
mặt mà đoán), nhưng đừng dùng mặt để thay cho lời.

## Khung chung

Trong file từng người, `<WHAT IS ON TOP OF THE HEAD>` là thứ dễ bị cắt nhất của người đó (búi tóc, đuôi ngựa, mũ,
kính trên đầu), `her/his` theo giới tính, và dòng `Character:` ở cuối là mô tả bên dưới.

```
Draw an original character expression sheet in the style of a modern anime visual novel.
One square image (1:1) divided into a 3 x 3 grid: nine equal square panels separated by clear white gutters,
with a thin white margin around the outside. No text, no numbers, no labels, no watermark, no logo.

Every panel shows the same character with an identical face, hairstyle, outfit and plain solid background color,
drawn at the same size and from the same distance: a bust shot from the mid-chest up, the face centered,
body turned slightly to the left (three-quarter view). The whole head always fits inside the panel with clear
empty space above it: <WHAT IS ON TOP OF THE HEAD> fully visible in all nine panels, never cut off or touching
the panel's top edge. Hands, when shown, stay inside the panel too.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm lighting with a subtle rim light, cozy pastel colors, attractive and friendly.
Adult character, wholesome, everyday clothes as described.

Panels, left to right, top to bottom:
1. Neutral: a gentle friendly smile, looking at the viewer.
2. Happy: a big happy smile, eyes closed in a cheerful curve (^ ^), a light blush.
3. Sad: a little sad and disappointed, eyebrows raised in the middle, a small downturned mouth,
   eyes glancing down. No tears.
4. Shy: a deep blush across the cheeks and nose, a soft embarrassed smile, eyes glancing away,
   one hand lightly touching her/his cheek.
5. Surprised: eyes wide and sparkling, eyebrows raised, a small open "oh" mouth,
   both hands raised close to her/his mouth.
6. Moved: glistening happy tears at the corners of the eyes, a warm trembling smile, a soft blush,
   hands held together at her/his chest.
7. Sulking: cheeks puffed, a small pout, eyebrows slightly knitted, looking to the side, arms folded.
   Still cute, not angry.
8. Thinking: curious, one hand on her/his chin, eyes glancing up, a small thoughtful smile.
9. Worried: nervous and unsure, eyebrows tilted up, a small awkward smile, a drop of sweat on the temple,
   one hand scratching the back of her/his head.

Character: <mô tả của người đó, ở dưới>
```

## Từng người

| Tên file | Người | Nơi |
|---|---|---|
| `leo.png` | Leo | Quảng trường |
| `emma.png` | Emma | Quán cà phê |
| `mia.png` | Mia | Nhà bạn |
| `grace.png` | Grace | Nhà |
| `ben.png` | Ben | Cửa hàng |
| `sarah.png` | Sarah | Văn phòng |
| `daniel.png` | Daniel | Trường học |
| `sam.png` | Sam | Bến xe |
| `kim.png` | Kim | Phòng khám |
| `zoe.png` | Zoe | Rạp phim |
| `max.png` | Max | Tiệm điện thoại |
| `lily.png` | Lily | Công viên |
| `tom.png` | Tom | Bảng tin |

**Leo** (`leo.png`)
```
Character: Leo, a warm, outgoing young man in his late twenties who welcomes every newcomer to a small town and
runs its clean-ups and lantern festival. Warm medium-brown skin, short curly dark-brown hair, amber eyes,
an easy open smile. Coral-orange hoodie with the hood down. Background: soft peach.
```

**Emma** (`emma.png`)
```
Character: Emma, a cheerful barista in her mid-twenties who remembers every customer's usual order.
Fair skin, chestnut-brown hair in a high ponytail tied with a pink ribbon, side-swept bangs, green eyes,
a bright friendly expression. Pink blouse under a mint-green café apron. Background: soft mint green.
```

**Mia** (`mia.png`)
```
Character: Mia, a playful, chatty young woman in her early twenties, the learner's best friend.
Light skin with a few freckles, glossy black hair in twin tails with pink hair ties, straight bangs, violet eyes,
a mischievous grin. Lilac T-shirt. Background: soft lavender.
```

**Grace** (`grace.png`)
```
Character: Grace, a kind elderly British lady in her seventies, a retired nurse who grows roses and treats
the neighbours like family. Fair skin with soft wrinkles, silver-grey hair in a neat bun, round glasses,
gentle blue-grey eyes, a warm motherly smile. Rose-pink cardigan over a white blouse. Background: soft blush pink.
```

**Ben** (`ben.png`)
```
Character: Ben, a good-humoured shopkeeper in his early thirties who jokes about everything and runs the shop
his dad opened. Light tan skin, short dark-brown hair, a neatly trimmed short beard, warm brown eyes,
a broad build, a playful grin. Cream shirt with a forest-green shop apron. Background: soft sage green.
```

**Sarah** (`sarah.png`)
```
Character: Sarah, a busy, capable office worker in her late twenties, confident and a little teasing.
Fair skin with light freckles, a sleek red bob haircut, teal eyes, a composed smart look. Navy blazer over a white
collared blouse. Background: soft teal.
```

**Daniel** (`daniel.png`)
```
Character: Daniel, a gentle British teacher in his early thirties who teaches an evening English class and has
been writing a novel for years. Deep brown skin, short neat black hair, round dark-framed glasses, warm dark-brown
eyes, a calm kind smile. Mustard-yellow sweater over a white shirt collar with a burgundy tie.
Background: soft butter yellow.
```

**Sam** (`sam.png`)
```
Character: Sam, a calm, reliable bus station attendant in his late twenties who has a dog named Chip.
Tan skin, short black hair under a navy transit cap with a gold band and badge, blue eyes, a quiet friendly look.
Navy uniform shirt with a gold tie. Background: soft cornflower blue.
```

**Kim** (`kim.png`)
```
Character: Kim, a caring young doctor in her late twenties with a teasing sense of humour who goes running at six
every morning. Light skin, black hair in a sleek ponytail with long side bangs, dark indigo-blue eyes,
a confident gentle smile. White doctor's coat over light-blue scrubs, a stethoscope around her neck.
Background: soft periwinkle.
```

**Zoe** (`zoe.png`)
```
Character: Zoe, a lively film lover in her mid-twenties who makes her own short films on her phone.
Warm brown skin, bright pink hair in a high space bun with loose strands, golden-amber eyes, an excited sparkle.
Yellow top with a small denim jacket collar visible. Background: soft pastel pink.
```

**Max** (`max.png`)
```
Character: Max, an easy-going Australian tech guy in his late twenties who fixes phones and makes repair videos.
Light skin with freckles, messy spiky sandy-blond hair, green eyes, a relaxed lopsided grin.
Charcoal-grey T-shirt with a small round teal logo. Background: soft leaf green.
```

**Lily** (`lily.png`)
```
Character: Lily, a sweet, slightly shy young woman in her mid-twenties who loves sunflowers and her new puppy.
Fair skin, long wavy strawberry-blonde hair with a pink flower headband, sky-blue eyes, a soft hopeful smile.
Light-green blouse. Background: soft sky blue.
```

**Tom** (`tom.png`)
```
Character: Tom, a cool, confident young man in his late twenties who organises the town fair and every event.
Deep brown skin, short spiky black hair with sunglasses pushed up on his head, amber eyes, a self-assured smirk.
Red hoodie. Background: soft coral red.
```
