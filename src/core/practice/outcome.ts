// "Practice outcome": what one checked, TYPED answer means for the learner's records. A page says what happened
// (where, which item, the check); this module decides everything that follows from it and writes it:
//  - correct: no wrong or extra word, no hint, "Chịu, xem đáp án" not used. One definition for every place;
//  - the attempt (core/stats): recorded unless it is a retry on screen; `light` when it was no full try;
//  - the archive behind the report's trend (core/history): only a FIRST full try (docs/progress-report.md §4);
//  - "Nghe 1 lần là đúng" (core/dictation/listens);
//  - a dictation sentence's own progress;
//  - the spaced-review grade, its schedule and the line shown to the learner (docs/review-system.md §5). Right only after
//    many plays or slowed down: one grade lower, so it comes back sooner (not for a line of a video: real speech).
//
// Order: read the progress → save the progress → schedule the review → stats. A first-ever try is told from the
// progress BEFORE this answer. Each step is best effort: one that fails never blocks the next.
//
// Imports specific core/review files, never the barrel (docs/review-system.md §11).

import { isCustomId, sanitizeCustom } from '../dictation/custom';
import { firstListenOutcome, heardHard, heardHardVi, type ListenTally } from '../dictation/listens';
import type { DictMode } from '../dictation/modes';
import { updateProgress, type ProgressMap } from '../dictation/progress';
import { loadProgressOr } from '../dictation/progressStore';
import { readReviewStore, recordReview } from '../review/api';
import { reviewNoteVi } from '../review/copy';
import { gradeDictation, heardHardGrade, type DictationCheck } from '../review/grading';
import { makeCardId } from '../review/ids';
import { applyReview, isGraduated } from '../review/schedule';
import type { CardId, ReviewCard, ReviewContext } from '../review/types';
import type { Grade } from '../srs';
import { recordAttempt } from '../stats';
import { KEYS, loadJSON, saveJSON } from '../storage';
import type { Phenomenon } from '../types';

/** What the exercise saw when the learner checked the answer. */
export interface TypedCheck {
  score: number; // 0..1; 1 = every word right and nothing extra
  seen: Phenomenon[];
  missed: Phenomenon[];
  hinted: boolean;
  revealed?: boolean; // "Chịu, xem đáp án"
  // the words of a whole-sentence answer (core/dictation/align); "Điền từ" has none, so it is never graded
  total?: number;
  matched?: number;
  extra?: number;
  listens?: ListenTally; // plays before the check
  // the small words of the sentence, and those not heard (core/dictation/heardWords); "Điền từ" has none
  words?: string[];
  lost?: string[];
}

/** The Chép chính tả page. */
export interface DictationPlace {
  at: 'dictation';
  id: string; // sentence id
  mode: DictMode;
  retry: boolean; // the same sentence again after its answer was shown
  known: boolean; // the learner knew the words when the exercise started (listens.ts knownAtStart)
  memory?: ProgressMap; // the page's copy of the progress, used only when storage cannot be read
  word?: string; // the round is of sentences with this word: the learner knew it was there
}

/** The dictation of Video thật. What the player's visit knows about the line, as it was BEFORE this check. */
export interface VideoPlace {
  at: 'video';
  ref: string; // core/review/ids mediaRef
  retry: boolean;
  dictatedBefore: boolean; // the line has a stored score
  fresh: boolean; // never played, shown or dictated (features/media/lineListens.ts)
  sessionOnly: boolean; // the video could not be saved: no stable id for a card to come back to
}

/** A due or chosen card of Ôn tập ('review') / Câu trong game ('practice'). */
export interface CardPlace {
  at: 'card';
  kind: 'dict' | 'media' | 'talk';
  ref: string;
  ctx: ReviewContext;
}

export type PracticePlace = DictationPlace | VideoPlace | CardPlace;

export interface ReviewOutcome {
  grade: Grade;
  current: ReviewCard | null; // the card after this answer; null = not scheduled
  note: string | null; // when it comes back, for the learner; null = nothing to say
  why?: string; // it comes back sooner than a right answer would: because of the plays it took (in `note` too)
}

export interface PracticeOutcome {
  correct: boolean;
  review: ReviewOutcome | null; // null = this check is not graded (a retry, "Điền từ", an unsaved video)
  progress: ProgressMap | null; // the dictation progress after this check; null = not changed
}

/** What a check is, before anything is written. */
interface Plan {
  module: 'dictation' | 'media';
  itemId: string;
  sentenceId?: string; // the dictation sentence whose progress moves
  attempt: { firstTry: boolean; once?: boolean } | null; // null = not a new attempt
  light: boolean;
  review: { id: CardId; kind: DictationCheck['kind']; ctx: ReviewContext; firstTry: boolean; onlyMisses: boolean } | null;
}

/** `attempts` = dictations of the sentence before this one. */
function planFor(p: PracticePlace, check: TypedCheck, attempts: number): Plan {
  const revealed = !!check.revealed;
  switch (p.at) {
    case 'dictation': {
      const cloze = p.mode === 'cloze';
      const again = p.mode === 'review';
      return {
        module: 'dictation',
        itemId: p.id,
        // "Điền từ" is an easier on-ramp: it does not count as having dictated the sentence
        sentenceId: cloze ? undefined : p.id,
        attempt: p.retry
          ? null
          : {
              firstTry: !cloze && !again && attempts === 0,
              once: firstListenOutcome(check, { cloze, retry: false, prevAttempts: attempts, known: p.known }),
            },
        light: cloze || revealed,
        review:
          cloze || p.retry || typeof check.total !== 'number'
            ? null
            : { id: makeCardId('dict', p.id), kind: 'dict', ctx: again ? 'review' : 'practice', firstTry: !again && attempts === 0, onlyMisses: false },
      };
    }
    case 'video':
      return {
        module: 'media',
        itemId: p.ref,
        attempt: p.retry
          ? null
          : { firstTry: !p.dictatedBefore, once: firstListenOutcome(check, { cloze: false, retry: false, prevAttempts: 0, known: !p.fresh }) },
        light: revealed,
        review:
          p.retry || p.sessionOnly || typeof check.total !== 'number'
            ? null
            : // only imperfect lines enter Ôn tập (a perfect one still grades its card), so a video cannot flood it
              { id: makeCardId('media', p.ref), kind: 'media', ctx: 'practice', firstTry: false, onlyMisses: true },
      };
    case 'card':
      return {
        module: p.kind === 'media' ? 'media' : 'dictation',
        itemId: p.ref,
        sentenceId: p.kind === 'dict' ? p.ref : undefined,
        attempt: { firstTry: false }, // a re-test of an item met before
        light: revealed,
        review: { id: makeCardId(p.kind, p.ref), kind: p.kind, ctx: p.ctx, firstTry: false, onlyMisses: false },
      };
  }
}

/**
 * Record one checked answer. Call it ONCE per check: it cannot tell a second report of the same check from a new
 * answer, so the exercise's own guard against a double check stays with the caller. Never throws.
 */
export function recordTypedCheck(place: CardPlace, check: TypedCheck, now?: number): PracticeOutcome & { review: ReviewOutcome };
export function recordTypedCheck(place: PracticePlace, check: TypedCheck, now?: number): PracticeOutcome;
export function recordTypedCheck(place: PracticePlace, check: TypedCheck, now: number = Date.now()): PracticeOutcome {
  const correct = check.score >= 1 && !check.hinted && !check.revealed;
  const stored = loadProgressOr((place.at === 'dictation' && place.memory) || {});
  const plan = planFor(place, check, place.at === 'dictation' ? (stored[place.id]?.attempts ?? 0) : 0);

  let progress: ProgressMap | null = null;
  if (plan.sentenceId !== undefined) {
    const id = plan.sentenceId;
    bestEffort(() => {
      progress = updateProgress(stored, id, check.score, scoreTime(id, now, stored[id]?.lastAt), check.hinted);
      saveJSON(KEYS.dictation, progress);
    });
  }

  let review: ReviewOutcome | null = null;
  if (plan.review) {
    const { id, kind, ctx, firstTry, onlyMisses } = plan.review;
    let grade = gradeDictation({
      total: check.total ?? 0,
      matched: check.matched ?? 0,
      extra: check.extra ?? 0,
      hinted: check.hinted,
      revealed: !!check.revealed,
      firstTry,
      kind,
    });
    let why: string | undefined;
    if (kind !== 'media' && check.listens && heardHard(check.listens, check.total ?? 0)) {
      let card: ReviewCard | undefined;
      bestEffort(() => void (card = readReviewStore(now).cards[id]));
      const lower = heardHardGrade(grade, !!card && isGraduated(card));
      if (lower !== grade) {
        // told only when it is sooner: after a short wait the two grades can give the same day
        const day = (g: Grade) => applyReview(card, id, g, { ctx, enrol: true, enrolLeft: 1, now }).card?.due ?? 0;
        bestEffort(() => void (day(lower) < day(grade) && (why = heardHardVi(check.listens!, check.total ?? 0))));
      }
      grade = lower;
    }
    review = { grade, current: null, note: null };
    bestEffort(() => {
      const enrol = !onlyMisses || (grade !== 'good' && grade !== 'easy');
      const r = recordReview(id, grade, { ctx, enrol, now });
      review = { grade, current: r.current, note: null }; // first: a note that fails must not lose the card
      // the same clock as the grade: the note says "lúc 21:30", not "sau 60 phút"
      const note = reviewNoteVi(r, now);
      // (a card whose day has not come does not move, whatever the grade; a line of the game has no day in Ôn tập to speak of)
      const sooner = why && kind === 'dict' && (r.reason === 'graded' || r.reason === 'enrolled') ? why : undefined;
      review = { ...review, note: note && sooner ? `${note} ${sooner}` : note, ...(sooner ? { why: sooner } : {}) };
    });
  }

  const attempt = plan.attempt;
  if (attempt) {
    bestEffort(() =>
      recordAttempt(
        {
          at: now,
          module: plan.module,
          itemId: plan.itemId,
          correct,
          seen: check.seen,
          missed: check.missed,
          ...(plan.light ? { light: true } : {}),
          ...(check.words?.length ? { words: check.words } : {}),
          ...(check.words?.length && check.lost ? { lost: check.lost } : {}),
          ...(check.words?.length && place.at === 'dictation' && place.word ? { told: place.word } : {}),
        },
        { inReview: !attempt.firstTry, once: attempt.once },
      ),
    );
  }

  return { correct, review, progress };
}

/**
 * When a dictation score counts as made: never before the words it is for. A sentence of the learner's own may have been
 * edited on a machine whose clock is ahead, and a score older than the words is dropped at the next merge (core/syncMerge).
 * Until this clock has caught up, each check is still later than the one before (`last`): core/dictation/modes compares them.
 */
function scoreTime(id: string, now: number, last = 0): number {
  if (!isCustomId(id)) return now;
  const words = sanitizeCustom(loadJSON<unknown>(KEYS.customSentences, [])).find((c) => c.id === id)?.textAt ?? 0;
  return words > now ? Math.max(words, last + 1) : now;
}

function bestEffort(step: () => void): void {
  try {
    step();
  } catch {
    // practice goes on: nothing is shown to the learner, and the next step still runs
  }
}
