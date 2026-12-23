// English for the 'ui/gameLines' area (docs/i18n.md). Keys are the Vietnamese strings exactly as written in the code;
// a key with {} is a tl template: its English uses {0}, {1}… and {0|one|many} for a plural.
const gameLines: Record<string, string> = {
  'Câu trong game': 'Game lines',
  '{} câu đến hạn': '{0} {0|line|lines} due',
  '{} câu đã lưu': '{0} {0|line|lines} saved',
  'Trong {} câu đã lưu.': 'Out of {0} lines saved.',
  'Câu tiếp theo đến hạn {}. Bạn vẫn luyện trước được.': 'The next line is due {0}. You can still practise ahead.',
  'Luyện {} câu': 'Practise {0} {0|line|lines}',
  'Không mở được câu này': 'Couldn\'t open this line',
  'Nội dung của câu đã bị xóa.': 'This line\'s content has been removed.',
  'Bạn chưa luyện câu nào.': 'You haven\'t practised any lines.',
  'Xong lượt luyện': 'Round done',
  'Luyện tiếp': 'Keep practising',
  'Câu bạn nghe hụt ở thị trấn và Westbay, và câu bạn viết sai khi nhắn tin, sẽ nằm ở đây để luyện lại.': 'Lines you miss in the town and Westbay, and sentences you write wrong while texting, will wait here for you to practise again.',
  'Câu nghe hụt và câu viết sai trong game. Không tính vào số mục ôn hôm nay.': 'Lines you missed and sentences you wrote wrong in the game. Not counted in today\'s review.',
  'Nhắn tin': 'Texting',
  'Luyện câu của một người': 'Practise one person’s lines',
  '{} câu, {} đến hạn': '{0} {0|line|lines}, {1} due',
  'Câu bạn nói': 'Lines you say',
  'Xem thêm {} người': 'Show {0} more {0|person|people}',
  'Đã dừng lượt luyện': 'Round stopped',
  'câu đúng ngay': 'right the first time',
  'Bạn đã luyện {} câu. Chúng sẽ quay lại để bạn nghe quen hơn.': 'You practised {0} {0|line|lines}. They’ll come back so your ear gets used to them.',
};

export default gameLines;
