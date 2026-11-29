// Where an anchored Popover panel goes (components/Popover.tsx): pure, so it is tested without a browser.

/** How far a panel spanning [left, right] must move to lie inside `span` (its left edge wins when it is wider). */
export function shiftInto(left: number, right: number, span: { left: number; right: number }): number {
  if (left < span.left) return span.left - left;
  if (right > span.right) return Math.max(span.right - right, span.left - left);
  return 0;
}
