import { describe, expect, it } from 'vitest';
import { metElsewhere, metElsewhereKeys, metKey, type LessonLike } from './metElsewhere';

const lesson = (id: string, texts: string[]): LessonLike => ({
  id,
  sections: [{ blocks: [{ type: 'examples', items: texts.map((text) => ({ text })) }, { type: 'compare', clear: 'What do you want to do?', natural: 'What do you wanna do?' }] }],
});

describe('sentences met outside dictation (audit 2026-12-18, finding 6)', () => {
  it('metKey ignores case and punctuation', () => {
    expect(metKey("What's  up?!")).toBe('what s up');
  });

  it('a decoded sentence and the sentences of a STARTED lesson are known; an untouched lesson is not', () => {
    const lessons = [lesson('linking', ['Turn it off.']), lesson('flap', ['Water is better.'])];
    const keys = metElsewhereKeys(['Pick it up'], lessons, { linking: { completedAt: 0, bestScore: 0.2, attempts: 1 } });
    expect(metElsewhere(keys, 'pick it up!')).toBe(true);
    expect(metElsewhere(keys, 'turn it off')).toBe(true);
    expect(metElsewhere(keys, 'What do you wanna do?')).toBe(true);
    expect(metElsewhere(keys, 'Water is better.')).toBe(false);
    expect(metElsewhere(keys, 'Something new entirely')).toBe(false);
  });

  it('junk input does not break it', () => {
    const keys = metElsewhereKeys(['', 5 as unknown as string], [], {});
    expect(keys.size).toBe(0);
  });
});
