import { useEffect, useMemo, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { hrefFor } from '../../core/nav';
import { PHENOMENON_INFO } from '../../core/phenomena';
import type { Phenomenon } from '../../core/types';
import { LESSONS } from '../../data/lessons';
import type { PairSet } from '../../data/pairs';
import CompareRows from './CompareRows';
import CueText from './CueText';
import { lessonIdFor, percent, scoreTier, summarizeRound, type RoundState } from './game';
import type { ItemRef } from './PairsPage';
import { tl } from '../../i18n';

export interface RoundResultsProps {
  round: RoundState;
  items: ReadonlyMap<string, ItemRef>;
  sets: ReadonlyMap<string, PairSet>;
  bestScore: number | null; // best score of this set (single-set rounds)
  /** "… sẽ quay lại trong Ôn tập." (docs/review-system.md §5); hidden when absent. */
  reviewNote?: string;
  onReplay: () => void;
  onReviewMissed: (itemIds: string[]) => void;
}

/** The end of a round: how many were right the first time, the ones missed to hear again, and where to learn them. */
export default function RoundResults({ round, items, sets, bestScore, reviewNote, onReplay, onReviewMissed }: RoundResultsProps) {
  const sum = useMemo(() => summarizeRound(round), [round]);
  const tier = scoreTier(sum.score, sum.total);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);

  // Phenomena to study next: those behind missed items, else everything played.
  const related = useMemo(() => {
    const src = sum.missed.length ? sum.missed.map((m) => m.setId) : sum.bySet.map((b) => b.setId);
    const out: Phenomenon[] = [];
    for (const id of src) {
      const p = sets.get(id)?.phenomenon;
      if (p && !out.includes(p)) out.push(p);
    }
    return out;
  }, [sum, sets]);

  const missedIds = sum.missed.map((m) => m.itemId);
  const facts = [
    sum.requeued > 0 ? tl`Nghe lại đúng ${sum.recovered}/${sum.requeued} câu từng sai` : '',
    // this round's own best would only say the figure above again
    bestScore !== null && percent(bestScore) > percent(sum.score) ? tl`Cao nhất của bộ: ${percent(bestScore)}%` : '',
  ].filter(Boolean);

  return (
    <>
      <SessionBody>
        <h2 className="sess-done pairs-done" ref={headingRef} tabIndex={-1}>
          {tier.title}
        </h2>
        <p className="sess-fig">
          <b className="tabular">
            {sum.correct}/{sum.total}
          </b>
          <span>câu đúng ngay lần đầu</span>
        </p>
        <p className="pairs-done-sub">{tier.detail}</p>
        {facts.map((f) => (
          <p key={f} className="meta pairs-done-line">
            {f}
          </p>
        ))}
        {reviewNote && <p className="meta pairs-done-line">{reviewNote}</p>}

        {sum.missed.length > 0 && (
          <>
            <h3 className="pairs-done-h">{tl`Câu bạn nghe nhầm (${sum.missed.length})`}</h3>
            <ul className="pairs-missed">
              {sum.missed.map((m) => {
                const ref = items.get(m.itemId);
                if (!ref) return null;
                return (
                  <li key={m.itemId}>
                    <CompareRows options={ref.item.options} right={m.answer} picked={m.choice} />
                    <p className="pairs-missed-cue">
                      <CueText text={ref.item.cue} />
                    </p>
                    {m.recovered !== null && <p className="meta">{m.recovered ? 'Đã sửa ở lần nghe lại' : 'Vẫn nhầm ở lần nghe lại'}</p>}
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {sum.bySet.length > 1 && (
          <>
            <h3 className="pairs-done-h">Theo từng bộ</h3>
            <ul className="pairs-lines">
              {sum.bySet.map((b) => {
                const s = sets.get(b.setId);
                return (
                  s && (
                    <li key={b.setId}>
                      <span>{s.title}</span>
                      <span className="muted tabular">
                        {b.correct}/{b.total}
                      </span>
                    </li>
                  )
                );
              })}
            </ul>
          </>
        )}

        {related.length > 0 && (
          <>
            <h3 className="pairs-done-h">Học sâu hơn</h3>
            <ul className="pairs-lines">
              {related.map((p) => (
                <li key={p}>
                  <span>{PHENOMENON_INFO[p].label}</span>
                  <span className="pairs-lines-links">
                    <a className="link-btn" href={hrefFor('lessons', { id: lessonIdFor(p, LESSONS) })}>
                      Bài học
                    </a>
                    <a className="link-btn" href={hrefFor('dictation', { focus: p })}>
                      Chép chính tả
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </SessionBody>
      <SessionDock>
        {missedIds.length > 0 && (
          <button type="button" className="dock-key pairs-redo" onClick={() => onReviewMissed(missedIds)}>
            {tl`Luyện lại ${missedIds.length} câu sai`}
          </button>
        )}
        <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onReplay}>
          Chơi lượt mới
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </>
  );
}
