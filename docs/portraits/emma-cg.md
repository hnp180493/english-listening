# Tranh sự kiện (CG) của Emma (Quán cà phê)

Sáu khoảnh khắc lớn trên đường tình của Emma (`src/data/romance/cafe.ts`), mỗi cảnh một tranh: tỏ
tình, ba buổi hẹn, cầu hôn, đám cưới. Những ngày sau cưới của cô là mấy câu chuyện nhỏ, không có khoảnh khắc nào
đáng một bức tranh, nên không vẽ.

Cách vẽ, cách đặt tên ảnh và lệnh `npm run cg`: như `docs/portraits/cg.md` (mỗi tranh một cuộc chat mới, dán nguyên
khung, tải về đặt tên đúng mã, bỏ vào `portraits-src/cg/`, chạy lệnh). Đây là nhân vật riêng của app: đừng bảo AI vẽ
giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Emma đúng như tờ chân dung của cô (`docs/portraits/emma.md`): tóc nâu hạt dẻ buộc đuôi ngựa cao với nơ hồng, mái lệch, mắt xanh lá, da sáng, khoảng 25 tuổi; ở quán thì áo hồng, tạp dề xanh bạc hà.
- **không thấy mặt nhân vật của bạn**: chỉ một bàn tay, tay áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Emma (mọi tranh của cô)

Khung chung của `cg.md` cộng dáng của Emma, giữ y nguyên ở mọi tranh. Mọi prompt bên dưới đã ghép sẵn khung này.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.
```

## Các tranh của Emma

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `emma-cg-closing-time` | Quán sắp đóng cửa | `cafe-confess` | 6 |
| `emma-cg-boot` | Con cá đầu tiên là chiếc ủng | `cafe-date-1` | 7 |
| `emma-cg-cake-box` | Hộp bánh che mắt | `cafe-date-2` | 5 |
| `emma-cg-fountain-wish` | Điều ước bên đài phun nước | `cafe-date-3` | 7 |
| `emma-cg-lemon-cake-ring` | Chiếc nhẫn trên bánh chanh | `cafe-proposal` | 6 |
| `emma-cg-wedding` | Chẳng bao giờ ngán anh | `cafe-vows` | 2 |

"Hiện ở câu" đếm từ 1 (trong `src/data/cg.ts` là `line`, đếm từ 0); câu đó mang dấu `cg: '<mã>'` trong cảnh.

### `emma-cg-closing-time`: Quán sắp đóng cửa

Tỏ tình: quán đã vãn khách, Emma cầm khăn lau quầy đứng im khi bạn chìa bó hoa, rồi: "Anh nói thật à? Em vẫn mong anh nói câu đó."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.

The moment: a small cozy café after closing time at night, chairs up on some of the tables, warm pendant lights
over the wooden counter, potted plants. Emma stands behind the counter in a pink blouse and her mint-green café
apron, a cleaning cloth still in her hand, frozen in surprise, cheeks flushed, a hopeful smile just starting.
The viewer's hand holds out a bouquet of flowers across the counter at the edge of the picture.
Medium shot from the viewer's side of the counter.
```

### `emma-cg-boot`: Con cá đầu tiên là chiếc ủng

Hẹn hò lần đầu, ngày nghỉ trọn vẹn đầu tiên của Emma ở cầu câu: cái cần giật mạnh, kéo lên một chiếc ủng cũ đầy bùn. "Con cá đầu tiên của em là chiếc ủng."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.

The moment: a day off on a wooden fishing pier by a lake. Emma in a casual striped top and a light cardigan,
hair in her ponytail, holds up her fishing rod with an old muddy rubber boot dangling from the hook, water dripping,
laughing in disbelief. A bucket and a thermos beside her on the boards. The viewer's hand on the rod near the edge of
the picture. Bright, wide, relaxed.
```

### `emma-cg-cake-box`: Hộp bánh che mắt

Hẹn hò lần hai, phim kinh dị: Emma ghét phim kinh dị mà vẫn đi "cho dũng cảm"; đèn tắt mười phút, cô đã lấy hộp bánh chanh lén mang vào che mắt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.

The moment: inside a dark cinema, the light of the screen flickering over the seats. Emma in a cozy knit
sweater sinks into her seat and hides her eyes behind an open cake box with a lemon cake inside, peeking over its
edge, terrified and funny at once. Seen from the next seat, the viewer's arm on the armrest at the edge of the
picture. Cool blue screen light, warm shadows.
```

### `emma-cg-fountain-wish`: Điều ước bên đài phun nước

Hẹn hò lần ba, chợ phiên sáng thứ Bảy: đi ngang đài phun nước, Emma rút một đồng xu: "Ước cùng em đi. Đếm đến ba nhé."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.

The moment: a Saturday morning market on a small town square, stalls with lemons and jars of honey, a stone
fountain sparkling in the sun. Emma in a light sundress and a cardigan, a wicker basket of lemons on her arm, holds up
a coin between two fingers by the fountain, eyes closed, making a wish with a little smile. The viewer's hand also
holds a coin at the edge of the picture. Bright and cheerful, the market softly blurred behind.
```

### `emma-cg-lemon-cake-ring`: Chiếc nhẫn trên bánh chanh

Cầu hôn: bạn mượn bếp quán làm bánh chanh, bánh xẹp lép, giữa lớp kem chanh là chiếc nhẫn. "Trời ơi... có! Em đồng ý, đồng ý!"

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.

The moment: the closed café at night, a single warm lamp over a kitchen table. On the table a homemade lemon
cake, clearly a little flat, with a small ring sitting in the lemon frosting on top. Emma in a pretty date dress,
both hands over her mouth, happy tears, laughing and crying at once, looking at the viewer. The viewer's hand rests
beside the cake plate. Medium close shot across the table.
```

### `emma-cg-wedding`: Chẳng bao giờ ngán anh

Đám cưới ở quảng trường giăng đèn, Leo làm chủ hôn: "Em ngán latte lắm rồi, nhưng chẳng bao giờ ngán anh."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Emma: a cheerful barista in her mid-twenties. Fair skin, chestnut-brown hair in a high ponytail tied with a
pink ribbon, side-swept bangs, green eyes, a bright friendly smile. Keep her face and hair exactly like this in every
picture.

The moment: a small town plaza in the evening, strings of warm lights overhead, the whole town seated and out of
focus, a friendly young man officiating in the background. Emma in a simple white wedding dress, a pink ribbon in her
ponytail, holds the viewer's hands (seen at the edge of the picture) and speaks her vows with shining eyes and a big
warm smile. A table with a lemon cake waits at the side. Medium shot over the viewer's shoulder.
```
