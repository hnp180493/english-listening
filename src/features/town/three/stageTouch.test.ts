import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRAG_PX, HOLD_MS, StageTouch, TAP_MS } from './stageTouch';

/** A stage that walks towards the last point asked for, and what it was told. */
function stage() {
  const s = { takes: true, to: null as { x: number; y: number } | null, asked: 0, pinches: [] as number[] };
  const f = new StageTouch({
    hold: (x, y) => {
      s.asked++;
      if (!s.takes) return false;
      s.to = { x, y };
      return true;
    },
    holdEnd: () => (s.to = null),
    pinch: (k) => s.pinches.push(k),
  });
  return { s, f };
}
const A = { x: 200, y: 300 };

describe('the fingers on the stage', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('one finger held still, never moved at all, walks until it is lifted (owner, 2026-12-23)', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    vi.advanceTimersByTime(HOLD_MS - 1);
    expect(s.to).toBeNull();
    vi.advanceTimersByTime(1);
    expect(s.to).toEqual(A);
    vi.advanceTimersByTime(5000);
    expect(s.to).toEqual(A);
    expect(f.up(1, 5220)).toBe(false);
    expect(s.to).toBeNull();
    const n = s.asked;
    vi.advanceTimersByTime(2000);
    expect(s.asked).toBe(n);
  });

  it('a quick tap is a tap, even where a slow frame let the hold begin', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    expect(f.up(1, 80)).toBe(true);
    f.down(2, A, 1000, true);
    vi.advanceTimersByTime(HOLD_MS + 50);
    expect(s.to).toEqual(A);
    expect(f.up(2, 1000 + TAP_MS - 1)).toBe(true);
    expect(s.to).toBeNull();
  });

  it('a drag walks at once, and is no tap; a finger the browser takes away neither', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    f.move(1, { x: A.x + DRAG_PX + 1, y: A.y });
    expect(s.to).toEqual({ x: A.x + DRAG_PX + 1, y: A.y });
    expect(f.up(1, 100)).toBe(false);
    f.down(2, A, 200, true);
    expect(f.up(2, 260, true)).toBe(false);
  });

  it('a still finger walks again after the walk was let go of or refused for a while', () => {
    const { s, f } = stage();
    s.takes = false;
    f.down(1, A, 0, true);
    vi.advanceTimersByTime(1000);
    expect(s.to).toBeNull();
    s.takes = true;
    vi.advanceTimersByTime(HOLD_MS);
    expect(s.to).toEqual(A);
    // the window lost the focus for a moment: the engine dropped the hold
    s.to = null;
    vi.advanceTimersByTime(HOLD_MS);
    expect(s.to).toEqual(A);
  });

  it('two fingers pinch and never walk nor tap', () => {
    const { s, f } = stage();
    f.down(1, { x: 100, y: 100 }, 0, true);
    f.down(2, { x: 200, y: 100 }, 10);
    f.count(2, 10);
    f.move(2, { x: 300, y: 100 });
    vi.advanceTimersByTime(1000);
    expect(s.pinches).toEqual([2]);
    expect(s.asked).toBe(0);
    expect(f.up(2, 1010)).toBe(false);
    expect(f.up(1, 1020)).toBe(false);
  });

  it('fingers whose lift was never told do not make a pinch of every press after them', () => {
    const { s, f } = stage();
    // three fingers for the phone's own screenshot, taken over by the phone
    f.down(1, { x: 100, y: 100 }, 0, true);
    f.down(2, { x: 200, y: 100 }, 1);
    f.down(3, { x: 300, y: 100 }, 2);
    // the next press: the browser does not call it the first, but counts one finger
    f.down(4, A, 5000);
    f.count(1, 5000);
    vi.advanceTimersByTime(HOLD_MS);
    expect(s.to).toEqual(A);
    f.up(4, 7000);
    f.down(5, A, 8000, true);
    expect(f.up(5, 8050)).toBe(true);
  });
});
