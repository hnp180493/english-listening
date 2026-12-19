// "Thân thiết": the residents remember the learner and grow closer (docs/town.md §12). Pure: storage is in ./store,
// the stored fields in ./progress (version 5: friends, facts, choices, gifts), the content in data/stories (each
// resident's arc: episodes 3+, facts, gift taste, reactions, greetings) and data/townGifts.
//
// Friendship points with a resident, 0..FRIEND_MAX_POINTS: 100 a heart, 10 hearts, then (owner, 2026-12-16: "làm tiếp
// sau 10 tim") 100 more turn each red heart gold, one by one, up to ten golden hearts. Every point comes from LISTENING
// to them (or a gift chosen from what they said they like); nothing decays:
//
//   an episode heard through, the first time            +60  (derived from the episode's record)
//   … and its gist right on the very first listen       +30  (derived)
//   a re-listen with the gist right                     +10  (derived: one per stage after the finish)
//   a choice in an episode                              its `points` (−20…+30, derived from the choice first made)
//   a quick chat with at least 3 of 5 lines understood  +15, once per resident per day (stored per browser)
//   the first finished conversation of the day with them +5  (stored per browser)
//   … a quick chat met in the street, 3 of 5 understood  +10 more, once per resident per day (stored per browser)
//   a gift: loved +80, liked +40, neutral +10, disliked −20, one gift per resident per day (stored per browser)
//
// The derived part cannot be counted twice by two machines (the episode and choice records merge by max / first);
// the stored part is per browser and only grows (progress.friends up / down), so two machines that each paid the same
// day's chat before a sync both keep theirs (the same trade-off as xu, docs/town.md §12 Stored). A negative change
// never takes the score below 0 and a positive one never above the maximum where it is written.
//
// Hearts are a game score: how much the learner has listened to someone, never a measurement of hearing.

import { TOWN_PLACES, townPlace } from '../../data/town';
import { CITY_NAMES, CITY_TASTES } from '../../data/city/romance/tastes';
import { TOWN_GIFTS, townGift, type TownGift } from '../../data/townGifts';
import { RESIDENT_ARCS, residentArc } from '../../data/stories';
import { storiesOfPlace } from '../../data/townStories';
import { rawBalance } from './economy';
import { GAME_DAY_MS } from './clockMath';
import { gameNow } from './gameClock';
import {
  addChoice,
  addFacts,
  addFriendSide,
  addGiftCount,
  choiceOf,
  dayHas,
  episodeProgress,
  friendSide,
  giftCount,
  isDeviceId,
  knowsFact,
  townDay,
  updateDaily,
  type TownProgress,
} from './progress';
import type { FactId, ResidentArc, StoryChoice, StoryEpisode, StoryFact, StoryLine } from './story';
import { tl } from '../../i18n';

export const HEART_POINTS = 100;
export const MAX_HEARTS = 10;
/** Golden hearts: past the tenth heart each HEART_POINTS more turns one of the ten gold. */
export const MAX_GOLD = 10;
export const FRIEND_MAX_POINTS = (MAX_HEARTS + MAX_GOLD) * HEART_POINTS;
/** Golden hearts from which a friend drops in at the learner's house by themselves (./home visitorToday). */
export const GOLD_VISIT = 3;
/** Golden hearts from which a quick chat is "kiểu người nhà": each line said once, at full speed (./store). */
export const GOLD_CLOSE_TALK = 6;

/**
 * Somebody friendship can be had with: a town resident, or one of Westbay's people who can be courted (docs/marriage-
 * plan.md §7: their hearts grow from what is heard in Westbay, core/town/cityCourt, and from gifts given there).
 */
export function befriendable(placeId: string): boolean {
  return !!townPlace(placeId) || Object.hasOwn(CITY_TASTES, placeId);
}

export const FRIEND_POINTS = {
  finish: 60,
  gistFirst: 30,
  relisten: 10,
  chat: 15,
  hello: 5,
  street: 10,
} as const;

export type GiftTaste = 'loves' | 'likes' | 'neutral' | 'dislikes';
export const GIFT_POINTS: Readonly<Record<GiftTaste, number>> = { loves: 80, likes: 40, neutral: 10, dislikes: -20 };

/** Lines of a quick chat to understand for its friendship points. */
export const CHAT_BOND_LINES = 3;

// ───────────────────────── the score ─────────────────────────

/** Points from the episodes of a place: their finishes, first-listen gists and right re-listens. */
export function episodePoints(progress: TownProgress, placeId: string): number {
  let sum = 0;
  for (const episode of storiesOfPlace(placeId)) {
    const e = episodeProgress(progress, episode.id);
    if (!e || e.stage < 1) continue;
    sum += FRIEND_POINTS.finish + (e.firstGist === 2 ? FRIEND_POINTS.gistFirst : 0) + FRIEND_POINTS.relisten * Math.max(0, e.stage - 1);
  }
  return sum;
}

/** The option first chosen on a choice line, if any (and still in the content). */
export function chosenOption(progress: TownProgress, line: Pick<StoryLine, 'id' | 'choices'>): StoryChoice | null {
  const rec = choiceOf(progress, line.id);
  if (!rec || !line.choices) return null;
  return line.choices.find((c) => c.id === rec.o) ?? null;
}

/** Points from the choices made in the episodes of a place. */
export function choicePoints(progress: TownProgress, placeId: string): number {
  let sum = 0;
  for (const episode of storiesOfPlace(placeId)) {
    for (const line of episode.lines) {
      const opt = line.choices ? chosenOption(progress, line) : null;
      if (opt && Number.isFinite(opt.points)) sum += Math.round(opt.points ?? 0);
    }
  }
  return sum;
}

/**
 * A cap on someone's hearts that married life counts (an ex's hearts for a while after a divorce: ./drama heartCap),
 * registered by ./lifeStore so this module stays free of town-life. Null: no cap. Never stored: counted when read.
 */
let heartCapOf: ((placeId: string, at: number) => number | null) | null = null;
export function setHeartCap(fn: ((placeId: string, at: number) => number | null) | null): void {
  heartCapOf = fn;
}

/**
 * Run `run` with the heart cap read from ANOTHER book than the live one (the admin state inspector reads the real data
 * while the sandbox runs, or the other way round), then put the live cap back. Synchronous only.
 */
export function withHeartCap<T>(cap: (placeId: string, at: number) => number | null, run: () => T): T {
  const before = heartCapOf;
  heartCapOf = cap;
  try {
    return run();
  } finally {
    heartCapOf = before;
  }
}

/**
 * Friendship points with the resident of `placeId`, 0..FRIEND_MAX_POINTS (capped for an ex for a while, as of `at`:
 * the time the caller works things out for, so the cap and the steps read one clock).
 */
export function friendPoints(progress: TownProgress, placeId: string, at: number = Date.now()): number {
  return Math.max(0, Math.min(friendTop(placeId, at), rawFriendPoints(progress, placeId)));
}

/** The points as counted, before the 0 / maximum / cap bounds (above the cap while an ex's hearts are capped). */
function rawFriendPoints(progress: TownProgress, placeId: string): number {
  return episodePoints(progress, placeId) + choicePoints(progress, placeId) + friendSide(progress, placeId, 'up') - friendSide(progress, placeId, 'down');
}

/** The most points that show with `placeId` as of `at`: FRIEND_MAX_POINTS, or less under an ex's heart cap. */
function friendTop(placeId: string, at: number): number {
  const cap = heartCapOf?.(placeId, at) ?? null;
  return cap === null ? FRIEND_MAX_POINTS : Math.max(0, Math.min(FRIEND_MAX_POINTS, cap * HEART_POINTS + HEART_POINTS - 1));
}

/** Full hearts for `points` (0..10). */
export function heartsOf(points: number): number {
  return Math.max(0, Math.min(MAX_HEARTS, Math.floor((Number.isFinite(points) ? points : 0) / HEART_POINTS)));
}

export function friendHearts(progress: TownProgress, placeId: string, at?: number): number {
  return heartsOf(friendPoints(progress, placeId, at));
}

/** Golden hearts for `points` (0..10): the points past the tenth heart. */
export function goldOf(points: number): number {
  return Math.max(0, Math.min(MAX_GOLD, Math.floor((Number.isFinite(points) ? points : 0) / HEART_POINTS) - MAX_HEARTS));
}

/** Hearts and golden hearts in one count for `points` (0..20). */
export const stepsOf = (points: number): number => heartsOf(points) + goldOf(points);

export function friendGold(progress: TownProgress, placeId: string, at?: number): number {
  return goldOf(friendPoints(progress, placeId, at));
}

/** What a resident calls the learner at a number of hearts (a game title, not a measurement). */
export function friendTitle(hearts: number): string {
  if (hearts >= 10) return 'tri kỷ';
  if (hearts >= 7) return 'bạn thân';
  if (hearts >= 5) return 'bạn tốt';
  if (hearts >= 3) return 'bạn';
  if (hearts >= 1) return 'người quen';
  return 'người lạ';
}

export interface FriendView {
  placeId: string;
  points: number;
  hearts: number;
  /** Of the ten hearts, how many have turned gold. */
  gold: number;
  /** Points to the next heart (to the next golden one after the tenth); null at the last one. */
  toNext: number | null;
  /** 0..1 of the way to the next heart (1 at the last one). */
  part: number;
  title: string;
}

export function friendView(progress: TownProgress, placeId: string): FriendView {
  const points = friendPoints(progress, placeId);
  const hearts = heartsOf(points);
  const gold = goldOf(points);
  const steps = stepsOf(points);
  const max = steps >= MAX_HEARTS + MAX_GOLD;
  return { placeId, points, hearts, gold, toNext: max ? null : (steps + 1) * HEART_POINTS - points, part: max ? 1 : (points - steps * HEART_POINTS) / HEART_POINTS, title: friendTitle(hearts) };
}

/** Hearts with every resident. */
export function allHearts(progress: TownProgress): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of TOWN_PLACES) out[p.id] = friendHearts(progress, p.id);
  return out;
}

/**
 * Hearts and golden hearts in one count (0..20) with everybody who can be befriended: what the celebrations compare
 * (./store), 11 being the first golden heart.
 */
export function heartSteps(progress: TownProgress): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of [...TOWN_PLACES.map((p) => p.id), ...Object.keys(CITY_TASTES)]) {
    out[id] = stepsOf(friendPoints(progress, id));
  }
  return out;
}

/** What golden hearts bring with a resident of the town from `gold` of them on; null between two milestones. */
function goldNews(name: string, before: number, after: number): string | null {
  if (before < GOLD_CLOSE_TALK && after >= GOLD_CLOSE_TALK) return tl`Từ giờ ${name} nói với bạn như với người nhà`;
  if (before < GOLD_VISIT && after >= GOLD_VISIT) return tl`Từ giờ ${name} sẽ tự ghé nhà bạn chơi`;
  return null;
}

/** The words of a new heart (`before` / `after`: heartSteps), a golden one past the tenth: a new title says so ("Emma giờ coi bạn là bạn thân!"), else the count. */
export function heartCheer(placeId: string, before: number, after: number): { label: string; detail: string } {
  const name = townPlace(placeId)?.resident ?? CITY_NAMES[placeId] ?? '';
  if (after > MAX_HEARTS) {
    const gold = after - MAX_HEARTS;
    const news = townPlace(placeId) ? goldNews(name, before - MAX_HEARTS, gold) : null;
    const count = tl`Tim vàng: ${gold}/${MAX_GOLD}`;
    return { label: news ?? tl`Thêm một tim vàng với ${name}`, detail: count };
  }
  const title = friendTitle(after);
  if (title !== friendTitle(before) && after > 0) return { label: tl`${name} giờ coi bạn là ${title}!`, detail: tl`Thân thiết: ${after}/${MAX_HEARTS} tim` };
  return { label: tl`Thân với ${name} hơn`, detail: tl`Thân thiết: ${after}/${MAX_HEARTS} tim` };
}

export interface FriendWrite {
  progress: TownProgress;
  /** The points this write really moved (after the 0 / maximum bounds). */
  points: number;
  /** The once-a-day friendships it paid: the caller notes them once it saved (notePaidToday). */
  paid?: FriendDayKind[];
}

/**
 * `delta` friendship points with `placeId` added for `device`, as of `at`. A gain fills only what shows: never above
 * FRIEND_MAX_POINTS, and while an ex's hearts are capped (setHeartCap) never above the cap (nothing at it), so the
 * points kept never pass what the learner sees. A loss takes only what is counted (never below 0); under a cap with
 * more counted than shows it may change nothing visible yet. `points` is the change the learner SEES (the shown
 * points after minus before), which is what a toast may report.
 */
export function addFriendPoints(progress: TownProgress, placeId: string, delta: number, device: string, at: number = Date.now()): FriendWrite {
  const d = Number.isFinite(delta) ? Math.round(delta) : 0;
  if (d === 0 || !befriendable(placeId) || !isDeviceId(device)) return { progress, points: 0 };
  const raw = rawFriendPoints(progress, placeId);
  const top = friendTop(placeId, at);
  const before = Math.max(0, Math.min(top, raw));
  const n = d > 0 ? Math.min(d, top - Math.max(0, raw)) : Math.min(-d, Math.max(0, Math.min(FRIEND_MAX_POINTS, raw)));
  if (n <= 0) return { progress, points: 0 };
  const next = addFriendSide(progress, placeId, d > 0 ? 'up' : 'down', device, n);
  return { progress: next, points: friendPoints(next, placeId, at) - before };
}

// ───────────────────────── conversations ─────────────────────────

// ───────────────────────── once a story day ─────────────────────────
// The friendship paid once a day (the first chat's +5, a chat's +15, a street meeting's +10, a gift, Westbay's courting
// share) counts STORY days (./storyClock, docs/town.md §48: game days; owner 2026-12-19, knowing hearts rise faster).
// The marks live in the life book's day sets (`talked`, keyed by story day, synced), which ./lifeStore installs here;
// the real day's rows in town-progress are still written (the daily tasks, older builds). Without the marks (the pure
// tests) the real day's rows decide, as before.

export type FriendDayKind = 'met' | 'bond' | 'street' | 'gift';

export interface FriendDays {
  has(kind: FriendDayKind, placeId: string, now: number): boolean;
  add(kind: FriendDayKind, placeId: string, now: number): void;
}

let friendDays: FriendDays | null = null;

/** Install the story day's marks (./lifeStore); null: the real day's rows. */
export function setFriendDays(d: FriendDays | null): void {
  friendDays = d;
}

/** The `talked` id of a friendship mark of a story day ('met:park'). */
export const friendDayId = (kind: FriendDayKind, placeId: string): string => `${kind}:${placeId}`.slice(0, 64);

/** The real day's row set a kind was written to before story days (and still is). */
const ROW: Readonly<Record<Exclude<FriendDayKind, 'gift'>, 'met' | 'bond' | 'street'>> = { met: 'met', bond: 'bond', street: 'street' };

/** Whether the once-a-day friendship of `kind` with `placeId` was paid today (a story day; the real day without marks). */
export function paidToday(progress: TownProgress, kind: Exclude<FriendDayKind, 'gift'>, placeId: string, now: number): boolean {
  return friendDays ? friendDays.has(kind, placeId, now) : dayHas(progress, townDay(now), ROW[kind], placeId);
}

/**
 * Note the once-a-day friendship of `kind` with `placeId` paid today (nothing without marks: the rows say it). The
 * stores call it after they saved what paid it (./store, ./cityStore): the rules here only count.
 */
export function notePaidToday(kind: FriendDayKind, placeId: string, now: number): void {
  friendDays?.add(kind, placeId, now);
}

/** A conversation with `placeId` was already finished today (on any browser): the +5 of the day is paid. */
export function metToday(progress: TownProgress, placeId: string, now: number): boolean {
  return paidToday(progress, 'met', placeId, now);
}

/**
 * A quick chat with `placeId` just ended with `understood` of its lines right. `firstToday`: no conversation with them
 * was finished today before this one (metToday, read BEFORE the conversation is noted). +15 once per resident per day
 * for CHAT_BOND_LINES lines understood, +5 for the first of the day. `street`: they were met out in the town and the
 * chat happened there (docs/town.md §14): +10 more once per resident per day, for the same lines understood.
 */
export function applyChatFriendship(progress: TownProgress, placeId: string, understood: number, firstToday: boolean, now: number, device: string, street = false): FriendWrite {
  if (!townPlace(placeId) || !isDeviceId(device)) return { progress, points: 0 };
  const day = townDay(now);
  let next = progress;
  let points = 0;
  const paid: FriendDayKind[] = [];
  if (understood >= CHAT_BOND_LINES && !paidToday(progress, 'bond', placeId, now)) {
    const w = addFriendPoints(next, placeId, FRIEND_POINTS.chat, device);
    next = updateDaily(w.progress, day, device, (c) => ({ ...c, bond: [...(c.bond ?? []), placeId] }), false);
    paid.push('bond');
    points += w.points;
  }
  if (street && understood >= CHAT_BOND_LINES && !paidToday(progress, 'street', placeId, now)) {
    const w = addFriendPoints(next, placeId, FRIEND_POINTS.street, device);
    next = updateDaily(w.progress, day, device, (c) => ({ ...c, street: [...(c.street ?? []), placeId] }), false);
    paid.push('street');
    points += w.points;
  }
  if (firstToday) {
    const w = addFriendPoints(next, placeId, FRIEND_POINTS.hello, device);
    next = w.progress;
    paid.push('met');
    points += w.points;
  }
  return { progress: next, points, paid };
}

/** The first finished conversation of the day with `placeId` (an episode, a re-listen): +5. */
export function applyHello(progress: TownProgress, placeId: string, firstToday: boolean, device: string): FriendWrite {
  return firstToday ? { ...addFriendPoints(progress, placeId, FRIEND_POINTS.hello, device), paid: ['met'] } : { progress, points: 0 };
}

// ───────────────────────── facts ─────────────────────────

let factIndex: Map<string, { fact: StoryFact; placeId: string }> | null = null;

/** A fact and the resident whose arc lists it. */
export function storyFact(id: FactId): { fact: StoryFact; placeId: string } | undefined {
  if (!factIndex) {
    factIndex = new Map();
    for (const arc of RESIDENT_ARCS) for (const fact of arc.facts) if (!factIndex.has(fact.id)) factIndex.set(fact.id, { fact, placeId: arc.placeId });
  }
  return factIndex.get(id);
}

/** The facts an episode teaches when it is heard through (its `learn`). */
export function episodeFacts(episode: Pick<StoryEpisode, 'learn'>): FactId[] {
  return [...(episode.learn ?? [])];
}

/**
 * Facts the finished episodes teach, recorded (idempotent: a progress that has them all comes back as it is). Run on
 * every write (./store), so a finish on another machine, or one before this build, teaches them too.
 */
export function settleFacts(progress: TownProgress, now: number): TownProgress {
  const ids: FactId[] = [];
  for (const p of TOWN_PLACES) {
    for (const episode of storiesOfPlace(p.id)) {
      if ((episodeProgress(progress, episode.id)?.stage ?? 0) < 1) continue;
      for (const id of episode.learn ?? []) if (!knowsFact(progress, id)) ids.push(id);
    }
  }
  return ids.length > 0 ? addFacts(progress, ids, now) : progress;
}

// ───────────────────────── unlocking episodes ─────────────────────────

export interface EpisodeNeeds {
  /** Hearts the episode needs, when more than the learner has (null: enough). */
  hearts: number | null;
  /** Facts it needs that are not known yet. */
  facts: FactId[];
}

/** What an episode's `requires` still needs (both empty: met). */
export function episodeNeeds(progress: TownProgress, episode: Pick<StoryEpisode, 'placeId' | 'requires'>): EpisodeNeeds {
  const r = episode.requires;
  const need = r?.hearts ?? 0;
  return {
    hearts: need > 0 && friendHearts(progress, episode.placeId) < need ? need : null,
    facts: (r?.facts ?? []).filter((id) => !knowsFact(progress, id)),
  };
}

export function needsMet(n: EpisodeNeeds): boolean {
  return n.hearts === null && n.facts.length === 0;
}

// ───────────────────────── choices ─────────────────────────

export interface ChoiceWrite {
  progress: TownProgress;
  /** This pick is the first on that line: it counts (points, facts). */
  first: boolean;
  /** The option that stays chosen (the first one ever). */
  chosen: string;
  /** Points the pick brought (0 when it was not the first). */
  points: number;
  /** Facts newly known. */
  learned: FactId[];
}

/**
 * Option `optionId` picked on choice line `lineId` of `episode`. Only the first pick on a line counts: it is kept (with
 * its time), its facts are learned, and its points count (derived: ./friendship choicePoints). A later pick changes
 * nothing. null for an unknown line or option.
 */
export function recordChoice(progress: TownProgress, episode: StoryEpisode, lineId: string, optionId: string, now: number): ChoiceWrite | null {
  const line = episode.lines.find((l) => l.id === lineId);
  const opt = line?.choices?.find((c) => c.id === optionId);
  if (!line || !opt) return null;
  const prev = chosenOption(progress, line);
  if (prev) return { progress, first: false, chosen: prev.id, points: 0, learned: [] };
  const before = friendPoints(progress, episode.placeId);
  const picked = addChoice(progress, line.id, opt.id, now);
  if (picked === progress) return { progress, first: false, chosen: choiceOf(progress, line.id)?.o ?? opt.id, points: 0, learned: [] };
  const learned = (opt.learn ?? []).filter((id) => !knowsFact(picked, id));
  const next = addFacts(picked, learned, now);
  return { progress: next, first: true, chosen: opt.id, points: friendPoints(next, episode.placeId) - before, learned: learned.filter((id) => knowsFact(next, id)) };
}

// ───────────────────────── gifts ─────────────────────────

/** Gifts of a kind in hand: bought − given (never below 0). */
export function giftInHand(progress: TownProgress, giftId: string): number {
  return Math.max(0, giftCount(progress, 'bought', giftId) - giftCount(progress, 'given', giftId));
}

export interface GiftHeld {
  gift: TownGift;
  n: number;
}

/** Every gift in hand, in the shop's order. */
export function giftsInHand(progress: TownProgress): GiftHeld[] {
  return TOWN_GIFTS.filter((gift) => !gift.romance).map((gift) => ({ gift, n: giftInHand(progress, gift.id) })).filter((g) => g.n > 0);
}

/** What the resident of `placeId` thinks of a gift (anything their arc does not list: 'neutral'). */
export function tasteOf(placeId: string, giftId: string, arc: Pick<ResidentArc, 'taste'> | undefined = residentArc(placeId) ?? (Object.hasOwn(CITY_TASTES, placeId) ? { taste: CITY_TASTES[placeId] } : undefined)): GiftTaste {
  if (!arc) return 'neutral';
  if (arc.taste.loves.includes(giftId)) return 'loves';
  if (arc.taste.likes.includes(giftId)) return 'likes';
  if (arc.taste.dislikes.includes(giftId)) return 'dislikes';
  return 'neutral';
}

/**
 * The game day a gift is counted on (the game's clock: gameNow, so a sleep moves it on). Owner 2026-12-13: one gift per
 * GAME day, not per real calendar day. Stored in the real day's bucket as `placeId-g<gameDay>`, so the daily tables keep
 * their YYYY-MM-DD keys.
 */
export function giftGameDay(now: number): number {
  return Math.floor(gameNow(now) / GAME_DAY_MS);
}

/** A gift was already given to `placeId` on this story day (on any browser): one a day. */
export function giftedToday(progress: TownProgress, placeId: string, now: number): boolean {
  if (friendDays) return friendDays.has('gift', placeId, now);
  const tag = `${placeId}-g${giftGameDay(now)}`;
  // a game day lasts less than a real day: the gift sits in today's or yesterday's real day
  return dayHas(progress, townDay(now), 'gifted', tag) || dayHas(progress, townDay(now - 24 * 60 * 60 * 1000), 'gifted', tag);
}

export type GiftRefusal = 'unknown' | 'none' | 'today' | 'device';

export type GiveResult =
  | {
      ok: true;
      progress: TownProgress;
      taste: GiftTaste;
      /** The points it really moved. */
      points: number;
      /** The resident's voiced reaction (null while the content has none). */
      reaction: StoryLine | null;
    }
  | { ok: false; reason: GiftRefusal };

/** Give `giftId` to the resident of `placeId`: one less in hand, their reaction, the points (`pays`: what a mood makes of them, ./moodEffects); once per resident a day. */
export function giveGift(progress: TownProgress, placeId: string, giftId: string, now: number, device: string, pays: (taste: GiftTaste, points: number) => number = (_, n) => n): GiveResult {
  if (!befriendable(placeId) || !townGift(giftId) || townGift(giftId)?.romance) return { ok: false, reason: 'unknown' };
  if (!isDeviceId(device)) return { ok: false, reason: 'device' };
  if (giftInHand(progress, giftId) <= 0) return { ok: false, reason: 'none' };
  if (giftedToday(progress, placeId, now)) return { ok: false, reason: 'today' };
  const arc = residentArc(placeId);
  const taste = tasteOf(placeId, giftId);
  const day = townDay(now);
  const tag = `${placeId}-g${giftGameDay(now)}`;
  const given = updateDaily(addGiftCount(progress, 'given', giftId, device), day, device, (c) => ({ ...c, gifted: [...(c.gifted ?? []), tag] }), false);
  const w = addFriendPoints(given, placeId, pays(taste, GIFT_POINTS[taste]), device);
  const line = arc?.reactions[taste];
  return { ok: true, progress: w.progress, taste, points: w.points, reaction: line && line.text.trim() ? line : null };
}

export type GiftBuyResult = { ok: true; progress: TownProgress } | { ok: false; reason: 'unknown' | 'poor' | 'device'; missing: number };

/** Buy one `giftId` with xu (./economy spentTotal counts it). */
export function buyGift(progress: TownProgress, giftId: string, device: string): GiftBuyResult {
  const gift = townGift(giftId);
  if (!gift) return { ok: false, reason: 'unknown', missing: 0 };
  if (!isDeviceId(device)) return { ok: false, reason: 'device', missing: 0 };
  const missing = gift.cost - rawBalance(progress);
  if (missing > 0) return { ok: false, reason: 'poor', missing };
  return { ok: true, progress: addGiftCount(progress, 'bought', giftId, device) };
}

// ───────────────────────── greetings ─────────────────────────

export type Greeting = ResidentArc['greetings'][number];

/** A memory greeting (one with `if`) is said only this long after its fact was learned… */
export const MEMORY_GREETING_DAYS = 7;
/** …and at most this many times on this browser: then the resident moves on ("I fixed the soup!" is news once). */
export const MEMORY_GREETING_PLAYS = 2;

export interface GreetingContext {
  now: number;
  /** When a fact was learned (epoch ms), 0 = not known. */
  learnedAt: (fact: FactId) => number;
  /** How often this browser has said a greeting already. */
  plays: (greetingId: string) => number;
}

/**
 * The greeting a resident says when the learner walks up. A memory callback (`if` a fact) while it is news (its fact
 * learned within MEMORY_GREETING_DAYS, said fewer than MEMORY_GREETING_PLAYS times) comes first; otherwise the plain
 * ones of the highest tier the hearts allow (tier ≤ hearts). Never `lastId` again while another fits; `seed` turns
 * among equals. null when none fits (or the content has none yet).
 */
export function pickGreeting(placeId: string, hearts: number, ctx: GreetingContext, lastId: string | null, seed = 0, arc: ResidentArc | undefined = residentArc(placeId)): Greeting | null {
  if (!arc) return null;
  const news = (g: Greeting): boolean => {
    if (!g.if) return false;
    const at = ctx.learnedAt(g.if);
    return at > 0 && ctx.now - at <= MEMORY_GREETING_DAYS * 24 * 3600_000 && ctx.plays(g.id) < MEMORY_GREETING_PLAYS;
  };
  const fits = (g: Greeting) => g.text.trim().length > 0 && g.tier <= hearts && (!g.if || news(g));
  let list = arc.greetings.filter(fits);
  if (list.length > 1 && lastId) list = list.filter((g) => g.id !== lastId);
  if (list.length === 0) return null;
  const callbacks = list.filter((g) => g.if);
  let pool = callbacks.length > 0 ? callbacks : list;
  const top = Math.max(...pool.map((g) => g.tier));
  pool = pool.filter((g) => g.tier === top);
  const s = Number.isFinite(seed) ? Math.floor(Math.abs(seed)) : 0;
  return pool[s % pool.length];
}
