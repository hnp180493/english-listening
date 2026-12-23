// The end of an item with several questions (a sound group, a lesson): how many were right, what that means, when it
// comes back.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { SessionBody, SessionDock } from '../../../components/session/SessionScreen';
import Verdict from '../../../components/session/Verdict';
import { useShortcuts } from '../../../components/useShortcuts';
import { tl } from '../../../i18n';
import { clickTooSoon, tooSoonAfterCheck } from '../../dictation/constants';
import { useEnter } from './useEnter';

export interface ItemResultProps {
  correct: number;
  total: number;
  detail: ReactNode;
  back?: string;
  onNext: () => void;
  /** Quiet links under it ("Xem lại bài"). */
  links?: ReactNode;
}

export default function ItemResult({ correct, total, detail, back, onNext, links }: ItemResultProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [since] = useState(() => Date.now());
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  useEnter(true, since, onNext);
  // (the list still names it here; there is nothing to play)
  useShortcuts({
    skip: () => {
      if (!tooSoonAfterCheck(since, Date.now())) onNext();
    },
  });
  return (
    <div className="rev-item">
      <SessionBody>
        <div className="rev-answer" ref={ref} tabIndex={-1}>
          <Verdict ok={correct === total} title={tl`Đúng ${correct}/${total} câu`} />
          <p className="sess-gloss">{detail}</p>
          {back && <p className="meta rev-line">{back}</p>}
          {links && <div className="sess-links">{links}</div>}
        </div>
      </SessionBody>
      <SessionDock>
        <NextButton since={since} onNext={onNext} />
      </SessionDock>
    </div>
  );
}

/** "Thẻ tiếp", the honey button of an item that was graded by itself. `since`: when the answer came on screen. */
export function NextButton({ since, onNext }: { since: number; onNext: () => void }) {
  return (
    <button
      type="button"
      className="btn btn-primary btn-lg dock-main"
      onClick={(e) => {
        if (!clickTooSoon(since, Date.now(), e.detail)) onNext();
      }}
    >
      Thẻ tiếp
      <Icon icon={ArrowRight} size={19} />
    </button>
  );
}
