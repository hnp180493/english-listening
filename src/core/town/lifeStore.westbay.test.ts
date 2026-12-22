// A Westbay person courted, married, divorced and married again through the store, as the panels do (docs/marriage-
// plan.md §7, M4 wiring): Tess, from 0 hearts. Her hearts grow only from listening in Westbay (core/town/cityStore
// finishCityScene → ./cityCourt) and gifts given there; the courtship plays in Westbay, the day's talk from the town is
// a phone call; the divorce is filed at the registry office, the way back is "Nói chuyện lại" in Westbay.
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

describe('Tess of Westbay, from 0 hearts to a second wedding', () => {
  it('listening in Westbay, the courtship there, a call from the town, the divorce, the way back', async () => {
    vi.resetModules();
    const life = await import('./life');
    const store = await import('./lifeStore');
    const town = await import('./store');
    const progress = await import('./progress');
    const friendship = await import('./friendship');
    const cityStore = await import('./cityStore');
    const { courtedIn } = await import('./cityCourt');
    const { CITY_SCENES } = await import('../../data/city');
    let now = T;
    const at = (t: number) => {
      now = t;
      vi.setSystemTime(t);
      return t;
    };
    const earn = (xu: number) => {
      const p = progress.addEarned(town.loadTownProgress(), DEVICE, xu);
      town.commitTown(p, now);
    };
    const hearts = () => friendship.friendHearts(town.loadTownProgress(), 'tess');
    const step = (kind: string, where: 'town' | 'city' = 'city') => store.townRomanceSteps('tess', now, where).find((s) => s.kind === kind);
    store.saveProfile(ME, at(T));
    expect(hearts()).toBe(0);

    // ── 0 → 8 hearts: one scene of hers a day (new ones first, then a re-listen), and a cake she loves ──
    const hers = CITY_SCENES.filter((s) => courtedIn(s).includes('tess'));
    let day = 0;
    while (hearts() < 8 && day < 40) {
      at(T + day * DAY + 3600000);
      const scene = hers[Math.min(day, hers.length - 1)];
      cityStore.finishCityScene(scene, { right: scene.questions.length, asked: scene.questions.length }, now);
      earn(8);
      town.buyTownGift('lemon-cake', now);
      expect(town.giveTownGift('tess', 'lemon-cake', now).ok).toBe(true);
      day++;
    }
    // about as long as with a town resident (a guess: one to two weeks of play)
    expect(day).toBeGreaterThanOrEqual(5);
    expect(day).toBeLessThanOrEqual(14);

    // ── the confession: waits in the town, played in Westbay with a bouquet ──
    at(now + DAY);
    earn(30);
    town.buyTownGift('bouquet', now);
    expect(step('confess', 'town')).toMatchObject({ ready: false, away: 'city' });
    const confess = step('confess')!;
    expect(confess).toMatchObject({ ready: true, spot: { kind: 'place', id: 'tess' } });
    expect(store.finishRomanceStep(confess, null, undefined, now).ok).toBe(true);
    expect(life.courtStage(store.loadTownLife(), now + 1)).toBe('dating');

    // ── her dates, a day each (eight since her route was rewritten, docs/romance-branching.md §13), then a ring at 10
    // hearts, the wedding on the seafront the next day ──
    for (let n = 1; ; n++) {
      at(now + DAY);
      const date = step('date');
      if (!date) {
        expect(n - 1).toBe(8);
        break;
      }
      expect(date.label).toBe(`Hẹn hò lần ${n}`);
      expect(store.finishRomanceStep(date, null, undefined, now).ok).toBe(true);
    }
    while (hearts() < 10) {
      at(now + DAY);
      earn(8);
      town.buyTownGift('lemon-cake', now);
      town.giveTownGift('tess', 'lemon-cake', now);
    }
    at(now + DAY);
    earn(150);
    town.buyTownGift('ring', now);
    expect(store.finishRomanceStep(step('proposal')!, null, undefined, now).ok).toBe(true);
    at(now + DAY);
    const wedding = step('wedding')!;
    expect(wedding.spot).toEqual({ kind: 'district', id: 'w-bay' });
    expect(store.finishRomanceStep(wedding, null, undefined, now).ok).toBe(true);
    expect(life.partnerOf(store.loadTownLife(), now + 1)).toBe('tess');

    // ── married: the day's talk from the town is a phone call ──
    at(now + DAY);
    const call = step('daily', 'town')!;
    expect(call).toMatchObject({ phone: true, ready: true });
    expect(store.finishRomanceStep(call, null, undefined, now).ok).toBe(true);
    expect(step('daily', 'town')?.ready).toBe(false);

    // ── the divorce: filed at the registry office (500 xu), three days, never withdrawn ──
    at(now + DAY);
    earn(500);
    expect(store.fileDivorce(now)).toEqual({ ok: true });
    for (const k of [0, 1, 2]) {
      at(now + (k === 0 ? 1000 : DAY));
      expect(step('consider', 'town')?.ready, `day ${k + 1} from the town`).toBe(false);
      const c = store.townRomanceSteps('tess', now, 'city').find((s) => s.kind === 'consider' && s.ready);
      expect(c, `day ${k + 1}`).toBeTruthy();
      store.finishDrama(c!, { ok: false, hits: ['x'], notes: {} }, now);
    }
    at(now + DAY);
    expect(life.partnerOf(store.loadTownLife(), now)).toBeNull();
    // a week before anybody (the book's rule, ./drama courtAgainAt)
    expect(store.townRomanceSteps('tess', now, 'city')[0]).toMatchObject({ ready: false });
    // her hearts are capped for the first month after it
    expect(hearts()).toBeLessThan(8);

    // ── the way back, a month on: "talk again" heard right, one date, the ring, the wedding ──
    at(now + 40 * DAY);
    expect(hearts()).toBeGreaterThanOrEqual(8);
    expect(step('reconcile', 'town')).toMatchObject({ ready: false, away: 'city' });
    const rec = step('reconcile')!;
    expect(rec.ready).toBe(true);
    expect(store.finishDrama(rec, { ok: true, hits: [], notes: {} }, now).ok).toBe(true);
    at(now + DAY);
    const again = step('date')!;
    expect(again.label).toBe('Hẹn hò lần 1');
    store.finishRomanceStep(again, null, undefined, now);
    at(now + DAY);
    earn(150);
    town.buyTownGift('ring', now);
    expect(store.finishRomanceStep(step('proposal')!, null, undefined, now).ok).toBe(true);
    at(now + DAY);
    expect(store.finishRomanceStep(step('wedding')!, null, undefined, now).ok).toBe(true);
    expect(life.partnerOf(store.loadTownLife(), now + 1)).toBe('tess');
    expect(life.relationsOf(store.loadTownLife(), now + 1).unions.filter((u) => u.who === 'tess')).toHaveLength(2);
  });
});

describe('a confession in Westbay waits for their first talk (docs/town-economy-sim.md, finding 1)', () => {
  it('eight hearts from presents alone are not enough; the first talk heard, they are', async () => {
    vi.resetModules();
    const store = await import('./lifeStore');
    const town = await import('./store');
    const progress = await import('./progress');
    const friendship = await import('./friendship');
    const cityStore = await import('./cityStore');
    const { CITY_SCENES } = await import('../../data/city');
    store.saveProfile(ME, T);
    const p = progress.addGiftCount(town.loadTownProgress(), 'bought', 'bouquet', DEVICE);
    town.commitTown(friendship.addFriendPoints(p, 'claire', 850, DEVICE).progress, T);
    const confess = () => store.townRomanceSteps('claire', T, 'city').find((s) => s.kind === 'confess');
    expect(friendship.friendHearts(town.loadTownProgress(), 'claire')).toBe(8);
    expect(confess()).toMatchObject({ ready: false, need: 'Nghe Claire nói chuyện lần đầu ở Westbay trước đã' });
    cityStore.finishCityScene(CITY_SCENES.find((s) => s.id === 'ct-claire-1')!, { right: 2, asked: 3 }, T);
    expect(confess()).toMatchObject({ ready: true });
  });

  it('everybody of Westbay who can be courted has that first talk, and it can be reached', async () => {
    const { CITY_SUITORS } = await import('../../data/city/romance');
    const { CITY_SCENES } = await import('../../data/city');
    for (const { placeId } of CITY_SUITORS) {
      let id: string | undefined = `ct-${placeId}-1`;
      for (let i = 0; id && i < 10; i++) {
        const scene = CITY_SCENES.find((s) => s.id === id);
        expect(scene, `${placeId}: ${id}`).toBeDefined();
        id = scene?.needs?.[0];
      }
      expect(id, placeId).toBeUndefined();
    }
  });
});
