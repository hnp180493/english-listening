// The early fetch of Westbay's page: a failed one is silent and does not spoil the ride's own.
import { expect, it, vi } from 'vitest';
import { loadCityPage, warmCityPage } from './loadCityPage';

const asked = vi.hoisted(() => ({ n: 0 }));
vi.mock('../../i18n/load', () => ({
  withDictionary: (name: string, load: () => Promise<unknown>) => () => {
    expect(name).toBe('city');
    return ++asked.n === 1 ? Promise.reject(new Error('offline')) : load();
  },
}));
vi.mock('./city/CityPage', () => ({ default: 'Westbay' }));

it('fails without a word, and the ride asks again', async () => {
  // (vitest fails the run on a rejection nobody caught)
  warmCityPage();
  await new Promise((r) => setTimeout(r, 20));
  expect((await loadCityPage()).default).toBe('Westbay');
  expect(asked.n).toBe(2);
});
