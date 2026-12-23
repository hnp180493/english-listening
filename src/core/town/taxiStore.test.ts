import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { arriveTaxi, chooseTaxi, closeTaxi, dropTaxi, getTaxiRide, takeFare } from './taxiStore';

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

describe("the taxi's panel closed", () => {
  const now = new Date(2026, 11, 23, 12).getTime();
  beforeEach(() => dropTaxi());

  it('a fare whose end was shown is over: opened again, the panel has a new passenger, not the old pay', () => {
    const first = takeFare(now);
    chooseTaxi(first.fare.to, 10, now);
    expect(arriveTaxi(now + 1000)!.state).toBe('done');
    closeTaxi();
    expect(getTaxiRide()).toBeNull();

    const second = takeFare(now + 2000);
    chooseTaxi(second.options.find((id) => id !== second.fare.to)!, 10, now + 2000);
    expect(getTaxiRide()!.state).toBe('wrong');
    closeTaxi();
    expect(getTaxiRide()).toBeNull();
  });

  it('a passenger asking or under way stays', () => {
    const r = takeFare(now);
    closeTaxi();
    expect(getTaxiRide()).toBe(r);
    chooseTaxi(r.fare.to, 10, now);
    closeTaxi();
    expect(getTaxiRide()!.state).toBe('riding');
  });
});
