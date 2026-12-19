// The moods through the stores (docs/mood.md): words that were enough end a quarrel in the book and in the chat at once, a
// present given while cross, the counter's tip, a jealousy while only dating. Fake localStorage; fresh modules each time.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import type { ChatMood } from '../chat/types';

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const DAY = 86400000;
const T = new Date(2026, 10, 2, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  map.set(P + KEYS.deviceId, JSON.stringify(DEVICE));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

/** With Emma up to `last`, 9 hearts. */
async function seed(last: 'dating' | 'married') {
  vi.resetModules();
  const life = await import('./life');
  const progress = await import('./progress');
  const friendship = await import('./friendship');
  let l = life.withProfile(life.emptyTownLife(), ME, T);
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) {
    l = life.withStep(l, 'cafe', s, T + i * DAY);
    if (s === last) break;
  }
  map.set(P + KEYS.townLife, JSON.stringify(l));
  map.set(P + KEYS.town, JSON.stringify(friendship.addFriendPoints(progress.emptyTownProgress(), 'cafe', 950, DEVICE).progress));
  const store = await import('./lifeStore');
  const mood = await import('./moodStore');
  return { store, mood, friendship };
}
const bad = { ok: false, hits: ['x'], notes: {} };

/** Their last replies in the chat, a minute apart, the last a minute before `now`. */
function texts(who: string, now: number, ...moods: ChatMood[]) {
  const msgs = moods.map((m, i) => ({ id: `msg-${i}`, at: now - (moods.length - i) * 60_000, from: 'them', text: 'x', mood: m }));
  map.set(P + KEYS.chatThreads, JSON.stringify({ version: 1, threads: { [who]: { cleared: 0, msgs } } }));
}

describe('made up in words', () => {
  it('a quarrel waiting in married life is over in the book and as a mood', async () => {
    const { store, mood } = await seed('married');
    const d = T + 20 * DAY;
    store.noteJealousy('friend', 'gift', d);
    expect(mood.moodNow('cafe', d + 1000)).toMatchObject({ mood: 'jealous', why: 'jealous-gift', other: 'friend', decline: 'quarrel' });
    // a sulking answer in the middle of it does not change what it is about
    texts('cafe', d + 1400, 'pout');
    expect(mood.moodNow('cafe', d + 1400)).toMatchObject({ why: 'jealous-gift', decline: 'quarrel' });
    expect(mood.noteSorry('cafe', 'soft', d + 1500)).toBe(0);
    expect(mood.moodNow('cafe', d + 1600).decline).toBe('quarrel');
    // a second 'soft' one since it began makes it up
    expect(mood.sorryResult('cafe', 'soft', d + 1700)).toBe('ok');
    expect(mood.noteSorry('cafe', 'ok', d + 2000)).toBeGreaterThan(0);
    expect(store.townRomanceSteps('cafe', d + 3000).some((s) => s.kind === 'quarrel' || s.kind === 'cold' || s.kind === 'apology')).toBe(false);
    expect(mood.moodNow('cafe', d + 3000)).toMatchObject({ mood: 'happy', why: 'made-up', decline: null });
  });

  it('the cold day after a quarrel that was not made up, too', async () => {
    const { store, mood } = await seed('married');
    const d = T + 20 * DAY;
    store.noteJealousy('friend', 'gift', d);
    const q = store.townRomanceSteps('cafe', d + 1000).find((s) => s.kind === 'quarrel')!;
    store.finishDrama(q, bad, d + 2000);
    const next = d + DAY;
    expect(mood.moodNow('cafe', next)).toMatchObject({ mood: 'jealous', strength: 3, decline: 'cold' });
    mood.noteSorry('cafe', 'ok', next + 1000);
    expect(mood.moodNow('cafe', next + 2000).decline).toBeNull();
    expect(store.townRomanceSteps('cafe', next + 2000).some((s) => s.kind === 'cold' || s.kind === 'apology')).toBe(false);
  });

  it('made up in its scene: the angry texts before it are over too', async () => {
    const { store, mood } = await seed('married');
    const d = T + 20 * DAY;
    store.noteJealousy('friend', 'gift', d);
    texts('cafe', d + 120_000, 'angry', 'angry');
    const q = store.townRomanceSteps('cafe', d + 130_000).find((s) => s.kind === 'quarrel')!;
    store.finishDrama(q, { ok: true, hits: [], notes: {} }, d + 140_000);
    expect(mood.moodNow('cafe', d + 150_000)).toMatchObject({ why: 'made-up', decline: null });
  });

  it('jealous while only dating: turned away, a date waits, and words alone mend it', async () => {
    const { store, mood } = await seed('dating');
    const effects = await import('./moodEffects');
    const d = T + 5 * DAY;
    store.noteJealousy('friend', 'outing', d);
    const m = mood.moodNow('cafe', d + 1000);
    expect(m).toMatchObject({ mood: 'jealous', why: 'jealous-outing', decline: 'texts' });
    expect(effects.cardMends(m)).toBe(true);
    expect(effects.makeUpTopic(m)).toBe('outing');
    const steps = effects.gateSteps(store.townRomanceSteps('cafe', d + 1000), m, 'wait');
    expect(steps.filter((s) => s.kind === 'date').map((s) => [s.ready, s.need])).toEqual([[false, 'wait']]);
    expect(steps.find((s) => s.kind === 'break-up')?.ready).toBe(true);
    mood.noteSorry('cafe', 'ok', d + 2000);
    expect(mood.moodNow('cafe', d + 3000).why).toBe('made-up');
  });
});

describe('texts change the town', () => {
  it('angry texts: turned away; a present they like counts for half', async () => {
    const { mood, friendship } = await seed('dating');
    const progress = await import('./progress');
    const effects = await import('./moodEffects');
    const now = T + 10 * DAY;
    texts('cafe', now, 'angry', 'angry');
    const m = mood.moodNow('cafe', now);
    expect(m).toMatchObject({ mood: 'angry', strength: 3, decline: 'texts' });
    expect(effects.moodSign(m)).toBe('cross');
    expect(effects.restFace(m)).toBe('angry');
    const { loadTownProgress } = await import('./store');
    const { TOWN_GIFTS } = await import('../../data/townGifts');
    const liked = TOWN_GIFTS.find((g) => !g.romance && friendship.tasteOf('cafe', g.id) === 'likes')!;
    const had = progress.addGiftCount(loadTownProgress(), 'bought', liked.id, DEVICE);
    const full = friendship.giveGift(had, 'cafe', liked.id, now, DEVICE);
    const half = friendship.giveGift(had, 'cafe', liked.id, now, DEVICE, (taste, n) => effects.giftPoints(m, taste, n));
    expect(full.ok && half.ok && half.points * 2 <= full.points && half.points > 0).toBe(true);
  });

  it('warm texts: a customer who is glad is closer and leaves a tip, once a day', async () => {
    const { mood, friendship } = await seed('dating');
    const progress = await import('./progress');
    const now = T + 10 * DAY;
    const { CAFE_ALL_ORDERS } = await import('../../data/townCafe');
    const order = CAFE_ALL_ORDERS[0];
    const who = order.placeId;
    map.set(P + KEYS.town, JSON.stringify(friendship.addFriendPoints(progress.emptyTownProgress(), who, 950, DEVICE).progress));
    texts(who, now, 'happy', 'laugh');
    expect(mood.moodNow(who, now)).toMatchObject({ strength: 2, why: 'warm-texts' });
    const { finishShift } = await import('./cafeStore');
    const { loadTownProgress } = await import('./store');
    const shift = () => ({ seed: 1, lines: [{ orderId: order.id, outcome: 'right', points: 10 }], score: 10, combo: 1, bestCombo: 1, hearts: 3, skill: 0 }) as unknown as Parameters<typeof finishShift>[0];
    const earned = () => JSON.stringify(loadTownProgress().earned);
    const before = earned();
    expect(finishShift(shift(), now).tips).toEqual([who]);
    const after = earned();
    expect(after).not.toBe(before);
    expect(finishShift(shift(), now + 1000).tips).toEqual([]);
    expect(earned()).toBe(after);
  });
});
