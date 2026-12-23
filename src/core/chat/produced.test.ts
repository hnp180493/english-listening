// The day's record of what the learner produced (./produced): counted once per answered message, a missing review is no
// verdict, a dropped error stops counting, two browsers add up and a merge twice changes nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, stubStorage } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
import { emptyProduced, mergeProduced, parseProduced, producedDays, withDropped, withTurn, withVerdict, type ProducedStore, type Side } from './produced';
import { speaksEnglish, wordsIn } from './englishWords';
import type { ChatContext } from './prompt';
import type { ChatMistake } from './types';

const err = (cat: ChatMistake['cat'] = 'tense'): ChatMistake => ({ wrong: 'go', right: 'went', cat, kind: 'error', why: 'x' });
const soft: ChatMistake = { ...err('naturalness'), kind: 'style' };
const DAY = '2026-12-22';

/** A turn and, unless null, its verdict. */
const turn = (s: ProducedStore, dev: string, side: Side, text: string, mistakes: ChatMistake[] | null): ProducedStore => {
  const n = withTurn(s, dev, DAY, side, text);
  return mistakes ? withVerdict(n, dev, DAY, side, mistakes) : n;
};
const day = (s: ProducedStore) => producedDays(s).get(DAY);

describe('counting', () => {
  it('a turn without a review has no verdict; a suggestion is not an error; two errors of a kind are one turn with it', () => {
    let s = turn(emptyProduced(), 'd-aaaa', 'text', "I don't know 😊", null);
    s = turn(s, 'd-aaaa', 'text', 'Hello there', [soft]);
    s = turn(s, 'd-aaaa', 'face', 'I go home', [err(), err('article'), err()]);
    expect(day(s)).toEqual({ text: { n: 2, judged: 1, bad: 0, words: 5 }, face: { n: 1, judged: 1, bad: 1, words: 3, cats: { tense: 1, article: 1 } } });
  });
  it('a dismissed note stops counting once, on two machines too', () => {
    let s = turn(emptyProduced(), 'd-aaaa', 'text', 'I go home', [err()]);
    s = turn(s, 'd-aaaa', 'text', 'I go there', [err()]);
    const a = withDropped(s, 'd-aaaa', DAY, 'text', 'n-1', [err()]);
    const b = withDropped(s, 'd-bbbb', DAY, 'text', 'n-1', [err()]);
    const m = mergeProduced(a, b);
    expect(m).toEqual(mergeProduced(b, a));
    expect(day(a)?.text).toMatchObject({ bad: 1, cats: { tense: 1 } });
    expect(withDropped(a, 'd-bbbb', DAY, 'text', 'n-1', [err()])).toBe(a);
    expect(withDropped(s, 'd-aaaa', DAY, 'text', 'n-1', [soft])).toBe(s);
    expect(day(m)?.text).toMatchObject({ n: 2, judged: 2, bad: 1, cats: { tense: 1 } });
  });
  it('two browsers add up; merging again changes nothing', () => {
    const a = turn(emptyProduced(), 'd-aaaa', 'text', 'one two', []);
    const b = turn(emptyProduced(), 'd-bbbb', 'text', 'three', [err()]);
    const m = mergeProduced(a, b);
    expect(day(m)?.text).toEqual({ n: 2, judged: 2, bad: 1, words: 3, cats: { tense: 1 } });
    expect(mergeProduced(mergeProduced(m, a), b)).toEqual(m);
    expect(parseProduced(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });
  it('a day with nothing but a dismissed note is no day of the record', () => {
    expect(day(withDropped(emptyProduced(), 'd-aaaa', DAY, 'text', 'n-1', [err()]))).toBeUndefined();
  });
  it('Vietnamese and an emoji are no English; a Vietnamese word in an English line is', () => {
    for (const t of ['👍', 'Hôm nay tôi mệt quá', 'toi khong biet', '123', 'em yêu anh', 'em yeu anh', 'anh dang lam gi do', 'toi co the di an', 'an com chua', 'hom nay troi dep qua', 'ban ten la gi', 'cho toi mot ly tra', 'bao nhieu tien vay', 'anh oi em met', 'to do an ngon lam', 'ok em']) expect(speaksEnglish(t), t).toBe(false);
    for (const t of ['I love phở', 'I went home', 'Do you want to go there?', 'He go to school', 'I am ok', 'Can I have a phở?', 'My name is Linh', 'A small latte to go', 'How much is it?', 'Me too', 'Yesterday I buyed two shirt', 'Do you like bánh mì?', 'So do I', 'I dont no']) expect(speaksEnglish(t), t).toBe(true);
    expect(wordsIn('I love phở')).toBe(2);
  });
});

describe('one turn, one count', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  const ctx: ChatContext = { who: 'tess', name: 'Tess', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 1, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'morning' };
  const sse = (o: unknown) => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const answer = { reaction: 'none', reply: 'Oh nice.', mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '' };
  const send = async (review: unknown, text = 'I go home yesterday', medium: 'text' | 'face' = 'text') => {
    vi.resetModules();
    const config = await import('../ai/config');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    const calls = mockChat(() => sse(answer), review === undefined ? undefined : () => sse(review));
    const store = await import('./store');
    const today = () => [...producedDays(store.loadProduced()).values()][0];
    const r = await (await import('./send')).sendChatMessage({ ...ctx, medium }, text);
    const sent = today();
    return { x: await r.reviewed, sent, store, today, calls };
  };

  it('counted when it goes, judged when its review comes, and taken off when the note is dismissed', async () => {
    const { x, sent, store, today } = await send({ fixed: 'I went home yesterday', mistakes: [err()] }, undefined, 'face');
    expect(sent).toEqual({ face: { n: 1, judged: 0, bad: 0, words: 4 } });
    expect(today()).toMatchObject({ face: { n: 1, judged: 1, bad: 1, cats: { tense: 1 } } });
    store.dismissWritingNote(x.note!.id);
    store.dismissWritingNote(x.note!.id);
    expect(today()).toMatchObject({ face: { n: 1, judged: 1, bad: 0, cats: { tense: 0 } } });
  });
  it('clean is only what was looked at and found clean', async () => {
    expect((await send({ fixed: 'I go home yesterday', mistakes: [] })).today().text).toMatchObject({ n: 1, judged: 1, bad: 0 });
  });
  it('a contraction called an error is no error: looked at, and clean', async () => {
    const { x, today } = await send({ fixed: "I'm home now", mistakes: [{ ...err('grammar'), wrong: 'I am', right: "I'm" }] }, 'I am home now');
    expect(x.failed).toBeUndefined();
    expect(today().text).toMatchObject({ n: 1, judged: 1, bad: 0 });
  });
  it.each([
    ['a review that failed', undefined, 'I go home yesterday', true],
    ['a list of broken entries', { fixed: '', mistakes: [{ oops: 1 }, 'go'] }, 'I go home yesterday', true],
    ['a list that misquotes the message', { fixed: '', mistakes: [{ ...err(), wrong: 'I sleeps' }] }, 'I go home yesterday', true],
    ['no list at all', { fixed: 'I go home yesterday' }, 'I go home yesterday', true],
    ['a rewrite with other words and nothing listed', { fixed: 'I went home yesterday', mistakes: [] }, 'I go home yesterday', true],
    // (a rejected or unchanged fix takes every mistake with it: the AI did see one)
    ['an error whose fix was refused', { fixed: 'I went', mistakes: [err()] }, 'I go to the market yesterday with my mother', true],
    ['an error beside a fix that changes nothing', { fixed: 'I go home yesterday', mistakes: [err()] }, 'I go home yesterday', true],
    ['an error lost, only a suggestion left', { fixed: 'I go home last night', mistakes: [err(), { ...soft, wrong: 'yesterday', right: 'last night' }] }, 'I go home yesterday', true],
    // (the contraction is no error left of that answer: the one it did see is gone)
    ['an error misquoted beside a contraction called an error', { fixed: "I'm sure she went home yesterday", mistakes: [{ ...err('grammar'), wrong: 'I am', right: "I'm" }, { ...err(), wrong: 'she goes', right: 'she went' }] }, 'I am sure she go home yesterday', true],
    ['Vietnamese', { fixed: '', mistakes: [] }, 'Hôm nay tôi mệt quá', undefined],
  ])('%s: sent, no verdict', async (_name, review, text, failed) => {
    const { x, today } = await send(review, text);
    expect(today().text).toMatchObject({ n: 1, judged: 0, bad: 0 });
    expect(x.failed).toBe(failed);
  });
  it('one word: no review is asked, so no verdict', async () => {
    const { today, calls } = await send({ fixed: '', mistakes: [] }, 'Hello');
    expect(calls.reviews).toHaveLength(0);
    expect(today().text).toEqual({ n: 1, judged: 0, bad: 0, words: 1 });
  });
  it('a note from before the count takes nothing off', async () => {
    const { store, today } = await send({ fixed: 'I went home yesterday', mistakes: [err()] });
    store.addWritingNote({ id: 'n-old', at: Date.now(), who: 'park', text: 'I go', fixed: 'I went', mistakes: [err()] });
    store.dismissWritingNote('n-old');
    expect(today().text?.bad).toBe(1);
  });
});
