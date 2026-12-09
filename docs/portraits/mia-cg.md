# Tranh sự kiện (CG) của Mia (Nhà bạn)

Sáu khoảnh khắc lớn trên đường tình của Mia (`src/data/romance/friend.ts`), mỗi cảnh một tranh: tỏ
tình, ba buổi hẹn, cầu hôn, đám cưới. Những ngày sau cưới của cô là mấy câu chuyện nhỏ, không có khoảnh khắc nào
đáng một bức tranh, nên không vẽ.

Cách vẽ, cách đặt tên ảnh và lệnh `npm run cg`: như `docs/portraits/cg.md` (mỗi tranh một cuộc chat mới, dán nguyên
khung, tải về đặt tên đúng mã, bỏ vào `portraits-src/cg/`, chạy lệnh). Đây là nhân vật riêng của app: đừng bảo AI vẽ
giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Mia đúng như tờ chân dung của cô (`docs/portraits/mia.md`): tóc đen bóng buộc hai bím với dây buộc hồng, mái thẳng, mắt tím, da sáng có vài nốt tàn nhang, ngoài 20 tuổi; gần như lúc nào cũng quàng khăn.
- **không thấy mặt nhân vật của bạn**: chỉ một bàn tay, tay áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Mia (mọi tranh của cô)

Khung chung của `cg.md` cộng dáng của Mia, giữ y nguyên ở mọi tranh. Mọi prompt bên dưới đã ghép sẵn khung này.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.
```

## Các tranh của Mia

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `mia-cg-doorstep` | Bó hoa trước cửa nhà | `friend-confess` | 6 |
| `mia-cg-comedy-tears` | Khóc ở phim hài | `friend-date-1` | 4 |
| `mia-cg-windy-hill` | Hoàng hôn trên đồi lộng gió | `friend-date-2` | 6 |
| `mia-cg-bus-stop-speech` | Bài phát biểu ở trạm xe buýt | `friend-date-3` | 4 |
| `mia-cg-scarf-ring` | Chiếc nhẫn trong nếp khăn | `friend-proposal` | 6 |
| `mia-cg-wedding` | Bài phát biểu ngắn nhất | `friend-vows` | 2 |

"Hiện ở câu" đếm từ 1 (trong `src/data/cg.ts` là `line`, đếm từ 0); câu đó mang dấu `cg: '<mã>'` trong cảnh.

### `mia-cg-doorstep`: Bó hoa trước cửa nhà

Tỏ tình: tối muộn, bạn gõ cửa với bó hoa ("cây nào qua tay mình cũng chết"); nghe xong, Mia kéo khăn quàng lên che nửa khuôn mặt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.

The moment: late evening at the front door of a small cozy house, warm light from inside, a porch lamp. Mia in a
lilac sweater and a soft knitted scarf stands in the doorway holding a bouquet of flowers the viewer just gave her,
and pulls her scarf up over the lower half of her face, only her blushing cheeks and wide shining eyes showing.
Medium shot from the doorstep, the viewer's shoulder at the edge of the picture.
```

### `mia-cg-comedy-tears`: Khóc ở phim hài

Hẹn hò lần đầu, phim hài Zoe chọn: hai tiếng sau đèn bật sáng, Mia đang khóc ("Con chó tìm được gia đình rồi!").

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.

The moment: a cinema just after the film, the house lights coming back up, people standing up in the background.
Mia in a striped sweater and a red scarf sits in her seat with happy tears streaming down her cheeks, sniffling and
smiling at the same time, a nearly empty popcorn bucket in her lap. Seen from the next seat, the viewer's arm on the
armrest at the edge of the picture.
```

### `mia-cg-windy-hill`: Hoàng hôn trên đồi lộng gió

Hẹn hò lần hai trên đỉnh đồi lộng gió, Mia mang theo hai cái khăn; mặt trời lặn sau mặt hồ, hai người ngồi sát lại gần nhau.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.

The moment: the top of a grassy hill on a windy late afternoon, the whole small town and a lake below, the sun
setting behind the lake. Mia sits close beside the viewer on the grass, her red scarf and twin tails blowing in the
wind, a fond, quiet smile, her cheek near the viewer's shoulder. Seen from slightly behind and to the side, warm orange
sunset light, long shadows.
```

### `mia-cg-bus-stop-speech`: Bài phát biểu ở trạm xe buýt

Hẹn hò lần ba, sáng sớm ở trạm xe buýt chờ xe của Sam: Mia đọc thử bài phát biểu cho đám cưới chị gái: "Và chị dạy tôi rằng tình yêu đáng để chờ đợi."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.

The moment: early morning at a small town bus stop, a wooden shelter, soft pale-gold light, the road empty, a
little mist. Mia in a coat and a scarf stands holding a handwritten sheet of paper (its writing not readable), reading
her speech aloud, nervous but glowing, eyes shining. The viewer sits on the bench, only a knee and a hand at the edge of
the picture. Calm and quiet.
```

### `mia-cg-scarf-ring`: Chiếc nhẫn trong nếp khăn

Cầu hôn trong đêm xem phim ở nhà Mia: hộp quà là chiếc khăn thứ ba mươi mốt, trong nếp khăn có chiếc nhẫn. "Có! Có chứ! Em khóc rồi đây này!"

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.

The moment: a cozy living room on a movie night, a sofa with blankets, the TV glowing softly. Mia sits on the
sofa with an opened gift box and a new soft scarf unfolded in her lap; she holds up a small ring she found in its
folds, tears running down, laughing, one hand on her chest. Medium shot from beside the sofa, the viewer's hand at
the edge of the picture.
```

### `mia-cg-wedding`: Bài phát biểu ngắn nhất

Đám cưới ở quảng trường giăng đèn dây, Mia mặc váy cưới quàng khăn mỏng: "Anh làm em cười, và anh tưới cây cho em. Em yêu anh." Chị gái gọi hình từ nước ngoài.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Mia: a playful, chatty young woman in her early twenties. Light skin with a few freckles, glossy black hair in
twin tails with pink hair ties, straight bangs, violet eyes. She loves scarves and almost always wears one.
Keep her face and hair exactly like this in every picture.

The moment: a small town plaza in the evening under strings of lights. Mia in a white wedding dress with a thin
sheer scarf around her shoulders holds the viewer's hands (seen at the edge of the picture), saying her short vows
with a teary, giggling smile. In the front row a guest holds up a phone on a video call, a woman on its screen crying
happily. Medium shot over the viewer's shoulder, the guests out of focus.
```
