// How a person feels about the learner now, how strongly, why, since when and what would change it (docs/mood.md). Pure:
// counted from what is recorded already (the book ./life, married life ./drama, the texts' faces core/chat/upset, the
// days of contact in ./progress) and the few notes nothing else keeps (./moodNotes). Not the side a neighbour takes
// (./gossip moodOf), which is one of its sources. The chat shows it, the town lives by it (./moodEffects).
//
// Two clocks (docs/town.md §48): what the book says (together, a wedding, a quarrel, an ending, the days missed, today's
// date) runs on STORY days (./storyClock: the game's days, the same on every machine); a reaction to a text or a gift
// (hours: MOOD_MS, core/chat/upset) runs on real time, as the texts themselves do. A cause's `until` on story days is a
// guess at the game's pace while it is ahead (storyAfter): a cause is ON by the story day, never by that guess alone.

import { NO_ANGER, TEXT_UPSET_MS, textAnger, theirTurns, WARM_FACES } from '../chat/upset';
import { saidAt, threadOf } from '../chat/threads';
import type { ChatThreads } from '../chat/types';
import { upsetOf, type DeclineWhy } from './affection';
import { affectionTalkId, BAD_DATE_DAYS, badDateOf, coldShoulderUntil, confrontNow, homeAngerOf, type MarriedNow } from './drama';
import { plainFace, type FaceMood } from './faceMood';
import { moodOf as sideOf } from './gossip';
import { relationsOf, talkedOn, type TownLife, type Union } from './life';
import { notesOf, type MoodNotes } from './moodNotes';
import type { TownProgress } from './progress';
import { storyAfter, storyDay, storyDayEnd, storyDays, storyStart } from './storyClock';

export const MOODS = ['calm', 'happy', 'excited', 'love', 'missing', 'sad', 'heartbroken', 'worried', 'sulking', 'angry', 'hurt', 'jealous', 'sorry'] as const;
export type MoodKind = (typeof MOODS)[number];
export type Strength = 0 | 1 | 2 | 3;

export const MOOD_WHYS = [
  'filing-you', 'filing-them', 'apart', 'missed', 'neglect', 'quarrel', 'home', 'bad-date', 'jealous-gift', 'jealous-outing', 'jealous-two', 'confronted', 'texts',
  'left-by-you', 'left-by-them', 'cool', 'away', 'friend-sad', 'friend-side', 'together', 'engaged', 'wedding', 'made-up', 'took-back', 'date', 'kept', 'birthday',
  'gift-loved', 'gift-liked', 'gift-bad', 'warm-texts', 'sad-texts', 'worried-texts', 'sorry-texts', 'hug', 'admin',
] as const;
export type MoodWhy = (typeof MOOD_WHYS)[number];

/** What would change it: an apology that says what was wrong, a scene of "Hẹn hò & gia đình", being with them, only time. */
export type MoodFix = 'sorry' | 'scene' | 'visit' | 'time';

export interface MoodCause {
  mood: MoodKind;
  strength: Strength;
  why: MoodWhy;
  since: number;
  /** When it ends by itself (null: not by time alone). */
  until: number | null;
  fix: MoodFix | null;
  /** The third person (jealous of whom, whose friend). */
  other?: string;
  /** Days not seen ('away'). */
  days?: number;
  /** It turns the learner away (./affection upsetOf): the reason its voiced line is picked by. */
  decline?: DeclineWhy;
  /** The face of it, when the texts gave one. */
  face?: FaceMood;
  /** 'texts': the last of it was said face to face, not texted (docs/chat.md §16). */
  said?: true;
}

export interface PersonMood extends Omit<MoodCause, 'why' | 'decline' | 'face'> {
  why: MoodWhy | null;
  decline: DeclineWhy | null;
  face: FaceMood;
}

export interface MoodInput {
  who: string;
  now: number;
  life: TownLife;
  /** Today's married life (./romance marriedLife), or null. */
  married: MarriedNow | null;
  threads: ChatThreads;
  notes: MoodNotes;
  /** Friendship hearts (0–10) with this person. */
  hearts: number;
  progress: Pick<TownProgress, 'daily'>;
}

// ───────────────────────── who takes it how ─────────────────────────

/** fiery: says it at once; quiet: goes silent, hurt; joker: the jokes stop, a sulk; soft: sad rather than angry. */
export type Temper = 'fiery' | 'quiet' | 'joker' | 'soft';
const TEMPERS: Readonly<Record<string, Temper>> = {
  cafe: 'fiery',
  cinema: 'fiery',
  square: 'fiery',
  clinic: 'fiery',
  park: 'quiet',
  station: 'quiet',
  school: 'quiet',
  office: 'quiet',
  shop: 'joker',
  friend: 'joker',
  phone: 'joker',
  home: 'soft',
  board: 'soft',
};
const ALL_TEMPERS: readonly Temper[] = ['fiery', 'quiet', 'joker', 'soft'];

/** A person's temper; somebody of Westbay: by their id, always the same. */
export function temperOf(who: string): Temper {
  if (Object.hasOwn(TEMPERS, who)) return TEMPERS[who];
  let h = 0;
  for (const c of who) h = (h * 31 + c.charCodeAt(0)) % 997;
  return ALL_TEMPERS[h % 4];
}

/** Wronged this much, how this person is. Everybody is angry in the end but the soft, who are hurt. */
const WRONGED: Readonly<Record<Temper, readonly [MoodKind, MoodKind, MoodKind]>> = {
  fiery: ['sulking', 'angry', 'angry'],
  quiet: ['sulking', 'hurt', 'angry'],
  joker: ['sulking', 'sulking', 'angry'],
  soft: ['sad', 'hurt', 'hurt'],
};
const wronged = (who: string, s: 1 | 2 | 3): MoodKind => WRONGED[temperOf(who)][s - 1];

/** The face of a mood at rest (one nobody drew falls back: portraitSheet MOOD_FALLBACK). */
const FACE: Readonly<Record<MoodKind, readonly [FaceMood, FaceMood, FaceMood]>> = {
  calm: ['neutral', 'neutral', 'neutral'],
  happy: ['gentle', 'happy', 'laugh'],
  excited: ['happy', 'excited', 'excited'],
  love: ['gentle', 'love', 'love'],
  missing: ['wistful', 'wistful', 'sad'],
  sad: ['wistful', 'sad', 'sad'],
  heartbroken: ['sad', 'hurt', 'cry'],
  worried: ['worried', 'worried', 'worried'],
  sulking: ['pout', 'pout', 'pout'],
  angry: ['pout', 'angry', 'angry'],
  hurt: ['sad', 'hurt', 'hurt'],
  jealous: ['pout', 'pout', 'angry'],
  sorry: ['sorry', 'sorry', 'sorry'],
};
export const faceOf = (mood: MoodKind, strength: Strength): FaceMood => FACE[mood][Math.max(1, strength) - 1];

/** Moods of somebody cross with the learner, and the good ones. */
export const UPSET_MOODS: ReadonlySet<MoodKind> = new Set(['angry', 'hurt', 'sulking', 'jealous']);
export const GOOD_MOODS: ReadonlySet<MoodKind> = new Set(['happy', 'excited', 'love']);

// ───────────────────────── numbers (guesses: docs/mood.md §7) ─────────────────────────

const HOUR = 3600_000;
/** How long the book's moods last, in story days (game days: ./storyClock). */
export const MOOD_DAYS = {
  together: 3,
  engaged: 3,
  wedding: 7,
  madeUp: 0.5,
  tookBack: 1,
  jealous: 3,
  /** An ending fades over this many (twice as slow after a divorce). */
  ended: 14,
} as const;
/** How long a reaction to a present or a text lasts (real ms: the texts run on real time). */
export const MOOD_MS = {
  loved: 6 * HOUR,
  liked: 2 * HOUR,
  disliked: HOUR,
  warm: 4 * HOUR,
} as const;
/** Days the learner came and did not see them, from which a partner / a close friend misses them (1, 2, 3 strong). */
export const MISS_DAYS = { partner: [2, 3, 5], friend: [4, 7, Infinity] } as const;
/** Hearts from which a friend misses the learner, and under which nothing goes deep. */
export const CLOSE_HEARTS = 8;
export const STRANGER_HEARTS = 3;

// ───────────────────────── last seen ─────────────────────────

/** When a story day began (now when it has not: a guess never in the future). */
const dayStart = (day: string, now: number): number => Math.min(now, storyStart(day) ?? now);

/**
 * The story day a real day's row of town-progress stands for: the story day at its end (today: now). A row holds no
 * time, so the latest story day it can be (never counts a day missed that was not).
 */
const rowDay = (real: string, now: number): string => {
  const end = new Date(Number(real.slice(0, 4)), Number(real.slice(5, 7)) - 1, Number(real.slice(8, 10)) + 1).getTime() - 1;
  return storyDay(Math.min(now, end));
};

/** The friendship marks of a story day (./friendship friendDayId: not imported, it is not pure). */
const FRIEND_MARKS = ['met', 'bond', 'street', 'gift'] as const;

/** The last story day the two had anything to do with each other ('YYYY-MM-DD'), or null when nothing is on record. */
export function lastContactDay(i: Pick<MoodInput, 'who' | 'now' | 'life' | 'threads' | 'progress' | 'notes'>): string | null {
  let last = '';
  const add = (day: string) => {
    if (day > last) last = day;
  };
  const today = storyDay(i.now);
  const gift = `${i.who}-g`;
  for (const [real, byDevice] of Object.entries(i.progress.daily)) {
    const day = rowDay(real, i.now);
    if (day > today || day <= last) continue;
    for (const c of Object.values(byDevice)) {
      if (c.met.includes(i.who) || c.street?.includes(i.who) || c.served?.includes(i.who) || c.sent?.includes(i.who) || c.gifted?.some((g) => g === i.who || g.startsWith(gift))) add(day);
    }
  }
  const spouse = relationsOf(i.life, i.now).current?.who === i.who;
  for (const day of Object.keys(i.life.talked)) {
    if (day > today) continue;
    if (talkedOn(i.life, day, affectionTalkId(i.who)) || (spouse && talkedOn(i.life, day, 'spouse')) || FRIEND_MARKS.some((k) => talkedOn(i.life, day, `${k}:${i.who}`.slice(0, 64)))) add(day);
  }
  for (const e of Object.values(i.life.events)) if (e.who === i.who && e.at <= i.now && e.kind !== 'filing-shown' && e.kind !== 'jealous') add(storyDay(e.at));
  const mine = Math.max(0, ...threadOf(i.threads, i.who).msgs.filter((m) => m.from === 'me').map(saidAt).filter((t) => t <= i.now));
  if (mine) add(storyDay(mine));
  for (const n of notesOf(i.notes, i.who, i.now)) if (n.kind !== 'set') add(storyDay(n.at));
  return last || null;
}

// ───────────────────────── every cause ─────────────────────────

const newestUnion = (list: readonly Union[], who: string): Union | null => [...list].reverse().find((u) => u.who === who) ?? null;

/** What a face of their last text says when it was no anger. */
const LAST_TEXT: Partial<Record<FaceMood, readonly [MoodKind, MoodWhy]>> = {
  sad: ['sad', 'sad-texts'],
  wistful: ['sad', 'sad-texts'],
  worried: ['worried', 'worried-texts'],
  nervous: ['worried', 'worried-texts'],
  scared: ['worried', 'worried-texts'],
  sorry: ['sorry', 'sorry-texts'],
};

/** Every cause of a mood found now, in no order. */
function causesOf(i: MoodInput): MoodCause[] {
  const { who, now, life, married, threads, notes } = i;
  const out: MoodCause[] = [];
  const rel = relationsOf(life, now);
  const u = rel.active.find((x) => x.who === who) ?? null;
  const m = married && married.union.who === who ? married : null;
  const mine = notesOf(notes, who, now);
  const sorryAt = Math.max(0, ...mine.filter((n) => n.kind === 'sorry' && n.o === 'ok').map((n) => n.at));
  // made up in a scene: the texts they wrote before it are over too
  const mended = u ? [...u.log].reverse().find((e) => (e.kind === 'quarrel' || e.kind === 'apology' || e.kind === 'mediation' || e.kind === 'talked-out') && e.ok) : undefined;
  const texts = textAnger(threads, who, now, notes);
  const anger = mended && mended.at >= texts.at ? NO_ANGER : texts;
  const lastOf = (...kinds: string[]) => (u ? [...u.log].reverse().find((e) => kinds.includes(e.kind)) : undefined);

  // ── cross with the learner: one reader for "will not chat" (./affection upsetOf), dressed as a mood here
  const decline = upsetOf(life, who, now, married, false);
  // (a date that went badly turns them away for the day: a cause of its own, below)
  const bad = badDateOf(u, now);
  if (u?.filed) {
    const you = u.filed.by === 'you';
    out.push({ mood: you ? 'heartbroken' : 'sad', strength: 3, why: you ? 'filing-you' : 'filing-them', since: u.filed.at, until: null, fix: 'scene', ...(decline ? { decline } : {}) });
  } else if (u?.stage === 'separated') {
    out.push({ mood: 'sad', strength: 3, why: 'apart', since: u.separated ?? now, until: null, fix: 'scene', decline: 'apart' });
  } else if (u && decline && !(decline === 'cold' && bad && !homeAngerOf(u, now))) {
    const cause = m?.pending.quarrel ?? m?.pending.cold ?? m?.pending.apology ?? null;
    if (decline === 'distance') {
      out.push({ mood: wronged(who, 2), strength: 2, why: 'confronted', since: lastOf('confronted')?.at ?? now, until: coldShoulderUntil(life, who, now), fix: 'time', decline });
    } else if (cause === 'gift' || cause === 'outing') {
      const e = lastOf('jealous');
      out.push({ mood: 'jealous', strength: m?.pending.quarrel ? 2 : 3, why: cause === 'gift' ? 'jealous-gift' : 'jealous-outing', since: e?.at ?? now, until: null, fix: 'scene', ...(e?.other ? { other: e.other } : {}), decline });
    } else {
      const home = homeAngerOf(u, now);
      const strength = m?.pending.quarrel || m?.pending.apology || home === 'apology' ? 2 : 3;
      const why: MoodWhy = home ? 'home' : cause === 'missed' ? 'missed' : cause === 'neglect' ? 'neglect' : 'quarrel';
      // (a quarrel still to come has no event of its own yet: since today)
      const since = m?.pending.quarrel ? dayStart(storyDay(now), now) : (lastOf('quarrel')?.at ?? dayStart(storyDay(now), now));
      out.push({ mood: wronged(who, strength), strength, why, since, until: null, fix: 'scene', decline });
    }
  }
  // a date that went badly: hurt that day, a little cool until the make-up date or the next one (./drama badDateOf)
  if (bad) {
    const today = bad.when === 'today';
    const strength = today ? 2 : 1;
    out.push({ mood: wronged(who, strength), strength, why: 'bad-date', since: bad.at, until: storyAfter(bad.at, BAD_DATE_DAYS, now), fix: today ? 'time' : 'scene', ...(today && decline === 'cold' ? { decline } : {}) });
  }
  if (anger.strength) {
    const s = anger.strength as 1 | 2 | 3;
    // (their own words show how they are: an angry face is anger, whoever they are)
    const f = anger.face;
    const mood: MoodKind = s === 1 ? 'sulking' : f === 'angry' ? 'angry' : f === 'hurt' || f === 'cry' || f === 'sad' ? 'hurt' : wronged(who, s);
    out.push({ mood, strength: s, why: 'texts', since: anger.since, until: anger.at + TEXT_UPSET_MS, fix: 'sorry', face: f, ...(anger.said ? { said: true as const } : {}), ...(s >= 2 ? { decline: 'texts' as const } : {}) });
  }

  // ── jealous while only dating (married life has its own scene for it)
  if (u && !m && (u.stage === 'dating' || u.stage === 'engaged')) {
    const j = lastOf('jealous');
    if (j && storyDays(j.at, now) < MOOD_DAYS.jealous && j.at > sorryAt && !u.log.some((e) => (e.kind === 'talked-out' || e.kind === 'confronted') && e.at > j.at)) {
      out.push({ mood: 'jealous', strength: 2, why: j.o === 'outing' ? 'jealous-outing' : 'jealous-gift', since: j.at, until: storyAfter(j.at, MOOD_DAYS.jealous, now), fix: 'sorry', ...(j.other ? { other: j.other } : {}), decline: 'texts' });
    }
    const others = rel.active.filter((x) => x !== u && x.stage === 'dating');
    const newest = Math.max(u.start, ...others.map((x) => x.start));
    const apart = storyDays(newest, now);
    if (others.length && apart >= 1 && (apart < 2 || confrontNow(life, now))) {
      out.push({ mood: 'jealous', strength: 1, why: 'jealous-two', since: Math.min(now, storyAfter(newest, 1, now)), until: null, fix: 'scene', other: others[others.length - 1].who });
    }
  }

  // ── it ended
  const was = u ? null : newestUnion(rel.unions, who);
  if (was?.ended) {
    const { at, by, how, gentle } = was.ended;
    const slow = how === 'divorced' ? 2 : 1;
    const d = storyDays(at, now) / slow;
    const low = Object.values(life.events).some((e) => e.kind === 'broke-up' && e.who === who && e.at === at && e.bond === 'low');
    const why: MoodWhy = by === 'them' ? 'left-by-them' : 'left-by-you';
    const add = (mood: MoodKind, strength: Strength) => out.push({ mood, strength, why, since: at, until: storyAfter(at, MOOD_DAYS.ended * slow, now), fix: 'time' });
    if (by === 'them' || low || gentle) {
      if (d < 3) add(by === 'them' || gentle ? 'sad' : 'hurt', 2);
      else if (d < 7) add('sad', 1);
    } else if (d < 3) add('heartbroken', 3);
    else if (d < 7) add('heartbroken', 2);
    else if (d < 14) add('sad', 1);
  }

  // ── neglected, missed
  const today = storyDay(now);
  const close = u ? 'partner' : i.hearts >= CLOSE_HEARTS && !was ? 'friend' : null;
  if (close) {
    const firstRow = Object.keys(i.progress.daily).sort()[0];
    const from = lastContactDay(i) ?? (firstRow ? rowDay(firstRow, now) : today);
    const days = life.seen.filter((d) => d > from && d < today).length;
    const steps = MISS_DAYS[close];
    const strength: Strength = days >= steps[2] ? 3 : days >= steps[1] ? 2 : days >= steps[0] ? 1 : 0;
    if (strength) out.push({ mood: 'missing', strength, why: 'away', since: dayStart(from, now), until: null, fix: 'visit', days });
  }
  if (m?.cool && u?.stage === 'married') {
    const t = temperOf(who);
    out.push({ mood: t === 'fiery' || t === 'joker' ? 'sulking' : 'missing', strength: 2, why: 'cool', since: dayStart(storyDay(now), now), until: null, fix: 'visit' });
  }
  const side = u ? null : sideOf(who, life, now);
  if (side?.mood === 'worried') out.push({ mood: 'worried', strength: 1, why: 'friend-sad', since: side.story.at, until: null, fix: null, other: side.story.who });
  else if (side?.mood === 'sided') out.push({ mood: 'sulking', strength: 1, why: 'friend-side', since: side.story.at, until: null, fix: 'time', other: side.story.who });

  // ── good things
  const good = (mood: MoodKind, strength: Strength, why: MoodWhy, since: number, until: number) => {
    if (since <= now && now < until) out.push({ mood, strength, why, since, until, fix: null });
  };
  if (u) {
    const { married: wed, start, steps } = u;
    const lasts = (at: number, days: number) => storyDays(at, now) < days;
    const after = (at: number, days: number) => storyAfter(at, days, now);
    if (wed !== undefined && lasts(wed, MOOD_DAYS.wedding)) good('love', 3, 'wedding', wed, after(wed, MOOD_DAYS.wedding));
    else if (steps.engaged !== undefined && lasts(steps.engaged, MOOD_DAYS.engaged)) good('excited', 3, 'engaged', steps.engaged, after(steps.engaged, MOOD_DAYS.engaged));
    else if (lasts(start, MOOD_DAYS.together)) good('excited', 2, 'together', start, after(start, MOOD_DAYS.together));
    if (mended && lasts(mended.at, MOOD_DAYS.madeUp)) good('happy', 2, 'made-up', mended.at, after(mended.at, MOOD_DAYS.madeUp));
    const back = lastOf('withdrawn');
    const filed = back ? [...u.log].reverse().find((e) => e.kind === 'filed' && e.at < back.at) : undefined;
    if (back && filed?.o === 'them' && lasts(back.at, MOOD_DAYS.tookBack)) good('sorry', 2, 'took-back', back.at, after(back.at, MOOD_DAYS.tookBack));
    // today's own: until the story day ends
    const midnight = storyDayEnd(now);
    const day = (at: number | undefined): at is number => at !== undefined && at <= now && storyDay(at) === today;
    const date = [steps.date1, steps.date2, steps.date3, bad ? undefined : lastOf('scene')?.at].find(day);
    if (date !== undefined) good('love', 2, 'date', date, midnight);
    const kept = lastOf('kept')?.at;
    if (day(kept)) good('happy', 2, 'kept', kept, midnight);
    const feast = [...u.log].reverse().find((e) => (e.kind === 'birthday' && e.ok) || (e.kind === 'anniversary' && e.o?.startsWith('kept-')))?.at;
    if (day(feast)) good('love', 3, 'birthday', feast, midnight);
    if (talkedOn(life, today, affectionTalkId(who))) good('love', 1, 'hug', dayStart(today, now), midnight);
  }
  // never past the end: making up in the street before a break-up does not leave an ex "happy: made up"
  // (owner 2026-12-18: Zoe, left over Max's truth, still wore the morning's make-up smile)
  if (sorryAt && !(was?.ended && was.ended.at > sorryAt) && storyDays(sorryAt, now) < MOOD_DAYS.madeUp) good('happy', 2, 'made-up', sorryAt, storyAfter(sorryAt, MOOD_DAYS.madeUp, now));
  const gift = [...mine].reverse().find((n) => n.kind === 'gift');
  if (gift?.o === 'loves') good(u ? 'love' : 'happy', 2, 'gift-loved', gift.at, gift.at + MOOD_MS.loved);
  else if (gift?.o === 'likes') good('happy', 1, 'gift-liked', gift.at, gift.at + MOOD_MS.liked);
  else if (gift?.o === 'dislikes') good('sulking', 1, 'gift-bad', gift.at, gift.at + MOOD_MS.disliked);

  // ── what their last texts said, when it was no anger
  if (anger === NO_ANGER) {
    const turns = theirTurns(threadOf(threads, who).msgs, now - MOOD_MS.warm, now);
    const t = turns[turns.length - 1];
    if (t && WARM_FACES.has(t.mood)) {
      const warm = turns.slice(-3).filter((x) => WARM_FACES.has(x.mood)).length;
      const love = !!u && (t.mood === 'love' || t.mood === 'moved' || t.mood === 'flustered');
      out.push({ mood: love ? 'love' : 'happy', strength: warm >= 2 ? 2 : 1, why: 'warm-texts', since: t.at, until: t.at + MOOD_MS.warm, fix: null, face: t.mood });
    } else if (t && now - t.at < TEXT_UPSET_MS && t.at > sorryAt) {
      const said = LAST_TEXT[t.mood];
      if (said) out.push({ mood: said[0], strength: 1, why: said[1], since: t.at, until: t.at + TEXT_UPSET_MS, fix: null, face: t.mood });
    }
  }

  // somebody barely known is not deeply anything (turned away over the texts all the same)
  return !u && !was && i.hearts < STRANGER_HEARTS ? out.map((c) => (c.strength > 1 && !c.decline ? { ...c, strength: 1 as const } : c)) : out;
}

/** The admin sandbox's "set" now, when the last one is a mood ('off:0' ends it). */
function setCause(i: MoodInput): MoodCause | null {
  const n = [...notesOf(i.notes, i.who, i.now)].reverse().find((x) => x.kind === 'set');
  if (!n) return null;
  const [mood, s] = n.o.split(':');
  const strength = Math.min(3, Math.max(0, Number(s) || 0)) as Strength;
  if (!(MOODS as readonly string[]).includes(mood) || mood === 'calm' || !strength) return null;
  const kind = mood as MoodKind;
  const upset = UPSET_MOODS.has(kind);
  return { mood: kind, strength, why: 'admin', since: n.at, until: null, fix: upset ? 'sorry' : null, ...(upset && strength >= 2 ? { decline: 'texts' as const } : {}) };
}

/** Cold texts in the middle of a quarrel are part of it: what it is about stays the reason (after it: the texts). */
const inIt = (c: MoodCause) => Number(!!c.decline && c.why === 'texts');

/**
 * Every cause found, what they feel most first: whoever turns the learner away does so whatever else is nice, then the
 * strongest, then the newest. The admin's "set" comes first until it is taken off or made up for.
 */
export function moodCauses(i: MoodInput): MoodCause[] {
  const list = causesOf(i).sort((a, b) => Number(!!b.decline) - Number(!!a.decline) || inIt(a) - inIt(b) || b.strength - a.strength || b.since - a.since);
  const set = setCause(i);
  return set && !notesOf(i.notes, i.who, i.now).some((n) => n.kind === 'sorry' && n.o === 'ok' && n.at >= set.since) ? [set, ...list] : list;
}

export const CALM_MOOD: PersonMood = { mood: 'calm', strength: 0, why: null, since: 0, until: null, fix: null, decline: null, face: 'neutral' };

/** How they feel about the learner now. */
export function personMood(i: MoodInput): PersonMood {
  const [c] = moodCauses(i);
  if (!c) return CALM_MOOD;
  return { ...c, decline: c.decline ?? null, face: plainFace(c.face && c.strength > 1 ? c.face : faceOf(c.mood, c.strength), i.who) };
}
