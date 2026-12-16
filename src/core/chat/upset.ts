// Whether somebody is still angry or hurt over the texts (docs/chat.md): the moods their own replies carried, nothing
// asked of the AI. Owner, 2026-12-16: Lily answered "don't call me that, I'm done with this conversation" on the phone
// and chatted happily on the bench a minute later ("đang cãi nhau mà vẫn nói chuyện bình thường thì có ổn không"). Pure.

import { threadOf } from './threads';
import type { ChatMood, ChatThreads } from './types';

/** How long texts keep somebody angry (real time: a few days of the town's clock). An untuned guess. */
export const TEXT_UPSET_MS = 2 * 3600_000;

/** What a reply's face says: hurt or sulking (a single "sad" may be for the learner, not at them). */
const WEIGHT: Partial<Record<ChatMood, number>> = { pout: 2, sad: 1 };
const WARM: readonly ChatMood[] = ['happy', 'love', 'moved'];
/** This many plain replies in a row since: it has blown over. */
const CALM = 3;

/**
 * Their replies from the newest back: a warm one, or three plain ones, and it is over; a sulking one or two hurt ones
 * first, sent within TEXT_UPSET_MS, and they are still upset.
 */
export function textUpset(threads: ChatThreads, who: string, now: number): boolean {
  const theirs = threadOf(threads, who).msgs.filter((m) => m.from === 'them' && now - m.at < TEXT_UPSET_MS && m.at <= now);
  let hurt = 0;
  let plain = 0;
  for (let i = theirs.length - 1; i >= 0; i--) {
    const mood = theirs[i].mood ?? 'neutral';
    const w = WEIGHT[mood] ?? 0;
    if (w) {
      hurt += w;
      if (hurt >= 2) return true;
    } else if (WARM.includes(mood) || ++plain >= CALM) return false;
  }
  return false;
}
