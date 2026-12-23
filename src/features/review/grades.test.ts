import { describe, expect, it } from 'vitest';
import { applyReview, availableAt, localDayDiff, type ReviewCard } from '../../core/review';
import { DAY, formatInterval, GRADES, newCard } from '../../core/srs';
import { gradeOptions } from './grades';

const NOW = new Date(2026, 11, 23, 9, 0).getTime();
const ID = 'write:n1';
const card = (over: Partial<ReviewCard>): ReviewCard => ({ ...newCard(ID, NOW), last: 0, born: 0, ...over }) as ReviewCard;
const whens = (...a: Parameters<typeof gradeOptions>) => gradeOptions(...a).map((o) => o.when);

describe('gradeOptions', () => {
  it('a new card: minutes, then days', () => {
    expect(whens(undefined, ID, NOW)).toEqual(['<1 phút', '10 phút', '1 ngày', '4 ngày']);
  });

  it('says the day the card really comes back', () => {
    const due = card({ interval: 20, reps: 4, due: NOW - DAY, lastGrade: 'good' });
    const said = whens(due, ID, NOW);
    GRADES.forEach((g, i) => {
      const { card: next } = applyReview(due, ID, g, { ctx: 'review', enrol: true, enrolLeft: 0, now: NOW });
      expect(said[i]).toBe(formatInterval(localDayDiff(NOW, availableAt(next!)) * DAY));
    });
    expect(said[0]).toBe('1 ngày');
  });

  it('practice ahead of the day: only a miss moves the card', () => {
    const later = card({ interval: 20, reps: 4, due: NOW + 9 * DAY, lastGrade: 'good' });
    expect(whens(later, ID, NOW, 'practice')).toEqual(['ngày mai', 'giữ lịch', 'giữ lịch', 'giữ lịch']);
  });

  it('practice: a step within the day is an hour at least', () => {
    const learning = card({ interval: 0, due: NOW, lastGrade: 'again' });
    expect(whens(learning, ID, NOW, 'practice')).toEqual(['1 giờ', '1 ngày', '1 ngày', '4 ngày']);
  });
});
