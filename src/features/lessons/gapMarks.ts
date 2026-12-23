// A wrong typed answer over the whole sentence: which word of the gap was missed, as the big sentence takes it
// (components/BigSentence marks / extras). Pure, tested.

import type { WordMark } from '../../components/bigSentenceParts';
import { align } from '../../core/dictation/align';
import { buildDiff } from '../../core/dictation/diff';
import { splitWords } from '../../core/dictation/normalize';
import { parseGap, stripAroundGap } from './logic';

export interface GapMarks {
  marks: Map<number, WordMark>;
  extras: Map<number, string[]>;
}

/** `text` is the item's, with its [gap]. Nothing typed: no marks (the answer is simply shown). */
export function gapMarks(text: string, typed: string): GapMarks {
  const marks = new Map<number, WordMark>();
  const extras = new Map<number, string[]>();
  const gap = parseGap(text);
  const answer = gap && splitWords(stripAroundGap(gap, typed) || typed);
  if (!gap || !answer || answer.length === 0) return { marks, extras };
  const first = splitWords(gap.before).length;
  const want = splitWords(gap.gap);
  let last = first - 1;
  for (const u of buildDiff(want, answer, align(want, answer).ops)) {
    if (u.kind === 'extra') {
      extras.set(last, [...(extras.get(last) ?? []), u.answer]);
      continue;
    }
    last = first + u.targetIndex;
    if (u.kind === 'wrong' || u.kind === 'typo') marks.set(last, { kind: u.kind, answer: u.answer });
    else if (u.kind === 'missing') marks.set(last, { kind: 'missing' });
  }
  // The answer was refused, so a word is marked wrong: a spelling lesson takes no slip ("dout"), no other spelling ("cannot").
  if (extras.size === 0 && [...marks.values()].every((m) => m.kind === 'typo')) {
    if (marks.size === 0) marks.set(first, { kind: 'wrong', answer: answer.join(' ') });
    for (const [i, m] of marks) if (m.kind === 'typo') marks.set(i, { kind: 'wrong', answer: m.answer });
  }
  return { marks, extras };
}
