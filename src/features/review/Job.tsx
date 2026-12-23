import type { ReactNode } from 'react';

/**
 * What to do now, in big type, with the page's one honey button: the top of Ôn tập and of "Câu trong game" outside a
 * session (the same block as Hôm nay's). `lines` are muted; `extra` is a quiet second way under them.
 */
export default function Job({ title, lines, action, extra }: { title: string; lines: readonly (string | null | undefined | false)[]; action: ReactNode; extra?: ReactNode }) {
  return (
    <section className="rev-job" aria-labelledby="rev-job-h">
      <div className="rev-job-text">
        <h2 id="rev-job-h">{title}</h2>
        {lines.map((line, i) => line && <p key={i}>{line}</p>)}
      </div>
      <div className="rev-job-go">
        {action}
        {extra}
      </div>
    </section>
  );
}
