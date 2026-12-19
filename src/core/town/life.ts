// "Hẹn hò, cưới, con" and the learner's own character (docs/town.md §15), and since version 2 married life, quarrels,
// separation, divorce and remarriage (docs/marriage-plan.md): what is stored under KEYS.townLife (synced, merged by
// core/syncMerge mergeTownLife) and the pure rules on it. Friendship points stay in town-progress (./friendship): a date
// or a warm answer adds to them there; hearts open the steps here.
//
// Stored (version 2):
// - profile: the learner's character (gender, name, skin, hair style and colour), replaced as a whole with its own
//   change time `at` (the newer one wins, never "the machine that wrote last").
// - court (version 1, still written for older builds): per resident, the FIRST time each step happened: dating (the
//   confession said yes), date1..3, engaged, married. Times only appear and merge by min.
// - events (version 2): the book of married life, only ever added to, never edited or removed (docs/marriage-plan.md
//   §10). An event's id is made of its own content (`<kind>-<who>-<at>`), so two machines that wrote the same thing hold
//   the same id, and the merge is a union. Every step of the court is an event too; a version 1 value is read by turning
//   its court into events with the same ids, so nothing a learner had is lost. Everything else (who the partner is, the
//   stage, a separation, a divorce and when it is final, exes) is COUNTED from the book (`relationsOf`), never stored.
// - kids: per child id (`kid-<born>`): name, boy / girl, born, the union they were born in; edits carry their own `at`.
// - choices: per scene, the option first chosen and when (the earlier wins), so a choice pays its points once.
// - talked: day → scene ids talked through that day (a spouse's or a child's daily scene pays once a day); union, only
//   the last TALKED_DAYS days kept.
// - seen: the days the learner was in the town or Westbay (the last SEEN_DAYS): a day NOT seen is never counted
//   as neglect (docs/marriage-plan.md §3.3: nobody is punished for a day off), and a separation and the partner's
//   filing run on seen days only (relationsOf). Kept long so a divorce counted from them never comes undone. The
//   partner's filing's three days are days it was SHOWN pending (`filing-shown` events, written by withSeen), so two
//   machines merged late never make a divorce neither had warned of (filingShownDays).
//
// Every day of `talked`, `seen` and the rules below is a STORY day (./storyClock, docs/town.md §48): the game's days,
// labelled like calendar days and the same on every machine; a day key written before them is the real date it was.

import type { PlayerGender } from './romanceTypes';
import { storyAfter, storyDay, storyDaysOld, storyStart } from './storyClock';

export const LIFE_VERSION = 2;

/** Hair styles the creator offers (three/chars HairSpec styles that suit the player). */
export const PLAYER_HAIR = ['short', 'spiky', 'curly', 'bob', 'ponytail', 'long', 'bun', 'pigtails', 'bald'] as const;
export type PlayerHair = (typeof PLAYER_HAIR)[number];

/** Skin tones and hair colours of the creator (the cast's own palette). */
export const PLAYER_SKINS = ['#f8dccb', '#f6d3b8', '#efc29c', '#dba67f', '#c98f66', '#a8714f', '#8e5c3e', '#70482f'] as const;
export const PLAYER_HAIR_COLORS = ['#e9c46e', '#c49a5c', '#8a4f2f', '#3b2a22', '#1c1818', '#c9583f', '#d9d4ce', '#e48fbf'] as const;

export interface PlayerProfile {
  gender: PlayerGender;
  /** 1–16 letters, shown over the head and said by residents in text scenes ({name}). */
  name: string;
  skin: string;
  hair: PlayerHair;
  hairColor: string;
  /** When it was last changed (ms). */
  at: number;
}

export type CourtStep = 'dating' | 'date1' | 'date2' | 'date3' | 'engaged' | 'married';
export const COURT_STEPS: readonly CourtStep[] = ['dating', 'date1', 'date2', 'date3', 'engaged', 'married'];
export type Courtship = Partial<Record<CourtStep, number>>;

/**
 * What can happen in married life (docs/marriage-plan.md §5). The court steps are events too. Kinds that only add to
 * warmth and trust (./drama) carry `ok` (heard right / made up / remembered).
 */
export const LIFE_EVENT_KINDS = [
  ...COURT_STEPS,
  'broke-up', // a courtship ended before the wedding (o: 'you' | 'them')
  'promise', // a meeting said in a daily scene; o: what the learner noted, ok: noted right
  'kept', // the meeting kept at the right place
  'missed', // the meeting missed (the wrong place, or not gone to)
  'quarrel', // a quarrel; ok: made up at once
  'cold', // a cold day's scene; ok: the reason was heard
  'apology', // ok: the apology said back what was wrong
  'jealous', // something that made the partner jealous; other: who, o: 'gift' | 'outing'
  'talked-out', // the jealousy talked through; ok: what they were jealous of was heard
  'birthday', // ok: the birthday kept (o: the date noted, when it was heard)
  'noted', // a date the learner noted from a daily scene (o: 'birthday:MM-DD')
  'separated', // the partner moved out for a while
  'mediation', // ok: the talk with a third person mended it
  'filed', // a divorce filed; o: 'you' | 'them'
  'withdrawn', // the filing withdrawn in the three days
  'parted', // a kind parting in the three days (the ex stays warmer)
  'reconcile', // an ex: the "talk again" scene; ok: what they meant was heard
  'confronted', // M5: the ones dated at the same time had it out with the learner together; ok: who said what was heard
  'anniversary', // a wedding anniversary (./drama anniversaryNow): o 'kept-<n>' (kept; ok: its question heard) or 'forgot-<n>' (the day after; ok: what they said was heard)
  'scene', // a scene of a longer courtship or of married life's story was heard (data/romance Suitor.moreDates / story); o: its id
  'filing-shown', // the partner's filing was pending on a day the learner opened the game (written by withSeen; at = that day's local midnight): its three days count only such days
] as const;
export type LifeEventKind = (typeof LIFE_EVENT_KINDS)[number];

export interface LifeEvent {
  kind: LifeEventKind;
  /** The resident (place id) or the Westbay person (city people id) it is about. */
  who: string;
  /** When (ms). */
  at: number;
  /** A third person: who was given the gift, who mediated. */
  other?: string;
  /** A value: what was noted, who filed ('you' / 'them'), 'gift' / 'outing'. */
  o?: string;
  /** Heard right / made up / remembered. */
  ok?: boolean;
  /**
   * A 'broke-up' made through the break-up scene (./breakup): the reason the learner gave ('a' not right for each other, 'b'
   * fights, 'c' someone else), how close the two were ('low' = BOND_LOW_FLAG), how the learner left. All three or none.
   */
  why?: 'a' | 'b' | 'c';
  bond?: 'low' | 'high';
  leave?: 'kind' | 'friends' | 'quiet';
  /**
   * The GAME day it happened on (friendship giftGameDay: the game's clock, a sleep moves it on), on a court step or a
   * heard scene: "one step a day" counts game days (owner 2026-12-19: "đợi lâu lắm"). Absent on older events, which
   * count by their real day.
   */
  gd?: number;
}

export interface Kid {
  name: string;
  gender: 'boy' | 'girl';
  born: number;
  /** When the name or gender was last set (ms). */
  at: number;
  /** The union they were born in (`u-<who>-<start>`); absent for children of version 1 (the first union). */
  union?: string;
}

export interface TownLife {
  version: number;
  profile: PlayerProfile | null;
  court: Record<string, Courtship>;
  events: Record<string, LifeEvent>;
  kids: Record<string, Kid>;
  choices: Record<string, { o: string; at: number }>;
  talked: Record<string, string[]>;
  seen: string[];
}

export const TALKED_DAYS = 40;
/**
 * Seen days kept (about ten years, ~12 bytes a day). Not trimmed like `talked`: a separation's days are counted from
 * them, and a divorce counted from days later dropped would come undone.
 */
export const SEEN_DAYS = 3650;
/** At most this many children in all (raised from 3 with remarriage: docs/marriage-plan.md §6). */
const MAX_KIDS = 4;
const MAX_CHOICES = 2000;
/** The book's size: the oldest small events go first past it (the court and the big events are kept). */
const MAX_EVENTS = 3000;
const SMALL_EVENTS: ReadonlySet<LifeEventKind> = new Set(['promise', 'kept', 'missed', 'cold', 'talked-out', 'noted', 'birthday', 'jealous', 'quarrel', 'apology', 'anniversary']);

export function emptyTownLife(): TownLife {
  return { version: LIFE_VERSION, profile: null, court: {}, events: {}, kids: {}, choices: {}, talked: {}, seen: [] };
}

// ───────────────────────── parse ─────────────────────────

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const time = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const ID = /^[a-z0-9][a-z0-9:-]{0,63}$/;
const isId = (k: string) => ID.test(k) && k !== '__proto__';
const VALUE = /^[a-z0-9][a-z0-9:-]{0,40}$/;
const COLOR = /^#[0-9a-f]{6}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KINDS: ReadonlySet<string> = new Set(LIFE_EVENT_KINDS);

/** The id of an event: made of its content, so the same event written on two machines is one. */
export const eventId = (kind: LifeEventKind, who: string, at: number): string => `${kind}-${who}-${at}`;

/** A name as the creator keeps it: trimmed, inner spaces single, at most 16 characters; '' when nothing is left. */
export function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  // control characters, tags and the scenes' {placeholders} are dropped (no regex over control characters)
  const kept = [...raw].filter((ch) => ch.charCodeAt(0) >= 32 && !'<>{}'.includes(ch)).join('');
  return kept.replace(/\s+/g, ' ').trim().slice(0, 16).trim();
}

export function parseProfile(raw: unknown): PlayerProfile | null {
  if (!isObj(raw)) return null;
  const gender = raw.gender === 'male' || raw.gender === 'female' ? raw.gender : null;
  const name = cleanName(raw.name);
  const hair = (PLAYER_HAIR as readonly string[]).includes(raw.hair as string) ? (raw.hair as PlayerHair) : null;
  const skin = typeof raw.skin === 'string' && COLOR.test(raw.skin) ? raw.skin : null;
  const hairColor = typeof raw.hairColor === 'string' && COLOR.test(raw.hairColor) ? raw.hairColor : null;
  const at = time(raw.at);
  if (!gender || !name || !hair || !skin || !hairColor || !at) return null;
  return { gender, name, skin, hair, hairColor, at };
}

function parseCourt(raw: unknown): Record<string, Courtship> {
  const out: Record<string, Courtship> = {};
  if (!isObj(raw)) return out;
  for (const [id, v] of Object.entries(raw)) {
    if (!isId(id) || !isObj(v)) continue;
    const c: Courtship = {};
    for (const s of COURT_STEPS) {
      const t = time(v[s]);
      if (t) c[s] = t;
    }
    if (Object.keys(c).length > 0) out[id] = c;
  }
  return out;
}

/** One event as stored, or null. Its id must be the one its content makes (a forged id is dropped). */
export function parseEvent(id: string, raw: unknown): LifeEvent | null {
  if (!isObj(raw)) return null;
  const kind = typeof raw.kind === 'string' && KINDS.has(raw.kind) ? (raw.kind as LifeEventKind) : null;
  const who = typeof raw.who === 'string' && isId(raw.who) ? raw.who : null;
  const at = time(raw.at);
  if (!kind || !who || !at || id !== eventId(kind, who, at)) return null;
  const e: LifeEvent = { kind, who, at };
  if (typeof raw.other === 'string' && isId(raw.other)) e.other = raw.other;
  if (typeof raw.o === 'string' && VALUE.test(raw.o)) e.o = raw.o;
  if (typeof raw.ok === 'boolean') e.ok = raw.ok;
  // the break-up scene's memory: all three kept or none (a half-written one is dropped, never guessed)
  if (kind === 'broke-up' && (raw.why === 'a' || raw.why === 'b' || raw.why === 'c') && (raw.bond === 'low' || raw.bond === 'high') && (raw.leave === 'kind' || raw.leave === 'friends' || raw.leave === 'quiet')) {
    e.why = raw.why;
    e.bond = raw.bond;
    e.leave = raw.leave;
  }
  if (typeof raw.gd === 'number' && Number.isSafeInteger(raw.gd) && raw.gd >= 0) e.gd = raw.gd;
  return e;
}

function parseKid(raw: unknown): Kid | null {
  if (!isObj(raw)) return null;
  const name = cleanName(raw.name);
  const gender = raw.gender === 'boy' || raw.gender === 'girl' ? raw.gender : null;
  const born = time(raw.born);
  if (!name || !gender || !born) return null;
  const kid: Kid = { name, gender, born, at: time(raw.at) || born };
  if (typeof raw.union === 'string' && isId(raw.union)) kid.union = raw.union;
  return kid;
}

/** The court's steps as events (a version 1 value, and every court step written since: the same ids). */
function courtEvents(court: Record<string, Courtship>, into: Record<string, LifeEvent>): void {
  for (const [who, c] of Object.entries(court)) {
    for (const s of COURT_STEPS) {
      const at = c[s];
      if (!at) continue;
      const id = eventId(s, who, at);
      if (!into[id]) into[id] = { kind: s, who, at };
    }
  }
}

export function parseTownLife(raw: unknown): TownLife {
  const life = emptyTownLife();
  if (!isObj(raw)) return life;
  life.profile = parseProfile(raw.profile);
  life.court = parseCourt(raw.court);
  if (isObj(raw.events)) {
    for (const [id, v] of Object.entries(raw.events)) {
      const e = id.length <= 120 ? parseEvent(id, v) : null;
      if (e) life.events[id] = e;
    }
  }
  courtEvents(life.court, life.events);
  if (isObj(raw.kids)) {
    for (const [id, v] of Object.entries(raw.kids)) {
      const k = isId(id) ? parseKid(v) : null;
      if (k) life.kids[id] = k;
    }
  }
  if (isObj(raw.choices)) {
    for (const [id, v] of Object.entries(raw.choices)) {
      if (!isId(id) || !isObj(v) || typeof v.o !== 'string' || !isId(v.o) || !time(v.at)) continue;
      life.choices[id] = { o: v.o, at: time(v.at) };
    }
  }
  if (isObj(raw.talked)) {
    for (const [day, v] of Object.entries(raw.talked)) {
      if (!DAY.test(day) || !Array.isArray(v)) continue;
      const ids = [...new Set(v.filter((x): x is string => typeof x === 'string' && isId(x)))].sort();
      if (ids.length > 0) life.talked[day] = ids;
    }
  }
  if (Array.isArray(raw.seen)) life.seen = [...new Set(raw.seen.filter((d): d is string => typeof d === 'string' && DAY.test(d)))].sort();
  return trim(life);
}

const byTime = (a: LifeEvent, b: LifeEvent, ia: string, ib: string) => a.at - b.at || (ia < ib ? -1 : ia > ib ? 1 : 0);

/** The caps: the newest TALKED_DAYS days, MAX_CHOICES choices (by id), the MAX_KIDS first-born, the book's size. */
function trim(life: TownLife): TownLife {
  const days = Object.keys(life.talked).sort();
  for (const d of days.slice(0, Math.max(0, days.length - TALKED_DAYS))) delete life.talked[d];
  if (life.seen.length > SEEN_DAYS) life.seen = life.seen.slice(life.seen.length - SEEN_DAYS);
  const choices = Object.keys(life.choices).sort();
  for (const c of choices.slice(MAX_CHOICES)) delete life.choices[c];
  const kids = Object.entries(life.kids).sort((a, b) => a[1].born - b[1].born || (a[0] < b[0] ? -1 : 1));
  for (const [id] of kids.slice(MAX_KIDS)) delete life.kids[id];
  const ids = Object.keys(life.events);
  if (ids.length > MAX_EVENTS) {
    const small = ids.filter((id) => SMALL_EVENTS.has(life.events[id].kind)).sort((a, b) => byTime(life.events[a], life.events[b], a, b));
    for (const id of small.slice(0, ids.length - MAX_EVENTS)) delete life.events[id];
  }
  // the book in a fixed order of ids, so two machines' copies are the same text
  const sorted: Record<string, LifeEvent> = {};
  for (const id of Object.keys(life.events).sort()) sorted[id] = life.events[id];
  life.events = sorted;
  return life;
}

// ───────────────────────── merge ─────────────────────────

const minTime = (a: number | undefined, b: number | undefined): number | undefined => (a && b ? Math.min(a, b) : a || b);

function newerProfile(a: PlayerProfile | null, b: PlayerProfile | null): PlayerProfile | null {
  if (!a || !b) return a ?? b;
  if (a.at !== b.at) return a.at > b.at ? a : b;
  // the same time on two machines: a fixed order of their text, so both sides agree
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

/** Idempotent, commutative and associative (core/syncMerge.props.test). */
export function mergeTownLife(x: TownLife, y: TownLife): TownLife {
  const out = emptyTownLife();
  out.version = Math.max(x.version, y.version, LIFE_VERSION);
  out.profile = newerProfile(x.profile, y.profile);
  for (const id of new Set([...Object.keys(x.court), ...Object.keys(y.court)])) {
    const a = x.court[id] ?? {};
    const b = y.court[id] ?? {};
    const c: Courtship = {};
    for (const s of COURT_STEPS) {
      const t = minTime(a[s], b[s]);
      if (t) c[s] = t;
    }
    out.court[id] = c;
  }
  for (const id of new Set([...Object.keys(x.events), ...Object.keys(y.events)])) {
    const a = x.events[id];
    const b = y.events[id];
    // the same id is the same event; two copies that differ in a detail: a fixed order of their text
    out.events[id] = !a || !b ? { ...(a ?? b)! } : JSON.stringify(a) <= JSON.stringify(b) ? { ...a } : { ...b };
  }
  courtEvents(out.court, out.events);
  for (const id of new Set([...Object.keys(x.kids), ...Object.keys(y.kids)])) {
    const a = x.kids[id];
    const b = y.kids[id];
    if (!a || !b) {
      out.kids[id] = { ...(a ?? b)! };
      continue;
    }
    const pick = a.at !== b.at ? (a.at > b.at ? a : b) : JSON.stringify(a) >= JSON.stringify(b) ? a : b;
    const union = a.union && b.union ? (a.union <= b.union ? a.union : b.union) : a.union || b.union;
    const kid: Kid = { ...pick, born: Math.min(a.born, b.born) };
    if (union) kid.union = union;
    else delete kid.union;
    out.kids[id] = kid;
  }
  for (const id of new Set([...Object.keys(x.choices), ...Object.keys(y.choices)])) {
    const a = x.choices[id];
    const b = y.choices[id];
    out.choices[id] = !a || !b ? { ...(a ?? b)! } : a.at !== b.at ? { ...(a.at < b.at ? a : b) } : { ...(a.o <= b.o ? a : b) };
  }
  for (const day of new Set([...Object.keys(x.talked), ...Object.keys(y.talked)])) {
    out.talked[day] = [...new Set([...(x.talked[day] ?? []), ...(y.talked[day] ?? [])])].sort();
  }
  out.seen = [...new Set([...x.seen, ...y.seen])].sort();
  return trim(out);
}

// ───────────────────────── the book read: who is with whom (counted, never stored) ─────────────────────────

/**
 * Days a filing waits before the divorce is final (it can be withdrawn meanwhile). The learner's own filing waits
 * clock days; the partner's waits days the learner opened the game and saw it pending (`filingShownDays`).
 */
export const FILING_DAYS = 3;
/** Days the learner opened the game, after a separation, before the partner files when nothing mended it. */
export const SEPARATION_DAYS = 7;

/** The story day of a time (./storyClock). */
const localDay = (ts: number): string => storyDay(ts);

/**
 * Owner, 2026-12-05: a separation runs only on days the learner opens the game, so coming back after a trip never
 * finds a divorce they had no day to stop. The start (storyStart) of the n-th seen day after the day of `at` (that
 * day itself not counted), or null when fewer have been seen.
 */
export function seenDayAfter(life: TownLife, at: number, n: number): number | null {
  const from = localDay(at);
  let k = 0;
  for (const d of life.seen) {
    if (d <= from) continue;
    if (++k === n) return storyStart(d);
  }
  return null;
}

/** When a recorded day ('YYYY-MM-DD') began, `plus` days on (null: it has not begun yet). */
const dayStartOf = (day: string, plus = 0): number | null => {
  if (!plus) return storyStart(day);
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(y, m - 1, d + plus, 12);
  return storyStart(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`);
};

/**
 * The days the learner SAW the partner's filing pending, oldest first: every day a machine opened the game while it was
 * pending (`filing-shown`, written by withSeen), and the filing's own day when a scene wrote it (a failed mediation: the
 * learner was there). Two machines that played different days and synced late would otherwise count each other's days
 * as days the filing was there, and could merge into a divorce neither had warned of (2026-12-05): a union of seen days
 * cannot tell "A saw 1, 3, 5 and B saw 2, 4, 6" from "one machine saw 1–6", so what was shown is written down.
 */
export function filingShownDays(life: TownLife, who: string, filed: { at: number; by: 'you' | 'them' }): string[] {
  const from = localDay(filed.at);
  const days = new Set<string>();
  if (life.events[eventId('mediation', who, filed.at)] || life.events[eventId('filed', who, filed.at)]) days.add(from);
  for (const e of Object.values(life.events)) {
    if (e.kind !== 'filing-shown' || e.who !== who) continue;
    const d = localDay(e.at);
    if (d >= from) days.add(d);
  }
  return [...days].sort();
}

/**
 * When a filing becomes final (`now`: a time not reached yet is a guess after it, ./storyClock storyAfter): the
 * learner's own after FILING_DAYS story days; the partner's at the start of the first
 * seen day after the learner had seen it pending on FILING_DAYS days (`filingShownDays`, any machine). On one machine
 * that is the FILING_DAYS-th seen day after the filing's day, as before; a merge can make it final at a past time only
 * after days on which it was shown. A pure function of the merged book: the same on every machine.
 */
export function filingFinalAt(life: TownLife, who: string, filed: { at: number; by: 'you' | 'them' }, now: number): number | null {
  if (filed.by !== 'them') return storyAfter(filed.at, FILING_DAYS, now);
  const shown = filingShownDays(life, who, filed);
  const third = shown.length < FILING_DAYS ? null : dayStartOf(shown[FILING_DAYS - 1]);
  return third === null ? null : seenDayAfter(life, third, 1);
}

/** Where a union stands. 'over': it ended (broke up before the wedding, or divorced). */
export type UnionStage = 'dating' | 'engaged' | 'married' | 'separated' | 'over';

export interface Union {
  /** `u-<who>-<start>`. */
  id: string;
  who: string;
  /** When it began (the confession said yes). */
  start: number;
  stage: UnionStage;
  steps: Courtship;
  /** The wedding (ms), once married. */
  married?: number;
  /** When the partner moved out (ms), while separated. */
  separated?: number;
  /** A filing waiting its three days. */
  filed?: { at: number; by: 'you' | 'them' };
  /** How it ended. */
  ended?: { at: number; how: 'broke-up' | 'divorced'; by: 'you' | 'them'; gentle: boolean };
  /** Every other event about the partner while it lasted (warmth, trust: ./drama), in time order. */
  log: LifeEvent[];
}

export interface Relations {
  /** Every union, oldest first. */
  unions: Union[];
  /**
   * The one going on: the one engaged, married or separated, else the oldest courtship going on; null when single.
   * While the learner dates several people at once (M5) this is the first of them; `active` has them all.
   */
  current: Union | null;
  /** Every union going on, oldest first (more than one only while dating, never once engaged). */
  active: Union[];
}

const unionId = (who: string, start: number) => `u-${who}-${start}`;

/** The book in time order (by time, then id: the same on every machine). */
export function eventsInOrder(life: TownLife): LifeEvent[] {
  return Object.entries(life.events)
    .sort(([ia, a], [ib, b]) => byTime(a, b, ia, ib))
    .map(([, e]) => e);
}

/**
 * Who is with whom at `now`, counted from the book. An event that does not fit the state it falls in is skipped (two
 * machines' books merged give the same answer everywhere). Times run on: a separation nobody mended becomes the
 * partner's filing after SEPARATION_DAYS; a filing nobody withdrew becomes a divorce after FILING_DAYS.
 */
export function relationsOf(life: TownLife, now: number): Relations {
  const unions: Union[] = [];
  /** Every union going on, oldest first: more than one only while dating (docs/marriage-plan.md M5). */
  const active: Union[] = [];
  const end = (u: Union, at: number, how: 'broke-up' | 'divorced', by: 'you' | 'them', gentle: boolean) => {
    u.stage = 'over';
    u.ended = { at, how, by, gentle };
    delete u.filed;
    active.splice(active.indexOf(u), 1);
  };
  /** The one union past dating (engaged, married or separated): never more than one. */
  const bound = (): Union | null => active.find((u) => u.stage !== 'dating') ?? null;
  /** The clock runs on to `t`: an unmended separation is filed, a filing waits its days. */
  const runTo = (t: number) => {
    const u = bound();
    if (!u) return;
    if (u.stage === 'separated' && !u.filed && u.separated !== undefined) {
      const filedAt = seenDayAfter(life, u.separated, SEPARATION_DAYS);
      if (filedAt !== null && filedAt <= t) u.filed = { at: filedAt, by: 'them' };
    }
    if (u.filed) {
      const finalAt = filingFinalAt(life, u.who, u.filed, now);
      if (finalAt !== null && finalAt <= t) {
        const gentle = u.log.some((e) => e.kind === 'parted' && e.at >= u.filed!.at);
        end(u, finalAt, 'divorced', u.filed.by, gentle);
      }
    }
  };
  for (const e of eventsInOrder(life)) {
    if (e.at > now) break;
    runTo(e.at);
    const u: Union | null = active.find((x) => x.who === e.who) ?? null;
    switch (e.kind) {
      case 'dating':
        // somebody new while dating others is fine (as in Stardew); not while engaged or married
        if (!u && !bound()) {
          const nu: Union = { id: unionId(e.who, e.at), who: e.who, start: e.at, stage: 'dating', steps: { dating: e.at }, log: [] };
          unions.push(nu);
          active.push(nu);
        }
        break;
      case 'date1':
      case 'date2':
      case 'date3':
        if (u && u.stage === 'dating' && !u.steps[e.kind]) u.steps[e.kind] = e.at;
        break;
      case 'engaged':
        // nobody is ever engaged (or married) to two people at once: an engagement ends the other courtships (the
        // panel asks to break up first; this only settles a book merged from two machines, e.g. version 1's)
        if (u && u.stage === 'dating' && !bound()) {
          for (const o of active.filter((x) => x !== u)) end(o, e.at, 'broke-up', 'you', false);
          u.stage = 'engaged';
          u.steps.engaged = e.at;
        }
        break;
      case 'married':
        // (from the engagement; a book with a step missing, e.g. an old test's, is read leniently)
        if (u && (u.stage === 'engaged' || (u.stage === 'dating' && !bound()))) {
          for (const o of active.filter((x) => x !== u)) end(o, e.at, 'broke-up', 'you', false);
          u.stage = 'married';
          u.steps.married = e.at;
          u.married = e.at;
        }
        break;
      case 'broke-up':
        if (u && (u.stage === 'dating' || u.stage === 'engaged')) end(u, e.at, 'broke-up', e.o === 'them' ? 'them' : 'you', false);
        break;
      case 'separated':
        if (u && u.stage === 'married' && !u.filed) {
          u.stage = 'separated';
          u.separated = e.at;
          u.log.push(e);
        }
        break;
      case 'mediation':
        if (u && u.stage === 'separated' && !u.filed) {
          u.log.push(e);
          if (e.ok) {
            u.stage = 'married';
            delete u.separated;
          } else u.filed = { at: e.at, by: 'them' };
        }
        break;
      case 'filed':
        if (u && (u.stage === 'married' || u.stage === 'separated') && !u.filed) {
          u.filed = { at: e.at, by: e.o === 'them' ? 'them' : 'you' };
          u.log.push(e);
        }
        break;
      case 'withdrawn':
        if (u && u.filed) {
          delete u.filed;
          u.stage = 'married';
          delete u.separated;
          u.log.push(e);
        }
        break;
      default:
        if (u) u.log.push(e);
    }
  }
  runTo(now);
  return { unions, current: bound() ?? active[0] ?? null, active: [...active] };
}

/** The one being courted or married now (separated included), or null. */
export function partnerOf(life: TownLife, now: number = Date.now()): string | null {
  return relationsOf(life, now).current?.who ?? null;
}

/** Where the courtship with the partner stands. */
export type CourtStage = 'single' | 'dating' | 'engaged' | 'married' | 'separated';

export function courtStage(life: TownLife, now: number = Date.now()): CourtStage {
  const u = relationsOf(life, now).current;
  if (!u) return 'single';
  return u.stage === 'over' ? 'single' : u.stage;
}

/** The current union's steps (the court of THIS courtship, not the first one ever), or undefined. */
export function currentCourt(life: TownLife, now: number = Date.now()): Courtship | undefined {
  return relationsOf(life, now).current?.steps;
}

/** Dates done with the partner (0–3). */
export function datesDone(c: Courtship | undefined): number {
  return c ? (['date1', 'date2', 'date3'] as const).filter((d) => !!c[d]).length : 0;
}

/** The latest step with the partner (ms; 0 none): one step a day at most. */
export function lastStep(c: Courtship | undefined): number {
  return c ? Math.max(0, ...COURT_STEPS.map((s) => c[s] ?? 0)) : 0;
}

/** Children, oldest first. */
export function kidsOf(life: TownLife): { id: string; kid: Kid }[] {
  return Object.entries(life.kids)
    .sort((a, b) => a[1].born - b[1].born || (a[0] < b[0] ? -1 : 1))
    .map(([id, kid]) => ({ id, kid }));
}

export type KidAge = 'baby' | 'toddler' | 'child';
/** Days from which a child is a toddler / a schoolchild. */
export const TODDLER_DAYS = 7;
export const CHILD_DAYS = 21;

/** Whole story days since `born` (./storyClock: game days, by the clock, not the calendar). */
export function daysOld(born: number, now: number): number {
  return storyDaysOld(born, now);
}

export function kidAge(born: number, now: number): KidAge {
  const d = daysOld(born, now);
  return d >= CHILD_DAYS ? 'child' : d >= TODDLER_DAYS ? 'toddler' : 'baby';
}

export { MAX_KIDS };

// ───────────────────────── writing (pure) ─────────────────────────

export function withProfile(life: TownLife, p: Omit<PlayerProfile, 'at'>, now: number): TownLife {
  const profile = parseProfile({ ...p, at: now });
  return profile ? { ...life, profile } : life;
}

/**
 * The events `next` adds to `prev` carry the game day they were written on (`gd`, unless they have one): the waits
 * that follow them (an ex's heart cap, courting again, one step a day) count game days.
 */
export function stampGameDays(prev: TownLife, next: TownLife, gdAt: (at: number) => number): TownLife {
  let events: TownLife['events'] | null = null;
  for (const [id, e] of Object.entries(next.events)) {
    if (e.gd !== undefined || prev.events[id]) continue;
    events ??= { ...next.events };
    events[id] = { ...e, gd: gdAt(e.at) };
  }
  return events ? { ...next, events } : next;
}

/** An event added to the book (kept as it was if the same event is there already). */
export function withEvent(life: TownLife, e: LifeEvent): TownLife {
  const id = eventId(e.kind, e.who, e.at);
  const parsed = parseEvent(id, e);
  if (!parsed || life.events[id]) return life;
  return trim({ ...life, events: { ...life.events, [id]: parsed } });
}

/**
 * `step` with `placeId` happened at `now`: an event in the book, and the court's first time for older builds (kept
 * if it had happened already: a second courtship of the same person is in the book only).
 */
export function withStep(life: TownLife, placeId: string, step: CourtStep, now: number, gd?: number): TownLife {
  const c = life.court[placeId] ?? {};
  const court = c[step] ? life.court : { ...life.court, [placeId]: { ...c, [step]: now } };
  return withEvent({ ...life, court }, { kind: step, who: placeId, at: now, ...(gd !== undefined ? { gd } : {}) });
}

export function withKid(life: TownLife, name: string, gender: Kid['gender'], now: number, union?: string): { life: TownLife; id: string } | null {
  const n = cleanName(name);
  if (!n || Object.keys(life.kids).length >= MAX_KIDS) return null;
  let id = `kid-${now}`;
  while (life.kids[id]) id += '1';
  const kid: Kid = { name: n, gender, born: now, at: now };
  if (union && isId(union)) kid.union = union;
  return { life: { ...life, kids: { ...life.kids, [id]: kid } }, id };
}

export function withChoice(life: TownLife, sceneId: string, optionId: string, now: number): { life: TownLife; first: boolean } {
  if (life.choices[sceneId] || !isId(sceneId) || !isId(optionId)) return { life, first: false };
  return { life: { ...life, choices: { ...life.choices, [sceneId]: { o: optionId, at: now } } }, first: true };
}

export function withTalked(life: TownLife, day: string, id: string): TownLife {
  const had = life.talked[day] ?? [];
  if (had.includes(id)) return life;
  return trim({ ...life, talked: { ...life.talked, [day]: [...had, id].sort() } });
}

export function talkedOn(life: TownLife, day: string, id: string): boolean {
  return (life.talked[day] ?? []).includes(id);
}

/**
 * The learner was in the town or Westbay on the story day `day` (a day not seen is never neglect). `now`: when, for a
 * day not over yet.
 */
export function withSeen(life: TownLife, day: string, now: number = Date.now()): TownLife {
  if (!DAY.test(day)) return life;
  const next = life.seen.includes(day) ? life : trim({ ...life, seen: [...life.seen, day].sort() });
  // the partner's filing pending that day is written down as shown (filingShownDays): also on a day already seen, so
  // a filing a sync brought in counts from the next opening of that day; the event is the same on every machine
  const end = dayStartOf(day, 1);
  const u = relationsOf(next, end !== null ? end - 1 : now).current;
  if (!u?.filed || u.filed.by !== 'them' || u.stage === 'over') return next;
  return withEvent(next, { kind: 'filing-shown', who: u.who, at: dayStartOf(day) ?? now });
}
