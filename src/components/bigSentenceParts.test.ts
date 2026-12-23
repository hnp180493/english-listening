import { describe, expect, it } from 'vitest';
import { decode } from '../core/decoder';
import { SENTENCES } from '../data/sentences';
import { partsOf } from './bigSentenceParts';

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
