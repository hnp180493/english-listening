// What the big line of a phrase card prints (components/BigSentence): the whole phrase as ONE group, with the phrase's
// own respelling under it (data/chunks: "I don't" → "ai-dohn"), not the decoder's reading of two words out of context.
// Pure, tested.

import type { WordMark } from '../../components/bigSentenceParts';
import type { Chunk, DecodeResult } from '../../core/types';

/** Letters of the 'lg' size that fit one line of a phone; a longer phrase takes the size of a sentence. */
const LG_LETTERS = 12;
/** A longer guess does not fit over the phrase on one line: it goes on a line of its own under it. */
const SLIP_LETTERS = 26;

export function phraseResult(c: Pick<Chunk, 'written' | 'spoken' | 'ttsText' | 'phenomena'>): DecodeResult {
  const word = c.written.toLowerCase();
  const annotations = c.phenomena.map((type, i) => ({ id: `p${i}`, type, from: 0, to: 0, original: c.written, spoken: c.spoken, speak: c.ttsText, rule: '' }));
  return {
    input: c.written,
    tokens: [{ index: 0, raw: c.written, word, start: 0, end: c.written.length }],
    annotations,
    segments: [{ from: 0, to: 0, written: c.written, spoken: c.spoken, annotationIds: annotations.map((a) => a.id), speak: c.ttsText }],
    spokenText: c.spoken,
    speakText: c.ttsText,
  };
}

export const phraseSize = (written: string): 'lg' | 'say' => (written.length > LG_LETTERS ? 'say' : 'lg');

/** The wrong guess struck over the phrase; undefined when it is too long to stand there. */
export function slipMarks(guess: string): ReadonlyMap<number, WordMark> | undefined {
  const answer = guess.trim().replace(/\s+/g, ' ');
  return answer && answer.length <= SLIP_LETTERS ? new Map([[0, { kind: 'wrong', answer }]]) : undefined;
}
