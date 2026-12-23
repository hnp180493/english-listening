// The quiet review of one message the learner sent (docs/chat.md §2): its prompt, its shape, and its answer made safe to keep.
// A request of its own since 2026-12-22 (owner: "tách phần soi lỗi thành request riêng đi"): in one answer with the
// character's reply, a small model (gpt-4o-mini) played the person and handed back an empty list for a message with a plain
// mistake in it. Here it has one job, a short prompt and temperature 0 (./review). "fixed" comes BEFORE "mistakes" in the shape: the model writes
// the message out put right first, then lists what it changed, instead of saying "nothing" before it has looked.
// Pure. The learner-facing `why` is in the interface language of the moment (read when the prompt is built).

import type { ChatMessage, JsonObjectSchema } from '../ai';
import { getLang } from '../../i18n';
import { plain } from './notes';
import { OLD_SCHEMA, returningReview, type OldMistake } from './returning';
import { doneSchema, taskReview, type TalkTask } from './task';
import { isRejected, undoPersonSwaps, type RejectedFix } from './reviewGuard';
import { MESSAGE_MAX, parseMistake, unContracted } from './threads';
import { MISTAKE_CATS, type ChatMistake, type ChatMsg, type MessageReview } from './types';

export interface ReviewAsk {
  /** The learner's name in the game, and who they wrote to. */
  you: string;
  name: string;
  text: string;
  /** What was said before it, oldest first (the last REVIEW_BEFORE are given, only to understand it). */
  before: readonly ChatMsg[];
  /** Said face to face, not texted (./face). */
  face?: boolean;
  /** Corrections the learner dismissed ("Bỏ lỗi này"), newest first (./reviewGuard rejectedFixes): never suggested again. */
  rejected?: readonly RejectedFix[];
  /** A talk with a goal (./task): the review also says what the message got done. `reply`: what they answered to it. */
  task?: TalkTask;
  reply?: string;
  /** An old mistake that may have come up in it (./returning): the review also says whether it did. */
  old?: OldMistake;
}

/** Output cap (no reasoning: the message once more and a few short lines). */
export const REVIEW_MAX_TOKENS = 1500;
/** Messages before it given with it. */
export const REVIEW_BEFORE = 6;
const MAX_MISTAKES = 5;

const clip = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

/** Whether a message is worth asking about: one word ("ok", "haha", an emoji) has no sentence to look at. */
export function worthReviewing(text: string): boolean {
  return (text.match(/\p{L}[\p{L}\p{N}'\u2019]*/gu) ?? []).length >= 2;
}

export const REVIEW_SCHEMA: JsonObjectSchema = {
  type: 'object',
  properties: {
    fixed: { type: 'string' },
    mistakes: {
      type: 'array',
      items: {
        type: 'object',
        properties: { wrong: { type: 'string' }, right: { type: 'string' }, cat: { type: 'string', enum: [...MISTAKE_CATS] }, kind: { type: 'string', enum: ['error', 'style'] }, why: { type: 'string' } },
        required: ['wrong', 'right', 'cat', 'kind', 'why'],
      },
    },
  },
  required: ['fixed', 'mistakes'],
};

/** The shape of one review: with nothing else to judge it is REVIEW_SCHEMA itself. */
export function reviewSchema(a: Pick<ReviewAsk, 'task' | 'old'>): JsonObjectSchema {
  if (!a.task && !a.old) return REVIEW_SCHEMA;
  const properties = { ...REVIEW_SCHEMA.properties, ...(a.task ? { done: doneSchema(a.task.steps) } : {}), ...(a.old ? { old: OLD_SCHEMA } : {}) };
  return { type: 'object', properties, required: Object.keys(properties) };
}

export function reviewSystem(a: ReviewAsk): string {
  const you = a.you || 'the learner';
  const face = !!a.face;
  return [
    `You check the English of ${you}, a Vietnamese adult learning English, who is ${face ? `talking face to face with ${a.name} (the words were typed, or written down by speech recognition)` : `texting with ${a.name}`}. You are a careful, fair teacher. You do not answer the message and you take no part in the talk.`,
    '',
    `HOW TO WORK: read ${you}'s newest message word by word before you decide it is fine: verb forms and tense, a missing or wrong small word (a, the, to, at, of), singular and plural ("between boy and girl" → "between boys and girls"), word order, spelling. A real mistake must not pass as correct, and correct English must not be called a mistake.`,
    '',
    'HOW TO ANSWER: ONE JSON object and nothing else, its keys in this order:',
    '{"fixed": "...", "mistakes": [{"wrong": "...", "right": "...", "cat": "...", "kind": "error" or "style", "why": "..."}]' + (a.task ? ', "done": [{"id": "...", "words": "..."}]' : '') + (a.old ? ', "old": {"result": "right", "wrong" or "no", "words": "..."}' : '') + '}',
    'First write "fixed", the whole message put right; then list every change you made in it in "mistakes".',
    '',
    'THE RULES:',
    ...reviewRules(you, getLang() === 'en', a.rejected ?? [], face),
    ...(a.task ? taskReview(a.task, you, a.name, a.reply ?? '') : []),
    ...(a.old ? returningReview(a.old, you) : []),
  ].join('\n');
}

/** What is handed over: the last messages, only to understand, and the one to review. */
export function reviewMessages(a: ReviewAsk): ChatMessage[] {
  const you = a.you || 'the learner';
  const before = a.before.filter((m) => m.text.trim()).slice(-REVIEW_BEFORE).map((m) => `${m.from === 'me' ? you : a.name}: ${clip(m.text, 200)}`);
  return [{ role: 'user', content: [...(before.length ? ['Before it (only to understand, do not review):', ...before, ''] : []), `${you}'s newest message, the one to review:`, clip(a.text, MESSAGE_MAX)].join('\n') }];
}

/** What counts as a mistake, and how each is written down. */
function reviewRules(you: string, en: boolean, rejected: readonly RejectedFix[], face: boolean): string[] {
  return [
    `- Look only at ${you}'s NEWEST message. List up to ${MAX_MISTAKES} real mistakes, most important first.`,
    '- "wrong": their exact words at that spot, copied from their message. "right": what to write there instead, never empty: for an extra word quote the word beside it too ("must to" → "must").',
    `- "cat": one of ${MISTAKE_CATS.join(', ')}.`,
    // owner 2026-12-21: "i know nothing about your parents" came back as a mistake ("I don't know anything about"),
    // while the comma splice in the same message was missed. Errors and suggestions are shown apart in the app.
    '- "kind": "error" only when a teacher would mark it wrong: a wrong form or tense, a missing or wrong word, a word order that is not English. Everything else is "style": correct English that a native speaker would say another way. Saying the same correct thing differently is at most "style", never "error" ("I know nothing about…" / "I don\'t know anything about…"). Two full sentences joined only by a comma (a comma splice: "i know your grandma, but i know nothing about them, tell me more") is "style" in a casual text: suggest a full stop or "and". Never a "style" mistake for what is already natural, only one of several right ways: a full form instead of a contraction ("you are" / "you\'re", "I am"), a dropped subject in casual texting ("Love you", "Miss you"), an optional comma or word, a different but normal word order or word choice.',
    // owner 2026-12-19: "So you want to get back with Max?" was "fixed" to "Do you want…?" as if "So" sounded decided
    '- Spoken questions are natural, never a mistake: a statement asked as a question ("So you want to get back with Max?", "You\'re leaving already?", "You okay?"), a question starting with "So", "And" or "But" ("So what happened?", "And then?"), a short tag ("…, right?", "…, huh?"). Do not turn them into "Do you…?" / "Are you…?".',
    // owner 2026-12-19: "And I kept pushing…" lost its "And"; "something I own" became "owned"
    '- Also never a mistake: a sentence starting with "And", "But" or "So" (a text often goes on from the one before), and a choice between two correct forms (tense after "made" / "said", "I own" / "I owned", "who" / "that"). Only flag what is really wrong or what a native speaker would really find odd.',
    '- Ignore capital letters, a missing full stop or question mark at the end, emoji, names, and normal texting shortcuts (u, lol, ok, btw).',
    // owner 2026-12-19: "let him sleep on my feet" (Lily: "Pip's asleep on my feet") came back as "your feet", "The feet belong to you"
    '- Never change WHO or WHAT they are talking about. Keep their pronouns and possessives (I, you, my, your, he, him, she, her, it, their…) as they wrote them: "let him sleep on my feet" stays "my feet" (they may be playing along, or mean their own feet). Only a wrong form of the same word is a mistake ("I like she" → "her", "me and him went" → "he and I").',
    '- Correct English is never "fixed" because you guess they meant something else, or because it does not match the messages before it. Not sure what they meant? Leave that part as it is. Real slips are still fixed: a missing verb or word ("what wrong" → "what\'s wrong"), a wrong form, a run-on that needs a question mark.',
    `- "why": ${en ? 'plain English, said to them ("you")' : 'Vietnamese with full diacritics, said to them in the second person'}, one short line of at most 18 words, about that mistake only: for an "error" the English rule that makes it wrong; for a "style" one say it is already correct and what sounds more natural; never a guess at what they meant or who owns what.`,
    `- "fixed": their WHOLE message as a person would ${face ? 'say' : 'text'} it (never an answer to it, never only a part of it: every sentence of theirs is in it), keeping their meaning, tone, capitals, end punctuation and as many of their words as possible. If nothing needs changing, copy their message and list no mistakes. Every change in "fixed" is one of your mistakes: never change anything you do not list.`,
    '- Keep what they MEAN, even when it does not fit the messages before it: "right" says the same thing better, never something else (not "slower" for "faster", not "no" for "yes").',
    // owner 2026-12-19: "fwb = friend with beer" (a joke) was "fixed" to "friends with benefits"
    // owner 2026-12-22: "where are you? I come to see you a bit" came back as "I came to see you" ("a visit that already happened")
    `- Before you change a tense, decide WHEN they mean: the past, now, or what is about to happen. Take it from the message itself and from what is going on, never from the verb form alone (Vietnamese verbs do not change, so a bare present verb is often a plan). "Where are you? I come to see you a bit" is about now: they are on their way, so "I'm coming to see you" or "I'll come see you", never "I came". Use the past only when the message or the talk clearly says it is over ("yesterday", "last night", an answer about what happened).`,
    '- Jokes, puns and their own made-up meanings are theirs ("fwb = friend with beer"): never "fix" them into the usual phrase or meaning. Only a real slip inside them (a missing -s) may be noted.',
    '- Every "right" appears in "fixed". Do not invent mistakes. A short, correct message gets an empty list.',
    '- A message that is not in English: copy it into "fixed" and list no mistakes.',
    ...(rejected.length ? [`- ${you} said these earlier corrections were wrong; never suggest them, or the same change, again: ${rejected.map((r) => `${JSON.stringify(r.wrong)} → ${JSON.stringify(r.right)}`).join('; ')}.`] : []),
  ];
}

/**
 * Whether `fixed` can be the learner's message put right: not something the other person said (even without its emoji), and, for a message
 * of three words or more, sharing at least 40 % of its words (a model that writes its own answer there is not fixing) and
 * the WHOLE message, not a piece of it: at least 60 % as many words (owner 2026-12-20: "process what, what wrong" came back
 * as "what wrong", half the message cut and its mistake kept). Contractions are written out on both sides: "I'm going home"
 * is "I am go home" put right, not another message.
 */
export function isFixOf(fixed: string, text: string, reply: string): boolean {
  const f = plain(fixed);
  if (!f || f === plain(reply)) return false;
  const words = (x: string) => unContracted(x).split(' ').filter(Boolean);
  const t = words(text);
  if (t.length < 3) return true;
  const have = new Set(words(fixed));
  if (plain(fixed).split(' ').length < plain(text).split(' ').length * 0.6) return false;
  return t.filter((w) => have.has(w)).length / t.length >= 0.4;
}

/** Whether a fragment occurs in the message (ignoring case, quotes and punctuation). */
function occurs(fragment: string, text: string): boolean {
  const f = plain(fragment);
  return !!f && ` ${plain(text)} `.includes(` ${f} `);
}

/** What makes two mistakes the same one. */
const keyOf = (m: ChatMistake) => `${plain(m.wrong)}→${plain(m.right)}`;

/**
 * A mistake that only takes a word out ("to" → "") with the word beside it on both sides ("must to" → "must"), so there is
 * something to show, to look for in the fix and to compare. The word before it, unless a pause parts them or the fix changed it
 * too; then the one after. As it was when `fixed` does not take it out. A place told already (its `keyOf` in `told`) is passed
 * over for the next one: "must to go to home" has two extra "to".
 */
function withNeighbour(m: ChatMistake, text: string, fixed: string, told: ReadonlySet<string>): ChatMistake {
  const gone = plain(m.wrong);
  if (!gone || plain(m.right)) return m;
  const toks = text.split(/\s+/).filter((t) => plain(t));
  const bare = (s: string) => s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const n = gone.split(' ').length;
  let first: ChatMistake | null = null;
  for (let i = 0; i + n <= toks.length; i++) {
    if (plain(toks.slice(i, i + n).join(' ')) !== gone) continue;
    const before = i > 0 && !/[.,!?;:]$/.test(toks[i - 1]) ? { wrong: toks.slice(i - 1, i + n), right: toks[i - 1] } : null;
    const after = i + n < toks.length ? { wrong: toks.slice(i, i + n + 1), right: toks[i + n] } : null;
    for (const x of [before, after]) {
      const wrong = x && bare(x.wrong.join(' '));
      if (!x || !wrong || occurs(wrong, fixed) || (fixed && !occurs(x.right, fixed))) continue;
      const found = { ...m, wrong, right: bare(x.right) };
      if (!told.has(keyOf(found))) return found;
      first ??= found;
      break;
    }
  }
  return first ?? m;
}

/** A mistake as it is kept: an extra word with its neighbour, their own pronouns back (./reviewGuard). */
function asKept(m: ChatMistake, text: string, fixed: string, told: ReadonlySet<string>): ChatMistake {
  const x = withNeighbour(m, text, fixed, told);
  return { ...x, right: undoPersonSwaps(x.right, x.wrong, text) };
}

/** Whether it changes nothing. A contraction is no change ("I am" → "I'm"), whatever the model calls it: the thread drops it too (./threads). */
const changesNothing = (m: ChatMistake) => unContracted(m.wrong) === unContracted(m.right);

/** The fix with their own pronouns back ('' when none came). */
const fixOf = (r: Record<string, unknown>, text: string): string => (typeof r.fixed === 'string' ? undoPersonSwaps(clip(r.fixed, 800), text) : '');

/**
 * The model's answer made safe to keep: mistakes that point at words the learner really wrote (others are dropped: an AI that
 * misquotes is not trusted with that point), none that changes nothing, and a fix of the whole message. A mistake the fix does
 * not make is dropped (owner 2026-12-19: "I will come faster" came back fixed as itself with a "→ I'll come slower" that changed
 * what they meant). A change of who they mean ("my feet" → "your feet") is undone in the fix and in each mistake, and a
 * correction the learner dismissed before (`rejected`, a phrase of two words or more) is not shown again (./reviewGuard).
 * `theirs`: what the other person said last. Null when it is no review at all.
 */
export function sanitizeReview(raw: unknown, text: string, theirs = '', rejected: readonly RejectedFix[] = []): MessageReview | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.fixed !== 'string' && !Array.isArray(r.mistakes)) return null;
  const fixedRaw = fixOf(r, text);
  const seen = new Set<string>();
  const mistakes: ChatMistake[] = [];
  for (const x of Array.isArray(r.mistakes) ? r.mistakes : []) {
    const said = parseMistake(x);
    if (!said || !said.wrong || !occurs(said.wrong, text)) continue;
    // their own pronouns back: a "mistake" that only changed who they mean is no mistake (./reviewGuard)
    const m = asKept(said, text, fixedRaw, seen);
    if (changesNothing(m)) continue;
    const key = keyOf(m);
    if (seen.has(key)) continue;
    seen.add(key);
    if (isRejected(m, rejected)) continue;
    mistakes.push(m);
    if (mistakes.length >= MAX_MISTAKES) break;
  }
  // a "fix" that is the other person's words, empty, or not about their message at all is no fix
  const fixed = fixedRaw && isFixOf(fixedRaw, text, theirs) ? fixedRaw : clip(text, 800);
  // with a fix given, each mistake must be one it makes (none when it changes nothing)
  if (fixedRaw) {
    const same = plain(fixed) === plain(text);
    for (let i = mistakes.length - 1; i >= 0; i--) if (same || !occurs(mistakes[i].right, fixed)) mistakes.splice(i, 1);
  }
  // a rewrite with no mistake left to explain it is not shown (owner 2026-12-20: "what wrong" with nothing under it):
  // every card says what changed and why
  return { fixed: mistakes.length ? fixed : clip(text, 800), mistakes };
}

/**
 * Whether the answer really says something about the message, so that "no mistakes" means clean (./produced counts it then). A
 * missing list does not; nor one with an error in it that sanitizeReview had to drop (broken, misquoted, or not made by the
 * fix) while no other error is left; nor a list of which nothing is left for such a reason; nor an empty one, or one of entries
 * that change nothing, beside a rewrite that did change something (a contraction is no change in either). A mistake the learner
 * dismissed before is an answer.
 */
export function saysSomething(raw: unknown, text: string, kept: MessageReview, rejected: readonly RejectedFix[] = []): boolean {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  if (!Array.isArray(r.mistakes)) return false;
  if (kept.mistakes.some((m) => m.kind === 'error')) return true;
  const there = new Set(kept.mistakes.map(keyOf));
  const told = new Set<string>();
  const fixed = fixOf(r, text);
  // what it lists, without the entries that change nothing (null: a broken one)
  const listed = r.mistakes.map(parseMistake).map((m) => {
    if (!m || !m.wrong) return null;
    const x = asKept(m, text, fixed, told);
    told.add(keyOf(x));
    return x;
  }).filter((x) => !x || !changesNothing(x));
  const lost = listed.filter((x) => !x || (!there.has(keyOf(x)) && !isRejected(x, rejected)));
  if (lost.some((x) => !x || x.kind === 'error') || (lost.length && !kept.mistakes.length)) return false;
  if (listed.length) return true;
  return !fixed.trim() || unContracted(fixed) === unContracted(text);
}
