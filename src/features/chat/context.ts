// What the model is told about a person when the learner texts them (docs/chat.md): their brief (./personas, or a
// Westbay person's role and tie), the learner's character, the friendship, where a courtship stands, the children,
// what the learner learned about them in the stories and what they remember about the learner, the last things that
// happened between the two, and the time of day. Read from the stored town (progress, life) at send time.

import { feelingOf } from '../../core/chat/moodPrompt';
import { coldTrail } from '../../core/chat/upset';
import { gameAgo, gameAgoAt } from '../../core/chat/ago';
import type { ChatContext, ChatRelation } from '../../core/chat/prompt';
import { dailyOf, type Daily } from '../../core/chat/daily';
import { CITY_PEOPLE, cityPerson } from '../../core/town/cityPeople';
import { loadTownCity } from '../../core/town/cityStore';
import { loadTownJobs } from '../../core/town/jobsStore';
import { clockMinutes, GAME_DAY_MS } from '../../core/town/clockMath';
import { gameNow } from '../../core/town/gameClock';
import { storyDaysOld, storyIndex } from '../../core/town/storyClock';
import { confrontPartOf } from '../../data/romance/confront';
import { befriendable, friendView } from '../../core/town/friendship';
import { kidAge, kidsOf, relationsOf, type LifeEvent, type TownLife, type Union } from '../../core/town/life';
import { episodeProgress, knowsFact, type TownProgress } from '../../core/town/progress';
import { isEpisodeFinished } from '../../core/town/episodes';
import { residentArc } from '../../data/stories';
import { suitorOf } from '../../data/romance';
import { suitorScenes, type RomanceScene } from '../../core/town/romanceTypes';
import { TOWN_PLACES, townPlace } from '../../data/town';
import { firstSceneOf, talkPlace } from './access';
import { BONDS } from './bonds';
import { HAPPENINGS, OWN } from './days';
import type { TalkTask } from '../../core/chat/task';
import { PERSONAS, type PersonaStage } from './personas';
import { styleOf } from './styles';
import { breakupNote, lastBreakup } from '../../core/town/breakup';
import { liveMaxClock } from '../../core/town/maxClock';
import { D3_DAYS, d3Pending, exposedOther, leftOverExposure, maxChatNote, nameOfPerson, ZOE } from '../../core/town/maxDrama';
import { personMood } from '../../core/town/mood';
import { loadMoodNotes } from '../../core/town/moodStore';
import { marriedLife, sceneMemory } from '../../core/town/romance';
import { scenePath } from '../../core/town/romanceBranch';
import { loadChatThreads } from '../../core/chat/store';
import { saidAt, threadOf } from '../../core/chat/threads';
import type { ChatThreads } from '../../core/chat/types';
import type { MoodNotes } from '../../core/town/moodNotes';
import type { MaxClock } from '../../core/town/maxDrama';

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

/** Whom the jealousy was about and why ('' when the book does not say). */
function jealousOf(e: LifeEvent): string {
  const other = e.other ? chatName(e.other) : '';
  if (!other) return '';
  return e.o === 'gift' ? `: the learner gave ${other} a gift` : e.o === 'outing' ? `: the learner took a trip to Westbay with ${other}` : ` of ${other}`;
}

/** One event between the two, in a few English words (null: not worth telling the model). */
function eventLine(e: LifeEvent, now: number): string | null {
  const when = gameAgoAt(e.at, now);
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

/** What of Westbay is behind the learner, by id: its scenes heard to the end ('ct-tess-2') and its jobs done ('job-okafor3'). */
export type HeardInCity = Readonly<Record<string, unknown>>;
const heardNow = (): HeardInCity => ({ ...loadTownCity().heard, ...loadTownJobs().done });

/** Whether the learner has reached a point of their story with `who`: an episode or a Westbay scene heard to the end, a job of Westbay done, or a route scene played. */
export function reached(progress: TownProgress, life: TownLife, who: string, id: string, heard: HeardInCity = {}): boolean {
  if (Object.hasOwn(heard, id)) return true;
  // (a scene of somebody else's route counts for whoever it touched: Max is told of Zoe's confession)
  const of = id.split('-')[0];
  return isEpisodeFinished(episodeProgress(progress, id)) || scenePlayed(life, suitorOf(of) ? of : who, id);
}

/** Scenes told at most (the first words between the two, then the newest), and how long one may be. */
const MOMENTS = 5;
const MOMENT_MAX = 380;

/**
 * The scenes of their courtship and marriage the learner has played, in Vietnamese as written (title, setting, what
 * happens in it): the confession and the newest. Before 2026-12-16 the model heard only "went on a date 2 days ago", and
 * a partner asked about their own story denied it (Zoe: "I never dated Max", said after he walked in on the confession).
 */
export function sharedMoments(life: TownLife, who: string): string[] {
  const s = suitorOf(who);
  if (!s) return [];
  const daily = new Set(s.daily.map((d) => d.id));
  const played = suitorScenes(s).filter((x) => !daily.has(x.id) && scenePlayed(life, who, x.id));
  const told = played.length > MOMENTS ? [played[0], ...played.slice(1 - MOMENTS)] : played;
  const flags = sceneMemory(life, who, Date.now());
  const picks = Object.fromEntries(Object.entries(life.choices).map(([key, c]) => [key, c.o]));
  const text = (x: RomanceScene) => {
    // (a scene an option ended early stops there: what was written after it never happened)
    const path = scenePath(x, picks, flags);
    const last = path.ended ? Math.max(-1, ...path.items.map((it) => it.at ?? -1)) : Infinity;
    const seen = x.lines.filter((l, i) => i <= last && l.who === 'narr' && !l.if && !l.unless && !('ifEx' in l) && !('unlessEx' in l)).map((l) => l.vi);
    return [`${x.title}:`, x.scene, ...seen].join(' ').replaceAll('{name}', life.profile?.name ?? 'the learner').replaceAll('{kid}', 'the baby').slice(0, MOMENT_MAX);
  };
  return told.map(text);
}

/** The facts that hold now (./personas stages): each stage whose `from` was reached and whose `until` was not, its `if` / `unless` flags as the route remembers, its `while` as the two are now. */
export function stageFacts(stages: readonly PersonaStage[] | undefined, progress: TownProgress, life: TownLife, who: string, heard: HeardInCity = {}, now: number = Date.now()): string[] {
  const relation = relationOf(unionWith(life, who, now));
  const holds = (s: PersonaStage) => !s.while || relation === 'married' || (s.while === 'together' && (relation === 'dating' || relation === 'engaged'));
  const at = (id: string) => reached(progress, life, who, id, heard);
  const memories = new Map<string, ReadonlySet<string>>();
  const has = (flag: string) => {
    const of = suitorOf(flag.split('-')[0]) ? flag.split('-')[0] : who;
    if (!memories.has(of)) memories.set(of, sceneMemory(life, of, Date.now()).flags);
    return memories.get(of)!.has(flag);
  };
  return (stages ?? []).filter((s) => (!s.from || at(s.from)) && (!s.until || !at(s.until)) && (!s.if || has(s.if)) && (!s.unless || !has(s.unless)) && holds(s)).map((s) => s.text);
}

/** Everyone else in the town and Westbay, "Name (place or job)" (Vietnamese notes, as the persona's ties are). */
export function peopleAround(who: string): string[] {
  return [
    ...TOWN_PLACES.filter((p) => p.id !== who && p.resident).map((p) => `${p.resident} (${p.name})`),
    ...CITY_PEOPLE.filter((p) => p.id !== who).map((p) => `${p.name} (${p.role}, Westbay)`),
  ];
}

/** The learner's relationships with people other than `who`, newest union per person ("dating Emma", "used to date Mia", "divorced from Zoe"). */
export function tiesBesides(life: TownLife, who: string, now: number): string[] {
  const last = new Map<string, Union>();
  for (const u of relationsOf(life, now).unions) if (u.who !== who) last.set(u.who, u);
  const words: Record<Union['stage'], string> = { dating: 'dating', engaged: 'engaged to', married: 'married to', separated: 'separated from', over: 'used to date' };
  return [...last.values()].map((u) => `${u.stage === 'over' && u.ended?.how === 'divorced' ? 'divorced from' : words[u.stage]} ${chatName(u.who) || u.who}`);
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

/**
 * Where the two stand, said plainly from the book (the one store the town, Sổ tay and LovePanel read): a break-up with its
 * age in game days and its reason, a reunion, Zoe's three days. `daysSince`: whole game days since the event (the drama's own
 * clock, ./core/town/maxClock). `since`: the last change, so what was written before it is dated or dropped.
 */
export function standingOf(life: TownLife, who: string, now: number, daysSince: (e: LifeEvent) => number): { standing?: string; since?: ChatContext['since'] } {
  const unions = relationsOf(life, now).unions.filter((u) => u.who === who);
  const u = unions[unions.length - 1];
  if (!u) return {};
  const you = life.profile?.name || 'the learner';
  const before = unions.length > 1 ? unions[unions.length - 2] : null;
  // (a divorce, and a courtship an engagement to somebody else ended, have no 'broke-up' event: counted from their end)
  const partedDays = (x: Union) => {
    const ev = Object.values(life.events).find((e) => e.kind === 'broke-up' && e.who === who && e.at === x.ended!.at);
    return ev ? daysSince(ev) : storyDaysOld(x.ended!.at, now);
  };
  const parted = (x: Union) => (x.ended!.how === 'divorced' ? 'divorced' : 'broke up');
  if (u.stage === 'over' && u.ended) {
    const why = who === ZOE && leftOverExposure(life) && exposedOther(life) ? ` It ended because Max told you in the street that ${you} was also seeing ${nameOfPerson(exposedOther(life)!)}.` : '';
    const text = `You and ${you} are NOT together any more: you ${parted(u)} ${gameAgo(partedDays(u))} (${u.ended.by === 'them' ? 'you ended it' : `${you} ended it`}).${why} Everything earlier in this chat and in your notes about dates, plans, "tonight" or being a couple is from BEFORE the break-up: it is history, not now. If ${you} talks as if you are still together, say plainly that you ${parted(u)}. If they ask to get back together, that is not automatic: answer as you honestly would after what happened, hurt or guarded, never "we never ${parted(u)}".`;
    return { standing: text, since: { at: u.ended.at, label: `you ${parted(u)}` } };
  }
  if (u.stage === 'dating' && who === ZOE && d3Pending(life)) {
    const told = d3Pending(life)!;
    const left = Math.max(0, D3_DAYS - daysSince(told));
    return { standing: `Max told you what ${you} was hiding: they are seeing ${told.other ? nameOfPerson(told.other) : 'somebody else'} too. You gave ${you} ${D3_DAYS} game days to end it with the other one (${left} left) or end it with you. You are hurt and wary, not carefree: no cosy talk about dates, no "everything is fine".`, ...(before?.ended ? { since: { at: u.start, label: 'you got back together' } } : {}) };
  }
  if (before?.ended) {
    const nowThey = u.stage === 'married' ? 'are married now' : u.stage === 'engaged' ? 'are engaged now' : u.stage === 'separated' ? 'are married but living apart for now' : 'date again now';
    return {
      standing: `You and ${you} ${parted(before)} ${gameAgo(partedDays(before))} and later got back together; you ${nowThey}. What was said before the reunion is history.`,
      since: { at: u.start, label: 'you got back together' },
    };
  }
  // the first time together (owner 2026-12-19: Emma, two minutes after saying yes to the confession, texted "No, we are not
  // dating, I have said no over and over": her notes from before the yes decided)
  if (u.stage === 'dating' || u.stage === 'engaged' || u.stage === 'married') {
    const ev = Object.values(life.events).find((e) => e.kind === 'dating' && e.who === who && e.at === u.start);
    const what = u.stage === 'married' ? 'are married' : u.stage === 'engaged' ? 'are engaged' : 'are together, dating';
    return {
      standing: `You and ${you} ${what}: ${you} told you how they feel ${gameAgo(ev ? daysSince(ev) : 0)} and you said yes. Anything earlier in this chat or in your notes where you turned them down, kept your distance or said "we are not dating" is from BEFORE that yes: history, not now. Never deny that you are together.`,
      since: { at: u.start, label: 'you started dating' },
    };
  }
  return {};
}

/** How long the group scene is told (story days): as long as the couple lasts it is part of their story, but not for ever news. */
const CONFRONT_TOLD_DAYS = 30;

/**
 * The day the ones dated at once stopped the learner in the street and had it out (core/town/confront; the book has one
 * 'confronted' for each, at the same moment): who was there, what this person said, how the learner took it. The learner was
 * there, so it is no secret (owner, 2026-12-22: right after it Lily texted "I found out something that hurt me. I'll tell you
 * when I'm ready": the prompt only said she "found out"). '' when there was none in this courtship.
 */
export function confrontNote(life: TownLife, who: string, u: Union | null, now: number): string {
  const e = u ? [...u.log].reverse().find((x) => x.kind === 'confronted') : undefined;
  if (!e || storyDaysOld(e.at, now) > CONFRONT_TOLD_DAYS) return '';
  const you = life.profile?.name || 'the learner';
  const others = Object.values(life.events)
    .filter((x) => x.kind === 'confronted' && x.at === e.at && x.who !== who)
    .map((x) => chatName(x.who))
    .filter(Boolean);
  const names = others.length > 1 ? `${others.slice(0, -1).join(', ')} and ${others[others.length - 1]}` : (others[0] ?? 'the other one');
  const part = confrontPartOf(who);
  const said = part ? ` You said to them: "${part.hurt.en}" and "${part.part.en}"` : '';
  return `What happened ${gameAgo(storyDaysOld(e.at, now))} (true, you were there): ${you} was dating you and ${names} at the same time. All of you stopped ${you} in the street together and had it out, face to face.${said} ${
    e.ok ? `${you} listened and gave an honest answer, which helps, but it does not undo it.` : `${you} did not really listen or made excuses.`
  } ${you} was standing right there and knows exactly why you are hurt: it is not a secret and not news. Never say you will tell them later, and never act as if they do not know. If they ask why you are hurt or act as if nothing happened, call it by its name in your own words (them, you and ${names}); if they play dumb, that hurts again.`;
}

/** Everybody of the town and Westbay who has a name, with the word a line calls them by ("Mrs Okafor" by "Okafor"). */
const NAMED: readonly (readonly [string, RegExp])[] = [...TOWN_PLACES.filter((p) => p.resident).map((p) => p.id), ...CITY_PEOPLE.map((p) => p.id)].map(
  (id) => [id, new RegExp(`\\b${chatName(id).split(' ').at(-1)}\\b`)] as const,
);

/** Who a line of ./days or ./bonds names. */
export const namedIn = (text: string): string[] => NAMED.filter(([, re]) => re.test(text)).map(([id]) => id);

/** Whether the learner knows somebody: their first scene or episode heard to the end, any friendship, or a courtship. */
export function knowsPerson(progress: TownProgress, life: TownLife, id: string, heard: HeardInCity): boolean {
  if (friendView(progress, id).points > 0 || life.court[id]) return true;
  return townPlace(id) ? isEpisodeFinished(episodeProgress(progress, `${id}-1`)) : Object.hasOwn(heard, firstSceneOf(id));
}

/**
 * Their day and the people in it (docs/chat.md §21), by the story's day number, so it is the same on every machine and for everybody a thing
 * happened to. Only people the learner knows are named, and `from` / `until` hold as in ./personas (owner 2026-12-06).
 */
export function dailyNow(who: string, progress: TownProgress, life: TownLife, now: number, heard: HeardInCity = heardNow()): Daily | null {
  const knows = new Map<string, boolean>([[who, true]]);
  const known = (id: string) => {
    if (!knows.has(id)) knows.set(id, knowsPerson(progress, life, id, heard));
    return knows.get(id)!;
  };
  return dailyOf(who, storyIndex(now), { bonds: BONDS, own: OWN, happenings: HAPPENINGS }, {
    name: (id) => chatName(id),
    known: (text, people) => people.every(known) && namedIn(text).every(known),
    open: (id) => reached(progress, life, who, id, heard),
  });
}

/** What a context reads besides the book and the progress: the live stores by default (the admin state inspector passes another book's). */
export interface ContextEnv {
  clock: MaxClock;
  threads: ChatThreads;
  notes: MoodNotes;
  /** The Westbay scenes heard and jobs done. */
  heard?: HeardInCity;
}

/** How the learner and the person meet: by text (the default), or face to face at a place (docs/chat.md §16). */
export interface Meeting {
  medium: 'face';
  place: string;
  /** What the learner has come for (docs/chat.md §18). */
  task?: TalkTask;
}

/** Everything the model hears about `who` (null: nobody the learner can text). */
export function buildChatContext(who: string, progress: TownProgress, life: TownLife, now: number, env?: ContextEnv, meeting?: Meeting): ChatContext | null {
  const name = chatName(who);
  if (!name) return null;
  const city = townPlace(who) ? undefined : cityPerson(who);
  const brief = PERSONAS[who];
  const base = brief?.persona ?? (city ? `${city.name}, who lives in Westbay, the city near the town. Job and ties (notes in Vietnamese): ${city.role}. ${city.tie}` : `${name}, a resident of the town.`);
  // only what the learner has reached (./personas stages: episodes heard, route scenes played): a sentence each
  const stages = stageFacts(brief?.stages, progress, life, who, env ? env.heard : heardNow(), now);
  const persona = [base, ...stages].join(' ');
  const union = unionWith(life, who, now);
  const relation = relationOf(union);
  const hearts = friendView(progress, who).hearts;
  const close = relation === 'married' || relation === 'engaged' || ((relation === 'dating' || relation === 'none') && hearts >= 8);
  const secret = brief?.secret && close ? brief.secret : undefined;
  const facts = (residentArc(who)?.facts ?? []).filter((f) => f.vi.trim() && knowsFact(progress, f.id));
  // how the break-up went, which the ex remembers (with the idea of their first text until they have texted since)
  const last = relation === 'ex' ? lastBreakup(life, who) : null;
  const rec = last && union?.ended?.at === last.at ? last : null;
  const clock = env?.clock ?? liveMaxClock(now);
  const threads = env?.threads ?? loadChatThreads();
  const drama = maxChatNote(who, life, now, clock);
  const confronted = confrontNote(life, who, union, now);
  const style = styleOf(who);
  const daily = dailyNow(who, progress, life, now, env ? (env.heard ?? {}) : undefined);
  const { standing, since } = standingOf(life, who, now, (e) => Math.floor(clock.since(e) / GAME_DAY_MS));
  const breakup = breakupNote(rec, !!rec && threadOf(threads, who).msgs.some((m) => m.from === 'them' && saidAt(m) > rec.at));
  // how they feel about the learner right now (core/town/mood): a quarrel in the street is in the chat too
  const mood = personMood({ who, now, life, married: marriedLife(life, now), threads, notes: env?.notes ?? loadMoodNotes(), hearts, progress });
  const feeling = feelingOf(mood, who, life.profile?.name || 'the learner', chatName, meeting?.medium, talkPlace(who));
  // the quarrel in the texts expired or the mood moved on, but the thread still ends cold: say the thaw (core/chat/upset)
  const fm = feeling?.mood;
  const thawed = (!fm || fm === 'missing' || fm === 'worried' || fm === 'sorry') && coldTrail(threadOf(threads, who).msgs, now);
  return {
    who,
    name,
    persona,
    ...(style ? { style } : {}),
    ...(daily ? { daily } : {}),
    ...(meeting ?? {}),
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
    ...(breakup ? { breakup } : {}),
    ...(drama ? { drama } : {}),
    ...(confronted ? { confronted } : {}),
    ...(standing ? { standing } : {}),
    ...(since ? { since } : {}),
    ...(feeling ? { feeling } : {}),
    ...(thawed ? { thawed: true } : {}),
    moments: sharedMoments(life, who),
    when: whenLine(now),
  };
}
