import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SessionScreen, { type SessionSteps } from '../../components/session/SessionScreen';
import { useWarmAhead, WARM_AHEAD } from '../../components/session/useWarmAhead';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { isLessonCompleted, loadLessonProgress, recordLessonResult } from '../../core/lessons';
import { hrefFor } from '../../core/nav';
import { SKIP_AFTER_ANSWER, type ShortcutAction } from '../../core/shortcuts';
import { recordReview } from '../../core/review';
import { recordAttempt } from '../../core/stats';
import { stopSpeaking } from '../../core/tts';
import { courseTitle } from '../../data/courses';
import { lessonsOf, nextCourseAfter, type Lesson } from '../../data/lessons';
import LearnPart from './LearnPart';
import PartsMenu from './PartsMenu';
import Quiz from './Quiz';
import { quizLines } from './quizPlayback';
import QuizResult from './QuizResult';
import { itemPhenomena, lessonStatus, nextLessonAfter, scoreOf, type QuizOutcome } from './logic';
import { lessonReviewCall, lessonReviewNote } from './reviewHook';
import { targetsOf } from './sectionModel';
import { quizShared } from './shortcuts';
import { useKeyboard } from './useKeyboard';
import { tl } from '../../i18n';

const LEARN_KEYS = [
  { keys: ['←'], text: 'Phần trước' },
  { keys: ['→'], text: 'Phần sau' },
  { keys: ['Enter'], text: 'Phần tiếp' },
];
const QUIZ_KEYS = [
  { keys: ['Enter'], text: 'Câu tiếp' },
  { keys: ['→'], text: 'Câu tiếp' },
  { keys: ['1–4'], text: 'Chọn đáp án' },
  { keys: ['R'], text: 'Nghe lại câu hỏi' },
];

/** The shared keys a part of the lesson answers: the listen keys its lines have. */
function learnShared(lesson: Lesson, step: number): ShortcutAction[] {
  const { list } = targetsOf(lesson.sections[step], lesson.course === 'connected');
  return [
    ...(list.length > 0 ? (['replay'] as const) : []),
    ...(list.some((t) => t.slow) ? (['slow'] as const) : []),
    ...(list.some((t) => t.careful) ? (['careful'] as const) : []),
  ];
}

type Phase =
  | { kind: 'learn'; step: number }
  | { kind: 'quiz'; run: number }
  | {
      kind: 'result';
      run: number;
      outcomes: QuizOutcome[];
      score: number;
      best: number | null;
      firstPass: boolean;
      reviewNote?: string;
    };

/** A single lesson, one session: its parts, then the exercises, then how they went. `atReal`: open on its real-speech clips. */
export default function LessonView({ lesson, atReal = false }: { lesson: Lesson; atReal?: boolean }) {
  const sections = lesson.sections;
  const [phase, setPhase] = useState<Phase>(() => ({
    kind: 'learn',
    step: atReal ? Math.max(0, sections.findIndex((s) => s.blocks.some((b) => b.type === 'real'))) : 0,
  }));
  const [status, setStatus] = useState(() => lessonStatus(loadLessonProgress(), lesson.id));
  const [asked, setAsked] = useState({ index: 0, answered: 0 });
  const onProgress = useCallback((index: number, answered: number) => setAsked({ index, answered }), []);
  const runRef = useRef(0);
  const recordedRun = useRef(0);
  // "Bài tiếp theo" stays inside the course; at its end the result screen offers the next course.
  const next = nextLessonAfter(lessonsOf(lesson.course), lesson.id);
  const nextCourse = next ? null : nextCourseAfter(lesson.course);

  const sectionTitleRef = useRef<HTMLHeadingElement>(null);
  const learnStep = phase.kind === 'learn' ? phase.step : -1;

  // On the last part: the first exercises' clips (each exercise then fetches those after it)
  const quizNext = learnStep === sections.length - 1;
  useWarmAhead(useMemo(() => (quizNext ? quizLines(lesson.quiz.slice(0, WARM_AHEAD), lesson.course) : []), [quizNext, lesson]));

  // On open: start at the top. Leaving the lesson (route change, next lesson) stops any audio still playing.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    return () => stopSpeaking();
  }, []);

  // On open and after switching parts, put focus on the part's heading (its description is the lesson's title).
  useEffect(() => {
    if (learnStep >= 0) sectionTitleRef.current?.focus({ preventScroll: true });
  }, [learnStep]);

  const goStep = (step: number) => {
    stopSpeaking();
    setPhase({
      kind: 'learn',
      step: Math.max(0, Math.min(sections.length - 1, step)),
    });
    window.scrollTo({ top: 0 });
  };

  const startQuiz = () => {
    stopSpeaking();
    runRef.current += 1;
    setAsked({ index: 0, answered: 0 });
    setPhase({ kind: 'quiz', run: runRef.current });
    window.scrollTo({ top: 0 });
  };

  const finish = (outcomes: QuizOutcome[]) => {
    if (phase.kind !== 'quiz' || recordedRun.current === phase.run) return;
    recordedRun.current = phase.run;
    const score = scoreOf(outcomes.map((o) => o.correct));
    const wasDone = status.state === 'done';
    const progress = recordLessonResult(lesson.id, score);
    lesson.quiz.forEach((item, i) => {
      const o = outcomes[i];
      if (!o) return;
      const seen = itemPhenomena(item, lesson.phenomenon);
      recordAttempt({
        module: 'lesson',
        itemId: `${lesson.id}:${i}`,
        correct: o.correct,
        seen,
        missed: o.correct ? [] : seen,
      }, { inReview: wasDone }); // a retake of a passed lesson is memory, not a new measure
    });
    // Ôn tập: a pass enrols the lesson (first interval 1 day); a retake grades the card in practice context
    // (not due: a pass changes nothing, a fail pulls it in to tomorrow). Once per run (recordedRun guard above).
    let reviewNote: string | undefined;
    try {
      const now = Date.now();
      const call = lessonReviewCall(lesson.id, score, outcomes.length, isLessonCompleted(progress, lesson.id));
      if (call) {
        const { id, grade, enrol, firstGrade } = call;
        reviewNote = lessonReviewNote(recordReview(id, grade, { ctx: 'practice', enrol, firstGrade, now }), now);
      }
    } catch {
      // review scheduling is best effort
    }
    const st = lessonStatus(progress, lesson.id);
    setStatus(st);
    setPhase({
      kind: 'result',
      run: phase.run,
      outcomes,
      score,
      best: st.best,
      firstPass: !wasDone && st.state === 'done',
      reviewNote,
    });
    window.scrollTo({ top: 0 });
  };

  useKeyboard((e) => {
    if (phase.kind !== 'learn') return false;
    if (e.key === 'ArrowRight' || e.key === 'Enter') {
      if (phase.step + 1 < sections.length) goStep(phase.step + 1);
      else startQuiz();
      return true;
    }
    if (e.key === 'ArrowLeft') {
      if (phase.step > 0) goStep(phase.step - 1);
      return phase.step > 0;
    }
    return false;
  });

  const questions = lesson.quiz.length;
  const steps: SessionSteps =
    phase.kind === 'learn'
      ? { total: sections.length + 1, done: phase.step, open: true }
      : phase.kind === 'quiz'
        ? { total: questions, done: asked.answered, open: asked.answered === asked.index }
        : { total: questions, done: questions };
  const nextPart = () => (learnStep + 1 < sections.length ? goStep(learnStep + 1) : startQuiz());

  return (
    <SessionScreen
      wide={phase.kind === 'learn'}
      className="lessons-view"
      title={courseTitle(lesson.course)}
      exitHref={hrefFor('lessons', { course: lesson.course })}
      steps={steps}
      count={phase.kind === 'result' ? 'Kết quả' : undefined}
      tools={
        phase.kind !== 'result' && (
          <PartsMenu
            lesson={lesson}
            // the exercises are the bar's last step, so they count in the total too
            label={phase.kind === 'learn' ? tl`Phần ${phase.step + 1}/${sections.length + 1}` : tl`Câu ${asked.index + 1}/${questions}`}
            at={phase.kind === 'learn' ? phase.step : sections.length}
            onPart={goStep}
            onQuiz={startQuiz}
          />
        )
      }
      help={
        phase.kind === 'learn' ? (
          <ShortcutsHelp look="text" shared={learnShared(lesson, phase.step)} items={LEARN_KEYS} />
        ) : phase.kind === 'quiz' ? (
          <ShortcutsHelp
            look="text"
            shared={quizShared(lesson.course)}
            // only a question to type on can be skipped ("Không nghe ra")
            labels={lesson.quiz[asked.index]?.type === 'listen-type' ? undefined : SKIP_AFTER_ANSWER}
            items={QUIZ_KEYS}
            note="Phím chữ và số không dùng được khi đang gõ."
          />
        ) : undefined
      }
    >
      {phase.kind === 'learn' && sections[phase.step] && <LearnPart key={phase.step} lesson={lesson} step={phase.step} titleRef={sectionTitleRef} onNext={nextPart} />}

      {phase.kind === 'quiz' && <Quiz key={phase.run} lesson={lesson} onFinish={finish} onExit={() => goStep(0)} onProgress={onProgress} />}

      {phase.kind === 'result' && (
        <QuizResult
          lesson={lesson}
          outcomes={phase.outcomes}
          score={phase.score}
          best={phase.best}
          firstPass={phase.firstPass}
          next={next}
          nextCourse={nextCourse}
          onRetry={startQuiz}
          onReview={() => goStep(0)}
          reviewNote={phase.reviewNote}
        />
      )}
    </SessionScreen>
  );
}
