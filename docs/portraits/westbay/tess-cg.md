# Tranh sự kiện (CG) của Tess (Westbay)

Những khoảnh khắc lớn trên đường tình với Tess, cô chủ xe cà phê ở quảng trường nhà ga: tỏ tình, ba buổi hẹn, cầu hôn,
đám cưới và một ngày sau cưới. Cách làm, album **Kỷ niệm** và lệnh `npm run cg` y như tranh của Lily
(`docs/portraits/cg.md`):

1. Mở **một cuộc chat mới cho mỗi tranh** với Gemini hoặc ChatGPT bản miễn phí, dán nguyên khung của tranh đó
   (bên dưới), gửi. Sai chỗ nào thì bảo vẽ lại đúng chỗ đó.
2. Tải về, đặt tên đúng **mã của tranh** (ví dụ `tess-cg-flowers.png`; viết hoa, có dấu cách cũng được), bỏ vào
   `portraits-src/cg/` ở gốc repo, rồi chạy `npm run cg`.

Chưa vẽ tranh nào thì cảnh vẫn chơi y như cũ. Đây là nhân vật riêng của app: đừng bảo AI vẽ giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Tess đúng như tờ chân dung của cô (`docs/portraits/westbay/tess.md`): da sáng, tóc vàng mật ong buộc đuôi ngựa cao, mắt nâu lục nhạt, nụ cười tươi, đầu hai mươi; áo thun cam đào, tạp dề nâu cà phê;
- xe cà phê của Tess đúng một kiểu ở mọi tranh: xe đẩy nhỏ màu kem, mái che sọc, máy pha có vòi hơi;
- cửa hàng, biển, tờ giấy, số cabin: không có chữ hay số đọc được;
- người phụ (Poppy, Rico) theo tờ chân dung của họ trong cùng thư mục; Emma theo `docs/portraits/emma.md`;
- **không thấy mặt nhân vật của bạn** (người chơi tự chọn tóc, da: tranh không đoán được). Chỉ thấy một bàn tay, tay
  áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Tess (mọi CG của Tess)

Phần đầu là khung chung của mọi CG (`docs/portraits/cg.md`), phần sau là Tess, giống hệt nhau ở mọi tranh.
Mọi prompt bên dưới đã ghép sẵn khung này. Sửa ở đây thì sửa cả các prompt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.
```

## Các tranh của Tess

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `tess-cg-flowers` | Hoa thay cho ly cà phê | `tess-confess` | 5 |
| `tess-cg-cabin-seven` | Cabin số bảy | `tess-date-1` | 4 |
| `tess-cg-lemon-cake` | Chiếc bánh chanh thứ mười hai | `tess-date-2` | 7 |
| `tess-cg-four-walls` | Bốn bức tường nhìn ra vịnh | `tess-date-3` | 4 |
| `tess-cg-burnt-milk` | Chiếc nhẫn trên nắp ly | `tess-proposal` | 6 |
| `tess-cg-wedding` | Cà phê miễn phí bên vịnh | `tess-vows` | 2 |
| `tess-cg-car-two` | Chìa khóa xe số hai | `tess-daily-7` | 3 |

"Hiện ở câu" đếm từ 1 trong `lines` của cảnh (`src/data/city/romance/tess.ts`); câu đó mang
`cg: '<mã>'`, nên tranh hiện đúng câu đó dù lời thoại có đổi chỗ. Danh sách: `src/data/city/cg.ts`.

### `tess-cg-flowers`: Hoa thay cho ly cà phê

Quảng trường nhà ga lúc dọn hàng, bạn đợi tới khách cuối với một bó hoa: Tess đặt ca sữa xuống, lần đầu quên lau vòi hơi.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: the plaza outside a city station at dusk, the last commuters out of focus. At her little coffee cart
Tess has just put down her milk jug, steam still curling from the espresso machine's wand, and looks at the bouquet
the viewer is holding out, eyebrows raised, a surprised, slowly spreading smile. The viewer's hand with the flowers
at the edge of the picture. Medium shot across the cart's counter.
```

### `tess-cg-cabin-seven`: Cabin số bảy

Vòng đu quay cảng lúc tối: cabin lên chậm, dưới kia ánh đèn xe cà phê của Tess chỉ còn là một chấm nhỏ.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: night at the harbour, inside a Ferris wheel cabin rising slowly, the fairground lights below. Tess leans
against the cabin window, her forehead almost touching the glass, looking down at a tiny warm dot of light far below
on the station plaza: her cart. The city lights on her face, a thoughtful, wistful half-smile. Seen from the viewer's
seat beside her.
```

### `tess-cg-lemon-cake`: Chiếc bánh chanh thứ mười hai

Bếp tiệm bánh Twin Ovens: chiếc bánh chanh lần thứ mười hai ra lò; Tess nếm rồi im lặng rất lâu, Poppy khoanh tay chờ.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: a warm bakery kitchen in the afternoon, flour dust in the sunlight, trays and a big oven. Tess sits on a
stool at the floury work table, a fork in her mouth, eyes closed, concentrating very hard on the taste of the slice
of lemon cake in front of her, a squeezed lemon beside it. Behind her a cheerful baker with ginger pigtails, freckles,
a flour smudge and a pink apron stands with her arms folded, waiting for the verdict. Seen from across the table, the
viewer's hand holding a second fork at the edge of the picture.
```

### `tess-cg-four-walls`: Bốn bức tường nhìn ra vịnh

Chủ nhật nghỉ đầu tiên trong năm, đi dọc phố biển: Tess dừng trước một cửa hàng trống có cửa sổ nhìn ra vịnh, giấc mơ "bốn bức tường và một cái bánh chanh".

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: a sunny Sunday morning on the seafront promenade. Tess, out of her apron for once, in a peach T-shirt
and a light jacket, stands at the window of an empty little shop, hands cupped against the glass, peering in at the
bare room; a plain blank sheet of paper is taped inside the window. The bay sparkles, reflected in the glass. Her face
hopeful and a little sad. Medium shot from behind and to the side.
```

### `tess-cg-burnt-milk`: Chiếc nhẫn trên nắp ly

Sáu giờ sáng ở xe cà phê: ly cà phê sữa bạn pha bị cháy sữa, trên nắp buộc một chiếc nhẫn bằng sợi chỉ đỏ; Tess đồng ý.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: six in the morning on the empty station plaza, the first pale gold light, the cart's awning still half
rolled. Tess holds a paper coffee cup; a small ring is tied to its lid with a red thread. She is laughing and teary at
once, wrinkling her nose at the smell of burnt milk, saying yes. The viewer stands behind the cart, their hand on the
milk jug at the edge of the picture. Medium close shot.
```

### `tess-cg-wedding`: Cà phê miễn phí bên vịnh

Đám cưới trên phố biển, xe cà phê được đẩy tới tận nơi, hôm nay cà phê miễn phí: Tess đọc lời thề ba dòng, Emma đứng hàng đầu với hộp bánh.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: a wedding on the seafront promenade on a breezy morning. Her little coffee cart, decorated with a garland
of flowers, stands beside the couple. Tess in a simple short white wedding dress, a flower in her ponytail, reads her
vows from a small card (no legible words) with a dry little smile. Out of focus around them: a talkative taxi driver
in a yellow jacket and a flat cap, and in the front row a young woman with a chestnut ponytail tied with a pink
ribbon, holding a cake box. Medium shot over the viewer's shoulder.
```

### `tess-cg-car-two`: Chìa khóa xe số hai

Sau cưới, chiều tối Tess đóng xe cà phê, cầm chìa khóa xe số hai của hãng đi lái đêm: "Em lái cẩn thận và im lặng."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; dry and
quiet rather than loud. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: dusk on the station plaza, the coffee cart shut. Tess sits in the driver's seat of a yellow city taxi
with the window down, the keys in her hand, a calm, quiet smile up at the viewer, who leans by the window.
Streetlights coming on, the evening blue. Medium shot from outside the car, the viewer's arm on the roof at the edge
of the picture.
```
