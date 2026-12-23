import { beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { focusAfterClose, focusNow, inOpenPopover } from './popoverFocus';

const doc = { activeElement: null as El | null, body: null as El | null, documentElement: null as El | null };

/** A node of a small page: what the focus rules read of an element. */
class El {
  isConnected = true;
  focusable = true;
  expanded = '';
  readonly tagName: string;
  readonly parent: El | null;
  readonly marks: string[];
  constructor(tagName: string, parent: El | null = null, marks: string[] = []) {
    this.tagName = tagName;
    this.parent = parent;
    this.marks = marks;
  }
  matches(sel: string) {
    return sel.split(',').some((s) => (s.trim().startsWith('.popover-trigger') ? this.marks.includes('trigger') && s.includes(`"${this.expanded}"`) : this.marks.includes(s.trim())));
  }
  closest(sel: string): El | null {
    return this.matches(sel) ? this : (this.parent?.closest(sel) ?? null);
  }
  contains(el: El | null): boolean {
    return !!el && (el === this || this.contains(el.parent));
  }
  focus() {
    if (this.isConnected && this.focusable) doc.activeElement = this;
  }
  blur() {
    if (doc.activeElement === this) doc.activeElement = doc.body;
  }
}
const html = (el: El) => el as unknown as HTMLElement;

beforeAll(() => {
  vi.stubGlobal('Element', El);
  vi.stubGlobal('document', doc);
});

let trigger: El;
let box: El;
beforeEach(() => {
  doc.body = new El('BODY');
  trigger = new El('BUTTON', new El('DIV', doc.body, ['[data-popover]']), ['trigger']);
  box = new El('TEXTAREA', doc.body);
  doc.activeElement = trigger;
});

it('the keyboard goes back to the answer box it was in before the popover opened', () => {
  focusAfterClose(html(trigger), html(box));
  expect(doc.activeElement).toBe(box);
});

it('with nothing focused before, or that place gone, the trigger does not keep the keyboard: the page has its keys and Enter', () => {
  focusAfterClose(html(trigger), null);
  expect(doc.activeElement).toBe(doc.body);
  for (const change of [{ isConnected: false }, { focusable: false }]) {
    doc.activeElement = trigger;
    focusAfterClose(html(trigger), html(Object.assign(new El('BUTTON', doc.body), change)));
    expect(doc.activeElement).toBe(doc.body);
  }
});

it('opened from the trigger itself with a key, the trigger has the keyboard again', () => {
  focusAfterClose(html(trigger), html(trigger));
  expect(doc.activeElement).toBe(trigger);
});

it('a popover inside a sheet never puts the keyboard outside that sheet', () => {
  const sheet = new El('DIV', doc.body, ['[role="dialog"]']);
  const inside = new El('BUTTON', new El('DIV', sheet, ['[data-popover]']), ['trigger']);
  for (const from of [box, null]) {
    focusAfterClose(html(inside), from && html(from));
    expect(doc.activeElement).toBe(sheet);
  }
  sheet.focusable = false;
  doc.activeElement = new El('DIV', inside.parent); // the panel
  focusAfterClose(html(inside), html(box));
  expect(doc.activeElement).toBe(inside);
});

it('the page itself and a video frame are not a place to go back to', () => {
  for (const el of [null, doc.body, new El('IFRAME', doc.body)]) {
    doc.activeElement = el;
    expect(focusNow()).toBeNull();
  }
  doc.activeElement = box;
  expect(focusNow()).toBe(box);
});

it('only an open popover keeps its keys: the button of a closed one is on the page', () => {
  trigger.expanded = 'true';
  expect(inOpenPopover(html(trigger))).toBe(true);
  expect(inOpenPopover(html(new El('INPUT', trigger.parent)))).toBe(true);
  trigger.expanded = 'false';
  expect(inOpenPopover(html(trigger))).toBe(false);
  expect(inOpenPopover(html(box))).toBe(false);
  expect(inOpenPopover(null)).toBe(false);
});
