import type { ReactNode } from 'react';

/** The rows of a page's folded parts, a line between them. Children: <Fold>. */
export function FoldList({ children }: { children: ReactNode }) {
  return <ul className="stats-folds">{children}</ul>;
}

/** One folded part of Tiến độ / Báo cáo: its name, one muted fact that says whether it is worth opening, the rest inside. */
export default function Fold({ title, fact, level = 3, children }: { title: string; fact?: string | null; level?: 2 | 3 | 4; children: ReactNode }) {
  const H = `h${level}` as const;
  return (
    <li>
      <details className="how">
        <summary>
          <H className="stats-fold-h">{title}</H>
          {fact && <span className="stats-fold-fact">{fact}</span>}
        </summary>
        <div className="stats-fold-body">{children}</div>
      </details>
    </li>
  );
}
