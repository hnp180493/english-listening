// The stage component over an engine that only writes down how it was made: a tiny stand-in for React's hooks (no DOM
// here, as ../city/CityPage.test.ts), its canvas losing and getting back the graphics context.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import TownStage3D from './TownStage3D';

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
  /** Where each engine was told to start (undefined: where the player stood in the one before). */
  starts: [] as unknown[],
  frames: new Map<number, () => void>(),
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
    useCallback: (fn: unknown, deps?: unknown[]) => memo(() => fn, deps),
    useRef: (v: unknown) => memo(() => ({ current: v }), []),
    useContext: () => null,
    useImperativeHandle: () => undefined,
    useState: (init: unknown) => {
      const s = slot();
      if (!('v' in s)) s.v = init;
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
vi.mock('./scene/engine3d', () => ({
  talkIsFar: () => false,
  TownEngine3D: class {
    constructor(...a: unknown[]) {
      H.starts.push(a[5]);
      return new Proxy(this, { get: () => () => undefined });
    }
  },
}));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);

/** The stage on the page; `lose` and `restore` its graphics context. */
function show(props: Record<string, unknown>) {
  const heard = new Map<string, (e: unknown) => void>();
  const node = { clientWidth: 800, clientHeight: 600, addEventListener: (k: string, fn: (e: unknown) => void) => void heard.set(k, fn), removeEventListener: () => undefined };
  const slots: Slot[] = [];
  const draw = () => {
    do {
      H.dirty = false;
      H.slots = slots;
      H.i = 0;
      const out = (TownStage3D as (p: unknown) => unknown)({ state: {}, ...props });
      for (const e of elements(out)) if (e.props.ref && typeof e.props.ref === 'object') (e.props.ref as { current: unknown }).current = node;
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
  };
  const frame = () => {
    const now = [...H.frames.values()];
    H.frames.clear();
    for (const f of now) f();
    draw();
  };
  draw();
  return {
    frame,
    /** React's strict mode: every effect taken down and set up again. */
    again: () => {
      for (const s of slots) if (s.effect) (s.v as (() => void) | undefined)?.();
      for (const s of slots) if (s.effect) s.deps = undefined;
      draw();
    },
    restore: () => {
      heard.get('webglcontextlost')!({ preventDefault: () => undefined });
      heard.get('webglcontextrestored')!({});
      draw();
    },
  };
}

beforeEach(() => {
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, starts: [] });
  H.frames.clear();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (f: () => void) => (H.frames.set(++id, f), id));
  vi.stubGlobal('cancelAnimationFrame', (n: number) => void H.frames.delete(n));
  const quiet = { addEventListener: () => undefined, removeEventListener: () => undefined };
  vi.stubGlobal('window', { setTimeout, clearTimeout, ...quiet });
  vi.stubGlobal('document', { ...quiet });
});
afterEach(() => vi.unstubAllGlobals());

it('the place the page starts at (the bus station, a linked talk) is for the first engine only: one made again after a lost graphics context starts where the learner had got to', () => {
  const bus = { x: 4, y: 9 };
  const s = show({ startAt: bus });
  s.frame();
  s.frame();
  s.restore();
  s.frame();
  s.frame();
  expect(H.starts).toEqual([bus, undefined]);
});

it('mounted twice (strict mode in dev), it still starts there', () => {
  const bus = { x: 4, y: 9 };
  const s = show({ startAt: bus });
  s.again();
  s.frame();
  s.frame();
  expect(H.starts).toEqual([bus]);
});
