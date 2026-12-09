# Tranh sự kiện (CG) và album "Kỷ niệm"

CG là **một bức tranh ngang** vẽ một khoảnh khắc lớn trên đường tình (tỏ tình, hẹn hò, cầu hôn, đám cưới, những
chương sau cưới), kiểu visual novel. Tới đúng câu thoại đó trong cảnh, tranh hiện lên đầy bề ngang
khung trò chuyện (mờ dần vào), chạm vào là xem lớn. Sau đó tranh nằm trong album **Kỷ niệm** (menu Chơi → Kỷ niệm):
chưa tới thì thẻ khóa, không lộ tên; tới rồi thì mở, xem lớn được và nghe lại lời thoại của cảnh.

Chưa vẽ tranh nào thì mọi cảnh vẫn chơi y như cũ; album ghi "Chưa có tranh" cho kỷ niệm đã mở mà chưa có tranh.
Vẽ xong, chạy lệnh, tranh tự hiện (cả với những cảnh đã chơi qua: cảnh tỏ tình, hẹn hò, cầu hôn, cưới, có con đã ghi
trong sổ thì kỷ niệm của nó tự mở).

> **Đã gắn vào cảnh (2026-12-06):** tuyến mới của Lily đã gộp, và cả mười câu đã được đánh dấu bằng `cg: '<mã>'`
> trong `src/data/romance/park.ts`. Dấu đó đi theo câu, nên câu "nhớ lựa chọn" bị ẩn cũng không làm lệch chỗ tranh hiện.

## Cách làm (giống chân dung)

1. Mở **một cuộc chat mới cho mỗi tranh** với Gemini (gemini.google.com) hoặc ChatGPT bản miễn phí, dán nguyên khung
   của tranh đó (bên dưới), gửi.
2. Xem kỹ (danh sách "Xem kỹ" bên dưới). Sai chỗ nào thì bảo vẽ lại đúng chỗ đó.
3. Tải về, đặt tên đúng **mã của tranh** (ví dụ `lily-cg-sunrise.png`; viết hoa, có dấu cách cũng được:
   `Lily CG Sunrise.png`), bỏ vào thư mục `portraits-src/cg/` ở gốc repo (thư mục này không lên git), rồi chạy:

   ```
   npm run cg
   ```

   Script thu ảnh về tối đa 1600 × 1000 px (giữ nguyên tỉ lệ), nén WebP vào `public/cg/<mã>.webp` và ghi danh sách
   app đọc vào `src/features/town/cg/cgFiles.ts`. Ảnh để chỗ khác: `npm run cg -- --from "D:\Downloads\cg"`. Script
   dùng Microsoft Edge có sẵn để đổi ảnh, không tải gì thêm. Vẽ lại một tranh: bỏ ảnh mới cùng tên vào, chạy lại.
4. Bản portable (`npm run portable`) chép thư mục `cg/` ra cạnh file HTML, như `audio/` và `portraits/`: mang theo
   cả thư mục đó.

Mẹo: bản miễn phí giới hạn số ảnh mỗi ngày, vẽ dần. Đây là nhân vật riêng của app: đừng bảo AI vẽ giống game nào.

## Vẽ tự động bằng key Gemini (`npm run cg:generate`)

Script `scripts/cg-generate.mjs` làm thay bước 1–3 ở trên: lấy đúng prompt của từng tranh trong tờ của người đó, gửi
kèm tờ chân dung của họ (`public/portraits/<chỗ>.webp`) làm ảnh mẫu để giữ mặt, lưu ảnh về
`portraits-src/cg/<mã>.png`, rồi tự chạy `npm run cg` để tranh hiện trong app.

**Phải biết trước (xem trang của Google ngày 2026-12-09):** model vẽ ảnh mới nhất là `gemini-nano-banana-3`
("Nano Banana 3"; hằng `CG_MODEL` trong script). Trang giá của Google ghi mọi model vẽ ảnh là **"Not available" ở free
tier**: **key miễn phí không vẽ được**. Chạy bằng key free thì script báo đúng một câu như vậy rồi dừng, không tốn gì.
Muốn vẽ tự động phải bật billing (Tier 1) cho project của key ở aistudio.google.com: khoảng 0,05 USD một tranh 2K
(0,034 USD bản 1K), cả 68 tranh khoảng 3,4 USD; Tier 1 cho 100 lượt mỗi phút, 1.000 lượt mỗi ngày. Script gọi
Interactions API (`/v1beta/interactions`, Google gọi `generateContent` là cách cũ), tranh ngang 16:9, cỡ 2K.

Trong cmd, ở thư mục repo (key chỉ sống trong cửa sổ cmd đó, không ghi vào file nào):

```
set GEMINI_API_KEY=dan-key-vao-day
npm run cg:generate -- --dry-run
npm run cg:generate -- --limit 3
```

- `--dry-run`: liệt kê những tranh sẽ vẽ (mặc định: mọi CG chưa có tranh), prompt lấy ở đâu, có ảnh mẫu không, ước
  tính tiền. Không gửi gì, không cần key.
- Không có `--limit` thì mỗi lần vẽ 5 tranh đầu còn thiếu. `--who emma` (tên hoặc mã chỗ): tranh của một người.
  `--id lily-cg-sunrise`: một tranh. `--size 1K` rẻ hơn, hơi mờ hơn.
- **Không bao giờ ghi đè.** Tranh nào đã có (ở `portraits-src/cg/` hoặc `public/cg/`) thì bỏ qua. Muốn vẽ lại:
  `--id <mã> --force` vẽ bản mới `<mã>-v2.png` nằm cạnh bản cũ; thấy bản mới đẹp hơn thì cất bản cũ đi, đổi tên bản
  mới thành `<mã>.png`, chạy `npm run cg`.
- Google từ chối một tranh (an toàn, hay trả về không có ảnh): script bỏ qua tranh đó, ghi tên ở cuối.
- Hết lượt (429): dừng ngay, giữ những tranh đã vẽ; chạy lại sau, nó chỉ vẽ những tranh còn thiếu.
- Vẽ xong vẫn **xem kỹ từng tranh** (danh sách bên dưới): AI vẽ sai thì vẽ lại bằng `--force` hoặc tay như cũ.
- Thử với máy chủ giả: `GEMINI_BASE_URL` chỉ nhận 127.0.0.1 / localhost; test: `npm run cg:test` (không gọi mạng).

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo (trong cảnh app cắt khung 16:9, giữ phần trên: tranh
  vuông sẽ mất bớt trên dưới);
- Lily đúng như tờ chân dung của cô (`docs/portraits/lily.md`): tóc dài gợn sóng màu vàng dâu, băng đô hoa hồng,
  mắt xanh da trời, da sáng, khoảng 25 tuổi;
- Pip đúng một kiểu ở mọi tranh: chó con lông xù màu kem trắng, tai cụp, vòng cổ đỏ;
- **không thấy mặt nhân vật của bạn** (người chơi tự chọn giới tính, tóc, da: tranh không đoán được). Chỉ thấy một bàn
  tay, tay áo, bờ vai hoặc tấm lưng ở mép tranh, hoặc vẽ như ta đang nhìn bằng mắt mình;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung chung (mọi CG)

Mọi prompt bên dưới đã ghép sẵn khung này. Sửa ở đây thì sửa cả các prompt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.
```

## Các tranh của Lily

Mười khoảnh khắc lấy đúng theo tuyến mới của Lily (`docs/portraits/lily-cg-moments.md`): mã, cảnh
và câu như ghi ở đó. Prompt dưới đây là khung chung + khoảnh khắc ấy.

| Mã | Tên trong album | Cảnh | Hiện ở câu | Bộ đồ |
|---|---|---|---|---|
| `lily-cg-bench-confession` | Bên ghế đá sau cơn mưa | `park-confess` | 7 | `everyday` |
| `lily-cg-first-lesson` | Buổi học bơi đầu tiên | `park-date-5` | 6 | (đồ bơi) |
| `lily-cg-loom-party` | Chuyến xe số 9 lúc nửa đêm | `park-date-6` | 5 | `date` |
| `lily-cg-sunrise` | Bình minh trên đồi | `park-date-7` | 6 | `run` |
| `lily-cg-suitcase` | Chiếc vali dang dở | `park-date-8` | 6 | `home` |
| `lily-cg-hives` | Những tổ ong của ông | `park-date-9` | 5 | `everyday` |
| `lily-cg-rain-bench` | Dưới mưa, em ở lại | `park-date-10` | 7 | `everyday` |
| `lily-cg-pier-proposal` | Lời cầu hôn trên cầu câu | `park-proposal` | 6 | `date` |
| `lily-cg-wedding` | Lời thề ở quảng trường | `park-vows` | 2 | `wedding` |
| `lily-cg-across-the-lake` | Bơi qua hồ | `park-story-18` | 6 | (đồ bơi) |

"Hiện ở câu" đếm từ 1 (trong `src/data/cg.ts` là `line`, đếm từ 0, tính cả những câu "nhớ lựa chọn" như văn bản
viết). "Bộ đồ" là tên bộ đồ của Lily (`everyday work run date home wedding`, `core/town/outfit.ts`): tả áo trong
prompt cho khớp bộ đó trên tờ chân dung của cô. Hai tranh bơi không có bộ nào: đồ bơi một mảnh, giản dị.

### `lily-cg-bench-confession`: Bên ghế đá sau cơn mưa

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: the park after rain, early evening, wet leaves shining under a street lamp, the old stone bench.
Lily sits on the bench holding a bouquet of sunflowers against her chest, blushing, laughing through happy tears,
looking down at Pip, who barks up at her. She wears her everyday light-green blouse and a soft cardigan.
Medium shot from the side, the viewer's shoulder at the edge of the picture.
```

### `lily-cg-first-lesson`: Buổi học bơi đầu tiên

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: dusk on a wooden pier, the lake flat and orange. Lily sits wrapped in a big towel over a simple
one-piece swimsuit, wet hair, knees pulled up, looking out over the water with a far-away, fragile expression.
The viewer's hand rests beside hers on the boards. Wide shot from behind and to the side, small figures against a
big sky.
```

### `lily-cg-loom-party`: Chuyến xe số 9 lúc nửa đêm

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: near midnight inside an empty city bus, city lights streaking past the window. Lily in a simple
party dress, her heels in her lap, leans her head against the window with a tired, honest half-smile. Seen from the
seat opposite, warm bus light inside, cool blue night outside.
```

### `lily-cg-sunrise`: Bình minh trên đồi

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: the top of a grassy hill at sunrise after a morning run, a lake below catching the first light.
Lily in running clothes, hair tied up with the flower headband, sits on the grass hugging her knees, eyes on the
horizon, serious and a little ashamed. Low wide shot into the sun, a soft rim light around her.
```

### `lily-cg-suitcase`: Chiếc vali dang dở

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: her small flat at night, a single lamp, an open suitcase on the bed with clothes half packed, a framed
photo of an old woman (her grandmother) on top. Lily in home clothes stands by the bed trying to smile while her eyes
are red and wet; Pip lies on the suitcase as if to stop it. Medium shot from the doorway.
```

### `lily-cg-hives`: Những tổ ong của ông

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: a grassy cliff by the sea in the afternoon, white wooden beehives in a row, the sea bright behind.
Lily in a cardigan points at the hives with a jar of honey in her other hand, smiling; her kind grandmother sits on a
stool in a straw hat in the background, watching. Wide, sunny, windy, her hair blowing.
```

### `lily-cg-rain-bench`: Dưới mưa, em ở lại

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: the old park bench in heavy rain, late afternoon, grey light. Lily, soaked, no umbrella, stands up
from the bench facing the viewer, rain on her face, an open, brave expression, almost laughing; Pip pulls on his
lead toward her. Close shot, rain streaks in the foreground.
```

### `lily-cg-pier-proposal`: Lời cầu hôn trên cầu câu

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: early morning on a wooden pier, mist on the lake. Seen from low, as if the viewer is kneeling: Lily
holds a small open ring box she has just untied from Pip's collar, one hand over her mouth, happy tears, cheeks
flushed. Pip runs circles round her.
```

### `lily-cg-wedding`: Lời thề ở quảng trường

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: a small town plaza in the morning, flowers and bunting, townspeople seated and out of focus. Lily in
a simple white wedding dress, a sunflower bouquet, holds the viewer's hands (seen at the edge of the picture),
speaking her vows with shining eyes; Pip in a white bow sits beside her; an old woman in the front row holds a jar of
honey. Medium shot over the viewer's shoulder.
```

### `lily-cg-across-the-lake`: Bơi qua hồ

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Lily: a sweet, slightly shy young woman in her mid-twenties. Fair skin, long wavy strawberry-blonde hair with a pink
flower headband, sky-blue eyes, a soft hopeful smile. Keep her face and hair exactly like this in every picture.
Pip: her small scruffy cream-and-white puppy with floppy ears and a red collar.

The moment: the far shore of a lake in the early morning. Lily stands waist-deep in a simple one-piece swimsuit,
just arrived after swimming across, hair dripping, laughing like a child with her arms thrown wide, the long wake of
her swim behind her on the mirror-flat water. Wide shot from the shore where the viewer waits, Pip barking at the
water's edge.
```

## Tranh của những người khác trong thị trấn

Năm người nữa mà nhân vật nam tán được, mỗi người sáu tranh (tỏ tình, ba buổi hẹn, cầu hôn, đám cưới), đã gắn vào câu
trong cảnh. Mỗi tờ có khung riêng của người đó (khung chung ở trên + dáng của họ) và sáu prompt ghép sẵn:

- Emma (quán cà phê): `docs/portraits/emma-cg.md`
- Mia (nhà bạn): `docs/portraits/mia-cg.md`
- Sarah (văn phòng): `docs/portraits/sarah-cg.md`
- Kim (phòng khám): `docs/portraits/kim-cg.md`
- Zoe (rạp phim): `docs/portraits/zoe-cg.md`

## Cho người làm code

- Danh sách: `src/data/cg.ts` (`id`, `placeId`, `title`, `scene`, `line`). Câu nào có CG thì `romance/StoryChat` gắn
  `features/town/cg/CgInScene` ngay trên câu đó. Nội dung đánh dấu câu bằng trường tùy chọn `cg: '<id>'` trên
  `ChatLine` (`core/town/romanceTypes.ts`); cảnh chưa đánh dấu thì dùng `line` của danh sách (vị trí câu, đếm từ 0).
  CG chỉ hiện khi người trong cảnh đúng là `placeId` của nó (cảnh của con dùng chung cho mọi người phối ngẫu).
- Đã thấy: key `town-cg` (đồng bộ, `core/town/cg.ts` + `cgStore.ts`, gộp lấy lần thấy sớm hơn: `syncMerge` `mergeCg`).
  Thêm vào đó, cảnh mà sổ đã ghi (tỏ tình, ba buổi hẹn, cầu hôn, cưới, đứa con đầu của cặp đó, và sự kiện `scene` mang
  mã cảnh của các buổi hẹn sau và các chương hậu truyện) cũng tính là đã thấy.
  Chế độ admin thấy hết.
- Album: hoạt động `memories` ("Kỷ niệm", `features/town/cg/MemoriesPanel.tsx`), theo giới tính nhân vật thì chỉ hiện
  những tuyến người đó hẹn hò được.
- Tranh: `public/cg/<id>.webp` + `cgFiles.ts` (do `npm run cg` viết). Thêm tuyến khác: thêm dòng vào `CGS`, viết prompt
  ở đây, vẽ, chạy lệnh.
