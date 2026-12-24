// What each lesson's static page is called: its address, its title in search results and its description (also the first
// words on the page). The lesson itself comes from src/data. A lesson without an entry here fails site.test.ts.
//
// How to write one: the title says what people type (gonna, đuôi -ed, chữ câm) in words, at most 70 characters; the
// description says what is on the page, 100–170 characters, the way you would tell a friend. No promises, no numbers that
// are not on the page. A slug never changes once it is online.

export interface LessonPage {
  slug: string;
  title: string;
  description: string;
}

export const LESSON_PAGES: Record<string, LessonPage> = {
  // ── Nghe nối âm
  intro: {
    slug: 'vi-sao-nghe-khong-ra',
    title: 'Vì sao bạn nghe không ra người bản xứ nói tiếng Anh?',
    description: 'Từ nào cũng biết mà nghe vẫn không ra, vì người Mỹ không nói rời từng từ. Đây là 8 kiểu âm bị dính, bị nuốt hoặc đọc lướt, có câu ví dụ để nghe thử.',
  },
  'weak-form': {
    slug: 'am-yeu',
    title: 'Âm yếu trong tiếng Anh: to, of, and, can đọc lướt thành /ə/',
    description: 'Trong câu, to chỉ còn tə, and còn ən, can còn kən. Bảng các từ hay bị đọc lướt, cách nghe ra can với can\'t, và lúc nào các từ này vẫn đọc rõ.',
  },
  linking: {
    slug: 'noi-am',
    title: 'Nối âm trong tiếng Anh: turn it off nghe như tur-ni-doff',
    description: 'Phụ âm cuối dính sang nguyên âm của từ sau, nên pick it up nghe thành pi-ki-dup. Ba kiểu nối âm hay gặp, câu ví dụ nào cũng nghe được.',
  },
  'flap-t': {
    slug: 'flap-t',
    title: 'Flap T (T bật): vì sao người Mỹ đọc water thành wadder',
    description: 'Giọng Mỹ đọc chữ t giữa hai nguyên âm gần như d: water, better, got it. Khi nào t đổi, khi nào giữ nguyên, và vì sao twenty nghe thành twenny.',
  },
  elision: {
    slug: 'nuot-am',
    title: 'Nuốt âm trong tiếng Anh: next day nghe như nex day',
    description: 'Chữ t, d kẹp giữa hai phụ âm thường mất hẳn: last night, don\'t like, đuôi -ed trong missed the bus. Nghe ví dụ và cách đoán ra từ khi âm cuối không còn.',
  },
  assimilation: {
    slug: 'dong-hoa-am',
    title: 'Đồng hóa âm: vì sao meet you nghe như mee-chu',
    description: 'Khi t, d, s đứng trước you, hai âm nhập làm một: meet you thành mee-chu, need you thành need-ju, miss you thành mi-shu. Nghe từng câu cho quen tai.',
  },
  'h-dropping': {
    slug: 'mat-am-h',
    title: 'Mất âm H trong tiếng Anh: tell him nghe như tel-lim',
    description: 'him, her, his, have đứng giữa câu thường mất âm h rồi dính vào từ trước. Cách nghe ra him với them, should have, và khi nào âm h vẫn còn.',
  },
  contraction: {
    slug: 'dang-viet-tat',
    title: 'I\'ll, she\'d, they\'re: nghe dạng viết tắt sao cho khỏi sót',
    description: '\'ll, \'d, \'ve, \'re chỉ còn một phụ âm nên rất dễ nghe sót. Cách phân biệt can với can\'t, won\'t với want, và biết \'d là would hay had.',
  },
  reduction: {
    slug: 'gonna-wanna-gotta',
    title: 'Gonna, wanna, gotta là gì? Cách nghe các cụm nói gọn',
    description: 'gonna là going to, wanna là want to, gotta là got to. Thêm hafta, kinda, lemme, dunno, didja, và hai chỗ hay nhầm khi dùng. Có câu ví dụ để nghe.',
  },
  review: {
    slug: 'nghe-cau-noi-nhanh',
    title: 'Nghe câu tiếng Anh nói nhanh: 3 bước khi bị ngợp',
    description: 'Câu thật hay có vài chỗ biến âm cùng lúc. Bắt từ được nhấn trước, nhận ra các cụm như gonna, rồi dùng ngữ pháp đoán phần còn lại. Có 8 câu để tập.',
  },

  // ── Chữ viết → âm đọc
  'sp-magic-e': {
    slug: 'e-cam-cuoi-tu',
    title: 'E câm cuối từ: vì sao hat và hate đọc khác nhau',
    description: 'Chữ e cuối từ không đọc, nhưng làm nguyên âm phía trước đọc dài: hat, hate; kit, kite. Vì sao hoping một p mà hopping hai p, và vì sao have, give, love lại khác.',
  },
  'sp-ee-ai-oo': {
    slug: 'cap-nguyen-am',
    title: 'Cách đọc ee, ea, ai, oa, oo, ow trong tiếng Anh',
    description: 'green, rain, boat thì dễ đoán, còn ea có ba cách đọc, oo và ow phải học theo từ. Từng cặp nguyên âm có từ ví dụ, cách đọc và nút nghe.',
  },
  'sp-ar-er-or': {
    slug: 'nguyen-am-voi-r',
    title: 'Cách đọc ar, or, er, ir, ur theo giọng Mỹ',
    description: 'her, bird, turn viết khác nhau mà đọc cùng một âm. work không đọc như short, near không giống bear. Quy tắc ngắn, ngoại lệ hay gặp và nút nghe từng từ.',
  },
  'sp-sh-ch-th': {
    slug: 'phu-am-ghep',
    title: 'Cách đọc sh, ch, th, ph, gh trong tiếng Anh',
    description: 'Hai chữ cái mà chỉ một âm. ch có ba cách đọc, th có hai, gh lúc câm lúc thành f. Có so với cách đọc chữ Việt để khỏi nhầm, và nút nghe từng từ.',
  },
  'sp-soft-hard': {
    slug: 'c-g-s-x-tion-ture',
    title: 'Khi nào c đọc /s/, g đọc /dʒ/, s đọc /z/? Đuôi -tion, -ture',
    description: 'cat với cell, game với giant, sun với music: nhìn chữ đứng sau là đoán được phần lớn. Thêm cách đọc các đuôi -tion, -sion, -ture, -sure, -ous.',
  },
  'sp-endings': {
    slug: 'duoi-ed-s',
    title: 'Cách đọc đuôi -ed và -s: /t/, /d/, /ɪd/ và /s/, /z/, /ɪz/',
    description: 'Đuôi -ed có ba cách đọc, đuôi -s cũng ba, tùy âm cuối của từ gốc. Quy tắc ngắn, 20 từ để nghe thử, và vì sao tai người Việt hay bỏ sót đuôi này.',
  },
  'sp-stress': {
    slug: 'trong-am',
    title: 'Trọng âm tiếng Anh và âm /ə/: nghe âm nào trước',
    description: 'Âm tiết được nhấn nghe rõ, các âm tiết còn lại co thành /ə/. Vì sao photograph và photographer nhấn khác chỗ, và cách đoán trọng âm nhờ đuôi từ.',
  },

  // ── Từ bất quy tắc
  'ir-why': {
    slug: 'vi-sao-viet-mot-dang-doc-mot-neo',
    title: 'Vì sao tiếng Anh viết một đằng đọc một nẻo?',
    description: 'Máy in giữ chữ đứng yên đúng lúc cách đọc đang đổi. Bốn lý do khiến time, knight, debt, yacht viết và đọc lệch nhau, kể ngắn gọn cho dễ nhớ.',
  },
  'ir-silent': {
    slug: 'chu-cam',
    title: 'Chữ câm trong tiếng Anh: know, climb, listen, island',
    description: 'Những chữ viết ra mà không đọc: k trong know, b trong climb, t trong listen, l trong could. Từng từ có cách đọc, nút nghe và chuyện vì sao chữ đó còn ở đấy.',
  },
  'ir-though': {
    slug: 'cach-doc-ough',
    title: 'Cách đọc ough: though, through, tough, cough, bought',
    description: 'Cùng một cụm chữ ough mà giọng Mỹ có sáu cách đọc. Các từ xếp theo nhóm cho dễ nhớ, nghe được từng từ, thêm augh trong daughter và laugh.',
  },
  'ir-odd-words': {
    slug: 'tu-doc-khac-chu-viet',
    title: 'Những từ tiếng Anh đọc khác hẳn chữ viết: colonel, women',
    description: 'colonel đọc giống kernel. women, said, one, busy, choir, receipt cũng vậy: nhìn chữ mà đoán là sai. Có cách đọc, nút nghe và câu chuyện để nhớ.',
  },
  'ir-lost-syllables': {
    slug: 'am-tiet-bi-nuot',
    title: 'Every, family, chocolate: âm tiết viết ra mà không đọc',
    description: 'comfortable, vegetable, different, interesting viết dài mà người Mỹ đọc ngắn hơn. 20 từ hay gặp: từ nào đọc ngắn là chuẩn, từ nào chỉ khi nói nhanh.',
  },
  'ir-heteronyms': {
    slug: 'cung-chu-khac-am',
    title: 'Cùng chữ khác âm: read, live, lead, close, desert',
    description: 'read ở quá khứ đọc như red, live music đọc khác live in. Những từ một cách viết mà hai cách đọc, và cách dựa vào câu để biết đang nghe từ nào.',
  },
  'ir-homophones': {
    slug: 'tu-dong-am',
    title: 'Từ đồng âm tiếng Anh: know / no, right / write, there / their',
    description: 'Có những từ đọc giống hệt nhau, tai không phân biệt nổi. 16 nhóm hay gặp, chuyện ngày xưa chúng từng khác nhau, và cách dựa vào câu để chọn đúng.',
  },
  'ir-past-forms': {
    slug: 'qua-khu-de-nghe-nham',
    title: 'bought hay brought? Quá khứ bất quy tắc dễ nghe nhầm',
    description: 'bought với brought, felt với fell, left với lived nghe rất gần nhau. Cách nghe ra từng cặp, và vì sao keep thành kept mà nguyên âm lại ngắn đi.',
  },

  // ── Từ mượn, tên riêng, Anh – Mỹ
  'lw-french': {
    slug: 'tu-muon-tieng-phap',
    title: 'Ballet, buffet, café: từ tiếng Anh gốc Pháp đọc thế nào',
    description: 'Phụ âm cuối hay câm, -et đọc thành ei, ch đọc như sh. Nghe ballet, debris, genre, garage, massage, và chuyện chef với chief vốn là một từ.',
  },
  'lw-greek': {
    slug: 'tu-goc-hy-lap-y-nhat',
    title: 'Chaos, pizza, karaoke: người Mỹ đọc từ mượn thế nào',
    description: 'Từ gốc Hy Lạp thì ch đọc k, p đầu từ câm. Còn karaoke, tsunami, emoji người Mỹ đọc khác hẳn người Việt, nghe lần đầu dễ không nhận ra.',
  },
  'lw-names': {
    slug: 'cach-doc-ten-rieng',
    title: 'Cách đọc tên riêng: Leicester, Arkansas, Nike, Hyundai',
    description: 'Địa danh, tên người, tên hãng hay bị đọc sai: Worcester, Illinois, Stephen, Porsche, IKEA. Từng tên có cách đọc, nút nghe và lý do đọc như vậy.',
  },
  'lw-us-uk': {
    slug: 'anh-anh-anh-my',
    title: 'Giọng Anh và giọng Mỹ đọc khác nhau: schedule, tomato',
    description: 'Cùng một từ mà phim Mỹ và BBC đọc hai kiểu: schedule, tomato, vitamin, herb, lieutenant. Bốn dấu hiệu giúp bạn nhận ra đang nghe giọng nào.',
  },
};

export const INDEX_PAGE = {
  title: 'Bài học luyện nghe tiếng Anh: nối âm, nuốt âm, chữ câm',
  heading: 'Bài học luyện nghe tiếng Anh',
  description:
    'Các bài ngắn bằng tiếng Việt về chỗ hay làm bạn nghe không ra: âm dính vào nhau, âm bị nuốt, chữ viết một đằng đọc một nẻo. Đọc và nghe thử ngay trên trang.',
};

/** Sections that only make sense inside the app (its daily plan, its other pages): left out of the static page. */
export const APP_ONLY_SECTIONS: Record<string, readonly string[]> = {
  intro: ['Cách học với ứng dụng này'],
  review: ['Luyện tiếp sau khóa học'],
};

/** Words about the app's own buttons: [as in the lesson, on the page]. site.test.ts fails when one is no longer found. */
export const REWRITES: Record<string, readonly (readonly [from: string, to: string])[]> = {
  review: [[' Bấm vào từng ô màu để xem mỗi chỗ thuộc hiện tượng nào.', ' Chỗ gạch chân là chỗ đọc khác chữ viết.']],
  'lw-us-uk': [
    [
      ' Nút nghe dùng giọng bạn chọn trong Cài đặt. Muốn nghe giọng Anh: vào Cài đặt → Giọng đọc, đổi "Đọc bằng" sang giọng trình duyệt, chọn một giọng en-GB (nếu máy bạn có) rồi bấm nghe lại các từ này.',
      ' Nút nghe trên trang này là giọng Mỹ.',
    ],
  ],
};
