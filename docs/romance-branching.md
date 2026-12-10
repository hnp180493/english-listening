# Cốt truyện rẽ nhánh cho hẹn hò (bản thiết kế, chờ duyệt)

Owner (2026-12-10): "làm cốt truyện phong phú hơn … kiểu như erogame có lựa chọn các actions mỗi action dẫn đến cốt
truyện khác nhau có thể tăng tình cảm hoặc giảm". Lành mạnh: chỉ tình cảm, không có nội dung tình dục. **Làm thử trên
tuyến Zoe (`data/romance/cinema.ts`). Tuyến Lily (`park.ts`) giữ nguyên, không đụng vào.** 20 tuyến còn lại phải chơi y
như bây giờ.

Chưa code dòng nào. Tài liệu này để owner duyệt trước.

## 0. Hiện giờ thế nào

- Một cảnh (`RomanceScene`) gồm 5–9 câu, đúng **một** lựa chọn (`ChatChoice`): 2–3 câu trả lời, mỗi câu có `points` và
  1–2 câu `reply`. Sau đó cảnh chạy tiếp y nguyên, chọn gì cũng vậy.
- Trí nhớ: một câu có thể có `if` / `unless` (id của một lựa chọn ở cảnh **trước**) hoặc `ifEx` / `unlessEx` (người
  chơi đã có người cũ chưa). Lọc một lần trước khi chơi (`romanceTypes.remembered`).
- Lưu (`town-life`, synced): `choices[sceneId] = { o, at }`, lựa chọn đầu tiên thắng, điểm chỉ cộng một lần. Điểm thân
  thiết (tim) nằm trong `town-progress`. Buổi hẹn 4+ và các chương truyện được ghi thành event `scene`.
- Mọi lựa chọn chỉ cần **đọc** là chọn được: câu nào cũng hiện nghĩa tiếng Việt ngay. Tức là bây giờ chọn lựa không dính
  gì tới việc nghe.

## 1. Người chơi thấy gì

- **Một cảnh có tối đa 2 điểm rẽ**, không phải 1. Mỗi điểm rẽ có 2–4 lựa chọn, trộn hai loại:
  - **lời nói**: một câu tiếng Anh bạn nói (như bây giờ);
  - **hành động**: một việc bạn làm, viết bằng tiếng Việt, không có câu tiếng Anh: *Nắm tay Zoe*, *Ngồi im bên cạnh*,
    *Đùa một câu*, *Đưa món quà*, *Đứng dậy ra về*. Hành động là lời dẫn nên không tốn clip nào (§7).
- **Mỗi lựa chọn mở ra một đoạn riêng, 1–4 câu, không chỉ một câu đáp.** Trong đoạn đó có thể có **một** lựa chọn con
  (chỉ một tầng, không lồng sâu hơn). Đoạn đó xong thì quay về **thân cảnh** (trunk), hoặc kết thúc cảnh sớm (ví dụ bạn
  bỏ về).
- Tình cảm lên hay xuống tùy lựa chọn (−10 … +25, như bây giờ). Lúc đang chơi chỉ thấy qua **nét mặt** cô ấy và một nhịp
  tim nhỏ cạnh tên. Con số chỉ hiện một lần khi xong cảnh (§6).
- **Trí nhớ qua các buổi hẹn**: lựa chọn hôm nay đổi câu thoại của những buổi sau, và có thể mở hoặc đóng hẳn một cảnh
  (§3).
- **Ba kết**: đẹp, bình thường, "chưa" (cô ấy từ chối lời cầu hôn, hoặc hai người chia tay ở đoạn khủng hoảng). Luôn có
  đường quay lại.

## 2. Bắt nó phục vụ việc NGHE

Đây là phần quan trọng nhất. Lựa chọn đúng phải là lựa chọn của người **nghe ra** câu cô ấy vừa nói, không phải người
đoán câu nào nghe ngọt nhất.

1. **Câu chìa khóa** (`hear`): ngay trước điểm rẽ, cô ấy nói một câu nối âm tự nhiên chứa ý quyết định: một lời nhờ, một
   gợi ý, một điều cô ấy **không** muốn. Ví dụ: *"Don't tell me it's gonna be okay. Just sit with me till the lights go
   out."*
2. **Nghĩa tiếng Việt của câu đó bị giấu cho tới khi bạn chọn.** Câu tiếng Anh vẫn hiện như mọi câu khác, kèm ▶ nghe lại
   và "nghe chậm (vẫn nối âm)". Giấu nghĩa chứ không giấu chữ: người mới vẫn có chỗ bám (câu hỏi 2 ở §9).
3. **Câu "nghe ngọt" là cái bẫy.** Lựa chọn hợp với câu chìa khóa (`heard: true`) được điểm cao. Lựa chọn nghe tử tế
   nhưng ngược điều cô ấy vừa nói ("It's gonna be okay!") bị trừ nhẹ. Đoán theo kiểu "câu nào lãng mạn nhất" sẽ trượt;
   phải nghe ra mới chọn đúng.
4. **Nghe sai thì rẽ nhẹ, không phải bức tường**:
   - cô ấy phản ứng thật (hơi buồn, hơi khựng), rồi **nói lại ý đó chậm và rõ hơn** (dòng này phát `mode: 'careful'`,
     hợp luật Playback vì lúc này đã chọn xong);
   - liền đó là **cơ hội thứ hai** (lựa chọn con): chọn đúng được một nửa điểm, cảnh quay về thân như thường;
   - sai thêm lần nữa thì cảnh vẫn đi tiếp, chỉ là đoạn sau lạnh hơn một chút, và sau này cô ấy còn nhớ (§3).
5. **Học sau khi chọn**: nghĩa của câu chìa khóa hiện ra. Nếu đã nghe sai, có một `<details className="how">` đóng sẵn
   "Zoe vừa nói gì?" chứa `ListenPair` (nối âm / Rõ từng từ) và chỉ chỗ nối âm, giống trang Giải mã câu.
6. **Đo trung thực** (không bắt buộc, giai đoạn 2): một câu chìa khóa nghe **lần đầu**, chọn đúng chỉ sau **một** lần
   nghe, có thể đếm vào "Trong game: nghe 1 lần là đúng" (`town-ear`, `core/town/gameEar.ts`) đúng như luật đang có
   (không replay, không nghe chậm, tốc độ bình thường). Đó vẫn là câu do máy đọc, không phải giọng người thật; Báo cáo
   giữ nguyên cách ghi chú này.

Tim và điểm tình cảm vẫn là điểm game, không phải thước đo khả năng nghe (docs/town.md §12).

## 3. Trí nhớ, ngưỡng tình cảm, các kết

### Cờ (flags): không lưu thêm gì

- Một lựa chọn có thể đặt thêm cờ có tên (`sets: ['zoe-stayed']`) ngoài id của chính nó.
- **Tập cờ được tính lại từ dữ liệu đã có**: id các lựa chọn đã chọn (`town-life.choices`), cộng `sets` của chúng (lấy
  từ nội dung), cộng id các event `scene` đã ghi (buổi hẹn bù, kết…). Không có key mới, không có merger mới.
- `if` / `unless` của một câu nhận cả id lựa chọn lẫn tên cờ. **Mới: chúng có tác dụng ngay trong cùng cảnh** (chọn ở
  điểm rẽ 1 thì câu thân sau đó đổi theo), vì đường đi được tính lại mỗi lần chọn (§4).
- **Mở / đóng cả một cảnh**: một buổi hẹn trong `moreDates` có thể có `if` / `unless` ở cấp cảnh. Thiếu cờ thì cảnh bị
  bỏ qua và không bị tính là buổi còn thiếu ("n/10 buổi hẹn" đếm theo số cảnh mở được). Có thể làm hai bản của cùng một
  buổi: `cinema-date-9` và `cinema-date-9-cold`, cờ chọn bản nào được chơi.

### Điểm tình cảm của tuyến (bond): tính ra, không lưu

Tim đã chạm trần 10 trước khi cầu hôn, nên không dùng tim để phân kết được. Cần một số riêng cho tuyến:

- `bond = Σ points của các lựa chọn đã chọn trong các cảnh của người đó`;
  `max = Σ điểm cao nhất của từng điểm rẽ mà người chơi ĐÃ GẶP` (kể cả lựa chọn con trên đường đã đi);
  `tỉ lệ = bond / max`.
- Chỉ tính trên những điểm rẽ đã gặp, nên người chơi đang đi giữa tuyến (đã chơi vài cảnh kiểu cũ) không bị thiệt.
- Ngưỡng (đoán, sẽ chỉnh sau khi owner chơi): **≥ 70 % là kết đẹp, ≥ 40 % là bình thường, dưới đó là "chưa"**.
- **Kết chỉ áp dụng cho tuyến có `endings`** (pilot: Zoe). Tuyến không có trường đó (Lily và mọi tuyến khác) thì cầu hôn
  luôn được đồng ý như hôm nay, bond không được tính tới, và không có đường chia tay mới nào.
- Điểm vẫn cộng vào tim như bây giờ (`addFriendPoints`, một lần cho mỗi điểm rẽ). Bond chỉ là cách nhìn khác trên cùng
  những lựa chọn đó.

### Ba kết, gắn vào CourtStep có sẵn

| Kết | Khi nào | Chuyện gì xảy ra | Lưu |
|---|---|---|---|
| **Đẹp** | cầu hôn, tỉ lệ ≥ 70 % | cảnh cầu hôn đầy đủ + vài câu / CG riêng; đám cưới có thêm một khoảnh khắc | `engaged` như cũ + event `scene` o=`cinema-end-good` |
| **Bình thường** | 40–70 % | cảnh cầu hôn như hiện giờ, cô ấy đồng ý | `engaged` + `cinema-end-normal` |
| **"Chưa"** | dưới 40 % | cô ấy nói "chưa" một cách dịu dàng (vẫn yêu, nhưng chưa sẵn sàng); nhẫn được trả lại, không mất | KHÔNG ghi `engaged`; event `scene` o=`cinema-proposal-later` |
| **Chia tay** | chỉ ở đoạn khủng hoảng (buổi 8), khi chọn lạnh lùng **hai lần liền** VÀ tỉ lệ < 40 % | cô ấy kết thúc, như một `break-up` do cô ấy | `broke-up` o=`them` (đã có) |

**Đường quay lại** (không ai bị khóa vĩnh viễn):

- Sau "chưa": mở **buổi hẹn bù** (`mends`, 2 cảnh, mỗi ngày một), mỗi cảnh có một câu chìa khóa. Chỉ cần nghe đúng
  **một** buổi bù là sau 3 ngày cầu hôn lại được, và lần này cô ấy đồng ý (kết bình thường). Nghe sai cả hai buổi thì sau
  buổi thứ hai vẫn mở lại: chậm hơn chứ không bao giờ khóa.
- Sau chia tay: dùng đúng máy có sẵn: 7 ngày (`COURT_AGAIN_DAYS`), "Nói chuyện lại" (`pack.ex.reconcile`, Zoe đã có
  `drama/cinema.ts`), tỏ tình lại, rồi một buổi hẹn trước khi cầu hôn (`courtDates` với `again`).
- Không thêm CourtStep nào. Mọi thứ mới đều là event `scene` (kind đã có), với `o` mới.

**Nối sang đời sống vợ chồng** (không bắt buộc): kết đẹp cho hơi ấm khởi đầu của cuộc hôn nhân đó +5 (`WARMTH.start`
70 lên 75 trong `drama.warmthOf`, đọc từ event `cinema-end-good`). Cờ của tuyến vẫn dùng được trong `story` (một chương
`if: 'zoe-stayed'`).

## 4. Dạng dữ liệu

Mọi trường mới đều **tùy chọn**. Cảnh không dùng chúng thì chơi y hệt bây giờ, nên Lily và 19 tuyến kia không đổi gì.
**Cam kết có test**: với mọi cảnh của mọi tuyến không dùng trường mới (Lily là ca chính), `scenePath` cho ra đúng các
câu theo đúng thứ tự mà StoryChat hiện giờ hiện ra, với mọi lựa chọn và mọi bộ `if` / `unless` / `ifEx`. `romanceSteps`
cho ra đúng các bước như hôm nay (snapshot trước và sau khi đổi engine). Không file nội dung nào ngoài `cinema.ts` bị sửa
trong pilot.

```ts
// core/town/romanceTypes.ts (đề xuất)
export interface ChatLine {
  // …như cũ: who, en, vi, if, unless, ifEx, unlessEx, mood, outfit, pose, cg
  /** MỚI: if / unless nhận cả tên cờ (ChatOption.sets), không chỉ id lựa chọn. Kiểu không đổi (string). */
  /** MỚI: phát dòng này ở chế độ rõ từng từ (cô ấy nói lại cho rõ, chỉ dùng SAU một lựa chọn). */
  careful?: boolean;
}

export interface ChatChoice {
  after: number;
  q: string;
  options: readonly ChatOption[];
  /** MỚI: id của điểm rẽ trong cảnh ('b', 'b-again'…). Không có = điểm rẽ đầu, lưu dưới id cảnh như cũ. */
  id?: string;
  /** MỚI: chỉ số các câu (trong lines) phải nghe: nghĩa của chúng bị giấu cho tới khi chọn. */
  hear?: readonly number[];
}

export type ChatAct = 'touch' | 'quiet' | 'joke' | 'gift' | 'stay' | 'leave';

export interface ChatOption {
  id: string;
  /** Câu bạn nói. MỚI: không có `en` khi đó là một hành động im lặng. */
  en?: string;
  vi: string;
  points: number;
  /** Đoạn đáp: bây giờ 1–2 câu; MỚI cho phép tới 4 câu có tiếng. */
  reply: readonly ChatLine[];
  /** MỚI: đây là một hành động (vi là nhãn "Nắm tay Zoe"), chọn icon theo loại. */
  act?: ChatAct;
  /** MỚI: lựa chọn này hợp với câu chìa khóa (true) hay đi ngược nó (false); không có = không dính tới nghe. */
  heard?: boolean;
  /** MỚI: một lựa chọn con trong đoạn này (sau câu reply thứ `after`); chỉ một tầng. */
  then?: ChatChoice;
  /** MỚI: quay về thân ở đâu: mặc định câu sau điểm rẽ; 'end' = cảnh dừng sau đoạn này. */
  rejoin?: 'end';
  /** MỚI: các cờ có tên mà lựa chọn này đặt (ngoài id của chính nó). */
  sets?: readonly string[];
  /** MỚI: chỉ ở cảnh khủng hoảng: chọn cái này (và tỉ lệ bond < 40 %) thì hai người chia tay. */
  ends?: 'part';
}

export interface RomanceScene {
  // …như cũ: id, title, scene, lines, choice, cinema
  /** MỚI: điểm rẽ thứ hai (tổng cộng tối đa 2 điểm rẽ trên thân). */
  choices?: readonly ChatChoice[];
  /** MỚI (cấp cảnh): cảnh chỉ mở khi có / không có cờ này. */
  if?: string;
  unless?: string;
}

export interface Suitor {
  // …như cũ
  /** MỚI: kết theo bond: cảnh cầu hôn đẹp (thay `proposal` khi ≥ 70 %) và cảnh "chưa". */
  endings?: { good?: RomanceScene; later: RomanceScene };
  /** MỚI: buổi hẹn bù sau "chưa", mỗi ngày một. */
  mends?: readonly RomanceScene[];
}
```

Phần engine (thuần, có test):

- `sceneFlags(life, suitor)`: tập cờ (§3). `romanceSteps` dùng nó thay cho `chosen` hiện giờ.
- `remembered(scene, flags, { hasEx })`: như cũ, nhưng **đánh lại chỉ số** cho mọi tham chiếu theo index (`after`,
  `hear`, `choices[].after`) bằng một hàm `reindex` chung. Hiện giờ chỉ `choice.after` được dời.
- `scenePath(scene, picks, flags)`: hàm mới, thuần. Từ các lựa chọn đã bấm trong cảnh, trả về danh sách câu đang hiện
  (thân + đoạn rẽ, câu nào giấu nghĩa) và điểm rẽ đang chờ (hoặc hết cảnh). StoryChat chỉ việc vẽ cái nó trả về. Toàn bộ
  logic rẽ nhánh nằm ở đây, test được.
- `routeBond(life, suitor)`: `{ bond, max }`. `proposalEnding(...)` trả về `'good' | 'normal' | 'later'`.
- `cgOfLine`: vẫn chạy được vì CG gắn trên câu (`cg:`). Mới: một câu trong `reply` hay `then` cũng có thể mang `cg`
  (CG của riêng một nhánh). Khóa trong StoryChat đổi từ `l<i>` sang khóa theo đường đi.
- `finishRomanceStep(step, choice)` nhận **danh sách** lựa chọn (`picks: {key, id, points}[]`) thay vì một. Mỗi điểm rẽ
  ghi `withChoice` một lần và trả điểm một lần.

Luật nội dung (test chặn):

- thân ≤ 9 câu; tối đa 2 điểm rẽ trên thân + 1 tầng con; mỗi đoạn rẽ ≤ 4 câu có tiếng; cả cảnh ≤ 26 câu có tiếng
  (cộng mọi nhánh);
- điểm rẽ có `hear` phải có ít nhất một lựa chọn `heard: true` và một `heard: false`; câu `careful` chỉ nằm sau một lựa
  chọn;
- mọi cờ dùng trong `if` / `unless` phải được đặt ở đâu đó; mọi đường đi đều tới được kết thúc cảnh; id không bao giờ
  đổi; nếu có `ends: 'part'` thì nó chỉ nằm ở một lựa chọn con.

## 5. Lưu và đồng bộ

**Không có key mới.** Mọi thứ đi vào những gì đã đồng bộ và đã có merger:

| Cái gì | Ở đâu | Merger |
|---|---|---|
| điểm rẽ đầu của cảnh | `town-life.choices[sceneId]` (như cũ) | `mergeTownLife`: hợp, lựa chọn sớm hơn thắng |
| điểm rẽ khác / lựa chọn con | `town-life.choices['<sceneId>:<choiceId>']`: `isId` đã cho phép `:` | như trên |
| "chưa", buổi bù đã nghe, kết | `town-life.events` kind `scene`, `o` = id cảnh / kết | hợp (id theo nội dung) |
| điểm tình cảm | `town-progress` qua `addFriendPoints` | như cũ |

- Bản build cũ đọc dữ liệu mới vẫn ổn: `parseTownLife` giữ khóa `a:b` và event `scene` lạ. Chúng chỉ không được dùng ở
  đó (cảnh chơi kiểu cũ, chỉ điểm rẽ đầu). Chơi luân phiên hai máy khác bản build có thể thấy một cảnh "phẳng", nhưng
  không mất dữ liệu.
- **Người chơi đang có tiến độ**: lựa chọn cũ giữ nguyên ý nghĩa (id không đổi). Bond chỉ tính trên các điểm rẽ đã gặp,
  nên ai đang giữa tuyến Zoe chỉ gặp nhánh từ buổi sau trở đi. Ai đã đính hôn / cưới Zoe thì không bị tính kết lại (kết
  chỉ xét lúc cầu hôn). Không cần migration và không bump `LIFE_VERSION`.
- Test: thêm vài trường hợp vào `syncMerge.props.test` cho khóa `a:b` (giao hoán, idempotent: đã đúng theo merger, chỉ
  cần chứng minh).

## 6. Giao diện (StoryChat)

- **Điểm rẽ** dùng khung `town-chat-choice` / `.town-reply` có sẵn:
  - lời nói: như bây giờ (câu Anh + nghĩa Việt);
  - hành động: nhãn tiếng Việt **in nghiêng**, icon lucide nhỏ bên trái (Hand, MessageCircleOff, Laugh, Gift, Armchair,
    DoorOpen), không có dòng tiếng Anh. Nhìn khác lời nói nhưng không thêm màu mè;
  - 4 lựa chọn thì dùng `.is-four` (2×2). Ở 375px kiểm tra lại: nếu 3 cột bị chật thì xếp 1 cột.
- **Câu chìa khóa**: chỗ nghĩa tiếng Việt thay bằng một dòng mờ 13px "Nghĩa hiện sau khi bạn chọn" (EN: "Meaning shows
  after you choose"). Phím tắt chung (`useShortcuts`): nghe lại / nghe chậm gọi đúng câu chìa khóa khi đang hỏi. Chọn
  xong thì nghĩa hiện ra; nếu đã nghe sai, thêm `<details className="how">` "Zoe vừa nói gì?" (đóng sẵn).
- **Tình cảm**: không có số giữa cảnh. Nét mặt đổi theo lựa chọn (`onPick` → `pickedMood` đã có). Thêm một nhịp tim nhỏ
  cạnh tên trong khoảng 1 giây: lên thì tim sáng màu `--accent`, xuống thì tim nhạt. Không chạy hiệu ứng khi
  `prefers-reduced-motion`. Xong cảnh thì ghi chú có sẵn hiện tổng: "Thân với Zoe +35" / "Zoe hơi chạnh lòng (−5)".
  Không thêm thanh điểm nào trong Sổ tay (câu hỏi 1 ở §9).
- **Kết**: trong "Kỷ niệm" (album CG) ghi một dòng nhỏ dưới cảnh cầu hôn: "Kết đẹp" / "Kết bình thường". Không hiện
  "kết xấu" như một huy hiệu.
- Vẫn đúng một `.btn-primary` (Tiếp / Xong); các lựa chọn không phải primary. Chữ ≥ 13px, không dùng màu hex. Cả hai
  ngôn ngữ: nhãn hành động và `q` viết tiếng Việt, cho mục EN qua `i18n-scan` (bundle `town`); kiểm tra nhãn EN dài ở
  375px, sáng và tối.

## 7. Chi phí (clip)

- **Bây giờ**: một buổi hẹn có khoảng 8–9 câu có tiếng trên thân + 3 lựa chọn × (1 câu nói + 1–2 câu đáp), tức khoảng
  **15–18 câu có tiếng**. Buổi 7 của Zoe hiện có **9** (không có điểm rẽ).
- **Sau khi rẽ nhánh**: cảnh ví dụ ở §8 có thân 9 + các nhánh 14 = **23 câu có tiếng**. Trần là 26 (test chặn).
- **Ngân sách**: key free cho khoảng 10 request TTS một ngày, gói `--bundle 4` thì tối đa khoảng 40 clip một ngày. Trừ các
  gói cắt hỏng phải chạy lại (khoảng 29 %) thì thực tế được **khoảng 28 clip một ngày**, tức **một cảnh rẽ nhánh tốn
  khoảng 1 ngày key**.
- **Cách giữ chi phí thấp**:
  1. **Chỉ những cảnh chính mới rẽ nhánh**: pilot Zoe gồm 4 cảnh (buổi 4, 7, 8, cảnh cầu hôn với kết của nó) + 2 buổi
     bù, khoảng **80 câu có tiếng mới, khoảng 3 ngày key**. Các cảnh khác vẫn một lựa chọn như cũ.
  2. **Hành động là lời dẫn**: không đọc, nên không tốn clip. Ưu tiên hành động khi không cần câu tiếng Anh.
  3. **Thân chung**: mọi nhánh quay về thân, nên đoạn rẽ ngắn (≤ 4 câu).
  4. **Câu chìa khóa làm clip trước** (thứ tự trong inventory). Câu nhánh chưa có clip thì tạm đọc bằng giọng trình duyệt,
     như luật hiện giờ; không bao giờ có request trả phí.
  5. Câu `careful` (nói lại cho rõ) dùng khóa clip `careful`, tốn một clip riêng; mỗi cảnh chỉ một câu như vậy.

## 8. Ví dụ: buổi hẹn 7 của Zoe, viết lại thành cảnh rẽ nhánh

Dựa trên bản Zoe vừa viết lại (zoe-fix, **chưa commit** ở checkout chính ngày 2026-12-10). Chỉ sửa file thật sau khi bản
đó đã commit. Giữ thân cũ; câu "You're the girl in the movie now." chuyển vào nhánh, chèn thêm câu chìa khóa (7).

```ts
{
  id: 'cinema-date-7',
  title: 'Hẹn hò lần bảy: Iris sẽ đến',
  scene: 'Suất cuối đã tan. Zoe ngồi giữa hàng ghế giữa, đèn lối đi còn sáng xanh lạnh, màn hình lớn tối đen.',
  lines: [
    /* 0 */ { who: 'them', en: 'When the house is empty, I can hear myself think. I hate it.', vi: 'Rạp trống thì em nghe thấy mình nghĩ. Em ghét cái đó.', mood: 'worried', cg: 'zoe-cg-empty-seats' },
    /* 1 */ { who: 'you', en: 'What are you thinking about?', vi: 'Em đang nghĩ gì?' },
    /* 2 */ { who: 'them', en: 'Iris from the Lumen is coming to the premiere. The real Lumen. In Westbay.', vi: 'Iris bên rạp Lumen sẽ đến buổi công chiếu. Rạp Lumen thật. Ở Westbay.', mood: 'nervous' },
    /* 3 */ { who: 'them', en: "If she likes it, she'll show it there. And she wants me to make something for them.", vi: 'Chị ấy mà thích thì sẽ chiếu phim ở đó. Còn muốn em làm một phim cho rạp nữa.', mood: 'excited' },
    /* 4 */ { who: 'you', en: "Zoe, that's amazing!", vi: 'Zoe, tuyệt quá còn gì!' },
    /* 5 */ { who: 'them', en: 'Is it? A month ago the whole town was angry with me. Now I get a poster, a premiere and Westbay?', vi: 'Thế à? Một tháng trước cả thị trấn còn giận em. Giờ em có áp phích, buổi công chiếu, rồi cả Westbay?', mood: 'scared' },
    /* 6 */ { who: 'them', en: 'Good things like that happen to the girl in the movie. Not to me.', vi: 'Mấy chuyện tốt đẹp thế chỉ đến với cô gái trong phim. Không phải em.', mood: 'sad' },
    // câu chìa khóa: nói nhanh, nối âm (gonna, sit with me, lights go out); nghĩa giấu cho tới khi chọn
    /* 7 */ { who: 'them', en: "Don't tell me it's gonna be okay. Just sit with me till the lights go out.", vi: 'Đừng bảo em là rồi sẽ ổn. Cứ ngồi với em tới khi đèn tắt thôi.', mood: 'wistful' },
    // thân, sau điểm rẽ (chỉ ai không bỏ về mới tới đây)
    /* 8 */ { who: 'them', en: 'Premiere is in two days. I might throw up on the popcorn.', vi: 'Hai ngày nữa là công chiếu. Em có khi ói lên bỏng ngô mất.', mood: 'laugh' },
  ],
  choice: {
    after: 7,
    hear: [7],
    q: 'Zoe nói nhanh, mắt nhìn màn hình tối. Bạn làm gì?',
    options: [
      {
        id: 'cinema-date-7-a', act: 'quiet', vi: 'Ngồi xuống cạnh Zoe, không nói gì.', points: 20, heard: true, sets: ['zoe-stayed'],
        reply: [
          { who: 'narr', vi: 'Hai người ngồi im. Một lúc sau, Zoe tựa đầu vào vai bạn.', mood: 'gentle' },
          { who: 'them', en: "Thank you. That's all I needed.", vi: 'Cảm ơn anh. Em chỉ cần có thế.', mood: 'moved' },
          { who: 'narr', vi: 'Đèn lối đi tắt dần từng hàng.' },
        ],
      },
      {
        id: 'cinema-date-7-b', en: "Hey, it's gonna be okay. You'll see.", vi: 'Này, rồi sẽ ổn thôi. Em xem.', points: -5, heard: false,
        reply: [
          { who: 'them', en: "That's exactly what I asked you not to say.", vi: 'Đó đúng là câu em vừa xin anh đừng nói.', mood: 'hurt' },
          // nói lại cho rõ: phát chế độ "Rõ từng từ"
          { who: 'them', en: "I said: don't say it's okay. Just stay.", vi: 'Em bảo: đừng nói là ổn. Chỉ cần ở lại thôi.', mood: 'sad', careful: true },
        ],
        then: {
          id: 'b', after: 1, q: 'Zoe nói lại, chậm hơn. Giờ bạn làm gì?',
          options: [
            { id: 'cinema-date-7-b1', act: 'stay', en: "Sorry. I'm here.", vi: 'Xin lỗi em. Anh ở đây.', points: 10, sets: ['zoe-stayed'],
              reply: [{ who: 'them', en: 'Okay. Better.', vi: 'Ừ. Thế tốt hơn.', mood: 'gentle' }] },
            { id: 'cinema-date-7-b2', en: 'But it is gonna be okay!', vi: 'Nhưng mà sẽ ổn thật mà!', points: -5,
              reply: [{ who: 'them', en: 'Maybe. Can I just be scared for a minute?', vi: 'Có thể. Cho em sợ một phút thôi được không?', mood: 'scared' }] },
          ],
        },
      },
      {
        id: 'cinema-date-7-c', act: 'joke', en: 'Only if I get the good seat.', vi: 'Được, nhưng anh phải được ghế đẹp.', points: 10, heard: true, sets: ['zoe-stayed'],
        reply: [
          { who: 'them', en: "Every seat's the good seat when it's empty.", vi: 'Rạp trống thì ghế nào chả là ghế đẹp.', mood: 'laugh' },
          { who: 'you', en: "You're the girl in the movie now.", vi: 'Giờ em chính là cô gái trong phim.' },
        ],
      },
      {
        id: 'cinema-date-7-d', act: 'leave', en: "You're tired. Let's go home.", vi: 'Em mệt rồi. Mình về thôi.', points: -10, heard: false,
        reply: [
          { who: 'them', en: "Right. Sure. Go ahead, I'll lock up.", vi: 'Ừ. Được. Anh về trước đi, em khóa cửa.', mood: 'hurt' },
          { who: 'narr', vi: 'Bạn ra tới cửa sảnh thì nghe Zoe gọi với theo.' },
          { who: 'them', en: 'Wait. Could you stay? Just a bit?', vi: 'Khoan. Anh ở lại được không? Một chút thôi?', mood: 'sad', careful: true },
        ],
        then: {
          id: 'd', after: 2, q: 'Zoe gọi bạn lại. Bạn làm gì?',
          options: [
            { id: 'cinema-date-7-d1', act: 'stay', vi: 'Quay lại, ngồi xuống cạnh cô.', points: 10, sets: ['zoe-stayed'],
              reply: [{ who: 'them', en: "Thanks. Sorry. I'm bad at asking.", vi: 'Cảm ơn anh. Xin lỗi. Em dở khoản nhờ vả lắm.', mood: 'gentle' }] },
            { id: 'cinema-date-7-d2', act: 'leave', vi: 'Bảo mai gặp, rồi về.', points: -5, sets: ['zoe-left-alone'], rejoin: 'end',
              reply: [{ who: 'narr', vi: 'Cửa sảnh khép lại sau lưng bạn. Trong rạp, đèn lối đi vẫn sáng.' }] },
          ],
        },
      },
    ],
  },
}
```

Cùng trong pilot: **buổi 8 (khủng hoảng) nhớ lại buổi 7.** Hai câu mới đặt trước điểm rẽ:

```ts
{ who: 'them', en: 'You sat with me till the lights went out. Please don't go now.', vi: 'Hôm trước anh ngồi với em tới khi đèn tắt. Giờ đừng đi nhé.', mood: 'cry', if: 'zoe-stayed' },
{ who: 'them', en: 'Last time I asked you to stay, you went home. Maybe you were right.', vi: 'Lần trước em nhờ anh ở lại, anh về. Có khi anh đúng.', mood: 'hurt', if: 'zoe-left-alone' },
```

Có `zoe-left-alone` thì buổi 8 có thêm một lựa chọn con lạnh lùng mang `ends: 'part'`. Đó là con đường duy nhất dẫn tới
chia tay: phải **hai lần liền** quay lưng và tỉ lệ bond < 40 %.

**Kết "chưa"** (`endings.later`, dạng rút gọn):

```ts
{ who: 'them', en: 'I love you. I really do.', vi: 'Em yêu anh. Thật đấy.', mood: 'moved' },
{ who: 'them', en: "But I've only just learned to stand in the picture. Give me a little time?", vi: 'Nhưng em mới vừa học được cách đứng trong khung hình. Cho em thêm chút thời gian nhé?', mood: 'gentle' },
{ who: 'narr', vi: 'Zoe gập hộp nhẫn lại, đặt vào tay bạn, rồi nắm chặt lấy tay bạn.' },
{ who: 'them', en: "Ask me again. I'll be braver.", vi: 'Hỏi lại em nhé. Em sẽ can đảm hơn.', mood: 'love' },
```

Đếm câu có tiếng của buổi 7: thân 9 (trước đây 9), nhánh a 1, b 6, c 2, d 4, tổng **23**.

## 9. Kế hoạch

| Giai đoạn | Việc | Cỡ |
|---|---|---|
| 1. Engine | kiểu dữ liệu (§4), `sceneFlags`, `reindex`, `scenePath`, `routeBond`, kết + buổi bù trong `romanceSteps`, `finishRomanceStep` nhiều lựa chọn, StoryChat (giấu nghĩa, hành động, tim, "Zoe vừa nói gì?"), luật nội dung + test, i18n | 1 session, khoảng 700–900 dòng gồm test |
| 2. Pilot Zoe | sau khi bản Zoe hiện tại đã commit: rẽ nhánh buổi 4, 7, 8, cầu hôn + `endings` + 2 `mends`; câu chìa khóa vào `town-ear` (không bắt buộc); clip theo `--bundle` | 1 session nội dung, khoảng 80 câu mới, khoảng 3 ngày key |
| 3. Owner chơi | trong sandbox admin (mở hết); thêm nút admin "chơi lại cảnh này" để thử từng nhánh mà không ghi điểm | owner |
| 4. Các tuyến khác | chỉ khi owner OK pilot: mỗi tuyến 2–3 cảnh chính; Lily chỉ khi owner bảo | khoảng 1 session cho 3–4 tuyến |

**Rủi ro**

- Chi phí clip tăng khoảng 2,5 lần ở các cảnh rẽ; giữ trần 26 câu và chỉ làm cảnh chính.
- Nội dung do model viết, chưa ai đọc. Câu chìa khóa phải thật sự quyết định lựa chọn, nếu không thì lại thành trò đoán.
- Số đường đi tăng: dựa vào test duyệt mọi đường (tới được kết thúc, cờ có thật, số câu trong trần).
- Đụng file Zoe đang sửa dở (zoe-fix): giai đoạn 2 chờ bản đó commit.
- Bị trừ điểm có thể làm người chơi thấy bị phạt: điểm âm nhỏ, luôn có cơ hội thứ hai, không có bức tường nào.
- Chơi trên một máy build cũ thì thấy cảnh "phẳng" (chỉ điểm rẽ đầu); không mất dữ liệu.

**Câu hỏi cho owner** (tối đa 5)

1. Tình cảm hiện ra sao: chỉ nét mặt + tổng điểm cuối cảnh (đề xuất), hay muốn thêm một thanh tình cảm của tuyến trong
   Sổ tay?
2. Câu chìa khóa: chỉ giấu nghĩa tiếng Việt (đề xuất), hay giấu luôn chữ tiếng Anh khi mức nghe ≥ 3?
3. Có giữ kết "chia tay" ở đoạn khủng hoảng không, hay chỉ có "chưa" khi cầu hôn (nhẹ hơn)?
4. Pilot 4 cảnh + 2 buổi bù của Zoe (khoảng 80 câu, khoảng 3 ngày key) được chưa, hay muốn nhiều / ít hơn?
5. Có cho chơi lại một buổi hẹn trong "Kỷ niệm" để thử nhánh khác không (không tính điểm, lựa chọn đầu tiên vẫn là lựa
   chọn được tính)?
