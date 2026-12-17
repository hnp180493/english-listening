# 10 tim vàng: nháp Emma (cafe, giọng Aoede) — "Bàn bốn không hạt"

Chỉ là nháp, chưa viết code, chưa tạo clip, không đụng key. Khuôn chung ở [gold10-overview.md](gold10-overview.md); cách viết theo [gold10-sam-draft.md](gold10-sam-draft.md). Kiểu truyện: **chạy bàn một đêm đông khách, nghe order hét qua tiếng ồn**. Người chơi không nói qua loa, không đếm số, không đọc to: họ nghe đúng thứ được gọi và đặt đúng đĩa trước đúng người. Một sai lầm là một đứa trẻ.

## 0. Truyện trong ba dòng

1. Thứ Sáu, 18:30, quán của Emma trong thị trấn. Joss (phụ bếp, mười bảy tuổi; đặt tên khác Pip vì Pip là chó của Lily) báo ốm lúc năm giờ. Trời mưa, chợ đóng sớm, **ba mươi người** đổ vào quán sáu bàn. Emma ở bếp một mình; người chơi chạy bàn: Emma **gọi order từ bếp**, người chơi nghe, nhớ và đặt đĩa.
2. Bàn bốn gọi một cái bánh chanh **không hạt** cho một bé gái dị ứng. Emma gọi quá nhanh: "Table four, two soups, lemon, **no nuts**… table two…". Người chơi phải bắt đúng bánh nào là cái không hạt (lớp phủ của một cái trong hai cái có hạnh nhân).
3. Cái giá: Emma phải **đổ cả mẻ bánh chanh cuối** (hạt dính vào dao), đền ba bàn đợi bốn mươi phút (khoảng chín mươi đô), và cái bánh của bà ngoại **hết lúc tám giờ mười lăm**. Kết bằng việc **người chơi** nói câu cuối, không phải Emma.

## 1. Vì sao chỉ xảy ra với Emma (canon đã kiểm)

| Chi tiết dùng | Lấy ở đâu |
|---|---|
| Emma có quán (một quán nhỏ "giống quán này" như bà cô): bà ngoại có quán nhỏ, công thức bánh chanh của bà là món trứ danh; sách công thức của bà "không ai thấy ngoài tôi" | `docs/city.md` §3 (Gianna) |
| Tess từng làm một mùa hè ở quán Emma năm mười bảy tuổi và cháy sữa hai tuần; Emma chưa bao giờ đưa công thức cho Tess, chỉ một lát bánh cho chuyến xe | `docs/city.md` §5, §10 |
| "Sữa tự cho bạn biết khi nó sẵn sàng"; mẹo duy nhất Emma cho Tess: trứng để nhiệt độ phòng | `docs/city.md` §5, §11 |
| Thứ Năm Emma đi chợ Westbay mua cho bữa tối thứ Sáu | `docs/city.md` §6 |
| Gianna định đóng cửa một thứ Sáu để đến bữa tối của Emma (ep 3 `cafe`) | `docs/city.md` §3 |
| `shop` ep 4: Emma, Ben, Tom bàn chợ thứ Bảy | `docs/city.md` §12 |
| Chữ viết tay của bà ngoại trên thẻ công thức của Gianna (có thêm một thìa dầu ô-liu mà sách không có) | `docs/city.md` §3 |

## 2. Cảnh, giọng, người nói

- **Nơi:** quán của Emma (`cafe`), trong nhà, thứ Sáu 18:30–20:30 giờ game, trời mưa. **Kiểm tra Westbay (đã đọc code):** `romance.ts mapped()` chỉ cho bước tình cảm của người Westbay chơi ở Westbay; một tập riêng của cư dân thị trấn **không** thể đặt ở Westbay nếu không có máy móc mới (xem overview). Cảnh này ở thị trấn nên không bị ảnh hưởng. Westbay chỉ hiện ở dòng đời (Tess, §6).
- **Giọng Emma (Aoede):** nhanh khi bận, ngắn, không bao giờ nói "xin lỗi" với khách mà nói "hold on". Xưng "tôi / bạn" (bạn bè), "em / anh" (người yêu: Emma `courtedBy: 'male'`, người chơi là nam).
- **Nhân vật mới (giọng trình duyệt):** **Mrs Doyle** (khách bàn hai, bực), **Mr Aldous** (bố bé gái ở bàn bốn), **Joss** (qua điện thoại, ho). Bịa.
- **Người chơi:** Puck.
- **Westbay:** không có `†` trong cảnh.

## 3. Bản "bạn bè" (cơ sở: 46 dòng đánh số, ba câu hỏi nghe, ba lựa chọn)

Ký hiệu: `*` = nhân vật mới (giọng trình duyệt). "(kể)" = dòng dẫn truyện, không đọc. Đại từ bạn bè: tôi / bạn.

**Câu hỏi ý chính (sau lần nghe cả đoạn):** "Đêm nay quán của Emma gặp chuyện gì?"
- Phụ bếp ốm, trời mưa khiến khách đổ vào, Emma phải nấu một mình *(đúng)*
- Bếp hết gas giữa buổi
- Một đoàn khách đặt bàn nhưng không đến

### A. Trước giờ mở

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Sáu giờ rưỡi. Mưa đập vào cửa kính. Bên trong, sáu bàn trống, mùi chanh và bơ nóng. Emma đang buộc tạp dề. Bạn đến. | |
| 1 | Emma | "Joss's sick. He rang at five. He sounded like a frog." | Joss ốm. Cậu ấy gọi lúc năm giờ. Giọng như con ếch. |
| 2 | Emma | "And it's raining. The market shut an hour early. Every stall in the square's coming in here." | Và trời mưa. Chợ đóng sớm một tiếng. Mọi sạp ngoài quảng trường đang kéo vào đây. |
| 3 | Emma | "Thirty people. Six tables. One me." | Ba mươi người. Sáu bàn. Một mình tôi. |
| 4 | Emma | "You run the floor. I call from the pass. You listen, you carry, you don't think." | Bạn chạy bàn. Tôi gọi từ quầy ra món. Bạn nghe, bạn bưng, đừng nghĩ. |
| 5 | Emma | "Table first, then what. Table two, two soups. Say it back." | Bàn trước, rồi món. Bàn hai, hai súp. Nhắc lại đi. |
| 6 | Bạn | "Table two. Two soups." | Bàn hai. Hai súp. |
| 7 | Emma | "Good. That's all it is. Do not make it harder than that." | Tốt. Chỉ có vậy thôi. Đừng làm nó khó hơn. |
| 8 | Emma | "Door's open. Here we go." | Mở cửa rồi. Bắt đầu thôi. |

### B. Giờ đông

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Bảy giờ. Quán đầy hơi người ướt. Tiếng thìa, tiếng ghế, tiếng cười. Từ bếp, giọng Emma xuyên qua tất cả. | |
| 9 | Emma | "Table one, bread and butter. Table three, a pie, no gravy." | Bàn một, bánh mì với bơ. Bàn ba, một bánh nướng, không nước sốt. |
| 10 | Emma | "Table five, three teas. One milk, two lemon." | Bàn năm, ba trà. Một sữa, hai chanh. |
| 11 | Mrs Doyle* | "Excuse me! We've been here twenty minutes!" | Xin lỗi! Chúng tôi ngồi đây hai mươi phút rồi! |

### Lựa chọn 1: bàn hai nổi giận

Câu hỏi: "Bà Doyle giơ tay gọi bạn. Bếp đang gọi dồn. Bạn nói gì?"

- **A.** Bạn: "Two minutes, I promise. Your soups are next." / Hai phút, tôi hứa. Súp của bà là món kế tiếp. (25) → Mrs Doyle*: "Two minutes. I'm counting." / Hai phút. Tôi đang đếm.
- **B.** Bạn: "I'm sorry, we're very busy tonight." / Xin lỗi, tối nay chúng tôi rất bận. (5) → Mrs Doyle*: "We can all see that. Is that meant to help?" / Ai cũng thấy. Câu đó có giúp được gì không?
- **C.** Bạn: "Let me get Emma." / Để tôi gọi Emma. (0) → Mrs Doyle*: "Don't you dare. She's cooking." / Đừng có dám. Cô ấy đang nấu.

| # | Ai | English | Việt |
|---|---|---|---|
| 12 | Emma | "Hands! Table two, two soups, up!" | Món lên! Bàn hai, hai súp, lên! |
| 13 (ẩn chữ) | giọng từ bếp (Emma, **không hiện tên**) | "Table four. Two soups. One lemon, no nuts. One lemon, with." | (chỉ hiện "♪ order từ bếp", ồn quán che một phần; chữ và nghĩa mở sau câu hỏi nghe 2) |
| 14 | Emma | "Table six, one pie. Table one, the bill." | Bàn sáu, một bánh nướng. Bàn một, tính tiền. |
| 15 | Emma | "Table four's lemon first. They've got a child. Go." | Bánh chanh bàn bốn trước. Họ có một đứa trẻ. Đi. |

**Câu hỏi nghe 2 (sau dòng 15):** "Bàn bốn gọi gì?"
- Hai súp, một bánh chanh không hạt, một bánh chanh có hạt *(đúng)*
- Hai súp, hai bánh chanh có hạt
- Một súp, một bánh nướng, một trà

### C. Bàn bốn

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Trên quầy ra món có hai đĩa bánh chanh giống hệt nhau, chỉ khác là một đĩa có một lát chanh nhỏ trên đỉnh. | |
| 16 | Emma | "Which one's which? ...Wait. I said it too fast." | Cái nào là cái nào? ...Khoan. Tôi nói nhanh quá. |
| 17 (ẩn chữ) | giọng từ bếp (Emma, không hiện tên) | "The one with the lemon slice is the safe one. No nuts. The plain one's got almond in the glaze." | (chỉ hiện "♪ Emma nói lại, chậm hơn" không chữ, không nghĩa; mở sau lựa chọn 2) |
| 18 | Emma | "Say which one goes to the girl." | Nói xem cái nào đưa cho bé gái. |

### Lựa chọn 2: đĩa nào

Câu hỏi: "Emma đã nói lại, chậm hơn, nhưng tiếng ồn che gần hết. Bạn nghe được phần quan trọng. Bạn đặt đĩa nào trước mặt bé gái?"

- **A.** Bạn: "The one with the lemon slice." / Cái có lát chanh. (25) → Emma: "That's the one. Don't let anyone swap it." / Đúng cái đó. Đừng để ai đổi.
- **B.** Bạn: "The plain one." / Cái trơn. (0) → Emma: "No! Stop! ...Put it down. Slowly. Now listen again." / Không! Dừng! ...Đặt xuống. Chậm thôi. Nghe lại.
- **C.** Bạn: "I'm not sure. Can you say it again?" / Tôi không chắc. Chị nói lại được không? (20) → Emma: "Good. Never guess with a child. Again: the lemon slice is the safe one." / Tốt. Đừng bao giờ đoán với trẻ con. Lại nào: lát chanh là cái an toàn.

| # | Ai | English | Việt |
|---|---|---|---|
| 19 | Emma | "Go. Table four. Slowly. Don't run." | Đi. Bàn bốn. Chậm thôi. Đừng chạy. |
| — | (kể) | Bạn đặt đĩa xuống. Bé gái, tám tuổi, cầm thìa. Bố cô bé nhìn đĩa, rồi nhìn bạn. | |
| 20 | Mr Aldous* | "That's the nut-free one? She's allergic. Properly. Hospital allergic." | Cái này không hạt đúng không? Con bé dị ứng. Thật sự. Phải vào viện. |
| 21 | Bạn | "It's the one with the lemon slice. Emma said so herself." | Là cái có lát chanh. Emma tự nói như vậy. |
| 22 | Mr Aldous* | "...Thank you. Most places just say 'yes' and hope." | ...Cảm ơn. Hầu hết các quán chỉ nói "có" rồi mong may mắn. |
| 23 | Emma | "(từ bếp) Table four! Did it land?" | (từ bếp) Bàn bốn! Đến nơi chưa? |
| 24 | Bạn | "It landed." | Đến rồi. |
| 25 | Emma | "Good. Now table two's soups are cold. Go." | Tốt. Giờ súp bàn hai nguội rồi. Đi. |

### D. Mẻ cuối

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Tám giờ. Emma ra khỏi bếp, mặt trắng, cầm con dao dài. | |
| 26 | Emma | "The knife. I cut the plain one first. Then the lemon slice one. Same knife." | Con dao. Tôi cắt cái trơn trước. Rồi cái có lát chanh. Cùng một con dao. |
| 27 | Emma | "There's almond on the blade. There was almond on that plate." | Có hạnh nhân trên lưỡi dao. Có hạnh nhân trên cái đĩa đó. |
| 28 | Emma | "She's eating it. Right now. Table four." | Con bé đang ăn nó. Ngay lúc này. Bàn bốn. |

**Câu hỏi nghe 3 (sau dòng 28):** "Emma phát hiện ra điều gì?"
- Con dao cắt cái bánh có hạt cũng đã cắt cái bánh không hạt *(đúng)*
- Cô ấy đã đặt nhầm đĩa cho bàn hai
- Cô ấy đã hết bơ

### Lựa chọn 3: bàn bốn

Câu hỏi: "Emma nhìn bạn. Con bé đã ăn một nửa. 'What do I do?' Bạn nói gì?"

- **A.** Bạn: "Tell the father. Now. Before she finishes." / Nói với người bố. Ngay bây giờ. Trước khi con bé ăn hết. (25) → Emma: "...Yes. You're right. You come with me." / ...Phải. Bạn đúng. Bạn đi với tôi.
- **B.** Bạn: "Take the plate away, say it was a mistake with the order." / Lấy đĩa đi, nói là nhầm order. (0) → Emma: "No. I won't lie to him about her. ...Tell him the truth." / Không. Tôi sẽ không nói dối ông ấy về con bé. ...Nói thật.
- **C.** Bạn: "Is there a pen in her bag? Ask him." / Trong túi con bé có bút tiêm không? Hỏi ông ấy. (25) → Emma: "Yes. Ask him first. Good. Go." / Phải. Hỏi ông ấy trước. Tốt. Đi.

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Hai người đứng cạnh bàn bốn. Emma cúi xuống, giọng không run. | |
| 29 | Emma | "Mr Aldous. I made a mistake in the kitchen. The knife. There may be a trace of almond." | Ông Aldous. Tôi mắc một lỗi trong bếp. Con dao. Có thể có một chút hạnh nhân. |
| 30 | Mr Aldous* | "...How much did she eat?" | ...Con bé ăn bao nhiêu? |
| 31 | Emma | "Half a slice. I'm so— no. I'll say it after. What do you need?" | Nửa lát. Tôi rất— không. Tôi sẽ nói sau. Ông cần gì? |
| 32 | Mr Aldous* | "The pen's in her bag. Watch her. Don't leave her side." | Bút tiêm ở trong túi con bé. Trông chừng con bé. Đừng rời nó. |
| — | (kể) | Mười phút. Mười lăm. Bé gái nói: "I'm fine." Không ai ăn gì cả. Rồi bố cô bé thở ra. | |
| 33 | Mr Aldous* | "Nothing. She's fine. It was a trace. Only a trace." | Không sao. Con bé ổn. Chỉ là một vết nhỏ. Chỉ một vết nhỏ thôi. |
| 34 | Emma | "I'm going to say sorry now." | Giờ tôi sẽ xin lỗi. |
| 35 | Mr Aldous* | "Don't. ...Say it to her, not me. And— thank you for telling me before she was ill." | Đừng. ...Nói với con bé, đừng nói với tôi. Và— cảm ơn vì đã nói trước khi con bé bị ốm. |

### E. Sau giờ ra món

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Tám giờ mười lăm. Emma ngồi lên bao bột sau bếp, hai tay đặt trên đầu gối, im lặng đúng một phút. | |
| 36 | Emma | "I've been cooking since I could reach the counter. I've never once done that." | Tôi nấu ăn từ hồi với tới được mặt bếp. Chưa một lần làm vậy. |
| 37 | Emma | "My grandma had one rule. Wash the knife between the cakes. She had it on a card." | Bà tôi có một quy tắc. Rửa dao giữa hai cái bánh. Bà ghi nó vào một tấm thẻ. |
| 38 | Emma | "I thought I was too busy for the card." | Tôi tưởng mình quá bận để đọc tấm thẻ. |
| 39 | Emma | "That's the last lemon cake gone. And three tables waited forty minutes. That's ninety dollars back." | Cái bánh chanh cuối cùng hết rồi. Và ba bàn đợi bốn mươi phút. Đó là chín mươi đô hoàn lại. |
| 40 | Emma | "Don't say anything kind. I'll cry on the flour." | Đừng nói gì tử tế. Tôi sẽ khóc vào bột. |
| 41 | Bạn | "I won't." | Tôi sẽ không nói. |
| 42 | Emma | "...Thank you for 'I'm not sure, say it again.' I'd forgotten you're allowed to." | ...Cảm ơn vì câu "Tôi không chắc, nói lại đi". Tôi quên mất mình được phép nói thế. |
| 43 | Emma | "(từ bếp, giọng đã khác) Table six, one pie." | (từ bếp, giọng đã khác) Bàn sáu, một bánh nướng. |
| 44 | Bạn | "Table six. One pie." | Bàn sáu. Một bánh nướng. |
| 45 | Emma | "Table one. Is there lemon cake?" | Bàn một. Còn bánh chanh không? |
| 46 | Bạn | "We're out of lemon cake." | Hết bánh chanh rồi. |

Cảnh dừng ở dòng 46, câu cuối của **người chơi**. Không ai đáp.

## 4. Biến thể theo quan hệ

Cùng sự kiện, cùng cảnh, cùng cái giá. **Người chơi là nam (Puck).** Emma "em", người chơi "anh" ở bản người yêu.

| Chỗ | Bạn bè | Người yêu (hẹn hò, đính hôn, cưới) | Người cũ |
|---|---|---|---|
| Dòng 1 | "Joss's sick…" | "Thank god. ...Joss's sick. He rang at five. He sounded like a frog." / May quá. ...Joss ốm. Cậu ấy gọi lúc năm giờ. Giọng như con ếch. | "...Joss's sick. I wouldn't ask if I had anybody else." / ...Joss ốm. Em không nhờ nếu có ai khác. |
| Dòng 40 | "Don't say anything kind." | "Don't say anything kind." (rồi, kể) Bạn ngồi xuống bao bột cạnh cô, không nói, và cô dựa đầu vào vai bạn cho tới khi tiếng tủ lạnh ngừng chạy. | như bạn bè |
| Dòng 42 | "Thank you for…" | như bạn bè | "Thank you for coming tonight." (thay câu 42, ngắn) / Cảm ơn vì đã đến tối nay. |
| Dòng 44–46 | như bảng | như bảng; thêm trước dòng 46, Emma: "Close the door, love. Last service." / Đóng cửa đi anh. Phục vụ cuối rồi. | như bảng |

Kết (dòng 46) **giống nhau** ở mọi biến thể: người chơi nói "hết bánh chanh".

## 5. Dòng thêm cho các nhánh lựa chọn

| Nhánh | Ai | English | Việt |
|---|---|---|---|
| Lựa chọn 1, nhánh B hay C | Mrs Doyle* | (sau câu đáp, cuối cảnh) "Fine. The soup was excellent. I'll say that." / Được rồi. Súp rất ngon. Tôi nói vậy. | |
| Lựa chọn 2, nhánh B | Emma | (sau câu đáp, trước dòng 19) "Safe one: lemon slice. Say it with me: the lemon slice." / Cái an toàn: lát chanh. Nói cùng tôi: lát chanh. | |
| Lựa chọn 3, nhánh B | Mr Aldous* | (nghe "nói thật", trước dòng 30) "...A mistake with the order? ...No. Tell me what really happened." / ...Nhầm order à? ...Không. Nói tôi nghe chuyện thật. | |

Không có nhánh làm bé gái ốm: bé không sao ở mọi nhánh; lựa chọn chỉ đổi **lời** của Emma, không đổi chuyện.

## 6. Cái gì còn lại trong thế giới

1. **Một tấm thẻ.** Trên bức tường sau quầy có thêm một **tấm thẻ viết tay** đóng đinh: "Wash the knife between the cakes." (chữ của bà ngoại). Nhìn thấy được.
2. **Biển nhỏ ở cửa:** "Allergies? Ask. We'll say it twice." Nhìn thấy được (một vật nhỏ ở quán).
3. **Chào mới.** Hai câu chào mới của Emma (bảng dưới).
4. **Một lát cho xe buýt.** Thứ Hai tuần sau Emma gửi qua chuyến số chín **một lát bánh chanh cho Tess** ở Westbay (lát thứ mười hai; Tess đã thử mười một lần). Tess (`†`, không tính clip) có một câu chào mới: "Twelfth slice came on the bus. ...Room temperature eggs. I'll get it eventually."
5. **Gossip.** Tom và Ben.

### Các dòng mới của thế giới

| Loại | Ai | English | Việt |
|---|---|---|---|
| Chào mới (tầng 10 vàng) | Emma | "There's a card on the wall now. My grandma's. 'Wash the knife.' I read it every morning." | Giờ có một tấm thẻ trên tường. Của bà tôi. "Rửa dao." Sáng nào tôi cũng đọc. |
| Chào mới | Emma | "Allergies? Ask me. I'll say it twice. It costs nothing." | Dị ứng à? Cứ hỏi tôi. Tôi sẽ nói hai lần. Không tốn gì cả. |
| Gossip, Tom | Tom | "Emma's got a sign on the door now. 'Allergies, we say it twice.' I've started doing that at the market." | Giờ Emma có một cái biển ở cửa. "Dị ứng, chúng tôi nói hai lần." Tôi bắt đầu làm vậy ở chợ. |
| Gossip, Ben | Ben | "I sold Emma a knife block. She wanted four. Four knives, four colours. She said: one per cake." | Tôi bán cho Emma một giá dao. Cô ấy muốn bốn con. Bốn con, bốn màu. Cô ấy bảo: mỗi cái bánh một con. |

## 7. Đếm clip (đếm từ bảng trên, ước tính)

Đếm: script cho bản bạn bè, biến thể đếm tay. Mrs Doyle, Mr Aldous (mới, giọng trình duyệt) và Tess (Westbay) không tính.

- **Emma (Aoede):** 41 (bản bạn bè) + 4 (2 dòng người yêu, 2 người cũ) = **45**.
- **Bạn (Puck):** **15** (người chơi là nam, không cần giọng nữ trùng).
- **Tom, Ben** (gossip): **2**.
- **Tổng: 45 + 15 + 2 = 62 clip** (chỉ bản bạn bè: 58).

## 8. Chỗ tao không chắc

- **Emma có quán trong thị trấn** (canon nói rõ chỉ "my grandma had a tiny café, just like this one"; mày xác nhận `cafe` ở thị trấn là quán của Emma). Nếu quán của Emma chỉ là nơi Emma làm việc, đổi "tôi" thành "chúng tôi".
- **Hạnh nhân trong lớp phủ, hai cái bánh chanh khác nhau:** bịa. Công thức canon (sách của bà + một thìa dầu ô-liu trên thẻ Gianna) không có hạnh nhân.
- **Bé gái dị ứng nặng:** hơi nặng so với tập khác; nhưng đó là "khoảnh khắc không phải chuyện đùa". Bé không sao ở mọi nhánh.
- **Joss, phụ bếp mười bảy tuổi:** bịa (Tess từng làm ở quán, nhưng canon không có Joss). Chỉ xuất hiện qua một câu.
- **Con dao cắt bánh có hạt trước:** lỗi của Emma, không phải của người chơi. Nếu mày muốn lỗi là của người chơi (đặt sai đĩa), nhánh B ở lựa chọn 2 có thể đổi: nhưng tao không muốn người chơi gây dị ứng.
- **Tấm thẻ "wash the knife":** bịa; hợp với chuyện thẻ công thức của bà (canon).
- **Kết bằng câu của người chơi:** khác các tập khác (Max, Sarah, Kim đều kết bằng người ấy). Mày xem có ổn không.
- **Tess nhận lát thứ mười hai:** bịa nhưng khớp canon (mười một lần thử, chưa có công thức).
