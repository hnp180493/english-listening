// Old mistakes come back (docs/chat.md §19): one error the learner made some time ago (./notes) is told to the person quietly,
// at most one a conversation. If it fits, they ask something whose natural answer needs it; the review of the learner's
// message (./reviewPrompt) says whether it used it rightly. This module picks it, words it for both prompts and checks the
// verdict. Pure; the IO is ./returningStore.
//
// The model is not trusted alone, and there are two grades of evidence. LITERAL: the corrected form itself stands in the learner's
// message: that may grade the card. NOT LITERAL ("the same structure, in other words"): only the AI says so, so it is recorded and
// shown as "AI thấy", and grades nothing.

import type { JsonObjectSchema } from '../ai';
import { tellsNobody } from './englishWords';
import { liveNotes, plain } from './notes';
import type { ChatMistake, MistakeCat, WritingNote, WritingNotes } from './types';

/** What the prompts are told: the two fragments and nothing round them (it may be a secret told to somebody else). */
export interface OldMistake {
  /** The note it comes from. */
  id: string;
  wrong: string;
  right: string;
  cat: MistakeCat;
}

/** right: the corrected form is there; seen: only the AI says so; wrong: made again. */
export type OldVerdict = 'right' | 'seen' | 'wrong';

const DAY_MS = 86_400_000;
/** Made this recently, it may come back even when its card is not due. */
export const RETURN_DAYS = 28;
/** Used rightly this recently, it rests (unless its card is due). */
export const REST_DAYS = 7;
/** A longer change is not sent: it is a piece of a story, not of grammar. */
export const FRAGMENT_WORDS = 5;
/** The person is told about it for this many answers; without a verdict on the message after the last of them, it is dropped. */
export const HINTS_MAX = 2;
/** One of the first few is drawn, so a mistake nobody finds an occasion for does not stand in the way for ever. */
const DRAW = 4;
/** Kinds a question can call for: a spelling cannot be asked for, and a more natural way to say it is no error. */
const ASKABLE: ReadonlySet<MistakeCat> = new Set<MistakeCat>(['tense', 'agreement', 'article', 'plural', 'preposition', 'word-choice', 'word-order', 'missing-word', 'grammar']);

export const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
const wordsOf = (s: string): string[] => plain(s).split(' ').filter(Boolean);
const list = (s: string): ReadonlySet<string> => new Set(s.split(' '));

/** The first real error of a note that is of a kind that can come back (null: none). */
export function askable(n: WritingNote): ChatMistake | null {
  return n.mistakes.find((m) => m.kind === 'error' && ASKABLE.has(m.cat) && plain(m.wrong) !== plain(m.right) && !!plain(m.right)) ?? null;
}

interface Change {
  /** The words that changed. */
  from: readonly string[];
  to: readonly string[];
  /** The one word before and after them, when it is kept. */
  left?: string;
  right?: string;
}
/** What a correction changes, in plain words. */
function changeOf(m: { wrong: string; right: string }): Change {
  const w = wordsOf(m.wrong);
  const r = wordsOf(m.right);
  let a = 0;
  while (a < w.length && a < r.length && w[a] === r[a]) a++;
  let b = 0;
  while (b < w.length - a && b < r.length - a && w[w.length - 1 - b] === r[r.length - 1 - b]) b++;
  return { from: w.slice(a, w.length - b), to: r.slice(a, r.length - b), left: w[a - 1], right: b ? w[w.length - b] : undefined };
}

/** Words written as they are in a sentence, whatever stood at its start. */
const CAPITALS = /^(i|i'm|i've|i'll|i'd|(mon|tues|wednes|thurs|fri|satur|sun)day|january|february|july|september|october|november|december|english|vietnamese)$/;

/**
 * What is sent of a correction: the words that changed and at most one on each side, all of them everyday words (./englishWords)
 * that are nobody's name (`names`, and "Will" or "May" with a capital). A neighbour that is not is left out; a changed word that is
 * not, or more than FRAGMENT_WORDS in all: null, nothing of it is sent.
 */
export function fragmentOf(m: ChatMistake, names: ReadonlySet<string>): { wrong: string; right: string } | null {
  const raw = new Map([m.right, m.wrong].flatMap((s) => s.match(/[\p{L}\p{N}'’]+/gu) ?? []).map((w) => [plain(w), w]));
  const ok = (w: string | undefined): w is string => !!w && tellsNobody(raw.get(w) ?? w) && !names.has(w.replace(/'s$/, ''));
  const c = changeOf(m);
  if (![...c.from, ...c.to].every(ok)) return null;
  const show = (core: readonly string[]) => [...(ok(c.left) ? [c.left] : []), ...core, ...(ok(c.right) ? [c.right] : [])];
  const [wrong, right] = [show(c.from), show(c.to)];
  // (a small word with nothing beside it says nothing: "in" where it should be "on")
  if (!wrong.length || !right.length || Math.max(wrong.length, right.length) > FRAGMENT_WORDS || (right.length < 2 && COMMON.has(right[0]))) return null;
  const write = (ws: readonly string[]) => ws.map((w) => (CAPITALS.test(w) ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
  return { wrong: write(wrong), right: write(right) };
}

const says = (ws: readonly string[]) => ws.some((w) => !COMMON.has(w));
/** Words before a noun that say nothing about which one. */
const DETERMINERS = list('a an the my your his her our their this that');
/** The same slip: the same words changed to the same; when they are only small ones, beside a word they share ("in Monday"). */
export function sameSlip(a: { wrong: string; right: string }, b: { wrong: string; right: string }): boolean {
  const [x, y] = [changeOf(a), changeOf(b)];
  if (x.from.join(' ') !== y.from.join(' ') || x.to.join(' ') !== y.to.join(' ')) return false;
  if (says(x.from) || says(x.to)) return true;
  return (!!x.left && x.left === y.left && !DETERMINERS.has(x.left)) || (!!x.right && x.right === y.right && !DETERMINERS.has(x.right));
}
/** Made again: the same slip, or the same corrected word missed in another way ("goed" → "went"), or the old wrong word in the same kind of error. Another slip of that kind is not it. */
function missedAgain(o: OldMistake, m: ChatMistake): boolean {
  if (sameSlip(m, o)) return true;
  const [x, y] = [changeOf(o), changeOf(m)];
  return (says(x.to) && x.to.join(' ') === y.to.join(' ')) || (says(x.from) && m.cat === o.cat && x.from.join(' ') === y.from.join(' '));
}

/**
 * The mistake that may come back in a conversation starting now. `due`: the notes whose Ôn tập card is due. `rested`: the notes whose
 * card was practised today. Never one made or met again today, in this note or in another with the same slip: remembering it for
 * an hour is no sign of anything.
 */
export function pickOldMistake(notes: WritingNotes, due: ReadonlySet<string>, now: number, rnd: () => number = Math.random, rested: ReadonlySet<string> = new Set(), names: ReadonlySet<string> = new Set()): OldMistake | null {
  const all = liveNotes(notes);
  const today = all.filter((n) => sameDay(n.at, now)).flatMap((n) => n.mistakes.filter((m) => m.kind === 'error'));
  const live = all.flatMap((n) => {
    const m = askable(n);
    const last = Math.max(n.at, ...(n.back ?? []).map((b) => b.at));
    if (!m || n.at > now || sameDay(last, now) || rested.has(n.id) || today.some((t) => sameSlip(t, m))) return [];
    const sent = fragmentOf(m, names);
    if (!sent) return [];
    const rests = (n.back ?? []).some((b) => b.ok && now - b.at < REST_DAYS * DAY_MS);
    const isDue = due.has(n.id);
    return isDue || (now - n.at < RETURN_DAYS * DAY_MS && !rests) ? [{ n, m, sent, isDue }] : [];
  });
  // due first, then the kinds made most often, then the newest
  const often = new Map<MistakeCat, number>();
  for (const { m } of live) often.set(m.cat, (often.get(m.cat) ?? 0) + 1);
  live.sort((a, b) => Number(b.isDue) - Number(a.isDue) || (often.get(b.m.cat) ?? 0) - (often.get(a.m.cat) ?? 0) || b.n.at - a.n.at || (a.n.id < b.n.id ? -1 : 1));
  const first = live.slice(0, DRAW).filter((x) => x.isDue === live[0].isDue);
  const x = first[Math.min(first.length - 1, Math.floor(rnd() * first.length))];
  return x ? { id: x.n.id, ...x.sent, cat: x.m.cat } : null;
}

/** One conversation's old mistake: which, and for how many answers the person has been told. */
export interface OldChance {
  old: OldMistake | null;
  hints: number;
}

/** What the next message is sent with: the target, and whether the person is told about it (not any more: only the review looks). */
export const chanceNow = (c: OldChance): { old?: OldMistake; oldQuiet?: true } => (!c.old ? {} : { old: c.old, ...(c.hints >= HINTS_MAX ? { oldQuiet: true as const } : {}) });

/** An answer came to a message sent with it (`used`: it was not left out for a quarrel or a goodbye): one more, and after the last it is over. */
export function chanceAfter(c: OldChance, used: boolean): OldChance {
  if (!c.old || !used) return c;
  return c.hints >= HINTS_MAX ? { old: null, hints: 0 } : { ...c, hints: c.hints + 1 };
}

const told = (o: OldMistake) => `${JSON.stringify(o.wrong)} where it should be ${JSON.stringify(o.right)} (${o.cat.replace('-', ' ')})`;

/** The section of the person's prompt. */
export function returningLines(o: OldMistake, you: string): string[] {
  return [
    '',
    `ONE QUIET THING (from the app; as this person you know nothing of it):`,
    `- In some earlier talk ${you} got this wrong: ${told(o)}.`,
    `- If, and only if, it fits what you two are talking about right now, let what you say be something whose natural answer needs the same piece of English (not the same sentence, not the same topic). Being this person and answering ${you} come first: never change the subject for it, never force it, never ask twice. Most of the time you do nothing about it, and that is right.`,
    `- Never mention it, never correct it, never write it into "memory", never put the right words in ${you}'s mouth by saying them yourself just before.`,
  ];
}

/** The section of the review's prompt. */
export function returningReview(o: OldMistake, you: string): string[] {
  return [
    '',
    `ALSO ("old"): some time ago ${you} got this wrong: ${told(o)}. About the newest message only: "result" is "right" when they used that same piece of English correctly in it, "wrong" when they needed it there and got it wrong again (then it is in "mistakes" too), "no" in every other case (the usual one, and whenever you are not sure). "words": their exact words that show it, copied from the newest message; "" with "no".`,
  ];
}

export const OLD_SCHEMA: JsonObjectSchema['properties'][string] = {
  type: 'object',
  properties: { result: { type: 'string', enum: ['right', 'wrong', 'no'] }, words: { type: 'string' } },
  required: ['result', 'words'],
};

// ───────────────────────── the verdict ─────────────────────────

/** Words that stand in every other sentence, and verbs that mean nothing alone: finding one proves nothing by itself. */
const COMMON = list(
  "a an the to of in on at for from by with about into as and or but so that this these those it its i you he she we they me him her us them my your his our their is are was were be been being am do does did done have has had having will would can could should must may might not no there then than if when what who which how make makes made take takes took get gets got give gives gave go come some any much many more most very too also just all one",
);

/**
 * What must stand in a message to say the corrected form is there: the changed words alone when one of them says something ("went"),
 * the whole corrected fragment when they are small words ("on Monday", not "on"). Null: nothing would prove it.
 */
export function literalForm(o: { wrong: string; right: string }): readonly string[] | null {
  const { to } = changeOf(o);
  if (says(to)) return to;
  const r = wordsOf(o.right);
  return r.length > 1 && says(r) ? r : null;
}

type Span = readonly [number, number];
function spansOf(text: readonly string[], part: readonly string[]): Span[] {
  const out: Span[] = [];
  if (part.length) for (let i = 0; i + part.length <= text.length; i++) if (part.every((p, k) => text[i + k] === p)) out.push([i, i + part.length]);
  return out;
}
const meets = (a: Span, b: Span) => a[0] < b[1] && b[0] < a[1];

/**
 * What the review says about the old mistake, once checked. `mistakes`: what the same review found (null: it gave no verdict, so
 * nothing is known); `theirs`: what the person said just before. An echo of their words is nothing. A slip elsewhere in the
 * message takes nothing away; one on the very words does.
 */
export function oldVerdict(o: OldMistake, raw: unknown, text: string, mistakes: readonly ChatMistake[] | null, theirs: string): OldVerdict | null {
  if (!mistakes) return null;
  const errors = mistakes.filter((m) => m.kind === 'error');
  // that piece of English missed again, whatever "old" says; another slip of the same kind is not it
  if (errors.some((m) => missedAgain(o, m))) return 'wrong';
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { result?: unknown; words?: unknown }) : {};
  const mine = wordsOf(text);
  const words = typeof r.words === 'string' ? wordsOf(r.words) : [];
  const at = spansOf(mine, words);
  if (!at.length) return null;
  const onError = (s: Span) => errors.some((m) => spansOf(mine, wordsOf(m.wrong)).some((e) => meets(s, e)));
  if (r.result !== 'right') return null;
  const before = wordsOf(theirs);
  const good = (part: readonly string[]) => spansOf(mine, part).some((s) => !onError(s)) && !spansOf(before, part).length;
  const right = wordsOf(o.right);
  // (the wrong form may be a piece of the right one: "want drink" is not, "go" in "go to" is)
  const rights = spansOf(mine, right);
  const stillWrong = spansOf(mine, wordsOf(o.wrong)).some((s) => !rights.some((x) => meets(s, x)));
  const form = literalForm(o);
  if (form && !stillWrong && good(form)) return 'right';
  return good(words) && !spansOf(words, wordsOf(o.wrong)).length ? 'seen' : null;
}

/** The marks of a note that count: a "wrong again" whose own correction the learner dismissed later is none. */
export function marksOf(n: WritingNote, all: WritingNotes): NonNullable<WritingNote['back']> {
  const dropped = new Set(all.notes.filter((x) => x.gone).map((x) => x.at));
  return (n.back ?? []).filter((b) => b.ok || !dropped.has(b.at));
}

/** Old mistakes met again: used rightly (the corrected form was there), only seen so by the AI, made again. */
export interface OldTally {
  ok: number;
  seen: number;
  again: number;
}
export function tallyMarks(marks: NonNullable<WritingNote['back']>): OldTally {
  return { ok: marks.filter((b) => b.ok && !b.ai).length, seen: marks.filter((b) => b.ok && b.ai).length, again: marks.filter((b) => !b.ok).length };
}

/** …in a span of time, over the notes that still count. */
export function returnedBetween(notes: WritingNotes, from: number, to: number): OldTally {
  return tallyMarks(liveNotes(notes).flatMap((n) => marksOf(n, notes)).filter((b) => b.at >= from && b.at < to));
}
