// The line before a street talk (docs/town.md §14 "Gặp trên đường", in the style of data/townStreet.ts) when the
// resident met is a friend or relative of the learner's partner or ex (core/town/gossip.ts streetLifeLine;
// docs/marriage-plan.md §5 "Họ hàng và phe"). Narration only, what you SEE, "bạn" = the learner; {who} = the resident
// met, {name} = their friend or relative. On their friend's side after a divorce: polite, a little cool, never hostile.

import type { StreetLife } from '../../core/town/gossip';

export const STREET_LIFE: readonly StreetLife[] = [
  // their friend just got together with / married the learner
  { mood: 'glad', text: '{who} vẫy bạn từ xa, cười tươi: chắc {name} đã kể hết chuyện vui rồi.' },
  { mood: 'glad', text: '{who} dừng lại bắt tay bạn thật chặt, như chào người nhà của {name}.' },
  { mood: 'glad', text: '{who} nháy mắt với bạn, rõ ràng đã nghe tin về bạn và {name}.' },
  { mood: 'glad', text: '{who} chạy lại hỏi han rối rít, câu nào cũng có tên {name}.' },
  // back together / remarried
  { mood: 'relieved', text: '{who} thở phào khi thấy bạn, như vừa trút được gánh lo cho {name}.' },
  { mood: 'relieved', text: '{who} vỗ vai bạn, cười nhẹ: {name} lại vui rồi, ai cũng thấy.' },
  { mood: 'relieved', text: '{who} nhìn bạn lâu hơn mọi khi, rồi mỉm cười: chuyện của bạn và {name} đã ổn.' },
  // a separation going on
  { mood: 'worried', text: '{who} chào bạn, nhưng ánh mắt cứ ngập ngừng như muốn hỏi chuyện {name}.' },
  { mood: 'worried', text: '{who} dừng lại, định nói gì đó về {name}, rồi lại thôi.' },
  { mood: 'worried', text: '{who} hỏi han bạn khẽ khàng, có vẻ vừa gặp {name} và vẫn còn lo.' },
  // their friend just divorced the learner
  { mood: 'sided', text: '{who} gật đầu chào bạn, lịch sự nhưng ngắn hơn mọi khi; chắc vẫn đang nghĩ cho {name}.' },
  { mood: 'sided', text: '{who} chào bạn rồi đi tiếp, không đứng lại tán gẫu như trước: lúc này {who} đứng về phía {name}.' },
  { mood: 'sided', text: '{who} mỉm cười với bạn, hơi gượng; lòng vẫn còn đang ở bên {name}.' },
];
