// What one visit to a chat did, for the summary shown on leaving it (./ChatPanel VisitSummary). The review of a message is a
// request of its own (core/chat/review) and may still be on its way then: the summary counts it when it comes, and says when a
// message could not be looked at instead of passing it off as clean. Pure.

import { hasError } from '../../core/chat/notes';
import type { Reviewed } from '../../core/chat/review';
import type { MistakeCat } from '../../core/chat/types';

/** The review of one message sent: `done` holds it once it has come. */
export interface VisitReview {
  done: Reviewed | null;
  coming: Promise<Reviewed>;
}

export interface ChatVisit {
  who: string;
  /** One for each message sent. */
  reviews: readonly VisitReview[];
}

export function visitReview(coming: Promise<Reviewed>): VisitReview {
  const r: VisitReview = { done: null, coming };
  void coming.then((x) => {
    r.done = x;
  });
  return r;
}

export interface VisitTally {
  sent: number;
  /** Reviews that have not come yet. */
  waiting: number;
  /** Messages nobody could look at (the review failed). */
  missed: number;
  /** Messages with a real error. */
  noted: number;
  /** Notes that became Ôn tập cards. */
  enrolled: number;
  /** Kinds of errors, per kind the number of messages, the most frequent first. */
  cats: readonly (readonly [MistakeCat, number])[];
}

export function visitTally(visit: ChatVisit): VisitTally {
  const cats = new Map<MistakeCat, number>();
  const t = { sent: visit.reviews.length, waiting: 0, missed: 0, noted: 0, enrolled: 0 };
  for (const { done } of visit.reviews) {
    if (!done) {
      t.waiting++;
      continue;
    }
    if (done.failed) t.missed++;
    if (done.enrolled) t.enrolled++;
    if (!done.note || !hasError(done.note)) continue;
    t.noted++;
    for (const c of new Set(done.note.mistakes.filter((m) => m.kind === 'error').map((m) => m.cat))) cats.set(c, (cats.get(c) ?? 0) + 1);
  }
  return { ...t, cats: [...cats].sort((a, b) => b[1] - a[1]) };
}
