// Married life's rules, pure (docs/marriage-plan.md §4–§6): warmth and trust counted from the book (./life events),
// neglect counted only on days the learner came, what is pending today (a meeting, a quarrel, a cold day, an apology,
// a separation, a filing's three days), the heart cap an ex keeps for a while, custody by weekday, and who hears of
// what (docs/marriage-plan.md §5). Nothing here is stored: every number is counted again from the book and the clock,
// so two machines whose books merged agree. Every day here is a STORY day (./storyClock, docs/town.md §48: the game's
// days, the same on every machine; owner 2026-12-19): today, "the day after", windows, anniversaries, ages.

import { maxHoldsGroup } from './maxDrama';
import { townDay } from './progress';
import { labelIndex, storyAfter, storyDay, storyDays, storyDaysOld, storyStart } from './storyClock';
import {
  daysOld,
  FILING_DAYS,
  filingShownDays,
  kidAge,
  relationsOf,
  SEPARATION_DAYS,
  talkedOn,
  type LifeEvent,
  type Relations,
  type TownLife,
  type Union,
} from './life';
import type { DramaCause, DramaScene } from './dramaTypes';

/** Warmth: how they feel about you today (0–100), counted from the last WARMTH_DAYS days. */
export const WARMTH = {
  start: 70,
  talk: 5,
  ignored: -8,
  /** A run of ignored days counts at most this many. */
  ignoredRun: 3,
  kept: 10,
  missed: -15,
  quarrelOk: 4,
  quarrelBad: -10,
  coldOk: 3,
  apologyOk: 8,
  apologyBad: 2,
  birthdayOk: 12,
  birthdayMissed: -12,
  mediationOk: 10,
  // a wedding anniversary (guesses, like every number here): kept, forgotten, the day after heard right
  anniversaryOk: 12,
  anniversaryMissed: -10,
  anniversaryMended: 5,
  /** A hug or a kiss in the street on a day (features/town/affection: the first of the day; a guess). */
  affection: 2,
} as const;
export const WARMTH_DAYS = 14;
/** Below this, married life is "lạnh nhạt": short answers, no reminders, no trips together. */
export const COOL_BELOW = 30;

/** Trust: how far they still trust you (0–100), every event fading by half after TRUST.halfLife days. */
export const TRUST = {
  start: 70,
  kept: 3,
  missed: -5,
  quarrelOk: 2,
  quarrelBad: -8,
  apologyOk: 6,
  apologyBad: -2,
  birthdayOk: 4,
  birthdayMissed: -6,
  anniversaryOk: 3,
  mediationOk: 15,
  withdrawn: -10,
  halfLife: 30,
  /** Each earlier divorce from the same person starts a remarriage this much lower… */
  remarry: 15,
  /** …but never below this. */
  remarryFloor: 30,
} as const;

/** The first days of a marriage: no quarrels, no jealousy, nothing counts against (Stardew's honeymoon). */
export const HONEYMOON_DAYS = 7;
/** A separation is offered when trust is below this and at least SEPARATION_QUARRELS quarrels were not made up. */
export const SEPARATION_TRUST = 25;
export const SEPARATION_QUARRELS = 2;
/** Days between two meetings set in a daily talk. */
export const PROMISE_EVERY = 4;
/** After a breakup or a divorce, days before anybody can be courted (GAME days when the game day is known: exDays). */
export const COURT_AGAIN_DAYS = 7;
/**
 * An ex's hearts are capped for a while: by how it ended (docs/marriage-plan.md §6), for story days (owner 2026-12-19:
 * "ngày thật? … sửa lại ngày trong game đi, và sửa lại là 1 tuần thôi": a break-up a week, was 14 real days).
 */
export const EX_CAP = { divorcedByYou: 4, divorcedByThem: 3, gentle: 5, brokeUp: 5 } as const;
export const EX_CAP_DAYS = { divorced: 30, brokeUp: 7 } as const;
/**
 * Story days since the event about `who` at `at` (an ending). Was the writing machine's own game day (`gd`, still in
 * the book for older builds): two machines' game clocks differ, the story's clock does not.
 */
export function exDays(_life: TownLife, _who: string, at: number, now: number): number {
  return storyDays(at, now);
}
/** Days of the week a child of an ended marriage spends with the learner (0 Sunday … 6 Saturday). */
export const CUSTODY_DAYS: readonly number[] = [0, 1, 3, 5];

// ───────────────────────── days ─────────────────────────

/** The local days from `from` to `to` (both 'YYYY-MM-DD', inclusive), in order. */
export function daysFrom(from: string, to: string): string[] {
  const out: string[] = [];
  const [y, m, d] = from.split('-').map(Number);
  const t = new Date(y, m - 1, d, 12);
  for (let i = 0; i < 400; i++) {
    const day = townDay(t.getTime());
    if (day > to) break;
    out.push(day);
    t.setDate(t.getDate() + 1);
  }
  return out;
}

const dayBefore = (day: string, n: number): string => {
  const [y, m, d] = day.split('-').map(Number);
  return townDay(new Date(y, m - 1, d - n, 12).getTime());
};
/** The calendar day `n` days after `day` ('YYYY-MM-DD'), by the local calendar (never n × 24 h: a DST day is 23 or 25 h). */
export const dayAfter = (day: string, n: number): string => dayBefore(day, -n);

/** The weekday of a local day ('YYYY-MM-DD'): 0 Sunday … 6 Saturday. */
export const weekdayOf = (day: string): number => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12).getDay();
};

// ───────────────────────── when a meeting falls ─────────────────────────

/**
 * When a meeting set in a daily talk falls, by what its scene says: the next day ('tomorrow', also when the scene names
 * no day), the same day ('tonight'), or the next such weekday after the day it was heard (0 Sunday … 6 Saturday).
 */
export type MeetWhen = 'tomorrow' | 'tonight' | number;
/** When the meeting set with `who` at `at` falls (the promise scene played then). */
export type MeetWhenOf = (who: string, at: number) => MeetWhen;

const WEEKDAY_WORDS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const WHEN_WORD = new RegExp(`\\b(tomorrow|tonight|${WEEKDAY_WORDS.join('|')})\\b`, 'i');

/**
 * When a promise scene's meeting falls, read from its English: the line its notebook notes the place from, then the
 * lines before it, nearest first; the first "tomorrow", "tonight" or weekday found decides ("Saturday, after the
 * volunteers, I'm free." / "So meet me on the big hill" → Saturday; "Friday's film…" / "So tomorrow at seven…" →
 * tomorrow). Nothing named: tomorrow.
 */
export function promiseWhen(scene: DramaScene): MeetWhen {
  let line: string | undefined;
  for (const b of scene.blocks) if (b.kind === 'notebook') line ??= b.entries.find((e) => e.key === 'place')?.line;
  const at = line ? scene.lines.findIndex((l) => l.id === line) : -1;
  for (let i = at; i >= 0; i--) {
    const word = WHEN_WORD.exec(scene.lines[i].en)?.[1].toLowerCase();
    if (!word) continue;
    if (word === 'tomorrow' || word === 'tonight') return word;
    return WEEKDAY_WORDS.indexOf(word);
  }
  return 'tomorrow';
}

/** The day a meeting heard on `heard` ('YYYY-MM-DD') falls on. A weekday is the next one AFTER that day (1–7 days). */
export function meetDue(heard: string, when: MeetWhen): string {
  if (when === 'tonight') return heard;
  if (when === 'tomorrow') return dayAfter(heard, 1);
  for (let i = 1; i <= 7; i++) {
    const day = dayAfter(heard, i);
    if (weekdayOf(day) === when) return day;
  }
  return dayAfter(heard, 1);
}

// ───────────────────────── warmth and trust ─────────────────────────

/** What a day of married life added to warmth: the talk, the neglect of a day the learner came. */
interface DayCount {
  day: string;
  talked: boolean;
  /** A hug, a kiss or a hand held that day (./affection). */
  touched: boolean;
  seen: boolean;
}

/** The days of the marriage in the warmth window, up to yesterday (today is not over: only its good counts). */
function windowDays(life: TownLife, u: Union, now: number): DayCount[] {
  if (!u.married) return [];
  const today = storyDay(now);
  const first = storyDay(u.married);
  const from = dayBefore(today, WARMTH_DAYS - 1);
  return daysFrom(first > from ? first : from, today).map((day) => ({ day, talked: talkedOn(life, day, 'spouse'), touched: talkedOn(life, day, affectionTalkId(u.who)), seen: life.seen.includes(day) }));
}

/**
 * The `talked` id that marks the first hug, kiss or hand held with `who` on a day (./affection): such a day is not a day
 * the partner was ignored, and it adds WARMTH.affection (docs/town.md §15 "Thân mật").
 */
export const affectionTalkId = (who: string) => `affection:${who}`.slice(0, 64);

const inHoneymoon = (u: Union, at: number) => !!u.married && storyDays(u.married, at) < HONEYMOON_DAYS;
/** A story day of the honeymoon: the wedding's day and the HONEYMOON_DAYS - 1 after it. */
const honeymoonDay = (u: Union, day: string) => !!u.married && day < dayAfter(storyDay(u.married), HONEYMOON_DAYS);

/** The pack's birthday ('MM-DD') of a partner (data/romance/drama), or null. */
export type BirthdayOf = (who: string) => string | null;

/**
 * Warmth now (0–100), or null when not married. Counted over the last WARMTH_DAYS days: each day talked +5; each day
 * the learner came and did not talk −8 (a run counts at most three; a day not come never counts; never in the
 * honeymoon); meetings, quarrels, apologies, the birthday.
 */
export function warmthOf(life: TownLife, u: Union, now: number, birthdayOf: BirthdayOf = () => null): number | null {
  if (!u.married || (u.stage !== 'married' && u.stage !== 'separated')) return null;
  const today = storyDay(now);
  const days = windowDays(life, u, now);
  const since = days.length ? days[0].day : today;
  let w: number = WARMTH.start;
  let run = 0;
  for (const d of days) {
    // a hug or a kiss that day: a little warmer, and never a day ignored (a talk too: both count)
    if (d.touched) w += WARMTH.affection;
    if (d.talked || d.touched) {
      if (d.talked) w += WARMTH.talk;
      run = 0;
    } else if (d.seen && d.day !== today && !honeymoonDay(u, d.day)) {
      run += 1;
      if (run <= WARMTH.ignoredRun) w += WARMTH.ignored;
    } else run = 0;
  }
  const bday = birthdayOf(u.who);
  for (const e of u.log) {
    if (storyDay(e.at) < since) continue;
    w += eventWarmth(e);
  }
  if (bday) {
    for (const d of days) {
      if (d.day.slice(5) !== bday || d.day === today) continue;
      const kept = u.log.some((e) => e.kind === 'birthday' && e.ok && storyDay(e.at) === d.day);
      if (!kept && d.seen) w += WARMTH.birthdayMissed;
    }
  }
  // an anniversary the learner was here for and did not keep
  for (const m of anniversaryDays(u, today)) {
    if (m.day === today || m.day < since || !life.seen.includes(m.day)) continue;
    if (!u.log.some((e) => e.kind === 'anniversary' && e.o === `kept-${m.n}`)) w += WARMTH.anniversaryMissed;
  }
  return Math.max(0, Math.min(100, Math.round(w)));
}

function eventWarmth(e: LifeEvent): number {
  switch (e.kind) {
    case 'kept':
      return WARMTH.kept;
    case 'missed':
      return WARMTH.missed;
    case 'quarrel':
      return e.ok ? WARMTH.quarrelOk : WARMTH.quarrelBad;
    case 'cold':
      return e.ok ? WARMTH.coldOk : 0;
    case 'apology':
      return e.ok ? WARMTH.apologyOk : WARMTH.apologyBad;
    case 'birthday':
      return e.ok ? WARMTH.birthdayOk : 0;
    case 'mediation':
      return e.ok ? WARMTH.mediationOk : 0;
    case 'anniversary':
      return e.o?.startsWith('kept-') ? WARMTH.anniversaryOk : e.ok ? WARMTH.anniversaryMended : 0;
    default:
      return 0;
  }
}

function eventTrust(e: LifeEvent): number {
  switch (e.kind) {
    case 'kept':
      return TRUST.kept;
    case 'missed':
      return TRUST.missed;
    case 'quarrel':
      return e.ok ? TRUST.quarrelOk : TRUST.quarrelBad;
    case 'apology':
      return e.ok ? TRUST.apologyOk : TRUST.apologyBad;
    case 'birthday':
      return e.ok ? TRUST.birthdayOk : 0;
    case 'mediation':
      return e.ok ? TRUST.mediationOk : 0;
    case 'withdrawn':
      return TRUST.withdrawn;
    case 'anniversary':
      return e.o?.startsWith('kept-') ? TRUST.anniversaryOk : 0;
    default:
      return 0;
  }
}

/** Earlier divorces from this person (before `before`). */
export function divorcesFrom(rel: Relations, who: string, before = Infinity): number {
  return rel.unions.filter((u) => u.who === who && u.ended?.how === 'divorced' && u.ended.at < before).length;
}

/** Trust now (0–100), or null before the wedding. A remarriage to an ex starts lower for each earlier divorce. */
export function trustOf(rel: Relations, u: Union, now: number): number | null {
  if (!u.married) return null;
  const base = Math.max(TRUST.remarryFloor, TRUST.start - TRUST.remarry * divorcesFrom(rel, u.who, u.start));
  let t = divorcesFrom(rel, u.who, u.start) ? base : TRUST.start;
  for (const e of u.log) {
    const delta = eventTrust(e);
    if (!delta) continue;
    t += delta * Math.pow(0.5, Math.max(0, storyDays(e.at, now)) / TRUST.halfLife);
  }
  return Math.max(0, Math.min(100, Math.round(t)));
}

// ───────────────────────── what is pending today ─────────────────────────

export interface Pending {
  /** The quarrel to have now, and why. */
  quarrel: DramaCause | null;
  /** The day after an unmade-up quarrel: the cold day's scene. */
  cold: DramaCause | null;
  /** After the cold day: the apology to make. */
  apology: DramaCause | null;
  /** A meeting set: where the learner noted, right or not, whether today is its day, and when it was set. */
  meet: { noted: string; ok: boolean; due: string; set: number } | null;
  /** Today's daily talk sets a meeting (one every PROMISE_EVERY days). */
  promiseToday: boolean;
  /** The birthday not yet told: today's daily talk tells it. */
  tellBirthday: boolean;
  /** Today is the birthday the learner noted (right): the birthday's scene. */
  birthdayToday: boolean;
  /** They want to talk about moving out. */
  separation: boolean;
  /** Separated: the talk with the mediator not had yet. */
  mediation: boolean;
  /** A filing's day (1–3) and who filed, while it waits. */
  filing: { day: number; by: 'you' | 'them'; considered: boolean } | null;
}

export interface MarriedNow {
  union: Union;
  warmth: number | null;
  trust: number | null;
  honeymoon: boolean;
  cool: boolean;
  pending: Pending;
}

const last = <T>(list: readonly T[], ok: (x: T) => boolean): T | undefined => {
  for (let i = list.length - 1; i >= 0; i--) if (ok(list[i])) return list[i];
  return undefined;
};

/**
 * The days the learner came and did not talk, in a row, ending yesterday (0 none). Never a day of the honeymoon, nor one
 * before they were together again (apart, or with a filing waiting, there is no daily talk to have).
 */
function ignoredRun(life: TownLife, u: Union, now: number): { run: number; from: string | null } {
  if (!u.married) return { run: 0, from: null };
  const today = storyDay(now);
  const back = last(u.log, (e) => (e.kind === 'mediation' && !!e.ok) || e.kind === 'withdrawn');
  let run = 0;
  let from: string | null = null;
  for (let i = 1; i <= WARMTH_DAYS; i++) {
    const day = dayBefore(today, i);
    if (honeymoonDay(u, day) || (back && day <= storyDay(back.at))) break;
    if (talkedOn(life, day, 'spouse') || talkedOn(life, day, affectionTalkId(u.who))) break;
    if (!life.seen.includes(day)) continue;
    run += 1;
    from = day;
  }
  return { run, from };
}

/**
 * The state of married life now (null when not married or separated). `birthdayOf` gives a partner's birthday from
 * their drama pack; `hasPack` says whether the partner has one (without it there is no drama, only the daily talk);
 * `meetWhen` when a meeting set falls, by the promise scene played that day (./romance; omitted: the next day).
 */
export function marriedNow(
  life: TownLife,
  now: number,
  birthdayOf: BirthdayOf = () => null,
  hasPack: (who: string) => boolean = () => false,
  meetWhen: MeetWhenOf = () => 'tomorrow',
): MarriedNow | null {
  const rel = relationsOf(life, now);
  const u = rel.current;
  if (!u || !u.married || (u.stage !== 'married' && u.stage !== 'separated')) return null;
  const warmth = warmthOf(life, u, now, birthdayOf);
  const trust = trustOf(rel, u, now);
  const honeymoon = inHoneymoon(u, now);
  const today = storyDay(now);
  const pending: Pending = { quarrel: null, cold: null, apology: null, meet: null, promiseToday: false, tellBirthday: false, birthdayToday: false, separation: false, mediation: false, filing: null };
  const drama = hasPack(u.who);
  // a filing waits its three days whatever else
  if (u.filed) {
    // the partner's filing runs on days the learner opened the game and saw it (life.ts filingFinalAt), the learner's own on the clock
    // (theirs: the days it was SHOWN pending, life.ts filingShownDays; today counts as the next one until it is written)
    const shown = u.filed.by === 'them' ? filingShownDays(life, u.who, u.filed) : [];
    const passed = u.filed.by === 'them' ? (shown.includes(today) ? shown.indexOf(today) : shown.length) : storyDaysOld(u.filed.at, now);
    const day = Math.min(FILING_DAYS, 1 + passed);
    pending.filing = { day, by: u.filed.by, considered: consideredToday(life, u, today) };
    return { union: u, warmth, trust, honeymoon, cool: (warmth ?? 100) < COOL_BELOW, pending };
  }
  if (u.stage === 'separated') {
    pending.mediation = drama && !u.log.some((e) => e.kind === 'mediation' && e.at >= (u.separated ?? 0));
    return { union: u, warmth, trust, honeymoon, cool: true, pending };
  }
  if (drama && !honeymoon) {
    // (one from when they were only dating, 'home', is mended before the proposal: homeAngerOf)
    const lastQuarrel = last(u.log, (e) => e.kind === 'quarrel' && e.o !== 'home');
    // a quarrel not made up: the cold day after it, then the apology
    if (lastQuarrel && !lastQuarrel.ok) {
      const cause = (lastQuarrel.o as DramaCause) ?? 'missed';
      const coldAfter = u.log.some((e) => e.kind === 'cold' && e.at > lastQuarrel.at);
      const apologyAfter = u.log.some((e) => e.kind === 'apology' && e.at > lastQuarrel.at);
      if (!coldAfter && storyDay(lastQuarrel.at) < today) pending.cold = cause;
      else if (coldAfter && !apologyAfter) pending.apology = cause;
    }
    const open = !!pending.cold || !!pending.apology;
    // what sets a quarrel off: a meeting missed, a jealousy not talked through, days ignored
    if (!open) {
      const promise = last(u.log, (e) => e.kind === 'promise');
      const settled = promise && u.log.some((e) => (e.kind === 'kept' || e.kind === 'missed') && e.at > promise.at);
      // the day it falls on is the one its scene named (tomorrow, tonight, a weekday); a due day the learner never came
      // on lapses quietly (a day not seen is never neglect): no quarrel, and a new meeting can be set
      const due = promise ? meetDue(storyDay(promise.at), meetWhen(u.who, promise.at)) : '';
      const lapsed = !!promise && !settled && today > due && !life.seen.includes(due);
      if (promise && !settled && !lapsed) {
        if (today === due) pending.meet = { noted: promise.o ?? '', ok: !!promise.ok, due, set: promise.at };
        else if (today > due) pending.quarrel = 'missed';
      }
      // (one from before the wedding ended then, in words or by itself: ./mood; the honeymoon knows none)
      const jealous = last(u.log, (e) => e.kind === 'jealous' && e.at >= (u.married ?? 0) && !inHoneymoon(u, e.at));
      if (!pending.quarrel && jealous) {
        const after = u.log.some((e) => e.kind === 'quarrel' && (e.o === 'gift' || e.o === 'outing') && e.at > jealous.at);
        if (!after) pending.quarrel = jealous.o === 'outing' ? 'outing' : 'gift';
      }
      const ig = ignoredRun(life, u, now);
      if (!pending.quarrel && ig.run >= WARMTH.ignoredRun && ig.from) {
        const since = storyStart(ig.from) ?? 0;
        if (!u.log.some((e) => e.kind === 'quarrel' && e.o === 'neglect' && e.at >= since)) pending.quarrel = 'neglect';
      }
      // the daily talk sets a meeting now and then, and tells the birthday once
      if (!pending.quarrel && !pending.meet && !talkedOn(life, today, 'spouse')) {
        const lastPromise = promise ? daysOld(promise.at, now) : Infinity;
        const married = daysOld(u.married, now);
        if (!u.log.some((e) => e.kind === 'noted' && e.o?.startsWith('birthday')) && married >= 2 && birthdayOf(u.who)) pending.tellBirthday = true;
        else if (married >= 1 && lastPromise >= PROMISE_EVERY && (!promise || settled || lapsed)) pending.promiseToday = true;
      }
    }
    const noted = last(u.log, (e) => e.kind === 'noted' && !!e.o?.startsWith('birthday:'));
    const bday = birthdayOf(u.who);
    if (noted && bday && noted.o === `birthday:${bday}` && today.slice(5) === bday && !u.log.some((e) => e.kind === 'birthday' && storyDay(e.at) === today)) pending.birthdayToday = true;
    const quarrels = u.log.filter((e) => e.kind === 'quarrel' && e.o !== 'home' && !e.ok && storyDays(e.at, now) < WARMTH_DAYS).length;
    pending.separation = (trust ?? 100) < SEPARATION_TRUST && quarrels >= SEPARATION_QUARRELS;
  }
  return { union: u, warmth, trust, honeymoon, cool: (warmth ?? 100) < COOL_BELOW, pending };
}

/** In a filing's days, one scene a day: was today's had (a consider scene is recorded as `talked` 'consider'). */
function consideredToday(life: TownLife, u: Union, today: string): boolean {
  return talkedOn(life, today, considerTalkId(u));
}

/** The `talked` id that marks a filing's scene of today (one a day). */
export const considerTalkId = (u: Union) => `consider-${u.id}`.slice(0, 60);

// ───────────────────────── exes, caps, courting again ─────────────────────────

export interface Ex {
  who: string;
  union: Union;
  /** How it ended, as the ex's greetings read it: the learner left, they left, or kindly. */
  how: 'you' | 'them' | 'kind';
  /** Divorces from this person in all. */
  divorces: number;
}

/** Everybody the learner was with, the last union with each, newest first (the current partner excluded). */
export function exesOf(life: TownLife, now: number): Ex[] {
  const rel = relationsOf(life, now);
  const seen = new Map<string, Ex>();
  for (const u of rel.unions) {
    if (u.stage !== 'over' || !u.ended || rel.active.some((x) => x.who === u.who)) continue;
    seen.set(u.who, { who: u.who, union: u, how: u.ended.gentle ? 'kind' : u.ended.by, divorces: divorcesFrom(rel, u.who) });
  }
  return [...seen.values()].sort((a, b) => b.union.ended!.at - a.union.ended!.at);
}

/** An ex's heart cap now (null: none). Counted from how and when it ended; never stored. */
export function heartCap(life: TownLife, who: string, now: number): number | null {
  const ex = exesOf(life, now).find((e) => e.who === who);
  if (!ex?.union.ended) return null;
  const { at, how, by, gentle } = ex.union.ended;
  const days = exDays(life, who, at, now);
  if (how === 'broke-up') return days < EX_CAP_DAYS.brokeUp ? EX_CAP.brokeUp : null;
  if (days >= EX_CAP_DAYS.divorced) return null;
  return gentle ? EX_CAP.gentle : by === 'them' ? EX_CAP.divorcedByThem : EX_CAP.divorcedByYou;
}

/** When the learner may court again after the last breakup or divorce (ms; 0 at once; a guess while ahead: storyAfter). */
export function courtAgainAt(life: TownLife, now: number): number {
  const rel = relationsOf(life, now);
  if (rel.current) return 0;
  const lastEnd = Math.max(0, ...rel.unions.map((u) => u.ended?.at ?? 0));
  return lastEnd ? storyAfter(lastEnd, COURT_AGAIN_DAYS, now) : 0;
}

/** Story days left (whole, rounded up) before anybody can be courted after the last ending; 0 = now. */
export function courtAgainIn(life: TownLife, now: number): number {
  const rel = relationsOf(life, now);
  if (rel.current) return 0;
  const last = rel.unions.reduce<Union | null>((a, u) => (u.ended && (!a || u.ended.at > a.ended!.at) ? u : a), null);
  if (!last?.ended) return 0;
  const left = COURT_AGAIN_DAYS - exDays(life, last.who, last.ended.at, now);
  return left > 0 ? Math.ceil(left) : 0;
}

/** The ex's "talk again" heard right since the end: the way back to them is open. */
export function reconciledWith(life: TownLife, who: string, now: number): boolean {
  const ex = exesOf(life, now).find((e) => e.who === who);
  if (!ex?.union.ended) return false;
  return Object.values(life.events).some((e) => e.kind === 'reconcile' && e.who === who && e.ok && e.at > ex.union.ended!.at);
}

// ───────────────────────── children of an ended marriage ─────────────────────────

/**
 * Where a child is today: with the learner, or with their other parent (an ex), by weekday (CUSTODY_DAYS with the
 * learner). A child of the current marriage, or of a marriage whose other parent is now the partner again, is home.
 */
export function custodyToday(life: TownLife, kidId: string, now: number): 'home' | 'with-ex' {
  const kid = life.kids[kidId];
  if (!kid) return 'home';
  const rel = relationsOf(life, now);
  const parent = kid.union ? rel.unions.find((u) => u.id === kid.union) : rel.unions.find((u) => !!u.married);
  if (!parent || parent.stage !== 'over' || rel.current?.who === parent.who) return 'home';
  return CUSTODY_DAYS.includes(weekdayOf(storyDay(now))) ? 'home' : 'with-ex';
}

// ───────────────────────── who hears of what (docs/marriage-plan.md §5) ─────────────────────────

/**
 * Family by canon (docs/city.md §2–§3): marrying one makes the others in-laws, and they take the side of their own in a
 * divorce. Keys and values are place ids (town) or Westbay ids.
 */
export const RELATIVES: Readonly<Record<string, readonly string[]>> = {
  square: ['nora', 'theo'], // Leo: his sister Nora and her husband Theo (and baby Maya)
  shop: ['frank'], // Ben: his dad Frank
  station: ['rico'], // Sam: his cousin Rico (Auntie Rosa is only spoken of)
  school: ['claire'], // Daniel: his sister Claire
  nora: ['square', 'theo'],
  theo: ['nora', 'square'],
  frank: ['shop'],
  rico: ['station'],
  claire: ['school'],
};

/** How someone hears of a thing: they saw it, family told them the next day, or the town's talk on a bench. */
export type HeardHow = 'saw' | 'family' | 'gossip';

/**
 * Who has heard of an event by `now`: the partner it is about (always), the third person in it (saw), their family
 * (a day later), and the town once a day has passed (the benches' talk). The M2 scenes (benches, Bay FM, greetings,
 * street lines) read this so no line speaks of a thing that did not happen or that its speaker cannot know.
 */
export function heardBy(e: LifeEvent, now: number): { who: string | 'town'; how: HeardHow }[] {
  if (e.at > now) return [];
  const out: { who: string | 'town'; how: HeardHow }[] = [{ who: e.who, how: 'saw' }];
  if (e.other) out.push({ who: e.other, how: 'saw' });
  if (storyDays(e.at, now) >= 1) {
    for (const r of RELATIVES[e.who] ?? []) out.push({ who: r, how: 'family' });
    out.push({ who: 'town', how: 'gossip' });
  }
  return out;
}

export { SEPARATION_DAYS, FILING_DAYS };

// ───────────────────────── several at once (docs/marriage-plan.md M5) ─────────────────────────

/** Days after the newest of several courtships began before the ones dated at once have it out together. */
export const CONFRONT_AFTER_DAYS = 2;
/** At most this many in the scene (its talks at once). */
export const CONFRONT_MAX = 3;
/** Days after it the ones in it keep their distance (no date), or fewer when the learner heard who said what. */
export const COLD_SHOULDER_DAYS = { missed: 7, heard: 3 } as const;

/**
 * The ones dated at the same time who have it out with the learner now (oldest first, at most CONFRONT_MAX), or null:
 * two or more courtships going on, the newest begun CONFRONT_AFTER_DAYS ago (the town has talked by then), and no group
 * scene since it began. As in Stardew's group event, but from two, and with what they say to be heard.
 */
export function confrontNow(life: TownLife, now: number): string[] | null {
  const rel = relationsOf(life, now);
  const dating = rel.active.filter((u) => u.stage === 'dating');
  if (dating.length < 2 || dating.length !== rel.active.length) return null;
  const newest = Math.max(...dating.map((u) => u.start));
  if (storyDays(newest, now) < CONFRONT_AFTER_DAYS) return null;
  // Zoe's route: Max's public scene comes first and the group waits a day after it (./maxDrama)
  if (maxHoldsGroup(life, now)) return null;
  const had = dating.some((u) => u.log.some((e) => e.kind === 'confronted' && e.at >= newest));
  return had ? null : dating.slice(0, CONFRONT_MAX).map((u) => u.who);
}

/**
 * While dating: how things stand after they walked out of the learner's house (a quarrel 'home' not made up there, ./romance
 * homeQuarrelStep): 'wait' the rest of that day, 'cold' from the next day, then the 'apology'; null once it is mended.
 */
export function homeAngerOf(u: Union | null | undefined, now: number): 'wait' | 'cold' | 'apology' | null {
  if (!u || u.stage !== 'dating') return null;
  const q = last(u.log, (e) => e.kind === 'quarrel' && e.o === 'home');
  if (!q || q.ok || u.log.some((e) => e.kind === 'apology' && e.at > q.at)) return null;
  if (u.log.some((e) => e.kind === 'cold' && e.at > q.at)) return 'apology';
  return storyDay(q.at) < storyDay(now) ? 'cold' : 'wait';
}

/** How many story days a date that went badly is felt (a guess): the day itself hurt, the rest a little cool. */
export const BAD_DATE_DAYS = 3;

/**
 * While dating: their last date went badly (its 'scene' event has `ok` false: docs/romance-branching.md §16). 'today': hurt,
 * nothing helps before tomorrow; 'after': still a little cool, and willing to meet. null: any later scene of the route
 * (the make-up date, the next date) was heard, or it is BAD_DATE_DAYS ago.
 */
export function badDateOf(u: Union | null | undefined, now: number): { at: number; when: 'today' | 'after' } | null {
  if (!u || u.stage !== 'dating') return null;
  const e = last(u.log, (x) => x.kind === 'scene');
  if (!e || e.ok !== false || storyDays(e.at, now) >= BAD_DATE_DAYS) return null;
  return { at: e.at, when: storyDay(e.at) === storyDay(now) ? 'today' : 'after' };
}

/** The group scene somebody keeps their distance after, and for how many story days (null: they do not now). */
function coldShoulder(life: TownLife, who: string, now: number): { at: number; days: number } | null {
  const u = relationsOf(life, now).active.find((x) => x.who === who);
  const e = u ? [...u.log].reverse().find((x) => x.kind === 'confronted') : undefined;
  if (!e) return null;
  const days = e.ok ? COLD_SHOULDER_DAYS.heard : COLD_SHOULDER_DAYS.missed;
  return storyDays(e.at, now) < days ? { at: e.at, days } : null;
}

/**
 * Until when (ms) somebody keeps their distance after a group scene (0: they do not). Story days: a guess at the game's
 * pace while it is ahead (storyAfter), always after `now` while they keep it.
 */
export function coldShoulderUntil(life: TownLife, who: string, now: number): number {
  const c = coldShoulder(life, who, now);
  return c ? Math.max(now + 1, storyAfter(c.at, c.days, now)) : 0;
}

/**
 * Story days from today to the day somebody's distance ends, as the learner counts them on the HUD (owner 2026-12-19:
 * "Lily giận ngày thứ 7 giờ là ngày 11 mà text vẫn hiển thị vậy"): seven days from day 7 end on day 14, so day 11 has 3
 * to go, day 13 has 1 (tomorrow), day 14 has 0 (it ends later that day). null: they keep no distance.
 */
export function coldShoulderDaysToGo(life: TownLife, who: string, now: number): number | null {
  const c = coldShoulder(life, who, now);
  return c ? Math.max(0, labelIndex(storyDay(c.at)) + c.days - labelIndex(storyDay(now))) : null;
}

/** Story days (whole, rounded up) somebody still keeps their distance (0: they do not). */
export function coldShoulderDaysLeft(life: TownLife, who: string, now: number): number {
  const c = coldShoulder(life, who, now);
  return c ? Math.max(1, Math.ceil(c.days - storyDays(c.at, now))) : 0;
}

// ───────────────────────── the wedding anniversary (docs/marriage-plan.md §4) ─────────────────────────

/**
 * The anniversaries, in days after the wedding day: a real year is too long to wait in a game, so a week, a month and a
 * hundred days, then every year (guesses: the owner asked for a pace that can be played). A remarriage counts from
 * its own wedding (the union's `married`).
 */
export const ANNIVERSARY_DAYS = [7, 30, 100] as const;
const YEAR_DAYS = 365;
/** They say it is coming this many days before (the day after tomorrow, then tomorrow). */
export const ANNIVERSARY_TELL = [2, 1] as const;
/** Days after an anniversary forgotten that they still bring it up. */
export const ANNIVERSARY_FORGOT_DAYS = 3;

/** The anniversaries of a marriage up to `untilDay` ('YYYY-MM-DD'), oldest first: n = days after the wedding day. */
export function anniversaryDays(u: Union, untilDay: string): { n: number; day: string }[] {
  if (!u.married) return [];
  const wed = storyDay(u.married);
  const out: { n: number; day: string }[] = [];
  const add = (n: number) => {
    const day = dayBefore(wed, -n);
    if (day <= untilDay) out.push({ n, day });
    return day <= untilDay;
  };
  for (const n of ANNIVERSARY_DAYS) if (!add(n)) return out;
  for (let k = 1; k < 200; k++) if (!add(k * YEAR_DAYS)) break;
  return out;
}

/** The note the learner made of an anniversary (`noted` o): `anniv-<n>:<the day noted>`. */
export const anniversaryNote = (n: number, day: string) => `anniv-${n}:${day}`;

export interface AnniversaryNow {
  /** Today's daily talk says it is coming (in `offset` days). */
  tell: { n: number; day: string; offset: number } | null;
  /** Today is one the learner noted right: its scene. */
  today: { n: number; day: string } | null;
  /** One went by while the learner was here and was not kept: they bring it up. */
  forgot: { n: number; day: string } | null;
}

/** What the wedding anniversary asks of today (nothing while separated or a filing waits). */
export function anniversaryNow(life: TownLife, now: number): AnniversaryNow {
  const out: AnniversaryNow = { tell: null, today: null, forgot: null };
  const u = relationsOf(life, now).current;
  if (!u || u.stage !== 'married' || !u.married || u.filed) return out;
  const today = storyDay(now);
  const has = (o: string) => u.log.some((e) => e.kind === 'anniversary' && e.o === o);
  const noted = (n: number) => u.log.find((e) => e.kind === 'noted' && !!e.o?.startsWith(`anniv-${n}:`));
  for (const m of anniversaryDays(u, dayBefore(today, -Math.max(...ANNIVERSARY_TELL)))) {
    if (m.day > today) {
      const offset = ANNIVERSARY_TELL.find((d) => dayBefore(today, -d) === m.day);
      if (offset !== undefined && !noted(m.n) && !out.tell) out.tell = { ...m, offset };
    } else if (m.day === today) {
      if (noted(m.n)?.o === anniversaryNote(m.n, m.day) && !has(`kept-${m.n}`)) out.today = m;
    } else if (m.day >= dayBefore(today, ANNIVERSARY_FORGOT_DAYS) && life.seen.includes(m.day) && !has(`kept-${m.n}`) && !has(`forgot-${m.n}`)) {
      out.forgot = m;
    }
  }
  return out;
}

// ───────────────────────── what a school-age child asks (docs/marriage-plan.md §5 "Con cái") ─────────────────────────

/** What a child of school age has seen at home, from the book: the parents cross, living apart, two homes, together again. */
export type KidTopic = 'upset' | 'apart' | 'two-homes' | 'together';
/** Days after making up (a filing withdrawn, a mediation that mended it, a remarriage) the child still asks. */
export const KID_TOGETHER_DAYS = 7;
/** A topic asked once in this many days (the play rotates as before in between). */
export const KID_TOPIC_EVERY = 4;

/** The `talked` id that marks a topic asked that day. */
export const kidTopicId = (kidId: string, topic: KidTopic) => `${kidId}:${topic}`;

/**
 * What a child asks in today's play, or null: only a child of school age, only what is true in the book now (and
 * `upset` only when today's married life has a cold day or an apology pending: `pending`), at most once in
 * KID_TOPIC_EVERY days. An empty book never asks anything.
 */
export function kidTopic(life: TownLife, kidId: string, now: number, pending: Pick<Pending, 'cold' | 'apology'> | null): KidTopic | null {
  const kid = life.kids[kidId];
  if (!kid || kidAge(kid.born, now) !== 'child') return null;
  const rel = relationsOf(life, now);
  const parent = kid.union ? rel.unions.find((u) => u.id === kid.union) : rel.unions.find((u) => !!u.married);
  if (!parent) return null;
  const cur = rel.current;
  let topic: KidTopic | null = null;
  const recent = (at: number) => at <= now && storyDays(at, now) < KID_TOGETHER_DAYS;
  if (parent.stage === 'separated') topic = 'apart';
  else if (parent === cur && parent.stage === 'married' && pending && (pending.cold || pending.apology)) topic = 'upset';
  else if (parent === cur && parent.stage === 'married' && parent.log.some((e) => recent(e.at) && (e.kind === 'withdrawn' || (e.kind === 'mediation' && e.ok)))) topic = 'together';
  else if (parent.stage === 'over' && cur && cur.who === parent.who && cur.married && recent(cur.married)) topic = 'together';
  else if (parent.stage === 'over' && parent.ended?.how === 'divorced' && custodyToday(life, kidId, now) === 'home') topic = 'two-homes';
  if (!topic) return null;
  const today = storyDay(now);
  for (let i = 1; i < KID_TOPIC_EVERY; i++) if (talkedOn(life, dayBefore(today, i), kidTopicId(kidId, topic))) return null;
  return topic;
}
