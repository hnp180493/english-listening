// Max's drama on Zoe's route (owner, 2026-12-17; docs/drafts/max-drama-draft.md, docs/town.md §43): the rules, pure.
// What is stored is only what the book already holds: the scenes are scenes of the route (their picks are `choices`, that
// they were heard a 'scene' event, as for every date), and what happens after a scene is a 'scene' event with its own
// `o` code (`max-…`) and the person it is about in `other`. Everything else is counted from the book here, never stored:
// the thaw, who is closed to whom, the deadlines.
//
// TIME. Every wait in this drama is counted on the GAME's clock (./gameClock gameNow, a day is GAME_DAY_MS): it stands
// still while the app is shut or the player is away from the town, and runs at half speed in talks, so closing the app
// never costs the learner a deadline. A book is shared between machines but each machine's game clock is its own, so a
// wait runs from the moment THIS machine first saw the event (`MaxClock.since`, stamped in ./maxClock); never earlier
// than the learner could have known. "Ten o'clock" is 22:00 on that clock (./clockMath clockMinutes).

import { suitorsFor } from '../../data/romance';
import { CONFRONT_PARTS } from '../../data/romance/confront';
import { MAX_BRUISE, MAX_COLD, MAX_DEADLINE, MAX_DOOR, MAX_LOBBY, MAX_MSG3, MAX_S1, MAX_S5, MAX_S5B, MAX_S6, MAX_S7, MAX_S8, MAX_S8V2, type MaxSaying } from '../../data/romance/maxDrama';
import { cityPerson } from './cityPeople';
import { clockMinutes, GAME_DAY_MS, GAME_HOUR_MS, GAME_MINUTE_MS } from './clockMath';
import { relationsOf, type LifeEvent, type TownLife, type Union } from './life';
import { townPlace } from '../../data/town';
import { tl } from '../../i18n';
import type { ChatLine, ChatOption, RomanceScene } from './romanceTypes';

export const ZOE = 'cinema';
export const MAX = 'phone';

/** Ids of the scenes. */
export const SCENE = {
  s1: 'cinema-max-1',
  s5: 'cinema-max-5',
  s5b: 'cinema-max-5b',
  s6: 'cinema-max-6',
  s7: 'cinema-max-7',
  s8: 'cinema-max-8',
  s8v2: 'cinema-max-8v2',
  door: 'cinema-max-door',
  lobby: 'cinema-max-lobby',
  msg3: 'cinema-max-msg3',
  again2: 'cinema-again-2',
} as const;
export type MaxSceneKey = keyof typeof SCENE;

/** Codes of the 'scene' events this drama writes (besides the scenes' own ids). */
export const CODE = {
  told: 'max-exposed-told', // Zoe knows; three game days to end it with the other (a flag too)
  a2: 'max-a2', // the learner promised to tell her face to face at ten tonight
  a2n: 'max-a2n', // … tomorrow night (too little of tonight was left to promise it)
  a2Met: 'max-a2-met',
  a2Missed: 'max-a2-missed',
  d3Kept: 'max-d3-kept',
  d3Broke: 'max-d3-broke',
  left: 'zoe-left-exposed', // she left (a flag too)
} as const;

/** What the rules need of the game clock: its time now, how long since an event was first seen on this machine, whether the learner stands at the cinema door. */
export interface MaxClock {
  /** The game's time now (ms on the game clock). */
  game: number;
  /** Game ms since this machine first saw the event (never negative). */
  since(e: LifeEvent): number;
  /** The game's time the event was first seen at. */
  seenAt(e: LifeEvent): number;
  /** The learner stands at the cinema's door (hook: the stage's distance). */
  atDoor?: boolean;
}

/** Real time as the game clock (tests, steps worked out without the live clock): a wait runs from the event's own time. */
export function realClock(now: number, atDoor = false): MaxClock {
  return { game: now, since: (e) => Math.max(0, now - e.at), seenAt: (e) => e.at, atDoor };
}

// ───────────────────────── reading the book ─────────────────────────

const pick = (life: TownLife, key: string): string | undefined => life.choices[key]?.o;
const zoeEvents = (life: TownLife, kind?: LifeEvent['kind']): LifeEvent[] =>
  Object.values(life.events)
    .filter((e) => e.who === ZOE && (!kind || e.kind === kind))
    .sort((a, b) => a.at - b.at);
/** The first time a scene (or code) was written for Zoe's route; null when never. */
export function heardEvent(life: TownLife, o: string): LifeEvent | null {
  return zoeEvents(life, 'scene').find((e) => e.o === o) ?? null;
}
const lastEvent = (life: TownLife, o: string): LifeEvent | null => [...zoeEvents(life, 'scene')].reverse().find((e) => e.o === o) ?? null;
const heard = (life: TownLife, o: string): boolean => !!heardEvent(life, o);

export type S1Way = 'a' | 'b1' | 'b2' | 'c';
const S1_POINTS: Readonly<Record<S1Way, number>> = { a: 3, b1: 2, b2: 1, c: 0 };
const DATE2_POINTS: Readonly<Record<string, number>> = { 'cinema-date-2-a': 2, 'cinema-date-2-b': 1, 'cinema-date-2-c': -1 };

/** How the street scene (S1) went, null when it has not been played. */
export function s1Way(life: TownLife): S1Way | null {
  const top = pick(life, SCENE.s1);
  if (top === 'cinema-max-1-a') return 'a';
  if (top === 'cinema-max-1-c') return 'c';
  if (top === 'cinema-max-1-b') {
    const sub = pick(life, `${SCENE.s1}:b`);
    return sub === 'cinema-max-1-b1' ? 'b1' : sub === 'cinema-max-1-b2' ? 'b2' : null;
  }
  return null;
}

export type S8Way = 'a1' | 'a2' | 'b' | 'ct' | 'cb' | 'v2a' | 'v2c';
export interface S8Facts {
  /** The 'scene' event of the scene. */
  event: LifeEvent;
  v2: boolean;
  way: S8Way;
  /** The other one dated (place or Westbay id). */
  other: string | null;
  /** He hit the learner. */
  hit: boolean;
  /** Zoe left on the spot. */
  left: boolean;
}

/** The public scene (S8 or S8-V2) as it went, null when it has not been played. */
export function s8Facts(life: TownLife): S8Facts | null {
  const event = heardEvent(life, SCENE.s8) ?? heardEvent(life, SCENE.s8v2);
  if (!event) return null;
  const v2 = event.o === SCENE.s8v2;
  let way: S8Way | null = null;
  if (v2) way = pick(life, SCENE.s8v2) === 'cinema-max-8v2-a' ? 'v2a' : pick(life, SCENE.s8v2) === 'cinema-max-8v2-c' ? 'v2c' : null;
  else {
    const top = pick(life, SCENE.s8);
    if (top === 'cinema-max-8-b') way = 'b';
    else if (top === 'cinema-max-8-a') {
      const sub = pick(life, `${SCENE.s8}:a`);
      way = sub === 'cinema-max-8-a1' ? 'a1' : sub === 'cinema-max-8-a2' || sub === 'cinema-max-8-a2n' ? 'a2' : null;
    } else if (top === 'cinema-max-8-c') {
      const sub = pick(life, `${SCENE.s8}:c`);
      way = sub === 'cinema-max-8-ct' ? 'ct' : sub === 'cinema-max-8-cb' ? 'cb' : null;
    }
  }
  if (!way) return null;
  return { event, v2, way, other: event.other ?? null, hit: way === 'b' || way === 'ct' || way === 'cb' || way === 'v2c', left: way === 'b' || way === 'cb' || way === 'v2c' };
}

export type Thaw = 'warm' | 'mid' | 'cold';

/** How far Max has thawed (draft §3): S1's way (3 / 2 / 1 / 0) plus the bridge (+2 / +1 / −1); no street scene yet: mid; after S8 never warm. */
export function maxThaw(life: TownLife): Thaw {
  const way = s1Way(life);
  if (!way) return 'mid';
  const total = S1_POINTS[way] + (DATE2_POINTS[pick(life, 'cinema-date-2') ?? ''] ?? 0);
  const level: Thaw = total >= 4 ? 'warm' : total >= 2 ? 'mid' : 'cold';
  return s8Facts(life) && level === 'warm' ? 'mid' : level;
}

/** Date 3 plays its cold version when Max is still cold. */
export const date3IsCold = (life: TownLife): boolean => maxThaw(life) === 'cold';

const reasonOfLastBreakUp = (life: TownLife): string | undefined =>
  zoeEvents(life, 'broke-up')
    .filter((e) => e.o === 'you')
    .pop()?.why;

/** The flags the rules add to Zoe's scenes' memory (data/romance/maxDrama MAX_FLAGS): what the lines may name beside the choices' own ids. */
export function maxFlags(life: TownLife): Set<string> {
  const out = new Set<string>();
  const level = maxThaw(life);
  out.add(`max-${level}`);
  const s8 = s8Facts(life);
  if (s8?.hit) out.add('max-hit');
  else out.add(`max-sv-${level}`);
  if (pick(life, 'cinema-date-2')) out.add('max-after-2');
  if (s1Way(life)) out.add('max-s1');
  if (heard(life, 'cinema-date-9')) out.add('max-past-9');
  if (reasonOfLastBreakUp(life) === 'c') out.add('max-bu-c');
  return out;
}

// ───────────────────────── who is with whom ─────────────────────────

/** Zoe's courtship going on (dating) now, or null. */
export function zoeDating(life: TownLife, now: number): Union | null {
  return relationsOf(life, now).active.find((u) => u.who === ZOE && u.stage === 'dating') ?? null;
}

/** The people the learner dates now besides Zoe (oldest first), when every courtship going on is only dating. */
function othersDating(life: TownLife, now: number): Union[] {
  const rel = relationsOf(life, now);
  if (rel.active.some((u) => u.stage !== 'dating')) return [];
  return rel.active.filter((u) => u.who !== ZOE);
}

const startEvent = (life: TownLife, u: Union): LifeEvent | null => Object.values(life.events).find((e) => e.kind === 'dating' && e.who === u.who && e.at === u.start) ?? null;

/** The one in the public scene as {other}: the oldest of those dated besides Zoe. */
export function otherOf(life: TownLife, now: number): string | null {
  return othersDating(life, now)[0]?.who ?? null;
}

// ───────────────────────── S1 and S8: when they come ─────────────────────────

/** Game days between the second courtship beginning and Max coming for the learner (owner, 2026-12-17). */
export const S8_AFTER_DAYS = 1;
/** The group scene waits this many game days after S8 (it never runs on top of it). */
export const GROUP_AFTER_S8_DAYS = 1;
/** Three game days to end the other one after Zoe is told. */
export const D3_DAYS = 3;
/** Ten o'clock at night (22:00), the window around it the learner counts as "there", and the least time left that "tonight" can still be. */
export const TEN_MIN = 22 * 60;
export const DOOR_WINDOW_MS = GAME_HOUR_MS;
export const TONIGHT_MIN_LEAD_MS = 2 * GAME_HOUR_MS;
/** Shop closed to the learner after S1: C waits this long, after S8 14 days (7 when nobody was hit). */
export const S5_C_DAYS = 7;
export const SHOP_CLOSED_AFTER_S8 = { hit: 14, soft: 7 } as const;
/** The bruise lasts this many game days (3 to 4). */
export const BRUISE_DAYS = 3.5;
/** The way back opens this many game days after Zoe left. */
export const AGAIN_AFTER_DAYS = 7;

const courtDone = (life: TownLife, step: 'date1' | 'date2' | 'date3'): boolean => !!life.court[ZOE]?.[step];

/** S1 is due: Zoe dating, past the first date, not past the third, the street scene never played and no public scene before it. */
export function s1Due(life: TownLife, now: number): boolean {
  return !!zoeDating(life, now) && courtDone(life, 'date1') && !courtDone(life, 'date3') && !s1Way(life) && !heard(life, SCENE.s1) && !s8Facts(life);
}

/**
 * S8 (or S8-V2 for one the group has already had it out with) is due: Zoe dating with somebody else, every courtship going
 * on only dating (nobody engaged: no S8 then), the newer one begun S8_AFTER_DAYS game days ago, and never played.
 */
export function s8Due(life: TownLife, now: number, clock: MaxClock): { v2: boolean; other: string } | null {
  const zoe = zoeDating(life, now);
  if (!zoe || s8Facts(life) || heard(life, SCENE.s8) || heard(life, SCENE.s8v2)) return null;
  const others = othersDating(life, now);
  if (!others.length) return null;
  const rel = relationsOf(life, now);
  const newest = rel.active.reduce((a, u) => (u.start > a.start ? u : a));
  const ev = startEvent(life, newest);
  if (ev && clock.since(ev) < S8_AFTER_DAYS * GAME_DAY_MS) return null;
  if (!ev && now - newest.start < S8_AFTER_DAYS * GAME_DAY_MS) return null;
  const v2 = zoe.log.some((e) => e.kind === 'confronted');
  return { v2, other: others[0].who };
}

/**
 * The group scene holds back: while S8 is still to come for Zoe's court (S8 first), and for GROUP_AFTER_S8_DAYS after it
 * (the group scene never runs on top of S8). It is not S8's to write `confronted`.
 */
export function maxHoldsGroup(life: TownLife, now: number): boolean {
  const zoe = zoeDating(life, now);
  if (!zoe) return false;
  const s8 = s8Facts(life);
  if (s8) return now - s8.event.at < GROUP_AFTER_S8_DAYS * GAME_DAY_MS;
  if (heard(life, SCENE.s8) || heard(life, SCENE.s8v2)) return true;
  // S8 has not come: it comes first, unless the group has already had it out with them (then S8-V2 is the one)
  return !zoe.log.some((e) => e.kind === 'confronted');
}

// ───────────────────────── the deadlines ─────────────────────────

/** The game's time of the next ten o'clock after `from`, never closer than `lead`. */
export function nextTen(from: number, lead = TONIGHT_MIN_LEAD_MS): number {
  let wait = ((TEN_MIN - clockMinutes(from) + 1440) % 1440) * GAME_MINUTE_MS;
  if (wait < lead) wait += GAME_DAY_MS;
  return from + wait;
}

/** Is the next ten o'clock already tomorrow night? After 20:00 on the game's clock there is too little of tonight left to promise it. */
export const tenIsTomorrow = (from: number): boolean => clockMinutes(from) > TEN_MIN - 120 + 0.001;

const after = (life: TownLife, o: string, since: LifeEvent): boolean => zoeEvents(life, 'scene').some((e) => e.o === o && e.at >= since.at);

/** The promise to tell her at ten (A2) still waiting: the event that set it and the game time it falls due. */
export function a2Pending(life: TownLife, clock: MaxClock): { arm: LifeEvent; due: number; other: string | null } | null {
  const tonight = lastEvent(life, CODE.a2);
  const tomorrow = lastEvent(life, CODE.a2n);
  const set = tonight && tomorrow ? (tomorrow.at > tonight.at ? tomorrow : tonight) : (tonight ?? tomorrow);
  if (!set || after(life, CODE.a2Met, set) || after(life, CODE.a2Missed, set)) return null;
  // the next ten o'clock after it was promised; a promise for tomorrow night waits for the one after that when the coming one is tonight's
  const seen = clock.seenAt(set);
  const next = nextTen(seen, 0);
  const due = set.o === CODE.a2n && clockMinutes(seen) <= TEN_MIN ? next + GAME_DAY_MS : next;
  return { arm: set, due, other: set.other ?? null };
}

/** Zoe has been told and the three days run (D3_DAYS), not settled yet. */
export function d3Pending(life: TownLife): LifeEvent | null {
  const told = lastEvent(life, CODE.told);
  if (!told) return null;
  // any break-up with Zoe after it settles it (state-consistency sim 2026-12-18: a deadline left open after a break-up came back
  // as "three days" in her chat, and as the reason of a reunion, when the learner got her back)
  if (zoeEvents(life, 'broke-up').some((e) => e.at > told.at)) return null;
  return after(life, CODE.d3Kept, told) || after(life, CODE.d3Broke, told) ? null : told;
}

/**
 * Game days from today to the day a wait of `days` from `e` ends, as the HUD counts them (0: it ends later today): the
 * same count as the distance after a group scene (./drama coldShoulderDaysToGo).
 */
export function maxDaysToGo(e: LifeEvent, days: number, clock: MaxClock): number {
  return Math.max(0, Math.floor((clock.seenAt(e) + days * GAME_DAY_MS) / GAME_DAY_MS) - Math.floor(clock.game / GAME_DAY_MS));
}

/**
 * The text that tells why Zoe has no date for the learner now (three days to end it, counting down: owner 2026-12-19,
 * a wait that always said the same number left the learner to work it out), or null.
 */
export function maxZoeHold(life: TownLife, clock: MaxClock): string | null {
  const told = d3Pending(life);
  if (!told) return null;
  const n = maxDaysToGo(told, D3_DAYS, clock);
  return n === 0 ? tl`Zoe cần thời gian: hôm nay là hạn chót để bạn chấm dứt với người kia` : tl`Zoe cần thời gian: bạn còn ${n} ngày để chấm dứt với người kia`;
}

/** A scene or a quiet settling to do now, from the game's time and where the learner stands. */
export interface MaxTick {
  scene?: Exclude<MaxSceneKey, 's5' | 's5b' | 's6' | 's7' | 'again2'>;
  /** Written without a scene: `o` codes of 'scene' events (with `other`). */
  silent?: { o: string; other?: string }[];
}

/** What is due in the street now (the hook asks every second in free play), in the order the book needs it settled. */
export function maxTick(life: TownLife, now: number, clock: MaxClock): MaxTick | null {
  const zoe = zoeDating(life, now);
  if (!zoe) return null;
  const rel = relationsOf(life, now);
  const stillWith = (id: string | null | undefined) => !!id && rel.active.some((u) => u.who === id);
  // Zoe was told: three game days to end it
  const told = d3Pending(life);
  if (told) {
    if (!stillWith(told.other)) return { silent: [{ o: CODE.d3Kept, other: told.other }] };
    if (clock.since(told) >= D3_DAYS * GAME_DAY_MS) return { scene: 'msg3' };
    return null;
  }
  // the promise to tell her at ten
  const a2 = a2Pending(life, clock);
  if (a2) {
    if (!stillWith(a2.other)) return { silent: [{ o: CODE.a2Met, other: a2.other ?? undefined }] };
    const g = clock.game;
    if (g >= a2.due - DOOR_WINDOW_MS && g <= a2.due + DOOR_WINDOW_MS) return clock.atDoor ? { scene: 'door' } : null;
    if (g > a2.due + DOOR_WINDOW_MS) return { scene: 'lobby' };
    return null;
  }
  const s8 = s8Due(life, now, clock);
  if (s8) return { scene: s8.v2 ? 's8v2' : 's8' };
  if (s1Due(life, now)) return { scene: 's1' };
  return null;
}

// ───────────────────────── the shop ─────────────────────────

/** What happens when the learner goes to Max (a talk, a gift): the shop is open, shut (his line for the way S1 went), or a scene is played first. */
export type ShopNow = { kind: 'open' } | { kind: 'closed'; set: 'a' | 'b' | 'c' } | { kind: 'play'; scene: 's5' | 's5b' | 's6' | 's7' };

const coldSet = (life: TownLife): 'a' | 'b' | 'c' => {
  const w = s1Way(life);
  return w === 'a' ? 'a' : w === 'c' ? 'c' : 'b';
};

/** Is S5's wait over (draft §11): A after date 2, B after date 3, C after date 3 and S5_C_DAYS game days from S1. */
function servingReady(life: TownLife, clock: MaxClock): boolean {
  const w = s1Way(life);
  const s1 = heardEvent(life, SCENE.s1);
  if (!w || !s1) return false;
  if (w === 'a') return courtDone(life, 'date2');
  if (!courtDone(life, 'date3')) return false;
  return w === 'c' ? clock.since(s1) >= S5_C_DAYS * GAME_DAY_MS : true;
}

export function maxShopNow(life: TownLife, now: number, clock: MaxClock): ShopNow {
  const s8 = s8Facts(life);
  const s1 = heardEvent(life, SCENE.s1);
  const dating = !!zoeDating(life, now);
  const s5 = heard(life, SCENE.s5);
  // after the public scene: shut, then served again once
  if (s8) {
    const days = s8.hit ? SHOP_CLOSED_AFTER_S8.hit : SHOP_CLOSED_AFTER_S8.soft;
    if (clock.since(s8.event) < days * GAME_DAY_MS) return { kind: 'closed', set: coldSet(life) };
    if (!s5) return { kind: 'play', scene: 's5' };
    if (s8.hit && !heard(life, SCENE.s5b)) return { kind: 'play', scene: 's5b' };
  }
  // after a break-up with Zoe by the learner between S1 and the ninth date: Max knows (S7)
  const bu = zoeEvents(life, 'broke-up')
    .filter((e) => e.o === 'you')
    .pop();
  if (s1 && bu && bu.at > s1.at && !heard(life, 'cinema-date-9') && !(lastEvent(life, SCENE.s7)?.at && lastEvent(life, SCENE.s7)!.at > bu.at)) return { kind: 'play', scene: 's7' };
  // after S1: shut until the first serving
  if (s1 && !s5) {
    if (!dating) return { kind: 'open' };
    return servingReady(life, clock) ? { kind: 'play', scene: 's5' } : { kind: 'closed', set: coldSet(life) };
  }
  // past the third date with no street scene before it: one catch-up at the counter
  if (!s1 && !s8 && dating && courtDone(life, 'date3') && !heard(life, 'cinema-date-9') && !heard(life, SCENE.s6)) return { kind: 'play', scene: 's6' };
  return { kind: 'open' };
}

/**
 * Game milliseconds left of a shut shop whose end is a known time: the days after S8 (14 hit, 7 soft). null when the wait
 * ends with something the learner does (the dates after S1) or the shop is not shut after S8.
 */
export function maxClosedDaysLeft(life: TownLife, clock: MaxClock): number | null {
  const s8 = s8Facts(life);
  if (!s8) return null;
  const days = s8.hit ? SHOP_CLOSED_AFTER_S8.hit : SHOP_CLOSED_AFTER_S8.soft;
  return Math.max(0, days * GAME_DAY_MS - clock.since(s8.event));
}

/** The shop is shut to the learner now (the talk and the gifts stop there). */
export const maxClosedNow = (life: TownLife, now: number, clock: MaxClock): boolean => maxShopNow(life, now, clock).kind === 'closed';

// ───────────────────────── the way back ─────────────────────────

/** Why Zoe cannot be courted again yet after she left over the public scene (null: she can, or she never left that way). */
export function maxAgainWait(life: TownLife, now: number, clock: MaxClock): string | null {
  const left = exposureLeft(life);
  if (!left || heard(life, SCENE.again2)) return null;
  const rel = relationsOf(life, now);
  if (rel.active.some((u) => u.who !== ZOE)) return 'Zoe sẽ không nhìn ra bạn nếu bạn còn hẹn người khác';
  const days = AGAIN_AFTER_DAYS * GAME_DAY_MS - clock.since(left);
  if (days <= 0) return null;
  const n = maxDaysToGo(left, AGAIN_AFTER_DAYS, clock);
  return n === 0 ? tl`Zoe cần nốt hôm nay nữa` : tl`Zoe cần thêm ${n} ngày nữa`;
}

/**
 * The 'she left' code of the LAST break-up with Zoe, when that break-up was the public scene's (its code is written right
 * beside the break-up). A later break-up of the learner's own, after she came back, is not this one (state-consistency sim
 * 2026-12-18: her chat blamed Max's exposure for it, and the wait for the way back counted from the old one).
 */
export function exposureLeft(life: TownLife): LifeEvent | null {
  const left = lastEvent(life, CODE.left);
  const last = zoeEvents(life, 'broke-up').pop();
  return left && last && Math.abs(last.at - left.at) <= 10 ? left : null;
}

/** She left over the public scene (the way back is Max's drama's, not the week of any break-up). */
export const leftOverExposure = (life: TownLife): boolean => !!exposureLeft(life);

/** Who {other} was in the public scene, for the way back and the learner's own lines. */
export function exposedOther(life: TownLife): string | null {
  return s8Facts(life)?.other ?? exposureLeft(life)?.other ?? null;
}

// ───────────────────────── what is said to a bruised face, in the cold days ─────────────────────────

/** The learner's face is bruised (S8 B, C) for BRUISE_DAYS game days. */
export function bruised(life: TownLife, clock: MaxClock): boolean {
  return bruiseStrength(life, clock) > 0;
}

/** How strong the bruise is: 1 on the first day, fading to 0 at BRUISE_DAYS game days (the portrait's mark fades with it). */
export function bruiseStrength(life: TownLife, clock: MaxClock): number {
  const s8 = s8Facts(life);
  if (!s8?.hit) return 0;
  return Math.max(0, 1 - clock.since(s8.event) / (BRUISE_DAYS * GAME_DAY_MS));
}

/** A line said when the learner stops by somebody (a greeting): shaped as the break-up's, so the same greeting carries it. */
export interface MaxGreeting {
  placeId: string;
  id: string;
  text: string;
  vi: string;
}

/** The name-free text of a line: "…, {name}." keeps the line as the clip says it (core/town/romanceAudio romanceAudioText). */
const clean = (en: string): string => en.replace(/,\s*\{name\}\s*([.!?…]+)/g, '$1');

/** `plays`: how often this browser said a line. The one said the fewest times is next, so each meeting gives another. */
function fewest(list: readonly MaxSaying[], plays: (id: string) => number): MaxSaying | null {
  let best: MaxSaying | null = null;
  for (const s of list) if (!best || plays(s.id) < plays(best.id)) best = s;
  return best;
}

const asGreeting = (s: MaxSaying | null, text = s?.en ?? ''): MaxGreeting | null => (s ? { placeId: s.by, id: s.id, text: clean(text), vi: s.vi.replace(/,\s*\{name\}/g, '') } : null);

/** The name of a place's resident or a Westbay person. */
export const nameOfPerson = (id: string): string => townPlace(id)?.resident ?? cityPerson(id)?.name ?? id;

/** `{other}` filled in (the clip is one per name: ./maxDrama maxOthers). */
export const fillOther = (text: string, other: string | null | undefined): string => (other ? text.replace(/\{other\}/g, nameOfPerson(other)) : text);

/**
 * What the four who feel the cold days say when the learner stops by (Max's own refusals are the talk's: ./maxShopNow), what the
 * town says to a bruised face, and Zoe's one sentence in the three days. Null when nothing is due for `p`.
 */
export function maxGreeting(p: string, life: TownLife, now: number, clock: MaxClock, plays: (id: string) => number): MaxGreeting | null {
  const dating = !!zoeDating(life, now);
  // the three days: Zoe says it
  if (p === ZOE && dating && d3Pending(life)) {
    const told = d3Pending(life)!;
    const s = fewest(MAX_DEADLINE, plays);
    return s ? asGreeting(s, fillOther(s.en, told.other)) : null;
  }
  // a bruised face (S8 B, C): each of them says one thing
  if (bruised(life, clock)) {
    const lines = MAX_BRUISE.filter((s) => s.by === p && (s.by !== ZOE || dating));
    const s = fewest(lines, plays);
    if (s) return asGreeting(s);
  }
  // the cold days: after S1 until the first serving, Max's own place excepted (the talk answers there)
  const shop = maxShopNow(life, now, clock);
  if (shop.kind === 'closed' && (dating || s8Facts(life))) {
    const set = MAX_COLD[shop.set].filter((s) => s.by === p && (s.by !== ZOE || dating));
    const s = fewest(set, plays);
    if (s) return asGreeting(s);
  }
  return null;
}

/** The line Max says over his head when the learner walks up to his shut shop (his own cold line of the set; one at a time by `seed`). */
export function maxClosedLine(set: 'a' | 'b' | 'c', seed: number): MaxGreeting | null {
  const mine = MAX_COLD[set].filter((s) => s.by === MAX);
  return asGreeting(mine.length ? mine[Math.abs(Math.floor(seed)) % mine.length] : null);
}

/** Every line the cold days, the bruise and Zoe's deadline can say (the clip list): `{other}` once per name, a called name left out. */
export function maxGreetingLines(): MaxGreeting[] {
  const out: MaxGreeting[] = [];
  const seen = new Set<string>();
  const add = (g: MaxGreeting | null) => {
    if (g && !seen.has(g.id)) {
      seen.add(g.id);
      out.push(g);
    }
  };
  for (const set of Object.values(MAX_COLD)) for (const s of set) add(asGreeting(s));
  for (const s of MAX_BRUISE) add(asGreeting(s));
  for (const s of MAX_DEADLINE) {
    if (!s.en.includes('{other}')) add(asGreeting(s));
    else for (const other of maxOthers()) add({ ...asGreeting(s, fillOther(s.en, other))!, id: `${s.id}-${other}` });
  }
  return out;
}

// ───────────────────────── what Max and Zoe know, for their texts ─────────────────────────

/**
 * What Zoe and Max know and feel after this drama, in a few English sentences for their chat prompt (core/chat/prompt
 * `drama`; docs/chat.md): never softer than the scenes, never a promise of what comes next. Undefined when there is nothing to
 * say (no street scene, no public scene yet).
 */
export function maxChatNote(who: string, life: TownLife, now: number, clock: MaxClock): string | undefined {
  if (who !== ZOE && who !== MAX) return undefined;
  const s8 = s8Facts(life);
  const way = s1Way(life);
  const other = s8?.other ? nameOfPerson(s8.other) : null;
  const parts: string[] = [];
  if (who === MAX) {
    if (way === 'c') parts.push('You warned the learner off Zoe in the street and they dared you to do something about it; you have not forgiven that.');
    else if (way) parts.push('You warned the learner in the street to be straight with Zoe.');
    const shop = maxShopNow(life, now, clock);
    if (shop.kind === 'closed') parts.push('You keep your shop shut to them: you do not want to talk to them, so you answer short, guarded and cold, and never warm.');
    if (s8) {
      parts.push(
        s8.hit
          ? `You hit the learner in the street in front of everyone because they were seeing ${other ?? 'somebody else'} behind Zoe's back. You are ashamed of that, but you will not say so easily and you do not take it back.`
          : `You called the learner out in front of the whole street for seeing ${other ?? 'somebody else'} behind Zoe's back.`,
      );
    }
  } else {
    if (way) parts.push('Max, her friend, warned the learner in the street; she knows.');
    if (s8) {
      parts.push(`Max exposed in the street that the learner was seeing ${other ?? 'somebody else'} too.`);
      if (lastEvent(life, CODE.left)) parts.push('You walked away from the learner over it, and you do not trust them now.');
      else if (d3Pending(life)) parts.push('You gave the learner three days to end it with the other one, and you are waiting to see what they do.');
    }
  }
  return parts.length ? parts.join(' ') : undefined;
}

// ───────────────────────── {other}: who they can be ─────────────────────────

/**
 * Everyone the learner can be dating besides Zoe (a male learner courts the women; the scenes are Zoe's, who is courted by men):
 * the clips of the lines with a name in them are one per name.
 */
export function maxOthers(): string[] {
  return suitorsFor('male')
    .map((s) => s.placeId)
    .filter((id) => id !== ZOE);
}

/** Does this line need a name filled in? */
export const needsOther = (l: ChatLine): boolean => !!l.en?.includes('{other}') || l.vi.includes('{other}');

/** Does any line of this scene need it? (The step carries `other`.) */
export function sceneNeedsOther(scene: RomanceScene): boolean {
  const lines = [...scene.lines, ...(scene.choice ? scene.choice.options.flatMap((o) => optionLines(o)) : [])];
  return lines.some(needsOther);
}
function optionLines(o: ChatOption): ChatLine[] {
  return [{ who: 'you', en: o.en, vi: o.vi }, ...o.reply, ...(o.then ? o.then.options.flatMap(optionLines) : [])];
}

// ───────────────────────── the street scene as it is played ─────────────────────────

/** What another person dated says in the public scene (their own group lines: data/romance/confront). */
export interface OtherLines {
  open: ChatLine[];
  part: ChatLine[];
  /** Westbay: they are not in the street, they ring. */
  phone: boolean;
}

/** The other one's lines as the street scene needs them, from their own words in the group scene; null when they have none. */
export function otherLinesOf(other: string): OtherLines | null {
  const p = CONFRONT_PARTS.find((x) => x.who === other);
  if (!p) return null;
  const say = (l: { en: string; vi: string }): ChatLine => ({ who: 'other', as: other, en: l.en, vi: l.vi });
  return { open: [say(p.open), say(p.hurt)], part: [say(p.part)], phone: !townPlace(other) };
}

/**
 * S8 for this learner now: exactly one of the two "face to face" answers (`late`: tomorrow night, when after 20:00 there is too
 * little of tonight to promise it), and the other one standing in the crowd (from Westbay, on the phone: they cannot be in
 * the street, so their own group lines are said down the line). S8-V2 has neither.
 */
export function s8For(late: boolean, other: string | null, v2 = false): RomanceScene {
  if (v2) return MAX_S8V2;
  const base = MAX_S8;
  const options = base.choice!.options.map((o): ChatOption => {
    if (o.id === 'cinema-max-8-a' && o.then) return { ...o, then: { ...o.then, options: o.then.options.filter((x) => x.id !== (late ? 'cinema-max-8-a2' : 'cinema-max-8-a2n')) } };
    if (o.id === 'cinema-max-8-b' && other) {
      const lines = otherLinesOf(other);
      if (!lines) return o;
      const r = o.reply;
      // r[2]: they stand there; r[9]: they go (see data/romance/maxDrama MAX_S8_B_REPLY)
      const here = lines.phone ? [{ who: 'narr', vi: 'Điện thoại trong túi bạn rung lên. Là {other}, gọi tới giữa lúc đó. Bạn lỡ bấm nhận. Cả phố nghe được.' } as ChatLine] : [r[2]];
      const gone = lines.phone ? [{ who: 'narr', vi: 'Máy tắt. Có người chạy đi gọi Zoe.' } as ChatLine] : [r[9]];
      return { ...o, reply: [...r.slice(0, 2), ...here, ...lines.open, ...r.slice(3, 9), ...lines.part, ...gone, ...r.slice(10)] };
    }
    return o;
  });
  return { ...base, choice: { ...base.choice!, options } };
}

/** The scenes played as a step (the way back, cinema-again-2, is a date). */
export type MaxPlayKey = Exclude<MaxSceneKey, 'again2'>;

/** Whose face the page shows in each (the scene's `them` stays Zoe: Max's lines are `as: 'phone'`). */
export const MAX_HOST: Readonly<Record<MaxPlayKey, string>> = { s1: MAX, s5: MAX, s5b: MAX, s6: MAX, s7: MAX, s8: MAX, s8v2: MAX, door: ZOE, lobby: ZOE, msg3: ZOE };

const FIXED: Readonly<Record<Exclude<MaxPlayKey, 's8' | 's8v2'>, RomanceScene>> = { s1: MAX_S1, s5: MAX_S5, s5b: MAX_S5B, s6: MAX_S6, s7: MAX_S7, door: MAX_DOOR, lobby: MAX_LOBBY, msg3: MAX_MSG3 };

/** The scene to play for a key; `late` and `other` shape S8 (see s8For). */
export function maxSceneOf(key: MaxPlayKey, late = false, other: string | null = null): RomanceScene {
  if (key === 's8') return s8For(late, other);
  if (key === 's8v2') return s8For(late, other, true);
  return FIXED[key];
}

/** Whose face the page shows in a scene of the drama by its id (null: not one of them). */
export function maxHostOfScene(id: string): string | null {
  const key = (Object.keys(SCENE) as MaxSceneKey[]).find((k) => SCENE[k] === id);
  return key && key !== 'again2' ? MAX_HOST[key] : null;
}

/** The admin's list of the public scene's variants to play again (every hour, a town other, a Westbay other, the group having had it out). */
export function maxAdminVariants(): { label: string; scene: RomanceScene; other: string | null }[] {
  const town = maxOthers().find((o) => !!townPlace(o)) ?? null;
  const city = maxOthers().find((o) => !townPlace(o)) ?? null;
  const out = [{ label: 'Max · S8 tối nay', scene: s8For(false, town), other: town }, { label: 'Max · S8 tối mai (sau 20 giờ)', scene: s8For(true, town), other: town }];
  if (city) out.push({ label: 'Max · S8, người kia ở Westbay (gọi điện)', scene: s8For(false, city), other: city });
  out.push({ label: 'Max · S8-V2 (nhóm đã nói chuyện trước)', scene: s8For(false, null, true), other: null });
  return out;
}

// ───────────────────────── what a scene's end writes ─────────────────────────

/** An event to add to the book after a scene of the drama (the finisher in ./lifeStore gives each its own time). */
export interface MaxWrite {
  kind: 'scene' | 'broke-up';
  o: string;
  other?: string;
}

/**
 * What to write when `scene` was played to its end with these picks (key → option id): the scene's own 'scene' event is the
 * step's (`heard`); these are the rest. `other`: who {other} was. Pure: the picks decide, nothing else.
 */
export function maxWrites(scene: string, picks: Readonly<Record<string, string>>, other: string | null): MaxWrite[] {
  const o = other ?? undefined;
  const leave = (): MaxWrite[] => [
    { kind: 'broke-up', o: 'them' },
    { kind: 'scene', o: CODE.left, ...(o ? { other: o } : {}) },
  ];
  const told = (): MaxWrite[] => [{ kind: 'scene', o: CODE.told, ...(o ? { other: o } : {}) }];
  switch (scene) {
    case SCENE.s8: {
      const top = picks[SCENE.s8];
      if (top === 'cinema-max-8-b') return leave();
      if (top === 'cinema-max-8-a') {
        const sub = picks[`${SCENE.s8}:a`];
        return sub === 'cinema-max-8-a1' ? told() : [{ kind: 'scene', o: sub === 'cinema-max-8-a2n' ? CODE.a2n : CODE.a2, ...(o ? { other: o } : {}) }];
      }
      if (top === 'cinema-max-8-c') return picks[`${SCENE.s8}:c`] === 'cinema-max-8-ct' ? told() : leave();
      return [];
    }
    case SCENE.s8v2:
      // a2-less: "Three days" is the same wait (told) when the learner promises; the punch loses her
      return picks[SCENE.s8v2] === 'cinema-max-8v2-a' ? told() : leave();
    case SCENE.door:
      return [{ kind: 'scene', o: CODE.a2Met, ...(o ? { other: o } : {}) }, ...told()];
    case SCENE.lobby:
      return [{ kind: 'scene', o: CODE.a2Missed, ...(o ? { other: o } : {}) }, ...leave()];
    case SCENE.msg3:
      return [{ kind: 'scene', o: CODE.d3Broke, ...(o ? { other: o } : {}) }, ...leave()];
    default:
      return [];
  }
}
