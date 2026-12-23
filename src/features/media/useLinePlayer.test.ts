// The player of a line, run by a tiny stand-in for React's hooks (no DOM here) over a fake recording that stops by
// itself at its end, as a real <audio> does.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PREFS, type MediaItem } from './library';
import type { MediaHandle } from './surfaces';
import { useLinePlayer, type LinePlayer } from './useLinePlayer';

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
  return {
    ...(await orig<object>()),
    useMemo: memo,
    useCallback: (fn: unknown, deps?: unknown[]) => memo(() => fn, deps),
    useRef: (v: unknown) => memo(() => ({ current: v }), []),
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
      if (s.ran && same(s.deps, deps)) return;
      Object.assign(s, { deps, ran: true });
      H.effects.push(() => {
        (s.v as (() => void) | undefined)?.();
        s.v = fn() || undefined;
      });
    },
  };
});

const render = useLinePlayer; // called outside a component: the stand-in above keeps its state

const UNITS = [
  { start: 1, end: 3, text: 'The first line.' },
  { start: 4, end: 6, text: 'The last line.' },
];

/** A recording of `duration` seconds with the player opened on `line`. */
function open(line: number, duration: number, autoLoop: boolean) {
  let t = 0;
  let on = false;
  let starts = 0;
  let p!: LinePlayer;
  const set = (v: boolean) => {
    if (on === v) return;
    on = v;
    p.surface.onPlayingChange(v);
  };
  setInterval(() => {
    if (!on) return;
    t = Math.min(duration, t + 0.01);
    if (t >= duration) set(false);
  }, 10);
  const handle: MediaHandle = {
    play: () => {
      starts++;
      set(true);
    },
    pause: () => set(false),
    seek: (s) => {
      t = s;
    },
    time: () => t,
    setRate: () => {},
    playing: () => on,
    ended: () => t >= duration,
  };
  const item = { id: 'x', title: 'x', units: UNITS, progress: { unitIndex: line, heard: [], units: {} } } as unknown as MediaItem;
  const prefs = { ...DEFAULT_PREFS, mode: 'dictation' as const, autoLoop };
  const now = (): LinePlayer => {
    do {
      H.dirty = false;
      H.i = 0;
      p = render(item, prefs, undefined, () => {});
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return p;
  };
  now();
  p.surface.onReady(handle);
  now();
  return { now, handle, starts: () => starts, wait: (ms: number) => vi.advanceTimersByTimeAsync(ms) };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
  H.slots.length = 0;
  H.effects.length = 0;
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Video thật: the repeat switch', () => {
  it('repeats every line, the last one of a recording that ends with it too', async () => {
    for (const [line, duration] of [[0, 6.1], [1, 20], [1, 6.1]]) {
      H.slots.length = 0;
      const m = open(line, duration, true);
      m.now().play();
      await m.wait(12_000);
      expect(m.starts(), `line ${line} of ${duration} s`).toBeGreaterThan(2);
      vi.clearAllTimers();
    }
  });

  it('plays the last line once with the switch off', async () => {
    const m = open(1, 6.1, false);
    m.now().play();
    await m.wait(12_000);
    expect(m.starts()).toBe(1);
  });
});

describe('Video thật: scrubbed to the end', () => {
  it('does not pull the learner back to an earlier line, the repeat on', async () => {
    const m = open(0, 20, true);
    m.now().play();
    await m.wait(500);
    m.handle.seek(19.99);
    await m.wait(5000);
    expect(m.starts()).toBe(1);
  });
});

describe('Video thật: "Chậm"', () => {
  it('is what plays only while the line it was pressed for plays', async () => {
    const m = open(0, 20, false);
    m.now().play(true);
    await m.wait(500);
    expect(m.now()).toMatchObject({ playing: true, slow: true });
    await m.wait(6000);
    expect(m.now().playing).toBe(false);

    // the player's own play button: normal speed, so the key that shows "Dừng" is "Nghe"
    m.handle.play();
    await m.wait(200);
    expect(m.now()).toMatchObject({ playing: true, slow: false });
    m.now().toggle(false);
    expect(m.now().playing).toBe(false);
  });
});
