// The day's jobs (./jobStore.ts): what pays, and what is only a job done again. Fake localStorage and clock.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

const NOW = new Date(2026, 10, 20, 10).getTime();
const DAY = 86400000;

beforeEach(() => {
  const map = new Map<string, string>([[STORAGE_PREFIX + KEYS.deviceId, JSON.stringify('d-test0001')]]);
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
  vi.useFakeTimers({ now: NOW });
  vi.resetModules();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('a third job of the day pays nothing, but it is not a job done again until it was done today', async () => {
  const { jobDoneToday, jobPaidToday, payJob } = await import('./jobStore');
  const { finishJobRun } = await import('./jobsStore');
  for (const id of ['job-ferry', 'job-m2']) {
    expect(jobDoneToday(id, NOW)).toBe(false);
    payJob(id, 'clean', NOW);
    finishJobRun(id, 'clean', [], NOW);
    expect(jobDoneToday(id, NOW)).toBe(true);
  }
  expect(jobPaidToday('job-half5', NOW)).toBe(true);
  expect(jobDoneToday('job-half5', NOW)).toBe(false);
  expect(payJob('job-half5', 'clean', NOW).xu).toBe(0);
  finishJobRun('job-half5', 'clean', [], NOW);
  expect(jobDoneToday('job-half5', NOW)).toBe(true);
  expect(jobDoneToday('job-half5', NOW + DAY)).toBe(false);
});
