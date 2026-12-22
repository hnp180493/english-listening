import { describe, expect, it } from 'vitest';
import type { WritingNote } from '../../core/chat/types';
import { TALK_START, talkReview, talkStep, type TalkEvent, type TalkState } from './talk';

const run = (...events: TalkEvent[]): TalkState => events.reduce(talkStep, TALK_START);
const ask: TalkEvent = { type: 'ask', text: 'I want one coffee' };
const said: TalkEvent = { type: 'said', words: 'Flat white, love?', shown: false };
const done = (note: string | null = null): TalkEvent => ({ type: 'done', words: 'Flat white, love?', shown: false, face: 'happy', note });

describe('one turn on the panel', () => {
  it('asked: the last answer goes, one line at a time', () => {
    const s = run(ask);
    expect(s).toMatchObject({ phase: 'asked', mine: 'I want one coffee', theirs: '' });
    expect(talkStep(s, { type: 'ask', text: 'again' })).toBe(s);
  });

  it('the answer comes with its words hidden, and the box opens once the turn is over', () => {
    expect(run(ask, said)).toMatchObject({ phase: 'said', theirs: 'Flat white, love?', shown: false });
    expect(run(ask, said, done())).toMatchObject({ phase: 'ready', theirs: 'Flat white, love?', shown: false, face: 'happy' });
  });

  it('"Hiện chữ" before the review has come stays; the next answer is hidden again', () => {
    const s = run(ask, said, { type: 'show' }, done());
    expect(s.shown).toBe(true);
    expect([ask, said].reduce(talkStep, s).shown).toBe(false);
    expect(run({ type: 'show' }).shown).toBe(false);
  });

  it('a stream that never closed the reply early: the words come at the end; no voice: shown at once', () => {
    expect(run(ask, done())).toMatchObject({ phase: 'ready', theirs: 'Flat white, love?', shown: false });
    expect(run(ask, { type: 'said', words: 'Hi', shown: true }).shown).toBe(true);
  });

  it('a failure keeps the learner line to send again, and drops their half', () => {
    const s = run(ask, said, { type: 'failed', message: 'Hết lượt', code: 'quota' });
    expect(s).toMatchObject({ phase: 'ready', mine: 'I want one coffee', theirs: '', error: { message: 'Hết lượt', code: 'quota' } });
    expect(talkStep(s, ask).error).toBeNull();
    // (an answer after the failure changes nothing)
    expect(talkStep(s, said)).toBe(s);
    expect(talkStep(s, done('x'))).toBe(s);
  });
});

describe('Xem lại', () => {
  const note = (id: string, gone?: number): WritingNote => ({ id, at: 1, who: 'tess', text: id, fixed: `${id}!`, mistakes: [], ...(gone ? { gone } : {}) });

  it('only the lines of this talk that got a correction, in order, without the dismissed ones', () => {
    const s = [ask, said, done('a'), ask, said, done(), ask, said, done('b'), ask, done('c')].reduce(talkStep, TALK_START);
    expect(s.noted).toEqual(['a', 'b', 'c']);
    const store = { version: 1 as const, notes: [note('c'), note('b', 5), note('old'), note('a')] };
    expect(talkReview(s.noted, store).map((n) => n.id)).toEqual(['a', 'c']);
  });

  it('nothing said wrong: nothing to show', () => {
    expect(talkReview(run(ask, said, done()).noted, { version: 1, notes: [note('old')] })).toEqual([]);
  });
});
