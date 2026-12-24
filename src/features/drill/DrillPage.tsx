// Cụm từ: a start page (today's cards, or one sound change), the list of every phrase (?view=list), and the round, which
// is a session (components/session). `?focus=<sound change>` opens the round of that group at once.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import SessionScreen from '../../components/session/SessionScreen';
import { useWarmAhead, WARM_AHEAD } from '../../components/session/useWarmAhead';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { hrefFor, navigate, useRoute } from '../../core/nav';
import { useReview } from '../../core/review';
import { useSettings } from '../../core/settings';
import { buildQueue, grade as gradeCard, newCard, nextDue, type Grade } from '../../core/srs';
import { recordAttempt } from '../../core/stats';
import { KEYS } from '../../core/storage';
import { recordKeyReset } from '../../core/syncMarkers';
import type { Chunk } from '../../core/types';
import { CHUNKS } from '../../data/chunks';
import { cardLines } from './cardAudio';
import { buildChoices, cardKind, choiceSeed } from './choice';
import { sanitizeChunks } from './chunkData';
import ChunkList from './ChunkList';
import DrillCard from './DrillCard';
import {
  applyGrade,
  emptyDrillStore,
  gradeBase,
  isDrillStorageKey,
  loadDrillStore,
  rollDaily,
  saveDrillStore,
  withNewPerDay,
  type DrillStore,
  type NewPerDay,
} from './drillStore';
import {
  advanceFocus,
  gradeOutcome,
  isExtraPractice,
  parseFocus,
  phenomenonCounts,
  startFocusSession,
  type FocusSession,
  type FocusKey,
} from './focus';
import { focusInfo } from './focusInfo';
import { DRILL_SHARED, DRILL_SHORTCUTS } from './labels';
import { FocusDone, TodayDone } from './RoundEnd';
import StartPage from './StartPage';
import { computeDrillSummary, EXTRA_NEW, extraAfterLearnMore, newCardQuota } from './summary';
import './drill.css';
import { tl } from '../../i18n';

/** Cards in a learning step (again/hard) come back within the same session. */
const LEARN_AHEAD_MS = 20 * 60_000;
const TICK_MS = 30_000;

const ALL_CHUNKS: Chunk[] = sanitizeChunks(CHUNKS);
const CHUNK_MAP: ReadonlyMap<string, Chunk> = new Map(ALL_CHUNKS.map((c) => [c.id, c]));

/** `heldBack`: Ôn tập has a backlog, so only the explicit "Học thêm" new cards are served (review-system D9). */
function queueFor(chunks: readonly Chunk[], store: DrillStore, now: number, heldBack: boolean): Chunk[] {
  return buildQueue(chunks, store.cards, now, {
    newPerDay: newCardQuota(store, heldBack),
    newIntroducedToday: store.daily.newIntroduced,
    learnAheadMs: LEARN_AHEAD_MS,
  });
}

/** A browser plays nothing before the first click or key on the page (a link opened straight into a round). */
const mayPlay = () => typeof navigator === 'undefined' || (navigator.userActivation?.hasBeenActive ?? false);

/** Route wrapper: a new `focus` param starts a fresh session (the inner component remounts). */
export default function DrillPage() {
  const route = useRoute();
  const focus = parseFocus(route.params.focus);
  return <Drill key={focus ?? 'all'} focus={focus} list={route.params.view === 'list'} />;
}

function Drill({ focus, list }: { focus: FocusKey | null; list: boolean }) {
  const chunks = ALL_CHUNKS;
  const chunkMap = CHUNK_MAP;
  const settings = useSettings();
  const review = useReview();
  const heldBack = review.summary.heldBack;

  /** Today's cards are being practised ("Bắt đầu"); a focus round needs no start. */
  const [running, setRunning] = useState(false);
  /** Back on the start page from a round: its button takes the focus. */
  const [returning, setReturning] = useState(false);
  /** The page was opened by a click in the app, so the first card may speak by itself. */
  const [clicked] = useState(mayPlay);
  const [store, setStore] = useState<DrillStore>(() => loadDrillStore());
  const [now, setNow] = useState(() => Date.now());
  /** Card locked on screen (normal mode) so a background tick never swaps it mid-answer. */
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [gradedCount, setGradedCount] = useState(0);
  const [session, setSession] = useState<FocusSession | null>(() => (focus ? startFocusSession(chunks, store.cards, focus, now) : null));
  /**
   * When the current focus card was put on screen. "Extra practice" is decided at that moment,
   * so a background tick never flips a card between practice and a real review mid-answer.
   */
  const [shownAt, setShownAt] = useState(now);
  /** Id of the card currently on screen, read by the timer to lock it. */
  const shownRef = useRef<string | null>(null);

  // Keep "now" fresh (cards in learning steps become due, day rollover).
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      const shown = shownRef.current;
      setCurrentId((cur) => cur ?? shown);
      setNow(t);
      setStore((s) => rollDaily(s, t));
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  /** False after a failed write: storage is then behind memory and must not be read back over it. */
  const lastSaveOkRef = useRef(true);
  /**
   * Store object known to match storage (just loaded or just saved). It is not written back:
   * echoing a store read from another tab's write would re-fire `storage` events there and could
   * clobber a newer write that tab made in the meantime (e.g. clear + import).
   */
  const persistedRef = useRef<DrillStore>(store);

  useEffect(() => {
    if (store === persistedRef.current) return;
    const ok = saveDrillStore(store);
    lastSaveOkRef.current = ok;
    if (ok) persistedRef.current = store;
  }, [store]);

  // Another tab graded, reset or cleared storage: pick up its store instead of overwriting it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!isDrillStorageKey(e.key)) return;
      const fresh = loadDrillStore();
      // Memory now equals storage again.
      persistedRef.current = fresh;
      lastSaveOkRef.current = true;
      setStore(fresh);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const queue = useMemo(() => queueFor(chunks, store, now, heldBack > 0), [chunks, store, now, heldBack]);
  const inRound = !list && (focus ? !!session && session.total > 0 : running);

  const current: Chunk | null = !inRound
    ? null
    : focus
      ? ((session?.queue[0] ? chunkMap.get(session.queue[0]) : undefined) ?? null)
      : ((currentId ? chunkMap.get(currentId) : queue[0]) ?? null);

  useEffect(() => {
    shownRef.current = current?.id ?? null;
  });

  const currentState = current ? store.cards[current.id] : undefined;
  const currentExtra = !!focus && isExtraPractice(currentState, shownAt);
  const kind = current ? cardKind(current, currentState) : 'type';
  const options = useMemo(
    () => (current && kind === 'choose' ? buildChoices(current, chunks, choiceSeed(current, currentState)) : null),
    [current, kind, currentState, chunks],
  );

  // the cards after this one; on the start page, the one "Bắt đầu" opens
  const upcoming = useMemo(() => {
    if (list || (focus && !inRound)) return [];
    const after = focus ? (session?.queue.slice(1) ?? []).flatMap((id) => chunkMap.get(id) ?? []) : queue.filter((c) => c.id !== current?.id);
    return after.slice(0, inRound ? WARM_AHEAD : 1).flatMap((c) => cardLines(c, store.cards[c.id]));
  }, [list, focus, inRound, session, queue, current, chunkMap, store.cards]);
  useWarmAhead(upcoming);

  // Same function as Home / Stats (drillSummary), so the numbers always agree.
  const today = useMemo(() => computeDrillSummary(chunks, store, now, heldBack > 0), [chunks, store, now, heldBack]);
  const unseen = useMemo(() => chunks.filter((c) => !store.cards[c.id]).length, [chunks, store.cards]);
  const counts = useMemo(() => phenomenonCounts(chunks, store.cards, now), [chunks, store.cards, now]);
  const next = nextDue(chunks, store.cards, now);

  const onGrade = useCallback(
    (g: Grade) => {
      if (!current) return;
      const t = Date.now();
      // Grade on top of a fresh read so a grade made in another tab is not lost.
      const base = gradeBase(store, lastSaveOkRef.current, () => loadDrillStore(t), t);
      let after = base;
      const prevCard = base.cards[current.id];
      // Extra practice (focus mode, card not due) never touches the schedule.
      if (!currentExtra) {
        const updated = gradeCard(prevCard ?? newCard(current.id, t), g, t);
        after = applyGrade(base, current.id, updated, !prevCard, t);
        // Persist the schedule first: a stats failure must never lose the grade.
        setStore(after);
      }
      // 'hard' is a pass in SRS: only 'again' counts the phenomena as missed.
      const { correct, missed } = gradeOutcome(g, current.phenomena);
      try {
        // a card met before is a review, and "đúng" here is the learner's own grade (audit finding 5)
        recordAttempt({ module: 'drill', itemId: current.id, correct, seen: current.phenomena, missed }, { inReview: !!prevCard || currentExtra });
      } catch {
        // stats are best-effort
      }
      setNow(t);
      setShownAt(t);
      if (focus) {
        setSession((s) => (s ? advanceFocus(s, current.id, g) : s));
      } else {
        const q = queueFor(chunks, after, t, heldBack > 0);
        const following = q.find((c) => c.id !== current.id) ?? q[0] ?? null;
        setCurrentId(following ? following.id : null);
      }
      setGradedCount((n) => n + 1);
    },
    [current, currentExtra, store, chunks, focus, heldBack],
  );

  const setNewPerDay = (n: NewPerDay) => {
    const t = Date.now();
    setStore((s) => withNewPerDay(s, n, t));
  };

  const start = () => {
    const t = Date.now();
    setNow(t);
    setShownAt(t);
    setCurrentId(null);
    setGradedCount(0);
    setRunning(true);
    window.scrollTo({ top: 0 });
  };

  const learnMore = () => {
    setStore((s) => {
      const base = rollDaily(s, Date.now());
      // Make sure 5 more actually fit, even if the daily limit was lowered (or held back) after studying.
      return { ...base, daily: { ...base.daily, extraNew: extraAfterLearnMore(base, heldBack > 0) } };
    });
    start();
  };

  const leave = () => {
    if (focus) {
      navigate('drill');
      return;
    }
    setNow(Date.now());
    setCurrentId(null);
    setRunning(false);
    setReturning(true);
    window.scrollTo({ top: 0 });
  };

  const resetProgress = () => {
    const t = Date.now();
    // the reset must reach the other machines (account sync would otherwise merge their older cards back)
    recordKeyReset([KEYS.drill], t);
    setStore({ ...emptyDrillStore(t), newPerDay: store.newPerDay, newPerDayAt: store.newPerDayAt });
    setCurrentId(null);
    setGradedCount(0);
    setNow(t);
    setShownAt(t);
  };

  const restartFocus = () => {
    if (!focus) return;
    const t = Date.now();
    setNow(t);
    setShownAt(t);
    setSession(startFocusSession(chunks, store.cards, focus, t));
    setGradedCount((n) => n + 1);
    window.scrollTo({ top: 0 });
  };

  if (inRound) {
    const left = focus ? (session?.queue.length ?? 0) : current ? 1 + queue.filter((c) => c.id !== current.id).length : 0;
    const planned = focus ? (session?.done ?? 0) + left : gradedCount + left;
    const done = planned - left;
    return (
      <SessionScreen
        title={focus ? tl`Cụm từ: ${focusInfo(focus).label}` : 'Cụm từ'}
        onExit={leave}
        steps={focus ? { total: planned, done, open: !!current } : undefined}
        fill={focus ? undefined : done / Math.max(1, planned)}
        count={current ? (focus ? `${done + 1}/${planned}` : tl`Còn ${left} thẻ`) : undefined}
        help={
          current && <ShortcutsHelp look="text" shared={DRILL_SHARED} items={DRILL_SHORTCUTS} note="R, C và số chỉ dùng được khi con trỏ không nằm trong ô gõ." />
        }
      >
        {current ? (
          <DrillCard
            key={`${current.id}-${gradedCount}`}
            chunk={current}
            state={currentState}
            kind={kind === 'choose' && options ? 'choose' : 'type'}
            options={options}
            extra={currentExtra}
            showIpa={settings.showIpa}
            autoPlay={clicked || running || gradedCount > 0}
            onGrade={onGrade}
            // what this sound change is, once, on the first card of its round
            note={focus && done === 0 ? focusInfo(focus).summary : undefined}
          />
        ) : focus && session ? (
          <FocusDone session={session} chunkMap={chunkMap} onRestart={restartFocus} onLeave={leave} />
        ) : (
          <TodayDone studied={store.daily.studiedIds.length} next={next} now={now} more={Math.min(EXTRA_NEW, unseen)} total={chunks.length} onMore={learnMore} />
        )}
      </SessionScreen>
    );
  }

  if (list) {
    return (
      <div className="drill stack-lg page-focus">
        <PageHeader back={{ href: hrefFor('drill'), label: 'Cụm từ' }} title="Danh sách cụm từ" />
        <ChunkList chunks={chunks} cards={store.cards} now={now} onReset={resetProgress} onPractice={(p) => navigate('drill', { focus: p })} />
      </div>
    );
  }

  return (
    <StartPage
      today={today}
      counts={counts}
      missing={focus ? focusInfo(focus).label : null}
      studied={store.daily.studiedIds.length}
      unseen={unseen}
      total={chunks.length}
      next={next}
      now={now}
      heldBack={heldBack}
      newPerDay={store.newPerDay}
      onNewPerDay={setNewPerDay}
      onStart={start}
      onMore={learnMore}
      returning={returning}
    />
  );
}
