import { describe, expect, it } from 'vitest';
import { copySource, createLongPress, HOLD_MS, SLOP_PX, type PressNode, type PressPointer } from './longPress';

/** A fake element: its own tag-ish name, attributes, and the parents `closest` walks. */
function node(kind: string, attrs: Record<string, string> = {}, parent: PressNode | null = null): PressNode {
  const self: PressNode = {
    closest(selector) {
      const matches =
        (selector.includes('[data-copy]') && 'data-copy' in attrs) || (selector.includes('button') && kind === 'button');
      return matches ? self : (parent?.closest(selector) ?? null);
    },
    getAttribute: (name) => attrs[name] ?? null,
  };
  return self;
}

function harness() {
  let t = 0;
  const timers = new Map<number, { at: number; fn: () => void }>();
  let next = 1;
  const held: string[] = [];
  const lp = createLongPress({
    onHold: (_el, text) => held.push(text),
    now: () => t,
    setTimer: (fn, ms) => {
      const id = next++;
      timers.set(id, { at: t + ms, fn });
      return id;
    },
    clearTimer: (id) => timers.delete(id as number),
  });
  const advance = (ms: number) => {
    t += ms;
    for (const [id, timer] of [...timers]) {
      if (timer.at <= t) {
        timers.delete(id);
        timer.fn();
      }
    }
  };
  return { lp, held, advance };
}

const bubble = node('p', { 'data-copy': 'See you at 7!' });
const touch = (target: unknown, x = 100, y = 100, extra: Partial<PressPointer> = {}): PressPointer => ({ pointerType: 'touch', pointerId: 1, clientX: x, clientY: y, target, ...extra });

describe('copySource', () => {
  it('finds the message around the touched text', () => {
    const text = node('#text', {}, bubble);
    expect(copySource(text)?.text).toBe('See you at 7!');
  });
  it('leaves a button inside a bubble (the dot) to the button', () => {
    const dot = node('button', {}, bubble);
    expect(copySource(dot)).toBeNull();
  });
  it('ignores empty text and places outside messages', () => {
    expect(copySource(node('p', { 'data-copy': '  ' }))).toBeNull();
    expect(copySource(node('div'))).toBeNull();
    expect(copySource(null)).toBeNull();
  });
});

describe('createLongPress', () => {
  it('copies after the finger rests on a message', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble));
    advance(HOLD_MS - 1);
    expect(held).toEqual([]);
    advance(1);
    expect(held).toEqual(['See you at 7!']);
    expect(lp.up(touch(bubble))).toBe(true);
  });

  it('a quick tap copies nothing and its click goes through', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble));
    advance(120);
    expect(lp.up(touch(bubble))).toBe(false);
    advance(HOLD_MS);
    expect(held).toEqual([]);
    expect(lp.click()).toBe(false);
  });

  it('a scroll (moving past the slop) copies nothing', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble));
    lp.move(touch(bubble, 100, 100 + SLOP_PX + 1));
    advance(HOLD_MS * 2);
    expect(held).toEqual([]);
  });

  it('a small wobble of the finger still counts as a press', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble));
    lp.move(touch(bubble, 104, 105));
    advance(HOLD_MS);
    expect(held).toEqual(['See you at 7!']);
  });

  it('the browser cancelling the press (it started scrolling) copies nothing', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble));
    lp.cancel();
    advance(HOLD_MS);
    expect(held).toEqual([]);
  });

  it('a mouse never copies: it selects text the usual way', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble, 100, 100, { pointerType: 'mouse' }));
    advance(HOLD_MS * 2);
    expect(held).toEqual([]);
    expect(lp.contextMenu(bubble)).toBe(false);
  });

  it('a pen copies like a finger; a second finger does not start a press', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble, 100, 100, { pointerType: 'pen' }));
    advance(HOLD_MS);
    expect(held).toEqual(['See you at 7!']);
    const again = harness();
    again.lp.down(touch(bubble, 100, 100, { isPrimary: false }));
    again.advance(HOLD_MS);
    expect(again.held).toEqual([]);
  });

  it('the browser long-press menu over a message is kept away and copies once', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(bubble));
    advance(300);
    expect(lp.contextMenu(bubble)).toBe(true);
    expect(held).toEqual(['See you at 7!']);
    advance(HOLD_MS);
    expect(held).toEqual(['See you at 7!']);
  });

  it("swallows the held press's own click, then lets the next tap through", () => {
    const { lp, advance } = harness();
    lp.down(touch(bubble));
    advance(HOLD_MS);
    lp.up(touch(bubble));
    expect(lp.click()).toBe(true);
    expect(lp.click()).toBe(false);
  });

  it('no click after a hold: a later tap is not swallowed', () => {
    const { lp, advance } = harness();
    lp.down(touch(bubble));
    advance(HOLD_MS);
    lp.up(touch(bubble));
    advance(2000);
    expect(lp.click()).toBe(false);
  });

  it('a press on the dot in a bubble does not copy', () => {
    const { lp, held, advance } = harness();
    lp.down(touch(node('button', {}, bubble)));
    advance(HOLD_MS * 2);
    expect(held).toEqual([]);
  });
});
