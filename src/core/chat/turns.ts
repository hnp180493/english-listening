// Where the turns of a talk are kept (docs/chat.md §16). Nhắn tin keeps them in the synced thread (chat-threads); a talk face
// to face keeps them in memory only: they are the context of the next line while the panel is open and gone when it
// closes. What the person remembers, the writing notes and their cards are written the same way for both (./send).

import { appendMessages, loadChatThreads, reviewOf } from './store';
import { threadOf } from './threads';
import type { ChatMsg, MessageReview } from './types';

export interface TurnStore {
  /** Everything said so far with this person, oldest first. */
  all(who: string): readonly ChatMsg[];
  keep(who: string, msgs: readonly ChatMsg[]): void;
  /** What the review of one of the learner's messages found (./review), some time after it was kept. */
  reviewed(who: string, id: string, review: MessageReview): void;
}

/** Nhắn tin: the stored thread. */
export const threadTurns: TurnStore = {
  all: (who) => threadOf(loadChatThreads(), who).msgs,
  keep: (who, msgs) => {
    // "Xóa đoạn chat" pressed while the answer was on its way: this turn lands after it, whole. By its own times the learner's
    // message, sent before, went and the answer to it stayed alone.
    const { cleared } = threadOf(loadChatThreads(), who);
    appendMessages(who, msgs.map((m, i) => ({ ...m, at: Math.max(m.at, cleared + 1 + i) })));
  },
  reviewed: (who, id, review) => void reviewOf(who, id, review),
};

/** One talk face to face: held here, stored nowhere (nor is the review: "Xem lại" reads the writing notes). */
export function heldTurns(): TurnStore {
  const said: ChatMsg[] = [];
  return { all: () => said, keep: (_who, msgs) => void said.push(...msgs), reviewed: () => {} };
}
