import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STREET_TALKS } from '../../data/streetTalks';
import { STORAGE_PREFIX as P } from '../storage';
import { streetPlan } from './streetTalk';

const NOW = new Date(2026, 11, 26, 10).getTime();
let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  vi.resetModules();
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
    addEventListener: () => {},
  });
});
afterEach(() => vi.unstubAllGlobals());

const lineOf = (placeId: string, n = 0) => STREET_TALKS.filter((t) => t.placeId === placeId).flatMap(streetPlan).map((p) => p.line).filter((l) => l.text.split(/\s+/).length >= 4)[n];
const card = (ref: string) => JSON.parse(map.get(P + 'review-cards') ?? '{}').cards?.['talk:' + ref];
const RIGHT = { score: 1, seen: [], missed: [], hinted: false, total: 6, matched: 6, extra: 0, revealed: false };
const WRONG = { ...RIGHT, score: 0.5, matched: 3 };

async function open() {
  const store = await import('./requestStore');
  const { recordReview } = await import('../review/api');
  const [today] = store.openRequestsNow(NOW);
  return { ...store, today, miss: (ref: string, at: number) => recordReview(`talk:${ref}`, 'again', { ctx: 'practice', enrol: true, now: at }) };
}

describe('"Nhờ việc" asks for a line that was missed', () => {
  it('the day’s own line when nothing of theirs was missed, another person’s miss included', async () => {
    const { requestNow, today, miss } = await open();
    miss(lineOf(today.placeId === 'cafe' ? 'square' : 'cafe').id, NOW - 9e6);
    expect(requestNow(today.placeId, NOW)).toEqual(today);
    expect(requestNow('clinic', NOW)).toBeNull();
    expect(requestNow(null, NOW)).toBeNull();
  });
  it('the one waiting longest, kept for the day also once it was heard right', async () => {
    const { requestNow, gradeRequest, today, miss } = await open();
    const [a, b] = [lineOf(today.placeId, 0), lineOf(today.placeId, 1)];
    miss(b.id, NOW - 9e6);
    miss(a.id, NOW - 5e6);
    const asked = requestNow(today.placeId, NOW)!;
    expect(asked).toMatchObject({ placeId: today.placeId, line: { id: b.id }, missed: `talk:${b.id}` });
    gradeRequest(asked, RIGHT, NOW);
    expect(card(b.id)).toMatchObject({ interval: 1, reps: 1 });
    expect(requestNow(today.placeId, NOW + 6e4)?.line.id).toBe(b.id);
  });
  it('counts the first answer of the day only, and nothing for the day’s own line', async () => {
    const { requestNow, gradeRequest, today, miss } = await open();
    const a = lineOf(today.placeId);
    gradeRequest(today, RIGHT, NOW);
    expect(map.get(P + 'stats')).toBeUndefined();
    miss(a.id, NOW - 9e6);
    const asked = requestNow(today.placeId, NOW)!;
    gradeRequest(asked, WRONG, NOW);
    const after = card(a.id);
    expect(after).toMatchObject({ lastGrade: 'again', reps: 0 });
    gradeRequest(asked, RIGHT, NOW + 6e5);
    expect(card(a.id)).toEqual(after);
  });
  it('is not asked when its card is gone or put away since, nor before its day', async () => {
    const { requestNow, today, miss } = await open();
    const a = lineOf(today.placeId);
    miss(a.id, NOW - 9e6);
    expect(requestNow(today.placeId, NOW)?.missed).toBe(`talk:${a.id}`);
    const store = JSON.parse(map.get(P + 'review-cards')!);
    const put = (cards: unknown) => {
      map.set(P + 'review-cards', JSON.stringify({ ...store, cards }));
      vi.resetModules();
    };
    const c = store.cards[`talk:${a.id}`];
    for (const cards of [{}, { [c.id]: { ...c, suspended: true } }]) {
      put(cards);
      expect((await open()).requestNow(today.placeId, NOW)).toEqual(today);
    }
    map.delete(P + 'request-lines');
    put({ [c.id]: { ...c, interval: 3, reps: 2, due: NOW + 864e5 } });
    expect((await open()).requestNow(today.placeId, NOW)).toEqual(today);
  });
  it('a missed line still pays like any other', async () => {
    const { requestNow, settleRequest, today, miss } = await open();
    miss(lineOf(today.placeId).id, NOW - 9e6);
    requestNow(today.placeId, NOW);
    expect(settleRequest(today.placeId, RIGHT, NOW).xu).toBeGreaterThan(0);
    expect(settleRequest(today.placeId, RIGHT, NOW).xu).toBe(0);
  });
});
