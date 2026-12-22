import { describe, expect, it } from 'vitest';
import type { WritingNote } from '../../core/chat/types';
import { reviewLine, TALK_START, talkReview, talkStep, type TalkEvent, type TalkState } from './talk';

const run = (...events: TalkEvent[]): TalkState => events.reduce(talkStep, TALK_START);
const ask: TalkEvent = { type: 'ask', text: 'I want one coffee' };
const said: TalkEvent = { type: 'said', words: 'Flat white, love?', shown: false };
const done: TalkEvent = { type: 'done', words: 'Flat white, love?', shown: false, face: 'happy' };
const noted = (note: string | null, more: object = {}): TalkEvent => ({ type: 'reviewed', note, ...more });

describe('one turn on the panel', () => {
  it('asked: the last answer goes, one line at a time', () => {
    const s = run(ask);
    expect(s).toMatchObject({ phase: 'asked', mine: 'I want one coffee', theirs: '' });
    expect(talkStep(s, { type: 'ask', text: 'again' })).toBe(s);
  });

  it('the answer comes with its words hidden, and the box opens once the turn is over', () => {
    expect(run(ask, said)).toMatchObject({ phase: 'said', theirs: 'Flat white, love?', shown: false });
    expect(run(ask, said, done)).toMatchObject({ phase: 'ready', theirs: 'Flat white, love?', shown: false, face: 'happy' });
  });

  it('"Hiện chữ" before the rest has come stays; the next answer is hidden again', () => {
    const s = run(ask, said, { type: 'show' }, done);
    expect(s.shown).toBe(true);
    expect([ask, said].reduce(talkStep, s).shown).toBe(false);
    expect(run({ type: 'show' }).shown).toBe(false);
  });

  it('a stream that never closed the reply early: the words come at the end; no voice: shown at once', () => {
    expect(run(ask, done)).toMatchObject({ phase: 'ready', theirs: 'Flat white, love?', shown: false });
    expect(run(ask, { type: 'said', words: 'Hi', shown: true }).shown).toBe(true);
  });

  it('a failure keeps the learner line to send again, and drops their half', () => {
    const s = run(ask, said, { type: 'failed', message: 'Hết lượt', code: 'quota' });
    expect(s).toMatchObject({ phase: 'ready', mine: 'I want one coffee', theirs: '', error: { message: 'Hết lượt', code: 'quota' } });
    expect(talkStep(s, ask).error).toBeNull();
    // (an answer after the failure changes nothing)
    expect(talkStep(s, said)).toBe(s);
    expect(talkStep(s, done)).toBe(s);
  });
});

describe('Xem lại', () => {
  const note = (id: string, at = 1, gone?: number): WritingNote => ({ id, at, who: 'tess', text: id, fixed: `${id}!`, mistakes: [], ...(gone ? { gone } : {}) });

  it('only the lines of this talk that got a correction, in the order they were said however their reviews landed, without the dismissed ones', () => {
    const s = [ask, said, done, ask, noted('b'), said, done, noted('a'), ask, said, done, noted('c')].reduce(talkStep, TALK_START);
    expect(s.noted).toEqual(['b', 'a', 'c']);
    const store = { version: 1 as const, notes: [note('c', 3), note('b', 2, 5), note('old', 1), note('a', 1), note('d', 4)] };
    expect(talkReview(s.noted, store).map((n) => n.id)).toEqual(['a', 'c']);
  });

  it('nothing said wrong: nothing to show', () => {
    expect(talkReview(run(ask, said, done).noted, { version: 1, notes: [note('old')] })).toEqual([]);
  });
});

describe('the review of a line', () => {
  it('is awaited after each answer; what it did is ticked when it comes, though the next line is asked already', () => {
    const s = run(ask, said, done);
    expect(s).toMatchObject({ phase: 'ready', looking: 1, steps: [] });
    const next = talkStep(s, ask);
    expect(talkStep(next, noted(null, { steps: { done: ['order'], xu: null } }))).toMatchObject({ phase: 'asked', looking: 0, steps: ['order'], won: null, missed: false });
  });
  it('one that failed says so and ticks nothing, until the next line', () => {
    const s = run(ask, said, done, noted(null, { failed: true }));
    expect(s).toMatchObject({ looking: 0, missed: true, steps: [] });
    expect(talkStep(s, ask)).toMatchObject({ missed: false, unseen: 1 });
  });
  it('the line above "Xem lại" says what is in it', () => {
    const of = (...kinds: ('error' | 'style')[]) => reviewLine(kinds.map((kind, i) => ({ id: `n-${i}`, at: i, who: 'tess', text: 'a', fixed: 'b', mistakes: [{ wrong: 'a', right: 'b', cat: 'grammar', kind, why: '' }] })));
    expect(of('error', 'error')).toContain('có lỗi.');
    expect(of('style')).toMatch(/tự nhiên hơn/);
    expect(of('style')).not.toMatch(/lỗi/);
    expect(of('error', 'style')).toContain('có lỗi, hoặc');
  });
});
