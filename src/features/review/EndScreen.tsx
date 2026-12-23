// The end of a session of Ôn tập or a round of "Câu trong game": how many were remembered, the missed ones with the day
// each comes back, and one honey button for what is next.

import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { tl } from '../../i18n';

export interface Missed {
  id: string;
  text: string;
  /** English being taught (else a Vietnamese label). */
  en: boolean;
  /** "ngày mai", "sau 2 ngày". */
  when: string;
}

export interface EndStep {
  label: string;
  /** A link, or a callback (another session on this page). */
  href?: string;
  onClick?: () => void;
}

export interface EndScreenProps {
  title: string;
  /** "14/18 mục bạn nhớ"; left out when there is nothing to be glad about yet. */
  fig?: { value: string; label: string } | null;
  /** A notice over the lines (the undo of an item just switched off). */
  note?: ReactNode;
  lines: readonly (string | null | undefined | false)[];
  missed: readonly Missed[];
  main: EndStep;
  other?: EndStep;
}

/** Rows shown of the missed ones: the list is a reminder, not a second session. */
const MISSED_SHOWN = 6;

function Step({ step, main }: { step: EndStep; main?: boolean }) {
  const cls = main ? 'btn btn-primary btn-lg dock-main' : 'dock-key rev-end-other';
  const inner = (
    <>
      {step.label}
      {main && <Icon icon={ArrowRight} size={19} />}
    </>
  );
  return step.href !== undefined ? (
    <a className={cls} href={step.href}>
      {inner}
    </a>
  ) : (
    <button type="button" className={cls} onClick={step.onClick}>
      {inner}
    </button>
  );
}

export default function EndScreen({ title, fig, note, lines, missed, main, other }: EndScreenProps) {
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  // Enter presses the main button (the focus sits on the heading for screen readers, so Enter would do nothing).
  // A focused button or link keeps its own Enter; a held key does not repeat into the next session.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      if (main.href !== undefined) window.location.hash = main.href.replace(/^#/, '');
      else main.onClick?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [main]);

  const rest = missed.length - MISSED_SHOWN;
  return (
    <>
      <SessionBody>
        <h2 className="sess-done rev-end-title" ref={headRef} tabIndex={-1}>
          {title}
        </h2>
        {fig && (
          <p className="sess-fig">
            <b className="tabular">{fig.value}</b>
            <span>{fig.label}</span>
          </p>
        )}
        <div className="rev-end-lines">
          {note && <p>{note}</p>}
          {lines.map((line, i) => line && <p key={i}>{line}</p>)}
        </div>
        {missed.length > 0 && (
          <>
            <h3 className="rev-end-h">Chưa nhớ, sẽ gặp lại</h3>
            <ul className="rev-end-list">
              {missed.slice(0, rest > 0 ? MISSED_SHOWN : undefined).map((m) => (
                <li key={m.id}>
                  <span className="rev-end-text" lang={m.en ? 'en' : undefined}>
                    {m.text}
                  </span>
                  <span className="meta">{m.when}</span>
                </li>
              ))}
            </ul>
            {rest > 0 && <p className="meta rev-line">{tl`và ${rest} mục nữa`}</p>}
          </>
        )}
      </SessionBody>
      <SessionDock>
        {other && <Step step={other} />}
        <Step step={main} main />
      </SessionDock>
    </>
  );
}
