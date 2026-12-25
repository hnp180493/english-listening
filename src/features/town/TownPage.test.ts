// The town's page itself, by the same stand-in for React's hooks as ./city/CityPage.test.ts, over a stage that does nothing:
// what it lets happen while something hides the page (Cinema), and the keys it lists.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SKIP_AFTER_ANSWER } from '../../core/shortcuts';
import { KEYS, STORAGE_PREFIX } from '../../core/storage';
import { emptyTownCity } from '../../core/town/city';
import { emptyTownLife, withProfile } from '../../core/town/life';
import RideButton from './RideButton';
import TownPage from './TownPage';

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
  /** What the page lets come by itself now, or a key do. */
  free: {} as Record<string, boolean>,
  /** How many times Westbay's long stories were loaded. */
  seasons: 0,
  /** 'list': the page without the 3D stage; a window as narrow as a phone. */
  mode: 'stage',
  narrow: false,
}));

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
vi.mock('./romance/useAmbush', async (orig) => ({ ...(await orig<object>()), useAmbush: (_life: unknown, _stage: unknown, free: boolean) => void (H.free.ambush = free) }));
vi.mock('./romance/useMaxDrama', async (orig) => ({ ...(await orig<object>()), useMaxDrama: (_life: unknown, _stage: unknown, free: boolean) => void (H.free.drama = free) }));
vi.mock('./friends/useGreeting', async (orig) => ({ ...(await orig<object>()), useGreeting: (_near: unknown, free: boolean) => ((H.free.greet = free), { greeting: null, sounding: false }) }));
vi.mock('./growUi', async (orig) => ({ ...(await orig<object>()), useTownGrow: (_world: unknown, _earned: unknown, free: boolean) => ((H.free.grow = free), { grown: 0, risen: 0 }) }));
// (the partner stands beside the player)
vi.mock('./affection/affectionModel', () => ({ usePartnerNear: () => null, affectionPeople: () => [{}], useAffectionKey: (on: boolean) => void (H.free.wheel = on) }));
vi.mock('./softMode', async (orig) => ({ ...(await orig<object>()), useStageMode: () => H.mode }));
vi.mock('../../data/city/seasons', async (orig) => (H.seasons++, await orig<object>()));
const warm = vi.hoisted(() => vi.fn());
vi.mock('./loadCityPage', () => ({ warmCityPage: warm }));
vi.mock('./three/TownStage3D', () => ({ default: () => null }));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);

/** The page with its town drawn, drawn again until nothing changes. */
function open() {
  const stage = new Proxy({}, { get: () => () => undefined });
  const draw = (): El[] => {
    let out: unknown;
    do {
      H.dirty = false;
      H.i = 0;
      out = (TownPage as () => unknown)();
      const on = elements(out).find((e) => 'onTalkCancel' in e.props);
      if (on) (on.props.ref as { current: unknown }).current = stage;
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return elements(out);
  };
  const drawn = (...props: string[]) => draw().find((e) => props.every((p) => p in e.props))?.props as Record<string, (...a: unknown[]) => void> | undefined;
  drawn('onReady')?.onReady();
  draw();
  return { drawn, all: draw, rides: () => draw().some((e) => e.type === RideButton), items: () => (drawn('help') as unknown as { help: El }).help.props.items as { keys: string[]; text: string }[] };
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12) });
  const me = { gender: 'male' as const, name: 'Nam', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
  const stored: Record<string, string> = {
    [STORAGE_PREFIX + KEYS.townLife]: JSON.stringify(withProfile(emptyTownLife(), me, Date.now())),
    [STORAGE_PREFIX + KEYS.townUi]: JSON.stringify({ welcomed: true }),
  };
  const quiet = { addEventListener: () => undefined, removeEventListener: () => undefined };
  const localStorage = { getItem: (k: string) => stored[k] ?? null, setItem: (k: string, v: string) => void (stored[k] = v), removeItem: (k: string) => void delete stored[k] };
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('window', { setTimeout, clearTimeout, setInterval, clearInterval, localStorage, location: { hash: '#/town' }, matchMedia: () => ({ matches: H.narrow, ...quiet }), innerWidth: 1280, innerHeight: 800, ...quiet, dispatchEvent: () => true });
  vi.stubGlobal('document', { hidden: false, documentElement: { dataset: {}, classList: { add: () => undefined, remove: () => undefined } }, body: { dataset: {} }, fullscreenElement: null, querySelector: () => null, ...quiet });
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, free: {}, mode: 'stage', narrow: false });
});
afterEach(async () => {
  // (the page's own late imports come in before its test is over)
  await vi.dynamicImportSettled();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('on a narrow window the way to somebody says E only where E does something: not without the 3D stage', () => {
  H.narrow = true;
  const says = () => {
    const main = open().all().find((e) => e.props.className === 'btn btn-primary btn-lg' && 'aria-keyshortcuts' in e.props)!;
    return [main.props['aria-keyshortcuts'], elements(main).some((e) => e.type === 'kbd')];
  };
  expect(says()).toEqual(['E', true]);
  Object.assign(H, { slots: [], i: 0, effects: [], mode: 'list' });
  expect(says()).toEqual([undefined, false]);
});

// (in this order: a module is loaded once in a test file)
describe("Thị trấn: Westbay's long stories", () => {
  it('are not loaded for somebody who has never been there', async () => {
    open();
    await vi.dynamicImportSettled();
    expect(H.seasons).toBe(0);
  });

  it('are loaded for somebody who has', async () => {
    window.localStorage.setItem(STORAGE_PREFIX + KEYS.townCity, JSON.stringify({ ...emptyTownCity(), first: Date.now() - 86_400_000 }));
    open();
    await vi.dynamicImportSettled();
    expect(H.seasons).toBe(1);
  });
});

it("Westbay's page is fetched when the bus's panel opens, not for a bench", () => {
  const { drawn } = open();
  drawn('onActivity', 'onTalkCancel')!.onActivity('thing:bench-0');
  expect(warm).not.toHaveBeenCalled();
  drawn('onActivity', 'onTalkCancel')!.onActivity('thing:bus');
  expect(warm).toHaveBeenCalledTimes(1);
});

describe('Thị trấn: under Cinema', () => {
  it('nobody stops or greets the learner in the street, nothing new rises untold, no map and no wheel opens, G reaches no vehicle; all of it after', () => {
    const all = (on: boolean) => ({ ambush: on, drama: on, wheel: on, greet: on, grow: on });
    const { drawn, rides } = open();
    const maps = () => {
      drawn('onOpen', 'theme')!.onOpen();
      return !!drawn('onTravel', 'places');
    };
    expect(H.free).toEqual(all(true));
    expect(rides()).toBe(true);
    drawn('onCinema')!.onCinema();
    expect(rides()).toBe(false);
    expect(H.free).toEqual(all(false));
    expect(maps()).toBe(false);
    (drawn('aria-keyshortcuts', 'title') as unknown as { onClick: () => void }).onClick();
    expect(rides()).toBe(true);
    expect(H.free).toEqual(all(true));
    expect(maps()).toBe(true);
  });
});

describe('Thị trấn: the list of keys', () => {
  it('names Q for "Thân mật" and the key of the Chơi menu', () => {
    const items = open().items();
    expect(items.find((i) => i.text.startsWith('Thân mật'))?.keys).toEqual(['Q']);
    expect(items.find((i) => i.text === 'Mở menu Chơi')?.keys).toEqual(['F']);
  });

  it('does not say a line can be skipped: a meaning must be picked first', () => {
    expect((open().drawn('help') as unknown as { help: El }).help.props.labels).toEqual(SKIP_AFTER_ANSWER);
  });
});
