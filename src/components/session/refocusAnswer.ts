// A mouse click on "Nghe" or "Gợi ý" while the answer is open takes the cursor out of the answer box (and "Gợi ý" is
// gone once pressed): Enter no longer checked, and what was typed next went nowhere. The cursor goes back to the box it
// was in. Only for a mouse: a tap would bring up the phone's keyboard, and a button reached with Tab keeps the focus.

/** The answer box the cursor was in when the mouse went down; null after a touch, a key press, or from elsewhere. */
let from: HTMLElement | null = null;
/** The last press was a mouse click. */
let mouse = false;

const isField = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;

if (typeof window !== 'undefined') {
  // capture: before the press moves the focus to the button
  window.addEventListener('pointerdown', (e) => {
    mouse = e.pointerType === 'mouse';
    from = mouse && isField(document.activeElement) ? document.activeElement : null;
  }, true);
  window.addEventListener('keydown', () => {
    mouse = false;
    from = null;
  }, true);
}

/**
 * Call it from what a listen or hint button does on a click. It does nothing for a tap or a key, or when the box is gone.
 * `box`: the page's own answer box, for a cursor that was no longer in it (after a click on the video, on an empty spot).
 */
export function refocusAnswer(box?: HTMLElement | null): void {
  const el = from ?? (mouse && box ? box : null);
  from = null;
  if (el?.isConnected && isField(el) && !el.readOnly && !el.disabled) el.focus({ preventScroll: true });
}
