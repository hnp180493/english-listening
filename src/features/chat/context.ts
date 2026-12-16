// What the model is told about a person when the learner texts them (docs/chat.md): their brief (./personas, or a
// Westbay person's role and tie), the learner's character, the friendship, where a courtship stands, the children,
// what the learner learned about them in the stories and what they remember about the learner, the last things that
// happened between the two, and the time of day. Read from the stored town (progress, life) at send time.

import type { ChatContext, ChatRelation } from '../../core/chat/prompt';
import { CITY_PEOPLE, cityPerson } from '../../core/town/cityPeople';
import { clockMinutes } from '../../core/town/clockMath';
import { gameNow } from '../../core/town/gameClock';
import { befriendable, friendView } from '../../core/town/friendship';
import { kidAge, kidsOf, relationsOf, type LifeEvent, type TownLife, type Union } from '../../core/town/life';
import { episodeProgress, knowsFact, type TownProgress } from '../../core/town/progress';
import { isEpisodeFinished } from '../../core/town/episodes';
import { residentArc } from '../../data/stories';
import { suitorOf } from '../../data/romance';
import { TOWN_PLACES, townPlace } from '../../data/town';
import { PERSONAS, type PersonaStage } from './personas';

const DAY_MS = 86_400_000;

/** A person's name ('' for nobody known). */
export function chatName(who: string): string {
  return townPlace(who)?.resident ?? cityPerson(who)?.name ?? '';
}

/** The newest union with this person (null: never courted). */
function unionWith(life: TownLife, who: string, now: number): Union | null {
  const all = relationsOf(life, now).unions.filter((u) => u.who === who);
  return all.length ? all[all.length - 1] : null;
}

function relationOf(u: Union | null): ChatRelation {
  if (!u) return 'none';
  return u.stage === 'over' ? 'ex' : u.stage;
}

const ago = (at: number, now: number): string => {
  const d = Math.floor((now - at) / DAY_MS);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
};

/** Whom the jealousy was about and why ('' when the book does not say). */
function jealousOf(e: LifeEvent): string {
  const other = e.other ? chatName(e.other) : '';
  if (!other) return '';
  return e.o === 'gift' ? `: the learner gave ${other} a gift` : e.o === 'outing' ? `: the learner took a trip to Westbay with ${other}` : ` of ${other}`;
}

/** One event between the two, in a few English words (null: not worth telling the model). */
function eventLine(e: LifeEvent, now: number): string | null {
  const when = ago(e.at, now);
  switch (e.kind) {
    case 'dating':
      return `started dating ${when}`;
    case 'date1':
    case 'date2':
    case 'date3':
      return `went on a date ${when}`;
    case 'engaged':
      return `got engaged ${when}`;
    case 'married':
      return `got married ${when}`;
    case 'quarrel':
      if (e.o === 'home') return `the learner led you by the hand into their house ${when} without telling you where you were going; it scared you, you wondered what they were after, and ${e.ok ? 'they said sorry and you stayed' : 'you did not like their answer and went home'}`;
      return e.ok ? `had a small quarrel ${when} and made up` : `had a quarrel ${when}`;
    case 'cold':
      return `you were a bit cold and distant ${when}`;
    case 'apology':
      return `the learner apologised ${when}`;
    case 'kept':
      return `met up as planned ${when}`;
    case 'missed':
      return `the learner missed a meeting with you ${when}`;
    case 'jealous':
      return `you felt a little jealous ${when}${jealousOf(e)}`;
    case 'talked-out':
      return `talked the jealousy through ${when}`;
    case 'birthday':
      return e.ok ? `the learner remembered your birthday ${when}` : `the learner forgot your birthday ${when}`;
    case 'anniversary':
      return e.o?.startsWith('kept') ? `celebrated your wedding anniversary ${when}` : `the learner forgot your anniversary ${when}`;
    case 'separated':
      return `you moved out for a while ${when}`;
    case 'mediation':
      return `a friend helped you two talk ${when}`;
    case 'reconcile':
      return `talked again as friends ${when}`;
    case 'broke-up':
      return `broke up ${when}`;
    default:
      return null;
  }
}

function recentLines(u: Union | null, now: number): string[] {
  if (!u) return [];
  const steps = Object.entries(u.steps).map(([kind, at]) => ({ kind, at, who: u.who }) as LifeEvent);
  const all = [...steps, ...u.log, ...(u.ended ? [{ kind: u.ended.how === 'divorced' ? 'filed' : 'broke-up', at: u.ended.at, who: u.who } as LifeEvent] : [])]
    .filter((e) => typeof e.at === 'number' && e.at <= now && now - e.at <= 45 * DAY_MS)
    .sort((a, b) => b.at - a.at);
  const out: string[] = [];
  for (const e of all) {
    const line = eventLine(e, now);
    if (line && !out.includes(line)) out.push(line);
    if (out.length >= 5) break;
  }
  return out;
}

function kidsWith(life: TownLife, who: string, now: number): ChatContext['kids'] {
  const unions = relationsOf(life, now).unions;
  const mine = new Set(unions.filter((u) => u.who === who).map((u) => u.id));
  const first = unions[0];
  return kidsOf(life)
    .filter(({ kid }) => (kid.union ? mine.has(kid.union) : first?.who === who))
    .map(({ kid }) => ({ name: kid.name, gender: kid.gender, age: kidAge(kid.born, now) }));
}

/**
 * "evening": the part of the day the TOWN is in, from its game clock (the light the learner sees there: a partner does not
 * say "good morning" to a town at night). Only the game clock: the weekday of the real calendar would not match the game.
 */
export function whenLine(_now: number, gameMs: number = gameNow(_now)): string {
  const h = clockMinutes(gameMs) / 60;
  return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'night';
}

/** The court step the book records for a scene of `who`'s route (confession, the first dates, proposal, vows), if any. */
function stepOfScene(who: string, sceneId: string): string | null {
  const s = suitorOf(who);
  if (!s) return null;
  if (s.confess.id === sceneId) return 'dating';
  const d = s.dates.findIndex((x) => x.id === sceneId);
  if (d >= 0) return (['date1', 'date2', 'date3'] as const)[d] ?? null;
  if (s.proposal.id === sceneId) return 'engaged';
  if (s.vows.id === sceneId) return 'married';
  return null;
}

/**
 * Whether the learner has played this scene of `who`'s route, in any courtship with them: its court step in the book,
 * or a 'scene' event with its id (later dates, after-story chapters), as core/town/cg.ts reads "seen".
 */
export function scenePlayed(life: TownLife, who: string, sceneId: string): boolean {
  const step = stepOfScene(who, sceneId);
  if (step) {
    if (life.court[who]?.[step as keyof (typeof life.court)[string]]) return true;
    if (Object.values(life.events).some((e) => e.kind === step && e.who === who)) return true;
  }
  return Object.values(life.events).some((e) => (e.kind as string) === 'scene' && e.who === who && e.o === sceneId);
}

/** Whether the learner has reached a point of their story with `who`: an episode heard to the end, or a route scene played. */
export function reached(progress: TownProgress, life: TownLife, who: string, id: string): boolean {
  return isEpisodeFinished(episodeProgress(progress, id)) || scenePlayed(life, who, id);
}

/** The facts that hold now (./personas stages): each stage whose `from` was reached and whose `until` was not. */
export function stageFacts(stages: readonly PersonaStage[] | undefined, progress: TownProgress, life: TownLife, who: string): string[] {
  const at = (id: string) => reached(progress, life, who, id);
  return (stages ?? []).filter((s) => (!s.from || at(s.from)) && (!s.until || !at(s.until))).map((s) => s.text);
}

/** Everyone else in the town and Westbay, "Name (place or job)" (Vietnamese notes, as the persona's ties are). */
export function peopleAround(who: string): string[] {
  return [
    ...TOWN_PLACES.filter((p) => p.id !== who && p.resident).map((p) => `${p.resident} (${p.name})`),
    ...CITY_PEOPLE.filter((p) => p.id !== who).map((p) => `${p.name} (${p.role}, Westbay)`),
  ];
}

/** The learner's relationships with people other than `who`, newest union per person ("dating Emma", "used to date Mia"). */
export function tiesBesides(life: TownLife, who: string, now: number): string[] {
  const last = new Map<string, Union>();
  for (const u of relationsOf(life, now).unions) if (u.who !== who) last.set(u.who, u);
  const words: Record<Union['stage'], string> = { dating: 'dating', engaged: 'engaged to', married: 'married to', separated: 'separated from', over: 'used to date' };
  return [...last.values()].map((u) => `${words[u.stage]} ${chatName(u.who) || u.who}`);
}

/** How close the learner is to the others, by hearts, closest first; a mere acquaintance is left out. */
const CLOSENESS: readonly { from: number; words: string }[] = [
  { from: 10, words: 'as close as friends can be with' },
  { from: 7, words: 'close friends with' },
  { from: 5, words: 'good friends with' },
  { from: 3, words: 'friends with' },
];

/**
 * The learner's friendships with people other than `who`, one entry per level ("close friends with Emma, Zoe"): what a
 * partner may be jealous or worried about (owner 2026-12-16: "còn mức độ thân thiết thì sao?"). Somebody they are with
 * now is in `tiesBesides` already.
 */
export function friendsBesides(progress: TownProgress, life: TownLife, who: string, now: number): string[] {
  const taken = new Set(relationsOf(life, now).unions.filter((u) => u.stage !== 'over').map((u) => u.who));
  const ids = [...TOWN_PLACES.map((p) => p.id), ...CITY_PEOPLE.map((p) => p.id).filter(befriendable)].filter((id) => id !== who && !taken.has(id) && chatName(id));
  const level = (id: string) => CLOSENESS.findIndex((c) => friendView(progress, id).hearts >= c.from);
  return CLOSENESS.map((c, k) => ({ c, names: ids.filter((id) => level(id) === k).map(chatName) }))
    .filter((g) => g.names.length)
    .map((g) => `${g.c.words} ${g.names.join(', ')}`);
}

/** Everything the model hears about `who` (null: nobody the learner can text). */
export function buildChatContext(who: string, progress: TownProgress, life: TownLife, now: number): ChatContext | null {
  const name = chatName(who);
  if (!name) return null;
  const city = townPlace(who) ? undefined : cityPerson(who);
  const brief = PERSONAS[who];
  const base = brief?.persona ?? (city ? `${city.name}, who lives in Westbay, the city near the town. Job and ties (notes in Vietnamese): ${city.role}. ${city.tie} Friendly, natural, texts casually.` : `${name}, a resident of the town.`);
  // only what the learner has reached (./personas stages: episodes heard, route scenes played): a sentence each
  const persona = [base, ...stageFacts(brief?.stages, progress, life, who)].join(' ');
  const union = unionWith(life, who, now);
  const relation = relationOf(union);
  const hearts = friendView(progress, who).hearts;
  const close = relation === 'married' || relation === 'engaged' || ((relation === 'dating' || relation === 'none') && hearts >= 8);
  const secret = brief?.secret && close ? brief.secret : undefined;
  const facts = (residentArc(who)?.facts ?? []).filter((f) => f.vi.trim() && knowsFact(progress, f.id));
  return {
    who,
    name,
    persona,
    ...(secret ? { secret } : {}),
    player: { name: life.profile?.name ?? '', gender: life.profile?.gender ?? null },
    hearts,
    relation,
    kids: kidsWith(life, who, now),
    known: facts.filter((f) => !f.id.startsWith('you:')).map((f) => f.vi),
    people: peopleAround(who),
    ties: [...tiesBesides(life, who, now), ...friendsBesides(progress, life, who, now)],
    remembers: facts.filter((f) => f.id.startsWith('you:')).map((f) => f.vi),
    recent: recentLines(union, now),
    when: whenLine(now),
  };
}
