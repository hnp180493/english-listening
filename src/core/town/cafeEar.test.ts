// "Nghe 1 lần là đúng" at the café counter (cafeStore recordCafeEar): an order met for the first time and served with a
// tray counts once with the plays it took; a customer who ran out of patience, or an order met before, does not.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { CAFE_ALL_ORDERS } from '../../data/townCafe';
import { serve, startShift, trayRight } from './cafe';
import type { CafeBasket, CafeOrder } from './cafeTypes';

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const NOW = new Date(2026, 11, 1, 12, 0).getTime();
let map: Map<string, string>;

beforeEach(() => {
  map = new Map([[P + KEYS.deviceId, JSON.stringify(DEVICE)]]);
  vi.stubGlobal('window', {
    localStorage: { get length() { return map.size; }, key: (i: number) => [...map.keys()][i] ?? null, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
    addEventListener: () => {},
  });
});
afterEach(() => vi.unstubAllGlobals());

const tray = (o: CafeOrder): CafeBasket => ({ ...o.items });
const wrongTray = (o: CafeOrder): CafeBasket => {
  const t = { ...o.items };
  const first = Object.keys(t)[0] as keyof CafeBasket;
  t[first] = (t[first] ?? 0) + 1;
  return t;
};
const day = () => JSON.parse(map.get(P + 'town-ear') ?? 'null')?.devices?.[DEVICE]?.['2026-12-01']?.town?.cafe;

describe('café ear', () => {
  it('the shift keeps the plays of each order', () => {
    const [o] = CAFE_ALL_ORDERS;
    const s = serve(startShift(0, 1), o, tray(o), 2, 1);
    expect(s.lines[0]).toMatchObject({ outcome: 'right', plays: 2, firstListen: false });
    expect(trayRight(o, wrongTray(o))).toBe(false);
  });

  it('first meetings only: right, wrong, late; once met it is not measured again', async () => {
    vi.resetModules();
    const { finishShift } = await import('./cafeStore');
    const [a, b, c] = CAFE_ALL_ORDERS;
    let s = startShift(0, 1);
    s = serve(s, a, tray(a), 1, 1);
    s = serve(s, b, wrongTray(b), 3, 1);
    s = serve(s, c, null, 1, 0);
    finishShift(s, NOW);
    expect(day()).toEqual({ n: 2, ok: 1, wrong: 1, many: 1, slow: 0, ch: 0 });
    // the same orders in another shift: met before, nothing added
    let again = startShift(0, 2);
    again = serve(again, a, tray(a), 1, 1);
    finishShift(again, NOW + 1000);
    expect(day().n).toBe(2);
  }, 30_000);
});
