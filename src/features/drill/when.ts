// When the next phrase comes back, in one sentence.

import { formatInterval } from '../../core/srs';
import { getLang, tl } from '../../i18n';

const DAY_MS = 86_400_000;

/** The hour matters today; a card weeks away needs its date only. */
function formatWhen(ts: number, now: number): string {
  try {
    const parts: Intl.DateTimeFormatOptions = ts - now < DAY_MS ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'numeric' };
    return new Date(ts).toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN', parts);
  } catch {
    return '';
  }
}

export function nextLine(next: number | null, now: number): string {
  return next === null ? 'Chưa có thẻ nào cần ôn.' : tl`Thẻ tiếp theo đến hạn sau ${formatInterval(next - now)} (${formatWhen(next, now)}).`;
}
