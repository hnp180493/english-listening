// How one person writes (docs/chat.md §20): concrete habits, not adjectives, and the lines of the prompt they become. Owner,
// 2026-12-24: "sao tao thấy mấy nhân vật nhắn tin có vẻ giống nhau vậy": every person had two or three adjectives and then the same
// long list of mechanics, and a model follows the list. The people's own styles: features/chat/styles.ts. Pure.

import { faceWords } from './face';

/**
 * How freely somebody swears. 'never'; 'mild': a "damn" once in a long while; 'free': the everyday words among friends, up to
 * "shit"; 'strong': the same, and the strongest word on a rare occasion. Never at the learner, no slur, nothing sexual, at any level.
 */
export type SwearLevel = 'never' | 'mild' | 'free' | 'strong';

export interface TextingStyle {
  /** Who they are as a texter, in a few words, after "you are" ("the quiet one: …"). */
  kind: string;
  /** How much they write, in how many texts (four at most: ./rhythm MAX_PARTS). */
  shape: string;
  /** Capitals, full stops, dots, marks. */
  looks: string;
  emoji: string;
  /** Words and tics of their own; heard face to face too. */
  words: string;
  /** How fast they get to the point, how much they ask back, whether they tease, complain, organise. */
  manner: string;
  swears: SwearLevel;
  /** Their own words for it, or what they say instead. */
  swearing: string;
  /** Themselves when angry or hurt: the quiet one goes quieter, the swearer swears. */
  upset: string;
  /** Short samples of the manner (" / " between two texts): shown to the model as flavour, never to be sent. */
  samples: readonly string[];
  /** Face to face: how they sound, for whoever can be talked with (features/chat/access TALKERS). */
  aloud?: string;
}

/** Between two texts of one sample. */
export const SAMPLE_BREAK = ' / ';

/** How somebody nobody has described writes. */
const PLAIN_TEXTS =
  '- One to three short texts, a sentence or a few words each. Emoji rarely (at most one, not in every message). Never swear.';

const LEVEL: Readonly<Record<SwearLevel, string>> = {
  never: 'you never swear, in any mood.',
  mild: 'hardly ever, and only a mild word, when something really goes wrong.',
  free: 'you swear the way adults do among friends, in some messages and not in others, more when you are angry.',
  strong: 'you swear easily, the way adults do among friends, in many messages but not in all, more when you are angry.',
};

/** What bounds the ones who do (the PG rule stays, and is about something else). */
const BOUNDS =
  'It is colour, about things, luck and your own day: never at {you} or about them, never a slur, never anything sexual. None when {you} is sad or tells you something heavy. ("PG" is about romance and sex, not about these words.)';

function swearLine(s: TextingStyle, you: string): string {
  return `- Swearing: ${LEVEL[s.swears]} ${s.swearing}${s.swears === 'never' ? '' : ` ${BOUNDS.replaceAll('{you}', you)}`}`;
}

/** The section of the prompt, after the general rules. Face to face the habits of writing are left out. */
export function styleLines(s: TextingStyle | undefined, you: string, face = false): string[] {
  if (!s) return face ? [] : ['', 'YOUR OWN VOICE:', PLAIN_TEXTS];
  const samples = s.samples.map((x) => JSON.stringify(face ? faceWords(x.split(SAMPLE_BREAK).join('\n')) : x)).join(', ');
  return [
    '',
    'YOUR OWN VOICE (this is what makes you you and nobody else):',
    `- You are ${s.kind}. With your name covered, ${you} should still know it is you. Where the general rules above say something else about manner, your own voice wins. It never changes the limits: ${you}'s level of English (keep your manner, pick easy words), what is true, the pace, PG.`,
    ...(face
      ? [...(s.aloud ? [`- How you sound: ${s.aloud}`] : [])]
      : [`- How much: ${s.shape}`, `- How it looks: ${s.looks}`, `- Emoji: ${s.emoji}`]),
    `- Your words: ${s.words} A little of this goes a long way: one of them now and then, never the same one in two replies in a row.`,
    `- Your way: ${s.manner}`,
    swearLine(s, you),
    `- When you are angry or hurt: ${s.upset}`,
    `- Samples of the manner only${face ? '' : ' ("/" stands between two texts)'}: ${samples}. Never send these, never reuse their words: they show how you ${face ? 'talk' : 'text'}, not what you say.`,
  ];
}

/** What the rule about feelings says of swearing (./prompt). */
export function swearRule(s: TextingStyle | undefined, you: string): string {
  return !s || s.swears === 'never' ? 'Never swear' : `Swear only as YOUR OWN VOICE below says, never at ${you}`;
}
