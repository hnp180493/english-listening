// The keys of the practice pages pressed on the pages themselves, run by a tiny stand-in for React's hooks and for the
// window (no DOM here): a key does what the list says, wherever a click left the focus, and nothing listed is dead.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Shortcut } from '../components/ShortcutsHelp';
import type { ShortcutAction } from '../core/shortcuts';

interface Slot {
  v?: unknown;
  deps?: unknown[];
  effect?: boolean;
}
type Listener = { fn: (e: object) => void; capture: boolean };

const H = vi.hoisted(() => {
  const h = {
    slots: [] as Slot[],
    i: 0,
    effects: [] as (() => void)[],
    dirty: false,
    on: {} as Record<string, Listener[]>,
    box: null as unknown,
    speak: null as unknown as (...a: unknown[]) => Promise<void>,
    stopSpeaking: null as unknown as () => void,
    navigate: null as unknown as (...a: unknown[]) => void,
    tts: true,
    params: {} as Record<string, string>,
    rec: {} as Record<string, unknown>,
    line: {} as Record<string, unknown>,
  };
  /** An element as far as the key handlers look at one: its tag, classes, attributes and what it is in. */
  class Node_ {
    isConnected = true;
    isContentEditable = false;
    readOnly = false;
    disabled = false;
    tag: string;
    cls: string[];
    attrs: Record<string, string>;
    parent: Node_ | null;
    focus = () => {};
    constructor(tag = 'button', cls: string[] = [], parent: Node_ | null = null, attrs: Record<string, string> = {}) {
      this.tag = tag;
      this.cls = cls;
      this.parent = parent;
      this.attrs = attrs;
    }
    get tagName() {
      return this.tag.toUpperCase();
    }
    contains(n: Node_ | null): boolean {
      return !!n && (n === this || this.contains(n.parent));
    }
    matches(sel: string): boolean {
      return sel.split(',').some((part) => {
        const s = part.trim();
        const tag = /^[a-z]+/.exec(s)?.[0];
        return (
          (!tag || tag === this.tag) &&
          [...s.matchAll(/\.([\w-]+)/g)].every((m) => this.cls.includes(m[1])) &&
          [...s.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)].every((m) => m[1] in this.attrs && (m[2] === undefined || this.attrs[m[1]] === m[2]))
        );
      });
    }
    closest(sel: string): Node_ | null {
      return this.matches(sel) ? this : (this.parent?.closest(sel) ?? null);
    }
  }
  class Area extends Node_ {}
  const store = new Map<string, string>();
  const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  const window = {
    localStorage,
    addEventListener: (type: string, fn: (e: object) => void, o?: boolean | { capture?: boolean }) => (h.on[type] ??= []).push({ fn, capture: o === true || (typeof o === 'object' && !!o.capture) }),
    removeEventListener: (type: string, fn: (e: object) => void) => (h.on[type] = (h.on[type] ?? []).filter((l) => l.fn !== fn)),
    dispatchEvent: () => true,
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
    matchMedia: (q: string) => ({ matches: q === '(pointer: fine)', addEventListener: () => {}, removeEventListener: () => {} }),
    scrollTo: () => {},
    location: { hash: '', href: 'http://localhost/', protocol: 'http:', search: '' },
  };
  const body = new Node_('body');
  const document = { body, documentElement: new Node_('html'), get activeElement() { return h.box; }, querySelector: () => null, addEventListener: () => {}, removeEventListener: () => {} };
  const none = class extends Node_ {};
  Object.assign(globalThis, { window, document, localStorage, Element: Node_, HTMLElement: Node_, Node: Node_, HTMLTextAreaElement: Area, HTMLInputElement: none, HTMLSelectElement: none, HTMLButtonElement: none, requestAnimationFrame: () => 0 });
  return Object.assign(h, { Node_, Area, body });
});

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
    if (s.effect && same(s.deps, deps)) return;
    Object.assign(s, { deps, effect: true });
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
    useContext: () => null,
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
vi.mock('../core/tts', async (orig) => ({
  ...(await orig<object>()),
  speak: (...a: unknown[]) => H.speak(...a),
  stopSpeaking: () => H.stopSpeaking(),
  ttsSupported: () => H.tts,
  useSpeechPending: () => false,
}));
vi.mock('../core/nav', async (orig) => ({ ...(await orig<object>()), navigate: (...a: unknown[]) => H.navigate(...a), useRoute: () => ({ name: 'shadowing', params: H.params }) }));
vi.mock('./shadowing/useRecorder', () => ({ useShadowRecorder: () => H.rec }));
vi.mock('./shadowing/useClipPlayer', () => ({ useClipPlayer: () => ({ playing: false, play: async () => {}, stop: () => {} }) }));
vi.mock('./media/useLinePlayer', () => ({ useLinePlayer: () => H.line }));
vi.mock('./media/listenAutoLog', () => ({ useListenAutoLog: () => {} }));

const { default: Segmented } = await import('../components/Segmented');
const { default: Exercise } = await import('./dictation/Exercise');
const { default: ClozeExercise } = await import('./dictation/ClozeExercise');
const { default: ListenKeys } = await import('./dictation/ListenControls');
const { default: DrillCard } = await import('./drill/DrillCard');
const { default: DictationPanel } = await import('./media/DictationPanel');
const { default: PlayerView } = await import('./media/PlayerView');
const { default: RoundView } = await import('./pairs/RoundView');
const { default: KeysSection } = await import('./settings/KeysSection');
const { default: PracticePanel } = await import('./shadowing/PracticePanel');
const { default: ShadowingPage } = await import('./shadowing/ShadowingPage');
const { default: SourcePicker } = await import('./shadowing/SourcePicker');
const { default: ActivityCalendar } = await import('./stats/ActivityCalendar');
const { decode } = await import('../core/decoder');
const { CHUNKS } = await import('../data/chunks');
const { SENTENCES } = await import('../data/sentences');

type El = ReactElement<Record<string, unknown>>;
type Fn = (...a: unknown[]) => unknown;
type Fake = InstanceType<typeof H.Node_>;
/** Everything drawn, what a dock or a session is given beside its children too. */
const elements = (n: unknown): El[] =>
  Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...['children', 'help', 'over', 'under', 'tools'].flatMap((p) => elements((n as El).props[p]))] : [];

/** The page, drawn again until nothing changes. `props` are read at every draw. */
function open(component: unknown, props: object = {}) {
  H.slots = [];
  const draw = (): El[] => {
    let out: unknown;
    do {
      H.dirty = false;
      H.i = 0;
      out = (component as Fn)(props);
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return elements(out);
  };
  draw();
  return {
    draw,
    find: (test: (p: Record<string, unknown>) => boolean) => draw().find((e) => test(e.props))!.props as Record<string, Fn>,
    help: () => {
      const p = draw().find((e) => 'shared' in e.props || (Array.isArray(e.props.items) && 'look' in e.props))!.props;
      return { shared: (p.shared ?? []) as ShortcutAction[], keys: ((p.items ?? []) as Shortcut[]).map((s) => s.keys.join('+')), note: p.note as string | undefined };
    },
  };
}

/** One event on the window: what is captured first. True = its default (a button's own press) was prevented. */
function fire(type: string, e: Record<string, unknown>): boolean {
  let stopped = false;
  const ev = { repeat: false, isComposing: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, code: '', target: H.body, defaultPrevented: false, stopPropagation: () => (stopped = true), ...e };
  const full = Object.assign(ev, { preventDefault: () => (ev.defaultPrevented = true) });
  for (const capture of [true, false]) for (const l of [...(H.on[type] ?? [])]) if (l.capture === capture && !(stopped && !capture)) l.fn(full);
  return full.defaultPrevented;
}
const press = (key: string, target: Fake = H.body, over: object = {}) => fire('keydown', { key, target, ...over });
const CTRL_SPACE = { code: 'Space', ctrlKey: true };
/** The mouse goes down on a button: the focus stays there. */
const click = (target: Fake) => fire('pointerdown', { target, pointerType: 'mouse' });
const tabTo = (target: Fake) => press('Tab', target);
/** A press on a button's own handler. */
const plainKey = (key: string, over: object = {}) => ({ key, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, preventDefault: vi.fn(), stopPropagation: () => {}, ...over });

const speak = vi.fn(() => new Promise<void>(() => {})); // (it goes on speaking)
const stopSpeaking = vi.fn();
const navigate = vi.fn();
beforeEach(() => {
  vi.useFakeTimers({ now: 1_800_000_000_000 });
  vi.clearAllMocks();
  Object.assign(H, { speak, stopSpeaking, navigate, tts: true, params: {}, box: null });
});
afterEach(() => {
  vi.useRealTimers();
  for (const s of H.slots) if (s.effect) (s.v as (() => void) | undefined)?.();
});

describe('Phân biệt âm', () => {
  const props = {
    round: { index: 0, queue: [{}, {}] },
    question: { answer: 0 },
    item: { options: ['I can do it.', "I can't do it."], cue: 'x' },
    answer: null,
    onChoose: vi.fn(),
    onNext: vi.fn(),
  };

  it('"Nghe lại" while the sentence plays says it from the start; the button stops it', () => {
    const page = open(RoundView, props);
    vi.advanceTimersByTime(300);
    page.draw();
    expect(speak).toHaveBeenCalledTimes(1); // by itself
    for (const [i, [key, over]] of ([[' ', CTRL_SPACE], ['r', {}], ['Enter', {}]] as const).entries()) {
      press(key, H.body, over);
      page.draw();
      expect(speak).toHaveBeenCalledTimes(i + 2);
    }
    press('s');
    page.draw();
    press('s');
    page.draw();
    expect(speak).toHaveBeenCalledTimes(6);
    expect(stopSpeaking).not.toHaveBeenCalled();
    page.find((p) => p.label === 'Chậm').onToggle();
    expect(stopSpeaking).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(6);
  });

  it('after the answer Space is "Câu tiếp" too from "Nghe" clicked to hear it again; reached with Tab it presses "Nghe"', () => {
    open(RoundView, { ...props, answer: { answer: 0, choice: 0, correct: true } });
    const nghe = new H.Node_('button', ['dock-key']);
    click(nghe);
    expect(press(' ', nghe)).toBe(true);
    expect(props.onNext).toHaveBeenCalledTimes(1);
    tabTo(nghe);
    expect(press(' ', nghe)).toBe(false);
    const next = new H.Node_('button', ['btn', 'dock-main']);
    click(next);
    expect(press(' ', next)).toBe(false); // it presses itself: not twice
    expect(props.onNext).toHaveBeenCalledTimes(1);
  });

  it('before the answer Space on a button clicked presses it', () => {
    open(RoundView, props);
    const nghe = new H.Node_('button', ['dock-key']);
    click(nghe);
    expect(press(' ', nghe)).toBe(false);
  });
});

describe('Nói nhại', () => {
  const sentence = SENTENCES[0];
  const props = { source: { kind: 'sentence', itemId: sentence.id, text: sentence.text, focus: [] }, item: undefined, nextId: 'next', firstTime: false, blind: false, onStage: () => {}, onSaved: () => {} };
  const rec = { phase: 'idle', outcome: null, canRecord: true, canRecognize: false, interim: '', error: null, notice: null, toggle: () => {}, stop: () => {} };
  const take = { ...rec, phase: 'done', outcome: { transcript: '', audioUrl: 'blob:x', usedRecognition: false, recognitionError: null } };
  const dock = new H.Node_('div', ['sess-dock']);
  const key = new H.Node_('button', ['dock-key'], dock);

  it('after a take, Enter is "Câu tiếp" also from "Nghe mình" clicked to compare', () => {
    H.rec = take;
    open(PracticePanel, props);
    vi.advanceTimersByTime(1000);
    click(key);
    expect(press('Enter', key)).toBe(true);
    expect(navigate).toHaveBeenCalledWith('shadowing', { id: 'next' });
  });

  it('opened from a video line, the next step is back to the video, also where another sentence could follow', () => {
    H.rec = take;
    open(PracticePanel, { ...props, back: { id: 'media', params: { id: 'v1' }, href: '#/media?id=v1', label: 'Quay lại video' } });
    vi.advanceTimersByTime(1000);
    click(key);
    expect(press('Enter', key)).toBe(true);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('media', { id: 'v1' });
  });

  it('a button reached with Tab keeps its Enter ("Nói lại", a grade)', () => {
    H.rec = take;
    open(PracticePanel, props);
    vi.advanceTimersByTime(1000);
    click(key);
    tabTo(key);
    expect(press('Enter', key)).toBe(false);
    click(H.body); // the scrollbar dragged to see the comparison: the focus stays where Tab put it
    expect(press('Enter', key)).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('before a take Enter on "Nghe mẫu" plays it again', () => {
    H.rec = rec;
    open(PracticePanel, props);
    vi.advanceTimersByTime(1000);
    click(key);
    expect(press('Enter', key)).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('lists only the keys that work on this sentence and in this browser', () => {
    const w = window as unknown as Record<string, unknown>;
    w.SpeechRecognition = class {};
    H.params = { id: sentence.id };
    expect(open(ShadowingPage).help()).toMatchObject({ shared: ['replay', 'slow', 'careful', 'skip'], keys: ['R', 'Enter'] });
    H.params = { text: 'I typed this one myself.' }; // nothing comes after it
    expect(open(ShadowingPage).help()).toMatchObject({ shared: ['replay', 'slow', 'careful'], keys: ['R'] });
    H.params = { text: 'I typed this one myself.', back: 'media?id=v1' };
    expect(open(ShadowingPage).help()).toMatchObject({ shared: ['replay', 'slow', 'careful'], keys: ['R', 'Enter'] });
    H.params = { text: 'I typed this one myself.' };
    delete w.SpeechRecognition; // no microphone in this test either
    expect(open(ShadowingPage).help().keys).toEqual([]);
    H.tts = false;
    expect(open(ShadowingPage).help().shared).toEqual([]);
  });
});

describe('Video thật', () => {
  const units = [
    { text: 'Turn it off.', start: 0, end: 2 },
    { text: 'Pick it up.', start: 2, end: 4 },
  ];
  const item = { id: 'v', kind: 'youtube', youtubeId: 'abc', title: 'A video', createdAt: 1, units, progress: { unitIndex: 0, done: [0], scores: {} } };
  const prefs = { speed: 1, autoLoop: false, showSubs: true, mode: 'watch' };
  const line = () => ({ index: 1, ready: true, playing: true, slow: false, heard: true, error: null, play: vi.fn(), toggle: vi.fn(), stop: vi.fn(), goTo: vi.fn(), playAll: vi.fn(), setSpeed: vi.fn(), listenInfo: vi.fn(), surface: {} });

  it('Space plays / stops also after a click on a line or "Câu sau"; a button reached with Tab keeps it', () => {
    const player = (H.line = line());
    open(PlayerView, { item, prefs });
    for (const area of ['media-lines', 'media-keys']) {
      const button = new H.Node_('button', [], new H.Node_('div', [area]));
      player.toggle.mockClear();
      click(button);
      expect(press(' ', button)).toBe(true);
      expect(fire('keyup', { key: ' ', target: button })).toBe(true); // Firefox presses the button here
      expect(player.toggle).toHaveBeenCalledTimes(1);
      tabTo(button);
      expect(press(' ', button)).toBe(false);
      expect(fire('keyup', { key: ' ', target: button })).toBe(false);
      expect(player.toggle).toHaveBeenCalledTimes(1);
    }
    const other = new H.Node_('button', ['link-btn']);
    click(other);
    expect(press(' ', other)).toBe(false);
  });

  it('Space plays / stops also after a click on "Câu chưa xong", which may stay to jump once more', () => {
    const player = (H.line = { ...line(), index: 0 });
    const page = open(PlayerView, { item: { ...item, units: [...units, ...units, ...units], progress: { unitIndex: 0, done: [0, 1], scores: {} } }, prefs });
    const button = new H.Node_('button', String(page.find((p) => p.title === 'Nhảy tới câu chưa xong gần nhất').className).split(' '));
    click(button);
    expect(press(' ', button)).toBe(true);
    expect(player.toggle).toHaveBeenCalledTimes(1);
  });

  it('the end of a dictation lists only the key that works there', () => {
    const player = (H.line = line());
    const page = open(PlayerView, { item, prefs: { ...prefs, mode: 'dictation' } });
    expect(page.help().shared).toContain('replay');
    expect(page.help().keys).toContain('Enter');
    press(']', H.body, { code: 'BracketRight', ctrlKey: true }); // the last line, the only one not done
    expect(page.help()).toEqual({ shared: [], keys: ['←'], note: undefined });
    press('ArrowLeft');
    expect(player.goTo).toHaveBeenCalledWith(1);
  });

  it('the list of a YouTube video says how to get the keys back from the picture', () => {
    H.line = line();
    expect(open(PlayerView, { item, prefs }).help().note).toContain('bấm ra ngoài');
    expect(open(PlayerView, { item: { ...item, kind: 'file', youtubeId: undefined }, prefs }).help().note).not.toContain('bấm ra ngoài');
  });

  it('"Gợi ý" and the listen keys give the cursor back to the answer box', () => {
    const text = 'Turn it off.';
    const page = open(DictationPanel, { text, decoded: decode(text), player: line(), onChecked: () => {}, onRetry: () => {}, onNext: () => {}, options: null });
    const box = new H.Area('textarea');
    box.focus = vi.fn();
    (page.find((p) => 'inputRef' in p).inputRef as unknown as { current: unknown }).current = box;
    for (const label of ['Nghe', 'Chậm']) {
      vi.mocked(box.focus).mockClear();
      H.box = box;
      click(new H.Node_());
      page.find((p) => p.label === label).onToggle();
      expect(box.focus).toHaveBeenCalledTimes(1);
      tabTo(new H.Node_());
      page.find((p) => p.label === label).onToggle();
      expect(box.focus).toHaveBeenCalledTimes(1); // the keyboard stays on the button
      H.box = new H.Node_('iframe'); // a click on the picture ("no sound? click the video once") took the cursor away
      click(new H.Node_());
      page.find((p) => p.label === label).onToggle();
      expect(box.focus).toHaveBeenCalledTimes(2);
    }
    vi.mocked(box.focus).mockClear();
    page.find((p) => p.className === 'link-btn' && elements(p.children).length > 0 && String(p.children).includes('Gợi ý')).onClick();
    expect(box.focus).toHaveBeenCalledTimes(1); // that button is gone, whoever pressed it
  });
});

describe('Cụm từ', () => {
  it('a click on "Nghe cụm" or "Trong câu" gives the cursor back to the answer box', () => {
    const page = open(DrillCard, { chunk: CHUNKS[0], kind: 'type', showIpa: false, autoPlay: false, onGrade: () => {} });
    const box = new H.Area('textarea');
    box.focus = vi.fn();
    H.box = box;
    const button = new H.Node_('button', ['dock-key', 'play-btn']);
    click(button);
    page.find((p) => p.className === 'drill-ex').onClick({ target: button });
    expect(box.focus).toHaveBeenCalledTimes(1);
  });
});

it('the digit that graded a phrase card, held on, is not typed into the next card', () => {
  const onGrade = vi.fn();
  const page = open(DrillCard, { chunk: CHUNKS[0], kind: 'type', showIpa: false, autoPlay: false, onGrade });
  press('Enter', H.body, { shiftKey: true, code: 'Enter' });
  page.draw();
  open(DrillCard, { chunk: CHUNKS[0], kind: 'type', showIpa: false, autoPlay: false, onGrade }).draw(); // (a card still to answer hears it too)
  const box = new H.Area('textarea');
  expect(press('1', H.body, { code: 'Digit1' })).toBe(true);
  expect(onGrade).toHaveBeenCalledTimes(1);
  expect(press('1', box, { code: 'Digit1', repeat: true })).toBe(true);
  // let go, then typed there
  expect(press('1', box, { code: 'Digit1' })).toBe(false);
  expect(press('1', box, { code: 'Digit1', repeat: true })).toBe(false);
});

describe('Chép chính tả: the first sentence, where nothing has the cursor yet', () => {
  const props = { sentence: SENTENCES[0], focus: null, autoPlay: false, focusOnMount: false, onChecked: () => {}, onNext: () => {}, onRetry: () => {}, onSkip: () => {} };
  const nghe = (page: ReturnType<typeof open>) => elements((ListenKeys as Fn)(page.find((p) => 'player' in p && 'go' in p))).find((e) => e.props.label === 'Nghe')!.props as Record<string, Fn>;
  it('a mouse click on "Nghe" puts it in the answer box; a tap does not', () => {
    const page = open(Exercise, props);
    const box = Object.assign(new H.Area('textarea'), { focus: vi.fn() });
    (page.find((p) => 'inputRef' in p).inputRef as unknown as { current: unknown }).current = box;
    click(new H.Node_());
    nghe(page).onToggle();
    expect(box.focus).toHaveBeenCalledTimes(1);
    fire('pointerdown', { target: new H.Node_(), pointerType: 'touch' });
    nghe(page).onToggle();
    expect(box.focus).toHaveBeenCalledTimes(1);
  });
  it('"Điền từ": in the first blank still empty, from "Gợi ý chữ cái đầu" too', () => {
    const page = open(ClozeExercise, props);
    const blanks = page.draw().filter((e) => e.type === 'input').map((e) => {
      const box = Object.assign(new H.Area('textarea'), { focus: vi.fn() });
      (e.props.ref as Fn)(box);
      return box;
    });
    click(new H.Node_());
    nghe(page).onToggle();
    expect(blanks[0].focus).toHaveBeenCalledTimes(1);
    click(new H.Node_());
    page.find((p) => p.className === 'link-btn' && String(p.children).includes('Gợi ý')).onClick({ detail: 1 });
    expect(blanks[0].focus).toHaveBeenCalledTimes(2);
  });
});

describe('the arrows of a group of options', () => {
  const day = (i: number) => ({ day: `2026-12-0${i + 1}`, count: 1, correct: 1, level: 1, future: false, isToday: i === 1 });
  const groups: [string, () => { key: Fn; moved: () => boolean }][] = [
    [
      'Segmented',
      () => {
        const onChange = vi.fn();
        const page = open(Segmented, { ariaLabel: 'x', value: 2, onChange, options: [{ value: 1, label: '1' }, { value: 2, label: '2' }] });
        return { key: page.find((p) => p['aria-checked'] === true).onKeyDown, moved: () => onChange.mock.calls.length > 0 };
      },
    ],
    [
      'the calendar of Tiến độ',
      () => {
        const page = open(ActivityCalendar, { goal: 30, heat: { columns: [{ key: 'a', cells: [day(0)] }, { key: 'b', cells: [day(1)] }] } });
        const picked = () => page.draw().find((e) => e.props.tabIndex === 0 && 'data-heat-index' in e.props)?.props['data-heat-index'];
        const before = picked();
        return { key: (e) => page.find((p) => p.className === 'stats-heat').onKeyDown({ ...(e as object), key: 'Home' }), moved: () => picked() !== before };
      },
    ],
    [
      'the tabs of Nói nhại',
      () => {
        const page = open(SourcePicker, { history: {} });
        const open_ = () => page.draw().find((e) => e.props['aria-selected'] === true)!.props.id;
        const before = open_();
        return { key: page.find((p) => p['aria-selected'] === true).onKeyDown, moved: () => open_() !== before };
      },
    ],
  ];
  it.each(groups)('%s: with Alt or Ctrl they are the browser’s (Alt + ← goes back)', (_name, make) => {
    for (const mod of ['altKey', 'ctrlKey', 'metaKey']) {
      const g = make();
      const e = plainKey('ArrowLeft', { [mod]: true });
      g.key(e);
      expect(e.preventDefault).not.toHaveBeenCalled();
      expect(g.moved()).toBe(false);
    }
    const g = make();
    g.key(plainKey('ArrowLeft'));
    expect(g.moved()).toBe(true);
  });
});

it('recording a new key takes the focus itself: Safari gives a clicked button none', () => {
  const page = open(KeysSection);
  const keys = page.draw().filter((e) => String(e.props.className).includes('set-keys-key'));
  expect(keys.length).toBeGreaterThan(5);
  for (const k of keys) {
    const focus = vi.fn();
    (k.props.onClick as Fn)({ currentTarget: { focus } });
    expect(focus).toHaveBeenCalledTimes(1);
  }
});

it('Ctrl+Space recorded with the keys held on a little: the button is not pressed again', () => {
  const page = open(KeysSection);
  const button = () => page.draw().find((e) => String(e.props.className).includes('set-keys-key'))!.props as Record<string, Fn>;
  const down = (over: object) => {
    const e = { ...plainKey(' ', { code: 'Space', repeat: false, ...over }), nativeEvent: { code: 'Space', key: ' ', ctrlKey: true, altKey: false, metaKey: false, shiftKey: false } };
    button().onKeyDown(e);
    return e.preventDefault.mock.calls.length > 0;
  };
  button().onClick({ currentTarget: { focus: () => {} } });
  expect(down({ ctrlKey: true })).toBe(true);
  expect(button()['aria-pressed']).toBe(false);
  // held on, Ctrl let go first: a plain Space, which would arm the button
  expect(down({ ctrlKey: true, repeat: true })).toBe(true);
  expect(down({ repeat: true })).toBe(true);
  // pressed anew it is the button's own
  expect(down({})).toBe(false);
});

it('a click on the key being recorded cancels it: the press must not blur it first (Safari), or the click records again', () => {
  const page = open(KeysSection);
  const keys = () => page.draw().filter((e) => String(e.props.className).includes('set-keys-key'));
  const down = (i: number) => {
    const preventDefault = vi.fn();
    (keys()[i].props.onMouseDown as Fn)({ preventDefault });
    return preventDefault.mock.calls.length > 0;
  };
  for (const i of [0, keys().length - 1]) {
    const press_ = () => (keys()[i].props.onClick as Fn)({ currentTarget: { focus: () => {} } });
    expect(down(i)).toBe(false);
    press_();
    expect(keys()[i].props['aria-pressed']).toBe(true);
    expect(down(i)).toBe(true);
    press_();
    expect(keys()[i].props['aria-pressed']).toBe(false);
  }
});
