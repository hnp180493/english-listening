/**
 * A button label that never changes the button's size (owner, 2026-11-29 and again 2026-12-08: "Câu ví dụ" became
 * "Dừng" and the whole row of buttons jumped). Every label the button can show sits in the same grid cell, one of
 * them visible, so the button is as wide as its longest label in either language (each label is translated on its own).
 * Pass the labels in a fixed order and pick the shown one by index.
 */
export default function SwapLabel({ show, labels, className }: { show: number; labels: readonly string[]; className?: string }) {
  return (
    <span className={className ? `swap-label ${className}` : 'swap-label'}>
      {labels.map((l, i) => (
        <span key={i} className={i === show ? undefined : 'is-off'} aria-hidden={i === show ? undefined : true}>
          {l}
        </span>
      ))}
    </span>
  );
}
