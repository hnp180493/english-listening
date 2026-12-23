// The marks of LessonExample.tied are written by hand: this reads every one of them against the decoder.
import { describe, expect, it } from 'vitest';
import { decode } from '../../core/decoder';
import { LESSONS } from '../../data/lessons';
import { JOIN_PHENOMENON, parseTied, plainOf, tiedLines } from './ties';

const examples = LESSONS.flatMap((l) => l.sections.flatMap((s, i) => s.blocks.flatMap((b) => (b.type === 'examples' ? b.items.map((ex) => ({ ex, where: `${l.id}/${i} ${ex.text}` })) : []))));

describe('reading the marks', () => {
  it('cuts a line into plain letters and joined ones', () => {
    expect(parseTied('Pic{k i}{!t u}p.')).toEqual([{ text: 'Pic' }, { text: 'k i', join: 'link' }, { text: 't u', join: 'flap' }, { text: 'p.' }]);
    expect(parseTied('go-{~w}on')).toEqual([{ text: 'go-' }, { text: 'w', join: 'glide' }, { text: 'on' }]);
  });
  it('refuses broken braces, and marks that do not spell the example', () => {
    expect(parseTied('Pic{k i')).toBeNull();
    expect(parseTied('a{}b')).toBeNull();
    expect(tiedLines({ text: 'Pick it up.', tied: { text: 'Pic{k i}t in.', spoken: 'pi-{k}it' } })).toBeNull();
    expect(tiedLines({ text: 'Pick it up.' })).toBeNull();
  });
});

describe('every authored mark', () => {
  const tied = examples.filter((e) => e.ex.tied);

  it('covers every example of the sections about joining two words', () => {
    const linking = LESSONS.find((l) => l.id === 'linking')!;
    const all = linking.sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === 'examples' ? b.items : [])));
    expect(all.filter((ex) => !ex.tied).map((ex) => ex.text)).toEqual([]);
    expect(tied.length).toBeGreaterThan(20);
  });

  it('is the written text and the decoder\'s spoken form, letter for letter', () => {
    for (const { ex, where } of tied) {
      const lines = tiedLines(ex);
      expect(lines, where).not.toBeNull();
      expect(plainOf(lines!.spoken), where).toBe(decode(ex.text).spokenText);
    }
  });

  it('joins the same places in both lines, each over one word boundary where the decoder hears that sound change', () => {
    for (const { ex, where } of tied) {
      const { text, spoken } = tiedLines(ex)!;
      const joins = text.filter((p) => p.join);
      expect(joins.map((p) => p.join), where).toEqual(spoken.filter((p) => p.join).map((p) => p.join));
      const { annotations } = decode(ex.text);
      let at = 0; // the word the piece starts in
      for (const p of text) {
        if (p.join) {
          expect(p.text, where).toMatch(/^\S+ \S+$/);
          const type = JOIN_PHENOMENON[p.join];
          const here = at;
          expect(annotations.some((a) => a.type === type && a.from <= here && a.to > here), `${where}: ${p.text} is not "${type}" there`).toBe(true);
        }
        at += (p.text.match(/ /g) ?? []).length;
      }
    }
  });
});

describe('the phrase shown big', () => {
  it('is at most one per section, and leaves at least two examples as rows', () => {
    for (const l of LESSONS) {
      l.sections.forEach((s, i) => {
        const items = s.blocks.flatMap((b) => (b.type === 'examples' ? b.items : []));
        const heroes = items.filter((ex) => ex.hero);
        expect(heroes.length, `${l.id}/${i}`).toBeLessThanOrEqual(1);
        if (heroes.length) expect(items.length, `${l.id}/${i}`).toBeGreaterThanOrEqual(3);
      });
    }
  });
});
