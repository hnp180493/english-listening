# Tranh sự kiện (CG) của Kim (Phòng khám)

Sáu khoảnh khắc lớn trên đường tình của Kim (`src/data/romance/clinic.ts`), mỗi cảnh một tranh: tỏ
tình, ba buổi hẹn, cầu hôn, đám cưới. Những ngày sau cưới của cô là mấy câu chuyện nhỏ, không có khoảnh khắc nào
đáng một bức tranh, nên không vẽ.

Cách vẽ, cách đặt tên ảnh và lệnh `npm run cg`: như `docs/portraits/cg.md` (mỗi tranh một cuộc chat mới, dán nguyên
khung, tải về đặt tên đúng mã, bỏ vào `portraits-src/cg/`, chạy lệnh). Đây là nhân vật riêng của app: đừng bảo AI vẽ
giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Kim đúng như tờ chân dung của cô (`docs/portraits/kim.md`): tóc đen buộc đuôi ngựa gọn, mái dài hai bên, mắt xanh chàm đậm, da sáng, gần 30 tuổi; ở phòng khám thì áo blouse trắng ngoài bộ đồ xanh nhạt, ống nghe trên cổ.
- **không thấy mặt nhân vật của bạn**: chỉ một bàn tay, tay áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Kim (mọi tranh của cô)

Khung chung của `cg.md` cộng dáng của Kim, giữ y nguyên ở mọi tranh. Mọi prompt bên dưới đã ghép sẵn khung này.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.
```

## Các tranh của Kim

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `kim-cg-pulse` | Tim ai đập nhanh hơn | `clinic-confess` | 6 |
| `kim-cg-morning-run` | Chạy bộ lúc sáu giờ | `clinic-date-1` | 6 |
| `kim-cg-asleep-shoulder` | Ngủ quên trên vai anh | `clinic-date-2` | 4 |
| `kim-cg-orchard` | Vườn táo chiều nắng | `clinic-date-3` | 6 |
| `kim-cg-sunflower-ring` | Chiếc nhẫn trên bông hướng dương | `clinic-proposal` | 6 |
| `kim-cg-wedding` | Lúc ốm đau cũng như khi khỏe mạnh | `clinic-vows` | 4 |

"Hiện ở câu" đếm từ 1 (trong `src/data/cg.ts` là `line`, đếm từ 0); câu đó mang dấu `cg: '<mã>'` trong cảnh.

### `kim-cg-pulse`: Tim ai đập nhanh hơn

Tỏ tình lúc phòng khám vừa đóng cửa, với bó hướng dương: Kim cầm cổ tay bạn như bắt mạch. "Tim anh đập nhanh quá. Mà tim em cũng thế."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.

The moment: a small town clinic just after closing, half the lights off, a warm desk lamp. Kim in her white
doctor's coat over light-blue scrubs, a stethoscope around her neck, holds a bouquet of sunflowers in one arm and with
her other hand gently takes the viewer's wrist (seen at the edge of the picture) as if checking a pulse; she is
blushing, with a teasing, tender smile. Medium close shot.
```

### `kim-cg-morning-run`: Chạy bộ lúc sáu giờ

Hẹn hò lần đầu là chạy bộ lúc sáu giờ sáng quanh hồ: bạn hết hơi sau một vòng, hai người đi bộ. "Thật ra em thích đi bộ với anh hơn."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.

The moment: six in the morning in a park by a lake, soft mist on the water, the sun just rising. Kim in running
clothes, a light zip jacket and leggings, her ponytail swinging, walks beside the viewer on the lakeside path and turns
to them with a bright, easy smile. Seen from slightly behind, the viewer's shoulder at the edge of the picture. Fresh,
cool, golden morning light.
```

### `kim-cg-asleep-shoulder`: Ngủ quên trên vai anh

Hẹn hò lần hai ở rạp, Kim vừa trực đêm: phim chiếu được mười lăm phút, đầu cô đã tựa lên vai bạn, ngủ say.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.

The moment: inside a dark cinema, the screen's light flickering. Kim in a casual hoodie is fast asleep with her
head resting on the viewer's shoulder (seen at the edge of the picture), lips slightly parted, peaceful and very tired,
a drink still in the cup holder. Close shot from the viewer's side, cool blue light on her sleeping face.
```

### `kim-cg-orchard`: Vườn táo chiều nắng

Hẹn hò lần ba ở vườn táo, bạn cầm giỏ: Kim kể vì sao làm bác sĩ, vì bà từng làm ở phòng khám. "Em muốn được như bà. Một người ai cũng tin cậy."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.

The moment: an apple orchard on a sunny afternoon, trees heavy with red apples, light falling through the leaves.
Kim in a casual blouse and a cardigan holds an apple in both hands, talking about her grandmother with a soft,
faraway smile. The viewer's hand holds a big wicker basket of apples at the edge of the picture. Warm, gentle,
dappled light.
```

### `kim-cg-sunflower-ring`: Chiếc nhẫn trên bông hướng dương

Cầu hôn trước cửa phòng khám lúc luống hướng dương nở: chiếc nhẫn buộc ruy băng trên bông lớn nhất ở giữa. "Có. Em đồng ý! Em là bác sĩ mà giờ thở không nổi."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.

The moment: early morning in front of a small clinic, a bed of tall sunflowers in full golden bloom. A ring hangs on
a ribbon tied to the stem of the biggest sunflower in the middle. Kim in a pretty light dress, one hand pressed to her
chest as if she can't breathe, the other reaching toward the ring, laughing with happy tears. Seen from among the
sunflowers, the viewer's hand at the edge of the picture. Bright, golden, joyful.
```

### `kim-cg-wedding`: Lúc ốm đau cũng như khi khỏe mạnh

Đám cưới ở quảng trường rực hướng dương, cả bệnh nhân cũ của Kim đến dự: bạn hứa yêu cô "lúc ốm đau cũng như khi khỏe mạnh", Kim: "Đó là đoạn em thích nhất. Em yêu anh."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Kim: a caring young doctor in her late twenties with a teasing sense of humour. Light skin, black hair in a
sleek ponytail with long side bangs, dark indigo-blue eyes, a confident gentle smile. Keep her face and hair exactly
like this in every picture.

The moment: a small town plaza full of sunflowers, guests seated and out of focus. Kim in a simple white wedding
dress with a small sunflower in her hair holds the viewer's hands (seen at the edge of the picture), moved, eyes
shining, smiling with love. Medium shot over the viewer's shoulder, soft warm light.
```
