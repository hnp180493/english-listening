// Talking face to face (docs/chat.md §16): the same engine as Nhắn tin with another medium. Here the words of the prompt that
// differ when the two stand in front of each other, and what may be said out loud of an answer. Pure.

import { saidWords } from './voice';

/** How the two talk: by texts (Nhắn tin) or standing in front of each other. */
export type ChatMedium = 'text' | 'face';

/** A stage direction a model wrote into its words ("*smiles* Hi!", "Sure. (laughs)"): alone between two sentences. */
const DIRECTION = /(^|[.!?…"]\s*)(?:\*[^*\n]+\*|\([^)\n]+\))\s*(?=$|["A-Z])/g;

/** The words of an answer as they are said: one line, no emoji, no stage direction, no label. */
export function faceWords(raw: string): string {
  const lines = raw.split(/\n+/).map((l) => l.trim().replace(DIRECTION, '$1').trim());
  return saidWords(lines.filter(Boolean).join(' ').replace(/\*+/g, ''));
}

/** How to talk, in place of how to text. `at`: where they stand. */
export function faceStyle(you: string, at: string): string[] {
  return [
    `- You are standing ${at} right now, talking face to face with ${you} (whatever other place of yours the notes mention). Answer in one or two short spoken sentences (three if you are the talkative kind), on one line, then let them talk. Natural everyday spoken English, never a speech, never a list. How you sound is personal: see YOUR OWN VOICE at the end of these rules.`,
    '- Everything in "reply" is said out loud: only words you would say. No emoji, no reactions, no photos, no voice messages, no stage directions ("*smiles*"), no brackets, numbers as you say them. Never split it into several messages.',
    `- ${you} only HEARS you: use words they can catch by ear. If they did not catch it, say it again in simpler words.`,
  ];
}

/** In place of the reactions and endings of Messenger. */
export function faceEndings(you: string): string[] {
  return [
    '',
    'FACE TO FACE:',
    '- "reaction" is always "none", "photo" is always "", and "reply" is never empty.',
    `- If ${you} asks for a photo or a text, you are right here in front of them: say so lightly.`,
    `- When ${you} says goodbye, say one short goodbye of your own and let them go.`,
  ];
}

/** The very last lines: what this message asks for. */
export function faceClosing(you: string, closing: 'bye' | 'ack' | null | undefined): string[] {
  if (closing === 'bye') return ['', `${you.toUpperCase()} IS SAYING GOODBYE: one short goodbye, in your own words. No new topic, no question.`];
  if (closing === 'ack') return ['', 'THIS READS LIKE THE END OF A TOPIC: a few words are enough. No need to keep the talk going.'];
  return [];
}
