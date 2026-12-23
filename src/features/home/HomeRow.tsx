import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { keepQuote } from './homeModel';

/** Title and one muted line of a row. They wrap: nothing on Hôm nay is cut with "…". */
export function RowText({ title, detail, live = false }: { title: string; detail?: string | null; live?: boolean }) {
  return (
    <>
      <span className="home-row-title">{keepQuote(title)}</span>
      {detail && <span className={'home-row-detail' + (live ? ' is-live' : '')}>{detail}</span>}
    </>
  );
}

export interface HomeRowProps {
  href: string;
  title: string;
  detail?: string | null;
  /** The detail is a running clock: in ink, not muted. */
  live?: boolean;
  /** Before the chevron. */
  end?: ReactNode;
  ariaLabel?: string;
}

/** One row of Hôm nay: the whole row is the link. */
export default function HomeRow({ href, title, detail, live, end, ariaLabel }: HomeRowProps) {
  return (
    <a className="list-row" href={href} aria-label={ariaLabel}>
      <span className="list-row-body">
        <RowText title={title} detail={detail} live={live} />
      </span>
      <span className="list-row-end">
        {end}
        <Icon icon={ChevronRight} size={20} />
      </span>
    </a>
  );
}
