import { beforeEach, describe, expect, it, vi } from 'vitest';
import { estimateLevel, wordCount } from '../../core/dictation/custom';
import type { Sentence } from '../../core/types';
import { annotationCount, detectedPhenomena } from './decodeCache';
import { lazySentence } from './lazySentence';

const ran = vi.hoisted(() => vi.fn());
vi.mock('./decodeCache', async (original) => {
  const real = await original<typeof import('./decodeCache')>();
  return {
    ...real,
    detectedPhenomena: (t: string) => (ran(t), real.detectedPhenomena(t)),
    annotationCount: (t: string) => (ran(t), real.annotationCount(t)),
  };
});

const text = 'I want to turn it off and go out tonight.';
const base = { id: 'x', text, vi: 'Nghĩa.', topic: 'T' };
const eager = (): Sentence => ({ ...base, level: estimateLevel(wordCount(text), annotationCount(text)), focus: detectedPhenomena(text) });

describe('lazySentence', () => {
  beforeEach(() => ran.mockClear());

  it('does not run the decoder until the phenomena or the level are read, then once each', () => {
    const s = lazySentence(base);
    expect([s.id, s.text, s.vi, s.topic]).toEqual(['x', text, 'Nghĩa.', 'T']);
    expect(ran).not.toHaveBeenCalled();
    expect(s.focus.length).toBeGreaterThan(0);
    expect(s.focus).toBe(s.focus);
    expect(ran).toHaveBeenCalledTimes(1);
    expect(s.level).toBe(s.level);
    expect(ran).toHaveBeenCalledTimes(2);
  });

  it('is the same sentence as one worked out at once: compared, copied, written as JSON', () => {
    const want = eager();
    expect(lazySentence(base)).toEqual(want);
    expect({ ...lazySentence(base) }).toEqual(want);
    expect(JSON.parse(JSON.stringify(lazySentence(base)))).toEqual(want);
  });

  it('keeps the level and the spelling to say it was given', () => {
    const s = lazySentence({ ...base, level: 3, say: 'Wanna.' });
    expect([s.level, s.say]).toEqual([3, 'Wanna.']);
    expect(ran).not.toHaveBeenCalled();
  });
});
