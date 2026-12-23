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
import { REVIEW_MAX_TOKENS, reviewMessages, reviewSchema, reviewSystem, sanitizeReview, saysSomething, worthReviewing, type ReviewAsk } from './reviewPrompt';
import { speaksEnglish } from './englishWords';
import { oldVerdict, sameDay, type OldVerdict } from './returning';
import { settleOldMistake } from './returningStore';
import { unContracted } from './threads';
import { addWritingNote, countVerdict, loadWritingNotes } from './store';
import { doneNow } from './task';
import type { TurnStore } from './turns';
import type { ChatMsg, WritingNote } from './types';

export interface Reviewed {
  /** Something to learn from was found. */
  note: WritingNote | null;
  /** The note became an Ôn tập card now. */
  enrolled: boolean;
  /** It was asked for and no usable review came back: nobody looked at this message. */
  failed?: true;
  /** A talk with a goal: what this message got done, of what was still open when it was sent (./task). */
  done?: string[];
  /** The old mistake of this conversation came up in it (./returning). `back`: its card comes round again because of it. */
  old?: { id: string; verdict: OldVerdict; back: boolean };
}

/**
 * Birth times of the write cards there are (for the daily cap). The cap is for new mistakes: a card an older note got today, because
 * its mistake was made again (./returningStore), takes no place in it.
 */
export function writeCardBirths(now: number): number[] {
  try {
    const madeAt = new Map(loadWritingNotes().notes.map((n) => [WRITE_PREFIX + n.id, n.at]));
    return Object.values(readReviewStore(now).cards)
      .filter((c) => c.id.startsWith(WRITE_PREFIX))
      .map((c) => ({ born: c.born ?? c.last ?? 0, made: madeAt.get(c.id) }))
      .filter((c) => c.made === undefined || sameDay(c.made, c.born))
      .map((c) => c.born);
  } catch {
    return [];
  }
}

/**
 * Reviews `me`, a message of the learner's to `who` that is kept already. One request, no retry, on the same path as the
 * reply (streamed: what a provider or a deployment took for the reply it takes here), by the provider chosen for it in Cài đặt →
 * Trợ lý AI when there is one (a small quick model can play the person while a better one checks). Never rejects. The same
 * request judges what else there is to judge about the message: what it got done (`ask.task`) and the old mistake (`ask.old`), so
 * these come from that provider too. `justSaid`: what the person said right before it.
 */
export async function reviewMessage(who: string, me: ChatMsg, ask: Omit<ReviewAsk, 'text' | 'rejected'>, turns: TurnStore, clock: () => number = Date.now, justSaid = ''): Promise<Reviewed> {
  if (!worthReviewing(me.text)) return { note: null, enrolled: false };
  try {
    // what the learner dismissed before ("Bỏ lỗi này"): not suggested again (./reviewGuard)
    const rejected = rejectedFixes(loadWritingNotes());
    const full: ReviewAsk = { ...ask, text: me.text, rejected };
    const provider = reviewProviderId();
    const res = await aiStream(
      { system: reviewSystem(full), messages: reviewMessages(full), json: { schema: reviewSchema(full), name: 'chat_review' }, maxTokens: REVIEW_MAX_TOKENS, reasoning: 'off', temperature: 0 },
      () => {},
      { retries: 0, timeoutMs: 20_000, ...(provider ? { provider } : {}) },
    );
    const theirs = [...ask.before].reverse().find((m) => m.from === 'them')?.text;
    const raw = parseJsonLoose(res.text);
    const kept = sanitizeReview(raw, me.text, theirs, rejected);
    if (!kept) return { note: null, enrolled: false, failed: true };
    // a contraction is never a mistake: the thread drops it (./threads parseReview), so the note, the card and the count do too
    const mistakes = kept.mistakes.filter((m) => unContracted(m.wrong) !== unContracted(m.right));
    const review = { fixed: mistakes.length ? kept.fixed : me.text, mistakes };
    const at = Math.max(clock(), me.at + 1);
    const json = raw as Record<string, unknown>;
    const done: Pick<Reviewed, 'done'> = ask.task && speaksEnglish(me.text) ? { done: doneNow(ask.task, json.done, me.text, [...ask.before.filter((m) => m.from === 'them').map((m) => m.text), ask.reply ?? ''].join(' ')) } : {};
    // a message with no English in it, or an answer that says nothing about it: no verdict, never "clean" (./produced)
    const english = speaksEnglish(me.text);
    const looked = saysSomething(raw, me.text, kept, rejected);
    const day = english && looked ? countVerdict(ask.face ? 'face' : 'text', review.mistakes, me.at) : undefined;
    let note: WritingNote | null = null;
    let enrolled = false;
    if (reviewMatters(me.text, review)) {
      turns.reviewed(who, me.id, review);
      note = noteFrom({ ...me, review }, who, !!ask.face);
      if (note && day) note.counted = day;
    }
    if (note) {
      addWritingNote(note);
      enrolled = mayEnrol(note, writeCardBirths(at), at) && recordReview(makeCardId('write', note.id), 'again', { ctx: 'practice', enrol: true, now: at }).reason === 'enrolled';
    }
    // (after the new mistake, which has the first claim on the day's cards)
    const verdict = ask.old ? oldVerdict(ask.old, json.old, me.text, looked ? review.mistakes : null, justSaid) : null;
    const settled = ask.old && verdict ? settleOldMistake(ask.old.id, verdict, !!ask.face, me.at) : null;
    // (an answer that says nothing about the message, or lost an error on the way, though a suggestion be left: it was not looked at)
    const missed = english && !looked && !done.done?.length ? { failed: true as const } : {};
    return { note, enrolled, ...missed, ...done, ...(ask.old && verdict && settled ? { old: { id: ask.old.id, verdict, back: settled.back } } : {}) };
  } catch {
    return { note: null, enrolled: false, failed: true };
  }
}
