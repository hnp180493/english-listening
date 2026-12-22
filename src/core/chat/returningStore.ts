// IO of the old mistakes that come back (./returning, docs/chat.md §19): which one a conversation gets, and what its outcome
// does to the note and to its card.

import { getReviewSnapshot, pullCardIn, recordReview } from '../review/api';
import { makeCardId } from '../review/ids';
import { cardWorthy } from './notes';
import { pickOldMistake, type OldMistake, type OldVerdict } from './returning';
import { loadChatThreads, loadWritingNotes, markWritingNote } from './store';
import { threadOf } from './threads';

/** The mistake for a conversation that starts now (null: none is worth it). */
export function oldMistakeNow(now: number, rnd?: () => number): OldMistake | null {
  try {
    const due = new Set(getReviewSnapshot(now).game.filter((e) => e.kind === 'write' && e.availableAt <= now).map((e) => e.ref));
    return pickOldMistake(loadWritingNotes(), due, now, rnd);
  } catch {
    return null; // an extra: never in the way of a talk
  }
}

/**
 * Used rightly: marked on the note, and ONE 'good' through the usual path in context `practice`, exactly as "Câu trong game"
 * grades a card (it moves a due card only, and never one that is not there). Wrong again: marked, and its card is due now;
 * one that never got a card gets it (the day's cap on new cards is for new mistakes, and this is at most one a conversation).
 */
export function settleOldMistake(id: string, verdict: OldVerdict, said: boolean, now: number): void {
  markWritingNote(id, { at: now, ok: verdict === 'right', ...(said ? { said: true as const } : {}) });
  const card = makeCardId('write', id);
  if (verdict === 'right') {
    recordReview(card, 'good', { ctx: 'practice', enrol: false, now });
    return;
  }
  if (pullCardIn(card, now)) return;
  const note = loadWritingNotes().notes.find((n) => n.id === id);
  if (!note || !cardWorthy(note)) return;
  recordReview(card, 'again', { ctx: 'practice', enrol: true, now });
  pullCardIn(card, now);
}

/** A conversation by text is over after this long without a message. */
export const TALK_GAP_MS = 30 * 60_000;
const held = new Map<string, { old: OldMistake | null; last: number }>();

/**
 * Nhắn tin has no beginning or end: messages with less than TALK_GAP_MS between them are one conversation, and it keeps the
 * mistake it got (or that it got none) until then. After a reload in the middle of one it gets none.
 */
export function oldMistakeInThread(who: string, now: number, rnd?: () => number): OldMistake | null {
  const cur = held.get(who);
  const msgs = threadOf(loadChatThreads(), who).msgs;
  const last = Math.max(cur?.last ?? 0, msgs[msgs.length - 1]?.at ?? 0);
  const on = now - last < TALK_GAP_MS;
  const old = on ? (cur?.old ?? null) : oldMistakeNow(now, rnd);
  held.set(who, { old, last: now });
  return old;
}

/** It was used or missed: the conversation goes on without one. */
export function doneInThread(who: string): void {
  const cur = held.get(who);
  if (cur) held.set(who, { ...cur, old: null });
}
