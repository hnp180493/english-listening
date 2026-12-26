// Did the learner say their line (a talk they began, SceneFlow's "Tới lượt bạn")? The browser's speech recognition
// writes down what it heard; this says whether that is close enough to the line to go on (owner 2026-12-12: "không có
// speech to text hay gì à?" → "Thêm đi"). Loose on purpose: recognition of a Vietnamese speaker's English is rough,
// connected speech more so, and this is a turn in a conversation, not a pronunciation test.

import { alignBy } from '../../../core/dictation/alignBy';
import { isTypo } from '../../../core/dictation/normalize';

/** The share of the line's words heard (less what was heard on top) from which the turn counts as said. */
export const SAY_PASS = 0.6;

export interface SayMatch {
  /** 0 … 1: words of the line heard, over the line's words plus anything extra heard. */
  score: number;
  ok: boolean;
}

export function sayMatch(line: string, heard: string): SayMatch {
  if (!heard.trim()) return { score: 0, ok: false };
  const { score } = alignBy(isTypo, line, heard);
  return { score, ok: score >= SAY_PASS };
}
