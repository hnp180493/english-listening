// Which sentence a question of a round plays, and in whose voice. Shared by the question itself (RoundView) and by
// what is fetched before it comes (components/session/useWarmAhead).

import { WARM_AHEAD } from '../../components/session/useWarmAhead';
import { SECOND_VOICE, secondVoiceFor } from '../../core/studyVoice';
import type { SpeakVoice, WarmLine } from '../../core/tts';
import type { PairItem } from '../../data/pairs';
import type { Question, RoundState } from './game';

/** The option that is read out. */
export const playedOption = (item: PairItem, answer: number): string => item.options[answer] ?? item.options[0];

/** Every other question in a man's voice, when all its sentences have that clip (they are compared with each other). */
export function roundVoice(item: PairItem, index: number): SpeakVoice | undefined {
  return item.options.every((o) => secondVoiceFor('plain', o, index % 2 === 1)) ? SECOND_VOICE : undefined;
}

/** The sentence that question number `index` of a round opens with. */
export const questionLine = (item: PairItem, question: Pick<Question, 'answer'>, index: number): WarmLine => ({
  text: playedOption(item, question.answer),
  voice: roundVoice(item, index),
});

/** What is heard after the question on screen has been read: the next questions, then its own options to compare. */
export function roundAhead(round: RoundState, itemOf: (itemId: string) => PairItem | undefined): WarmLine[] {
  const { queue, index } = round;
  const out: WarmLine[] = [];
  for (let i = index + 1; i <= index + WARM_AHEAD && i < queue.length; i++) {
    const item = itemOf(queue[i].itemId);
    if (item) out.push(questionLine(item, queue[i], i));
  }
  const now = queue[index];
  const item = now && itemOf(now.itemId);
  if (item) {
    const played = playedOption(item, now.answer);
    const voice = roundVoice(item, index);
    for (const text of item.options) if (text !== played) out.push({ text, voice });
  }
  return out;
}
