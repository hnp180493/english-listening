# Lily (Công viên): trang phục áo cưới

Một tấm 3 × 3 gồm 9 vẻ mặt CƠ BẢN (cùng thứ tự với tấm đầu), Lily mặc áo cưới. Dùng cho: đám cưới ở quảng trường.
Cùng mặt, tóc, băng đô hoa, khung hình, cỡ, nền xanh da trời như tấm đầu (`docs/portraits/lily.md`); chỉ quần áo khác.

Mở một cuộc chat MỚI với Gemini hoặc ChatGPT, **đính kèm ảnh `lily.png`** (tấm đầu) để AI vẽ đúng người, dán nguyên
khung dưới đây, gửi. Ưng thì tải về, đặt tên `lily-wedding.png`, bỏ vào `portraits-src/` cùng chỗ với `lily.png`, chạy
`npm run portraits`. Script cắt 9 ô và canh đầu, cỡ mặt, màu nền cho khớp tấm đầu; ảnh ra `public/portraits/park-wedding.webp`
(docs/portrait-prompts.md, mục "Trang phục theo cảnh").

```
Draw an original character expression sheet in the style of a modern anime visual novel.
One square image (1:1) divided into a 3 x 3 grid: nine equal square panels separated by clear white gutters,
with a thin white margin around the outside. No text, no numbers, no labels, no watermark, no logo.
The attached image is this character: keep her exactly the same face, hair, hair colour, pink flower headband, eyes,
background color, size and framing. Only her clothes change, as described below.

Every panel shows the same character with an identical face, hairstyle, outfit and plain solid background color,
drawn at the same size and from the same distance: a bust shot from the mid-chest up, the face centered,
body turned slightly to the left (three-quarter view). The whole head always fits inside the panel with clear
empty space above it: the whole flower headband and the top of the hair fully visible in all nine panels, never cut
off or touching the panel's top edge. Hands, when shown, stay inside the panel and below the top of the head.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm lighting with a subtle rim light, cozy pastel colors, attractive and friendly.
Adult character, wholesome.

Panels, left to right, top to bottom:
1. Neutral: a gentle friendly smile, looking at the viewer.
2. Happy: a big happy smile, eyes closed in a cheerful curve (^ ^), a light blush.
3. Sad: a little sad and disappointed, eyebrows raised in the middle, a small downturned mouth,
   eyes glancing down. No tears.
4. Shy: a deep blush across the cheeks and nose, a soft embarrassed smile, eyes glancing away,
   one hand lightly touching her cheek.
5. Surprised: eyes wide and sparkling, eyebrows raised, a small open "oh" mouth,
   both hands raised close to her mouth.
6. Moved: glistening happy tears at the corners of the eyes, a warm trembling smile, a soft blush,
   hands held together at her chest.
7. Sulking: cheeks puffed, a small pout, eyebrows slightly knitted, looking to the side, arms folded.
   Still cute, not angry.
8. Thinking: curious, one hand on her chin, eyes glancing up, a small thoughtful smile.
9. Worried: nervous and unsure, eyebrows tilted up, a small awkward smile, a drop of sweat on the temple,
   one hand scratching the back of her head.

Character: Lily, a sweet, slightly shy young woman in her mid-twenties who loves sunflowers and her little dog.
Fair skin, long wavy strawberry-blonde hair with a pink flower headband, sky-blue eyes, a soft hopeful smile.
Outfit: her wedding day: a simple elegant white wedding dress with a lace neckline and short lace sleeves, small white flowers added among the pink flowers of her headband and one small sunflower, NO veil and NO tiara on top of the head (the top of the hair exactly as usual), a delicate necklace.
Background: soft sky blue, the same as in the attached image.
```

**Xem kỹ trước khi tải về:**

- đủ 9 ô, có đường kẻ trắng giữa các ô;
- cả 9 ô thấy trọn đỉnh đầu và băng đô hoa; đỉnh tóc y như tấm đầu (app canh mặt theo đỉnh đầu);
- đúng người của tấm đầu, cùng nền xanh da trời, cùng cỡ; đồ: váy cưới trắng đơn giản cổ ren, hoa trắng và một bông hướng dương cài băng đô, KHÔNG voan, KHÔNG vương miện trên đỉnh đầu;
- đúng thứ tự: bình thường, cười, buồn / ngại, bất ngờ, cảm động / dỗi, suy nghĩ, lo lắng.

**Bản nhìn thẳng** (nên có): một chat nữa, dán lại khung trên nhưng thay câu `body turned slightly to the left
(three-quarter view)` bằng `facing the viewer straight on (front view), shoulders square to the viewer`. Lưu thành
`lily-wedding-1.1.png` (hoặc `lily-wedding-thang.png`); ảnh ra `public/portraits/park-wedding-front.webp`.
Cảnh hẹn hò, cưới, sống chung cho Lily nhìn thẳng vào người chơi; thiếu bản nào thì app dùng bản kia.

Một ô hỏng: bắt AI sửa riêng một ô trong lưới thường không ăn. Vẽ ô đó thành MỘT ảnh lẻ (cùng khung, "Draw ONE square
image… a single portrait, no grid", như cuối `docs/portraits/lily-3.md`, thêm dòng `Outfit:` ở trên), đặt tên
`lily-wedding-<vẻ mặt>.png` (ví dụ `lily-wedding-cuoi.png`, `-buon`, `-ngai`, `-ngac`, `-camdong`, `-doi`,
`-suynghi`, `-lolang`).
