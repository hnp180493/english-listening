import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GAME_KEPT, keepRecent, keptFrom, MAX_ATTEMPTS } from './attemptsKept';
import { mergeStats } from './syncMerge';

const T = Date.UTC(2026, 11, 1);
interface A {
  at: number;
  module: string;
  itemId: string;
  correct: boolean;
  seen: string[];
  missed: string[];
}
const a = (i: number, module = 'dictation'): A => ({ at: T + i, module, itemId: `i${i}`, correct: true, seen: module === 'town' ? [] : ['linking'], missed: [] });
const run = (from: number, to: number, module?: string) => Array.from({ length: to - from }, (_, k) => a(from + k, module));
interface Stats {
  attempts: A[];
  byPhenomenon: Record<string, { seen: number; missed: number }>;
  activeDays: string[];
}
const count = (list: A[], module: string) => list.filter((x) => x.module === module).length;
const stats = (attempts: A[], seen = count(attempts, 'dictation')): Stats => ({ attempts, byPhenomenon: { linking: { seen, missed: 0 } }, activeDays: [] });
const merge = (x: Stats, y: Stats) => mergeStats(x, y) as Stats;
/** The rule until 2026-12-26, still running on a machine that has not loaded the new build. */
const oldKeep = (list: A[]) => list.slice(-MAX_ATTEMPTS);

describe('answers kept', () => {
  it('while there is room, everything', () => {
    const list = [...run(0, 300), ...run(300, 1000, 'town')];
    expect(keepRecent(list)).toEqual(list);
    expect(keptFrom(list.slice(1))).toBe(-Infinity);
  });
  it('then the town goes first: a week of it pushes no study answer out', () => {
    const kept = keepRecent([...run(0, 780), ...run(780, 2000, 'town')]);
    expect(kept).toHaveLength(MAX_ATTEMPTS);
    expect(count(kept, 'dictation')).toBe(780);
    expect(kept.at(-1)!.at).toBe(T + 1999);
    expect(keptFrom(kept)).toBe(T);
  });
  it('and the oldest study answers once the town is down to its last', () => {
    const kept = keepRecent([...run(0, 500, 'town'), ...run(500, 1600)]);
    expect(count(kept, 'town')).toBe(GAME_KEPT);
    expect(kept.find((x) => x.module === 'town')!.at).toBe(T + 300);
    expect(kept.find((x) => x.module === 'dictation')!.at).toBe(T + 800);
    expect(keptFrom(kept)).toBe(T + 800);
    expect(keepRecent(run(0, 1005))).toEqual(run(5, 1005));
  });
});

describe('two machines', () => {
  it('one left behind does not count again what the other dropped', () => {
    const there = stats([...run(0, 300, 'town'), ...run(300, 500)]);
    const here = stats(keepRecent([...run(0, 300, 'town'), ...run(300, 1400)]), 1100); // study kept from 600
    expect(merge(here, there).byPhenomenon.linking.seen).toBe(1100);
    // cut by the old rule here, then one more answer by the new one: the list stays full, and says so
    const old = oldKeep([...run(0, 900), ...run(900, 1300, 'town')]);
    const next = stats(keepRecent([...old, a(1300)]), 901);
    expect(next.attempts).toHaveLength(MAX_ATTEMPTS);
    expect(merge(next, stats(run(0, 900))).byPhenomenon.linking.seen).toBe(901);
  });
  it('nor round after round with a machine still on the old rule', () => {
    let all = [...run(0, 1000), ...run(1000, 1150, 'town')];
    let mine = stats(keepRecent(all), 1000);
    let theirs = stats(oldKeep(all), 1000);
    for (let r = 0; r < 5; r++) {
      const at = 2000 + r * 100;
      const [x, y] = [run(at, at + 5), run(at + 50, at + 55)];
      all = [...all, ...x, ...y];
      mine = stats(keepRecent([...mine.attempts, ...x]), mine.byPhenomenon.linking.seen + 5);
      theirs = stats(oldKeep([...theirs.attempts, ...y]), theirs.byPhenomenon.linking.seen + 5);
      const m = merge(mine, theirs);
      expect(m.byPhenomenon.linking.seen).toBe(1000 + 10 * (r + 1));
      mine = m;
      theirs = { ...m, attempts: oldKeep([...theirs.attempts, ...m.attempts.filter((q) => !theirs.attempts.some((w) => w.at === q.at))].sort((p, q) => p.at - q.at)) };
    }
  });
  it('what was really done on the other one is counted', () => {
    const shared = run(0, 10);
    expect(merge(stats([...shared, a(20)]), stats([...shared, a(21), a(22)])).byPhenomenon.linking.seen).toBe(13);
  });
  it('the same whichever machine is the newer, twice the same, in any order', () => {
    let seed = 7;
    const ri = (n: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
    const some = () => {
      const [s, g] = [ri(900), 900 + ri(900)];
      return stats(keepRecent([...run(s, s + ri(1100)), ...run(g, g + ri(900), 'town')].sort((x, y) => x.at - y.at)));
    };
    const list = (s: Stats) => s.attempts.map((x) => `${x.at}${x.module}`).join();
    for (let i = 0; i < 40; i++) {
      const [x, y, z] = [some(), some(), some()];
      const xy = merge(x, y);
      expect(xy).toEqual(merge(y, x));
      expect(merge(xy, xy)).toEqual(xy);
      expect(merge(xy, y)).toEqual(xy);
      expect(list(merge(xy, z))).toBe(list(merge(x, merge(y, z))));
    }
  }, 20_000);
});

describe('core/stats', () => {
  beforeEach(() => {
    vi.resetModules();
    const map = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
      addEventListener: () => {},
    });
  });
  it('keeps the study answers through a day of the town', async () => {
    const { loadStats, recordAttempt } = await import('./stats');
    for (let i = 0; i < 5; i++) recordAttempt({ module: 'dictation', itemId: `s${i}`, correct: true, seen: [], missed: [], at: T + i });
    for (let i = 0; i < 1100; i++) recordAttempt({ module: 'town', itemId: `t${i}`, correct: true, seen: [], missed: [], at: T + 10 + i });
    const { attempts } = loadStats();
    expect(attempts).toHaveLength(MAX_ATTEMPTS);
    expect(attempts.filter((x) => x.module === 'dictation')).toHaveLength(5);
  }, 20_000);
});
