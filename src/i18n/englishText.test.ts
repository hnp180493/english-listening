// The English being taught, typed or heard is never an interface label: with the real dictionaries loaded, a word of it
// that happens to be a key too ("Tim" = hearts, "Mai" = tomorrow) is printed as it is (docs/i18n.md §1, lang="en").
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import BigSentence from '../components/BigSentence';
import SoundNotes from '../components/SoundNotes';
import SpokenSentence from '../components/SpokenSentence';
import { decode } from '../core/decoder';
import { FixList, FixWords } from '../features/chat/FixView';
import { MarkedWord } from '../features/lessons/Blocks';
import content from './en/content';
import town from './en/town';
import ui from './en/ui';
import { addDictionary, resetDictionary, setActiveLang, tr } from './lang';

beforeAll(() => {
  for (const d of [ui, content, town]) addDictionary(d);
  setActiveLang('en');
});
afterAll(() => {
  setActiveLang('vi');
  resetDictionary();
});

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const words = (s: string) => s.replace(/<[^>]*>/g, '');

describe('English sentences in English mode', () => {
  it('the words of the test are interface keys', () => {
    expect([tr('Tim'), tr('tim'), tr('Mai'), tr('Nam')]).toEqual(['Hearts', 'a heart', 'Tmrw', 'Man']);
  });

  it('the big sentence keeps its words, the typed ones and the added ones', () => {
    expect(words(html(createElement(BigSentence, { result: decode('I told Tim about it.') })))).toContain('Tim');
    const marks = new Map([[1, { kind: 'wrong' as const, answer: 'Mai' }]]);
    const out = html(createElement(BigSentence, { result: decode('Is Tim coming?'), marks, extras: new Map([[2, ['Nam']]]) }));
    expect(out).toContain('Mai');
    expect(out).toContain('Nam');
    expect(out).not.toMatch(/Hearts|a heart|Tmrw|Man</);
    // the labels beside them are still translated
    expect(out).toContain(tr('thừa'));
  });

  it('what a sound change is explained with is the words as they are', () => {
    const rules = ['I told Tim about it.', 'Is Tim in?', 'Tim is a man.', 'Did Mai ask Tim?', 'Give Tim her Nam.'].flatMap((s) => decode(s).annotations.map((a) => a.rule));
    expect(rules.some((r) => r.includes("'Tim'"))).toBe(true);
    for (const r of rules) expect(r).not.toMatch(/Hearts|a heart|Tmrw|'Man'/);
  });

  it('a word printed in pieces (its stress, its silent letters) keeps every piece', () => {
    expect(tr('con')).toBe('fish');
    const parts = [{ text: 'e', kind: 'plain' as const }, { text: 'con', kind: 'mark' as const }, { text: 'con', kind: 'silent' as const }, { text: 'con', kind: 'plain' as const }];
    const out = html(createElement(MarkedWord, { word: 'con', parts }));
    expect(words(out)).toBe('coneconconcon');
  });

  it('the decoded blocks keep them, on screen and in what a screen reader says', () => {
    for (const tapToHear of [true, false]) {
      const out = html(createElement(SpokenSentence, { result: decode('Is Tim coming?'), tapToHear }));
      expect(out).toContain('Tim');
      expect(out).not.toMatch(/Hearts|a heart/);
    }
  });

  it('a row of the sound changes keeps them', () => {
    const note = { id: 'x', type: 'linking' as const, from: 0, to: 1, original: 'Tim', spoken: 'tim', rule: '' };
    const out = html(createElement(SoundNotes, { notes: [note as never], openId: 'x', onOpen: () => undefined }));
    expect(out).toContain('Tim');
    expect(out).not.toMatch(/Hearts|a heart/);
  });

  it('a corrected message keeps them, and its Vietnamese mark is translated', () => {
    expect(words(html(createElement(FixWords, { text: 'I see tim', fixed: 'I saw Tim' })))).toContain('Tim');
    const mistakes = [
      { kind: 'grammar', wrong: 'tim', right: 'Tim', why: '' },
      { kind: 'style', wrong: 'Mai', right: 'Nam', why: '' },
    ];
    const out = words(html(createElement(FixList, { mistakes: mistakes as never })));
    expect(out).toContain('tim → Tim');
    expect(out).toContain('Mai → Nam');
    expect(out).toContain(tr('Gợi ý'));
  });
});
