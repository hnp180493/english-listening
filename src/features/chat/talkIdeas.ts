// What to open a talk with, face to face (docs/chat.md §16): a small errand such as one really has at that counter, for the
// learner who does not know what to say. Only words on the panel: nothing is checked, scored or told to the model, and any
// other talk is as good. Somebody with situations (data/city/situations.ts) has ideas that are none of them over again. In Vietnamese (the learner makes the English), each a whole sentence.

const IDEAS: Readonly<Record<string, readonly string[]>> = {
  tess: [
    'Gọi một ly cà phê, rồi đổi ý sang món khác.',
    'Nhờ Tess giới thiệu một món bạn chưa uống bao giờ.',
    'Hỏi Tess nên uống gì khi tối qua bạn mất ngủ.',
    'Bạn quên ví, hỏi xem mai trả tiền có được không.',
  ],
  okafor: [
    'Loa nhà ga vừa nói gì bạn nghe không kịp, nhờ bà nói lại.',
    'Hỏi chuyến xe cuối về thị trấn chạy lúc mấy giờ.',
    'Bạn mua nhầm vé một chiều, xin đổi sang vé khứ hồi.',
    'Bạn đi cùng một em nhỏ, hỏi xem em ấy có cần vé không.',
  ],
  jun: [
    'Tai nghe của bạn chỉ còn kêu một bên, nhờ Jun xem giúp.',
    'Máy của bạn hết chỗ lưu ảnh, hỏi Jun nên làm gì.',
    'Có người lạ nhắn tin đòi tiền, hỏi Jun có phải lừa đảo không.',
    'Bạn có một cái máy cũ không dùng nữa, hỏi Jun nên làm gì với nó.',
  ],
  gianna: [
    'Khen món bạn vừa ăn và hỏi Gianna cách nấu.',
    'Tối qua bạn để quên áo khoác ở quán, hỏi xem nó còn đó không.',
    'Bạn ăn không hết, xin gói phần còn lại mang về.',
    'Hỏi Gianna quán có cần người phụ bếp không.',
  ],
  pete: [
    'Bạn bỏ quên một chiếc ba lô trên xe số 9, tả nó cho Pete.',
    'Bạn làm rơi chìa khóa ở nhà ga, hỏi xem có ai nhặt được không.',
    'Pete đưa ra một chiếc ô gần giống của bạn, giải thích vì sao không phải.',
    'Bạn nhặt được một cái ví, mang tới gửi cho Pete.',
  ],
  poppy: [
    'Đặt một chiếc bánh sinh nhật cho thứ Bảy.',
    'Bánh giao sáng nay bị thiếu hai ổ, nói với Poppy.',
    'Mua đồ ăn sáng cho bốn người, trong đó có một người không ăn được trứng.',
    'Hỏi xem loại bánh nào để được tới ngày mai.',
  ],
  hal: [
    'Mua cá cho bữa tối bốn người và hỏi cách nấu.',
    'Giá hơi cao, thử trả giá với Hal.',
    'Con cá hôm qua bạn mua không được tươi, nói với Hal.',
    'Bạn chưa nấu cá bao giờ, hỏi con nào dễ làm nhất.',
  ],
  wren: [
    'Nhờ Wren chọn giúp một phim cho tối nay.',
    'Mua hai vé và xin chỗ ngồi gần lối ra.',
    'Bạn không tới được suất tối nay, xin đổi sang ngày khác.',
    'Kể cho Wren nghe về một phim bạn thích, đừng nói tên phim.',
  ],
  bo: [
    'Đặt phòng cho sáu người vào tối thứ Sáu.',
    'Nhóm bạn có thêm ba người, xin đổi sang phòng lớn hơn.',
    'Micro trong phòng bạn bị rè, nói với Bo.',
    'Bạn ngại hát trước đám đông, hỏi Bo nên bắt đầu bằng bài nào.',
  ],
};

/** The ideas for a talk with `who` (none: no line of ideas). */
export const talkIdeas = (who: string): readonly string[] => (Object.hasOwn(IDEAS, who) ? IDEAS[who] : []);
