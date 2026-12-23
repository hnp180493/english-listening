// The counter's and the case's panels pressed for real, by a tiny stand-in for React's hooks (no DOM here) over a voice
// that, like the real one (core/tts.ts), also settles the promise of a playback that is cut short.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CafeOrder } from '../../../core/town/cafeTypes';
import { TOWN_CASES } from '../../../data/cases';
import { CAFE_ALL_ORDERS } from '../../../data/townCafe';
import { dictationAudio } from '../../dictation/decodeCache';
import CafePanel from './CafePanel';
import CasePanel from './CasePanel';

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
  orders: [] as unknown[],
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
    speak: (text: string) => {
      stopSpeaking();
      H.said.push(text);
      return new Promise<void>((r) => {
        H.end = r;
      });
    },
  };
});
vi.mock('../../../components/useShortcuts', () => ({ useShortcuts: () => undefined }));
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

let keys = new Set<(e: unknown) => void>();

/** A panel on the screen: its buttons are pressed by what they say. */
function open(Panel: (p: never) => unknown) {
  const props = { onReward: () => undefined, sound: false, onClose: () => undefined };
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
    key: (k: string) => {
      keys.forEach((f) => f({ key: k, target: null, preventDefault: () => undefined }));
      now();
    },
    close: () => H.slots.forEach((s) => s.effect && (s.v as (() => void) | undefined)?.()),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  keys = new Set();
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, said: [], end: null, orders: [] });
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
