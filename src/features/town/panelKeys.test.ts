import { afterEach, describe, expect, it, vi } from 'vitest';
import { focusOnceClosed } from './panelKeys';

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
