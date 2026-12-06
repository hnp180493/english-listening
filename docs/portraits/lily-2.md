# Lily (Công viên): tấm 2, cảm xúc mạnh

Tấm thứ hai của Lily: 9 vẻ mặt MỚI, vẫn lưới 3 × 3, cùng người, cùng áo, cùng nền, cùng cỡ như tấm đầu
(`docs/portraits/lily.md`). Mở một cuộc chat MỚI với Gemini hoặc ChatGPT, đính kèm ảnh `lily.png` (tấm đầu) để AI vẽ
đúng người, dán nguyên khung dưới đây, gửi. Ưng thì tải về, đặt tên `lily-2.png`, bỏ vào `portraits-src/`, chạy
`npm run portraits` (docs/portrait-prompts.md, mục "Nhiều tấm cho một người"). Script tự cắt và canh mặt cho khớp tấm
đầu (vị trí đầu, cỡ mặt, màu nền).

Cùng một dáng 3/4 ở mọi ô là cố ý: đổi vẻ mặt theo câu thoại thì chỉ nét mặt đổi, người không nhảy chỗ.

```
Draw an original character expression sheet in the style of a modern anime visual novel.
One square image (1:1) divided into a 3 x 3 grid: nine equal square panels separated by clear white gutters,
with a thin white margin around the outside. No text, no numbers, no labels, no watermark, no logo.
If a reference image of this character is attached, keep her exactly the same: the same face, hair, headband, blouse,
background color, size and framing.

Every panel shows the same character with an identical face, hairstyle, outfit and plain solid background color,
drawn at the same size and from the same distance: a bust shot from the mid-chest up, the face centered,
body turned slightly to the left (three-quarter view). The whole head always fits inside the panel with clear
empty space above it: the whole flower headband and the top of the hair fully visible in all nine panels, never cut
off or touching the panel's top edge. Hands, when shown, stay inside the panel and below the top of the head.
Soft cel shading with gentle painted gradients, clean thin line art, detailed glossy anime eyes with highlights,
soft warm lighting with a subtle rim light, cozy pastel colors, attractive and friendly.
Adult character, wholesome, everyday clothes as described.

Panels, left to right, top to bottom:
1. Laughing: laughing out loud, mouth open in a wide happy laugh, eyes squeezed shut, head tilted back a little,
   one hand near her mouth.
2. Teasing: a playful wink with one eye closed, a cheeky grin, the tip of her tongue just showing,
   one finger raised beside her face.
3. Flustered: a bright red blush across the whole face, eyes wide and darting to the side, a wobbly embarrassed
   mouth, both hands raised in front of her chest as if to say "no, no".
4. Crying: real tears running down both cheeks, eyebrows pulled up, lips pressed together and trembling,
   wiping one eye with the back of her hand.
5. Angry: genuinely angry, eyebrows pulled down hard, a sharp glare at the viewer, mouth tight,
   a faint red flush. Not cute, not exaggerated.
6. Scared: frightened, eyes wide with small pupils, face pale, mouth open in a gasp,
   both hands clutching the collar of her blouse.
7. Excited: overjoyed and eager, sparkling eyes, a huge open smile, both fists raised by her face.
8. Determined: resolute, eyebrows set, a steady serious look straight at the viewer, lips firmly closed,
   one hand clenched in front of her chest.
9. Relieved: a long sigh of relief, eyes softly closed, shoulders dropped, a small tired smile,
   one hand on her chest.

Character: Lily, a sweet, slightly shy young woman in her mid-twenties who loves sunflowers and her new puppy.
Fair skin, long wavy strawberry-blonde hair with a pink flower headband, sky-blue eyes, a soft hopeful smile.
Light-green blouse. Background: soft sky blue.
```

**Xem kỹ trước khi tải về:**

- đủ 9 ô, có đường kẻ trắng giữa các ô (app cắt theo đường kẻ đó);
- cả 9 ô thấy trọn đỉnh đầu và băng đô hoa; tay không giơ cao quá đỉnh đầu (app canh mặt theo đỉnh đầu);
- cùng một người, cùng áo xanh lá nhạt, cùng nền xanh da trời, cùng cỡ với tấm đầu;
- đúng thứ tự: cười lớn, nháy mắt trêu, bối rối / khóc, giận, sợ / háo hức, quyết tâm, nhẹ nhõm.

Một ô hỏng: bắt AI sửa riêng một ô trong lưới thường không ăn; vẽ ô đó thành ảnh lẻ (mục "Sửa một mặt" trong
`lily-3.md`), đặt tên theo vẻ mặt (`lily-khoc.png`, `lily-gian.png`…).
