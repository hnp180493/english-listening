# Kế hoạch: nói chuyện tự do, mặt đối mặt, ở Westbay (bước 1)

Bản nháp ngày 2026-12-22, chờ chủ dự án duyệt. Chưa có dòng code nào.

## 1. Làm gì

Tới xe cà phê của Tess ở Westbay, bấm "Nói chuyện", rồi gõ hoặc nói tiếng Anh bất cứ điều gì. Tess trả lời qua AI (key của người học), câu trả lời được đọc thành tiếng, lỗi tiếng Anh của người học được gom lặng lẽ vào "Câu trong game" như Nhắn tin đang làm.

Không làm ở bước này: nhiệm vụ tình huống (bước 2), lỗi cũ quay lại thành câu hỏi (bước 3), trang chỉ số (bước 4), người thứ hai, địa điểm thứ hai.

## 2. Vì sao là Tess

- Đứng ở một chỗ cố định (xe cà phê, `data/cityWorld.ts:149`), tình huống gọi đồ uống là tình huống đầu tiên của mọi giáo trình.
- Là người theo đuổi được, nên đã có điểm thân thiết, tâm trạng, các "fact" đã biết về người học. Hana, Nell, Gianna, Okafor chưa có những thứ đó (`friendship.ts:66`).
- Chưa có persona viết tay cho Nhắn tin (13 persona hiện có đều là dân thị trấn): phải viết một persona cho Tess.

## 3. Dùng lại cái gì

| Cần | Đang có | Việc phải làm |
|---|---|---|
| Gửi một câu, nhận trả lời, chấm lỗi trong cùng một request | `sendChatMessage` (`core/chat/send.ts:107`), một `aiStream`, không gọi lại | Thêm hai chỗ nối, xem §4 |
| Prompt: persona, tâm trạng, trí nhớ, fact | `chatSystem` (`core/chat/prompt.ts:171`), `buildChatContext` (`features/chat/context.ts:306`) | Prompt đang viết cứng "You are texting with…": thêm kiểu "đang đứng nói chuyện" |
| Nói vào micro | `useSpeakIn` (`features/chat/speakIn.ts:34`): điền vào ô, không tự gửi | Dùng nguyên |
| Đọc câu trả lời | `speak()` với giọng `cityVoice(who)` | Ép `browserOnly`, xem §5 |
| Giữ người đó đứng yên, quay mặt, máy quay lấy cả hai | `stage.talkAt` (`CityPage.tsx:380`), `sim.engage` (`sim.ts:2336`) | Dùng nguyên |
| Khung nổi trên cảnh 3D | `CitySheet` (đã chứa `ChatPanel`) | Một panel mới |
| Lỗi thành thẻ ôn | `noteFrom` → `recordReview('write:'…)`, tối đa 4 thẻ một ngày | Dùng nguyên |

## 4. Hai chỗ nối trong bộ máy Nhắn tin

1. **Kiểu nói (`medium: 'text' | 'face'`) trong ngữ cảnh chat.** Với `face`, prompt đổi phần "HOW YOU TEXT" thành: đang đứng ở xe cà phê nói chuyện trực tiếp, trả lời 1–2 câu như người ta nói, không emoji, không thả cảm xúc, không gửi ảnh, không tin nhắn giọng nói, không tách thành nhiều tin. Mọi phần khác của prompt (persona, tâm trạng, trí nhớ, fact, chấm lỗi) giữ nguyên, cùng một schema JSON.
2. **Nơi cất tin (`sink`).** Nhắn tin cất tin vào `chat-threads`. Nói chuyện trực tiếp thì KHÔNG cất thành tin nhắn: cuộc nói chuyện chỉ sống trong panel (24 lượt gần nhất làm ngữ cảnh), đóng panel là hết. Vẫn cất như cũ: trí nhớ của Tess về người học (`chat-memory`), ghi chú lỗi (`writing-notes`), thẻ ôn. Như vậy không cần khóa đồng bộ mới và hộp tin nhắn với Tess không bị lẫn lời nói miệng.

Hai chỗ nối này có test riêng; mọi test hiện có của Nhắn tin phải giữ nguyên kết quả.

## 5. Giọng đọc và cái giá phải nói thẳng

- Câu do AI viết không có clip sẵn. Key Gemini miễn phí chỉ được 10 lần tạo giọng một ngày, mà ở đây câu nào cũng phải đọc. Vậy mặc định Tess nói bằng **giọng trình duyệt** (`browserOnly: true`), kể cả khi người học đã bật giọng Gemini trả phí cho phần khác.
- Hệ quả: đây là luyện **nói và phản xạ**, không phải luyện nghe nối âm. Giọng trình duyệt đọc rõ từng từ, không nuốt âm như người thật. Phần nghe nối âm vẫn là việc của các cảnh có clip.
- Chữ của câu trả lời: ẩn lúc đầu, có nút "Hiện chữ" (nghe trước, đọc sau). Phím "nghe lại" dùng chung (Ctrl+Space) đọc lại câu vừa rồi.

## 6. Màn hình

- Nút vào: một dòng "Nói chuyện với Tess" trong bảng của Tess, chỉ hiện khi (a) đã cấu hình AI cho phần chữ và (b) đã gặp Tess ít nhất một lần. Cổng riêng `canTalkWith`, không nới cổng `canChatWith` của Nhắn tin (bạn đời, người cũ, hoặc 8 tim).
- Panel: câu Tess vừa nói (ẩn chữ, nút nghe lại, nút hiện chữ), câu mình vừa nói, ô gõ với nút micro, nút "Gửi" là nút chính duy nhất. Không có danh sách tin cuộn dài.
- Micro chỉ điền vào ô; người học xem máy nghe ra gì rồi mới bấm Gửi. Mỗi lần Gửi là đúng một request, không có gì tự chạy.
- Kết thúc: người học đóng panel, hoặc Tess tự chào (cơ chế "người kia kết thúc cuộc trò chuyện" đã có). Lúc đóng hiện "Xem lại": các câu của mình trong cuộc này kèm bản sửa và một dòng giải thích, lấy từ ghi chú lỗi vừa gom.
- Không có AI thì không có nút, mọi thứ y như bây giờ.

## 7. Không trả xu

Nói chuyện với AI không kiểm được đúng sai bằng code, nên không trả xu, không cộng thân thiết (tránh cày điểm bằng cách gõ bừa). Tâm trạng của Tess vẫn chịu ảnh hưởng như trong Nhắn tin (nói câu khó nghe thì cô ấy lạnh đi), vì đó là cùng một mô hình.

## 8. Các lát cắt, theo thứ tự

1. Hai chỗ nối ở §4, persona của Tess, test.
2. Cổng `canTalkWith`, nút vào ở bảng của Tess, mở `talkAt`.
3. Panel: gõ, micro, nghe, hiện chữ, phím dùng chung, tiếng Anh giao diện, 375px.
4. "Xem lại" lúc đóng.
5. Tài liệu (`docs/chat.md`), ảnh chụp, một kịch bản chạy với máy chủ AI giả.

Cỡ việc: một session, vừa. Không đụng three.js ngoài việc gọi `talkAt`.

## 9. Điều chưa biết

- Chưa ai dùng Nhắn tin với key thật. Trước khi dựng, chủ dự án nên nhắn thử với một người trong 10 phút: nếu trả lời chậm quá 3–4 giây hoặc lạc đề thì bước này cũng sẽ vậy.
- Micro: Chrome gửi tiếng nói lên máy chủ của Google để nhận dạng; Firefox không có; Safari trên iPhone chập chờn. Giọng Việt nói tiếng Anh được nhận ra tới đâu thì chưa đo.
- "Tess hiểu mình" chỉ có nghĩa là máy nhận ra chữ, không có nghĩa là phát âm tốt. Màn hình không được gợi ý điều ngược lại.
- AI có thể nói điều không có trong thế giới game hoặc lộ chuyện nó không nên biết. Nhắn tin đã có rào (fact theo sự kiện), nhưng chưa ai kiểm bằng câu trả lời thật.

## 10. Ba điều cần chủ dự án gật

1. Người đầu tiên là Tess ở xe cà phê.
2. Chữ của câu trả lời ẩn lúc đầu (nghe trước), bấm mới hiện.
3. Cuộc nói chuyện không lưu thành tin nhắn; chỉ lưu trí nhớ của Tess và lỗi của mình.
