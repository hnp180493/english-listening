// Asking for the quiet review of one message (docs/chat.md §2): the second request of a "Gửi", sent once the person's answer has
// come and both messages are kept, so nothing waits for it and a message that was not kept is never paid for. What it finds is
// written on the message, kept as a writing note and, when it holds a real error, made an Ôn tập card (at most
// WRITE_ENROL_PER_DAY a day). It fails quietly: the chat goes on, and the caller is told (`failed`), so nobody says "no
// mistakes" about a message nobody looked at.

import { aiStream, reviewProviderId } from '../ai';
import { parseJsonLoose } from '../ai/schema';
import { readReviewStore, recordReview } from '../review/api';
import { makeCardId } from '../review/ids';
import { mayEnrol, noteFrom, reviewMatters, WRITE_PREFIX } from './notes';
import { rejectedFixes } from './reviewGuard';
import { REVIEW_MAX_TOKENS, REVIEW_SCHEMA, reviewMessages, reviewSystem, sanitizeReview, worthReviewing, type ReviewAsk } from './reviewPrompt';
import { addWritingNote, loadWritingNotes } from './store';
import type { TurnStore } from './turns';
import type { ChatMsg, WritingNote } from './types';

export interface Reviewed {
  /** Something to learn from was found. */
  note: WritingNote | null;
  /** The note became an Ôn tập card now. */
  enrolled: boolean;
  /** It was asked for and no usable review came back: nobody looked at this message. */
  failed?: true;
}

/** Birth times of the write cards there are (for the daily cap). */
function writeCardBirths(now: number): number[] {
  try {
    const cards = readReviewStore(now).cards;
    return Object.values(cards)
      .filter((c) => c.id.startsWith(WRITE_PREFIX))
      .map((c) => c.born ?? c.last ?? 0);
  } catch {
    return [];
  }
}

/**
 * Reviews `me`, a message of the learner's to `who` that is kept already. One request, no retry, on the same path as the
 * reply (streamed: what a provider or a deployment took for the reply it takes here), by the provider chosen for it in Cài đặt →
 * Trợ lý AI when there is one (a small quick model can play the person while a better one checks). Never rejects.
 */
export async function reviewMessage(who: string, me: ChatMsg, ask: Omit<ReviewAsk, 'text' | 'rejected'>, turns: TurnStore, clock: () => number = Date.now): Promise<Reviewed> {
  if (!worthReviewing(me.text)) return { note: null, enrolled: false };
  try {
    // what the learner dismissed before ("Bỏ lỗi này"): not suggested again (./reviewGuard)
    const rejected = rejectedFixes(loadWritingNotes());
    const full: ReviewAsk = { ...ask, text: me.text, rejected };
    const provider = reviewProviderId();
    const res = await aiStream(
      { system: reviewSystem(full), messages: reviewMessages(full), json: { schema: REVIEW_SCHEMA, name: 'chat_review' }, maxTokens: REVIEW_MAX_TOKENS, reasoning: 'off', temperature: 0 },
      () => {},
      { retries: 0, timeoutMs: 20_000, ...(provider ? { provider } : {}) },
    );
    const theirs = [...ask.before].reverse().find((m) => m.from === 'them')?.text;
    const review = sanitizeReview(parseJsonLoose(res.text), me.text, theirs, rejected);
    if (!review) return { note: null, enrolled: false, failed: true };
    if (!reviewMatters(me.text, review)) return { note: null, enrolled: false };
    turns.reviewed(who, me.id, review);
    const note = noteFrom({ ...me, review }, who, !!ask.face);
    if (!note) return { note: null, enrolled: false };
    addWritingNote(note);
    const at = Math.max(clock(), me.at + 1);
    const enrolled = mayEnrol(note, writeCardBirths(at), at) && recordReview(makeCardId('write', note.id), 'again', { ctx: 'practice', enrol: true, now: at }).reason === 'enrolled';
    return { note, enrolled };
  } catch {
    return { note: null, enrolled: false, failed: true };
  }
}
