// The pure part of the panel "Nói chuyện với …" (./TalkPanel, docs/chat.md §16): what stands on it at each moment of a
// turn, and what "Xem lại" shows when it closes. The panel holds the last exchange only: no list of messages.

import type { AiErrorCode } from '../../core/ai';
import { hasError, liveNotes } from '../../core/chat/notes';
import type { Reviewed } from '../../core/chat/review';
import type { WritingNote, WritingNotes } from '../../core/chat/types';
import type { FaceMood } from '../../core/town/faceMood';

export interface TalkState {
  /** ready: the learner's turn; asked: they think, nothing said yet; said: spoken, the rest of the answer still on its way. */
  phase: 'ready' | 'asked' | 'said';
  /** The learner's last line. */
  mine: string;
  /** Their last answer ('' before the first, and while they think). */
  theirs: string;
  face: FaceMood;
  /** The words of `theirs` are shown. */
  shown: boolean;
  error: { message: string; code?: AiErrorCode } | null;
  /** The learner's lines of this talk that got a note (ids of writing notes), as their reviews landed. */
  noted: readonly string[];
  /** A situation (docs/chat.md §18): the steps done, the opening shown for one of them, what finishing it paid (null: not finished). */
  steps: readonly string[];
  tip: string | null;
  won: number | null;
  /** The old mistake that came up (docs/chat.md §19), for "Xem lại". */
  old: OldMet | null;
  /** Reviews on their way (a line is looked at after it was answered), and whether the newest that came failed. */
  looking: number;
  missed: boolean;
  /** How many lines of this talk could not be looked at. */
  unseen: number;
}

/** `me`: the line it came up in (its note, when it was wrong again, has the same id). */
export type OldMet = NonNullable<Reviewed['old']> & { me: string };

export const TALK_START: TalkState = { phase: 'ready', mine: '', theirs: '', face: 'neutral', shown: false, error: null, noted: [], steps: [], tip: null, won: null, old: null, looking: 0, missed: false, unseen: 0 };

export type TalkEvent =
  | { type: 'ask'; text: string }
  /** Their words, whole, before the rest; `shown`: nothing here can say them. */
  | { type: 'said'; words: string; shown: boolean }
  | { type: 'done'; words: string; shown: boolean; face: FaceMood }
  | { type: 'failed'; message: string; code?: AiErrorCode }
  /** The review of a line came, at any time, "Xem lại" open or not: what it found joins it, and the things it did are ticked. */
  | { type: 'reviewed'; note: string | null; failed?: boolean; steps?: StepsDone; old?: OldMet }
  | { type: 'show' }
  /** "Gợi ý": the opening for this step. */
  | { type: 'tip'; step: string };

/** What is done by now, and the xu when that finished it. */
export interface StepsDone {
  done: readonly string[];
  xu: number | null;
}

const withSteps = (s: TalkState, d: StepsDone | undefined): TalkState => (d ? { ...s, steps: d.done, tip: s.tip && d.done.includes(s.tip) ? null : s.tip, won: d.xu ?? s.won } : s);

export function talkStep(s: TalkState, e: TalkEvent): TalkState {
  switch (e.type) {
    case 'ask':
      return s.phase === 'ready' ? { ...s, phase: 'asked', mine: e.text, theirs: '', shown: false, error: null, missed: false } : s;
    case 'said':
      return s.phase === 'asked' ? { ...s, phase: 'said', theirs: e.words, shown: e.shown } : s;
    case 'done':
      if (s.phase === 'ready') return s;
      return {
        ...s,
        looking: s.looking + 1,
        phase: 'ready',
        // (said already: what the learner may have shown meanwhile stays shown)
        ...(s.phase === 'asked' ? { theirs: e.words, shown: e.shown } : {}),
        face: e.face,
      };
    case 'failed':
      // nothing of a failed turn was kept: their half of it goes too, and the learner may send the line again
      return s.phase === 'ready' ? s : { ...s, phase: 'ready', theirs: '', shown: false, error: { message: e.message, ...(e.code ? { code: e.code } : {}) } };
    case 'reviewed':
      return { ...withSteps(s, e.steps), old: e.old ?? s.old, looking: Math.max(0, s.looking - 1), missed: !!e.failed, unseen: s.unseen + (e.failed ? 1 : 0), noted: e.note ? [...s.noted, e.note] : s.noted };
    case 'show':
      return s.theirs ? { ...s, shown: true } : s;
    case 'tip':
      return { ...s, tip: e.step };
  }
}

/** "Xem lại": the notes of this talk that still stand (not dismissed), in the order they were said. */
export function talkReview(noted: readonly string[], notes: WritingNotes): WritingNote[] {
  const live = new Map(liveNotes(notes).map((n) => [n.id, n]));
  return noted.flatMap((id) => live.get(id) ?? []).sort((a, b) => a.at - b.at);
}

/** What "Xem lại" says above its lines: whether they hold mistakes, suggestions, or both. */
export function reviewLine(notes: readonly WritingNote[]): string {
  const bad = notes.filter(hasError).length;
  return !bad
    ? 'Những câu bạn vừa nói mà AI thấy có thể tự nhiên hơn. AI có thể sai.'
    : bad === notes.length
      ? 'Những câu bạn vừa nói mà AI thấy có lỗi. AI có thể sai.'
      : 'Những câu bạn vừa nói mà AI thấy có lỗi, hoặc có thể tự nhiên hơn. AI có thể sai.';
}
