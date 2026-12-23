import { describe, expect, it } from 'vitest';
import { LINE_STEP, keepInWindow, moreAfter, moreBefore, openWindow } from './lineWindow';

describe('the transcript lines drawn', () => {
  it('a short transcript is drawn whole', () => {
    expect(openWindow(0, 8)).toEqual({ from: 0, to: 8 });
    expect(openWindow(7, 8)).toEqual({ from: 0, to: 8 });
  });

  it('a long one opens a few lines before the current line', () => {
    expect(openWindow(0, 400)).toEqual({ from: 0, to: LINE_STEP });
    expect(openWindow(9, 400).from).toBe(0);
    const w = openWindow(120, 400);
    expect(w.from).toBe(117);
    expect(w.to).toBe(117 + LINE_STEP);
    expect(openWindow(399, 400)).toEqual({ from: 396, to: 400 });
  });

  it('keeps the same window while the current line is inside it (no redraw)', () => {
    const w = openWindow(120, 400);
    expect(keepInWindow(w, 130, 400)).toBe(w);
    const all = openWindow(0, 8);
    expect(keepInWindow(all, 7, 8)).toBe(all);
  });

  it('always holds the current line, whatever the jump, and never leaves the transcript', () => {
    for (const total of [1, 8, 41, 400]) {
      let w = openWindow(0, total);
      for (const at of [0, 1, 39, 40, 41, 200, 5, 399, 0]) {
        const i = Math.min(at, total - 1);
        w = keepInWindow(w, i, total);
        expect(w.from).toBeLessThanOrEqual(i);
        expect(w.to).toBeGreaterThan(i);
        expect(w.from).toBeGreaterThanOrEqual(0);
        expect(w.to).toBeLessThanOrEqual(total);
      }
    }
  });

  it('grows by hand in both directions, down to the ends', () => {
    let w = openWindow(100, 200);
    w = moreBefore(moreBefore(moreBefore(w)));
    expect(w.from).toBe(0);
    w = moreAfter(moreAfter(moreAfter(w, 200), 200), 200);
    expect(w.to).toBe(200);
  });
});
