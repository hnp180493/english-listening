// The player of a line, run by a tiny stand-in for React's hooks (no DOM here) over a fake recording that stops by
// itself at its end, as a real <audio> does.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PREFS, type MediaItem, type MediaPrefs } from './library';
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

/** The hook on an item of these lines, rendered again after every change of state. */
function mount(units: typeof UNITS, line: number, prefs: Partial<MediaPrefs>, asked?: number) {
  const item = { id: 'x', title: 'x', units, progress: { unitIndex: line, heard: [], units: {}, scores: {}, done: [] } } as unknown as MediaItem;
  const all = { ...DEFAULT_PREFS, ...prefs };
  let p!: LinePlayer;
  const now = (): LinePlayer => {
    do {
      H.dirty = false;
      H.i = 0;
      p = render(item, all, asked, () => {});
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return p;
  };
  now();
  return { now, surface: p.surface, wait: (ms: number) => vi.advanceTimersByTimeAsync(ms) };
}

/** A recording of `duration` seconds with the player opened on `line`. */
function open(line: number, duration: number, autoLoop: boolean) {
  let t = 0;
  let on = false;
  let starts = 0;
  const m = mount(UNITS, line, { mode: 'dictation', autoLoop });
  const set = (v: boolean) => {
    if (on === v) return;
    on = v;
    m.surface.onPlayingChange(v);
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
    cue: (s) => {
      t = s;
    },
    time: () => t,
    setRate: () => {},
    playing: () => on,
    ended: () => t >= duration,
  };
  m.surface.onReady(handle);
  m.now();
  return { ...m, handle, starts: () => starts };
}

/** Lines that touch, as in a transcript copied from YouTube. */
const TOUCHING = [
  { start: 1.03, end: 3.03, text: 'The first line.' },
  { start: 3.03, end: 6, text: 'The second line.' },
];

/** YouTube's player: its state is known `delay` ms after a command, and a seek before the first play starts it. */
function openYouTube(delay: number, mode: 'watch' | 'dictation', asked?: number) {
  let t = 0;
  let on = false; // in the iframe
  let reported = false; // what onStateChange said last
  let started = false;
  const m = mount(TOUCHING, 0, { mode, autoLoop: false }, asked);
  const set = (v: boolean) => {
    setTimeout(() => {
      on = v;
      started ||= v;
      setTimeout(() => {
        reported = v;
        m.surface.onPlayingChange(v);
      }, delay / 2);
    }, delay / 2);
  };
  setInterval(() => {
    if (on) t += 0.01;
  }, 10);
  const handle: MediaHandle = {
    play: () => set(true),
    pause: () => set(false),
    seek: (s) => {
      t = s;
      if (!started) set(true);
    },
    cue: (s) => {
      t = s;
    },
    time: () => t,
    setRate: () => {},
    playing: () => reported,
    ended: () => false,
  };
  m.surface.onReady(handle);
  m.now();
  return { ...m, handle, listens: () => m.now().listenInfo().listens.normal };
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

describe('Video thật: YouTube says late that it has paused', () => {
  const PHASES = [0, 20, 40, 60, 80]; // where the 100 ms poll falls

  it('counts one play of a line played once, and none of the line after it', async () => {
    for (const phase of PHASES) {
      H.slots.length = 0;
      const m = openYouTube(60, 'dictation');
      await m.wait(phase);
      m.now().play();
      await m.wait(4000);
      expect(m.listens(), `line 1, offset ${phase}`).toBe(1);
      m.now().goTo(1);
      await m.wait(1000);
      expect(m.listens(), `line 2, offset ${phase}`).toBe(1);
      vi.clearAllTimers();
    }
  });

  it('counts a line stopped half way, or before it sounded, once', async () => {
    for (const phase of PHASES)
      for (const after of [30, 500]) {
        H.slots.length = 0;
        const m = openYouTube(120, 'dictation');
        await m.wait(phase);
        m.now().play();
        await m.wait(after);
        m.now().stop();
        await m.wait(3000);
        expect(m.listens(), `stopped after ${after}, offset ${phase}`).toBe(1);
        vi.clearAllTimers();
      }
  });

  it('stays on the line in "Xem"', async () => {
    for (const phase of PHASES) {
      H.slots.length = 0;
      const m = openYouTube(60, 'watch');
      await m.wait(phase);
      m.now().play();
      await m.wait(4000);
      expect(m.now().index, `offset ${phase}`).toBe(0);
      vi.clearAllTimers();
    }
  });

  it('follows the player\'s own play button at once after that', async () => {
    const m = openYouTube(60, 'watch');
    m.now().play();
    await m.wait(2600); // line 1 is over and its pause known
    expect(m.now().playing).toBe(false);
    m.handle.play();
    await m.wait(250);
    expect(m.now().index).toBe(1);
    expect(m.listens()).toBe(1);
  });

  it('waits a second at most for a pause that is never reported', async () => {
    const m = openYouTube(60, 'watch');
    m.now().play();
    await m.wait(1500);
    m.handle.pause = () => {};
    m.now().stop();
    await m.wait(1200);
    expect(m.now().index).toBe(1);
  });
});

describe('Video thật: opened on a line from the URL', () => {
  it('puts the player there without starting it', async () => {
    const m = openYouTube(60, 'dictation', 1);
    await m.wait(3000);
    expect(m.now()).toMatchObject({ index: 1, playing: false });
    expect(m.handle.time()).toBeCloseTo(3.03, 0);
    expect(m.listens()).toBe(0);
    m.now().play();
    await m.wait(1000);
    expect(m.listens()).toBe(1);
  });
});
