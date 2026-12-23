import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRAG_PX, HOLD_MS, REST_MS, STICK_DEAD, STICK_R, StageTouch, stickOf, TAP_MS, type Stick } from './stageTouch';

/** A stage that shows the stick it was last told of, and what it was told. */
function stage() {
  const s = { takes: true, scrolls: false, stick: null as Stick | null, id: 0, asked: 0, pinches: [] as number[] };
  const f = new StageTouch({
    stick: (k, id) => {
      s.asked++;
      s.stick = s.takes ? k : null;
      s.id = id;
      return s.takes;
    },
    stickEnd: () => (s.stick = null),
    pinch: (k) => s.pinches.push(k),
    scrolls: () => s.scrolls,
  });
  return { s, f };
}
const A = { x: 200, y: 300 };
const off = (dx: number, dy = 0) => ({ x: A.x + dx, y: A.y + dy });

describe('the walking stick', () => {
  it('stands in the middle, walks when pulled, runs when pulled all the way (owner, 2026-12-23)', () => {
    expect(stickOf(A, off(STICK_DEAD - 1))).toMatchObject({ way: null, run: false });
    expect(stickOf(A, off(STICK_R * 0.6))).toMatchObject({ way: { x: 1, y: 0 }, run: false });
    expect(stickOf(A, off(0, -STICK_R))).toMatchObject({ way: { x: 0, y: -1 }, run: true });
  });
  it('keeps the knob on the ring however far the finger goes', () => {
    const k = stickOf(A, off(300, 400));
    expect(Math.hypot(k.knob.x - A.x, k.knob.y - A.y)).toBeCloseTo(STICK_R);
    expect(k.way!.x).toBeCloseTo(0.6);
    expect(k.run).toBe(true);
  });
  it('does not flicker between a walk and a run at the edge', () => {
    expect(stickOf(A, off(STICK_R * 0.85), false).run).toBe(false);
    expect(stickOf(A, off(STICK_R * 0.85), true).run).toBe(true);
    expect(stickOf(A, off(STICK_R * 0.6), true).run).toBe(false);
  });
});

describe('the fingers on the stage', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('one finger held still brings up the stick under it; pulled, it walks until it is lifted', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    vi.advanceTimersByTime(HOLD_MS - 1);
    expect(s.stick).toBeNull();
    vi.advanceTimersByTime(1);
    expect(s.stick).toMatchObject({ at: A, way: null });
    expect(f.stickUp).toBe(true);
    f.move(1, off(-30));
    expect(s.stick!.way).toEqual({ x: -1, y: 0 });
    vi.advanceTimersByTime(5000);
    expect(s.stick!.way).toEqual({ x: -1, y: 0 });
    expect(f.up(1, 5220)).toBe('other');
    expect(s.stick).toBeNull();
    const n = s.asked;
    vi.advanceTimersByTime(2000);
    expect(s.asked).toBe(n);
  });

  it('a quick tap is a tap, even where a slow frame let the stick come up; a long still press is none', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    expect(f.up(1, 80)).toBe('tap');
    f.down(2, A, 1000, true);
    vi.advanceTimersByTime(HOLD_MS + 50);
    expect(f.up(2, 1000 + TAP_MS - 1)).toBe('tap');
    expect(s.stick).toBeNull();
    f.down(3, A, 3000, true);
    expect(f.up(3, 3000 + TAP_MS + 1)).toBe('press');
  });

  it('a drag walks at once, and is no tap; a finger the browser takes away neither', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    f.move(1, off(DRAG_PX + 1));
    expect(s.stick!.way).toEqual({ x: 1, y: 0 });
    // (back to the middle: they stand, and it is still no tap)
    f.move(1, A);
    expect(s.stick!.way).toBeNull();
    expect(f.up(1, 100)).toBe('other');
    f.down(2, A, 200, true);
    expect(f.up(2, 260, true)).toBe('other');
    expect(s.stick).toBeNull();
  });

  it('where the page scrolls, a quick drag up or down is the page\'s, whatever the frames did; a held one pulls', () => {
    const { s, f } = stage();
    s.scrolls = true;
    f.down(1, A, 0, true);
    vi.advanceTimersByTime(HOLD_MS + 100);
    f.move(1, off(0, -40), 60);
    expect(f.stickUp).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(s.stick).toBeNull();
    expect(f.up(1, 1400)).toBe('other');
    f.down(2, A, 2000, true);
    vi.advanceTimersByTime(HOLD_MS);
    f.move(2, off(0, -40), 2300);
    expect(s.stick!.way).toEqual({ x: 0, y: -1 });
    f.up(2, 2500);
    // sideways is never a scroll
    f.down(3, A, 3000, true);
    f.move(3, off(40), 3050);
    expect(s.stick!.way).toEqual({ x: 1, y: 0 });
  });

  it('the walk goes on after it was let go of or refused for a while, the finger never lifted', () => {
    const { s, f } = stage();
    s.takes = false;
    f.down(1, A, 0, true);
    f.move(1, off(40));
    vi.advanceTimersByTime(1000);
    expect(s.stick).toBeNull();
    s.takes = true;
    vi.advanceTimersByTime(HOLD_MS);
    expect(s.stick!.way).toEqual({ x: 1, y: 0 });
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
    expect(f.up(2, 1010)).toBe('other');
    expect(f.up(1, 1020)).toBe('other');
  });

  it('another finger (a palm on the edge) does not end a walk', () => {
    const { s, f } = stage();
    f.down(1, A, 0, true);
    f.move(1, off(40));
    f.down(2, { x: 2, y: 500 }, 300);
    f.count(2, 300);
    f.move(2, { x: 6, y: 520 });
    expect(s.stick!.way).toEqual({ x: 1, y: 0 });
    expect(f.up(2, 900)).toBe('other');
    f.move(1, off(0, 40));
    expect(s.stick!.way).toEqual({ x: 0, y: 1 });
    expect(s.pinches).toEqual([]);
  });

  it('a finger that only rests on the glass gives way to the next one', () => {
    const { s, f } = stage();
    f.down(1, { x: 2, y: 500 }, 0, true);
    vi.advanceTimersByTime(REST_MS + 100);
    f.down(2, A, REST_MS + 100);
    f.move(2, off(40));
    expect(s.stick).toMatchObject({ at: A, way: { x: 1, y: 0 } });
    f.move(1, { x: 4, y: 501 });
    f.up(1, 900);
    expect(s.stick).toMatchObject({ at: A, way: { x: 1, y: 0 } });
    expect(f.up(2, 1500)).toBe('other');
    expect(s.stick).toBeNull();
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
    f.move(4, off(40));
    expect(s.stick).toMatchObject({ at: A, way: { x: 1, y: 0 } });
    f.up(4, 7000);
    f.down(5, A, 8000, true);
    expect(f.up(5, 8050)).toBe('tap');
  });
});
