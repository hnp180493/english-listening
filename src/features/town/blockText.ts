// Why a resident's episode is not offered now, in words (core/town/episodeBlock): shown where the episode would be. Pure.

import type { EpisodeBlock } from '../../core/town/episodeBlock';
import { tl } from '../../i18n';

export function blockText(b: EpisodeBlock, resident: string): string {
  if (b.why === 'shop') return b.days === null ? tl`${resident} đang giận, chưa tiếp bạn` : tl`${resident} đang giận, chưa tiếp bạn (còn khoảng ${b.days} ngày)`;
  return b.days === null ? tl`${resident} cần thời gian nghĩ, chưa kể chuyện` : tl`${resident} cần thời gian nghĩ, chưa kể chuyện (còn khoảng ${b.days} ngày)`;
}
