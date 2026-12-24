// What the model is told about how the person feels about the learner right now (docs/mood.md §4): the mood, why, how
// strong, how THIS person shows it, and what making up takes. From core/town/mood, so a chat opened after a quarrel in
// the street is already angry. Pure text for the model (English).

import { mendable } from '../town/moodEffects';
import { temperOf, type MoodKind, type MoodWhy, type PersonMood, type Temper } from '../town/mood';

/** The part of a mood the prompt needs, with the reason in English words. */
export interface Feeling {
  mood: MoodKind;
  strength: 1 | 2 | 3;
  because: string;
  temper: Temper;
  /** Their own words of making up decide it now (the answer's "forgive"). */
  mend: boolean;
  /** Still a little cool, and it turns nobody away in town: the days after a date that went badly (docs/mood.md §5). */
  cool?: true;
  /** They already told the learner to their face what is wrong (the group scene): nothing left to come out with. */
  told?: true;
}

/** Why, in English, from the person's side ("{you}" the learner, "{other}" the third person). */
const BECAUSE: Readonly<Record<MoodWhy, string>> = {
  'filing-you': '{you} filed for divorce',
  'filing-them': 'it got so bad that you filed for divorce yourself',
  apart: 'you two live apart now',
  missed: '{you} promised to meet you and did not come',
  neglect: '{you} is around every day but hardly says a word to you',
  quarrel: 'there is something between you two that was never talked through',
  home: 'it went wrong when you were at their place, and you walked out',
  'bad-date': 'your last date with {you} ended badly, and it still hurts',
  'jealous-gift': '{you} gave {other} a present',
  'jealous-outing': '{you} went out with {other}',
  'jealous-two': '{you} is seeing {other} too, and you half know it',
  confronted: 'you found out that {you} was dating somebody else at the same time, and you told them so to their face',
  texts: 'of what {you} wrote to you in this chat',
  // (a break-up or a divorce)
  'left-by-you': '{you} ended it with you',
  'left-by-them': 'it ended between you two',
  cool: 'you two have hardly talked lately',
  away: 'you have not seen {you} for {days} days',
  'friend-sad': 'things are hard between {you} and {other}, who is close to you',
  'friend-side': '{other}, who is close to you, was hurt by {you}',
  together: 'you two just got together',
  engaged: 'you two just got engaged',
  wedding: 'you two just got married',
  'made-up': 'you two made up',
  'took-back': 'you had filed for divorce and took it back',
  date: 'of the date you had today',
  kept: '{you} came when they promised to',
  birthday: '{you} remembered a day that matters to you two',
  'gift-loved': '{you} gave you something you love',
  'gift-liked': '{you} gave you a nice present',
  'gift-bad': '{you} gave you something you really do not like',
  'warm-texts': 'of how this chat has been going',
  'sad-texts': 'of what you two were texting about',
  'worried-texts': 'of what you two were texting about',
  'sorry-texts': 'you said something you regret',
  hug: '{you} held you today',
  admin: 'of something that happened between you two',
};

/** What the texts, or a talk face to face, did: `here` how the two meet now, `place` where they talk face to face. */
function overWords(m: PersonMood, here: 'text' | 'face', place: string): string {
  if (m.said) return `of what {you} said to you ${place || 'face to face'}`;
  return here === 'face' ? 'of what {you} wrote to you in a text' : BECAUSE.texts;
}

/** The feeling for the prompt (null: calm). `nameOf` gives the third person's name. */
export function feelingOf(m: PersonMood, who: string, you: string, nameOf: (who: string) => string, here: 'text' | 'face' = 'text', place = ''): Feeling | null {
  if (!m.why || !m.strength) return null;
  const because = (m.why === 'texts' ? overWords(m, here, place) : BECAUSE[m.why])
    .replaceAll('{you}', you)
    .replaceAll('{other}', (m.other && nameOf(m.other)) || 'somebody else')
    .replaceAll('{days}', String(m.days ?? 'some'));
  return { mood: m.mood, strength: m.strength, because, temper: temperOf(who), mend: mendable(m), ...(m.why === 'bad-date' && m.strength === 1 ? { cool: true as const } : {}), ...(m.why === 'confronted' ? { told: true as const } : {}) };
}

/** Feeling good about the learner NOW: the model must not keep yesterday's sulk going out of the chat's old texts. */
const WARM_NOW: ReadonlySet<MoodKind> = new Set(['happy', 'excited', 'love']);

const LEVEL = { 1: 'a little', 2: 'clearly', 3: 'very' } as const;
const WORD: Readonly<Record<MoodKind, string>> = {
  calm: 'calm',
  happy: 'happy with them',
  excited: 'excited about the two of you',
  love: 'in love',
  missing: 'missing them',
  sad: 'sad',
  heartbroken: 'heartbroken',
  worried: 'worried',
  sulking: 'sulking, put out with them',
  angry: 'angry with them',
  hurt: 'hurt by them',
  jealous: 'jealous',
  sorry: 'sorry, ashamed of yourself',
};

/** How a text of somebody in this mood looks: the shape matters as much as the words. */
const TEXTS: Partial<Record<MoodKind, string>> = {
  angry: 'Very short and flat ("Fine.", "Wow. Okay."). One line, no emoji, no sweet names, no question that keeps the chat going.',
  hurt: 'Quiet and guarded: one short line, no emoji, no jokes. What hurt shows between the words.',
  sulking: 'Short and a bit petty or dry, not cruel. No emoji, no teasing back.',
  jealous: 'Cool, with a small sting about it ("How was she?"). Short.',
  heartbroken: 'Slow and unsure: half sentences, "...", one short line. Never begging.',
  sad: 'Low energy, one short line.',
  worried: 'Careful, a little distracted.',
  sorry: 'Careful and honest, a bit awkward.',
  missing: 'Quicker, and a text or two more than is usual for you (each on its own line, four at most). You are glad it is them. Say you miss them at most once, and never blame them for being away.',
  happy: 'Light and playful in your own way, perhaps one text more than is usual for you (each on its own line).',
  excited: 'Quicker and livelier than is usual for you, a text or two more (each on its own line, four at most).',
  love: 'Softer and closer than usual, in your own way.',
};

/** The same, standing in front of the learner (./face): one line said out loud. */
const SAYS: Partial<Record<MoodKind, string>> = {
  angry: 'Very short and flat ("Fine.", "Wow. Okay."). No sweet names, no question that keeps the talk going.',
  hurt: 'Quiet and guarded: a few words, no jokes. What hurt shows between the words.',
  sulking: 'Short and a bit petty or dry, not cruel. No teasing back.',
  jealous: 'Cool, with a small sting about it ("How was she?"). Short.',
  heartbroken: 'Slow and unsure, a few words. Never begging.',
  sad: 'Low energy, a few words.',
  worried: 'Careful, a little distracted.',
  sorry: 'Careful and honest, a bit awkward.',
  missing: 'Glad it is them. Say you missed them at most once, and never blame them for being away.',
  happy: 'Quick and playful, teasing is fine.',
  excited: 'Quick, a bit all over the place, still one or two sentences.',
  love: 'Soft and close, sometimes shy.',
};

const TEMPER_LINE: Readonly<Record<Temper, string>> = {
  fiery: 'You are the kind who says it straight out when something is wrong, and it blows over once it was really talked about.',
  quiet: 'You are the kind who goes quiet when something is wrong: you do not shout, you pull back, and it takes you a while to say what it was.',
  joker: 'You usually joke. When something is wrong the jokes stop, and that is how people notice.',
  soft: 'You are gentle: when something is wrong you are more sad than angry, and you find it hard to say so.',
};

const CROSS: ReadonlySet<MoodKind> = new Set(['angry', 'hurt', 'sulking', 'jealous']);

/**
 * The same feeling said again at the END of the prompt, after the general style rules ("stay warm", "stay friendly"),
 * which the model otherwise followed over it (owner 2026-12-19: Lily angry about the visit to the learner's home chatted
 * about Pip and her sandwich, then would not be hugged in town). Only when they are cross and answer a message.
 */
export function feelingReminder(f: Feeling | undefined, you: string, answer: boolean, face = false): string[] {
  if (!f || !answer || !(CROSS.has(f.mood) || f.mood === 'heartbroken')) return [];
  // strength 1 turns nobody away in town (a hug is taken, dates are open: docs/mood.md §5), and must not here
  if (f.cool) {
    return [
      '',
      'BEFORE YOU WRITE, REMEMBER HOW YOU FEEL:',
      `- You are a little cool with ${you}, because ${f.because}. The worst is over: you are a bit shorter than usual, not cold and not cruel.`,
      `- You do want to see ${you}. If they ask to meet, say yes; you want to talk it through face to face. Do not act as if nothing happened, and do not push them away.`,
    ];
  }
  if (f.strength === 1 && CROSS.has(f.mood)) {
    return [
      '',
      'BEFORE YOU WRITE, REMEMBER HOW YOU FEEL:',
      `- You are a little ${WORD[f.mood]}, because ${f.because}. It shows a bit in ${face ? 'what you say' : 'this text'}, in your own way, no more: you are not cold and not cruel.`,
      `- It is small. You do not push ${you} away or keep your distance in town, and if they ask to meet you can say yes. Do not act as if nothing happened either.`,
    ];
  }
  return [
    '',
    'BEFORE YOU WRITE, REMEMBER HOW YOU FEEL (this goes before every "warm", "friendly" or "light" rule above):',
    `- You are ${LEVEL[f.strength]} ${WORD[f.mood]}, because ${f.because}. It shows in ${face ? 'what you say' : 'this text'}: ${(face ? SAYS : TEXTS)[f.mood] ?? 'short, no warmth you do not feel.'}`,
    `- Do not chat about your day, do not make plans or invite ${you} over as if nothing happened, no sweet words back, no jokes. A nice message from ${you} is not an apology.`,
    `- Until it is really made up (${f.mend ? "in this chat or " : ""}face to face in town) you keep your distance in town too: no hugs. Being in a relationship makes it hurt more, not less.`,
    '- You are upset the way YOU are upset (YOUR OWN VOICE, "When you are angry or hurt"), not the way anybody would be: that decides the words and the length.',
  ];
}

/** The block of the system prompt (none when calm). `answer`: they answer a message (else they write first). */
export function feelingLines(f: Feeling | undefined, you: string, answer: boolean, face = false): string[] {
  if (!f) return [];
  const looks = face ? 'How you sound now' : 'How your texts look now';
  const style = (face ? SAYS : TEXTS)[f.mood];
  const cross = CROSS.has(f.mood);
  return [
    '',
    `HOW YOU FEEL ABOUT ${you.toUpperCase()} RIGHT NOW (true; it comes from what really happened, in town or in this chat):`,
    `- You are ${LEVEL[f.strength]} ${WORD[f.mood]}, because ${f.because}. Start from there: it is in ${face ? 'what you say now' : 'this text'} too, whatever they ${face ? 'talk' : 'write'} about. Do not announce it and do not explain it unless they ask.`,
    ...(f.cool ? [`- ${looks}: a bit shorter and quieter than usual, still kind.`] : style ? [`- ${looks}: ${style} This goes before the general style below; it is still you, so YOUR OWN VOICE stays (your words, how you write, how you are when you are angry or hurt).${answer ? '' : ' Now you send just ONE text, on one line.'}`] : []),
    ...(cross || f.mood === 'heartbroken' ? [`- ${f.told ? 'You have already said to their face what is wrong. What is left is the hurt, not a secret.' : TEMPER_LINE[f.temper]}`] : []),
    // made up in town after a cold stretch of texts: the history above still reads hurt, the feeling is what is true
    // (owner, 2026-12-18: made up with Zoe in the street, her next text still said "I'm still hurt about last night")
    ...(WARM_NOW.has(f.mood) && !face ? [`- If your last texts above read cold or hurt, that is OVER: you two settled it in person since those texts were sent. Answer from how you feel NOW, warm, and do not bring the old quarrel back up on your own.`] : []),
    ...(cross && answer
      ? [
          f.cool
            ? '- You are nearly over it. Seeing each other again and talking about it is what will settle it, not this chat, and you can say so. "forgive": "no".'
            : f.mend
            ? `- Making up: a bare "sorry", a joke, a sweet word or changing the subject does not undo it${f.strength >= 2 ? ', and you say so in a few words or just stay cold' : ''}. What helps is that they show they understand what they did and how it felt for you. Say "forgive": "yes" only when you really are okay again after this message; "a little" when it helped but you are still not over it; else "no". When they do get it, let it go for real and soften: no second trial.`
            : face ? '- This one is not mended by a few words here: it needs time, or a real talk about it. You can be civil, and you can say that. "forgive": "no".' : '- This one is not mended by texting: it needs time, or talking face to face in town. You can be civil, and you can say that. "forgive": "no".',
        ]
      : []),
    `- Whatever you feel: never insult them, never threaten anything, never hint at hurting yourself, never make them feel guilty for being away or for putting the phone down.`,
  ];
}
