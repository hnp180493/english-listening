# 10 tim vàng: nháp Leo (square, giọng Fenrir) — "Anh không ổn"

Chỉ là nháp, chưa viết code, chưa tạo clip, không đụng key. Khuôn chung ở [gold10-overview.md](gold10-overview.md); cách viết theo [gold10-sam-draft.md](gold10-sam-draft.md). **Viết lại lần hai:** bản đầu là chuyện của Odile (cái giá, nỗi sợ, quyết định đều của bà). Bản này là chuyện của **Leo**: anh phải nói điều anh không bao giờ nói ("I'm not fine"), anh lái xuồng cùng người chơi đếm chuông, lựa chọn 3 là về anh, và đoạn cuối ở cửa nhà Nora với bé Maya, ngày đầu tiên trông cả ngày một mình. Odile chỉ còn vài dòng và cuốn sổ của bà. Kiểu truyện: **đi qua vịnh trong sương bằng tai (đếm tiếng chuông), rồi một mình với đứa bé.**

## 0. Truyện trong ba dòng

1. Sáng thứ Bảy, 5:50, sương dày, xe số chín bị hủy. Leo đã hứa với Nora (chị anh) có mặt ở nhà chị lúc tám giờ để **trông bé Maya cả ngày lần đầu một mình** (Theo làm đêm, Nora có cuộc hẹn). Odile, người chưa hủy chuyến phà nào (11.012 chuyến), tự lên quảng trường báo bà **hủy lần đầu**, và đưa xuồng cho Leo. Bà không rời được phà.
2. Leo lái, người chơi đếm tiếng chuông cầu tàu (một: đúng đường, hai: trôi trái, ba: trôi phải). Giữa vịnh, anh nói điều anh chưa từng nói với ai: "I'm not fine." Anh nói "fine" vì nếu nói gì khác, Nora sẽ không chịu ra khỏi nhà.
3. Hai phút trước tám giờ, Nora mở cửa, ướt sũng, và hỏi một lần: em làm được hôm nay không? Cái giá của Leo: buổi dựng chợ (Tom làm một mình lần đầu), cái đèn lồng hoa hướng dương rơi xuống vịnh, và nghe chị nhắc lại điều anh vừa nói. Cảnh kết bằng một hành động: anh nhận Maya bằng hai tay, như cầm một cái đèn lồng.

## 1. Vì sao chỉ xảy ra với Leo (canon đã kiểm)

| Chi tiết dùng | Lấy ở đâu |
|---|---|
| Leo là chú "đến mỗi thứ Bảy, đúng nghĩa, mỗi tuần"; Nora và Theo có em bé Maya; Theo làm đêm ở phà | `docs/city.md` §4, §6, §12 |
| Leo nói "fine" cho mọi thứ (Nora: "He says 'fine'. He always says 'fine'") | `docs/city.md` §3; fact `square:staying` |
| Leo dựng chợ thị trấn lúc bảy giờ; Tom chạy chợ từ tám giờ; Leo bắt chuyến số chín sang Westbay | `docs/city.md` §12 (`home`) |
| Captain Odile: chuyến phà số 11.012, ba mươi năm chưa hủy chuyến nào | `docs/city.md` §10, §11, §13 |
| Odile từng cho người chơi mượn xuồng của phà (job "Cửa nước") | `docs/city.md` §13 |
| Đèn lồng của Sol (Leo có một cái hoa hướng dương); Leo ở căn hộ trên tiệm bánh | `docs/city.md` §4, §6 |

## 2. Cảnh, giọng, người nói

- **Nơi:** quảng trường thị trấn (`square`), ngoài trời, thứ Bảy có sương, 05:50–08:00 giờ game. **Kiểm tra (đã đọc code):** `romance.ts mapped()` chỉ cho bước tình cảm của người Westbay chơi ở Westbay; tập riêng của cư dân thị trấn không có `where: 'city'`. Nên **cả cảnh dựng ở quảng trường**: xuồng, vịnh, cầu tàu, hành lang nhà Nora chỉ tả bằng lời kể và tiếng (động cơ, nước, chuông, tiếng khóc của Maya); Odile lên quảng trường để báo tin, Nora đứng "ở cửa" do kể. Không đổi truyện vì chuyện đó.
- **Giọng Leo (Fenrir):** thấp, ít lời, "fine" thay mọi thứ. Xưng "tôi / bạn" (bạn bè), "anh / em" (người yêu: Leo `courtedBy: 'female'`, người chơi là nữ). Leo gọi Nora "chị", Nora gọi Leo "em".
- **Người Westbay đã có (`†`, không tính clip):** **Odile**, **Nora**. Theo và Maya chỉ được nhắc.
- **Nhân vật mới:** không có.
- **Người chơi:** Puck (bản bạn bè); Callirrhoe (bản người yêu và người cũ).

## 3. Bản "bạn bè" (cơ sở: 46 dòng đánh số, ba câu hỏi nghe, ba lựa chọn)

Ký hiệu: `†` = người Westbay đã có. "(kể)" = dòng dẫn truyện, không đọc. "(ẩn chữ)" = dòng người chơi phải nghe để trả lời, nên tên người nói, chữ và nghĩa **không hiện** trước khi trả lời (màn hình chỉ hiện "♪ chuông"). Đại từ bạn bè: tôi / bạn.

**Câu hỏi ý chính (sau dòng 8):** "Vì sao Leo cần sang bên kia vịnh sáng nay?"
- Để trông cháu gái cả ngày, lần đầu một mình *(đúng)*
- Để lái phà thay Odile
- Để đón Theo sau ca đêm

### A. Quảng trường trong sương

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Năm giờ năm mươi. Sương dày đến mức đèn đường chỉ còn là những quả cầu vàng. Leo đứng giữa quảng trường với một cái đèn lồng hoa hướng dương. Bạn đến. | |
| 1 | Leo | "The nine's cancelled. Sam says nothing moves till the fog lifts." | Xe số chín hủy rồi. Sam bảo chẳng chuyến nào chạy cho tới khi sương tan. |
| 2 | Leo | "That's fine. I'll find another way. ...I'm fine." | Không sao. Tôi sẽ tìm đường khác. ...Tôi ổn. |
| 3 | Bạn | "You said 'fine' twice." | Anh nói "ổn" hai lần. |
| 4 | Leo | "I told Nora eight o'clock. Theo's on nights, she's got an appointment. Tom's doing the market setup on his own. First time. He'll say nothing, and he'll mean a lot." | Tôi hứa với Nora tám giờ. Theo làm đêm, chị ấy có cuộc hẹn. Tom tự dựng chợ một mình. Lần đầu. Anh ấy sẽ không nói gì, và sẽ có ý rất nhiều. |
| 5 | Leo | "It's the first whole day I've had Maya on my own. I said yes in October. I haven't missed a Saturday since." | Đây là ngày đầu tiên tôi trông Maya cả ngày một mình. Tôi nhận lời hồi tháng Mười. Từ đó tôi chưa bỏ thứ Bảy nào. |
| 6 | Leo | "And it's across the bay. There's only the ferry." | Mà nó ở bên kia vịnh. Chỉ có phà thôi. |
| 7 | Odile† | "Leo. I came up to tell you myself. I'm not running the ferry." | Leo. Tôi lên đây để tự nói với cậu. Tôi không chạy phà. |
| 8 | Odile† | "Eleven thousand and twelve crossings. I won't make it one more, with forty people and engine two coughing. First one I've ever cancelled." | Mười một nghìn không trăm mười hai chuyến. Tôi sẽ không chạy thêm một chuyến nữa, với bốn mươi hành khách và động cơ hai đang ho. Lần đầu tôi hủy một chuyến. |
| 9 | Odile† | "But I've got the launch. A bell on the bow, a compass, two seats. I can't leave my passengers. You'll take it." | Nhưng tôi có xuồng. Một cái chuông ở mũi, một la bàn, hai ghế. Tôi không bỏ hành khách được. Cậu lấy nó đi. |
| 10 | Leo | "Me? I've never taken the launch out. I'd rather you—" | Tôi à? Tôi chưa bao giờ lái xuồng. Tôi thà bà— |
| 11 | Odile† | "There's nobody else. The pier bell on the far side rings you in. One stroke, you're on the line. Two, you're drifting left. Three, right." | Không còn ai khác. Chuông cầu tàu phía bên kia rung để dẫn đường. Một tiếng, cậu đang đúng đường. Hai tiếng, trôi sang trái. Ba tiếng, sang phải. |
| 12 | Odile† | "You steer. Your friend listens. Count out loud." | Cậu lái. Bạn của cậu nghe. Đếm thành tiếng. |

**Câu hỏi nghe 2 (sau dòng 12):** "Hai tiếng chuông có nghĩa là gì?"
- Xuồng đang trôi sang trái *(đúng)*
- Xuồng đang đi đúng đường
- Xuồng đang trôi sang phải

### Lựa chọn 1: cuốn sổ của Odile (nhỏ)

| # | Ai | English | Việt |
|---|---|---|---|
| 13 | Odile† | "One more thing. I've no hands for the book. Write it for me. This morning: cancelled, or delayed?" | Còn một việc. Tôi không có tay để ghi sổ. Ghi hộ tôi. Sáng nay: hủy, hay hoãn? |

Câu hỏi: "Odile đưa bạn cuốn sổ và cây bút. Bạn ghi gì?"

- **A.** Bạn: "Cancelled. It's what happened." / Hủy. Đó là chuyện đã xảy ra. (25) → Odile†: "Cancelled. First one in thirty years. ...Plain. Good." / Hủy. Lần đầu trong ba mươi năm. ...Rõ ràng. Tốt.
- **B.** Bạn: "Delayed." / Hoãn. (10) → Odile†: "...Delayed. Thank you. Don't tell anyone." / ...Hoãn. Cảm ơn bạn. Đừng nói với ai.
- **C.** Bạn: "Write what you want." / Bà muốn ghi gì thì ghi. (15) → Odile†: "I want it to say nothing. ...Cancelled, then. I'm too tired to be clever." / Tôi muốn nó chẳng nói gì. ...Vậy là hủy. Tôi mệt quá không khôn lỏi được.

**Bà ghi đúng điều người chơi chọn** (A và C: "cancelled", B: "delayed"). Chỉ một chỗ khác ở §6.

| # | Ai | English | Việt |
|---|---|---|---|
| 14 | Odile† | "Go. Don't talk much. Listen." | Đi đi. Đừng nói nhiều. Nghe đi. |

### B. Vịnh

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Động cơ xuồng nhỏ, nước xám, sương cuộn như hơi thở. Không thấy gì quá mũi thuyền. Rất xa, một cái chuông. | |
| 15 | Leo | "I can't see the bow." | Tôi không thấy mũi thuyền. |
| 16 | Bạn | "Don't look. Listen." | Đừng nhìn. Nghe đi. |
| 17 | Leo | "Count for me. Out loud. I'll turn." | Đếm cho tôi. Thành tiếng. Tôi sẽ bẻ lái. |
| — (ẩn chữ) | chuông | (hai tiếng; màn hình chỉ hiện "♪ chuông", không chữ, không nghĩa) | |
| 18 | Leo | "How many? Quick." | Mấy tiếng? Nhanh. |

### Lựa chọn 2: bẻ lái

Câu hỏi: "Bạn vừa nghe tiếng chuông. Leo giữ chặt bánh lái. Bạn nói gì?"

- **A.** Bạn: "Two. Drifting left. Turn right." / Hai. Đang trôi trái. Bẻ phải. (25) → Leo: "Right. Easy. Easy." / Phải. Nhẹ thôi. Nhẹ thôi.
- **B.** Bạn: "Two. Turn left." / Hai. Bẻ trái. (0) → Leo: "Left? We're already going left. ...Listen again." / Trái à? Mình đang trôi trái rồi. ...Nghe lại.
- **C.** Bạn: "One. Hold it." / Một. Giữ nguyên. (5) → Leo: "One means the line. That wasn't one. ...Again." / Một là đúng đường. Đó không phải một. ...Lại nào.

(Nhánh B và C: "nghe lại" là phát lại đúng clip chuông đó, người chơi bấm nghe tùy ý; không nhánh thất bại.)

| # | Ai | English | Việt |
|---|---|---|---|
| 19 | Leo | "Right. Easy. ...Keep counting." | Phải. Nhẹ thôi. ...Đếm tiếp. |
| — (ẩn chữ) | chuông | (ba tiếng; màn hình chỉ hiện "♪ chuông") | |

**Câu hỏi nghe 3 (ngay sau tiếng chuông này, trước khi Leo nói):** "Tiếng chuông vừa rồi mấy tiếng?"
- Ba tiếng *(đúng)*
- Hai tiếng
- Một tiếng

| # | Ai | English | Việt |
|---|---|---|---|
| 20 | Leo | "Three. Too far right. Back a hair. ...Back." | Ba. Giờ quá phải. Lùi một chút. ...Lùi. |
| 21 | Leo | "Can I say something? Don't answer." | Tôi nói một chuyện được không? Đừng trả lời. |
| 22 | Leo | "I'm not fine." | Tôi không ổn. |
| 23 | Leo | "I haven't been fine since October. She cries, and I don't know what she wants, and there's nobody I can ask." | Tôi không ổn từ hồi tháng Mười. Con bé khóc, và tôi không biết nó muốn gì, và chẳng có ai để tôi hỏi. |
| 24 | Leo | "I say 'fine' because if I say anything else, Nora won't leave the house." | Tôi nói "ổn" vì nếu tôi nói gì khác, Nora sẽ không chịu ra khỏi nhà. |
| 25 | Bạn | "She'd rather know." | Chị ấy muốn biết hơn. |
| 26 | Leo | "...You think?" | ...Bạn nghĩ vậy? |
| 27 | Leo | "One stroke. That's the line. Hold her." | Một tiếng. Đúng đường rồi. Giữ vững. |
| 28 | Leo | "Pier. Slow. Hands off the rail." | Cầu tàu. Chậm. Bỏ tay khỏi lan can. |
| 29 | Leo | "The lantern. It's gone over the side. ...The sunflower. Sol made it." | Cái đèn lồng. Rơi xuống nước rồi. ...Hoa hướng dương. Sol làm nó. |
| 30 | Bạn | "Leave it." | Kệ nó. |
| 31 | Leo | "...Yes. Leave it. Go." | ...Ừ. Kệ nó. Đi thôi. |

### C. Cửa nhà Nora

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Bảy giờ năm mươi tám. Một hành lang hẹp, mùi sữa và áo mưa ướt. Nora đứng ở cửa, đã mặc áo khoác. Phía sau, một tiếng khóc nhỏ, đều. | |
| 32 | Nora† | "Leo. Two minutes to eight. You're soaked. Theo rang from the ferry." | Leo. Còn hai phút nữa là tám giờ. Em ướt sũng. Theo gọi từ phà. |
| 33 | Nora† | "He said you took the launch out in that." | Anh ấy nói em lái xuồng ra giữa cái này. |
| 34 | Leo | "It was fine—" | Không sao đâu— |
| 35 | Nora† | "Don't." | Đừng. |
| 36 | Leo | "...No. It wasn't. I was frightened the whole way." | ...Không. Không phải vậy. Em sợ suốt cả đường. |
| 37 | Nora† | "You've said 'fine' since you were nine." | Em nói "ổn" từ hồi chín tuổi. |
| 38 | Nora† | "I'll ask once. Can you do today? If you can't, say so now. I'll cancel. I'll go on Monday." | Chị hỏi một lần thôi. Hôm nay em làm được không? Nếu không, nói bây giờ. Chị sẽ hủy. Chị đi thứ Hai. |

### Lựa chọn 3: Leo nhìn bạn

Câu hỏi: "Leo mở miệng, không ra tiếng. Anh nhìn bạn. 'Tell her. I can't.' Bạn nói gì với Nora?"

- **A.** Bạn: "He's scared. He's here anyway." / Anh ấy sợ. Anh ấy vẫn ở đây. (25) → Nora†: "...That's the first honest thing anyone's said about him in years." / ...Đó là điều thật thà đầu tiên ai đó nói về nó trong nhiều năm.
- **B.** Bạn: "He crossed the bay in the fog for you." / Anh ấy qua vịnh trong sương vì chị. (15) → Nora†: "I know. I'm asking if he can do the hard part. Sitting still with her." / Chị biết. Chị hỏi nó có làm nổi phần khó không. Ngồi yên với con bé.
- **C.** Bạn: "Ask him again. Let him answer." / Hỏi anh ấy lần nữa. Để anh ấy tự trả lời. (25) → Leo: "...I can't promise I won't be scared. I'll do it scared." / ...Em không hứa là em sẽ không sợ. Em sẽ làm trong lúc sợ.

| # | Ai | English | Việt |
|---|---|---|---|
| 39 | Nora† | "All right. Then listen. Bottle's in the pan. Not boiling. Not cold." | Được rồi. Vậy nghe cho kỹ. Bình sữa ở trong nồi. Đừng sôi. Đừng nguội. |
| 40 | Nora† | "She'll scream for ten minutes at the door. It's not you." | Con bé sẽ gào mười phút ở cửa. Không phải do em. |
| 41 | Leo | "How do I know it's not me?" | Sao em biết không phải do em? |
| 42 | Nora† | "You don't. Nobody does. ...Ring me if you need me." | Em không biết. Không ai biết. ...Gọi chị nếu em cần. |
| 43 | Leo | "I won't need you." | Em sẽ không cần chị đâu. |
| 44 | Nora† | "That's what I'm afraid of. Ring me anyway." | Chị sợ chính điều đó. Cứ gọi đi. |
| 45 | Nora† | "...Thank you for saying it. Even in a fog." | ...Cảm ơn em đã nói ra. Dù là trong sương. |
| 46 | (kể) | Cửa đóng. Tiếng khóc lên cao. Leo cởi áo mưa, vứt xuống sàn, và nhấc Maya lên bằng hai tay, như cầm một cái đèn lồng. Tiếng khóc ngắt giữa chừng. | |

Cảnh dừng ở hành động, không có câu nào sau.

## 4. Biến thể theo quan hệ

Cùng sự kiện, cùng cảnh, cùng cái giá. **Người chơi là nữ (Callirrhoe).** Leo "anh", người chơi "em" ở bản người yêu.

| Chỗ | Bạn bè | Người yêu (hẹn hò, đính hôn, cưới) | Người cũ |
|---|---|---|---|
| Dòng 1 (thêm 1 dòng trước, Leo) | — | Leo: "I don't ask for things. ...I'm asking you to come across with me." / Anh không hay nhờ ai. ...Anh nhờ em đi qua vịnh với anh. | Leo: "...You're up early. I'd rather say it to somebody who knows how I sound when I'm lying." / ...Em dậy sớm. Anh thà nói với người biết lúc anh nói dối nghe ra sao. |
| Dòng 2 | "That's fine. I'll find another way. ...I'm fine." | như bạn bè | như bạn bè |
| Dòng 26 | "...You think?" | Leo: "Would you? Rather know?" / Còn em, em có muốn biết không? Bạn: "Always." / Luôn luôn. | như bạn bè |
| Dòng 37 | như bảng | Nora thêm sau 37, nhìn bạn: "And you're the one he talks about, then." / Và em là người nó hay nhắc, vậy rồi. | Nora (nhìn bạn, không nói gì). (kể) |
| Dòng 45 | như bảng | Hẹn hò: Nora, với bạn: "Stay if you can. He won't ask." / Ở lại nếu em ở được. Nó sẽ không nhờ. Đính hôn: "Come for dinner. He'll cook. Badly." / Đến ăn tối. Nó nấu. Dở lắm. Đã cưới: "You'll be better at this than him. Don't tell him." / Em sẽ giỏi hơn nó. Đừng nói với nó. | Nora: "Thank you for bringing him." / Cảm ơn đã đưa nó qua. (thay 45) |

Cảnh kết (dòng 46, kể) **giống nhau** ở mọi biến thể.

## 5. Dòng thêm cho các nhánh lựa chọn

| Nhánh | Ai | English | Việt |
|---|---|---|---|
| Lựa chọn 2, nhánh B hay C | Leo | (sau câu đáp, trước dòng 19) "Don't look at me. Don't answer fast. Listen." / Đừng nhìn tôi. Đừng trả lời vội. Nghe đi. | |
| Lựa chọn 3, nhánh B | Leo | (sau câu đáp của Nora) "...I can do the hard part. I think I can." / ...Em làm được phần khó. Em nghĩ vậy. | |

## 6. Cái gì còn lại trong thế giới

1. **Đèn lồng.** Chỗ cột đèn quảng trường nơi Leo vẫn treo đèn **trống** một thời gian; sau đó có một cái đèn hoa hướng dương **mới** (Sol làm lại). Nhìn thấy được.
2. **Tiếng chuông.** Mỗi sáng sương, Leo rung **một tiếng chuông** nhỏ ở quảng trường. Nghe được.
3. **Chào mới.** Hai câu của Leo (bảng dưới), thay "tôi ổn".
4. **Odile (Westbay, `†`, không tính clip).** Một câu chào mới khi gặp bà ở bến, **theo điều người chơi đã ghi**: "Cancelled. It's in the book. Eleven thousand and twelve, and one." (A, C) hoặc "Delayed." (B).
5. **Gossip.** Tom và Emma.

### Các dòng mới của thế giới

| Loại | Ai | English | Việt |
|---|---|---|---|
| Chào mới (tầng 10 vàng) | Leo | "I'm not fine on Mondays. Fine on Saturdays. ...Mostly." | Thứ Hai tôi không ổn. Thứ Bảy thì ổn. ...Phần lớn. |
| Chào mới | Leo | "I ring Nora when I need her now. Twice. She picked up on the first ring both times." | Giờ tôi gọi Nora khi tôi cần chị ấy. Hai lần. Cả hai lần chị ấy nhấc máy ngay hồi chuông đầu. |
| Gossip, Tom | Tom | "Leo missed the setup. First time in six years. I did it alone. I was cross for a minute. Then I stopped." | Leo lỡ buổi dựng chợ. Lần đầu sau sáu năm. Tôi tự làm. Tôi giận một phút. Rồi hết giận. |
| Gossip, Emma | Emma | "Leo rang a bell this morning. I came out in my apron. Nobody was lost. It was lovely anyway." | Sáng nay Leo rung chuông. Tôi chạy ra trong tạp dề. Không ai lạc cả. Nhưng đẹp lắm. |

## 7. Đếm clip (đếm từ bảng trên, ước tính)

Đếm: script cho bản bạn bè, biến thể đếm tay. Odile, Nora (Westbay) không tính.

- **Leo (Fenrir):** 30 (bản bạn bè) + 3 (2 dòng mở người yêu / người cũ, 1 dòng "Would you?") = **33**.
- **Bạn:** 13 (Puck) + 14 (Callirrhoe: 13 dòng bản người yêu/người cũ + "Always") = **27**.
- **Tom, Emma** (gossip): **2**.
- **Tổng: 33 + 27 + 2 = 62 clip** (chỉ bản bạn bè: 45).

## 8. Chỗ tao không chắc

- **Westbay bằng lời kể:** xuồng, vịnh và hành lang nhà Nora không được dựng; Nora† (người Westbay) đứng "ở cửa" tại quảng trường. Nếu chưa muốn Nora† xuất hiện ở thị trấn, đổi thành tin nhắn thoại của chị, nhưng cảnh cuối sẽ mất sức.
- **Dòng ẩn chữ (hai tiếng chuông, dòng 18–20):** cần động cơ giấu chữ, nghĩa và tên người nói tới khi trả lời. Chuông không có chữ, nên phần lớn đã tự "ẩn"; còn lại là chưa kiểm xem tập hiện tại có làm được không.
- **Leo phải nói "I'm not fine":** bịa, đây là điều anh "không bao giờ nói"; canon chỉ nói anh nói "fine" cho mọi thứ.
- **Xuồng và chuông một / hai / ba tiếng:** bịa (xuồng có trong canon, cách dẫn đường thì không).
- **Odile nói "hủy lần đầu":** canon nói chưa hủy chuyến nào; tao viết đó là lần đầu, như bản trước.
- **Nora gọi Leo "em", Leo gọi Nora "chị":** suy luận từ "chị anh" của yêu cầu; canon nói Nora là chị.
- **Maya là em bé:** đúng với canon "just had a baby".
- **Cái giá của Leo:** buổi dựng chợ và cái đèn lồng; hơi nhẹ so với Sam, Zoe. Nếu thấy yếu, thêm: anh phải gọi Tom từ xuồng ("I'm not coming. I can't tell you why.").
