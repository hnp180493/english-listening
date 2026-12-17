# Rico: tuyến tình yêu viết lại, bản đầy đủ (chờ owner duyệt, 2026-12-17)

Chưa viết code, chưa tạo clip, không đụng key. Đây là bản nháp lời thoại và cách rẽ của Rico (`data/city/romance/rico.ts`, `courtedBy: 'female'`), cùng khuôn với `docs/drafts/max-drama-draft.md`. Tổng quan bốn người nằm ở [men-routes-overview.md](men-routes-overview.md).

**Cách đọc.**
- Bảng `| # | Ai | English | Việt |`. Dòng kể là "(kể)", không phát thành tiếng.
- `♻` ở cột `#`: dòng giữ **nguyên văn tiếng Anh** từ tuyến hiện tại (clip của nó vẫn dùng được, không tạo lại). Không có `♻` là dòng mới (cần clip).
- `🔒` ở cột `#`: **câu chìa khóa** (`hear`). Chữ và nghĩa của nó bị giấu cho tới khi người chơi chọn (docs/romance-branching.md §2).
- Mỗi lựa chọn có bảng riêng: `✔` là người nghe ra, `✘` là cái bẫy hợp với câu nghe nhầm (ấm áp y như câu đúng, chỉ sai ở chỗ nghe nhầm), `○` là lựa chọn không dính tới việc nghe.
- Bạn là **phụ nữ**. Xưng hô: trước khi Rico nhận lời (cảnh tỏ tình, tới câu "Yes. Yes, yes.") là "tôi / bạn"; từ đó trở đi anh gọi bạn là "em", bạn gọi anh là "anh". "Partner" luôn là "cộng sự".
- Giọng (voice map, `core/town/cityVoices.ts`): Rico Sadachbia; bạn Callirrhoe; Tess Pulcherrima; bà Okafor Vindemiatrix; Mei và Gianna Despina; Gus Alnilam; Theo Iapetus; Nell Achernar. **Dina là nhân vật mới: giọng trình duyệt, không có clip.** Sam và dì Rosa không bao giờ nói (như canon): Sam được kể, tin nhắn ba chữ của Sam do Rico đọc to.

## 0. Truyện trong tám dòng

1. Rico nói không ngừng, và **mọi thứ anh nói đều nói hai lần, trừ điều quan trọng**: điều đó anh chỉ nói một lần. Cả tuyến dạy người chơi nghe ra dòng duy nhất không bị lặp.
2. Anh luôn đợi cho tới khi **đèn nhà hành khách sáng** mới chạy. Bà Okafor (người nói chuyện một lần duy nhất) kể lý do: bốn mùa đông trước, một bé gái mười tuổi, chuyến tàu muộn, anh đợi trên sân ga tới mười giờ mười phút sáng một giờ.
3. Anh nghe sai số: **fifteen thành fifty** (canon: "Rico heard 'fifty' again"). Tess giữ sổ và đã thấy: bốn mươi mốt cuốc đi nhầm nhà trước, mười bốn cuốc miễn phí. Anh không bao giờ nói "Say again" vì nói nhiều thì chẳng cần hỏi lại.
4. Cái giá của việc yêu anh: tiền thuê nhà sáu trăm bốn mươi vào mồng một, hai cuốc rơi vào tay Bayline vì anh đứng đợi đèn bà Mei, và một đêm **bạn phải lấy chìa khóa xe** của anh.
5. Bước ngoặt có thể kết thúc tất cả (D9): bốn giờ sáng, anh thức ba mươi tiếng, xe lăn vào biển BAY THREE. Bạn lấy chìa khóa, hoặc không.
6. Kết đẹp: anh hỏi cưới **một lần**, chịu im lặng chín hồi chuông, và lần đầu tiên trong đời nói "Say again?" để nghe "Yes" hai lần.
7. Kết xấu: anh chở bạn về, và đèn nhà bạn sáng lên, và **chiếc xe không còn ở đó**. Lần đầu tiên anh không đợi.
8. Nếu bạn hẹn nhiều người: anh bật đồng hồ tính tiền cho bạn một lần, ghi biên lai "Ride: paid", và nói điều quan trọng đúng một lần.

## 1. Cờ, cổng mở

| Cờ | Đặt ở | Dùng ở |
|---|---|---|
| `rico-light-ok` | D1 chọn a | lời chào buổi sáng ("Light's on?") |
| `rico-waited` | D2 chọn a | D5, D10, vows |
| `rico-told-okafor` | D5 chọn c | D6 (anh biết bà kể) |
| `rico-book-seen` | D7 (mọi chọn) | D8 (Rico nhắc "the book") |
| `rico-offered-help` | D7 chọn a | D10 |
| `rico-corrected` | D8 chọn a | D9 (Tess nhắc), D10 |
| `rico-routed` | D8 chọn c | D9 (anh hỏi vì sao xe ba) |
| `rico-fifty` | D8 chọn b | D9 (anh đã biết mình sai) |
| `rico-keys` | D9 chọn a (hoặc a2) | D10 mở "Say again"; vows |
| `rico-drove-on` | D9 chọn c rồi c1 | D10 lạnh hơn |
| `rico-listened` | D11 chọn c | proposal-good |

Cổng: tuyến giả định **văn phòng điều xe đã có** (như tuyến hiện tại: cầu hôn ở nhà gác cạnh chòi Gus, "tất cả ba chiếc xe" ở D3): sau việc làm Act I "gatehouse hearing" (docs/city.md §16). Kết đẹp: `routeBond` ≥ 0,7; "chưa": < 0,4; chia tay khi bond thấp VÀ chọn `rico-drove-on` + c2 ở D9 (đường quay lại có: `again`, `mends`).

---

## 2. Tỏ tình: "Bó hoa ở bến taxi" (giữ nguyên, 0 clip mới)

Bến taxi trước nhà ga, cuối ca. Rico đang lau kính xe, bạn đứng đó với một bó hoa.

| # | Ai | English | Việt |
|---|---|---|---|
| C-01 ♻ | Rico | "Partner! You're early. Or I'm late. Probably both. Get in, get in." | Cộng sự! Bạn tới sớm. Hay tôi trễ. Chắc cả hai. Lên xe, lên xe đi. |
| C-02 ♻ | Bạn | "Rico, wait. I'm not here for a ride tonight." | Rico, khoan. Tối nay tôi không tới để đi xe. |
| C-03 ♻ | Rico | "Not a ride? Then flowers? For the taxi? She'll love them, she never gets any." | Không đi xe à? Vậy hoa à? Tặng chiếc taxi à? Nó sẽ thích lắm, có ai tặng hoa nó bao giờ đâu. |
| C-04 ♻ | Bạn | "They're for you. I like you, Rico. More than a partner." | Hoa tặng bạn. Tôi thích bạn, Rico. Hơn cả cộng sự. |
| — ♻ | (kể) | Lần đầu tiên từ khi bạn quen anh ấy, Rico im lặng. | |
| C-05 ♻ | Rico | "Me? Say that again. No, don't. I heard it. I heard it the first time." | Tôi á? Nói lại đi. Thôi, khỏi. Tôi nghe rồi. Nghe ngay từ lần đầu. |
| C-06 ♻ | Rico | "Yes. Yes, yes. I'm saying it twice because that's what I do." | Đồng ý. Đồng ý, đồng ý. Anh nói hai lần vì anh vốn thế mà. |
| C-07 ♻ | Bạn | "I know. That's one of the things I like." | Em biết. Đó là một trong những điều em thích. |
| C-08 ♻ | Rico | "Rico and partner. Now it means two things. Mrs Okafor will love this." | Rico và cộng sự. Giờ thì có hai nghĩa rồi. Bà Okafor sẽ khoái lắm cho xem. |

Gieo cho cả tuyến: C-05 ("I heard it the first time") và C-06 ("I'm saying it twice"). Cái anh nói **một lần** sẽ luôn có nghĩa.

---

## 3. Hẹn hò lần 1: sáu giờ sáng, xe cà phê của Tess, rồi trước cửa nhà bạn

Sáu giờ sáng, Rico vừa hết ca đêm. Xe cà phê của Tess vừa mở. Sau đó anh nhất định chở bạn về.

| # | Ai | English | Việt |
|---|---|---|---|
| D1-01 ♻ | Rico | "Twelve hours, two hundred miles, and the best part is right now." | Mười hai tiếng, hai trăm dặm, mà lúc hay nhất là bây giờ. |
| D1-02 ♻ | Bạn | "You must be so tired. We could do this another day." | Chắc anh mệt lắm. Hôm khác mình đi cũng được. |
| D1-03 ♻ | Rico | "Tired? I'm never tired at six. I'm tired at four. Six is coffee." | Mệt á? Sáu giờ anh chẳng bao giờ mệt. Bốn giờ mới mệt. Sáu giờ là giờ cà phê. |
| — ♻ | (kể) | Tess đặt hai ly lên quầy, nhìn hai người một cái, rồi quay đi pha tiếp, không nói gì. | |
| D1-04 ♻ | Rico | "She knows. She always knows. She just doesn't say anything." | Cô ấy biết rồi. Lúc nào cô ấy cũng biết. Có điều cô ấy không nói ra. |
| D1-05 ♻ | Rico | "Look, the sun's coming up over Station Road. Every morning, and I never stop to watch." | Nhìn kìa, mặt trời đang lên trên đường Nhà Ga. Sáng nào cũng thế, mà anh chẳng bao giờ dừng lại ngắm. |

**Lựa chọn 1** (giữ nguyên, sau D1-05; ♻ mọi dòng): "Rico ngắm mặt trời mọc, ly cà phê trong tay. Bạn nói gì?"

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ♻ | "Then stop today. I'll watch it with you." | Thì hôm nay dừng lại đi. Em ngắm cùng anh. | 20 | ♻ "Okay. Two minutes. No, five. Five minutes, no talking." / Được. Hai phút. À không, năm. Năm phút, không nói gì. |
| b ♻ | "Tell me about your night. Every fare." | Kể em nghe về đêm qua đi. Từng cuốc một. | 15 | ♻ "Every fare? Partner, you don't know what you've started." / Từng cuốc á? Cộng sự ơi, em không biết mình vừa mở ra cái gì đâu. |
| c ♻ | "Can we go? I've got a busy day." | Đi được chưa anh? Hôm nay em bận lắm. | 0 | ♻ "Sure. Sure. Of course. Busy day. I'll drive you." / Ừ. Ừ. Tất nhiên. Ngày bận. Anh chở em đi. |

| # | Ai | English | Việt |
|---|---|---|---|
| D1-06 ♻ | Rico | "Same time tomorrow? I'm buying. Tess says I owe her for life anyway." | Mai giờ này nhé? Anh mời. Đằng nào Tess cũng bảo anh nợ cô ấy cả đời. |
| — | (kể) | Rico không chịu để bạn đi bộ. Chiếc taxi thơm mùi cà phê và mùi thông. Trước cửa nhà bạn, anh tắt cửa kính nhưng không tắt máy. | |
| D1-07 | Rico | "Go on, in you go. I'm waiting till your light's on." | Đi đi, vào nhà đi. Anh đợi tới khi đèn nhà em sáng. |
| D1-08 | Bạn | "Rico, it's six in the morning. It's already light." | Rico, sáu giờ sáng rồi. Trời sáng rồi mà. |
| D1-09 | Rico | "Not that light. Yours. The one in the hall. Yours." | Không phải cái đèn đó. Đèn của em. Cái ở hành lang. Của em. |
| D1-10 | Bạn | "Do you do this for everybody?" | Anh làm thế với ai cũng vậy hả? |
| D1-11 | Rico | "Everybody. Mrs Okafor's cat. A goose. Everybody." | Ai cũng vậy. Con mèo của bà Okafor. Một con ngỗng. Ai cũng vậy. |
| — | (kể) | Bạn vào nhà, bật đèn hành lang. Qua cửa sổ bạn thấy chiếc taxi còn đứng thêm một lúc, rồi mới lăn bánh. Một phút sau điện thoại bạn reo. | |
| D1-12 🔒 | Rico | "Light's on. Good. Ring me after half eight. Before that I'm dead. Dead." | Đèn sáng rồi. Tốt. Sau tám rưỡi hãy gọi anh. Trước đó anh chết rồi. Chết hẳn. |

**Lựa chọn 2** (câu chìa khóa: D1-12 "half eight"; chữ và nghĩa giấu tới khi chọn; Rico nói chậm, nối âm, `careful` sau khi chọn sai là "Half eight. Not half nine. Half eight."):

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ✔ | "Half eight, then. Sleep well." | Vậy tám rưỡi. Anh ngủ ngon. | 15, đặt `rico-light-ok` | "Half eight. Copy. Over." / Tám rưỡi. Rõ. Hết. |
| b ✘ | "Half nine? Okay, sleep in." | Chín rưỡi à? Được, anh cứ ngủ nướng. | −5 | "Half eight, partner. Eight. I'll be up. I'm always up. Half eight." / Tám rưỡi, cộng sự. Tám. Anh sẽ dậy. Anh lúc nào cũng dậy. Tám rưỡi. (*careful*: "Half eight. Not half nine. Half eight.") |
| c ○ | "Go to sleep, Rico. Goodnight." | Ngủ đi, Rico. Chúc ngủ ngon. | 5 | "Goodnight? Nobody says that to me. ...Right. Yes. That. Thanks." / Chúc ngủ ngon á? Chẳng ai nói với anh câu đó. ...Ừ. Cảm ơn em. |

*Thế giới sau D1:* mỗi tối hẹn hò, Rico đợi đèn nhà bạn sáng rồi mới đi (câu chào buổi sáng "Light's on?" mở khi có `rico-light-ok`). Đây là gieo cho D5 và D6.

---

## 4. Hẹn hò lần 2: radio tắt, quanh cảng và bậc thang phà

Gần nửa đêm, Rico tắt bộ đàm, chở bạn một vòng quanh cảng. Sau đó anh dừng ở một chỗ nhìn ra bến phà.

| # | Ai | English | Việt |
|---|---|---|---|
| D2-01 ♻ | Rico | "Radio's off. First time in a month. Don't tell Gus." | Tắt bộ đàm rồi. Lần đầu tiên trong một tháng. Đừng mách Gus nhé. |
| D2-02 ♻ | Rico | "That's Quay Street. Warehouses on the left, the ferry on the right." | Đây là phố Quay. Bên trái là dãy nhà kho, bên phải là bến phà. |
| D2-03 ♻ | Bạn | "You know every street, don't you?" | Anh thuộc từng con phố, phải không? |
| D2-04 ♻ | Rico | "Every street, every corner, every pothole. That one's called Big Dave." | Từng con phố, từng góc, từng ổ gà. Cái ổ đó tên là Dave Bự. |
| — ♻ | (kể) | Xe chạy chậm dọc bến cảng. Rico tấp vào một chỗ nhìn ra vịnh rồi tắt máy. | |
| D2-05 ♻ | Rico | "This is where I come when the night's too long. Nobody knows. Now you do." | Đây là chỗ anh tới khi đêm dài quá. Không ai biết. Giờ thì em biết. |
| D2-06 ♻ | Bạn | "It's beautiful. Thank you for showing me." | Đẹp quá. Cảm ơn anh đã chỉ cho em. |
| D2-07 ♻ | Rico | "Five minutes of quiet. Then I'll tell you about the lighthouse. It's a long story." | Năm phút yên lặng. Rồi anh kể em nghe chuyện ngọn hải đăng. Chuyện dài lắm. |
| — | (kể) | Mười giờ bốn mươi. Chuyến phà cuối rời bến, đèn trượt ra vịnh. Rico nhìn đồng hồ, và trong năm phút trọn vẹn anh không nói một lời. Rồi anh nổ máy. | |
| D2-08 | Bạn | "That was a long five minutes. For you." | Năm phút đó dài lắm. Với anh. |
| D2-09 | Rico | "Every night. Ten forty. I park here and I count the ferry out. That's all." | Đêm nào cũng vậy. Mười giờ bốn mươi. Anh đỗ ở đây và đếm chuyến phà ra khơi. Thế thôi. |
| — | (kể) | Rico không nói lại lần hai. | |

**Lựa chọn** (sau D2-09):

| Chọn | Bạn làm / nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | *(Im lặng. Đặt tay lên bảng điều khiển, cạnh tay anh.)* | (hành động) | 20, `rico-waited` | (kể) Anh nhìn mặt nước thêm một lúc. "…Thank you." / ...Cảm ơn em. (Một lần. Không lặp lại.) |
| b ○ | "You don't have to tell me." | Anh không cần kể em nghe đâu. | 15 | "I know. I will. Not tonight. Soon. Soon." / Anh biết. Anh sẽ kể. Không phải tối nay. Sớm thôi. Sớm thôi. |
| c ○ | "It's freezing, Rico. Can we go?" | Lạnh quá, Rico. Mình đi được chưa? | 0 | "Heater. Heater's on. Home? Home." / Máy sưởi. Bật rồi. Về nhé? Về. |

*Thế giới sau D2:* bậc thang phà ở đường Quay thành chỗ riêng của hai người; mười giờ bốn mươi mỗi tối, Rico nhắn "…" (một dấu ba chấm) nếu anh đang ở đó. Không có số liệu.

---

## 5. Hẹn hò lần 3: vòng đu quay của Fay

Buổi tối ở cảng, vòng đu quay sáng đèn. Fay bán vé mà không ngẩng lên nhìn.

| # | Ai | English | Việt |
|---|---|---|---|
| D3-01 ♻ | Rico | "Two for the wheel, Fay. No, you don't have to look up. Just the tickets." | Hai vé đu quay, Fay. Không, chị không cần ngẩng lên. Cứ đưa vé thôi. |
| — ♻ | (kể) | Hai người vào cabin. Vòng quay chầm chậm đưa cả hai lên cao. | |
| D3-02 ♻ | Rico | "From up here you can see the whole firm. All three cars. Look, that's Theo." | Từ trên này nhìn thấy cả hãng. Cả ba xe. Nhìn kìa, Theo đó. |
| D3-03 ♻ | Bạn | "Rico. Do you ever stop working?" | Rico. Có bao giờ anh thôi nghĩ chuyện làm không? |
| D3-04 ♻ | Rico | "Sorry. Yes. Stopping. Look at the bay instead. Look at the bay." | Xin lỗi. Có. Đang thôi đây. Nhìn vịnh đi em. Nhìn vịnh đi. |
| D3-05 ♻ | Rico | "Auntie Rosa brought me up here once. I talked the whole way round." | Có lần dì Rosa dẫn anh lên đây. Anh nói suốt cả vòng. |

**Lựa chọn** (giữ nguyên ♻, sau D3-05): "Cabin lên tới đỉnh. Rico im lặng nhìn bạn. Bạn nói gì?"

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ♻ | "I'm glad you talk. Don't ever stop." | Em mừng là anh nói nhiều. Đừng bao giờ thôi nhé. | 20 | ♻ "Somebody told me that once. Now I've heard it twice." / Từng có người bảo anh thế. Giờ anh được nghe hai lần rồi. |
| b ♻ | "Can we go round again?" | Mình đi thêm vòng nữa được không anh? | 15 | ♻ "Fay! One more! She can't hear me. She never looks up." / Fay ơi! Thêm vòng nữa! Chị ấy không nghe đâu. Chẳng bao giờ ngẩng lên. |
| c ♻ | "It's not that high, really." | Thật ra cũng đâu có cao lắm. | 0 | ♻ "Don't let Fay hear you. She hates this thing." / Đừng để Fay nghe thấy. Chị ấy sợ cái này lắm. |

| # | Ai | English | Việt |
|---|---|---|---|
| D3-06 ♻ | Rico | "Last ride's at quarter to ten. We've got two more goes. Let's not waste them." | Chuyến cuối lúc mười giờ kém mười lăm. Mình còn hai lượt. Đừng phí nhé. |
| — | (kể) | Cabin dừng đúng trên đỉnh, đung đưa. Điện thoại Rico rung. | |
| D3-07 | Rico | "Sam. Three words. Is. She. Nice. He never asks about anybody. Never." | Sam. Ba chữ. Cô. Ấy. Tốt. Không. Nó chẳng bao giờ hỏi thăm ai. Chẳng bao giờ. |
| D3-08 | Bạn | "What will you tell him?" | Anh sẽ nói gì với nó? |
| D3-09 | Rico | "Very. Nice. Better. Than. Me. Five words. Showing off. I can't count when I'm happy." | Rất. Tốt. Hơn. Cả. Anh. Năm chữ. Khoe thôi. Lúc vui anh đếm không nổi. |
| D3-10 | Bạn | "You can't count at all." | Anh đếm chẳng nổi bao giờ. |
| D3-11 | Rico | "True. Ask Tess. Fifteen, fifty, same thing to me." | Đúng rồi. Hỏi Tess ấy. Fifteen với fifty, với anh như nhau. |
| D3-12 | Bạn | "That's going to be a problem one day." | Một ngày nào đó chuyện đó sẽ thành rắc rối. |
| D3-13 | Rico | "Not tonight. Look at the bay. Look. Look." | Không phải tối nay. Nhìn vịnh đi. Nhìn. Nhìn. |
| — | (kể) | Vòng quay đưa hai người xuống. Phía dưới, Fay vẫn không ngẩng lên. | |

*Thế giới sau D3:* câu "Fifteen, fifty, same thing to me" được nói to, vui, một lần. Từ giờ Tess biết bạn biết. Bản đồ trong văn phòng có ba cái ghim vàng (xe cà phê, bến cảng, đu quay), như lời cầu hôn cũ vẫn nói.

---

## 6. Hẹn hò lần 4: chủ nhật gọi dì Rosa

Chủ nhật. Nhà gác cũ cạnh chòi Gus, hai cái điện thoại, tấm bản đồ. Rico bấm số dì Rosa, mở loa. Chỉ nghe được phía Rico: dì Rosa không bao giờ nói thành tiếng.

| # | Ai | English | Việt |
|---|---|---|---|
| D4-01 | Rico | "Auntie Rosa? It's Rico. Rico! I've got someone with me. No, not a fare." | Dì Rosa hả? Rico đây. Rico! Con có người ở đây. Không, không phải khách. |
| D4-02 | Rico | "A person. A nice person. A very nice — Auntie, let me — Auntie, wait —" | Một người. Một người dễ thương. Rất dễ — dì ơi, để con — dì ơi, khoan — |
| D4-03 | Bạn | "Let her talk, Rico." | Để dì nói đi, Rico. |
| D4-04 | Rico | "I am letting her! She's talking. She's saying let YOU talk. She's never said that." | Anh đang để dì nói mà! Dì đang nói. Dì bảo để EM nói. Dì chưa bao giờ nói thế. |
| — | (kể) | Rico đặt điện thoại xuống bàn. Lần đầu tiên anh khoanh tay lại như sợ chúng bay đi. | |
| D4-05 | Bạn | (nói vào điện thoại) "Hello, Auntie Rosa." | (nói vào điện thoại) Chào dì Rosa. |

**Lựa chọn 1** (lời chào):

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | "Rico talks about you every Sunday." | Rico nói về dì mỗi Chủ nhật. | 20 | "She says she knows. He talks about everything every Sunday, she says. She said more. Don't tell me. I missed it." / Dì bảo dì biết. Dì bảo Chủ nhật nào anh cũng nói về mọi thứ. Dì còn nói thêm. Đừng nói với anh. Anh bỏ lỡ rồi. |
| b ○ | "I've heard so much about you." | Em nghe nói về dì nhiều lắm. | 15 | "She laughs. That's what everybody says, she says. I don't know why she laughs." / Dì cười. Dì bảo ai cũng nói thế. Anh không hiểu sao dì cười. |
| c ○ | "Can I talk to Sam instead?" | Cho em nói với Sam được không? | 0 | "Sam? Sam hates the phone. She says he's in the garden. With Chip. In the garden with the dog." / Sam á? Nó ghét điện thoại. Dì bảo nó ở ngoài vườn. Với Chip. Ngoài vườn với con chó. |

| # | Ai | English | Việt |
|---|---|---|---|
| D4-06 | Rico | "I miss half of what she says. I'm busy getting ready to answer." | Anh bỏ lỡ nửa những gì dì nói. Anh bận chuẩn bị trả lời rồi. |
| D4-07 | Rico | "Auntie, say it again. Slowly. For her." | Dì ơi, nói lại. Chậm thôi. Cho em ấy nghe. |
| D4-08 🔒 | Rico | "Come down on the thirteenth. Dinner at hers. The thirteenth, she says." | Xuống vào ngày mười ba. Ăn tối ở nhà dì. Ngày mười ba, dì bảo vậy. |

**Lựa chọn 2** (câu chìa khóa D4-08: "thirteenth"; chữ giấu tới khi chọn):

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ✔ | "The thirteenth. I'll keep it free." | Ngày mười ba. Em sẽ để trống. | 15 | "Thirteenth! Yes! Write it on the map. Gold." / Mười ba! Đúng rồi! Ghi lên bản đồ. Màu vàng. |
| b ✘ | "The thirtieth? That's ages away." | Ngày ba mươi á? Còn lâu quá. | −5 | "Thirteen, partner. Thir-TEEN. Not thir-ty. Say it with me." / Mười ba, cộng sự. Mười ba. Không phải ba mươi. Nói theo anh. (*careful*: "The thirteenth. Thirteen.") |
| c ○ | "Will Sam be there?" | Sam có ở đó không? | 5 | "Sam lives there. Sam's always there. That's the point of Sam." / Sam sống ở đó. Sam lúc nào cũng ở đó. Đó là cái hay của Sam. |

| # | Ai | English | Việt |
|---|---|---|---|
| D4-09 | Rico | "Bye, Auntie! Bye. Bye. Love you. Bye." | Chào dì! Chào. Chào. Con thương dì. Chào. |
| — | (kể) | Điện thoại rung ngay sau đó. Rico đọc to, như mọi khi. | |
| D4-10 | Rico | "Sam. Three words. Bring. Her. Down. He never writes that. Not for anybody." | Sam. Ba chữ. Dẫn. Em. Xuống. Nó chưa bao giờ viết thế. Với ai cũng không. |

*Thế giới sau D4:* ngày mười ba (theo lịch game) có ghim vàng trên bản đồ; dì Rosa "hỏi thăm" bạn từ giờ (daily-4 mở với câu "She asks after you now" luôn đúng).

---

## 7. Hẹn hò lần 5: ô bán vé bà Okafor

Nhà ga Trung tâm. Loa vừa gọi "tài xế ở chỗ số ba". Bà Okafor tự nói chuyện với bạn, không có Rico.

| # | Ai | English | Việt |
|---|---|---|---|
| D5-01 ♻ | Rico | "That's Mrs Okafor. Bay three. That's me. It's always me." | Bà Okafor đấy. Chỗ số ba. Là anh. Lúc nào cũng là anh. |
| D5-02 ♻ | Bạn | "Then move the car, Rico." | Thì dời xe đi anh. |
| D5-03 ♻ | Rico | "Moving, moving. She says I park like a pirate. Pirates don't even park." | Dời đây, dời đây. Bà bảo anh đỗ xe như cướp biển. Cướp biển có đỗ xe bao giờ đâu. |
| — | (kể) | Rico dời xe sang chỗ số bốn, ra hiệu "tí nữa anh quay lại". Bà Okafor gõ nhẹ vào kính ô bán vé và nhìn bạn. | |
| D5-04 | Bà Okafor | "Come here, dear. Not him. You." | Lại đây, cháu. Không phải cậu ấy. Cháu. |
| D5-05 | Bà Okafor | "I will say this once. He has never been late. Not one minute. I have timed him." | Bà chỉ nói một lần. Cậu ấy chưa bao giờ trễ. Không một phút. Bà bấm giờ rồi. |
| D5-06 | Bạn | "Then why do you shout at him about bay three?" | Vậy sao bà lại la anh ấy chuyện chỗ số ba? |
| D5-07 | Bà Okafor | "I don't shout. I ask the loudspeaker. Twice a day." | Bà đâu có la. Bà nhờ cái loa. Hai lần một ngày. |
| D5-08 | Bà Okafor | "He parks in bay three because it is in front of my window. He waves. Then he moves." | Cậu ấy đỗ ở chỗ số ba vì nó ở ngay trước cửa sổ bà. Cậu ấy vẫy tay. Rồi mới dời xe. |
| D5-09 | Bà Okafor | "If I stopped asking, he would think I had gone." | Nếu bà thôi nhờ cái loa, cậu ấy sẽ tưởng bà đi mất rồi. |
| D5-10 | Bà Okafor | "Four winters ago. The late train from the city. A girl, ten years old, on her own." | Bốn mùa đông trước. Chuyến tàu muộn từ thành phố. Một bé gái mười tuổi, đi một mình. |
| D5-11 | Bà Okafor | "Her mother was an hour late. I locked up at midnight. I told him, go home." | Mẹ bé trễ một tiếng. Bà khóa cửa lúc nửa đêm. Bà bảo cậu ấy, về đi. |
| D5-12 🔒 | Bà Okafor | "He waited on my platform until ten past one. I wrote it in the log." | Cậu ấy đợi trên sân ga của bà tới một giờ mười phút sáng. Bà ghi vào sổ. |

**Lựa chọn** (câu chìa khóa D5-12: "ten past one"; chữ giấu tới khi chọn):

| Chọn | Bạn nói | Việt | Điểm | Bà Okafor đáp |
|---|---|---|---|---|
| a ✔ | "Ten past one in the morning? He waited that long?" | Một giờ mười phút sáng? Anh ấy đợi lâu vậy sao? | 20 | "Yes. He doesn't say it. So I do. Once. Now go and tell him his car is in bay four." / Phải. Cậu ấy không nói. Nên bà nói. Một lần. Giờ ra bảo cậu ấy xe đang ở chỗ số bốn. |
| b ✘ | "Ten past eleven? That isn't so late." | Mười một giờ mười à? Cũng đâu có muộn lắm. | −5 | "Ten past ONE. Not eleven. One. In the morning." / Một giờ. Không phải mười một. Một giờ. Sáng. (*careful*) Rồi vẫn là câu "Yes. He doesn't say it. So I do. Once." |
| c ○ | "Why are you telling me this?" | Sao bà lại kể cho cháu nghe? | 10, `rico-told-okafor` chưa đặt | "Because you are the first he has brought to my window." / Vì cháu là người đầu tiên cậu ấy dẫn tới cửa sổ của bà. |

| # | Ai | English | Việt |
|---|---|---|---|
| D5-13 | Rico | "Well? What did she say about me? Did she say bay three?" | Sao? Bà nói gì về anh? Bà có nhắc chỗ số ba không? |
| D5-14 | Bạn | "That you've never been late." | Rằng anh chưa bao giờ trễ. |
| D5-15 | Rico | "Never? Never! Twice never! ...Did she say anything else?" | Chưa bao giờ á? Chưa bao giờ! Hai lần chưa bao giờ! ...Bà có nói gì nữa không? |
| D5-16 | Bạn | "Just bay three." | Chỉ chuyện chỗ số ba thôi. |
| — | (kể) | Phía sau tấm kính, bà Okafor không ngẩng lên. Ngón tay bà gõ nhẹ một cái lên sổ. | |

*Thế giới sau D5:* bà Okafor chào bạn bằng tên, và "bay three" trên loa nghe khác đi (nó chỉ còn là một lời hỏi thăm). Rico không biết bà đã kể (trừ khi chọn c).

---

## 8. Hẹn hò lần 6: đèn nhà bà Mei

Gần chín giờ rưỡi tối, chợ đêm vừa dọn. Rico chở bà Mei về, như thứ Bảy nào cũng thế. Bà không chịu đi taxi nào khác.

| # | Ai | English | Việt |
|---|---|---|---|
| D6-01 | Mei | "Rico! My cart's full, my feet are done, and nobody paid for the last six." | Rico! Xe đẩy đầy, chân bà rã rời, mà sáu cái cuối không ai trả tiền. |
| D6-02 | Rico | "Six, Mei? You said four. Four, six, same thing. In you get. Cart in the boot." | Sáu á bà Mei? Bà nói bốn. Bốn, sáu, như nhau. Lên xe đi. Xe đẩy bỏ cốp. |
| D6-03 | Mei | "You're his partner, dear? In the firm? Or the other?" | Cháu là cộng sự của nó hả? Trong hãng? Hay cái kia? |
| D6-04 | Bạn | "Both, I think." | Cả hai, cháu nghĩ vậy. |
| D6-05 | Mei | "Good. Somebody should be both. If it's urgent, it's lying, dear. Remember that." | Tốt. Phải có người làm cả hai. Cái gì gấp thì cái đó nói dối, cháu ạ. Nhớ lấy. |
| — | (kể) | Đường East. Cửa tiệm giặt là, cửa sổ trên lầu tối đen. Bà Mei xuống xe, đóng cửa đánh sầm, đi vào. | |
| D6-06 | Rico | "Now we wait. Her light. Her light'll be on in a minute." | Giờ mình đợi. Đèn của bà. Một phút nữa đèn bà sáng. |
| — | (kể) | Bộ đàm rè rè. Giọng Tess, khô khốc. | |
| D6-07 | Tess | "Car one, it's Tess. Two calls on phone two. I'm taking Quay Street. You've got East Road." | Xe một, Tess đây. Hai cuộc gọi ở máy hai. Tôi nhận phố Quay. Anh nhận đường East. |
| D6-08 | Tess | "You're outside Mei's. Waiting for the light. Again." | Anh đang ở trước nhà bà Mei. Đợi đèn. Lại thế nữa rồi. |
| D6-09 | Rico | "It's not 'again'. It's a policy." | Không phải "lại". Đó là một chính sách. |
| D6-10 | Tess | "A policy that costs nine fifty a fare. I'm writing it down." | Một chính sách tốn chín đô rưỡi mỗi cuốc. Tôi ghi lại đây. |
| — | (kể) | Mười một phút. Cửa sổ vẫn tối. Rồi cửa sổ bật mở: bà Mei trong áo ngủ, tay cầm một cái nồi, gõ vào khung. | |
| D6-11 | Mei | "Rico! My light is off because I am in BED! Go home! Everybody go home!" | Rico! Đèn tôi tắt vì tôi đang ngủ! Về nhà đi! Ai cũng về nhà đi! |
| D6-12 | Rico | "Mei, it's the policy —" | Bà Mei ơi, đó là chính sách — |
| D6-13 | Mei | "Your policy is on my last nerve! Good night, dear!" | Cái chính sách của cháu làm bà hết chịu nổi rồi! Chúc ngủ ngon, cháu! |

**Lựa chọn**:

| Chọn | Bạn làm / nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | *(Bật cười, rồi nói:)* "Okay. That's a good policy. A bad one." | (Bật cười, rồi nói:) Chính sách hay đấy. Mà dở. | 15 | "Good and bad. Both. Yes. That's it. Both." / Hay mà dở. Cả hai. Đúng rồi. Cả hai. |
| b ○ | "Tell me why you do it." | Kể em nghe vì sao anh làm thế. | 20 | (nếu `rico-told-okafor`:) "Mrs Okafor told you. Of course she did. Did she say it once?" / "Once." / "Then that's the whole story. I don't say it twice." — (nếu chưa:) "Ask Mrs Okafor. She says things once. I'd only get it wrong." / Bà Okafor kể đi. Bà nói một lần. Anh kể thì lại sai. |
| c ○ | "It costs fares, Rico." | Nó làm mất cuốc đấy, Rico. | 0 | "Nine fifty. I know what it costs. I know. I know." / Chín đô rưỡi. Anh biết nó tốn bao nhiêu. Anh biết. Anh biết. |

*Thế giới sau D6:* hai cuốc đêm đó bị xe Bayline (xe chín) đón mất ("they listen to everything", canon); Tess ghi vào sổ. Bà Mei, từ nay, mở cửa sổ sớm hơn nếu thấy xe Rico.

---

## 9. Hẹn hò lần 7: cuốn sổ xanh của Tess

Đêm, văn phòng ở nhà gác. Tess vừa đóng xe cà phê. Rico chưa tới.

| # | Ai | English | Việt |
|---|---|---|---|
| D7-01 | Tess | "Sit down. Don't touch the map. I need to show you something, and I need Rico not to be here." | Ngồi đi. Đừng đụng vào bản đồ. Tôi cần cho bạn xem một thứ, và tôi cần Rico không có mặt. |
| — | (kể) | Tess mở cuốn sổ xanh ra bàn, như người ta mở một cánh cửa sổ. | |
| D7-02 | Tess | "This spring. Forty-one fares that went to the wrong house first." | Mùa xuân này. Bốn mươi mốt cuốc đi nhầm nhà trước. |
| D7-03 | Tess | "He picks them up, takes them to the wrong number, then takes them to the right one." | Anh ấy đón khách, chở tới nhầm số nhà, rồi mới chở tới đúng số. |
| D7-04 | Tess | "Fifteen, fifty. Thirteen, thirty. He hears the wrong one, says copy, and goes." | Fifteen với fifty. Thirteen với thirty. Anh ấy nghe nhầm, nói "rõ", rồi đi. |
| D7-05 🔒 | Tess | "Forty-one wrong. Fourteen of those were free. The rest paid for the second ride." | Bốn mươi mốt cuốc nhầm. Mười bốn cuốc miễn phí. Còn lại khách trả tiền chặng thứ hai. |

**Lựa chọn 1** (câu chìa khóa D7-05: "forty-one" / "fourteen"):

| Chọn | Bạn nói | Việt | Điểm | Tess đáp |
|---|---|---|---|---|
| a ✔ | "Fourteen free. That's still a lot of money." | Mười bốn cuốc miễn phí. Vẫn là nhiều tiền. | 15 | "Hundred and twenty-six dollars. Rent's on the first. Six forty. We're sixty short." / Một trăm hai mươi sáu đô. Tiền thuê vào mồng một. Sáu trăm bốn mươi. Thiếu sáu mươi. |
| b ✘ | "Forty-one free? That's… Rico!" | Bốn mươi mốt cuốc miễn phí? Thế thì… Rico ơi! | −5 | "Forty-one wrong. Fourteen free. Fourteen. Slow down, I'm the one doing the sums." / Bốn mươi mốt nhầm. Mười bốn miễn phí. Mười bốn. Bình tĩnh, người tính toán là tôi. (*careful*) |
| c ○ | "Does he know?" | Anh ấy có biết không? | 5 | "He knows street names. He doesn't know the numbers. I haven't said. I wanted to say it once, with somebody else there." / Anh ấy biết tên phố. Không biết số nhà. Tôi chưa nói. Tôi muốn nói một lần, khi có người khác ở đó. |

| # | Ai | English | Việt |
|---|---|---|---|
| D7-06 | Tess | "I keep the books, so I'm telling you, partner. It's your firm too." | Tôi giữ sổ sách, nên tôi nói với bạn, cộng sự. Hãng này cũng là của bạn mà. |
| — | (kể) | Cửa bật mở. Rico, đã nói được nửa câu trước khi bước vào. | |
| D7-07 | Rico | "What are we talking about? Numbers? I love numbers. I'm brilliant at numbers." | Đang nói chuyện gì thế? Số à? Anh mê số. Anh giỏi số lắm. |
| D7-08 | Tess | "Say fifteen." | Nói "fifteen" đi. |
| D7-09 | Rico | "Fifteen. Fifteen. What is this, a test?" | Fifteen. Fifteen. Cái gì đây, kiểm tra à? |
| D7-10 | Tess | "Now say fifty." | Giờ nói "fifty". |
| D7-11 | Rico | "Fifty. Fif… Fifteen. Fifty. They sound the same! They're the same!" | Fifty. Fif… Fifteen. Fifty. Nghe y chang! Giống nhau mà! |
| — | (kể) | Căn phòng im lặng. Tess không nói gì. Rico lần đầu tiên nhìn cuốn sổ xanh. | |

**Lựa chọn 2**:

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | "We'll say the numbers back. Every time. I'll do it with you." | Mình đọc lại số. Lần nào cũng thế. Em làm cùng anh. | 20, `rico-offered-help` | "Back. Say it back." (kể) Anh nhắc lại như học một bài thuộc lòng. "Like Odile on the ferry. Fife, niner. …All right. All right." / Đọc lại. Đọc lại số. Như Odile ngoài phà. Fife, niner. ...Được rồi. Được rồi. |
| b ○ | "Everybody mishears numbers, Rico." | Ai cũng nghe nhầm số mà, Rico. | 10 | "Everybody doesn't drive to Quay Street fifty. …There isn't one. Is there." / Đâu phải ai cũng chạy tới số năm mươi phố Quay. ...Làm gì có số đó. Có không. |
| c ○ | "That's between you and Tess." | Chuyện đó là giữa anh với Tess. | 0 | Tess (khô khan): "It's the firm's." / Là chuyện của hãng. |

*Thế giới sau D7:* `rico-book-seen`. Tess nhìn bạn như người đồng sự (câu chào của cô đổi: "Morning, partner" thay "Morning"). Rico không nói gì thêm trong tối đó. Anh đi dọc phố Quay một mình.

---

## 10. Hẹn hò lần 8: "Fifteen"

Hai mươi hai giờ hai mươi. Văn phòng. Tess lái xe hai, Theo lái xe ba, Rico lái xe một. Bạn ngồi một mình ở máy hai.

| # | Ai | English | Việt |
|---|---|---|---|
| D8-01 | Nell | "Westbay Pharmacy. I need a car to take insulin to ward eight. Quay Street, number fifteen." | Hiệu thuốc Westbay đây. Tôi cần một xe chở thuốc insulin lên khu tám. Phố Quay, số mười lăm. |
| D8-02 | Nell | "I'll say it again, because I always say it twice. Quay Street, fifteen. One five." | Tôi nói lại, vì tôi lúc nào cũng nói hai lần. Phố Quay, mười lăm. Một năm. |
| D8-03 | Nell | "It has to be on ward eight by eleven. The night nurse is waiting." | Phải tới khu tám trước mười một giờ. Y tá trực đêm đang chờ. |
| D8-04 | Bạn | (qua bộ đàm) "Car one, car one. Pharmacy pickup. Quay Street, number fifteen. Insulin for ward eight. Over." | (qua bộ đàm) Xe một, xe một. Đón ở hiệu thuốc. Phố Quay, số mười lăm. Thuốc insulin cho khu tám. Hết. |
| D8-05 🔒 | Rico | "Car one. Copy. Quay Street, fifty. Fifty. On my way. Over." | Xe một. Rõ. Phố Quay, số năm mươi. Năm mươi. Tôi đi đây. Hết. |

**Lựa chọn** (câu chìa khóa D8-05: Rico đọc lại *sai*; chữ giấu tới khi chọn; Rico nói nhanh qua bộ đàm rè):

| Chọn | Bạn nói | Việt | Điểm | Kết quả |
|---|---|---|---|---|
| a ✔ | "Say again, car one. Not fifty. Fifteen. One five. Read it back." | Nói lại, xe một. Không phải năm mươi. Mười lăm. Một năm. Đọc lại đi. | 25, `rico-corrected` | Bên dưới |
| b ✘ | "Copy, car one. As quick as you can." | Rõ, xe một. Nhanh hết sức nhé. | −5, `rico-fifty` | Bên dưới |
| c ○ | "Car three, can you take it? Car one is busy." | Xe ba, anh nhận được không? Xe một đang bận. | 0, `rico-routed` | Bên dưới |

**Nhánh a (nghe ra):**

| # | Ai | English | Việt |
|---|---|---|---|
| D8-a1 | Rico | "Fifteen? I said fifteen." | Mười lăm? Anh nói mười lăm mà. |
| — | (kể) | Bộ đàm im lặng. Là quãng im dài nhất đêm nay. | |
| D8-a2 | Rico | "No. I said fifty. Didn't I." | Không. Anh nói năm mươi. Đúng không. |
| D8-a3 | Rico | "Fifteen. One. Five. Fifteen. Read back: Quay Street, fifteen. Car one, going." | Mười lăm. Một. Năm. Mười lăm. Đọc lại: phố Quay, số mười lăm. Xe một, đi. |
| D8-a4 | Tess | (radio) "Phone two, car two. Nice catch." | Máy hai, xe hai. Nghe hay lắm. |
| D8-a5 | Nell | "He's here. Ten to eleven. Thank you, dear. Say it twice next time, to him." | Anh ấy tới rồi. Mười một giờ kém mười. Cảm ơn cháu. Lần sau nói hai lần với anh ta nhé. |

**Nhánh b (nghe nhầm):**

| # | Ai | English | Việt |
|---|---|---|---|
| — | (kể) | Mười một phút. Máy hai reo. | |
| D8-b1 | Nell | "Where is he? There's a car outside already. A Bayline car. He says he heard." | Anh ấy đâu rồi? Có một xe đứng ngoài rồi. Xe Bayline. Anh ta bảo anh ta nghe thấy. |
| D8-b2 | Bạn | "Nell, wait for car one. Please." | Nell, đợi xe một. Làm ơn. |
| D8-b3 | Nell | "It's insulin, dear. I'll take Bayline. I'm sorry." | Là thuốc insulin, cháu ạ. Tôi sẽ đi với Bayline. Tôi xin lỗi. |
| D8-b4 | Rico | (radio) "Car one. Quay Street… there's no fifty. Where's the pharmacy? Partner?" | Xe một. Phố Quay… làm gì có số năm mươi. Hiệu thuốc ở đâu? Cộng sự? |
| — | (kể) | Hai mươi tư phút sau khu tám nhận được insulin: muộn chín phút, an toàn. Xe Bayline được cảm ơn. | |

**Nhánh c (đi vòng qua Rico):**

| # | Ai | English | Việt |
|---|---|---|---|
| D8-c1 | Theo | (radio) "Car three. On it." | Xe ba. Đi đây. |
| D8-c2 | Rico | (radio) "Car one, I'm free. Where am I going?" | Xe một, anh rảnh. Anh đi đâu đây? |
| — | (kể) | Bạn giao cho anh một cuốc khác. Anh không hỏi vì sao không phải cuốc kia. | |

*Thế giới sau D8:* ở nhánh a, Rico im lặng cả giờ, rồi nhắn: "Fifteen. Thanks." (hai chữ, không lặp). Ở nhánh b, Bayline có thêm một cuốc và nhân viên điều xe của họ nói trên đài "Wherever you're going, we're already there." (canon). Tess ghi cả ba nhánh vào sổ, mỗi nhánh một dòng khác nhau.

---

## 11. Hẹn hò lần 9: chìa khóa (bước ngoặt)

Ba giờ năm mươi sáng, phố Station Avenue. Bạn ngồi ghế phụ xe một. Từ thứ Ba tới giờ Rico chưa ngủ.

| # | Ai | English | Việt |
|---|---|---|---|
| D9-01 | Tess | (bộ đàm, lúc nãy) "Car one, you've been on since Tuesday morning. That's thirty hours." | Xe một, anh trực từ sáng thứ Ba. Ba mươi tiếng rồi đấy. |
| — | (kể) | Đèn đỏ. Rico dừng xe. Cái đầu anh gục xuống một giây. | |
| D9-02 | Rico | "…Green. Green's on. Is it green? Partner, is it green?" | ...Xanh. Đèn xanh rồi. Xanh chưa? Cộng sự, xanh chưa? |
| D9-03 | Bạn | "It's red, Rico. It's still red." | Vẫn đỏ, Rico. Vẫn còn đỏ. |
| — | (kể) | Xe lăn nhẹ. Tiếng "bịch" êm, phẳng. Mũi xe tựa vào tấm biển BAY THREE. Tấm biển nghiêng đi. Không ai đau. Cả phố vắng. | |
| D9-04 | Rico | "Nobody's hurt. Nobody. I'm fine. I'm fine." | Không ai đau. Không ai cả. Anh ổn. Anh ổn. |
| D9-05 🔒 | Rico | "I've only been up thirteen hours. Thirteen. That's nothing." | Anh mới thức có mười ba tiếng thôi. Mười ba. Có gì đâu. |

**Lựa chọn 1** (D9-05; nhớ lại "thirty hours" của Tess ở D9-01 và nghe ra "thirteen" của anh):

| Chọn | Bạn nói | Việt | Điểm | Kết quả |
|---|---|---|---|---|
| a ✔ | "Thirteen? Tess said thirty. Keys, Rico. Now." | Mười ba á? Tess nói ba mươi. Chìa khóa, Rico. Ngay. | 20, `rico-keys` | Nhánh a |
| b ✘ | "Thirteen's not bad. Drive slowly. I'll watch the road." | Mười ba tiếng thì chưa tệ. Lái chậm thôi. Em canh đường cho. | −5, `rico-drove-on` | Nhánh b |
| c ○ | "I'll talk to you all the way. Eyes open." | Em nói chuyện với anh suốt dọc đường. Mắt mở nhé. | 0, `rico-drove-on` | Nhánh b |

**Nhánh a:**

| # | Ai | English | Việt |
|---|---|---|---|
| D9-a1 | Rico | "Keys. You want my keys." | Chìa khóa. Em muốn chìa khóa của anh. |
| — | (kể) | Anh nhìn chùm chìa trong tay rất lâu. Rico không nói lại lần hai. Rồi anh đặt nó vào lòng bàn tay bạn. | |
| D9-a2 | Tess | (xe hai dừng sau họ) "Back seat, Rico. You're a passenger." | Ra ghế sau, Rico. Anh là hành khách. |
| D9-a3 | Rico | "I've never sat in the back. I don't know where to put my feet." | Anh chưa bao giờ ngồi ghế sau. Anh không biết để chân đâu. |
| D9-a4 | Tess | "Fourteen years. First time." | Mười bốn năm. Lần đầu tiên. |
| — | (kể) | Rico ngủ trước khi tới đường Nhà Ga. Cả xe không ai nói một lời. | |

**Nhánh b / c:**

| # | Ai | English | Việt |
|---|---|---|---|
| D9-b1 | Rico | "Right. Slowly. Slowly. Slow." | Rồi. Chậm. Chậm. Chậm thôi. |
| — | (kể) | Bốn trăm mét sau, đầu anh lại gục. Xe trôi khỏi làn. Một chiếc xe Bayline bóp còi. Rico tỉnh hẳn. | |
| D9-b2 | Rico | "…That was a horn." | ...Tiếng còi. |

**Lựa chọn 2** (chỉ nhánh b/c):

| Chọn | Bạn nói | Việt | Điểm | Kết quả |
|---|---|---|---|---|
| c1 | "Keys. Please, Rico." | Chìa khóa. Làm ơn, Rico. | 10, `rico-keys` | Như nhánh a, nhưng Tess không nói "First time": cô chỉ nhìn bạn. |
| c2 | "Just take me home." | Chở em về đi. | 0, `ends: part` (khi bond thấp) | Dưới đây |

**c2 (chia tay, chỉ khi `routeBond` < 0,4):**

| # | Ai | English | Việt |
|---|---|---|---|
| D9-c2a | Rico | "Home. Right. Home." | Về nhà. Được. Về nhà. |
| — | (kể) | Anh chở bạn về, không nói một lời. Trước cửa nhà, bạn xuống xe. Bạn vào nhà, bật đèn hành lang. Bạn nhìn ra cửa sổ: con phố trống. Lần đầu tiên, chiếc taxi không còn ở đó. | |

(Nếu bond chưa thấp, c2 không chia tay: Rico nhắn "Light's on?" lúc bảy giờ sáng như mọi khi, và `rico-drove-on` nhớ cho D10.)

*Thế giới sau D9:* biển BAY THREE cong, bà Okafor treo một tờ giấy "Bay three" bằng tay bà (một câu trên loa: "The driver in bay four, thank you"); xe một nằm xưởng hai ngày; Rico không lái. Tess nhận ca của anh và nhìn bạn một lần. Mrs Okafor nói với Rico, lần đầu tiên, "Sit down" (một lần).

---

## 12. Hẹn hò lần 10: "Say again" (Dina)

Bảy giờ tối hôm sau. Rico đã ngủ mười bốn tiếng. Văn phòng ở nhà gác, bản đồ, hai cái điện thoại. (Nhánh `rico-drove-on`: anh nói ít hơn và đứng cách xa bàn, nhưng cảnh vẫn xảy ra.)

| # | Ai | English | Việt |
|---|---|---|---|
| D10-01 | Rico | "Fourteen hours. Tess says I snored through two calls. Two!" | Mười bốn tiếng. Tess bảo anh ngáy qua hai cuộc gọi. Hai! |
| D10-02 | Bạn | "Phone two doesn't mind. It rings twice anyway." | Máy hai không phiền đâu. Nó vẫn reo hai lần. |
| D10-03 | Rico | "Right. Teach me. Read-back. How does it go?" | Rồi. Dạy anh đi. Đọc lại số. Làm sao? |
| D10-04 | Bạn | "Someone says a number. You say it back. If it's wrong, they say it again." | Ai đó nói một con số. Anh đọc lại. Nếu sai, họ nói lại. |
| D10-05 | Rico | "Say it back. That's it? That's the whole trick?" | Đọc lại. Thế thôi á? Bí quyết chỉ có thế? |
| D10-06 | Bạn | "That's the whole trick." | Bí quyết chỉ có thế. |
| D10-07 | Rico | "Same as 'you say hello'. Everything's one trick with me." | Giống "cứ nói xin chào". Với anh cái gì cũng một bí quyết. |
| — | (kể) | Rico lấy một cái ghim đen trong ngăn kéo, ấn vào phố Quay, gần đầu xa. | |
| D10-08 | Rico | "Black's for mine. My mistakes. Gold's for us. Black's for me." | Đen là của anh. Lỗi của anh. Vàng là của mình. Đen là của anh. |
| D10-09 | Rico | "Quay Street, fifty doesn't even exist. I drove to a number that doesn't exist." | Phố Quay làm gì có số năm mươi. Anh chạy tới một con số không có thật. |
| — | (kể) | Điện thoại hai reo. Rico với tay, rồi dừng lại, đưa ống nghe cho bạn. | |
| D10-10 | Rico | "You answer. I want to hear how it's done." | Em nghe. Anh muốn nghe cách làm. |
| D10-11 | Bạn | "Rico and partner. How can we help?" | Rico và cộng sự đây. Giúp gì được ạ? |
| D10-12 | Dina | "Hello? Is that the taxi at the old gatehouse? I need a car on Friday. Half past six. The Lumen." | A lô? Có phải taxi ở nhà gác cũ không ạ? Cháu cần một xe vào thứ Sáu. Sáu giờ rưỡi. Rạp Lumen. |
| D10-13 | Dina | "I'm playing the violin. It's a small hall. And… is Rico there? The driver?" | Cháu chơi vĩ cầm. Một phòng nhỏ thôi. Và… Rico có ở đó không ạ? Bác tài ấy? |
| D10-14 | Dina | "He waited with me, once. On the platform. I was ten. I'm fourteen now." | Bác ấy từng đợi với cháu. Trên sân ga. Hồi đó cháu mười tuổi. Giờ cháu mười bốn. |
| D10-15 | Dina | "I wanted to say thank you. I never did." | Cháu muốn nói cảm ơn. Cháu chưa bao giờ nói. |
| — | (kể) | Rico đứng rất yên. Anh nhận ống nghe. | |
| D10-16 | Rico | "Say again?" | Nói lại được không? |
| D10-17 | Rico | "I want to hear that again. Slowly. From 'I was ten'." | Anh muốn nghe lại. Chậm thôi. Từ chỗ "hồi đó cháu mười tuổi". |
| D10-18 | Dina | "I was ten. You waited. That's all." | Cháu mười tuổi. Bác đã đợi. Thế thôi ạ. |
| D10-19 | Rico | "Friday. Half past six. The Lumen. I'll be there. I'll be there." | Thứ Sáu. Sáu giờ rưỡi. Rạp Lumen. Bác sẽ tới. Bác sẽ tới. |

**Lựa chọn** (Rico hỏi bạn sau khi gác máy: "Em nghĩ sao?"):

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | "I'll drive Tess's car. You sit in the back row." | Em lái xe của Tess. Anh ngồi hàng cuối. | 20 | "Back row. I never sit. ...I'll sit." / Hàng cuối. Anh chưa bao giờ ngồi. ...Anh sẽ ngồi. |
| b ○ | "She asked for a car, not an audience." | Cô bé xin một chiếc xe, không phải khán giả. | 5 | "That's true. I'll drive. And stay in the car. Outside. Engine on." / Đúng. Anh lái. Rồi ở lại trong xe. Bên ngoài. Máy nổ. |
| c ○ | "Go. I'll cover the phones." | Anh đi đi. Em trông máy. | 15 | "You'd do that? Partner! ...Once. I only say it once: thank you." / Em làm thật à? Cộng sự! ...Một lần thôi anh nói: cảm ơn em. |

*Thế giới sau D10:* ở bản đồ có thêm một ghim vàng nhỏ cạnh rạp Lumen, ghi "Fri 6:30". Dina là nhân vật mới (giọng trình duyệt), sau này gửi bưu thiếp (daily). Câu "Say again?" từ giờ có trên đài của hãng: Tess ghi vào sổ ngày đầu tiên: "First 'say again': 14 years."

---

## 13. Hẹn hò lần 11: bàn cạnh cửa sổ, chín rưỡi, và cái giỏ

Quán của bà Gianna, chín rưỡi đúng. (♻ dòng của `promise-1` của gói hiện có, "Gianna's at half nine. She'll save us the window table", được dùng lại ở đây như câu mở.)

| # | Ai | English | Việt |
|---|---|---|---|
| D11-01 | Gianna | "Rico! Half nine, on the dot. You're never late, I tell everybody." | Rico! Chín rưỡi đúng giờ. Cậu chưa bao giờ trễ, tôi nói với ai cũng vậy. |
| D11-02 | Gianna | "Phones in the basket. Both of you. And the radio, Rico. I see it." | Điện thoại bỏ vào giỏ. Cả hai. Và cái bộ đàm nữa, Rico. Tôi thấy nó. |
| — | (kể) | Rico tháo bộ đàm khỏi thắt lưng. Tay anh lơ lửng trên cái giỏ như người đang nộp hộ chiếu. | |
| D11-03 | Rico | "Tess has the cars. Theo has the radio. I have nothing. My hands are empty." | Tess lo xe. Theo lo bộ đàm. Anh chẳng có gì. Tay anh trống không. |
| D11-04 | Bạn | "Try talking with them empty." | Thử nói chuyện với đôi tay trống đi. |
| D11-05 | Rico | "Talking I'm good at. Listening, that's hard. You talk. I'll try." | Nói thì anh giỏi. Nghe mới khó. Em nói đi. Anh sẽ cố. |
| — | (kể) | Bạn kể về tuần đầu tiên đi xe số 9, khi mọi lời tài xế nghe như một dòng nước. Rico không ngắt lời. Gianna đứng sau lưng anh, đếm trên ngón tay: một món, hai món. | |
| D11-06 | Gianna | "Four minutes. A record. He talks to the pasta." | Bốn phút. Kỷ lục. Cậu ấy còn nói chuyện với món mì. |
| D11-07 | Rico | "I got all of it. I got it the first time." | Anh nghe hết rồi. Anh nghe ngay lần đầu. |

**Lựa chọn** (Rico hỏi "Anh thử một chuyện nhé?"):

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | "Leave the radio in the basket tonight. I want all of you." | Để bộ đàm trong giỏ tối nay. Em muốn có anh trọn vẹn. | 20 | "All of me. All of — all. Okay. Tess will hate this." / Trọn vẹn anh. Trọn... trọn. Được. Tess sẽ ghét lắm. |
| b ○ | "Take it. The firm's your whole life." | Lấy lại đi. Hãng là cả cuộc đời anh. | 10 | "It's not my whole life. It's… most of it. …Leave it. Leave it." / Không phải cả cuộc đời. Là... phần lớn. ...Để đó. Để đó. |
| c ○ | "Tell me five things you can hear. Right now." | Kể em nghe năm thứ anh nghe thấy. Ngay bây giờ. | 20, `rico-listened` | (kể) Rico nhắm mắt. "A pan. The fridge. Somebody's knife. The sea, if I listen hard. And you. Five." / Một cái chảo. Cái tủ lạnh. Dao của ai đó. Biển, nếu anh nghe thật kỹ. Và em. Năm. |

| # | Ai | English | Việt |
|---|---|---|---|
| D11-08 | Rico | "That's the first time I've counted five and it was right." | Lần đầu tiên anh đếm tới năm mà đúng. |
| D11-09 | Gianna | "Dessert. Phones back. Eat." | Tráng miệng. Trả điện thoại. Ăn đi. |

*Thế giới sau D11:* Gianna nói với bà Okafor (nghe thấy trên loa: "bay three" ngắn lại một chữ). Từ giờ Rico mở đầu bằng "Quiet? Five things?" khi bạn mệt. Mở cầu hôn.

---

## 14. Cầu hôn: "Những chiếc ghim vàng", ba kết

Văn phòng cũ cạnh chòi Gus, nửa đêm. Hai cái điện thoại, tấm bản đồ Westbay.

### 14.1 Kết bình thường (40–70 %), giữ nguyên

| # | Ai | English | Việt |
|---|---|---|---|
| P-01 ♻ | Rico | "Partner, come here. Look at the map. Look at the pins." | Cộng sự, lại đây. Nhìn tấm bản đồ đi. Nhìn mấy cái ghim. |
| P-02 ♻ | Rico | "Blue for fares. Red for roadworks. And these gold ones, they're new." | Xanh là cuốc khách. Đỏ là đường đang sửa. Còn mấy cái màu vàng này, mới cắm. |
| P-03 ♻ | Bạn | "Three gold pins. The cart, the harbour, the wheel." | Ba cái ghim vàng. Xe cà phê, bến cảng, vòng đu quay. |
| P-04 ♻ | Rico | "Our three dates. And one more, right here. The office. Where it all started." | Ba buổi hẹn của mình. Và thêm một cái, ngay đây. Văn phòng. Nơi mọi chuyện bắt đầu. |
| — ♻ | (kể) | Rico quỳ xuống giữa hai cái điện thoại, tay cầm một chiếc nhẫn. Đúng lúc đó điện thoại số hai reo. | |
| P-05 ♻ | Rico | "Let it ring. Let it ring! For once. Will you marry me? Will you?" | Kệ nó reo. Kệ nó! Một lần thôi. Em lấy anh nhé? Có không em? |
| P-06 ♻ | Bạn | "Yes. Yes! Now answer the phone, Rico." | Có. Có chứ! Giờ thì nghe máy đi, Rico. |
| P-07 ♻ | Rico | "Rico and partner, how can we help? Sorry, we're getting married. Where to?" | Rico và cộng sự xin nghe, giúp gì được ạ? Xin lỗi, tụi tôi sắp cưới. Đi đâu ạ? |

### 14.2 Kết đẹp (≥ 70 %): anh hỏi một lần

| # | Ai | English | Việt |
|---|---|---|---|
| G-01 ♻ | Rico | "Partner, come here. Look at the map. Look at the pins." | Cộng sự, lại đây. Nhìn tấm bản đồ đi. Nhìn mấy cái ghim. |
| G-02 | Rico | "Blue for fares. Red for roadworks. Black for mine. And gold. Count the gold." | Xanh là cuốc khách. Đỏ là đường sửa. Đen là của anh. Và vàng. Đếm số vàng đi. |
| G-03 | Bạn | "Eleven. There's eleven gold ones." | Mười một. Có mười một cái vàng. |
| G-04 | Rico | "Eleven. I counted them twice. Once to be sure. Once because I like counting them." | Mười một. Anh đếm hai lần. Một lần cho chắc. Một lần vì anh thích đếm. |
| G-05 | Rico | "Now I'm going to say one thing. One time. That's the rule." | Giờ anh sẽ nói một điều. Một lần thôi. Đó là luật. |
| — | (kể) | Rico quỳ xuống. Hộp nhẫn nhỏ, xước, nằm trong ngăn đựng găng tay mấy tháng nay. Điện thoại số hai bắt đầu reo. Anh không quay đầu. | |
| G-06 | Rico | "Will you marry me?" | Em lấy anh nhé? |
| — | (kể) | Không ai nói gì. Điện thoại số hai reo chín hồi. Rico không lấp đầy khoảng im lặng nào. Đó là quãng im lặng dài nhất người ta từng nghe từ anh. | |
| G-07 | Bạn | "Yes." | Có. |
| G-08 | Rico | "Say again?" | Nói lại được không? |
| G-09 | Bạn | "Yes. I said yes, Rico." | Có. Em nói có, Rico. |
| G-10 | Rico | "Once more. Slowly. I want to hear it twice." | Thêm lần nữa. Chậm thôi. Anh muốn nghe hai lần. |
| G-11 | Bạn | "Yes. Yes." | Có. Có. |
| G-12 | Rico | "Copy. Yes, yes. Copy that. Over." | Rõ. Có, có. Rõ rồi. Hết. |
| G-13 ♻ | Rico | "Rico and partner, how can we help? Sorry, we're getting married. Where to?" | Rico và cộng sự xin nghe, giúp gì được ạ? Xin lỗi, tụi tôi sắp cưới. Đi đâu ạ? |

(Điều kiện: nếu `rico-listened`, thêm sau G-12:)

| # | Ai | English | Việt |
|---|---|---|---|
| G-12b | Rico | "Five things. I can hear five things. The phone. The map. The pin. Me. You." | Năm thứ. Anh nghe được năm thứ. Cái điện thoại. Tấm bản đồ. Cái ghim. Anh. Em. |

### 14.3 Kết "chưa" (< 40 %)

| # | Ai | English | Việt |
|---|---|---|---|
| L-01 | Rico | "Will you marry me?" | Em lấy anh nhé? |
| — | (kể) | Một lần, không lặp lại. Điện thoại số hai reo bảy hồi. | |
| L-02 | Bạn | "I love you. Not yet. Can I have a little longer?" | Em yêu anh. Chưa. Cho em thêm chút thời gian được không? |
| — | (kể) | Rico ở trên một đầu gối lâu hơn cần thiết. | |
| L-03 | Rico | "Copy." | Rõ. |
| L-04 | Rico | "Not yet. I heard it. I heard it the first time." | Chưa. Anh nghe rồi. Anh nghe ngay lần đầu. |
| L-05 | Rico | "I'll keep the ring in the car. Next to the keys. Where it's safe." | Anh để nhẫn trong xe. Cạnh chìa khóa. Chỗ an toàn. |
| L-06 | Bạn | "Will you ask again?" | Anh có hỏi lại không? |
| L-07 | Rico | "Once more. One time. Not twice. …Right. I'm going to answer the phone and talk for an hour. Stop me, partner. Or don't." | Thêm một lần. Một lần thôi. Không hai. ...Rồi. Anh nghe máy và nói chuyện một tiếng. Ngăn anh lại đi, cộng sự. Hoặc đừng. |

---

## 15. Buổi bù (sau "chưa")

**Mend 1: "Máy hai, một mình"**: bạn trực máy hai một đêm, Rico không gọi (việc khó nhất với anh).

| # | Ai | English | Việt |
|---|---|---|---|
| M1-01 | Tess | (bộ đàm) "He's sat in car one for four hours. He hasn't touched the radio." | Anh ấy ngồi trong xe một bốn tiếng rồi. Không chạm vào bộ đàm. |
| M1-02 | Tess | "He's parked outside. Outside, not in. I'd call that a lot, for Rico." | Anh ấy đỗ ngoài kia. Ngoài, không vào. Với Rico thế là nhiều. |
| — | (kể) | Ba giờ rưỡi sáng. Rico vào, đặt một ly cà phê lên bàn, không nói gì. Rồi anh nói. | |
| M1-03 🔒 | Rico | "I can't talk to you tonight. I can wait, though." | Anh không nói chuyện với em tối nay được. Nhưng anh đợi được. |

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ✔ | "Then wait. I'm on the phone till four." | Vậy đợi đi. Em trực tới bốn giờ. | 15, `heard: true` | "Four. I'll be in bay four. Four." / Bốn giờ. Anh ở chỗ số bốn. Bốn. |
| b ✘ | "You can talk? Then talk to me." | Anh nói được hả? Vậy nói chuyện với em đi. | −5 | "Can't, partner. Can't. I said can't. I'll wait. Wait." / Không nói được, cộng sự. Không. Anh nói không. Anh đợi. Đợi thôi. (*careful*) |

**Mend 2: "Con ngỗng"**: ngày sau, Rico kể một câu chuyện và dừng giữa chừng để hỏi lại.

| # | Ai | English | Việt |
|---|---|---|---|
| M2-01 | Rico | "A man got in with a goose last night. Again. A different goose." | Tối qua một ông khách lại ôm theo một con ngỗng. Một con ngỗng khác. |
| M2-02 | Rico | "He said Quay Street. I said, say again? He said Quay Street, fifteen." | Ông ấy nói phố Quay. Anh nói, nói lại đi? Ông ấy nói phố Quay, số mười lăm. |
| M2-03 | Rico | "I said back: Quay Street, fifteen. The goose clapped." | Anh đọc lại: phố Quay, số mười lăm. Con ngỗng vỗ cánh. |
| M2-04 🔒 | Rico | "That's the first time I've asked in fourteen years. I've asked once." | Là lần đầu anh hỏi lại sau mười bốn năm. Anh mới hỏi có một lần. |

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ✔ | "Once is a start. Ask me again tomorrow." | Một lần là bắt đầu rồi. Mai hỏi em tiếp nhé. | 15, `heard: true` | "Tomorrow. Tomorrow I'll ask. I'll ask once." / Mai. Mai anh hỏi. Anh hỏi một lần. |
| b ✘ | "None? In fourteen years? Really?" | Chưa lần nào á? Mười bốn năm? Thật sao? | −5 | "Once. I said once. The goose was the first." / Một. Anh nói một. Con ngỗng là lần đầu. (*careful*) |

(Nghe đúng một buổi: 3 ngày sau cầu hôn lại được; như docs/romance-branching.md §3.)

---

## 16. Hẹn lại (sau chia tay): `again-1`, "Một cuốc, đồng hồ tắt"

Bạn gọi hãng, một giờ sáng. Rico nghe máy, chính anh.

| # | Ai | English | Việt |
|---|---|---|---|
| A1-01 | Rico | "Rico and part… Rico. Rico here. Where to?" | Rico và cộng... Rico. Rico đây. Đi đâu ạ? |
| A1-02 | Bạn | "The ferry steps. If you're not busy." | Bậc thang phà. Nếu anh không bận. |
| — | (kể) | Anh tới trong chín phút. Đồng hồ tắt. Anh không bật nó lên. | |
| A1-03 | Rico | "No meter. First ride's free. I said that. I meant that." | Không đồng hồ. Cuốc đầu miễn phí. Anh nói thế. Anh nói thật. |
| — | (kể) | Mười giờ bốn mươi. Chuyến phà cuối trượt ra khơi. Bạn không nói gì. Rico cũng không. | |
| A1-04 | Rico | "I waited. I waited. I said it twice because it was true twice." | Anh đã đợi. Anh đã đợi. Anh nói hai lần vì cả hai lần đều thật. |
| A1-05 | Bạn | "I know you waited." | Em biết anh đã đợi. |
| A1-06 | Rico | "I know you know. That's the first time somebody said it first." | Anh biết em biết. Lần đầu tiên có người nói trước anh. |
| — | (kể) | Anh chở bạn về, đợi tới khi đèn nhà bạn sáng. Chiếc xe còn đứng thêm một lúc, rồi mới đi. | |

(Mở lại buổi hẹn đầu theo `again`: câu hẹn đầu tiên đã ở D1, nên `again` đi thẳng tới cầu hôn khi đủ ngày.)

---

## 17. Bị bắt gặp đang hẹn nhiều người: "Cái đồng hồ"

Khi bạn đang hẹn một người khác và lên xe Rico. Không có tên: Rico không bao giờ nói tên người kia. Nếu người kia là Sam, có dòng thêm (cuối bảng).

| # | Ai | English | Việt |
|---|---|---|---|
| F-01 | Rico | "Where to?" | Đi đâu ạ? |
| F-02 | Bạn | "Rico… the office?" | Rico... về văn phòng? |
| — | (kể) | Rico vươn tay bấm công tơ mét. Nó kêu "cạch". Bạn chưa từng nghe tiếng đó trong xe này. | |
| F-03 | Rico | "Right. Office. Four dollars thirty." | Rồi. Văn phòng. Bốn đô ba mươi. |
| F-04 | Bạn | "You're charging me?" | Anh tính tiền em à? |
| F-05 | Rico | "I'm charging a passenger. That's how this works. Passengers pay." | Anh tính tiền hành khách. Chuyện này vận hành vậy mà. Hành khách thì trả tiền. |
| F-06 | Rico | "Mrs Okafor heard it from Pete. Pete heard it from the nine. The nine heard it from everybody." | Bà Okafor nghe từ Pete. Pete nghe từ xe số 9. Xe số 9 nghe từ tất cả mọi người. |
| F-07 | Rico | "I'm not going to shout. I'm going to say it once. I'd rather hear it from you. First." | Anh sẽ không la. Anh nói một lần thôi. Anh muốn nghe chuyện đó từ em. Trước hết. |
| — | (kể) | Xe dừng trước nhà gác. Rico xé một tờ biên lai ra khỏi cuốn sổ nhỏ, ghi nắn nót, đưa cho bạn. | |
| F-08 | Rico | "Ride: station to office. Paid. First ride's free. That one wasn't." | Chặng: nhà ga đến văn phòng. Đã trả. Cuốc đầu miễn phí. Cuốc đó thì không. |

| Chọn | Bạn nói | Việt | Điểm | Rico đáp |
|---|---|---|---|---|
| a ○ | "I should have told you first. I'm sorry." | Lẽ ra em phải nói với anh trước. Em xin lỗi. | 10 | "…Thank you. Ring me tomorrow. Before half eight, even." / ...Cảm ơn em. Mai gọi anh. Thậm chí trước tám rưỡi. |
| b ○ | "It isn't serious." | Không nghiêm túc đâu. | −10 | "Not serious. Right. That's… fine. That's what a meter is for." / Không nghiêm túc. Rồi. Cũng... được. Đồng hồ sinh ra là để dùng cho việc đó. |
| c ○ | "Keep the receipt. I'll tell you first next time." | Giữ biên lai đi. Lần sau em nói với anh trước. | 5 | "I'll put it on the map. In black." / Anh sẽ ghim nó lên bản đồ. Bằng ghim đen. |

Dòng thêm khi người kia là **Sam** (em họ, canon): "He's my cousin. He's eight to me. He's still eight. Don't let him get lost." / Nó là em họ anh. Với anh nó vẫn tám tuổi. Đừng để nó bị lạc.

*Thế giới sau F:* Rico không nhắc lại chuyện đó. Mỗi lần lên xe bạn nghe công tơ mét tắt, và anh nói "Where to?" như với bất kỳ ai, một thời gian. Không có số điểm, không có chia tay trừ khi bạn chọn đường b ở cả hai lần.

---

## 18. Lời thề trên phố biển

Phố biển Westbay, nắng chiều trên mặt vịnh. Bến taxi nghỉ nửa ngày, ai cũng tới.

| # | Ai | English | Việt |
|---|---|---|---|
| — ♻ | (kể) | Gus, Tess, Theo và Nora bế bé Maya, bà Okafor đứng hàng đầu. Sam lên bằng chuyến xe số 9, đứng cạnh Rico, không nói câu nào. | |
| V-01 ♻ | Rico | "Partner. I've got a speech. It's eleven pages. Gus took ten of them." | Cộng sự. Anh có viết bài phát biểu. Mười một trang. Gus lấy mất mười trang rồi. |
| V-02 ♻ | Rico | "One page, then. I'll drive you anywhere, and I'll listen as much as I talk." | Vậy còn một trang. Anh sẽ chở em đi bất cứ đâu, và sẽ nghe nhiều như anh nói. |
| V-03 ♻ | Bạn | "Rico, I promise to answer every time you call. Even at four." | Rico, em hứa lần nào anh gọi em cũng bắt máy. Kể cả lúc bốn giờ sáng. |
| V-04 | Bạn | "And I promise to say every number back. Every time." | Và em hứa đọc lại mọi con số. Lần nào cũng vậy. |
| V-05 | Rico | "Copy that." | Rõ. |
| — ♻ | (kể) | Điện thoại của Rico rung. Một tin nhắn của Sam, người đang đứng ngay cạnh: ba chữ. | |
| V-06 ♻ | Rico | "Sam says, Proud. Of. You. That's his longest letter ever." | Sam nhắn: Tự. Hào. Lắm. Lá thư dài nhất đời nó đấy. |
| V-07 ♻ | Rico | "Auntie Rosa rang me twice already. Happy crying, both times." | Dì Rosa gọi anh hai lần rồi. Khóc vì vui, cả hai lần. |
| V-08 | Bà Okafor | "Twelve minutes past two. I have timed the vows. Not one second over." | Hai giờ mười hai phút. Bà đã bấm giờ lời thề. Không thừa một giây. |
| V-09 | Rico | "Mrs Okafor, I parked in bay four." | Bà Okafor, cháu đỗ ở chỗ số bốn. |
| V-10 | Bà Okafor | "I noticed. Thank you." | Bà thấy rồi. Cảm ơn cháu. |
| V-11 ♻ | Rico | "Everybody, coffee's on Tess, cake's on Gianna, and the taxi's on me!" | Mọi người ơi, cà phê Tess lo, bánh bà Gianna lo, còn taxi anh lo! |

---

## 19. Những ngày thường (sau cưới và trong lúc yêu)

Giữ ♻ nguyên văn **bảy** cảnh `daily` hiện tại (clip có sẵn): ba ly cà phê (daily-1), ông khách và con ngỗng với lựa chọn (daily-3), ngày gọi dì Rosa (daily-4), tin nhắn ba chữ (daily-5), ca đêm dài (daily-6), Dave Bự (daily-7), ghim mới với lựa chọn (daily-8). Bỏ **daily-2** (chỗ số ba): D5 dùng nó. Bảy cảnh ♻ = 21 dòng + 6 câu đáp ♻ = 27 dòng giữ.

Thêm bốn cảnh mới:

**Daily-9: "Đèn đã sáng chưa"** (sáng sớm, trước cửa nhà)

| # | Ai | English | Việt |
|---|---|---|---|
| N1-01 | Rico | "Light's on?" | Đèn sáng chưa? |
| N1-02 | Bạn | "It's on, Rico. It's been on since five." | Sáng rồi, Rico. Sáng từ năm giờ. |
| N1-03 | Rico | "Then I can go. Then I can go. I'm going." | Vậy anh đi được rồi. Đi được rồi. Anh đi đây. |
| N1-04 | Bạn | "You could stay for breakfast." | Anh có thể ở lại ăn sáng. |
| N1-05 | Rico | "Breakfast! …Say again? Breakfast. Yes. Yes, yes." | Ăn sáng! ...Nói lại được không? Ăn sáng. Ừ. Ừ, ừ. |

**Daily-10: "Nói lại"** (văn phòng, giữa ca)

| # | Ai | English | Việt |
|---|---|---|---|
| N2-01 | Rico | (bộ đàm) "Car two, say again? Station Road or Station Avenue?" | Xe hai, nói lại? Đường Nhà Ga hay Station Avenue? |
| N2-02 | Tess | (bộ đàm) "Avenue. Station Avenue. Fourteen years, Rico. It's in the book." | Avenue. Station Avenue. Mười bốn năm, Rico. Ghi hẳn vào sổ rồi. |
| N2-03 | Rico | "Avenue. Back at you. Avenue." | Avenue. Đọc lại cho chị. Avenue. |
| N2-04 | Bạn | "Is she smiling?" | Cô ấy có cười không? |
| N2-05 | Rico | "She's writing something. Which for Tess is the same." | Cô ấy đang ghi gì đó. Với Tess thì như nhau. |

**Daily-11: "Ghim đen"** (bản đồ)

| # | Ai | English | Việt |
|---|---|---|---|
| N3-01 | Rico | "Gold: eleven. Black: nine. It was eleven black in March." | Vàng: mười một. Đen: chín. Hồi tháng Ba đen là mười một. |
| N3-02 | Bạn | "Which of those is nine and which is ninety?" | Cái nào là chín, cái nào là chín mươi? |
| N3-03 | Rico | "Nine! Nine! Nine. Say it back. …See? Nine." | Chín! Chín! Chín. Đọc lại đi. ...Thấy chưa? Chín. |

**Daily-12: "Bưu thiếp của Dina"** (văn phòng, sáng)

| # | Ai | English | Việt |
|---|---|---|---|
| N4-01 | Rico | "A card from Dina. She's third violin now. Third. Out of nine." | Có thiệp của Dina. Giờ cô bé là vĩ cầm thứ ba. Thứ ba. Trong chín người. |
| N4-02 | Rico | "She wrote: thank you for waiting. I wrote back: any time. I wrote it once." | Cô bé viết: cảm ơn bác đã đợi. Anh viết lại: lúc nào cũng được. Anh viết một lần thôi. |

Dòng mới của phần ngày thường: 15 (+ 27 ♻).

---

## 20. Điện thoại (khi đã cưới, bạn ở thị trấn)

Giữ ♻ **bốn** cảnh hiện tại (`rico-phone-1..4`: "Partner! You picked up!", "Marcus just said the fog's coming in", "Phone two's ringing", "Quick one. How's the town?" với lựa chọn), tất cả là ♻ (14 dòng + 3 câu đáp). Thêm hai:

**Phone-5: "Đèn sáng chưa" (gọi mỗi tối)**

| # | Ai | English | Việt |
|---|---|---|---|
| T5-01 | Rico | "Light on? Good. Good. Night, partner." | Đèn sáng chưa? Tốt. Tốt. Ngủ ngon, cộng sự. |
| T5-02 | Bạn | "Rico, you said you'd never say goodnight." | Rico, anh từng nói không bao giờ chào ngủ ngon. |
| T5-03 | Rico | "I said I never say it to passengers. You're not a passenger." | Anh nói anh không bao giờ nói với hành khách. Em đâu phải hành khách. |

**Phone-6: "Nói lại" (trên đường dây)**

| # | Ai | English | Việt |
|---|---|---|---|
| T6-01 | Rico | "Hold on. Car three, say again? …Fifteen. Back at you. Fifteen. Sorry, love." | Khoan. Xe ba, nói lại? ...Mười lăm. Đọc lại. Mười lăm. Xin lỗi em yêu. |
| T6-02 | Bạn | "You said 'say again'." | Anh vừa nói "nói lại". |
| T6-03 | Rico | "I'm a changed man. Ask Tess. She wrote it in the book. In pen." | Anh là một người đã đổi khác. Hỏi Tess ấy. Cô ấy ghi vào sổ. Bằng bút mực. |

---

## 21. Đời sống vợ chồng, ba chương

**Chương 1: "Chìa khóa của em"** (sáng sớm, bạn mở văn phòng lần đầu một mình)

| # | Ai | English | Việt |
|---|---|---|---|
| S1-01 | Rico | "Your own set. Two keys. One for the door. One for car three, in case." | Chùm của em. Hai chìa. Một cho cửa. Một cho xe ba, phòng khi. |
| S1-02 | Bạn | "Why car three? Theo's car." | Sao lại xe ba? Của Theo mà. |
| S1-03 | Rico | "Theo said yes. Theo said it once. I've never heard anyone so sure." | Theo nói đồng ý. Anh ấy nói một lần. Anh chưa bao giờ nghe ai chắc chắn như thế. |
| S1-04 | Rico | "I'm back at half six. Half six! Not sixteen. Don't laugh." | Anh về lúc sáu rưỡi. Sáu rưỡi! Không phải mười sáu. Đừng cười. |

**Chương 2: "Sổ của Tess, cuối năm"**

| # | Ai | English | Việt |
|---|---|---|---|
| S2-01 | Tess | "Wrong houses this year: three. Free rides: none." | Nhầm nhà năm nay: ba. Cuốc miễn phí: không. |
| S2-02 | Rico | "Three! Three! It was forty-one!" | Ba! Ba! Hồi đó bốn mươi mốt! |
| S2-03 | Tess | "I know. I wrote it. I wrote both numbers." | Tôi biết. Tôi ghi rồi. Tôi ghi cả hai con số. |
| S2-04 | Tess | "The third was Fifty Lane. It does exist. Fifty Lane." | Cái thứ ba là ngõ Fifty. Nó có thật. Ngõ Fifty. |
| S2-05 | Rico | "Of course it exists. Everything exists. That's why I need the book." | Dĩ nhiên nó có thật. Cái gì cũng có thật. Nên anh mới cần cuốn sổ. |

**Chương 3: "Bến số bốn"** (Rico đi xe số 9 xuống thị trấn một mình, lần đầu)

| # | Ai | English | Việt |
|---|---|---|---|
| S3-01 | Rico | "I'm at Sam's bench. I sat down. Ten minutes. Not one word." | Anh ở ghế của Sam. Anh ngồi xuống. Mười phút. Không một lời. |
| S3-02 | Bạn | "How's Sam?" | Sam sao rồi? |
| S3-03 | Rico | "He texted. Four words. Better. Than. Last. Time." | Nó nhắn. Bốn chữ. Hơn. Lần. Trước. Nhiều. |
| S3-04 | Rico | "That's five. I counted. Five. Say back: five." | Là năm. Anh đếm rồi. Năm. Đọc lại: năm. |

(Chương 3 do Sam được kể: không có clip của Sam.)

---

## 22. Thế giới thay đổi thế nào (tóm tắt)

| Sau | Thay đổi |
|---|---|
| D1 | Rico đợi đèn nhà bạn mỗi tối; lời chào buổi sáng "Light's on?" |
| D2 | Bậc thang phà: "…" lúc 22:40 nếu anh đang ở đó |
| D4 | Ghim vàng ngày 13; dì Rosa "hỏi thăm" |
| D5 | Bà Okafor nhờ loa nhẹ giọng hơn; chào bạn bằng tên |
| D6 | Hai cuốc đêm bị Bayline lấy; bà Mei mở cửa sổ sớm |
| D7 | Tess gọi bạn là "partner" |
| D8 | Một dòng khác nhau trong sổ Tess cho mỗi nhánh |
| D9 | Biển BAY THREE cong; bà Okafor ngồi nói chuyện với Rico lần đầu; xe một nằm xưởng hai ngày |
| D10 | "Say again" có trên đài của hãng; Dina (nhân vật mới) |
| D11 | "Five things" thành câu cửa miệng khi bạn mệt |
| Cầu hôn đẹp | Phố Quay có ghim cuối cùng: một ghim vàng, không đen |
| Chia tay | Rico thôi đợi đèn (lần đầu). Hãng vẫn ở đó. Không ai bị mất việc |

---

## 23. Số liệu (đếm bằng script từ chính các bảng này)

Đếm bằng script từ các bảng ở trên (dòng thoại trong bảng = 242; lựa chọn = 51 phương án, mỗi phương án có một câu của bạn và một câu đáp).

| | Dòng |
|---|---|
| Dòng thoại trong bảng (không kể "(kể)") | 242 (Rico 140, bạn 50, Tess 21, bà Okafor 10, Nell 6, Mei 5, Dina 5, Gianna 4, Theo 1) |
| Dòng kể "(kể)" (không phát) | 48 |
| Phương án chọn + câu đáp | 51 + 51 |
| **Tổng câu tiếng Anh nói thành tiếng** | **≈ 344** (hôm nay: 108) |
| Giữ nguyên văn ♻ (clip dùng lại) | 45 dòng bảng + 6 phương án và 6 câu đáp ≈ 57 |
| **Clip mới cần** | **≈ 287** (kể cả lời bạn / Callirrhoe) |
| Câu chìa khóa 🔒 (có hiện chữ sau khi chọn) | 8 trong bảng + các cặp ở bảng chọn ≈ 11 |
| Giọng trình duyệt (không clip) | Dina 5 dòng |

Mốc so sánh: Priya 392, Tess 322 (cùng cách đếm).

---

## 24. Tao chưa chắc chỗ nào

1. **Dòng sổ sách và số tiền** ("ba mươi tiếng", "sáu trăm bốn mươi", "chín đô rưỡi") là số của đoạn nháp, chưa so với nền kinh tế của hãng (docs/city.md §16). Nếu số tiền thuê khác, chỉ cần đổi câu của Tess.
2. **Dina là nhân vật mới**: giọng trình duyệt, không có clip. Nếu mày muốn có giọng Gemini thì cần thêm một nhân vật vào `cityVoices`. Nếu không thích thì cô bé có thể là con của một người đã có (Bridget? Nell?), nhưng canon `docs/city.md` không nói họ có con.
3. **Cảnh bà Okafor kể** là cảnh duy nhất nói thẳng cái "lý do". Tao cố ý để người khác kể một lần thay vì Rico, để "Rico không kể" giữ nguyên nghĩa. Nếu mày muốn Rico nói thì D2 là chỗ (chọn b).
4. **D9 không có người bị thương**: một cái biển cong. Tao cố ý chọn mức đó. Nếu mày muốn nặng hơn thì xe Bayline ở nhánh b có thể bị sượt. Tao không làm.
5. **Chia tay ở D9-c2** chỉ khi `routeBond` < 0,4. Con số này như Zoe. Tao chưa chạy `routeBond` thật.
6. **Nell nói "say it twice next time, to him"** là lời của cô, không có trong canon: canon chỉ nói "explains every dose twice".
7. **Mười một ghim vàng** (G-03): bản đồ phải đếm đúng số buổi hẹn đã chơi; nếu người chơi chưa đủ mười một buổi thì G-03/G-04 cần đổi số, hoặc dùng "Count the gold" không nêu số. Đề xuất: bỏ con số, giữ "Count the gold".
8. **`daily-2` bị bỏ** (chỗ số ba): clip của nó vẫn còn trong manifest, không bị xóa.
9. **Phone-5**: Rico nói "Night" với bạn, canon nói anh không bao giờ nói "Goodnight". Tao đã viết lại để có lý do (T5-03), nhưng nếu mày muốn giữ canon cứng thì bỏ cảnh này.

---

## 25. Tên và chi tiết mới bịa (nếu owner duyệt, thành canon)

- **Dina**: bé gái mười tuổi (nay mười bốn), chơi vĩ cầm, đi một mình trên chuyến tàu muộn bốn mùa đông trước; mẹ cô bé là y tá ca đêm (không nêu tên). Giọng trình duyệt.
- **Thói quen của Rico**: đợi đèn nhà hành khách sáng mới đi; đỗ ở bậc thang phà lúc 22:40 mỗi đêm năm phút.
- **Rico nghe nhầm số** (canon: "heard fifty again") thành thói quen có hệ thống: fifteen/fifty, thirteen/thirty, fourteen/forty; không bao giờ nói "Say again".
- **Cuốn sổ xanh của Tess**: bốn mươi mốt cuốc đi nhầm nhà, mười bốn cuốc miễn phí, trong một mùa xuân.
- **Bà Okafor nhờ loa gọi xe chỗ số ba vì Rico đỗ ở đó để vẫy tay chào bà**; bà nói "If I stopped asking, he would think I had gone."
- **Bà Mei về nhà trên một tiệm giặt là ở đường East**, đèn luôn tắt khi bà đi ngủ.
- **Rico có một hộp nhẫn xước để trong ngăn đựng găng tay mấy tháng**; **ghim đen là lỗi của anh**, ghim vàng là của hai người.
- **Phố Quay không có số năm mươi** (canon: "the row stops at twenty-two"); **ngõ Fifty** (Fifty Lane) là một con ngõ thật, ở phía kia (S2-04).
- **Nell nhờ xe chở insulin lên khu tám lúc 22:20** (canon: khu tám là khu của ông già, `sideKit`).
- **Rico thức ba mươi tiếng** từ sáng thứ Ba (ghi sổ), **biển BAY THREE cong**.
- Việc Rico "chưa bao giờ nói Say again" (14 năm) và lần đầu tiên là với Dina.
