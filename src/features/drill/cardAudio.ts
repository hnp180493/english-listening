// What a phrase card plays, and in whose voice. Shared by the card (DrillCard) and by what is fetched before it comes
// (components/session/useWarmAhead).

import { speakableFor } from '../../core/decoder';
import type { CardState } from '../../core/srs';
import { isSecondVoiceTurn, secondVoiceFor } from '../../core/studyVoice';
import type { WarmLine } from '../../core/tts';
import type { Chunk } from '../../core/types';
import { cardKind } from './choice';

type Met = Pick<CardState, 'reps'> | undefined;

// every other time the card comes back a man says it, where that clip is made (core/studyVoice)
const line = (text: string, state: Met): WarmLine => ({
  text,
  mode: 'connected',
  voice: text ? secondVoiceFor('connected', text, isSecondVoiceTurn(state?.reps ?? 0)) : undefined,
});

/** The phrase itself. */
export const phraseLine = (chunk: Chunk, state: Met): WarmLine => line(chunk.ttsText, state);

/**
 * The example sentence as it is really said (connected: "I'm gonna call her tonight."), like the chunk's own ttsText.
 * In "choose" the learner must hear WHICH chunk is in the sentence: the written text read like a newsreader ("going to"
 * in full) would give it away and train the wrong ear. Empty text for a chunk with no example.
 */
export const exampleLine = (chunk: Chunk, state: Met): WarmLine => line(chunk.example ? speakableFor(chunk.example) : '', state);

/** The lines of a card in the order they are heard: a "choose" card opens with its sentence, any other with the phrase. */
export function cardLines(chunk: Chunk, state: CardState | undefined): WarmLine[] {
  const phrase = phraseLine(chunk, state);
  return cardKind(chunk, state) === 'choose' ? [exampleLine(chunk, state), phrase] : [phrase];
}
