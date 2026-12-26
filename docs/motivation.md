# Học vui hơn: năm thứ nối việc học với thị trấn

Năm tính năng (2026-12-18) để mỗi buổi học thấy được ngay trong thị trấn, và nghe sai thì biết ngay sai ở đâu.
Quy tắc chung vẫn như docs/town.md: phần thưởng nào cũng đến từ việc nghe hiểu tiếng Anh, không có gì được chỉ nhờ bấm.

## §1 Học xây phố

- Mỗi câu trả lời đúng ở Chép chính tả, Cặp từ, Luyện cụm, Video và Bài học (`STUDY_MODULES`, core/town/study.ts) góp 1 xu
  cho thị trấn, tối đa `STUDY_DAILY_XU` = 25 xu một ngày. Thị trấn tự có luật trả xu riêng nên không nằm trong danh sách;
  Nói theo và Giải mã cũng không (không phải nghe hiểu).
- Trả lúc mở thị trấn (`settleStudy`, core/town/studySettle.ts): hôm nay trả dần (`studyXu` trong dòng ngày của trình duyệt
  này); một ngày cũ trong 7 ngày gần nhất được trả một lần rồi đánh dấu (`studied`: 'd' + ngày, trong dòng hôm nay), nên
  không bao giờ trả hai lần. Không ghi vào dòng của ngày cũ: `updateDaily` sẽ xoá các ngày sau nó.
- Ngày trước `STUDY_FROM` (ngày tính năng này ra) và trước lần chơi lại từ đầu không được trả.
- Đèn lồng: mỗi ngày có học trong 14 ngày gần nhất là một đèn lồng sáng trên quảng trường, tối đa 12
  (`lanternCount`; chỗ đặt: data/motivationSites.ts `LANTERN_SPOTS`; hình: features/town/motivation3d.ts). Ban đêm đèn
  sáng nhờ phần `bulbs` của dự án, như các đèn khác. Từ 2026-12-19 (chủ nhà thấy "vật lơ lửng" trên trang thật): giấy
  đèn phát sáng cả ban ngày, có ngọn lửa ở miệng, và mỗi đèn buộc dây xuống một quả tạ đá như bóng bay (docs/town.md §50).
- Trang chủ có một dòng cho biết hôm nay bài học góp bao nhiêu xu (dòng "Thị trấn").

## §2 Cư dân giao việc

- Mỗi ngày tối đa 3 cư dân ở những nơi đã xây nhờ bạn nghe rồi chép lại một câu của họ (`requestsOf`, core/town/requests.ts;
  câu có ít nhất 4 từ, chọn theo ngày nên mọi trình duyệt giống nhau).
- Từ 2026-12-26: người đó hỏi lại câu của chính họ mà bạn từng nghe hụt (`missedLine`: thẻ `talk:` của trò chuyện nhanh hay
  gặp trên đường, đã tới ngày, chờ lâu nhất trước; thẻ bị xóa hay cất đi giữa ngày thì thôi, quay về câu của ngày; câu của các tập truyện thì không, vì hỏi lại ngoài ngữ cảnh nghe kỳ). Không có câu nào
  thì là câu của ngày như trên. Câu được chọn lúc mở bảng lần đầu và giữ cả ngày trên trình duyệt đó (`request-lines`, không
  đồng bộ). Lần chép đầu tiên tính là một lần luyện của thẻ (`recordTypedCheck`, ngữ cảnh practice, như Câu trong game).
- Hiện trong danh sách nhiệm vụ với nhãn "Nhờ việc"; bấm là đi tới người đó rồi mở bảng chép chính tả
  (features/town/activities/RequestPanel.tsx), đọc bằng giọng của người đó khi có file.
- Chép đúng hết (không bấm xem đáp án) được `REQUEST_XU` = 4 xu và `REQUEST_FRIEND` = 10 điểm thân, mỗi người một lần
  một ngày (`helped` trong DAILY_SETS, dùng chung mọi trình duyệt). Sai thì làm lại tới khi đúng. Mở trước nửa đêm mà
  chép xong sau nửa đêm thì vẫn trả, tính cho ngày được nhờ.

## §3 Chuỗi ngày và thời tiết

- Xong mục tiêu ngày (core/goals todayProgress) thì thị trấn nắng tới hết ngày; hôm qua không học (mà trước đó có học)
  thì hôm nay mưa nhẹ, xong mục tiêu là tạnh (`studySkyOf`, core/town/studySky.ts). Không bao giờ giông bão vì lỡ học.
- Chỉ đổi thời tiết của hôm nay (`studyLeanOn`): `townToday` (worldStore), `skyNow` và bản tin Bay FM
  (radioStore) dùng nó.
- Ô thời tiết (SkyChip) hiện số ngày học liền (core/stats activeDays) và lý do trời nắng hay mưa.

## §4 Đúng sai có cảm giác

- Cài đặt "Âm thanh khi chấm bài" (core/feel.ts, chỉ lưu trên máy này): bấm Kiểm tra có tiếng ngắn (đúng ngay lần đầu,
  đúng, sai) và hiệu ứng nhẹ (tắt khi hệ thống giảm chuyển động).
- Nghe sai thì Chép chính tả tự phát chậm lại chỗ nối âm đầu tiên bị hụt và ghi rõ chỗ đó. Thẻ so sánh và giải thích
  vì sao sai đã có sẵn từ trước.

## §5 Thử thách tuần

- Trang `#/challenge` (features/challenge/ChallengePage.tsx): 8 câu khó nhất của tuần (bắt đầu thứ Hai), giống nhau cả
  tuần (`weeklySentences`, core/weekly.ts). Chỉ lần Kiểm tra đầu tiên mỗi câu được tính; điểm 0 đến 100.
- Giữ điểm cao nhất mỗi tuần (khoá `weekly-challenge`, đồng bộ, gộp bằng `mergeWeekly`). Điểm cao nhất từ trước tới giờ
  dựng tượng ở quảng trường: có điểm là tượng đồng, từ 70 là bạc, từ 90 là vàng (`tierOf`; chỗ đặt `STATUE_AT`).
- Không tính vào mục tiêu ngày, báo cáo tiến bộ hay lịch ôn tập: bài kiểm tra không phải bài luyện.
