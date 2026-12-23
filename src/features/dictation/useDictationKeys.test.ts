// Which focused control keeps Enter away from "Câu tiếp" once the answer is checked.
import { beforeAll, describe, expect, it, vi } from 'vitest';

/** Just enough of an element: `closest` over a chain of ancestors, single-class / attribute / tag selectors and one level of nesting. */
class El {
  readonly tag: string;
  readonly classes: string[];
  readonly attrs: Record<string, string>;
  readonly parent: El | null;
  constructor(tag: string, classes: string[] = [], attrs: Record<string, string> = {}, parent: El | null = null) {
    this.tag = tag;
    this.classes = classes;
    this.attrs = attrs;
    this.parent = parent;
  }
  matches(sel: string): boolean {
    return sel.split(',').some((one) => {
      const steps = one.trim().split(/\s+/);
      const last = steps.pop()!;
      if (steps.length && !this.parent?.closest(steps.join(' '))) return false;
      const tag = /^[a-z]+/.exec(last)?.[0];
      const attrs = [...last.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
      return (!tag || tag === this.tag) && [...last.replace(/\[.*?\]/g, '').matchAll(/\.([\w-]+)/g)].every((m) => this.classes.includes(m[1])) && attrs.every((m) => m[1] in this.attrs && (m[2] === undefined || this.attrs[m[1]] === m[2]));
    });
  }
  closest(sel: string): El | null {
    return this.matches(sel) ? this : (this.parent?.closest(sel) ?? null);
  }
}

const on: Record<string, (e: object) => void> = {};
let keys: typeof import('./useDictationKeys');
beforeAll(async () => {
  vi.stubGlobal('Element', El);
  for (const name of ['HTMLElement', 'HTMLTextAreaElement', 'HTMLInputElement']) vi.stubGlobal(name, class extends El {});
  vi.stubGlobal('document', { querySelector: () => null });
  vi.stubGlobal('window', { addEventListener: (type: string, fn: (e: object) => void) => (on[type] = fn) });
  keys = await import('./useDictationKeys');
});
const owns = (el: El) => keys.ownsEnter(el as unknown as EventTarget);
const blocked = (target: El) => keys.enterBlocked({ repeat: false, isComposing: false, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, target: target as unknown as EventTarget });

const trigger = (expanded: string) => new El('button', ['btn', 'popover-trigger'], { 'aria-expanded': expanded }, new El('div', ['popover'], { 'data-popover': '' }));

describe('Enter after the check', () => {
  it('opens what Tab went to: a missed place, "Thử lại" after an AI error, a link button, a menu of the bar', () => {
    expect(owns(new El('button', ['snd-head'], { 'aria-expanded': 'false' }))).toBe(true);
    expect(owns(new El('button', ['btn', 'btn-sm'], {}, new El('div', ['callout', 'ai-error'])))).toBe(true);
    expect(owns(new El('button', ['link-btn']))).toBe(true);
    expect(owns(trigger('false'))).toBe(true);
    // a word of the sentence, the small ▶ of an opened place
    expect(owns(new El('button', ['say-w']))).toBe(true);
    expect(owns(new El('button', ['play-btn', 'play-bare']))).toBe(true);
  });

  it('goes on from a listen key, and from a fold that was clicked, until Tab is pressed', () => {
    expect(owns(new El('button', ['play-key']))).toBe(false);
    const fold = new El('button', ['snd-head']);
    on.pointerdown({ target: fold });
    expect(owns(fold)).toBe(false);
    // "Phím tắt" opened with "?" and closed: the focus is back on the fold, which was still clicked, not reached
    on.keydown({ key: '?' });
    on.keydown({ key: 'Escape' });
    expect(owns(fold)).toBe(false);
    on.keydown({ key: 'Tab' });
    expect(owns(fold)).toBe(true);
  });

  it("is not the page's inside an open popover, and is from the button of a closed one", () => {
    expect(blocked(trigger('true'))).toBe(true);
    expect(blocked(trigger('false'))).toBe(false);
  });
});
