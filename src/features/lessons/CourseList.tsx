import { useState } from 'react';
import { ChevronRight, TriangleAlert } from 'lucide-react';
import { Icon } from '../../components/Icon';
import MenuButton from '../../components/MenuButton';
import { activeCourse, lastLessonAttemptId, loadLessonProgress } from '../../core/lessons';
import { hrefFor } from '../../core/nav';
import { loadStats } from '../../core/stats';
import { availableCourses, LESSONS, lessonsOf } from '../../data/lessons';
import CourseProgressBar from './CourseProgressBar';
import { courseProgress, recommendNext } from './logic';
import { tl } from '../../i18n';

export type Missing = { kind: 'lesson' | 'course'; id: string };

/** Short, safe echo of an unknown id in the "not found" notice. */
const echo = (id: string) => (id.length > 40 ? id.slice(0, 40) + '…' : id);

export function MissingNotice({ missing }: { missing: Missing }) {
  return (
    <div className="callout callout-warn lessons-notice" role="alert">
      <Icon icon={TriangleAlert} size={16} />
      <div>
        {missing.kind === 'lesson' ? 'Không tìm thấy bài học' : 'Không tìm thấy khóa học'} “{echo(missing.id)}”. Hãy chọn
        trong danh sách dưới đây.
      </div>
    </div>
  );
}

function recentLessonId(): string | null {
  try {
    return lastLessonAttemptId(loadStats().attempts);
  } catch {
    return null;
  }
}

/**
 * "Bài học": the course the learner is in (latest lesson activity, else the first unfinished course) with its next
 * lesson as the page's one next step; the other courses are rows under it. Courses without lessons are hidden.
 */
export default function CourseList({ missing }: { missing?: Missing }) {
  const [progress] = useState(() => loadLessonProgress());
  const [recent] = useState(recentLessonId);
  const courses = availableCourses();
  const activeId = activeCourse(LESSONS, progress, { recentLessonId: recent, courseOrder: courses.map((c) => c.id) });
  const active = courses.find((c) => c.id === activeId) ?? null;
  const lessons = active ? lessonsOf(active.id) : [];
  const next = active ? recommendNext(lessons, progress) : null;
  const started = lessons.some((l) => progress[l.id]);
  const startedAny = LESSONS.some((l) => progress[l.id]);

  return (
    <div className="page-focus lessons-page">
      <header className="lessons-top">
        <h1>Bài học</h1>
        <MenuButton />
      </header>

      {missing && <MissingNotice missing={missing} />}

      {active && next ? (
        <section className="lessons-now" aria-labelledby="lessons-now-h">
          <div className="lessons-now-text">
            <p className="sess-lab">{started ? 'Đang học' : startedAny ? 'Khóa tiếp theo' : 'Bắt đầu từ đây'}</p>
            <h2 id="lessons-now-h">{active.title}</h2>
            <p className="lessons-now-sub">{active.summary}</p>
          </div>
          <CourseProgressBar {...courseProgress(lessons, progress)} />
          <a className="btn btn-primary btn-lg lessons-now-go" href={hrefFor('lessons', { id: next.id })} aria-describedby="lessons-next-title">
            {started ? tl`Học tiếp bài ${next.order}` : tl`Bắt đầu bài ${next.order}`}
          </a>
          <span id="lessons-next-title" hidden>
            {next.title}
          </span>
          <a className="link-btn lessons-now-all" href={hrefFor('lessons', { course: active.id })}>
            {tl`Xem ${lessons.length} bài`}
            <Icon icon={ChevronRight} size={20} />
          </a>
        </section>
      ) : (
        <section className="lessons-now" aria-labelledby="lessons-now-h">
          <div className="lessons-now-text">
            <h2 id="lessons-now-h">Bạn đã học hết các khóa</h2>
            <p className="lessons-now-sub">Từng bài sẽ quay lại trong Ôn tập theo lịch, để không quên.</p>
          </div>
          <a className="btn btn-primary btn-lg lessons-now-go" href={hrefFor('review')}>
            Vào Ôn tập
          </a>
        </section>
      )}

      <ul className="list-rows lessons-courses" aria-label="Các khóa học">
        {courses
          .filter((c) => c.id !== activeId)
          .map((c) => {
            const own = lessonsOf(c.id);
            const { completed, total } = courseProgress(own, progress);
            const begun = own.some((l) => progress[l.id]);
            return (
              <li key={c.id}>
                <a className="list-row" href={hrefFor('lessons', { course: c.id })}>
                  <span className="list-row-body">
                    <span className="lessons-row-title">{c.title}</span>
                    <span className="lessons-row-sub">{c.summary}</span>
                  </span>
                  <span className="list-row-end">
                    <span className="lessons-row-count tabular">{begun ? tl`${completed}/${total} bài` : tl`${total} bài`}</span>
                    <Icon icon={ChevronRight} size={20} />
                  </span>
                </a>
              </li>
            );
          })}
      </ul>
    </div>
  );
}
