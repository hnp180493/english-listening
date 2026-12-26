// A session of Ôn tập on screen: the bar (how many are left, "Không ôn mục này nữa"), the item, and what each answer does
// to the run (docs/review-system.md §6). Every item is graded once per position.

import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { BellOff, Ellipsis } from 'lucide-react';
import { Icon } from '../../components/Icon';
import Popover from '../../components/Popover';
import SessionScreen, { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useWarmAhead } from '../../components/session/useWarmAhead';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import {
  availableAt,
  contextLineVi,
  formatDueVi,
  growthLineVi,
  isStoredKind,
  localDayDiff,
  suspendCard,
  type CardId,
  type ReviewEntry,
} from '../../core/review';
import type { CardState } from '../../core/srs';
import { stopSpeaking } from '../../core/tts';
import { tl } from '../../i18n';
import { quizShared } from '../lessons/shortcuts';
import ChunkItem from './items/ChunkItem';
import DictItem from './items/DictItem';
import LessonItem from './items/LessonItem';
import PairItem from './items/PairItem';
import type { GradeOutcome } from './items/types';
import WordItem from './items/WordItem';
import WriteItem from './items/WriteItem';
import { itemSeed, queueLines } from './itemAudio';
import { kindOf } from './kindText';
import type { Resolver } from './resolve';
import {
  currentId,
  isGraded,
  leaveSession,
  nextItem,
  originalDone,
  recordResult,
  remaining,
  restoreItem,
  skipItem,
  suspendItem,
  wasRequeuedAt,
  type SessionState,
} from './sessionModel';
import { putOff } from './sessionPlan';
import { ITEM_KEYS } from './shortcuts';

export interface Run {
  state: SessionState;
  entries: ReadonlyMap<CardId, ReviewEntry>;
  resolver: Resolver;
  seed: number;
  /** Card state after an answer in this session (shown for requeued positions). */
  latest: Partial<Record<CardId, CardState>>;
  /** "Gặp lại …" line per graded position. */
  notes: Record<number, string>;
  /** Bumped by "Làm lại" to remount the item on screen. */
  nonce: number;
  early: boolean;
}

/** "Gặp lại …" after an answer. A lapsed card keeps part of its interval but is due tomorrow: say when. */
function nextLine(prev: CardState | undefined, next: CardState, now: number): string {
  if (next.interval >= 1 && localDayDiff(now, availableAt(next)) !== next.interval) {
    return tl`Gặp lại ${formatDueVi(availableAt(next), now)}`;
  }
  return growthLineVi(prev, next, now);
}

export interface ReviewSessionProps {
  run: Run;
  now: number;
  /** The dictionaries of its lines are still loading (English mode). */
  loading: boolean;
  /** null leaves the session: back to the page it started from. */
  setRun: (fn: (r: Run | null) => Run | null) => void;
  undo: CardId | null;
  setUndo: (id: CardId | null) => void;
}

export default function ReviewSession({ run, now, loading, setRun, undo, setUndo }: ReviewSessionProps) {
  const { state } = run;
  const pos = state.pos;
  const id = currentId(state);
  const firstPos = useRef(pos);

  // A new item: start at its top (the previous item's result may have been scrolled far down).
  useEffect(() => {
    if (pos !== firstPos.current) window.scrollTo({ top: 0 });
  }, [pos]);

  // the first sound of the next cards, fetched while this one is on screen
  const { resolver, entries, latest: states, seed } = run;
  const upcoming = useMemo(
    () => queueLines(state.queue, pos + 1, resolver, (c) => states[c] ?? entries.get(c)?.state, seed),
    [state.queue, pos, resolver, entries, states, seed],
  );
  useWarmAhead(upcoming);

  if (!id) return null;
  const kind = kindOf(id);
  const item = run.resolver.resolve(id);
  const entry = run.entries.get(id);
  const graded = isGraded(state, pos);
  const latest = run.latest[id];
  const cardState = latest ?? entry?.state;

  /** Moves on only from the position it was created for (double clicks never skip an item). */
  const advanceFrom = (p: number, how: 'next' | 'skip' = 'next') =>
    setRun((r) => (r && r.state.pos === p ? { ...r, state: how === 'skip' ? skipItem(r.state) : nextItem(r.state) } : r));

  const onNext = () => {
    setUndo(null);
    advanceFrom(pos);
  };

  const onGraded = (o: GradeOutcome) =>
    setRun((r) => {
      if (!r || !kind || isGraded(r.state, pos)) return r;
      const t = Date.now();
      const prev = r.latest[id] ?? r.entries.get(id)?.state;
      const s = recordResult(r.state, pos, { id, kind, grade: o.grade, correct: o.correct });
      if (s === r.state) return r;
      const note = wasRequeuedAt(s, pos) ? 'Gặp lại cuối phiên này' : o.current ? [nextLine(prev, o.current, t), o.why].filter(Boolean).join('. ') : '';
      return {
        ...r,
        state: s,
        latest: o.current ? { ...r.latest, [id]: o.current } : r.latest,
        notes: { ...r.notes, [pos]: note },
      };
    });

  const onSkip = () => {
    putOff(id);
    setUndo(null);
    advanceFrom(pos, 'skip');
  };

  const onRetry = () => setRun((r) => (r ? { ...r, nonce: r.nonce + 1 } : r));

  const onSuspend = () => {
    if (!suspendCard(id, true)) return;
    stopSpeaking();
    setUndo(id);
    setRun((r) => (r && r.state.pos === pos ? { ...r, state: suspendItem(r.state) } : r));
  };

  // × in the middle: what was answered is already saved, so there is nothing to ask. No answer yet: just back.
  const onExit = () => {
    stopSpeaking();
    setUndo(null);
    setRun((r) => {
      if (!r || Object.keys(r.state.results).length === 0) return null;
      return { ...r, ...leaveSession(r.state) };
    });
  };

  // Why this item is here (a requeued item shows its state after the earlier miss).
  const shown: ReviewEntry | undefined = entry && latest ? { ...entry, state: latest, last: now, seenAt: now } : entry;
  const lead: ReactNode = undo ? (
    <SuspendedNote
      onUndo={() => {
        // back in Ôn tập and back in this session, right after the item on screen
        if (suspendCard(undo, false)) setRun((r) => (r ? { ...r, state: restoreItem(r.state, undo) } : r));
        setUndo(null);
      }}
    />
  ) : shown ? (
    contextLineVi(shown, now)
  ) : undefined;

  // Items answered 'Lại' come back at the end: counted once their turn comes, so the first count is the start page's.
  const leftFirst = Math.max(0, state.original - pos);
  const count = <span aria-live="polite">{leftFirst > 0 ? tl`Phiên này còn ${leftFirst}` : tl`Còn ${remaining(state)} mục gặp lại`}</span>;
  const done = originalDone(state) + (graded && leftFirst > 0 ? 1 : 0);

  const keys = kind ? ITEM_KEYS[kind] : null;
  const itemKey = `${id}:${pos}:${run.nonce}`;
  const common = { graded, state: cardState, onGraded, onNext, lead, back: graded ? run.notes[pos] : undefined };

  let view: ReactNode = null;
  if (loading) {
    view = (
      <SessionBody>
        <p className="meta" role="status">
          Đang tải…
        </p>
      </SessionBody>
    );
  } else if (item) {
    switch (item.kind) {
      case 'dict':
      case 'media':
      case 'talk':
        view = <DictItem key={itemKey} item={item} {...common} onRetry={onRetry} onSkip={onSkip} />;
        break;
      case 'pair':
        view = <PairItem key={itemKey} item={item} seed={itemSeed(id, pos, run.seed)} {...common} />;
        break;
      case 'lesson':
        view = <LessonItem key={itemKey} item={item} {...common} />;
        break;
      case 'chunk':
        view = <ChunkItem key={itemKey} item={item} {...common} />;
        break;
      case 'word':
        view = <WordItem key={itemKey} item={item} seed={itemSeed(id, pos, run.seed)} {...common} />;
        break;
      case 'write':
        view = <WriteItem key={itemKey} item={item} {...common} onSkip={onSkip} />;
        break;
    }
  }

  return (
    <SessionScreen
      title="Ôn tập"
      exitLabel="Kết thúc"
      onExit={onExit}
      fill={state.original ? done / state.original : 0}
      count={count}
      tools={
        kind &&
        isStoredKind(kind) && (
          <Popover title="Tùy chọn" triggerLabel="Tùy chọn" triggerTitle="Tùy chọn" triggerClassName="btn btn-ghost btn-icon rev-more" trigger={<Icon icon={Ellipsis} size={20} />}>
            {(close) => (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  close();
                  onSuspend();
                }}
              >
                <Icon icon={BellOff} size={18} />
                Không ôn mục này nữa
              </button>
            )}
          </Popover>
        )
      }
      help={keys && <ShortcutsHelp look="text" shared={item?.kind === 'lesson' ? quizShared(item.lesson.course) : keys.shared} labels={keys.labels} items={keys.items} note={keys.note} />}
    >
      {view ?? <Gone title="Không mở được mục này" text="Nội dung của mục đã bị xóa." next="Mục tiếp" onNext={() => advanceFrom(pos, 'skip')} />}
    </SessionScreen>
  );
}

/** After "Không ôn mục này nữa": over the next item, or on the end screen when it was the last one. */
export function SuspendedNote({ onUndo }: { onUndo: () => void }) {
  return (
    <span role="status">
      Đã bỏ mục vừa rồi khỏi Ôn tập.{' '}
      <button type="button" className="rev-note-link" onClick={onUndo}>
        Hoàn tác
      </button>
    </span>
  );
}

/** An item whose content was deleted while it waited. */
export function Gone({ title, text, next, onNext }: { title: string; text: string; next: string; onNext: () => void }) {
  return (
    <>
      <SessionBody mid>
        <h2 className="sess-ask">{title}</h2>
        <p className="muted">{text}</p>
      </SessionBody>
      <SessionDock>
        <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onNext}>
          {next}
        </button>
      </SessionDock>
    </>
  );
}
