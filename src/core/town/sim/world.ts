// The stand-in browser of the play simulator (docs/town.md §53, ./player.ts): a `window` with a localStorage in memory and
// a clock the simulator moves. It imports nothing of the app, so it can be opened BEFORE the app's modules are loaded
// (several of them read `window` or the time when they load). Dev only: nothing of the app imports this folder.

export interface SimWorld {
  /** Put the clock at a real time (ms). */
  set(at: number): void;
  /** Give the globals back. */
  close(): void;
}

/** The browser id the simulated learner plays on. */
export const SIM_DEVICE = 'd-sim00001';

/** Logs the game writes and never reads (the practice attempts, the day's archive): not kept, they are most of a run's time. */
const DROPPED = /:(attempts|history)$/;

/** Open a fresh browser whose clock stands at `start`; `seedStorage` = keys written before anything loads. */
export function openSimWorld(start: number, seedStorage: Readonly<Record<string, string>>): SimWorld {
  const map = new Map<string, string>(Object.entries(seedStorage));
  const localStorage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void (DROPPED.test(k) || map.set(k, String(v))),
    removeItem: (k: string) => void map.delete(k),
    clear: () => map.clear(),
  };
  const g = globalThis as unknown as Record<string, unknown>;
  const RealDate = globalThis.Date;
  const hadWindow = Object.hasOwn(g, 'window');
  const oldWindow = g.window;
  let now = start;
  class SimDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(now);
      else super(...(args as [number]));
    }
    static override now(): number {
      return now;
    }
  }
  g.Date = SimDate;
  // (timers never fire by themselves: ./player.ts moves the game's days on with tickStoryDays, as the app's timer does)
  g.window = {
    localStorage,
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    location: { hash: '', href: 'http://localhost/', search: '' },
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
    setInterval: () => 0,
    clearInterval: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
  };
  return {
    set: (at) => void (now = Math.round(at)),
    close: () => {
      g.Date = RealDate;
      if (hadWindow) g.window = oldWindow;
      else delete g.window;
    },
  };
}
