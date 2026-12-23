// Reactions on messages, as in Messenger, and when a chat may end without a text (docs/chat.md §14). Pure: the six
// reactions, how a model's answer names them, a reaction written INTO a message taken out again (whole or half-streamed),
// whether the learner's message needs words, and what the model is told about the reactions there are.

// (the town's own idea of an apology: what can mend a quarrel is never left without words)
import { SORRY } from '../town/moodEffects';
import type { Feeling } from './moodPrompt';
import { isReaction, type Reaction } from './reactionKinds';
import { saidAt } from './threads';
import type { ChatMsg } from './types';

export { isReaction, REACTIONS, type MsgReaction, type Reaction } from './reactionKinds';

/** Drawn as emoji: they are content of the chat (the bubbles have them too), not icons of the app. */
export const REACTION_EMOJI: Readonly<Record<Reaction, string>> = { heart: '❤️', like: '👍', laugh: '😂', wow: '😮', sad: '😢', angry: '😡' };

const NEAR: Readonly<Record<string, Reaction>> = {
  love: 'heart', hearts: 'heart', red_heart: 'heart', kiss: 'heart', thumbs_up: 'like', thumbsup: 'like', thumb: 'like', ok: 'like', haha: 'laugh', lol: 'laugh', joy: 'laugh', funny: 'laugh',
  surprised: 'wow', shocked: 'wow', cry: 'sad', crying: 'sad', tear: 'sad', mad: 'angry', anger: 'angry',
};
/** Emoji a model may write for one of the six (skin tones and variation marks dropped first). */
const EMOJI: Readonly<Record<string, Reaction>> = {
  '❤': 'heart', '♥': 'heart', '💕': 'heart', '💖': 'heart', '💗': 'heart', '🥰': 'heart', '😍': 'heart', '😘': 'heart',
  '👍': 'like', '👌': 'like', '😂': 'laugh', '🤣': 'laugh', '😆': 'laugh', '😮': 'wow', '😲': 'wow', '😯': 'wow', '😢': 'sad', '😭': 'sad', '😡': 'angry', '😠': 'angry',
};
const bare = (s: string) => s.replace(/\uFE0E|\uFE0F|\p{Emoji_Modifier}/gu, '').trim();

/** The reaction a model named, read kindly (its case, near words, the emoji itself); null: none, or nothing known. */
export function readReaction(raw: unknown): Reaction | null {
  if (typeof raw !== 'string') return null;
  const s = bare(raw).toLowerCase().replace(/[\s-]+/g, '_');
  return isReaction(s) ? s : Object.hasOwn(NEAR, s) ? NEAR[s] : Object.hasOwn(EMOJI, s) ? EMOJI[s] : null;
}

/** A message that is nothing but one of those emoji: a reaction written in the wrong place. */
export function emojiOnly(text: string): Reaction | null {
  const s = bare(text);
  return Object.hasOwn(EMOJI, s) ? EMOJI[s] : null;
}

/** "<reaction>heart</reaction>", closed or not yet: always the model's own markup. */
const MARKUP = /<reaction>[^<\n]*(?:<\/?[a-z]*>?|$)/gi;
/** Something in brackets that begins with "react…": only a tag when `tagOf` says so ("(reaction to the movie, I guess)" is a text). */
const BRACKETS = /[[(<{*]+\s*("?react[^\])>}*\n]*)(?:[\])>}*]+|$)/gi;
/** A line of its own: "Reaction: heart". */
const LINE = /(?<=^|\n)[ \t]*("?reaction"?[ \t]*:[^\n]{0,20})(?=\n|$)/gi;

/** What "reaction: heart", "reacts with a heart", "reaction" names; undefined: these are words of the message. `label`: "reaction: anything" is a tag too. */
function tagOf(inside: string, label: boolean): Reaction | null | undefined {
  const m = /^react(?:ions?|s|ed)?(?![a-z])\s*([:=]?)\s*(?:with\s+)?(?:an?\s+)?(.*?)(?:\s+emoji)?$/i.exec(inside.replace(/"/g, '').trim());
  if (!m) return undefined;
  const r = readReaction(m[2]);
  return r ?? (!m[2] || (label && m[1]) ? null : undefined);
}

/** A message without the reaction tags a model wrote into it; `tag`: what the first one held. */
export function pullReactionTag(text: string): { text: string; tag: Reaction | null } {
  let tag: Reaction | null = null;
  const drop = (label: boolean) => (whole: string, inside: string) => {
    const r = tagOf(inside, label);
    if (r === undefined) return whole;
    tag ??= r;
    return '';
  };
  const out = text
    .replace(MARKUP, (m) => {
      tag ??= readReaction(m.replace(/<[^>]*>?/g, ''));
      return '';
    })
    .replace(BRACKETS, drop(true))
    .replace(LINE, drop(false));
  return { text: out === text ? text : out.replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, ''), tag };
}

/** What may be a tag not yet whole at the end of a stream so far: "[", "(rea", "(reacts wi", a last line "Reaction: he". */
const HALF_BRACKET = /[[(<{*]+\s*"?([a-z]*)([^[\](){}<>*\n]*)$/i;
const HALF_LINE = /(?<=^|\n)[ \t]*"?([a-z]+)("?[ \t]*:[^\n]{0,20})?$/i;

/** The stream so far without an end that may become a tag (live display only: a finished text keeps what is no tag). */
export function hideHalfTag(soFar: string): string {
  const b = HALF_BRACKET.exec(soFar);
  if (b) {
    const w = b[1].toLowerCase();
    if (b[2] ? /^react(?:ions?|s|ed)?$/.test(w) : 'react'.startsWith(w) || w.startsWith('react')) return soFar.slice(0, b.index).trimEnd();
  }
  const l = HALF_LINE.exec(soFar);
  if (l && (l[2] ? l[1].toLowerCase() === 'reaction' : 'reaction'.startsWith(l[1].toLowerCase()))) return soFar.slice(0, l.index).trimEnd();
  return soFar;
}

// ───────────────────────── ending without a text ─────────────────────────

/**
 * How far the person may go without a text to this message. 'no': words are needed; 'react': a reaction can be the whole
 * answer; 'read': they are cross, so they may also leave it read, with nothing.
 */
export type Wordless = 'no' | 'react' | 'read';

/** The clauses of a message: learners join sentences with commas. */
const clauses = (t: string) => t.split(/[.,!;\n]+/).map((s) => s.trim()).filter(Boolean);
const PRE = '^(?:(?:and|but|so|hey|hi|ok|okay|well|oh|btw|um|then|now|honey|babe|baby|darling|dear|sweetie|my love) )*';
const YOU_ARE = "(?:ok(?:ay)?|alright|all right|there|free|busy|mad|angry|upset|sure|awake|up|home|coming|hungry|tired|sleepy|serious|kidding|good)";
/** A question, with or without its mark (learners often leave it out). */
const ASKS = [
  new RegExp(`${PRE}(?:what(?! an? )|where|why|who|whose|which|how)\\b`, 'i'),
  new RegExp(`${PRE}when(?:'s| (?:do|does|did|is|are|was|were|will|can|could|should|would))\\b`, 'i'),
  // (a name first: "Lily what is it", "Lily how's work")
  /^[\w']+ (?:what|where|when|why|who|how)(?:'s| (?:is|are|was|were|do|does|did|can|could|will|would|should|about))\b/i,
  // turned round, wherever it stands: "baby are you free", "i miss you are you free"
  /\b(?:are|were|do|did|can|could|will|would|should) you\b/i,
  new RegExp(`${PRE}(?:is|are|am|was|were|does|did|can|could|will|would|shall|should|may) (?:i|he|she|it|we|they|this|that|there|your|my)\\b`, 'i'),
  new RegExp(`${PRE}(?:do|have) (?:i|you|we|they)\\b`, 'i'),
  // with its first words left out: "want to go out tonight", "you okay", "any plans"
  new RegExp(`${PRE}(?:you )?(?:want|wanna)\\b`, 'i'),
  new RegExp(`${PRE}(?:you )?(?:still )?${YOU_ARE}(?: (?:now|today|tonight|tomorrow|later))$`, 'i'),
  new RegExp(`${PRE}you (?:still )?${YOU_ARE}$`, 'i'),
  new RegExp(`${PRE}(?:you (?:miss|remember|like|need)|any)\\b`, 'i'),
  /^(?:and you|right|huh)$/i,
  /\b(?:tell|show|send|answer|help) me\b|\blet me know\b/i,
];
/** Something heavy: a person answers that with words. */
const HEAVY =
  /\b(?:died|dead|death|passed away|funeral|hospital|sick|surgery|cancer|accident|suicid\w*|(?:kill|hurt|harm)(?:ing)? myself|want to die|depress\w*|anxi(?:ous|ety)|panic|lonely|crying|cried|scared|hopeless|heartbroken|broke up|divorc\w*|miscarriage|pregnant|got fired|lost my (?:job|mom|mum|dad|father|mother|dog|cat|\w+)|(?:can't|cannot|can not) (?:sleep|breathe|take it|do this))\b|(?:\b(?:is|am|are|was|were|be|been|feel|feels|fell|got|very|really|seriously)|'[ms]) (?:\w+ )?ill\b/i;

/** Something heavy (somebody died, they are sick, they cannot go on). */
export const isHeavy = (text: string): boolean => HEAVY.test(text.replace(/[\u2018\u2019]/g, "'"));

/** The learner's message has a question, an apology or something heavy in it: never answered with a reaction alone. */
export function needsWords(text: string): boolean {
  const t = text.replace(/[\u2018\u2019]/g, "'");
  if (t.includes('?') || SORRY.test(t) || HEAVY.test(t)) return true;
  return clauses(t).some((s) => ASKS.some((r) => r.test(s)));
}

const CROSS: ReadonlySet<string> = new Set(['angry', 'hurt', 'sulking', 'jealous', 'heartbroken']);

/**
 * `window`: the chat before this message. The first thing ever said to them always gets words; nobody leaves two in a row
 * read with nothing.
 */
export function wordlessFor(text: string, window: readonly ChatMsg[], feeling?: Pick<Feeling, 'mood' | 'strength'>): Wordless {
  if (!window.some((m) => m.from === 'them') || needsWords(text)) return 'no';
  const mine = [...window].reverse().find((m) => m.from === 'me');
  const silentBefore = !!mine?.ended && !mine.react?.r;
  return !silentBefore && feeling && feeling.strength >= 2 && CROSS.has(feeling.mood) ? 'read' : 'react';
}

/** The ways to say goodbye, each a whole clause ("take care of Pip", "i didn't sleep well" are none). */
const BYES = [
  "(?:good ?bye|bye+(?: ?bye+)?|good ?night|night night|gn|cya|ttyl|sweet dreams)(?! (?:was|is|kiss|sleep))(?: (?:my |to you )?[\\w']+)?",
  "take care(?: of yourself)?",
  "(?:have a )?(?:good|nice|great|lovely) (?:night|evening|weekend)|have a (?:good|nice|great|lovely) (?:day|one|shift)",
  "(?:catch|(?:i'll |i will |let's )?(?:talk|text|speak)(?: to| with)?)(?: you| u)? (?:later|soon|tomorrow)",
  "(?:i'll |i will )?see (?:you|u|ya)(?:(?: [\\w']+){0,5} (?:later|soon|tomorrow|tonight|then|around|again|there))?",
  "(?:i |i'm |im )?(?:really )?(?:gotta|got to|have to|need to|must|should|going to|gonna) (?:go|run|sleep|(?:go |get )?(?:back )?to (?:work|bed|sleep)|(?:go |get )?back(?: home)?|(?:go|get) home)",
].join('|');
const TAIL = "(?: (?:now|then|too|soon|okay|ok|today|tonight))*";
const BYE = new RegExp(`${PRE}(?:${BYES})${TAIL}(?: (?:and |so )?(?:${BYES})${TAIL})*$`, 'i');
/** …or a plain goodbye at the end of a clause with more in it ("i'm tired good night"), when nobody is only telling of one. */
const BYE_LAST = /(?<!\b(?:said|say|says|saying|a|the|to|my|your|his|her|no|last|kissed)) (?:good ?bye|bye+|good ?night)$/i;
const ACK = /^(?:(?:ok(?:ay)?|k|kk|sure|alright|all right|got it|cool|nice|great|yes|yeah|yep|thanks|thank you|thx|ty|haha+|lol|hehe+|you too|same)(?: so much| a lot| then)?[\s,.!~]*)+$/i;

/**
 * Whether the message closes the talk: its LAST clause is a goodbye, or all of it is a last "ok" / "thanks" / "haha" (not when
 * that answers a question of theirs: `window`, the chat before). A hint for the model, and what makes an empty answer one.
 */
export function closingOf(text: string, window: readonly ChatMsg[] = []): 'bye' | 'ack' | null {
  const t = text.replace(/\p{Extended_Pictographic}|\uFE0F|\p{Emoji_Modifier}/gu, '').replace(/[\u2018\u2019]/g, "'").replace(/[ \t]+/g, ' ').trim();
  if (needsWords(t)) return null;
  const last = clauses(t).at(-1) ?? '';
  if (BYE.test(last) || BYE_LAST.test(last)) return 'bye';
  if (!ACK.test(t)) return null;
  const mine = window.map((m) => m.from).lastIndexOf('me');
  return window.slice(mine + 1).some((m) => m.text.includes('?')) ? null : 'ack';
}

/** What a message allows: how far they may go without a text, whether it closes the talk. */
export interface Ending {
  wordless: Wordless;
  closing: 'bye' | 'ack' | null;
}

/**
 * An answer with no text: the reaction that stands for it, null for none (left on read), undefined when it is no answer. Only
 * somebody cross leaves a message read with nothing; from anybody else a plain 👍 stands where a goodbye got "none", or
 * where the reaction has a name nobody knows.
 */
export function noTextAnswer(raw: unknown, end: Ending): Reaction | null | undefined {
  if (end.wordless === 'no') return undefined;
  const r = readReaction(raw);
  if (r || end.wordless === 'read') return r;
  const named = typeof raw === 'string' && !!raw.trim() && raw.trim().toLowerCase() !== 'none';
  return named || end.closing ? 'like' : undefined;
}

// ───────────────────────── what the model is told ─────────────────────────

const quote = (s: string) => `"${s.replace(/\s+/g, ' ').trim().slice(0, 120)}"`;

/** The reactions of the chat so far, for the prompt (none: no lines); the learner's only once, with their first message after it. `window`: the messages before the new one; `answer`: they answer one (else they write first). */
export function reactionLines(window: readonly ChatMsg[], you: string, answer = true): string[] {
  const lastMine = Math.max(0, ...window.filter((m) => m.from === 'me').map(saidAt));
  const out: string[] = [];
  for (const m of window) {
    const r = m.react?.r;
    if (m.from === 'them' && r && m.react!.at > lastMine) out.push(`- ${you} put ${REACTION_EMOJI[r]} (${r}) on your text ${quote(m.text)}, since their last message.`);
    else if (m.from === 'me' && r) out.push(`- You put ${REACTION_EMOJI[r]} (${r}) on their ${quote(m.text)}${m.ended ? ' and wrote nothing' : ''}.`);
  }
  const last = window[window.length - 1];
  const lines = out.slice(-6);
  if (answer && last?.ended && !last.react?.r) lines.push(`- You read their ${quote(last.text)} and did not answer it. It stands at the beginning of the last message below: only what comes after it is new, so answer and review only that. Do not leave them without anything twice in a row: write or react this time.`);
  if (!lines.length) return [];
  return ['', 'REACTIONS IN THIS CHAT (small signs, already seen by both; you may pick up on one of theirs in passing, or say nothing about it; never thank them for it, never list them):', ...lines];
}
