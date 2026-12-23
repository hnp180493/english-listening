// The four self-grade buttons of a card this page schedules itself (words, chat sentences): their labels, and when the
// card comes back with each.

import type { GradeOption } from '../../components/session/SelfGrade';
import { availableAt, gradeAuto, isEffectivelyDue, localDayDiff, nextLocalMidnight, parseCardId, PRACTICE_STEP_MS, type ReviewCard, type ReviewContext, type StoredKind } from '../../core/review';
import { DAY, formatInterval, GRADES, newCard, type CardState } from '../../core/srs';
import { GRADE_LABEL } from '../drill/labels';

export function gradeOptions(state: CardState | undefined, id: string, now: number, ctx: ReviewContext = 'review'): GradeOption[] {
  const kind = parseCardId(id)?.kind as StoredKind;
  // ahead of its day (practice, or a card missed earlier in this session and asked again) only a miss moves the card, to
  // tomorrow at the latest; in a review a learning step is graded all the same (core/review/schedule applyReview)
  const ahead = !!state && !isEffectivelyDue(state as ReviewCard, kind, now) && (ctx === 'practice' || state.interval > 0);
  return GRADES.map((g) => {
    const label = GRADE_LABEL[g];
    if (ahead) return { label, when: g === 'again' && state.due > nextLocalMidnight(now) ? 'ngày mai' : 'giữ lịch' };
    const next = gradeAuto(state ?? newCard(id, now), g, now);
    // a miss keeps part of its interval but comes back tomorrow: the button names the day, not the interval
    if (next.interval >= 1) return { label, when: formatInterval(localDayDiff(now, availableAt(next)) * DAY) };
    return { label, when: formatInterval(ctx === 'practice' ? Math.max(next.due - now, PRACTICE_STEP_MS) : next.due - now) };
  });
}
