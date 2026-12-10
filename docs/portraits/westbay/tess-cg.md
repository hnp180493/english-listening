# Tranh sự kiện (CG) của Tess (Westbay)

Những khoảnh khắc lớn trên đường tình với Tess, cô chủ xe cà phê ở quảng trường nhà ga (về sau là cửa hàng ở bờ
biển): tỏ tình, ba buổi hẹn, ngày ký hợp đồng, cầu hôn, đám cưới và một tối sau cưới. Tuyến viết lại ngày 2026-12-10
(Tess tươi tắn như tờ chân dung, docs/romance-branching.md §13), nên các khung dưới đây đã đổi theo. Cách làm, album **Kỷ niệm** và lệnh `npm run cg` y như tranh của Lily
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
- người phụ (Poppy, Rico, Pete, bà Okafor, Gus) theo tờ chân dung của họ trong cùng thư mục; Emma theo `docs/portraits/emma.md`; mẹ Tess không có tờ
  chân dung: bà chỉ ở xa, mờ;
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

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.
```

## Các tranh của Tess

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `tess-cg-flowers` | Bông hướng dương thứ ba mươi | `tess-confess` | 5 |
| `tess-cg-cabin-seven` | Cabin số bảy | `tess-date-1` | 3 |
| `tess-cg-lemon-cake` | Bánh chanh trong bếp Twin Ovens | `tess-date-2` | 6 |
| `tess-cg-four-walls` | Bốn bức tường nhìn ra vịnh | `tess-date-5` | 1 |
| `tess-cg-burnt-milk` | Chiếc nhẫn trên ly sô-cô-la | `tess-proposal` | 4 |
| `tess-cg-wedding` | Cà phê miễn phí bên vịnh | `tess-vows` | 2 |
| `tess-cg-car-two` | Chìa khóa xe số hai | `tess-daily-7` | 3 |

"Hiện ở câu" đếm từ 1 trong `lines` của cảnh (`src/data/city/romance/tess.ts`); câu đó mang
`cg: '<mã>'`, nên tranh hiện đúng câu đó dù lời thoại có đổi chỗ. Danh sách: `src/data/city/cg.ts`.

### `tess-cg-flowers`: Bông hướng dương thứ ba mươi

Sáu giờ chiều ở quảng trường nhà ga: suốt một tháng sáng nào bạn cũng cắm một bông hướng dương vào cái bình trên xe
rồi đi; hôm nay là bông thứ ba mươi. Tess dừng tay lau vòi hơi, nhìn bình hoa rồi nhìn bạn.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: the plaza outside a city station at six in the evening, the last commuters out of focus. On the counter
of her little coffee cart stands a big glass jar crowded with sunflowers, about thirty of them. Tess has stopped
wiping the espresso machine's steam wand, the cloth still in her hand, and looks from the jar to the viewer, a
surprised, slowly spreading, delighted smile. The viewer's hand is putting one more sunflower into the jar at the
edge of the picture. Medium shot across the cart's counter.
```

### `tess-cg-cabin-seven`: Cabin số bảy

Vòng đu quay cảng lúc tối: cabin số bảy lên chậm, Tess cầm ly sô-cô-la nóng mua ở máy trong ga bằng hai tay, nhấp
một ngụm rồi nhướng mày.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: night at the harbour, inside a Ferris wheel cabin rising slowly, the fairground lights below. Tess sits
by the cabin window holding a paper cup of vending-machine hot chocolate in both hands, mid-sip, one eyebrow raised
at the viewer over the rim, teasing and amused, a grin starting. Far below through the glass, a tiny warm dot of
light on the station plaza: her cart. Seen from the viewer's seat opposite her, the viewer's own paper cup at the
edge of the picture.
```

### `tess-cg-lemon-cake`: Bánh chanh trong bếp Twin Ovens

Tối thứ Ba, bếp sau tiệm Twin Ovens sau giờ đóng cửa: chiếc bánh chanh nướng trong cái khuôn cũ móp một góc của Tess
ra lò; cô nếm rồi im lặng rất lâu, Poppy khoanh tay chờ.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: a bakery kitchen at night after closing, one warm lamp over the floury work table, trays and a big oven
in the dim behind. Tess sits on a stool at the table, a fork in her hand, eyes closed, quiet and moved by the taste
of the slice of lemon cake in front of her; beside it an old cake tin with one dented corner and a squeezed lemon. Behind her a cheerful baker with ginger pigtails, freckles,
a flour smudge and a pink apron stands with her arms folded, waiting for the verdict. Seen from across the table, the
viewer's hand holding a second fork at the edge of the picture.
```

### `tess-cg-four-walls`: Bốn bức tường nhìn ra vịnh

Chiều thứ Năm ở bờ biển: Tess dẫn bạn tới trước cửa hàng trống có tờ "Cho thuê" ngả vàng trên ô kính, "bốn bức
tường, một ô cửa sổ, và cả cái vịnh trong đó"; trong túi tạp dề là lá thư của người môi giới.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: a bright Thursday afternoon on the seafront. Tess, in her apron, an envelope sticking out of its pocket,
stands at the window of an empty little shop, one hand flat on the glass, turning back to the viewer with a huge,
hopeful grin; inside, a bare room; a plain yellowed blank sheet of paper is taped inside the window. The bay sparkles,
reflected in the glass. Medium shot from the side, the viewer's shoulder at the edge of the picture.
```

### `tess-cg-burnt-milk`: Chiếc nhẫn trên ly sô-cô-la

Sáu giờ kém mười sáng, cửa hàng ở bờ biển chưa mở: bạn đứng sau quầy của Tess, ly sô-cô-la nóng bạn pha bị cháy sữa,
trên nắp buộc một chiếc nhẫn bằng sợi dây buộc hộp bánh.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: ten to six in the morning inside a small seafront coffee shop not yet open, primrose-yellow walls, the
first pale gold light through the window, her old coffee cart standing in a corner. Tess has just come in, still in
her coat, and holds a paper cup of hot chocolate; a small ring is tied to its lid with white-and-red cake-box string.
She is laughing and teary at once, wrinkling her nose at the smell of burnt milk. The viewer stands behind her
counter, their hand on the milk jug at the edge of the picture. Medium close shot.
```

### `tess-cg-wedding`: Cà phê miễn phí bên vịnh

Mười giờ sáng trên phố biển, ngay sau ca sáng, trước cửa hàng treo tấm biển Rico viết tay: Tess nói lời thề; Pete
hàng đầu cầm ô dù trời nắng, mẹ Tess ngồi cạnh bà Okafor, Gus giữ chặt cái micro không cho Rico.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: a wedding on the seafront promenade on a breezy morning, in front of a small primrose-yellow coffee shop
with a handwritten card in its window (no legible words). Tess in a simple short white wedding dress, a sunflower in
her ponytail, says her vows without notes, beaming, eyes shining. Out of focus around them: an old man in the front
row holding an open umbrella in the sunshine; a talkative taxi driver in a yellow jacket and a flat cap reaching for a
microphone that the gruff old gatekeeper beside him holds firmly away; two older women seated side by side. Medium
shot over the viewer's shoulder.
```

### `tess-cg-car-two`: Chìa khóa xe số hai

Sau cưới, tối Rico thiếu một tài xế: Tess cầm chìa khóa xe số hai lái thêm một chuyến cuối. "Rico lái cẩn thận và ồn
ào. Em lái cẩn thận và hát."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Tess: a bright, quick young woman in her early twenties who runs a little coffee cart outside the station; sunny,
warm and quick to laugh. Fair skin, honey-blonde hair in a high ponytail, hazel eyes, a sunny smile. Keep her face and
hair exactly like this in every picture. Her everyday clothes: a peach-orange T-shirt under a coffee-brown apron.
Her cart: a small cream-coloured coffee cart with a striped awning and a steam espresso machine.

The moment: dusk on the seafront outside her little coffee shop, its lights off. Tess sits in the driver's seat of a
yellow city taxi with the window down, the keys in her hand, grinning up at the viewer mid-song, who leans by the
window.
Streetlights coming on, the evening blue. Medium shot from outside the car, the viewer's arm on the roof at the edge
of the picture.
```
