import type { ReactNode } from 'react';
import { tr } from '../../i18n';

/** A hyphenated respelling inside a text ("every → EV-ri", "ballet → ba-LEI"). */
const RESPELL_TOKEN = /[A-Za-zəɜ]+(?:-[A-Za-zəɜ]+)+/g;

/**
 * A text with every hyphenated respelling kept on one line, so a narrow screen never breaks "EV-ri" into
 * "EV-" / "ri" (a hard hyphen is a line-break opportunity). Plain text otherwise. It is translated whole before it is
 * cut into pieces (docs/i18n.md); `translated`: the caller has done that.
 */
export function NoBreakRespell({ text: source, translated = false }: { text: string; translated?: boolean }): ReactNode {
  const text = translated ? source : tr(source);
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RESPELL_TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <span key={at} className="lessons-nobr">
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (out.length === 0) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}
