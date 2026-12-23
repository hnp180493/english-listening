# Cốt truyện rẽ nhánh cho hẹn hò

Owner (2026-12-10): "làm cốt truyện phong phú hơn … kiểu như erogame có lựa chọn các actions mỗi action dẫn đến cốt
truyện khác nhau có thể tăng tình cảm hoặc giảm". Lành mạnh: chỉ tình cảm, không có nội dung tình dục. **Làm thử trên
tuyến Zoe (`data/romance/cinema.ts`). Tuyến Lily (`park.ts`) giữ nguyên, không đụng vào** ("lily đang ổn đừng đụng
vào"). Các tuyến còn lại chơi y như trước.

**Trạng thái (2026-12-10): đã làm giai đoạn 1 (engine), 2 (pilot Zoe) và 3 (nút admin "chơi lại cảnh này"). Chưa commit,
chưa có clip mới nào, chưa ai chơi bằng tay, chưa nghe tiếng.** Bản thiết kế gốc nằm ở nhánh
`claude/romance-branch-design-0941b4`. Tài liệu này là bản đã sửa cho khớp với cái đã làm. §10 ghi những chỗ làm khác
thiết kế và những gì chưa làm.

## Quyết định (owner qua session chính, 2026-12-10)

1. **Tình cảm** chỉ hiện qua nét mặt cô ấy và một nhịp tim nhỏ. Không có thanh điểm trong Sổ tay. (Ban đầu có tổng điểm
   khi xong cảnh; bỏ theo quyết định 6.)
2. **Câu chìa khóa giấu cả chữ tiếng Anh lẫn nghĩa tới khi chọn** (owner, 2026-12-10, đảo quyết định ban đầu "chỉ giấu
   nghĩa": ai đọc được tiếng Anh thì giải mọi lựa chọn mà không cần nghe; buổi bù 1 các lựa chọn còn ghi "Fifteen?" /
   "Fifty minutes?"). Khi đang chờ chọn: tên người nói, ▶ và rùa (vẫn nối âm); một nút nhỏ "Hiện chữ" cho hiện chữ (nghĩa
   vẫn giấu). Chọn sau khi đã hiện chữ thì không tính là nghe ra (`PickMade.read`, không có `heard: true`); điểm vẫn như
   lựa chọn cho, không phạt thêm, không ghi gì vào dữ liệu đồng bộ.
3. **Chia tay** ở đoạn khủng hoảng giữ đúng như thiết kế: hai lần chọn lạnh lùng liền nhau VÀ tỉ lệ bond < 40 %, với đường
   quay lại đã có.
4. **Pilot** đúng cỡ thiết kế: buổi hẹn 4, 7, 8 của Zoe, cảnh cầu hôn với `endings`, và 2 `mends`.
5. **Chơi lại trong "Kỷ niệm" cho mọi người: KHÔNG làm bây giờ.** Chỉ có nút chơi lại cho admin, không ghi điểm nào.
6. **Không lộ cốt truyện, không ghi chú** (owner, 2026-12-10, sau khi thấy tên cảnh "Hẹn hò lần tám: xóa phim" ngay đầu
   cảnh: "sao lại spoil cốt truyện vậy … sửa mọi tuyến đi, đừng có spoil gì hết, cũng đừng có ghi chú gì, cứ để người chơi
   tự cảm nhận họ tự tiếp là hẹn hò hay không"). Cho **mọi tuyến**, không chỉ Zoe:
   - đầu cảnh đang chơi chỉ hiện tên bước trung tính của Sổ tay ("Hẹn hò lần 8", "Cầu hôn", "Trò chuyện với Emma"…), không
     bao giờ hiện tên cảnh (`scene.title`, `drama.title`). Tên cảnh chỉ còn ở Kỷ niệm (sau khi đã chơi) và trong danh sách
     chơi lại của admin;
   - xong cảnh không có ghi chú, không điểm, không nhận xét (bỏ "Thân với … +n", "hơi chạnh lòng", "Một buổi hẹn thật
     vui", "… vẫn còn giận", "… đã chia tay bạn…", "… muốn chờ thêm một chút", cả toast của trang);
   - không có dòng báo trước ở lựa chọn khủng hoảng; Kỷ niệm không ghi "Kết đẹp" / "Kết bình thường".
   Còn lại: nét mặt, nhịp tim nhỏ, pháo hoa ở các mốc lớn, và các dòng chờ của Sổ tay ("cần thêm n ngày").

## 0. Trước khi rẽ nhánh

- Một cảnh (`RomanceScene`) gồm 5–9 câu, đúng **một** lựa chọn (`ChatChoice`): 2–3 câu trả lời, mỗi câu có `points` và
  1–2 câu `reply`. Sau đó cảnh chạy tiếp y nguyên, chọn gì cũng vậy.
- Trí nhớ: một câu có thể có `if` / `unless` (id của một lựa chọn ở cảnh **trước**) hoặc `ifEx` / `unlessEx` (người
  chơi đã có người cũ chưa). Lọc một lần trước khi chơi (`romanceTypes.remembered`).
- Lưu (`town-life`, synced): `choices[sceneId] = { o, at }`, lựa chọn đầu tiên thắng, điểm chỉ cộng một lần. Điểm thân
  thiết (tim) nằm trong `town-progress`. Buổi hẹn 4+ và các chương truyện được ghi thành event `scene`.
- Mọi lựa chọn chỉ cần **đọc** là chọn được, vì câu nào cũng hiện nghĩa tiếng Việt ngay.

Mọi cảnh không dùng trường mới vẫn chơi đúng như thế (§4, "Tương thích").

## 1. Người chơi thấy gì

- Một cảnh có **tối đa 2 điểm rẽ** trên thân (pilot dùng 1) cộng **một tầng con**. Mỗi điểm rẽ có 2–4 lựa chọn, trộn hai
  loại:
  - **lời nói**: một câu tiếng Anh bạn nói (như trước);
  - **hành động**: một việc bạn làm, nhãn tiếng Việt in nghiêng với icon nhỏ (*Ngồi xuống cạnh Zoe, không nói gì*,
    *Quay lại, ngồi xuống cạnh cô*, *Cầm áo khoác, bảo mai gặp lại, rồi ra về*). Hành động im lặng không có câu tiếng
    Anh nên không tốn clip nào. Hành động có lời (`act` + `en`) thì đọc câu đó như lời nói.
- **Mỗi lựa chọn mở ra một đoạn riêng**: các câu đáp hiện **từng câu một** (bấm Tiếp), có thể có một lựa chọn con. Xong
  đoạn đó thì quay về thân cảnh, hoặc cảnh dừng sớm (`rejoin: 'end'`, ví dụ bạn bỏ về).
- Tình cảm lên xuống theo lựa chọn (−10 … +25). Lúc chơi chỉ thấy qua **nét mặt** cô ấy và một **nhịp tim** nhỏ cạnh
  tên. Không có con số hay ghi chú nào, kể cả khi xong cảnh (quyết định 6).
- **Trí nhớ qua các buổi hẹn**: lựa chọn hôm nay đổi câu thoại các buổi sau (buổi 8 nhớ buổi 7), và có thể mở hoặc đóng
  hẳn một cảnh (`if` / `unless` cấp cảnh).
- **Các kết**: đẹp, bình thường, "chưa" (cô ấy dịu dàng từ chối lời cầu hôn), và chia tay ở đoạn khủng hoảng. Luôn có
  đường quay lại.

## 2. Bắt nó phục vụ việc NGHE

Lựa chọn đúng phải là lựa chọn của người **nghe ra** câu cô ấy vừa nói, không phải người đoán câu nào nghe ngọt nhất.

1. **Câu chìa khóa** (`hear`): ngay trước điểm rẽ, cô ấy nói một câu nối âm tự nhiên mà ý của nó nằm ở **một chỗ người
   Việt hay nghe nhầm**: can / can't, I'd have / I'll, haven't / I've, fifteen / fifty, wanna / won't. Không còn dạng
   "Đừng X. Hãy Y." (bản đầu: buổi 4, 7, 8 đều thế, và cái bẫy luôn là câu an ủi sáo rỗng, chơi hai cảnh là đoán ra mẹo
   "đừng chọn câu ngọt"; bản rà lại 2026-12-10 bỏ). Hiện tại: *"And I can't act in front of people."* (buổi 4),
   *"A year ago, I'd have said no to Iris. I'd have hidden in the ticket booth."* (buổi 7), *"Iris? I haven't called her
   yet."* (buổi 8), *"We've only got fifteen minutes before my shift."* (buổi bù 1), *"I wanna cut the last ten
   seconds."* (buổi bù 2), *"Not tonight. I can't look at it again."* (chương 9 sau cưới).
2. **Câu đó chỉ được nghe tới khi chọn** (quyết định 2): chữ tiếng Anh thay bằng dòng mờ "Nghe rồi chọn", kèm ▶ nghe lại,
   nút rùa "Nghe chậm (vẫn nối âm)" (`slow: true`, như chép chính tả) và nút "Hiện chữ"; không có phần giải mã hay nút "Rõ
   từng từ". Nghĩa là một dòng mờ 13px "Nghĩa hiện sau khi bạn chọn", kể cả khi đã hiện chữ. Phím tắt chung
   (`useShortcuts`): nghe lại / nghe chậm phát đúng câu chìa khóa khi đang hỏi. Chọn xong thì chữ, nghĩa và (nếu nghe sai)
   "Zoe vừa nói gì?" hiện như cũ.
3. **Lựa chọn sai là lựa chọn hợp với câu nghe nhầm**, không phải "câu ngọt" hay câu lạnh lùng: cái bẫy **ấm áp y như câu
   đúng**, chỉ sai ở điều nghe nhầm ("Then let's invite everyone to watch you rehearse.", "Then call her back tomorrow… I'll come with you.", "Fifty minutes?", "Good. Keep
   them."), bị trừ nhẹ (−5); bản rà B+ (2026-12-10) bỏ các bẫy đẩy ép hay lạnh, vì "chọn câu tử tế" thắng mà không cần
   nghe. Câu vụng nhưng vẫn hợp với điều cô vừa nói thì không bị trừ như nghe nhầm (0, vẫn tính là nghe đúng). Số lựa chọn
   đúng và sai cân nhau (buổi 4, 8: hai đúng, hai sai; buổi 7: hai đúng, một vụng, một sai). Câu đúng đổi kiểu theo cảnh: có cảnh là câu
   an ủi (buổi 7), có cảnh là câu đùa, có cảnh là việc làm, để không mẹo nào thay được việc nghe. Câu hỏi tiếng Việt và
   các lựa chọn tự chúng không lộ đáp án (không có câu hỏi kiểu "Zoe đã hủy hẹn. Bạn làm gì?", cũng không "cô ấy cắn môi,
   nhìn đi chỗ khác"); nét mặt cũng không: lúc đang hỏi, chân dung giữ nét mặt trước đó, nét mặt của câu chìa khóa chỉ hiện
   sau khi chọn (`faceLines`).
4. **Nghe sai thì rẽ nhẹ, không phải bức tường**:
   - cô ấy phản ứng thật, rồi **nói lại ý đó chậm và rõ** (câu `careful: true`, phát `mode: 'careful'`, chỉ có sau một
     lựa chọn nên hợp luật Playback);
   - liền đó là **cơ hội thứ hai** (lựa chọn con): chọn đúng được khoảng một nửa điểm, cảnh về thân như thường;
   - sai thêm lần nữa thì cảnh vẫn đi tiếp, đoạn sau lạnh hơn, và sau này cô ấy nhớ.
5. **Học sau khi chọn**: nghĩa câu chìa khóa hiện ra. Nếu đã nghe sai, có một `<details className="how">` đóng sẵn "Zoe vừa
   nói gì?" chứa `SpokenSentence` (chỗ nối âm) và `ListenPair` (nối âm / Rõ từng từ, `browserOnly`).
6. **Chưa làm**: đếm câu chìa khóa vào "Trong game: nghe 1 lần là đúng" (`town-ear`). Để sau.

Tim và điểm tình cảm vẫn là điểm game, không phải thước đo khả năng nghe (docs/town.md §12).

## 3. Trí nhớ, bond, các kết

### Cờ (flags): không lưu thêm gì

- Một lựa chọn có thể đặt thêm cờ có tên (`sets: ['zoe-stayed']`) ngoài id của chính nó.
- Tập cờ được **tính lại** từ dữ liệu đã có (`romance.ts sceneMemory`): id các lựa chọn đã chọn, `sets` của chúng (từ nội
  dung), id các event `scene` của tuyến (buổi bù, kết…), và cờ `bond-low` khi tỉ lệ bond < 40 % trên tuyến có `endings`.
  Không có key mới, không có merger mới.
- `if` / `unless` của một câu nhận cả id lựa chọn lẫn tên cờ. **Trong cùng cảnh** chúng theo lựa chọn vừa bấm: `remembered`
  để lại mọi câu nhắc tới cờ mà chính cảnh này đặt (`flagsSetIn`), và `scenePath` xét những câu đó theo lựa chọn đang có
  (cờ tuyến trừ cờ của chính cảnh). Chơi lại một cảnh không bị lần chơi trước làm sai.
- **Mở / đóng cả một cảnh**: một buổi trong `moreDates` có thể có `if` / `unless` ở cấp cảnh (`sceneOpen`). Thiếu cờ thì
  cảnh bị bỏ qua và không tính là buổi còn thiếu. Pilot chưa dùng, có test.

### Bond của tuyến: tính ra, không lưu

- `bond = Σ points của các lựa chọn đã chọn`, `max = Σ điểm cao nhất của từng điểm rẽ ĐÃ GẶP` (kể cả lựa chọn con trên
  đường đã đi), `tỉ lệ = bond / max` (`romanceBranch.routeBond`).
- Chỉ tính trên điểm rẽ đã gặp, nên người đang giữa tuyến không bị thiệt.
- Ngưỡng (đoán, chỉnh sau khi owner chơi): `BOND_GOOD` **≥ 0,7 là kết đẹp**, `BOND_PART` **≥ 0,4 là bình thường**, dưới
  đó là "chưa".
- **Chỉ tuyến có `endings`** (Zoe) mới xét kết. Tuyến khác: cầu hôn luôn được đồng ý như cũ, không có cờ `bond-low`,
  không có đường chia tay mới.
- Điểm vẫn cộng vào tim như trước (`addFriendPoints`, một lần cho mỗi điểm rẽ).

### Các kết

| Kết | Khi nào | Chuyện gì xảy ra | Lưu |
|---|---|---|---|
| **Đẹp** | cầu hôn, tỉ lệ ≥ 70 % | cảnh `endings.good` (`cinema-proposal-good`): phim ngắn có cô trong mọi cảnh, Max đứng dậy vỗ tay | `engaged` + event `scene` o=`cinema-end-good` |
| **Bình thường** | 40–70 % | cảnh cầu hôn như trước, cô ấy đồng ý | `engaged` + `cinema-end-normal` |
| **"Chưa"** | dưới 40 % | `endings.later`: "Em yêu anh… cho em thêm chút thời gian nhé?"; nhẫn được trả lại | KHÔNG ghi `engaged`; event `scene` o=`cinema-proposal-later`; nhẫn không bị trừ |
| **Chia tay** | buổi 8: nghe nhầm "đã gửi thư" (`cinema-date-8-d`), rồi ở cơ hội thứ hai chọn bỏ về (`cinema-date-8-c2`, `ends: 'part'`), VÀ tỉ lệ < 40 % | cô ấy kết thúc; điểm buổi đó thành 0 | event `broke-up` o=`them` (đã có) |

Bỏ về ở buổi 8 mà bond chưa thấp thì không chia tay: cô ấy nhắn "Khi nào anh chịu cãi lại em thì quay về" (`unless:
'bond-low'` trong đoạn đáp).

**Đường quay lại** (không ai bị khóa vĩnh viễn):

- Sau "chưa": **buổi hẹn bù** (`mends`, `cinema-mend-1` và `cinema-mend-2`), mỗi ngày một, mỗi buổi có một câu chìa khóa.
  Nghe đúng **một** buổi (lựa chọn `heard: true`) là `PROPOSE_AGAIN_DAYS` = 3 ngày sau lần "chưa" cầu hôn lại được (buổi bù
  còn lại bị bỏ qua), và lần này cô ấy đồng ý (kết bình thường; câu "You asked me again. I said I'd be braver. I am."
  thay cho "Oh my gosh"). Nghe sai cả hai thì 3 ngày sau buổi bù thứ hai vẫn mở: chậm hơn, không bao giờ khóa. Lúc chờ,
  Sổ tay ghi "Zoe cần thêm n ngày".
- Sau chia tay: máy có sẵn: 7 ngày (`COURT_AGAIN_DAYS`), "Nói chuyện lại" (`drama/cinema.ts`), tỏ tình lại, một buổi hẹn
  trước khi cầu hôn. Buổi hẹn đó là của riêng tuyến nếu tuyến có (`Suitor.again`: cảnh đầu tiên mở theo `if` / `unless`
  của cảnh, `courtAgainDate`), không thì buổi hẹn 1 như cũ (mọi tuyến khác). Zoe: `cinema-again-1` "một vé suất cuối"
  khi đã bỏ về ở buổi 8 (`zoe-walked-out`) và chưa nghe buổi 9: cô ấy kể đã quay cảnh cuối một mình, buổi công chiếu đã
  diễn ra; thay cho buổi 1 nghe lại ("I talked to Max until three").
- Không thêm CourtStep nào. Mọi thứ mới là event `scene` (kind đã có).

## 4. Dạng dữ liệu

Mọi trường mới đều **tùy chọn** (`core/town/romanceTypes.ts`):

- `ChatLine.careful`: phát dòng này ở chế độ rõ từng từ (chỉ sau một lựa chọn).
- `ChatChoice.id` (điểm rẽ thứ hai / lựa chọn con; không có = điểm rẽ đầu, lưu dưới id cảnh như cũ), `ChatChoice.hear`
  (chỉ số các câu phải nghe).
- `ChatAct = 'touch' | 'quiet' | 'joke' | 'gift' | 'stay' | 'leave'`.
- `ChatOption`: `en` thành tùy chọn (hành động im lặng), `act`, `heard`, `then` (lựa chọn con sau câu đáp thứ `after`),
  `rejoin: 'end'`, `sets`, `ends: 'part'`.
- `RomanceScene`: `choices` (điểm rẽ thêm trên thân), `if` / `unless` cấp cảnh.
- `Suitor`: `endings?: { good?: RomanceScene; later: RomanceScene }`, `mends?: readonly RomanceScene[]`.

Engine thuần (`core/town/romanceBranch.ts`, có test):

- `scenePath(scene, picks, memory)`: từ các lựa chọn đã bấm trong cảnh, trả về các câu đang hiện (thân + đoạn rẽ, câu nào
  giấu nghĩa, câu chìa khóa, câu nghe sai), điểm rẽ đang chờ (`ask`) hoặc hết cảnh (`ended`), và các lựa chọn đã chọn
  (`picks`: `{ key, id, points, heard, ends }`). StoryChat chỉ vẽ cái nó trả về. Khóa điểm rẽ (`branchKey`) là id cảnh cho
  điểm rẽ đầu, `<sceneId>:<choiceId>` cho các điểm khác.
- `remembered(scene, flags, { hasEx })`: như cũ, nhưng đánh lại mọi chỉ số (`after`, `hear`, `choices[]`) và giữ các câu
  dựa vào cờ của chính cảnh.
- `routeBond`, `proposalEnding`, `heardRight`, `setFlags`, `sceneOpen`, `everyLine` (mọi câu của mọi nhánh, cho clip và
  CG), `routeFlags`.
- `finishRomanceStep(step, picks, …)` (lifeStore) nhận **danh sách** lựa chọn; mỗi điểm rẽ ghi `withChoice` một lần và trả
  điểm một lần. Cách gọi cũ (một lựa chọn) vẫn chạy.
- `cg.playedLines(scene, picked, choices)`: album CG theo đúng đường đã chơi; `audioInventory` dùng `everyLine` và thêm câu
  `careful` với khóa clip `careful`.

**Tương thích (test bắt buộc)**: `romanceBranch.test.ts` giữ một bản chép cứng của trình chơi cũ và so với `scenePath` trên
mọi cảnh không dùng trường mới của mọi tuyến (Lily là ca chính): cùng câu, cùng thứ tự, cùng nét mặt và CG, với mọi lựa
chọn và mọi bộ trí nhớ (hơn 1000 tổ hợp). Thêm một lần chụp trước / sau khi đổi engine (script tạm, đã xóa): 1250 tổ hợp
giống hệt; `romanceSteps` giống hệt trên mọi tuyến trừ Zoe; chỉ `cinema-date-8` khác (cố ý).

**Luật nội dung** (test chặn, `romanceBranch.test.ts`):

- thân ≤ 9 câu hiện ra trên mọi đường; tối đa 2 điểm rẽ trên thân + 1 tầng con; cả cảnh ≤ 26 câu có tiếng (cộng mọi
  nhánh);
- điểm rẽ có `hear` phải có ít nhất một lựa chọn `heard: true` và một `heard: false`; câu chìa khóa là câu cô ấy nói, có
  tiếng; câu `careful` chỉ nằm sau một lựa chọn;
- mọi cờ dùng trong `if` / `unless` phải được đặt ở đâu đó trên tuyến; mọi đường (với mọi trí nhớ) đều tới được cuối cảnh;
  id không trùng; `ends: 'part'` chỉ ở lựa chọn con;
- chỉ Zoe có cảnh rẽ nhánh, `endings` và `mends`.

## 5. Lưu và đồng bộ

**Không có key mới.**

| Cái gì | Ở đâu | Merger |
|---|---|---|
| điểm rẽ đầu của cảnh | `town-life.choices[sceneId]` (như cũ) | `mergeTownLife`: hợp, lựa chọn sớm hơn thắng |
| điểm rẽ khác / lựa chọn con | `town-life.choices['<sceneId>:<choiceId>']` (`isId` đã cho phép `:`) | như trên (có test, cả hai chiều) |
| "chưa", buổi bù, kết | `town-life.events` kind `scene`, `o` = id cảnh / `cinema-end-good` / `cinema-end-normal` | hợp |
| điểm tình cảm | `town-progress` qua `addFriendPoints` | như cũ |

- Bản build cũ đọc dữ liệu mới vẫn ổn: khóa `a:b` và event `scene` lạ được giữ, chỉ không dùng. Hai máy khác bản build có
  thể thấy một cảnh "phẳng", không mất dữ liệu.
- Người đang có tiến độ: id cũ giữ nguyên nghĩa; ai đã đính hôn / cưới Zoe thì không bị xét kết lại. Không migration,
  không bump `LIFE_VERSION`.

## 6. Giao diện

- **StoryChat** (`features/town/romance/StoryChat.tsx`):
  - lựa chọn lời nói như trước; hành động in nghiêng với icon lucide (Hand, MessageCircleOff, Laugh, Gift, Armchair,
    DoorOpen), hành động im lặng không có dòng tiếng Anh;
  - cảnh rẽ nhánh: lựa chọn đã bấm hiện lên, rồi đoạn đáp từng câu; cảnh cũ vẫn hiện lựa chọn + cả câu đáp một lần như
    trước;
  - câu chìa khóa khi đang hỏi: chữ tiếng Anh và nghĩa đều giấu (`PathItem.textHidden`, `hidden`), chỉ có tên người nói,
    ▶, rùa (vẫn nối âm) và nút nhỏ "Hiện chữ" (state của lần chơi này, `scenePath(…, read)`: chọn sau đó là `read`, không
    `heard`); phím tắt chung trỏ vào nó; chân dung giữ nét mặt trước đó (`faceLines`: câu đang giấu không mang nét mặt
    nào); chọn xong hiện hết; sau khi nghe sai: "Zoe vừa nói gì?" (đóng sẵn);
  - CG theo câu, kể cả câu trong đoạn đáp (`cg`);
  - ở cảnh rẽ nhánh, khung lựa chọn **nằm trong dòng chảy**, không ghim ở đáy khung (cảnh cũ vẫn ghim như trước): trên
    điện thoại khung Sổ tay chỉ cao khoảng 370px, bốn lựa chọn cao khoảng 480px, ghim thì không cuộn tới được câu hỏi và
    lựa chọn 1. Khi hỏi, câu chìa khóa được cuộn lên ngay dưới chân dung, câu hỏi và các lựa chọn ở dưới; cạnh câu hỏi có
    ▶ / rùa phát lại câu chìa khóa.
- **Tên cảnh**: đầu cảnh đang chơi là tên bước của Sổ tay (`RomanceStep.label`), không phải `scene.title` (quyết định 6,
  mọi tuyến).
- **Tình cảm**: không số, không ghi chú, cả giữa lẫn sau cảnh. Nét mặt đổi theo lựa chọn; nhịp tim nhỏ cạnh tên khoảng 1
  giây (lên: `--accent`, xuống: nhạt), tắt khi `prefers-reduced-motion`, chỉ ở cảnh rẽ nhánh. "Chưa" ở cầu hôn không có
  pháo hoa.
- **Kỷ niệm**: không ghi kết nào; tranh và câu thoại của cảnh là đủ.
- **Admin** (sandbox `#/duyet-k7q2m9x4`): trong Sổ tay của người đang hẹn hò, mục đóng "Admin: chơi lại một cảnh (không ghi
  điểm)" liệt kê mọi cảnh của tuyến (cả kết và buổi bù) với nút "Chơi lại"; xong cảnh, ghi chú "Chơi thử xong, không ghi
  gì. Các lựa chọn: …" và nút "Chơi lại cảnh này". Chơi lại không ghi lựa chọn, điểm hay event nào.
- Đúng một `.btn-primary` (Tiếp / Xong), chữ ≥ 13px, chỉ token màu. Mọi chuỗi mới có tiếng Anh (`i18n-scan`, bundle `town`;
  nghĩa của câu Zoe trong `town/romance-cinema-meaning.ts`).

## 7. Chi phí (clip)

- Pilot thêm **75 câu tiếng Anh mới có tiếng** (so với bản Zoe trước khi rẽ nhánh): buổi 4: 14, buổi 7: 15, buổi 8: 9, cầu
  hôn: 1, kết đẹp: 1, "chưa": 3, buổi bù 1: 17, buổi bù 2: 15. Trong đó 6 câu `careful` dùng khóa clip `careful`.
- **Chưa làm clip nào.** Câu chưa có clip đọc bằng giọng trình duyệt như luật hiện giờ; không bao giờ có request trả phí.
- Key free: khoảng 28 clip dùng được một ngày (`--bundle`), tức khoảng 3 ngày key cho pilot. Nên làm câu chìa khóa và câu
  `careful` trước.
- Giữ chi phí thấp: chỉ cảnh chính rẽ nhánh; hành động im lặng không tốn clip; đoạn rẽ ngắn; trần 26 câu một cảnh.

## 8. Pilot Zoe (`data/romance/cinema.ts`)

- **Id các lựa chọn** (`town-life.choices` đã lưu trỏ vào chúng): lựa chọn giữ nghĩa giữ id cũ (7-b1, 7-d, 7-d1, 7-d2,
  8-a, 8-b, 8-c1, 8-c2, mend-2-c); lựa chọn đổi nghĩa ở bản rà A+ lấy id MỚI, không dùng lại chữ cũ (4-d/e/f/f1/f2,
  7-e/f/f2/g, 8-d, mend-1-d/e/e1/e2/f, mend-2-d/e/e1/e2). Lựa chọn đã lưu với id cũ không còn trong nội dung thì bị bỏ
  qua (`routeBond`, `setFlags`, `heardRight`), không lỗi.
- **Buổi 4** (`cinema-date-4`, can't / can): câu chìa khóa 5 "And I can't act in front of people." Đúng: d "Then we
  start small. Just you, me and my phone." (+20), e đùa "Practice on me. I fall asleep in movies anyway." (+15). Nghe
  nhầm thành "can", ấm như câu đúng: f "Then let's invite everyone to watch you rehearse." (−5) → cô ấy nói lại rõ →
  `again` (f1 +10, f2 −5); g "Then you're ready. I'll ask Tom to start on a poster." (−5). d, e, f1 đặt
  `zoe-audience-of-one` (buổi 10 nhắc: "Remember when my whole audience was you?").
- **Buổi 7** (`cinema-date-7`, I'd have / I'll): trước câu chìa khóa, một điều mới: năm lớp năm cô được vai chính trong
  vở kịch của trường, đứng đơ ra, bạn thân Ruby nói thoại thay (gốc của "can't act" ở buổi 4; buổi 8 nhắc, buổi 10 trả:
  "I said every line. Nobody had to say them for me."). Câu chìa khóa 7 "A year ago, I'd have said no to Iris. I'd have
  hidden in the ticket booth." (chữ của cô là "trốn", không phải "chạy" như Lily). Đúng: e "But you didn't hide. You're
  still here. So am I." (+20), g đùa "You'd have hidden from me too. Admit it." (+10). Vụng: f "Then don't say no this
  time. I'll be right next to you." (0, từ 2026-12-23; trước đó tính là nghe nhầm, −5) → cô nói lại, cơ hội thứ hai (b1,
  f2). Nghe nhầm thành "I'll say no", ấm như câu đúng: d "Then let's
  get you home. No big decisions tonight." (−5) → cô ấy gọi lại → d1 quay lại / d2 về hẳn (`rejoin: 'end'`, cờ
  `zoe-left-alone`). Các đường còn lại đặt `zoe-stayed` (buổi 8 và kết đẹp nhắc lại). Câu cuối của cảnh, đường nào cũng
  nghe (trừ d2): "Thank you for not saying it's gonna be okay. Stay till the lights go out?" (sau f2: "Stay anyway.
  Till the lights go out.").
- **Buổi 8** (`cinema-date-8`, khủng hoảng, haven't / I've): khủng hoảng của riêng cô, không phải của Lily (không vali,
  không lá thư "phòng khi cần"): cô xem lại cảnh cuối và thấy mình đứng đơ như hồi vở kịch, xóa bản dựng, điện thoại mở
  sẵn số Iris để hủy. Câu 3 (`if: 'zoe-stayed'`) và 4 (`if: 'zoe-left-alone'`, `unless: 'zoe-stayed'`) nhớ buổi 7; câu
  chìa khóa 6 "Iris? I haven't called her yet." Đúng: a "Then don't call… I'll hold the lights." (+25), b "Then nothing's
  lost yet. You're allowed to want this…" (+20). Nghe nhầm thành đã gọi, ấm như câu đúng: d "Then call her back tomorrow.
  Tell her you're better. I'll come with you." (−5) → nói lại rõ → c1 "Then don't call… I'll hold the lights." (+12) / c2
  bỏ về (−10, `ends: 'part'`, cờ `zoe-walked-out`); e "Then it's done. Come here. We'll fix it with her in the morning."
  (−5). a và c1 đặt `zoe-lights`. Cô lấy máy quay ở quầy vé rạp. Buổi 9: "You said all night" chỉ sau a (`if:
  'cinema-date-8-a'`), sau c2: "Again… try number eleven." rồi "But you came back. At one in the morning. With coffee.";
  b được nhắc trong lời thề. Mỗi buổi 4–8 kể một điều mới (mẹ dặn "đừng có khoe", hai trăm tấm áp phích, Max dạy cô dựng
  phim, vở kịch lớp năm, đứng đơ trong cảnh cuối), không lặp một nỗi bất an.
- **Mô-típ** (đèn, hàng ghế, khán giả): chỉ ở các nhịp chính (lời hứa cầm đèn ở buổi 8, công chiếu ở buổi 10, cầu hôn, lời
  thề) và mỗi mô-típ một lần trong đời sống sau cưới (đèn: chương 8, tên trên credit; hàng ghế: chương 14; khán giả:
  chương 17). Chỗ khác nói bằng đồ vật, nơi chốn, cử chỉ (cuống vé, cà phê lúc hai giờ sáng, pin máy quay, nắm tay).
  "Hai giờ sáng" còn ở buổi 9 và một câu thường ngày; nhạc đồng quê hai lần (buổi 3, buổi 9); "I chose you" hai lần
  (buổi 2, chương 11).
- **Sau cưới** (`story`, 18 chương): mỗi chương một chuyện nhỏ cụ thể (máy chiếu giữa đống thùng, ba ổ cứng không đôi tất,
  vòi nước rỉ, con vịt và bó hoa cúc, chiếc ô lộn ngược, danh sách đi chợ và chậu cây Gus, cuống vé đầu tiên trong ví),
  có lời dẫn, dài 4–7 câu, không còn nhịp "sợ rồi can đảm" lặp lại. Bốn chương có lựa chọn: 5 (ngày không máy quay), 13
  (Westbay gọi), 15 (danh sách đi chợ), và 9 (lễ hội từ chối) có câu chìa khóa: "Not tonight. I can't look at it
  again." (can't / can; đúng: cất lá thư, hoặc im lặng úp nó xuống; nghe nhầm: đọc cùng nhau, đọc câu tệ nhất).
- **Cầu hôn**: `endings.good` (`cinema-proposal-good`, 9 câu, nhắc `zoe-stayed`), `endings.later`
  (`cinema-proposal-later`, 9 câu: có câu nối từ phim tới nhẫn, và một câu nhớ lại: `zoe-left-alone` hoặc "em nói một
  đằng, anh nghe một nẻo"); cảnh cầu hôn thường, khi đã từng "chưa", đổi bốn câu trước chiếc nhẫn (cô ấy đã xem phim rồi).
  Lời dựng cảnh (hiện ở đầu cảnh) của cả ba bản giống nhau, không kể trước phim có gì hay có nhẫn.
- **Buổi bù**: `cinema-mend-1` "Đi dạo ra cầu câu" (fifteen / fifty: "We've got fifteen minutes before my shift. Walk me to
  the pier?"), `cinema-mend-2` "Suất chiếu nhỏ cho một người", chiều muộn như buổi bù 1 hẹn (wanna / won't: "I wanna cut the last ten seconds.", viết sẵn "wanna" để clip và giọng trình duyệt đều nói rút gọn;
  nghĩa tiếng Việt không còn kể trước đoạn nào).

## 9. Kế hoạch

| Giai đoạn | Việc | Trạng thái |
|---|---|---|
| 1. Engine | kiểu dữ liệu, `scenePath`, bond, kết + buổi bù trong `romanceSteps`, `finishRomanceStep` nhiều lựa chọn, StoryChat, luật nội dung + test, i18n | xong (chưa commit) |
| 2. Pilot Zoe | buổi 4, 7, 8, cầu hôn + `endings` + 2 `mends` | xong, chưa có clip |
| 3. Owner chơi | sandbox admin, nút "chơi lại cảnh này" | nút xong; owner chưa chơi |
| 4. Các tuyến khác | chỉ khi owner OK pilot; Lily chỉ khi owner bảo | Priya (Westbay) xong, §12; Amira xong, §13; chưa ai đọc |

**Rủi ro**: chi phí clip; nội dung do model viết, chưa ai đọc (câu chìa khóa phải thật sự quyết định); số đường đi tăng
(test duyệt mọi đường); bị trừ điểm có thể thấy như bị phạt (điểm âm nhỏ, luôn có cơ hội thứ hai); máy build cũ thấy cảnh
"phẳng".

## 10. Khác thiết kế, và chưa làm

- `sceneFlags(life, suitor)` thành `sceneMemory(life, placeId, now)` (trả cả `hasEx`), gắn vào từng bước (`step.memory`).
- Cờ trong cùng cảnh theo lựa chọn vừa bấm (không theo lần chơi trước), xem §3.
- Chia tay: điều kiện "hai lần liền" là bẫy ở điểm rẽ rồi `ends: 'part'` ở lựa chọn con ngay sau, cộng `bond-low`; lựa chọn
  bỏ về luôn có ở buổi 8 (không chỉ khi có `zoe-left-alone`), nhưng chỉ chia tay khi bond thấp.
- Kết đẹp là một cảnh riêng thay cho cảnh cầu hôn; album "Kỷ niệm" vẫn hiện các câu của cảnh cầu hôn thường (chưa có CG
  riêng cho kết đẹp).
- Test merger cho khóa `a:b` nằm trong `romanceBranch.test.ts` (không thêm vào `syncMerge.props.test`).
- **Chưa làm**: đếm câu chìa khóa vào `town-ear`; hơi ấm +5 cho hôn nhân sau kết đẹp (`drama.warmthOf`); khoảnh khắc riêng ở
  đám cưới; chơi lại trong "Kỷ niệm" cho mọi người (quyết định 5); clip.
- **Chưa kiểm**: tiếng (chưa nghe câu nào), điện thoại thật, chạm.

## 11. Học từ visual novel phổ biến

Owner (2026-12-10, qua session chính): "nhớ tham khảo mấy erogame phổ biến, nó là best practice". Chỉ lấy **cách làm**
của các dating sim / visual novel lành mạnh, không chép truyện, nhân vật, tên, hình hay câu chữ nào.

**Đã dùng**

- **Tim nhỏ thay cho con số** (kiểu social link của Persona, tim của Mystic Messenger): câu trả lời tốt nhất cho nhiều điểm
  hơn, phản hồi lúc chơi là nhịp tim nhỏ cạnh tên (lên sáng, xuống nhạt) và nét mặt; con số chỉ hiện một lần khi xong cảnh.
- **Ngưỡng tình cảm ẩn** (kiểu Tokimeki Memorial): bond không hiện ở đâu cả; nó chỉ quyết định kết lúc cầu hôn (≥ 0,7 đẹp,
  ≥ 0,4 bình thường, dưới đó "chưa") và cờ `bond-low` ở đoạn khủng hoảng. **Sự kiện mở theo cờ**: câu thoại theo cờ
  (`zoe-stayed`, `zoe-left-alone`), buổi bù mở theo event, `if` / `unless` cấp cảnh có sẵn cho buổi hẹn sau.
- **Tuyến chung rồi rẽ, rẽ rồi nhập lại** (common route → character route): mọi nhánh quay về thân cảnh (`rejoin`), chỉ
  một chỗ rẽ cứng (bỏ về ở buổi 7, chia tay ở buổi 8). Giữ nội dung và clip vừa túi tiền.
- **Thói quen Ren'Py người chơi quen**:
  - **lịch sử câu (backlog)**: cảnh là một khung chat, mọi câu đã qua vẫn nằm đó để cuộn lại, có ▶ nghe lại từng câu;
  - **lựa chọn đã chọn hiện mờ hơn** khi chơi lại (admin): khung trong suốt, chữ mờ, dấu ✓ "Đã chọn lần trước" (từ
    `town-life.choices` và các lần chơi lại trong phiên);
  - **tua qua câu đã đọc** khi chơi lại: nút "Tua tới lựa chọn" / "Tua tới cuối cảnh" (chỉ ở chế độ chơi lại; nút chính vẫn
    là Tiếp);
  - **không có lựa chọn tính giờ**: người học cần nghe lại, nghe chậm bao nhiêu cũng được;
- **Các kết**: đẹp / bình thường / "chưa"; không có huy hiệu "kết xấu" nào; "chưa" và chia tay luôn có đường quay lại.
- **Tên chương chỉ hiện sau** (như tên tập phim hiện lúc hết tập): tên cảnh chỉ còn ở Kỷ niệm.

**Bỏ qua, và vì sao**

- **Lựa chọn tính giờ** (kiểu Telltale): phạt người nghe chậm, ngược mục tiêu học.
- **Thanh tình cảm / điểm hiện số** (quyết định 1): biến cảnh thành trò tối ưu điểm, người học sẽ đọc thay vì nghe.
- **Lưu / tải nhiều ô (save slots)** để thử mọi nhánh: lựa chọn đầu tiên là lựa chọn được tính (`town-life` đồng bộ, lựa
  chọn sớm hơn thắng). Thử nhánh khác chỉ ở chế độ chơi lại của admin, không ghi gì (quyết định 5).
- **Báo trước "điểm không quay lại"** (đã làm, rồi bỏ): owner không muốn ghi chú nào, để người chơi tự cảm nhận (quyết
  định 6). Cũng vì lý do đó bỏ ghi kết trong Kỷ niệm và tổng điểm cuối cảnh.
- **Tua câu chưa đọc / tự chạy (auto-mode)**: cảnh là bài nghe, câu tự đọc khi hiện ra; chỉ cho tua khi chơi lại.
- **Nhiều tuyến cùng lúc, ghen tuông, kết xấu nặng nề**: ngoài phạm vi lành mạnh và quá tốn clip.

## 12. Tuyến thứ hai: Priya (Westbay, `data/city/romance/priya.ts`)

Viết lại theo chuẩn Zoe (session chính, 2026-12-10). Westbay chưa có clip: mọi câu là giọng trình duyệt, nên câu chìa
khóa dựa vào số, giờ, haven't / I've, wanna / won't (không dùng can / can't). Gói drama (PACK) giữ nguyên.

- **Vết thương**: cô nhận công việc Sarah đã từ chối bốn năm trước, "some days it feels borrowed"; vì thế cô ồn ào,
  không bao giờ nói mình thấy sao, làm xong mọi báo cáo nhưng không xong việc gì cho riêng mình. Gieo ở buổi 3, trả ở
  buổi 9 (mặt sau lá thư mời cũ, nét chữ Sarah: "Hỏi Priya…"), cầu hôn ("Not because someone else said no. You're my
  first choice") và lời thề ("Today I'm marrying somebody who asked me first").
- **Đường đi**: tỏ tình (Hana ghi hai phút vào lịch; hoa đưa thẳng, không giấu sau lưng) → 1 giỏ điện thoại quán Gianna
  → 2 đu quay của Fay → 3 sạp bà Mei, **rẽ nhánh** (haven't / I've: "Four years, and I haven't told her that. Not
  once."; nghe nhầm thành đã kể: hỏi Sarah nói gì, hoặc mừng là Sarah biết) → 4 cuốn sách thư viện trễ mười một tuần
  (không lựa chọn) → 5 họp thứ Hai chín phút rồi phòng mười bốn, **rẽ nhánh** (fourteen / forty) → 6 karaoke quán Bo:
  "If I'm loud, nobody asks if I'm any good", ông Whitlock mở chức mới → 7 trưa thứ Bảy ở bàn làm việc, bảy bản nháp,
  "everyone sees who should have had my job" → 8 **khủng hoảng, rẽ nhánh** (wanna / won't) → 9 tập hồ sơ cũ của Hana
  → 10 chuyến phà Chủ nhật, ly cà phê đầu tiên uống hết trong bốn năm, "I love you. That's not an action item." → 11
  thứ Ba đầu tiên Sarah lên làm (hai cái bàn kê sát, cái dập ghim ở giữa)
- **Khủng hoảng** (buổi 8, của riêng cô, từ chuyện `offer` của docs/city.md, không phải vali của Lily hay bản dựng bị
  xóa của Zoe): bốn giờ năm chiều thứ Sáu, ngồi ở bậc thang dưới cùng của sảnh, ngoài thư mời Sarah cô đã gõ sẵn
  "Bàn giao công việc" của chính mình, định mời Sarah nhận luôn ghế của cô lúc bốn giờ mười. Câu chìa khóa 6 "Four
  years of it. And I wanna keep it." Đúng: a "Then keep it. Give Sarah the new post. Not your job." (+25), b im lặng
  gấp tờ Bàn giao (+20). Nghe thành "won't", ấm như câu đúng: c "Then it's brave. I'll stand right here while you tell
  her." (−5) → cô nói lại rõ → c1 (+12) / c2 bỏ đi (−10, `ends: 'part'` khi bond thấp, cờ `priya-left-at-four`); d
  "Then let Hana read it to her." (−5).
- **Cờ**: `priya-first-told` (buổi 3) → buổi 8, kết đẹp; `priya-cupboard` (buổi 5) → chương 14; `priya-kept-job` (buổi
  8) → buổi 8 cuộc gọi, buổi 9 máy hủy giấy; `priya-left-at-four` → buổi 9, kết "chưa", buổi hẹn lại `priya-again-1`;
  `priya-date-9-a` (hỏi câu trả lời thật) → lời thề.
- **Cầu hôn** "Hỏi cho đàng hoàng" (vỉa hè 9:25 trước họp, Hana sau ô kính): thường, `priya-proposal-good` (cả vòng họp
  vỗ tay, buổi họp trễ lần đầu sau bốn năm), `priya-proposal-later` ("Ask me again. I'll be listening."). Buổi bù:
  `priya-mend-1` (want / won't: "And I want the phones off tonight. All three."), `priya-mend-2` (seventeen / seventy).
- **Sau cưới**: 14 chương (ba điện thoại một ổ cắm, thứ Bảy không có họp tám giờ, Hana ghi "Về nhà" bằng bút mực, lần
  đầu giận bằng lời thường vì sữa, nửa tiếng của Sarah có câu chìa khóa thirty / thirteen, cái dập ghim thứ hai, bát
  súp, sách trả sớm hai ngày, tiệc sinh nhật Hana, câu trả lời thật, ngày nghỉ phép, điện thoại đỏ đồ chơi, ly cà phê
  thứ một trăm, một năm sau Hana điều hành buổi họp). Mặt khi nói theo tờ chín mặt (`docs/portraits/westbay/priya.md`).
- **Không phải tuyến kín hai người** (owner, 2026-12-10): người xung quanh nói trong cảnh của cô (`who: 'other'`, `as`:
  id cư dân thị trấn như `office` = Sarah, hoặc người Westbay), nói với cô, với người chơi và với nhau. Các mối nối:
  - Hana ↔ Priya: giữ lịch, bấm giờ từng phút (tỏ tình "One minute forty", buổi 8 "Line two rings at ten past", buổi
    11, tiệc sinh nhật "Item eleven is a bit early"); giữ lá thư cũ bốn năm (buổi 9); một năm sau điều hành buổi họp.
  - Hana ↔ Sarah: thuộc giờ gọi của Sarah (buổi 8); kê hai cái bàn sát nhau rồi giả vờ nghe điện thoại (buổi 11).
  - Sarah ↔ Priya: Sarah trên đường dây số hai lúc bốn giờ mười (buổi 8, câu khác theo `priya-kept-job`); hai cái bàn
    (buổi 11): a / b ấm lên, c (`priya-date-11-c`, để hai người bàn công việc) giữ hai người khách sáo: lời thề Sarah
    ngồi hàng cuối, chương 5 "it took her a while"; đường nào Sarah cũng vỗ tay trước và trao cái dập ghim.
  - Vivian ↔ Priya (bạn cũ) và Vivian ↔ người chơi: buổi 7 "So this is the lunch man", chưa chịu; a / b chịu dần, c
    (`priya-date-7-c`) "still deciding" tới lời thề "I've decided. You'll do." (người không ưng rồi xuôi).
  - Mr Whitlock ↔ Priya: cảm ơn mọi người sau họp chín phút, biết phòng mười bốn là cái kho (buổi 5, khi không tìm thấy
    cô), "The meeting can wait five minutes" lúc cầu hôn; Vivian chê ông gọi thị trấn của Sarah là Old Bridge (7-c).
  - Gianna (buổi 1: bốn năm ba cái điện thoại, tối nay không cái nào), Fay (buổi 2), Mei (buổi 3 "your young man", buổi
    bù 2), Mr Finch (buổi 4, "sorry, sorry"), Bo (buổi 6), Captain Odile (buổi 10, chuyến 11.012), Amira ở sạp gia vị
    (buổi bù 1 "He must be special"), Claire ở Harbour Press (chương 8: cuộc dạo thứ 101 do Priya viết), Tess ở xe cà
    phê (chương 13: ly thứ một trăm).
  - Gia đình: bố đã đi hết một trăm cuộc dạo (buổi 4), mẹ gọi quầy Hana hai lần (buổi 10), mẹ soạn chương trình kỳ nghỉ
    (chương 11: "Now you know where I get it from") và chương trình lễ cưới (lời thề). Chỉ được kể (không có giọng).
- **Giọng**: Gemini Achernar như Lily, phân biệt bằng cách nói và giọng Anh nhẹ (`cityVoices.ts`, docs/audio.md); bỏ
  Kokoro từ 2026-12-10.
- **Engine**: dòng `who: 'other'` (`as`): tên và giọng của người đó (`romanceAudio otherName / romanceVoice`), không đổi
  mặt trên chân dung, câu của người Westbay vào danh sách clip Westbay theo giọng họ; cuộc gọi từ thị trấn thay cho cảnh trong ngày nay không đánh dấu chương sau cưới là đã nghe (chương chờ
  ngày gặp mặt); danh sách câu Westbay (`westbayLines`) đi mọi nhánh qua `everyLine`, bỏ câu nói lại rõ (không clip).

## 13. Tuyến Westbay: Tess (`data/city/romance/tess.ts`)

Viết lại theo chuẩn Zoe (session phụ, 2026-12-10), gọn hơn Priya. Chọn một tính cách: **tươi tắn**, như tờ chân dung
và tin nhắn của cô (`docs/portraits/westbay/tess.md`, `chats.ts ct-tess-*`): nói chuyện với mọi người, đếm mọi thứ,
gọi người ta là "love"; không còn những câu cụt lủn khô khan. Gói drama (PACK) giữ nguyên, vẫn là Tess khô cũ.

- **Vết thương**: hai mẹ con chuyển nhà chín lần trước khi cô mười sáu tuổi, nên mọi thứ của cô luôn sẵn sàng để đi:
  xe cà phê có bánh, cái khuôn bánh đã qua chín căn bếp mà chưa bao giờ được dỡ ra, bốn đô hai mươi tiền vé xe trong
  túi tạp dề, và tám trăm đô "tiền để đi" mà cô góp vào tiền cọc hãng taxi của Rico mà không biết vì sao. Cô thuộc món
  của mọi người; chẳng ai hỏi món của cô (sô-cô-la nóng). Gieo ở tỏ tình và các buổi 1–3, trả ở buổi 8 ("I gave my
  leaving money to Rico, and I never left"), cầu hôn và lời thề.
- **Giấc mơ và tiền** (hai điểm review cũ chưa trả): tiền cửa hàng là tiền để dành từ ca lái xe số hai, từ hồi văn phòng Rico mở (canon: "for her café savings"); buổi 5 cô
  ký hợp đồng thuê cửa hàng ở bờ biển, buổi 8 khai trương. Tám trăm đô không cần lấy lại: cô hiểu ra mình đã đem "tiền
  để đi" cho đi, và đã ở lại. Engine tình yêu không đọc được cờ của truyện chính (`job-live:tess-paid`), nên tuyến tự
  đứng được; với `gatehouse-2` ("cái xe ở lại đã") chỉ lệch nhẹ: xe vẫn ở, nhưng vào đứng trong góc cửa hàng.
- **Đường đi**: tỏ tình (suốt một tháng sáng nào cũng cắm một bông hướng dương của Nora vào bình trên xe; bông thứ ba
  mươi, "What do you drink, Tess?") → 1 cabin số bảy ở vòng đu quay của Fay (Rico đặt giùm), sô-cô-la nóng từ máy
  trong ga, nút số bốn mươi hai → 2 bếp Twin Ovens buổi tối (Poppy cho mượn lò), cái khuôn bánh của chín căn bếp →
  3 bảng giờ tàu của bà Okafor, **rẽ nhánh** (eighteen / eighty: "And Westbay's been eighteen months. That's the
  longest I've stayed anywhere."), gieo tiền vé xe và tám trăm đô → 4 một đêm trên xe số hai, Rico trên bộ đàm, chở
  Pete về → 5 cửa hàng trống, **rẽ nhánh** (giờ: "The agent's meeting me here at a quarter to nine tomorrow.", a
  quarter to / a quarter past) → 6 sơn tường vàng hoa anh thảo: Rico sơn, Claire mang sách nấu ăn cũ, mười hai ly cà
  phê của Priya; xe vẫn đỗ ngoài vỉa hè, chưa dỡ → 7 **khủng hoảng, rẽ nhánh** (won't / wanna) → 8 khai trương, Pete
  tới lúc sáu giờ năm, bà Okafor đóng ô cửa đi uống ly đầu, Emma gọi từ thị trấn.
- **Khủng hoảng** (buổi 7, của riêng cô, không phải vali của Lily hay bản dựng bị xóa của Zoe): mười một giờ đêm Chủ
  nhật, trước sáng khai trương, cô đã chất lại đồ lên xe cà phê và đẩy về chỗ cũ ở quảng trường nhà ga. Câu chìa khóa
  (câu 4) "Tomorrow's the first morning in the shop. I won't be there." Đúng: a "Won't? Then tell me what scares you.
  I'm not going anywhere." (+25), b im lặng lấy cái khuôn bánh ra, mở nắp, đặt lên quầy (+20), cả hai đặt
  `tess-unpacked` (nửa đêm hai người đẩy xe bốn trăm bước xuống bờ biển). Nghe thành "wanna", ấm như câu đúng: c "Then
  I'll be there at six, Tess. Your first customer." (−5) → cô nói lại rõ ("I won't. I'm not opening it.") → c1 (+12) /
  c2 bảo cô ngủ một giấc rồi về (−10, cờ `tess-left-the-cart`, `ends: 'part'` khi bond thấp); d "Then let's tell Rico.
  He'll bring the whole station at six." (−5, Rico trên bộ đàm).
- **Cờ**: `tess-eighteen` (buổi 3) → kết đẹp, lời thề ("You asked to see month nineteen"); `tess-on-time` (buổi 5) →
  buổi 7; `tess-unpacked` (buổi 7) → buổi 8; `tess-left-the-cart` (buổi 7) → buổi 8 (cô tự đẩy xe xuống lúc năm giờ
  năm mươi), kết "chưa", buổi hẹn lại `tess-again-1` (tiếng chuông cửa mới); `tess-date-8`.
- **Cầu hôn** "Sô-cô-la nóng lúc sáu giờ kém mười": anh đứng sau quầy của cô (chìa khóa riêng cô đưa tuần trước), pha
  món của cô, sữa cháy; nhẫn buộc trên nắp bằng dây buộc hộp bánh; "Unpack here, with me"; cô thả bốn đô hai mươi tiền
  vé xe vào hũ tiền boa; ngoài ô kính Pete, bà Okafor, Poppy vỗ tay. Kết: thường, `tess-proposal-good` (bà Okafor: "a
  punctual proposal"), `tess-proposal-later` ("Ask me again. I'm not going anywhere."). Buổi bù: `tess-mend-1` (wanna /
  won't: "I wanna show her the shop. And you.", mẹ tới chuyến bốn giờ bốn mươi, vé vào sân ga đầu tiên sau mười tám
  tháng), `tess-mend-2` (sixteen / sixty: "Sixteen people came back for a second cup. Sixteen.").
- **Lời thề** (bờ kè, mười giờ sáng sau ca sáng; không mở bằng đếm dòng, không người thân trên xe số 9): mẹ đã tới từ
  tuần trước và chưa đi, ngồi cạnh bà Okafor; "I've said yes to everyone's order for years. Today I'm saying yes for
  me."; "I promise to stay. No bus fare, no packed car."; Rico đòi đọc bài ba trang, Gus giữ micro; cà phê miễn phí tới
  một giờ, Pete được trước.
- **Sau cưới**: 10 chương có lời kể (một thùng đồ: đồ của cô vừa một thùng, cái khuôn bánh lên kệ quay chỗ móp vào
  tường; mẹ ở lại ba đêm, có lựa chọn; ly thứ một trăm của Priya, Hana gọi; bốn mươi lần "em ổn", có lựa chọn, Chủ nhật
  đóng cửa; trả chìa khóa xe số hai, Rico viết "Cảm ơn" vào sổ; bạch đậu khấu thứ Ba của Amira; bảng giá đầu tiên,
  Claire sửa chính tả; trái tim Pete vẽ trên ô kính; vạch bút chì trên khung cửa, `kid: 'some'`, có lựa chọn; một năm,
  sáu giờ năm, Pete). 8 cảnh trong ngày, 4 cuộc gọi. Mặt khi nói theo tờ chín mặt.
- **Mối nối** (để ghi vào `docs/westbay-web.md`, session chính ghi): Tess ↔ Fay (Rico đặt cabin số bảy, buổi 1); Tess
  ↔ Poppy (lò sau giờ đóng cửa, buổi 2; vỗ tay lúc cầu hôn); Tess ↔ bà Okafor (bảng giờ tàu buổi 3, đóng ô cửa ngày
  khai trương buổi 8, vé vào sân ga buổi bù 1, "punctual proposal", ngồi cạnh mẹ Tess ở lễ cưới); Tess ↔ Pete (chở về
  buổi 4, khách đầu tiên lúc sáu giờ năm buổi 8 và mỗi ngày, vỗ tay lúc cầu hôn, hàng đầu lễ cưới với ô, trái tim trên
  ô kính, một năm); Tess ↔ Rico (bộ đàm buổi 4 và 7-d, sơn tường buổi 6, bài phát biểu, xe số hai, sổ "Cảm ơn"); Rico ↔
  Gus (cái micro ở lễ cưới; văn phòng ở trạm gác cũ cạnh chòi Gus); Tess ↔ Claire (sách nấu ăn buổi 6, bảng giá chương
  7); Tess ↔ Priya ↔ Hana (mười hai ly cà phê buổi 6; ly thứ một trăm chương 3, khớp chương 13 của Priya); Tess ↔ Amira
  (bạch đậu khấu thứ Ba, chương 6); Tess ↔ Emma (gọi điện ngày khai trương; giọng thị trấn `cafe`); Tess ↔ mẹ (chỉ
  được kể: chín lần chuyển nhà, buổi bù 1, chương 2, lời thề, cảnh trong ngày 5).
- **Giọng**: Gemini Pulcherrima (giữ), cách nói và giọng riêng: "bright, quick mid-high … with a soft Northern English
  accent" (`cityVoices.ts`, docs/audio.md); bỏ Kokoro từ 2026-12-10. Khoảng 220 câu Westbay mới có clip (190 của Tess,
  29 của người quanh cô), 1 câu của Emma (clip thị trấn), 5 câu nói lại rõ (không clip).

## 14. Tuyến Westbay: Claire (`data/city/romance/claire.ts`)

Viết lại theo chuẩn Zoe / Priya nhưng gọn hơn Priya (session phụ, 2026-12-10): tám buổi hẹn, ba buổi rẽ nhánh, chín
chương sau cưới. Câu chìa khóa dựa vào số, haven't / has, wanna / won't (không dùng can / can't). Gói drama (PACK) giữ
nguyên.

- **Vết thương**: năm mười bốn tuổi cô trả lại truyện đầu tay mười một trang của Daniel (chín tuổi) đỏ lòm mực đỏ; từ
  đó nó không cho cô xem một trang nào, nên cô chỉ dùng bút chì ("A pencil rubs out") và khoanh chữ thay vì gạch. Gieo
  ở buổi 3, trả ở buổi 8 (Daniel giữ mười một trang đó hai mươi năm), cầu hôn ("Yes. In pen."), lời thề và chương 9
  (Daniel đóng khung nó).
- **Đường đi**: tỏ tình (cuốn sách cầm ngược; không hoa, không giấu gì sau lưng) → 1 thẻ thư viện hai mươi năm của
  Daniel, ông Finch phạt chín mươi đô → 2 rạp Lumen, Iris chê cái áo, Claire "biên tập" phim trong bóng tối → 3 ô ghế
  số ba quán Bo, **rẽ nhánh** (hasn't: "He hasn't handed me a page since. Not one.": chương một nó để trên quầy rồi đi, `ct-claire-2`; nghe thành "has": mừng là anh ấy
  tha thứ / lại tin cô) → 4 ba cái ô của Pete, mưa ở xe cà phê của Tess (không rẽ nhánh) → 5 mười một giờ Chủ nhật, điện
  thoại của tiệm: sách xong rồi, thứ Năm đọc trang cuối ở câu lạc bộ, **rẽ nhánh** (won't / wanna: "Thursday. He wants
  me there. I won't go."; nghe nhầm: mua hai vé xe số 9, gọi lại báo đồng ý) → 6 trà mật ong ở phòng giáo sư Adeyemi:
  "A chapter is finished when somebody else has read it", "a second reader" → 7 **khủng hoảng, rẽ nhánh** (sixty /
  sixteen) → 8 bến xe số 9, hai phong bì ở cửa xe ("Cut the rain, keep page ninety, the rest is good").
- **Khủng hoảng** (buổi 7, của riêng cô): cả cuốn sách gửi lên "chỉ cho mình em"; cô đã viết sáu mươi trang nhận xét,
  "the red pen all over again", và định chín giờ sáng mai đưa hết cho giáo sư Adeyemi để ông nói với Daniel, sau lưng
  nó. Câu chìa khóa 4 "Sixty pages of notes. It's the red pen all over again." Đúng: d "Sixty? Then you're the editor.
  Cut your own notes." (+25), e im lặng đặt xấp giấy và cây bút chì vào tay cô (+20). Nghe thành "sixteen", ấm như câu
  đúng: f "Only sixteen pages? That is kind… Send them." (−5) → cô nói lại rõ → f1 (+12) / f2 bỏ về, để Adeyemi lo (−10,
  `ends: 'part'` khi bond thấp, cờ `claire-left-notes`); g "Sixteen? I'll help. Read me the worst one first." (−5).
  Daniel gọi tối thứ Sáu: cắt được thì "Give me till Sunday. One page, from me", không thì cô nói dối "Not yet".
- **Cờ**: `claire-told-pen` (buổi 3) → kết đẹp, lời thề; `claire-ears` (buổi 5: người chơi đi nghe thay cô) → buổi 5,
  6; `claire-cut-notes` (buổi 7) → buổi 7, 8; `claire-left-notes` → buổi 8, kết "chưa", buổi hẹn lại `claire-again-1`
  (Kit, cuốn sách hai đô); `claire-shelved` (buổi bù 1).
- **Cầu hôn** "Trang giấy không phải sửa" (trang viết bút mực, "There's nothing to cut", cô viết "Yes" bằng bút mực,
  lần đầu từ năm mười bốn tuổi; tự gọi cho Daniel): thường, `claire-proposal-good` (mở cửa tiệm quá giờ, Kit chúc
  mừng), `claire-proposal-later` ("Not no. Not yet. Ask me again. I'll leave the pen out."). Buổi bù: `claire-mend-1`
  (nineteen / ninety: mười chín thùng sách tối thứ Sáu), `claire-mend-2` (wanna / won't ở quán Gianna: "I wanna read
  you something. I wrote it. Me, for once.").
- **Lời thề**: không mở bằng số dòng, không người nhà đi xe số 9; Adeyemi chủ hôn ("say them slowly"), Pete mang cái ô
  thứ tư, Daniel ngồi hàng đầu ghi chép ("I'm not crying. I'm taking notes."), bánh cưới giữa kệ truyện trinh thám.
- **Sau cưới** (9 chương): bốn mươi mốt thùng dán nhãn bút mực, "anh rể" (Daniel hỏi người chơi trước), sách của Daniel
  bán bốn mươi cuốn / chín người lạ (cái ô người khách bỏ quên), cuộc dạo thứ 101 của Priya, Kit và chương trình của
  Marcus ("Put me down in pen"), nhãn gia vị của Amira (saffron hai chữ F), truyện bốn dòng của con (`kid: 'some'`: một
  vòng tròn, "Viết tiếp"), mười giờ năm mươi chín cô tự gọi cho Daniel, một năm sau mười một trang đỏ trong khung kính.
- **Không phải tuyến kín hai người**: Daniel (`as: 'school'`: buổi 5, 7, 8, lời thề, chương 2, 8), giáo sư Adeyemi
  (buổi 6, lời thề; không nhận sách sau lưng Daniel: buổi 8, hẹn lại), ông Finch (buổi 1), Iris (buổi 2), Bo (buổi 3,
  tờ khăn giấy), Pete (buổi 4, lời thề), Tess (buổi 4, 8), Gianna (buổi bù 2), Kit (kết đẹp, hẹn lại, chương 5), Priya
  (chương 4), Amira (chương 6, có nhắc Nora, Hal). Nhà xuất bản: không thêm người mới (Harbour Press là của cô).
- **Giọng**: vẫn Gemini Erinome (như loa ga và tổng đài taxi), phân biệt bằng cách nói và giọng Anh nhẹ: "low,
  unhurried, dry … a small pause before the one word she presses on" (`cityVoices.ts`, docs/audio.md).

## 15. Tuyến Westbay: Amira (`data/city/romance/amira.ts`)

Viết lại theo chuẩn Zoe / Priya, gọn hơn Priya (session chính, 2026-12-10). Westbay chưa có clip: câu chìa khóa dựa vào
số, giờ, haven't / I've, won't, tên (không dùng can / can't). Gói drama (PACK) giữ nguyên, chỉ sửa `it is for you` thành
`it's for you` (qo-8).

- **Vết thương**: năm mười một tuổi tới Westbay không biết tiếng Anh; con số là những chữ duy nhất cô có. Ngày đầu mẹ
  dắt xuống bậc thang bến phà, cô đếm mười bốn chiếc thuyền cho hết sợ; ngày đầu đi học mất một chiếc găng, không biết
  hỏi, "walked home with one cold hand". Vì thế cô đếm mọi thứ, và kể chuyện vòng vo: ý chính luôn nằm ở cuối câu chuyện.
  Gieo ở buổi 3 (bậc thang) và buổi 7 (chiếc găng), trả ở buổi 8 (mẹ cũng đếm thuyền, "so I wouldn't see her cry"), cầu
  hôn "Không vòng vo" và lời thề ("No story today. Just the point. I love you.").
- **Đường đi**: tỏ tình (cả buổi chiều mỗi khách đưa một bông; Hal đưa bông thứ tám; bông thứ chín của bạn, "Nine
  flowers. And one of you. That's ten."; Nora nghe từ cuối dãy) → 1 tiệm hoa của Nora, Theo nói đúng một chữ → 2 đèn lồng
  của Sol ("Twelve dollars is a whole sack of cumin"; có lựa chọn: mua tặng / chia sáu đô / để dành tiền mua nghệ tây,
  `amira-date-2-c` → chương 1) → 3 bậc thang bến phà, **rẽ nhánh** (fourteen / forty) → 4 quán Gianna, **rẽ nhánh**
  (haven't / I've; bẫy kể chuyện vòng vo: "You've had everybody's cooking. You haven't had Mum's." là lời mời ăn trưa
  Chủ nhật, Gianna giục "Cara, the point") → 5 bữa trưa Chủ nhật của mẹ (bát súp đỏ; chiếc nhẫn lỏng, của bà ngoại, mẹ
  đeo cho hôm mở sạp) → 6 bài hát mưa của Jonah (Amira thả nắm xu vào mũ: gieo chuyện nhẫn) → 7 **khủng hoảng, rẽ nhánh**
  (won't) → 8 Chủ nhật, không vòng vo.
- **Khủng hoảng** (buổi 7, của riêng cô; không phải vali của Lily, bản dựng của Zoe hay ghế của Priya): sáng thứ Bảy
  sạp kéo bạt, bao nào cũng đổ ra; nhẫn của mẹ mất. Câu chìa khóa "And I won't tell Mum. Not until it's back on my
  hand." Đúng: a "Then we don't tell her. We find it. Where were you last night?" (+25), b chui vào bạt ngồi nhặt thì là
  (+20). Nghe thành muốn nói, ấm như câu đúng: c "Then let's tell her now. I'll come with you. She'll understand." (−5) →
  cô nói lại rõ → c1 (+12) / c2 bỏ đi (−10, `ends: 'part'` khi bond thấp, cờ `amira-left-at-gate`); d "Then ring her now.
  Here, use my phone." (−5). Thân cảnh: Jonah "Small, gold, a green stone? It came in during the rain song."
- **Cờ**: `amira-fourteen` (buổi 3) → buổi 8, buổi bù 2 (Odile), chương 9; `amira-heard-point` (buổi 4) → buổi 5, lời
  thề; `amira-searched` (buổi 7) → buổi 8; `amira-left-at-gate` → buổi hẹn lại `amira-again-1`, kết "chưa";
  `amira-date-8-a` (xin mẹ dạy một câu) → cầu hôn (bạn nói câu của mẹ: "She told me it was about soup."); `amira-date-2-c`
  → chương 1; `amira-date-5-b` (xin công thức súp) → chương 4; `amira-mend-1-d` → câu cuối buổi bù 1.
- **Cầu hôn** "Không vòng vo" (bậc thang bến phà lúc chạng vạng, Odile đi lên dốc không ngoái lại): thường;
  `amira-proposal-good` (mẹ, Nora bế Maya và Hal xách cá thắt nơ bước ra từ sau quầy vé; mẹ đếm "One. Two." bằng tiếng
  Anh: "That's two yeses"); `amira-proposal-later` ("Ask me again. I'll say it straight. You listen to the end."). Buổi
  bù: `amira-mend-1` (sixteen / sixty: "Carry sixteen jars to Gianna's with me."), `amira-mend-2` (ten to / ten past: "It
  goes at ten to eight. Odile never waits, not even for me.").
- **Sau cưới**: 9 chương (nhãn hũ hai thứ chữ, mẹ tới chơi dời cả tủ lạnh, thùng đá mới của Hal, sách công thức "Mum's
  Handful" ở Harbour Press, sinh nhật một tuổi của Maya có câu chìa khóa Leo / Theo, cô bé mười một tuổi mới tới, Tess và
  Priya ở sạp, bé nhà mình đếm nghệ tây hết ngón tay, một năm sau mẹ đếm thuyền bằng tiếng Anh). Mặt khi nói theo tờ chân
  dung (`docs/portraits/westbay/amira.md`).
- **Không tránh mẫu cũ**: không giấu hoa sau lưng, không dạo phố biển buổi ba, không người thân trên xe số 9 ở đám cưới,
  lời thề không mở bằng đếm.
- **Mối nối** (cho `docs/westbay-web.md`):
  - Hal ↔ Amira: đưa bông thứ tám (tỏ tình), đứng ngoài bạt "since six" (buổi 7), gửi mẹ một con cá thu kèm cả câu chuyện
    (buổi 8), "face like a wet cod" (hẹn lại), cá thắt nơ (kết đẹp, lời thề), thùng đá mới (chương 3).
  - Nora ↔ Amira: bạn từ năm mười một tuổi (buổi 1), nghe lời đồng ý từ cuối dãy, bế Maya ở kết đẹp, khóc trước tiên ở
    đám cưới, tìm chỗ ngồi cho cô bé mới tới (chương 6); Theo nói một chữ (buổi 1), kẹt ca phà (chương 5).
  - Sol (buổi 2, đèn lồng treo ở nhà mới, chương 1); Mei bán há cảo bên cạnh (buổi 2, chỉ được kể); Captain Odile (buổi 3,
    cầu hôn, buổi bù 2 "Fourteen boats out tonight, Amira. I counted them for you." theo `amira-fourteen`).
  - Gianna ↔ Amira: la giá nghệ tây mỗi thứ Ba, giục "the point" (buổi 4), buổi bù 1.
  - Jonah ↔ Amira: bài hát mưa, đoạn hai "next time" (buổi 6), nhẫn rơi vào mũ (buổi 7), chơi đủ đoạn hai ở đám cưới.
  - Mẹ Amira (chỉ được kể, Amira dịch): buổi 5, 8, kết đẹp, lời thề (nói chào mừng bằng tiếng Anh, tập cả tháng), chương
    2, 4, 9.
  - Claire ↔ Amira (Harbour Press in sách công thức, chương 4); Leo (`as: 'square'`) ↔ Nora / Amira (chương 5: "It was a
    seed stall"); Tess ↔ Priya ↔ Amira (chương 7: Priya không bao giờ uống hết cà phê, "fourteen grams for Hana's cake").
- **Giọng**: Gemini Callirrhoe như Dana và người đi xe buýt, phân biệt bằng cách nói và giọng (kể nhanh, chậm và trầm
  xuống ở ý chính, rõ từng con số, giọng Levant nhẹ dưới giọng London; `cityVoices.ts`, docs/audio.md); bỏ Kokoro từ
  2026-12-10.
- **Còn ngỏ**: việc phụ của Jonah (`sideJonah`) cũng kể chuyện nhẫn rơi vào mũ; người chơi làm cả hai sẽ gặp chuyện đó
  hai lần (cờ của tuyến không đọc được trạng thái việc làm).

## 16. Dates with drama: a bad ending, a make-up date, somebody else there (2026-12-22)

For dates 4–10 of Emma, Kim, Mia and Sarah (drafts in `docs/drafts/`; what a writer must keep to:
`docs/drafts/dates-drama-contract.md`). The engine is open to every route.

- **A date that went badly.** The option that ends it has `rejoin: 'end'` and `sets: ['<placeId>-bad-<n>']`
  (`romanceTypes.badDateFlag`). It is the only flag the engine reads: `finishRomanceStep` keeps the date's `scene` event with
  `ok: false` (`romanceBranch.wentBadly`), and the mood does the rest (docs/mood.md §5): hurt that story day, a little cool
  until the next scene of the route or three story days. The date still counts as heard. The other flags are the story's own.
- **A make-up date** is an entry of `moreDates` right after the date it mends: id `<placeId>-date-<n>b`, scene-level `if` on
  that flag (`isMakeUpDate`). It opens the next story day (never once a date after it was heard: a machine
  with the old code may have gone on), has no number ("Hẹn hò với Mia") and is not one of the ten in
  "9/10". Not one of `mends` (after a refused proposal, §3).
- **Somebody else there.** Everybody who can speak on a date (`who: 'other'`, `as`), on any way through it, stands by the two
  from the date's first line until they can say nothing more on the way being played (`romanceBranch.guestsStill`,
  docs/town.md §54): with the line after their last one they walk off, or at the pick that leaves them no line. So their last
  line comes before the talk about them. A late arrival is still only told in narration.
- **In Nhắn tin**, a persona fact can hang on a flag (`features/chat/personas.ts` `if` / `unless`: `cafe-bad-9`, any option id
  or name it sets), and a scene that ended early is told only up to there (`context.ts sharedMoments`). The facts of the
  four women, and of Ben, Grace, Leo and Daniel, tell the dates as they were played.
- **Old saves:** a date already heard stays heard and is not offered again; the learner goes on from their next unheard date.
- **Limits of these four routes:** 33 spoken lines a date, every branch counted (others: 26). `NO_KEY_LINE` in
  `core/town/datesDrama.testkit.ts` lists the dates without a key line.
- **Tests:** `core/town/datesDrama.test.ts` checks each route from the day its content sets a bad-date flag;
  `lifeStore.branch.test.ts` plays a bad date and its make-up date through the store, on made-up scenes.
