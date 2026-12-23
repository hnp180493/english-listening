import { beforeAll, expect, it, vi } from 'vitest';

class El {
  tagName = 'BUTTON';
  isContentEditable = false;
  readonly expanded: string | null;
  constructor(expanded: string | null = null) {
    this.expanded = expanded;
  }
  matches(sel: string) {
    return this.expanded !== null && sel.includes(`.popover-trigger[aria-expanded="${this.expanded}"]`);
  }
  closest(sel: string) {
    return this.expanded !== null && sel.includes('[data-popover]') ? this : null;
  }
}
const press = (target: El, o: object = {}) => ({ key: '2', target, repeat: false, defaultPrevented: false, ctrlKey: false, altKey: false, metaKey: false, ...o }) as unknown as KeyboardEvent;

let ignoreKey: typeof import('./keys').ignoreKey;
beforeAll(async () => {
  vi.stubGlobal('Element', El);
  vi.stubGlobal('HTMLElement', El);
  vi.stubGlobal('document', { querySelector: () => null });
  ({ ignoreKey } = await import('./keys'));
});

it('the digit that graded the card before does not also answer this one', () => {
  expect(ignoreKey(press(new El()))).toBe(false);
  expect(ignoreKey(press(new El(), { defaultPrevented: true }))).toBe(true);
});

it("the card's keys work with the focus on the button of a closed popover, not of an open one", () => {
  expect(ignoreKey(press(new El('false')))).toBe(false);
  expect(ignoreKey(press(new El('true')))).toBe(true);
});
