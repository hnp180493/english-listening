# Tranh sự kiện (CG) của Sarah (Văn phòng)

Sáu khoảnh khắc lớn trên đường tình của Sarah (`src/data/romance/office.ts`), mỗi cảnh một tranh: tỏ
tình, ba buổi hẹn, cầu hôn, đám cưới. Những ngày sau cưới của cô là mấy câu chuyện nhỏ, không có khoảnh khắc nào
đáng một bức tranh, nên không vẽ.

Cách vẽ, cách đặt tên ảnh và lệnh `npm run cg`: như `docs/portraits/cg.md` (mỗi tranh một cuộc chat mới, dán nguyên
khung, tải về đặt tên đúng mã, bỏ vào `portraits-src/cg/`, chạy lệnh). Đây là nhân vật riêng của app: đừng bảo AI vẽ
giống game nào.

## Xem kỹ trước khi tải về

- **tranh nằm ngang 16:9**, không chữ, không khung, không logo;
- Sarah đúng như tờ chân dung của cô (`docs/portraits/sarah.md`): tóc bob đỏ suôn, mắt xanh mòng két, da sáng có tàn nhang nhạt, gần 30 tuổi; ở văn phòng thì blazer xanh navy, sơ mi trắng.
- **không thấy mặt nhân vật của bạn**: chỉ một bàn tay, tay áo, bờ vai hoặc tấm lưng ở mép tranh;
- người trong tranh là người lớn, cảnh ấm áp, lành mạnh.

## Khung của Sarah (mọi tranh của cô)

Khung chung của `cg.md` cộng dáng của Sarah, giữ y nguyên ở mọi tranh. Mọi prompt bên dưới đã ghép sẵn khung này.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.
```

## Các tranh của Sarah

| Mã | Tên trong album | Cảnh | Hiện ở câu |
|---|---|---|---|
| `sarah-cg-one-minute` | Lần đầu không nhìn đồng hồ | `office-confess` | 4 |
| `sarah-cg-duck-notebook` | Cuốn sổ toàn vịt | `office-date-1` | 6 |
| `sarah-cg-tiny-fish` | Con cá bé tí của em | `office-date-2` | 7 |
| `sarah-cg-strawberries` | Hái dâu ngoài đồng | `office-date-3` | 7 |
| `sarah-cg-one-slide` | Cuộc họp một trang chiếu | `office-proposal` | 7 |
| `sarah-cg-wedding` | Lời thề trong cuốn sổ | `office-vows` | 2 |

"Hiện ở câu" đếm từ 1 (trong `src/data/cg.ts` là `line`, đếm từ 0); câu đó mang dấu `cg: '<mã>'` trong cảnh.

### `sarah-cg-one-minute`: Lần đầu không nhìn đồng hồ

Tỏ tình cuối giờ ở văn phòng vắng ("tôi chỉ có năm phút" / "tôi chỉ cần một phút"): Sarah đặt chồng giấy xuống, lần đầu tiên không nhìn đồng hồ.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.

The moment: an empty office late in the afternoon, golden light through the blinds, desks with stacks of paper.
Sarah in her navy blazer over a white blouse has just set a stack of papers down on her desk and stands looking at the
viewer, whose hand holds out a bouquet of flowers at the edge of the picture. Her composed face is breaking into a
surprised blush; a wall clock behind her, ignored. Medium shot.
```

### `sarah-cg-duck-notebook`: Cuốn sổ toàn vịt

Hẹn hò lần đầu ở công viên, không điện thoại: cuốn sổ Sarah mang theo không phải sổ công việc, trang nào cũng kín những chú vịt nhỏ thắt cà vạt.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.

The moment: a park on a Sunday afternoon, a bench by a pond. Sarah in a casual knit sweater and jeans sits on the
bench holding open a small notebook full of cute pencil drawings of little ducks wearing neckties, showing it to the
viewer with a shy, proud smile. Seen from beside her on the bench, the viewer's hand at the edge of the picture.
Soft, sunny, relaxed.
```

### `sarah-cg-tiny-fish`: Con cá bé tí của em

Hẹn hò lần hai, thi câu cá lúc sáng sớm (Sarah đọc ba bài báo, mang cả sổ kế hoạch): cuối cùng cô kéo lên một con cá chưa bằng bàn tay. "Bé tí, nhưng là của em!"

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.

The moment: early morning on a wooden fishing pier by a lake, light mist on the water. Sarah in a rain jacket,
her red bob tucked under a cap, holds up a tiny silver fish, smaller than her palm, on her line, beaming with triumph
as if she had won a prize; a notebook of fishing plans lies open on the boards beside a tackle box. The viewer's rod
leans at the edge of the picture. Fresh, bright and funny.
```

### `sarah-cg-strawberries`: Hái dâu ngoài đồng

Hẹn hò lần ba, hái dâu ở cánh đồng phía bắc: Sarah kể mình lớn lên ở trang trại. "Chắc tại dâu. Hoặc tại anh." Rồi cô đút cho bạn một quả dâu.

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.

The moment: a strawberry field on a sunny weekend, rows of green plants and red berries, farmland and hills in the
distance. Sarah in a straw hat and a simple blouse with rolled-up sleeves, kneeling in the row beside a basket full of
strawberries, holds a strawberry out toward the viewer, laughing, relaxed and happy. The viewer's hand on the basket
at the edge of the picture. Warm summer light.
```

### `sarah-cg-one-slide`: Cuộc họp một trang chiếu

Cầu hôn trong "cuộc họp" lúc bảy giờ tối: máy chiếu báo không tín hiệu, tắt đi bật lại, trang chiếu duy nhất hỏi cưới. "Có. Em đồng ý! Ghi vào lịch của em đi. Mãi mãi." (Tranh không vẽ chữ: màn chiếu chỉ sáng trắng.)

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.

The moment: a meeting room at seven in the evening, the town dark outside the window, only the glow of a
projector. Behind her the screen shows a single slide of bright white light, with no readable words. Sarah in her
navy blazer stands in the projector light with both hands over her heart, laughing through happy tears, eyes on the
viewer. The viewer's hand holds a remote at the edge of the picture. Cinematic cool blue and warm light.
```

### `sarah-cg-wedding`: Lời thề trong cuốn sổ

Đám cưới ở quảng trường buổi chiều, Sarah đọc lời thề từ cuốn sổ bìa thắt nơ trắng: "Em hứa sẽ sống chậm lại, cất điện thoại đi, và lắng nghe anh."

```
Draw an original illustration in the style of a modern anime visual novel event CG.
One wide landscape image, 16:9. No text, no speech bubbles, no captions, no frame, no watermark, no logo.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm cinematic lighting, cozy pastel colors, a gentle depth of field. Wholesome, adult characters.
The viewer's own character is never shown in the face: at most a hand, a sleeve, a shoulder or their back at the
edge of the picture, as if the viewer is standing there.

Sarah: a busy, capable office worker in her late twenties. Fair skin with light freckles, a sleek red bob
haircut, teal eyes, a composed smart look that melts into a warm smile. Keep her face and hair exactly like this in
every picture.

The moment: a small town plaza on a bright afternoon, flowers and bunting, colleagues in the front rows out of
focus. Sarah in an elegant, simple white wedding dress holds a small notebook with a white ribbon on its cover, open
at her vows, and looks up from it at the viewer with soft, calm, glowing eyes. The viewer's hand at the edge of the
picture. Medium shot over the viewer's shoulder.
```
