import { describe, expect, it } from 'vitest';
import { partsOf } from '../../components/bigSentenceParts';
import { CHUNKS } from '../../data/chunks';
import { phraseResult, phraseSize, slipMarks } from './phrase';

const chunk = (written: string) => CHUNKS.find((c) => c.written === written)!;

describe('phraseResult', () => {
  it('prints the phrase as one group with its own respelling under it', () => {
    const c = chunk("I don't");
    expect(partsOf(phraseResult(c))).toEqual([{ from: 0, to: 0, words: ["I don't"], seg: 0, spoken: c.spoken, annotationIds: ['p0', 'p1'] }]);
  });

  it('a tap says the text of the phrase card, which has a shipped clip', () => {
    for (const c of CHUNKS) expect(phraseResult(c).segments[0].speak).toBe(c.ttsText);
  });

  it('every phrase shows how it is said, unless it is said as written', () => {
    for (const c of CHUNKS) {
      const [part, ...rest] = partsOf(phraseResult(c));
      expect(rest).toEqual([]);
      expect(part.spoken).toBe(c.spoken === c.written ? null : c.spoken);
    }
  });
});

describe('phraseSize', () => {
  it('a long phrase takes the smaller size, so it stays on one line of a phone', () => {
    expect(phraseSize('going to')).toBe('lg');
    expect(phraseSize('talk to you later')).toBe('say');
  });
});

describe('slipMarks', () => {
  it('puts the whole guess over the phrase', () => {
    expect(slipMarks('  I   down ')?.get(0)).toEqual({ kind: 'wrong', answer: 'I down' });
  });

  it('nothing for an empty guess or one too long to stand there', () => {
    expect(slipMarks('  ')).toBeUndefined();
    expect(slipMarks('I am going to call her tonight')).toBeUndefined();
  });
});
