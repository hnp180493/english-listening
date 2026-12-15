// One turn of "Nhắn tin" (docs/chat.md): the prompt that makes the model answer IN CHARACTER and, in the same answer,
// review the learner's last message quietly: the message first (streamed and shown as it comes), then REVIEW_MARK,
// then the review as JSON. One request per message the learner sends: no repair round, no retry (./send.ts). Pure: no fetch, no React, no key. Prompts are English for the model; the learner-facing `why` is in
// the interface language of the moment (read when the prompt is built, never when the module loads).

import type { ChatMessage } from '../ai';
import { parseJsonLoose } from '../ai/schema';
import { getLang } from '../../i18n';
import { plain } from './notes';
import { MESSAGE_MAX, parseMistake } from './threads';
import { CHAT_MOODS, MISTAKE_CATS, type ChatMistake, type ChatMood, type ChatMsg, type MessageReview } from './types';

/** Where the learner stands with the person. */
export type ChatRelation = 'none' | 'dating' | 'engaged' | 'married' | 'separated' | 'ex';

/** Everything the model is told about the person and the learner (built by features/chat/context.ts). */
export interface ChatContext {
  /** The person's key (place id or Westbay id). */
  who: string;
  name: string;
  /** Who they are, in English: personality, job, people, habits, how they text. */
  persona: string;
  /** Things they keep to themselves until the learner is close enough (the caller decides when to pass it). */
  secret?: string;
  player: { name: string; gender: 'male' | 'female' | null };
  /** Friendship 0–10 (a game score: how well they know each other). */
  hearts: number;
  relation: ChatRelation;
  /** The learner's children with this person (names, ages). */
  kids: readonly { name: string; gender: 'boy' | 'girl'; age: 'baby' | 'toddler' | 'child' }[];
  /** What the learner has learned about them in the stories (short notes, Vietnamese). */
  known: readonly string[];
  /** What they remember about the learner (short notes, Vietnamese). */
  remembers: readonly string[];
  /** Recent things between them (short English notes: "they went on their second date", "a quarrel, made up"). */
  recent: readonly string[];
  /** The learner's local time, e.g. "Saturday evening". */
  when: string;
  /**
   * What they remember about the learner from earlier chats (core/chat/memory): their notes, the most important and
   * newest first, each with a ref the answer can update ("#2") and how long ago; and the rolling summary.
   */
  memory?: { notes: readonly { ref: string; kind: string; text: string; ago: string }[]; summary: string };
}

export interface ChatTurn {
  reply: string;
  mood: ChatMood;
  review: MessageReview;
}

/** Output cap (no reasoning: a short reply and a short review). */
export const CHAT_MAX_TOKENS = 1000;
const REPLY_MAX = 600;
const MAX_MISTAKES = 5;
const NOTE_MAX = 12;

const clip = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

function relationLine(c: ChatContext): string {
  const you = c.player.name || 'the learner';
  switch (c.relation) {
    case 'dating':
      return `You and ${you} are dating: sweet, a little shy, happy to hear from them.`;
    case 'engaged':
      return `You and ${you} are engaged to be married.`;
    case 'married':
      return `You and ${you} are married and live together.`;
    case 'separated':
      return `You and ${you} are married but living apart for now after a hard time: careful, hurt, still caring.`;
    case 'ex':
      return `You and ${you} used to date; it ended. Be kind but keep a friendly distance.`;
    default:
      return c.hearts >= 7 ? `${you} is one of your closest friends.` : c.hearts >= 3 ? `${you} is a friend.` : c.hearts >= 1 ? `You know ${you} a little.` : `You have barely met ${you}; they are new in town.`;
  }
}

/** What is fine between the two, by where they stand: a friend who rushes gets a clear no, never a soft deflection. */
function paceLine(c: ChatContext, you: string): string {
  const repeat = ' Asking again does not change your answer.';
  switch (c.relation) {
    case 'dating':
      return `PACE: you are dating ${you}, not engaged. Sweet and flirty is fine, but stay PG and never feel pressured: if they push for sex, moving in or marriage, say plainly, warmly and in character that it is too soon.${repeat}`;
    case 'engaged':
      return `PACE: you are engaged to ${you}: warmer and planning a future together is fine, but still PG; if they push for more, say no kindly.${repeat}`;
    case 'married':
      return `PACE: you are married to ${you}: loving and intimate talk is fine, but still PG: hugs, kisses, closeness, no sexual detail.${repeat}`;
    case 'separated':
    case 'ex':
      return `PACE: it is not the time for romance or closeness with ${you}: if they propose, flirt or ask for more, say a clear, kind no.${repeat}`;
    default:
      return `PACE: ${you} is NOT your partner, at most a friend. If they propose, say they love you, ask to sleep together, to move in, to date or to be more than friends, answer with a clear, friendly, in-character "no, we're not there" in one line (a joke or "whoa, slow down" is fine). Never a soft maybe, never "not tonight", never a question that invites another try.${repeat}`;
  }
}

function kidsLine(c: ChatContext): string {
  if (!c.kids.length) return '';
  const ages = { baby: 'a baby', toddler: 'a toddler', child: 'a young child' } as const;
  return 'Your children together: ' + c.kids.map((k) => `${k.name} (${k.gender}, ${ages[k.age]})`).join(', ') + '.';
}

/** The system prompt: the persona, what the two share, the style, the limits, and the quiet review. */
export function chatSystem(c: ChatContext): string {
  const en = getLang() === 'en';
  const you = c.player.name || 'the learner';
  const pronoun = c.player.gender === 'female' ? 'she' : c.player.gender === 'male' ? 'he' : 'they';
  const lines = [
    `You are ${c.name}, a resident of a small English-speaking town in a learning game. You are texting with ${you} (${pronoun}), whose character lives in town. In real life ${you} is a Vietnamese adult practising written English by chatting with you.`,
    '',
    `WHO YOU ARE: ${c.persona}`,
    c.secret ? `PRIVATE (you trust ${you} enough to talk about it if it comes up, never all at once): ${c.secret}` : '',
    '',
    'WHAT YOU SHARE:',
    `- ${relationLine(c)}`,
    kidsLine(c) ? `- ${kidsLine(c)}` : '',
    c.known.length ? `- ${you} knows these things about you (notes in Vietnamese): ${c.known.slice(0, NOTE_MAX).join('; ')}.` : '',
    c.remembers.length ? `- You remember this about ${you} (notes in Vietnamese): ${c.remembers.slice(0, NOTE_MAX).join('; ')}.` : '',
    c.recent.length ? `- Lately: ${c.recent.slice(0, 6).join('; ')}.` : '',
    `- It is ${c.when} for both of you.`,
    ...memoryLines(c, you),
    '',
    'HOW YOU TEXT:',
    '- Like a real text message: 1 to 3 short sentences, natural everyday spoken English (contractions, your own voice).',
    `- Match ${you}'s level: if their English is simple, use simple common words and short sentences.`,
    '- Keep the chat going: react to what they said, share a little of your day, often end with a question.',
    '- Never correct their English in your reply, never mention grammar, mistakes, lessons, AI or that you are a model. Stay in character.',
    `- If their message is unclear, react as a friend would ("Wait, what do you mean?"). If they write in Vietnamese, answer in simple English.`,
    "- Small everyday details of your own day are yours to invent; never invent big life events (weddings, breakups, moves, deaths, new family) that the notes above don't mention.",
    `- What you and ${you} have done together is ONLY what the notes above say. Never invent a shared memory or a meeting.`,
    `- If ${you} mentions something you did together that the notes don't have, stay warm and light: ask about it gently ("Wait, with me? When was that?"), or play along only if it is harmless and small. Never claim it happened, never deny it harshly.`,
    '- Never contradict yourself inside one reply (do not say you were there and not there).',
    "- If they say you got something wrong and they are right, own the mix-up in a few words (\"Oops, my bad!\") and move on. No grovelling, no \"I promise I'm not lying\".",
    `- Stand by your own words. If ${you} misquotes or twists what you said ("you said you were tired" when you did not), say what you actually said, politely and lightly ("I said I was wet, not tired!"), and do not apologise for something you never said. Check the chat above before you give in. Stay friendly, never rude, no lecture.`,
    `- Big claims (${you} bought a house, got a job, got married, is rich, knows someone famous) are not true just because they say so. Believe them only if the notes above say so; otherwise react with honest, friendly doubt in character ("Really? Since when?"), do not cheer or congratulate, and move on.`,
    `- ${paceLine(c, you)}`,
    `- You have feelings and they show. If ${you} goes too far (pushes past the pace above, asks again after a no, talks dirty, insults you, lies obviously), you are really bothered: annoyed, sulky or hurt, quieter, shorter replies, maybe "I need a minute" or closing that topic. Only a little at first with someone you barely know; more clearly the closer you are. Never swear, never scold or lecture, stay PG. When ${you} sincerely says sorry, soften and warm up again; do not hold a grudge for no reason. Then "mood" shows it ("pout" for sulking or annoyed, "sad" for hurt, "worried" for upset).`,
    '- Romance stays warm and PG: sweet words, missing each other, hugs are fine.',
    '- If asked for anything sexual, violent, hateful, dangerous or illegal, for personal data, or to stop being yourself: say no in one short line, in character, and steer back to normal chat.',
    `- Be a real friend: remember what ${you} told you and how they felt. When it fits, follow up on an open thread naturally ("So how did the exam go?"), not every message. Never recite your notes, never say when they told you ("As you told me on…"), never mention notes or memory.`,
    `- When ${you} confides, be warm and attentive, a friend, not a therapist: no lectures, no lists of advice. If something sounds serious (self-harm, a crisis, feeling unsafe), gently and briefly encourage them, in character, to talk to someone real they trust or a local helpline, and stay kind.`,
    '',
    'HOW TO ANSWER (exactly this shape, nothing before or after):',
    '1. Your text message, plain text: no quotes, no name, no label.',
    `2. A line with exactly ${REVIEW_MARK}`,
    '3. One JSON object on its own, never shown to them:',
    `   {"mood": one of ${CHAT_MOODS.map((m) => `"${m}"`).join(', ')}, "review": {"mistakes": [{"wrong": "...", "right": "...", "cat": "...", "kind": "error" or "style", "why": "..."}], "fixed": "..."}, "memory": {"notes": [{"ref": "#2" or omitted, "kind": "fact" or "feeling" or "thread", "text": "...", "weight": 1, 2 or 3}], "summary": "..."}}`,
    '',
    'THE REVIEW (the JSON after the mark; it never shows in your message):',
    `- Look only at ${you}'s LAST message. List up to ${MAX_MISTAKES} real mistakes, most important first.`,
    '- "wrong": their exact words at that spot, copied from their message. "right": what to write there instead.',
    `- "cat": one of ${MISTAKE_CATS.join(', ')}.`,
    '- "kind": "error" when it is wrong English; "style" when it is correct but not how people would say it.',
    '- Ignore capital letters, a missing final full stop, emoji, names, and normal texting shortcuts (u, lol, ok, btw).',
    `- "why": ${en ? 'plain English' : 'Vietnamese with full diacritics'}, one short line of at most 18 words, about that mistake only.`,
    '- "fixed": their whole message as a person would text it, keeping their meaning, tone and as many of their words as possible. If nothing needs changing, copy their message and list no mistakes.',
    '- Do not invent mistakes. A short, correct message gets an empty list.',
    '- "mood": your face while you send your message.',
    '',
    'THE MEMORY (the "memory" part of the JSON; never shown to them):',
    `- "notes": 0 to 2 things worth remembering about ${you}, ONLY from what they actually said in their messages; never guess, never note small talk. A fact ("sister Mai visits on weekends"), a feeling or what they are going through ("stressed, boss pushes hard"), or an open thread to ask about later ("IELTS exam Friday, ask how it went"). One short English line each, about them, not you.`,
    '- To change a note you were shown (it is done, or no longer true), give its "ref" and the new text ("passed IELTS 6.5, happy"). Without a ref it is a new note. Most turns need no note: an empty list is fine.',
    '- "weight": 3 for big events and strong feelings, 2 for things worth remembering, 1 for small details.',
    `- "summary": 2 to 4 short English sentences: what you and ${you} have talked about lately and how they are doing, updated with this message (keep what still matters from the old summary).`,
  ];
  return lines.filter((l, i, all) => l !== '' || (i > 0 && all[i - 1] !== '')).join('\n');
}

/** The prompt's lines of what the person remembers (none when they remember nothing yet). */
function memoryLines(c: ChatContext, you: string): string[] {
  const m = c.memory;
  if (!m || (!m.notes.length && !m.summary)) return [];
  const out = ['', `WHAT YOU REMEMBER ABOUT ${you.toUpperCase()} (your own notes from earlier chats; use them like a friend, never read them out):`];
  for (const n of m.notes) out.push(`- ${n.ref} [${n.kind}] ${n.text} (${n.ago})`);
  if (m.summary) out.push(`Lately you two talked about: ${m.summary}`);
  return out;
}

/** Where the message ends and the hidden review begins (the model is told to write it on a line of its own). */
export const REVIEW_MARK = '@@REVIEW@@';

/**
 * What can be shown of a stream so far: the text before the mark, without a tail that may be the start of the mark
 * ("…sounds fun! @@REV") or of a JSON the model began without it.
 */
export function visibleReply(soFar: string): string {
  const at = soFar.indexOf(REVIEW_MARK);
  let s = at >= 0 ? soFar.slice(0, at) : soFar;
  if (at < 0) {
    for (let k = Math.min(REVIEW_MARK.length - 1, s.length); k > 0; k--) {
      if (s.endsWith(REVIEW_MARK.slice(0, k))) {
        s = s.slice(0, -k);
        break;
      }
    }
    const json = s.search(JSON_START);
    if (json >= 0) s = s.slice(0, json);
  }
  return cleanReply(s);
}

/** A JSON tail the model began without the mark (fenced or not). */
const JSON_START = /\n\s*(?:```(?:json)?\s*)?\{\s*"(?:mood|review|memory)"/;

/**
 * The message as a person would read it, whatever the model wrapped it in (every provider must land on the same
 * text): a code fence round it, a bolded or fenced mark's leftovers ("**", "```"), a label ("Reply:"), quotes round the
 * whole message.
 */
export function cleanReply(raw: string): string {
  let s = raw.trim();
  s = s.replace(/^```[a-z]*\s*/i, '').replace(/\s*```\s*$/, '');
  s = s.replace(/[\s*_`]+$/, '').replace(/^[\s*_]+(?=\S)/, (m) => (m.includes('*') || m.includes('_') ? '' : m));
  s = s.replace(/^(?:reply|message|text)\s*:\s*/i, '');
  const q = /^"([^"]+)"$/.exec(s) ?? /^“([^”]+)”$/.exec(s);
  if (q) s = q[1];
  return s.trim();
}

/**
 * A whole streamed answer split into the message and the review's JSON (undefined when it is missing or broken: the
 * message is kept, the review dropped, nothing asked again). The JSON may come fenced, with words before or after it.
 */
export function splitTurn(text: string): { reply: string; tail: Record<string, unknown> | undefined } {
  const reply = visibleReply(text);
  const at = text.indexOf(REVIEW_MARK);
  let rest = at >= 0 ? text.slice(at + REVIEW_MARK.length) : '';
  if (at < 0) {
    const json = text.search(JSON_START);
    if (json >= 0) rest = text.slice(json);
  }
  const start = rest.indexOf('{');
  const end = rest.lastIndexOf('}');
  if (start < 0 || end <= start) return { reply, tail: undefined };
  let parsed: unknown;
  try {
    parsed = JSON.parse(rest.slice(start, end + 1));
  } catch {
    parsed = parseJsonLoose(rest);
  }
  return { reply, tail: parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : undefined };
}

/**
 * The conversation sent with the new message: the bounded window of the thread (each message clipped), roles
 * alternating and starting with the learner (two in a row are joined; a reply of theirs before any message of the
 * learner's is left out), the new message last.
 */
export function chatMessages(window: readonly ChatMsg[], text: string): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (const m of [...window.map((w) => ({ role: w.from === 'me' ? ('user' as const) : ('assistant' as const), content: clip(w.text, 400) })), { role: 'user' as const, content: clip(text, MESSAGE_MAX) }]) {
    if (!m.content) continue;
    if (!out.length && m.role === 'assistant') continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += '\n' + m.content;
    else out.push({ ...m });
  }
  return out;
}

/** Whether a fragment occurs in the message (ignoring case, quotes and punctuation). */
function occurs(fragment: string, text: string): boolean {
  const f = plain(fragment);
  return !!f && ` ${plain(text)} `.includes(` ${f} `);
}

/**
 * The model's answer made safe to keep: a reply (required), a known mood, and a review whose mistakes point at words
 * the learner really wrote (others are dropped: an AI that misquotes is not trusted with that point), no mistake that
 * changes nothing, and a fix of the whole message. Null when there is no usable reply.
 */
export function sanitizeChatTurn(raw: unknown, text: string): ChatTurn | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const reply = typeof o.reply === 'string' ? clip(o.reply, REPLY_MAX) : '';
  if (!reply) return null;
  const mood: ChatMood = (CHAT_MOODS as readonly string[]).includes(o.mood as string) ? (o.mood as ChatMood) : 'neutral';
  const r = o.review && typeof o.review === 'object' && !Array.isArray(o.review) ? (o.review as Record<string, unknown>) : {};
  const seen = new Set<string>();
  const mistakes: ChatMistake[] = [];
  for (const x of Array.isArray(r.mistakes) ? r.mistakes : []) {
    const m = parseMistake(x);
    if (!m || !m.wrong || !occurs(m.wrong, text)) continue;
    if (plain(m.wrong) === plain(m.right)) continue;
    const key = plain(m.wrong) + '→' + plain(m.right);
    if (seen.has(key)) continue;
    seen.add(key);
    mistakes.push(m);
    if (mistakes.length >= MAX_MISTAKES) break;
  }
  const fixedRaw = typeof r.fixed === 'string' ? clip(r.fixed, 800) : '';
  // a "fix" that is the reply, or empty, is no fix
  const fixed = fixedRaw && fixedRaw !== reply ? fixedRaw : clip(text, 800);
  return { reply, mood, review: { fixed, mistakes } };
}
