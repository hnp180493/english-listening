// Where the turns of a talk are kept (docs/chat.md §17). Nhắn tin keeps them in the synced thread (chat-threads); a talk face
// to face keeps them in memory only: they are the context of the next line while the panel is open and gone when it
// closes. What the person remembers, the writing notes and their cards are written the same way for both (./send).

import { appendMessages, loadChatThreads } from './store';
import { threadOf } from './threads';
import type { ChatMsg } from './types';

export interface TurnStore {
  /** Everything said so far with this person, oldest first. */
  all(who: string): readonly ChatMsg[];
  keep(who: string, msgs: readonly ChatMsg[]): void;
}

/** Nhắn tin: the stored thread. */
export const threadTurns: TurnStore = {
  all: (who) => threadOf(loadChatThreads(), who).msgs,
  keep: (who, msgs) => void appendMessages(who, msgs),
};

/** One talk face to face: held here, stored nowhere. */
export function heldTurns(): TurnStore {
  const said: ChatMsg[] = [];
  return { all: () => said, keep: (_who, msgs) => void said.push(...msgs) };
}
