import { useEffect, useId, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import Popover from '../../components/Popover';
import SessionScreen, { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useWarmAhead, WARM_AHEAD } from '../../components/session/useWarmAhead';
import Segmented, { type SegmentedOption } from '../../components/Segmented';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import type { ShortcutAction } from '../../core/shortcuts';
import {
  dedupeKey,
  isCustomId,
  sanitizeCustom,
  toSentence,
  type CustomSentence,
} from '../../core/dictation/custom';
import { roundChecks, roundProgress, SESSION_GOAL, summarizeChecks, type SessionCheck } from '../../core/dictation/goal';
import {
  countDue,
  dueQueue,
  filterByFocus,
  isSentenceDue,
  parseFocus,
  type DictMode,
  type DictStates,
} from '../../core/dictation/modes';
import {
  filterSentences,
  orderSentences,
  removeProgress,
  topicsOf,
  type LevelFilter,
  type ProgressMap,
} from '../../core/dictation/progress';
import { loadProgress, loadProgressOr } from '../../core/dictation/progressStore';
import { hrefFor, navigate, useRoute } from '../../core/nav';
import { dropAnswer, keepAnswer, keptAnswer } from '../../core/practice/keptAnswer';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { formatDueVi, makeCardId, nextAvailable, resetCard, statesOfKind, useReview } from '../../core/review';
import {
  carriedListens,
  forgetSentence,
  knownAtStart,
  NO_LISTENS,
  noteChecked,
  noteListen,
  noteShown,
  rightOnFirstListen,
  totalListens,
  type ListenTally,
} from '../../core/dictation/listens';
import { recordTypedCheck } from '../../core/practice/outcome';
import { KEYS, loadJSON, saveJSON } from '../../core/storage';
import { recordTombstone } from '../../core/syncMarkers';
import { lineProgress } from '../../core/town/progress';
import { loadTownProgress } from '../../core/town/progressRead';
import { prefetchSpeech } from '../../core/tts';
import { PHENOMENA, type Phenomenon, type Sentence } from '../../core/types';
import { SENTENCES } from '../../data/sentences';
import { LESSONS } from '../../data/lessons';
import { trackedWordsIn } from '../../core/dictation/heardWords';
import { metElsewhere, metElsewhereKeys, type LessonLike } from '../../core/dictation/metElsewhere';
import { loadLessonProgress } from '../../core/lessons';
import { HISTORY_KEY, sanitizeHistory } from '../decoder/pageModel';
import ClozeExercise, { type CheckedCloze } from './ClozeExercise';
import { MINE_TOPIC } from './constants';
import CustomManager from './CustomManager';
import { annotationCount, detectedPhenomena, dictationAudio, hasCloze } from './decodeCache';
import Exercise, { type CheckedExercise, type CheckedInfo } from './Exercise';
import { lazySentence } from './lazySentence';
import {
  linkedId,
  paramsOf,
  resolveView,
  routeSignature,
  storageEventTouches,
  usesTopic as modeUsesTopic,
  viewForSentence,
  viewKey,
  withFirst,
  type DictView,
  type LinkedSentence,
} from './pageModel';
import { sentenceLine } from './sentenceAudio';
import { recordSessionCheck, session, startSessionRound, type DictFilters } from './session';
import SessionSummaryCard from './SessionSummary';
import './dictation.css';
import { tl, tr } from '../../i18n';

const MODE_INFO: Record<DictMode, { label: string; hint: string }> = {
  normal: { label: 'Cả câu', hint: 'Nghe câu nói tự nhiên, gõ lại từng chữ rồi xem vì sao mình nghe sai.' },
  cloze: { label: 'Điền từ', hint: 'Câu hiện sẵn, chỉ ẩn những chỗ bị nối, nuốt hay biến âm.' },
  review: {
    label: 'Đến hạn',
    hint: 'Câu đã học tới lúc cần nghe lại, câu quên lâu nhất lên trước. Không tính giới hạn ôn mỗi ngày.',
  },
  custom: { label: 'Câu của tôi', hint: 'Luyện nghe với chính những câu bạn tự thêm vào.' },
};

const LEVEL_OPTS: readonly SegmentedOption<LevelFilter>[] = [
  { value: 0, label: 'Mọi mức' },
  { value: 1, label: 'Dễ' },
  { value: 2, label: 'Vừa' },
  { value: 3, label: 'Khó' },
];

const SHORTCUTS = [
  { keys: ['Enter'], text: 'Kiểm tra, rồi sang câu tiếp' },
  { keys: ['Ctrl', 'Enter'], text: 'Điền từ: kiểm tra ngay' },
];
/** The shared practice keys an exercise answers (core/shortcuts.ts; set in Cài đặt → Phím tắt). */
const SHARED_KEYS: readonly ShortcutAction[] = ['replay', 'slow', 'chunks', 'careful', 'hint', 'skip'];

interface NavState {
  fkey: string; // filters the queue was built for
  ckey: number; // custom-sentence version the queue was built for (0 when the pool has no custom sentences)
  queue: string[];
  pos: number;
  nonce: number; // bumps to remount the exercise
  autoPlay: boolean;
  focus: boolean;
  newRound: boolean;
  retry?: boolean; // the exercise on screen is a retry of the same sentence (not a new attempt for the stats)
}

function loadCustoms(): CustomSentence[] {
  return sanitizeCustom(loadJSON<unknown>(KEYS.customSentences, []), annotationCount);
}

/** Reflect the filters in the URL (shareable) without a history entry or a scroll jump. */
function syncUrl(v: DictView) {
  try {
    const next = hrefFor('dictation', paramsOf(v));
    if (window.location.hash !== next) window.history.replaceState(window.history.state, '', next);
  } catch {
    // history API unavailable: the filters still work, only the URL is stale
  }
}

// What the session remembers of a sentence when an exercise of it starts (core/dictation/listens ListenMemory).
// Module-level readers: the component only reads through them while rendering, and writes in handlers / effects.
const playsSoFar = (id: string): ListenTally => carriedListens(session.listenMemory, id);
const startsKnown = (id: string, retry: boolean, text: string): boolean =>
  knownAtStart(session.listenMemory, id, { retry, own: isCustomId(id) }) || metInTown(id) || metInDecoderOrLesson(text);

/** Decoded in Giải mã câu or shown in a lesson the learner started: its words were met, so it is no first listen. */
function metInDecoderOrLesson(text: string): boolean {
  try {
    const keys = metElsewhereKeys(
      sanitizeHistory(loadJSON<unknown>(HISTORY_KEY, [])),
      LESSONS as unknown as readonly LessonLike[],
      loadLessonProgress(),
    );
    return metElsewhere(keys, text);
  } catch {
    return false;
  }
}

/** Answered in Thị trấn: its words and meaning were on screen there, so it is no first listen here (docs/town.md). */
function metInTown(id: string): boolean {
  if (isCustomId(id)) return false;
  try {
    return (lineProgress(loadTownProgress(), id)?.tries ?? 0) > 0;
  } catch {
    return false;
  }
}

const detectedOf = (s: Sentence): readonly Phenomenon[] => (isCustomId(s.id) ? s.focus : detectedPhenomena(s.text));

/** The queue of a round. "Ôn đến hạn" serves the due dict cards (most overdue first), the other modes everything. */
function buildQueue(
  mode: DictMode,
  pool: readonly Sentence[],
  progress: ProgressMap,
  due: { states: DictStates; now: number },
  avoidFirst?: string,
  keep?: string,
): string[] {
  const list = mode === 'review' ? dueQueue(pool, due.states, due.now) : orderSentences(pool, progress, session.seed);
  const ids = list.map((s) => s.id);
  if (keep && ids.includes(keep)) return [keep, ...ids.filter((id) => id !== keep)];
  // don't start a new round with the sentence the learner just finished
  if (avoidFirst && ids.length > 1 && ids[0] === avoidFirst) ids.push(ids.shift() as string);
  return ids;
}

/** A checked sentence left for Nói nhại or Giải mã câu: what its screen shows (core/practice/keptAnswer). */
interface LeftSentence {
  whole?: CheckedExercise;
  cloze?: CheckedCloze;
  note: string | null;
}

export default function DictationPage() {
  const route = useRoute();
  const builtins: Sentence[] = useMemo(
    () => (Array.isArray(SENTENCES) ? SENTENCES.filter((s) => s && typeof s.id === 'string' && typeof s.text === 'string') : []),
    [],
  );
  const topics = useMemo(() => topicsOf(builtins), [builtins]);

  const [customs, setCustoms] = useState<CustomSentence[]>(loadCustoms);
  const [customsVersion, setCustomsVersion] = useState(1);
  const customSentences = useMemo(() => customs.map((c) => lazySentence(toSentence(c))), [customs]);
  const all = useMemo(() => [...builtins, ...customSentences], [builtins, customSentences]);
  const byId = useMemo(() => new Map(all.map((s) => [s.id, s])), [all]);

  const [progress, setProgress] = useState<ProgressMap>(loadProgress);

  // spaced review: the dict cards ("Ôn đến hạn" serves the due ones). `review.now` is the snapshot's clock (it
  // moves every minute and on every write); handlers that build a new queue read the clock themselves.
  const review = useReview();
  const dictStates = statesOfKind(review, 'dict');
  const dueAt = (now: number) => ({ states: dictStates, now });

  // Another tab saved progress or custom sentences, restored a backup or wiped the data: pick it up so this tab
  // neither shows nor writes back its stale copy.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (storageEventTouches(e.key, KEYS.dictation)) setProgress(loadProgress());
      if (storageEventTouches(e.key, KEYS.customSentences)) {
        setCustoms(loadCustoms());
        setCustomsVersion((v) => v + 1);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // ------------------------------------------------------------ linked sentence
  // #/dictation?id=<sentence id> (decoder, home…) opens that sentence first. Only ids the page knows count.
  const linkId = linkedId(route.params.id, (id) => byId.has(id));
  const linkFacts = (id: string): LinkedSentence => {
    const s = byId.get(id);
    return {
      custom: isCustomId(id),
      topic: s?.topic ?? '',
      cloze: !!s && hasCloze(s.text),
      review: isSentenceDue(dictStates, id, review.now),
    };
  };

  // ------------------------------------------------------------ session goal
  // snapshot of the mutable session.checks, refreshed after every check
  const [checks, setChecks] = useState<readonly SessionCheck[]>(() => [...session.checks]);
  const [goalStart, setGoalStart] = useState(() => {
    // opened on a linked sentence, or with other filters: the end-of-round summary must not hide what was asked for
    const opened = resolveView(route.params, { filters: session.filters, topic: session.topic }, topics);
    if (session.summaryOpen && (linkId || viewKey(opened) !== session.queueKey)) startSessionRound();
    return session.goalStart;
  });
  const [summaryOpen, setSummaryOpen] = useState(session.summaryOpen);

  function startNewRound() {
    startSessionRound();
    setGoalStart(session.goalStart);
    setSummaryOpen(false);
  }

  // ------------------------------------------------------------ filters
  // The URL (#/dictation?mode=&level=&focus=&word=&topic=) drives the filters. A URL with any of them is a complete
  // request, so a link from another page starts from "all topics" unless it names one. A bare #/dictation keeps
  // what is current: the last session's filters on mount, the filters on screen while the page is open.
  // A linked sentence may switch the mode / topic to one that contains it.
  const viewFor = (current: DictView): DictView => {
    const v = resolveView(route.params, current, topics);
    return linkId ? viewForSentence(v, linkFacts(linkId)) : v;
  };
  const routeView = viewFor({ filters: session.filters, topic: session.topic });
  const routeKey = routeSignature(routeView, linkId);
  const [filters, setFilters] = useState<DictFilters>(routeView.filters);
  const [topic, setTopic] = useState<string>(routeView.topic);
  const [seenRouteKey, setSeenRouteKey] = useState(routeKey);
  // a sentence the next queue must start with ('' = none); set when a link arrives while the page is open
  const [pendingId, setPendingId] = useState('');
  if (routeKey !== seenRouteKey) {
    // the URL changed from outside (a link from another page, or the nav item): follow it. When the URL sync
    // below drops the id, the view is unchanged and nothing is rebuilt, so this settles after one pass.
    setSeenRouteKey(routeKey);
    const next = viewFor({ filters, topic });
    setFilters(next.filters);
    setTopic(next.topic);
    if (linkId) setPendingId(linkId);
    // the queue is about to be built anew: the round starts with it, not behind the summary
    if (summaryOpen && (linkId || viewKey(next) !== viewKey({ filters, topic }))) startNewRound();
  }
  const { mode, level, focus, word } = filters;
  const usesTopic = modeUsesTopic(mode);
  const effTopic = usesTopic ? topic : '';

  useEffect(() => {
    session.filters = filters;
    session.topic = topic;
    // keep the URL shareable (only while this page is the one in the address bar). The route is a dependency so
    // a bare #/dictation that kept the current filters is rewritten to them as well.
    if (/^#\/?dictation(\?|$)/.test(window.location.hash || '#/dictation')) syncUrl({ filters, topic });
  }, [filters, topic, route]);

  const applyView = (next: DictView) => {
    if (summaryOpen) startNewRound();
    setFilters(next.filters);
    setTopic(next.topic);
    setSeenRouteKey(viewKey(next));
    // update the URL before the next render reads it, so the route does not "win" back the old filters
    syncUrl(next);
    // out of the summary with the filters it had: the queue stays, so go past the sentence just answered
    if (summaryOpen && viewKey(next) === fkey) leaveSummarySentence();
  };
  const applyFilters = (next: DictFilters) => applyView({ filters: next, topic });
  const applyTopic = (next: string) => applyView({ filters, topic: next });

  // ------------------------------------------------------------ pool + queue
  const pool = useMemo(() => {
    let base: Sentence[];
    if (mode === 'custom') base = customSentences;
    else if (mode === 'review') base = all;
    else base = effTopic === MINE_TOPIC ? customSentences : filterSentences(builtins, 0, effTopic);
    base = filterByFocus(filterSentences(base, level, ''), focus, detectedOf);
    if (word) base = base.filter((s) => trackedWordsIn(s.text).includes(word));
    if (mode === 'cloze') base = base.filter((s) => hasCloze(s.text));
    return base;
  }, [mode, level, focus, word, effTopic, builtins, customSentences, all]);

  const fkey = viewKey({ filters, topic });
  const usesCustoms = mode === 'custom' || mode === 'review' || effTopic === MINE_TOPIC;
  const ckey = usesCustoms ? customsVersion : 0;

  const [nav, setNav] = useState<NavState>(() => {
    // opened on a linked sentence: start a queue with it instead of resuming the previous session
    if (linkId) {
      const queue = withFirst(buildQueue(mode, pool, progress, dueAt(review.now), undefined, linkId), linkId);
      return { fkey, ckey, queue, pos: 0, nonce: 0, autoPlay: false, focus: false, newRound: false };
    }
    // review mode: sentences reviewed (no longer due) since the queue was built are dropped
    const keep = (id: string) => byId.has(id) && (mode !== 'review' || isSentenceDue(dictStates, id, review.now));
    const kept = session.queue.filter(keep);
    if (session.queueKey === fkey && kept.length > 0) {
      // resume at the same sentence (or the next one still kept), not at the same index
      const before = session.queue.slice(0, Math.max(0, session.pos)).filter(keep).length;
      const pos = Math.min(before, kept.length - 1);
      return { fkey, ckey, queue: kept, pos, nonce: 0, autoPlay: false, focus: false, newRound: false };
    }
    return {
      fkey,
      ckey,
      queue: buildQueue(mode, pool, progress, dueAt(review.now)),
      pos: 0,
      nonce: 0,
      autoPlay: false,
      focus: false,
      newRound: false,
    };
  });

  const currentId = nav.queue[nav.pos] ?? '';
  if (nav.fkey !== fkey || pendingId) {
    // filters changed, or a sentence link arrived: start a fresh queue (with the linked sentence first)
    const first = pendingId && byId.has(pendingId) ? pendingId : '';
    if (pendingId) setPendingId('');
    // answered wrong, it has the lowest score and would come first: never ask the sentence just checked again
    const lastChecked = checks.at(-1)?.id;
    setNav({
      fkey,
      ckey,
      queue: first
        ? withFirst(buildQueue(mode, pool, progress, dueAt(review.now), undefined, first), first)
        : buildQueue(mode, pool, progress, dueAt(review.now), lastChecked),
      pos: 0,
      nonce: nav.nonce + 1,
      autoPlay: false,
      focus: false,
      newRound: false,
      retry: false,
    });
  } else if (nav.ckey !== ckey) {
    // custom sentences were added / edited / deleted: rebuild but keep the sentence in progress — even one the
    // filters leave out (a linked sentence, or a review sentence just fixed), so the exercise on screen stays
    const keep = byId.has(currentId) ? currentId : '';
    const built = buildQueue(mode, pool, progress, dueAt(review.now), undefined, keep || undefined);
    const queue = keep ? withFirst(built, keep) : built;
    const same = queue[0] === currentId;
    setNav({ ...nav, ckey, queue, pos: 0, nonce: same ? nav.nonce : nav.nonce + 1, newRound: false, retry: same && !!nav.retry });
  }

  // "Ôn đến hạn" showed nothing, then cards became due (the first reconcile after an update, another tab, a
  // sync, the clock): start a round with them. Never while a sentence is on screen.
  const poolDue = useMemo(
    () => (mode === 'review' ? countDue(pool, dictStates, review.now) : 0),
    [mode, pool, dictStates, review.now],
  );
  const settled = nav.fkey === fkey && nav.ckey === ckey && !pendingId;
  if (mode === 'review' && settled && !byId.has(nav.queue[nav.pos] ?? '') && poolDue > 0) {
    setNav({
      ...nav,
      queue: buildQueue(mode, pool, progress, dueAt(review.now)),
      pos: 0,
      nonce: nav.nonce + 1,
      autoPlay: false,
      focus: false,
      newRound: false,
      retry: false,
    });
  }

  useEffect(() => {
    session.queueKey = nav.fkey;
    session.queue = nav.queue;
    session.pos = nav.pos;
  }, [nav]);

  const current = byId.get(currentId) ?? null;
  const exerciseKey = current ? `${current.id}:${nav.nonce}` : ''; // the exercise's React key

  // Back from Nói nhại or Giải mã câu: the checked sentence as it was left. It is asked again only on "Làm lại".
  const [returned] = useState(() => (current && !summaryOpen ? keptAnswer<LeftSentence>(`dict:${mode}:${current.id}`) : null));
  const [returnedKey] = useState(exerciseKey);
  const kept = returnedKey === exerciseKey ? returned : null;
  useEffect(dropAnswer, []);
  const leave = (part: Pick<LeftSentence, 'whole' | 'cloze'>) => {
    if (current) keepAnswer(`dict:${mode}:${current.id}`, { ...part, note: reviewNote?.key === exerciseKey ? reviewNote.text : null } satisfies LeftSentence);
  };

  // Did the learner already know the words when THIS exercise started? A retry, a sentence they wrote themselves,
  // or one whose answer / "Điền từ" text / hint was on screen earlier in the session. Such a sentence is never
  // praised or archived as a first listen. Decided once per exercise: its own check marks the sentence as shown,
  // and that must not change the verdict already on screen.
  // Keyed by the MOUNT, not only the exercise key: the summary card unmounts the exercise, and when it closes
  // without advancing, the same sentence comes back already checked (so known again).
  const startKey = summaryOpen ? '' : exerciseKey;
  const [started, setStarted] = useState({ key: '', known: false });
  if (started.key !== startKey) {
    setStarted({ key: startKey, known: !!current && startsKnown(current.id, !!nav.retry, current.text) });
  }
  const known = started.known;
  // plays of this sentence that no check followed yet: the exercise starts its count from them (read at its mount)
  const heardBefore = current ? playsSoFar(current.id) : NO_LISTENS;

  // AI voice (no-op with the browser voice and for built-in sentences, which ship their clips): once the learner
  // PLAYS this sentence, make the next one in the background, so its auto-play is instant. Nothing is made for a
  // sentence that is only shown or skipped without playing: AI calls happen only after a click.
  const currentText = current ? dictationAudio(current).connected : '';
  const nextSentence = byId.get(nav.queue[nav.pos + 1] ?? '') ?? null;
  const nextText = nextSentence ? dictationAudio(nextSentence).connected : '';
  useEffect(() => {
    if (currentText && nextText) prefetchSpeech([nextText], { mode: 'connected', after: currentText });
  }, [currentText, nextText]);
  // The shipped clips of the sentences to come; this one's too while it waits for a tap ("Nghe") to be heard
  const upcoming = useMemo(
    () => nav.queue.slice(nav.autoPlay ? nav.pos + 1 : nav.pos, nav.pos + 1 + WARM_AHEAD).flatMap((id) => byId.get(id) ?? []).map((s) => sentenceLine(s)),
    [nav.queue, nav.pos, nav.autoPlay, byId],
  );
  useWarmAhead(upcoming);

  // "Điền từ" puts the sentence on screen: later in this session it is no first listen in "Cả câu" (listens.ts)
  const clozeShownId = mode === 'cloze' && !summaryOpen && current ? current.id : '';
  useEffect(() => {
    if (clozeShownId) noteShown(session.listenMemory, clozeShownId);
  }, [clozeShownId]);

  // ------------------------------------------------------------ session goal
  // the goal counts distinct sentences: retrying the same sentence does not fill it
  // (few sentences have the word a round is for: done when all of them are)
  const goalSize = word ? Math.max(1, Math.min(SESSION_GOAL, pool.length)) : SESSION_GOAL;
  const goal = roundProgress(checks, goalStart, goalSize);
  // the exercise on screen whose answer was checked (its tick is full; before, half)
  const [checkedKey, setCheckedKey] = useState(returned ? exerciseKey : '');
  const summary = summaryOpen ? summarizeChecks(roundChecks(checks, goalStart, goalSize)) : null;

  const dueTotal = useMemo(() => countDue(all, dictStates, review.now), [all, dictStates, review.now]);

  // ------------------------------------------------------------ actions
  const advance = () => {
    const autoPlay = session.gestured;
    let nextPos = nav.pos + 1;
    const now = Date.now();
    if (mode === 'review') {
      // skip sentences no longer due (reviewed here, in Ôn tập or in another tab since the round started)
      while (nextPos < nav.queue.length && !isSentenceDue(dictStates, nav.queue[nextPos], now)) nextPos++;
    }
    if (nextPos < nav.queue.length) {
      setNav({ ...nav, pos: nextPos, nonce: nav.nonce + 1, autoPlay, focus: true, newRound: false, retry: false });
      return;
    }
    const queue = buildQueue(mode, pool, progress, dueAt(now), current?.id);
    setNav({ ...nav, queue, pos: 0, nonce: nav.nonce + 1, autoPlay, focus: true, newRound: queue.length > 0, retry: false });
  };

  // The summary closes over the same queue. The sentence it was opened from is done; when another one is current
  // (that one was no longer due when the page was opened again, or was deleted), it was not asked yet: show it.
  const leaveSummarySentence = () => {
    if (session.summaryId === currentId) advance();
  };

  const goNext = () => {
    if (goal.reached && !summaryOpen) {
      session.summaryOpen = true;
      session.summaryId = currentId;
      setSummaryOpen(true);
      return;
    }
    advance();
  };

  // The same sentence again after its answer was shown. Progress (best score, hints) and the round goal handle
  // repeats themselves; the shared stats must not count it as a new attempt.
  const retry = () =>
    setNav({ ...nav, nonce: nav.nonce + 1, autoPlay: session.gestured, focus: true, newRound: false, retry: true });

  // the spaced-review line under the exercise it belongs to (`key` = the exercise's React key)
  const [reviewNote, setReviewNote] = useState<{ key: string; text: string } | null>(returned?.note ? { key: exerciseKey, text: returned.note } : null);

  const onChecked = (info: CheckedInfo) => {
    if (!current) return;
    setCheckedKey(exerciseKey);
    // the answer is on screen now: the plays so far are spent and the sentence is known for the rest of the session
    noteChecked(session.listenMemory, current.id);
    const out = recordTypedCheck({ at: 'dictation', id: current.id, mode, retry: !!nav.retry, known, memory: progress, word }, info);
    if (out.progress) setProgress(out.progress);
    if (out.review) setReviewNote(out.review.note ? { key: exerciseKey, text: out.review.note } : null);
    recordSessionCheck({
      id: current.id,
      text: current.text,
      score: info.score,
      seen: info.seen,
      missed: info.missed,
      spots: info.spots,
      // the round's "Nghe 1 lần là đúng: x/y" leaves out sentences the learner already knew (as the verdict does)
      heard: mode !== 'cloze' && !known && totalListens(info.listens) > 0,
      once: mode !== 'cloze' && !known && rightOnFirstListen(info),
    });
    setChecks([...session.checks]);
    setGoalStart(session.goalStart);
  };

  // a new sentence starts at the top (the result before it may have been scrolled)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [exerciseKey, summaryOpen]);

  // "Câu của tôi": the learner's list is a page of its own, practising it is a session like the others
  const [managing, setManaging] = useState(() => mode === 'custom' && !linkId);
  const openManager = () => {
    if (mode !== 'custom') applyFilters({ ...filters, mode: 'custom' });
    setManaging(true);
  };

  const practiseCustom = (id?: string) => {
    setManaging(false);
    // the button names every sentence of the list: a level or phenomenon picked in a session does not cut it
    if (!id && (level || focus || word)) return applyFilters({ mode: 'custom', level: 0, focus: null, word: '' });
    if (summaryOpen) startNewRound();
    if (!id) {
      // the sentence left on screen was checked: go on with the next one, never ask it again as a new one
      if (summaryOpen) leaveSummarySentence();
      else if (checkedKey === exerciseKey) advance();
      return;
    }
    setNav({
      ...nav,
      queue: [id, ...nav.queue.filter((x) => x !== id)],
      pos: 0,
      nonce: nav.nonce + 1,
      autoPlay: session.gestured,
      focus: true,
      newRound: false,
      retry: false,
    });
  };

  const onCustomsChange = (next: CustomSentence[], removedId?: string) => {
    // the sentence on screen was edited: restart its exercise with the new text
    const before = customs.find((c) => c.id === currentId);
    const after = next.find((c) => c.id === currentId);
    if (before && after && before.text !== after.text) setNav((n) => ({ ...n, nonce: n.nonce + 1, autoPlay: false, focus: false, retry: false }));
    setCustoms(next);
    setCustomsVersion((v) => v + 1);
    // the delete must reach the other machines (account sync would otherwise bring the sentence back)
    if (removedId) recordTombstone('custom', removedId);
    saveJSON(KEYS.customSentences, next);
    // a deleted sentence, or one whose words were edited, starts over (its old score is for other words)
    const stale = customs
      .filter((c) => c.id === removedId || next.some((n) => n.id === c.id && dedupeKey(n.text) !== dedupeKey(c.text)))
      .map((c) => c.id);
    for (const id of stale) forgetSentence(session.listenMemory, id); // plays of the old words say nothing about the new
    if (stale.length) {
      const base = loadProgressOr(progress);
      const p = stale.reduce(removeProgress, base);
      if (p !== base) saveJSON(KEYS.dictation, p);
      setProgress(p);
    }
    // its review card starts over too (only an edited one: a deleted sentence's card is an orphan, never served)
    for (const id of stale) {
      if (id === removedId || !next.some((n) => n.id === id)) continue;
      try {
        resetCard(makeCardId('dict', id));
      } catch {
        // best-effort
      }
    }
  };

  const resetFilters = () => applyView({ filters: { mode, level: 0, focus: null, word: '' }, topic: '' });

  // ------------------------------------------------------------ render pieces
  const uid = useId();
  const focusInfo = focus ? PHENOMENON_INFO[focus] : null;
  // practised on its own: a sound change or a small word
  const alone = word ? tl`chữ “${word}”` : focusInfo ? tr(focusInfo.label) : '';
  const filtered = level !== 0 || !!focus || !!word || !!effTopic;
  // nothing to filter: "Đến hạn" with no due sentence at all
  const showFilters = !(mode === 'review' && dueTotal === 0);

  // no sentence to do: what is missing, and the one way on, in the same frame as an exercise
  const emptyCard = (title: string, text: string, label: string, onGo: () => void, second?: { label: string; onClick: () => void }) => (
    <>
      <SessionBody mid>
        <h2 className="sess-ask">{title}</h2>
        <p className="dict-empty">{text}</p>
      </SessionBody>
      <SessionDock>
        {second && (
          <button type="button" className="dock-key" onClick={second.onClick}>
            {second.label}
          </button>
        )}
        <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onGo}>
          {label}
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </>
  );

  const renderEmpty = () => {
    if (mode === 'review') {
      if (Object.keys(dictStates).length === 0) {
        return emptyCard('Chưa có câu nào để ôn', 'Câu bạn đã chép sẽ quay lại đây đúng lúc cần ôn.', 'Bắt đầu chép chính tả', () => applyFilters({ ...filters, mode: 'normal' }));
      }
      if (filtered && dueTotal > 0) {
        return emptyCard('Không có câu đến hạn nào khớp bộ lọc', tl`Bạn còn ${dueTotal} câu đến hạn ở các mức độ / hiện tượng khác.`, 'Bỏ lọc', resetFilters);
      }
      const nextAt = nextAvailable(review.entries, review.now, 'dict');
      return emptyCard(
        'Chưa đến lúc ôn câu nào',
        nextAt === null ? 'Bạn đã ôn hết các câu đến hạn.' : tl`Câu tiếp theo đến hạn ${formatDueVi(nextAt, review.now)}.`,
        'Chép câu mới',
        () => applyFilters({ ...filters, mode: 'normal' }),
        { label: 'Mở Ôn tập', onClick: () => navigate('review') },
      );
    }
    if (effTopic === MINE_TOPIC && customs.length === 0) {
      return emptyCard('Bạn chưa thêm câu nào', 'Thêm câu bạn nghe được trong phim, podcast hay công việc.', 'Thêm câu của tôi', openManager);
    }
    if (all.length === 0) {
      return emptyCard('Chưa có câu luyện nào', 'Kho câu đang được cập nhật. Bạn có thể tự thêm câu để luyện ngay.', 'Thêm câu của tôi', openManager);
    }
    return emptyCard(
      'Không có câu nào khớp bộ lọc này',
      (mode === 'cloze' ? tr('Chế độ Điền từ chỉ dùng câu có chỗ nối âm. ') : '') + tr('Thử bỏ bớt điều kiện lọc.'),
      'Xem tất cả câu',
      resetFilters,
    );
  };

  const roundMsg =
    mode === 'review'
      ? 'Hết các câu đến hạn. Câu nào vừa sai sẽ sớm quay lại để bạn ôn tiếp.'
      : 'Bạn đã đi hết một vòng. Vòng mới ưu tiên những câu bạn làm chưa tốt.';

  const pickMode = (m: DictMode, close: () => void) => {
    close();
    if (m === 'custom') return openManager();
    setManaging(false);
    applyFilters({ ...filters, mode: m });
  };

  // the one control of the bar: how to practise, and with which sentences
  const modeSheet = (
    <Popover
      triggerClassName="link-btn dict-mode"
      trigger={
        <>
          {MODE_INFO[mode].label}
          <Icon icon={ChevronDown} size={18} />
        </>
      }
      triggerLabel={tl`Chế độ luyện: ${tr(MODE_INFO[mode].label)}`}
      title="Chế độ luyện"
      panelClassName="dict-sheet"
    >
      {(close) => (
        <>
          <ul className="dict-modes">
            {(['normal', 'cloze', 'review', 'custom'] as const).map((m) => (
              <li key={m}>
                <button type="button" aria-pressed={m === mode} title={MODE_INFO[m].hint} onClick={() => pickMode(m, close)}>
                  <span>{MODE_INFO[m].label}</span>
                  {m === 'review' && dueTotal > 0 && <span className="meta">{dueTotal}</span>}
                  {m === mode && <Icon icon={Check} size={20} />}
                </button>
              </li>
            ))}
          </ul>
          {showFilters && (
            <>
              <div className="dict-filter">
                <span className="field-label">Độ khó</span>
                <Segmented ariaLabel="Độ khó" block options={LEVEL_OPTS} value={level} onChange={(lv) => applyFilters({ ...filters, level: lv })} />
              </div>
              {usesTopic && (
                <div className="dict-filter is-row">
                  <label htmlFor={`${uid}-topic`}>Chủ đề</label>
                  <select id={`${uid}-topic`} className="select" value={topic} onChange={(e) => applyTopic(e.target.value)}>
                    <option value="">Mọi chủ đề</option>
                    <option value={MINE_TOPIC}>Câu của tôi ({customs.length})</option>
                    {topics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="dict-filter is-row">
                <label htmlFor={`${uid}-focus`}>Hiện tượng</label>
                <select id={`${uid}-focus`} className="select" value={focus ?? ''} onChange={(e) => applyFilters({ ...filters, focus: parseFocus(e.target.value), word: '' })}>
                  <option value="">Mọi hiện tượng</option>
                  {PHENOMENA.map((p) => (
                    <option key={p} value={p}>
                      {PHENOMENON_INFO[p]?.label ?? p}
                    </option>
                  ))}
                </select>
              </div>
              {filtered && (
                <button type="button" className="link-btn is-muted" onClick={resetFilters}>
                  <Icon icon={X} size={18} />
                  Xóa bộ lọc
                </button>
              )}
            </>
          )}
        </>
      )}
    </Popover>
  );

  if (mode === 'custom' && (managing || customs.length === 0)) {
    return (
      <div className="stack-lg page-focus dict-page">
        <PageHeader
          back={{ href: hrefFor('dictation', { mode: 'normal' }), label: 'Chép chính tả' }}
          title="Câu của tôi"
        />
        <CustomManager list={customs} progress={progress} onChange={onCustomsChange} onPractice={practiseCustom} />
      </div>
    );
  }

  // The bar: one tick per sentence of the round. A retry is not a new one; a short "Đến hạn" list ends with its last.
  const open = !!current && checkedKey !== exerciseKey;
  const fresh = open && !nav.retry;
  const left = nav.queue.length - nav.pos - (open ? 0 : 1);
  const total = mode === 'review' && current ? Math.max(1, Math.min(goal.goal, goal.done + left)) : goal.goal;
  const at = Math.min(total, Math.max(1, goal.done + (fresh ? 1 : 0)));
  const bar = current || summary ? { steps: { total, done: summary ? total : Math.min(goal.done, total), open: fresh }, count: `${summary ? total : at}/${total}` } : {};

  // under the work, one muted line each: what this round is, when the sentence comes back
  const comesBack = reviewNote && reviewNote.key === exerciseKey ? reviewNote.text : '';
  const note =
    comesBack || (open && (nav.newRound || alone)) ? (
      <>
        {comesBack}
        {open && nav.newRound && roundMsg}
        {open && alone && !nav.newRound && (
          <>
            {tl`Đang luyện riêng: ${alone}.`}{' '}
            <button type="button" className="dict-link" onClick={() => applyFilters({ ...filters, focus: null, word: '' })} aria-label={tl`Bỏ lọc ${alone}`}>
              Bỏ lọc
            </button>
          </>
        )}
      </>
    ) : undefined;

  return (
    <SessionScreen
      title="Chép chính tả"
      exitHref={hrefFor('home')}
      {...bar}
      tools={modeSheet}
      // (the summary and the empty screens answer none of these keys)
      help={current && !summary ? <ShortcutsHelp look="text" shared={SHARED_KEYS} items={SHORTCUTS} /> : undefined}
    >
      {summary ? (
        <SessionSummaryCard
          summary={summary}
          goal={goalSize}
          reviewCount={dueTotal}
          onContinue={() => {
            startNewRound();
            leaveSummarySentence();
          }}
          onReview={() => applyFilters({ mode: 'review', level: 0, focus: null, word: '' })}
          onFocus={(p) => applyFilters({ ...filters, mode: mode === 'review' ? 'normal' : mode, focus: p, word: '' })}
        />
      ) : current ? (
        mode === 'cloze' ? (
          <ClozeExercise
            key={exerciseKey}
            sentence={current}
            focus={focus}
            autoPlay={nav.autoPlay}
            focusOnMount={nav.focus}
            note={note}
            kept={kept?.cloze}
            onLeave={(cloze) => leave({ cloze })}
            onChecked={onChecked}
            onNext={goNext}
            onRetry={retry}
            onSkip={goNext}
          />
        ) : (
          <Exercise
            key={exerciseKey}
            sentence={current}
            autoPlay={nav.autoPlay}
            focusOnMount={nav.focus}
            note={note}
            kept={kept?.whole}
            onLeave={(whole) => leave({ whole })}
            known={known}
            heardBefore={heardBefore}
            onListen={(kind) => noteListen(session.listenMemory, current.id, kind)}
            onHint={() => noteShown(session.listenMemory, current.id)}
            onChecked={onChecked}
            onNext={goNext}
            onRetry={retry}
            onSkip={goNext}
          />
        )
      ) : (
        renderEmpty()
      )}
    </SessionScreen>
  );
}
