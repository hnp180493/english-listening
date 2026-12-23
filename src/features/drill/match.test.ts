import { describe, expect, it } from 'vitest';
import { isEndingSwap } from '../../core/dictation/normalize';
import { CHUNKS } from '../../data/chunks';
import { citationText, compact, isGuessCorrect, splitHighlight } from './match';

describe('isGuessCorrect', () => {
  const wantTo = { written: 'want to', spoken: 'wanna' };

  it('accepts the written form, ignoring case and punctuation', () => {
    expect(isGuessCorrect('Want to!', wantTo)).toBe(true);
    expect(isGuessCorrect('  want   to ', wantTo)).toBe(true);
  });

  it('accepts the spoken form', () => {
    expect(isGuessCorrect('wanna', wantTo)).toBe(true);
    expect(isGuessCorrect('wan chu', { written: 'want you', spoken: 'wan-chu' })).toBe(true);
    expect(isGuessCorrect('wanchu', { written: 'want you', spoken: 'wan-chu' })).toBe(true);
  });

  it('accepts contraction equivalents', () => {
    expect(isGuessCorrect("I'm going to", { written: 'I am going to', spoken: 'I-m gonna' })).toBe(true);
    expect(isGuessCorrect('dont know', { written: "don't know", spoken: 'dunno' })).toBe(true);
    expect(isGuessCorrect('do not know', { written: "don't know", spoken: 'dunno' })).toBe(true);
    expect(isGuessCorrect('what’s up', { written: 'what is up', spoken: 'wha-sup' })).toBe(true);
    expect(isGuessCorrect('gonna', { written: 'going to', spoken: 'gə-nə' })).toBe(true);
  });

  it('tolerates one typo in longer phrases only', () => {
    expect(isGuessCorrect('turn it of', { written: 'turn it off', spoken: 'tur-ni-toff' })).toBe(true);
    expect(isGuessCorrect('want a', wantTo)).toBe(false);
  });

  it('rejects empty and wrong answers', () => {
    expect(isGuessCorrect('', wantTo)).toBe(false);
    expect(isGuessCorrect('   ', wantTo)).toBe(false);
    expect(isGuessCorrect('wonder', wantTo)).toBe(false);
  });
});

describe('splitHighlight', () => {
  it('finds the chunk case-insensitively', () => {
    expect(splitHighlight('I Want To go home.', ['want to'])).toEqual({
      before: 'I ',
      match: 'Want To',
      after: ' go home.',
    });
  });

  it('prefers whole-word matches and falls back to later candidates', () => {
    const p = splitHighlight('Get it? I got it.', ['got it']);
    expect(p?.match).toBe('got it');
    expect(splitHighlight('I wanna go.', ['want to', 'wanna'])?.match).toBe('wanna');
    expect(splitHighlight('Nothing here', ['want to'])).toBeNull();
  });
});

describe('citationText', () => {
  it('separates words with commas', () => {
    expect(citationText('want to')).toBe('want, to');
  });
});

describe('isGuessCorrect: typo tolerance never changes the meaning', () => {
  it('rejects a different real word that is one letter away', () => {
    expect(isGuessCorrect('would you', { written: 'could you', spoken: 'kud-jə' })).toBe(false);
    expect(isGuessCorrect('could have', { written: 'would have', spoken: 'wu-də' })).toBe(false);
    expect(isGuessCorrect('I could have', { written: 'I would have', spoken: 'ai-wu-də' })).toBe(false);
  });

  it('rejects adding or dropping a whole word', () => {
    expect(isGuessCorrect('I would have', { written: 'would have', spoken: 'wu-də' })).toBe(false);
    expect(isGuessCorrect('would have', { written: 'I would have', spoken: 'ai-wu-də' })).toBe(false);
  });

  it('rejects a negation flip', () => {
    expect(isGuessCorrect('can you', { written: "can't you", spoken: 'kan-chu' })).toBe(false);
    expect(isGuessCorrect('I can go', { written: "I can't go", spoken: 'ai-kan-go' })).toBe(false);
  });

  it('still accepts a small typo inside a longer word', () => {
    expect(isGuessCorrect('a lot of peple', { written: 'a lot of people', spoken: 'ə-lo-də people' })).toBe(true);
    expect(isGuessCorrect('turnitof', { written: 'turn it off', spoken: 'tur-ni-toff' })).toBe(true);
  });
});

describe('splitHighlight: robustness', () => {
  it('matches across different spacing and keeps the original text', () => {
    expect(splitHighlight('I  WANT   to go.', ['want to'])?.match).toBe('WANT   to');
  });

  it('matches curly apostrophes in the example', () => {
    expect(splitHighlight('I don’t know.', ["don't know"])?.match).toBe('don’t know');
  });

  it('never highlights a match that starts in the middle of a word', () => {
    expect(splitHighlight('They behave to impress.', ['have to'])).toBeNull();
    expect(splitHighlight('Is that it?', ['at'])).toBeNull();
  });

  it('handles empty input', () => {
    expect(splitHighlight('', ['want to'])).toBeNull();
    expect(splitHighlight('I want to go.', ['', '  '])).toBeNull();
  });
});

describe('isGuessCorrect: an ending dropped, added or changed is a word heard wrong, as in dictation', () => {
  const chunk = (written: string) => CHUNKS.find((c) => c.written === written)!;
  it.each([
    ['supposed to', 'suppose to'],
    ['need to', 'needs to'],
    ['last night', 'last nights'],
    ['give me', 'gives me'],
    ['kind of', 'kinds of'],
  ])('%s is not %s', (written, guess) => {
    expect(isGuessCorrect(guess, chunk(written))).toBe(false);
  });
  it.each([
    ["what's going on", 'whats go in on'],
    ["what's going on", "what's go in on"],
    ['I had to', 'ai hat to'],
    ['as far as I know', 'as far a zai know'],
    ['this year', 'thi cheer'],
    ["wasn't it", 'wa za nid'],
    ["what's up", 'what sub'],
    ['put it on', 'pud di don'],
    ['what is it', 'whad di zit'],
    ["how's it going", 'hows zit goh in'],
  ])('%s typed as it sounds, one letter off (%s), stays right though a piece of it looks like an ending', (written, guess) => {
    expect(isGuessCorrect(guess, chunk(written))).toBe(true);
  });
  // Each of these is one letter from the respelling, so only the rule on endings refuses it.
  it.each([
    ['kind of like', 'kinda likes'],
    ['sort of thing', 'sorta things'],
    ['last night', 'las nights'],
    ['first time', 'firs times'],
    ['pretty good', 'priddy goods'],
    ["I don't think so", 'ai dohn thinks so'],
    ['of course', 'av courses'],
    ['by the way', 'bai tha ways'],
  ])('%s is not %s: the word that sounds as it is written has another ending', (written, guess) => {
    expect(isGuessCorrect(guess, chunk(written))).toBe(false);
  });
  it.each([
    ['last night', 'lass night'],
    ['first time', 'firss time'],
    ['just because', 'juss because'],
    ['what is it', 'whad is it'],
    ['pick it up', 'pick id up'],
    ['about to', 'aboud to'],
    ['wait a second', 'wait a secon'],
  ])('%s typed word by word as it sounds (%s) is right: no other word was heard', (written, guess) => {
    expect(isGuessCorrect(guess, chunk(written))).toBe(true);
  });
  it.each([
    ['want to', 'wand to'],
    ['at least', 'at leass'],
    ['need to', 'nee to'],
    ['last night', 'lasts night'],
  ])('%s is not %s', (written, guess) => {
    expect(isGuessCorrect(guess, chunk(written))).toBe(false);
  });
  it('for every word of every phrase, unless it is the respelling ("an then", "ged it") or a t for a d that makes no word', () => {
    const passed: string[] = [];
    const slip = (w: string, f: string) => f.length === w.length && /[td]$/.test(w) && /[td]$/.test(f) && !isEndingSwap(w, f);
    for (const c of CHUNKS) {
      const words = c.written.split(' ');
      words.forEach((w, i) => {
        const bare = w.replace(/[.,!?]+$/, '');
        const forms = [`${bare}s`, `${bare}d`, `${bare}ed`, ...(/[sd]$/.test(bare) ? [bare.slice(0, -1)] : []), ...(/[sdt]$/.test(bare) ? [...'sdt'].filter((e) => e !== bare.slice(-1)).map((e) => bare.slice(0, -1) + e) : [])];
        for (const f of forms) {
          if (slip(bare.toLowerCase(), f.toLowerCase())) continue;
          const guess = words.map((x, k) => (k === i ? f : x)).join(' ');
          if (compact(guess) !== compact(c.spoken) && isGuessCorrect(guess, c)) passed.push(`${c.written} / ${guess}`);
        }
      });
    }
    // the t of "st" or the last d, not said in the phrase
    expect(passed.sort()).toEqual(['first time / firss time', 'just because / juss because', 'last night / lass night', 'last year / lass year', 'wait a second / wait a secon']);
  });
  it('the phrase as written and as it sounds stay right', () => {
    for (const c of CHUNKS) for (const g of [c.written, c.spoken, c.written.replace(/ /g, '')]) expect(isGuessCorrect(g, c), `${c.written} / ${g}`).toBe(true);
  });
});
