import { useState } from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { loadLessonProgress } from '../../core/lessons';
import { hrefFor } from '../../core/nav';
import type { CourseMeta } from '../../data/courses';
import { lessonsOf } from '../../data/lessons';
import { MissingNotice, type Missing } from './CourseList';
import CourseProgressBar from './CourseProgressBar';
import { NoBreakRespell } from './LessonBits';
import { courseProgress, lessonStatus, percent, recommendNext } from './logic';
import { tl } from '../../i18n';

/** One course: how far, its next lesson as the page's one next step, then its lessons in order, a line between them. */
export default function CourseOverview({ course, missing }: { course: CourseMeta; missing?: Missing }) {
  const [progress] = useState(() => loadLessonProgress());
  const lessons = lessonsOf(course.id);
  const counts = courseProgress(lessons, progress);
  const next = recommendNext(lessons, progress);
  const started = lessons.some((l) => progress[l.id]);

  return (
    <div className="page-focus lessons-page">
      <PageHeader back={{ href: hrefFor('lessons'), label: 'Bài học' }} title={course.title} subtitle={course.summary} />

      {missing && <MissingNotice missing={missing} />}

      <div className="lessons-now">
        <CourseProgressBar {...counts} />
        {next && (
          <a className="btn btn-primary btn-lg lessons-now-go" href={hrefFor('lessons', { id: next.id })}>
            {started ? tl`Học tiếp bài ${next.order}` : tl`Bắt đầu bài ${next.order}`}
          </a>
        )}
      </div>

      <ol className="lessons-list" aria-label="Các bài trong khóa">
        {lessons.map((l) => {
          const st = lessonStatus(progress, l.id);
          const isNext = next?.id === l.id;
          return (
            <li key={l.id}>
              <a
                className={st.state === 'done' ? 'is-done' : isNext ? 'is-next' : undefined}
                href={hrefFor('lessons', { id: l.id })}
                aria-current={isNext ? 'step' : undefined}
              >
                <span className="lessons-list-n tabular">{l.order}</span>
                <span className="lessons-list-title">
                  <NoBreakRespell text={l.title} />
                </span>
                {st.state === 'done' ? (
                  <span className="lessons-list-end tabular">
                    {percent(st.best ?? 0)}
                    <Icon icon={Check} size={18} strokeWidth={2.4} label="Đã học" />
                  </span>
                ) : st.state === 'tried' ? (
                  <span className="lessons-list-end tabular">{tl`chưa đạt, ${percent(st.best ?? 0)}`}</span>
                ) : (
                  isNext && <span className="lessons-list-end tabular">{tl`${l.minutes} phút`}</span>
                )}
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
