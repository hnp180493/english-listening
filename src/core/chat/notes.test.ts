import { describe, expect, it } from 'vitest';
import { cardWorthy, emptyNotes, hasError, helpFor, liveNotes, mayEnrol, mergeWritingNotes, noteById, noteFrom, NOTES_MAX, parseNotes, plain, RECURRING_MIN, reviewMatters, withDismissed, withNote, writingInsight, writingTip, WRITE_ENROL_PER_DAY } from './notes';
import { changedWords } from './diff';
import type { ChatMistake, WritingNote } from './types';

const T0 = new Date(2026, 11, 6, 10, 0).getTime();
const DAY = 86_400_000;
const err = (cat: ChatMistake['cat'], wrong = 'go', right = 'went'): ChatMistake => ({ wrong, right, cat, kind: 'error', why: 'lý do' });
const note = (id: string, at: number, mistakes: ChatMistake[], text = 'I go to park yesterday', fixed = 'I went to the park yesterday.'): WritingNote => ({ id, at, who: 'park', text, fixed, mistakes });

describe('writing notes', () => {
  // owner 2026-12-21: "góp ý cũng được nhưng phân loại, chỉ góp ý thì chấm hồng"
  it('only a real error is an error: a review of suggestions alone is soft and never counts as a mistake', () => {
    const style: ChatMistake = { wrong: 'i know nothing about your parents', right: "I don't know anything about your parents", cat: 'naturalness', kind: 'style', why: 'đã đúng, cách này tự nhiên hơn' };
    expect(hasError({ mistakes: [style] })).toBe(false);
    expect(hasError({ mistakes: [] })).toBe(false);
    expect(hasError({ mistakes: [style, err('tense')] })).toBe(true);
    const soft = note('s1', T0, [style], 'i know nothing about your parents', "I don't know anything about your parents");
    expect(cardWorthy(soft)).toBe(false);
    expect(writingInsight(withNote(emptyNotes(), soft), T0).cats).toEqual([]);
  });


  it('a review matters when it lists a mistake or rewrites more than case and punctuation', () => {
    expect(reviewMatters('hi lily', { fixed: 'Hi Lily!', mistakes: [] })).toBe(false);
    expect(reviewMatters('I go home', { fixed: 'I went home.', mistakes: [] })).toBe(true);
    expect(reviewMatters('I go home', { fixed: 'I go home', mistakes: [err('tense')] })).toBe(true);
    expect(reviewMatters('x', undefined)).toBe(false);
    expect(plain(' I’m  FINE. ')).toBe("i'm fine");
  });

  it('a note is made from a message with something to learn, never from a clean one', () => {
    expect(noteFrom({ id: 'a-1', at: T0, text: 'hi', review: { fixed: 'Hi.', mistakes: [] } }, 'park')).toBeNull();
    const n = noteFrom({ id: 'a-2', at: T0, text: 'I go to park', review: { fixed: 'I went to the park.', mistakes: [err('tense')] } }, 'park');
    expect(n).toMatchObject({ id: 'a-2', who: 'park', fixed: 'I went to the park.' });
  });

  it('only a real error with a different fix is worth a card; style alone is not', () => {
    expect(cardWorthy(note('a-1', T0, [err('tense')]))).toBe(true);
    expect(cardWorthy(note('a-2', T0, [{ ...err('naturalness'), kind: 'style' }]))).toBe(false);
    expect(cardWorthy(note('a-3', T0, [err('tense')], 'Fine.', 'fine'))).toBe(false);
    expect(cardWorthy({ ...note('a-4', T0, [err('tense')]), gone: T0 })).toBe(false);
  });

  it('a dismissal sticks through a merge with a copy that never saw it', () => {
    const base = withNote(emptyNotes(), note('a-1', T0, [err('tense')]));
    const gone = withDismissed(base, 'a-1', T0 + 5);
    expect(noteById(gone, 'a-1')).toBeUndefined();
    expect(liveNotes(mergeWritingNotes(base, gone))).toHaveLength(0);
    expect(liveNotes(mergeWritingNotes(gone, base))).toHaveLength(0);
    expect(withDismissed(gone, 'a-1', T0 + 9)).toBe(gone);
  });

  it('parse drops broken notes and keeps the newest NOTES_MAX', () => {
    const many = Array.from({ length: NOTES_MAX + 5 }, (_, i) => note(`n${i}-x`, T0 + i, [err('tense')]));
    const p = parseNotes({ notes: [...many, { id: 'BAD', at: T0, who: 'park', text: 'x' }, { id: 'ok-1', at: T0, who: 'Bad Who', text: 'x' }] });
    expect(p.notes).toHaveLength(NOTES_MAX);
    expect(p.notes[0].id).toBe('n5-x');
  });

  it('insights count messages per kind of error in the last 30 days; recurring from RECURRING_MIN', () => {
    let n = emptyNotes();
    for (let i = 0; i < RECURRING_MIN; i++) n = withNote(n, note(`a${i}-x`, T0 - i * DAY, [err('article', 'go to park', 'go to the park'), err('article', 'a', 'the')]));
    n = withNote(n, note('b1-x', T0, [err('tense')]));
    n = withNote(n, note('c1-x', T0, [{ ...err('naturalness'), kind: 'style' }]));
    n = withNote(n, note('old-x', T0 - 40 * DAY, [err('tense')]));
    n = withDismissed(withNote(n, note('d1-x', T0, [err('tense')])), 'd1-x', T0);
    const ins = writingInsight(n, T0);
    expect(ins.notes).toBe(RECURRING_MIN + 2);
    expect(ins.cats.map((c) => [c.cat, c.notes])).toEqual([
      ['article', RECURRING_MIN],
      ['tense', 1],
    ]);
    expect(ins.recurring.map((c) => c.cat)).toEqual(['article']);
    expect(writingTip(ins)).toMatchObject({ cat: 'article', notes: RECURRING_MIN, help: { params: { id: 'weak-form' } } });
    expect(writingTip(writingInsight(emptyNotes(), T0))).toBeNull();
  });

  it('only honest lesson links', () => {
    expect(helpFor('preposition')?.params).toEqual({ id: 'weak-form' });
    expect(helpFor('tense')?.params).toEqual({ id: 'elision' });
    expect(helpFor('spelling')?.params).toEqual({ course: 'spelling' });
    expect(helpFor('word-order')).toBeNull();
    expect(helpFor('naturalness')).toBeNull();
  });

  it(`at most ${WRITE_ENROL_PER_DAY} write cards are born a local day`, () => {
    const n = note('a-1', T0, [err('tense')]);
    const today = Array.from({ length: WRITE_ENROL_PER_DAY - 1 }, (_, i) => T0 - i * 60_000);
    expect(mayEnrol(n, today, T0)).toBe(true);
    expect(mayEnrol(n, [...today, T0 - 1000], T0)).toBe(false);
    expect(mayEnrol(n, [T0 - DAY, T0 - DAY, T0 - DAY, T0 - DAY], T0)).toBe(true);
    expect(mayEnrol(note('a-2', T0, [{ ...err('naturalness'), kind: 'style' }]), [], T0)).toBe(false);
  });
});

describe('changed words', () => {
  const bold = (from: string, to: string) =>
    changedWords(from, to)
      .filter((p) => p.changed)
      .map((p) => p.text);
  it('marks the words a fix adds or changes, ignoring case and punctuation', () => {
    expect(bold('I go to park yesterday', 'I went to the park yesterday.')).toEqual(['went', 'the']);
    expect(bold('hi lily', 'Hi Lily!')).toEqual([]);
    expect(bold('I very like it', 'I really like it')).toEqual(['really']);
    expect(changedWords('a b', 'x y z').map((p) => p.text).join('')).toBe('x y z');
  });
  it('keeps the whole text', () => {
    const to = 'Do you want  to come with me?';
    expect(changedWords('you want come with me', to).map((p) => p.text).join('')).toBe(to);
  });
});

describe('a line said face to face', () => {
  it('is marked, and the mark survives storage and a copy without it', () => {
    const n = noteFrom({ id: 'said-1', at: T0, text: 'I go to park', review: { fixed: 'I went to the park.', mistakes: [err('tense')] } }, 'tess', true)!;
    expect(n.said).toBe(true);
    const { said: _said, ...bare } = n;
    const a = parseNotes({ notes: [n] });
    const b = parseNotes({ notes: [{ ...bare, gone: T0 + 5 }] });
    expect(a.notes[0].said).toBe(true);
    expect(mergeWritingNotes(a, b)).toEqual(mergeWritingNotes(b, a));
    expect(mergeWritingNotes(a, b).notes[0]).toEqual({ ...n, gone: T0 + 5 });
  });
});
