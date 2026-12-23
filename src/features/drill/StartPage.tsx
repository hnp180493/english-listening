import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowRight, List, SlidersHorizontal } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import Segmented from '../../components/Segmented';
import { hrefFor } from '../../core/nav';
import { NEW_PER_DAY_OPTIONS, type NewPerDay } from './drillStore';
import type { PhenomenonCount } from './focus';
import FocusRows from './FocusRows';
import { EXTRA_NEW, type DrillSummary } from './summary';
import { nextLine } from './when';
import { tl } from '../../i18n';

export interface StartPageProps {
  today: DrillSummary;
  counts: readonly PhenomenonCount[];
  /** A group asked for by the address that has no phrase. */
  missing: string | null;
  studied: number;
  unseen: number;
  total: number;
  next: number | null;
  now: number;
  /** Items Ôn tập holds back: no new phrases until they are done. */
  heldBack: number;
  newPerDay: NewPerDay;
  onNewPerDay: (n: NewPerDay) => void;
  onStart: () => void;
  onMore: () => void;
  /** Back from a round: the button that started it takes the focus again. */
  returning: boolean;
}

/** Outside a round: today's cards with the page's one honey button, then one row for each sound change. */
export default function StartPage(p: StartPageProps) {
  const { due, newAvailable } = p.today;
  const go = useRef<HTMLButtonElement>(null);
  const { returning } = p;
  useEffect(() => {
    if (returning) go.current?.focus({ preventScroll: true });
  }, [returning]);

  if (p.total === 0) {
    return (
      <div className="drill stack-lg page-focus">
        <PageHeader title="Cụm từ" subtitle="Nghe cụm từ, gõ lại, nhớ lâu." />
        <div className="empty-state">
          <h2>Chưa có cụm từ nào</h2>
          <p>Danh sách cụm từ đang được cập nhật. Bạn quay lại sau nhé.</p>
        </div>
      </div>
    );
  }

  let title: string;
  let line: ReactNode;
  let button: ReactNode;
  if (due + newAvailable > 0) {
    title = due > 0 && newAvailable > 0 ? tl`${due + newAvailable} cụm hôm nay` : due > 0 ? tl`${due} cụm cần ôn` : tl`${newAvailable} cụm mới hôm nay`;
    line = due > 0 && newAvailable > 0 ? tl`${due} cần ôn · ${newAvailable} thẻ mới` : null;
    button = (
      <button ref={go} type="button" className="btn btn-primary btn-lg drill-go" onClick={p.onStart}>
        Bắt đầu
      </button>
    );
  } else {
    title = 'Xong bài hôm nay!';
    line = nextLine(p.next, p.now);
    button =
      p.unseen > 0 ? (
        <button ref={go} type="button" className="btn btn-primary btn-lg drill-go" onClick={p.onMore}>
          {tl`Học thêm ${Math.min(EXTRA_NEW, p.unseen)} thẻ mới`}
        </button>
      ) : (
        <a className="btn btn-primary btn-lg drill-go" href={hrefFor('home')}>
          Về Hôm nay
        </a>
      );
  }

  return (
    <div className="drill stack-lg page-focus">
      <PageHeader
        className="page-head-inline"
        title="Cụm từ"
        subtitle="Nghe cụm từ, gõ lại, nhớ lâu."
        actions={
          <a className="link-btn" href={hrefFor('drill', { view: 'list' })}>
            <Icon icon={List} size={18} />
            Danh sách
          </a>
        }
      />
      {p.missing && (
        <p className="drill-missing" role="status">
          {tl`Chưa có cụm nào cho “${p.missing}”. Bạn chọn nhóm khác nhé.`}
        </p>
      )}
      <section className="drill-today" aria-labelledby="drill-today-h">
        <div className="drill-today-text">
          <h2 id="drill-today-h">{title}</h2>
          {line && <p>{line}</p>}
          {p.studied > 0 && <p>{tl`Bạn đã học ${p.studied} cụm từ hôm nay.`}</p>}
          {due + newAvailable === 0 && p.unseen === 0 && <p>{tl`Bạn đã bắt đầu học tất cả ${p.total} cụm từ.`}</p>}
        </div>
        {button}
        {p.heldBack > 0 && (
          <p className="drill-held">
            {tl`Bạn đang có ${p.heldBack} mục tồn trong Ôn tập. Ôn xong rồi học cụm mới nhé.`}{' '}
            <a href={hrefFor('review')}>
              Mở Ôn tập
              <Icon icon={ArrowRight} size={15} />
            </a>
          </p>
        )}
      </section>
      <FocusRows counts={p.counts} />
      <details className="how">
        <summary>
          <Icon icon={SlidersHorizontal} size={18} />
          Tùy chọn
        </summary>
        <div className="drill-limit">
          <span>Thẻ mới mỗi ngày</span>
          <Segmented ariaLabel="Thẻ mới mỗi ngày" value={p.newPerDay} onChange={p.onNewPerDay} options={NEW_PER_DAY_OPTIONS.map((n) => ({ value: n, label: String(n) }))} />
        </div>
      </details>
    </div>
  );
}
