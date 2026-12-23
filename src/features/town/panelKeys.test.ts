import { afterEach, describe, expect, it, vi } from 'vitest';
import { escInField, focusOnceClosed } from './panelKeys';
import { escLeavesTalk } from './talkKeys';

// The password of a job, the typed line of a talk: the screen puts the cursor there itself and its ✕ says "(Esc)".
describe('Esc in a field the screen put the cursor in (panelKeys escInField)', () => {
  afterEach(() => vi.unstubAllGlobals());
  class El {
    tagName = 'INPUT';
    value: string;
    readOnly: boolean;
    marked: boolean;
    constructor(value: string, marked = true, readOnly = false) {
      this.value = value;
      this.marked = marked;
      this.readOnly = readOnly;
    }
    hasAttribute(name: string) {
      return this.marked && name === 'data-esc-leaves';
    }
  }
  const esc = (field: El, isComposing = false, inside = true) => {
    vi.stubGlobal('HTMLElement', El);
    return escInField({ target: field as unknown as EventTarget, isComposing }, { contains: () => inside } as unknown as HTMLElement);
  };

  it('leaves when nothing is typed, else only the field; a field the learner went to keeps its Esc', () => {
    expect(esc(new El(''))).toBe('leave');
    expect(esc(new El(' '))).toBe('leave');
    expect(esc(new El('the long way'))).toBe('box');
    expect(esc(new El('the long way', true, true)), 'answered').toBe('leave');
    expect(esc(new El('', false))).toBeNull();
  });

  it('in a talk: the field first when something is typed, then the talk; anywhere else in it, at once', () => {
    vi.stubGlobal('Element', El);
    vi.stubGlobal('HTMLElement', El);
    const panel = { contains: () => true, focus: vi.fn() };
    const leave = vi.fn();
    const press = (typed: string | null) => {
      const target = Object.assign(new El(typed ?? '', typed !== null), { closest: (sel: string) => (sel === '.town-talk' ? panel : null), isContentEditable: false });
      if (typed === null) target.tagName = 'BUTTON';
      escLeavesTalk({ key: 'Escape', isComposing: false, target, preventDefault: () => undefined } as unknown as KeyboardEvent, leave);
    };
    press('the long way');
    expect(panel.focus).toHaveBeenCalledOnce();
    expect(leave).not.toHaveBeenCalled();
    press('');
    press(null);
    expect(leave).toHaveBeenCalledTimes(2);
  });

  it('is not the end of an IME composition, nor one in another panel', () => {
    expect(esc(new El(''), true)).toBeNull();
    expect(esc(new El(''), false, false)).toBeNull();
  });
});

// The dock's buttons are not drawn while a sheet is up (skin.css .is-building): focus asked for in the same breath as
// the close went nowhere, and the next Tab started from the top of the page.
describe('focusOnceClosed', () => {
  afterEach(() => vi.unstubAllGlobals());
  const page = () => {
    const body = {};
    const frames: (() => void)[] = [];
    const doc = { body, documentElement: {}, activeElement: body as unknown };
    vi.stubGlobal('document', doc);
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => frames.push(f));
    return { doc, paint: () => frames.splice(0).forEach((f) => f()) };
  };

  it('focuses the button only once the sheet is gone', () => {
    const p = page();
    const focus = vi.fn();
    focusOnceClosed(() => ({ focus }) as unknown as HTMLElement);
    expect(focus).not.toHaveBeenCalled();
    p.paint();
    expect(focus).toHaveBeenCalledOnce();
  });

  it('leaves the keyboard where it is when something else has taken it', () => {
    const p = page();
    const focus = vi.fn();
    focusOnceClosed(() => ({ focus }) as unknown as HTMLElement);
    p.doc.activeElement = { tagName: 'CANVAS' };
    p.paint();
    expect(focus).not.toHaveBeenCalled();
  });
});
