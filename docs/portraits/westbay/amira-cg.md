# Tranh sự kiện (CG) của Amira (Westbay)

Những khoảnh khắc lớn trên đường tình với Amira, người bán gia vị ở phố Chợ: tỏ tình, ba buổi hẹn, cầu hôn,
đám cưới và một ngày sau cưới. Cách làm, album **Kỷ niệm** và lệnh `npm run cg` y như tranh của Lily
(`docs/portraits/cg.md`):

1. Mở **một cuộc chat mới cho mỗi tranh** với Gemini hoặc ChatGPT bản miễn phí, dán nguyên khung của tranh đó
   (bên dưới), gửi. Sai chỗ nào thì bảo vẽ lại đúng chỗ đó.
2. Tải về, đặt tên đúng **mã của tranh** (ví dụ `amira-cg-nine-flowers.png`; viết hoa, có dấu cách cũng được), bỏ vào
   `portraits-src/cg/` ở gốc repo, rồi chạy `npm run cg`.

Chưa vẽ tranh nào thì cảnh vẫn chơi y như cũ. Đây là nhân vật riêng của app: đừng bảo AI vẽ giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Amira đúng như tờ chân dung của cô (`docs/portraits/westbay/amira.md`): da nâu ấm, tóc đen dài thẳng, mắt đen mi dài, nụ cười tinh ý, ngoài ba mươi; váy xanh mòng két, khăn cam rực;
- nhẫn của mẹ Amira (chỉ ở tranh cầu hôn và đám cưới): nhỏ, vàng, đá xanh lá;
- người phụ (Hal, Nora, Sol) theo tờ chân dung của họ trong cùng thư mục: không cần giống hệt, chỉ đừng lạc vai;
- **không thấy mặt nhân vật của bạn** (người chơi tự chọn tóc, da: tranh không đoán được). Chỉ thấy một bàn tay, tay
  áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Amira (mọi CG của Amira)

Phần đầu là khung chung của mọi CG (`docs/portraits/cg.md`), phần sau là Amira, giống hệt nhau ở mọi tranh.
Mọi prompt bên dưới đã ghép sẵn khung này. Sửa ở đây thì sửa cả các prompt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.
```

## Các tranh của Amira

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `amira-cg-nine-flowers` | Chín bông hoa và một em | `amira-confess` | 7 |
| `amira-cg-meeting-nora` | Ra mắt Nora | `amira-date-1` | 4 |
| `amira-cg-saffron-lantern` | Chiếc đèn lồng màu nghệ tây | `amira-date-2` | 6 |
| `amira-cg-counting-boats` | Bảy chiếc thuyền và một anh | `amira-date-3` | 7 |
| `amira-cg-two-rings` | Hai bàn tay, hai chiếc nhẫn | `amira-proposal` (và kết `amira-proposal-good`) | 8 (5) |
| `amira-cg-wedding` | Chỉ có ý chính | `amira-vows` | 2 |
| `amira-cg-home` | Mùi của nhà | `amira-daily-8` | 3 |

Tuyến được viết lại ngày 2026-12-10: bốn tranh đổi khoảnh khắc (tỏ tình, đếm thuyền, cầu hôn, đám cưới). Tranh nào
đã vẽ theo khung cũ thì vẽ lại theo khung mới bên dưới.

"Hiện ở câu" đếm từ 1 trong `lines` của cảnh (`src/data/city/romance/amira.ts`); câu đó mang
`cg: '<mã>'`, nên tranh hiện đúng câu đó dù lời thoại có đổi chỗ. Danh sách: `src/data/city/cg.ts`.

### `amira-cg-nine-flowers`: Chín bông hoa và một em

Cả buổi chiều, mỗi người khách lại đưa Amira một bông hoa; bông thứ chín là của bạn, và cả chín bông đều là của bạn.
Amira đếm rồi đồng ý, nói to cho Nora ở cuối dãy nghe thấy. Hal (người đưa bông thứ tám) cười toe ở sạp cá.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: an old covered market street at the end of the day, warm late light. Her spice stall: open sacks of
turmeric, paprika and cardamom in neat rows, brass scoops, strings of dried chillies. Eight single flowers of
different kinds stand in an empty spice jar on the counter, one by one as customers brought them; the viewer's hand at
the edge of the picture holds out the ninth. Amira, laughing, cheeks flushed, calls out yes towards the end of the
row. At the next stall a big grey-bearded fishmonger in a blue-striped apron grins. Far down the row, small and out of
focus, a florist with curly dark hair in a leaf-green apron stands in her shop door with her arms folded. Medium shot
across the stall.
```

### `amira-cg-meeting-nora`: Ra mắt Nora

Tiệm hoa của Nora, người bạn từ năm mười một tuổi của Amira: Nora đặt kéo xuống, khoanh tay, nhìn bạn từ đầu tới chân.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: a small bright flower shop full of buckets of flowers (no sunflowers anywhere). Nora, a florist in her
early thirties with warm medium-brown skin, shoulder-length curly dark-brown hair, amber eyes, a sunflower-yellow top
under a leaf-green apron, stands behind the counter with her scissors put down and her arms folded, looking the viewer
up and down with a mock-stern face. Amira stands beside the viewer, a hand over her mouth, trying not to laugh.
Seen from the viewer's place in front of the counter.
```

### `amira-cg-saffron-lantern`: Chiếc đèn lồng màu nghệ tây

Chợ đêm bên cảng: Amira đếm mọi thứ, mười hai đô là cả một bao thì là, nên chẳng bao giờ mua đèn lồng. Sol thắp
chiếc màu nghệ tây, đặt vào tay cô: "đừng mua, cầm thử một phút thôi".

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: a night market by the harbour, strings of paper lanterns in every colour. Amira holds a glowing
saffron-yellow paper lantern in both hands, its warm light on her face, surprised and touched, a shy smile. Behind the
stall Sol, a lantern maker in his thirties with long dark hair, a purple headband and a lantern-orange shirt, smiles
out of focus, his hands just letting go of the lantern. The viewer's shoulder at the edge of the picture.
```

### `amira-cg-counting-boats`: Bảy chiếc thuyền và một anh

Chiều muộn ở bậc thang bến phà, nơi năm mười một tuổi Amira đếm mười bốn chiếc thuyền cho hết sợ. Tối nay cô đếm
lại: "bảy chiếc, một hoàng hôn, và một anh".

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: late afternoon at the old stone ferry steps of a harbour city, the two sitting side by side on the wet
sea wall at the top of the steps, legs over the water, a small ferry tied up below, the bay golden, seven small boats
on the water. Amira points at the boats one by one, counting on her fingers,
then turns to the viewer with a teasing, tender smile, the wind in her long hair and orange scarf. Seen from beside
her, the viewer's shoulder at the edge of the picture.
```

### `amira-cg-two-rings`: Hai bàn tay, hai chiếc nhẫn

Bậc thang bến phà lúc chạng vạng: không vòng vo, bạn hỏi thẳng, đặt hộp nhẫn vào lòng bàn tay trái của cô. "Nhẫn
của mẹ em ở tay này, nhẫn của anh sẽ ở tay kia." (Ở kết có hậu, mẹ cô, Nora bế bé Maya và Hal xách cá bước ra từ sau
quầy vé; tranh vẫn chỉ vẽ hai người.)

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: the old stone ferry steps at dusk, the last ferry tied up, the bay violet and gold, a little wooden
ticket hut at the top of the steps. A small open ring box lies in Amira's left palm, and on her right hand she wears
her mother's ring, small, gold, with a green stone. She holds both hands up side by side, laughing with happy tears.
Close-medium shot, the viewer's hand at the edge of the picture, just letting go of the box.
```

### `amira-cg-wedding`: Chỉ có ý chính

Đám cưới trên phố biển, Jonah chơi bài hát mưa đủ cả đoạn hai dưới trời không mây. Người kể chuyện vòng vo nhất phố
Chợ nói câu ngắn nhất đời mình: "Hôm nay không kể chuyện. Chỉ có ý chính thôi. Em yêu anh."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: a wedding on the seafront promenade in the afternoon, the bay behind, simple garlands on the railings,
a clear blue sky, guests standing round out of focus. Amira in a simple, elegant white wedding dress with a thin bright
orange scarf, a small gold ring with a green stone on her hand, faces the viewer and takes both the viewer's hands,
saying three plain words with a calm, radiant smile, her eyes wet. Behind her, out of focus, a young busker with a
guitar plays. In the front row an older woman in a dark headscarf sits upright and proud, and beside her a florist with
curly dark hair holds a baby girl and wipes her eyes. Medium shot over the viewer's shoulder.
```

### `amira-cg-home`: Mùi của nhà

Sau cưới, chợ tan, hai người kéo bạt che sạp: "Người anh thơm mùi thì là. Nghĩa là anh đang ở nhà."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Amira: an elegant, sharp-witted spice seller in her early thirties. Warm brown skin, long straight black hair,
dark eyes with long lashes, a knowing, warm smile. Keep her face and hair exactly like this in every picture.
Her everyday clothes: a teal dress with a bright orange scarf.

The moment: evening, the market closing, strings of warm bulbs coming on. Amira and the viewer pull down the canvas
cover of her spice stall together; she leans close to the viewer's sleeve with her eyes shut, breathing in the smell
of cumin, smiling softly, at home. The viewer's arm and sleeve at the edge of the picture. Medium shot, cosy dusk
colours.
```
