// "Đặt lại tiến độ cụm từ" pressed on the real page (rendered on the server: no effects), then merged with another machine.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_PREFIX } from '../../core/storage';
import { mergeData } from '../../core/syncMerge';
import DrillPage from './DrillPage';
import { emptyDrillStore } from './drillStore';

const page = vi.hoisted(() => ({ onReset: null as null | (() => void) }));
vi.mock('../../core/nav', async (orig) => ({ ...(await orig<typeof import('../../core/nav')>()), useRoute: () => ({ name: 'drill', params: { view: 'list' } }) }));
vi.mock('./ChunkList', () => ({
  default: (p: { onReset: () => void }) => {
    page.onReset = p.onReset;
    return null;
  },
}));
vi.mock('../../components/PageHeader', () => ({ default: () => null }));

const KEY = STORAGE_PREFIX + 'drill-cards';
const map = new Map<string, string>();

beforeEach(() => {
  map.clear();
  const localStorage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) };
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('window', { localStorage, addEventListener: () => {}, removeEventListener: () => {} });
});

describe('the reset of the phrase cards', () => {
  it("is not undone by another machine's older cards", () => {
    renderToString(createElement(DrillPage));
    page.onReset?.();
    const now = Date.now();
    map.set(KEY, JSON.stringify(emptyDrillStore(now))); // what the page's save effect writes
    const card = { id: 'gonna', due: now, interval: 20, ease: 2.5, reps: 5, lapses: 2, lastGrade: 'good' };
    const remote = { [KEY]: JSON.stringify({ ...emptyDrillStore(now), cards: { gonna: card } }) };
    for (const remoteNewer of [true, false]) {
      expect(JSON.parse(mergeData(Object.fromEntries(map), remote, remoteNewer)[KEY]).cards).toEqual({});
    }
  });
});
