// One target word typed as several (owner, 2026-12-20): "I wanted to call you" (said "wan-nid") typed
// "I want to need to call you" showed "want" and "to" as extra words and "need" as the wrong word for "wanted".
import { describe, expect, it } from 'vitest';
import { align } from './align';
import { buildDiff } from './diff';
import { classify } from './classify';
import { splitWords } from './normalize';
import { decode } from '../decoder';

const diff = (t: string, a: string) => buildDiff(splitWords(t), splitWords(a), align(t, a).ops);

describe('one word typed as several', () => {
  it('"want to need" under "wanted" is one wrong word, no extra words', () => {
    const r = align('I wanted to call you.', 'I want to need to call you');
    expect(r.extra).toBe(0);
    expect(r.matched).toBe(4);
    expect(r.score).toBeCloseTo(4 / 5);
    expect(diff('I wanted to call you.', 'I want to need to call you')).toEqual([
      { kind: 'ok', targetIndex: 0, target: 'I' },
      { kind: 'wrong', targetIndex: 1, target: 'wanted', answer: 'want to need' },
      { kind: 'ok', targetIndex: 2, target: 'to' },
      { kind: 'ok', targetIndex: 3, target: 'call' },
      { kind: 'ok', targetIndex: 4, target: 'you.' },
    ]);
  });
  it('the mistake is tied to the decoder\'s note on "wanted"', () => {
    const t = 'I wanted to call you.';
    const a = 'I want to need to call you';
    const cls = classify(decode(t), align(t, a).ops, splitWords(a), splitWords(t));
    expect(cls.errors).toHaveLength(1);
    expect(cls.errors[0]).toMatchObject({ targetWord: 'wanted', answerWord: 'want to need', kind: 'sub', category: 'phenomenon' });
    expect(cls.errors[0].phenomena).toEqual(['elision']);
  });
  it('two typed words', () => {
    expect(diff('I wanted to call you.', 'I want need to call you')[1]).toMatchObject({ kind: 'wrong', answer: 'want need' });
    expect(diff('We have plenty of time', 'we have plan tea of time')[2]).toMatchObject({ kind: 'wrong', answer: 'plan tea' });
  });
  it('the same letters with a space are a typo, accepted', () => {
    expect(diff('Write it in a notebook.', 'write it in a note book')[4]).toMatchObject({ kind: 'typo', answer: 'note book' });
    expect(align('I like the weather today', 'I like the weather to day').score).toBe(1);
  });
  it('a real extra word stays extra', () => {
    expect(align('a cup of tea', 'a cup of the tea').extra).toBe(1);
    expect(align('I need it', 'I need it now').extra).toBe(1);
    expect(diff('Call me', 'call me maybe')).toContainEqual({ kind: 'extra', answer: 'maybe' });
  });
  it('a shorter typed word is one wrong word, not a split with a missing word', () => {
    expect(diff('I wanted to go', 'I want to go')).toEqual([
      { kind: 'ok', targetIndex: 0, target: 'I' },
      { kind: 'wrong', targetIndex: 1, target: 'wanted', answer: 'want' },
      { kind: 'ok', targetIndex: 2, target: 'to' },
      { kind: 'ok', targetIndex: 3, target: 'go' },
    ]);
  });
  it('short words are not split: "at" typed "a t" stays a wrong word and an extra one', () => {
    expect(align('look at me', 'look a t me').extra).toBe(1);
  });
});
