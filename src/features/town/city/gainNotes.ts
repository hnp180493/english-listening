// What listening in Westbay did for the town (core/town/westbayDay.ts), in words for the end of a scene, a job or a shift.

import type { WestbayGain } from '../../../core/town/westbayDay';
import { tl } from '../../../i18n';

export function gainNotes(gain: Partial<WestbayGain>): string[] {
  const out = (gain.tasksPaid ?? []).map((t) => tl`Nhiệm vụ xong: ${t.label} (+${t.reward} xu)`);
  if (gain.newTitle) out.push(tl`Danh hiệu mới: ${gain.newTitle}`);
  return out;
}
