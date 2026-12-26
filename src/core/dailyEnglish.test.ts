import { afterEach, describe, expect, it, vi } from 'vitest';
import { dailyEnglishDue, noteReviewLeft, parseDailyEnglish, readDailyEnglish } from './dailyEnglish';
import { DEVICE_LOCAL_KEYS, KEYS } from './storage';

const NOW = new Date(2026, 11, 26, 9).getTime();
const TODAY = '2026-12-26';
const progress = {
  log: [{ day: '2026-12-25', id: 's:di-tre:0' }, { day: '2026-12-25', id: 's:di-tre:1' }, { day: 'x' }, null, { day: '2027-01-02' }],
  seen: { 's:di-tre:0': { day: '2026-12-24', at: 1, ok: true } },
  cards: { 's:di-tre:0': { due: '2026-12-26' }, 'f:end-up': { due: '2026-12-20' }, 's:di-tre:1': { due: '2026-12-27' }, 's:cua-ban-x:0': { due: '2026-12-20' }, junk: { due: '2026-12-20' } },
};

afterEach(() => vi.unstubAllGlobals());
function browser(entries: Record<string, unknown>) {
  const map = new Map(Object.entries(entries).map(([k, v]) => [k, JSON.stringify(v)]));
  const setItem = vi.fn((k: string, v: string) => void map.set(k, v));
  vi.stubGlobal('window', { localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem, removeItem: (k: string) => void map.delete(k) } });
  return { map, setItem };
}

describe('what Daily English keeps in this browser', () => {
  it('days and due sentences, defensively', () => {
    expect(parseDailyEnglish(progress, ['cua-ban-x'], TODAY)).toEqual({ days: ['2026-12-24', '2026-12-25'], due: 2 });
    for (const junk of [null, 3, [], { log: 1, seen: [], cards: 'x' }]) expect(parseDailyEnglish(junk, null, TODAY)).toEqual({ days: [], due: 0 });
  });
  it('is not read when never opened here or when it is another account’s', () => {
    browser({});
    expect(readDailyEnglish(NOW, null)).toBeNull();
    browser({ 'dich-cau:progress': progress, 'dich-cau:synced': { owner: 'a', synced: '' } });
    expect(readDailyEnglish(NOW, 'b')).toBeNull();
    expect(readDailyEnglish(NOW, 'a')?.days).toHaveLength(2);
    expect(readDailyEnglish(NOW, null)?.days).toHaveLength(2);
  });
  it('is mentioned only while it is in use', () => {
    expect(dailyEnglishDue({ days: ['2026-12-25'], due: 4 }, NOW)).toBe(4);
    expect(dailyEnglishDue({ days: ['2026-12-24'], due: 4 }, NOW)).toBe(0);
    expect(dailyEnglishDue(null, NOW)).toBe(0);
  });
  it('leaves what is left here today, once per change, on this device only', () => {
    const { map, setItem } = browser({});
    noteReviewLeft(12, true, 'a', NOW);
    noteReviewLeft(12, true, 'a', NOW + 1);
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(map.get('nghe-noi-am:review-left')!)).toEqual({ day: TODAY, left: 12, any: true, owner: 'a' });
    expect(DEVICE_LOCAL_KEYS.has(KEYS.reviewLeft) && DEVICE_LOCAL_KEYS.has(KEYS.requestLines)).toBe(true);
  });
});
