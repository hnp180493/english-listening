// The line a dictation exercise opens with, for what is fetched before it comes (components/session/useWarmAhead). The
// exercise plays the same text, mode and voice (./usePlayer, "normal").

import { secondVoiceFor } from '../../core/studyVoice';
import type { SpeakVoice, WarmLine } from '../../core/tts';
import type { Sentence } from '../../core/types';
import { dictationAudio } from './decodeCache';

/** The voice of one play: its own speaker, else the second voice when it is its turn and the clip is there. */
export const sentenceVoice = (mode: 'connected' | 'careful', text: string, voice: SpeakVoice | null | undefined, second: boolean): SpeakVoice | undefined =>
  voice ?? secondVoiceFor(mode, text, second);

export function sentenceLine(sentence: Sentence, voice?: SpeakVoice | null, second = false): WarmLine {
  const text = dictationAudio(sentence).connected;
  return { text, mode: 'connected', voice: sentenceVoice('connected', text, voice, second) };
}
