// A day in the life of the people of Nhắn tin (docs/chat.md §21; owner 2026-12-24: "càng giống đời thật càng tốt"): what happened to
// them today and yesterday, and what they think of each other. The data is features/chat/days.ts and bonds.ts; here is what a line
// is, which ones belong to a day, and how the prompt tells them. Pure.
//
// The day is the STORY day (core/town/storyClock storyIndex), counted by a synced ledger, and everything of a day follows from its number alone: the
// same on every machine, and for both people a thing happened to. So nothing is stored. What the learner has reached only takes
// lines OUT of a day (features/chat/context reached, knowsPerson); no other shared line moves in for one of them.

/** What two people are to each other: one fact both agree on, and what each thinks of the other ("you" is the one who thinks it). */
export interface Bond {
  between: readonly [string, string];
  fact: string;
  /** By person; somebody the learner can never write to or talk with needs none. */
  sees: Readonly<Record<string, string>>;
  from?: string;
  until?: string;
}

/** Something of one person's own: a thing of the day, a small trouble, something to look forward to. Names nobody else. */
export type OwnItem = string | { from: string; text: string };

/** One small thing that happened to two or three people on the same day: what is so, and how each of them tells it. */
export interface Happening {
  id: string;
  what: string;
  with: Readonly<Record<string, string>>;
  /** Only on this weekday (0 Sunday … 6 Saturday), every week, or every `turn[1]` weeks in week number `turn[0]`. */
  weekday?: number;
  turn?: readonly [number, number];
  /** Only in these months (1 … 12) of the story's calendar. */
  months?: readonly number[];
  from?: string;
  until?: string;
}

/** What a person can tell now (ChatContext.daily). */
export interface Daily {
  /** What they think of the people they know, the ones on their mind today first. */
  bonds: readonly { name: string; text: string }[];
  /** How many of `bonds` are on their mind today; the rest are told only when the talk names them. */
  onMind: number;
  today: readonly string[];
  yesterday: readonly string[];
}

/** The people a happening may repeat for: every this many days (no multiple of a week, so its weekday moves on). */
export const ROUND = 11;

/** 0 Sunday … 6 Saturday of a day number (day 0 was a Thursday). */
export const weekdayOfIndex = (day: number): number => (((day + 4) % 7) + 7) % 7;
const monthOfIndex = (day: number): number => new Date(day * 86_400_000).getUTCMonth() + 1;
const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** Who a happening is about. */
export const peopleOf = (h: Happening): string[] => Object.keys(h.with);

/**
 * The day of the round each free happening falls on, so that nobody is in two at once: the first day, from its place in the
 * list on, on which none of its people has one.
 */
function placeAll(all: readonly Happening[]): Map<string, number> {
  const taken = Array.from({ length: ROUND }, () => new Set<string>());
  const out = new Map<string, number>();
  all.filter((h) => h.weekday === undefined).forEach((h, i) => {
    const who = peopleOf(h);
    // (a stride of its own per place in the list: neighbours in the list are about the same people)
    const day = Array.from({ length: ROUND }, (_, k) => mod(i * 4 + k, ROUND)).find((d) => who.every((p) => !taken[d].has(p)));
    if (day === undefined) return;
    who.forEach((p) => taken[day].add(p));
    out.set(h.id, day);
  });
  return out;
}
const placed = new WeakMap<readonly Happening[], Map<string, number>>();

/** Everything that happens on a day, whoever asks: the weekly things first; a free one gives way to them when they share somebody. */
export function happeningsOn(all: readonly Happening[], day: number): Happening[] {
  let place = placed.get(all);
  if (!place) placed.set(all, (place = placeAll(all)));
  const month = monthOfIndex(day);
  // (weeks begin on Monday: day 4 was the first one)
  const week = Math.floor((day - 4) / 7);
  const inSeason = (h: Happening) => !h.months || h.months.includes(month);
  const weekly = all.filter((h) => h.weekday === weekdayOfIndex(day) && inSeason(h) && (!h.turn || mod(week, h.turn[1]) === h.turn[0]));
  const busy = new Set(weekly.flatMap(peopleOf));
  return [...weekly, ...all.filter((h) => place.get(h.id) === mod(day, ROUND) && inSeason(h) && !peopleOf(h).some((p) => busy.has(p)))];
}

/** A small number of a person's own, so that two people are not at the same place of their lists. */
const offsetOf = (who: string): number => [...who].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

/** The own item of a day: down the list one a day, so a list of seven or more never repeats within a week. */
export function ownItem(items: readonly OwnItem[], who: string, day: number, open: (id: string) => boolean): string | null {
  const texts = items.filter((x) => typeof x === 'string' || open(x.from)).map((x) => (typeof x === 'string' ? x : x.text));
  return texts.length ? texts[mod(day + offsetOf(who), texts.length)] : null;
}

/** How many of the people they know are on their mind on one day. */
export const ON_MIND = 2;

/** `list` begun at another place each day. */
const turned = <T,>(list: readonly T[], by: number): T[] => (list.length ? [...list.slice(mod(by, list.length)), ...list.slice(0, mod(by, list.length))] : []);

export interface DailyRules {
  /** A person's name as the learner knows it. */
  name: (id: string) => string;
  /** Whether the learner knows everybody this text names, and these people (a stranger's name is not dropped into a talk). */
  known: (text: string, people: readonly string[]) => boolean;
  /** Whether the learner has reached this point of the story. */
  open: (id: string) => boolean;
}

/** What `who` can tell on `day` (null: nobody here has anything written for them). */
export function dailyOf(who: string, day: number, data: { bonds: readonly Bond[]; own: Readonly<Record<string, readonly OwnItem[]>>; happenings: readonly Happening[] }, rules: DailyRules): Daily | null {
  const gate = (x: { from?: string; until?: string }) => (!x.from || rules.open(x.from)) && (!x.until || !rules.open(x.until));
  const own = data.own[who];
  if (!own) return null;
  const bonds = data.bonds
    .filter((b) => b.between.includes(who) && b.sees[who])
    .map((b) => ({ b, other: b.between[0] === who ? b.between[1] : b.between[0] }))
    .filter(({ b, other }) => gate(b) && rules.known(`${b.fact} ${b.sees[who]}`, [other]))
    .map(({ b, other }) => ({ name: rules.name(other), text: `${b.fact} ${b.sees[who]}` }));
  const of = (d: number): string[] => {
    // (known to everybody in it or to nobody: the two sides of one thing are told or kept together)
    const shared = happeningsOn(data.happenings, d).find((h) => h.with[who] && gate(h) && rules.known(`${h.what} ${Object.values(h.with).join(' ')}`, peopleOf(h)));
    const mine = ownItem(own, who, d, rules.open);
    return [...(shared ? [`${shared.what} ${shared.with[who]}`] : []), ...(mine ? [mine] : [])];
  };
  return { bonds: turned(bonds, day + offsetOf(who)), onMind: Math.min(ON_MIND, bonds.length), today: of(day), yesterday: of(day - 1) };
}

/** Whether a talk names this person ("Mrs Okafor" by "okafor" too). */
export function namesPerson(talk: string, name: string): boolean {
  const last = name.split(' ').at(-1)!;
  return new RegExp(`(?<![\\p{L}\\p{N}])${last}(?![\\p{L}\\p{N}])`, 'iu').test(talk);
}

/** The section of the prompt, after the general rules. `talk`: what was said last, so whoever it names is told of. */
export function dailyLines(d: Daily | undefined, you: string, o: { talk?: string; first?: boolean; face?: boolean } = {}): string[] {
  if (!d) return [];
  const bonds = d.bonds.filter((b, i) => i < d.onMind || namesPerson(o.talk ?? '', b.name));
  return [
    '',
    'YOUR DAY AND THE PEOPLE IN IT (true; "you", and your own name, mean yourself; private notes: use the content in your own voice, never copy the sentences):',
    ...(d.today.length ? [`- Today: ${d.today.join(' | ')}`] : []),
    ...(d.yesterday.length ? [`- Yesterday: ${d.yesterday.join(' | ')}`] : []),
    ...bonds.map((b) => `- ${b.name}: ${b.text}`),
    o.first
      ? '- One of these can be why you write today (something that happened, somebody who drove you mad or made you laugh), if it fits how you two stand; or leave them all out.'
      : `- You have a life besides ${you}. Now and then, when the talk leaves room for it, let one bit of it in the way YOU would: something of your day, a small trouble, a confidence, somebody who made you laugh or drove you mad. Not in every reply, never two bits at once, never a report, never when ${you} is telling you something that matters or wants an answer first. Sometimes ask what ${you} thinks or would do.`,
    '- Your opinions are real: you may grumble, tease or speak a little ill of somebody the way neighbours do, if that is like you; if you are discreet, you say less than you know. Never cruel, nothing about anybody\'s body, money or love life.',
    `- About other people stay with what these notes say, or something as small and harmless. No big news about anybody (a wedding, a break-up, an illness, a death, trouble with money), no secret, no hint that you keep one. Do not bring up by name anybody who is not in these notes or in the chat. Say nothing of somebody ${you} is with that could start trouble between them.`,
    ...(o.first ? [] : [`- If ${you} asks about your day or about somebody, answer from these notes and what you think, with an opinion of your own, not with a blank; somebody you hardly know, you say so.`]),
    `- What time of day it is decides what has happened already and what is still to come. What you told ${you} earlier in this chat stands: add to it, never tell it differently, and never tell the same thing twice.`,
    ...(o.face ? ['- You are face to face, maybe at work: one short sentence of it is plenty.'] : []),
  ];
}
