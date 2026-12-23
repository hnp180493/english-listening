// "Nhà của bạn", the family's page: a scene told in the house asks the stage for its clothes. The panel is called by the
// same small stand-in for React's hooks as ../TownPage.test.ts (no DOM here).
import { isValidElement, type ReactElement } from 'react';
import { expect, it, vi } from 'vitest';
import { emptyTownProgress } from '../../../core/town/progress';
import HomePanel, { type HomeHooks } from './HomePanel';

const H = vi.hoisted(() => ({ slots: [] as { v?: unknown; deps?: unknown[] }[], i: 0 }));

vi.mock('react', async (orig) => {
  const memo = (fn: () => unknown, deps?: unknown[]) => {
    const s = (H.slots[H.i++] ??= {});
    if (!deps || !s.deps || deps.some((d, k) => !Object.is(d, s.deps![k]))) Object.assign(s, { v: fn(), deps });
    return s.v;
  };
  return {
    ...(await orig<object>()),
    useMemo: memo,
    useCallback: (fn: unknown, deps?: unknown[]) => memo(() => fn, deps),
    useRef: (v: unknown) => memo(() => ({ current: v }), []),
    useState: (init: unknown) => {
      const s = (H.slots[H.i++] ??= { v: typeof init === 'function' ? (init as () => unknown)() : init });
      return [s.v, (n: unknown) => void (s.v = typeof n === 'function' ? (n as (x: unknown) => unknown)(s.v) : n)];
    },
    useSyncExternalStore: (_sub: unknown, get: () => unknown) => get(),
    // (only what is kept up to date at every draw)
    useEffect: (fn: () => unknown, deps?: unknown[]) => void (deps ?? fn()),
  };
});
vi.mock('../../../core/town/store', async (orig) => ({ ...(await orig<object>()), useTownProgress: () => ({ ...emptyTownProgress(), bought: ['myhome', 'home-table'] }) }));
vi.mock('../../../core/town/home', async (orig) => ({ ...(await orig<object>()), atHome: () => ({ spouse: 'cafe', kids: [], married: true }) }));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);

it('an anniversary told at the table is in the date dress, and home clothes come back after it', () => {
  const worn: unknown[] = [];
  const home = { enter: () => true, guest: () => undefined, wear: (...a: unknown[]) => void worn.push(a) } as unknown as HomeHooks;
  let hooks = home;
  const draw = () => ((H.i = 0), elements(HomePanel({ sound: false, onReward: () => undefined, onClose: () => undefined, home: hooks })));
  const table = draw().find((e) => e.type === 'button' && JSON.stringify(e.props.children).includes('Ngồi bàn với'))!;
  (table.props.onClick as () => void)();
  const book = () => draw().find((e) => e.props.focus === 'cafe')!.props as Record<string, (x: object) => void>;
  const { onScene, onSceneEnd } = book();
  onScene({ placeId: 'cafe', spot: null, wedding: false, wear: 'date' });
  expect(worn).toEqual([['cafe', 'date']]);
  onSceneEnd({ placeId: 'cafe', celebrate: false });
  expect(worn[1]).toEqual(['cafe', 'home']);
  // the same ones at every draw, the page's hooks made again too (an account sync brings a new life in): the book ends its
  // scene when it is given another. They go to the hooks of now
  const later: unknown[] = [];
  hooks = { ...home, wear: (...a: unknown[]) => void later.push(a) } as unknown as HomeHooks;
  expect(book().onSceneEnd).toBe(onSceneEnd);
  expect(book().onScene).toBe(onScene);
  onSceneEnd({ placeId: 'cafe', celebrate: false });
  expect(later).toEqual([['cafe', 'home']]);
  expect(worn).toHaveLength(2);
});
