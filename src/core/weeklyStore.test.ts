import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { weekBest } from './weekly';

beforeEach(() => {
  const map = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
    addEventListener: () => {},
  });
  vi.resetModules();
});
afterEach(() => vi.unstubAllGlobals());

describe('recordWeeklyRun', () => {
  it('a run finished after Sunday midnight counts for the week whose sentences were played', async () => {
    const { recordWeeklyRun } = await import('./weeklyStore');
    const s = recordWeeklyRun(92, '2026-12-14', new Date(2026, 11, 21, 0, 5).getTime()); // Monday of the next week
    expect(weekBest(s, '2026-12-14')).toBe(92);
    expect(weekBest(s, '2026-12-21')).toBeNull();
  });
});
