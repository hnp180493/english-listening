// "Ghen và cả thị trấn biết chuyện" (docs/marriage-plan.md §5, milestone M2): the town READS the learner's book of
// married life (./life events, counted by relationsOf) and talks about what is in it. Pure: no storage, nothing new is
// kept. A line that speaks of a thing is only ever said when that thing is in the book, and only by somebody who can
// know it (./drama heardBy: the one it is about and the third person in it at once, family and the town a day later;
// the whole town at once for a wedding, a remarriage, a divorce). The learner overhearing the town's first talk of it
// on a bench (a gossip scene: id `oh-g-…`) brings that day forward for the two who talked and their canon friends.
//
// Where it is heard (content: data/gossip/):
// - a bench ("Ngồi xuống nghe"): a gossip scene about the newest story not overheard yet;
// - Bay FM: only what is public and touches Westbay (a wedding, a remarriage, a divorce with somebody of Westbay; or
//   Tom's, since Marcus is his pen friend); never jealousy, never a separation;
// - the street ("Gặp trên đường"): the line before the talk, when the resident met is a friend or relative of the
//   learner's partner or ex: glad, relieved, worried, or on their friend's side (RELATIVES, data/townFriends.ts);
// - a greeting when the learner stops by a resident: the wedding week (everybody), and after a separation or a divorce
//   (a friend of the ex on their friend's side; anybody else neutral);
// - the week's get-together: one line of the host's.
// Sides fade: a friend leans to the ex for 14 days, family for 30, then everybody is neutral again (§5).

import { cityPerson } from './cityPeople';
import { RELATIVES } from './drama';
import { storyDays } from './storyClock';
import { relationsOf, type TownLife, type Union } from './life';
import type { ListenScene, SceneQuestion } from './sceneTypes';
import { CAST_VOICES } from './voices';
import { closeFriendsOf } from '../../data/townFriends';
import { townPlace } from '../../data/town';
import { tr } from '../../i18n';


/** What the town can talk about: one thing that happened, read from the book. */
export type StoryKind = 'together' | 'again' | 'wedding' | 'remarried' | 'gift' | 'outing' | 'separated' | 'divorced' | 'two';

export interface LifeStory {
  /** `<code>-<who>-<at in base 36>`: the same on every machine (the book's ids are made of content). */
  id: string;
  kind: StoryKind;
  /** The partner (or ex) it is about. */
  who: string;
  /** The third person: who was given the present, who went up to Westbay, who else the learner is seeing ('two'). */
  other?: string;
  at: number;
  /** When it stopped being true (back together, the separation mended, the divorce…); Infinity while it is. */
  until: number;
  /** A divorce: the learner filed it. */
  byYou?: boolean;
  /** The learner's role in it, for the lines: 'partner' (dating), 'spouse', 'ex'. */
  role: 'partner' | 'spouse' | 'ex';
}

const CODE: Readonly<Record<StoryKind, string>> = { together: 't', again: 'a', wedding: 'w', remarried: 'r', gift: 'g', outing: 'o', separated: 's', divorced: 'd', two: 'b' };
/** Public things: the whole town knows at once (the wedding was on the plaza; a divorce is filed at the registry). */
const PUBLIC: ReadonlySet<StoryKind> = new Set(['wedding', 'remarried', 'divorced']);

const storyId = (kind: StoryKind, who: string, at: number) => `${CODE[kind]}-${who}-${at.toString(36)}`;

/** Every story in the book at `now`, oldest first. */
export function lifeStories(life: TownLife, now: number): LifeStory[] {
  const rel = relationsOf(life, now);
  const out: LifeStory[] = [];
  const endOf = (u: Union) => u.ended?.at ?? Infinity;
  rel.unions.forEach((u, i) => {
    const before = rel.unions.slice(0, i).filter((p) => p.who === u.who && p.stage === 'over');
    const add = (kind: StoryKind, at: number, until: number, role: LifeStory['role'], extra: Partial<LifeStory> = {}) => {
      if (at <= now) out.push({ id: storyId(kind, u.who, at), kind, who: u.who, at, until, role, ...extra });
    };
    add(before.length > 0 ? 'again' : 'together', u.start, endOf(u), 'partner');
    // seeing somebody else as well (docs/marriage-plan.md M5): told about the one courted first, {other} the newer one
    for (const p of rel.unions.slice(0, i)) {
      if (p.who === u.who || p.start > u.start || endOf(p) <= u.start || p.steps.engaged !== undefined) continue;
      if (u.start <= now) out.push({ id: storyId('two', p.who, u.start), kind: 'two', who: p.who, other: u.who, at: u.start, until: Math.min(endOf(p), endOf(u)), role: 'partner' });
    }
    if (u.married !== undefined) add(before.some((p) => p.ended?.how === 'divorced') ? 'remarried' : 'wedding', u.married, endOf(u), 'spouse');
    for (let k = 0; k < u.log.length; k++) {
      const e = u.log[k];
      if (e.kind === 'jealous' && e.other && (e.o === 'gift' || e.o === 'outing')) {
        add(e.o, e.at, endOf(u), u.married !== undefined && e.at >= u.married ? 'spouse' : 'partner', { other: e.other });
      }
      if (e.kind === 'separated') {
        const mended = u.log.slice(k + 1).find((x) => x.kind === 'withdrawn' || (x.kind === 'mediation' && x.ok));
        add('separated', e.at, Math.min(mended?.at ?? Infinity, endOf(u)), 'spouse');
      }
    }
    if (u.ended?.how === 'divorced') {
      const back = rel.unions.slice(i + 1).find((p) => p.who === u.who);
      add('divorced', u.ended.at, back?.start ?? Infinity, 'ex', { byYou: u.ended.by === 'you' });
    }
  });
  return out.sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
}

/** The id of the gossip scene about a story (fits town-progress's daily set `heard`: ≤ 40, lower case). */
export const gossipId = (s: Pick<LifeStory, 'id'>) => `oh-g-${s.id}`;

/**
 * The two residents a bench's gossip reaches first (place ids): its partner's friends first, never the people in it.
 * They are not the ones heard: two neighbours nobody has met say it (GOSSIPERS), because a line with a name picked at
 * run time can have no clip and a resident is never heard in another voice (owner, 2026-12-17: "nhân vật cũ phải nói
 * giọng cũ").
 */
export function gossipPair(s: LifeStory, current: string | null): [string, string] {
  const no = new Set([s.who, s.other, current, 'player']);
  const residents = Object.keys(CAST_VOICES).filter((id) => !no.has(id));
  const friends = closeFriendsOf(s.who).filter((id) => residents.includes(id));
  const rest = residents.filter((id) => !friends.includes(id));
  const order = [...rotate(friends, hash(s.id)), ...rotate(rest, hash(`${s.id}/`))];
  return [order[0], order[1]];
}

/** Whether `p` knows a story at `now` (`heard`: the scene ids the learner has overheard lately). */
export function knowsStory(p: string, s: LifeStory, now: number, heard: ReadonlySet<string> = new Set(), current: string | null = null): boolean {
  if (now < s.at) return false;
  if (p === s.who || p === s.other || PUBLIC.has(s.kind)) return true;
  // family and the town a (story) day later (./drama heardBy)
  if (storyDays(s.at, now) >= 1) return true;
  if (!heard.has(gossipId(s))) return false;
  const pair = gossipPair(s, current);
  return pair.includes(p) || pair.some((q) => closeFriendsOf(q).includes(p));
}

/** Story days (./storyClock: game days) a story stays news, by where it is talked of. */
export const NEWS_DAYS = { bench: 10, wedding: 7, radio: 2, glad: 7, friendSide: 14, familySide: 30 } as const;

const news = (s: LifeStory, now: number, days: number) => now >= s.at && now < s.until && storyDays(s.at, now) < days;
const newest = (list: LifeStory[]) => [...list].sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1));

// ───────────────────────── a bench ─────────────────────────

/** The story a bench's gossip is about now: the newest one still news and not overheard lately, or null. */
export function benchStory(life: TownLife, now: number, recent: ReadonlySet<string>): LifeStory | null {
  const fit = lifeStories(life, now).filter((s) => {
    if (recent.has(gossipId(s))) return false;
    if (s.kind === 'separated') return news(s, now, Infinity);
    return news(s, now, s.kind === 'wedding' || s.kind === 'remarried' ? NEWS_DAYS.wedding : NEWS_DAYS.bench);
  });
  return newest(fit)[0] ?? null;
}

// ───────────────────────── the words filled in ─────────────────────────

/** Somebody's name as the lines say it. */
export function nameOf(id: string): string {
  return townPlace(id)?.resident ?? cityPerson(id)?.name ?? id;
}

/** The learner's role in a story as a word: English for the line, Vietnamese (through tr) for its meaning. */
const MATE: Readonly<Record<LifeStory['role'], Record<'male' | 'female', { en: string; vi: string }>>> = {
  partner: { male: { en: 'boyfriend', vi: 'bạn trai' }, female: { en: 'girlfriend', vi: 'bạn gái' } },
  spouse: { male: { en: 'husband', vi: 'chồng' }, female: { en: 'wife', vi: 'vợ' } },
  ex: { male: { en: 'ex-husband', vi: 'chồng cũ' }, female: { en: 'ex-wife', vi: 'vợ cũ' } },
};

export interface StoryWords {
  en: Record<string, string>;
  vi: Record<string, string>;
}

/** The values a story's lines fill in: {name}, {other}, {mate}. `gender`: the learner's. */
export function storyWords(s: LifeStory, gender: 'male' | 'female'): StoryWords {
  const name = nameOf(s.who);
  const other = s.other ? nameOf(s.other) : '';
  const mate = MATE[s.role][gender];
  return { en: { name, other, mate: mate.en }, vi: { name, other, mate: tr(mate.vi) } };
}

/** `{key}` replaced by its value. */
export function fillIn(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (Object.hasOwn(values, k) ? values[k] : m));
}

/** A meaning: looked up in the interface language first, then filled. */
const meaning = (vi: string, w: StoryWords) => fillIn(tr(vi), w.vi);

/** A gossip scene as written (data/gossip/bench.ts): two speakers by position, {name} / {other} / {mate} to fill. */
export interface GossipScene {
  kind: StoryKind;
  level: 1 | 2 | 3;
  /** Vietnamese, shown after listening. */
  title: string;
  lines: readonly { by: 0 | 1; text: string; vi: string }[];
  gist: SceneQuestion;
  detail?: SceneQuestion;
}

const question = (q: SceneQuestion, w: StoryWords): SceneQuestion => ({
  q: meaning(q.q, w),
  options: [meaning(q.options[0], w), meaning(q.options[1], w), meaning(q.options[2], w)],
  answer: q.answer,
});

/** Who is heard gossiping on a bench (sceneTypes SCENE_VOICES), by the scene's speaker 0 / 1. */
export const GOSSIPERS = ['neighbour-f', 'neighbour-m'] as const;

/** The gossip scene a bench plays about a story: one of its kind's, the same for that story every time. */
export function gossipScene(s: LifeStory, list: readonly GossipScene[], gender: 'male' | 'female'): ListenScene | null {
  const own = list.filter((g) => g.kind === s.kind);
  if (own.length === 0) return null;
  const g = own[hash(s.id) % own.length];
  const w = storyWords(s, gender);
  return {
    id: gossipId(s),
    kind: 'overheard',
    title: meaning(g.title, w),
    scene: tr('Hai người hàng xóm đang nói chuyện ngay gần đó.'),
    level: g.level,
    lines: g.lines.map((l) => ({ who: GOSSIPERS[l.by], text: fillIn(l.text, w.en), vi: meaning(l.vi, w) })),
    gist: question(g.gist, w),
    ...(g.detail ? { detail: question(g.detail, w) } : {}),
  };
}

// ───────────────────────── Bay FM ─────────────────────────

/** A Bay FM item as written (data/gossip/radio.ts): Marcus's lines, {name} / {mate} to fill. */
export interface RadioLife {
  kind: 'wedding' | 'remarried' | 'divorced';
  lines: readonly { text: string; vi: string }[];
}

/** Whether a story touches Westbay: its partner is of Westbay, or it is Tom's (Marcus's pen friend: docs/city.md §7). */
export const touchesWestbay = (s: LifeStory) => !!cityPerson(s.who) || s.who === 'board';

/** What Bay FM can read about the learner now: public stories touching Westbay, fresh (two days), newest first. */
export function radioStories(life: TownLife, now: number): LifeStory[] {
  return newest(lifeStories(life, now).filter((s) => (s.kind === 'wedding' || s.kind === 'remarried' || s.kind === 'divorced') && touchesWestbay(s) && news(s, now, NEWS_DAYS.radio)));
}

/** A story as a news item for the next bulletin: `life-<story id>` (./radioNews queueRadioNews). */
export function radioItem(s: LifeStory, list: readonly RadioLife[], gender: 'male' | 'female'): { id: string; lines: { text: string; vi: string }[] } | null {
  const own = list.filter((r) => r.kind === s.kind);
  if (own.length === 0) return null;
  const r = own[hash(s.id) % own.length];
  const w = storyWords(s, gender);
  return { id: `life-${s.id}`, lines: r.lines.map((l) => ({ text: fillIn(l.text, w.en), vi: meaning(l.vi, w) })) };
}

// ───────────────────────── a friend's or relative's side ─────────────────────────

/** How somebody close to the partner (or ex) feels about the learner now. */
export type Mood = 'glad' | 'relieved' | 'worried' | 'sided';

/** Family of somebody (./drama RELATIVES). */
const familyOf = (id: string): readonly string[] => RELATIVES[id] ?? [];

/**
 * What a friend or relative of the learner's partner (or ex) feels now, from the newest story that is still news:
 * glad (a new couple, a wedding: 7 days), relieved (back together, remarried: 7 days), worried (a separation going on),
 * on their friend's side (a divorce: friends 14 days, family 30). Null for anybody else, for the people in the story,
 * and for the learner's current partner.
 */
export function moodOf(p: string, life: TownLife, now: number, heard: ReadonlySet<string> = new Set()): { story: LifeStory; mood: Mood } | null {
  const current = relationsOf(life, now).current?.who ?? null;
  if (p === current) return null;
  for (const s of newest(lifeStories(life, now))) {
    if (p === s.who || p === s.other) continue;
    const family = familyOf(s.who).includes(p);
    if (!family && !closeFriendsOf(s.who).includes(p)) continue;
    if (!knowsStory(p, s, now, heard, current)) continue;
    const mood: Mood | null =
      (s.kind === 'together' || s.kind === 'wedding') && news(s, now, NEWS_DAYS.glad) ? 'glad'
      : (s.kind === 'again' || s.kind === 'remarried') && news(s, now, NEWS_DAYS.glad) ? 'relieved'
      : s.kind === 'separated' && news(s, now, Infinity) ? 'worried'
      : s.kind === 'divorced' && news(s, now, family ? NEWS_DAYS.familySide : NEWS_DAYS.friendSide) ? 'sided'
      : null;
    if (mood) return { story: s, mood };
  }
  return null;
}

/** A street line as written (data/gossip/street.ts): Vietnamese, {who} (the resident met) and {name} (their friend). */
export interface StreetLife {
  mood: Mood;
  text: string;
}

/** The line before a street talk with `placeId`, when they feel something about the learner's story; else null. */
export function streetLifeLine(placeId: string, life: TownLife, now: number, list: readonly StreetLife[], heard: ReadonlySet<string> = new Set(), seed = 0): string | null {
  const m = moodOf(placeId, life, now, heard);
  if (!m) return null;
  const own = list.filter((l) => l.mood === m.mood);
  if (own.length === 0) return null;
  const line = own[Math.abs(Math.floor(seed)) % own.length];
  return fillIn(tr(line.text), { who: nameOf(placeId), name: nameOf(m.story.who) });
}

// ───────────────────────── greetings ─────────────────────────

/**
 * A resident's two greetings about the learner's life (data/gossip/greetings.ts), in their own Gemini voice: `glad`
 * in the wedding week; `after` while the learner is separated or for 14 days after a divorce: on their friend's side
 * when `sided` (said only to the ex of a canon friend), neutral otherwise (said to anybody separated or divorced).
 */
export interface LifeGreeting {
  placeId: string;
  slot: 'glad' | 'after';
  sided?: boolean;
  /** `<placeId>-hi-l1` (glad) / `-l2` (after). */
  id: string;
  text: string;
  vi: string;
}

/** The greeting slot a resident has about the learner's life now, or null (then their usual greetings). */
export function greetingSlot(p: string, life: TownLife, now: number, sided: boolean): 'glad' | 'after' | null {
  const current = relationsOf(life, now).current?.who ?? null;
  if (p === current) return null;
  for (const s of newest(lifeStories(life, now))) {
    if (p === s.who || p === s.other) continue;
    if ((s.kind === 'wedding' || s.kind === 'remarried') && news(s, now, NEWS_DAYS.glad)) return 'glad';
    const after = (s.kind === 'separated' && news(s, now, Infinity)) || (s.kind === 'divorced' && news(s, now, NEWS_DAYS.friendSide));
    if (!after || !knowsStory(p, s, now, new Set(), current)) continue;
    if (!sided || closeFriendsOf(s.who).includes(p)) return 'after';
  }
  return null;
}

/** The life greeting `p` says now, from the written ones; null when none fits. */
export function lifeGreeting(p: string, life: TownLife, now: number, list: readonly LifeGreeting[]): LifeGreeting | null {
  for (const g of list) {
    if (g.placeId !== p) continue;
    if (greetingSlot(p, life, now, !!g.sided) === g.slot) return g;
  }
  return null;
}

// ───────────────────────── the week's get-together ─────────────────────────

/** What a host's line at their get-together is about. */
export type HostKind = 'together' | 'wedding' | 'separated' | 'divorced';

/** A host's line as written (data/gossip/hosts.ts): spoken in the scene in the browser's voice; {name} / {mate}. */
export interface HostLine {
  host: string;
  kind: HostKind;
  text: string;
  vi: string;
}

const HOST_KIND: Readonly<Record<StoryKind, HostKind | null>> = { together: 'together', again: null, wedding: 'wedding', remarried: 'wedding', separated: 'separated', divorced: 'divorced', gift: null, outing: null, two: null };

/** The story a host mentions at this week's get-together, or null (never the host's own, never the current partner's). */
export function hostStory(host: string, life: TownLife, now: number): LifeStory | null {
  const current = relationsOf(life, now).current?.who ?? null;
  if (host === current) return null;
  for (const s of newest(lifeStories(life, now))) {
    if (s.who === host || s.other === host) continue;
    const k = HOST_KIND[s.kind];
    if (!k || !knowsStory(host, s, now, new Set(), current)) continue;
    if (k === 'separated' ? news(s, now, Infinity) : news(s, now, k === 'divorced' ? NEWS_DAYS.friendSide : NEWS_DAYS.glad)) return s;
  }
  return null;
}

/** The host's line about it, filled (who: the host), or null. */
export function hostLine(host: string, life: TownLife, now: number, list: readonly HostLine[], gender: 'male' | 'female'): { who: string; text: string; vi: string } | null {
  const s = hostStory(host, life, now);
  if (!s) return null;
  const line = list.find((l) => l.host === host && l.kind === HOST_KIND[s.kind]);
  if (!line) return null;
  const w = storyWords(s, gender);
  return { who: host, text: fillIn(line.text, w.en), vi: meaning(line.vi, w) };
}

// ───────────────────────── small helpers ─────────────────────────

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function rotate<T>(list: readonly T[], by: number): T[] {
  if (list.length === 0) return [];
  const k = by % list.length;
  return [...list.slice(k), ...list.slice(0, k)];
}
