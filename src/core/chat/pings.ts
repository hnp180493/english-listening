// "Nhắn tin"'s signs (docs/chat.md §12; owner 2026-12-14: "khi vợ chủ động nhắn cho tao thì có dấu hiệu gì để biết
// không?"): which threads have messages the learner has not opened yet, kept on this browser (KEYS.chatSeen: when each
// thread was last open here). No AI call is ever made for a sign: a partner's due text (./partnerText) is written only
// when Nhắn tin opens; until then the sign says only that it is their turn.

import { KEYS, loadJSON, saveJSON } from '../storage';
import { threadOf } from './threads';
import type { ChatThreads } from './types';

interface Seen {
  /** When signs began on this browser: older messages of a thread never opened here count as read. */
  since: number;
  /** When each thread was last open here (the newest message then). */
  seen: Record<string, number>;
}

function load(now: number): Seen {
  const raw = loadJSON<Partial<Seen>>(KEYS.chatSeen, {});
  const since = typeof raw.since === 'number' && raw.since > 0 ? raw.since : 0;
  const seen: Record<string, number> = {};
  for (const [who, at] of Object.entries(raw.seen ?? {})) if (typeof at === 'number' && Number.isFinite(at)) seen[who] = at;
  if (!since) {
    // the first time: nothing said until now is "new"
    const s = { since: now, seen };
    saveJSON(KEYS.chatSeen, s);
    return s;
  }
  return { since, seen };
}

/** Messages from `who` the learner has not opened here (their replies after the last time the thread was open). */
export function unreadCount(t: ChatThreads, who: string, now: number = Date.now()): number {
  const s = load(now);
  const after = s.seen[who] ?? s.since;
  return threadOf(t, who).msgs.filter((m) => m.from === 'them' && m.at > after).length;
}

/** The thread with `who` is open on the screen: everything in it up to `at` is read. */
export function markThreadSeen(who: string, at: number): void {
  const s = load(at);
  if ((s.seen[who] ?? 0) >= at) return;
  saveJSON(KEYS.chatSeen, { since: s.since, seen: { ...s.seen, [who]: at } });
}
