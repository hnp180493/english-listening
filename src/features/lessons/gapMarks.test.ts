import { describe, expect, it } from 'vitest';
import { gapMarks } from './gapMarks';

const TEXT = 'Can you [pick it up]?';

describe('a typed gap over the whole sentence', () => {
  it('marks the word of the sentence that was missed', () => {
    expect([...gapMarks(TEXT, 'pick up').marks]).toEqual([[3, { kind: 'missing' }]]);
    expect([...gapMarks(TEXT, 'pick it off').marks]).toEqual([[4, { kind: 'wrong', answer: 'off' }]]);
  });
  it('puts an extra word after the word it follows', () => {
    const { marks, extras } = gapMarks(TEXT, 'pick it right up');
    expect(marks.size).toBe(0);
    expect([...extras]).toEqual([[3, ['right']]]);
  });
  it('reads a whole sentence typed for the gap', () => {
    expect([...gapMarks(TEXT, 'can you pick up').marks]).toEqual([[3, { kind: 'missing' }]]);
  });
  it('a slip a spelling lesson refuses is marked wrong, not as a slip that counts', () => {
    expect([...gapMarks('I [doubt] it.', 'dout').marks]).toEqual([[1, { kind: 'wrong', answer: 'dout' }]]);
    expect([...gapMarks("You [can't] go.", 'cannot').marks]).toEqual([[1, { kind: 'wrong', answer: 'cannot' }]]);
  });
  it('marks nothing when nothing was typed', () => {
    expect(gapMarks(TEXT, ' ')).toEqual({ marks: new Map(), extras: new Map() });
  });
});
