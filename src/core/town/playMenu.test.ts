// The "Chơi" menu opening bit by bit (./playMenu, docs/town.md §10b).
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../../data/townGame';
import { GARAGE } from '../../data/townGarage';
import { HOME_COST, HOME_ID } from '../../data/townHome';
import { emptyTownCafe } from './cafe';
import { emptyTownCases } from './cases';
import { emptyTownCg } from './cgSeen';
import { addFriendPoints } from './friendship';
import { emptyTownLife, withStep } from './life';
import {
  CHEAPEST_RIDE,
  EMPTY_MENU,
  menuShown,
  menuUsed,
  nextTour,
  parseMenuMemory,
  PLAY_RULES,
  PLAY_TILES,
  playFacts,
  playOpenNow,
  settleMenu,
  tourAnswered,
  type MenuMemory,
  type PlayInput,
  type PlayTile,
} from './playMenu';
import { emptyTownProgress, townDay, type TownProgress } from './progress';

const DAY = 86400000;
const NOW = new Date(2026, 11, 10, 10).getTime();
const DEVICE = 'd-test0001';
const daysBack = (n: number): string[] => Array.from({ length: n }, (_, i) => townDay(NOW - (i + 1) * DAY));

function input(p: Partial<PlayInput> = {}): PlayInput {
  return { progress: emptyTownProgress(), cafe: emptyTownCafe(), cases: emptyTownCases(), cg: emptyTownCg(), life: emptyTownLife(), cards: 0, balance: 0, now: NOW, ...p };
}
const openFor = (p: Partial<PlayInput> = {}): PlayTile[] => playOpenNow(playFacts(input(p)));
const withEpisodes = (p: TownProgress, ids: string[]): TownProgress => ({ ...p, episodes: Object.fromEntries(ids.map((id) => [id, { stage: 1, at: NOW, okAt: NOW, firstGist: 2, bestLines: 3 }])) });

describe('the schedule (PLAY_RULES)', () => {
  it('every tile of the menu is ruled once, with a tour line and (past the first three) a when line', () => {
    expect(new Set(PLAY_TILES).size).toBe(PLAY_TILES.length);
    expect(PLAY_RULES.map((r) => r.id)).toEqual([...PLAY_TILES]);
    for (const r of PLAY_RULES) {
      expect(r.tour().length, r.id).toBeGreaterThan(10);
      if (!['cafe', 'journal', 'character'].includes(r.id)) expect(r.when(), r.id).toMatch(/^Mở /);
    }
  });

  it('texting opens once somebody is 8 hearts close, and not before', () => {
    const at = (points: number) => openFor({ progress: addFriendPoints(emptyTownProgress(), 'cafe', points, DEVICE, NOW).progress });
    expect(at(700)).not.toContain('chat');
    expect(at(800)).toContain('chat');
  });

  it('a new player sees the café counter, the Sổ tay and the character, nothing else', () => {
    expect(openFor()).toEqual(['cafe', 'journal', 'character']);
  });

  it("Emma's first episode opens her deliveries", () => {
    expect(openFor({ progress: withEpisodes(emptyTownProgress(), ['cafe-1']) })).toContain('delivery');
    expect(openFor({ progress: withEpisodes(emptyTownProgress(), ['square-1']) })).not.toContain('delivery');
  });

  it('fishing and the gift shop: the second day, or three episodes for a heavy first day', () => {
    expect(openFor({ progress: { ...emptyTownProgress(), days: daysBack(1) } })).toEqual(expect.arrayContaining(['fish', 'gifts']));
    expect(openFor({ progress: withEpisodes(emptyTownProgress(), ['square-1', 'cafe-1']) })).not.toContain('fish');
    expect(openFor({ progress: withEpisodes(emptyTownProgress(), ['square-1', 'cafe-1', 'friend-1']) })).toEqual(expect.arrayContaining(['fish', 'gifts']));
  });

  it('the egg kiosk with the first egg; the wardrobe with the first thing to wear', () => {
    const egg = { ...emptyTownProgress(), eggs: { grants: ['gist:cafe-1'], bought: {}, hatched: {}, rare: {} } };
    expect(openFor({ progress: egg })).toContain('eggs');
    expect(openFor({ progress: egg })).not.toContain('wardrobe');
    expect(openFor({ progress: { ...egg, owned: { 'hat-straw': 1 } } })).toContain('wardrobe');
    // an achievement's title is something to wear (its card sends the learner to the wardrobe)
    expect(openFor({ progress: { ...emptyTownProgress(), unlocks: { [ACHIEVEMENTS[0].id]: NOW } } })).toContain('wardrobe');
  });

  it('the farm on the third day, only with cards in Ôn tập', () => {
    const p = { ...emptyTownProgress(), days: daysBack(2) };
    expect(openFor({ progress: p, cards: 0 })).not.toContain('farm');
    expect(openFor({ progress: p, cards: 5 })).toContain('farm');
    expect(openFor({ progress: { ...emptyTownProgress(), days: daysBack(1) }, cards: 5 })).not.toContain('farm');
  });

  it('the album with the first achievement; the cases on the fourth day', () => {
    expect(openFor({ progress: { ...emptyTownProgress(), unlocks: { [ACHIEVEMENTS[0].id]: NOW } } })).toContain('album');
    expect(openFor({ progress: { ...emptyTownProgress(), days: daysBack(2) } })).not.toContain('case');
    expect(openFor({ progress: { ...emptyTownProgress(), days: daysBack(3) } })).toContain('case');
  });

  it('love at three hearts with somebody; the memories with a picture or a romance begun', () => {
    const two = addFriendPoints(emptyTownProgress(), 'cafe', 250, DEVICE, NOW).progress;
    const three = addFriendPoints(emptyTownProgress(), 'cafe', 300, DEVICE, NOW).progress;
    expect(openFor({ progress: two })).not.toContain('love');
    expect(openFor({ progress: three })).toContain('love');
    expect(openFor({ cg: { version: 1, seen: { 'cafe-confess': NOW } } })).toContain('memories');
    const dating = withStep(emptyTownLife(), 'cafe', 'dating', NOW - DAY);
    expect(openFor({ life: dating })).toEqual(expect.arrayContaining(['love', 'memories']));
  });

  it('the house once there are xu enough for it (the sign in the world is open always); the garage from day three with xu for a ride', () => {
    expect(openFor({ balance: HOME_COST - 1 })).not.toContain('home');
    expect(openFor({ balance: HOME_COST })).toContain('home');
    expect(openFor({ progress: { ...emptyTownProgress(), bought: [HOME_ID] } })).toContain('home');
    expect(CHEAPEST_RIDE).toBe(Math.min(...GARAGE.map((g) => g.cost)));
    expect(openFor({ balance: CHEAPEST_RIDE })).not.toContain('garage');
    expect(openFor({ balance: CHEAPEST_RIDE, progress: { ...emptyTownProgress(), days: daysBack(2) } })).toContain('garage');
    expect(openFor({ progress: { ...emptyTownProgress(), bought: [GARAGE[0].id] } })).toContain('garage');
  });

  it("an activity the player has data in is open whatever the schedule says (an old player's never closes)", () => {
    const p = emptyTownProgress();
    expect(openFor({ progress: { ...p, fish: { minnow: { seen: 1, caught: 1, firstAt: NOW, bestMs: 900, at: NOW } } } })).toContain('fish');
    expect(openFor({ progress: { ...p, gifts: { bought: { flowers: { [DEVICE]: 1 } }, given: {} } } })).toContain('gifts');
    expect(openFor({ progress: { ...p, farmDays: [townDay(NOW)] } })).toContain('farm');
    expect(openFor({ cases: { version: 1, done: { 'case-1': { '0': { stars: 2, at: NOW } } } } as never })).toContain('case');
    expect(openFor({ progress: { ...p, daily: { [townDay(NOW)]: { [DEVICE]: { talks: 0, lines: 0, first: 0, met: [], paid: [], sent: ['shop'] } } } } })).toContain('delivery');
  });

  it("the owner's case: many days, episodes, eggs, hearts and 600+ xu: everything but the memories and texting is open", () => {
    let p: TownProgress = { ...withEpisodes(emptyTownProgress(), ['square-1', 'cafe-1', 'friend-1', 'cafe-2']), days: daysBack(20) };
    p = { ...p, eggs: { grants: ['gist:cafe-1'], bought: {}, hatched: { [DEVICE]: 1 }, rare: {} }, owned: { 'hat-straw': 1 }, unlocks: { [ACHIEVEMENTS[0].id]: NOW } };
    p = addFriendPoints(p, 'cafe', 420, DEVICE, NOW).progress;
    const open = openFor({ progress: p, cards: 40, balance: 640 });
    expect(PLAY_TILES.filter((id) => !open.includes(id))).toEqual(['memories', 'chat']);
  });
});

describe("this browser's memory of the menu", () => {
  it('the first look takes in silently what is open (no dot, no card): an old player sees no flood of cards', () => {
    const m = settleMenu(EMPTY_MENU, ['cafe', 'journal', 'character', 'fish', 'farm']);
    expect(m).toEqual({ known: ['cafe', 'journal', 'character', 'fish', 'farm'], fresh: [], tours: [] });
  });

  it('what opens later gets a dot and a tour, in the order of the schedule; settling again changes nothing', () => {
    let m = settleMenu(EMPTY_MENU, ['cafe', 'journal', 'character']);
    m = settleMenu(m, ['cafe', 'journal', 'character', 'fish', 'delivery']);
    expect(m.fresh).toEqual(['delivery', 'fish']);
    expect(m.tours).toEqual(['delivery', 'fish']);
    expect(settleMenu(m, ['cafe', 'journal', 'character', 'fish', 'delivery'])).toBe(m);
    expect(nextTour(m, menuShown(m, []))).toBe('delivery');
  });

  it('"Để sau" drops the card and keeps the dot; opening the tile drops both', () => {
    let m: MenuMemory = { known: ['cafe', 'fish', 'gifts'], fresh: ['fish', 'gifts'], tours: ['fish', 'gifts'] };
    m = tourAnswered(m, 'fish');
    expect(m).toEqual({ known: ['cafe', 'fish', 'gifts'], fresh: ['fish', 'gifts'], tours: ['gifts'] });
    m = menuUsed(m, 'fish');
    expect(m).toEqual({ known: ['cafe', 'fish', 'gifts'], fresh: ['gifts'], tours: ['gifts'] });
    expect(menuUsed(m, 'cafe')).toBe(m);
  });

  it('a tile opened another way (a link, another panel) is open from then on, with no card', () => {
    const m = menuUsed({ known: ['cafe'], fresh: [], tours: [] }, 'delivery');
    expect(menuShown(m, ['cafe'])).toEqual(['cafe', 'delivery']);
    expect(settleMenu(m, ['cafe', 'delivery']).tours).toEqual([]);
  });

  it('nothing closes again: what was open stays in the menu when the facts go down (hearts, xu)', () => {
    const m = settleMenu(EMPTY_MENU, ['cafe', 'journal', 'character', 'love', 'home']);
    expect(menuShown(m, ['cafe', 'journal', 'character'])).toEqual(['cafe', 'journal', 'character', 'love', 'home']);
  });

  it('the admin sandbox shows everything', () => {
    expect(menuShown(EMPTY_MENU, [], true)).toEqual([...PLAY_TILES]);
  });

  it('parse: junk reads as never looked; unknown ids dropped; order kept to the schedule', () => {
    expect(parseMenuMemory(null)).toEqual(EMPTY_MENU);
    expect(parseMenuMemory('x')).toEqual(EMPTY_MENU);
    expect(parseMenuMemory({ known: ['fish', 'cafe', 'nope', 3], fresh: 'x', tours: ['fish'] })).toEqual({ known: ['cafe', 'fish'], fresh: [], tours: ['fish'] });
    expect(parseMenuMemory({ known: [] }).known).toEqual([]);
  });
});
