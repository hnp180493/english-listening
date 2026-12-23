import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../Icon';
import './session.css';

/**
 * How the answer went, in words: "Sai 2 từ" + a muted "đúng 5/7, nghe 2 lần". No box, no score in a badge. Right: a
 * green check before it (the only green on the screen). Announced to a screen reader when it appears.
 */
export default function Verdict({ ok, title, sub, side }: { ok?: boolean; title: ReactNode; sub?: ReactNode; side?: ReactNode }) {
  return (
    <div className="sess-verdict" role="status">
      {ok && <Icon icon={Check} size={24} strokeWidth={2.6} className="sess-verdict-ok" />}
      <h2>{title}</h2>
      {sub && <span className="sess-verdict-sub tabular">{sub}</span>}
      {side && <span className="sess-verdict-side">{side}</span>}
    </div>
  );
}
