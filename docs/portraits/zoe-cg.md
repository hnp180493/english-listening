# Tranh sự kiện (CG) của Zoe (Rạp phim)

Sáu khoảnh khắc lớn trên đường tình của Zoe (`src/data/romance/cinema.ts`), mỗi cảnh một tranh: tỏ
tình, ba buổi hẹn, cầu hôn, đám cưới. Những ngày sau cưới của cô là mấy câu chuyện nhỏ, không có khoảnh khắc nào
đáng một bức tranh, nên không vẽ.

Cách vẽ, cách đặt tên ảnh và lệnh `npm run cg`: như `docs/portraits/cg.md` (mỗi tranh một cuộc chat mới, dán nguyên
khung, tải về đặt tên đúng mã, bỏ vào `portraits-src/cg/`, chạy lệnh). Đây là nhân vật riêng của app: đừng bảo AI vẽ
giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- **búi tóc cao phải trọn trong khung**: chừa khoảng trống phía trên (nhân vật đứng nửa dưới khung, wide shot). Close-up mặt dễ cắt đỉnh búi — từ chối ảnh đó, gen lại.
- Zoe đúng như tờ chân dung của cô (`docs/portraits/zoe.md`): tóc hồng tươi búi cao trên đỉnh đầu, vài lọn rủ, mắt hổ phách, da ấm sáng vừa (không nâu đậm, không trắng sứ), khoảng 25 tuổi; thường mặc áo vàng với áo khoác bò nhỏ. Max (hai tranh có anh) đúng như `docs/portraits/max.md`: tóc vàng cát dựng rối, tàn nhang, mắt xanh lá, áo phông xám than.
- **nhân vật của bạn**: ưu tiên chỉ tay / tay áo / vai. Nếu lộ tóc thì **luôn nâu đậm / đen ngắn** — không bao giờ vàng (vàng = Max). Đừng để AI đổi màu tóc giữa các tấm.
- **đừng rập khuôn**: tránh lặp “nhìn qua vai + Zoe nhìn thẳng camera / OTS”. Đổi tư thế: nghiêng profile, ngồi, chạy, quay lưng, nhảy múa, chỉ tay, nhìn phong cảnh…
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Zoe (mọi tranh của cô)

Khung chung của `cg.md` cộng dáng của Zoe, giữ y nguyên ở mọi tranh. Mọi prompt bên dưới đã ghép sẵn khung này.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.
```

## Các tranh của Zoe

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `zoe-cg-daisies` | Hoa cúc ở sảnh rạp | `cinema-confess` | 5 |
| `zoe-cg-cold-coffee` | Cốc cà phê nguội | `cinema-date-1` | 4 |
| `zoe-cg-max-on-pier` | Max ở cầu câu | `cinema-date-2` | 5 |
| `zoe-cg-midnight-screening` | Suất chiếu nửa đêm | `cinema-date-3` | 4 |
| `zoe-cg-short-film` | Cái kết hay nhất | `cinema-proposal` | 8 |
| `zoe-cg-wedding` | Máy quay vẫn chạy | `cinema-vows` | 2 |

"Hiện ở câu" đếm từ 1 (trong `src/data/cg.ts` là `line`, đếm từ 0); câu đó mang dấu `cg: '<mã>'` trong cảnh.

### `zoe-cg-daisies`: Hoa cúc ở sảnh rạp

Tỏ tình ở sảnh rạp đã tắt đèn, tối Max hẹn qua đón Zoe, bó hoa cúc (cô dị ứng hoa hồng): "Vì tôi cũng thế. Và cả tuần nay tôi ghét bản thân vì điều đó." Ngay sau đó Max bước vào.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.

The moment: a small cinema lobby at night, the main lights off, only the glow of the snack counter and the street
lights through the glass doors; spilled popcorn on the floor, a broom leaning on the counter. Zoe in a yellow top and
a small denim jacket stands holding a bouquet of white daisies, torn inside, her eyes wet, biting her lip, happy and
guilty at once. The viewer's hand at the edge of the picture, having just given her the flowers. Medium shot, moody
blue night with warm counter light.
```

### `zoe-cg-cold-coffee`: Cốc cà phê nguội

Hẹn hò lần đầu, sáng hôm sau ở công viên, cả thị trấn đang xì xào: Zoe thức trắng nói chuyện với Max, cúi mặt, hai tay siết chặt cốc cà phê đã nguội.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.

The moment: a park bench the next morning, soft grey light, a notice board with a torn sheet of paper in the
background. Zoe in her denim jacket, tired after a sleepless night, sits with her head down, both hands tight around
a cup of cold coffee. The viewer sits beside her, only a shoulder and an arm at the edge of the picture. Quiet, muted
colors, a little lonely.
```

### `zoe-cg-max-on-pier`: Max ở cầu câu

Hẹn hò lần hai ở cầu câu lúc chiều tà: Max mang trả cái chân máy Zoe để quên, đứng nhìn bạn. Gió thổi mạnh, không ai nói gì, chiếc phao khẽ chìm.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.

The moment: a wooden fishing pier at dusk, a strong wind, the lake grey and orange, a fishing float on the water.
A phone camera on a small stand points at the lake. Zoe stands with her arms wrapped around herself, hair blowing;
a few steps away stands Max, a camera tripod set down at his feet, looking calmly at the viewer. Nobody speaks.
The viewer's shoulder at the edge of the picture. Wide shot, tense and quiet.
```

### `zoe-cg-midnight-screening`: Suất chiếu nửa đêm

Hẹn hò lần ba, nửa đêm rạp vắng, Zoe chiếu bộ phim cũ cô xem cả trăm lần hồi nhỏ cho riêng hai người: "Hồi đi học em nhút nhát lắm. Mấy người trên màn hình này là bạn duy nhất của em."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.

The moment: an empty cinema at midnight, rows of red seats, an old film glowing on the big screen, with no
readable text. Zoe sits curled up in a seat with her knees pulled up, her face lit by the screen, a soft nostalgic
smile, eyes shining. The viewer sits in the next seat, a shoulder at the edge of the picture. Seen from slightly in
front, the screen's light flooding the dark room.
```

### `zoe-cg-short-film`: Cái kết hay nhất

Cầu hôn bằng một phim ngắn bạn tự quay (cầu câu, quầy vé, ghế đá — cảnh nào cũng có Zoe), chiếu trên màn hình lớn; cảnh cuối là chiếc nhẫn trên ghế hàng đầu, đèn bật sáng. "Trời ơi. Đó là cái kết hay nhất em từng xem." (Tranh không vẽ chữ trên màn hình.)

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.

The moment: the cinema auditorium as the house lights slowly come up, the big screen behind still glowing, with
no readable text. Zoe in a pretty date dress and her denim jacket has turned in her seat toward the viewer, both
hands over her mouth, tears of joy, a huge smile. The viewer's hand at the edge of the picture. Medium close shot,
warm light rising.
```

### `zoe-cg-wedding`: Máy quay vẫn chạy

Đám cưới ở quảng trường giăng đèn, Leo làm chủ hôn, Max cầm máy quay ở hàng ghế sau: "Em hứa sẽ yêu anh, kể cả khi anh nói chuyện lúc đang chiếu phim."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Zoe: a lively film lover in her mid-twenties who makes short films on her phone. Warm brown skin, bright pink
hair in a high space bun with loose strands, golden-amber eyes. Keep her face and hair exactly like this in every
picture.
Max (only in the pictures that name him): a young man in his late twenties, light skin with freckles, messy spiky
sandy-blond hair, green eyes, a charcoal-grey T-shirt.

The moment: a small town plaza in the evening, strings of warm lights, guests seated and out of focus. Zoe in a
simple white wedding dress, small white flowers in her pink space bun, holds the viewer's hands (seen at the edge of
the picture) and laughs as she speaks her vows. In the back row Max holds up a video camera, filming, with a
thumbs-up. Medium shot over the viewer's shoulder.
```
