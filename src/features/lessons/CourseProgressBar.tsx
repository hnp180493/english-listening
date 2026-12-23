import type { CourseProgress } from './logic';
import { tl } from '../../i18n';

/** "7/10 bài" beside a thin line. Nothing before the first lesson is done. */
export default function CourseProgressBar({ completed, total, ratio }: CourseProgress) {
  if (completed === 0) return null;
  return (
    <div className="lessons-progress">
      <div
        className={'progress' + (completed === total ? ' is-done' : '')}
        role="progressbar"
        aria-label="Số bài đã học"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        aria-valuetext={tl`${completed}/${total} bài`}
      >
        <span style={{ width: `${Math.round(ratio * 100)}%` }} />
      </div>
      <span className="tabular" aria-hidden="true">
        {tl`${completed}/${total} bài`}
      </span>
    </div>
  );
}
