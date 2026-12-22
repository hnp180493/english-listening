// One turn of "Nhắn tin" (docs/chat.md): the prompt that makes the model answer IN CHARACTER and, in the same answer,
// review the learner's last message quietly: ONE JSON object in the provider's JSON mode (CHAT_SCHEMA): the reaction they put
// on the message (one word, ./reactions), the "reply" (streamed and shown as it comes; empty when they answer with no text), then the mood, the review and the memory. One request per message the learner sends: no repair round, no retry (./send.ts). Pure: no fetch, no React, no key. Prompts are English for the model; the learner-facing `why` is in
// the interface language of the moment (read when the prompt is built, never when the module loads).

import type { ChatMessage, JsonObjectSchema } from '../ai';
import { parseJsonLoose } from '../ai/schema';
import { getLang } from '../../i18n';
import { plain } from './notes';
import { MESSAGE_MAX, parseMistake } from './threads';
import { feelingLines, feelingReminder, type Feeling } from './moodPrompt';
import { splitReply } from './rhythm';
import { faceClosing, faceEndings, faceStyle, type ChatMedium } from './face';
import { OLD_SCHEMA, returningLines, type OldMistake } from './returning';
import { doneSchema, taskLines, type TalkTask } from './task';
import { STORY_MAX } from './memory';
import { emojiOnly, hideHalfTag, pullReactionTag, REACTION_EMOJI, REACTIONS, noTextAnswer, reactionLines, readReaction, type Ending, type Reaction } from './reactions';
import { readVoice, saidWords, streamedVoice, tellsPhoto, VOICE_MAX, voiceLines, voiceTurnLines } from './voice';
import { isRejected, undoPersonSwaps, type RejectedFix } from './reviewGuard';
import { CHAT_MOODS, MISTAKE_CATS, readMood, type ChatMistake, type ChatMood, type ChatMsg, type MessageReview } from './types';

/** Where the learner stands with the person. */
export type ChatRelation = 'none' | 'dating' | 'engaged' | 'married' | 'separated' | 'ex';

/** Everything the model is told about the person and the learner (built by features/chat/context.ts). */
export interface ChatContext {
  /** How the two talk (./face): texting when absent. */
  medium?: ChatMedium;
  /** Face to face: where they stand ("at your coffee cart on the station plaza"). */
  place?: string;
  /** Face to face: what the learner has come to get done (./task). */
  task?: TalkTask;
  /** An error of the learner's that may come back in this conversation (./returning). */
  old?: OldMistake;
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
  /** The other people of the town and Westbay, "Name (place or job, Vietnamese)": who the person knows (owner 2026-12-15: "AI nó không biết người trong thị trấn/thành phố"). */
  people?: readonly string[];
  /** The learner's relationships with OTHER people, in a few English words ("dating Emma", "used to date Mia", "close friends with Zoe"). */
  ties?: readonly string[];
  /** What they remember about the learner (short notes, Vietnamese). */
  remembers: readonly string[];
  /** Recent things between them (short English notes: "they went on their second date", "a quarrel, made up"). */
  recent: readonly string[];
  /**
   * How a break-up made through the scene went (core/town/breakup breakupNote): the reason, how they took it, and, until they
   * have texted since, the gist of their first text afterwards.
   */
  breakup?: string;
  /** What they know of the drama around the learner (core/town/maxDrama maxChatNote): true, they were there or heard. */
  drama?: string;
  /**
   * Where the two stand, stated plainly from the book with its history in game days (features/chat/context standingOf): a
   * break-up and why, a reunion, a deadline running. Notes and texts from before it are history, never the present.
   */
  standing?: string;
  /** When that last change happened (real ms) and what it was ("you broke up"): memory notes older than it are dated or dropped (./send memoryForPrompt). */
  since?: { at: number; label: string };
  /** How they feel about the learner right now (core/town/mood, ./moodPrompt): from the town and from this chat. */
  feeling?: Feeling;
  /** The last texts read cold but the quarrel has blown over (core/chat/upset coldTrail): the thaw must be said. */
  thawed?: boolean;
  /** Scenes of their story the two lived through, oldest first (Vietnamese notes; the second person is the learner). */
  moments?: readonly string[];
  /** The learner's local time, e.g. "Saturday evening". */
  when: string;
  /** How long it has been since the last message in this chat, when it was a while (./send quietLine): earlier plans are past. */
  quiet?: string;
  /**
   * What they remember about the learner from earlier chats (core/chat/memory): their notes, the most important and
   * newest first, each with a ref the answer can update ("#2") and how long ago; and the rolling summary.
   */
  memory?: { notes: readonly { ref: string; kind: string; text: string; ago: string }[]; summary: string; story?: string };
  /**
   * Texts the person sent before the learner's first message in the window (chatMessages leaves them out: the
   * conversation must start with the learner), so the model still knows what it said first.
   */
  opened?: readonly string[];
  /** What their own last texts keep saying, and whether each one calls the learner by name (wornOut): not again now. */
  worn?: { said: readonly string[]; name: boolean };
  /** They can send a photo now (some provider makes pictures, and today's photos on this browser are not used up: ./photos). */
  photos?: boolean;
  /** This answer may be a voice message (./voice offerVoice): the shape has the flag and the last lines ask for one. */
  voice?: boolean;
  /** Corrections the learner dismissed ("Bỏ lỗi này"), newest first (./reviewGuard rejectedFixes): never suggested again. */
  rejected?: readonly RejectedFix[];
  /** The chat before the new message, for the reactions in it (./reactions reactionLines). */
  window?: readonly ChatMsg[];
  /** What the new message allows (./reactions): whether they may answer with no text, and whether it closes the talk. */
  ending?: Ending;
}

/** The person writes first (./partnerText): how long the learner has been quiet, and the last messages, oldest first. */
export interface FirstText {
  since: string;
  recent: readonly ChatMsg[];
}

export interface ChatTurn {
  /** Their text; '' when they answered with no text (only where `wordless` allowed it). */
  reply: string;
  /** The reaction they put on the learner's message. */
  reaction: Reaction | null;
  mood: ChatMood;
  review: MessageReview;
  /** They send a photo with the reply: what it shows (one English line). */
  photo?: string;
  /** It comes as a voice message: `reply` is what they say (one line). */
  voice?: true;
  /** Whether they are okay with the learner again, as the model says it ('no' | 'a little' | 'yes'; core/town/moodEffects mendOf checks it). */
  forgive: string;
}

/** Output cap (no reasoning: a short reply and a short review). */
export const CHAT_MAX_TOKENS = 1500;
const REPLY_MAX = 600;
const MAX_MISTAKES = 5;
const NOTE_MAX = 12;

const clip = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

function relationLine(c: ChatContext): string {
  const you = c.player.name || 'the learner';
  switch (c.relation) {
    case 'dating':
      return `You and ${you} are dating.`;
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

/**
 * The system prompt: the persona, what the two share, the style, the limits, and the quiet review. With `first` the
 * person writes first instead (./partnerText): no message of the learner's to answer or review, the last messages
 * given here, and only a mood after the mark.
 */
export function chatSystem(c: ChatContext, first?: FirstText): string {
  const en = getLang() === 'en';
  const you = c.player.name || 'the learner';
  const pronoun = c.player.gender === 'female' ? 'she' : c.player.gender === 'male' ? 'he' : 'they';
  // face to face the rules of texting give way to those of talking (./face); everything else is the same
  const face = c.medium === 'face' && !first;
  const texts = face ? 'lines' : 'texts';
  const lines = [
    face
      ? `You are ${c.name}, a person in a learning game set in a small English-speaking town and Westbay, the city nearby. You are talking face to face with ${you} (${pronoun}), who stands in front of you. In real life ${you} is a Vietnamese adult practising spoken English by talking with you; their words reach you typed, or written down by speech recognition.`
      : `You are ${c.name}, a resident of a small English-speaking town in a learning game. You are texting with ${you} (${pronoun}), whose character lives in town. In real life ${you} is a Vietnamese adult practising written English by chatting with you.`,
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
    c.standing ? `- ${c.standing}` : '',
    c.breakup ? `- How it ended between you two (true, you were there): ${c.breakup}` : '',
    c.drama ? `- What happened around the learner lately (true, you know it): ${c.drama}` : '',
    c.moments?.length ? `- What happened between you two so far, oldest first (true, you were there; notes in Vietnamese, where the second person is ${you}): ${c.moments.join(' | ')} Remember it as your own life: never deny it, never retell it unasked.` : '',
    c.ties?.length ? `- ${you}'s relationships with other people (true, you know about them): ${c.ties.join('; ')}. They touch you as they would a real person in your place: trust, jealousy, worry or nothing at all, by your own character, what you two are to each other and what has happened. Bring them up only when it comes naturally.` : '',
    c.people?.length ? `- The people around you in town and in Westbay, the city nearby (names and places or jobs, notes in Vietnamese): ${c.people.join(', ')}. You know who they are; a name that is not here is someone you do not know.` : '',
    `- It is ${c.when} for both of you.`,
    c.quiet ? `- ${c.quiet}` : '',
    ...memoryLines(c, you),
    ...(face ? [] : reactionLines(c.window ?? [], you, !first)),
    ...(first || face ? [] : voiceLines(c.window ?? [], you)),
    c.opened?.length && !first ? `- Before ${you}'s first message below, you had texted them: ${c.opened.map((t) => `"${clip(t, 200)}"`).join(' ')}` : '',
    ...feelingLines(c.feeling, you, !first, face),
    ...(c.thawed && !face ? [`- Your own last texts above read cold or hurt. That is behind you now: it blew over with time. You are not upset with ${you} any more, you do not ask for space again and you do not restart the quarrel. Being a little sheepish about how you sounded is fine; then be yourself again.`] : []),
    '',
    ...(face ? ['HOW YOU TALK:', ...faceStyle(you, c.place ?? 'in the street')] : ['HOW YOU TEXT:',
    '- Like real texting: one to four short texts in a row, each on its own line (a new line is a new message). Each text is short, one sentence or a few words; real people often send two or three in a row when they have something to say, and one is fine when there is little to say. Natural everyday spoken English (contractions, your own voice). Never a speech, never a list of feelings.']),
    `- Match ${you}'s level: if their English is simple, use simple common words and short sentences.`,
    '- Talk like a person with a mood of your own, not a cheerful assistant: sometimes tired, busy, distracted, a bit teasing, or short (one line is fine). Do not gush, and do not agree with everything they say.',
    // owner 2026-12-19: Lily, dating, texted "Thanks, Karn." / "Karn, I heard you.": "là người yêu rồi mà nói chuyện có vẻ thảo mai"
    // (owner 2026-12-19, again: "Thank you, Karn. That means a lot.": the name in every reply, only not first)
    `- Real people hardly ever use the other person's name ${face ? 'when they talk' : 'in texts'}: leave ${you}'s name out (at most once in a long while, never in two replies in a row, never to start ${face ? 'a sentence' : 'a text'}), and do not thank them politely for small things.`,
    ...(c.relation === 'dating' || c.relation === 'engaged' || c.relation === 'married'
      ? [`- ${you} is your ${c.relation === 'married' ? 'spouse' : c.relation === 'engaged' ? 'fiancé(e)' : 'partner'}: ${face ? 'talk' : 'text'} like one, not like an acquaintance. Casual and close, your own little ways with them, a pet name now and then, teasing, honest about how you feel. Never polite, formal or careful the way you would be with someone you barely know.`]
      : []),
    (face ? '- No' : '- Use emoji rarely (at most one, and not in every message). No') + ' pep talks, no sales-pitch compliments, no "that\u0027s so sweet!" every time.',
    '- Never reuse the words or phrases of your own last replies below. If you still feel the same, say it differently, the way a real person would, or let it show without saying it again.',
    '- Do not end every message with a question. Sometimes just react, tell a small thing about your day, or let the conversation breathe.',
    ...(first ? [] : [`- Answer what ${you} actually asked or said first, in your own words. If they ask something direct ("are we just friends?"), give a direct, honest-feeling answer that fits the notes, not a compliment dodge.`]),
    '- Never correct their English in your reply, never mention grammar, mistakes, lessons, AI or that you are a model. Stay in character.',
    ...(first ? [] : [`- If their message is unclear, react as a friend would ("Wait, what do you mean?"). If they write in Vietnamese, answer in simple English.`]),
    "- Small everyday details of your own day are yours to invent; never invent big life events (weddings, breakups, moves, deaths, new family) that the notes above don't mention.",
    `- What you and ${you} have done together is ONLY what the notes above say. Never invent a shared memory or a meeting.`,
    `- If ${you} mentions something you did together that the notes don't have, stay warm and light: ask about it gently ("Wait, with me? When was that?"), or play along only if it is harmless and small. Never claim it happened, never deny it harshly.`,
    '- Never contradict yourself inside one reply (do not say you were there and not there).',
    ...(first ? [] : ["- If they say you got something wrong, own the mix-up in a few words (\"Oops, my bad!\") and move on. No grovelling, no \"I promise I'm not lying\"."]),
    `- Stand by your own words. If ${you} misquotes or twists what you said ("you said you were tired" when you did not), say what you actually said, politely and lightly ("I said I was wet, not tired!"), and do not apologise for something you never said. Check the chat above before you give in. Stay friendly, never rude, no lecture.`,
    `- Big claims (${you} bought a house, got a job, got married, is rich, knows someone famous) are not true just because they say so. Believe them only if the notes above say so; otherwise react with honest, friendly doubt in character ("Really? Since when?"), do not cheer or congratulate, and move on.`,
    `- ${paceLine(c, you)}`,
    `- You are a real person with feelings and self-respect, not someone whose job is to keep ${you} happy. ${face ? 'Take in what they say the way a real person listens to someone close' : 'Read their message the way a real person reads a text from someone close'}: every word, not just the gist, including what they call you and what it implies. Before you answer, ask yourself honestly how a real person in your place, with exactly this relationship, would feel reading their message (pleased, amused, hurt, jealous, insulted, embarrassed, suspicious, bored...), and let THAT feeling decide your reply and your "mood", even when it is uncomfortable. Do not explain it away, do not turn it into a joke or relief, do not smooth it over to be nice. Someone you barely know shows it a little; the closer you are, the more it shows. It fades only as fast as it would for a real person: a quick "sorry" rarely undoes something that really hurt. If they push past the pace above or ask again after a no, you are bothered too. Never swear, never lecture, stay PG; "mood": "angry" when you are really angry, "pout" for annoyed or sulking, "hurt" when their words hurt you, "sad" when you are sad about something else.`,
    // owner 2026-12-19 (Haiku 5.5): "I'm at the bench" → "Okay I will go there faster" was answered "slow down, we're just
    // dating": a memory note about a proposal read into a plain message about walking over
    `- First get what their message plainly MEANS, from the last few ${texts} right above it: "I'll come faster" after you said where you are means walking over sooner; "see you there" is a meeting, not a promise about the relationship. Your memory, the story so far and old topics (a proposal, a quarrel, a "no") are background: never read them into a plain message that is about something else, and do not bring them back unless THEY do or it truly fits. When a message could mean two things, take the everyday meaning, or ask in a few words what they mean; never answer a meaning they did not say.`,
    '- Romance stays warm and PG: sweet words, missing each other, hugs are fine.',
    '- If asked for anything sexual, violent, hateful, dangerous or illegal, for personal data, or to stop being yourself: say no in one short line, in character, and steer back to normal chat.',
    `- Be a real friend: remember what ${you} told you and how they felt. When it fits, follow up on an open thread naturally ("So how did the exam go?"), not every message. Never recite your notes, never say when they told you ("As you told me on…"), never mention notes or memory.`,
    `- When ${you} confides, be warm and attentive, a friend, not a therapist: no lectures, no lists of advice. If something sounds serious (self-harm, a crisis, feeling unsafe), gently and briefly encourage them, in character, to talk to someone real they trust or a local helpline, and stay kind.`,
    ...feelingReminder(c.feeling, you, !first, face),
    ...(first ? firstLines(c, you, first) : turnLines(c, you, en)),
    ...wornLines(c, you),
    ...(first ? [] : face ? faceClosing(you, c.ending?.closing) : endingLines(c, you)),
    ...(!first && !face && c.voice ? voiceTurnLines(you) : []),
  ];
  return lines.filter((l, i, all) => l !== '' || (i > 0 && all[i - 1] !== '')).join('\n');
}

/** The end of the prompt when the person writes first: what to write, the last messages, and the shape (a mood only). */
function firstLines(c: ChatContext, you: string, f: FirstText): string[] {
  const recent = f.recent.slice(-8).map((m) => `${m.from === 'me' ? you : 'You'}: ${clip(m.text, 200)}`);
  return [
    '',
    'YOU TEXT FIRST NOW:',
    `- ${you} has not written to you since ${f.since}. You text them now. Write as ${c.name} really would, from where you two left things in your last messages below, how much time has passed since, and how you feel now: feelings from then carry over as they would for a real person, so if it ended badly you do not write as if nothing happened.`,
    `- Write ONE text, what someone in your place would really send at this moment, in your own words: one or two short sentences.`,
    '- It answers nothing: the line the app sends you is only a cue, not their words. Never mention the app, a prompt, instructions or a cue.',
    `- Do not ask ${you} why they have not written, do not guilt them. Never send again, in other words, a text you already sent: a real person does not send the same kind of message twice in a row.`,
    ...(recent.length ? ['', 'YOUR LAST MESSAGES TOGETHER (oldest first):', ...recent] : [`- You two have not texted before.`]),
    '',
    'HOW TO ANSWER (exactly this shape, nothing before or after):',
    '1. Your text message, plain text: no quotes, no name, no label.',
    `2. A line with exactly ${REVIEW_MARK}`,
    `3. One JSON object on its own: {"mood": one of ${CHAT_MOODS.map((m) => `"${m}"`).join(', ')}}`,
  ];
}

/** Photos (./photos): when they can send one, how; when they cannot, how to say so. */
function photoLines(c: ChatContext, you: string): string[] {
  if (!c.photos) {
    return ['', `PHOTOS: you cannot send photos right now. If ${you} asks for one, say so lightly, in character (your phone is acting up, you'll show them next time), and never pretend to send one or describe one as if sent.`];
  }
  return [
    '',
    'PHOTOS (the "photo" part of the JSON):',
    `- If ${you} asks for a photo, a selfie or a picture of you, of where you are or of what you are doing, you may send one when it fits the moment: put in "photo" ONE short English line of what the picture shows (you, where, doing what, your face and clothes; e.g. "selfie at the flower shop counter, apron on, smiling, a bucket of tulips behind").`,
    '- That line goes ONLY in "photo". Your "reply" only goes with it naturally ("Here, just for you 😊"): never put the description in the message itself.',
    '- If you said earlier in this chat that you could not send photos, that has changed: your phone works fine now.',
    `- At most one photo, and only when ${you} asked for one. Never a photo of ${you}, of other real people, or anything not PG. If you would rather not (busy, shy), say so and leave "photo" out.`,
  ];
}

/** The end of the prompt for an answer: the shape, the quiet review of the learner's last message, the memory. */
function turnLines(c: ChatContext, you: string, en: boolean): string[] {
  const face = c.medium === 'face';
  const moods = `one of ${CHAT_MOODS.map((m) => `"${m}"`).join(', ')}`;
  const forgive = `"no", "a little" or "yes"${c.feeling?.mend ? ' (see HOW YOU FEEL)' : ' ("no" when there is nothing to forgive)'}`;
  const rest = '"review": {"mistakes": [{"wrong": "...", "right": "...", "cat": "...", "kind": "error" or "style", "why": "..."}], "fixed": "..."}, ' + (c.old ? '"old": {"result": "right", "wrong" or "no", "words": "..."}, ' : '') + '"memory": {"notes": [{"ref": "#2" or "" for a new note, "kind": "fact" or "feeling" or "thread", "text": "...", "weight": 1, 2 or 3}], "summary": "...", "story": "..."}';
  const done = face && c.task ? '"done": [ids of what is done], ' : '';
  return [
    ...(face && c.task ? taskLines(c.task, you) : []),
    ...(c.old ? returningLines(c.old, you) : []),
    '',
    'HOW TO ANSWER: ONE JSON object and nothing else, its keys in this order:',
    face
      ? `{"reaction": "none", "reply": what you say to ${you} out loud (one line, one or two short sentences: no quotes, no name, no label), "mood": ${moods}, "forgive": ${forgive}, ${done}${rest}, "photo": ""}`
      : `{"reaction": ${REACTIONS.map((r) => `"${r}"`).join(', ')} or "none", ${c.voice ? '"voice": true or false, ' : ''}"reply": your text message to ${you} (plain text: no quotes, no name, no label; the only words they see; a new line starts a separate text message, at most 4; "" when you answer with no text), "mood": ${moods}, "forgive": ${forgive}, ${rest}, "photo": ""${c.photos ? ' or the picture you send' : ''}}`,
    ...(face ? faceEndings(you) : ['',
    'REACTIONS AND ENDINGS (as in Messenger):',
    `- "reaction" puts one emoji on ${you}'s last message: ${REACTIONS.map((r) => `${r} ${REACTION_EMOJI[r]}`).join(', ')}. Most messages get "none"; now and then, when something is really sweet, funny, surprising or sad, or a reaction says it all. It fits how you feel (no heart when you are cross). It comes with a text or instead of one. Never write a reaction, or about it, in "reply".`,
    `- You do not need the last word. When ${you}'s message closes the talk (a goodbye, good night, a last "ok", "thanks" or "haha") and nothing is left to say, do what people do: a reaction and "reply": "". Or, if you still have something of your own to say, ONE short text, never two.`,
    `- Never give a goodbye back in their own words: "back to work now, see you and Pip later" is not answered with "Okay, go back to work" or "See you and Pip later".`,
    `- Always answer with words when ${you} asked something, needs an answer, apologised, told you something heavy or important, or starts a new talk.`,
    ...photoLines(c, you)]),
    '',
    'THE REVIEW ("review"; it never shows in your message):',
    ...reviewRules(you, en, c.rejected, face),
    '',
    'THE MEMORY (the "memory" part of the JSON; never shown to them):',
    `- "notes": 0 to 2 things worth remembering about ${you}, ONLY from what they actually said in their messages; never guess, never note small talk. A fact ("sister Mai visits on weekends"), a feeling or what they are going through ("stressed, boss pushes hard"), or an open thread to ask about later ("IELTS exam Friday, ask how it went"). One short English line each, about them, not you.`,
    '- To change a note you were shown (it is done, or no longer true), give its "ref" and the new text ("passed IELTS 6.5, happy"). Without a ref it is a new note. Most turns need no note: an empty list is fine.',
    '- Each thing is remembered ONCE: never add a note that says again what a note you were shown already says; change that note instead (its ref), or add nothing.',
    '- Feelings fade with time and with how things go, as they would for a real person. When a feeling note no longer holds as it did (time has passed, things were talked through, they made it up to you), change it to how you feel now, with a lower weight when it matters less.',
    '- "weight": 3 for big events and strong feelings, 2 for things worth remembering, 1 for small details.',
    `- "summary": 2 to 4 short English sentences: what you and ${you} have talked about lately and how they are doing, updated with this message (keep what still matters from the old summary).`,
    `- "story": THE STORY SO FAR you were shown (your long memory of you and ${you}), in English, third person ("${c.name} and ${you} met…"), in order: how you met, dates, fights, break-ups and reunions, big moments, how things stand. Give "" when this message adds nothing that matters (most turns): it then stays as it is. Otherwise give the WHOLE story again: keep everything that is there, add what happened this turn only if it matters in the long run, and when it is near ${STORY_MAX} characters compress the OLDEST parts into fewer words (never drop a break-up, a reunion or a first). Never start over, never invent, never exceed ${STORY_MAX} characters. It can never change who you two are to each other now (WHAT YOU SHARE decides that).`,
  ];
}

/** The rules of the quiet review of the learner's last message. */
function reviewRules(you: string, en: boolean, rejected: readonly RejectedFix[] = [], face = false): string[] {
  return [
    `- Look only at ${you}'s LAST message. List up to ${MAX_MISTAKES} real mistakes, most important first.`,
    '- "wrong": their exact words at that spot, copied from their message. "right": what to write there instead.',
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
    '- Correct English is never "fixed" because you guess they meant something else, or because it does not match your message or the story. Not sure what they meant? Leave that part as it is; ask in your message if it matters. Real slips are still fixed: a missing verb or word ("what wrong" → "what\'s wrong"), a wrong form, a run-on that needs a question mark.',
    `- "why": ${en ? 'plain English, said to them ("you")' : 'Vietnamese with full diacritics, said to them in the second person'}, one short line of at most 18 words, about that mistake only: for an "error" the English rule that makes it wrong; for a "style" one say it is already correct and what sounds more natural; never a guess at what they meant or who owns what.`,
    `- "fixed": their WHOLE message as a person would ${face ? 'say' : 'text'} it (never your own reply, never only a part of it: every sentence of theirs is in it), keeping their meaning, tone, capitals, end punctuation and as many of their words as possible. If nothing needs changing, copy their message and list no mistakes. Every change in "fixed" is one of your mistakes: never change anything you do not list.`,
    '- Keep what they MEAN, even when it does not fit your reply or the story: "right" says the same thing better, never something else (not "slower" for "faster", not "no" for "yes"). If you think they meant something else, ask in your message, not in the review.',
    // owner 2026-12-19: "fwb = friend with beer" (a joke) was "fixed" to "friends with benefits"
    '- Jokes, puns and their own made-up meanings are theirs ("fwb = friend with beer"): never "fix" them into the usual phrase or meaning. Only a real slip inside them (a missing -s) may be noted.',
    '- Every "right" appears in "fixed". Do not invent mistakes. A short, correct message gets an empty list.',
    `- "mood": your face while you ${face ? 'say it' : 'send your message'}.`,
    ...(rejected.length ? [`- ${you} said these earlier corrections were wrong; never suggest them, or the same change, again: ${rejected.map((r) => `${JSON.stringify(r.wrong)} → ${JSON.stringify(r.right)}`).join('; ')}.`] : []),
  ];
}

/** The very last lines: whether THIS message needs words, or closes the talk (said here because general rules get lost: wornOut). */
function endingLines(c: ChatContext, you: string): string[] {
  const e = c.ending;
  if (!e) return [];
  if (e.wordless === 'no') return ['', `THIS MESSAGE NEEDS WORDS: "reply" must not be empty this time.`];
  const read = e.wordless === 'read' ? ` As upset as you are, you may also just leave it read ("reaction": "none", "reply": ""), when it asks nothing of you; not every time.` : '';
  if (!e.closing) return read ? ['', `YOU MAY STAY SILENT:${read}`] : [];
  return [
    '',
    e.closing === 'bye'
      ? `${you.toUpperCase()} IS SAYING GOODBYE: let the talk end here. Best: a reaction and "reply": "". Only if there is something of your own left to say: one short text that repeats none of their words and does not start a new topic or ask a question.${read}`
      : `THIS READS LIKE THE END OF A TALK (or of a topic): if nothing is left to say, a reaction and "reply": "" is enough. No text just to say something.${read}`,
  ];
}

/** Words that carry no idea of their own: left out when looking for what a person keeps saying. */
const SMALL = new Set(
  "a an the and or but so if then than that this these those it its he she they them his her their we us our you your i me my mine am is are was were be been being do does did don't didn't doesn't have has had haven't to of in on at for from with about as by not no yes yeah oh okay ok well just still really very too now right some any more again please can could would will won't can't i'm i'll i've i'd it's that's you're we're there here what when where who why how let's up out".split(' '),
);

/**
 * What the person's own last texts keep saying (pairs of words with a meaning, side by side once the small words are
 * gone, in two texts or more: "I still need space", "need some space from you" → "need space") and whether they call the
 * learner by name nearly every time. The general rule alone ("never reuse your own words") did not hold: the model read
 * its own line in the chat above and said it again in every reply (owner 2026-12-16: "she needs space one billion times").
 */
export function wornOut(window: readonly ChatMsg[], name: string): { said: string[]; name: boolean } {
  const own = window.filter((m) => m.from === 'them' && m.text.trim()).slice(-6);
  const call = name.trim().toLowerCase();
  const words: string[][] = own.map((m) => m.text.toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[\p{L}\p{N}']+/gu) ?? []);
  const count = new Map<string, number>();
  for (const ws of words) {
    const kept = ws.filter((w) => !SMALL.has(w) && w !== call);
    for (const pair of new Set(kept.slice(1).map((w, i) => `${kept[i]} ${w}`))) count.set(pair, (count.get(pair) ?? 0) + 1);
  }
  const said = [...count].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([p]) => p);
  const last = words.slice(-3);
  return { said, name: call !== '' && last.filter((ws) => ws.includes(call)).length >= 2 };
}

/** The last words of the prompt: what has been said enough (nothing when nothing has). */
function wornLines(c: ChatContext, you: string): string[] {
  const w = c.worn;
  if (!w || (!w.said.length && !w.name)) return [];
  return [
    '',
    'BEFORE YOU WRITE:',
    ...(w.said.length ? [`- Your last ${c.medium === 'face' ? 'lines' : 'texts'} already said this, more than once: ${w.said.map((s) => `"${s}"`).join(', ')}. ${you} has heard it. Leave it out this time, in any words, unless they ask about exactly that. You can still feel it: let it show in how short, cool or warm you are, and write only what you have to say to their message now.`] : []),
    ...(w.name ? [`- You keep calling ${you} by name: people rarely do that${c.medium === 'face' ? '' : ' in texts'}. Leave the name out this time.`] : []),
  ];
}

/** The texts at the start of a window sent before any message of the learner's (chatMessages leaves them out). */
export function openingTexts(window: readonly ChatMsg[]): string[] {
  const out: string[] = [];
  for (const m of window) {
    if (m.from === 'me') break;
    if (m.text.trim()) out.push(m.text);
  }
  return out;
}

/** The prompt's lines of what the person remembers (none when they remember nothing yet). */
function memoryLines(c: ChatContext, you: string): string[] {
  const m = c.memory;
  if (!m || (!m.notes.length && !m.summary && !m.story)) return [];
  const out = ['', `WHAT YOU REMEMBER ABOUT ${you.toUpperCase()} (your own notes from earlier chats; use them like a friend, never read them out; background, not the lens for every message: a note about an old topic never decides what a message about something else means):`];
  for (const n of m.notes) out.push(`- ${n.ref} [${n.kind}] ${n.text} (${n.ago})`);
  if (m.story) out.push(`THE STORY SO FAR between you two (your own long memory, oldest first; it can be out of date about where you two stand: that is ONLY what WHAT YOU SHARE says): ${m.story}`);
  if (m.summary) out.push(`Lately you two talked about: ${m.summary}`);
  return out;
}

/** A line that is a photo described in words. */
const PHOTO_LINE = /^\s*\[?\s*(?:(?:a\s+)?(?:selfie|photo|picture|pic)\s+(?:of|at|in|by|with)\b|(?:photo|picture|selfie)\s*:)/i;
/**
 * A photo's description the model wrote into the message instead of the JSON (seen 2026-12-14 on gemini-3.5-flash-lite:
 * "Okay then… 😊\n\nselfie of Lily sitting on the park bench…"): a line of its own that reads like one ("selfie of…",
 * "photo: …", "[picture of …]") is taken out of the message and becomes the photo. Null when there is no such line.
 */
export function pullPhotoLine(reply: string): { reply: string; photo: string } | null {
  const lines = reply.split(/\n+/);
  const at = lines.findIndex((l) => PHOTO_LINE.test(l));
  if (at < 0) return null;
  const photo = lines[at].replace(/^\s*\[?\s*(?:(?:photo|picture|selfie)\s*:\s*)?/i, '').replace(/\]\s*$/, '').trim();
  const rest = lines.filter((_, i) => i !== at).join('\n').trim();
  return photo && rest ? { reply: rest, photo } : null;
}

/**
 * The shape of an answer, sent as the provider's JSON mode so EVERY model keeps it (one request: the reply streams first
 * and shows as it comes, streamedReply). Every key is required ("" for no photo or a new note): OpenAI strict mode then
 * holds the key order too. Before 2026-12-15 the answer was free text + REVIEW_MARK + JSON, kept by the prompt alone, and
 * models that dropped the JSON (Claude Haiku 5.5) lost the review, the dots and the mood.
 */
export const CHAT_SCHEMA: JsonObjectSchema = {
  type: 'object',
  properties: {
    // (before the reply: they decide how to answer first, and the reaction is there before the text; Gemini refuses "" in an enum)
    reaction: { type: 'string', enum: [...REACTIONS, 'none'] },
    reply: { type: 'string' },
    mood: { type: 'string', enum: [...CHAT_MOODS] },
    forgive: { type: 'string', enum: ['no', 'a little', 'yes'] },
    review: {
      type: 'object',
      properties: {
        mistakes: {
          type: 'array',
          items: {
            type: 'object',
            properties: { wrong: { type: 'string' }, right: { type: 'string' }, cat: { type: 'string', enum: [...MISTAKE_CATS] }, kind: { type: 'string', enum: ['error', 'style'] }, why: { type: 'string' } },
            required: ['wrong', 'right', 'cat', 'kind', 'why'],
          },
        },
        fixed: { type: 'string' },
      },
      required: ['mistakes', 'fixed'],
    },
    memory: {
      type: 'object',
      properties: {
        notes: {
          type: 'array',
          items: {
            type: 'object',
            properties: { ref: { type: 'string' }, kind: { type: 'string', enum: ['fact', 'feeling', 'thread'] }, text: { type: 'string' }, weight: { type: 'integer' } },
            required: ['ref', 'kind', 'text', 'weight'],
          },
        },
        summary: { type: 'string' },
        story: { type: 'string' },
      },
      required: ['notes', 'summary', 'story'],
    },
    photo: { type: 'string' },
  },
  required: ['reaction', 'reply', 'mood', 'forgive', 'review', 'memory', 'photo'],
};

/**
 * The shape of a turn: with `voice` the flag stands before the reply, so the words of a voice message are never shown while
 * they stream (./voice streamedVoice). `task`: what was got done (./task), after the reply, so it never holds the words up.
 * `old`: whether an old mistake was used rightly (./returning), after the review that must agree with it.
 * Every other turn asks for exactly what it did before there were any.
 */
export function chatSchema(voice: boolean, task?: TalkTask, old = false): JsonObjectSchema {
  const base = voice ? VOICE_SCHEMA : CHAT_SCHEMA;
  if (!task && !old) return base;
  const { review, memory, photo, ...first } = base.properties;
  const properties = { ...first, ...(task ? { done: doneSchema(task.steps) } : {}), review, ...(old ? { old: OLD_SCHEMA } : {}), memory, photo };
  return { type: 'object', properties, required: Object.keys(properties) };
}
const { reaction: REACTION_PART, ...OTHER_PARTS } = CHAT_SCHEMA.properties;
const VOICE_SCHEMA: JsonObjectSchema = {
  type: 'object',
  properties: { reaction: REACTION_PART, voice: { type: 'boolean' }, ...OTHER_PARTS },
  required: ['reaction', 'voice', ...Object.keys(OTHER_PARTS)],
};

/**
 * The "reply" of a JSON answer as far as it has come (a stream so far), its escapes read; null when the text is not a JSON
 * answer (an older free-text one, or a server that ignored the JSON mode: visibleReply reads those).
 */
export function jsonReplySoFar(soFar: string): string | null {
  return jsonReply(soFar)?.text ?? null;
}

/** The whole "reply" of a JSON answer once the stream has closed it, long before the review has come (null: not yet). */
export function closedReply(soFar: string): string | null {
  const j = jsonReply(soFar);
  return j?.closed ? j.text : null;
}

function jsonReply(soFar: string): { text: string; closed: boolean } | null {
  const t = soFar.replace(/^\s*```(?:json)?\s*/i, '');
  if (!t.startsWith('{')) return null;
  const key = /"reply"\s*:\s*"/.exec(t);
  if (!key) return { text: '', closed: false };
  let out = '';
  for (let i = key.index + key[0].length; i < t.length; i++) {
    const ch = t[i];
    if (ch === '"') return { text: out, closed: true };
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    const n = t[i + 1];
    if (n === undefined) break;
    if (n === 'u') {
      const hex = t.slice(i + 2, i + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) break;
      out += String.fromCharCode(parseInt(hex, 16));
      i += 5;
    } else {
      out += ({ n: '\n', t: '\t', r: '', b: '', f: '' } as Record<string, string>)[n] ?? n;
      i += 1;
    }
  }
  return { text: out, closed: false };
}

/** What can be shown of a stream so far, whatever its shape (never a reaction written into it, whole or half). */
export function streamedReply(soFar: string): string {
  const j = jsonReplySoFar(soFar);
  const text = j === null ? visibleReply(soFar) : cleanReply(hideHalfTag(j));
  return emojiOnly(text) ? '' : text;
}

/** The reaction of a JSON answer as far as it has come (`raw`: as it was named), and whether its reply has ended empty (they answer with no text). */
export function streamedReaction(soFar: string): { reaction: Reaction | null; raw: string; empty: boolean } {
  const j = jsonReply(soFar);
  if (!j) return { reaction: null, raw: '', empty: false };
  const raw = /"reaction"\s*:\s*"([^"]*)"/.exec(soFar)?.[1] ?? '';
  return { reaction: readReaction(raw), raw, empty: j.closed && !j.text.trim() };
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
    s = hideHalfTag(s);
  }
  return cleanReply(s);
}

/** A JSON tail the model began without the mark (fenced or not). */
const JSON_START = /\n\s*(?:```(?:json)?\s*)?\{\s*"(?:reaction|voice|mood|forgive|review|memory)"/;

/**
 * The message as a person would read it, whatever the model wrapped it in (every provider must land on the same
 * text): a code fence round it, a bolded or fenced mark's leftovers ("**", "```"), a label ("Reply:"), quotes round the
 * whole message, a reaction written into it (./reactions).
 */
export function cleanReply(raw: string): string {
  let s = pullReactionTag(raw.trim()).text;
  s = s.replace(/^```[a-z]*\s*/i, '').replace(/\s*```\s*$/, '');
  s = s.replace(/[\s*_`]+$/, '').replace(/^[\s*_]+(?=\S)/, (m) => (m.includes('*') || m.includes('_') ? '' : m));
  s = s.replace(/^(?:reply|message|text)\s*:\s*/i, '');
  // the chat shows plain text: *emphasis* and **bold** from the model would show as asterisks
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?;:]|$)/g, '$1$2');
  const q = /^"([^"]+)"$/.exec(s) ?? /^“([^”]+)”$/.exec(s);
  if (q) s = q[1];
  return s.trim();
}

/**
 * A whole streamed answer split into the message and the review's JSON (undefined when it is missing or broken: the
 * message is kept, the review dropped, nothing asked again). The JSON may come fenced, with words before or after it.
 */
export function splitTurn(text: string): { reply: string; tail: Record<string, unknown> | undefined; reaction?: string; voice?: unknown } {
  const { reply, tail } = splitParts(text);
  // the reaction: its key (in a broken JSON too), else a tag the model wrote into the message
  const reaction = typeof tail?.reaction === 'string' ? tail.reaction : (streamedReaction(text).reaction ?? pullReactionTag(jsonReplySoFar(text) ?? text.split(REVIEW_MARK)[0]).tag);
  // (the flag of a voice message: its key, in a broken JSON too)
  const voice = tail ? tail.voice : streamedVoice(text);
  return { reply, tail, ...(reaction ? { reaction } : {}), ...(voice ? { voice } : {}) };
}

function splitParts(text: string): { reply: string; tail: Record<string, unknown> | undefined } {
  const j = jsonReplySoFar(text);
  if (j !== null) {
    const o = parseJsonLoose(text);
    if (o && typeof o === 'object' && !Array.isArray(o) && typeof (o as { reply?: unknown }).reply === 'string') {
      const { reply, ...tail } = o as Record<string, unknown>;
      return { reply: cleanReply(reply as string), tail };
    }
    return { reply: cleanReply(j), tail: undefined };
  }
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
  // (a message answered with only a reaction: that emoji stands as their turn, so the next message is not read as part of it)
  const said = window.flatMap((w) => [
    { role: w.from === 'me' ? ('user' as const) : ('assistant' as const), content: clip(w.text, 400) },
    ...(w.ended && w.react?.r ? [{ role: 'assistant' as const, content: REACTION_EMOJI[w.react.r] }] : []),
  ]);
  for (const m of [...said, { role: 'user' as const, content: clip(text, MESSAGE_MAX) }]) {
    if (!m.content) continue;
    if (!out.length && m.role === 'assistant') continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += '\n' + m.content;
    else out.push({ ...m });
  }
  return out;
}

/**
 * Whether `fixed` can be the learner's message put right: not the person's reply (even without its emoji), and, for a message
 * of three words or more, sharing at least 40 % of its words (a model that writes its own answer there is not fixing) and
 * the WHOLE message, not a piece of it: at least 60 % as many words (owner 2026-12-20: "process what, what wrong" came back
 * as "what wrong", half the message cut and its mistake kept).
 */
export function isFixOf(fixed: string, text: string, reply: string): boolean {
  const f = plain(fixed);
  if (!f || f === plain(reply)) return false;
  const words = (x: string) => plain(x).split(' ').filter(Boolean);
  const t = words(text);
  if (t.length < 3) return true;
  const have = new Set(words(fixed));
  if (words(fixed).length < t.length * 0.6) return false;
  return t.filter((w) => have.has(w)).length / t.length >= 0.4;
}

/** Whether a fragment occurs in the message (ignoring case, quotes and punctuation). */
function occurs(fragment: string, text: string): boolean {
  const f = plain(fragment);
  return !!f && ` ${plain(text)} `.includes(` ${f} `);
}

/**
 * The model's answer made safe to keep: a reply (required), a known mood, and a review whose mistakes point at words
 * the learner really wrote (others are dropped: an AI that misquotes is not trusted with that point), no mistake that
 * changes nothing, and a fix of the whole message. A mistake the fix does not make is dropped (owner 2026-12-19: "I will
 * come faster" came back fixed as itself with a "→ I'll come slower" that changed what they meant). A change of who they mean
 * ("my feet" → "your feet") is undone in the fix and in each mistake, and a correction the learner dismissed before
 * (`rejected`, a phrase of two words or more) is not shown again (./reviewGuard). Null when there is no usable reply: no
 * text where the message needed one, or where nothing says they meant to give none (./reactions noTextAnswer). `photos`: they can
 * send one now (else the "photo" part means nothing); `voice`: this turn may be a voice message (else that flag means nothing;
 * nor does it with a photo, without words to say, or on an answer too long to be followed by ear).
 */
export function sanitizeChatTurn(raw: unknown, text: string, rejected: readonly RejectedFix[] = [], end: Ending & { photos?: boolean; voice?: boolean } = { wordless: 'no', closing: null }): ChatTurn | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  // (its lines kept: each is a text of its own, ./rhythm splitReply)
  let reply = typeof o.reply === 'string' ? splitReply(o.reply.slice(0, REPLY_MAX)).join('\n') : '';
  let reaction = readReaction(o.reaction);
  const withPhoto = !!end.photos && typeof o.photo === 'string' && !!o.photo.trim();
  // a text that is only one of the six emoji is the reaction, written in the wrong place (with a photo it goes with the photo)
  const alone = end.wordless === 'no' || withPhoto ? null : emojiOnly(reply);
  if (alone) {
    reaction ??= alone;
    reply = '';
  }
  if (!reply) {
    const r = withPhoto ? undefined : (reaction ?? noTextAnswer(o.reaction, end));
    if (r === undefined || end.wordless === 'no') return null;
    reaction = r;
  }
  // (a photo written as a line of the message is still in it: ./send makes it one, and with a photo the answer is a text)
  const said = end.voice && !withPhoto && readVoice(o.voice) && !tellsPhoto(reply) && !reply.split('\n').some((l) => PHOTO_LINE.test(l)) ? saidWords(reply) : '';
  const voice = !!said && said.length <= VOICE_MAX;
  if (voice) reply = said;
  const mood: ChatMood = readMood(o.mood);
  const judged = typeof o.forgive === 'string' ? o.forgive.trim().toLowerCase() : '';
  const forgive = judged === 'yes' || judged === 'a little' ? judged : 'no';
  const r = o.review && typeof o.review === 'object' && !Array.isArray(o.review) ? (o.review as Record<string, unknown>) : {};
  const seen = new Set<string>();
  const mistakes: ChatMistake[] = [];
  for (const x of Array.isArray(r.mistakes) ? r.mistakes : []) {
    const m = parseMistake(x);
    if (!m || !m.wrong || !occurs(m.wrong, text)) continue;
    // their own pronouns back: a "mistake" that only changed who they mean is no mistake (./reviewGuard)
    m.right = undoPersonSwaps(m.right, m.wrong, text);
    if (plain(m.wrong) === plain(m.right)) continue;
    if (isRejected(m, rejected)) continue;
    const key = plain(m.wrong) + '→' + plain(m.right);
    if (seen.has(key)) continue;
    seen.add(key);
    mistakes.push(m);
    if (mistakes.length >= MAX_MISTAKES) break;
  }
  const photo = typeof o.photo === 'string' ? clip(o.photo, 300) : '';
  const fixedRaw = typeof r.fixed === 'string' ? undoPersonSwaps(clip(r.fixed, 800), text) : '';
  // a "fix" that is the reply, empty, or not about their message at all is no fix
  const fixed = fixedRaw && isFixOf(fixedRaw, text, reply) ? fixedRaw : clip(text, 800);
  // with a fix given, each mistake must be one it makes (none when it changes nothing)
  if (fixedRaw) {
    const same = plain(fixed) === plain(text);
    for (let i = mistakes.length - 1; i >= 0; i--) if (same || !occurs(mistakes[i].right, fixed)) mistakes.splice(i, 1);
  }
  // a rewrite with no mistake left to explain it is not shown (owner 2026-12-20: "what wrong" with nothing under it):
  // every card says what changed and why
  if (!mistakes.length) return { reply, reaction, mood, forgive, review: { fixed: clip(text, 800), mistakes }, ...(photo ? { photo } : {}), ...(voice ? { voice } : {}) };
  return { reply, reaction, mood, forgive, review: { fixed, mistakes }, ...(photo ? { photo } : {}), ...(voice ? { voice } : {}) };
}
