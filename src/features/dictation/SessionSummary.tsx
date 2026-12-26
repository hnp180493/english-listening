import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { SoundMap } from '../../components/SoundNotes';
import type { SessionSummary } from '../../core/dictation/goal';
import { hrefFor, navigate, type RouteId } from '../../core/nav';
import { PHENOMENON_INFO } from '../../core/phenomena';
import type { Phenomenon } from '../../core/types';
import { tl } from '../../i18n';

function link(e: MouseEvent<HTMLAnchorElement>, id: RouteId, params: Record<string, string>) {
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(id, params);
}

/** The end of a round (10 different sentences): how many were caught on the first listen, and what to work on. */
export default function SessionSummaryCard({
  summary,
  goal,
  reviewCount,
  onContinue,
  onReview,
  onFocus,
}: {
  summary: SessionSummary;
  goal: number;
  reviewCount: number;
  onContinue: () => void;
  onReview: () => void;
  onFocus: (p: Phenomenon) => void;
}) {
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headRef.current?.focus();
  }, []);
  const avg = tl`Điểm trung bình ${Math.round(summary.avg * 100)}%, ${summary.perfect}/${summary.count} câu đúng hoàn toàn.`;

  return (
    <>
      <SessionBody>
        <h2 className="sess-done dict-sum-title" ref={headRef} tabIndex={-1}>
          {tl`Xong ${goal} câu!`}
        </h2>
        {summary.heard > 0 && (
          <p className="sess-fig">
            <b className="tabular">
              {summary.once}/{summary.heard}
            </b>
            <span>câu nghe 1 lần là đúng</span>
          </p>
        )}
        <p className="dict-sum-sub">
          {avg}
          {summary.heard > 0 && <> Ngoài đời người ta chỉ nói một lần, nên số trên là con số đáng nhìn nhất.</>}
        </p>

        <h3 className="dict-sum-h">Bạn hay nghe sót nhất</h3>
        {summary.topMissed.length === 0 ? (
          <p className="muted">Không có hiện tượng nào bị sót trong phiên này. Tuyệt vời!</p>
        ) : (
          <ul className="dict-sum-list">
            {summary.topMissed.map((m) => {
              const info = PHENOMENON_INFO[m.phenomenon];
              const place = m.where ?? (info?.example && { original: info.example.written, spoken: info.example.spoken });
              return (
                <li key={m.phenomenon} style={{ '--c': info?.color } as CSSProperties}>
                  <b>{info?.label ?? m.phenomenon}</b>
                  <span className="meta">{tl`sót ở ${m.missed}/${Math.max(m.seen, m.missed)} câu`}</span>
                  {place && <SoundMap a={place} />}
                  <span className="dict-sum-links">
                    <a className="link-btn" href={hrefFor('lessons', { id: m.phenomenon })} onClick={(e) => link(e, 'lessons', { id: m.phenomenon })}>
                      Học bài
                    </a>
                    <button type="button" className="link-btn" onClick={() => onFocus(m.phenomenon)}>
                      Luyện riêng
                    </button>
                  </span>
                  {m.where && (
                    <p className="dict-sum-in" lang="en">
                      {m.where.text}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </SessionBody>
      <SessionDock>
        {reviewCount > 0 && (
          <button type="button" className="dock-key dict-sum-due" onClick={onReview}>
            Ôn câu đến hạn
          </button>
        )}
        <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onContinue}>
          {tl`Luyện tiếp ${goal} câu`}
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </>
  );
}
