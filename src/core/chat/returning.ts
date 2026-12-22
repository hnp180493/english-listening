// Old mistakes come back (docs/chat.md §19): one error the learner made some time ago (./notes) is told to the person quietly,
// at most one a conversation. If it fits, they ask something whose natural answer needs it; the same answer says whether the
// learner's message used it rightly. This module picks it, words it for the prompt and checks the verdict. Pure; the IO is
// ./returningStore.
//
// The model is not trusted alone: "right" counts only when the words it points at are really in the learner's message, are
// not the old mistake, were not just said by the person themself, and the same review found no error of that kind there.

import type { JsonObjectSchema } from '../ai';
import { liveNotes, plain } from './notes';
import type { ChatMistake, MistakeCat, WritingNote, WritingNotes } from './types';

/** What the prompt is told. Not whose conversation it was, nor the whole sentence: it may be a secret told to somebody else. */
export interface OldMistake {
  /** The note it comes from. */
  id: string;
  wrong: string;
  right: string;
  cat: MistakeCat;
  /** The right words with a few around them. */
  near: string;
}

export type OldVerdict = 'right' | 'wrong';

const DAY_MS = 86_400_000;
/** Made this recently, it may come back even when its card is not due. */
export const RETURN_DAYS = 28;
/** Used rightly this recently, it rests (unless its card is due). */
export const REST_DAYS = 7;
/** One of the first few is drawn, so a mistake nobody finds an occasion for does not stand in the way for ever. */
const DRAW = 4;
/** Kinds a question can call for: a spelling cannot be asked for, and a more natural way to say it is no error. */
const ASKABLE: ReadonlySet<MistakeCat> = new Set<MistakeCat>(['tense', 'agreement', 'article', 'plural', 'preposition', 'word-choice', 'word-order', 'missing-word', 'grammar']);

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** The error of a note that can come back (null: none). */
export function askable(n: WritingNote): ChatMistake | null {
  return n.mistakes.find((m) => m.kind === 'error' && ASKABLE.has(m.cat) && plain(m.wrong) !== plain(m.right) && !!plain(m.right)) ?? null;
}

/** `right` with up to three words on each side, as it stands in the corrected sentence. */
export function around(fixed: string, right: string): string {
  const words = fixed.split(/\s+/).filter(Boolean);
  const want = plain(right).split(' ');
  const at = words.findIndex((_, i) => want.every((w, k) => plain(words[i + k] ?? '') === w));
  return at < 0 ? right : words.slice(Math.max(0, at - 3), at + want.length + 3).join(' ');
}

/**
 * The mistake that may come back in a conversation starting now. `due`: the notes whose Ôn tập card is due. Never one made
 * or met today: remembering it for an hour is no sign of anything.
 */
export function pickOldMistake(notes: WritingNotes, due: ReadonlySet<string>, now: number, rnd: () => number = Math.random): OldMistake | null {
  const live = liveNotes(notes).flatMap((n) => {
    const m = askable(n);
    const last = Math.max(n.at, ...(n.back ?? []).map((b) => b.at));
    if (!m || n.at > now || sameDay(last, now)) return [];
    const rests = (n.back ?? []).some((b) => b.ok && now - b.at < REST_DAYS * DAY_MS);
    const isDue = due.has(n.id);
    return isDue || (now - n.at < RETURN_DAYS * DAY_MS && !rests) ? [{ n, m, isDue }] : [];
  });
  // due first, then the kinds made most often, then the newest
  const often = new Map<MistakeCat, number>();
  for (const { m } of live) often.set(m.cat, (often.get(m.cat) ?? 0) + 1);
  live.sort((a, b) => Number(b.isDue) - Number(a.isDue) || (often.get(b.m.cat) ?? 0) - (often.get(a.m.cat) ?? 0) || b.n.at - a.n.at || (a.n.id < b.n.id ? -1 : 1));
  const first = live.slice(0, DRAW).filter((x) => x.isDue === live[0].isDue);
  const x = first[Math.min(first.length - 1, Math.floor(rnd() * first.length))];
  return x ? { id: x.n.id, wrong: x.m.wrong, right: x.m.right, cat: x.m.cat, near: around(x.n.fixed, x.m.right) } : null;
}

/** The section of the prompt. */
export function returningLines(o: OldMistake, you: string): string[] {
  return [
    '',
    `ONE QUIET THING (from the app; as this person you know nothing of it):`,
    `- In some earlier talk ${you} got this wrong: ${JSON.stringify(o.wrong)} where it should be ${JSON.stringify(o.right)} (${o.cat.replace('-', ' ')}; as in "${o.near}").`,
    `- If, and only if, it fits what you two are talking about right now, let what you say be something whose natural answer needs the same piece of English (not the same sentence, not the same topic). Being this person and answering ${you} come first: never change the subject for it, never force it, never ask twice. Most of the time you do nothing about it, and that is right.`,
    `- Never mention it, never correct it, never put the right words in ${you}'s mouth by saying them yourself just before.`,
    `- "old" in your JSON (never shown): about ${you}'s LAST message only. "result": "right" when they themselves used that same piece of English correctly there, "wrong" when they needed it there and got it wrong again, "no" in every other case (the usual one, and whenever you are not sure). "words": their exact words that show it, copied from that message; "" with "no".`,
  ];
}

export const OLD_SCHEMA: JsonObjectSchema['properties'][string] = {
  type: 'object',
  properties: { result: { type: 'string', enum: ['right', 'wrong', 'no'] }, words: { type: 'string' } },
  required: ['result', 'words'],
};

const holds = (text: string, part: string): boolean => !!part && ` ${text} `.includes(` ${part} `);

/**
 * What the answer says about the learner's message, once checked. `mistakes`: what the review of the same answer found (null:
 * no review came, so nothing is known); `theirs`: what the person said just before.
 */
export function oldVerdict(o: OldMistake, raw: unknown, text: string, mistakes: readonly ChatMistake[] | null, theirs: string): OldVerdict | null {
  if (!mistakes) return null;
  const errors = mistakes.filter((m) => m.kind === 'error');
  // the very same slip, whatever "old" says
  if (errors.some((m) => plain(m.wrong) === plain(o.wrong) && plain(m.right) === plain(o.right))) return 'wrong';
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { result?: unknown; words?: unknown }) : {};
  const words = typeof r.words === 'string' ? plain(r.words) : '';
  if (!holds(plain(text), words)) return null;
  const again = errors.some((m) => m.cat === o.cat);
  if (r.result === 'wrong') return again ? 'wrong' : null;
  if (r.result !== 'right' || again || words === plain(o.wrong) || holds(plain(theirs), words)) return null;
  return 'right';
}

/** The marks of a note that count: a "wrong again" whose own correction the learner dismissed later is none. */
export function marksOf(n: WritingNote, all: WritingNotes): NonNullable<WritingNote['back']> {
  const dropped = new Set(all.notes.filter((x) => x.gone).map((x) => x.at));
  return (n.back ?? []).filter((b) => b.ok || !dropped.has(b.at));
}

/** Old mistakes met again in a span of time, over the notes that still count: used rightly, made again. */
export function returnedBetween(notes: WritingNotes, from: number, to: number): { ok: number; again: number } {
  const marks = liveNotes(notes).flatMap((n) => marksOf(n, notes)).filter((b) => b.at >= from && b.at < to);
  const ok = marks.filter((b) => b.ok).length;
  return { ok, again: marks.length - ok };
}
