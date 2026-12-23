// The end of a round of Cụm từ: today's cards are done, or one group is.

import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { hrefFor } from '../../core/nav';
import { CONNECTED_TITLE, naturalRate } from '../../core/playback';
import type { Chunk } from '../../core/types';
import type { FocusSession } from './focus';
import { focusInfo } from './focusInfo';
import PhraseText from './PhraseText';
import { nextLine } from './when';
import { tl } from '../../i18n';

function Done({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  return (
    <h2 className="sess-done drill-done" ref={ref} tabIndex={-1}>
      {children}
    </h2>
  );
}

export function TodayDone({ studied, next, now, more, total, onMore }: { studied: number; next: number | null; now: number; more: number; total: number; onMore: () => void }) {
  return (
    <>
      <SessionBody>
        <Done>Xong bài hôm nay!</Done>
        {studied > 0 && (
          <p className="sess-fig">
            <b className="tabular">{studied}</b>
            <span>cụm từ đã học hôm nay</span>
          </p>
        )}
        <p className="drill-done-sub">{nextLine(next, now)}</p>
        {more === 0 && <p className="drill-done-sub">{tl`Bạn đã bắt đầu học tất cả ${total} cụm từ.`}</p>}
      </SessionBody>
      <SessionDock>
        {more > 0 ? (
          <>
            <a className="dock-key drill-leave" href={hrefFor('home')}>
              Về Hôm nay
            </a>
            <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onMore}>
              {tl`Học thêm ${more} thẻ mới`}
              <Icon icon={ArrowRight} size={19} />
            </button>
          </>
        ) : (
          <a className="btn btn-primary btn-lg dock-main" href={hrefFor('home')}>
            Về Hôm nay
          </a>
        )}
      </SessionDock>
    </>
  );
}

export function FocusDone({ session, chunkMap, onRestart, onLeave }: { session: FocusSession; chunkMap: ReadonlyMap<string, Chunk>; onRestart: () => void; onLeave: () => void }) {
  const missed = session.missed.map((id) => chunkMap.get(id)).filter((c): c is Chunk => !!c);
  return (
    <>
      <SessionBody>
        <Done>{tl`Xong phiên “${focusInfo(session.phenomenon).label}”!`}</Done>
        <p className="sess-fig">
          <b className="tabular">
            {session.correct}/{session.done}
          </b>
          {/* the learner's own grade, never a measurement (docs/progress-report.md §6) */}
          <span>lượt bạn tự chấm là nhớ tốt</span>
        </p>
        {missed.length > 0 && (
          <>
            <h3 className="drill-done-h">Cụm cần nghe thêm</h3>
            <ul className="list-rows">
              {missed.map((c) => (
                <li key={c.id}>
                  <div className="list-row drill-row">
                    <PlayButton text={c.ttsText} rate={naturalRate()} mode="connected" variant="bare" ariaLabel={tl`Nghe: ${c.written}`} title={CONNECTED_TITLE} />
                    <PhraseText chunk={c} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </SessionBody>
      <SessionDock>
        <button type="button" className="dock-key drill-leave" onClick={onLeave}>
          Nhóm khác
        </button>
        <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onRestart}>
          Luyện lại nhóm này
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </>
  );
}
