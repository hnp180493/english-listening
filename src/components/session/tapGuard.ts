// The dock keeps its main button in one place from screen to screen, so the second tap of a double tap would press the
// NEXT screen's button: skip a result unread, turn the next card, grade it.

/** How long a tap in the dock waits after the last one that moved on. A key press is never held back. */
export const TAP_GUARD_MS = 400;

/** `last`: when the button that moved on was pressed (0 = never). `detail`: the click's (0 = from the keyboard). */
export function tapTooSoon(last: number, now: number, detail: number): boolean {
  return detail > 0 && last > 0 && now - last < TAP_GUARD_MS;
}
