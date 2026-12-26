// What the app offers after a session of Ôn tập: the first open item of Hôm nay's plan, so the honey button at the end
// leads to the same thing Hôm nay would.

import { dailyPlan } from '../../core/goals';
import { loadLessonProgress, sortLessons } from '../../core/lessons';
import { hrefFor } from '../../core/nav';
import type { ReviewSummary } from '../../core/review';
import { loadStats } from '../../core/stats';
import { weakSpot } from '../../core/weakSpot';
import { COURSES } from '../../data/courses';
import { LESSONS } from '../../data/lessons';
import { drillSummary } from '../drill/summary';
import { jobText, splitPlan } from '../home/homeModel';

export interface NextStep {
  href: string;
  /** Short enough for a button: "Học bài 8", "Chép chính tả 10 câu". */
  label: string;
}

/** null when the plan is done (or cannot be read): the learner goes back to Hôm nay. */
export function nextToday(summary: ReviewSummary, now: number): NextStep | null {
  try {
    const stats = loadStats();
    const plan = dailyPlan({
      now,
      stats,
      weak: weakSpot(stats, now),
      drill: drillSummary(now, summary.heldBack > 0),
      lessons: sortLessons(LESSONS),
      lessonProgress: loadLessonProgress(),
      courses: COURSES,
      review: summary,
    });
    const next = splitPlan(plan).open.find((it) => !it.muted && it.id !== 'review');
    return next ? { href: hrefFor(next.route, next.params), label: jobText(next).title } : null;
  } catch {
    return null;
  }
}
