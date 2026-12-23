// The rules of "Phụ quầy cà phê" (docs/town.md §16), pure: a shift at Emma's counter, its scoring, the difficulty that
// follows the learner, and what is stored (KEYS.townCafe, synced, merged by core/syncMerge mergeCafe).
//
// A shift: up to SHIFT_CUSTOMERS residents, one at a time. Each SAYS an order (cafeTypes CafeOrder); the learner
// puts exactly that on the tray before the patience runs out. Three misses (a wrong tray, or too late) end the shift.
//
// Why these numbers (the research the owner asked for, 2026-11-24):
// - a patience meter, a combo a miss resets and a rising pace are the core of serve-the-customer games since Tapper
//   and Diner Dash (Smith et al., "Order-fulfillment games", FDG 2019);
// - learning is fastest near 85% right (Wilson et al., "The Eighty Five Percent Rule for optimal learning", Nature
//   Communications 2019): the skill goes up SKILL_UP for a right tray and down SKILL_DOWN for a miss, and
//   SKILL_DOWN / SKILL_UP = 0.85 / 0.15, so it settles where the learner gets about 85% right;
// - one simple streak ("a day with a shift"), as Duolingo found its streak worked best as one lesson a day;
// - a daily reward that cannot be farmed: CAFE_XU_DAY xu a day over all browsers.

import type { Level } from '../types';
import { CAFE_ITEMS, CAFE_MENU_STAGES, CAFE_TIERS, orderTier, type CafeBasket, type CafeItemId, type CafeOrder, type CafeReaction, type CafeReactionKind, type CafeTier } from './cafeTypes';

export const SHIFT_CUSTOMERS = 12;
export const SHIFT_HEARTS = 3;
/** Xu the café can pay a day (all browsers), and the score one xu takes. */
export const CAFE_XU_DAY = 24;
export const SCORE_PER_XU = 30;
/** Right trays in a shift for the day's friendship with Emma (+CAFE_BOND points, once a day). */
export const CAFE_BOND_SERVED = 8;
export const CAFE_BOND = 10;
/** Friendship with a customer served right (once a day each). */
export const CUSTOMER_BOND = 3;

/** Right trays, over every shift, that open each next stage of the menu (cafeTypes CAFE_MENU_STAGES). */
export const MENU_UNLOCK_RIGHT: readonly number[] = [0, 12, 36, 80];
/** Visits (customers of a finished shift) after which a resident is a regular and orders in their own way. */
export const REGULAR_VISITS = 4;

/**
 * The skill has no ceiling any more (2026-12-15), only a sanity cap for what is stored: it climbs in smaller and
 * smaller steps (a full tier takes many shifts) and keeps the 85% rule at every step size.
 */
export const SKILL_CEIL = 100;
/** The step at the start (skill under 10): up for a right tray, down for a miss. */
export const SKILL_UP = 0.5;
export const SKILL_DOWN = (SKILL_UP * 0.85) / 0.15;
/** Skill where each tier starts to mix in (tier k + 1 comes in from TIER_FROM[k - 1]); from the last one tier 6 is the norm. */
export const TIER_FROM: readonly number[] = [2, 5, 9, 14, 20, 28];

// ───────────────────────── the tray ─────────────────────────

/** Things on a tray or in an order. */
export function basketSize(b: CafeBasket): number {
  return CAFE_ITEMS.reduce((n, id) => n + (b[id] ?? 0), 0);
}

/** The tray is exactly the order. */
export function trayRight(order: Pick<CafeOrder, 'items'>, tray: CafeBasket): boolean {
  return CAFE_ITEMS.every((id) => (order.items[id] ?? 0) === (tray[id] ?? 0));
}

/** One more of `id` on the tray (at most 3 of a kind). */
export function addToTray(tray: CafeBasket, id: CafeItemId): CafeBasket {
  const n = tray[id] ?? 0;
  return n >= 3 ? tray : { ...tray, [id]: n + 1 };
}

/** One fewer of `id`. */
export function takeFromTray(tray: CafeBasket, id: CafeItemId): CafeBasket {
  const n = tray[id] ?? 0;
  if (n <= 0) return tray;
  const next = { ...tray };
  if (n === 1) delete next[id];
  else next[id] = n - 1;
  return next;
}

// ───────────────────────── difficulty ─────────────────────────

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** The size of a step at this skill: 0.5 under 10, then halving at 10, 20 and 40 (a tier takes more and more shifts). */
export function skillStep(skill: number): number {
  const s = Number.isFinite(skill) ? skill : 0;
  return s < 10 ? SKILL_UP : s < 20 ? SKILL_UP / 2 : s < 40 ? SKILL_UP / 4 : SKILL_UP / 8;
}

/**
 * The skill after a customer: up a little for a right tray (half with a replay), down more for a miss (0.85 / 0.15 of a
 * step, so it rests where about 85% are right whatever the step).
 */
export function skillAfter(skill: number, right: boolean, firstListen: boolean): number {
  const s = clamp(Number.isFinite(skill) ? skill : 0, 0, SKILL_CEIL);
  const step = skillStep(s);
  return clamp(right ? s + (firstListen ? step : step / 2) : s - (step * 0.85) / 0.15, 0, SKILL_CEIL);
}

/**
 * The tier of the next order at this skill (`roll` in [0, 1) mixes the two tiers around it): 1 under skill 2, then the
 * next tier comes in little by little until the skill reaches the next step of TIER_FROM; from the last one tier 6,
 * one in five a tier 5. Above that the pace and the patience go on getting harder (orderPace, patienceMs).
 */
export function tierFor(skill: number, roll: number): CafeTier {
  const s = clamp(Number.isFinite(skill) ? skill : 0, 0, SKILL_CEIL);
  if (s < TIER_FROM[0]) return 1;
  let i = 0;
  while (i + 1 < TIER_FROM.length && s >= TIER_FROM[i + 1]) i += 1;
  if (i === TIER_FROM.length - 1) return roll < 0.8 ? 6 : 5;
  const f = (s - TIER_FROM[i]) / (TIER_FROM[i + 1] - TIER_FROM[i]);
  return (roll < f ? i + 2 : i + 1) as CafeTier;
}

/** The points level (10 a level) of a tier: the tiers above 3 pay their extra in trayPoints. */
export const levelOfTier = (tier: CafeTier): Level => Math.min(3, tier) as Level;

/** The level of the next order at this skill (the points level of its tier). */
export function levelFor(skill: number, roll: number): Level {
  return levelOfTier(tierFor(skill, roll));
}

/**
 * How fast the customer talks, a multiple of the learner's own rate (never slower, never over 1.2): tier 5 a little
 * quicker, tier 6 quicker, and from skill 28 a touch more. The learner's rate setting still rules the base.
 */
export function orderPace(tier: CafeTier, skill: number): number {
  const base = tier >= 6 ? 1.12 : tier >= 5 ? 1.06 : 1;
  return Math.min(1.2, base + (tier >= 5 ? 0.02 * clamp((skill - 28) / 12, 0, 4) : 0));
}

/** Where the next shift starts: a little under where this one ended, and a little more after a rough one (never hopeless). */
export function nextShiftSkill(s: Pick<Shift, 'skill' | 'lines'>): number {
  const warm = s.skill < 10 ? 1 : 0.4 + 0.06 * s.skill;
  const rough = s.lines.length >= 4 && s.lines.filter((l) => l.outcome === 'right').length <= 3 ? clamp(0.05 * s.skill, 0.5, 2) : 0;
  return clamp(s.skill - warm - rough, 0, SKILL_CEIL);
}

/** The tier a skill is shown as ("Bậc hiện tại: N/6"): the one it stands closest to. */
export const shownTier = (skill: number): CafeTier => tierFor(skill, 0.5);

/** The lowest stored skill (two decimals) that is shown as `tier`: just past the middle of the step that brings it in. */
export function lowestSkillOf(tier: CafeTier): number {
  return tier <= 1 ? 0 : Math.round(((TIER_FROM[tier - 2] + TIER_FROM[tier - 1]) / 2 + 0.01) * 100) / 100;
}

/**
 * The skill a shift leaves behind, given the one kept before it: a bad shift takes the shown tier down by one at most
 * (owner, 2026-12-23: three misses took 3/6 straight to 1/6). The next bad shift can take the next one.
 */
export function skillKept(before: number, next: number): number {
  const floor = lowestSkillOf(Math.max(1, shownTier(before) - 1) as CafeTier);
  return Math.max(floor, Math.round(next * 100) / 100);
}

/**
 * How long a customer waits (ms) once they have said their order: time to find the tiles and serve, shorter as the
 * skill rises (never under 6 s). The clock keeps running through a replay (PatienceClock).
 */
export function patienceMs(order: Pick<CafeOrder, 'items' | 'level' | 'then'>, skill: number): number {
  const base = 8000 + 2200 * basketSize(order.items) + (order.level === 3 ? 2500 : 0) + (order.then ? 2500 : 0);
  const s = clamp(Number.isFinite(skill) ? skill : 0, 0, SKILL_CEIL);
  // 1 → 0.6 over the first ten, then on down to a half and no further
  const pace = s <= 10 ? 1 - 0.04 * s : Math.max(0.5, 0.6 - 0.01 * (s - 10));
  return Math.max(6000, Math.round(base * pace));
}

// ───────────────────────── the patience's clock ─────────────────────────

/**
 * The customer's patience as a clock (BUG-09, docs/town.md §16): it does not run until the order has been said for
 * the first time, it keeps running through "Nghe lại" (owner 2026-12-03), it stops while the page is hidden, and the
 * bar and the verdict both read it, so they never disagree. Pure: times in ms of the caller's clock.
 */
export interface PatienceClock {
  /** The whole patience (patienceMs). */
  ms: number;
  /** Time already used while running. */
  used: number;
  /** Running since (null: stopped). */
  since: number | null;
}

/** A new customer's patience: stopped until their order has been said. */
export const patienceClock = (ms: number): PatienceClock => ({ ms, used: 0, since: null });

/** The clock runs from `now` (no change when it already runs). */
export function runPatience(c: PatienceClock, now: number): PatienceClock {
  return c.since === null ? { ...c, since: now } : c;
}

/** The clock stops at `now`, keeping what was used (no change when it already stands). */
export function holdPatience(c: PatienceClock, now: number): PatienceClock {
  return c.since === null ? c : { ...c, used: c.used + Math.max(0, now - c.since), since: null };
}

/** Patience used at `now` (ms, at most the whole). */
export function patienceUsed(c: PatienceClock, now: number): number {
  return Math.min(c.ms, c.used + (c.since === null ? 0 : Math.max(0, now - c.since)));
}

/** The share of the patience left at `now` (1 … 0): what the bar shows and what a tray served is scored with. */
export const patienceLeft = (c: PatienceClock, now: number): number => (c.ms <= 0 ? 0 : 1 - patienceUsed(c, now) / c.ms);

/** The part of the wait for "said" that covers getting the voice ready (a clip that loads slowly, the manifest), ms. */
export const PATIENCE_START_MAX_MS = 8000;

/**
 * If no "said" ever comes (a voice that never reports its end), the clock starts this long after the customer walks up
 * (ms): the time to get the voice ready, then longer than the line can take at the learner's rate (`rate`, 1 = normal)
 * and longer than speak()'s own watchdog (core/tts.ts speakWatchdogMs, ×1.5 for a clip), which ends a playback that
 * never ends. A long order or a slow rate is never cut short (QA 2026-11-29, NEW-M6: a flat 8 s started the clock
 * while the customer was still talking); the patience itself still starts only once the order has been said (BUG-09).
 */
export function patienceStartMaxMs(text: string, rate: number): number {
  return PATIENCE_START_MAX_MS + 1.5 * (4000 + (text.length * 120) / Math.max(0.3, rate)) + 1000;
}

// ───────────────────────── a shift ─────────────────────────

export interface ShiftLine {
  orderId: string;
  /** 'right' the tray was the order; 'wrong' another tray; 'late' the patience ran out. */
  outcome: 'right' | 'wrong' | 'late';
  /** Heard once at the normal speed before serving. */
  firstListen: boolean;
  /** Points this customer paid. */
  points: number;
  /** Times the order was played before the tray was served (absent in a line made before this was kept). */
  plays?: number;
}

export interface Shift {
  seed: number;
  lines: ShiftLine[];
  hearts: number;
  /** Right trays in a row now, and the longest run of the shift. */
  combo: number;
  bestCombo: number;
  score: number;
  skill: number;
}

export function startShift(skill: number, seed: number): Shift {
  return { seed: Math.floor(Math.abs(seed)) || 1, lines: [], hearts: SHIFT_HEARTS, combo: 0, bestCombo: 0, score: 0, skill: clamp(Number.isFinite(skill) ? skill : 0, 0, SKILL_CEIL) };
}

export function shiftOver(s: Shift): boolean {
  return s.hearts <= 0 || s.lines.length >= SHIFT_CUSTOMERS;
}

/** The multiplier of the next right tray: ×1, then +0.25 for each right tray in a row before it, up to ×3. */
export function comboMultiplier(combo: number): number {
  return Math.min(3, 1 + 0.25 * Math.max(0, combo));
}

/**
 * Points of a right tray: 10 a level, 6 for each tier above the third, up to 10 more for speed (`left`: the share of
 * the patience still left), 5 more for hearing it once, times the combo.
 */
export function trayPoints(level: Level, left: number, firstListen: boolean, combo: number, tier: CafeTier = level): number {
  const speed = Math.round(10 * clamp(left, 0, 1));
  return Math.round((10 * level + 6 * Math.max(0, tier - 3) + speed + (firstListen ? 5 : 0)) * comboMultiplier(combo));
}

/** The shift after one customer. `tray` null: the patience ran out. `plays`: times the order was played. */
export function serve(s: Shift, order: CafeOrder, tray: CafeBasket | null, plays: number, left: number): Shift {
  if (shiftOver(s)) return s;
  const right = !!tray && trayRight(order, tray);
  const firstListen = right && plays <= 1;
  const points = right ? trayPoints(order.level, left, firstListen, s.combo, orderTier(order)) : 0;
  const combo = right ? s.combo + 1 : 0;
  return {
    ...s,
    lines: [...s.lines, { orderId: order.id, outcome: right ? 'right' : tray ? 'wrong' : 'late', firstListen, points, plays }],
    hearts: right ? s.hearts : s.hearts - 1,
    combo,
    bestCombo: Math.max(s.bestCombo, combo),
    score: s.score + points,
    skill: skillAfter(s.skill, right, firstListen),
  };
}

/** mulberry32: numbers in [0, 1) from a seed. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The next customer's order: of the level this skill asks for (the nearest level that still has one), never one
 * already heard this shift, never the same resident twice in a row; the ones got right least often first (a missed
 * order comes back before the others: `rightCount`), the rest by the shift's seed. Null: nothing left.
 */
export function nextOrder(s: Shift, orders: readonly CafeOrder[], rightCount: (orderId: string) => number): CafeOrder | null {
  const used = new Set(s.lines.map((l) => l.orderId));
  const last = orders.find((o) => o.id === s.lines[s.lines.length - 1]?.orderId)?.placeId;
  const rand = rng(s.seed + s.lines.length * 7919);
  const want = tierFor(s.skill, rand());
  const free = orders.filter((o) => !used.has(o.id));
  if (free.length === 0) return null;
  // the wanted tier, else the nearest one that has an order left (the easier one first)
  const byDistance = [...CAFE_TIERS].sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || a - b);
  for (const tier of byDistance) {
    let pool = free.filter((o) => orderTier(o) === tier);
    if (pool.length === 0) continue;
    const others = pool.filter((o) => o.placeId !== last);
    if (others.length > 0) pool = others;
    const fewest = Math.min(...pool.map((o) => rightCount(o.id)));
    const first = pool.filter((o) => rightCount(o.id) === fewest);
    return first[Math.floor(rand() * first.length)];
  }
  return free[0];
}

/** Right trays of a shift. */
export function servedRight(s: Shift): number {
  return s.lines.filter((l) => l.outcome === 'right').length;
}

/** The hardest tier the learner served right in a shift (0: none). */
export function hardestRight(s: Shift, orders: readonly CafeOrder[]): number {
  let top = 0;
  for (const l of s.lines) {
    if (l.outcome !== 'right') continue;
    const o = orders.find((x) => x.id === l.orderId);
    if (o) top = Math.max(top, orderTier(o));
  }
  return top;
}

// ───────────────────────── the menu and the regulars ─────────────────────────

/** Right trays over every shift (the sum is the same on every browser once merged: each order's count is a max). */
export function rightTotal(cafe: TownCafe): number {
  return Object.values(cafe.orders).reduce((n, o) => n + o.ok, 0);
}

/** The menu stage the learner has reached (0 … CAFE_MENU_STAGES.length - 1): from the right trays so far. */
export function menuStage(cafe: TownCafe): number {
  const right = rightTotal(cafe);
  let stage = 0;
  MENU_UNLOCK_RIGHT.forEach((n, i) => {
    if (right >= n) stage = i;
  });
  return Math.min(stage, CAFE_MENU_STAGES.length - 1);
}

/** The tiles on the counter at a stage (in the menu's order). */
export function menuItems(stage: number): CafeItemId[] {
  return CAFE_MENU_STAGES.slice(0, Math.max(0, stage) + 1).flat();
}

/** Right trays still to give for the next menu stage (null: the whole menu is open). */
export function rightToNextStage(cafe: TownCafe): number | null {
  const stage = menuStage(cafe);
  const at = MENU_UNLOCK_RIGHT[stage + 1];
  return at === undefined || stage + 1 >= CAFE_MENU_STAGES.length ? null : Math.max(0, at - rightTotal(cafe));
}

/** How many times this resident has been at the counter (customers of finished shifts). */
export const visitsOf = (cafe: TownCafe, placeId: string): number => cafe.visits[placeId] ?? 0;

/** A regular: has been here at least REGULAR_VISITS times. */
export const isRegular = (cafe: TownCafe, placeId: string): boolean => visitsOf(cafe, placeId) >= REGULAR_VISITS;

/**
 * The orders that can be asked for now: only what is on the menu (every item of it), and the regulars' own way of
 * ordering only from a resident who is a regular. Always in the order of `orders`.
 */
export function availableOrders(orders: readonly CafeOrder[], cafe: TownCafe): CafeOrder[] {
  const menu = new Set<string>(menuItems(menuStage(cafe)));
  return orders.filter((o) => (!o.regular || isRegular(cafe, o.placeId)) && Object.keys(o.items).every((id) => menu.has(id)));
}

// ───────────────────────── what the customer says back ─────────────────────────

/** Right trays in a row from which the customers praise the run. */
export const COMBO_PRAISE_AT = 5;

/**
 * Which kind of answer fits this tray: a miss "nope", too late "late"; a right tray the praise of a long run (from
 * COMBO_PRAISE_AT in a row, every third one), else, from a regular, a warmer thanks half of the time, else plain thanks.
 * `combo`: the run INCLUDING this tray. Deterministic from the seed and the customer's place.
 */
/**
 * From this tier up (owner, 2026-12-18: "đến độ khó từ 5 trở đi thì khi đặt thành công đừng để nhân vật nói mà qua luôn
 * món mới") a RIGHT tray gets no spoken or shown reaction: the next customer comes at once. A miss or a late tray
 * keeps everything (the learning part).
 */
export const QUIET_RIGHT_FROM_TIER = 5;

/** Does the customer answer this serve? Not a right one at tier 5 and up. */
export const customerReacts = (tier: number, outcome: ShiftLine['outcome']): boolean => outcome !== 'right' || tier < QUIET_RIGHT_FROM_TIER;

export function reactionKind(outcome: ShiftLine['outcome'], combo: number, regular: boolean, seed: number, n: number): CafeReactionKind {
  if (outcome === 'wrong') return 'nope';
  if (outcome === 'late') return 'late';
  if (combo >= COMBO_PRAISE_AT && (combo - COMBO_PRAISE_AT) % 3 === 0) return 'combo';
  return regular && (seed + n) % 2 === 0 ? 'regular' : 'thanks';
}

/** The customer's answer to the tray, picked from the seed (the shift's seed and the customer's place in the shift): the same inputs, the same line; different customers and shifts vary. */
export function pickReaction(reactions: readonly CafeReaction[], placeId: string, kind: CafeReactionKind, seed: number, n: number): CafeReaction | null {
  const pool = reactions.filter((r) => r.placeId === placeId && r.kind === kind);
  if (pool.length === 0) return null;
  let h = 2166136261;
  for (const ch of `${placeId}|${kind}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const roll = rng((seed ^ h) + n * 2654435761)();
  return pool[Math.floor(roll * pool.length)];
}

// ───────────────────────── stored (version 1) ─────────────────────────
//
// - best: the best score of a shift and when (the higher; the earlier of equals);
// - skill: where the next shift starts and when it was set (two browsers that both played: the higher);
// - orders: per order, how often it was served and how often right (max of each: a hint for the picker, not a count
//   that must add up over browsers);
// - days: per local day and browser: shifts, xu paid, best score, bond (1: Emma's friendship of the day was paid);
//   max per field; the newest CAFE_DAYS days are kept;
// - visits: per resident (place id), how many of their visits to the counter were in a finished shift (max): what makes
//   a regular. Added 2026-12-15, no version bump: an older record parses with none.

export const CAFE_VERSION = 1;
export const CAFE_DAYS = 60;

export interface CafeDay {
  runs: number;
  xu: number;
  best: number;
  bond: number;
}

export interface TownCafe {
  version: number;
  best: { score: number; at: number } | null;
  skill: { v: number; at: number } | null;
  orders: Record<string, { n: number; ok: number }>;
  visits: Record<string, number>;
  days: Record<string, Record<string, CafeDay>>;
}

export function emptyTownCafe(): TownCafe {
  return { version: CAFE_VERSION, best: null, skill: null, orders: {}, visits: {}, days: {} };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const count = (v: unknown, max = 1e7): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
const ORDER_ID = /^cf-[a-z]{2,12}-\d{1,3}$/;
const PLACE_ID = /^[a-z]{2,12}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DEVICE = /^[a-z0-9-]{4,40}$/;

function parseDay(raw: unknown): CafeDay | null {
  if (!isObj(raw)) return null;
  const d: CafeDay = { runs: count(raw.runs, 1e4), xu: count(raw.xu, 1e4), best: count(raw.best), bond: count(raw.bond, 1) };
  return d.runs || d.xu || d.best || d.bond ? d : null;
}

function trimDays(days: TownCafe['days']): TownCafe['days'] {
  const keys = Object.keys(days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - CAFE_DAYS))) delete days[k];
  return days;
}

export function parseTownCafe(raw: unknown): TownCafe {
  const out = emptyTownCafe();
  if (!isObj(raw)) return out;
  if (isObj(raw.best) && count(raw.best.score) && count(raw.best.at, 1e15)) out.best = { score: count(raw.best.score), at: count(raw.best.at, 1e15) };
  if (isObj(raw.skill) && typeof raw.skill.v === 'number' && Number.isFinite(raw.skill.v) && count(raw.skill.at, 1e15)) {
    out.skill = { v: Math.round(clamp(raw.skill.v, 0, SKILL_CEIL) * 100) / 100, at: count(raw.skill.at, 1e15) };
  }
  if (isObj(raw.orders)) {
    for (const [id, v] of Object.entries(raw.orders)) {
      if (!ORDER_ID.test(id) || !isObj(v)) continue;
      const n = count(v.n, 1e5);
      if (n) out.orders[id] = { n, ok: Math.min(n, count(v.ok, 1e5)) };
    }
  }
  if (isObj(raw.visits)) {
    for (const [who, v] of Object.entries(raw.visits)) {
      const n = count(v, 1e5);
      if (PLACE_ID.test(who) && n) out.visits[who] = n;
    }
  }
  if (isObj(raw.days)) {
    for (const [day, v] of Object.entries(raw.days)) {
      if (!DAY.test(day) || !isObj(v)) continue;
      const row: Record<string, CafeDay> = {};
      for (const [device, d] of Object.entries(v)) {
        const parsed = DEVICE.test(device) ? parseDay(d) : null;
        if (parsed) row[device] = parsed;
      }
      if (Object.keys(row).length > 0) out.days[day] = row;
    }
    trimDays(out.days);
  }
  return out;
}

/** The resident an order belongs to: `cf-<place>-<n>`. */
export const placeOfOrder = (orderId: string): string | null => (ORDER_ID.test(orderId) ? orderId.split('-')[1] : null);

/** Idempotent, commutative and associative (core/syncMerge.props.test). */
export function mergeTownCafe(x: TownCafe, y: TownCafe): TownCafe {
  const out = emptyTownCafe();
  out.version = Math.max(x.version, y.version, CAFE_VERSION);
  const bests = [x.best, y.best].filter((b): b is NonNullable<TownCafe['best']> => !!b);
  out.best = bests.length ? { ...bests.sort((a, b) => b.score - a.score || a.at - b.at)[0] } : null;
  // The higher, not the newer: a shift played on a browser that was behind must not undo what the other one reached. A
  // drop on a browser that is in step still counts, as the sync only merges a key that changed on both sides.
  const skills = [x.skill, y.skill].filter((s): s is NonNullable<TownCafe['skill']> => !!s);
  out.skill = skills.length ? { ...skills.sort((a, b) => b.v - a.v || b.at - a.at)[0] } : null;
  for (const id of new Set([...Object.keys(x.orders), ...Object.keys(y.orders)])) {
    const a = x.orders[id];
    const b = y.orders[id];
    const n = Math.max(a?.n ?? 0, b?.n ?? 0);
    out.orders[id] = { n, ok: Math.min(n, Math.max(a?.ok ?? 0, b?.ok ?? 0)) };
  }
  for (const who of new Set([...Object.keys(x.visits), ...Object.keys(y.visits)])) out.visits[who] = Math.max(x.visits[who] ?? 0, y.visits[who] ?? 0);
  for (const day of new Set([...Object.keys(x.days), ...Object.keys(y.days)])) {
    const row: Record<string, CafeDay> = {};
    for (const device of new Set([...Object.keys(x.days[day] ?? {}), ...Object.keys(y.days[day] ?? {})])) {
      const a = x.days[day]?.[device];
      const b = y.days[day]?.[device];
      row[device] = { runs: Math.max(a?.runs ?? 0, b?.runs ?? 0), xu: Math.max(a?.xu ?? 0, b?.xu ?? 0), best: Math.max(a?.best ?? 0, b?.best ?? 0), bond: Math.max(a?.bond ?? 0, b?.bond ?? 0) };
    }
    out.days[day] = row;
  }
  trimDays(out.days);
  return out;
}

// ───────────────────────── reading and writing (pure) ─────────────────────────

const dayRows = (cafe: TownCafe, day: string): CafeDay[] => Object.values(cafe.days[day] ?? {});

/** Xu the café can still pay today (all browsers). */
export function cafeXuLeft(cafe: TownCafe, day: string): number {
  return Math.max(0, CAFE_XU_DAY - dayRows(cafe, day).reduce((n, d) => n + d.xu, 0));
}

/** Today's best score over all browsers (0: no shift today). */
export function cafeBestToday(cafe: TownCafe, day: string): number {
  return Math.max(0, ...dayRows(cafe, day).map((d) => d.best));
}

/** Emma's friendship of the day was paid already. */
export function cafeBondPaid(cafe: TownCafe, day: string): boolean {
  return dayRows(cafe, day).some((d) => d.bond > 0);
}

const dayBefore = (day: string): string => {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(y, m - 1, d - 1, 12);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};

/** Days in a row with a shift, ending today (or yesterday while today has none yet). */
export function cafeStreak(cafe: TownCafe, today: string): number {
  const worked = (day: string) => dayRows(cafe, day).some((d) => d.runs > 0);
  let day = worked(today) ? today : dayBefore(today);
  let n = 0;
  while (worked(day)) {
    n += 1;
    day = dayBefore(day);
  }
  return n;
}

export interface ShiftPay {
  cafe: TownCafe;
  /** Xu this shift pays (after the day's cap). */
  xu: number;
  /** A new all-time best. */
  record: boolean;
  /** Emma's friendship of the day is paid by this shift. */
  bond: boolean;
}

/** A finished shift written down: the day's row of `device`, the best, the skill, the orders' counts. */
export function recordShift(cafe: TownCafe, s: Shift, day: string, device: string, now: number): ShiftPay {
  if (!DAY.test(day) || !DEVICE.test(device)) return { cafe, xu: 0, record: false, bond: false };
  const xu = Math.min(cafeXuLeft(cafe, day), Math.floor(s.score / SCORE_PER_XU));
  const bond = servedRight(s) >= CAFE_BOND_SERVED && !cafeBondPaid(cafe, day);
  const record = s.score > 0 && s.score > (cafe.best?.score ?? 0);
  const was = cafe.days[day]?.[device] ?? { runs: 0, xu: 0, best: 0, bond: 0 };
  const row: CafeDay = { runs: was.runs + 1, xu: was.xu + xu, best: Math.max(was.best, s.score), bond: Math.max(was.bond, bond ? 1 : 0) };
  const orders = { ...cafe.orders };
  for (const l of s.lines) {
    const o = orders[l.orderId] ?? { n: 0, ok: 0 };
    orders[l.orderId] = { n: o.n + 1, ok: o.ok + (l.outcome === 'right' ? 1 : 0) };
  }
  const visits = { ...cafe.visits };
  for (const l of s.lines) {
    const who = placeOfOrder(l.orderId);
    if (who) visits[who] = (visits[who] ?? 0) + 1;
  }
  const next: TownCafe = {
    ...cafe,
    best: record ? { score: s.score, at: now } : cafe.best,
    // the next shift starts a little under where this one ended (a warm-up, never from zero again; a little more after a rough one)
    // and never more than one shown tier down
    skill: { v: skillKept(cafe.skill?.v ?? 0, nextShiftSkill(s)), at: now },
    orders,
    visits,
    days: trimDays({ ...cafe.days, [day]: { ...(cafe.days[day] ?? {}), [device]: row } }),
  };
  return { cafe: next, xu, record, bond };
}
