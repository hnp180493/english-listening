// The popover opened and closed as the learner does it, with a small stand-in for React's hooks and the page (no DOM
// here): who has the keyboard afterwards.
import { isValidElement, type MouseEvent, type PointerEvent, type ReactElement, type ReactNode } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';

const H = vi.hoisted(() => {
  class El {
    isConnected = true;
    offsetParent = {};
    readonly tagName: string;
    readonly parent: El | null;
    constructor(tagName: string, parent: El | null = null) {
      this.tagName = tagName;
      this.parent = parent;
    }
    closest() {
      return null;
    }
    contains(el: El | null): boolean {
      return !!el && (el === this || this.contains(el.parent));
    }
    focus() {
      if (this.isConnected) doc.activeElement = this;
    }
    blur() {
      if (doc.activeElement === this) doc.activeElement = doc.body;
    }
  }
  const body = new El('BODY');
  const doc = { body, documentElement: null, activeElement: body, addEventListener: () => {}, removeEventListener: () => {}, getElementById: (): El | null => null };
  const h = { El, doc, slots: [] as { v?: unknown; deps?: unknown[] }[], i: 0, effects: [] as (() => void)[], onKey: null as null | ((e: object) => void) };
  Object.assign(globalThis, {
    document: Object.assign(doc, { body: Object.assign(body, { style: {} }) }),
    HTMLElement: El,
    Element: El,
    window: { addEventListener: (type: string, fn: (e: object) => void) => type === 'keydown' && (h.onKey = fn), removeEventListener: () => {} },
  });
  return h;
});
vi.mock('react', async (orig) => {
  const slot = () => (H.slots[H.i++] ??= {});
  const memo = (fn: () => unknown, deps: unknown[]) => {
    const s = slot();
    if (!s.deps || deps.some((x, k) => !Object.is(x, s.deps![k]))) Object.assign(s, { v: fn(), deps });
    return s.v;
  };
  return {
    ...(await orig<object>()),
    useId: () => 'id',
    useRef: (v: unknown) => memo(() => ({ current: v }), []),
    useCallback: (fn: unknown, deps: unknown[]) => memo(() => fn, deps),
    useState: (v: unknown) => {
      const s = slot();
      if (!('v' in s)) s.v = v;
      return [s.v, (n: unknown) => (s.v = n)];
    },
    useLayoutEffect: () => {},
    useEffect: (fn: () => void, deps?: unknown[]) => {
      const s = slot();
      if (s.deps && deps && deps.every((x, k) => Object.is(x, s.deps![k]))) return;
      s.deps = deps;
      H.effects.push(fn);
    },
  };
});
const { default: Popover } = await import('./Popover');

const { El, doc } = H;
type Button = ReactElement<{ onPointerDown: (e: PointerEvent) => void; onClick: (e: MouseEvent) => void; ref: { current: unknown } }>;
let trigger: InstanceType<typeof El>;
let field: InstanceType<typeof El>;

function find(node: ReactNode, test: (p: Record<string, unknown>) => boolean): ReactElement<never> | null {
  if (Array.isArray(node)) return node.reduce<ReactElement<never> | null>((a, n) => a ?? find(n, test), null);
  if (!isValidElement<Record<string, unknown>>(node)) return null;
  return test(node.props) ? (node as ReactElement<never>) : find(node.props.children as ReactNode, test);
}
/** Draws the popover, gives the refs their elements and runs the effects; `open`: its panel is there. */
function draw() {
  H.i = 0;
  const tree = Popover({ trigger: 'x', title: 'Phím tắt', children: 'keys', hotkey: '?' });
  const button = find(tree, (p) => 'aria-haspopup' in p) as unknown as Button;
  const panel = find(tree, (p) => p.role === 'dialog') as unknown as Button | null;
  button.props.ref.current = trigger;
  if (panel) panel.props.ref.current = new El('DIV');
  panelRef = panel?.props.ref ?? panelRef;
  if (!panel && panelRef) panelRef.current = null;
  for (const fn of H.effects.splice(0)) fn();
  return { button: button.props, open: !!panel };
}
let panelRef: { current: unknown } | null = null;

const click = (pointerType: string | null) => {
  const { button } = draw();
  if (pointerType) {
    button.onPointerDown({ pointerType } as PointerEvent);
    trigger.focus(); // what a press does by itself
  }
  button.onClick({ detail: pointerType ? 1 : 0, currentTarget: trigger } as unknown as MouseEvent);
  return draw().open;
};
const key = () => {
  draw();
  H.onKey!({ key: '?', target: doc.activeElement, preventDefault: () => {} });
  return draw().open;
};

beforeEach(() => {
  H.slots.length = 0;
  panelRef = null;
  trigger = new El('BUTTON');
  field = new El('TEXTAREA');
  doc.getElementById = () => trigger;
  doc.activeElement = doc.body as never;
});

it('"?" and "?" again: the keyboard is where it was, on nothing when nothing had it', () => {
  expect(key()).toBe(true);
  expect(key()).toBe(false);
  expect(doc.activeElement).toBe(doc.body);
  const heading = new El('H2');
  heading.focus();
  expect(key()).toBe(true);
  expect(key()).toBe(false);
  expect(doc.activeElement).toBe(heading);
});

it('a mouse click opens it, a second one closes it: back in the answer box the press took the cursor from', () => {
  field.focus();
  expect(click('mouse')).toBe(true);
  expect(click('mouse')).toBe(false);
  expect(doc.activeElement).toBe(field);
});

it('a tap goes back to the trigger, not to the answer box: the phone keyboard stays down', () => {
  field.focus();
  expect(click('touch')).toBe(true);
  expect(click('touch')).toBe(false);
  expect(doc.activeElement).toBe(trigger);
});

it('opened from the trigger with Enter, the trigger has the keyboard again', () => {
  trigger.focus();
  expect(click(null)).toBe(true);
  expect(click(null)).toBe(false);
  expect(doc.activeElement).toBe(trigger);
});
