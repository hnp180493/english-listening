// The partner texts first (docs/chat.md §10): when their time has come (0.5 to 1.5 GAME days, an ex 3 to 5, this browser's schedule), the
// AI writes their message ONCE, while the learner is in the town with the page in front of them (usePartnerTextRunner,
// TownPage: owner 2026-12-14, "bật chat thì lúc đó tao chủ động chat rồi vợ chat làm gì nữa": the text must come by
// itself, the learner told of it, not written only when they open Nhắn tin), or when Nhắn tin opens and one is still
// due. One due message, one request: the next time is set before it; a failure waits for the next time.

import { appendMessages } from '../../core/chat/store';
import { PARTNER_MIN_GAP_MS, loadPartnerSchedule, markPartnerWrote, nextPartnerTextAt, partnerScheduleFix, partnerTextDue, setPartnerNext, threadBusy, waitsForReply, writePartnerText } from '../../core/chat/partnerText';
import { loadChatThreads } from '../../core/chat/store';
import { threadOf } from '../../core/chat/threads';
import type { ChatMsg } from '../../core/chat/types';
import type { TownLife } from '../../core/town/life';
import type { TownProgress } from '../../core/town/progress';
import { gameNow } from '../../core/town/gameClock';
import { textGap } from '../../core/town/moodEffects';
import { moodNow } from '../../core/town/moodStore';
import { buildChatContext } from './context';
import { chatExes, chatPartners } from './access';

/** The thread with `who` as it is now (synced from every machine): whether they ever texted, when each side last wrote. */
function threadState(who: string): { texted: boolean; waits: boolean; last: { me?: number; them?: number } } {
  const msgs = threadOf(loadChatThreads(), who).msgs;
  const lastOf = (from: 'me' | 'them') => [...msgs].reverse().find((m) => m.from === from)?.at;
  return { texted: msgs.some((m) => m.from === 'them'), waits: waitsForReply(msgs), last: { me: lastOf('me'), them: lastOf('them') } };
}

/** Who texts first: the partner(s), then the exes (far less often). */
function texters(life: TownLife, now: number): { who: string; ex: boolean }[] {
  return [...chatPartners(life, now).map((who) => ({ who, ex: false })), ...chatExes(life, now).map((who) => ({ who, ex: true }))];
}

/**
 * Whether their own text is due, by their mood too (core/town/moodEffects textGap, docs/mood.md §4): a quiet or soft person
 * who is upset stays silent until it is over (the time set stays, so it comes then); one who misses the learner writes
 * half the shortest gap sooner. No more texts in all: the next time is set from the moment it is written, as before.
 */
export function dueByMood(s: ReturnType<typeof loadPartnerSchedule>, who: string, game: number, now: number): boolean {
  const gap = textGap(moodNow(who, now), who);
  return gap !== null && partnerTextDue(s, who, game + (gap < 1 ? PARTNER_MIN_GAP_MS * gap : 0));
}

/** One run at a time on this page (the runner's tick and Nhắn tin's opening never write the same text twice). */
let running = false;

/** Talks face to face going on (docs/chat.md §16), and when the last one with each person ended: only this page knows of them. */
let talksOpen = 0;
const talkEnded = new Map<string, number>();

/** A talk face to face with `who` begins: nobody texts by themselves until the returned function says it is over. */
export function faceTalk(who: string): () => void {
  let on = true;
  talksOpen++;
  return () => {
    if (!on) return;
    on = false;
    talksOpen--;
    talkEnded.set(who, Date.now());
  };
}

/** Whether some partner's own text is due now (no request: the schedule against this browser's game clock). */
export function partnerTextsDue(life: TownLife, now: number): boolean {
  if (talksOpen) return false;
  const game = gameNow(now);
  const s = loadPartnerSchedule();
  return texters(life, now).some(({ who, ex }) => {
    const t = threadState(who);
    return partnerScheduleFix(s, who, ex, game, Math.random, t.texted) !== null || (!t.waits && dueByMood(s, who, game, now));
  });
}

/** Writes the due partner texts (one request each) and gives back what was written. Failures are quiet. */
export async function sendDuePartnerTexts(progress: TownProgress, life: TownLife, now: number): Promise<{ who: string; msg: ChatMsg }[]> {
  if (running) return [];
  running = true;
  const out: { who: string; msg: ChatMsg }[] = [];
  try {
    const game = gameNow(now);
    for (const { who, ex } of texters(life, now)) {
      // (the learner is talking with somebody face to face: every text waits)
      if (talksOpen) break;
      const s = loadPartnerSchedule();
      const t = threadState(who);
      const fix = partnerScheduleFix(s, who, ex, game, Math.random, t.texted);
      if (fix !== null) {
        setPartnerNext(who, fix, ex);
        continue;
      }
      if (!dueByMood(s, who, game, now)) continue;
      // a conversation a moment ago (here or on another machine): the text WAITS until it is over (a few minutes), it is
      // not dropped; her replies count as conversation too, so it never comes on top of a chat that just ended
      if (threadBusy(t.last, Date.now()) || threadBusy({ them: talkEnded.get(who) }, Date.now())) continue;
      // their own last text is still unanswered: no second one on top (it stays due and comes after the learner writes)
      if (t.waits) continue;
      // moved on first: one due message, one request, even if the page asks again at once
      setPartnerNext(who, nextPartnerTextAt(game, Math.random, ex), ex);
      const ctx = buildChatContext(who, progress, life, now);
      if (!ctx) continue;
      try {
        const msg = await writePartnerText(ctx, { now: Date.now() });
        appendMessages(who, [msg]);
        if (!ex) markPartnerWrote(who, msg.at);
        out.push({ who, msg });
      } catch {
        // quiet: the message is simply not there this time
      }
    }
  } finally {
    running = false;
  }
  return out;
}
