// Ôn tập item: a lesson, reviewed as 4 of its quiz questions (listening first, rotating between reviews).

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { hrefFor } from '../../../core/nav';
import { gradeLessonScore, lessonReviewItems, recordReview } from '../../../core/review';
import { recordAttempt } from '../../../core/stats';
import { isListeningItem, itemPhenomena, type QuizOutcome } from '../../lessons/logic';
import Quiz from '../../lessons/Quiz';
import { tl } from '../../../i18n';
import type { Resolved } from '../resolve';
import ItemResult from './ItemResult';
import type { ItemBaseProps } from './types';

export interface LessonItemProps extends ItemBaseProps {
  item: Extract<Resolved, { kind: 'lesson' }>;
}

const noop = () => {};

export default function LessonItem({ item, state, graded, onGraded, onNext, lead, back }: LessonItemProps) {
  const { lesson } = item;
  // Picked once per mount: the card state changes when this item is graded, the questions must not.
  const [idx] = useState(() =>
    lessonReviewItems(
      lesson.id,
      lesson.quiz.map((q) => (isListeningItem(q) ? 'listen' : q.type)),
      state,
    ),
  );
  const sub = useMemo(() => ({ ...lesson, quiz: idx.map((i) => lesson.quiz[i]) }), [lesson, idx]);
  const [done, setDone] = useState<{ correct: number; total: number } | null>(null);
  const [at, setAt] = useState({ index: 0, answered: false });
  const onProgress = useCallback((index: number, answered: number) => setAt({ index, answered: answered > index }), []);
  const gradedRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  // The quiz focuses the answer box of a typed question itself (a focus on the heading here once took it away, and the
  // question could not be answered straight away); any other first question gets the heading. Also from the ⋯ of the bar,
  // where "Không ôn mục này nữa" on the item before left the focus: the question's keys do nothing from there.
  useEffect(() => {
    const a = document.activeElement;
    if (!a || a === document.body || a.closest('[data-popover]')) rootRef.current?.querySelector<HTMLElement>('.sess-ask')?.focus({ preventScroll: true });
  }, []);

  const onFinish = (outcomes: QuizOutcome[]) => {
    if (done) return;
    const correct = outcomes.filter((o) => o.correct).length;
    const total = outcomes.length;
    setDone({ correct, total });
    if (graded || gradedRef.current || total === 0) return;
    gradedRef.current = true;
    const grade = gradeLessonScore(correct / total);
    const res = recordReview(item.id, grade, { ctx: 'review', enrol: true });
    outcomes.forEach((o, k) => {
      const q = sub.quiz[k];
      if (!q) return;
      const seen = itemPhenomena(q, lesson.phenomenon);
      try {
        recordAttempt(
          {
            module: 'lesson',
            itemId: `${lesson.id}:${idx[k]}`,
            correct: o.correct,
            seen,
            missed: o.correct ? [] : seen,
            review: true,
          },
          { inReview: true },
        );
      } catch {
        // stats are best effort
      }
    });
    onGraded({ grade, correct: correct === total, current: res.current });
  };

  if (done) {
    const ok = gradeLessonScore(done.total ? done.correct / done.total : 0) !== 'again';
    return (
      <ItemResult
        correct={done.correct}
        total={done.total}
        detail={ok ? 'Bạn vẫn nắm được bài này.' : 'Đọc lại phần giải thích của bài sẽ giúp bạn nhớ lâu hơn.'}
        back={back}
        onNext={onNext}
        links={
          <a className="link-btn" href={hrefFor('lessons', { id: lesson.id })}>
            <Icon icon={BookOpen} size={18} />
            Xem lại bài
          </a>
        }
      />
    );
  }
  return (
    <div className="rev-item" ref={rootRef}>
      {!at.answered && (
        // over the question, outside the quiz's own body: which lesson this is and which of its questions, or a notice
        <div className="rev-lead">
          <p>{at.index === 0 && typeof lead !== 'string' && lead ? lead : tl`Câu ${at.index + 1}/${sub.quiz.length} · bài ${lesson.order}: ${lesson.title}`}</p>
        </div>
      )}
      <Quiz embedded lesson={sub} onFinish={onFinish} onExit={noop} onProgress={onProgress} />
    </div>
  );
}
