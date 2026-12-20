// /t/ dropped after /n/ inside a word (American): wanted → wannid, twenty → twenny. Owner, 2026-12-20: "I wanted to
// call you" heard as "wan-nid" was graded and explained as a vocabulary mistake ("want" → "need"), and the decoder
// marked nothing on "wanted".
import { describe, expect, it } from 'vitest';
import { decode } from './index';
import { ntDropWord } from './lexicon';

const annOn = (text: string, word: string) => {
  const r = decode(text);
  const i = r.tokens.findIndex((t) => t.word === word);
  return r.annotations.filter((a) => a.from === i && a.to === i);
};

describe('ntDropWord', () => {
  it('drops the /t/ after /n/ before a weak syllable', () => {
    expect(ntDropWord('wanted')).toBe('wannid');
    expect(ntDropWord('wanting')).toBe('wanning');
    expect(ntDropWord('twenty')).toBe('twenny');
    expect(ntDropWord('plenty')).toBe('plenny');
    expect(ntDropWord('center')).toBe('cennər');
    expect(ntDropWord('winter')).toBe('winnər');
    expect(ntDropWord('painted')).toBe('peinnid');
    expect(ntDropWord('counted')).toBe('caunnid');
    expect(ntDropWord('interview')).toBe('innərview');
    expect(ntDropWord('internet')).toBe('innərnet');
  });
  it('leaves words where nothing drops', () => {
    for (const w of ['want', 'went', 'into', 'until', 'intend', 'entire', 'mountain', 'water', 'aunty', "don't", 'ninety', 'sentence']) {
      expect(ntDropWord(w), w).toBeNull();
    }
  });
});

describe('decode: /t/ after /n/', () => {
  it('marks "wanted" in "I wanted to call you" as elision, and keeps "to" weak', () => {
    const r = decode('I wanted to call you.');
    const wanted = annOn('I wanted to call you.', 'wanted');
    expect(wanted).toHaveLength(1);
    expect(wanted[0]).toMatchObject({ type: 'elision', original: 'wanted', spoken: 'wannid' });
    expect(wanted[0].rule).toMatch(/\/t\/.*\/n\//);
    expect(r.spokenText).toBe('I wannid tə call you');
    expect(r.annotations.some((a) => a.type === 'weak-form' && a.original === 'to')).toBe(true);
  });
  it('only shows it: the speakable text keeps the written word, so shipped clip keys do not change', () => {
    expect(decode('I wanted to call you.').speakText).toBe('I wanted to call you.');
    expect(decode('There are twenty people at the center.').speakText).toBe('There are twenty people at the center.');
  });
  it('a flapped word stays a flap', () => {
    expect(annOn('Water is wanted.', 'water')[0]).toMatchObject({ type: 'flap-t' });
  });
  it('"want to" is still wanna', () => {
    const r = decode('I want to go.');
    expect(r.annotations.map((a) => a.type)).toEqual(['reduction']);
  });
});
