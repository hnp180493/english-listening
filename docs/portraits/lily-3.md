# Lily (Công viên): tấm 3, cảm xúc lặng

Tấm thứ ba của Lily: 9 vẻ mặt MỚI, vẫn lưới 3 × 3, cùng người, cùng áo, cùng nền, cùng cỡ như tấm đầu
(`docs/portraits/lily.md`). Mở một cuộc chat MỚI với Gemini hoặc ChatGPT, đính kèm ảnh `lily.png` (tấm đầu) để AI vẽ
đúng người, dán nguyên khung dưới đây, gửi. Ưng thì tải về, đặt tên `lily-3.png`, bỏ vào `portraits-src/`, chạy
`npm run portraits` (docs/portrait-prompts.md, mục "Nhiều tấm cho một người"). Script tự cắt và canh mặt cho khớp tấm
đầu (vị trí đầu, cỡ mặt, màu nền).

Cùng một dáng 3/4 ở mọi ô là cố ý: đổi vẻ mặt theo câu thoại thì chỉ nét mặt đổi, người không nhảy chỗ. Các mặt
lặng dễ bị AI vẽ giống nhau (bản đầu tiên, 2026-12-06: bâng khuâng y dịu dàng, tự hào y nhẹ nhõm, khó hiểu thành lo
lắng), nên tả 3 ô đó thật khác nhau ở dưới.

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
Adult character, wholesome, everyday clothes as described. Every panel must be clearly different from the others.

Panels, left to right, top to bottom:
1. Gentle: a soft, tender closed-mouth smile, warm half-lowered eyes looking at the viewer with affection.
2. Wistful: her eyes do NOT look at the viewer: she gazes far off to the side and slightly up, past the viewer,
   lost in a memory, a faint sad half-smile, slightly glossy eyes.
3. Sleepy: drowsy, eyelids half closed, a small yawn behind one hand, hair slightly messy.
4. Proud: chin clearly raised, eyes closed, a confident smug smile, one hand on her hip with the elbow out.
5. Serious: a calm, serious face with no smile, eyebrows level, looking straight at the viewer, ready to say
   something important.
6. Confused, not sad (no tears): head clearly tilted to one side, one eyebrow raised high and the other lowered,
   lips pushed to one side, one finger touching her cheek, a puzzled "huh?" look.
7. Apologetic: sorry and guilty, eyebrows tilted up, a small awkward smile, both palms pressed together in front
   of her face.
8. Nervous: anxious, biting her lower lip, eyes glancing down and away, fingers twisting together at her chest.
9. Hurt: holding back tears, a brave forced smile that does not reach her eyes, eyes shining, looking away,
   one hand gripping her other arm.

Character: Lily, a sweet, slightly shy young woman in her mid-twenties who loves sunflowers and her new puppy.
Fair skin, long wavy strawberry-blonde hair with a pink flower headband, sky-blue eyes, a soft hopeful smile.
Light-green blouse. Background: soft sky blue.
```

**Xem kỹ trước khi tải về:**

- đủ 9 ô, có đường kẻ trắng giữa các ô (app cắt theo đường kẻ đó);
- cả 9 ô thấy trọn đỉnh đầu và băng đô hoa; tay không giơ cao quá đỉnh đầu (app canh mặt theo đỉnh đầu);
- cùng một người, cùng áo xanh lá nhạt, cùng nền xanh da trời, cùng cỡ với tấm đầu;
- đúng thứ tự: dịu dàng, bâng khuâng, buồn ngủ / tự hào, nghiêm túc, khó hiểu / xin lỗi, hồi hộp, tổn thương;
- không có hai ô na ná nhau.

## Sửa một mặt

Bắt AI sửa riêng vài ô trong lưới thường không ăn (nó vẽ lại gần y cũ). Giữ tấm đó, vẽ mặt hỏng thành MỘT ảnh lẻ:
chat mới, đính kèm `lily.png`, dán khung dưới với dòng `Expression:` của ô đó, lưu tên theo vẻ mặt vào
`portraits-src/`: `lily-bangkhuang.png`, `lily-tuhao.png`, `lily-khohieu.png` (tên khác: bảng ở
docs/portrait-prompts.md, tên tiếng Anh như `lily-confused.png` cũng được). `npm run portraits` đặt nó vào đúng ô và
canh cho khớp tấm đầu.

```
Draw ONE square image (1:1) of the attached character, a single portrait, no grid, no text, no watermark. Keep her
exactly the same: face, hair, pink flower headband, light-green blouse, plain soft sky-blue background, modern anime
visual novel style, a bust shot from the mid-chest up, body turned slightly to the left (three-quarter view), the same
size and framing as one panel of the attached sheet, with empty space above the headband.
Expression: wistful. Her eyes do NOT look at the viewer: she gazes far off to the side and slightly up, past the
viewer, lost in a memory. A faint sad half-smile, slightly glossy eyes. No tears.
```

Tự hào: `Expression: proud. Chin clearly raised, eyes closed, a confident smug smile, one hand on her hip with the
elbow out (the hand inside the picture).`

Khó hiểu: `Expression: confused, NOT sad: no tears, no glossy eyes. Head clearly tilted to one side, one eyebrow
raised high and the other lowered, lips pushed to one side, one finger touching her cheek, a puzzled "huh?" look.`
