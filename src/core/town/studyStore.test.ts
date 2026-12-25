// Home's line about the study and the town, the payment as the town opens, and the lanterns over the square.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { emptyHistory, type HistoryStore } from '../history';
import { KEYS, STORAGE_PREFIX } from '../storage';

const DEVICE = 'd-test0001';
const NOW = new Date(2026, 11, 24, 12, 0).getTime();
let map: Map<string, string>;

beforeEach(() => {
  vi.resetModules();
  map = new Map([[STORAGE_PREFIX + KEYS.deviceId, JSON.stringify(DEVICE)]]);
  const localStorage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  vi.stubGlobal('window', { localStorage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

const studied = (days: Record<string, Record<string, number>>) => {
  const h: HistoryStore = emptyHistory();
  for (const [device, own] of Object.entries(days)) {
    h.devices[device] = Object.fromEntries(Object.entries(own).map(([day, ok]) => [day, { mod: { dictation: { n: ok, ok } } }]));
  }
  map.set(STORAGE_PREFIX + KEYS.history, JSON.stringify(h));
};

it('what waits is paid once as the town opens; the lanterns count every device', async () => {
  const { studyLanterns, studyToday } = await import('./studyStore');
  const { settleStudy } = await import('./studySettle');
  expect(studyToday(NOW)).toEqual({ waiting: 0, paid: 0 });
  expect(studyLanterns(NOW)).toBe(0);

  studied({ [DEVICE]: { '2026-12-24': 12 }, 'd-other001': { '2026-12-23': 12, '2026-12-24': 1 } });
  expect(studyToday(NOW)).toEqual({ waiting: 12, paid: 0 });
  expect(settleStudy(NOW)).toBe(12);
  expect(studyToday(NOW)).toEqual({ waiting: 0, paid: 12 });
  expect(settleStudy(NOW)).toBe(0);
  expect(studyLanterns(NOW)).toBe(2);
});
