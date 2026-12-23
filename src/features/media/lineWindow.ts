// Which transcript lines are drawn: a stretch around the current one, not the 400 lines of a long talk. It opens a few
// lines before the current one, grows when playback runs past its end, and grows by hand in both directions. Pure.

export interface LineWindow {
  from: number;
  /** One past the last line drawn. */
  to: number;
}

/** Lines drawn at first, and added each time. */
export const LINE_STEP = 40;
/** Lines kept above the current one when the list opens on it. */
const BEFORE = 3;
/** Room drawn after the current line, so playback does not reach the end at every line. */
const AFTER = 12;

export function openWindow(current: number, total: number): LineWindow {
  // a few hidden lines are not worth a "Các câu trước" button
  const from = current <= BEFORE + 6 ? 0 : current - BEFORE;
  return { from, to: Math.min(total, from + LINE_STEP) };
}

/** The same window when `current` is well inside it, else one that holds it. */
export function keepInWindow(w: LineWindow, current: number, total: number): LineWindow {
  if (current < w.from) return { from: openWindow(current, total).from, to: w.to };
  if (w.to < total && current + 1 >= w.to) return { from: w.from, to: Math.min(total, current + 1 + AFTER) };
  return w;
}

export function moreBefore(w: LineWindow): LineWindow {
  return { from: Math.max(0, w.from - LINE_STEP), to: w.to };
}

export function moreAfter(w: LineWindow, total: number): LineWindow {
  return { from: w.from, to: Math.min(total, w.to + LINE_STEP) };
}
