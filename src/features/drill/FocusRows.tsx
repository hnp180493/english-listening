import { ChevronRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { hrefFor } from '../../core/nav';
import type { PhenomenonCount } from './focus';
import { focusInfo } from './focusInfo';
import { tl } from '../../i18n';

function metaFor(r: PhenomenonCount): string {
  const parts = [tl`${r.total} cụm`];
  if (r.due > 0) parts.push(tl`${r.due} đến hạn`);
  else if (r.fresh > 0 && r.fresh < r.total) parts.push(tl`${r.fresh} mới`);
  return parts.join(' · ');
}

/** One row for each sound change (and the question starters): a round of only that group (#/drill?focus=…). */
export default function FocusRows({ counts }: { counts: readonly PhenomenonCount[] }) {
  if (counts.length === 0) return null;
  return (
    <section aria-labelledby="drill-focus-h">
      <h2 className="section-title" id="drill-focus-h">
        Luyện theo hiện tượng
      </h2>
      <p className="meta drill-focus-sub">Thẻ chưa đến hạn không làm lệch lịch ôn.</p>
      <ul className="list-rows">
        {counts.map((r) => {
          const { label, example, summary } = focusInfo(r.phenomenon);
          return (
            <li key={r.phenomenon}>
              <a className="list-row" href={hrefFor('drill', { focus: r.phenomenon })} title={summary}>
                <span className="list-row-body">
                  <span className="drill-focus-name">{label}</span>
                  <span className="drill-focus-eg" lang="en">
                    {example.written}
                    <span aria-hidden="true"> → </span>
                    <span className="sr-only">, đọc là </span>
                    {example.spoken}
                  </span>
                </span>
                <span className="list-row-end drill-focus-end tabular">
                  {metaFor(r)}
                  <Icon icon={ChevronRight} size={20} />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
