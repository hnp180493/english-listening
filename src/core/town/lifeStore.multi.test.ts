// Dating two at once through the store, as the panels do (docs/marriage-plan.md §18; QA 2026-11-29 NEW-C1): the love
// panel always opened on the first one dated, so a second confession could never be made and the group scene never
// came. Here: Emma, then Mia the next day (nothing seeded with withStep), the panel opening on whoever it was opened
// beside, the group scene two days on with both of them, and back to the partner once engaged.
// Fake localStorage and Date; each run imports fresh modules.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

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
  vi.useFakeTimers({ now: T, toFake: ['Date'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('two at once, through the store', () => {
  it('confess to Emma, then to Mia beside her; the panel opens on whoever it was opened beside; the group scene comes', async () => {
    vi.resetModules();
    const store = await import('./lifeStore');
    const town = await import('./store');
    const progress = await import('./progress');
    const friendship = await import('./friendship');
    const { confrontNow } = await import('./drama');
    const { loveOpensOn, loveListOpen } = await import('./romance');
    const { suitorsFor } = await import('../../data/romance');
    let now = T;
    const at = (t: number) => {
      now = t;
      vi.setSystemTime(t);
      return t;
    };
    const courtable = (id: string) => suitorsFor('male').some((s) => s.placeId === id);
    const panel = (focus: string | null) => loveOpensOn(store.loadTownLife(), focus, courtable, now);
    const step = (who: string, kind: string) => store.townRomanceSteps(who, now).find((s) => s.kind === kind);
    store.saveProfile(ME, at(T));
    // eight hearts with each (standing in for weeks of listening) and a bouquet each, bought with xu earned
    let p = town.loadTownProgress();
    for (const who of ['cafe', 'friend']) p = friendship.addFriendPoints(p, who, 820, DEVICE).progress;
    // …and their stories heard (a confession waits for them: episodes.ts untoldEpisode)
    for (const who of ['cafe', 'friend']) for (let i = 1; i <= 6; i++) p = progress.updateEpisode(p, `${who}-${i}`, (e) => ({ ...e, stage: 1, at: T, okAt: T }));
    p = progress.addEarned(p, DEVICE, 60);
    town.commitTown(p, now);
    expect(town.buyTownGift('bouquet', now).ok).toBe(true);
    expect(town.buyTownGift('bouquet', now).ok).toBe(true);

    // ── Emma first: opened beside her ──
    expect(panel('cafe')).toBe('cafe');
    expect(panel(null)).toBeNull();
    const c1 = step('cafe', 'confess')!;
    expect(c1.ready).toBe(true);
    expect(store.finishRomanceStep(c1, null, undefined, now).ok).toBe(true);

    // ── the next day, opened beside Mia: Mia's page (it used to be Emma's), a way back to the list ──
    at(now + DAY);
    expect(panel('friend')).toBe('friend');
    expect(panel(null)).toBe('cafe'); // one dated, opened from nowhere in particular: her, as before
    expect(loveListOpen(store.loadTownLife(), now)).toBe(true);
    const c2 = step('friend', 'confess')!;
    expect(c2.ready).toBe(true);
    expect(store.finishRomanceStep(c2, null, undefined, now).ok).toBe(true);
    // two dated, opened from nowhere: the list, to pick one
    expect(panel(null)).toBeNull();
    expect(panel('friend')).toBe('friend');
    expect(panel('cafe')).toBe('cafe');
    expect(confrontNow(store.loadTownLife(), now + 1)).toBeNull(); // the town has not talked yet

    // ── two days after the newest: the group scene, on either page, with both ──
    at(now + 2 * DAY);
    expect(confrontNow(store.loadTownLife(), now)).toEqual(['cafe', 'friend']);
    for (const who of ['cafe', 'friend']) expect(step(who, 'confront')).toMatchObject({ ready: true, group: ['cafe', 'friend'] });
    const scene = step('friend', 'confront')!;
    expect(store.finishDrama(scene, { ok: true, hits: [], notes: {} }, now).ok).toBe(true);
    expect(confrontNow(store.loadTownLife(), now + 1)).toBeNull();
  });

  it('engaged: the panel opens on the partner whoever it was opened beside, and no list', async () => {
    vi.resetModules();
    const store = await import('./lifeStore');
    const { withStep } = await import('./life');
    const { loveOpensOn, loveListOpen } = await import('./romance');
    const { saveJSON } = await import('../storage');
    store.saveProfile(ME, T);
    // (the engagement itself is the solo courtship's, tested elsewhere: seeded here)
    saveJSON(KEYS.townLife, withStep(withStep(store.loadTownLife(), 'cafe', 'dating', T), 'cafe', 'engaged', T + DAY));
    const now = T + 2 * DAY;
    expect(loveOpensOn(store.loadTownLife(), 'friend', () => true, now)).toBe('cafe');
    expect(loveListOpen(store.loadTownLife(), now)).toBe(false);
  });
});
