# Westbay: mạng quan hệ giữa người với người

Chủ app (2026-12-10): "không chỉ là đi theo từng nhân vật mà còn là tương tác và mối quan hệ giữa các nhân vật, các
event". File này là sổ cái của mạng đó: ai quen ai, quen thế nào, quan hệ đổi ra sao và ở nhịp truyện nào, những đêm
nhiều người cùng có mặt. Viết mới hay sửa một cảnh có hai người Westbay trở lên thì đọc mục của cặp đó trước.

Nguồn (canon): docs/city.md (C:dòng), docs/gta-story*.md, docs/portraits/westbay/*.md, `src/core/town/cityPeople.ts`
(`tie:`), các cảnh trong `src/data/city/`, tám tuyến tình cảm `src/data/city/romance/*.ts` (chỉ đọc, phiên khác giữ).
Ghi chép thô của lần đọc canon (~190 cặp, kèm số dòng): `westbay-ties-raw.md` trong thư mục ghi chú chung của các
phiên, không nằm trong repo. Chỗ nào file này lệch canon thì canon thắng, rồi sửa file này.

Quy ước: **gđ** = gia đình, **bạn**, **đồng nghiệp**, **nợ**, **bí mật**, **đối thủ**. "→ đổi ở" = nhịp truyện làm
quan hệ đó thay đổi.

## 1. Các cụm người

| Cụm | Người | Nơi |
|---|---|---|
| Nhà ga | Rico, Mrs Okafor, Pete, Tess | Central Station, bãi taxi, xe cà phê |
| Chợ (Market St) | Nora, Theo, Frank, Poppy (+ Dot), Gianna, Hal, Amira, Jonah | Sunflower Corner, Twin Ovens, nhà hàng Ý, quầy cá, sạp gia vị |
| Phố nghệ thuật | Iris, Wren, Claire, Kit, Bo, Dana | Lumen, Harbour Press, Bay FM, quán karaoke của Bo |
| Văn phòng | Priya, Vivian, Mr Whitlock, Hana, Colin, Dev | Meridian, Loom, FreshWay |
| Bệnh viện, đại học | Dr Osei, Bridget, Nell, Prof Adeyemi, Mr Finch, Yuki | |
| Bến cảng | Jun, Marcus, Captain Odile, Gus, Mei, Sol, Fay | sạp sửa đồ, sân khấu, phà, chòi gác, chợ đêm, vòng đu quay |
| Truyện chính | Duncan Kemp, Shona, Mrs Delaney, Mrs Vane, Crane, Mr Ashby, Lyle Penn | Bayline, Ban quản lý cảng (Harbour Trust) |

Ba cụm gần như không chạm nhau trong canon cũ: bệnh viện ↔ chợ, văn phòng ↔ phố nghệ thuật, đại học ↔ bến cảng. Truyện
chính và ba sự kiện chung (§5) là chỗ các cụm gặp nhau.

## 2. Các cặp trong Westbay

### 2a. Gia đình, vợ chồng

| A | B | Quan hệ | Chi tiết | → đổi ở |
|---|---|---|---|---|
| Nora | Theo | vợ chồng | con gái Maya (3 tháng); Theo nghỉ phép rồi quay lại ca phà đêm | `storm`: Theo kẹt trên phà, Nora chờ ở chòi Gus |
| Poppy | Dot | chị em sinh đôi | Poppy nói ở quầy, Dot làm bánh trong bếp, chỉ nghe tiếng | `gatehouse-2`: Dot để bột trong căn phòng từng cho Shona thuê |
| Rico | Auntie Rosa | cháu/dì | mẹ của Sam; không bao giờ nói | |

### 2b. Bạn bè, hàng xóm, khách quen

| A | B | Quan hệ | Chi tiết | → đổi ở |
|---|---|---|---|---|
| Nora | Amira | bạn từ hồi đi học | Amira tới lớp năm 11 tuổi, chưa biết tiếng Anh; Nora ngồi cạnh, chia nửa hộp cơm (cô Long) | `storm-1`: Amira không cho Nora đi một mình; Act II gọi điện góp tiền: Amira giật máy cảm ơn (nếu bạn đang yêu Amira) |
| Amira | Hal | sạp cạnh nhau | đá của Hal nhỏ vào quế của cô; gửi khách cho nhau | |
| Amira | Gianna | mối hàng | Amira bán nghệ tây cho Gianna; thứ Ba nào Gianna cũng la giá rồi cho ăn | |
| Hal | Frank | trêu nhau | Hal chọc Frank hỏi khách cùng một câu | |
| Frank | Poppy | hàng xóm | bánh cuộn phô mai mỗi sáng sáu năm | |
| Poppy | Gianna | mối hàng | 12 ổ bánh mì đi đầu tiên | |
| Poppy | Nora | chủ nhà | căn hộ trên tiệm bánh (Nora giữ cho Leo, rồi cho hai cô giáo thuê) | |
| Jonah | Gianna | người nuôi | chơi trước cửa sổ, được trả bằng mì; tám năm nghe nửa bài hát dở | `onair-2`: Gianna giục chơi; nếu bạn yêu/cưới Jonah, Gianna nói tới bạn |
| Jonah | Bo, Dana | khách quen | tối thứ Năm ở quán Bo | |
| Iris | Wren | sếp/nhân viên | Wren mê phim của Zoe hơn Iris chịu nhận; Iris lén xem phim số 41 hai lần; khóc ở phút bảy, dọa "bán bỏng ngô tới Giáng sinh"; kịch bản trên cuộn vé: "mười trang khi có đoạn kết"; găng tay khi máy sưởi hỏng | `ct-iris-1`, `ct-iris-3`, `ct-wren-2`, chuyện nghe lỏm, `film` chương 3, 5 |
| Iris | Max | khách | Max sửa máy chiếu (dây lỏng, bốn phút theo Wren); Iris: "bỏng ngô miễn phí. Một lần."; Zoe đoán Iris sẽ mời Max làm trước Giáng sinh | `ce-shorts-1` |
| Iris | Fay | khách | Fay ngồi hàng một ghế bảy buổi chiếu ở Lumen, có tên ở phần cảm ơn ("Fay, who kept count"); Iris: "nói thầm cũng là nói, hàng đầu cũng vậy" | `film` chương 2, 5 |
| Iris | Kim (thị trấn) | khách | Kim ngủ gật ở phút thứ hai mươi mỗi thứ Bảy | thăm Kim |
| Wren | Fay | bạn | đêm quay cảnh cabin bảy | |
| Claire | Kit | bạn, khách | Kit mua sách rẻ của Claire; cô đọc sách Daniel trong một đêm và kể cho Kit | `onair-1`: Kit đẩy Claire lên sóng |
| Kit | Marcus | đồng nghiệp, bạn | Kit làm chương trình của Marcus, giữ bí mật hộp thư Tom | |
| Marcus | Claire | quen qua đài | (mới, `onair`) Claire đọc 2.100 tên thính giả trên sóng của Marcus | Act III `job-twomarcus`: Marcus tin Claire nghe ra giọng thật của anh (nếu bạn đã dự `onair-1`) |
| Marcus | Gus | bạn qua radio | Gus nghe Bay FM cả đêm; Marcus vẫy tay về phía chòi thứ Bảy | |
| Gus | Odile | bạn | "Gus kể hết cho Odile" | `storm-1`: Gus giữ radio với Odile |
| Gus | Rico | bạn | Gus mời Rico dùng trạm gác cũ; mật khẩu "out of order" | `gatehouse-1` |
| Priya | Hana | đồng nghiệp | Hana giữ lịch và bí mật của Priya, bấm giờ từng phút; giữ lá thư cũ có nét chữ Sarah bốn năm | tuyến Priya buổi 9 (tập hồ sơ cũ); một năm sau cưới Hana điều hành buổi họp |
| Priya | Whitlock | sếp | điện thoại xanh; danh sách 37 lần Whitlock gọi sai tên thị trấn; biết phòng mười bốn là cái kho | tuyến Priya buổi 6 (mở chức mới), cầu hôn "The meeting can wait five minutes" |
| Priya | Vivian | bạn cũ | ăn trưa cùng; Priya biết chuyện thầy Hale | tuyến Priya buổi 7: Vivian chưa ưng người học; `priya-date-7-c` giữ "còn cân nhắc" tới lời thề |
| Priya | Gianna | khách | giỏ điện thoại tới món tráng miệng; bốn năm ăn ở bàn cửa sổ | tuyến Priya buổi 1 |
| Priya | Fay, Mei, Finch, Bo, Odile | khách quen | Fay bán vé chín năm chưa lên đu quay; Mei "your young man"; sách thư viện trễ mười một tuần; nốt sai to nhất phố Nghệ thuật; chuyến phà 11.012 | tuyến Priya buổi 2, 3, 4, 6, 10 |
| Priya | Amira | khách | "Priya, no phones? On a weekday? He must be special." | tuyến Priya buổi bù 1 |
| Priya | Claire | tác giả/biên tập | Claire muốn cuộc dạo thứ 101 cho cuốn "A Hundred Walks Around the Bay" (sách bố Priya đã đi hết), do Priya viết | sau cưới chương 8; `onair-1` Claire nhờ Priya đọc tên bên Meridian |
| Priya | Tess | khách | Tess tặng ly cà phê thứ một trăm Priya uống hết | sau cưới chương 13 |
| Hana | Sarah (thị trấn) | đồng nghiệp xa | thuộc giờ gọi của Sarah (bốn giờ mười thứ Sáu); kê hai cái bàn sát nhau rồi giả vờ nghe điện thoại | `offer` chương 6, tuyến Priya buổi 11 |
| Vivian | Dev | khách | Dev sửa máy in của Loom | |
| Dev | Whitlock, Colin, Hana | khách | sửa máy | |
| Colin | Frank | quá khứ | Colin xếp kệ cho Frank năm 15 tuổi; Frank bảo đánh giày, tới giờ vẫn đánh | |
| Osei | Bridget | đồng nghiệp | Bridget giục ông ăn trưa | |
| Bridget | Nell | bạn, đồng nghiệp | nói cùng lúc; chìa khóa tủ lạnh trong hộp thiếc xanh | |
| Adeyemi | Yuki | thầy/trò | không hứa trước | |
| Finch | Yuki | quen | bậc thềm thư viện | |
| Jun | Mei | thầy/trò | Mei là học trò giỏi nhất lớp chống lừa đảo | `gatehouse-1`: Mei và Okafor đùa chuyện hợp tác |
| Jun | Gus | bạn, khách | Jun sửa radio cho Gus | |
| Mei | Sol | hàng xóm | Mei trông sạp lồng đèn khi Sol đi ký hợp đồng | |
| Sol | Fay | hàng xóm | hai người ký lại hợp đồng sau cùng | |
| Odile | Theo | sếp | Theo nghe tiếng máy mà biết bệnh | `storm`: máy số hai trục trặc, Theo sửa giữa vịnh |
| Fay | Odile | | cả hai không chịu đi vòng đu quay | |
| Pete | Okafor | đồng nghiệp | con cá vàng tên "Timetable"; Pete trông quầy khi bà đi xe số 9 | |
| Okafor | Rico | đối thủ thương mến | bà bảo anh "đậu xe như cướp biển", không chịu đi taxi của anh nhưng giới thiệu cho mọi người | `gatehouse-1`: chuyến taxi đầu tiên sau 22 năm |
| Tess | Rico | bạn, nợ | khách quen nhất của Tess; cô lái xe hai buổi tối; 800 đô tiền mở quán nằm trong tiền cọc văn phòng | xem §4 |
| Tess | Poppy | giúp đỡ | (tuyến Tess) Poppy cho mượn bếp làm bánh chanh | `gatehouse-2`: cái bánh thứ mười hai làm ở Twin Ovens |
| Tess | Delaney | khách | cà phê sữa, không đường (Tess hỏi Gus) | `gatehouse-2` |
| Gianna | Kemp, Ashby | bí mật | Kemp ăn tối với Ashby ở bàn chín trước vụ bán đài | |
| Hana | Whitlock | đồng nghiệp | | |

### 2c. Truyện chính: phe Kemp và những người đứng chắn

| A | B | Quan hệ | Chi tiết | → đổi ở |
|---|---|---|---|---|
| Kemp | Rico | đối thủ | Bayline nghe lén radio của Rico để cướp cuốc; cuốc đầu tiên của hãng là Kemp | Act I `job-m2` → Act III `job-live` (Kemp đặt xe ra ga) |
| Kemp | Shona | sếp, tám năm | cô viết kịch bản cho băng giả; cô đi chuyến tàu cuối | `job-live`: giữ được Shona thì cô nói hết trên sóng |
| Kemp | Delaney | đối thủ | Kemp khiếu nại, bà bị đình chỉ | `job-live` tốt nhất: bà được mời lại; `gatehouse` nhớ chuyện này |
| Kemp | Mei | khách, đối thủ | sáu há cảo thịt heo lúc chín giờ; Shona nói dối "hắn ăn tôm" | `gatehouse-1`: "Pork, not prawn. I keep every word." |
| Kemp | Tess | hối lộ | phong bì 800 đô trong xe | `job-live` (`took-envelope`) → `gatehouse-2` |
| Kemp | Poppy | bí mật | Poppy cho "một bà mặc áo vest xanh" (Shona) thuê phòng sau tiệm: đài lậu | `gatehouse-2`: hết cho thuê |
| Kemp | Marcus, Kit | đối thủ, nhà tài trợ | Bayline tài trợ chương trình đêm; băng giả giọng Marcus | |
| Vane | Crane | sếp | | |
| Vane | Rico | bí mật | mời Rico văn phòng để chở bà một chuyến êm | |

## 3. Westbay ↔ thị trấn

Rico ↔ Sam (anh em họ), Nora ↔ Leo (chị em; Leo làm lồng đèn cho Maya), Frank ↔ Ben (bố con), Claire ↔ Daniel (chị em),
Tess ↔ Emma (Tess làm ở quán Emma năm 17 tuổi; bánh chanh), Gianna ↔ Emma (thẻ công thức của bà Emma), Gianna ↔ Sarah,
Jonah ↔ Mia (ban nhạc cũ, mười hai buổi diễn, chín buổi trong ga ra nhà Mia), Iris ↔ Zoe (góp ý phim; xuống thị trấn xem buổi công chiếu phim thứ hai, hòa giải khi hai người ly thân), Wren ↔ Zoe (fan),
Fay ↔ Zoe (cabin bảy), Claire ↔ Zoe, Marcus ↔ Tom (bạn qua thư từ năm chín tuổi), Priya ↔ Sarah (chung bàn năm đầu;
chưa bao giờ nói chuyện cái job), Vivian ↔ Lily (sếp), Dev ↔ Max (bạn chơi game sáu năm, chưa gặp), Jun ↔ Max (sếp cũ),
Osei ↔ Kim (thầy; "làm bánh mì nướng đi"), Bridget ↔ Grace (Grace dạy cô ở London), Nell ↔ Kim (đơn thuốc), Adeyemi ↔
Daniel (thầy), Finch ↔ Daniel (giữ thẻ thư viện, Daniel nợ một cuốn), Pete ↔ Grace (khăn xanh), Okafor ↔ Sam (gọi lúc
6:40), Sol ↔ Leo (lồng đèn), Colin ↔ Ben (muốn mua tiệm), Theo ↔ Leo.

Trong ba sự kiện chung: Tom gọi đường dây số ba (`onair-2`) và nghe trên xe buýt của Sam; lát bánh đầu tiên của Tess gửi
cho Emma trên xe số 9 (`gatehouse-2`).

## 4. Quan hệ đổi theo nhịp truyện

Mỗi dòng: cặp, rồi các nhịp làm nó đổi, theo thứ tự người học đi qua. Cờ (flag) là thứ máy đọc lại được.

- **Rico ↔ Tess (nợ 800 đô).** Act I `job-tess`: Tess bỏ 800 tiền mở quán vào tiền cọc; người học có thể hứa trả
  (`job-tess:promised-tess`). → `storm-2`: Rico "Tôi không quên đâu"; Tess nhắc lời hứa (có cờ) hoặc "chưa ai hứa gì" (không
  cờ). → Act III `job-forged`: Tess bị băng giả lừa hay không (`kept-tess`). → `job-live`: Kemp chìa phong bì 800 đô
  (`took-envelope`); trả được thì cờ `job-live:tess-paid`. → `gatehouse-2`: trả rồi thì Tess đã ký thuê cửa hàng ở bờ biển
  và Rico khoe "đủ từng xu"; chưa thì vẫn là xe đẩy và Rico nhận còn nợ; nhận phong bì thì Tess dặn "đừng nhận phong bì
  của Kemp nữa".
- **Rico ↔ Okafor.** Từ đầu: "đậu xe như cướp biển", không chịu đi taxi của Rico. Act I lần đầu bà đi xe số 9. →
  `gatehouse-1`: chuyến taxi đầu tiên của bà, tới dự tiệc.
- **Nora ↔ Amira.** Bạn từ hồi đi học. → `storm-1`: đêm Theo kẹt trên phà, Amira đi cùng Nora ("cô ấy ngồi cạnh tôi hồi
  tôi chưa biết tiếng Anh"). → Act II `job-callin`: nếu bạn đang yêu Amira, Amira giật điện thoại của Nora để cảm ơn. →
  `job-live`: nếu bạn yêu Amira, Marcus báo sạp gia vị đóng sớm, Amira nghe đài ở nhà Nora.
- **Nora ↔ Rico (món nợ ân tình).** `storm-1`: Nora bảo Gus gọi Rico. `storm-2`: bốn xe soi cầu tàu. → Act II `job-callin`:
  sáu mươi đô của Nora kèm mẩu giấy "gửi mấy chiếc xe trên cầu tàu hôm bão" (nếu đã dự `storm-2`).
- **Odile ↔ người học / hãng.** `storm-2` (soi cầu tàu cho phà của bà) → Act II `job-water`: Odile nhắc chuyện đó khi cho
  mượn xuồng (vẫn phải đặt cọc như cũ).
- **Marcus ↔ Claire.** `onair-1`: Marcus ép Claire đọc tên trên sóng; Claire "tôi biên tập sách, không đọc cho cả thành
  phố". → Act III `job-twomarcus`: Marcus nói Claire biết giọng thật của anh (nếu đã dự `onair-1`); nếu bạn yêu Claire,
  Marcus cảm ơn "Claire của bạn" đang soát từng chữ.
- **Kit ↔ Claire.** `onair-1`: Kit bênh Claire ("đọc hết sách Daniel trong một đêm").
- **Marcus ↔ Tom.** Thư từ hai mươi năm. → `onair-2`: Tom, người chỉ viết thư, lần đầu gọi đường dây số ba.
- **Jonah ↔ Gianna.** Tám năm nửa bài hát. → `onair-2`: Jonah chơi nửa bài trên sân khấu ("nửa còn lại vẫn đang tới").
- **Mei ↔ Kemp / Shona.** Lời nói dối "tôm". → `gatehouse-1`: "Pork, not prawn".
- **Mei ↔ Okafor.** Máy bán vé chậm giữ Crane; máy ghi âm của Mei giữ Vane. → `gatehouse-1`: "nên hợp tác làm ăn".
- **Delaney ↔ hãng.** Act I tin hãng là "một doanh nghiệp thật"; Act II bị đình chỉ. → `job-live`: tốt nhất (`end-best`)
  được mời lại. → `gatehouse-1` (Rico báo bà tới) và `gatehouse-2` (về lại bàn làm việc / "mùa xuân hãy hỏi tôi").
- **Poppy ↔ Shona.** Act III: phòng sau tiệm cho Shona thuê làm đài lậu. → `gatehouse-2`: Dot để bột trong đó.
- **Gus ↔ người học.** `storm` → `gatehouse-1`: Gus nhớ "bốn chiếc xe trên cầu tàu của tôi" (nếu đã dự `storm-2`).
- **Priya ↔ Sarah (công việc Sarah đã từ chối).** Canon: chung bàn năm đầu, bốn năm chưa nói chuyện đó (`ct-priya-*`,
  sự kiện thứ Hai). → mùa truyện `offer`: lá thư mời (bản nháp thứ bảy), Sarah gọi lúc bốn giờ mười thứ Sáu, câu trả lời
  "lối thứ ba" (hai ngày một tuần ở Westbay), hai cái bàn kê sát. → tuyến Priya: buổi 3 (`priya-first-told`: cô chưa
  từng nói với Sarah), buổi 8 khủng hoảng (tờ "Bàn giao" của chính cô; `priya-kept-job` / `priya-left-at-four`), Sarah
  trên đường dây số hai nói khác theo `priya-kept-job`; buổi 11 hai cái bàn: `priya-date-11-c` giữ hai người khách sáo
  (lời thề Sarah ngồi hàng cuối, chương 5 "it took her a while"), đường nào Sarah cũng vỗ tay trước và trao cái dập ghim.
- **Priya ↔ Vivian ↔ người học.** Buổi 7 "So this is the lunch man" → a / b ưng dần, c (`priya-date-7-c`) còn cân nhắc
  tới lời thề "I've decided. You'll do."
- **Priya ↔ Hana.** Hana bấm giờ (tỏ tình "One minute forty"), giữ lá thư cũ (buổi 9), ghi "Về nhà" bằng bút mực sau
  cưới, một năm sau điều hành buổi họp. Trong `onair-1` Priya nói Hana cho cô nghỉ tối nay "in pen".
- **Priya ↔ gia đình.** Bố đã đi hết một trăm cuộc dạo quanh vịnh (buổi 4), mẹ gọi quầy Hana hai lần (buổi 10), mẹ soạn
  chương trình kỳ nghỉ và lễ cưới. Chỉ được kể, không có giọng.

- **Iris ↔ Zoe (phim đầu ở Westbay, phim thứ hai ở thị trấn).** Phim đầu (cô bé sống trong truyện tranh, chính Zoe hồi
  nhỏ): `ct-iris-1` Wren nhắc phim số 41, Iris chưa quyết → `ct-iris-2` gặp lần đầu ở sảnh Lumen: "câu dễ nghe hay câu
  thật", cắt hai mươi giây cuối, chốt trưa thứ Hai → `ct-iris-3` được chọn, chín giờ tối thứ Sáu, Iris khóc ở phút bảy, tự
  viết ba dòng (không gọi) → mùa `film`: Zoe tự cắt thêm hai mươi giây, "Now it's yours" (chương 3), 204 khán giả
  (chương 5); một tuần sau ở thị trấn Zoe nói phim tiếp theo: cô bé truyện tranh lớn lên, bước ra khỏi trang (chương 6) →
  `ce-shorts-2` Iris xin xem sổ đếm tiếng cười, giữ cho Zoe một ghế cuối. Phim thứ hai (tuyến Zoe, Zoe tự đóng cô bé):
  buổi 4 bản phác → buổi 7 Iris sẽ xuống dự buổi công chiếu, thích thì chiếu ở Lumen → buổi 8 khủng hoảng: Zoe xóa bản
  dựng, điện thoại mở sẵn số Iris, "Iris? I haven't called her yet" (câu khóa; nghe thành đã gọi là trượt) → buổi 9 "I
  never called. She'll see it tomorrow" → buổi 10 Iris ngồi hàng ba, "Iris wants it at the Lumen". Sau cưới:
  `cinema-story-3` buổi chiếu ở Lumen, `cinema-story-13` Iris mời Zoe lên làm phim hai tuần; khi ly thân Iris xuống bằng
  xe số 9 làm người hòa giải (`cinema-mediation`: "Zoe says I'm the only one who tells her the truth", luật phòng số
  hai). Cờ tuyến: `cinema-date-8-a` / `zoe-lights` (người học cầm đèn), `zoe-walked-out` (`cinema-again-1`: "Iris came.
  You weren't there"), `zoe-stayed`, `zoe-audience-of-one`. Chưa câu Westbay nào đọc cờ tuyến Zoe; đi xem phim ở Lumen
  với Zoe (`cx-wren-1`, `cx-wren-2`) có biến thể `cinema`, Iris nói với cô như với khách quen.
- **Iris ↔ Wren.** `ct-iris-1` (đuổi ông thị trưởng, Wren khóc cả khi xem quảng cáo) → `ct-iris-3` (Wren ép Iris nhận đã
  khóc) → `ct-wren-2` (kịch bản trên cuộn vé, "mười trang khi có đoạn kết") → `film` chương 6: Zoe nói lại đúng câu đó
  với Wren, "Chị lên trên đó lâu quá rồi".

## 5. Ba sự kiện chung

`src/data/city/gatherings.ts`. Mỗi sự kiện là một truyện ngắn hai chương (`CitySeason` có `gathering: true`), cả hai
chương ở Westbay, nghe liền nhau (`free`), không cần cảnh nào trước (`needs: []`) nhưng chỉ hiện khi một nhịp của truyện
chính đã xong (`afterJobs`, `city.ts seasonsOpen`). Hiện như thẻ chương trong "Hôm nay ở Westbay" (CityToday) và dấu trên
đầu người chủ cảnh trên bản đồ; nghe xong thì `town-city.heard` ghi lại mãi (đồng bộ), và các cảnh, phi vụ về sau đọc lại
bằng `heard:<id cảnh>` / Cond `{ heard }`. Trong admin sandbox cả ba mở ngay.

| Sự kiện | Mở sau | Chương 1 (ở đâu, ai) | Chương 2 (ở đâu, ai) | Nhớ gì / ai nhớ |
|---|---|---|---|---|
| `storm` "Đêm bão ở bến cảng" | hết Act I (`job-hearing`) | `cs-storm-1` chòi của **Gus**: Gus, Odile (radio), Nora, Amira | `cs-storm-2` cầu tàu, thẻ ở chỗ **Rico**: Rico, Tess, Theo (radio), Gus | Tess đọc `job-tess:promised-tess`. Về sau: Odile (`job-water`), Nora (`job-callin`), Marcus (`onair-1`), Gus (`gatehouse-1`) |
| `onair` "Đêm Bay FM về tay thính giả" | hết Act II (`job-warehouse`: đài về tay thính giả) | `cs-onair-1` phòng thu, thẻ ở **Kit**: Kit, Claire, Marcus | `cs-onair-2` sân khấu bến cảng, thẻ ở **Marcus**: Marcus, Gianna, Jonah, Kit | Marcus nhắc bão (`heard:cs-storm-2`). Về sau: Marcus (`job-twomarcus`), Mei (`gatehouse-1`) |
| `gatehouse` "Tiệc ở trạm gác" | hết Act III (`job-live`) | `cs-gatehouse-1` trạm gác cũ, thẻ ở **Rico**: Rico, Okafor, Gus, Mei | `cs-gatehouse-2` xe cà phê sáng hôm sau, thẻ ở **Tess**: Tess, Poppy, Delaney, Rico | Đọc `job-live:end-best/middle/worst`, `job-live:tess-paid`, `job-live:took-envelope`, `heard:cs-storm-2`, `heard:cs-onair-1` |

Người yêu / vợ chồng (`withPartner`, `married`): nếu người học đang hẹn hò hoặc đã cưới một người có mặt, câu của người đó
đổi: Amira (`storm-1`, đèn pin), Rico (`storm-2` mở đầu, `gatehouse-1` nâng ly), Tess (`storm-2`, `gatehouse-2`), Marcus
(`onair-1`, `onair-2` "vợ tôi ngồi hàng đầu"), Kit (`onair-1`, trang chín), Claire (`onair-1`), Jonah (`onair-2`, và Gianna nói
về "người yêu / vợ cậu"), Priya (`onair-1`: cô đi cùng người học, tắt cả ba điện thoại, Claire nhờ cô đọc tên bên
Meridian; câu khác khi đã cưới). Priya không phải người của cảnh nên câu của cô là câu có điều kiện `partner:priya` /
`married:priya`, không phải biến thể.

Không câu hỏi nào dựa vào một câu có điều kiện hay câu của người yêu: test `shared city events` trong
`src/data/city/city.test.ts` kiểm tra hình dạng; người viết phải giữ ý này khi thêm câu.

## 6. Đan vào truyện chính (Act I–III)

Các câu mới trong phi vụ (`src/data/city/jobs/`), đều là `Said` có điều kiện, không đổi luật chơi, không đổi đáp án:

| Phi vụ | Câu | Điều kiện | Cặp |
|---|---|---|---|
| `job-water` (Act II) | `w01` Odile: "You lit my pier the night of the storm…" | `{ heard: 'cs-storm-2' }` | Odile ↔ hãng |
| `job-callin` (Act II) | `z03` Kit: Amira giật máy của Nora cảm ơn | `{ partner: 'amira' }` | Nora ↔ Amira ↔ người học |
| `job-callin` | `z04` Marcus: mẩu giấy của Nora gửi mấy chiếc xe hôm bão | `{ heard: 'cs-storm-2' }` | Nora ↔ Rico |
| `job-twomarcus` (Act III) | `a05` Marcus: Claire biết giọng thật của tôi | `{ heard: 'cs-onair-1' }` | Marcus ↔ Claire |
| `job-twomarcus` | `a06` Marcus: "Your Claire is checking every word…" | `{ partner: 'claire' }` | Marcus ↔ Claire ↔ người học |
| `job-live` (Act III) | `a06` Marcus / `a07` Kit / `a08`–`a09` Rico / `a10`–`a11` Tess: lời riêng cho người học | `{ partner: … }`, `married` | người yêu trong phòng thu |
| `job-live` | `e06` Jonah chơi nhạc kết; `e07` Amira nghe đài ở nhà Nora; `e08` Priya tắt cả ba điện thoại | `{ partner: 'jonah' / 'amira' / 'priya' }` | |
| `job-hana3` (chuỗi Hana) | `c-h01` Priya: "Hana, leave the desks alone." (trước: "I'll put two desks together") | | Priya ↔ Hana ↔ Sarah |
| `job-live` | cờ mới `tess-paid` (Tess được trả 800) | `PAID` | Rico ↔ Tess, đọc ở `gatehouse-2` |

Đã có từ trước và vẫn là xương sống: Rico ↔ Tess ↔ Kemp (`job-tess`, `job-live`), Kit ↔ Marcus (cả Act III), Mei ↔ Kemp ↔
Shona (`job-dumplings`, `job-second`), Okafor ↔ Shona (`job-farewell`, `job-live`), Gus ↔ Kemp (`job-hearing`), Jun ↔ Kit
(`job-link`), Claire, Frank, Gianna, Hal, Nora gọi vào đài (`job-callin`).

## 7. Tám tuyến tình cảm

Các tuyến (`src/data/city/romance/`) không đặt cờ có tên; nội dung khác đọc chúng qua `partnerOf` / `courtStage`
(core/town/life.ts): Cond `{ partner, married? }` trong phi vụ, `withPartner` + `married` trong cảnh. "Đang yêu" = hẹn hò
hoặc đính hôn; "đã cưới" gồm cả ly thân.

### 7.1 Rico (người học là nữ)
Người quanh tuyến: Tess (hẹn hò ở xe cà phê, cô nhìn mà không nói), Gus (người hòa giải, cầu hôn ở chòi Gus), Fay, Theo,
Okafor (điện thoại số hai), Sam và Auntie Rosa (chỉ được kể). Đám cưới: Gus, Tess, Theo, Nora bế Maya, Okafor hàng đầu.
Trong truyện chính / sự kiện: `storm-2` (đứng cạnh anh, "vợ anh, trên cầu tàu"), `gatehouse-1` (nâng ly "vì em / vì vợ
tôi"), `job-live` `a08`/`a09`. Rico luôn nói "partner" với người học khi không yêu: biến thể bỏ chữ đó.

### 7.2 Tess (người học là nam)
Người quanh tuyến: Rico (người hòa giải, phát biểu đám cưới), Pete (khách đầu tiên 6:05), Poppy + Dot (bánh thứ mười
hai), Fay, Emma (kể). Truyện chính / sự kiện: `storm-2` (hai câu), `gatehouse-2` ("cà phê em mời, ông xã"), `job-live`
`a10`/`a11`. Nợ 800 đô (§4) là sợi dây giữa tuyến này và truyện chính.

### 7.3 Amira (người học là nam)
Nora là người giữ quá khứ của cô và người hòa giải; Hal sạp bên; Gianna, Poppy + Dot, Sol, Odile. Truyện chính / sự kiện:
`storm-1` (đèn pin), `job-callin` `z03`, `job-live` `e07`.

### 7.4 Claire (người học là nam)
Daniel (em trai, chỉ được kể), Prof Adeyemi (hòa giải, làm chủ hôn), Kit, Mr Finch, Iris. Truyện chính / sự kiện:
`onair-1` (đọc tên anh thật chậm / sau cùng), `job-twomarcus` `a06`.

### 7.5 Jonah (người học là nữ)
Gianna (cửa sổ, hòa giải), Bo, Dana, Mia (kể). Sự kiện: `onair-2` (một bài cho em; Gianna nói tới em), `job-live` `e06`.

### 7.6 Priya (người học là nam)
Viết lại 2026-12-10 (commit 8943b375, chi tiết docs/romance-branching.md §12). Vết thương: cô nhận công việc Sarah đã
từ chối bốn năm trước ("some days it feels borrowed"). Khủng hoảng của riêng cô, từ mùa truyện `offer`: chiều thứ Sáu
bốn giờ năm, ngoài thư mời Sarah cô đã gõ sẵn tờ "Bàn giao" công việc của chính mình. Người nói trong cảnh của cô
(`who: 'other'`, `as`): Hana (hòa giải, giữ ba cái điện thoại ở đám cưới), Sarah (`as: 'office'`), Vivian, Mr Whitlock,
Gianna, Fay, Mei, Mr Finch, Bo, Captain Odile, Amira, Claire và Tess (kể), bố mẹ (kể). Các mối và cờ ở §2b và §4.
Cờ của tuyến: `priya-first-told`, `priya-cupboard`, `priya-kept-job`, `priya-left-at-four`, `priya-date-7-c`,
`priya-date-11-c`, `priya-date-9-a`, `priya-proposal-good` / `priya-proposal-later`. Truyện chính / sự kiện:
`onair-1` (Priya và Claire, `partner:priya` / `married:priya`), `job-live` `e08`. Giọng: Gemini Achernar như Lily,
Shona, Iris, Nell; tách bằng cách nói và giọng Anh nhẹ (cityVoices.ts).

### 7.7 Kit (người học là nữ)
Marcus (hòa giải, làm lễ cưới trên sóng), Claire (sách rẻ), Mei (há cảo), Tom (kể). Sự kiện: `onair-1` (trang chín, cạnh tên
anh), `job-live` `a07`.

### 7.8 Marcus (người học là nữ)
Kit (hòa giải), Tom (kể; mang lá thư không tem tới đám cưới), Sol, Wren + Iris (Lumen), Mei. Đường dây riêng của anh là
**số ba**. Sự kiện: `onair-1`, `onair-2` ("vợ tôi ngồi hàng đầu"), `job-live` `a06`.

## 8. Cách viết thêm

- **Câu trong cảnh Westbay** (`CityLine`): `if: '<job>'` (xong phi vụ), `if: '<job>:<cờ>'`, `if: 'heard:<id cảnh>'`,
  `if: 'partner:<id>'` (đang yêu hoặc đã cưới người đó), `if: 'married:<id>'` (đã cưới, kể cả ly thân: giống Cond
  `partner` của phi vụ); `unless:` ngược lại. Người yêu không có trong cảnh thì dùng câu `partner:` chứ không dùng biến thể. Đọc ở `features/town/city/storyMarks.ts`, lọc ở `city.ts linesLived`. Câu của người học không
  bao giờ có điều kiện; câu cuối cùng luôn được nói; câu hỏi không dựa vào câu có điều kiện.
- **Lời người yêu**: `withPartner: [{ partner, text, vi }, { partner, married: true, text, vi }]`; không có bản `married`
  thì vợ chồng nghe bản đang yêu. Mỗi biến thể là một clip riêng trong kho (`westbayLines.ts`, ref
  `<cảnh>-<số câu>-<người>[-m]`).
- **Phi vụ**: `Said` `{ line, if: { partner: 'tess', married?: true } }` hoặc `{ heard: 'cs-storm-2' }` (jobDoc.ts).
  `crewTri` coi hai loại này là "chưa biết" (2).
- **Sự kiện mới**: thêm một `CitySeason` `gathering: true` vào `gatherings.ts`, hai chương, ba–bốn người nói với nhau,
  `afterJobs` là phi vụ có thật; rồi ghi vào §5 và docs/city.md §25.

## 9. Mâu thuẫn đã tìm

Đã sửa:
1. **Đường dây riêng của Marcus**: tuyến Marcus nói số ba; docs/city.md và câu Kit trong `job-splice` (`t03`, do phiên này
   viết) nói số hai. Giờ: số ba là của Marcus, số hai của phòng thu, số mười hai là đường dự phòng (Act III).

2. **Ai kê hai cái bàn sát nhau**: mùa `offer` (chương 6) và tuyến Priya (buổi 11): Hana kê rồi giả vờ không biết;
   chuỗi Hana (`sideHana` c-h01) để Priya tự nói "I'll put two desks together". Giờ Priya nói "Hana, leave the desks
   alone."

3. **Phim tiếp theo của Zoe**: mùa `film` chương 6 cho Zoe nói "Real people talking. Fay at the wheel, maybe. Grace's
   hands."; tuyến Zoe (buổi 4) có phim thứ hai là cô bé truyện tranh lớn lên bước ra khỏi trang. Giờ chương 6 nói đúng
   ý đó ("The comic girl again, grown up. This time she walks out of the page."), hợp cả khi người học nghe mùa `film`
   trước hay sau buổi 4.

Đã xem, không vênh (Iris ↔ Zoe): ai là ai (Iris chọn phim cho Lumen, nói thật, Zoe gọi "chị"), lần gặp đầu (`ct-iris-2`),
các lần cắt (hai mươi giây Iris bảo, Zoe cắt hai mươi sáu; rồi tự cắt thêm hai mươi), Iris viết thư chứ không gọi (nên
"chưa gọi cho chị ấy" ở buổi 8 là cuộc gọi hủy của Zoe, không đụng gì), xe số 9 (Wren và Iris đều xuống thị trấn bằng
xe này), luật phòng số hai.

Đã xem, không vênh: khủng hoảng của Priya (Sarah gọi đường dây số hai lúc bốn giờ mười thứ Sáu, bản nháp thứ bảy, lời mời
ba ngày một tuần, câu trả lời hai ngày) khớp mùa `offer` và docs/city.md §12; số chuyến phà 11.012 của Odile, Fay chín
năm chưa lên đu quay, phòng mười bốn là cái kho, họp thứ Hai chín rưỡi trên vỉa hè đều khớp canon. Tess "ở xe cà phê"
trong chương 13 sau cưới của Priya vẫn đúng cả khi Tess đã thuê cửa hàng (`gatehouse-2`): xe đẩy chưa bỏ.

Còn để ngỏ (chủ app quyết):
1. **Tuyến Zoe buổi 7 (`data/romance/cinema.ts`, không sửa ở phiên này)**: "Iris from the Lumen is coming to the premiere.
   The real Lumen. In Westbay." và "Now I get a poster, a premiere and Westbay?" nghe như Lumen và Westbay còn mới với
   Zoe, trong khi mùa `film` (nếu đã nghe) cho phim đầu của cô chiếu ở Lumen trước 204 người. Đề nghị: "Iris from the
   Lumen is coming down for the premiere. Iris. To our little cinema." / "Iris bên rạp Lumen sẽ xuống dự buổi công chiếu.
   Iris đấy. Xuống tận rạp nhỏ của mình." và "... Now I get a poster, a premiere and Iris?" / "... Giờ em có áp phích,
   buổi công chiếu, rồi cả Iris?". Đúng cả khi chưa nghe mùa `film`.
2. **Max trong mùa `film`** ấm với người học ("mate", chương 1) và ngồi cạnh Zoe ở Lumen mỗi thứ Sáu (`shorts`); trong
   tuyến Zoe, Max là người bị bỏ, lạnh với người học, tốt với riêng Zoe, rồi nguôi dần. Luật docs/city.md §2 ("her friend
   Max") giữ cho thành phố không nói hai người là một cặp; giọng của Max với người học khi người học đang yêu Zoe thì chưa
   có biến thể.
3. Lồng đèn Sol bán cho Leo: hai trăm cái một năm (C:413, `ct-sol-1`) hay sáu mươi (C:462).
4. Daniel: học trò Adeyemi "mười lăm năm trước" nhưng Finch giữ thẻ "hai mươi năm"; tiểu thuyết "mười hai năm".
5. Marcus "cuối hai mươi" (chân dung) mà "hai mươi năm trên sóng" (tuyến Marcus) và băng lưu trữ hai mươi năm.
6. Hai người họ Hale: thầy của Vivian (C:437) và thanh tra bị mua chuộc (truyện chính).
7. Tuổi Rico: "cuối hai mươi" (chân dung) và "giọng tài xế ngoài ba mươi" (cityVoices); hơn Sam bốn tuổi.
8. Colin: "regional manager" (chân dung, giọng) và "area manager" (C:62, 310).
9. Bảng sự kiện trong C:392-405 thiếu Kit và Claire trong `filmweek`.
10. Kit nói "Tess says hello" (tuyến Kit) dù canon không có mối Kit ↔ Tess.

## 10. Khoảng trống (chưa làm)

- Dot chưa gặp ai ngoài Poppy (giờ chỉ được nhắc ở `gatehouse-2`); Dana, Wren, Finch, Yuki, Nell, Vivian, Colin, Dev chỉ có
  một hai mối, chưa có mặt ở sự kiện chung nào.
- Bệnh viện ↔ chợ, văn phòng ↔ bến cảng, đại học ↔ bệnh viện vẫn chưa gặp nhau.
- Theo, Odile, Okafor, Mei, Poppy, Delaney không thể là người yêu: các sự kiện chỉ đổi lời theo tám người có tuyến.
- Ba sự kiện chưa ai nghe hay chơi thử; chưa có clip (giọng trình duyệt cho tới khi tạo).
