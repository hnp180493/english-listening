// "Phụ quầy cà phê" (docs/town.md §16): the shapes. Residents come to Emma's counter and SAY their order in fast,
// connected English; the learner taps what they asked for before their patience runs out. Designed from what keeps
// short games played (owner, 2026-11-24: "không có game gì gây nghiện giữ chân người học à… sao mày không thử đi tham
// khảo ở trên mạng"): one action understood at a glance, a patience meter, a combo that a miss resets, rising pace,
// difficulty held near 85% right, a personal best, one simple day streak, a capped daily reward.
// Deepened 2026-12-15 (owner: "làm hướng 1 và 2 đi, làm đúng nhiều lần thì độ khó phải tăng lên"): customers answer a
// right or wrong tray in their own voice, regulars and a menu that opens up, and tiers of difficulty without a ceiling.

import type { Level } from '../types';

/** What the café sells: the tiles of the counter. Ids are stable (orders name them). */
export const CAFE_ITEMS = [
  // the first twelve: there from the start
  'latte',
  'iced-latte',
  'black-coffee',
  'tea',
  'iced-tea',
  'green-tea',
  'orange-juice',
  'water',
  'muffin',
  'cookie',
  'lemon-cake',
  'sandwich',
  // opened by right trays (CAFE_MENU_STAGES)
  'cappuccino',
  'lemonade',
  'croissant',
  'brownie',
  'hot-chocolate',
  'smoothie',
  'bagel',
  'salad',
  'large-latte',
  'large-iced-tea',
  'extra-shot',
  'oat-milk',
] as const;
export type CafeItemId = (typeof CAFE_ITEMS)[number];

/** The menu in the order it opens: stage 0 is there from the start, each next stage after more right trays (cafe.ts). */
export const CAFE_MENU_STAGES: readonly (readonly CafeItemId[])[] = [
  ['latte', 'iced-latte', 'black-coffee', 'tea', 'iced-tea', 'green-tea', 'orange-juice', 'water', 'muffin', 'cookie', 'lemon-cake', 'sandwich'],
  ['cappuccino', 'lemonade', 'croissant', 'brownie'],
  ['hot-chocolate', 'smoothie', 'bagel', 'salad'],
  ['large-latte', 'large-iced-tea', 'extra-shot', 'oat-milk'],
];

/** How many of an item (1–3). Items not asked for are absent. */
export type CafeBasket = Partial<Record<CafeItemId, number>>;

/**
 * How hard an order is to hear. 1–3 are the first hundred and twenty orders (`level` = the tier); 4: three things or a
 * long sentence with a new item; 5: the customer changes their mind in a second line while the patience runs
 * (`then`); 6: fast speech, reductions (lemme, gonna), up to four things.
 */
export type CafeTier = 1 | 2 | 3 | 4 | 5 | 6;
export const CAFE_TIERS: readonly CafeTier[] = [1, 2, 3, 4, 5, 6];

export interface CafeOrder {
  /** Stable id `cf-<placeId>-<n>` (n = 1…). Never change it. n ≤ CAFE_BASE_ORDERS: the first hundred and twenty. */
  id: string;
  /** Who orders (their voice says it). */
  placeId: string;
  /**
   * 1: one kind of thing, said plainly. 2: two kinds or a number ("two teas and a muffin"). 3: a change of mind, a
   * "no …" or a near sound-alike that must be heard right ("an iced tea" / "a nice tea"). It also sets the points
   * (10 a level); the harder tiers pay a little more on top (cafe.ts trayPoints).
   */
  level: Level;
  /** The tier (difficulty without a ceiling); absent = the same as `level`. */
  tier?: CafeTier;
  /** What they say: everyday spoken English, 4–16 words, the way that resident talks. */
  text: string;
  /** Natural Vietnamese meaning (shown after the answer). */
  vi: string;
  /**
   * A second line the customer says a moment after the first, while the patience runs ("Actually, make that …"). The
   * tray is what the two lines come to together, so the learner must keep listening.
   */
  then?: { text: string; vi: string };
  /** A regular's way of ordering (chat, the name of the café's owner): only after a few visits (cafe.ts REGULAR_VISITS). */
  regular?: boolean;
  /** What must be on the tray: exactly this. 1–4 things in all. */
  items: CafeBasket;
}

/** The order's tier. */
export const orderTier = (o: Pick<CafeOrder, 'level' | 'tier'>): CafeTier => o.tier ?? o.level;

/** The first hundred and twenty orders are `cf-<place>-1…10` (clips of the required group); later ones are optional clips. */
export const CAFE_BASE_ORDERS = 10;
export const isBaseOrder = (id: string): boolean => Number(id.slice(id.lastIndexOf('-') + 1)) <= CAFE_BASE_ORDERS;

/**
 * What a customer says back after the tray. `late`: the patience ran out and they leave; `regular`: a right tray for a
 * resident who has been here a few times; `combo`: praise for a long run of right trays.
 */
export type CafeReactionKind = 'thanks' | 'nope' | 'late' | 'regular' | 'combo';

export interface CafeReaction {
  /** `cr-<placeId>-<t|n|l|r|c><n>` */
  id: string;
  placeId: string;
  kind: CafeReactionKind;
  /** Short, in that resident's own way of talking: a few words to one sentence. */
  text: string;
  /** Natural Vietnamese meaning. */
  vi: string;
}

/** The optional clip groups of the café (audioInventory, scripts/generate-audio.mjs --source). */
export const CAFE_CLIP_GROUPS = ['cafe-reactions', 'cafe-menu'] as const;
export type CafeClipGroup = (typeof CAFE_CLIP_GROUPS)[number];
