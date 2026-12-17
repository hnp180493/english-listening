# 10 tim vàng: tổng quan, tập riêng của 13 cư dân (nháp, chờ owner duyệt)

Chưa viết code, chưa tạo clip, không đụng key. Hai bản đầy đủ: [Sam](gold10-sam-draft.md) (người có thể là bạn đời) và [Grace](gold10-grace-draft.md) (người không thể). 11 người còn lại chỉ có một đoạn truyện ở §5, để owner chọn cái nào được viết đầy đủ.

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

**Ở đâu.** Tại chỗ của người đó, đúng nơi truyện cần (cửa, phòng, ngoài trời) như `setting` của một tập thường; ba người có cảnh phụ ở Westbay được ghi trong §5 (Emma, Leo, Mia) và đó là điều phải kiểm với `where: 'city'` của các mùa truyện.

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
| Giọng của người chơi | Puck | **giọng theo giới** (Puck cho 6 người nữ, Callirrhoe cho 5 người nam) | như người yêu |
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

| Người | Kiểu | Hành động chính | Cái giá |
|---|---|---|---|
| Emma | tiếp quản một căn phòng trong một đêm | nấu cả thực đơn của bà trong phòng cũ | đóng quán đúng tối thứ Sáu |
| Mia | trình diễn trước đám đông | hát lời mới của mình lần đầu | quay lại nhìn người cô trốn |
| Sarah | tự bào chữa trước hội đồng | sửa sếp trước mặt cả hội đồng | chức vị và sáu tháng thử việc |
| Kim | một cuộc gọi lúc ba giờ sáng | bắt từng chữ số, nghe đúng | thú nhận sai sót cũ với học trò |
| Lily | cứu một đàn ong | bắt đàn ong trong hai mươi phút trước phiên chợ | giờ làm việc ngày đầu |
| Zoe | chiếu riêng một bộ phim | cắt một phim từ những ngày của người chơi | hết tiền cho phim tiếp theo |
| Leo | một chuyến đi trong sương | qua vịnh bằng phà không bị hủy | mất buổi dựng chợ, và lời hứa |
| Ben | một ngày bán hàng mất kiểm soát | cả thị trấn xô vào cửa hàng | hết sạch hàng, bán sát giá vốn |
| **Sam** | cứu một đứa trẻ trước chuyến cuối | gọi điện và nói qua loa | chuyến xe trễ, tên trong biên bản |
| Tom | phát thanh trực tiếp | đọc sổ đồ thất lạc 10 phút trên đài | đứng trước cả thị trấn |
| Daniel | một lời đề nghị | bỏ trang chín mươi để được in nhiều | cuốn sách của mình |
| **Grace** | một cái bẫy ở cửa | bà già dụ kẻ lừa đảo | bụi hồng đầu tiên |
| Max | tìm một người chỉ bằng tai | nhận ra Dev giữa chợ đêm bằng giọng | chuyến về Brisbane, và một ngày đóng cửa |

## 5. Mười ba đoạn truyện

Mỗi đoạn: **chuyện**, **cái giá**, **chỉ xảy ra với người này vì…**, **bản người yêu / người cũ khác ở đâu**.

### Emma (cafe, Aoede): "Cánh cửa vàng"
Ông thợ khóa kế bên bà của Emma ngày xưa (cửa vàng, quán của bà Emma, giờ là tiệm đánh chìa khóa, đối diện xe của Tess ở Westbay) sắp về hưu; thứ Hai căn phòng thuộc về một chuỗi. Ông cho Emma mượn đúng một đêm. Emma **đóng quán đúng tối thứ Sáu**, đêm đông khách nhất tuần (tiệc bữa tối thứ Sáu của quán), để nấu thực đơn của bà trong cái bếp cũ hay xả khói, mười sáu chỗ ngồi, một mình với người chơi là tay phụ. Cái lò xả khói giữa chừng. Cô đọc công thức trên tấm thẻ bà viết tay mà **người chơi đã hứa giữ bí mật** (`you:keeps-recipe`). Giá: một tối thu nhập và một lời thú nhận: cô không đủ tiền thuê cả hai chỗ. **Chỉ xảy ra với Emma** vì bánh chanh, "ly latte thứ một trăm", quán của bà, và lời hứa giữ bí mật của người chơi. Người yêu: người chơi rửa bát, và Emma đưa cả thẻ công thức; người cũ: cô nhờ vì người chơi là người duy nhất biết công thức.

### Mia (friend, Leda): "Số bốn mươi hai"
Thứ Năm ở Bo's (karaoke, Westbay), bài số 42 của Mia. Jonah (người bạn ban nhạc cũ) từng chơi đệm vô hình ở phía sau rồi đi trước khi cô quay lại (canon, `docs/city.md` §11). Bo giữ một đoạn thu bài hát chưa xong của Jonah. Tối nay Bo bật nó dưới 42, và Mia phải quyết định: hát **lời cô tự viết thêm cho đoạn bài thiếu** lần đầu trước cả phòng, và **quay lại nhìn** thay vì trốn. Cái giá: lời cô giữ kín, hai năm, và người đứng ở cuối phòng. Cô đã khóc suốt các phim, giờ không được khóc. **Chỉ Mia** vì karaoke, số 42, Jonah, ba mươi cái khăn quàng (một cái cô trao cho người chơi), bài phát biểu đám cưới của chị (cô đã tập với người chơi: `you:speech-help`). Người yêu: Mia giới thiệu người chơi với Jonah "this is…"; người cũ: cô nhờ người chơi đứng chỗ cô không nhìn thấy.

### Sarah (office, Sulafat): "Một ngày Whitlock sai tên"
Ông Whitlock xuống thị trấn kiểm tra văn phòng sau sáu tháng (hội đồng cho sáu tháng, `docs/city.md` §11). Ông đã gọi thị trấn bằng 37 cái tên sai (Hana giữ danh sách). Ở buổi họp, Sarah phải trình bày văn phòng **trước hội đồng**, và Sarah sẽ **sửa tên thị trấn của ông trước cả bàn** (lần đầu tiên trong tám năm cô sửa sếp), nếu không thì không ai nghe số liệu của cô. Cái giá: phiếu của hội đồng. Người chơi là người khách hàng đầu tiên của văn phòng, được yêu cầu làm chứng; một câu nói sai là mất. **Chỉ Sarah** vì tám năm "không bao giờ nói không", sổ tay (trang đỏ cho lúc hoảng), chiếc ghế bàn mới, hai chiếc bàn đẩy lại. Người yêu: Sarah mời người chơi ngồi ghế thứ hai; người cũ: người chơi chỉ là nhân chứng.

### Kim (clinic, Despina): "Ba giờ sáng, số máy"
Ba giờ bốn phút, số trên bảng phòng 204 reo ở phòng khám nơi Kim ngủ sau ca. Nell (học trò đầu tiên của cô, người không đọc nổi chữ cô) gọi từ ca đêm: một liều thuốc, và cô nghe lờ mờ "fifteen" hay "fifty". Kim đã sai đúng chuyện này một lần (canon), nên bây giờ cô bắt Nell đọc **từng chữ số một**, và người chơi, vì ở đó, là đôi tai thứ hai ghi lại. Kim phải nói với Nell: **đánh thức bác sĩ trực**, và tự nhận phần mình. Giá: Kim phải thú nhận lỗi cũ với một học trò. **Chỉ Kim** vì ba giờ sáng, chữ số, nghề suýt bỏ. *Lưu ý:* cuộc gọi là kiểu của Sam; khác ở chỗ Kim **nhận** và chỉ **nghe**; nếu mày thấy trùng, đổi Kim sang "buổi dạy đầu tiên ngày thứ Năm bị gián đoạn" (xem §8).

### Lily (park, Achernar): "Đàn ong"
Sáng chợ phiên (thứ Bảy), một đàn ong đậu lên băng ghế cạnh luống hướng dương. Người bán hàng muốn xịt. Lily đã học từ bà (người nuôi ong, `park:raised-by-grandma`) cách bắt đàn nhưng **chưa từng làm một mình**. Hai mươi phút trước khi hàng rào mở, với người chơi cầm cái hộp. Giá: cô bỏ giờ làm ngày đầu ở chỗ mới (ba tấm áp phích chợ đêm chưa viết xong). Đàn ong ở lại công viên. **Chỉ Lily** vì bà, mật ong trong mọi thứ, Pip, hướng dương, hai mươi phút cuối. Người yêu: người chơi giữ hộp, tay cô phủ lên tay; người cũ: cô nói "đứng yên, đừng làm gì cả".

### Zoe (cinema, Zephyr): "Phim của một người xem"
Rạp trống lúc mười một giờ khuya. Zoe cho người chơi xem **bản dựng thô** của một phim cô làm bằng những gì người chơi đã làm ở thị trấn (các dòng nghe đã hiểu, các lựa chọn; kỹ thuật: lấy từ `town-progress`). Cô chưa từng cho chủ thể xem trước. Nếu người chơi nói "cắt" cảnh nào thì cô cắt. Cái giá: cô đã dùng **toàn bộ tiền dành** cho phim tiếp theo để dựng cái này. Và một cảnh có Max. **Chỉ Zoe** vì nỗi sợ cho người khác xem, phim ngắn, buổi ra mắt, bốn mươi sáu người trong bốn mươi ghế. Người yêu: người chơi ngồi cạnh trong hàng sáu; người cũ: hàng khác, và cảnh có Max được cắt hay không là quyết định của người chơi.

### Leo (square, Fenrir): "Chuyến phà thứ 11.013"
Sáng thứ Bảy sương dày, xe số chín bị hủy (Sam), Leo đã hứa với Nora trông bé Maya lần đầu một mình để Nora và Theo đi. Cầu phà của Captain Odile **chưa bao giờ hủy chuyến** (11.012 chuyến). Leo và người chơi đi phà trong sương, Odile không muốn chạy, và Leo phải xin bà. Giá: buổi dựng chợ lúc bảy giờ (Tom lo thay), lời hứa với Maya và nỗi sợ nước của Leo. **Chỉ Leo** vì "nhà là người cần anh vào thứ Ba" của Grace, tuyến thứ Bảy, cháu gái. Người yêu: người chơi nắm tay lái cùng; người cũ: ngồi ở cuối phà.

### Ben (shop, Charon): "Hết hàng"
Ben treo biển "Everything must go" như trò đùa (nó là một câu đùa cho FreshWay mùa xuân tới). Thị trấn tin thật, và **cả ngày** người ta ùa vào: Grace lấy ổ bánh mì cuối, Daniel cần bánh mì cho câu lạc bộ, Tom cần bánh mì buổi sáng, Max đặt cả thùng mì cay, Leo cần... cùng một món. Người chơi đứng quầy; mỗi lựa chọn (ai lấy món cuối) là một lựa chọn thật. Giá: cuối ngày kệ trống, bán sát giá vốn, và bố Frank sẽ xuống. **Chỉ Ben** vì cả "trò đùa" lẫn kệ hàng, chuyến thăm bố, FreshWay. Người yêu: người chơi đứng sau quầy; người cũ: Ben nhờ làm thu ngân.

### Sam (station, Algenib): "Chuyến cuối" — đã viết đầy đủ
Xem [gold10-sam-draft.md](gold10-sam-draft.md).

### Tom (board, Umbriel): "Mười phút trực tiếp"
Chủ nhật, Marcus mời Tom đọc **sổ đồ thất lạc của Pete** (Tom thích đọc nó) trực tiếp trên Bay FM, mười phút. Tom nói "không". Người chơi ngồi cạnh trong buồng thu. Giữa chừng Tom đọc tới một dòng lạ: "Found: one drawing of a bus, signed T., aged nine" (Marcus giữ bức vẽ từ lá thư đầu tiên và đã gài vào sổ). Cái giá: mười phút trước cả thị trấn và cả những người nghe Westbay; Tom có thể đứng im. **Chỉ Tom** vì sợ nói trước đám đông, nhà chuyển mỗi năm, sổ tay, Marcus, bức vẽ cái xe buýt. Người yêu: người chơi cầm bút để anh có cái nhìn; người cũ: ngồi ngoài buồng, nhìn qua kính.

### Daniel (school, Iapetus): "Trang chín mươi"
Thứ Tư ở hiệu sách Westbay, một nhà xuất bản lớn đề nghị in **5.000 bản** nếu bỏ trang chín mươi (trang cái ô, chiếc ô quên trên chuyến phà mười giờ bốn mươi, Claire đã đọc lên băng) vì "không hợp thể loại". Người chơi là người đầu tiên đọc ("For the one who listened"); ông hỏi, không phải xin lời khuyên, mà muốn nghe người chơi đọc lại trang đó thành tiếng. Giá: tiền và sự nổi tiếng, hoặc cuốn sách nguyên vẹn. **Chỉ Daniel** vì mười hai năm, sổ tay, Harbour Press chỉ in ba trăm. Người yêu: ông hỏi thẳng "would you be sorry?"; người cũ: ông chỉ nhờ đọc.

### Grace (home, Gacrux): "Ấm nước đang sôi" — đã viết đầy đủ
Xem [gold10-grace-draft.md](gold10-grace-draft.md).

### Max (phone, Orus): "Tìm bằng tai"
Sáu năm chơi với Dev mỗi tối Chủ nhật, chưa từng gặp (canon). Dev báo: "Saturday, the night market. You'll know me by my voice." Max đóng tiệm **cả ngày thứ Bảy** (mất doanh thu ngày đó) và đưa người chơi đi cùng; giữa biển người chỉ có giọng. Người chơi là đôi tai thứ hai (nhận ra một giọng qua ba câu nói to trong chợ). Dev có tin riêng: anh sắp chuyển tới Brisbane tháng Ba (nơi Max chưa quyết). Giá: Max phải trả lời có về hay không, hoặc ít nhất không phải đùa. **Chỉ Max** vì Dev, cái radio của bà, Brisbane, tiệm điện thoại. Chỉ một bản (không phải bạn đời; Max là người của Zoe).

## 6. Cái gì còn lại (một thay đổi bền cho mỗi người)

| Người | Nhìn thấy | Nghe thấy |
|---|---|---|
| Emma | cánh cửa quán đổi sang màu vàng; "Grandma's table" mỗi thứ Sáu đầu tháng | biển "Closed" thành "Gone to Grandma's" (một dòng chào mới) |
| Mia | số 43 ở Bo's có tên cô (đoạn lời mới) | cô ngân nốt đoạn đó khi gặp |
| Sarah | tên thị trấn được viết đúng trên bảng, bàn thứ hai trên tầng | câu chào "Branch office. Not Old Bridge." |
| Kim | tấm bảng 204 viết "digit by digit" bằng chữ đọc được | cách đọc số của cô trong mọi cuộc nói chuyện, từng chữ số |
| Lily | tổ ong ở công viên cạnh luống hướng dương | tiếng vo ve gần băng ghế; hũ mật nhãn tay của cô ở chợ |
| Zoe | tấm áp phích phim có tên người chơi trong credits; phim chạy ở sảnh | tiếng giọng người chơi từ loa ở sảnh |
| Leo | một đèn lồng treo thường trực ở bến phà | tiếng còi Odile ở quảng trường mỗi sáng thứ Bảy |
| Ben | kệ "Captain Biscuit" trong cửa hàng; biển "Everything must go" thành kỷ niệm | một dòng chào mới của Frank khi xuống |
| **Sam** | thẻ "Lost? Sit here" và móc áo mưa vàng ở bến số bốn | **giọng Sam trên loa mỗi tối** |
| Tom | bức vẽ cái xe buýt ghim trên bảng thông báo | giọng Tom trên Bay FM một phút mỗi Chủ nhật |
| Daniel | cuốn sách bản mới (trang 90 nguyên) trên kệ trường, lời đề của người chơi | Daniel đọc trang 90 ở câu lạc bộ mỗi tối thứ Năm |
| **Grace** | thẻ "ask for a badge" trên bảng Tom; bụi hồng thấp, một nụ | "Who is it?" ở cửa; tay băng ba ngày |
| Max | ghế thứ hai trong tiệm | tiếng game khi Dev vào đêm Chủ nhật |

Những thay đổi này là **đề xuất**; mỗi cái cần kiểm tra mô hình / sân khấu 3D có cho phép không (đổi màu cửa, treo đồ, đặt thẻ). Nếu không làm được cái nhìn thì phải còn cái nghe (không bao giờ chỉ điểm).

## 7. Clip (ước tính, chưa tạo)

Đếm thật chỉ làm cho hai bản đầy đủ (từ bảng); 11 người còn lại là ước lượng theo quy mô của Sam / Max.

| Người | Clip | Ghi chú |
|---|---|---|
| Sam | **84** | đếm từ bản nháp: Sam 37, bạn Puck 14, biến thể người yêu 9 + 15 (Callirrhoe), người cũ 2, thế giới 7 |
| Grace | **63** | Grace 41, bạn 17, thế giới 5 |
| Max | khoảng 60 | một bản, người nói hai giọng thật (Max, Dev trình duyệt) |
| 10 người còn lại (Emma, Mia, Sarah, Kim, Lily, Zoe, Leo, Ben, Tom, Daniel) | khoảng 75 mỗi người = 750 | người đó 40, người chơi 14 + 14 (hai giọng) + biến thể 8–10 + thế giới 5 |

**Tổng ước tính: khoảng 960 clip** (84 + 63 + 60 + 750). Theo `--bundle` (5 clip một yêu cầu, 10 yêu cầu một ngày): khoảng 19 ngày. Tao không chạy gen. Dòng của người chơi dùng chung với các cảnh khác khi trùng chữ.

## 8. Chỗ tao không chắc

- **Khuôn dài.** 40–52 dòng gấp bốn lần tập thường; có thể quá dài cho một lần ngồi. Nếu mày muốn ngắn, cắt phần "A. Băng ghế" của Sam (giữ phần cuộc gọi, loa).
- **Hai bản có điện thoại** (Sam và Kim) và hai bản có kẻ xấu cụ thể (Grace, Daniel tạm không). Nếu mày thấy Kim trùng Sam, đổi Kim sang một cảnh trong phòng 204: buổi dạy đầu tiên bị học trò hỏi một câu cô không trả lời được, giữa lúc có người ngất ở hành lang. Tao thích cuộc gọi hơn vì chữ số là lỗi cũ có thật của cô.
- **Max đã có "drama Max" (§43)** và truyện của anh với Zoe; tao tránh Zoe, dùng Dev. Nếu muốn tập 10 tim của Max ở tuyến Zoe thì đổi.
- **Bốn tập chạy ở Westbay** (Emma, Mia, Leo, Daniel, một phần Max). Canon cho phép nhiều ngày của họ ở thành phố, nhưng cơ chế `where: 'city'` của tập riêng chưa có; cần kiểm trước khi chọn. Nếu không, đổi chỗ về thị trấn (Emma ở quán thật, Mia ở nhà, Leo ở quảng trường).
- **Tên bịa** (từng file ghi rõ): Owen, Ted (chồng Grace), Mrs Ames, nhà Pike, "Bay Water Board".
- **Tập 10 tim cho người đã chia tay:** vì điểm không rơi theo thời gian, người cũ vẫn có thể đạt 2000. Mỗi bản có biến thể người cũ ngắn; nếu mày muốn người cũ không được mời thì đây là chỗ cắt, không ảnh hưởng gì các bản khác.
- **Thay đổi bền (§6)** là đề xuất, chưa kiểm khả năng của sân khấu.
- **Tim 10 vàng là giới hạn giữa tập thường và tập này.** Cảnh nào cũng dùng canon của tập 1–7 và chỉ kể lại phần canon Westbay; nếu người chơi chưa vào Westbay thì không cần biết gì hơn.

## 9. Thứ tự gợi ý nếu mày duyệt

Sam, Grace (đã viết), rồi Tom, Lily, Daniel, Mia (tao thấy truyện tốt nhất), Zoe, Kim, Max, Leo, Sarah, Emma, Ben (yếu nhất, dễ thành hài).
