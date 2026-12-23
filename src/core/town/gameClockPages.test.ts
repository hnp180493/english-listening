// The game's clock over the pages of one browser (docs/town.md §33): a sleep and then time away, two tabs open at once,
// the app shut, the game started over. Each page is its own copy of the module over one storage, with the storage
// events between them, called in the order App.tsx calls it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { clockMinutes, GAME_DAY_MS, GAME_HOUR_MS } from './clockMath';

type Clock = typeof import('./gameClock');
const SEC = 1000;
const MIN = 60 * SEC;
const HOLD = STORAGE_PREFIX + KEYS.gameHold;
const SHIFT = STORAGE_PREFIX + KEYS.gameClock;
/** A real time at an hour of the shared clock. */
const at = (h: number) => 2_000_000 * GAME_DAY_MS + h * GAME_HOUR_MS;

class Browser {
  map = new Map<string, string>();
  pages: Page[] = [];
  async open(real: number, away: boolean): Promise<Page> {
    vi.setSystemTime(real);
    vi.resetModules();
    const p = new Page(this);
    this.pages.push(p);
    vi.stubGlobal('window', p.win);
    p.clock = await import('./gameClock');
    p.notifyWrite = (await import('../storage')).notifyWrite;
    p.away = away;
    p.run(real, (c) => {
      c.gameNow(real); // the story's ledger ticks at the start
      c.resumeAwayHold(real, away);
    });
    p.show(real, {});
    return p;
  }
}

class Page {
  clock!: Clock;
  notifyWrite!: (key: string) => void;
  away = false;
  front = true;
  private heard: ((e: { key: string | null }) => void)[] = [];
  readonly storage;
  readonly win;
  private readonly b: Browser;
  constructor(b: Browser) {
    this.b = b;
    const tell = (key: string) => b.pages.forEach((o) => o !== this && o.run(null, () => o.heard.forEach((f) => f({ key }))));
    this.storage = {
      get length() {
        return b.map.size;
      },
      key: (i: number) => [...b.map.keys()][i] ?? null,
      getItem: (k: string) => b.map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        b.map.set(k, v);
        tell(k);
      },
      removeItem: (k: string) => {
        b.map.delete(k);
        tell(k);
      },
    };
    this.win = { localStorage: this.storage, addEventListener: (n: string, f: (e: { key: string | null }) => void) => void (n === 'storage' && this.heard.push(f)) };
  }
  /** Runs code as this page (at a real time). */
  run<T>(real: number | null, f: (c: Clock) => T): T {
    if (real !== null) vi.setSystemTime(real);
    const before = (globalThis as { window?: unknown }).window;
    vi.stubGlobal('window', this.win);
    try {
      return f(this.clock);
    } finally {
      vi.stubGlobal('window', before);
    }
  }
  /** App.tsx `sync`: another page of the app, or the tab shown / hidden. */
  show(real: number, to: { away?: boolean; front?: boolean }) {
    Object.assign(this, to);
    this.run(real, (c) => {
      c.setTownHold(!this.away && this.front, real);
      if (this.front) c.beatGameClock(real);
    });
  }
  beat(real: number) {
    if (this.front) this.run(real, (c) => c.beatGameClock(real));
  }
  close(real: number) {
    this.run(real, (c) => c.leaveAwayHold(real, this.away || !this.front));
    this.b.pages = this.b.pages.filter((p) => p !== this);
  }
  day = (real: number) => this.run(real, (c) => c.gameDay(real));
  now = (real: number) => this.run(real, (c) => c.gameNow(real));
}

/** The pages beat every 15 s, a few seconds apart. */
function pass(pages: Page[], from: number, to: number) {
  for (let t = from + 15 * SEC; t <= to; t += 15 * SEC) pages.forEach((p, i) => p.beat(Math.min(to, t + i * 4 * SEC)));
}
const label = (p: Page, real: number) => `day ${p.day(real)}, ${Math.floor(clockMinutes(p.now(real)))} min`;

beforeEach(() => {
  vi.useFakeTimers({ now: at(0) });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('time away after a sleep does not undo the sleep', () => {
  it.each([
    ['the evening', 10, 'evening', false],
    ['the morning', 22, 'morning', false],
    ['the next morning', 10, 'morning', true],
  ] as const)('slept to %s, then 20 minutes on another page: the clock stands where it was left', async (_to, hour, to, nextDay) => {
    const r = at(hour);
    const p = await new Browser().open(r, false);
    p.day(r);
    p.run(r, (c) => c.sleepUntil(to, r, nextDay));
    const left = label(p, r + MIN);
    p.show(r + MIN, { away: true });
    expect(label(p, r + 15 * MIN)).toBe(left);
    p.show(r + 21 * MIN, { away: false });
    expect(label(p, r + 21 * MIN)).toBe(left);
  });

  it('the same with the app shut for 20 minutes, and the clock still comes back after the hours slept for', async () => {
    const b = new Browser();
    const r = at(10);
    const p = await b.open(r, false);
    p.run(r, (c) => c.sleepUntil('evening', r));
    const ends = p.run(r, (c) => c.liveShift(r)!.until);
    const left = p.now(r + MIN);
    p.close(r + MIN);
    const q = await b.open(r + 21 * MIN, false);
    expect(q.now(r + 21 * MIN)).toBe(left);
    const later = ends + 20 * MIN;
    pass([q], r + 21 * MIN, later - 1);
    expect(q.run(later, (c) => c.liveShift(later)!.until)).toBe(later);
    expect(q.now(later - 1) - q.now(later)).toBeGreaterThan(GAME_HOUR_MS);
  });

  it('a sleep saved before the held time was kept with it reads as before', async () => {
    const b = new Browser();
    const r = at(10);
    b.map.set(SHIFT, JSON.stringify({ offset: 8 * GAME_HOUR_MS, until: r + 5 * MIN, slept: r - MIN, days: 0 }));
    const p = await b.open(r, false);
    expect(p.now(r)).toBe(r + 8 * GAME_HOUR_MS);
    pass([p], r, r + 5 * MIN);
    expect(p.now(r + 5 * MIN)).toBe(r + 5 * MIN);
  });
});

describe('the time nobody played is not game time', () => {
  it.each([false, true])('the app shut while a conversation is open (the tab hidden first: %s): the clock stands where it was left', async (hidden) => {
    const b = new Browser();
    const r = at(9);
    const p = await b.open(r, false);
    p.run(r, (c) => c.holdGameClock(r, 'talk'));
    const shut = r + 2 * MIN;
    pass([p], r, shut);
    const left = p.now(shut);
    if (hidden) p.show(shut, { front: false });
    p.close(shut);
    p.run(shut, (c) => c.releaseGameClock(shut, 'talk')); // TownPage's own pagehide, after App's
    const q = await b.open(shut + MIN, false);
    expect(q.now(shut + MIN)).toBe(left);
    expect(q.now(shut + 2 * MIN)).toBe(left + MIN);
  });

  it.each([false, true])('the machine slept with the town in front (a conversation open: %s): the clock goes on from where it stood, read before the first beat too', async (talk) => {
    const p = await new Browser().open(at(9), false);
    const r = at(9);
    if (talk) p.run(r, (c) => c.holdGameClock(r, 'talk'));
    const slept = r + 2 * MIN;
    pass([p], r, slept);
    const left = p.now(slept);
    const woke = slept + 8 * 60 * MIN;
    expect(p.now(woke)).toBe(left);
    p.beat(woke);
    expect(p.now(woke)).toBe(left);
    // (awake again: what is ahead is read at the clock's own pace)
    expect(p.run(woke, (c) => c.gameNow(woke + 10 * MIN))).toBe(left + (talk ? 5 : 10) * MIN);
    pass([p], woke, woke + 3 * MIN);
    if (talk) p.run(woke + 3 * MIN, (c) => c.releaseGameClock(woke + 3 * MIN, 'talk'));
    expect(p.now(woke + 3 * MIN)).toBe(left + (talk ? 1.5 : 3) * MIN);
  });

  it.each([0, 1])('two windows side by side, one in the town, the machine slept: the night is held once (window %s wakes first)', async (first) => {
    const b = new Browser();
    const r = at(9);
    const other = await b.open(r, true);
    const town = await b.open(r + SEC, false);
    pass([town, other], r + SEC, r + 5 * MIN);
    const slept = r + 5 * MIN;
    const left = town.now(slept);
    const woke = slept + 8 * 60 * MIN;
    const pages = first === 0 ? [town, other] : [other, town];
    pages.forEach((p) => p.beat(woke));
    expect(Math.abs(town.now(woke) - left)).toBeLessThanOrEqual(15 * SEC);
    const go = town.now(woke);
    pass([town, other], woke, woke + 5 * MIN);
    expect(town.now(woke + 5 * MIN)).toBe(go + 5 * MIN);
  });
});

describe('the game started over starts at day 1', () => {
  it.each(['Chơi lại thị trấn từ đầu', 'Xóa dữ liệu'])('%s', async (how) => {
    const b = new Browser();
    const r = at(10);
    const p = await b.open(r, false);
    p.day(r);
    const later = r + 8 * GAME_DAY_MS;
    pass([p], r, later);
    expect(p.day(later)).toBe(9);
    p.show(later, { away: true });
    const { resetGame } = await import('./gameReset');
    const { clearAllData } = await import('../backup');
    p.run(later, () => {
      if (how === 'Xóa dữ liệu') clearAllData(p.storage, later);
      else resetGame(p.storage, () => null, later);
      p.notifyWrite('*');
    });
    expect(b.map.has(HOLD)).toBe(false);
    p.beat(later + 300);
    p.close(later + 500);
    const q = await b.open(later + 1500, true);
    q.show(later + 5000, { away: false });
    expect(q.day(later + 5000)).toBe(1);
  });

  it('the reset came from another machine: the clock read before it was applied is forgotten', async () => {
    const b = new Browser();
    const r = at(10);
    b.map.set(HOLD, JSON.stringify({ total: 5000, dayBase: Math.floor(r / GAME_DAY_MS) - 20, awayFrom: r - MIN, seen: null }));
    b.map.set(SHIFT, JSON.stringify({ offset: 0, until: r - MIN, slept: r - MIN, days: 3, skip: 3 * GAME_DAY_MS }));
    const p = new Page(b);
    vi.setSystemTime(r);
    vi.resetModules();
    vi.stubGlobal('window', p.win);
    const c = await import('./gameClock');
    expect(c.gameDay(r)).toBeGreaterThan(20); // read at the app's start
    p.storage.removeItem(HOLD); // applyGameResetHere
    p.storage.removeItem(SHIFT);
    c.forgetGameClock();
    c.resumeAwayHold(r + 10, false);
    expect(c.gameDay(r + 20)).toBe(1);
    expect(c.gameNow(r + 20)).toBe(r + 20);
  });

  it('a restored backup keeps the clock: the time away so far still counts', async () => {
    const r = at(10);
    const p = await new Browser().open(r, false);
    const left = p.now(r + MIN);
    p.show(r + MIN, { away: true });
    p.run(r + 10 * MIN, () => p.notifyWrite('*'));
    p.show(r + 11 * MIN, { away: false });
    expect(p.now(r + 11 * MIN)).toBe(left);
  });
});

describe('two tabs share one clock: the time played in one is never taken back, nor counted twice, by the other', () => {
  /** The town in one tab for 30 minutes, another tab open outside it, hidden behind it. */
  const played = async () => {
    const b = new Browser();
    const r = at(9);
    const other = await b.open(r, true);
    const start = r + 10 * MIN;
    other.show(start, { front: false });
    const town = await b.open(start, false);
    const first = town.now(start);
    const end = start + 30 * MIN;
    pass([town], start, end);
    expect(town.now(end) - first).toBe(30 * MIN);
    return { b, other, town, end, clock: town.now(end), day: town.day(end) };
  };

  it('the time before the town opened in the second tab was away: it did not run the game on', async () => {
    const b = new Browser();
    const r = at(9);
    const other = await b.open(r, true);
    const stood = other.now(r);
    pass([other], r, r + 30 * MIN);
    other.show(r + 30 * MIN, { front: false });
    const town = await b.open(r + 40 * MIN, false);
    expect(town.now(r + 40 * MIN)).toBe(stood);
  });

  it('the tab outside the town closed last', async () => {
    const { b, other, town, end, clock, day } = await played();
    town.close(end);
    other.show(end + SEC, { front: true });
    other.close(end + 5 * SEC);
    const next = await b.open(end + 60 * MIN, false);
    expect(next.now(end + 60 * MIN)).toBe(clock);
    expect(next.day(end + 60 * MIN)).toBe(day);
  });

  it('the town opened in the tab that was outside it', async () => {
    const { other, town, end, clock } = await played();
    town.close(end);
    other.show(end + 5 * MIN, { front: true });
    other.show(end + 9 * MIN, { away: false });
    expect(other.now(end + 9 * MIN)).toBe(clock);
    expect(other.now(end + 10 * MIN)).toBe(clock + MIN);
  });

  it('a tab the browser froze (no storage events) reads what was written before it writes', async () => {
    const { b, other, town, end, clock } = await played();
    b.pages = b.pages.filter((p) => p !== other);
    pass([town], end, end + 10 * MIN);
    town.close(end + 10 * MIN);
    other.show(end + 12 * MIN, { away: false, front: true });
    expect(other.now(end + 12 * MIN)).toBe(clock + 10 * MIN);
  });

  it('two windows side by side, one in the town: the other one does not hold its time back', async () => {
    const b = new Browser();
    const r = at(9);
    const other = await b.open(r, true);
    const town = await b.open(r + SEC, false);
    const from = town.now(r + SEC);
    pass([town, other], r + SEC, r + SEC + 20 * MIN);
    const end = r + SEC + 20 * MIN;
    expect(town.now(end)).toBe(from + 20 * MIN);
    other.close(end + SEC);
    expect(town.now(end + 2 * SEC)).toBe(from + 20 * MIN + 2 * SEC);
    // the town left: the time stands still from there
    town.show(end + 2 * SEC, { away: true });
    pass([town], end + 2 * SEC, end + 10 * MIN);
    expect(town.now(end + 10 * MIN)).toBe(from + 20 * MIN + 2 * SEC);
  });

  it('two tabs outside the town count the time away once', async () => {
    const b = new Browser();
    const r = at(9);
    const one = await b.open(r, false);
    const left = one.now(r + MIN);
    one.show(r + MIN, { away: true });
    const two = await b.open(r + 2 * MIN, true);
    pass([one, two], r + 2 * MIN, r + 30 * MIN);
    two.close(r + 30 * MIN);
    one.show(r + 31 * MIN, { away: false });
    expect(one.now(r + 31 * MIN)).toBe(left);
  });

  it('a tab that died outside the town: the time away it had counted is kept, and the silence after it held', async () => {
    const b = new Browser();
    const r = at(9);
    const p = await b.open(r, false);
    const left = p.now(r + MIN);
    p.show(r + MIN, { away: true });
    pass([p], r + MIN, r + 30 * MIN);
    b.pages = [];
    const q = await b.open(r + 31 * MIN, false);
    expect(q.now(r + 31 * MIN)).toBe(left);
  });

  it('the game started over in one tab: the other does not write the old day back', async () => {
    const b = new Browser();
    const r = at(9);
    const p = await b.open(r, false);
    p.day(r);
    pass([p], r, r + 5 * GAME_DAY_MS);
    const t = r + 5 * GAME_DAY_MS;
    p.show(t, { away: true, front: false });
    const settings = await b.open(t + SEC, true);
    settings.run(t + 2 * SEC, () => {
      settings.storage.removeItem(HOLD);
      settings.notifyWrite('*');
    });
    settings.close(t + 3 * SEC);
    p.show(t + 4 * SEC, { away: false, front: true });
    expect(p.day(t + 4 * SEC)).toBe(1);
  });
});
