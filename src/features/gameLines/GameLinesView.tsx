// "Câu trong game" (#/review?view=game, a section of Ôn tập since 2026-12-20, owner: "sao không để chung với menu
// review luôn nhưng khác section thôi"; its own sidebar page before): the lines missed in the town and Westbay (`talk:`) and the sentences written with
// a real mistake in Nhắn tin (`write:`, since 2026-12-20), practised apart from Ôn tập when the
// learner wants (owner 2026-12-19: "tách tất cả bài luyện nghe lại ở game ra mục riêng … game muốn thì có thể tự luyện
// lại ở mục khác"). Their cards keep their schedule (due lines come first), but nothing here is budgeted,
// counted on a badge or held over Ôn tập: a round is answered in context 'practice' (docs/review-system.md §14).

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Flag, MessageCircle } from 'lucide-react';
import { Icon, IconTile } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { hrefFor } from '../../core/nav';
import { formatDueVi, useReview, type CardId } from '../../core/review';
import { stopSpeaking } from '../../core/tts';
import { useDictionaries } from '../../i18n/load';
import { tl } from '../../i18n';
import DictItem from '../review/items/DictItem';
import WriteItem from '../review/items/WriteItem';
import type { GradeOutcome } from '../review/items/types';
import { dictionariesFor, type Resolver } from '../review/resolve';
import { readResolver, resolverFor } from '../review/sessionPlan';
import { countGameLines, gameRound } from './gameModel';
import '../dictation/dictation.css';
import '../review/review.css';

interface Round {
  queue: CardId[];
  pos: number;
  /** Per position: right on the first check (no miss, no hint, answer not shown). */
  results: Record<number, boolean>;
  resolver: Resolver;
  /** Bumped by "Làm lại" to remount the line on screen. */
  nonce: number;
  ended: boolean;
}

/** Lines practised on this visit: the next round takes the others first. */
const practised = new Set<CardId>();

export default function GameLinesView() {
  const snap = useReview();
  const [round, setRound] = useState<Round | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const live = !round || round.ended;
  const resolver = useMemo(() => (live ? resolverFor(snap.version) : null), [live, snap.version]);
  const usable = useMemo(() => (resolver ? snap.game.filter((e) => resolver.resolve(e.id) !== null) : []), [snap.game, resolver]);
  const preview = useMemo(() => gameRound(usable, snap.now, { done: practised }), [usable, snap.now]);
  const count = countGameLines(usable, snap.now);
  // English mode: the town's / Westbay's dictionaries for the lines' meanings, before a round shows one
  const dictsReady = useDictionaries(useMemo(() => dictionariesFor(round ? round.queue : preview), [round, preview]));

  const start = () => {
    const r = readResolver();
    const queue = gameRound(
      snap.game.filter((e) => r.resolve(e.id) !== null),
      Date.now(),
      { done: practised },
    );
    if (queue.length === 0) return;
    setRound({ queue, pos: 0, results: {}, resolver: r, nonce: 0, ended: false });
    window.scrollTo({ top: 0 });
  };

  const header = (
    <PageHeader
      back={{ href: hrefFor('review'), label: 'Ôn tập' }}
      title="Câu trong game"
      subtitle="Câu nghe hụt và câu viết sai trong game. Không tính vào số mục ôn hôm nay."
      help={round && !round.ended ? <ShortcutsHelp shared={['replay', 'slow', 'chunks', 'careful', 'hint', 'skip']} items={[{ keys: ['Enter'], text: 'Kiểm tra, rồi sang câu tiếp' }]} note="Phím chữ không dùng được khi đang gõ." /> : undefined}
    />
  );

  let body;
  if (round && !round.ended) {
    body = dictsReady ? (
      <RoundView round={round} setRound={setRound} />
    ) : (
      <p className="meta" role="status">
        Đang tải…
      </p>
    );
  } else if (round) {
    body = <SummaryView round={round} more={preview.length > 0} onMore={start} />;
  } else if (count.total > 0) {
    body = (
      <section className="card stack rev-start" aria-labelledby="gl-start-title">
        <div className="stack-sm">
          <h2 id="gl-start-title" className="rev-h2 rev-start-title">
            {count.due > 0 ? tl`${count.due} câu đến lúc luyện lại` : tl`${count.total} câu đã lưu`}
          </h2>
          {count.due > 0 && count.total > count.due && <p className="meta">{tl`Trong ${count.total} câu đã lưu.`}</p>}
          {count.due === 0 && count.nextAt !== null && (
            <p className="meta">{tl`Câu tiếp theo đến lúc luyện ${formatDueVi(count.nextAt, snap.now)}. Bạn vẫn luyện trước được.`}</p>
          )}
        </div>
        <div className="rev-start-action">
          <button type="button" className="btn btn-primary btn-lg" onClick={start}>
            {tl`Luyện ${preview.length} câu`}
            <Icon icon={ArrowRight} size={18} />
          </button>
        </div>
      </section>
    );
  } else {
    body = (
      <section className="card empty-state rev-empty">
        <IconTile icon={MessageCircle} tint="var(--text-muted)" size="lg" />
        <h2>Chưa có câu nào</h2>
        <p>Câu bạn nghe hụt ở thị trấn và Westbay, và câu bạn viết sai khi nhắn tin, sẽ nằm ở đây để luyện lại.</p>
        <div className="row">
          <a className="btn btn-primary" href={hrefFor('town')}>
            Vào thị trấn
          </a>
        </div>
      </section>
    );
  }

  return (
    <div className="stack-lg page-focus rev-page">
      {header}
      {body}
    </div>
  );
}

function RoundView({ round, setRound }: { round: Round; setRound: (fn: (r: Round | null) => Round | null) => void }) {
  const { queue, pos } = round;
  const id = queue[pos];
  const firstPos = useRef(pos);
  useEffect(() => {
    if (pos !== firstPos.current) window.scrollTo({ top: 0 });
  }, [pos]);
  if (!id) return null;
  const item = round.resolver.resolve(id);
  const graded = pos in round.results;

  /** Moves on only from the position it was made for (a double click never skips a line). */
  const advanceFrom = (p: number) =>
    setRound((r) => {
      if (!r || r.pos !== p) return r;
      const next = p + 1;
      return next >= r.queue.length ? { ...r, ended: true } : { ...r, pos: next, nonce: 0 };
    });

  const onGraded = (o: GradeOutcome) => {
    practised.add(id);
    setRound((r) => (r && !(pos in r.results) ? { ...r, results: { ...r.results, [pos]: o.correct } } : r));
  };

  const onEnd = () => {
    stopSpeaking();
    setRound((r) => (r ? { ...r, ended: true } : r));
  };

  const pct = Math.round((Object.keys(round.results).length / queue.length) * 100);
  return (
    <div className="stack rev-session">
      <div className="stack-sm rev-top">
        <div className="row-between rev-bar">
          <span className="rev-left tabular" aria-live="polite">
            {tl`Câu ${pos + 1}/${queue.length}`}
          </span>
          <div className="rev-bar-tools">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onEnd}>
              <Icon icon={Flag} size={14} />
              Kết thúc
            </button>
          </div>
        </div>
        <div className="progress rev-progress" role="progressbar" aria-label="Tiến độ" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={Object.keys(round.results).length}>
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
      {item && (item.kind === 'talk' || item.kind === 'dict' || item.kind === 'media') ? (
        <DictItem
          key={`${id}:${pos}:${round.nonce}`}
          item={item}
          ctx="practice"
          graded={graded}
          state={undefined}
          onGraded={onGraded}
          onNext={() => advanceFrom(pos)}
          onRetry={() => setRound((r) => (r ? { ...r, nonce: r.nonce + 1 } : r))}
          onSkip={() => advanceFrom(pos)}
        />
      ) : item && item.kind === 'write' ? (
        <WriteItem
          key={`${id}:${pos}:${round.nonce}`}
          item={item}
          ctx="practice"
          graded={graded}
          state={undefined}
          onGraded={onGraded}
          onNext={() => advanceFrom(pos)}
          onSkip={() => advanceFrom(pos)}
        />
      ) : (
        <section className="card empty-state">
          <h2>Không mở được câu này</h2>
          <p>Nội dung của câu đã bị xóa.</p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => advanceFrom(pos)}>
              Câu tiếp
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function SummaryView({ round, more, onMore }: { round: Round; more: boolean; onMore: () => void }) {
  const answered = Object.values(round.results);
  const right = answered.filter(Boolean).length;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  const result =
    answered.length === 0
      ? 'Bạn chưa luyện câu nào.'
      : right === answered.length
        ? tl`Bạn đã luyện ${answered.length} câu và làm đúng hết.`
        : tl`Bạn đã luyện ${answered.length} câu: đúng ${right}, chưa đúng ${answered.length - right}.`;
  return (
    <section className="card stack rev-summary">
      <div className="stack-sm">
        <h2 ref={headingRef} tabIndex={-1} className="rev-h2 rev-summary-title">
          Xong lượt luyện
        </h2>
        <p className="rev-summary-result">{result}</p>
      </div>
      <div className="row">
        {more ? (
          <>
            <button type="button" className="btn btn-primary" onClick={onMore}>
              Luyện tiếp
            </button>
            <a className="btn" href={hrefFor('town')}>
              Vào thị trấn
            </a>
          </>
        ) : (
          <a className="btn btn-primary" href={hrefFor('town')}>
            Vào thị trấn
          </a>
        )}
      </div>
    </section>
  );
}
