// "Tạo câu bằng AI" pressed for real, run by a tiny stand-in for React's hooks (no DOM here): what is asked of the
// provider (each request is paid for) and which sentences stay on screen. Mocked fetch, a fake key.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { json, mockFetch, stubStorage, type FetchCall } from '../../core/ai/aiTestUtils';
import { _setAiRuntimeForTests } from '../../core/ai/client';
import { createProviderConfig, saveAiConfig } from '../../core/ai/config';
import { clearAiTaskCache } from '../../core/aiTasks';
import AiGenerator from './AiGenerator';

interface Slot {
  v?: unknown;
  deps?: unknown[];
  ran?: boolean;
}
const H = vi.hoisted(() => ({ slots: [] as Slot[], i: 0, effects: [] as (() => void)[], dirty: false }));

vi.mock('react', async (orig) => {
  const slot = (): Slot => (H.slots[H.i++] ??= {});
  const same = (a?: unknown[], b?: unknown[]) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const memo = (fn: () => unknown, deps?: unknown[]) => {
    const s = slot();
    if (!same(s.deps, deps)) Object.assign(s, { v: fn(), deps });
    return s.v;
  };
  const effect = (fn: () => void | (() => void), deps?: unknown[]) => {
    const s = slot();
    if (s.ran && same(s.deps, deps)) return;
    Object.assign(s, { deps, ran: true });
    H.effects.push(() => {
      (s.v as (() => void) | undefined)?.();
      s.v = fn() || undefined;
    });
  };
  return {
    ...(await orig<object>()),
    useId: () => 'id',
    useMemo: memo,
    useCallback: (fn: unknown, deps?: unknown[]) => memo(() => fn, deps),
    useRef: (v: unknown) => memo(() => ({ current: v }), []),
    useSyncExternalStore: (_sub: unknown, get: () => unknown) => get(),
    useState: (init: unknown) => {
      const s = slot();
      if (!('v' in s)) s.v = typeof init === 'function' ? (init as () => unknown)() : init;
      const set = (n: unknown) => {
        const next = typeof n === 'function' ? (n as (x: unknown) => unknown)(s.v) : n;
        if (Object.is(next, s.v)) return;
        s.v = next;
        H.dirty = true;
      };
      return [s.v, set];
    },
    useEffect: effect,
    useLayoutEffect: effect,
  };
});

const render = AiGenerator; // called outside React: the stand-in above keeps its state

interface El {
  type?: unknown;
  key?: string | null;
  props?: Record<string, unknown> & { children?: unknown };
}

/** The form opened anew (its state gone, the kept answers not) over the learner's list. */
function open(existing: string[]) {
  H.slots.length = 0;
  H.effects.length = 0;
  let tree: El = {};
  const now = () => {
    do {
      do {
        H.dirty = false;
        H.i = 0;
        tree = render({ existing, onAdd: () => {}, onClose: () => {} }) as El;
      } while (H.dirty);
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
  };
  const all = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(all) : n && typeof n === 'object' ? [n as El, ...all((n as El).props?.children)] : []);
  const settle = async () => {
    for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
    now();
  };
  now();
  return {
    shown: () => all(tree).filter((e) => e.props?.className === 'ai-gen-item').map((e) => e.key),
    failed: () => all(tree).some((e) => !!e.props && 'onRetry' in e.props),
    level: (v: number) => {
      const seg = all(tree).find((e) => e.props?.ariaLabel === 'Độ khó');
      (seg!.props!.onChange as (v: number) => void)(v);
      now();
    },
    edit: () => {
      const b = all(tree).find((e) => e.props?.className === 'link-btn');
      (b!.props!.onClick as () => void)();
      now();
    },
    cancel: () => {
      const b = all(tree).find((e) => !!e.props && 'onCancel' in e.props);
      (b!.props!.onCancel as () => void)();
      now();
    },
    /** "Tạo câu" / "Tạo lại", without waiting for the answer. */
    press: () => {
      (tree.props!.onSubmit as (e: unknown) => void)({ preventDefault: () => {} });
      now();
    },
    /** A key on the first sentence's checkbox: whether the browser's own answer to it (Enter sends the form) is stopped. */
    keyOnCheckbox: (key: string) => {
      const box = all(tree).find((e) => e.props?.type === 'checkbox');
      const e = { key, preventDefault: vi.fn() };
      (box!.props!.onKeyDown as ((e: unknown) => void) | undefined)?.(e);
      return e.preventDefault.mock.calls.length > 0;
    },
    settle,
  };
}

const A = ['Pick it up and put it on the table.', 'Turn it off and come over here.', 'Can I ask you about it again?', 'Hold on, I have an idea for us.', 'Look at all of these old books.'];
const B = ['Put it on and look at it again.', 'Come in and sit on an empty chair.', 'I found it under an old box.', 'Take it out of an open bag.', 'Is it as easy as it looks?'];
const reply = (items: unknown[]) => json(200, { choices: [{ message: { content: JSON.stringify({ items }) }, finish_reason: 'stop' }] });
const vi_ = (texts: string[]) => texts.map((text) => ({ text, vi: 'Câu này là câu ví dụ.' }));

let calls: FetchCall[];
const answers = (...list: (() => Response)[]) => {
  calls = mockFetch((_c, i) => list[Math.min(i, list.length - 1)]());
};

beforeEach(() => {
  stubStorage();
  clearAiTaskCache();
  _setAiRuntimeForTests({ sleep: async () => {} });
  saveAiConfig({ v: 1, providers: [createProviderConfig('openai', { id: 'o', apiKey: 'fake-key-000000000000' })], defaultTextProvider: 'o' });
});
afterEach(() => {
  clearAiTaskCache();
  vi.unstubAllGlobals();
});

describe('good sentences already paid for are kept', () => {
  it('the repair round fails: the good sentences of the first answer are shown, not the error', async () => {
    answers(() => reply(vi_(A.slice(0, 4))), () => json(401, { error: { message: 'no' } }));
    const g = open([]);
    g.press();
    await g.settle();
    expect(calls).toHaveLength(2);
    expect(g.failed()).toBe(false);
    expect([...g.shown()].sort()).toEqual(A.slice(0, 4).sort());
  });

  it('the first answer has the wrong shape and the repaired one is one sentence short: it is shown', async () => {
    answers(() => reply(A.map((text) => ({ text }))), () => reply(vi_(A.slice(0, 4))));
    const g = open([]);
    g.press();
    await g.settle();
    expect(calls).toHaveLength(2);
    expect(g.failed()).toBe(false);
    expect(g.shown()).toHaveLength(4);
  });

  it('nothing usable: the error is shown', async () => {
    answers(() => reply(vi_(['Xin chào các bạn nhé.'])), () => json(401, { error: { message: 'no' } }));
    const g = open([]);
    g.press();
    await g.settle();
    expect(g.failed()).toBe(true);
    expect(g.shown()).toEqual([]);
  });
});

it('Enter on the checkbox of a sentence sends no request, Space still ticks it', async () => {
  answers(() => reply(vi_(A)));
  const g = open([]);
  g.press();
  await g.settle();
  expect(g.keyOnCheckbox('Enter')).toBe(true);
  expect(g.keyOnCheckbox(' ')).toBe(false);
});

describe('a press asks for new sentences only when the kept ones will not do', () => {
  it('the same settings again: the kept answer is free, until its sentences are in the list', async () => {
    answers(() => reply(vi_(A)), () => reply(vi_(B)));
    let g = open([]);
    g.press();
    await g.settle();
    expect(g.shown()).toHaveLength(5);
    g = open([]); // closed without adding
    g.press();
    await g.settle();
    expect(g.shown()).toHaveLength(5);
    expect(calls).toHaveLength(1);
    g = open(A); // all five were added
    await g.settle();
    expect(calls).toHaveLength(1); // opening the form asks nothing
    g.press();
    await g.settle();
    expect(calls).toHaveLength(2);
    expect([...g.shown()].sort()).toEqual([...B].sort());
  });

  it('a short answer nothing was taken from stays free', async () => {
    answers(() => reply(vi_(A.slice(0, 3))), () => reply(vi_(A.slice(0, 3))), () => reply(vi_(B)));
    let g = open([]);
    g.press();
    await g.settle();
    expect(calls).toHaveLength(2);
    g = open([]);
    g.press();
    await g.settle();
    expect(g.shown()).toHaveLength(3);
    expect(calls).toHaveLength(2);
  });

  it('"Tạo lại" gives new sentences also after other settings were asked for and cancelled', async () => {
    answers(() => reply(vi_(A)), () => reply(vi_(B)), () => reply(vi_(B)));
    const g = open([]);
    g.press();
    await g.settle();
    g.edit();
    g.level(3);
    g.press();
    g.cancel();
    await g.settle();
    g.level(2);
    g.press();
    await g.settle();
    expect(calls).toHaveLength(3);
    expect([...g.shown()].sort()).toEqual([...B].sort());
  });
});
