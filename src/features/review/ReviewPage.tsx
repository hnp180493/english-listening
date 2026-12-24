// Ôn tập (#/review): one daily mixed spaced-repetition session over every module (docs/review-system.md §6).
// State machine: start → session (ReviewSession) → end. The queue is built once when the session starts.

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, CircleHelp, Plus } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import SessionScreen from '../../components/session/SessionScreen';
import { useWarmAhead } from '../../components/session/useWarmAhead';
import { hrefFor, parseHash, useRoute } from '../../core/nav';
import {
  admitToday,
  dismissSeedNotice,
  forecast,
  formatDueVi,
  localDayDiff,
  getReviewSnapshot,
  KIND_ORDER,
  reviewBudgetSec,
  SEED_PER_DAY,
  suspendCard,
  unlockExtra,
  useReview,
  WORD_NEW_PER_DAY,
  type CardId,
  type ReviewSnapshot,
} from '../../core/review';
import { stopSpeaking } from '../../core/tts';
import { useDictionaries } from '../../i18n/load';
import { tl, tr } from '../../i18n';
import GameLinesView from '../gameLines/GameLinesView';
import { countGameLines } from '../gameLines/gameModel';
import EndScreen, { type EndStep, type Missed } from './EndScreen';
import { queueLines } from './itemAudio';
import Job from './Job';
import { itemText, kindOf, kindScore, kindsLine } from './kindText';
import { nextToday } from './nextToday';
import { dictionariesFor } from './resolve';
import ReviewSession, { SuspendedNote, type Run } from './ReviewSession';
import { missedAgain, originalDone, startSession, summarizeSession } from './sessionModel';
import { queueFrom, readResolver, resolverFor, sessionSize } from './sessionPlan';
import '../dictation/dictation.css';
import '../pairs/pairs.css';
import '../lessons/lessons.css';
import '../drill/drill.css';
import './review.css';

/**
 * Ôn tập, and its section "Câu trong game" (?view=game, owner 2026-12-20: "để chung với menu review luôn nhưng khác
 * section thôi"): the game's lines and Nhắn tin sentences, kept out of Ôn tập's count (core/review/constants
 * GAME_KINDS).
 */
export default function ReviewPage() {
  const route = useRoute();
  return route.params.view === 'game' ? <GameLinesView /> : <ReviewMain />;
}

function ReviewMain() {
  const snap = useReview();
  const { store } = snap;
  const [run, setRun] = useState<Run | null>(null);
  const [undo, setUndo] = useState<CardId | null>(null);
  // back from a session left before its first answer: the button that started it takes the focus again
  const [returning, setReturning] = useState(false);

  // Never leave speech running when leaving the page.
  useEffect(() => () => stopSpeaking(), []);

  // The preview (start screen, "Ôn tiếp") follows the live snapshot; not needed while a session runs.
  const live = !run || run.state.ended;
  const resolver = useMemo(() => (live ? resolverFor(snap.version) : null), [live, snap.version]);
  const preview = useMemo(() => (resolver ? queueFrom(snap, resolver) : []), [snap, resolver]);
  // the first card's sound, before "Bắt đầu"
  const opening = useMemo(() => {
    if (!resolver || !preview.length) return [];
    return queueLines(preview, 0, resolver, (id) => snap.entries.find((e) => e.id === id)?.state, null, 1);
  }, [resolver, preview, snap]);
  useWarmAhead(opening);
  // English mode: the town's / Westbay's dictionaries for their lines' cards, loaded while the start screen shows; a
  // session waits for them rather than show a meaning in Vietnamese first (docs/i18n.md §4)
  const needs = useMemo(() => dictionariesFor(run ? run.state.queue : preview), [run, preview]);
  const dictsReady = useDictionaries(needs);
  // a session started before they arrived resolved its cards' labels (a forged line's real speaker) without them
  const waited = useRef(false);
  useEffect(() => {
    if (!dictsReady) waited.current = true;
    else if (waited.current) {
      waited.current = false;
      setRun((r) => (r && !r.state.ended ? { ...r, resolver: readResolver() } : r));
    }
  }, [dictsReady]);

  const start = () => {
    const now = Date.now();
    const s = getReviewSnapshot(now);
    const r = readResolver();
    const queue = queueFrom(s, r);
    setUndo(null);
    setReturning(true);
    setRun({
      state: startSession(queue),
      entries: new Map(s.entries.map((e) => [e.id, e])),
      resolver: r,
      seed: now >>> 0,
      latest: {},
      notes: {},
      nonce: 0,
      early: false,
    });
    window.scrollTo({ top: 0 });
  };

  if (run && !run.state.ended) {
    return <ReviewSession run={run} now={snap.now} loading={!dictsReady} setRun={setRun} undo={undo} setUndo={setUndo} />;
  }
  if (run) {
    // the last item of the session was switched off: its undo has no next item to stand over
    const onUndo = undo
      ? () => {
          suspendCard(undo, false);
          setUndo(null);
        }
      : null;
    return <Done run={run} snap={snap} more={preview.length} onMore={start} onUndo={onUndo} />;
  }

  const seeded = store.notice && store.notice.at > store.noticeSeenAt ? store.notice : null;
  return (
    <div className="stack-lg page-focus">
      <PageHeader title="Ôn tập" subtitle="Những gì bạn đã học quay lại đúng lúc để nhớ lâu." />
      {preview.length > 0 ? <Start snap={snap} queue={preview} onStart={start} returning={returning} /> : <Nothing snap={snap} />}
      {/* Under the job, never above it: it explains where the items came from. */}
      {seeded && (
        <p className="meta rev-notice" role="status">
          {seedNoticeText(seeded.count, seeded.words ?? 0)}{' '}
          <button type="button" className="rev-note-link" onClick={() => dismissSeedNotice()}>
            Đã hiểu
          </button>
        </p>
      )}
      <GameRow snap={snap} />
      {preview.length > 0 && (
        <details className="how">
          <summary>
            <Icon icon={CircleHelp} size={18} />
            Ôn tập hoạt động thế nào?
          </summary>
          <p>Nhớ đúng thì mục quay lại thưa dần: 1 ngày, 3 ngày, 1 tuần…; quên thì quay lại sớm.</p>
          <p>Câu nghe hụt ở thị trấn và Westbay, và câu viết sai trong Nhắn tin, nằm ở mục Câu trong game. Chúng không tính vào số mục ôn hôm nay.</p>
        </details>
      )}
    </div>
  );
}

/** The section "Câu trong game": its own count (never in today's), opened on ?view=game. */
function GameRow({ snap }: { snap: ReviewSnapshot }) {
  const count = countGameLines(snap.game, snap.now);
  if (count.total === 0) return null;
  return (
    <div className="list-rows rev-game">
      <a className="list-row" href={hrefFor('review', { view: 'game' })}>
        <span className="list-row-body">
          <span className="list-row-title">Câu trong game</span>
          <span className="rev-row-meta">
            {count.due > 0 ? tl`${count.due} câu đến hạn, không tính vào số mục ôn hôm nay.` : tl`${count.total} câu đã lưu, không tính vào số mục ôn hôm nay.`}
          </span>
        </span>
        <span className="list-row-end">
          <Icon icon={ChevronRight} size={20} />
        </span>
      </a>
    </div>
  );
}

/** "Đã xếp lịch ôn…": catch-up cards (SEED_PER_DAY a day) and word cards (WORD_NEW_PER_DAY new words a day) apart. */
function seedNoticeText(count: number, words: number): string {
  const others = Math.max(0, count - words);
  const wordPart = tl`${words} từ trong các bài bạn đã học, mỗi ngày tối đa ${WORD_NEW_PER_DAY} từ mới`;
  if (words > 0 && others > 0) {
    return tl`Đã xếp lịch ôn cho ${others} mục bạn từng học (mỗi ngày tối đa ${SEED_PER_DAY}) và ${wordPart}.`;
  }
  if (words > 0) return tl`Đã xếp lịch ôn cho ${wordPart}.`;
  return tl`Đã xếp lịch ôn cho ${count} mục bạn từng học, mỗi ngày tối đa ${SEED_PER_DAY}.`;
}

// ───────────────────────── before a session ─────────────────────────

function Start({ snap, queue, onStart, returning }: { snap: ReviewSnapshot; queue: CardId[]; onStart: () => void; returning: boolean }) {
  const { summary } = snap;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (returning) go.current?.focus({ preventScroll: true });
  }, [returning]);
  const postponed = summary.heldBack + summary.deferred;
  // One number everywhere: the nav badge, Home and Stats read summary.dueToday; its items are today's admission.
  const today = summary.dueToday > 0;
  const kinds = useMemo(() => {
    if (!today) return kindsLine(queue.map(kindOf));
    const adm = admitToday(snap.entries, snap.store, reviewBudgetSec(), snap.now);
    return kindsLine([...adm.touched, ...adm.admitted].map((e) => e.kind));
  }, [today, queue, snap]);
  // When today is split into ~5-minute sessions, the page names this session's size and minutes (the number the
  // session counts down from); the title keeps today's count only, so no two minute figures compete. The same rule
  // (./sessionPlan sessionSize) gives the farm of "Thị trấn" its numbers.
  const { split, minutes } = sessionSize(snap, queue);
  return (
    <Job
      title={today ? tl`${summary.dueToday} mục hôm nay` : tl`${queue.length} mục sắp đến hạn`}
      lines={[
        split ? kinds : tl`${kinds}, khoảng ${minutes} phút`,
        split && tl`Phiên này: ${queue.length} mục, khoảng ${minutes} phút`,
        postponed > 0 &&
          (summary.backlogClears || summary.heldBack === 0
            ? tl`Còn ${postponed} mục đến hạn sẽ được chia sang các ngày tới cho nhẹ.`
            : 'Bạn đang có nhiều mục tồn. Hôm nay ưu tiên ôn, tạm học ít bài mới.'),
      ]}
      action={
        <button ref={go} type="button" className="btn btn-primary btn-lg" onClick={onStart}>
          Bắt đầu
        </button>
      }
    />
  );
}

/** Where the done screens send the learner: back to the town's farm when Ôn tập was opened from it (?from=town). */
function backLink(): { href: string; label: string; farm: boolean } {
  const from = typeof window === 'undefined' ? undefined : parseHash(window.location.hash).params.from;
  return from === 'town'
    ? { href: hrefFor('town', { activity: 'farm' }), label: 'Về nông trại', farm: true }
    : { href: hrefFor('home'), label: 'Về Hôm nay', farm: false };
}

/** Nothing to review: never learned anything, done for today, over today's time, or simply nothing due. */
function Nothing({ snap }: { snap: ReviewSnapshot }) {
  const { summary, now } = snap;
  const back = backLink();
  const step = useMemo(() => (back.farm ? null : nextToday(summary, now)), [back.farm, summary, now]);
  const next = summary.nextAt !== null ? formatDueVi(summary.nextAt, now) : null;
  // Due items moved to later days (new words waiting for their turn are not due items: never counted here).
  const postponed = summary.heldBack + summary.deferred;
  // New words "Ôn thêm 5 phút" would let in today (only the time budget holds them, not the daily allowance).
  const wordsNow = Math.min(summary.wordsWaiting, summary.newWordsLeft);

  if (summary.tracked === 0) {
    return (
      <Job
        title="Chưa có gì để ôn"
        lines={['Những gì bạn luyện sẽ quay lại đây đúng lúc để ôn.']}
        action={
          <a className="btn btn-primary btn-lg" href={hrefFor('lessons')}>
            Học bài đầu tiên
          </a>
        }
      />
    );
  }

  const go = step ?? back;
  const action = (
    <a className="btn btn-primary btn-lg" href={go.href}>
      {go.label}
    </a>
  );
  if (summary.capLeftSec === 0 && (postponed > 0 || wordsNow > 0)) {
    return (
      <Job
        title="Hôm nay bạn ôn đủ rồi"
        lines={[
          postponed === 0
            ? tl`Còn ${wordsNow} từ mới có thể bắt đầu hôm nay nếu bạn ôn thêm, không thì để ngày mai.`
            : summary.backlogClears || summary.heldBack === 0
              ? tl`Còn ${postponed} mục sẽ được chia sang các ngày tới, để mỗi ngày không quá nặng.`
              : 'Bạn đang có nhiều mục tồn. Ôn thêm một chút hôm nay sẽ đỡ hơn cho các ngày tới.',
        ]}
        action={action}
        // the snapshot updates → the start screen appears with the newly admitted items
        extra={
          <button type="button" className="link-btn" onClick={() => unlockExtra()}>
            <Icon icon={Plus} size={18} />
            Ôn thêm 5 phút
          </button>
        }
      />
    );
  }
  if (summary.reviewedToday > 0) {
    return <Job title="Xong phần ôn hôm nay" lines={[tl`Bạn đã ôn ${summary.reviewedToday} mục.` + (next ? tl` Mục tiếp theo đến hạn ${next}.` : '')]} action={action} />;
  }
  return (
    <Job
      title="Không có gì cần ôn"
      lines={[(next ? tl`Mục tiếp theo đến hạn ${next}. ` : '') + tr('Trong lúc chờ, học thêm điều mới nhé.')]}
      action={
        step ? (
          action
        ) : (
          <a className="btn btn-primary btn-lg" href={hrefFor('dictation')}>
            Chép câu mới
          </a>
        )
      }
    />
  );
}

// ───────────────────────── the end of a session ─────────────────────────

function Done({ run, snap, more, onMore, onUndo }: { run: Run; snap: ReviewSnapshot; more: number; onMore: () => void; onUndo: (() => void) | null }) {
  const sum = summarizeSession(run.state);
  const { summary, now } = snap;
  const back = backLink();
  const step = useMemo(() => (more > 0 || back.farm ? null : nextToday(summary, now)), [more, back.farm, summary, now]);
  const tomorrow = forecast(snap.entries, now, 2, snap.store)[1];
  const kinds = KIND_ORDER.filter((k) => sum.byKind[k]);

  const missed: Missed[] = [];
  for (const [id, at] of missedAgain(run.state, snap, run.latest)) {
    const item = run.resolver.resolve(id);
    if (item) missed.push({ id, ...itemText(item), when: at !== null ? formatDueVi(at, now) : '' });
  }

  // When to come back: only once nothing more is served today (otherwise "Ôn tiếp" is the answer).
  // Tomorrow's line already says "tomorrow": the next time is named only when it is another day.
  const tomorrowSays = tomorrow !== undefined && tomorrow.count > 0 && summary.nextAt !== null && localDayDiff(now, summary.nextAt) === 1;
  const comeBack = [
    summary.nextAt !== null && !tomorrowSays ? tl`Lần ôn tiếp theo: ${formatDueVi(summary.nextAt, now)}` : '',
    tomorrow && tomorrow.count > 0 ? tl`Ngày mai: ${tomorrow.count} mục · khoảng ${Math.max(1, Math.ceil(tomorrow.seconds / 60))} phút` : '',
  ].filter(Boolean);

  // "Ôn tiếp" names today's remaining count (the nav badge's number) when there is one.
  const main: EndStep = more > 0 ? { label: tl`Ôn tiếp ${summary.dueToday > 0 ? summary.dueToday : more} mục`, onClick: onMore } : (step ?? { href: back.href, label: back.label });

  return (
    <SessionScreen title="Ôn tập" exitHref={back.href} exitLabel={back.label} fill={run.early ? originalDone(run.state) / Math.max(1, run.state.original) : 1}>
      <EndScreen
        title={run.early || sum.total === 0 ? 'Đã dừng phiên ôn' : 'Xong phiên ôn!'}
        fig={sum.remembered > 0 ? { value: `${sum.remembered}/${sum.total}`, label: 'mục bạn nhớ' } : null}
        note={onUndo && <SuspendedNote onUndo={onUndo} />}
        lines={[
          sum.total === 0 ? 'Bạn chưa ôn mục nào.' : sum.remembered === 0 ? tl`Bạn đã ôn ${sum.total} mục. Chúng sẽ quay lại sớm để bạn nhớ chắc hơn.` : null,
          kinds.length > 1 ? kinds.map((k) => kindScore(k, sum.byKind[k]!.remembered, sum.byKind[k]!.total)).join(' · ') : null,
          more === 0 && comeBack.join(' · '),
        ]}
        missed={missed}
        main={main}
        other={more > 0 || step ? { href: back.href, label: back.label } : undefined}
      />
    </SessionScreen>
  );
}
