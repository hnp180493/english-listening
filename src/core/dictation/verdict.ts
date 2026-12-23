// How a checked answer went, in words ("Sai 2 từ, thiếu 1"), and the same answer as marks over the big sentence
// (components/BigSentence). One wording for Chép chính tả, Điền từ, Video thật, Ôn tập and Kiểm tra. Pure, tested.

import type { WordMark } from '../../components/bigSentenceParts';
import { tl, tr } from '../../i18n';
import type { DiffUnit } from './diff';
import { listensLabelVi, type ListenTally } from './listens';

export interface AnswerCounts {
  wrong: number;
  missing: number;
  extra: number;
  /** Words right (a small spelling slip counts). */
  right: number;
  total: number;
}

export function countUnits(units: readonly DiffUnit[]): AnswerCounts {
  const n = (k: DiffUnit['kind']) => units.filter((u) => u.kind === k).length;
  const right = n('ok') + n('typo');
  return { wrong: n('wrong'), missing: n('missing'), extra: n('extra'), right, total: right + n('wrong') + n('missing') };
}

/** Nothing typed at all: the learner asked for the answer. No word is marked then, "thiếu" over each would be noise. */
export const nothingTyped = (c: AnswerCounts): boolean => c.right + c.wrong + c.extra === 0;

/** "Sai 2 từ, thiếu 1" · "Thừa 1 từ" · "Đúng hết!" · "Nghe 1 lần là đúng!". */
export function verdictTitle(c: AnswerCounts, firstListen = false): string {
  if (c.wrong + c.missing + c.extra === 0) return tr(firstListen ? 'Nghe 1 lần là đúng!' : 'Đúng hết!');
  if (nothingTyped(c)) return tr('Đáp án');
  const parts: string[] = [];
  if (c.wrong) parts.push(tl`Sai ${c.wrong} từ`);
  if (c.missing) parts.push(parts.length ? tl`thiếu ${c.missing}` : tl`Thiếu ${c.missing} từ`);
  if (c.extra) parts.push(parts.length ? tl`thừa ${c.extra}` : tl`Thừa ${c.extra} từ`);
  return parts.join(', ');
}

/** The muted half: "đúng 5/7, nghe 2 lần". '' when there is nothing to add. */
export function verdictSub(c: AnswerCounts, o: { hinted?: boolean; listens?: ListenTally | null; firstListen?: boolean } = {}): string {
  if (nothingTyped(c)) return '';
  const all = c.wrong + c.missing + c.extra === 0;
  const parts = [all ? tl`${c.right}/${c.total} từ` : tl`đúng ${c.right}/${c.total}`];
  const heard = o.firstListen ? '' : listensLabelVi(o.listens);
  if (heard) parts.push(heard);
  if (o.hinted) parts.push(tr('có dùng gợi ý'));
  return parts.join(', ');
}

/** The learner's words over the sentence: what `BigSentence` takes. */
export function marksOf(units: readonly DiffUnit[]): { marks: Map<number, WordMark>; extras: Map<number, string[]> } {
  const marks = new Map<number, WordMark>();
  const extras = new Map<number, string[]>();
  if (nothingTyped(countUnits(units))) return { marks, extras };
  let last = -1;
  for (const u of units) {
    if (u.kind === 'extra') {
      extras.set(last, [...(extras.get(last) ?? []), u.answer]);
      continue;
    }
    last = u.targetIndex;
    if (u.kind === 'wrong' || u.kind === 'typo') marks.set(u.targetIndex, { kind: u.kind, answer: u.answer });
    else if (u.kind === 'missing') marks.set(u.targetIndex, { kind: 'missing' });
  }
  return { marks, extras };
}

/** Spelling slips that still count as right: `"mesage" là lỗi chính tả nhỏ, vẫn tính đúng.` ('' without one). */
export function typoNote(units: readonly DiffUnit[]): string {
  const typed = units.filter((u) => u.kind === 'typo').map((u) => `“${u.answer}”`);
  return typed.length ? tl`${typed.join(', ')} là lỗi chính tả nhỏ, vẫn tính đúng.` : '';
}
