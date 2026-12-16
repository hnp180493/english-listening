// What golden hearts bring (owner, 2026-12-16: "làm tiếp sau 10 tim"; docs/town.md §36c): a close friend drops in at the
// house by themselves with a present, and says each line of a quick chat once.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOME_ID } from '../../data/townHome';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { emptyTownLife, withProfile, withStep } from './life';
import { visitorToday } from './home';
import { tasteOf } from './friendship';
import { addFriendSide, emptyTownProgress, type TownProgress } from './progress';

const DAY = 86_400_000;
const T = new Date(2026, 10, 2, 9).getTime();
const DEVICE = 'd-test0001';
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const close = (ids: readonly string[], points: number, bought = [HOME_ID]): TownProgress => ids.reduce((p, id) => addFriendSide(p, id, 'up', DEVICE, points), { ...emptyTownProgress(), bought });
const days = [...Array(12)].map((_, i) => T + i * DAY);

describe('who drops in', () => {
  const ALL = ['cafe', 'friend', 'park', 'shop'];
  const who = (gold: readonly string[], life = emptyTownLife(), bought = [HOME_ID]) => days.map((d) => visitorToday({ ...emptyTownProgress(), bought }, life, d, (id) => (gold.includes(id) ? 3 : 2), ALL)?.placeId ?? null);

  it('one such friend: every other day; more: a day each in turns, never the same two days running', () => {
    expect(who(['cafe']).filter(Boolean)).toHaveLength(6);
    const two = who(['cafe', 'park']);
    expect(new Set(two)).toEqual(new Set(['cafe', 'park']));
    expect(two.every((id, i) => i === 0 || id !== two[i - 1])).toBe(true);
    expect(new Set(who(ALL))).toEqual(new Set(ALL));
  });

  it('nobody without the house or without three golden hearts; never the one who lives there', () => {
    expect(who(ALL, emptyTownLife(), []).every((id) => id === null)).toBe(true);
    expect(who([]).every((id) => id === null)).toBe(true);
    let life = withProfile(emptyTownLife(), ME, T - 60 * DAY);
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, 'cafe', s, T - 30 * DAY + i * DAY);
    expect(who(['cafe', 'park'], life)).not.toContain('cafe');
    expect(who(['cafe', 'park'], life)).toContain('park');
  });

  it('they bring something that gives none of their own tastes away', () => {
    for (const d of days) {
      const v = visitorToday({ ...emptyTownProgress(), bought: [HOME_ID] }, emptyTownLife(), d, () => 3, ALL)!;
      expect(tasteOf(v.placeId, v.gift.id)).toBe('neutral');
      expect(v.gift.romance).toBeFalsy();
    }
  });
});

describe('with the store', { timeout: 60_000 }, () => {
  let map: Map<string, string>;
  beforeEach(() => {
    map = new Map([[STORAGE_PREFIX + KEYS.deviceId, JSON.stringify(DEVICE)]]);
    const storage = {
      get length() {
        return map.size;
      },
      key: (i: number) => [...map.keys()][i] ?? null,
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    };
    vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
    vi.resetModules();
  });
  afterEach(() => vi.unstubAllGlobals());
  const put = (p: TownProgress) => void map.set(STORAGE_PREFIX + KEYS.town, JSON.stringify(p));

  it('the present is in hand, the xu to spend have not moved, and nobody comes twice a day', async () => {
    put(close(['cafe', 'park'], 1300));
    const store = await import('./store');
    const house = await import('./homeStore');
    const { balance } = await import('./economy');
    const { giftInHand } = await import('./friendship');
    const before = balance(store.loadTownProgress());
    const v = house.welcomeVisit(emptyTownLife(), T)!;
    expect(['cafe', 'park']).toContain(v.placeId);
    const p = store.loadTownProgress();
    expect(giftInHand(p, v.gift.id)).toBe(1);
    expect(balance(p)).toBe(before);
    expect(house.welcomeVisit(emptyTownLife(), T + 1000)).toBeNull();
    // the guest asked round is another thing: still possible the same day
    expect(house.inviteGuest('park', T + 2000)).toBe(true);
    expect(house.welcomeVisit(emptyTownLife(), T + DAY)?.placeId).not.toBe(v.placeId);
  });

  it('from six golden hearts a quick chat is said once: no typed line, a xu more for each line understood', async () => {
    put(close(['cafe'], 1600));
    const store = await import('./store');
    const { ONCE_BONUS, LINE_REWARD } = await import('./economy');
    const s = store.startTownConversation('cafe');
    expect(s.ok && s.turns.length > 0 && s.turns.every((t) => t.once && !t.typing)).toBe(true);
    if (!s.ok) return;
    expect(store.recordTownAnswer(s.turns[0].line, 'first', T).reward).toBe(LINE_REWARD.first + ONCE_BONUS);
    expect(store.recordTownAnswer(s.turns[1].line, 'wrong', T).reward).toBe(0);
    const other = store.startTownConversation('friend');
    expect(other.ok && other.turns.some((t) => t.once)).toBe(false);
  });
});
