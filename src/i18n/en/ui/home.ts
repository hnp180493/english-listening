// English for the 'ui/home' area (docs/i18n.md). Keys are the Vietnamese strings exactly as written in the code;
// a key with {} is a tl template: its English uses {0}, {1}… and {0|one|many} for a plural.
const home: Record<string, string> = {
  'Xin chào': 'Hello',
  'Chào buổi sáng': 'Good morning',
  'Chào buổi trưa': 'Good afternoon',
  'Chào buổi chiều': 'Good afternoon',
  'Chào buổi tối': 'Good evening',
  'Khuya rồi': 'It’s late',
  '{}, {} tháng {}': '{0}, {1}/{2}',
  'Chưa có chuỗi': 'No streak yet',
  '{} ngày liên tiếp': '{0} {0|day|days} in a row',
  'Nghe tiếng Anh {} phút': 'Listen to English for {0} min',
  'Nghe tiếng Anh': 'Listen to English',
  'Phim, YouTube, podcast… rồi ghi lại giờ nghe': 'Films, YouTube, podcasts… then log your listening time',
  'Mở đồng hồ': 'Open the stopwatch',
  '{}/{} lượt': '{0}/{1} {1|attempt|attempts}',
  'Đã xong mọi việc hôm nay': 'Everything’s done for today',
  '{} việc đã xong': '{0} {0|task|tasks} done',
  'Xem thêm {} việc': 'Show {0} more',
  'Điểm yếu nhất:': 'Weakest spot:',
  'Nghe sót {}/{} lần gặp': 'Missed {0} of the {1} {1|time|times} you heard it',
  'Câu của ngày': 'Sentence of the day',
  'Chào mừng bạn đến với {}': 'Welcome to {0}',
  'Người bản xứ nối, nuốt và rút gọn âm. Bài 1 chỉ mất vài phút để bạn bắt đầu nghe ra điều đó.': 'Native speakers link, drop and shorten sounds. Lesson 1 takes just a few minutes to help you start hearing it.',
  'Xem bài học': 'See the lessons',
  'AI thấy ở {} tin nhắn trong 30 ngày · Xem bài {}': 'Noticed by AI in {0} {0|message|messages} in 30 days · See the lesson {1}',
  'AI thấy ở {} tin nhắn trong 30 ngày · Viết lại trong Ôn tập': 'Noticed by AI in {0} {0|message|messages} in 30 days · Rewrite them in Review',
  'Lỗi viết hay gặp: {}': 'Frequent writing mistake: {0}',
};

export default home;
