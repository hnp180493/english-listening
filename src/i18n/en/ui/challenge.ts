// English for the 'ui/challenge' area (docs/i18n.md). Keys are the Vietnamese strings exactly as written in the code;
// a key with {} is a tl template: its English uses {0}, {1}… and {0|one|many} for a plural.
const challenge: Record<string, string> = {
  'Thử thách tuần': 'Weekly challenge',
  'Chỉ lần Kiểm tra đầu tiên của mỗi câu được tính điểm.': 'Only the first Check of each sentence counts.',
  '{} điểm': '{0} {0|point|points}',
  'Điểm cao nhất của bạn tuần này.': 'Your best score this week.',
  'Chưa vượt điểm cao nhất tuần này ({}).': 'Not above this week\'s best ({0}).',
  'Tượng của bạn ở quảng trường: {}.': 'Your statue in the square: {0}.',
  'Xem tượng trong thị trấn': 'See the statue in town',
  '{} câu khó, giống nhau cho cả tuần. Còn {} ngày.': '{0} hard sentences, the same all week. {1} {1|day|days} left.',
  'Tuần này': 'This week',
  'Chưa làm': 'Not done yet',
  'Tượng': 'Statue',
  'Điểm và tượng tính thế nào?': 'How do points and statues work?',
  'Đúng hết câu sau 1 lần nghe: trọn điểm câu đó. Nghe lại nhiều lần mới đúng: 85%. Chưa đúng hết: 70% số từ đúng.': 'All correct after one listen: full points for that sentence. Correct after listening again: 85%. Not all correct: 70% of the words you got right.',
  'Chỉ lần Kiểm tra đầu tiên của mỗi câu được tính; Làm lại chỉ để luyện.': 'Only the first Check of each sentence counts; Retry is just for practice.',
  'Có điểm là có tượng đồng ở quảng trường thị trấn. Từ 70 điểm là tượng bạc, từ 90 điểm là tượng vàng.': 'Any score earns a bronze statue in the town square. 70 points or more is silver, 90 or more is gold.',
  'Bài thử thách không tính vào mục tiêu ngày và báo cáo tiến bộ.': 'The challenge doesn\'t count toward your daily goal or progress report.',
  'Lần này chỉ để luyện, điểm của câu đã tính ở lần đầu.': 'This time is just practice: the sentence was scored on your first try.',
  'Xem điểm': 'See my score',
  'điểm tuần này': 'points this week',
};

export default challenge;
