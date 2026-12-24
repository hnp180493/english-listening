// "Câu trong game" (#/review?view=game, a section of Ôn tập since 2026-12-20, owner: "sao không để chung với menu
// review luôn nhưng khác section thôi"; its own sidebar page before): the lines missed in the town and Westbay (`talk:`)
// and the sentences written with a real mistake in Nhắn tin (`write:`, since 2026-12-20), practised apart from Ôn tập
// when the learner wants (owner 2026-12-19: "tách tất cả bài luyện nghe lại ở game ra mục riêng … game muốn thì có thể
// tự luyện lại ở mục khác"). Their cards keep their schedule (due lines come first), but nothing here is budgeted,
// counted on a badge or held over Ôn tập: a round is answered in context 'practice' (docs/review-system.md §14).

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import SessionScreen, { SessionBody } from '../../components/session/SessionScreen';
import { useWarmAhead } from '../../components/session/useWarmAhead';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { hrefFor } from '../../core/nav';
import { availableAt, formatDueVi, useReview, type CardId, type ReviewEntry } from '../../core/review';
import type { CardState } from '../../core/srs';
import { stopSpeaking } from '../../core/tts';
import { PLAYER_NAME } from '../../core/town/episodes';
import { useDictionaries } from '../../i18n/load';
import { tl } from '../../i18n';
import EndScreen from '../review/EndScreen';
import DictItem from '../review/items/DictItem';
import type { GradeOutcome } from '../review/items/types';
import WriteItem from '../review/items/WriteItem';
import Job from '../review/Job';
import { queueLines } from '../review/itemAudio';
import { itemText } from '../review/kindText';
import { dictionariesFor, type Resolver } from '../review/resolve';
import { Gone } from '../review/ReviewSession';
import { readResolver, resolverFor } from '../review/sessionPlan';
import { ITEM_KEYS } from '../review/shortcuts';
import { countGameLines, gameGroups, gameRound, leftEarly } from './gameModel';
import '../dictation/dictation.css';
import '../review/review.css';

interface Round {
  queue: CardId[];
  pos: number;
  /** Per position: right on the first check (no miss, no hint, answer not shown). */
  results: Record<number, boolean>;
  /** Card states: when the round started, and after each answer. */
  states: Partial<Record<CardId, CardState>>;
  resolver: Resolver;
  /** Bumped by "Làm lại" to remount the line on screen. */
  nonce: number;
  ended: boolean;
  /** Left with × while lines were left. */
  early: boolean;
}

/** Lines practised on this visit: the next round takes the others first. */
const practised = new Set<CardId>();

/** Rows of the list before "Xem thêm". */
const GROUPS_SHOWN = 8;

/** Whose line it is: the speaker heard, or the person texted. */
function whoOf(resolver: Resolver, id: CardId): string {
  const item = resolver.resolve(id);
  return item?.kind === 'talk' ? item.speaker : item?.kind === 'write' && item.to ? item.to : 'Nhắn tin';
}

export default function GameLinesView() {
  const snap = useReview();
  const [round, setRound] = useState<Round | null>(null);
  const [returning, setReturning] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const live = !round || round.ended;
  // English mode: the town's / Westbay's dictionaries for the lines' speakers and meanings; the resolver writes them, so
  // it is asked for on every render (it is kept until the snapshot, the language or the loaded dictionaries change)
  const dictsReady = useDictionaries(useMemo(() => dictionariesFor(round ? round.queue : snap.game.map((e) => e.id)), [round, snap.game]));
  const resolver = live ? resolverFor(snap.version) : null;
  const usable = useMemo(() => (resolver ? snap.game.filter((e) => resolver.resolve(e.id) !== null) : []), [snap.game, resolver]);
  const preview = useMemo(() => gameRound(usable, snap.now, { done: practised }), [usable, snap.now]);
  // a round started before they arrived resolved its lines without them (as in Ôn tập, review/ReviewPage)
  const waited = useRef(false);
  useEffect(() => {
    if (!dictsReady) waited.current = true;
    else if (waited.current) {
      waited.current = false;
      setRound((r) => (r && !r.ended ? { ...r, resolver: readResolver() } : r));
    }
  }, [dictsReady]);

  /** `ids`: one person's lines (a row of the list); all of them otherwise. */
  const start = (ids?: readonly CardId[]) => {
    const r = readResolver();
    const wanted = ids && new Set(ids);
    const entries = snap.game.filter((e) => (!wanted || wanted.has(e.id)) && r.resolve(e.id) !== null);
    const queue = gameRound(entries, Date.now(), { done: practised });
    if (queue.length === 0) return;
    setReturning(true);
    setRound({ queue, pos: 0, results: {}, states: Object.fromEntries(entries.map((e) => [e.id, e.state])), resolver: r, nonce: 0, ended: false, early: false });
    window.scrollTo({ top: 0 });
  };

  if (round) {
    return round.ended ? (
      <RoundDone round={round} now={snap.now} more={preview.length > 0} onMore={() => start()} onList={() => setRound(null)} />
    ) : (
      <GameRound round={round} loading={!dictsReady} setRound={setRound} />
    );
  }

  return (
    <div className="stack-lg page-focus">
      <PageHeader back={{ href: hrefFor('review'), label: 'Ôn tập' }} title="Câu trong game" subtitle="Câu nghe hụt và câu viết sai trong game. Không tính vào số mục ôn hôm nay." />
      {usable.length > 0 ? (
        <Saved entries={usable} now={snap.now} size={preview.length} whoOf={dictsReady && resolver ? (id) => whoOf(resolver, id) : null} onStart={start} returning={returning} />
      ) : (
        <Job
          title="Chưa có câu nào"
          lines={['Câu bạn nghe hụt ở thị trấn và Westbay, và câu bạn viết sai khi nhắn tin, sẽ nằm ở đây để luyện lại.']}
          action={
            <a className="btn btn-primary btn-lg" href={hrefFor('town')}>
              Vào thị trấn
            </a>
          }
        />
      )}
    </div>
  );
}

interface SavedProps {
  entries: readonly ReviewEntry[];
  now: number;
  /** Lines of the next round. */
  size: number;
  /** null while the names' dictionaries load (English mode). */
  whoOf: ((id: CardId) => string) | null;
  onStart: (ids?: readonly CardId[]) => void;
  returning: boolean;
}

/** Outside a round: the next ten, then the saved lines by person (never their English: a round would be spoiled). */
function Saved({ entries, now, size, whoOf, onStart, returning }: SavedProps) {
  const [all, setAll] = useState(false);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (returning) go.current?.focus({ preventScroll: true });
  }, [returning]);
  const count = countGameLines(entries, now);
  const groups = whoOf ? gameGroups(entries, now, whoOf) : [];
  const shown = all ? groups : groups.slice(0, GROUPS_SHOWN);
  return (
    <>
      <Job
        title={count.due > 0 ? tl`${count.due} câu đến hạn` : tl`${count.total} câu đã lưu`}
        lines={[
          count.due > 0
            ? count.total > count.due && tl`Trong ${count.total} câu đã lưu.`
            : count.nextAt !== null && tl`Câu tiếp theo đến hạn ${formatDueVi(count.nextAt, now)}. Bạn vẫn luyện trước được.`,
        ]}
        action={
          <button ref={go} type="button" className="btn btn-primary btn-lg" onClick={() => onStart()}>
            {tl`Luyện ${size} câu`}
          </button>
        }
      />
      {groups.length > 1 && (
        <section className="gl-people" aria-labelledby="gl-people-h">
          <h2 id="gl-people-h">Luyện câu của một người</h2>
          <ul className="list-rows">
            {shown.map((g) => (
              <li key={g.who}>
                <button type="button" className="list-row" onClick={() => onStart(g.ids)}>
                  <span className="list-row-body">
                    <span className="list-row-title">{g.who === PLAYER_NAME ? 'Câu bạn nói' : g.who}</span>
                    <span className="rev-row-meta">{g.due === g.total ? tl`${g.due} câu đến hạn` : g.due > 0 ? tl`${g.total} câu, ${g.due} đến hạn` : tl`${g.total} câu`}</span>
                  </span>
                  <span className="list-row-end">
                    <Icon icon={ChevronRight} size={20} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {groups.length > shown.length && (
            <button type="button" className="link-btn" onClick={() => setAll(true)}>
              {tl`Xem thêm ${groups.length - shown.length} người`}
            </button>
          )}
        </section>
      )}
    </>
  );
}

function GameRound({ round, loading, setRound }: { round: Round; loading: boolean; setRound: (fn: (r: Round | null) => Round | null) => void }) {
  const { queue, pos } = round;
  const id = queue[pos];
  const firstPos = useRef(pos);
  useEffect(() => {
    if (pos !== firstPos.current) window.scrollTo({ top: 0 });
  }, [pos]);
  const { resolver, states } = round;
  useWarmAhead(useMemo(() => queueLines(queue, pos + 1, resolver, (c) => states[c], null), [queue, pos, resolver, states]));
  if (!id) return null;
  const item = round.resolver.resolve(id);
  const graded = pos in round.results;

  /** Moves on only from the position it was made for (a double click never skips a line). */
  const next = () =>
    setRound((r) => {
      if (!r || r.pos !== pos) return r;
      return pos + 1 >= r.queue.length ? { ...r, ended: true } : { ...r, pos: pos + 1, nonce: 0 };
    });

  const onGraded = (o: GradeOutcome) => {
    practised.add(id);
    setRound((r) => (r && !(pos in r.results) ? { ...r, results: { ...r.results, [pos]: o.correct }, states: o.current ? { ...r.states, [id]: o.current } : r.states } : r));
  };

  // × in the middle: answers are saved already. No answer yet: just back to the list.
  const onExit = () => {
    stopSpeaking();
    setRound((r) => (r && Object.keys(r.results).length > 0 ? { ...r, ended: true, early: leftEarly(r) } : null));
  };

  const keys = ITEM_KEYS[item?.kind === 'write' ? 'write' : 'talk'];
  const key = `${id}:${pos}:${round.nonce}`;
  const common = { ctx: 'practice' as const, graded, state: round.states[id], onGraded, onNext: next, onSkip: next };
  return (
    <SessionScreen
      title="Câu trong game"
      exitLabel="Kết thúc"
      onExit={onExit}
      steps={{ total: queue.length, done: pos + (graded ? 1 : 0), open: !graded }}
      count={`${pos + 1}/${queue.length}`}
      help={<ShortcutsHelp look="text" shared={keys.shared} items={keys.items} note={keys.note} />}
    >
      {loading ? (
        <SessionBody>
          <p className="meta" role="status">
            Đang tải…
          </p>
        </SessionBody>
      ) : item && (item.kind === 'talk' || item.kind === 'dict' || item.kind === 'media') ? (
        <DictItem key={key} item={item} {...common} onRetry={() => setRound((r) => (r ? { ...r, nonce: r.nonce + 1 } : r))} />
      ) : item && item.kind === 'write' ? (
        <WriteItem key={key} item={item} {...common} />
      ) : (
        <Gone title="Không mở được câu này" text="Nội dung của câu đã bị xóa." next="Câu tiếp" onNext={next} />
      )}
    </SessionScreen>
  );
}

function RoundDone({ round, now, more, onMore, onList }: { round: Round; now: number; more: boolean; onMore: () => void; onList: () => void }) {
  const answered = Object.entries(round.results);
  const right = answered.filter(([, ok]) => ok).length;
  const missed = answered
    .filter(([, ok]) => !ok)
    .flatMap(([pos]) => {
      const id = round.queue[Number(pos)];
      const item = round.resolver.resolve(id);
      const state = round.states[id];
      return item ? [{ id, ...itemText(item), when: state ? formatDueVi(availableAt(state), now) : '' }] : [];
    });
  const town = { href: hrefFor('town'), label: 'Vào thị trấn' };
  return (
    <SessionScreen title="Câu trong game" onExit={onList} steps={{ total: round.queue.length, done: round.early ? answered.length : round.queue.length }}>
      <EndScreen
        title={round.early || answered.length === 0 ? 'Đã dừng lượt luyện' : 'Xong lượt luyện'}
        fig={right > 0 ? { value: `${right}/${answered.length}`, label: 'câu đúng ngay' } : null}
        lines={[answered.length === 0 ? 'Bạn chưa luyện câu nào.' : right === 0 && tl`Bạn đã luyện ${answered.length} câu. Chúng sẽ quay lại để bạn nghe quen hơn.`]}
        missed={missed}
        main={more ? { label: 'Luyện tiếp', onClick: onMore } : town}
        other={more ? town : undefined}
      />
    </SessionScreen>
  );
}
