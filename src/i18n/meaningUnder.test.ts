import { afterEach, describe, expect, it } from 'vitest';
import { resetDictionary, setActiveLang } from './lang';
import { meaningUnder } from './meaning';

afterEach(() => resetDictionary());

describe('meaningUnder: the duplicate meaning line of English mode (owner 2026-12-19)', () => {
  it('Vietnamese mode never hides, even an identical short line', () => {
    expect(meaningUnder('OK.', 'OK.')).toBe('OK.');
    expect(meaningUnder('Tell her. Or I do.', 'Nói với cô ấy. Hoặc anh nói.')).toBe('Nói với cô ấy. Hoặc anh nói.');
  });

  it('English mode hides the same sentence, with spacing, case, curly quotes and end punctuation forgiven', () => {
    setActiveLang('en');
    expect(meaningUnder('Tell her. Or I do.', 'Tell her. Or I do.')).toBeNull();
    expect(meaningUnder("It's not like that.", '\u2018It\u2019s  not like that\u2019')).toBeNull();
    expect(meaningUnder('And you’re doing it to her. Same thing.', 'And you\u2019re doing it to her. Same thing!')).toBeNull();
  });

  it('English mode keeps a meaning that really differs', () => {
    setActiveLang('en');
    expect(meaningUnder("Whatcha gonna do?", 'What are you going to do?')).toBe('What are you going to do?');
  });
});
