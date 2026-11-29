// "Nhà riêng" (docs/town.md "Nhà riêng"): the rules (./home) and the store (./homeStore) with a fake localStorage.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOME_COST, HOME_ID, HOME_ITEMS } from '../../data/townHome';
import { HOME_SITE } from '../../data/townHomeSite';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { spentTotal, townItem } from './economy';
import { atHome, GUEST_MARK, guestsWelcome, guestToday, homeBuyCheck, homeItemsOwned, homeTime, homeUses, ownsHome } from './home';
import { emptyTownLife, withEvent, withKid, withProfile, withStep, type TownLife } from './life';
import { addEarned, emptyTownProgress, townDay, updateDaily } from './progress';

const DAY = 86400000;
const SAT = new Date(2026, 10, 28, 10).getTime();
const TUE = SAT - 4 * DAY;
const DEVICE = 'd-test0001';
const man = () => withProfile(emptyTownLife(), { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, SAT - 60 * DAY);
function married(life: TownLife, who: string): TownLife {
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, who, s, SAT - 30 * DAY + i * DAY);
  return life;
}

describe('the house and its things (data/townHome.ts, ./economy)', () => {
  it('the agreed ids, each 40–200 xu, each a store item of the town; the house the same id as its lot', () => {
    expect(HOME_ID).toBe(HOME_SITE.id);
    expect(HOME_ITEMS.map((i) => i.id)).toEqual(['home-bed', 'home-table', 'home-sofa', 'home-wardrobe', 'home-radio', 'home-tapes', 'home-rug', 'home-plant', 'home-lamp', 'home-shelf', 'home-picture']);
    for (const i of HOME_ITEMS) {
      expect(i.cost, i.id).toBeGreaterThanOrEqual(40);
      expect(i.cost, i.id).toBeLessThanOrEqual(200);
      expect(townItem(i.id)).toMatchObject({ kind: 'home', cost: i.cost });
    }
    expect(townItem(HOME_ID)).toMatchObject({ kind: 'home', cost: HOME_COST });
    expect(spentTotal({ ...emptyTownProgress(), bought: [HOME_ID, 'home-bed'] })).toBe(HOME_COST + 120);
  });

  it('things count only with the house; each thing is bought once, never before the house', () => {
    expect(ownsHome([])).toBe(false);
    expect(homeItemsOwned(['home-bed'])).toEqual([]);
    expect(homeBuyCheck([], 'home-bed')).toEqual({ ok: false, reason: 'no-house' });
    expect(homeBuyCheck([HOME_ID], 'home-bed')).toEqual({ ok: true });
    expect(homeBuyCheck([HOME_ID, 'home-bed'], 'home-bed')).toEqual({ ok: false, reason: 'owned' });
    expect(homeBuyCheck([HOME_ID], 'home-sauna')).toEqual({ ok: false, reason: 'unknown' });
    expect([...homeUses([HOME_ID, 'home-table', 'home-rug'])].sort()).toEqual(['family', 'guest']);
    expect(homeUses([HOME_ID]).size).toBe(0);
  });
});

describe('who is at home', () => {
  it('a spouse of the town in the evening and at night, at work by day; nobody while apart or after a divorce', () => {
    const life = married(man(), 'cafe');
    expect(homeTime(20)).toBe(true);
    expect(homeTime(3)).toBe(true);
    expect(homeTime(12)).toBe(false);
    expect(atHome(life, TUE, 20)).toMatchObject({ spouse: 'cafe', married: true });
    expect(atHome(life, TUE, 12)).toMatchObject({ spouse: null, married: true });
    const apart = withEvent(life, { kind: 'separated', who: 'cafe', at: TUE - DAY });
    expect(atHome(apart, TUE, 20)).toMatchObject({ spouse: null, married: false });
    expect(atHome(man(), TUE, 20)).toEqual({ spouse: null, kids: [], married: false });
  });

  it('a spouse of Westbay only on the evening of their Saturday down', () => {
    const life = married(man(), 'tess');
    expect(atHome(life, SAT, 20).spouse).toBe('tess');
    expect(atHome(life, SAT, 12).spouse).toBeNull();
    expect(atHome(life, TUE, 20).spouse).toBeNull();
  });

  it('the children are at home', () => {
    const made = withKid(married(man(), 'cafe'), 'Bin', 'boy', SAT - 10 * DAY)!;
    expect(atHome(made.life, TUE, 12).kids).toEqual([made.id]);
  });
});

describe('a guest a day', () => {
  const owned = { ...emptyTownProgress(), bought: [HOME_ID] };
  const hearts = (id: string) => (id === 'park' ? 2 : 5);
  it('residents from 3 hearts, never the spouse, nobody once today’s guest came; only with the house', () => {
    const life = married(man(), 'cafe');
    const list = guestsWelcome(owned, life, TUE, hearts, ['cafe', 'friend', 'park', 'shop']);
    expect(list).toEqual(['friend', 'shop']);
    expect(guestsWelcome(emptyTownProgress(), life, TUE, hearts, ['friend'])).toEqual([]);
    const came = updateDaily(owned, townDay(TUE), DEVICE, (d) => ({ ...d, heard: [GUEST_MARK + 'friend'] }), false);
    expect(guestToday(came, TUE)).toBe('friend');
    expect(guestToday(came, TUE + DAY)).toBeNull();
    expect(guestsWelcome(came, life, TUE, hearts, ['friend', 'shop'])).toEqual([]);
  });
});

// ───────────────────────── the store ─────────────────────────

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
  map.set(STORAGE_PREFIX + KEYS.deviceId, JSON.stringify(DEVICE));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

describe('buying and furnishing through the store', () => {
  it('the house with xu, then a thing; a thing never before the house; one guest a day', async () => {
    vi.resetModules();
    const store = await import('./store');
    const home = await import('./homeStore');
    map.set(STORAGE_PREFIX + KEYS.town, JSON.stringify(addEarned(emptyTownProgress(), DEVICE, 1000)));
    expect(home.buyHomeItem('home-bed')).toEqual({ ok: false, reason: 'no-house' });
    expect(home.buyHome().ok).toBe(true);
    expect(home.homeOwned()).toBe(true);
    expect(home.buyHome().ok).toBe(false);
    expect(home.buyHomeItem('home-bed').ok).toBe(true);
    expect(store.loadTownProgress().bought).toEqual(expect.arrayContaining([HOME_ID, 'home-bed']));
    expect(home.inviteGuest('friend', TUE)).toBe(true);
    expect(home.inviteGuest('shop', TUE + 1000)).toBe(false);
    expect(home.inviteGuest('shop', TUE + DAY)).toBe(true);
  });
});
