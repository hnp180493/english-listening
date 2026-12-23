import { useEffect, useRef } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { PASS_SCORE } from '../../core/lessons';
import { hrefFor, type RouteId } from '../../core/nav';
import { lessonWordIds } from '../../core/review/words';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { ttsSupported } from '../../core/tts';
import type { CourseMeta } from '../../data/courses';
import type { Lesson, QuizItem } from '../../data/lessonTypes';
import { NoBreakRespell } from './LessonBits';
import { isPass, itemSummary, letterGroups, optionLabels, percent, summaryIsEnglish, type QuizOutcome } from './logic';
import { resultPlayback } from './quizPlayback';
import { useDesk } from './useDesk';
import { getLang, tl, tr } from '../../i18n';

export interface QuizResultProps {
  lesson: Lesson;
  outcomes: QuizOutcome[];
  score: number;
  best: number | null;
  firstPass: boolean; // this attempt completed the lesson for the first time
  /** Next lesson in the SAME course; null at the course end. */
  next: Lesson | null;
  /** At the course end: the next course (with lessons) to offer; null after the last course. */
  nextCourse?: CourseMeta | null;
  onRetry: () => void;
  onReview: () => void;
  /** "Bài này sẽ quay lại trong Ôn tập …" (docs/review-system.md §5); hidden when absent. */
  reviewNote?: string;
}

interface NextStep {
  route: RouteId;
  params?: Record<string, string>;
  title: string;
  hint: string;
}

function nextSteps(lesson: Lesson): NextStep[] {
  const p = lesson.phenomenon;
  if (p) {
    // English keeps the label as written (the dictionary knows "Nối âm", not "nối âm"); tl translates it.
    const label = getLang() === 'en' ? PHENOMENON_INFO[p].label : PHENOMENON_INFO[p].label.toLowerCase();
    return [
      {
        route: 'dictation',
        params: { focus: p },
        title: 'Chép chính tả',
        hint: tl`Nghe và gõ lại các câu có ${label}.`,
      },
      {
        route: 'pairs',
        params: { focus: p },
        title: 'Phân biệt âm',
        hint: 'Nghe và chọn giữa các câu gần giống nhau.',
      },
      {
        route: 'drill',
        params: { focus: p },
        title: 'Ôn cụm từ',
        hint: tl`Thẻ ôn các cụm có ${label}.`,
      },
    ];
  }
  if (lesson.course !== 'connected') {
    return [
      {
        route: 'dictation',
        params: { level: '1' },
        title: 'Chép chính tả',
        hint: 'Nghe câu dễ và gõ lại: nhận ra từ vừa học khi nghe.',
      },
      {
        route: 'shadowing',
        title: 'Nói nhại',
        hint: 'Nói theo để nhớ cách đọc bằng miệng, không chỉ bằng mắt.',
      },
    ];
  }
  if (lesson.id === 'intro') {
    return [
      {
        route: 'decoder',
        title: 'Giải mã câu',
        hint: 'Dán một câu bất kỳ để xem nó được nói ra thế nào.',
      },
      {
        route: 'dictation',
        params: { level: '1' },
        title: 'Chép chính tả',
        hint: 'Thử nghe và gõ lại vài câu dễ.',
      },
    ];
  }
  return [
    {
      route: 'dictation',
      params: { level: '3' },
      title: 'Chép chính tả (khó)',
      hint: 'Câu dài, nói nhanh, nhiều hiện tượng.',
    },
    {
      route: 'shadowing',
      title: 'Nói nhại',
      hint: 'Nói theo để tai quen nhịp câu.',
    },
    {
      route: 'stats',
      title: 'Xem tiến độ',
      hint: 'Tìm hiện tượng bạn còn hay nghe sai.',
    },
  ];
}

/** "Bạn chọn … Đáp án …" of a wrong answer; the row above already says the sentence. */
function answerLine(item: QuizItem, o: QuizOutcome) {
  const yours =
    item.type === 'listen-type'
      ? o.typed.trim()
      : item.type === 'silent-letter'
        ? letterGroups(item.word, o.picked ?? [])
        : o.chosen >= 0
          ? (optionLabels(item)[o.chosen] ?? '')
          : '';
  // 'choose' options may be Vietnamese, so they carry no lang.
  const english = item.type !== 'which-rule' && item.type !== 'choose';
  return (
    <p className="lessons-yours">
      {yours && (
        <span>
          {item.type === 'listen-type' ? 'Bạn gõ' : 'Bạn chọn'}: <s lang={english ? 'en' : undefined}>{yours}</s>
        </span>
      )}
      {/* a sentence picked by ear is its own row: the answer would be written twice */}
      {item.type !== 'listen-choose' && (
        <span>
          Đáp án: <b lang={english ? 'en' : undefined}>{o.expected}</b>
        </span>
      )}
    </p>
  );
}

/** The question answered wrong: ▶, its sentence, both answers, why. */
function MissedRow({ item, outcome, course }: { item: QuizItem; outcome: QuizOutcome; course: string }) {
  const play = resultPlayback(item, course);
  const summary = itemSummary(item);
  return (
    <li className="lessons-line lessons-missed">
      {play && ttsSupported() && <PlayButton variant="bare" text={play.text} mode={play.mode} ariaLabel={tl`Nghe: ${summary}`} />}
      <div className="lessons-line-pick">
        <p className="lessons-line-text" lang={summaryIsEnglish(item) ? 'en' : undefined}>
          {summary}
        </p>
        {answerLine(item, outcome)}
        <p className="lessons-line-note">
          <NoBreakRespell text={item.explain} />
        </p>
      </div>
    </li>
  );
}

/** The end of the exercises: how many were right, what was missed, and one next step in the dock. */
export default function QuizResult({ lesson, outcomes, score, best, firstPass, next, nextCourse, onRetry, onReview, reviewNote }: QuizResultProps) {
  const passed = isPass(score);
  const correct = outcomes.filter((o) => o.correct).length;
  const higher = best !== null && best > score ? percent(best) : null;
  const missed = lesson.quiz.flatMap((item, i) => (outcomes[i] && !outcomes[i].correct ? [{ item, outcome: outcomes[i], i }] : []));
  // One review line: the lesson card's note, then (after a pass) its word cards (docs/review-system.md §13.2).
  const words = passed ? lessonWordIds(lesson).length : 0;
  const review = [
    reviewNote && tr(reviewNote), // glued below: the whole is no dictionary key
    words > 0 &&
      (reviewNote
        ? tl`${words} từ trong bài được ôn riêng, vài từ mỗi ngày.`
        : tl`${words} từ trong bài sẽ vào lịch Ôn tập, vài từ mỗi ngày.`),
  ]
    .filter(Boolean)
    .join(' ');
  const desk = useDesk();
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
  }, []);

  const onward = passed
    ? next
      ? { href: hrefFor('lessons', { id: next.id }), label: 'Bài tiếp theo', name: next.title }
      : nextCourse
        ? { href: hrefFor('lessons', { course: nextCourse.id }), label: 'Khóa tiếp theo', name: nextCourse.title }
        : { href: hrefFor('lessons', { course: lesson.course }), label: 'Về danh sách bài học', name: '' }
    : null;
  const nextLine = onward?.name && (
    <span className="lessons-chosen">
      <span className="lessons-chosen-text">
        Tiếp theo:{' '}
        <b>
          <NoBreakRespell text={onward.name} />
        </b>
      </span>
    </span>
  );

  return (
    <>
      <SessionBody className="lessons-result">
        <h2 className="sess-done" ref={headRef} tabIndex={-1}>
          {passed ? (firstPass ? 'Hoàn thành bài học!' : 'Đạt yêu cầu!') : 'Chưa đạt, thử lại nhé'}
        </h2>
        <p className="sess-fig">
          <b className="tabular">
            {correct}/{outcomes.length}
          </b>{' '}
          <span>câu đúng</span>
        </p>
        {(!passed || higher) && (
          <p className="sess-lab">
            {passed
              ? tl`Cao nhất ${higher}`
              : higher
                ? best !== null && isPass(best)
                  ? tl`Lần này chưa tới ${percent(PASS_SCORE)}. Bài này bạn đã qua rồi, cao nhất ${higher}.`
                  : tl`Cần ${percent(PASS_SCORE)} để qua bài, cao nhất ${higher}`
                : tl`Cần ${percent(PASS_SCORE)} để qua bài`}
          </p>
        )}
        {review && (
          <p className="lessons-result-review" role="status">
            {review}
          </p>
        )}

        {missed.length > 0 && (
          <section className="lessons-block" aria-labelledby="lessons-missed-title">
            <h3 id="lessons-missed-title" className="lessons-block-title">
              Câu làm sai
            </h3>
            <ul className="lessons-lines">
              {missed.map((m) => (
                <MissedRow key={m.i} item={m.item} outcome={m.outcome} course={lesson.course} />
              ))}
            </ul>
          </section>
        )}

        <div className="sess-links">
          {passed && (
            <button type="button" className="link-btn" onClick={onRetry}>
              Làm lại bài tập
            </button>
          )}
          <button type="button" className="link-btn" onClick={onReview}>
            Xem lại bài học
          </button>
          {!passed && next && (
            <a className="link-btn" href={hrefFor('lessons', { id: next.id })}>
              Bài tiếp theo
            </a>
          )}
        </div>

        <section className="lessons-block" aria-labelledby="lessons-steps-title">
          <h3 id="lessons-steps-title" className="lessons-block-title">
            Luyện tiếp để nhớ lâu
          </h3>
          <ul className="list-rows">
            {nextSteps(lesson).map((s) => (
              <li key={s.route + s.title}>
                <a className="list-row" href={hrefFor(s.route, s.params)}>
                  <span className="list-row-body">
                    <span className="lessons-row-title">{s.title}</span>
                    <span className="lessons-row-sub">{s.hint}</span>
                  </span>
                  <span className="list-row-end">
                    <Icon icon={ChevronRight} size={20} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </SessionBody>
      <SessionDock over={desk ? undefined : nextLine}>
        {desk && nextLine}
        {onward ? (
          <a className="btn btn-primary btn-lg dock-main" href={onward.href}>
            {onward.label}
            <Icon icon={ArrowRight} size={19} />
          </a>
        ) : (
          <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onRetry}>
            Làm lại bài tập
          </button>
        )}
      </SessionDock>
    </>
  );
}
