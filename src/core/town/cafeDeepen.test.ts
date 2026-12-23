// The café counter, deepened 2026-12-15: tiers that follow the skill (no ceiling), the menu that opens, regulars (visits),
// what a customer says back, and every later order read again from its words (the tray is what was said).
import { describe, expect, it } from 'vitest';
import { CAFE_ALL_ORDERS, CAFE_ORDERS, CAFE_ORDERS_MORE, CAFE_REACTIONS } from '../../data/townCafe';
import { TOWN_PLACES } from '../../data/town';
import { SAPI_MISREAD, LONE_APOSTROPHE } from '../decoder/sapiMisread';
import { buildAudioInventory, defaultInventoryContent } from '../audioInventory';
import {
  availableOrders,
  basketSize,
  emptyTownCafe,
  hardestRight,
  isRegular,
  levelFor,
  lowestSkillOf,
  MENU_UNLOCK_RIGHT,
  menuItems,
  menuStage,
  mergeTownCafe,
  nextOrder,
  nextShiftSkill,
  orderPace,
  parseTownCafe,
  patienceMs,
  pickReaction,
  reactionKind,
  customerReacts,
  QUIET_RIGHT_FROM_TIER,
  placeOfOrder,
  recordShift,
  REGULAR_VISITS,
  rightToNextStage,
  rightTotal,
  serve,
  SKILL_CEIL,
  shiftOver,
  shownTier,
  skillAfter,
  skillKept,
  skillStep,
  startShift,
  tierFor,
  TIER_FROM,
  trayPoints,
  trayRight,
  type Shift,
  type TownCafe,
} from './cafe';
import { CAFE_ITEMS, CAFE_MENU_STAGES, isBaseOrder, orderTier, type CafeBasket, type CafeItemId, type CafeOrder } from './cafeTypes';

const CUSTOMERS = TOWN_PLACES.map((p) => p.id).filter((id) => id !== 'cafe');
const DEV = 'd-laptop01';
const T = new Date(2026, 11, 15, 10).getTime();

/** A café record in which `orders` were got right `ok` times each. */
const withRight = (n: number): TownCafe => ({ ...emptyTownCafe(), orders: { 'cf-shop-1': { n, ok: n } } });

describe('the tier follows the skill, with no ceiling', () => {
  it('maps the skill to a tier, mixing the two around it', () => {
    expect(tierFor(0, 0.99)).toBe(1);
    expect(tierFor(1.9, 0)).toBe(1);
    // 2 … 5 mixes tiers 1 and 2: the roll decides, the share of the higher one grows with the skill
    expect(tierFor(2, 0)).toBe(1);
    expect(tierFor(4.9, 0)).toBe(2);
    expect(tierFor(4.9, 0.99)).toBe(1);
    expect(tierFor(6, 0.99)).toBe(2);
    expect(tierFor(9, 0)).toBe(3);
    // every step of TIER_FROM brings the next tier in: just past it the lower is the rule, just under the next the higher
    TIER_FROM.slice(0, -1).forEach((from, i) => {
      expect(tierFor(from, 0.999), `at ${from}`).toBe(i + 1);
      expect(tierFor(TIER_FROM[i + 1] - 0.001, 0), `under ${TIER_FROM[i + 1]}`).toBe(i + 2);
    });
    expect(tierFor(28, 0.1)).toBe(6);
    expect(tierFor(28, 0.9)).toBe(5);
    expect(tierFor(80, 0.1)).toBe(6);
    // the level for points follows
    expect(levelFor(80, 0.1)).toBe(3);
    expect(levelFor(0, 0)).toBe(1);
    // junk is the start
    expect(tierFor(Number.NaN, 0.5)).toBe(1);
    expect(tierFor(-5, 0.5)).toBe(1);
  });

  it('the skill has no ceiling of ten: it keeps climbing, in smaller steps', () => {
    expect(skillAfter(10, true, true)).toBeGreaterThan(10);
    expect(skillStep(0)).toBe(0.5);
    expect(skillStep(10)).toBe(0.25);
    expect(skillStep(25)).toBe(0.125);
    expect(skillStep(60)).toBe(0.0625);
    let s = 0;
    for (let i = 0; i < 400; i++) s = skillAfter(s, true, true);
    expect(s).toBeGreaterThan(28);
    expect(s).toBeLessThanOrEqual(SKILL_CEIL);
    // 85% rule at every step size: 85 right and 15 wrong leave the skill where it was
    for (const at of [3, 12, 30, 60]) {
      let v = at;
      for (let i = 0; i < 85; i++) v += skillAfter(at, true, true) - at;
      for (let i = 0; i < 15; i++) v += skillAfter(at, false, true) - at;
      expect(v, `skill ${at}`).toBeCloseTo(at, 6);
    }
    expect(skillAfter(SKILL_CEIL, true, true)).toBe(SKILL_CEIL);
  });

  it('goes down gently after misses and never hopeless: a miss costs a step, a rough shift lowers the next start', () => {
    expect(skillAfter(20, false, true)).toBeLessThan(20);
    expect(skillAfter(20, false, true)).toBeGreaterThan(20 - 2);
    expect(skillAfter(0, false, true)).toBe(0);
    const lines = (right: number, wrong: number) => [...Array(right).fill({ outcome: 'right' }), ...Array(wrong).fill({ outcome: 'wrong' })] as Shift['lines'];
    const fine = nextShiftSkill({ skill: 20, lines: lines(9, 0) });
    const rough = nextShiftSkill({ skill: 20, lines: lines(2, 3) });
    expect(fine).toBeLessThan(20);
    expect(rough).toBeLessThan(fine);
    expect(rough).toBeGreaterThan(15);
    expect(nextShiftSkill({ skill: 0.4, lines: lines(0, 3) })).toBe(0);
    // a long run of misses brings the tier back down
    let s = 24;
    for (let i = 0; i < 12; i++) s = skillAfter(s, false, true);
    expect(tierFor(s, 0.5)).toBeLessThan(tierFor(24, 0.5));
  });

  // Owner, 2026-12-23: "Đổi luật": three misses used to take 3/6 straight to 1/6.
  it('a bad shift takes the shown tier down by one at most, whatever the skill', () => {
    for (const tier of [1, 2, 3, 4, 5, 6] as const) {
      expect(shownTier(lowestSkillOf(tier))).toBe(tier);
      if (tier > 1) expect(shownTier(lowestSkillOf(tier) - 0.01)).toBe(tier - 1);
    }
    const order = CAFE_ALL_ORDERS[0];
    for (let v = 0; v <= 40; v = Math.round((v + 0.25) * 100) / 100) {
      let c: TownCafe = { ...emptyTownCafe(), skill: { v, at: T } };
      for (let n = 0; n < 6; n++) {
        const was = shownTier(c.skill?.v ?? 0);
        let s = startShift(c.skill?.v ?? 0, 1);
        while (!shiftOver(s)) s = serve(s, order, null, 1, 0);
        c = recordShift(c, s, '2026-12-23', DEV, T + n).cafe;
        expect(shownTier(c.skill?.v ?? 0), `from skill ${v}, shift ${n + 1}`).toBeGreaterThanOrEqual(was - 1);
        expect(parseTownCafe(JSON.parse(JSON.stringify(c))).skill).toEqual(c.skill);
      }
      // several bad shifts still bring a low tier to the bottom
      if (v < 9) expect(shownTier(c.skill?.v ?? 0)).toBe(1);
    }
    // the owner's case: 3/6, a shift with nothing right, then another
    expect(shownTier(8)).toBe(3);
    expect(shownTier(skillKept(8, 0))).toBe(2);
    expect(shownTier(skillKept(skillKept(8, 0), 0))).toBe(1);
    // a small drop or a climb is kept as it is
    expect(skillKept(8, 7.234)).toBe(7.23);
    expect(skillKept(8, 12)).toBe(12);
  });

  it('shortens the patience as the skill rises, to a floor', () => {
    const o = { items: { latte: 2 }, level: 1 as const };
    expect(patienceMs(o, 0)).toBeGreaterThan(patienceMs(o, 10));
    expect(patienceMs(o, 10)).toBeGreaterThanOrEqual(patienceMs(o, 25));
    expect(patienceMs(o, 25)).toBeGreaterThanOrEqual(patienceMs(o, 90));
    expect(patienceMs(o, 90)).toBeGreaterThanOrEqual(6000);
    // the second line of a correction gets its time
    expect(patienceMs({ ...o, then: { text: 'x', vi: 'x' } }, 5)).toBeGreaterThan(patienceMs(o, 5));
    // not under half of the order's own time (once above the 6 s floor)
    const big = { items: { latte: 3, muffin: 1 }, level: 3 as const };
    expect(patienceMs(big, 100)).toBeGreaterThanOrEqual(Math.round((8000 + 2200 * 4 + 2500) * 0.5));
  });

  it('speaks faster only from tier 5, a little, never slower and never over 1.2 times the learner’s rate', () => {
    expect(orderPace(1, 0)).toBe(1);
    expect(orderPace(4, 99)).toBe(1);
    expect(orderPace(5, 14)).toBeGreaterThan(1);
    expect(orderPace(6, 28)).toBeGreaterThan(orderPace(5, 28));
    expect(orderPace(6, 100)).toBeLessThanOrEqual(1.2);
    expect(orderPace(6, 100)).toBeGreaterThanOrEqual(orderPace(6, 28));
  });

  it('pays a little more for the harder tiers', () => {
    expect(trayPoints(3, 0, false, 0, 3)).toBe(30);
    expect(trayPoints(3, 0, false, 0, 4)).toBe(36);
    expect(trayPoints(3, 0, false, 0, 6)).toBe(48);
    expect(trayPoints(2, 0, false, 0)).toBe(20);
  });

  it('picks the orders of the tier the skill asks for, and the nearest one when that tier has none left', () => {
    const all = CAFE_ALL_ORDERS;
    for (const skill of [0, 4.9, 28]) {
      const s = startShift(skill, 5);
      for (let seed = 1; seed < 6; seed++) {
        const o = nextOrder({ ...s, seed }, all, () => 0)!;
        const want = tierFor(skill, 0.5);
        expect(Math.abs(orderTier(o) - want) <= 1, `${skill}: ${o.id}`).toBe(true);
      }
    }
    // only tier-3 orders left: they are served whatever the skill
    const three = all.filter((o) => orderTier(o) === 3);
    expect(orderTier(nextOrder(startShift(0, 3), three, () => 0)!)).toBe(3);
    expect(orderTier(nextOrder(startShift(60, 3), three, () => 0)!)).toBe(3);
    expect(nextOrder(startShift(0, 3), [], () => 0)).toBeNull();
  });

  it('names the hardest tier served right in a shift', () => {
    let s = startShift(0, 1);
    const easy = CAFE_ORDERS[0];
    const hard = CAFE_ORDERS_MORE.find((o) => orderTier(o) === 5)!;
    s = serve(s, easy, easy.items, 1, 1);
    expect(hardestRight(s, CAFE_ALL_ORDERS)).toBe(1);
    s = serve(s, hard, hard.items, 1, 1);
    expect(hardestRight(s, CAFE_ALL_ORDERS)).toBe(5);
    s = serve(s, CAFE_ORDERS_MORE.find((o) => orderTier(o) === 6)!, null, 1, 0);
    expect(hardestRight(s, CAFE_ALL_ORDERS)).toBe(5);
    expect(hardestRight(startShift(0, 1), CAFE_ALL_ORDERS)).toBe(0);
  });
});

describe('the menu opens with the right trays', () => {
  it('starts with the twelve tiles and opens a stage at each threshold', () => {
    expect(menuStage(emptyTownCafe())).toBe(0);
    expect(menuItems(0)).toHaveLength(12);
    expect(MENU_UNLOCK_RIGHT[0]).toBe(0);
    expect(menuStage(withRight(MENU_UNLOCK_RIGHT[1] - 1))).toBe(0);
    expect(menuStage(withRight(MENU_UNLOCK_RIGHT[1]))).toBe(1);
    expect(menuStage(withRight(MENU_UNLOCK_RIGHT[2]))).toBe(2);
    expect(menuStage(withRight(MENU_UNLOCK_RIGHT[3]))).toBe(3);
    expect(menuStage(withRight(100000))).toBe(CAFE_MENU_STAGES.length - 1);
    expect(menuItems(3)).toHaveLength(CAFE_ITEMS.length);
    expect(menuItems(0)).toEqual(CAFE_MENU_STAGES[0]);
    // the tiles are the stages, once each
    expect(CAFE_MENU_STAGES.flat()).toEqual([...CAFE_ITEMS]);
    expect(rightToNextStage(withRight(5))).toBe(MENU_UNLOCK_RIGHT[1] - 5);
    expect(rightToNextStage(withRight(MENU_UNLOCK_RIGHT[3]))).toBeNull();
    expect(rightTotal(withRight(7))).toBe(7);
  });

  it('counts right trays across orders, and a miss opens nothing', () => {
    let c = emptyTownCafe();
    const miss = CAFE_ORDERS[0];
    let s = startShift(0, 1);
    for (let i = 0; i < 3; i++) s = serve(s, miss, null, 1, 0);
    c = recordShift(c, s, '2026-12-15', DEV, T).cafe;
    expect(rightTotal(c)).toBe(0);
    expect(menuStage(c)).toBe(0);
    let r = startShift(0, 2);
    for (let i = 0; i < 12; i++) r = serve(r, CAFE_ORDERS[i], CAFE_ORDERS[i].items, 1, 1);
    c = recordShift(c, r, '2026-12-15', DEV, T).cafe;
    expect(rightTotal(c)).toBe(12);
    expect(menuStage(c)).toBe(1);
  });

  it('offers only orders whose every item is on the counter, and a regular’s own way only to a regular', () => {
    const fresh = availableOrders(CAFE_ALL_ORDERS, emptyTownCafe());
    const menu0 = new Set<string>(menuItems(0));
    expect(fresh.length).toBeGreaterThanOrEqual(CAFE_ORDERS.length);
    for (const o of fresh) {
      expect(Object.keys(o.items).every((id) => menu0.has(id)), o.id).toBe(true);
      expect(!!o.regular, o.id).toBe(false);
    }
    // every tier 1–3 order of the first hundred and twenty is there from the start
    expect(CAFE_ORDERS.every((o) => fresh.includes(o))).toBe(true);
    const more = availableOrders(CAFE_ALL_ORDERS, withRight(MENU_UNLOCK_RIGHT[3]));
    expect(more.filter((o) => o.regular)).toHaveLength(0);
    const regulars: TownCafe = { ...withRight(MENU_UNLOCK_RIGHT[3]), visits: { shop: REGULAR_VISITS, park: REGULAR_VISITS - 1 } };
    const ids = availableOrders(CAFE_ALL_ORDERS, regulars).filter((o) => o.regular);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((o) => o.placeId === 'shop')).toBe(true);
    expect(isRegular(regulars, 'shop')).toBe(true);
    expect(isRegular(regulars, 'park')).toBe(false);
    expect(isRegular(regulars, 'nobody')).toBe(false);
    // every stage has orders of every tier up to 3, and from stage 1 the harder tiers have some too
    for (const stage of [0, 1, 2, 3]) {
      const pool = availableOrders(CAFE_ALL_ORDERS, withRight(MENU_UNLOCK_RIGHT[stage]));
      for (const t of [1, 2, 3]) expect(pool.some((o) => orderTier(o) === t), `stage ${stage} tier ${t}`).toBe(true);
      if (stage >= 1) expect(pool.some((o) => orderTier(o) === 4), `stage ${stage} tier 4`).toBe(true);
      if (stage >= 2) for (const t of [5]) expect(pool.some((o) => orderTier(o) === t), `stage ${stage} tier ${t}`).toBe(true);
      if (stage >= 3) expect(pool.some((o) => orderTier(o) === 6)).toBe(true);
    }
  });
});

describe('regulars: the visit count and its merger', () => {
  const day = '2026-12-15';
  const shiftOf = (ids: string[]): Shift => {
    let s = startShift(0, 4);
    for (const id of ids) {
      const o = CAFE_ALL_ORDERS.find((x) => x.id === id)!;
      s = serve(s, o, o.items, 1, 1);
    }
    return s;
  };

  it('counts every customer of a finished shift, right or not', () => {
    let s = shiftOf(['cf-shop-1', 'cf-park-1']);
    s = serve(s, CAFE_ORDERS.find((o) => o.id === 'cf-shop-2')!, null, 1, 0);
    const c = recordShift(emptyTownCafe(), s, day, DEV, T).cafe;
    expect(c.visits).toEqual({ shop: 2, park: 1 });
    const again = recordShift(c, shiftOf(['cf-shop-3']), day, DEV, T + 1).cafe;
    expect(again.visits).toEqual({ shop: 3, park: 1 });
    expect(placeOfOrder('cf-shop-12')).toBe('shop');
    expect(placeOfOrder('Bad Id')).toBeNull();
  });

  it('parses an older record with none, and junk to nothing', () => {
    expect(parseTownCafe({ version: 1, best: null, skill: null, orders: {}, days: {} }).visits).toEqual({});
    expect(parseTownCafe({ visits: { shop: 3, 'Bad Id': 4, park: -2, __proto__: 5, home: 'x', cinema: 2.9 } }).visits).toEqual({ shop: 3, cinema: 2 });
    expect(parseTownCafe({ visits: [1, 2] }).visits).toEqual({});
    expect(parseTownCafe({ skill: { v: 99, at: 5 } }).skill?.v).toBe(99);
  });

  it('merges by the higher count (idempotent, commutative, associative)', () => {
    const a = parseTownCafe({ visits: { shop: 3, park: 1 } });
    const b = parseTownCafe({ visits: { shop: 2, home: 5 } });
    const c = parseTownCafe({ visits: { park: 4 } });
    expect(mergeTownCafe(a, b).visits).toEqual({ shop: 3, park: 1, home: 5 });
    expect(mergeTownCafe(a, a)).toEqual(a);
    expect(mergeTownCafe(a, b)).toEqual(mergeTownCafe(b, a));
    expect(mergeTownCafe(mergeTownCafe(a, b), c)).toEqual(mergeTownCafe(a, mergeTownCafe(b, c)));
    expect(parseTownCafe(JSON.parse(JSON.stringify(mergeTownCafe(a, b))))).toEqual(mergeTownCafe(a, b));
  });
});

describe('what the customer says back', () => {
  it('has five thanks, five “not what I asked”, one “too late”, two for a regular and two for a long run, for each of the twelve', () => {
    for (const id of CUSTOMERS) {
      const mine = CAFE_REACTIONS.filter((r) => r.placeId === id);
      expect(mine.map((r) => r.id).sort(), id).toEqual(['t1', 't2', 't3', 't4', 't5', 'n1', 'n2', 'n3', 'n4', 'n5', 'l1', 'r1', 'r2', 'c1', 'c2'].map((x) => `cr-${id}-${x}`).sort());
      for (const [kind, n] of [['thanks', 5], ['nope', 5], ['late', 1], ['regular', 2], ['combo', 2]] as const) expect(mine.filter((r) => r.kind === kind), `${id} ${kind}`).toHaveLength(n);
    }
    expect(CAFE_REACTIONS).toHaveLength(CUSTOMERS.length * 15);
  });

  it('chooses the kind of answer: a miss, too late, praise for a run (every third from five), a regular’s warmer thanks', () => {
    expect(reactionKind('wrong', 0, true, 1, 1)).toBe('nope');
    expect(reactionKind('late', 0, false, 1, 1)).toBe('late');
    expect(reactionKind('right', 1, false, 1, 1)).toBe('thanks');
    expect(reactionKind('right', 4, false, 1, 1)).toBe('thanks');
    expect(reactionKind('right', 5, false, 1, 1)).toBe('combo');
    expect(reactionKind('right', 6, false, 1, 1)).toBe('thanks');
    expect(reactionKind('right', 8, true, 1, 1)).toBe('combo');
    expect(reactionKind('right', 2, true, 1, 1)).toBe('regular');
    expect(reactionKind('right', 2, true, 1, 2)).toBe('thanks');
    expect(reactionKind('right', 2, false, 1, 1)).toBe('thanks');
  });

  it('are short, speakable, with a meaning, never the same line twice for one resident, and never rude', () => {
    const seen = new Set<string>();
    for (const r of CAFE_REACTIONS) {
      const words = r.text.trim().split(/\s+/).length;
      expect(words, r.id).toBeGreaterThanOrEqual(3);
      expect(words, r.id).toBeLessThanOrEqual(9);
      expect(r.vi.trim(), r.id).not.toBe('');
      expect(SAPI_MISREAD.test(r.text), r.text).toBe(false);
      expect(LONE_APOSTROPHE.test(r.text), r.text).toBe(false);
      expect(/idiot|stupid|hate|shut up|useless|damn/i.test(r.text), r.text).toBe(false);
      expect(seen.has(`${r.placeId}|${r.text}`), r.text).toBe(false);
      seen.add(`${r.placeId}|${r.text}`);
    }
  });

  it('are picked from the seed: the same inputs give the same line, and the variants all come up', () => {
    for (const kind of ['thanks', 'nope'] as const) {
      // (five variants each: all of them come up)
      const a = pickReaction(CAFE_REACTIONS, 'shop', kind, 1234, 3);
      expect(pickReaction(CAFE_REACTIONS, 'shop', kind, 1234, 3)).toBe(a);
      expect(a?.placeId).toBe('shop');
      expect(a?.kind).toBe(kind);
      const ids = new Set<string>();
      for (let seed = 1; seed < 80; seed++) for (let n = 0; n < 6; n++) ids.add(pickReaction(CAFE_REACTIONS, 'shop', kind, seed * 7919, n)!.id);
      expect(ids.size, kind).toBe(5);
    }
    expect(pickReaction(CAFE_REACTIONS, 'shop', 'late', 9, 0)?.id).toBe('cr-shop-l1');
    expect(pickReaction(CAFE_REACTIONS, 'nobody', 'thanks', 9, 0)).toBeNull();
    // different residents answer in their own words
    expect(pickReaction(CAFE_REACTIONS, 'phone', 'thanks', 5, 0)?.placeId).toBe('phone');
    expect(pickReaction([], 'shop', 'thanks', 5, 0)).toBeNull();
  });
});

// ───────────────── every later order, read again from its words ─────────────────
//
// A small interpreter reads what an order SAYS and must come to the tray the data lists: numbers before a thing ("two
// lattes", "a cup of tea", "three cups of hot chocolate"), "no / not / without / instead of X" cancel X, and after "make
// that / make it / actually / wait / sorry / I mean" the next thing replaces the one it corrects (the same item: its
// number; else the last thing of the same kind). The orders are written in these frames on purpose: what the customer
// says is always enough to know the exact tray.
const PHRASES: Record<string, CafeItemId> = {
  'large iced tea': 'large-iced-tea',
  'large latte': 'large-latte',
  'iced latte': 'iced-latte',
  'iced tea': 'iced-tea',
  'green tea': 'green-tea',
  'black coffee': 'black-coffee',
  'orange juice': 'orange-juice',
  'hot chocolate': 'hot-chocolate',
  'lemon cake': 'lemon-cake',
  'oat milk': 'oat-milk',
  'extra shot': 'extra-shot',
  latte: 'latte',
  tea: 'tea',
  water: 'water',
  muffin: 'muffin',
  cookie: 'cookie',
  sandwich: 'sandwich',
  cappuccino: 'cappuccino',
  lemonade: 'lemonade',
  croissant: 'croissant',
  brownie: 'brownie',
  smoothie: 'smoothie',
  bagel: 'bagel',
  salad: 'salad',
};
const FOOD = new Set<CafeItemId>(['muffin', 'cookie', 'lemon-cake', 'sandwich', 'croissant', 'brownie', 'bagel', 'salad']);
const KINDOF = (id: CafeItemId) => (id === 'extra-shot' || id === 'oat-milk' ? 'extra' : FOOD.has(id) ? 'food' : 'drink');
const NUMBER: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3 };
const PHRASE_RE = new RegExp(`\\b(${Object.keys(PHRASES).sort((a, b) => b.length - a.length).map((p) => `${p}(?:es|s)?`).join('|')})\\b`, 'g');
const NEGATION = /\b(?:no|not|without|instead of|rather than)\s+(?:just\s+)?(?:(?:a|an|any|the|some)\s+)?(?:(?:cups?|bottles?|slices?|glasses?)\s+of\s+)?$/;
const QTY = /\b(an?|one|two|three)\s+(?:(?:cups?|bottles?|slices?|glasses?)\s+of\s+)?$/;
const CORRECTION = /\b(make that|make it|actually|wait|sorry|i mean|scratch that)\b/;

function interpret(text: string): CafeBasket {
  const t = text.toLowerCase();
  const kept: { id: CafeItemId; qty: number }[] = [];
  let prevEnd = 0;
  for (const m of t.matchAll(PHRASE_RE)) {
    const start = m.index!;
    const end = start + m[0].length;
    const word = m[0].replace(/(?:es|s)$/, (x, i) => (m[0].slice(0, i) in PHRASES ? '' : x));
    const id = PHRASES[word] ?? PHRASES[m[0].replace(/s$/, '')] ?? PHRASES[m[0].replace(/es$/, '')];
    if (!id) throw new Error(`no item for "${m[0]}"`);
    const before = t.slice(0, start);
    const tail = t.slice(prevEnd, start);
    prevEnd = end;
    if (NEGATION.test(before)) continue;
    const q = QTY.exec(before);
    const qty = q ? NUMBER[q[1]] : 1;
    const existing = kept.find((k) => k.id === id);
    if (kept.length > 0 && CORRECTION.test(tail)) {
      if (existing) existing.qty = qty;
      else {
        const same = [...kept].reverse().find((k) => KINDOF(k.id) === KINDOF(id)) ?? kept[kept.length - 1];
        kept[kept.indexOf(same)] = { id, qty };
      }
    } else if (existing) existing.qty += qty;
    else kept.push({ id, qty });
  }
  const out: CafeBasket = {};
  for (const k of kept) out[k.id] = k.qty;
  return out;
}

const said = (o: CafeOrder): string => (o.then ? `${o.text} ${o.then.text}` : o.text);

describe('every later order (data/townCafe CAFE_ORDERS_MORE)', () => {
  it('the interpreter itself reads the frames it promises', () => {
    expect(interpret('Two lattes and a muffin, please.')).toEqual({ latte: 2, muffin: 1 });
    expect(interpret('A cup of tea and three cookies.')).toEqual({ tea: 1, cookie: 3 });
    expect(interpret('A latte, not an iced latte.')).toEqual({ latte: 1 });
    expect(interpret('A tea and a muffin. Oh, make that a cookie instead of the muffin.')).toEqual({ tea: 1, cookie: 1 });
    expect(interpret('Two teas and a bagel. Actually, make that three teas.')).toEqual({ tea: 3, bagel: 1 });
    expect(interpret('A large latte with an extra shot.')).toEqual({ 'large-latte': 1, 'extra-shot': 1 });
    expect(interpret('Three cups of hot chocolate and a bottle of water.')).toEqual({ 'hot-chocolate': 3, water: 1 });
  });

  it('has fourteen for each of the twelve, ids 11 … 24, in the tiers the plan says', () => {
    expect(CAFE_ORDERS_MORE).toHaveLength(CUSTOMERS.length * 14);
    for (const id of CUSTOMERS) {
      const mine = CAFE_ORDERS_MORE.filter((o) => o.placeId === id);
      expect(mine.map((o) => o.id), id).toEqual(Array.from({ length: 14 }, (_, i) => `cf-${id}-${11 + i}`));
      expect(mine.map(orderTier), id).toEqual([2, 3, 4, 4, 5, 6, 3, 5, 2, 3, 4, 5, 6, 3]);
      expect(mine.map((o) => !!o.regular), id).toEqual([false, false, false, false, false, false, true, true, false, false, false, false, false, true]);
      expect(mine.map((o) => !!o.then), id).toEqual([false, false, false, false, true, false, false, true, false, false, false, true, false, false]);
    }
    expect(CAFE_ALL_ORDERS).toHaveLength(CAFE_ORDERS.length + CAFE_ORDERS_MORE.length);
    expect(CAFE_ORDERS.every((o) => isBaseOrder(o.id))).toBe(true);
    expect(CAFE_ORDERS_MORE.some((o) => isBaseOrder(o.id))).toBe(false);
  });

  it('is always enough to know the exact tray: the words come to `items`', () => {
    for (const o of CAFE_ORDERS_MORE) {
      expect(interpret(said(o)), `${o.id}: ${said(o)}`).toEqual(o.items);
    }
  });

  it('is shaped like the rest: 1–4 things, 1–3 of a kind, only tiles the counter has, a meaning, no repeats, speakable', () => {
    const texts = new Set(CAFE_ORDERS.map((o) => o.text));
    for (const o of CAFE_ORDERS_MORE) {
      expect(texts.has(o.text), o.text).toBe(false);
      texts.add(o.text);
      const words = o.text.trim().split(/\s+/).length;
      expect(words, o.id).toBeGreaterThanOrEqual(4);
      expect(words, o.id).toBeLessThanOrEqual(24);
      expect(o.vi.trim(), o.id).not.toBe('');
      if (o.then) {
        expect(o.then.vi.trim(), o.id).not.toBe('');
        expect(o.then.text.trim().split(/\s+/).length, o.id).toBeLessThanOrEqual(14);
        expect(SAPI_MISREAD.test(o.then.text), o.then.text).toBe(false);
      }
      const size = basketSize(o.items);
      expect(size, o.id).toBeGreaterThanOrEqual(1);
      expect(size, o.id).toBeLessThanOrEqual(5);
      expect(Object.keys(o.items).length, o.id).toBeLessThanOrEqual(4);
      for (const [item, n] of Object.entries(o.items)) {
        expect((CAFE_ITEMS as readonly string[]).includes(item), `${o.id}: ${item}`).toBe(true);
        expect(n, o.id).toBeGreaterThanOrEqual(1);
        expect(n, o.id).toBeLessThanOrEqual(3);
      }
      expect(SAPI_MISREAD.test(o.text), o.text).toBe(false);
      expect(LONE_APOSTROPHE.test(o.text), o.text).toBe(false);
      // nothing that depends on a memory the game cannot spell out
      expect(/\b(the usual|same as (last time|always|before)|as usual)\b/i.test(said(o)), o.id).toBe(false);
      // nothing names the learner: Emma stands beside them
      expect(/\bemma\b/i.test(said(o)), o.id).toBe(false);
      expect(o.level, o.id).toBe(Math.min(3, orderTier(o)));
    }
  });

  it('opens up with the menu: the early orders need only the early tiles, a regular’s own way needs no more than the second stage', () => {
    const stageOf = (id: string) => CAFE_MENU_STAGES.findIndex((s) => (s as readonly string[]).includes(id));
    for (const o of CAFE_ORDERS_MORE) {
      const n = Number(o.id.split('-')[2]);
      const top = Math.max(...Object.keys(o.items).map(stageOf));
      const limit = [11, 12, 13, 17, 19, 20, 24].includes(n) ? 1 : [14, 15, 18, 21, 22].includes(n) ? 2 : 3;
      expect(top, `${o.id} needs stage ${top}`).toBeLessThanOrEqual(limit);
    }
    // the later tiles are really ordered somewhere
    for (const id of CAFE_MENU_STAGES.flat()) expect(CAFE_ORDERS_MORE.some((o) => id in o.items) || CAFE_ORDERS.some((o) => id in o.items), id).toBe(true);
  });

  it('a right tray is only the exact items (the existing rule), also for a correction', () => {
    const o = CAFE_ORDERS_MORE.find((x) => x.id === 'cf-square-15')!;
    expect(trayRight(o, { smoothie: 3, salad: 1 })).toBe(true);
    expect(trayRight(o, { smoothie: 2, salad: 1 })).toBe(false);
  });
});

describe('the clips (audioInventory): optional groups for the new lines, the first hundred and twenty stay required', () => {
  const inv = buildAudioInventory(defaultInventoryContent());
  const of = (src: string) => inv.clips.filter((c) => (c.sources ?? [c.source]).includes(src as never));

  it('puts the thanks in cafe-reactions and the later orders in cafe-menu', () => {
    const reactions = of('cafe-reactions');
    const menu = of('cafe-menu');
    expect(reactions).toHaveLength(CAFE_REACTIONS.length);
    expect(reactions.every((c) => c.mode === 'connected' && c.part === 'main' && !!c.voice)).toBe(true);
    const lines = CAFE_ORDERS_MORE.length * 2 + CAFE_ORDERS_MORE.filter((o) => o.then).length * 2;
    expect(lines).toBe(14 * 12 * 2 + 3 * 12 * 2);
    expect(menu).toHaveLength(lines);
    expect(menu.every((c) => !!c.voice)).toBe(true);
    // the required clips of the café did not move
    const base = inv.clips.filter((c) => c.source === 'town' && /^cf-/.test(c.ref));
    expect(base).toHaveLength(CAFE_ORDERS.length * 2);
  });
});

describe('from tier 5 a right tray is not answered', () => {
  it('the tier is 5', () => expect(QUIET_RIGHT_FROM_TIER).toBe(5));
  it('tiers 1-4 answer a right tray', () => {
    for (const t of [1, 2, 3, 4]) expect(customerReacts(t, 'right')).toBe(true);
  });
  it('tiers 5 and 6 do not answer a right tray', () => {
    for (const t of [5, 6]) expect(customerReacts(t, 'right')).toBe(false);
  });
  it('a wrong or late tray is always answered', () => {
    for (const t of [1, 4, 5, 6]) {
      expect(customerReacts(t, 'wrong')).toBe(true);
      expect(customerReacts(t, 'late')).toBe(true);
    }
  });
});
