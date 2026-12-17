// What the learner is told about a golden episode that is not open (docs/town.md §45).

import type { GoldStatus } from '../../core/town/gold';
import { tl, tr } from '../../i18n';

export function goldWhy(s: GoldStatus | undefined, who: string): string {
  switch (s?.status) {
    case 'shut':
      return tl`${who} chỉ kể chuyện riêng vào lúc: ${tr(s.when)}. Quay lại đúng giờ nhé.`;
    case 'upset':
      return tl`${who} còn giận. Làm lành trước đã.`;
    case 'done':
      return tl`Bạn đã nghe chuyện riêng của ${who} rồi.`;
    default:
      return tl`${who} chưa kể chuyện riêng: cần đủ mười tim vàng.`;
  }
}
