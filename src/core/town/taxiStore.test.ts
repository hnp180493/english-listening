import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { townDay, updateDaily } from './progress';
import { commitTown, loadTownProgress, townDevice } from './store';
import { TAXI_PAID_A_DAY } from './taxi';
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

describe('the fares that pay a day', () => {
  it('are no more on a day full of tumbles, scenes and reports', () => {
    const now = new Date(2026, 11, 20, 12).getTime();
    const full = [...Array.from({ length: 10 }, (_, n) => [`hurt-${n}-knee`, `hospital-seen-${n}`, `ride-took-k${n}`, `oh-${n}`]).flat(), 'dp-word-1'];
    commitTown(updateDaily(loadTownProgress(), townDay(now), townDevice(), (d) => ({ ...d, heard: full })), now);
    let paid = 0;
    for (let i = 0; i < TAXI_PAID_A_DAY * 2; i++) {
      const at = now + i * 60_000;
      chooseTaxi(takeFare(at).fare.to, 10, at);
      if (arriveTaxi(at + 1000)!.result!.xu > 0) paid++;
      dropTaxi();
    }
    expect(paid).toBe(TAXI_PAID_A_DAY);
  });
});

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
