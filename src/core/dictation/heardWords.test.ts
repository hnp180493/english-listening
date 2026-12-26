import { describe, expect, it } from 'vitest';
import { SENTENCES } from '../../data/sentences';
import type { Attempt } from '../stats';
import { align } from './align';
import { heardWords, MIN_LOST, TRACKED_WORDS, trackedWordsIn, weakWords, WORD_DAYS } from './heardWords';
import { splitWords } from './normalize';

const check = (target: string, answer: string, proof = true) => {
  const t = splitWords(target);
  const a = splitWords(answer);
  return heardWords(align(t, a), t, a, proof);
};

describe('the small words of a sentence', () => {
  it('follows words and the endings of contractions, once each', () => {
    expect(trackedWordsIn("I'll give him some of it, and some to her.")).toEqual(["'ll", 'him', 'some', 'of', 'it', 'and', 'to', 'her']);
    expect(trackedWordsIn("She can't and won't, he didn't.")).toEqual(['she', 'can', "n't", 'and', 'he', 'did']);
    expect(trackedWordsIn('Tom’s dog barked loudly.')).toEqual([]);
  });

  // Hôm nay offers five sentences with the word: every word followed has them
  it('every word followed is in at least five sentences of Chép chính tả', () => {
    const n = new Map<string, number>();
    for (const s of SENTENCES) for (const w of trackedWordsIn(s.text)) n.set(w, (n.get(w) ?? 0) + 1);
    expect(TRACKED_WORDS.filter((w) => (n.get(w) ?? 0) < 5).map((w) => `${w}:${n.get(w) ?? 0}`)).toEqual([]);
  });
});

describe('what an answer says about them', () => {
  it('a word left out or heard as another is missed', () => {
    expect(check('Did you give him the keys?', 'did you give the keys').lost).toEqual(['him']);
    expect(check('Did you give him the keys?', 'did you give them the keys').lost).toEqual(['him']);
    expect(check('Did you give him the keys?', 'Did you give him the keys?').lost).toEqual([]);
  });

  it('a contraction misses its ending, not its first word', () => {
    expect(check("I'll call you when he's here.", 'I call you when he here').lost).toEqual(["'ll", "'s"]);
    expect(check("I can't see it from here.", 'I can see it from here').lost).toEqual(["n't"]);
  });

  it('a long word missed is not a small one', () => {
    const r = check('The kitchen is on the left.', 'the chicken is on the left');
    expect(r.lost).toEqual([]);
    expect(r.words).toEqual(['the', 'is', 'on']);
  });

  it('written another way but said the same: the ear was right', () => {
    expect(check('I want to talk to your brother.', "i want too talk two you're brother").lost).toEqual([]);
    expect(check("They're waiting for us.", 'their waiting four us').lost).toEqual([]);
  });

  it('an apostrophe left out is spelling', () => {
    expect(check("We're out of milk.", 'were out of milk').lost).toEqual([]);
    expect(check("I'd like a coffee.", 'id like a coffee').lost).toEqual([]);
    expect(check("Who's at the door?", 'whose at the door').lost).toEqual([]);
  });

  it('another real word one letter away is another word heard, a slip of the finger is not', () => {
    expect(check('Is that your brother?', 'is that you brother').lost).toEqual(['your']);
    expect(check('I have to go home.', 'i gave to go home').lost).toEqual(['have']);
    expect(check('I just got here.', 'i jast got here').lost).toEqual([]);
  });

  it('proves nothing with a hint, "Chịu", or half the sentence empty', () => {
    const full = check('Did you give him the keys?', 'did you give the keys', false);
    expect(full.words).toContain('him');
    expect(full.lost).toBeUndefined();
    expect(check('Did you give him the keys?', 'did').lost).toBeUndefined();
    expect(check('Did you give him the keys?', '').lost).toBeUndefined();
  });
});

const NOW = new Date(2026, 11, 26, 15).getTime();
const DAY = 86_400_000;
const at = (itemId: string, lost: string[], over: Partial<Attempt> = {}): Attempt => ({
  at: NOW - DAY,
  module: 'dictation',
  itemId,
  correct: lost.length === 0,
  seen: [],
  missed: [],
  words: ['him', 'to'],
  lost,
  ...over,
});

describe('the words missed lately', () => {
  it(`names one only after ${MIN_LOST} different sentences`, () => {
    const two = [at('a', ['him']), at('b', ['him'])];
    expect(weakWords([...two, at('b', ['him'], { at: NOW - 2 * DAY })], NOW)).toEqual([]);
    expect(weakWords([...two, at('c', ['him'])], NOW)).toEqual([{ word: 'him', sentences: 3, lost: 3 }]);
  });

  it('a word missed now and then among many sentences is no weak word', () => {
    const many = Array.from({ length: 12 }, (_, i) => at(`s${i}`, i < 3 ? ['to'] : []));
    expect(weakWords(many, NOW)).toEqual([]);
  });

  it('a sentence counts as it went the last time, whatever the order', () => {
    const list = [at('a', ['him']), at('b', ['him']), at('c', ['him'])];
    const later = at('a', [], { at: NOW - 3600_000 });
    expect(weakWords([...list, later], NOW)).toEqual([]);
    expect(weakWords([later, ...list], NOW)).toEqual([]);
  });

  it('leaves out old ones, "Chịu", the game, answers that prove nothing and the word the round was for', () => {
    const base = [at('a', ['him']), at('b', ['him'])];
    for (const over of [{ at: NOW - WORD_DAYS * DAY }, { light: true }, { module: 'town' as const }, { lost: undefined }, { told: 'him' }]) {
      expect(weakWords([...base, at('c', ['him'], over)], NOW)).toEqual([]);
    }
    // … while the other words of such a round still count
    expect(weakWords([at('a', ['to'], { told: 'him' }), at('b', ['to']), at('c', ['to'])], NOW).map((w) => w.word)).toEqual(['to']);
  });

  it('a round opened for a word leaves what was known about it, missed again or not', () => {
    const missed = [at('a', ['him']), at('b', ['him']), at('c', ['him'])];
    const round = ['a', 'b', 'c'].map((id) => at(id, ['him'], { at: NOW, told: 'him' }));
    expect(weakWords([...missed, ...round], NOW)).toEqual(weakWords(missed, NOW));
    expect(weakWords(missed, NOW)).toHaveLength(1);
  });

  it('the surer one first', () => {
    const list = [
      ...Array.from({ length: 10 }, (_, i) => at(`x${i}`, i < 8 ? ['of'] : [], { words: ['of'] })),
      ...Array.from({ length: 3 }, (_, i) => at(`y${i}`, ['him'], { words: ['him'] })),
    ];
    expect(weakWords(list, NOW).map((w) => w.word)).toEqual(['of', 'him']);
  });

  it('survives junk', () => {
    expect(weakWords(null, NOW)).toEqual([]);
    expect(weakWords([null, 3, { at: NOW, module: 'dictation', itemId: 'q', words: 'him', lost: 5 }], NOW)).toEqual([]);
  });
});
