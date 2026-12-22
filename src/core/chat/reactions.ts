// Reactions on messages, as in Messenger, and when a chat may end without a text (docs/chat.md §14). Pure: the six
// reactions, how a model's answer names them, a reaction written INTO a message taken out again (whole or half-streamed),
// whether the learner's message needs words, and what the model is told about the reactions there are.

import type { Feeling } from './moodPrompt';
import type { ChatMsg } from './types';

export const REACTIONS = ['heart', 'like', 'laugh', 'wow', 'sad', 'angry'] as const;
export type Reaction = (typeof REACTIONS)[number];

/** Drawn as emoji: they are content of the chat (the bubbles have them too), not icons of the app. */
export const REACTION_EMOJI: Readonly<Record<Reaction, string>> = { heart: '❤️', like: '👍', laugh: '😂', wow: '😮', sad: '😢', angry: '😡' };

/**
 * A reaction on a message: by the learner on theirs, by them on the learner's (only the other side ever reacts, so a
 * message has one). `r: ''` = taken off, kept with its time so a merge never brings the old one back.
 */
export interface MsgReaction {
  r: Reaction | '';
  at: number;
}

export const isReaction = (v: unknown): v is Reaction => typeof v === 'string' && (REACTIONS as readonly string[]).includes(v);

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

/** "[reaction: heart]", "(reacts with ❤️)", "*reacted: like*", "<reaction>heart</reaction>", closed or not yet, or a line "Reaction: heart". */
const TAG = /<reaction>[^<\n]*(?:<\/?[a-z]*>?|$)|[[(<{*]+\s*"?react(?:ion|ions|s|ed)?\b[^\])>}*\n]*(?:[\])>}*]+|$)|(?<=^|\n)[ \t]*"?reaction"?[ \t]*:[^\n]{0,20}(?=\n|$)/gi;
/** What may be the beginning of one at the end of a stream so far: "[", "(rea", a last line "Rea". */
const HALF = /(?:[[(<{*]+\s*"?|(?<=^|\n)[ \t]*"?(?=[a-z]))([a-z]*)$/i;

/** A message without the reaction tags a model wrote into it; `tag`: what the first one held. Never shown, even half-written. */
export function pullReactionTag(text: string): { text: string; tag: Reaction | null } {
  let tag: Reaction | null = null;
  const out = text.replace(TAG, (m) => {
    tag ??= m.split(/[^\p{L}\p{N}\p{Extended_Pictographic}\uFE0F]+/u).map((w) => (/^react/i.test(w) ? null : readReaction(w))).find((r) => r !== null) ?? null;
    return '';
  });
  return { text: out === text ? text : out.replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, ''), tag };
}

/** The stream so far without the end that may be the beginning of a tag (live display only: a finished text keeps it). */
export function hideHalfTag(soFar: string): string {
  const m = HALF.exec(soFar);
  const w = m?.[1].toLowerCase() ?? '';
  return m && ('react'.startsWith(w) || w.startsWith('react')) ? soFar.slice(0, m.index).trimEnd() : soFar;
}

// ───────────────────────── ending without a text ─────────────────────────

/**
 * How far the person may go without a text to this message. 'no': words are needed; 'react': a reaction can be the whole
 * answer; 'read': they are cross, so they may also leave it read, with nothing.
 */
export type Wordless = 'no' | 'react' | 'read';

const PRE = "^(?:(?:and|but|so|hey|hi|ok|okay|well|oh|btw|um|then|now|honey|babe)[ ,]+)*";
/** A question, with or without its mark (learners often leave it out). */
const ASKS = [
  new RegExp(`${PRE}(?:what(?! an? )|where|why|who|whose|which|how)\\b`, 'i'),
  new RegExp(`${PRE}when(?:'s| (?:do|does|did|is|are|was|were|will|can|could|should|would))\\b`, 'i'),
  new RegExp(`${PRE}(?:is|are|am|was|were|does|did|can|could|will|would|shall|should|may) (?:i|you|he|she|it|we|they|this|that|there|your|my)\\b`, 'i'),
  new RegExp(`${PRE}(?:do|have) (?:i|you|we|they)\\b`, 'i'),
  /\b(?:tell|show|send|answer|help) me\b|\blet me know\b/i,
];
const SORRY = /\b(?:sorry|apolog\w*|forgive|my (?:bad|fault))\b/i;
/** Something heavy: a person answers that with words. */
const HEAVY =
  /\b(?:died|dead|death|passed away|funeral|hospital|surgery|cancer|accident|suicid\w*|(?:kill|hurt|harm)(?:ing)? myself|want to die|depress\w*|anxi(?:ous|ety)|panic|lonely|crying|cried|scared|hopeless|heartbroken|broke up|divorc\w*|miscarriage|pregnant|got fired|lost my (?:job|mom|mum|dad|father|mother|dog|cat|\w+)|(?:can't|cannot|can not) (?:sleep|breathe|take it|do this))\b/i;

/** The learner's message has a question, an apology or something heavy in it: never answered with a reaction alone. */
export function needsWords(text: string): boolean {
  const t = text.replace(/[\u2018\u2019]/g, "'");
  if (t.includes('?') || SORRY.test(t) || HEAVY.test(t)) return true;
  return t.split(/[.!;\n]+/).some((s) => ASKS.some((r) => r.test(s.trim())));
}

const CROSS: ReadonlySet<string> = new Set(['angry', 'hurt', 'sulking', 'jealous', 'heartbroken']);

/** `window`: the chat before this message. The first thing ever said to them always gets words. */
export function wordlessFor(text: string, window: readonly ChatMsg[], feeling?: Pick<Feeling, 'mood' | 'strength'>): Wordless {
  if (!window.some((m) => m.from === 'them') || needsWords(text)) return 'no';
  return feeling && feeling.strength >= 2 && CROSS.has(feeling.mood) ? 'read' : 'react';
}

const BYE =
  /\b(?:good ?bye|bye+|good ?night|gn|cya|ttyl|take care|sweet dreams|sleep (?:well|tight)|catch you later|back to work|(?:gotta|(?:have|need|got) to|should) (?:go|run|leave|sleep)(?! to (?!bed|sleep|work))|(?:talk|text|speak)(?: to)?(?: you| u)? (?:later|soon|tomorrow)|have a (?:good|nice|great|lovely) (?:day|night|one|evening|weekend|shift))\b|(?<!\bto )\bsee (?:you|u|ya)\b(?:(?: \w+){0,4} (?:later|soon|tomorrow|tonight|then|around|again)\b|\W*$)/i;
const ACK = /^(?:(?:ok(?:ay)?|k|kk|sure|alright|all right|got it|cool|nice|great|yes|yeah|yep|thanks|thank you|thx|ty|haha+|lol|hehe+|you too|same)(?: so much| a lot| then)?[\s,.!~]*)+$/i;

/** Whether the message closes the talk: a goodbye, or a last "ok" / "thanks" / "haha". A hint for the model, nothing more. */
export function closingOf(text: string): 'bye' | 'ack' | null {
  const t = text.replace(/\p{Extended_Pictographic}|\uFE0F|\p{Emoji_Modifier}/gu, '').replace(/[\u2018\u2019]/g, "'").trim();
  return needsWords(t) ? null : BYE.test(t) ? 'bye' : ACK.test(t) ? 'ack' : null;
}

// ───────────────────────── what the model is told ─────────────────────────

const quote = (s: string) => `"${s.replace(/\s+/g, ' ').trim().slice(0, 120)}"`;

/** The reactions of the chat so far, for the prompt (none: no lines). `window`: the messages before the new one; `answer`: they answer one (else they write first). */
export function reactionLines(window: readonly ChatMsg[], you: string, answer = true): string[] {
  const lastMine = Math.max(0, ...window.filter((m) => m.from === 'me').map((m) => m.at));
  const out: string[] = [];
  for (const m of window) {
    const r = m.react?.r;
    if (m.from === 'them' && r) out.push(`- ${you} put ${REACTION_EMOJI[r]} (${r}) on your text ${quote(m.text)}${m.react!.at > lastMine ? ', since their last message' : ''}.`);
    else if (m.from === 'me' && r) out.push(`- You put ${REACTION_EMOJI[r]} (${r}) on their ${quote(m.text)}${m.ended ? ' and wrote nothing' : ''}.`);
  }
  const last = window[window.length - 1];
  const lines = out.slice(-6);
  if (answer && last?.ended && !last.react?.r) lines.push(`- You read their ${quote(last.text)} and did not answer it. It stands at the beginning of the last message below: only what comes after it is new, so answer and review only that.`);
  if (!lines.length) return [];
  return ['', 'REACTIONS IN THIS CHAT (small signs, already seen by both; you may pick up on one of theirs in passing, or say nothing about it; never thank them for it, never list them):', ...lines];
}
