# Tranh sự kiện (CG) của Priya (Westbay)

Những khoảnh khắc lớn trên đường tình với Priya, quản lý vận hành ở trụ sở Meridian: tỏ tình, ba buổi hẹn, cầu hôn,
đám cưới và một ngày sau cưới. Cách làm, album **Kỷ niệm** và lệnh `npm run cg` y như tranh của Lily
(`docs/portraits/cg.md`):

1. Mở **một cuộc chat mới cho mỗi tranh** với Gemini hoặc ChatGPT bản miễn phí, dán nguyên khung của tranh đó
   (bên dưới), gửi. Sai chỗ nào thì bảo vẽ lại đúng chỗ đó.
2. Tải về, đặt tên đúng **mã của tranh** (ví dụ `priya-cg-hung-up.png`; viết hoa, có dấu cách cũng được), bỏ vào
   `portraits-src/cg/` ở gốc repo, rồi chạy `npm run cg`.

Chưa vẽ tranh nào thì cảnh vẫn chơi y như cũ. Đây là nhân vật riêng của app: đừng bảo AI vẽ giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Priya đúng như tờ chân dung của cô (`docs/portraits/westbay/priya.md`): da sáng, tóc bob bạch kim gọn, kính gọng đen, mắt xám, ánh nhìn sắc và hơi buồn cười, ngoài ba mươi; áo cổ lọ đen, váy tím mận (đổi với Iris 2026-12-10); ba cái điện thoại xanh lá, đen, đỏ;
- màn hình điện thoại tối hoặc trơn, không chữ; tờ "chương trình họp" chỉ là nét mờ;
- người phụ (Hana, Gianna, bà Mei) theo tờ chân dung của họ trong cùng thư mục; Sarah theo `docs/portraits/sarah.md`;
- **không thấy mặt nhân vật của bạn** (người chơi tự chọn tóc, da: tranh không đoán được). Chỉ thấy một bàn tay, tay
  áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Priya (mọi CG của Priya)

Phần đầu là khung chung của mọi CG (`docs/portraits/cg.md`), phần sau là Priya, giống hệt nhau ở mọi tranh.
Mọi prompt bên dưới đã ghép sẵn khung này. Sửa ở đây thì sửa cả các prompt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.
```

## Các tranh của Priya

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `priya-cg-hung-up` | Cúp máy ông Whitlock | `priya-confess` | 5 |
| `priya-cg-phone-basket` | Cái giỏ điện thoại | `priya-date-1` | 5 |
| `priya-cg-ferris-wheel` | Mười hai phút trên đu quay | `priya-date-2` | 7 |
| `priya-cg-borrowed-job` | Chuyện chưa từng nói ra | `priya-date-3` | 6 |
| `priya-cg-pavement` | Cầu hôn trên vỉa hè | `priya-proposal` (cả `priya-proposal-good`) | 8 (6) |
| `priya-cg-wedding` | Người hỏi em đầu tiên | `priya-vows` | 4 |
| `priya-cg-red-phone` | Cái điện thoại màu đỏ | `priya-daily-3` | 3 |

"Hiện ở câu" đếm từ 1 trong `lines` của cảnh (`src/data/city/romance/priya.ts`); câu đó mang
`cg: '<mã>'`, nên tranh hiện đúng câu đó dù lời thoại có đổi chỗ (cảnh có câu đổi theo trí nhớ, như lời cầu hôn
sau một lần "chưa", vẫn hiện ở câu mang mã). Danh sách: `src/data/city/cg.ts`.

### `priya-cg-hung-up`: Cúp máy ông Whitlock

Bảy giờ tối trước cửa trụ sở Meridian, bạn cầm bó hoa: Priya vừa cúp máy ông Whitlock, lần đầu trong đời, để nghe bạn nói.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: seven in the evening outside a glass office building at the end of a market street, warm streetlights
coming on. Priya stands at the door with a phone in each hand; she has just ended a call on the green one and stares
at it, astonished at herself, then glances up at the bouquet the viewer is holding out, a half-smile breaking
through. The viewer's hand with the flowers at the edge of the picture. Medium shot.
```

### `priya-cg-phone-basket`: Cái giỏ điện thoại

Quán Ý của Gianna, điện thoại nằm trong giỏ tới món tráng miệng: món ngọt tới, giỏ cũng tới, Priya không với lấy cái nào.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: a warm little Italian trattoria in the evening, checked tablecloths, candles. On the table a wicker
basket holds three mobile phones (green, black, red); beside it a dessert and a cup of coffee. Priya, chin on her
hand, ignores the basket and smiles at the viewer, relaxed for once. In the background the owner, a commanding woman
in her fifties with silver-streaked dark hair in a bun, a red blouse and a white apron, watches approvingly. Seen
from across the table.
```

### `priya-cg-ferris-wheel`: Mười hai phút trên đu quay

Vòng đu quay bến cảng: cabin gần tới đỉnh, điện thoại xanh lá của ông Whitlock rung; Priya không nghe, gồng mình "rất thư thái", nắm chặt tay bạn.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: inside a Ferris wheel cabin near the top on a Sunday afternoon, the harbour and the city spread out
below. Priya sits beside the viewer with a determinedly relaxed, slightly strained smile, gripping the viewer's hand
tightly on the bench between them; the green phone lies face down on her knee, buzzing (small motion lines). Bright
sky, wind in her silver hair. Seen from the viewer's seat.
```

### `priya-cg-borrowed-job`: Chuyện chưa từng nói ra

Chợ đêm bến cảng, bên xửng há cảo của bà Mei: Priya kể điều cô chưa nói với ai, cô nhận công việc Sarah đã từ chối.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: a night market by the harbour on a Saturday, steam rising from bamboo dumpling steamers, red lanterns
overhead, a tiny old dumpling seller with a grey bun and a red apron busy in the background. Priya sits on a small
stool at a crowded table, chopsticks in her hand, for once not smiling: a quiet, honest, vulnerable look straight at
the viewer, the lantern light soft on her face. No phone in sight. Medium close shot.
```

### `priya-cg-pavement`: Cầu hôn trên vỉa hè

Chín giờ hai mươi lăm sáng thứ Hai, vỉa hè trước trụ sở, năm phút trước buổi họp: bạn quỳ xuống; sau ô kính, Hana đứng bật dậy.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: Monday morning on the pavement in front of the glass office building, people with coffee cups passing
out of focus. Seen from low, as if the viewer is kneeling: Priya clutches a folder to her chest, her phones forgotten
in one hand, her other hand over her mouth, eyes wide and filling with tears. Behind her, through the glass, a young
receptionist with a neat black bun and a small headset has jumped up from her desk, both hands on the glass. The
viewer's hand holds up a small open ring box at the edge of the picture.
```

### `priya-cg-wedding`: Người hỏi em đầu tiên

Đám cưới trên phố biển: "Hôm nay em lấy một người đã hỏi em đầu tiên." Hana giữ ba cái điện thoại, Sarah ngồi hàng đầu với cái dập ghim thắt nơ đỏ trên đùi, sắp vỗ tay trước tiên.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: a wedding on the seafront promenade on a breezy morning, colleagues and market people along the sea
wall. Priya in a simple white wedding dress, a small plum-coloured flower in her silver hair, both hands empty for once, looks
straight at the viewer with a soft, moved smile, saying her vow. Beside her the young receptionist with the black bun
holds three phones (green, black, red) with great seriousness. In the front row a woman with a sleek red bob and a
navy blazer, among the guests, has a stapler tied with a red bow on her lap, about to clap; beside the front row an
older woman with Priya's dark eyes holds a neatly typed order of service (no legible words). Medium shot
over the viewer's shoulder.
```

### `priya-cg-red-phone`: Cái điện thoại màu đỏ

Sau cưới, ba cái điện thoại xếp hàng trên bàn: xanh lá là ông Whitlock, đen là công việc, đỏ là anh, "cái em lúc nào cũng nghe".

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Priya: a driven, warm operations manager in her early thirties, always in a hurry and always on time. Pale
skin, a sleek silver bob, black-framed glasses, cool grey eyes, a sharp, faintly amused look. Keep her face and hair exactly like this in
every picture. Her everyday clothes: a black turtleneck with a plum skirt. She carries three mobile
phones: a green one, a black one and a red one.

The moment: her office desk in the morning, neat piles of papers, three half-finished cups of coffee. Three phones
lie in a row: green, black and red. Priya rests one finger on the red one and looks up at the viewer, who stands by
the desk, with a warm, slightly shy smile. Soft window light. Medium close shot, the viewer's hand resting on the desk
at the edge of the picture.
```
