// Voice messages (docs/chat.md §15): now and then a person's answer is sound only, and its words show after the learner
// has listened. Pure: which messages may be one and how often (the code's choice, before the request), the flag in the one
// answer (the model may still say no, and writes it the way people talk), what the voice says, what the model is told about
// the last one, and when the words may show. How it is stored and merged: ./threads.

import type { MoodKind } from '../town/mood';
import { connectedText } from '../playback';
import { closingOf, isHeavy } from './reactions';
import type { ChatMsg } from './types';

/**
 * How often a message that may get a voice message is offered one. With never two in a row that is about one answer in four at
 * the most; what the model turns down makes it fewer. An untuned guess.
 */
export const VOICE_RATE = 1 / 3;
/** Longer than this (characters, about 15 seconds of speech), an answer comes as text. */
export const VOICE_MAX = 220;

/** The learner did not catch something, or asks about words: an answer to that is read, not heard. */
const UNCLEAR = [
  /\b(?:mean|means|meant|meaning|spell|spelled|translate|translation|pronounce|definition)\b/i,
  /\b(?:don'?t|do not|didn'?t|did not|can'?t|cannot|couldn'?t|not) (?:really |quite |fully )?(?:understand|get (?:it|that|you)|catch|follow|hear)\b/i,
  /\b(?:what did you (?:just )?(?:say|write)|say (?:it|that|this) again|say again|come again|one more time|repeat|how do (?:you|i|we) say|in english|in vietnamese)\b/i,
  /^\W*(?:sorry|pardon|what|huh|hm+|eh|again)\s*\?*\W*$/i,
  /\?\?/,
];
/** Vietnamese: they are stuck. Any of its letters (the text composed first), once the English words that keep an accent are out. */
const VIETNAMESE = /[àáâãèéêìíòóôõùúýăđĩũơư\u1EA0-\u1EF9]/i;
const LOANS = /(?<!\p{L})(?:cafés?|fiancée?s?|clichés?|résumés?|déjà vu|crème(?: brûlée| fraîche)?|purée|sautéed?|entrées?|soirées?|touché|voilà|à la)(?!\p{L})/giu;
/** …typed without its marks: the phrases of somebody who did not get it (never a name alone: Hieu, Nghia). */
const UNMARKED = [
  /\b(?:khong|chua|hong|hok|ko|k) (?:\w+ )?(?:hieu|biet|nghe|ro|bt)\b/i,
  /\bkhong\b/i,
  /\b(?:la|cai|noi|nghe|lam|viet|nghia) gi\b|\bnghia (?:la|cua|tu|cau)\b|\bla sao\b|\bthe nao\b/i,
  /\b(?:noi|nhac|viet|giai thich) lai\b|\bgiai thich\b|\btieng (?:viet|anh)\b|\b(?:noi|viet|doc|dich) (?:the nao|sao)\b/i,
];
const isVietnamese = (t: string) => VIETNAMESE.test(t.normalize('NFC').replace(LOANS, ' ')) || UNMARKED.some((r) => r.test(t));

const NOT = "(?:can'?t|cannot|can not|couldn'?t|could not|unable to|not able to|don'?t want to|do not want to)";
/** Up to two words between "can't" and the verb: "really", "quite", "even properly". */
const ADV = '(?:(?:really|quite|actually|even|properly|fully|currently|always|just|still|ever) ){0,2}';
const NOW = '(?:right )?(?:now|here|today|at the moment|well|properly|clearly)';
const END = "(?=\\s*(?:[.,!?;:)]|$)|\\s+(?:because|cause|cuz|cos|so|sorry|but|and|i|i'?m|yet|either|please)\\b)";
/** The message: by its name, or "it" / "this" with nothing it could belong to after it ("this week", "that game"). */
const MESSAGE = `(?:(?:(?:the |your |any |a |my |this |that |these |those )?(?:last |voice )?(?:messages?|msgs?|notes?|recordings?|voice|audio|sound)\\b)|(?:it|this|that|these|them)(?:(?: right)? (?:now|here))?${END})`;
/** They cannot or do not want to listen now. Tied to the message or to nothing at all: "I can't play tennis" is no reason. */
const NO_SOUND = [
  new RegExp(`\\b${NOT} ${ADV}(?:hear|listen)(?: to)?(?:${END}| (?:(?:you|anything|what|${NOW})\\b|${MESSAGE}))`, 'i'),
  new RegExp(`\\b${NOT} ${ADV}play ${MESSAGE}`, 'i'),
  /\b(?:it|message|msg|note|recording|voice|audio|sound) (?:can'?t|won'?t|will not|doesn'?t|does not|didn'?t|isn'?t) (?:even |really )?play(?:ing)?\b/i,
  /\b(?:no|without|don'?t have(?: any| my)?|haven'?t got(?: any| my)?|forgot my) (?:sound|audio|speakers?|headphones?|earphones?|earbuds?|headset)\b/i,
  /\b(?:sound|audio|volume|speakers?|headphones?|earphones?|earbuds?|headset)(?:'s| is| are|)? (?:just |still |really |totally |all )?(?:broken|broke|off|dead|died|muted|gone|not working|(?:isn'?t|aren'?t|doesn'?t|don'?t|won'?t|does not|do not|is not|are not) (?:even |really )?(?:work|play|on\b))/i,
  /\b(?:on (?:mute|silent)|in silent mode)\b/i,
  /\b(?:text|write|type)(?: (?:me|it|that|this))? instead\b|\b(?:just|please|only|can you|could you) (?:text|write|type)(?: (?:me|it|that|this))?(?: (?:down|out|please|pls))?\s*(?=[.,!?]|$)|\btext only\b/i,
  /\b(?:no|stop|without|don'?t (?!mind|stop)|do not (?!mind|stop))[^.!?,]{0,24}\b(?:voice|audio) (?:messages?|msgs?|notes?|memos?|clips?|recordings?)\b|\b(?:don'?t|do not|stop) (?:send|sending|use|using)(?: me)?(?: any| a| the| your)? (?:voice|audio)\b|^\W*no (?:more )?(?:voice|audio)\b/i,
];
const PHOTO = /\b(?:photos?|pics?|pictures?|selfies?|camera)\b/i;
const CROSS: ReadonlySet<MoodKind> = new Set<MoodKind>(['angry', 'hurt', 'sulking', 'jealous', 'heartbroken']);
/** "Text me instead" holds for this many messages. */
const NO_SOUND_FOR = 10;

const straight = (s: string) => s.replace(/[\u2018\u2019]/g, "'");

/**
 * Whether the answer to `text` may be a voice message. `window`: the chat before it. Never the first thing they ever say, never
 * two in a row, never where the words must be read: something the learner did not understand, something heavy, a photo, a
 * goodbye (that needs no answer at all), a quarrel (how to make up must not be misheard).
 */
export function mayBeVoice(text: string, window: readonly ChatMsg[], feeling?: { mood: MoodKind; strength: number }): boolean {
  const last = [...window].reverse().find((m) => m.from === 'them');
  if (!last || last.voice) return false;
  const t = straight(text);
  if (isVietnamese(t) || PHOTO.test(t) || isHeavy(t) || UNCLEAR.some((r) => r.test(t)) || closingOf(text, window)) return false;
  if (feeling && feeling.strength >= 2 && CROSS.has(feeling.mood)) return false;
  const said = [...window.slice(-NO_SOUND_FOR).filter((m) => m.from === 'me').map((m) => straight(m.text)), t];
  return !said.some((s) => NO_SOUND.some((r) => r.test(s)));
}

/** …and whether it is offered this time. */
export function offerVoice(text: string, window: readonly ChatMsg[], feeling: { mood: MoodKind; strength: number } | undefined, rnd: () => number = Math.random): boolean {
  return mayBeVoice(text, window, feeling) && rnd() < VOICE_RATE;
}

// ───────────────────────── the flag in the answer ─────────────────────────

/** The "voice" of an answer: true, or a word for it; anything else is no. */
export const readVoice = (raw: unknown): boolean => raw === true || (typeof raw === 'string' && /^\s*(?:true|yes)\s*$/i.test(raw));

/**
 * The flag of a stream so far: null until it is whole. It stands before "reply" (./prompt chatSchema), so it is known before
 * the first word; an answer that has it elsewhere, or not at all, stays null: ./send shows nothing of that one until it ends.
 */
export function streamedVoice(soFar: string): boolean | null {
  const t = soFar.replace(/^\s*```(?:json)?\s*/i, '');
  if (!t.startsWith('{')) return null;
  const reply = t.search(/"reply"\s*:/);
  const m = /"voice"\s*:\s*(true|false|null|"[^"]*")/.exec(reply < 0 ? t : t.slice(0, reply));
  return m ? readVoice(m[1].replace(/"/g, '') === 'null' ? null : m[1].replace(/"/g, '')) : null;
}

const PICTURES = /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D/gu;
const LABEL = '(?:voice (?:message|note|memo)|audio(?: message| note)?)';
const TAG = new RegExp(`^\\s*(?:[[(<{*]+\\s*${LABEL}\\b[^\\])>}*\\n]*[\\])>}*]+\\s*:?|${LABEL}\\s*(?:\\([^)]*\\)\\s*)?[*_]*\\s*:)\\s*`, 'i');

/** The words of a voice message: one line, without what nobody can say (emoji, a "[voice message]" label). */
export function saidWords(reply: string): string {
  return reply.replace(PICTURES, ' ').replace(TAG, '').replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim();
}

/**
 * A photo the model wrote into its message instead of the "photo" part ("Hey look\nPhoto: me at the beach"; ./prompt
 * pullPhotoLine makes it one): such an answer is a text. A voice would read the line out.
 */
export const tellsPhoto = (reply: string): boolean => /\b(?:photo|picture|selfie|pic)\s*:|\[\s*(?:an? )?(?:photo|picture|selfie|pic)\b/i.test(reply);

/** What the voice is given: the connected spelling (core/playback), as every "Nghe" of the app. */
export const spokenText = (text: string): string => connectedText(saidWords(text) || text);

// ───────────────────────── what the model is told ─────────────────────────

/** The very last lines of the prompt on a turn that may be a voice message. */
export function voiceTurnLines(you: string): string[] {
  return [
    '',
    'THIS TIME, ANSWER WITH A VOICE MESSAGE (a voice note):',
    `- "voice": true, and "reply" is exactly what you say out loud: ONE line, one or two short sentences, at most 25 words.`,
    `- Say it the way you really talk, not the way you write: contractions and everyday spoken forms ("I'm gonna", "wanna", "gotta", "kinda", "what are you up to"), maybe a "well" or a "you know", as far as that is how YOU speak: your own words and manner stay. Keep the words simple; ${you} has to understand it by ear.`,
    '- No emoji, no brackets, no sound effects, no list, no link, numbers as you say them. Do not mention that it is a voice message.',
    '- Only if what you have to say really has to be read, or you answer with no text: "voice": false and the usual reply.',
  ];
}

/**
 * About their own last answer, when it was a voice message whose words the learner has not opened: a reply that does not fit it
 * was probably misheard. Once the words are open it is a message like any other: nothing is said.
 */
export function voiceLines(window: readonly ChatMsg[], you: string): string[] {
  const last = window[window.length - 1];
  if (!last || last.from !== 'them' || !last.voice || last.voice.open) return [];
  return [
    `- Your last message, "${last.text.replace(/\s+/g, ' ').slice(0, 200)}", was a voice message; ${you} has only heard it, not read it. If their message does not fit what you said, they probably misheard: say the point again in simple words. Never ask whether they listened or understood, and do not bring the voice message up yourself.`,
  ];
}

// ───────────────────────── when the words show ─────────────────────────

/** Whether something here can speak: 'wait' while the browser still loads its voices. */
export type Hears = 'yes' | 'no' | 'wait';

/** …from what is known: a voice that failed to sound here, the paid AI voice, the browser's English voices, whether they had their time to load. */
export function hearsFrom(o: { silent: boolean; ai: boolean; supported: boolean; english: number; waited: boolean }): Hears {
  if (o.silent) return 'no';
  if (o.ai || (o.supported && o.english > 0)) return 'yes';
  // (voices of other languages may be listed first, the online English ones after: that is no "no" yet)
  return !o.supported || o.waited ? 'no' : 'wait';
}

/** What a message shows: its text, only its sound, or its sound with the way to its words. */
export function voiceView(msg: Pick<ChatMsg, 'voice'>, o: { on: boolean; hears: Hears; heard: boolean }): 'text' | 'sound' | 'heard' {
  if (!msg.voice || msg.voice.open || !o.on || o.hears === 'no') return 'text';
  return o.heard ? 'heard' : 'sound';
}

/**
 * Whether a message that stands there as text counts as opened, on every machine: only when the learner turned voice messages
 * off. A device with no voice says nothing about the others: the message is still there to be listened to.
 */
export function textMeansOpened(msg: Pick<ChatMsg, 'voice'>, o: { on: boolean }): boolean {
  return !!msg.voice && !msg.voice.open && !o.on;
}

/**
 * What a playback that is over was: heard to its end; cut off (stopped, or another playback took over); silent: nothing ever
 * sounded, so nothing here can speak and the words must show.
 */
export function listenOutcome(o: { sounded: boolean; stopped: boolean; replaced: boolean }): 'heard' | 'cut' | 'silent' {
  return o.stopped || o.replaced ? 'cut' : o.sounded ? 'heard' : 'silent';
}
