import { describe, expect, it } from 'vitest';
import { decode } from '../core/decoder';
import { SENTENCES } from '../data/sentences';
import { partsOf, spaceAfter, writtenWords } from './bigSentenceParts';

const show = (text: string) => partsOf(decode(text)).map((p) => p.words.join(' ') + (p.spoken ? ` → ${p.spoken}` : ''));

describe('partsOf', () => {
  it('prints each word once, with how it is really said under the group that changes', () => {
    expect(show('Did you get my message last night?')).toEqual(['Did you → didja', 'get', 'my', 'message', 'last → las', 'night?']);
    expect(show('Pick it up.')).toEqual(['Pick it up. → pi-ki-dup']);
  });

  it('keeps every word of every sentence, in order, exactly as written', () => {
    for (const s of SENTENCES) {
      const r = decode(s.text);
      expect(partsOf(r).flatMap((p) => p.words), s.id).toEqual(r.tokens.map((t) => t.raw));
    }
  });

  it('never shows a line that says the same as the word', () => {
    const same = SENTENCES.flatMap((s) => partsOf(decode(s.text))).filter((p) => p.spoken !== null && p.spoken.toLowerCase() === p.words.join(' ').replace(/[^\w' ]/g, '').toLowerCase());
    expect(same).toEqual([]);
  });

  it('falls back to one part per word without segments', () => {
    const r = { ...decode('Pick it up.'), segments: [] };
    expect(partsOf(r).map((p) => p.words.join(' '))).toEqual(['Pick', 'it', 'up.']);
  });
});

describe('spaceAfter', () => {
  const line = (text: string) => {
    const r = decode(text);
    return r.tokens.map((t, i) => t.raw + (i < r.tokens.length - 1 && spaceAfter(r, i) ? ' ' : '')).join('');
  };
  it('the words printed one after the other are the sentence as written', () => {
    for (const s of ['A well-known actor left at 7:30.', 'My T-shirt was $1,000 at 9 a.m. on Monday.', 'She said — I know.']) expect(line(s)).toBe(s.replace(' — ', ' '));
    for (const s of SENTENCES) expect(line(s.text), s.id).toBe(s.text.replace(/\s+/g, ' '));
  });
  it('tokens that carry no place in the text stand apart', () => {
    const r = decode('Pick it up.');
    const bare = { ...r, tokens: r.tokens.map((t) => ({ ...t, start: undefined, end: undefined })) } as unknown as typeof r;
    expect(spaceAfter(bare, 0)).toBe(true);
  });
});

describe('writtenWords', () => {
  const words = (text: string) => writtenWords(decode(text));
  it('a sign that stands alone and is read as a word is printed with a word beside it', () => {
    expect(words('It works for you & me.')).toEqual(['It', 'works', 'for', 'you', '& me.']);
    expect(words('Only 50 % of them')).toEqual(['Only', '50 %', 'of', 'them']);
    expect(words('& then you &')).toEqual(['& then', 'you &']);
    expect(partsOf(decode('It works for you & me.')).flatMap((p) => p.words).join(' ')).toBe('It works for you & me.');
  });
  it('two tokens that touch keep the letters that make them words', () => {
    expect(words('at 10p.m. sharp')).toEqual(['at', '10', 'p.m.', 'sharp']);
    expect(words('he went—’round it')).toEqual(['he', 'went—', '’round', 'it']);
  });
  it('any other sentence is its tokens as they are', () => {
    for (const s of [...SENTENCES.map((x) => x.text), 'She said — I know.', '"Hi" … it\'s $5, #1 / 50%, R&D.', "'hello' he said"]) expect(words(s), s).toEqual(decode(s).tokens.map((t) => t.raw));
  });
  it('tokens that carry no place in the text are taken as they are', () => {
    const r = decode('you & me');
    expect(writtenWords({ ...r, tokens: r.tokens.map((t) => ({ ...t, start: undefined, end: undefined })) } as unknown as typeof r)).toEqual(['you', 'me']);
  });
});
