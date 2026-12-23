import { beforeAll, beforeEach, expect, it, vi } from 'vitest';

class El {
  isConnected = true;
  readOnly = false;
  disabled = false;
  focus = vi.fn();
}
class Area extends El {}
const on: Record<string, (e: object) => void> = {};
const doc = { activeElement: null as El | null };
let refocusAnswer: (box?: HTMLElement | null) => void;

beforeAll(async () => {
  vi.stubGlobal('HTMLInputElement', class extends El {});
  vi.stubGlobal('HTMLTextAreaElement', Area);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('window', { addEventListener: (type: string, fn: (e: object) => void) => (on[type] = fn) });
  ({ refocusAnswer } = await import('./refocusAnswer'));
});

let box: Area;
beforeEach(() => {
  box = new Area();
  doc.activeElement = box;
});

it('after a mouse click on a listen or hint button the cursor goes back to the answer box, once', () => {
  on.pointerdown({ pointerType: 'mouse' });
  doc.activeElement = new El(); // the press moved the focus to the button
  refocusAnswer();
  refocusAnswer();
  expect(box.focus).toHaveBeenCalledTimes(1);
});

it('a tap leaves the box alone: the phone keyboard must not jump up', () => {
  on.pointerdown({ pointerType: 'touch' });
  refocusAnswer();
  expect(box.focus).not.toHaveBeenCalled();
});

it('a button pressed with a key keeps the focus, also when the mouse was used before', () => {
  on.pointerdown({ pointerType: 'mouse' });
  on.keydown({ key: 'Tab' });
  refocusAnswer();
  expect(box.focus).not.toHaveBeenCalled();
});

it('a cursor taken away earlier comes back to the box the page names, for a mouse click only', () => {
  doc.activeElement = new El(); // the video's frame, or an empty spot
  const named = box as unknown as HTMLElement;
  on.pointerdown({ pointerType: 'touch' });
  refocusAnswer(named);
  on.pointerdown({ pointerType: 'mouse' });
  on.keydown({ key: 'Enter' });
  refocusAnswer(named);
  expect(box.focus).not.toHaveBeenCalled();
  on.pointerdown({ pointerType: 'mouse' });
  refocusAnswer(named);
  expect(box.focus).toHaveBeenCalledTimes(1);
  on.pointerdown({ pointerType: 'mouse' });
  refocusAnswer(null); // the box is gone: the answer was checked
  expect(box.focus).toHaveBeenCalledTimes(1);
});

it('a box that is gone or closed is not focused, nor a button that had the focus', () => {
  for (const change of [{ isConnected: false }, { readOnly: true }]) {
    const el = new Area();
    Object.assign(el, change);
    doc.activeElement = el;
    on.pointerdown({ pointerType: 'mouse' });
    refocusAnswer();
    expect(el.focus).not.toHaveBeenCalled();
  }
  const button = new El();
  doc.activeElement = button;
  on.pointerdown({ pointerType: 'mouse' });
  refocusAnswer();
  expect(button.focus).not.toHaveBeenCalled();
});
