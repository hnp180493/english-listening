// Where the keyboard is around a popover: whether a key pressed on `target` is the popover's, and where the focus goes
// once it is closed.

/**
 * In an open popover: its keys are not the page's. The button of a CLOSED one stands on the page like any other (a
 * learner who opened "Phím tắt" with Tab is back on it after Esc, and the keys just listed have to work from there).
 */
export function inOpenPopover(target: EventTarget | null): boolean {
  return target instanceof Element && !!target.closest('[data-popover]') && !target.matches('.popover-trigger[aria-expanded="false"]');
}

/** What has the keyboard now, to give it back later; null for nothing in particular. */
export function focusNow(): Element | null {
  const a = document.activeElement;
  // a YouTube frame keeps every key to itself: not a place to go back to
  return !a || a === document.body || a === document.documentElement || a.tagName === 'IFRAME' ? null : a;
}

/**
 * Close the popover of `trigger`: the keyboard goes back to `from`, where it was before the popover opened (the answer
 * box, the card's heading; the trigger itself when it was opened from there). With no such place it is on nothing, as
 * before, so the page's own keys work: left on the trigger, Enter opened the popover again. Never out of the dialog the
 * trigger stands in.
 */
export function focusAfterClose(trigger: HTMLElement, from: Element | null): void {
  const dialog = trigger.closest<HTMLElement>('[role="dialog"], [role="alertdialog"]');
  const to = from?.isConnected && (!dialog || dialog.contains(from)) ? (from as HTMLElement) : dialog;
  to?.focus({ preventScroll: true });
  if (to && document.activeElement === to) return;
  trigger.focus({ preventScroll: true });
  // (focused first: Tab goes on from here)
  if (!dialog) trigger.blur();
}
