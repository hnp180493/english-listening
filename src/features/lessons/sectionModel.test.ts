import { describe, expect, it } from 'vitest';
import { decode } from '../../core/decoder';
import { CAREFUL_RATE } from '../../core/playback';
import { LESSONS } from '../../data/lessons';
import type { LessonSection } from '../../data/lessonTypes';
import { columnsOf, exampleTarget, extraNote, reasonsOf, targetsOf, wordTarget } from './sectionModel';

const section = (lesson: string, i: number): LessonSection => LESSONS.find((l) => l.id === lesson)!.sections[i];

describe('what the dock plays for a chosen line', () => {
  it('an example of the connected course: its authored connected form, the written text slowly, YouGlish', () => {
    const t = exampleTarget('x', { text: 'Pick it up.', say: 'Pickid up.' }, true);
    expect(t.fast).toEqual({ text: 'Pickid up.', mode: 'connected', rate: undefined });
    expect(t.careful).toEqual({ text: 'Pick it up.', mode: 'careful', rate: CAREFUL_RATE });
    expect(t).toMatchObject({ label: 'Pick it up', real: 'Pick it up.' });
    expect(t.slow).toBeUndefined();
  });
  it('another course says it as written, and sends nobody to YouGlish', () => {
    const t = exampleTarget('x', { text: 'I thought you knew.' }, false);
    expect(t.fast).toEqual({ text: 'I thought you knew.' });
    expect(t.real).toBeUndefined();
    expect(t.reasons).toEqual([]);
  });
  it('a word: itself or its sentence, and the same slower', () => {
    expect(wordTarget('x', { word: 'hope', sound: 'hohp' })).toMatchObject({ fast: { text: 'hope' }, slow: { text: 'hope', rate: 0.6 } });
    expect(wordTarget('x', { word: 'read', sound: 'red', say: 'I read it yesterday.' }).fast.text).toBe('I read it yesterday.');
    // a slow playback, capped by the learner's own speed (core/playback slowRate)
    expect(wordTarget('x', { word: 'hope', sound: 'hohp' }).slow).toMatchObject({ slow: true });
  });
  it('a compare block: the natural side, with the clear side as "Rõ từng từ"', () => {
    const { list } = targetsOf(section('weak-form', 2), true);
    expect(list[0]).toMatchObject({ label: 'I can swim', fast: { text: 'I kin swim.', mode: 'connected' }, careful: { text: 'I can swim.', mode: 'careful' } });
  });
  it('every part of every lesson: ids are unique, and the big phrase is one of the lines', () => {
    for (const l of LESSONS)
      for (const s of l.sections) {
        const { list, hero } = targetsOf(s, l.course === 'connected');
        expect(new Set(list.map((t) => t.id)).size).toBe(list.length);
        if (hero) expect(list.some((t) => t.id === hero)).toBe(true);
      }
  });
});

describe('why a line sounds that way', () => {
  it('one reason per changed group, with every sound change in it', () => {
    const r = reasonsOf(decode('Turn it off.'), true);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ original: 'Turn it off.', spoken: 'tur-ni-doff' });
    expect(r[0].anns.map((a) => a.type)).toEqual(['linking', 'flap-t']);
    expect(r[0].say?.text).toBeTruthy();
  });
  it('a group stays silent when the example is said another way', () => {
    expect(reasonsOf(decode('Turn it off.'), false)[0].say).toBeNull();
  });
});

describe('the note under an example', () => {
  it('is left out when it repeats the spoken line', () => {
    expect(extraNote('meet you → mee-chu', 'nice tə mee-chu')).toBeNull();
    expect(extraNote('gonna · tel-lim · əbau-dit', "I'm gonna tel-lim do-wə-bau-dit")).toBeNull();
    expect(extraNote('whe-rər you', 'whe-rər you')).toBeNull();
    expect(extraNote(undefined, 'x')).toBeNull();
  });
  it('stays when it says something more', () => {
    expect(extraNote("you're → yər (giống your)", 'yər right')).toBe("you're → yər (giống your)");
    expect(extraNote('6 từ, nhưng nghe như 3 khối âm.', 'whaddaya wanna do')).not.toBeNull();
  });
});

describe('two columns on a desktop', () => {
  it('text on the left, examples and tables on the right, in reading order', () => {
    expect(columnsOf(section('linking', 0), true)).toEqual({ left: [0, 1], right: [2] });
    expect(columnsOf(section('linking', 2), true)).toEqual({ left: [0, 3], right: [1, 2] });
  });
  it('a part that is only a table or only clips keeps the whole width', () => {
    expect(columnsOf(section('sp-ee-ai-oo', 1), false)).toBeNull();
    expect(columnsOf(section('linking', 3), false)).toBeNull();
  });
  it('a part that is only text is cut in two, nothing lost and nothing moved', () => {
    for (const l of LESSONS)
      for (const s of l.sections) {
        const c = columnsOf(s, false);
        if (!c) continue;
        expect([...c.left, ...c.right].sort((a, b) => a - b)).toEqual(s.blocks.map((_, i) => i));
        expect(c.right.length).toBeGreaterThan(0);
        if (!s.blocks.some((b) => ['examples', 'words', 'compare', 'real'].includes(b.type))) {
          expect(c.left.length).toBeGreaterThan(0);
          expect(Math.max(...c.left)).toBeLessThan(Math.min(...c.right));
        }
      }
  });
});
