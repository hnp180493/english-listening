// A talk with a goal ("Tình huống", docs/chat.md §18). Two halves, one for each request of a "Gửi" (docs/chat.md §2): what the
// person is told (their side of the counter, and what gets in the way), and what the review of the learner's message is asked
// besides the English: which of the things to get done that message did. No request of its own. Pure.

import type { JsonObjectSchema } from '../ai';
import { plain } from './notes';

export interface TaskStep {
  id: string;
  /** When it is done. */
  en: string;
  /** Not done before the person has said this word in the talk (an allergy is not settled before the sauce was told). */
  told?: string;
}

/** One situation as the model hears it (data/city/situations.ts). */
export interface TalkTask {
  /** Their side: what is true at their counter. */
  brief: string;
  /** What gets in the way: known to them, not to the learner. */
  twist: string;
  steps: readonly TaskStep[];
  /** The ids done before this message. */
  done: readonly string[];
  /** The `told` words the person has said since the talk began (their turns before the last 24 are not sent any more). */
  told?: readonly string[];
}

/** The section of the person's prompt. */
export function taskLines(t: TalkTask, you: string): string[] {
  return [
    '',
    `WHY ${you.toUpperCase()} IS HERE NOW (this talk has a purpose; you two still know each other exactly as above):`,
    `- It is an errand you two act out so that ${you} can practise. Play it as real, but nothing said in it is a fact about ${you}'s life (an allergy, a booking, a broken phone, a missed bus), and nothing in it hurts or pleases you for longer than this talk. "memory" is always empty here: no notes, "summary": "", "story": "".`,
    `- ${t.brief}`,
    `- What ${you} does not know: ${t.twist} Let it come out when it naturally would, once, and let them find their way round it.`,
    '- Play your side as a real person at work does: answer what they ask, ask back what you truly need to know, one thing at a time. If something they say is unclear, ask, as anybody would.',
    `- Never do ${you}'s part for them: never say what they should ask or say next, never offer what they have not asked for just to help them along. Small talk is fine, short. It does not have to be over quickly.`,
  ];
}

/** The section of the review's prompt. `reply`: what the person answered to the message. */
export function taskReview(t: TalkTask, you: string, name: string, reply: string): string[] {
  return [
    '',
    `ALSO ("done"): ${you} came to ${name} to get some things done. Say which of them the newest message got done, by ${you}'s OWN words in English. "id" is its name below, "words" the exact words of the newest message that did it, copied as they stand there, mistakes and all.`,
    '- Mistakes do not matter here, as long as a real person would have understood.',
    `- Not done: a greeting; a bare "yes" or "ok" to something ${name} said; something they only say they are going to do; something said in an earlier message.`,
    `- The list (in it "they" is ${you}, "you" is ${name}):`,
    ...t.steps.filter((s) => !t.done.includes(s.id)).map((s) => `  - "${s.id}": ${s.en}`),
    `- ${name} answered it: ${JSON.stringify(reply.replace(/\s+/g, ' ').trim().slice(0, 400))} (only to understand, never a reason to tick something ${you} did not say).`,
    '- An empty list, the usual one, when it got none of them done.',
  ];
}

/** The key of the review's JSON, as the schema wants it. */
export function doneSchema(steps: TalkTask['steps']): JsonObjectSchema['properties'][string] {
  return { type: 'array', items: { type: 'object', properties: { id: { type: 'string', enum: steps.map((s) => s.id) }, words: { type: 'string' } }, required: ['id', 'words'] } };
}

/** Words that get nothing done by themselves: a greeting, a yes, a thank you, the small words of any sentence. */
const EMPTY_WORDS = new Set(
  "hi hello hey bye good morning afternoon evening night yes yeah yep yup no nope not ok okay sure right alright fine great nice please thanks thank well oh um uh hmm so and but or a an the i me my mine you your he she we they him her us them i'm it it's its is am are was were be do does did don't can could will would to of for from in on at with that that's this there how what who why meet meeting today now here too very much just really love".split(' '),
);
/** Two words that ask something real together, though "how" alone is half a greeting. */
const HOW = /\bhow (much|many|long|far|often|soon)\b/g;
/** A real question may have one word of its own ("is it spicy", "where is it"): the way it opens is the other one. */
const ASKS = /^(is|are|was|does|do|did|can i|could i|may i|which|where|when|what) (?!you\b)/;
/** The words that say something of their own. */
const contentOf = (s: string): number => {
  const p = plain(s);
  return (p.match(HOW) ?? []).length * 2 + p.replace(HOW, ' ').split(' ').filter((w) => w && !EMPTY_WORDS.has(w)).length + (ASKS.test(p) ? 1 : 0);
};

/** Whether these words (or the pieces of them, "a small one … to take away") are all in the message and say something: two words of content at least. */
export function saysIt(words: unknown, text: string): boolean {
  const parts = typeof words === 'string' ? words.split(/…|\.{3}/).map(plain).filter(Boolean) : [];
  const mine = ` ${plain(text)} `;
  return parts.length > 0 && parts.every((p) => mine.includes(` ${p} `)) && contentOf(parts.join(' ')) >= 2;
}

/**
 * The things this message got done, of those still open. The model is not trusted alone (the last tick pays xu): each needs
 * the learner's own words, really in `text` (the message reviewed) and more than a greeting or a yes. `theirs`: what the
 * person has said lately, their answer to it included.
 */
export function doneNow(t: TalkTask, raw: unknown, text: string, theirs: string): string[] {
  const said = (Array.isArray(raw) ? raw : []).filter((x): x is { id: unknown; words: unknown } => !!x && typeof x === 'object');
  const heard = theirs.toLowerCase();
  return t.steps.filter((s) => !t.done.includes(s.id) && (!s.told || t.told?.includes(s.told) || heard.includes(s.told)) && said.some((x) => x.id === s.id && saysIt(x.words, text))).map((s) => s.id);
}
