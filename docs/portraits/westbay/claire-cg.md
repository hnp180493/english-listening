# Tranh sự kiện (CG) của Claire (Westbay)

Những khoảnh khắc lớn trên đường tình với Claire, biên tập viên của Harbour Press, chủ hiệu sách trên phố Nghệ thuật, chị gái thầy Daniel: tỏ tình, ba buổi hẹn, cầu hôn,
đám cưới và một ngày sau cưới. Cách làm, album **Kỷ niệm** và lệnh `npm run cg` y như tranh của Lily
(`docs/portraits/cg.md`):

1. Mở **một cuộc chat mới cho mỗi tranh** với Gemini hoặc ChatGPT bản miễn phí, dán nguyên khung của tranh đó
   (bên dưới), gửi. Sai chỗ nào thì bảo vẽ lại đúng chỗ đó.
2. Tải về, đặt tên đúng **mã của tranh** (ví dụ `claire-cg-upside-down.png`; viết hoa, có dấu cách cũng được), bỏ vào
   `portraits-src/cg/` ở gốc repo, rồi chạy `npm run cg`.

Chưa vẽ tranh nào thì cảnh vẫn chơi y như cũ. Đây là nhân vật riêng của app: đừng bảo AI vẽ giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Claire đúng như tờ chân dung của cô (`docs/portraits/westbay/claire.md`): da nâu sẫm, tóc đen búi gọn, kính gọng tròn màu sẫm, mắt nâu đậm, nụ cười điềm tĩnh hơi trêu, giữa ba mươi; áo len đỏ rượu vang, cổ áo sơ mi trắng;
- sách, bản thảo, tấm biển cửa hàng: không có chữ đọc được (bìa sách để trơn, dòng chữ chỉ là nét mờ);
- người phụ (ông Finch, giáo sư Adeyemi) theo tờ chân dung của họ trong cùng thư mục; Daniel (`docs/portraits/daniel.md`) chỉ đứng sau, mờ;
- **không thấy mặt nhân vật của bạn** (người chơi tự chọn tóc, da: tranh không đoán được). Chỉ thấy một bàn tay, tay
  áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Claire (mọi CG của Claire)

Phần đầu là khung chung của mọi CG (`docs/portraits/cg.md`), phần sau là Claire, giống hệt nhau ở mọi tranh.
Mọi prompt bên dưới đã ghép sẵn khung này. Sửa ở đây thì sửa cả các prompt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.
```

## Các tranh của Claire

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `claire-cg-upside-down` | Cuốn sách cầm ngược | `claire-confess` | 7 |
| `claire-cg-library-fine` | Món nợ hai mươi năm | `claire-date-1` | 5 |
| `claire-cg-cinema` | Nắm tay trong rạp tối | `claire-date-2` | 7 |
| `claire-cg-rain` | Trú mưa dưới mái hiên | `claire-date-3` | 5 |
| `claire-cg-clean-page` | Trang giấy để nguyên | `claire-proposal` | 5 |
| `claire-cg-wedding` | Lời thề ba dòng | `claire-vows` | 2 |
| `claire-cg-closing-hour` | Ngồi với sách trong bóng tối | `claire-daily-8` | 3 |

"Hiện ở câu" đếm từ 1 trong `lines` của cảnh (`src/data/city/romance/claire.ts`); câu đó mang
`cg: '<mã>'`, nên tranh hiện đúng câu đó dù lời thoại có đổi chỗ. Danh sách: `src/data/city/cg.ts`.

### `claire-cg-upside-down`: Cuốn sách cầm ngược

Hiệu sách lúc sắp đóng cửa, bạn vừa tỏ tình lần thứ hai, bỏ chữ "nghĩ là": Claire đặt cây bút chì xuống quầy, lần đầu tiên không biết nói gì.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: a cosy independent bookshop at closing time, evening, warm lamps, tall wooden shelves. Claire stands
behind the counter, her pencil just laid down beside a stack of proofs, holding the bouquet the viewer has given her,
lips parted, speechless for once, a slow blush. On the counter by the viewer's hand lies the book the viewer was
holding upside down for an hour (a plain cover). Medium shot from across the counter.
```

### `claire-cg-library-fine`: Món nợ hai mươi năm

Thư viện đại học: Claire trả thay Daniel cuốn sách về dấu phẩy trễ hạn hai mươi năm; ông Finch lật sách, thì thầm tiền phạt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: a quiet old university library on a Wednesday afternoon, sunlight through tall windows, dust in the
light. Mr Finch, a thin librarian in his sixties with neat grey hair, glasses on a cord and a forest-green cardigan,
leans over the issue desk with an old book, whispering very seriously. Claire beside the viewer covers her mouth with
a hand, eyes bright, trying not to laugh. Seen from the viewer's place at the desk.
```

### `claire-cg-cinema`: Nắm tay trong rạp tối

Rạp Lumen: giữa phim Claire bắt đầu "biên tập" bằng bút chì, rồi chìa tay ra: anh nắm tay em đi, thế là em phải thôi.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: inside a small old cinema at night, dark red seats, the glow of the screen (no picture visible, only its
light) on her face. Claire, a pencil still in one hand, reaches her other hand toward the viewer across the armrest
with a sheepish, wry smile. The viewer's hand at the edge of the picture, about to take hers. Side view from the next
seat, blue screen glow and warm shadows.
```

### `claire-cg-rain`: Trú mưa dưới mái hiên

Mưa bất chợt trên phố biển, Claire không bao giờ mang ô: hai người ướt sũng, nép dưới mái hiên một quầy kem đã đóng.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: a sudden shower on the seafront promenade, late afternoon, the bay grey and silver. Claire, soaked, no
umbrella, her glasses beaded with rain and a few strands loose from her bun, stands under the striped awning of a
closed ice-cream kiosk, laughing, looking up at the viewer. Rain streaks in the foreground, the viewer's wet shoulder
at the edge of the picture.
```

### `claire-cg-clean-page`: Trang giấy để nguyên

Hiệu sách đã đóng cửa: Claire đọc "bản thảo" một trang của bạn, dưới trang gài một chiếc nhẫn. "Chẳng có chữ nào để cắt."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: the closed bookshop at night, one desk lamp, the shelves in shadow. Claire holds a single handwritten
page (the handwriting only soft unreadable strokes), a small ring clipped to its corner with a paper clip, her unused
pencil in the other hand. She looks up from the page at the viewer with shining eyes and a trembling, happy smile.
Close-medium shot across the desk.
```

### `claire-cg-wedding`: Lời thề ba dòng

Đám cưới trên phố biển giăng đèn, giáo sư Adeyemi làm chủ hôn: Claire đọc lời thề đã "cắt" còn ba dòng; Daniel đứng sau chị, mắt đỏ hoe.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: an evening wedding on the seafront promenade, strings of lights along the railings, the bay deep blue.
Claire in a simple, elegant ivory wedding dress, glasses on, reads from a small card (no legible words), smiling
wryly at the viewer. Professor Adeyemi, an old man with deep brown skin, bald, a short white beard, round glasses,
a mustard tweed jacket and a purple bow tie, officiates, beaming. Her younger brother, a man with deep brown skin,
round dark-framed glasses and a slightly crumpled suit, a jar of honey in his hands, stands close behind her, teary,
out of focus. Medium shot over the viewer's shoulder.
```

### `claire-cg-closing-hour`: Ngồi với sách trong bóng tối

Sau cưới, hiệu sách hết khách, lật biển đóng cửa: giờ Claire thích nhất, hai người ngồi trong bóng tối với sách.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Claire: a thoughtful editor and bookshop owner in her mid-thirties. Deep brown skin, dark hair in a neat bun,
round dark-framed glasses, warm dark-brown eyes, a calm, wry smile. Keep her face, glasses and hair exactly like this
in every picture. Her everyday clothes: a burgundy jumper over a white shirt collar; a pencil is never far from her
hand.

The moment: the bookshop after closing, the lights off, only the blue evening light from the street window and a
streetlamp's glow. Claire sits on the floor between the shelves, leaning against the viewer's shoulder, a book open
in her lap, glasses pushed up on her head, eyes half closed, peaceful. Quiet wide shot, the viewer's shoulder and arm
at the edge of the picture.
```
