// The pure part of the panel "Nói chuyện với …" (./TalkPanel, docs/chat.md §16): what stands on it at each moment of a
// turn, and what "Xem lại" shows when it closes. The panel holds the last exchange only: no list of messages.

import type { AiErrorCode } from '../../core/ai';
import { liveNotes } from '../../core/chat/notes';
import type { WritingNote, WritingNotes } from '../../core/chat/types';
import type { FaceMood } from '../../core/town/faceMood';

export interface TalkState {
  /** ready: the learner's turn; asked: they think, nothing said yet; said: spoken, the review still on its way. */
  phase: 'ready' | 'asked' | 'said';
  /** The learner's last line. */
  mine: string;
  /** Their last answer ('' before the first, and while they think). */
  theirs: string;
  face: FaceMood;
  /** The words of `theirs` are shown. */
  shown: boolean;
  error: { message: string; code?: AiErrorCode } | null;
  /** The learner's lines of this talk that got a note, oldest first (ids of writing notes). */
  noted: readonly string[];
}

export const TALK_START: TalkState = { phase: 'ready', mine: '', theirs: '', face: 'neutral', shown: false, error: null, noted: [] };

export type TalkEvent =
  | { type: 'ask'; text: string }
  /** Their words, whole, before the review; `shown`: nothing here can say them. */
  | { type: 'said'; words: string; shown: boolean }
  | { type: 'done'; words: string; shown: boolean; face: FaceMood; note: string | null }
  | { type: 'failed'; message: string; code?: AiErrorCode }
  /** A turn that finished after the talk was closed: its note joins "Xem lại". */
  | { type: 'late'; note: string }
  | { type: 'show' };

export function talkStep(s: TalkState, e: TalkEvent): TalkState {
  switch (e.type) {
    case 'ask':
      return s.phase === 'ready' ? { ...s, phase: 'asked', mine: e.text, theirs: '', shown: false, error: null } : s;
    case 'said':
      return s.phase === 'asked' ? { ...s, phase: 'said', theirs: e.words, shown: e.shown } : s;
    case 'done':
      if (s.phase === 'ready') return s;
      return {
        ...s,
        phase: 'ready',
        // (said already: what the learner may have shown meanwhile stays shown)
        ...(s.phase === 'asked' ? { theirs: e.words, shown: e.shown } : {}),
        face: e.face,
        noted: e.note ? [...s.noted, e.note] : s.noted,
      };
    case 'failed':
      // nothing of a failed turn was kept: their half of it goes too, and the learner may send the line again
      return s.phase === 'ready' ? s : { ...s, phase: 'ready', theirs: '', shown: false, error: { message: e.message, ...(e.code ? { code: e.code } : {}) } };
    case 'late':
      return { ...s, noted: [...s.noted, e.note] };
    case 'show':
      return s.theirs ? { ...s, shown: true } : s;
  }
}

/** "Xem lại": the notes of this talk that still stand (not dismissed), in the order they were said. */
export function talkReview(noted: readonly string[], notes: WritingNotes): WritingNote[] {
  const live = new Map(liveNotes(notes).map((n) => [n.id, n]));
  return noted.flatMap((id) => live.get(id) ?? []);
}
