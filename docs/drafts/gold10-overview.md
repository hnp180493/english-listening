# 10 tim vàng: tổng quan, tập riêng của 13 cư dân (nháp, chờ owner duyệt)

Chưa viết code, chưa tạo clip, không đụng key. Cả 13 người đều có bản đầy đủ riêng (xem bảng ở §5).

Nguồn: `AGENTS.md`, `docs/town.md` §9 (tập), §36c (tim vàng), §42–44, `docs/city.md` (canon Westbay), `src/data/stories/*`, `src/data/romance/*`, `src/data/townFriends.ts`, và khuôn của `breakup-overview.md`, `breakup-mia-draft.md`, `max-drama-draft.md`. Mọi tên người, nơi chốn, họ hàng lấy từ data; chỗ tao bịa được ghi rõ trong từng file và ở §8.

## 1. Danh sách

13 cư dân của thị trấn (tất cả mọi người có giọng trong `CAST_VOICES`). Người của Westbay (Priya, Amira, Claire, Tess…) **không nằm trong bản này**: họ "cũng thành vàng" (§36c) nhưng không ghé nhà, không có street talk, chưa có chỗ gắn tập; nếu mày muốn thì làm riêng một lượt.

| Nơi | Người | Giọng | Có thể là bạn đời | Người chơi khi hẹn |
|---|---|---|---|---|
| cafe | Emma | Aoede | có | nam |
| friend | Mia | Leda | có | nam |
| office | Sarah | Sulafat | có | nam |
| clinic | Kim | Despina | có | nam |
| park | Lily | Achernar | có | nam |
| cinema | Zoe | Zephyr | có | nam |
| square | Leo | Fenrir | có | nữ |
| shop | Ben | Charon | có | nữ |
| station | Sam | Algenib | có | nữ |
| board | Tom | Umbriel | có | nữ |
| school | Daniel | Iapetus | có | nữ |
| home | Grace | Gacrux | không | |
| phone | Max | Orus | không (người của Zoe) | |

## 2. Khuôn của tập (áp dụng cho cả 13)

**Khi nào được mời.** Ở đúng **2000 điểm** (`FRIEND_MAX_POINTS`, 10 tim vàng). Người đó đang không giận (`mood`), không phải người đang ở nhà bạn. Không có thông báo to: trên đầu người đó hiện một **chìa khóa vàng nhỏ** (cùng chỗ với dấu tập mới, `tagSign`), và câu street talk kế tiếp của họ bắt đầu bằng "Come by tonight. I need you for something." (một câu cho mỗi người, nằm trong clip của họ). Tập chỉ mở trong **một khung giờ buổi tối của game** theo từng người (Sam 21:30–22:30 vì chuyến cuối; Grace ba giờ chiều đến năm giờ vì "thứ Năm"; mỗi file ghi). Mở từ nút "Chuyện riêng của <tên>" ở trang Sổ tay của người đó. Phát đúng một lần (`episodes['<place>-gold']`, `stage` như một tập thường), phát lại chỉ ở "Kỷ niệm" (nghe không thưởng) và ở admin "chơi lại một cảnh".

**Ở đâu.** Tại chỗ của người đó, đúng nơi truyện cần (cửa, phòng, ngoài trời) như `setting` của một tập thường; không cảnh nào đứng ở Westbay: đã kiểm code, tập riêng của cư dân thị trấn chưa có `where: 'city'` (xem §8); cảnh nào có Westbay thì kể bằng lời.

**Dài bao nhiêu.** 40–52 dòng đánh số (một tập thường 10–12; cuối cùng dài gấp bốn lần), 2–4 người nói, **một câu ý chính** ở đầu, **ba câu hỏi nghe giữa cảnh** (một về con số hay chi tiết nghe được, một về lý do, một về cái gì sắp xảy ra) và **ba lựa chọn** của người chơi, mỗi lựa chọn 3 cách, mỗi cách một câu đáp riêng (điểm 0–25 giống tập thường, không điểm tim vì đã tối đa). Mọi dòng đều đi qua ba bước của tập thường (nghe cả đoạn, từng câu với 1/3 nghĩa, nghe lại liền mạch), nên cả cảnh vẫn là bài nghe thật; lựa chọn thì chỉ đổi lời đáp, không đổi cái gì xảy ra (các nhánh nhỏ có `if`).

**Trả gì.** Hoàn thành lần đầu **+40 xu** (một tập thường +10), ý chính đúng ngay lần nghe đầu **+5**, mỗi dòng hiểu 3/2/1 xu như tập thường (tối đa khoảng 130 xu cho cảnh dài 46 dòng). Một lần duy nhất. Không điểm tim, không "lần nghe đầu" (như mọi tập: `keptOutcome`). Nghe sai đưa vào Ôn tập thẻ `talk:` như tập thường. Tất cả con số là đoán chưa chỉnh (AGENTS §9). **Có một lần nghe lại** ở ngày 7 (ý chính, 3 xu), như `RELISTEN_DAYS` rút còn hai mốc (7, 21).

**Cái gì còn lại.** Không phải chỉ điểm. Mỗi người để lại **một thay đổi nhìn thấy hoặc nghe được, bền** trong thế giới (§6). Nếu không nhìn được thì phải nghe được.

### Khác nhau theo quan hệ

| | Bạn bè | Người yêu (hẹn hò, đính hôn, cưới) | Người cũ |
|---|---|---|---|
| Sự kiện | cùng một sự kiện, cùng cảnh | cùng sự kiện | cùng sự kiện |
| Người chơi ở đâu | người ngoài được tin | **bên cạnh**, cùng chịu cái giá | vẫn có mặt, vì ai đó phải làm chứng |
| Câu mở và đóng | câu của hai người quen | câu mở thay 1–2 dòng, **câu đóng riêng** viết cho từng giai đoạn: hẹn hò (lần đầu, run), đính hôn ("sắp"), cưới ("của mình") | một dòng mở, một dòng đóng, **không có** chạm, tay, hay lời yêu; kết bằng một việc nhỏ (một tin nhắn, một cái gật đầu) |
| Dòng thêm | 0 | 4–8 dòng (đã viết cho Sam: dòng 1, 10, "Stay close", cuộc gọi cuối) | 2 dòng |
| Giọng của người chơi | Puck | **giọng theo giới của người chơi** (Puck khi người chơi là nam, Callirrhoe khi là nữ; chỉ nhân đôi khi cả hai cùng có mặt, xem §7) | như người yêu |
| Đại từ tiếng Việt | tôi / bạn (bà / cháu với Grace) | anh / em theo ai tỏ tình ai | anh / em, nhưng người cũ **không** nói "em ơi", chỉ "em" |

Đặc điểm: quan hệ chỉ đổi **cách hai người đứng với nhau**, không đổi việc xảy ra. Người đã chia tay vẫn có thể được mời nếu điểm còn 2000 (điểm không rơi theo thời gian, §36c), nên bản "người cũ" là bắt buộc, không phải trang trí. Tâm trạng (`mood`) chặn nếu người đó đang giận.

**Hai người không phải bạn đời (Grace, Max):** một bản duy nhất; hai nhánh nhỏ đổi theo fact đã có (`you:garden-helper`, `you:told-max-visit-first`…).

## 3. Quy tắc viết (đã áp dụng ở hai bản đầy đủ)

- Tiếng Anh nói thật, ngắn, có nối âm (gonna, gotta, wanna, "what do you", "got a"), **tránh** các cách viết SAPI đọc sai (`ta`, `ya`, `'n`, `'er`, `'em`, `jus`).
- Không giảng giải, không "trị liệu", không "I feel that…". Chuyện xảy ra qua hành động, và mỗi cảnh có một cái giá cụ thể (tiền, giờ, một bụi hồng, tên trong biên bản).
- Mỗi cảnh có ít nhất một đoạn **nghe thật** mà người chơi phải làm gì đó với nó (số điện thoại bị nhòe, lời kẻ gian ở cửa, lời loa), không phải chỉ nghe thoại để biết.
- Nhân vật phụ mới nói bằng giọng trình duyệt (không clip), đúng quy tắc "người mới nói bằng giọng trình duyệt, cast cũ luôn nói giọng của mình bằng clip".
- Chỉ dùng cái người chơi chắc chắn đã nghe (tập ≤ 7); cái canon thêm ở Westbay thì kể lại ngay trong cảnh.

## 4. Mười ba kiểu truyện (không hai người nào cùng khuôn)

Bảng này đã sửa theo các bản đầy đủ (11 truyện đổi so với đoạn gốc; chi tiết ở §5).

| Người | Kiểu | Hành động chính | Cái giá |
|---|---|---|---|
| **Sam** | cứu một đứa trẻ trước chuyến cuối | gọi điện và nói qua loa | chuyến xe trễ, tên trong biên bản |
| **Grace** | một cái bẫy ở cửa | bà già dụ kẻ lừa đảo | bụi hồng đầu tiên |
| **Tom** | phát thanh trực tiếp | xin bốn nghìn thính giả mười sáu tình nguyện viên | nỗi sợ nói trước đám đông; một người gọi tới thù địch |
| **Lily** | cứu một đàn ong (hướng dẫn thân thể) | giữ hộp, làm theo lời Lily | tấm áp phích thứ ba trễ một tuần |
| **Daniel** | hai bản đọc cùng một trang, so bằng tai | nghe bản bị cắt và chỉ ra cái thiếu (cái ô) | lời đề nghị 5.000 bản và một năm nghỉ |
| **Mia** | giải mã một cuộn băng cũ, ngay ở nhà Mia (Bo mang băng và máy sang) | nghe ra dòng bị mất qua tiếng xì (chữ ẩn) | cuộn băng đứt, bài hát chỉ còn trong giọng cô |
| **Zoe** | chiếu một phim dựng từ dữ liệu của người chơi | xem và quyết định cắt gì | tiền phim tiếp theo; bóng đèn máy chiếu |
| **Kim** | cuộc gọi lúc ba giờ sáng, **chỉ nhận và nghe** | bắt từng chữ số, viết lại | thú nhận lỗi cũ với học trò |
| **Max** | nhận ra một người giữa chợ chỉ bằng giọng | chọn một trong ba giọng | một ngày đóng tiệm (~600 đô), chuyến Brisbane chưa quyết |
| **Leo** | đi qua vịnh trong sương bằng tiếng chuông, rồi một mình với bé Maya | cùng lái xuồng, đếm chuông, nói "I'm not fine" | buổi dựng chợ, cái đèn lồng; Odile chỉ còn cuốn sổ (ghi đúng điều người chơi chọn) |
| **Sarah** | một cuộc họp qua loa, người chơi ghi biên bản | chọn cách viết dòng đầu của biên bản | ông Whitlock; chuyến 4:40 thật |
| **Emma** | chạy bàn một đêm đông, nghe order hét | bắt đúng đĩa không hạt cho một đứa trẻ | mẻ bánh cuối, chín mươi đô hoàn lại |
| **Ben** | dịch tiếng công sở lịch sự ra lời thường | hiểu "variance in the receivables" | Frank bán hộp Captain Biscuit số một |

## 5. Mười ba đoạn truyện

Mỗi người có một bản đầy đủ riêng. Mỗi đoạn dưới đây là hai dòng; mở file để đọc cả cảnh.

| Người | File | Hai dòng |
|---|---|---|
| Sam | [gold10-sam-draft.md](gold10-sam-draft.md) | Chuyến cuối: Sam gọi và nói qua loa để cứu một đứa trẻ. Giá: chuyến xe trễ, tên trong biên bản. |
| Grace | [gold10-grace-draft.md](gold10-grace-draft.md) | Ấm nước đang sôi: bà dụ một kẻ lừa đảo ở cửa. Giá: bụi hồng đầu tiên. |
| Tom | [gold10-tom-draft.md](gold10-tom-draft.md) | Mười phút trực tiếp: Tom phải xin bốn nghìn thính giả mười sáu tình nguyện viên; đóng băng, một người gọi thù địch. Kết khi nhạc cắt ngang, mười một tên. |
| Lily | [gold10-lily-draft.md](gold10-lily-draft.md) | Đàn ong: sáng thứ Bảy, đàn ong đậu băng ghế, người chơi giữ hộp. Lily lỡ tấm áp phích thứ ba. Kết: "Help me carry this. Slowly." |
| Daniel | [gold10-daniel-draft.md](gold10-daniel-draft.md) | Trang chín mươi: nhà xuất bản đề nghị 5.000 bản nếu cắt trang cái ô; người chơi nghe bản đã cắt và nói cái thiếu. Daniel từ chối; Mia gõ cửa và anh mở rộng cánh cửa. |
| Mia | [gold10-mia-draft.md](gold10-mia-draft.md) | La la la: Bo mang sang nhà Mia một cuộn băng chỉ phát được một lần; người chơi giải mã dòng bị mất qua tiếng xì (chữ ẩn). Băng đứt, Mia hát dòng đó một mình. |
| Zoe | [gold10-zoe-draft.md](gold10-zoe-draft.md) | Bản dựng thô: cô chiếu phim làm từ dữ liệu của người chơi; có cảnh Max, bốn trạng thái của drama. Bóng đèn nổ; kết bằng việc cô đưa đèn pin rồi leo lên tháo bóng. |
| Kim | [gold10-kim-draft.md](gold10-kim-draft.md) | Từng chữ số: Nell gọi lúc 3:04, "fifteen hay fifty"; Kim chỉ nghe và bắt đọc từng số. Kết bằng "I'm listening." |
| Max | [gold10-max-draft.md](gold10-max-draft.md) | Nhận ra bằng tai: tìm Dev giữa chợ theo ba dấu hiệu giọng. Dev báo chuyển tới Brisbane; Max chưa quyết. Dòng mở và đóng đổi theo bốn trạng thái drama. |
| Leo | [gold10-leo-draft.md](gold10-leo-draft.md) | Anh không ổn: Odile hủy chuyến, đưa xuồng cho Leo; anh lái, người chơi đếm chuông, anh nói "I'm not fine" lần đầu. Ở cửa nhà Nora anh nhận bé Maya lần đầu một mình. Kết bằng một hành động. |
| Sarah | [gold10-sarah-draft.md](gold10-sarah-draft.md) | Biên bản: Sarah từ chối nhận lỗi 400 cái ghế của Whitlock trước hội đồng; người chơi ghi biên bản. Kết: cô đi chuyến 4:40 thật. **Đã đổi** (bỏ "sửa tên thị trấn": canon không có tên đó). |
| Emma | [gold10-emma-draft.md](gold10-emma-draft.md) | Bàn bốn không hạt: một đêm đông khách, người chơi chạy bàn, nghe order để đặt đúng đĩa cho một đứa bé dị ứng. Con dao dính hạt; kết bằng câu của người chơi. **Đã đổi** (bỏ "cánh cửa vàng" ở Westbay, cần máy móc mới). |
| Ben | [gold10-ben-draft.md](gold10-ben-draft.md) | Sổ nợ: Colin kiểm toán, nói tiếng công sở; người chơi dịch ra lời thường; Frank bán hộp Captain Biscuit số một để trả 1.140 đô. "You're the other one." **Đã đổi hoàn toàn** (bỏ "Hết hàng", dễ thành hài). |

## 6. Cái gì còn lại (một thay đổi bền cho mỗi người)

Lấy từ phần "Cái gì còn lại" của từng bản đầy đủ.

| Người | Nhìn thấy | Nghe thấy |
|---|---|---|
| Sam | thẻ "Lost? Sit here" và móc áo mưa vàng ở bến số bốn | giọng Sam trên loa mỗi tối khoảng 22:10 |
| Grace | thẻ "ask for a badge" trên bảng Tom; bụi hồng thấp, một nụ | "Who is it?" ở cửa; tay băng ba ngày |
| Tom | danh sách đủ hai mươi tên trên bảng thông báo | giọng Tom trên Bay FM một phút mỗi Chủ nhật ~19:55 |
| Lily | thùng tổ ong nhỏ cạnh băng ghế; sạp hũ mật "Gran & Lily" | tiếng vo ve gần băng ghế |
| Daniel | cuốn sách của Harbour Press (trang 90 nguyên) trên kệ trường; tờ "Page ninety. Read aloud. Nobody laughs." | Daniel đọc trang 90 ở câu lạc bộ mỗi tối thứ Năm ~20:00 |
| Mia | cuộn băng đứt dán keo sau quầy Bo's; đèn hiên bật suốt đêm trước nhà cô | Mia hát "I'm gonna leave the porch light on" thay "la la la" |
| Zoe | tấm áp phích có tên người chơi (hoặc không, nếu chọn "cắt"); tấm biển "No show Friday. Bulb." | chín mươi giây cuộn một từ loa sảnh |
| Kim | tờ "Night line: ring and say the digits one at a time" ở cửa phòng khám | Kim đọc mọi con số từng chữ số; thỉnh thoảng điện thoại reo lúc ba giờ |
| Max | ghế thứ hai và tai nghe thứ hai trong tiệm | tiếng game Chủ nhật ~21:00 vọng từ tiệm |
| Leo | cột đèn trống rồi đèn hoa hướng dương mới trên cột đèn quảng trường | một tiếng chuông mỗi sáng sương |
| Sarah | chồng bốn mươi cái ghế gấp trước văn phòng | Sarah rời văn phòng đúng 4:40 thứ Sáu; "I said no on Friday…" |
| Emma | thẻ của bà "Wash the knife between the cakes" trên tường; biển "Allergies? Ask. We'll say it twice." ở cửa | chào mới của Emma; Tess ở Westbay nhận lát bánh thứ mười hai |
| Ben | kệ trống có mẩu giấy "Captain Biscuit. Out on loan."; cuốn vở nợ nằm trong ngăn kéo, bìa "PAID" | Ben không còn đùa ở quầy; chào mới của Frank khi xuống |

Những thay đổi này là **đề xuất**; mỗi cái cần kiểm tra mô hình / sân khấu 3D có cho phép không. Nếu không làm được cái nhìn thì phải còn cái nghe (không bao giờ chỉ điểm).

## 7. Clip (đếm từ bảng của từng bản; chưa tạo)

Đếm bằng script từ các hàng đánh số, lựa chọn, câu đáp và bảng thế giới (bản bạn bè), cộng tay các dòng biến thể (người yêu / người cũ). Không tính: nhân vật mới (giọng trình duyệt) và người Westbay có sẵn (`†`, tùy `cityVoices`). Con số của Sam là đếm tay cũ.

| Người | Tổng | Ghi chú |
|---|---|---|
| Sam | **84** | Sam 37, bạn Puck 14, biến thể người yêu 9 + 15 (Callirrhoe), người cũ 2, thế giới 7 |
| Grace | **63** | Grace 41, bạn 17, thế giới 5 |
| Tom | **68** | Tom 46, bạn 10 + 10 Callirrhoe, Emma + Ben 2 (chỉ bạn bè: 49) |
| Lily | **66** | Lily 52, bạn Puck 12, Emma + Ben 2 (chỉ bạn bè: 57) |
| Daniel | **76** | Daniel 44, bạn 14 Puck + 14 Callirrhoe + 1, Mia + Ben 3 (chỉ bạn bè: 50) |
| Mia | **55** | Mia 42, bạn Puck 11, Emma + Ben 2 (chỉ bạn bè: 49) |
| Zoe | **90** | Zoe 71, Max 3, bạn 15, Emma 1 |
| Kim | **58** | Kim 46, bạn 10, Grace + Emma 2 (chỉ bạn bè: 50) |
| Max | **71** | Max 60 (bốn bộ mở/đóng; một người chơi nghe khoảng 45), bạn 9, Ben + Tom 2 |
| Leo | **62** | Leo 33, bạn 13 Puck + 14 Callirrhoe, Tom + Emma 2 (chỉ bạn bè: 45) |
| Sarah | **40** | Sarah 29, bạn Puck 9, Ben + Emma 2 (chỉ bạn bè: 32) |
| Emma | **62** | Emma 45, bạn Puck 15, Tom + Ben 2 (chỉ bạn bè: 58) |
| Ben | **38** | Ben 26, bạn Callirrhoe 10, Tom + Emma 2 (chỉ bạn bè: 35) |
| **Tổng** | **833** | trước đây ước 960 |

**Sửa quy tắc giọng người chơi (§2):** giọng thứ hai (Callirrhoe) chỉ cần với người chơi nữ (Leo, Ben, Sam, Tom, Daniel). Với Emma, Mia, Sarah, Kim, Lily, Zoe người chơi luôn là nam nên Puck một giọng, không nhân đôi. Ben luôn là Callirrhoe (không có bản Puck). Bản đầu của overview nhân đôi cho cả mười người, nên ước tính cũ quá cao.

Theo `--bundle` (5 clip một yêu cầu, 10 yêu cầu một ngày, tức 50 clip một ngày): khoảng 17 ngày. Tao không chạy gen. Dòng của người chơi dùng chung với các cảnh khác khi trùng chữ (số thật sẽ thấp hơn một chút).

## 8. Chỗ tao không chắc

- **Dòng ẩn chữ (mới, 2026-12-17):** ở Mia (dòng 16, 24), Max (14, 16, 19), Emma (13, 17), Leo (tiếng chuông), Daniel (17) người chơi phải bắt được cái gì đó bằng tai, nên tên người nói, chữ và nghĩa không hiện trước khi trả lời (màn hình chỉ hiện "♪ …"), mở ra sau đó. Cần một động cơ giấu chữ trong tập; tao chưa kiểm xem `episodes` hiện tại có làm được không. Nếu không, đó là máy móc mới (nhỏ).
- **Khuôn dài.** 40–52 dòng gấp bốn lần tập thường; có thể quá dài cho một lần ngồi.
- **Máy móc Westbay (đã kiểm code):** `romance.ts mapped()` chỉ chơi bước tình cảm của **người Westbay** ở Westbay. Tập riêng của cư dân thị trấn **chưa có** `where: 'city'` (docs/town.md §9: `setting` chỉ trong thị trấn). Mọi bản đặt cảnh trong thị trấn: Mia (Bo mang băng sang nhà cô), Leo (Odile, Nora lên quảng trường / "ở cửa" do kể), không cảnh nào được vẽ bằng lời kể thay cho một nơi thật. Vài người Westbay (Bo, Nora, Colin, Frank, Dev, Odile) xuất hiện ở thị trấn: mới, mày xem có ổn không.
- **Ngoại lệ cổng tâm trạng của Max:** quy tắc §2 là không mời người đang giận; tao bỏ cổng đó cho Max vì truyện của anh là nhờ người anh không muốn nhờ. Mày duyệt.
- **Bốn trạng thái của Max và Zoe** dùng sổ drama (§43) theo tài liệu; tao chưa mở `maxDrama.ts` / `progress.ts` để khớp tên sự kiện và field. Cần kiểm trước khi code.
- **Hai bản có điện thoại** (Sam và Kim): khác nhau (Kim chỉ nghe, đọc từng số; Sam gọi). Nếu mày vẫn thấy trùng, đổi Kim sang buổi dạy thứ Năm bị gián đoạn.
- **Kết thúc từng bản đã đa dạng** (Sam loa, Grace cửa, Tom nhạc cắt, Lily "carry this", Daniel cửa không khóa, Mia hát một mình, Zoe "Not yet", Kim "I'm listening", Max câu khô, Leo tiếng chuông, Sarah "Come on", Emma câu của người chơi, Ben "Good evening"). Vài bản vẫn kết bằng giọng nhẹ.
- **Frank bán hộp Captain Biscuit** (Ben) phá chi tiết canon "duy nhất không bán": cần mày duyệt riêng.
- **Tên bịa** (mỗi file có danh sách): Owen, Ted (chồng Grace), Mrs Ames, nhà Pike, "Bay Water Board", Bert, Ines, Mr Dunne, Ms Pruitt, Harlow & Reed, Mrs Doyle, Mr Aldous, Pip, Ms Hargreave, Mr Dunmore, Ms Okoro, Mrs Pell, Old Rafe, Dev (dạng nói trong cảnh chợ).
- **Tập 10 tim cho người đã chia tay:** điểm không rơi theo thời gian nên người cũ vẫn có thể đạt 2000; mỗi bản có biến thể người cũ ngắn.
- **Thay đổi bền (§6)** là đề xuất, chưa kiểm khả năng của sân khấu.

## 9. Thứ tự gợi ý nếu mày duyệt

Tao thấy tốt nhất là Mia, Leo, Kim, Sarah; yếu nhất là Ben (đã sửa, vẫn cần mày duyệt hộp Captain Biscuit) và Emma. Viết code theo thứ tự Sam, Grace (đã có khuôn), rồi Tom, Lily, Daniel, Mia, Zoe, Kim, Max, Leo, Sarah, Emma, Ben.
