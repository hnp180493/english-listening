// Runs when the learner opens "Nhắn tin" (ChatPanel): for each partner, a due message is written once and kept in the
// thread (core/chat/partnerText). A partner with no time yet gets one; nothing is sent before it comes due. The times
// are this browser's (device-local, in its own game time).

import { appendMessages } from '../../core/chat/store';
import { loadPartnerSchedule, nextPartnerTextAt, partnerTextDue, setPartnerNext, writePartnerText } from '../../core/chat/partnerText';
import type { TownLife } from '../../core/town/life';
import type { TownProgress } from '../../core/town/progress';
import { gameNow } from '../../core/town/gameClock';
import { buildChatContext } from './context';
import { chatPartners } from './access';

/** Writes the due partner texts (one request each). Failures are quiet: the next due time still moves on. */
export async function sendDuePartnerTexts(progress: TownProgress, life: TownLife, now: number): Promise<void> {
  const game = gameNow(now);
  for (const who of chatPartners(life, now)) {
    const s = loadPartnerSchedule();
    if (s[who] == null) {
      setPartnerNext(who, nextPartnerTextAt(game));
      continue;
    }
    if (!partnerTextDue(s, who, game)) continue;
    // moved on first: one due message, one request, even if the page is opened again at once
    setPartnerNext(who, nextPartnerTextAt(game));
    const ctx = buildChatContext(who, progress, life, now);
    if (!ctx) continue;
    try {
      appendMessages(who, [await writePartnerText(ctx, { now: Date.now() })]);
    } catch {
      // quiet: the message is simply not there this time
    }
  }
}
