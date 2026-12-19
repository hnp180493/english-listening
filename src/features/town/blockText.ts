// Why a resident's episode is not offered now, in words (core/town/episodeBlock): shown where the episode would be. Pure.

import type { EpisodeBlock } from '../../core/town/episodeBlock';
import { tl } from '../../i18n';

export function blockText(b: EpisodeBlock, resident: string): string {
  if (b.why === 'shop') return b.days === null ? tl`${resident} đang giận, chưa tiếp bạn` : tl`${resident} đang giận, chưa tiếp bạn (còn khoảng ${b.days} ngày)`;
  // (the distance's days are counted as the HUD counts them: core/town/drama coldShoulderDaysToGo, 0 on its last day)
  if (b.days === null) return tl`${resident} cần thời gian nghĩ, chưa kể chuyện`;
  return b.days === 0 ? tl`${resident} cần thời gian nghĩ, chưa kể chuyện (hết hôm nay)` : tl`${resident} cần thời gian nghĩ, chưa kể chuyện (còn ${b.days} ngày)`;
}
