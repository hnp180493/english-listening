// The counter's and the case's panels, the scenes of love and the listening scenes pressed for real, by a tiny stand-in for React's hooks (no DOM here) over a voice
// that, like the real one (core/tts.ts), also settles the promise of a playback that is cut short.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CafeOrder } from '../../../core/town/cafeTypes';
import { TOWN_CASES } from '../../../data/cases';
import { CAFE_ALL_ORDERS } from '../../../data/townCafe';
import { dictationAudio } from '../../dictation/decodeCache';
import CafePanel from './CafePanel';
import CasePanel from './CasePanel';
import DramaFlow from '../romance/DramaFlow';
import StoryChat from '../romance/StoryChat';
import CgCinema from '../cg/CgCinema';
import ShiftPanel from '../city/ShiftPanel';
import SceneFlow from '../scenes/SceneFlow';
import { useGiftState } from '../friends/useCanGift';
import AssetsPanel from '../assets/AssetsPanel';
import CgViewer from '../cg/CgViewer';
import HospitalPanel from '../city/HospitalPanel';
import { HomeArrange } from '../home/HomeDecor';
import { KEYS, STORAGE_PREFIX } from '../../../core/storage';
import { crashNow, finishVisit } from '../../../core/town/accidentStore';
import { addEarned } from '../../../core/town/progress';
import { commitTown, loadTownProgress } from '../../../core/town/store';
import { hospitalVisit } from '../../../data/city/hospital';

interface Slot {
  v?: unknown;
  deps?: unknown[];
  effect?: boolean;
}
const H = vi.hoisted(() => ({
  slots: [] as Slot[],
  i: 0,
  effects: [] as (() => void)[],
  dirty: false,
  said: [] as string[],
  end: null as null | (() => void),
  start: null as null | (() => void),
  orders: [] as unknown[],
  level: 1,
  giftedUntil: 0,
}));

vi.mock('react', async (orig) => {
  const slot = (): Slot => (H.slots[H.i++] ??= {});
  const same = (a?: unknown[], b?: unknown[]) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const memo = (fn: () => unknown, deps?: unknown[]) => {
    const s = slot();
    if (!same(s.deps, deps)) Object.assign(s, { v: fn(), deps });
    return s.v;
  };
  return {
    ...(await orig<object>()),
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
    useEffect: (fn: () => void | (() => void), deps?: unknown[]) => {
      const s = slot();
      if (s.effect && same(s.deps, deps)) return;
      Object.assign(s, { deps, effect: true });
      H.effects.push(() => {
        (s.v as (() => void) | undefined)?.();
        s.v = fn() || undefined;
      });
    },
  };
});
vi.mock('../../../core/tts', async (orig) => {
  const stopSpeaking = () => {
    const end = H.end;
    H.end = null;
    end?.();
  };
  return {
    ...(await orig<object>()),
    warmSpeech: () => undefined,
    stopSpeaking,
    speak: (text: string, o: { onStart?: () => void } = {}) => {
      stopSpeaking();
      H.said.push(text);
      H.start = () => o.onStart?.();
      return new Promise<void>((r) => {
        H.end = r;
      });
    },
  };
});
// (the button Tab went to: ../stageKeys.test.ts has the watching itself)
vi.mock('../talkKeys', async (orig) => ({ ...(await orig<object>()), enterGoesOn: (t: unknown) => t !== TABBED }));
vi.mock('react-dom', async (orig) => ({ ...(await orig<object>()), createPortal: (n: unknown) => n }));
vi.mock('../../../components/useShortcuts', () => ({ useShortcuts: () => undefined }));
vi.mock('../../../core/town/jobsStore', async (orig) => ({ ...(await orig<object>()), speechLevelNow: () => H.level }));
vi.mock('../../../core/town/friendship', async (orig) => ({ ...(await orig<object>()), giftedToday: (_p: unknown, _id: string, now: number) => now < H.giftedUntil }));
vi.mock('../sfx', () => ({ playSfx: () => undefined }));
vi.mock('../../../core/town/cafe', async (orig) => ({ ...(await orig<object>()), nextOrder: () => H.orders.shift() ?? null }));
vi.mock('../../../core/town/casesStore', () => ({
  useTownCases: () => STORED,
  finishChapter: () => ({ xu: 0, bond: 0, closed: false }),
}));

/** The first chapter of the first case was solved long ago: its second one is open, the first can be heard again. */
const STORED = { version: 1, done: { [TOWN_CASES[0].id]: { '0': { at: 1, stars: 3 } } } };

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);
const text = (n: unknown): string => {
  if (Array.isArray(n)) return n.map(text).join('');
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (!isValidElement(n)) return '';
  const p = (n as El).props;
  return Array.isArray(p.labels) ? String(p.labels[p.show as number]) : text(p.children);
};

const TABBED = vi.hoisted(() => ({}));
let keys = new Set<(e: unknown) => void>();

/** A panel on the screen: its buttons are pressed by what they say. */
function open(Panel: (p: never) => unknown, more: object = {}) {
  const props = { onReward: () => undefined, sound: false, onClose: () => undefined, ...more };
  let tree: unknown;
  const now = () => {
    do {
      H.dirty = false;
      H.i = 0;
      tree = Panel(props as never);
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return elements(tree);
  };
  now();
  const buttons = () => now().filter((e) => e.type === 'button');
  const press = (b: El | undefined) => {
    expect(b, 'the button').toBeDefined();
    expect(!!b!.props.disabled, `${text(b)} is disabled`).toBe(false);
    (b!.props.onClick as () => void)();
    now();
  };
  return {
    props,
    all: now,
    shown: () => (now(), text(tree)),
    buttons,
    press,
    tap: (label: string, nth = 0) => press(buttons().filter((b) => text(b) === label)[nth]),
    main: () => buttons().find((b) => String(b.props.className).includes('btn-primary')),
    /** The voice comes to the end of its line. */
    voiceEnds: async () => {
      const end = H.end;
      H.end = null;
      end?.();
      await vi.advanceTimersByTimeAsync(0);
      now();
    },
    wait: async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      now();
    },
    /** A key pressed; whether something took it. */
    key: (k: string, target: unknown = null) => {
      let took = false;
      keys.forEach((f) => f({ key: k, target, preventDefault: () => (took = true) }));
      now();
      return took;
    },
    close: () => H.slots.forEach((s) => s.effect && (s.v as (() => void) | undefined)?.()),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  keys = new Set();
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, said: [], end: null, start: null, orders: [], level: 1, giftedUntil: 0 });
  vi.stubGlobal('window', {
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => undefined,
    localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    addEventListener: (type: string, f: (e: unknown) => void) => type === 'keydown' && keys.add(f),
    removeEventListener: (_type: string, f: (e: unknown) => void) => keys.delete(f),
  });
  vi.stubGlobal('document', { hidden: false, addEventListener: () => undefined, removeEventListener: () => undefined });
  vi.stubGlobal('HTMLElement', class {});
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Phụ quầy cà phê: hearing an order again', () => {
  const plain = CAFE_ALL_ORDERS.find((o) => !o.then)!;
  const next = CAFE_ALL_ORDERS.find((o) => !o.then && o !== plain)!;
  const changed = CAFE_ALL_ORDERS.find((o) => o.then)!;
  const sound = (o: CafeOrder) => dictationAudio(o).connected;
  const correction = dictationAudio({ text: changed.then!.text, level: changed.level }).connected;

  it('while it is still being said for the first time lets it be served when the replay ends', async () => {
    H.orders = [plain];
    const p = open(CafePanel as never);
    p.press(p.main());
    p.tap('Nghe lại');
    expect(H.said).toEqual([sound(plain), sound(plain)]);
    await p.voiceEnds();
    p.press(p.buttons().find((b) => String(b.props.className).startsWith('town-cafe-tile')));
    expect(text(p.main())).toBe('Giao');
    expect(p.main()!.props.disabled).toBe(false);
  });

  it('for so long that the patience starts by itself still brings the correction, and the order can be served', async () => {
    H.orders = [changed];
    const p = open(CafePanel as never);
    p.press(p.main());
    for (let k = 0; k < 40 && !H.said.includes(correction); k++) {
      if (H.said[H.said.length - 1] !== correction) p.tap('Nghe lại'); // before the line has ended
      await p.wait(1000);
    }
    expect(H.said.filter((s) => s === correction)).toHaveLength(1);
    await p.voiceEnds();
    p.press(p.buttons().find((b) => String(b.props.className).startsWith('town-cafe-tile')));
    expect(text(p.main())).toBe('Giao');
    expect(p.main()!.props.disabled).toBe(false);
  });

  /** A shift whose first customer changed their mind and got the wrong tray; their order is being said again. */
  const missedAndReplayed = async () => {
    H.orders = [changed, next];
    const p = open(CafePanel as never);
    p.press(p.main());
    await p.voiceEnds();
    await p.wait(1300);
    await p.voiceEnds(); // the correction
    const tile = () => p.buttons().find((b) => String(b.props.className).startsWith('town-cafe-tile'));
    for (let k = 0; k < 3; k++) p.press(tile());
    p.press(p.main());
    await p.voiceEnds();
    H.said.length = 0;
    p.tap('Nghe lại');
    expect(H.said).toEqual([sound(changed)]);
    return p;
  };

  it('Enter serves from anywhere but a button reached with Tab, which it presses', async () => {
    H.orders = [plain];
    const p = open(CafePanel as never);
    p.press(p.main());
    await p.voiceEnds();
    p.press(p.buttons().find((b) => String(b.props.className).startsWith('town-cafe-tile')));
    const served = () => p.shown().includes('Đúng') || p.shown().includes('Món đúng');
    expect(p.key('Enter', TABBED)).toBe(false);
    expect(served()).toBe(false);
    expect(p.key('Enter')).toBe(true);
    expect(served()).toBe(true);
  });

  it('says both lines of a customer who changed their mind', async () => {
    const p = await missedAndReplayed();
    await p.voiceEnds();
    await p.wait(450);
    expect(H.said).toHaveLength(2);
  });

  it('never says the old correction over the next customer', async () => {
    const p = await missedAndReplayed();
    p.press(p.main());
    await p.wait(1000);
    expect(H.said).toEqual([sound(changed), sound(next)]);
    expect(text(p.main())).toBe('Khách đang nói…');
  });

  it('says nothing more once the counter is closed', async () => {
    const p = await missedAndReplayed();
    p.close();
    await vi.advanceTimersByTimeAsync(1000);
    expect(H.said).toHaveLength(1);
  });

  it('starts again from the first line when pressed twice', async () => {
    const p = await missedAndReplayed();
    p.tap('Nghe lại');
    await p.wait(1000);
    expect(H.said).toEqual([sound(changed), sound(changed)]);
  });
});

describe('Vụ án: one voice at a time', () => {
  it('a witness and an earlier chapter that cut each other off leave no button in its playing state', async () => {
    const p = open(CasePanel as never);
    const stops = () => p.buttons().filter((b) => text(b) === 'Dừng').length;
    p.tap('Nghe');
    expect(stops()).toBe(1);
    p.tap('Nghe lại', p.buttons().filter((b) => text(b) === 'Nghe lại').length - 1); // the solved chapter
    expect(stops()).toBe(1);
    const before = H.said.length;
    p.press(p.buttons().find((b) => text(b).startsWith('Nghe'))); // the witness again: heard at the first press
    expect(H.said).toHaveLength(before + 1);
    expect(stops()).toBe(1);
  });
});

describe('Vụ án: the number shown on an answer', () => {
  const chapter = TOWN_CASES[0].chapters[1];
  const listenToAll = async () => {
    const p = open(CasePanel as never);
    for (const t of chapter.testimonies) {
      p.tap('Nghe');
      for (let k = 0; k < t.lines.length; k++) await p.voiceEnds();
    }
    return p;
  };
  const replies = (p: ReturnType<typeof open>) => p.buttons().filter((b) => String(b.props.className).startsWith('town-reply'));

  it('is the key that picks it, once the question is there', async () => {
    const p = open(CasePanel as never);
    p.key(String(chapter.answer + 1));
    expect(replies(p)).toHaveLength(0);
    H.slots = [];
    const q = await listenToAll();
    const wrong = (chapter.answer + 1) % chapter.options.length;
    q.key(String(wrong + 1));
    expect(replies(q).map((b) => String(b.props.className).includes('is-wrong'))).toEqual(chapter.options.map((_, i) => i === wrong));
    q.key('9');
    q.key(String(chapter.answer + 1));
    expect(replies(q)).toHaveLength(0);
    expect(text(q.main())).toBe('Xong hôm nay');
  });
});

describe('a scene of married life', () => {
  const line = (id: string, en: string) => ({ id, who: 'them', en, vi: 'nghĩa ' + id });
  const lines = [line('a', 'You forgot.'), line('b', 'I waited.'), line('c', 'It rained.'), line('d', 'I left.')];
  const ask = { kind: 'question', about: 'a', q: 'Vì sao?', options: [{ id: 'x', vi: 'Một' }, { id: 'y', vi: 'Hai' }], answer: 'y', hit: 'h' };
  const drama = (blocks: unknown[], onDone: (r: unknown) => void = () => undefined) =>
    open(DramaFlow as never, { scene: { id: 's', title: 't', scene: 's', lines, blocks }, partner: 'cafe', them: 'Emma', you: 'Nam', playerGender: 'male', onDone });
  const plays = (p: ReturnType<typeof open>) => p.buttons().filter((b) => b.props['aria-label'] === 'Nghe câu này');
  const replies = (p: ReturnType<typeof open>) => p.buttons().filter((b) => String(b.props.className).startsWith('town-reply'));

  it('never lets ▶ on a line already read cut the line being said', async () => {
    const p = drama([{ kind: 'say', lines: ['a'] }, ask, { kind: 'say', lines: ['b', 'c'] }]);
    await p.voiceEnds();
    p.press(replies(p)[1]);
    expect(H.said).toHaveLength(2);
    expect(plays(p).map((b) => b.props.disabled)).toEqual([true]);
    await p.voiceEnds();
    await p.voiceEnds();
    expect(H.said).toHaveLength(3);
    expect(plays(p).map((b) => !!b.props.disabled)).toEqual([false, false, false]);
  });

  it('gives ▶ back when a check is answered over its own replay', async () => {
    const typed = { kind: 'typed', line: 'a', chunk: 'forgot', hit: 'h' };
    const p = drama([{ kind: 'say', lines: ['a'] }, typed, ask]);
    await p.voiceEnds();
    // the digits belong to the field
    expect(p.key('1')).toBe(false);
    p.tap('Nghe lại');
    (p.all().find((e) => e.type === 'input')!.props.onChange as (e: unknown) => void)({ target: { value: 'forgot' } });
    (p.all().find((e) => e.type === 'form')!.props.onSubmit as (e: unknown) => void)({ preventDefault: () => undefined });
    p.all();
    expect(plays(p).map((b) => !!b.props.disabled)).toEqual([false]);
  });

  it('answers a question and an intent by the number shown', async () => {
    const done = vi.fn();
    const intent = { kind: 'intent', ask: ['b'], options: [{ label: 'Một', say: 'c', reply: [], right: true }, { label: 'Hai', say: 'd', reply: [], right: false }], hit: 'i' };
    const p = drama([{ kind: 'say', lines: ['a'] }, ask, intent], done);
    expect(p.key('1')).toBe(false); // the line is still being said: no choice yet
    await p.voiceEnds();
    expect(p.key('3')).toBe(false);
    expect(p.key('2')).toBe(true);
    expect(H.said).toHaveLength(2);
    await p.voiceEnds();
    expect(p.key('2')).toBe(true);
    await p.voiceEnds();
    p.tap('Xong');
    expect(done).toHaveBeenCalledWith({ ok: false, hits: ['i'], notes: {} });
  });

  const threads = { kind: 'threads', tracks: [{ label: 'Chuyện khách', lines: ['a', 'b'] }, { label: 'Chuyện mình', lines: ['c', 'd'] }], hit: 'h' };
  it('offers no switch between talks said one after another, only the name of the one heard', async () => {
    const p = drama([threads]);
    expect(replies(p)).toHaveLength(0);
    expect(p.key('2')).toBe(false);
    expect(p.shown()).toContain('Chuyện khách');
    await p.voiceEnds();
    await p.voiceEnds();
    expect(p.shown()).toContain('Chuyện mình');
    expect(p.shown()).not.toContain('Chuyện khách');
  });

  it('switches between talks at once by the number shown', () => {
    H.level = 3;
    const p = drama([threads]);
    expect(replies(p).map((b) => b.props['aria-pressed'])).toEqual([true, false]);
    p.key('2');
    expect(replies(p).map((b) => b.props['aria-pressed'])).toEqual([false, true]);
  });
});

describe('a scene of a courtship', () => {
  it('takes the number shown on an answer, once the choice is there', () => {
    const option = (id: string) => ({ id, en: 'Sure.', vi: 'Ừ', points: 0, reply: [] });
    const onPick = vi.fn();
    const scene = { id: 'x', title: 'x', scene: 'x', lines: [{ who: 'them', en: 'Hi there.', vi: 'Chào' }, { who: 'them', en: 'Stay?', vi: 'Ở lại nhé?' }], choice: { after: 1, q: 'Đáp sao?', options: [option('o1'), option('o2')] } };
    const p = open(StoryChat as never, { scene, them: 'Emma', you: 'Nam', cast: { placeId: 'cafe' }, autoplay: false, onDone: () => undefined, onPick });
    expect(p.key('2')).toBe(false);
    p.tap('Tiếp');
    expect(p.key('3')).toBe(false);
    expect(p.key('2')).toBe(true);
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick.mock.calls[0][0].id).toBe('o2');
    expect(p.key('1')).toBe(false);
  });

  it('Enter goes on to the next line, before an answer and after it, except on a button reached with Tab', () => {
    const says = (en: string) => ({ who: 'them', en, vi: 'x' });
    const option = (id: string) => ({ id, en: 'Sure.', vi: 'Ừ', points: 0, reply: [says('Good.'), says('Come in.')], sub: undefined, then: [] });
    const done = vi.fn();
    const scene = { id: 'x', title: 'x', scene: 'x', lines: [says('Hi there.'), says('Stay?'), says('Bye.')], choice: { after: 1, q: 'Đáp sao?', options: [option('o1'), option('o2')] } };
    const p = open(StoryChat as never, { scene, them: 'Emma', you: 'Nam', cast: { placeId: 'cafe' }, autoplay: false, onDone: done });
    // (the foot as the DOM gives it)
    const enter = (target?: unknown) => {
      const foot = p.main();
      const ref = foot?.props.ref as { current: unknown } | undefined;
      if (ref) ref.current = { focus: () => undefined, click: () => (foot!.props.onClick as () => void)() };
      const took = p.key('Enter', target);
      if (ref) ref.current = null;
      return took;
    };
    expect(enter(TABBED)).toBe(false);
    expect(enter()).toBe(true);
    expect(p.main(), 'the choice').toBeUndefined();
    expect(enter()).toBe(false);
    p.key('1');
    for (let k = 0; k < 9 && !done.mock.calls.length; k++) expect(enter()).toBe(true);
    expect(done).toHaveBeenCalledOnce();
  });
});

describe('the words of a listening scene', () => {
  it('a line heard again stops the replay of the whole scene instead of being cut by it', async () => {
    const lines = ['One.', 'Two.', 'Three.'].map((t) => ({ who: 'cafe', text: t, vi: 'x' }));
    const { speak } = await import('../../../core/tts');
    const p = open(SceneFlow as never, {
      scene: { title: 't', lines, questions: [{ q: 'q', options: ['a', 'b', 'c'], answer: 0 }] },
      intro: 'i',
      nameOf: () => 'Emma',
      say: (l: { text: string }) => speak(l.text),
      onDone: () => ({ xu: 0, notes: [] }),
    });
    p.tap('Nghe');
    for (let k = 0; k < 3; k++) await p.voiceEnds();
    p.key('1');
    p.key('Enter');
    H.said.length = 0;
    p.tap('Nghe lại cả đoạn');
    const third = p.all().filter((e) => (e.props.line as { text?: string } | undefined)?.text === 'Three.')[0];
    void (third.props.say as (l: unknown, careful: boolean) => Promise<void>)(third.props.line, false);
    await p.wait(0);
    expect(H.said).toEqual(['One.', 'Three.']);
  });
});

describe('a work shift in Westbay: the patience of a caller', () => {
  const LEFT = 'Khách chờ lâu quá';
  const shift = () => {
    const outer = ShiftPanel({ shiftId: 'taxi', sound: false, onReward: () => undefined, onClose: () => undefined }) as El;
    const p = open(outer.type as never, outer.props);
    p.press(p.main());
    return p;
  };
  const fill = (p: ReturnType<typeof shift>) => p.all().find((e) => String(e.props.className).includes('town-cafe-patience-fill'))!;

  it('runs from their first word, however long the clip takes to load', async () => {
    const p = shift();
    await p.wait(12_000);
    expect(fill(p).props.style).toBeUndefined();
    H.start!();
    await p.wait(0);
    const ms = parseInt((fill(p).props.style as { animationDuration: string }).animationDuration, 10);
    await p.wait(ms - 1);
    expect(p.shown()).not.toContain(LEFT);
    await p.wait(1);
    expect(p.shown()).toContain(LEFT);
  });

  it('does not start again when the request is said again, before its first word or after', async () => {
    const p = shift();
    await p.wait(5000);
    p.tap('Nghe lại');
    await p.wait(5000);
    expect(fill(p).props.style).toBeUndefined();
    H.start!();
    await p.wait(10_000);
    const ms = parseInt((fill(p).props.style as { animationDuration: string }).animationDuration, 10);
    p.tap('Nghe lại');
    H.start!();
    await p.voiceEnds();
    await p.wait(ms - 10_000 - 1);
    expect(p.shown()).not.toContain(LEFT);
    await p.wait(1);
    expect(p.shown()).toContain(LEFT);
  });

  it('starts by itself with a voice that never says it began: at its end, or after the longest wait for a clip', async () => {
    const ended = shift();
    await ended.voiceEnds();
    expect(fill(ended).props.style).toBeDefined();
    ended.close();
    Object.assign(H, { slots: [], i: 0, effects: [] });
    const silent = shift();
    await silent.wait(40_000);
    expect(silent.shown()).toContain(LEFT);
  });

  it('Enter is left to a button reached with Tab', () => {
    const p = shift();
    expect(p.key('Enter', TABBED)).toBe(false);
    expect(p.key('Enter')).toBe(true);
  });

  it('does not start once the panel is closed', async () => {
    const p = shift();
    p.close();
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('the photos of a wedding day', () => {
  const show = (onDone: () => void) => {
    vi.stubGlobal('document', { body: {}, querySelector: () => null });
    vi.stubGlobal('Element', class {});
    const p = open((q: Parameters<typeof CgCinema>[0]) => CgCinema(q), { sound: false, ids: ['lily-cg-wedding', 'emma-cg-wedding', 'mia-cg-wedding'], onDone });
    const dialog = () => p.all().find((e) => e.props.role === 'dialog')!;
    const press = (key: string, target: unknown) => {
      let took = false;
      (dialog().props.onKeyDown as (e: unknown) => void)({ key, target, preventDefault: () => (took = true), stopPropagation: () => undefined });
      return took;
    };
    return { ...p, press, count: () => p.all().map((e) => String(e.props.className) === 'town-cg-cinema-count' && text(e)).find(Boolean) };
  };

  it('leave Enter and Space to the button that has them; elsewhere they go to the next photo', () => {
    const p = show(() => undefined);
    const button = Object.assign(new (globalThis.Element as unknown as new () => object)(), { closest: (s: string) => s === 'button' });
    const first = p.count();
    expect(p.press('Enter', button)).toBe(false);
    expect(p.press(' ', button)).toBe(false);
    expect(p.count()).toBe(first);
    expect(p.press('Enter', {})).toBe(true);
    expect(p.count()).not.toBe(first);
  });

  it('do not wait longer when the page around them is drawn again', async () => {
    const p = show(() => undefined);
    const first = p.count();
    for (let k = 0; k < 6; k++) {
      Object.assign(p.props, { onDone: () => undefined }); // a new function each time, as StoryChat gives
      await p.wait(1000);
    }
    expect(p.count()).not.toBe(first);
  });
});

describe('a gift for the one beside the learner', () => {
  it('may be given again on the next game day, with the town left open', async () => {
    H.giftedUntil = Date.now() + 1000;
    const p = open((() => useGiftState('cafe')) as never);
    expect(p.shown()).toBe('given');
    await p.wait(1000);
    expect(p.shown()).not.toBe('given');
  });
});

describe('the report on what the learner owns', () => {
  it('is not said any more once the panel is closed', async () => {
    const { speak } = await import('../../../core/tts');
    const p = open(AssetsPanel as never);
    void speak('Good morning, boss.');
    p.close();
    expect(H.end).toBeNull();
  });
});

describe('a picture shown big', () => {
  it('takes the keyboard when it is clicked, so its Esc still closes it and not the sheet under it', () => {
    vi.stubGlobal('document', { body: {}, activeElement: null, querySelector: () => null });
    const p = open(CgViewer as never, { src: null, title: 't' });
    expect(p.all().find((e) => e.props.role === 'dialog')!.props.tabIndex).toBe(-1);
  });
});

describe('arranging the house from the keyboard', () => {
  const arranging = () => {
    const p = open(HomeArrange as never, { owned: new Set(['home-lamp', 'home-radio']), married: false, kids: 0, back: null });
    p.tap('Dời');
    expect(p.shown()).toContain('Đang chọn');
    return p;
  };
  /** Enter with the keyboard on something inside `inside` (selectors that find it); whether the room took it. */
  const enter = (tagName: string, ...inside: string[]) => {
    let took = false;
    const target = { tagName, closest: (s: string) => (s.split(',').some((x) => inside.includes(x.trim())) ? {} : null) };
    keys.forEach((f) => f({ key: 'Enter', target, preventDefault: () => (took = true), stopPropagation: () => undefined }));
    return took;
  };

  it('leaves Enter to the button that says something else (put away, cancel, back, close)', () => {
    const p = arranging();
    expect(enter('BUTTON', 'button')).toBe(false);
    expect(p.shown()).toContain('Đang chọn');
  });

  /** The keyboard on the button of a row of the list. */
  const onRow = (li: El): [string, ...string[]] => ['BUTTON', 'button', '.home-shop', ...Object.keys(li.props).filter((k) => k.startsWith('data-') && li.props[k]).map((k) => `[${k}]`)];

  it('leaves Enter to the button of another thing in the list; the row of the thing held sets it down', () => {
    const map = new Map<string, string>();
    vi.stubGlobal('window', { ...window, localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) } });
    const p = arranging();
    p.tap('Cất vào kho');
    const rows = () => p.all().filter((e) => e.type === 'li');
    const stored = () => rows().find((r) => text(r).includes('Lấy ra'))!;
    p.tap('Dời');
    expect(enter(...onRow(rows()[1])), 'another "Dời"').toBe(false);
    expect(enter(...onRow(stored())), '"Lấy ra"').toBe(false);
    expect(p.shown()).toContain('Đang chọn');
    p.tap('Lấy ra');
    expect(enter(...onRow(rows()[0])), '"Dời" while a thing of the store room is held').toBe(false);
    expect(enter(...onRow(stored())), 'the "Lấy ra" that took it out').toBe(true);
    expect(p.shown()).not.toContain('Đang chọn');
  });

  it('still sets the thing down from the button that picked it, the arrows, or anywhere else', () => {
    for (const at of [['BUTTON', 'button', '.home-shop', '[data-held]'], ['BUTTON', 'button', '.home-move[role="group"]'], ['BODY']] as [string, ...string[]][]) {
      Object.assign(H, { slots: [], i: 0, effects: [] });
      keys.clear();
      const p = arranging();
      expect(enter(...at)).toBe(true);
      expect(p.shown()).not.toContain('Đang chọn');
    }
  });
});

describe('the visit to the hospital after a tumble', () => {
  const POOR = 'Bạn không còn xu nào';
  const visit = (xu: number) => {
    const map = new Map<string, string>([[STORAGE_PREFIX + KEYS.deviceId, JSON.stringify('d-test0001')]]);
    const localStorage = { get length() { return map.size; }, key: (i: number) => [...map.keys()][i] ?? null, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) };
    vi.stubGlobal('window', { ...window, localStorage });
    vi.setSystemTime(new Date(2026, 11, 10, 23, 58));
    commitTown(addEarned(loadTownProgress(), 'd-test0001', xu));
    crashNow(['wrist'], { busy: false, roll: 0 });
    const p = open(HospitalPanel as never, { visit: hospitalVisit('wrist'), onSpeaking: () => undefined });
    return (right: number) => (p.all().find((e) => e.props.onDone)!.props.onDone as (r: unknown) => { xu: number; notes: string[] })({ right });
  };

  it('says there is no xu left only when there is none, also after midnight', () => {
    const rich = visit(30);
    vi.setSystemTime(new Date(2026, 11, 11, 0, 1));
    const end = rich(2);
    expect(end.xu).toBe(4);
    expect(end.notes.join(' ')).toContain('−10 xu');
    expect(end.notes.join(' ')).not.toContain(POOR);
    Object.assign(H, { slots: [], i: 0, effects: [] });
    expect(visit(0)(1).notes.join(' ')).toContain(POOR);
  });

  it('billed already in another tab: no fee, and nothing said about an empty purse', () => {
    const rich = visit(30);
    finishVisit(2);
    const end = rich(2);
    expect(end.xu).toBe(0);
    expect(end.notes.join(' ')).not.toContain(POOR);
  });
});
