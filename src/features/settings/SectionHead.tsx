import type { ReactNode } from 'react';

/** The head of one part of Cài đặt: its h2, and one short muted line only when the title does not say enough. */
export default function SectionHead({ id, title, sub }: { id: string; title: string; sub?: ReactNode }) {
  return (
    <header className="set-head">
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {sub && <p className="set-hint">{sub}</p>}
    </header>
  );
}

/**
 * A part shown folded: its head is the button that opens it (owner, 2026-11-25: Phím tắt, Dữ liệu and
 * Giới thiệu "không quan trọng, collapse lại hết đi cho gọn"). `#/settings?section=<id>` opens it (SettingsPage).
 */
export function FoldSection({ id, headId, title, sub, className, children, ...rest }: { id?: string; headId: string; title: string; sub?: ReactNode; className?: string; children: ReactNode; 'data-no-shortcuts'?: string }) {
  return (
    <details className={'set-section set-fold' + (className ? ' ' + className : '')} id={id} {...rest}>
      <summary>
        <SectionHead id={headId} title={title} sub={sub} />
      </summary>
      <div className="set-fold-body">{children}</div>
    </details>
  );
}

/** One setting = one row: what it is on the left, its control on the right (under it on a phone). */
export function SetRow({ label, htmlFor, hint, hintId, inline, children }: { label: ReactNode; htmlFor?: string; hint?: ReactNode; hintId?: string; inline?: boolean; children: ReactNode }) {
  return (
    <div className={'set-row' + (inline ? ' is-inline' : '')}>
      <div className="set-row-text">
        {htmlFor ? (
          <label className="set-label" htmlFor={htmlFor}>
            {label}
          </label>
        ) : (
          <span className="set-label">{label}</span>
        )}
        {hint && (
          <span className="set-hint" id={hintId}>
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/** A setting that is on or off: the whole row turns it. */
export function SwitchRow({ label, hint, checked, onChange }: { label: ReactNode; hint?: ReactNode; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="set-row is-inline is-switch">
      <span className="set-row-text">
        <span className="set-label">{label}</span>
        {hint && <span className="set-hint">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** A quiet "read more" inside a part: a line of words that unfolds. */
export function MoreInfo({ icon, title, open, onToggle, children }: { icon?: ReactNode; title: string; open?: boolean; onToggle?: (open: boolean) => void; children: ReactNode }) {
  return (
    <details className="set-more" open={open} onToggle={onToggle && ((e) => onToggle(e.currentTarget.open))}>
      <summary>
        {icon}
        {title}
      </summary>
      <div className="set-more-body">{children}</div>
    </details>
  );
}
