// Learner-facing scheduling lines (docs/review-system.md §3.10). Pure.

import { availableAt, type CardState } from '../srs';
import { isGameKind } from './constants';
import { parseCardId } from './ids';
import { seenTime } from './schedule';
import { formatDaysVi, formatDueVi, localDayDiff } from './time';
import type { ApplyResult, ReviewEntry } from './types';
import { tl } from '../../i18n';

/** Why this item is in today's session. */
export function contextLineVi(entry: ReviewEntry, now: number): string {
  const s = entry.state;
  // a sentence from "Nhắn tin" never rewritten yet (enrolled with 'again': no earlier try to speak of)
  if (entry.kind === 'write' && s.reps === 0 && s.lapses === 0) return 'Một tin bạn đã nhắn, AI thấy có chỗ sửa được';
  if (s.lastGrade === 'again') return 'Lần trước bạn chưa nhớ mục này';
  if (entry.kind === 'word' && s.lastGrade === undefined) return 'Từ mới trong bài bạn đã học';
  if ((entry.seenAt ?? entry.last) === 0) return 'Mục bạn từng học trước đây';
  // When the learner last met it (seenAt): a suspend toggle never counts, a far-future time (fast clock) is unknown
  const t = typeof entry.last === 'number' ? seenTime(entry, now) : undefined;
  if (t !== undefined) {
    const d = localDayDiff(Math.min(t, now), now);
    const base =
      d <= 0 ? 'Bạn vừa gặp mục này hôm nay' : d === 1 ? 'Bạn gặp mục này hôm qua' : tl`Bạn học mục này ${d} ngày trước`;
    return s.reps >= 1 ? tl`${base} · ôn lần ${s.reps + 1}` : base;
  }
  if (s.reps >= 1) return tl`Ôn lần ${s.reps + 1}`;
  return entry.kind === 'chunk' ? 'Cụm từ bạn đang học' : 'Mục bạn đang học';
}

/** When the item comes back after this answer. */
export function growthLineVi(prev: CardState | undefined, next: CardState, now: number): string {
  if (next.interval === 0) return tl`Gặp lại ${formatDueVi(availableAt(next), now)}`;
  const line = tl`Gặp lại sau ${formatDaysVi(next.interval)}`;
  if (prev && prev.interval >= 1 && prev.interval !== next.interval) {
    return tl`${line} (lần trước: ${formatDaysVi(prev.interval)})`;
  }
  return line;
}

/**
 * The muted line shown under a graded sentence (dictation and video lines, a town line): when it comes back in Ôn tập,
 * or why it was not added today. A line of the game itself (`talk:`) is not Ôn tập's: it waits on "Câu trong game".
 * null when there is nothing to say (not enrolled, suspended, nothing recorded).
 */
export function reviewNoteVi(r: Pick<ApplyResult, 'current' | 'reason'> | null | undefined, now: number): string | null {
  if (!r) return null;
  if (r.reason === 'over-budget') return 'Bạn đã nhớ câu này. Hôm nay Ôn tập đã đủ mục mới.';
  const shown = ['enrolled', 'graded', 'lapsed', 'pulled-in', 'skipped-not-due'];
  if (!r.current || !shown.includes(r.reason)) return null;
  const kind = parseCardId(r.current.id)?.kind;
  if (kind && isGameKind(kind)) return 'Câu này đã vào mục Câu trong game để bạn luyện lại.';
  return tl`Câu này sẽ quay lại trong Ôn tập ${formatDueVi(availableAt(r.current), now)}.`;
}
