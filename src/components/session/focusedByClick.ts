// Whether a click or Tab put the focus where it is. A click leaves the focus on a button the learner is done with ("Nghe
// mình", a line of the transcript): Enter and Space are then the page's again. A button reached with Tab keeps them.

const CONTROL = 'button, a, [role="button"]';
const controlOf = (t: EventTarget | null) => (t instanceof Element ? t.closest(CONTROL) : null);

// The controls clicked since the last Tab, not only "something was clicked": a drag of the scrollbar leaves the focus on
// the button Tab put it on. All of them: a closed sheet gives the focus back to its button.
let clicked = new WeakSet<Element>();

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => {
    const c = controlOf(e.target);
    if (c) clicked.add(c);
  }, true);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') clicked = new WeakSet();
  }, true);
}

/** True when `target` (of a key press) is in a button or link the learner clicked, and has not walked with Tab since. */
export function focusedByClick(target: EventTarget | null): boolean {
  const c = controlOf(target);
  return !!c && clicked.has(c);
}
