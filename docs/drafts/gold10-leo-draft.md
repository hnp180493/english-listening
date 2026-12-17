# 10 tim vàng: nháp Leo (square, giọng Fenrir) — "Một tiếng chuông"

Chỉ là nháp, chưa viết code, chưa tạo clip, không đụng key. Khuôn chung ở [gold10-overview.md](gold10-overview.md); cách viết theo [gold10-sam-draft.md](gold10-sam-draft.md). Kiểu truyện: **đi qua vịnh trong sương bằng tai**, đếm tiếng chuông. Người chơi không nói qua loa, không nghe điện thoại, không đứng trước đám đông; họ **đếm** và đáp "mấy tiếng".

## 0. Truyện trong ba dòng

1. Sáng thứ Bảy, 5:50, sương dày. Xe số chín bị hủy. Leo đã hứa với Nora (chị anh) và Theo sẽ ở nhà Nora lúc tám giờ để **trông bé Maya cả ngày lần đầu một mình**, từ tháng Mười anh chưa bỏ một thứ Bảy nào. Cách duy nhất sang Westbay là chuyến phà của **Captain Odile**, người chưa hủy một chuyến nào trong ba mươi năm (11.012 chuyến).
2. Odile **hủy chuyến**, lần đầu tiên: động cơ số hai ho, bốn mươi hành khách, sương không thấy mũi tàu. Nhưng bà đưa Leo và người chơi sang bằng **xuồng nhỏ**, tự lái, và dùng **tiếng chuông cầu tàu** để lần theo: một tiếng là đúng đường, hai là trôi trái, ba là trôi phải. Người chơi là người đếm.
3. Cái giá của bà là cuốn sổ: bà phải viết "delayed" thay vì "cancelled" để giữ con số, **lời nói dối đầu tiên trong cuốn sổ ba mươi năm**. Cảnh kết bằng một tiếng chuông, không có lời.

## 1. Vì sao chỉ xảy ra với Leo (canon đã kiểm)

| Chi tiết dùng | Lấy ở đâu |
|---|---|
| Leo là chú hay "người bác đến mỗi thứ Bảy": Theo nhờ anh làm "uncle who comes on Saturdays, properly, every week" | `docs/city.md` §9 (`home`, tập 4) |
| Nora và Theo vừa có em bé Maya; Theo là thợ máy phà, làm đêm | `docs/city.md` §4, §6, §12 |
| Leo chuyến thứ Bảy: dựng chợ thị trấn lúc bảy giờ, **Tom chạy chợ từ tám giờ**, Leo bắt chuyến số chín sang Westbay | `docs/city.md` §12 (`home`) |
| Captain Odile: chuyến phà số 11.012, ba mươi năm chưa hủy chuyến nào; nói tắt bằng bảng chữ cái, đọc từng chữ số ("fife", "niner") | `docs/city.md` §10, §11, §13 |
| Leo nói "fine" cho mọi thứ | `docs/city.md` §3 (Nora: "He says 'fine'. He always says 'fine'"); fact `square:staying` |
| Odile từng cho người chơi mượn **xuồng của phà** (job "Cửa nước") | `docs/city.md` §13 |
| Sam nghỉ chuyến số chín khi có sương | `docs/city.md` §1 (xe số chín), §13 |

## 2. Cảnh, giọng, người nói

- **Nơi:** thị trấn, quảng trường (`square`), ngoài trời, khung 05:50–07:15 giờ game vào **thứ Bảy có sương** (nếu thời tiết game không có sương, tập tự dựng một lớp sương ở khung đó). **Kiểm tra (đã đọc code):** `romance.ts mapped()` chỉ cho *bước tình cảm* của người Westbay chơi ở Westbay; không có `setting` / `where: 'city'` cho tập riêng của cư dân thị trấn (docs/town.md §9: `setting` chỉ nói về thị trấn). **Nên cần máy móc mới để đứng ở bến phà Westbay.** Vì thế tao viết cả cảnh ở **quảng trường** của Leo: bến phà, xuồng, cầu tàu chỉ được tả bằng lời kể và tiếng (chuông, động cơ, nước), và Odile / Theo đứng ở quảng trường như người đến thị trấn lúc bình minh. Không đổi truyện vì chuyện đó.
- **Giọng Leo (Fenrir):** thấp, ít lời, "fine" thay mọi thứ, nghe hiền khi anh không nói thật. Xưng "tôi / bạn" (bạn bè), "anh / em" (người yêu: Leo `courtedBy: 'female'`, người chơi là nữ).
- **Người Westbay đã có (`†`, không tính clip):** **Odile**, **Theo**.
- **Nhân vật mới:** không có.
- **Người chơi:** Puck (bản bạn bè); Callirrhoe (bản người yêu và người cũ, người chơi là nữ).

## 3. Bản "bạn bè" (cơ sở: 46 dòng đánh số, ba câu hỏi nghe, ba lựa chọn)

Ký hiệu: `†` = người Westbay đã có. "(kể)" = dòng dẫn truyện, không đọc. Đại từ bạn bè: tôi / bạn.

**Câu hỏi ý chính (sau lần nghe cả đoạn):** "Leo cần làm gì sáng nay?"
- Sang Westbay trước tám giờ để trông bé Maya cả ngày *(đúng)*
- Treo đèn lồng cho lễ hội
- Đón Nora ở bến phà

### A. Quảng trường trong sương

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Năm giờ năm mươi. Sương dày đến mức đèn đường chỉ còn là những quả cầu vàng. Leo đứng giữa quảng trường với một cái đèn lồng hoa hướng dương và một chiếc điện thoại. Bạn đến. | |
| 1 | Leo | "The nine's cancelled. Sam says nothing moves till the fog lifts." | Xe số chín hủy rồi. Sam bảo chẳng chuyến nào chạy cho tới khi sương tan. |
| 2 | Leo | "That's fine. I'm fine." | Không sao. Tôi ổn. |
| 3 | Bạn | "You said 'fine' twice." | Anh nói "ổn" hai lần. |
| 4 | Leo | "I said I'd be at Nora's by eight. Theo's on nights. Nora's got an appointment. First time they've left the baby." | Tôi đã nói là tám giờ có mặt ở nhà Nora. Theo làm đêm. Nora có cuộc hẹn. Lần đầu họ để em bé lại. |
| 5 | Leo | "I've never had Maya all day on my own. I said yes in October. I haven't missed a Saturday since." | Tôi chưa từng trông Maya cả ngày một mình. Tôi nhận lời từ tháng Mười. Từ đó tôi chưa bỏ thứ Bảy nào. |
| 6 | Leo | "There's one other way across. The ferry. If Odile runs it." | Còn một đường nữa để sang. Phà. Nếu Odile chạy. |
| 7 | Bạn | "Will she?" | Bà ấy có chạy không? |
| 8 | Leo | "Captain Odile has never cancelled a crossing. Eleven thousand and twelve. Thirty years." | Thuyền trưởng Odile chưa bao giờ hủy một chuyến. Mười một nghìn không trăm mười hai. Ba mươi năm. |
| 9 | Leo | "She'll run it. That's the problem." | Bà sẽ chạy. Vấn đề là ở đó. |

### B. Bến phà

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Sáu giờ bốn mươi. Chiếc phà là một khối đen trong sương, tiếng động cơ đều, trầm. Odile đứng ở thang với quyển sổ nhật ký ướt hơi nước. Theo ở dưới boong, cái cờ lê trong tay. | |
| 10 | Odile† | "Leo. You're early. The nine's down, so everybody's coming at once." | Leo. Cậu đến sớm. Xe số chín nghỉ, nên ai cũng đổ về cùng lúc. |
| 11 | Odile† | "Forty passengers by seven. In this." | Bốn mươi hành khách trước bảy giờ. Trong cái này. |
| 12 | Theo† | "Engine two's coughing. I told her." | Động cơ hai đang ho. Tôi đã nói với bà ấy rồi. |
| 13 | Odile† | "He told me. I'm thinking." | Anh ấy nói với tôi rồi. Tôi đang nghĩ. |
| 14 | Leo | "Odile, I need to get across." | Odile, tôi cần sang bên kia. |
| 15 | Odile† | "Everybody needs to get across." | Ai cũng cần sang bên kia. |
| 16 | Leo | "I promised my niece. I've never—" | Tôi hứa với cháu gái tôi. Tôi chưa bao giờ— |

### Lựa chọn 1: Leo ngừng giữa câu

Câu hỏi: "Leo không nói tiếp được. Odile nhìn bạn. Bạn nói gì?"

- **A.** Bạn: "He's never missed a Saturday with her." / Anh ấy chưa bỏ một thứ Bảy nào với bé. (15) → Odile†: "I believe him. ...That's not what I'm weighing." / Tôi tin cậu ấy. ...Nhưng đó không phải thứ tôi đang cân nhắc.
- **B.** Bạn: "Don't run it for us. Engine two matters more." / Đừng chạy vì chúng tôi. Động cơ hai quan trọng hơn. (25) → Odile†: "...Somebody finally said it." / ...Cuối cùng cũng có người nói ra.
- **C.** Bạn: "Please. Just this once." / Làm ơn. Chỉ một lần này thôi. (5) → Odile†: "I've said 'just this once' to myself eleven thousand times. Don't." / Tôi tự nói "chỉ một lần này" với mình mười một nghìn lần rồi. Đừng.

| # | Ai | English | Việt |
|---|---|---|---|
| 17 | Odile† | "Forty people. An engine that coughs. A fog I can't see my own bow in." | Bốn mươi người. Một động cơ đang ho. Một màn sương mà tôi không nhìn thấy cả mũi tàu của mình. |
| 18 | Odile† | "No. I'm not running it." | Không. Tôi không chạy chuyến này. |
| 19 | Theo† | "You're what?" | Bà nói gì? |
| 20 | Odile† | "Cancelled. First time. Give me a minute." | Hủy. Lần đầu. Cho tôi một phút. |
| — | (kể) | Odile không nhìn ai. Bà mở sổ, nhìn trang đang viết dở, rồi gập lại. | |
| 21 | Odile† | "Take the launch. The three of us. I'll bring you across myself. The ferry stays tied." | Đi bằng xuồng. Ba chúng ta. Tôi sẽ tự đưa các cậu sang. Phà ở lại buộc dây. |
| 22 | Theo† | "She hasn't driven the launch in a year." | Bà chưa lái xuồng cả năm nay. |
| 23 | Odile† | "It's got a bell on the bow and a compass. That's all I've ever needed." | Nó có chuông ở mũi và một cái la bàn. Từ trước đến giờ tôi chỉ cần chừng đó. |
| 24 | Odile† | "The pier bell on the Westbay side rings the way in. One stroke, you're on the line. Two, you're drifting left. Three, right." | Chuông cầu tàu ở phía Westbay rung để dẫn đường vào. Một tiếng, bạn đang đúng đường. Hai tiếng, trôi sang trái. Ba tiếng, sang phải. |
| 25 | Odile† | "I'll steer. You listen. Tell me how many." | Tôi sẽ lái. Các cậu nghe. Nói cho tôi biết mấy tiếng. |

**Câu hỏi nghe 2 (sau dòng 25):** "Hai tiếng chuông có nghĩa là gì?"
- Xuồng đang trôi sang trái *(đúng)*
- Xuồng đang đi đúng đường
- Xuồng đang trôi sang phải

### C. Vịnh

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Động cơ xuồng nhỏ, nước xám, sương cuộn như hơi thở. Không thấy gì quá mũi thuyền. Rất xa, một cái chuông. | |
| 26 | Odile† | "Five minutes out. Listen." | Năm phút rồi. Nghe đi. |
| — | (kể) | Chuông: hai tiếng. | |
| 27 | Odile† | "How many?" | Mấy tiếng? |
| 28 | Bạn | "Two." | Hai. |
| 29 | Odile† | "Two. Drifting left. Which way do I turn?" | Hai. Trôi sang trái. Tôi phải bẻ lái về hướng nào? |

### Lựa chọn 2: bẻ lái

Câu hỏi: "Odile giữ chặt bánh lái. 'Which way?' Bạn nói gì?"

- **A.** Bạn: "Right." / Sang phải. (25) → Odile†: "Right. Easy. Easy." / Phải. Nhẹ thôi. Nhẹ thôi.
- **B.** Bạn: "Left." / Sang trái. (0) → Odile†: "Left? We're already going left. ...Listen again." / Trái à? Chúng ta đang trôi sang trái rồi. ...Nghe lại đi.
- **C.** Bạn: "Stop the engine." / Tắt máy. (5) → Odile†: "And drift? No. Think." / Rồi trôi à? Không. Nghĩ đi.

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Chuông: ba tiếng. | |
| 30 | Odile† | "Three. Too far right now. Back a hair." | Ba. Giờ quá phải rồi. Lùi lại một chút. |
| 31 | Leo | "I can't see anything. How do you do it?" | Tôi chẳng thấy gì cả. Bà làm cách nào vậy? |
| 32 | Odile† | "Eleven thousand times, I never had to. I looked. Today's the first time I've listened." | Mười một nghìn lần, tôi chưa bao giờ phải làm vậy. Tôi nhìn. Hôm nay là lần đầu tôi lắng nghe. |
| 33 | Leo | "Is that bad?" | Vậy có tệ không? |
| 34 | Odile† | "It's the first time in thirty years I've been scared on this water. ...It's not bad. It's new." | Đây là lần đầu trong ba mươi năm tôi sợ trên mặt nước này. ...Không tệ. Mà là mới. |
| — | (kể) | Chuông: một tiếng. | |
| 35 | Odile† | "One. That's the line. Hold her." | Một. Đúng đường rồi. Giữ vững. |
| 36 | Leo | "Odile—" | Odile— |
| 37 | Odile† | "Don't talk. Listen." | Đừng nói. Nghe đi. |
| — | (kể) | Một tiếng. Một tiếng. Một tiếng. Rồi một cái bóng đen, cột cầu tàu, nước vỗ vào gỗ. | |
| 38 | Odile† | "Pier. Slow. Hands off the rail." | Cầu tàu. Chậm. Bỏ tay khỏi lan can. |

### D. Cầu tàu

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Bảy giờ năm mươi mốt. Leo nhảy lên cầu tàu, quay lại. | |
| 39 | Leo | "Thank you. I— thank you." | Cảm ơn bà. Tôi— cảm ơn bà. |
| 40 | Odile† | "Go. Your niece is waiting." | Đi đi. Cháu cậu đang đợi. |
| — | (kể) | Leo chạy đi trong sương. Bước chân xa dần. | |
| 41 | Odile† | "You. Come here. I've got a book and a pen." | Cậu. Lại đây. Tôi có một quyển sổ và một cây bút. |
| 42 | Odile† | "I need to write what happened. And I don't know what the word is." | Tôi cần ghi lại chuyện vừa xảy ra. Mà tôi không biết dùng từ nào. |

### Lựa chọn 3: từ nào trong sổ

Câu hỏi: "Odile cầm bút, không viết. 'Cancelled, or delayed?' Bạn nói gì?"

- **A.** Bạn: "Write 'cancelled.' It's what happened." / Ghi "hủy". Đó là chuyện đã xảy ra. (20) → Odile†: "I know it is. That's why it hurts." / Tôi biết. Vì vậy mới đau.
- **B.** Bạn: "Write 'delayed.'" / Ghi "chậm". (10) → Odile†: "...Thank you. Don't tell anyone." / ...Cảm ơn cậu. Đừng nói với ai.
- **C.** Bạn: "It's your book." / Sổ của bà mà. (25) → Odile†: "It is. ...That's the most useful thing anybody's said today." / Phải. ...Đó là câu hữu ích nhất ai đó nói hôm nay.

| # | Ai | English | Việt |
|---|---|---|---|
| 43 | Odile† | "Saturday. Fog. Six fifty. Delayed." | Thứ Bảy. Sương. Sáu giờ năm mươi. Chậm. |
| 44 | Odile† | "Delayed. Not cancelled. That's the first lie in thirty years of this book." | Chậm. Không phải hủy. Đó là lời nói dối đầu tiên trong ba mươi năm của cuốn sổ này. |
| 45 | Odile† | "Eleven thousand and twelve. And one that doesn't count." | Mười một nghìn không trăm mười hai. Và một chuyến không được tính. |
| — | (kể) | Odile gập sổ. Từ phía cầu tàu, một tiếng chuông, đều, trong sương. | |
| 46 | (chuông) | (một tiếng) | |

Cảnh dừng ở tiếng chuông. Không có câu nào sau.

## 4. Biến thể theo quan hệ

Cùng sự kiện, cùng cảnh, cùng cái giá. **Người chơi là nữ (Callirrhoe).** Leo "anh", người chơi "em" ở bản người yêu.

| Chỗ | Bạn bè | Người yêu (hẹn hò, đính hôn, cưới) | Người cũ |
|---|---|---|---|
| Dòng 1 | "The nine's cancelled…" | "You came. ...The nine's cancelled. Sam says nothing moves till the fog lifts." / Em đến rồi. ...Xe số chín hủy. Sam bảo chẳng chuyến nào chạy cho tới khi sương tan. | "...You're up early. It's not about us. I need a second pair of ears." / ...Em dậy sớm. Không phải chuyện của mình. Anh cần thêm một đôi tai. |
| Dòng 2 | "That's fine. I'm fine." | "That's fine. I'm fine. ...I'm not fine. I'm glad you're here." / Không sao. Anh ổn. ...Anh không ổn. Anh mừng vì em ở đây. | như bạn bè |
| Sau lựa chọn 1 | — | (kể) Leo nắm tay bạn trên lan can phà, một giây, rồi buông. | — |
| Dòng 32–34 | như bảng | như bảng | như bảng |
| Dòng 39–40 | "Thank you. I— thank you." | thêm sau 40: Leo quay lại, nói với bạn: "Stay with her. She's scared. She won't say." / Ở lại với bà ấy. Bà ấy sợ. Bà ấy không nói. | Leo: "Thank you for coming." / Cảm ơn đã đến. (một dòng, thay 39) |
| Sau dòng 45 (cuối) | dòng 46 (chuông) | Hẹn hò: Leo gọi vọng từ xa: "Saturday! You're coming for dinner!" / Thứ Bảy! Em đến ăn tối nhé! Đính hôn: "Maya's asking for you!" / Maya đang hỏi em! Đã cưới: "Come home when you can!" / Về nhà sớm nhé! (rồi) chuông. | như bạn bè |

## 5. Dòng thêm cho các nhánh lựa chọn

| Nhánh | Ai | English | Việt |
|---|---|---|---|
| Lựa chọn 2, nhánh B hay C | Odile† | (sau câu đáp, trước dòng 30) "Listen. Don't look. Don't answer fast. Listen." / Nghe. Đừng nhìn. Đừng trả lời nhanh. Nghe. | |
| Lựa chọn 3, nhánh A | Odile† | (trước dòng 43) "...Write it. 'Cancelled.' ...No. I can't." / ...Ghi đi. "Hủy". ...Không. Tôi không viết nổi. | (rồi vẫn dòng 43, "Delayed") |

Cả ba nhánh dẫn tới "Delayed": đó là hành động của Odile, không phải của người chơi. Người chơi chỉ đổi **lời nói ngay trước** (đau, xấu hổ hay quyền của bà).

## 6. Cái gì còn lại trong thế giới

1. **Đèn lồng hoa hướng dương ở quảng trường.** Một cây cột ở quảng trường (cây mà Leo đứng cạnh sáng đó) có treo thường trực một **đèn lồng hoa hướng dương**; **sáng** khi trời sương. Nhìn thấy được.
2. **Tiếng chuông.** Mỗi sáng sương, Leo rung **một tiếng chuông** nhỏ ở quảng trường (âm thanh nền: một tiếng, vài giây một lần), "để ai lạc còn nghe được". Nghe được bằng tai, không cần mở tập.
3. **Chào mới.** Hai câu chào mới của Leo (bảng dưới), thay hai câu "Tôi ổn".
4. **Odile (Westbay).** Một câu chào mới khi người chơi gặp bà ở bến: "Delayed." (một từ, bà nói với người chơi mà không nói với ai khác). (`†`, không tính clip.)
5. **Gossip.** Tom và Emma mỗi người một câu.

### Các dòng mới của thế giới

| Loại | Ai | English | Việt |
|---|---|---|---|
| Tiếng chuông (nền, sáng sương) | (chuông) | (một tiếng) | |
| Chào mới (tầng 10 vàng) | Leo | "There's a lantern on the lamp post. If you're ever lost in the fog, look for the yellow." | Có một cái đèn lồng trên cột đèn. Nếu bao giờ bạn lạc trong sương, hãy tìm màu vàng. |
| Chào mới | Leo | "I'm not fine. I say it less now. ...It's progress." | Tôi không ổn. Giờ tôi nói câu đó ít hơn. ...Cũng là tiến bộ. |
| Gossip, Tom | Tom | "Leo missed the setup. First time ever. I did it myself. I was cross for a minute. Then I saw the lantern." | Leo lỡ buổi dựng chợ. Lần đầu tiên. Tôi tự làm. Tôi giận một phút. Rồi tôi thấy cái đèn lồng. |
| Gossip, Emma | Emma | "Leo rang a bell this morning. I came out in my apron. Nobody was lost. It was lovely anyway." | Sáng nay Leo rung chuông. Tôi chạy ra trong tạp dề. Không ai lạc cả. Nhưng đẹp lắm. |

## 7. Đếm clip (đếm từ bảng trên, ước tính)

Đếm: script cho bản bạn bè, biến thể đếm tay. Odile và Theo (Westbay) không tính.

- **Leo (Fenrir):** 15 (bản bạn bè) + 8 (6 dòng biến thể người yêu, 2 người cũ) = **23**.
- **Bạn:** 12 (Puck) + 12 (Callirrhoe, cho bản người yêu và người cũ, người chơi là nữ) = **24**.
- **Tom, Emma** (gossip): **2**.
- **Tổng: 23 + 24 + 2 = 49 clip** (chỉ bản bạn bè: 29).

## 8. Chỗ tao không chắc

- **Cần máy móc mới để đứng thật ở bến phà** (xem §2). Cách đứng ở quảng trường có chạy được, nhưng mất cảm giác "nước".
- **Xuồng / launch của phà:** canon nói Odile cho người chơi mượn xuồng (job "Cửa nước"); tao viết xuồng có chuông ở mũi và la bàn, bịa.
- **Chuông cầu tàu một / hai / ba tiếng:** bịa hoàn toàn; không phải canon.
- **Ba mươi năm, 11.012 chuyến, "fife / niner":** canon. Odile ở đây nói tiếng Anh thường, không nói bảng chữ cái; nếu mày muốn hợp canon hơn (bà đọc từng chữ số bằng "fife/niner" ở các dòng có số), sửa dòng 8, 45 thành "one one, zero one two": nhưng rồi người chơi nghe chữ số khó, tao để mày quyết.
- **Odile nói dối trong sổ:** "first lie in thirty years" là bịa; nó làm cho cái giá nặng hơn "bà bị lỡ một chuyến". Nếu mày thấy nặng quá cho nhân vật, đổi thành "(she wrote) 'delayed' and the pen stopped on the d for a long time" và bỏ dòng 44.
- **Theo ở đây** là Theo đã có; hai câu của anh. Tao không cho anh đi cùng vì canon nói anh làm đêm.
- **Tom lo thay Leo ở buổi dựng chợ:** canon nói Tom chạy chợ từ tám giờ; "dựng lúc bảy giờ" là của Leo, nên Tom tự dựng là suy luận hợp lý.
- **Tiếng chuông ở quảng trường mỗi sáng sương** và **đèn lồng** là đề xuất cần kiểm sân khấu.
