// The parse of the review store kept between calls (api.ts readParsed): nothing about it may show, neither in what is
// saved nor in what another tab's write, a new day or a failed save does.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_PREFIX } from '../storage';
import { SENTENCES } from '../../data/sentences';
import { localDay } from './time';
import type { CardId } from './types';

const NOW = new Date(2026, 4, 10, 12, 0).getTime();
const DAY_MS = 86_400_000;
const REVIEW = STORAGE_PREFIX + 'review-cards';
const id = (i: number): CardId => `dict:${SENTENCES[i].id}`;
const card = (i: number, more: object = {}) => ({ id: id(i), due: NOW - DAY_MS, interval: 3, ease: 2.5, reps: 2, lapses: 0, last: NOW - 4 * DAY_MS, lastGrade: 'good', born: 5, seenAt: 9, ...more });
/** A card of a newer build, and one whose fields are in another order. */
const START = JSON.stringify({
  version: 1,
  cards: { 'zeta:q': { x: 1 }, [id(0)]: card(0), [id(1)]: Object.assign({ seenAt: 9, lastGrade: 'hard' }, card(1)), [id(2)]: card(2, { suspended: true }) },
  daily: { newWords: 1, day: localDay(NOW), exempt: [], ids: [], enrolled: 2, extraSec: 0 },
  since: 7,
  notice: null,
  noticeSeenAt: 0,
});

let map: Map<string, string>;
let fail = false;
let parses = 0;
const realParse = JSON.parse;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  map = new Map([[REVIEW, START]]);
  fail = false;
  parses = 0;
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (fail && k === REVIEW) throw new Error('QuotaExceededError');
        map.set(k, v);
      },
      removeItem: (k: string) => void map.delete(k),
    },
    addEventListener: () => {},
  });
  vi.spyOn(JSON, 'parse').mockImplementation((s, r) => {
    if (s.length > 100 && s === map.get(REVIEW)) parses++;
    return realParse(s, r);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

type Api = typeof import('./api');
async function fresh(): Promise<Api> {
  vi.resetModules();
  return import('./api');
}

const STEPS: ((api: Api) => unknown)[] = [
  (a) => a.recordReview(id(0), 'good', { ctx: 'review', enrol: true }),
  (a) => a.recordReview(id(1), 'again', { ctx: 'practice', enrol: true }),
  (a) => a.recordReview(id(5), 'good', { ctx: 'practice', enrol: true }),
  (a) => a.recordReview(id(6), 'again', { ctx: 'practice', enrol: true }),
  (a) => a.recordChunkReview('gonna', 'hard'),
  (a) => a.enrolSeen(id(7)),
  (a) => a.suspendCard(id(0), true),
  (a) => a.unsuspendAll(),
  (a) => a.resetCard(id(1)),
  (a) => a.pullCardIn(id(5)),
  (a) => a.unlockExtra(),
  (a) => a.recordReview(id(5), 'easy', { ctx: 'review', enrol: true }),
  (a) => a.recordReview(id(0), 'good', { ctx: 'practice', enrol: true }),
];

/** What is stored after each step. `cold`: a new page load before every step, so nothing can be kept. */
async function play(cold: boolean): Promise<string[]> {
  map = new Map([[REVIEW, START]]);
  let api = await fresh();
  const out: string[] = [];
  for (const [i, step] of STEPS.entries()) {
    vi.setSystemTime(NOW + i * 5000 + (i > 8 ? DAY_MS : 0)); // midnight passes on the way
    if (cold) api = await fresh();
    step(api);
    out.push(map.get(REVIEW)!);
  }
  return out;
}

describe('the kept parse of the review store', () => {
  it('saves the same bytes as a store read back from storage every time', async () => {
    const warm = await play(false);
    expect(warm).toEqual(await play(true));
    expect(new Set(warm).size).toBeGreaterThan(STEPS.length - 2); // the steps do write
    expect(warm.at(-1)).toContain('"zeta:q":{"x":1}');
  });

  it('one graded card parses the stored text once, and the next one not at all', async () => {
    const api = await fresh();
    api.ensureReconciled();
    api.subscribeReview(() => api.getReviewSnapshot());
    parses = 0;
    api.invalidateReview();
    api.recordReview(id(0), 'good', { ctx: 'review', enrol: true });
    expect(parses).toBeLessThanOrEqual(1);
    parses = 0;
    api.recordReview(id(1), 'good', { ctx: 'review', enrol: true });
    expect(parses).toBe(0);
  });

  it("another tab's write between two calls is seen, a clear too", async () => {
    const api = await fresh();
    api.recordReview(id(0), 'good', { ctx: 'review', enrol: true });
    const other = realParse(map.get(REVIEW)!);
    other.cards[id(9)] = card(9);
    other.cards['zeta:new'] = { y: 2 };
    map.set(REVIEW, JSON.stringify(other));
    expect(api.readReviewStore().cards[id(9)]).toBeDefined();
    api.recordReview(id(1), 'good', { ctx: 'review', enrol: true });
    expect(Object.keys(realParse(map.get(REVIEW)!).cards)).toEqual(expect.arrayContaining([id(9), 'zeta:new', 'zeta:q']));
    map.delete(REVIEW);
    expect(api.readReviewStore().cards).toEqual({});
  });

  it('the same text on a new day starts new counters', async () => {
    const api = await fresh();
    expect(api.readReviewStore().daily).toMatchObject({ enrolled: 2, newWords: 1 });
    expect(api.readReviewStore(NOW + DAY_MS).daily).toEqual({ day: localDay(NOW + DAY_MS), ids: [], exempt: [], extraSec: 0, enrolled: 0 });
    expect(api.readReviewStore().daily.enrolled).toBe(2);
  });

  it('a failed save keeps the answer for this session, and the next save has both', async () => {
    const api = await fresh();
    fail = true;
    expect(api.recordReview(id(0), 'again', { ctx: 'review', enrol: true }).saved).toBe(false);
    expect(map.get(REVIEW)).toBe(START);
    expect(api.readReviewStore().cards[id(0)].lastGrade).toBe('again');
    fail = false;
    vi.setSystemTime(NOW + 1000);
    expect(api.recordReview(id(1), 'again', { ctx: 'review', enrol: true }).saved).toBe(true);
    const cards = realParse(map.get(REVIEW)!).cards;
    expect([cards[id(0)].lastGrade, cards[id(1)].lastGrade]).toEqual(['again', 'again']);
    expect(api.readReviewStore().cards[id(0)].lastGrade).toBe('again');
  });
});

describe('the snapshot is made only when it is read', () => {
  const TALK = 'talk:any-line' as CardId;

  it('the game list is one value per snapshot, and stays the one of that moment', async () => {
    map.set(REVIEW, JSON.stringify({ version: 1, cards: { [TALK]: card(0, { id: TALK }), [id(1)]: card(1) }, since: 7 }));
    const api = await fresh();
    const a = api.getReviewSnapshot();
    api.recordReview(TALK, 'good', { ctx: 'review', enrol: true });
    expect(a.game.map((e) => e.state.reps)).toEqual([2]); // read after the answer: still the list before it
    expect(a.game).toBe(a.game);
    const b = api.getReviewSnapshot(); // nobody subscribed: the write is noticed all the same
    expect(b).not.toBe(a);
    expect(b.game.map((e) => [e.id, e.state.reps])).toEqual([[TALK, 3]]);
    expect(b.entries.map((e) => e.id)).toEqual([id(1)]);
  });

  it("a new card still meets today's budget", async () => {
    map.set(REVIEW, JSON.stringify({ version: 1, cards: {}, daily: { day: localDay(NOW), ids: [], exempt: [], extraSec: 0, enrolled: 999 }, since: 7 }));
    const api = await fresh();
    expect(api.recordReview(id(3), 'good', { ctx: 'practice', enrol: true }).reason).toBe('over-budget');
    expect(api.recordReview(id(3), 'again', { ctx: 'practice', enrol: true }).reason).toBe('enrolled');
  });
});

describe('clock ticks', () => {
  it('coming back to the tab (shown + focus) recomputes once; a write or a new day is never skipped', async () => {
    const api = await fresh();
    let calls = 0;
    api.subscribeReview(() => {
      calls++;
      api.getReviewSnapshot();
    });
    api.getReviewSnapshot();
    const tick = (at: number) => {
      vi.setSystemTime(at);
      const before = calls;
      api.reviewClockTick();
      return calls - before;
    };
    expect([tick(NOW + 60_000), tick(NOW + 60_005), tick(NOW + 60_999), tick(NOW + 61_000)]).toEqual([1, 0, 0, 1]);
    expect(tick(NOW + 60_500)).toBe(1); // the clock went back
    calls = 0;
    api.reviewInputWritten('review-cards');
    api.reviewInputWritten('settings');
    expect(calls).toBe(2);
    const midnight = new Date(2026, 4, 11).getTime();
    expect([tick(midnight - 100), tick(midnight + 100)]).toEqual([1, 1]);
    expect(api.getReviewSnapshot().now).toBe(midnight + 100);
  });
});

describe('a write to the media library', () => {
  const MEDIA = STORAGE_PREFIX + 'media-library';
  const LINE = 'media:m1:1' as CardId;
  const item = (more: object = {}, texts = ['one line', 'two lines']) => ({ id: 'm1', kind: 'file', title: 'T', units: texts.map((text, i) => ({ start: i, end: i + 1, text })), progress: { unitIndex: 0 }, ...more });

  it('leaves the snapshot alone only while the titles and the lines stay the same', async () => {
    map.set(REVIEW, JSON.stringify({ version: 1, cards: { [LINE]: card(0, { id: LINE }) }, since: 7 }));
    map.set(MEDIA, JSON.stringify({ items: [item()] }));
    const api = await fresh();
    const { saveJSON } = await import('../storage');
    let calls = 0;
    api.subscribeReview(() => calls++);
    const write = (...items: object[]) => {
      const before = [calls, api.getReviewSnapshot()] as const;
      saveJSON('media-library', { items });
      const after = api.getReviewSnapshot();
      expect(after !== before[1]).toBe(calls > before[0]);
      return { told: calls > before[0], tracked: after.summary.tracked };
    };
    // the next line, a first play, a score, the date of opening, a setting
    expect(write(item({ progress: { unitIndex: 1, heard: [0], done: [0], scores: { 0: 1 } }, openedAt: 9 }))).toEqual({ told: false, tracked: 1 });
    // a resolver keeps titles and texts by snapshot version: a rename or other words need a new one
    expect(write(item({ title: 'U' }))).toEqual({ told: true, tracked: 1 });
    expect(write(item({ title: 'U' }, ['one line', 'other words']))).toEqual({ told: true, tracked: 1 });
    expect(write(item({ title: 'U' }, ['one line']))).toEqual({ told: true, tracked: 0 });
    expect(write(item({ title: 'U' }))).toEqual({ told: true, tracked: 1 });
    expect(write(item({ title: 'U' }), item({ id: 'm2' }))).toEqual({ told: true, tracked: 1 });
    expect(write()).toEqual({ told: true, tracked: 0 });
  });

  it('sync and restore (no key) still drop everything', async () => {
    map.set(REVIEW, JSON.stringify({ version: 1, cards: { [LINE]: card(0, { id: LINE }) }, since: 7 }));
    const api = await fresh();
    expect(api.getReviewSnapshot().summary.tracked).toBe(0);
    map.set(MEDIA, JSON.stringify({ items: [item()] }));
    api.reloadReview();
    expect(api.getReviewSnapshot().summary.tracked).toBe(1);
  });
});
