/**
 * The number key that picks a choice (owner, 2026-12-20: "sao không có số để chọn vậy"). Every choice that a
 * number key picks shows its number, so the learner sees which key to press: Ôn tập's cards, Cụm từ, Phân biệt âm
 * and the self-grade buttons (Lại · Khó · Được · Dễ). Decorative (aria-hidden): the button carries
 * `aria-keyshortcuts` itself. Hidden on touch screens, which have no number keys (index.css `.opt-key`).
 * Nothing past 9: there is no key for a tenth choice.
 */
export default function OptionKey({ n }: { n: number }) {
  if (!Number.isInteger(n) || n < 1 || n > 9) return null;
  return (
    <span className="opt-key" aria-hidden="true">
      {n}
    </span>
  );
}
