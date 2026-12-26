// Shared contract between the session (ReviewPage, "Câu trong game") and its item views. An item returns a session's
// body and dock as siblings (components/session); the page around it renders the one <SessionScreen>.

import type { ReactNode } from 'react';
import type { CardState, Grade } from '../../../core/srs';

/** What an item reports once it is graded (once per session position). */
export interface GradeOutcome {
  grade: Grade;
  correct: boolean;
  /** The card's state after this answer (null when nothing could be scheduled). */
  current: CardState | null;
  /** Why it comes back sooner than a right answer would, said after the line that says when. */
  why?: string;
}

export interface ItemBaseProps {
  /** This session position already has a result: further answers are practice only. */
  graded: boolean;
  /** State of the card before this answer (entry state, or the state after an earlier answer this session). */
  state: CardState | undefined;
  onGraded: (o: GradeOutcome) => void;
  onNext: () => void;
  /**
   * One muted line before the answer: why this item is here ("Lần trước bạn chưa nhớ mục này"), or for a moment that the
   * one before was taken out, with "Hoàn tác".
   */
  lead?: ReactNode;
  /** One muted line once graded: when it comes back ("Gặp lại sau 3 ngày"). */
  back?: string;
}
