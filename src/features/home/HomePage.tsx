import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import AccountBox from '../../components/AccountBox';
import BigSentence from '../../components/BigSentence';
import { exampleResult } from '../../components/exampleResult';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import PlayButton from '../../components/PlayButton';
import { useWarmAhead } from '../../components/session/useWarmAhead';
import { checkupDue, useCheckups } from '../../core/benchmark';
import { useCloudSync } from '../../core/cloud/cloudController';
import { DAILY_ENGLISH_URL, dailyEnglishDue, readDailyEnglish } from '../../core/dailyEnglish';
import { CATEGORY_LABEL, writingInsight, writingTip, type WritingTip } from '../../core/chat/notes';
import { useWritingNotes } from '../../core/chat/store';
import { decode } from '../../core/decoder';
import { checkupPlan, dailyPlan, listeningLine, todayProgress, type PlanItem } from '../../core/goals';
import { listeningToday, timerElapsedMs, timerStatus, useListeningEntries, useListeningTimer } from '../../core/listening';
import { loadLessonProgress, sortLessons, type LessonMeta } from '../../core/lessons';
import { hrefFor, navigate } from '../../core/nav';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { CONNECTED_TITLE, connectedText } from '../../core/playback';
import { useReview } from '../../core/review';
import { useSettings } from '../../core/settings';
import { currentStreak } from '../../core/stats';
import { weakSpot, type WeakSound } from '../../core/weakSpot';
import { KEYS, loadJSON, saveJSON } from '../../core/storage';
import { studyToday } from '../../core/town/studyStore';
import { daysLeftInWeek, weekBest, weekOf } from '../../core/weekly';
import { useWeekly } from '../../core/weeklyStore';
import type { Sentence } from '../../core/types';
import { COURSES } from '../../data/courses';
import { LESSONS } from '../../data/lessons';
import { SENTENCES } from '../../data/sentences';
import { drillSummary } from '../drill/summary';
import { useClock } from '../listening/useClock';
import HomeRow from './HomeRow';
import { useLiveStats, useNow } from './hooks';
import { formatDateVi, greeting, jobText, listenRowText, parseOnboarding, pickOfTheDay, planText, splitPlan, todayLine } from './homeModel';
import Onboarding from './Onboarding';
import RealListenRow from './RealListenRow';
import faces from './faces.webp';
import './home.css';
import { tl, tr } from '../../i18n';

/** It is printed in big type: a sentence of fourteen words took five lines and half of a phone. */
const DAILY_MAX_CHARS = 48;
const DAILY_SENTENCES = (Array.isArray(SENTENCES) ? SENTENCES : []).filter((s) => s.text.length <= DAILY_MAX_CHARS);

/** Every lesson of every course: by course, then order within the course. */
function sortedLessons(): LessonMeta[] {
  return sortLessons(Array.isArray(LESSONS) ? LESSONS : []);
}

function safeDrillSummary(now: number, heldBack: boolean) {
  try {
    return drillSummary(now, heldBack);
  } catch {
    return { due: 0, newAvailable: 0, learned: 0, newIntroduced: 0 };
  }
}

// ───────────────────────── The one job ─────────────────────────

/** What to do now, in big type, with the page's one honey button. */
function Job({ title, name, lines, more, cta, href }: { title: string; name?: string | null; lines: readonly (string | null | undefined)[]; more?: ReactNode; cta: string; href: string }) {
  return (
    <section className="home-job" aria-labelledby="home-job-h">
      <div className="home-job-text">
        <h2 id="home-job-h" className="home-job-title">
          {title}
        </h2>
        {name && <p className="home-job-name">{name}</p>}
        {lines.map((line, i) => line && <p key={i} className={i === 0 ? 'home-job-line' : 'home-job-note'}>{line}</p>)}
        {more}
      </div>
      <a className="btn btn-primary btn-lg home-job-go" href={href} aria-label={`${tr(cta)}: ${[tr(title), name].filter(Boolean).join(', ')}`}>
        {cta}
      </a>
    </section>
  );
}

/** The day is done here: what is still due in Daily English on this address, one line, nothing when it is not in use. */
function DailyEnglishLeft({ now }: { now: number }) {
  const user = useCloudSync().user?.id ?? null;
  const due = useMemo(() => dailyEnglishDue(readDailyEnglish(now, user), now), [now, user]);
  if (due === 0) return null;
  return (
    <a className="link-btn home-job-other" href={DAILY_ENGLISH_URL}>
      {tl`Daily English còn ${due} câu cần ôn`}
      <Icon icon={ChevronRight} size={16} />
    </a>
  );
}

/**
 * The first unfinished item of the plan. The backlog ("Còn 180 mục tồn …") is a fact, not something to do: a line under
 * the review it is about. Nothing left: never "all done" next to a backlog, that one leads to Ôn tập; else the town.
 */
function PlanJob({ next, note, done, now }: { next: PlanItem | undefined; note: PlanItem | undefined; done: number; now: number }) {
  if (next) {
    const { title, name, detail } = jobText(next);
    return <Job title={title} name={name} lines={[detail, next.id === 'review' ? note?.detail : null]} cta="Bắt đầu" href={hrefFor(next.route, next.params)} />;
  }
  if (note) return <Job title={tl`${done} việc đã xong`} lines={[note.detail]} cta="Ôn tập" href={hrefFor(note.route, note.params)} />;
  return <Job title="Đã xong mọi việc hôm nay" lines={['Còn sức thì ghé thị trấn nghe người ta nói chuyện.']} more={<DailyEnglishLeft now={now} />} cta="Vào thị trấn" href={hrefFor('town')} />;
}

// ───────────────────────── Rows ─────────────────────────

/**
 * "Nghe tiếng Anh": minutes of real listening against the goal, or the stopwatch when one runs (the shell's pill is
 * hidden on Hôm nay, so this is the only clock here).
 */
function ListenRow({ now }: { now: number }) {
  const entries = useListeningEntries();
  const timer = useListeningTimer();
  const { listenGoal } = useSettings();
  const status = timer ? timerStatus(timer) : null;
  const tick = useClock(status === 'running');
  const line = listeningLine({
    minutes: listeningToday(entries, now, listenGoal).minutes,
    goal: listenGoal,
    timer: timer && status ? { status, elapsedMs: timerElapsedMs(timer, Math.max(tick, now)) } : null,
  });
  if (!line.show) return null;
  const text = listenRowText(line);
  return (
    <HomeRow
      href={hrefFor(line.route)}
      title={text.title}
      detail={text.detail}
      live={line.timerLabel !== null}
      ariaLabel={[text.title, text.detail, text.action].filter((x) => x !== null).map((x) => tr(x)).join('. ')}
    />
  );
}

/** Leo, Emma and Sarah, side by side in one small picture (11 kB: the town's own sheets of nine faces are 100 kB each). */
const FACES = [0, 1, 2];

/** The game, and what today's study gave it (docs/motivation.md §1) once that is worth some coins. */
function TownRow({ now }: { now: number }) {
  const study = studyToday(now);
  const xu = study.paid + study.waiting;
  return (
    <HomeRow
      href={hrefFor('town')}
      title="Thị trấn"
      detail={xu > 0 ? tl`Bài học hôm nay góp ${xu} xu cho thị trấn` : 'Nghe người ta nói chuyện, kiếm xu xây nhà'}
      end={
        <span className="home-faces" aria-hidden="true">
          {FACES.map((i) => (
            <span key={i} className="home-face" style={{ backgroundImage: `url(${faces})`, backgroundPosition: `${i * 50}% 0` }} />
          ))}
        </span>
      }
    />
  );
}

/** "Thử thách tuần" (docs/motivation.md §5): the week's best score when there is one, else the days left. */
function ChallengeRow({ now }: { now: number }) {
  const best = weekBest(useWeekly(), weekOf(now));
  return <HomeRow href={hrefFor('challenge')} title="Thử thách tuần" detail={best === null ? tl`8 câu khó, còn ${daysLeftInWeek(now)} ngày` : tl`Điểm cao nhất tuần này: ${best}`} />;
}

/**
 * "Lỗi viết hay gặp": a kind of error the AI noticed in several chat messages (Nhắn tin, core/chat/notes), and where
 * to practise it: a lesson when the app has an honest one, else the learner's own sentences on "Câu trong game". Labelled as
 * the AI's reading.
 */
function WritingRow({ tip }: { tip: WritingTip }) {
  return (
    <HomeRow
      href={tip.help ? hrefFor(tip.help.route, tip.help.params) : hrefFor('review', { view: 'game' })}
      title={tl`Lỗi viết hay gặp: ${tr(CATEGORY_LABEL[tip.cat])}`}
      detail={tip.help ? tl`AI thấy ở ${tip.notes} tin nhắn trong 30 ngày · Xem bài ${tr(tip.help.title)}` : tl`AI thấy ở ${tip.notes} tin nhắn trong 30 ngày · Viết lại trong Câu trong game`}
    />
  );
}

/** Everything that is not the job: closed, with how many it holds. `note`: the backlog line when the job is not the review. */
function MoreRows({ rows, note, done }: { rows: readonly { key: string; row: ReactNode }[]; note: PlanItem | undefined; done: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={'home-more' + (open ? ' is-open' : '')}>
        <button type="button" className="link-btn home-more-btn" aria-expanded={open} aria-controls="home-more-rows" onClick={() => setOpen(!open)}>
          {open ? 'Thu gọn' : tl`Xem thêm ${rows.length} việc`}
          <Icon icon={open ? ChevronUp : ChevronDown} size={18} />
        </button>
        {done > 0 && (
          <span className="home-more-done">
            <Icon icon={Check} size={16} />
            {tl`${done} việc đã xong`}
          </span>
        )}
      </div>
      <div id="home-more-rows" hidden={!open}>
        {open && (
          <>
            <ul className="list-rows">
              {rows.map((r) => (
                <li key={r.key}>{r.row}</li>
              ))}
            </ul>
            {note && (
              <a className="link-btn is-muted home-backnote" href={hrefFor(note.route, note.params)}>
                {note.detail}
                <Icon icon={ChevronRight} size={16} />
              </a>
            )}
          </>
        )}
      </div>
    </>
  );
}

// ───────────────────────── Beside it ─────────────────────────

/** True once the page itself is loaded (main.tsx asks for the clip manifest then, not before: it would slow the first view). */
function usePageLoaded(): boolean {
  const [loaded, setLoaded] = useState(() => document.readyState === 'complete');
  useEffect(() => {
    if (loaded) return;
    const done = () => setLoaded(true);
    if (document.readyState === 'complete') done();
    else window.addEventListener('load', done, { once: true });
    return () => window.removeEventListener('load', done);
  }, [loaded]);
  return loaded;
}

function SentenceOfDay({ sentence }: { sentence: Sentence }) {
  const result = useMemo(() => decode(sentence.text), [sentence]);
  const spoken = useMemo(() => connectedText(sentence.text, null, sentence.say), [sentence]);
  useWarmAhead(usePageLoaded() ? [{ text: spoken, mode: 'connected' }] : []);
  return (
    <section className="home-daily" aria-labelledby="home-daily-h">
      <h2 id="home-daily-h">Câu của ngày</h2>
      {/* an authored `say` reads differently from the groups said one by one: then only "Nghe" speaks */}
      <BigSentence size="sm" result={result} tapToHear={!sentence.say} className="home-say" />
      {sentence.vi && <p className="home-gloss">{sentence.vi}</p>}
      <div className="home-listen">
        <PlayButton text={spoken} mode="connected" label="Nghe" title={CONNECTED_TITLE} />
        <a className="link-btn" href={hrefFor('decoder', { text: sentence.text })}>
          Luyện câu này
        </a>
      </div>
    </section>
  );
}

/** Desktop only: on a phone the same thing is a row of the plan ("Luyện điểm yếu: …"). */
function Weakest({ weak }: { weak: WeakSound | null }) {
  if (!weak) return null;
  return (
    <section className="home-weak" aria-labelledby="home-weak-h">
      <h2 id="home-weak-h">{tl`Yếu nhất: ${PHENOMENON_INFO[weak.phenomenon].label}`}</h2>
      <p className="home-gloss tabular">{weak.recent ? tl`${weak.days} ngày qua sót ở ${weak.missed}/${weak.seen} câu` : tl`Nghe sót ${weak.missed}/${weak.seen} lần gặp`}</p>
      <BigSentence size="sm" result={exampleResult(weak.phenomenon)} tapToHear={false} className="home-say" />
      <a className="btn" href={hrefFor('pairs', { focus: weak.phenomenon })}>
        Luyện ngay
      </a>
    </section>
  );
}

// ───────────────────────── Page ─────────────────────────

export default function HomePage() {
  const stats = useLiveStats();
  const now = useNow();
  const { dailyGoal, listenGoal } = useSettings();
  const { summary: review } = useReview();
  const checkups = useCheckups();
  const entries = useListeningEntries();
  const timer = useListeningTimer();
  const writingNotes = useWritingNotes();
  const writing = useMemo(() => writingTip(writingInsight(writingNotes, now)), [writingNotes, now]);
  const [onboarded, setOnboarded] = useState(() => parseOnboarding(loadJSON<unknown>(KEYS.onboarding, null)).done);

  const lessons = useMemo(() => sortedLessons(), []);
  const sentence = useMemo(() => pickOfTheDay(DAILY_SENTENCES, now), [now]);
  // Cheap reads from storage; recomputed whenever stats or the clock change.
  const drill = safeDrillSummary(now, review.heldBack > 0);
  const lessonProgress = loadLessonProgress();

  const activeDays = Array.isArray(stats.activeDays) ? stats.activeDays : [];
  const { attempts, goal } = todayProgress(stats, now, dailyGoal);
  const weak = useMemo(() => weakSpot(stats, now), [stats, now]);
  const plan = dailyPlan({
    now,
    stats,
    drill,
    lessons,
    lessonProgress,
    courses: COURSES,
    shadowSentenceId: sentence?.id,
    weak,
    review: {
      dueToday: review.dueToday,
      reviewedToday: review.reviewedToday,
      minutesToday: review.minutesToday,
      heldBack: review.heldBack,
      deferred: review.deferred,
    },
  });
  const { open: unfinished, done } = splitPlan(plan);
  const note = unfinished.find((it) => it.muted);
  const open = unfinished.filter((it) => !it.muted);
  const checkup = checkupPlan(checkupDue(checkups, now, onboarded));

  // somebody who has not practised or listened yet: no numbers, and the listening goal waits under "Xem thêm"
  const started = activeDays.length > 0 || entries.length > 0 || Object.keys(lessonProgress).length > 0;
  const listenFirst = started || timer !== null;
  const today = todayLine({ attempts, goal, streak: currentStreak(activeDays, now), started });

  const finishOnboarding = () => {
    saveJSON(KEYS.onboarding, { done: true, at: Date.now() });
    setOnboarded(true);
  };
  // "Bỏ qua" disappears with the introduction: the keyboard goes on to the job that takes its place
  const mainCol = useRef<HTMLDivElement>(null);
  const skipped = useRef(false);
  useEffect(() => {
    if (!skipped.current) return;
    skipped.current = false;
    mainCol.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [onboarded]);

  // while the introduction is in the job's place, its button opens lesson 1: the plan's own row for it would be a second one
  const others = onboarded ? open.slice(1) : open.filter((it) => !(it.id === 'lesson' && it.params?.id === lessons[0]?.id));
  const more: { key: string; row: ReactNode }[] = others.map((it) => ({ key: it.id, row: <HomeRow href={hrefFor(it.route, it.params)} {...planText(it)} /> }));
  if (!listenFirst && listenGoal > 0) more.push({ key: 'listen', row: <ListenRow now={now} /> });
  if (writing) more.push({ key: 'writing', row: <WritingRow tip={writing} /> });
  more.push({ key: 'challenge', row: <ChallengeRow now={now} /> });
  // never the job, however overdue: an optional measurement (docs/progress-report.md §3)
  if (checkup) more.push({ key: 'checkup', row: <HomeRow href={hrefFor(checkup.route, checkup.params)} {...planText(checkup)} /> });

  // the job is already the town once the plan is done
  const townIsJob = onboarded && open.length === 0 && !note;

  return (
    <div className="stack-lg page-browse home">
      <PageHeader
        className="page-head-inline"
        title={<span className="home-hello">{`${tr(greeting(new Date(now).getHours()))}!`}</span>}
        subtitle={
          <span className={'home-day tabular' + (today ? ' has-today' : '')}>
            <span className="home-date">{formatDateVi(now)}</span>
            {today && <span>{today}</span>}
          </span>
        }
        // phones: whether you are signed in is said on the first page, not only inside the menu (the sidebar has its own)
        actions={
          <span className="home-acct">
            <AccountBox variant="chip" />
          </span>
        }
      />

      <div className="home-cols">
        <div ref={mainCol} className="home-main">
          {onboarded ? (
            <PlanJob next={open[0]} note={note} done={done.length} now={now} />
          ) : (
            <Onboarding
              hasLessons={lessons.length > 0}
              onSkip={() => {
                skipped.current = true;
                finishOnboarding();
              }}
              onStart={() => {
                finishOnboarding();
                navigate('lessons', { id: lessons[0]?.id });
              }}
            />
          )}
          <ul className="list-rows home-rows">
            {listenFirst && <RealListenRow now={now} plain={<ListenRow now={now} />} />}
            {!townIsJob && (
              <li>
                <TownRow now={now} />
              </li>
            )}
          </ul>
          {/* the very first screen has one thing to do; the rest of the plan comes with "Bỏ qua" or after the lesson */}
          {(onboarded || started) && <MoreRows rows={more} note={onboarded && open[0]?.id === 'review' ? undefined : note} done={open.length > 0 ? done.length : 0} />}
        </div>
        <div className="home-side">
          {sentence && <SentenceOfDay sentence={sentence} />}
          <Weakest weak={weak.sound} />
        </div>
      </div>
    </div>
  );
}
