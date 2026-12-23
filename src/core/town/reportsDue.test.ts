// The manager's word (./officeStore.ts) and an asset's report (./assetsStore.ts): the panel takes it as it opens, and
// the game's day (14 min 20 s) may turn before the learner answers.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assetsNow, payReport } from './assetsStore';
import { GAME_DAY_MS } from './clockMath';
import { officeNow, payWord } from './officeStore';
import { commitTown, loadTownProgress } from './store';

const mem = new Map<string, string>();
const storage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
  key: (i: number) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size;
  },
};

beforeEach(() => {
  mem.clear();
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

describe('answered after the game day turned', () => {
  const turn = Math.ceil(new Date(2026, 11, 23, 12).getTime() / GAME_DAY_MS) * GAME_DAY_MS;
  const open = turn - 20_000;
  const answer = turn + 10_000;

  it("the manager's word pays as it said, once, and the new day's word still waits", () => {
    const word = officeNow(open).word!;
    expect(payWord(word.gameDay, true, answer)).toBeGreaterThan(0);
    expect(payWord(word.gameDay, true, answer + 1000)).toBe(0);
    const next = officeNow(answer + 1000).word!;
    expect(next.gameDay).toBe(word.gameDay + 1);
    expect(payWord(next.gameDay, true, answer + 2000)).toBeGreaterThan(0);
    // (two a real day, WORDS_PAID_A_DAY)
    expect(payWord(next.gameDay + 1, true, answer + GAME_DAY_MS)).toBe(0);
  });

  it("an asset's report pays as it said, once; a day not come yet never does", () => {
    commitTown({ ...loadTownProgress(), bought: ['asset-stall'] }, open);
    const report = assetsNow(open).find((a) => a.id === 'asset-stall')!.report!;
    expect(payReport('asset-stall', report.gameDay + 1, 0, open)).toBe(0);
    expect(payReport('asset-stall', report.gameDay, 0, answer)).toBeGreaterThan(0);
    expect(payReport('asset-stall', report.gameDay, 0, answer + 1000)).toBe(0);
  });
});
