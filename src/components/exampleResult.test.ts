import { describe, expect, it } from 'vitest';
import { partsOf } from './bigSentenceParts';
import { PHENOMENON_INFO } from '../core/phenomena';
import { PHENOMENA } from '../core/types';
import { exampleResult } from './exampleResult';

const shown = (p: (typeof PHENOMENA)[number]) => partsOf(exampleResult(p)).map((x) => [x.words.join(' '), x.spoken]);

describe('exampleResult', () => {
  it('marks only the words that change', () => {
    expect(shown('elision')).toEqual([['next', 'nex'], ['day', null]]);
    expect(shown('weak-form')).toEqual([['cup of', 'cup-ə'], ['tea', null]]);
    expect(shown('linking')).toEqual([['come on', 'cu-mon']]);
    expect(shown('contraction')).toEqual([['I would', 'I’d']]);
  });

  it('keeps every written word and shows exactly one change for each sound change', () => {
    for (const p of PHENOMENA) {
      const parts = partsOf(exampleResult(p));
      expect(parts.flatMap((x) => x.words).join(' ')).toBe(PHENOMENON_INFO[p].example.written);
      expect(parts.filter((x) => x.spoken !== null)).toHaveLength(1);
      expect(parts.find((x) => x.spoken !== null)?.annotationIds).toEqual([p]);
    }
  });
});
