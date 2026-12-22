// The day's record of what the learner produced (./produced): counted once per answered message, a missing review is no
// verdict, a dropped error stops counting, two browsers add up and a merge twice changes nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, mockFetch, stubStorage } from '../ai/aiTestUtils';
import { emptyProduced, mergeProduced, parseProduced, producedDays, withDropped, withTurn } from './produced';
import type { ChatContext } from './prompt';
import type { ChatMistake } from './types';

const err = (cat: ChatMistake['cat'] = 'tense'): ChatMistake => ({ wrong: 'go', right: 'went', cat, kind: 'error', why: 'x' });
const soft: ChatMistake = { ...err('naturalness'), kind: 'style' };
const DAY = '2026-12-22';

describe('counting', () => {
  it('a turn without a review has no verdict; a suggestion is not an error', () => {
    let s = emptyProduced();
    s = withTurn(s, 'd-aaaa', DAY, { side: 'text', text: "I don't know 😊", mistakes: null });
    s = withTurn(s, 'd-aaaa', DAY, { side: 'text', text: 'Hello there', mistakes: [soft] });
    s = withTurn(s, 'd-aaaa', DAY, { side: 'face', text: 'I go home', mistakes: [err(), err('article'), err()] });
    expect(producedDays(s).get(DAY)).toEqual({
      text: { n: 2, judged: 1, bad: 0, off: 0, words: 5 },
      face: { n: 1, judged: 1, bad: 1, off: 0, words: 3 },
      cats: { tense: 2, article: 1 },
    });
  });
  it('a dropped error stops counting, and never goes below zero', () => {
    let s = withTurn(emptyProduced(), 'd-aaaa', DAY, { side: 'text', text: 'I go home', mistakes: [err()] });
    s = withDropped(s, 'd-bbbb', DAY, 'text', [err()]);
    s = withDropped(s, 'd-aaaa', DAY, 'text', [err()]);
    const d = producedDays(s).get(DAY);
    expect(d?.text).toMatchObject({ n: 1, judged: 1, bad: 0 });
    expect(d?.cats?.tense).toBe(0);
    expect(withDropped(s, 'd-aaaa', DAY, 'text', [soft])).toBe(s);
  });
  it('two browsers add up; merging again changes nothing', () => {
    const a = withTurn(emptyProduced(), 'd-aaaa', DAY, { side: 'text', text: 'one two', mistakes: [] });
    const b = withTurn(emptyProduced(), 'd-bbbb', DAY, { side: 'text', text: 'three', mistakes: [err()] });
    const m = mergeProduced(a, b);
    expect(producedDays(m).get(DAY)?.text).toEqual({ n: 2, judged: 2, bad: 1, off: 0, words: 3 });
    expect(mergeProduced(mergeProduced(m, a), b)).toEqual(m);
    expect(parseProduced(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });
});

describe('one turn, one count', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  const ctx: ChatContext = { who: 'tess', name: 'Tess', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 1, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'morning' };
  const send = async (body: string, medium: 'text' | 'face') => {
    vi.resetModules();
    const config = await import('../ai/config');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    mockFetch(() => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: body }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } }));
    const r = await (await import('./send')).sendChatMessage({ ...ctx, medium }, 'I go home yesterday');
    return { r, store: await import('./store') };
  };
  const whole = JSON.stringify({ reaction: 'none', reply: 'Oh nice.', mood: 'happy', forgive: 'no', review: { mistakes: [err()], fixed: 'I went home yesterday' }, memory: { notes: [], summary: '', story: '' }, photo: '' });

  it('with its review, then dropped', async () => {
    const { r, store } = await send(whole, 'face');
    const today = () => [...producedDays(store.loadProduced()).values()][0];
    expect(today()).toMatchObject({ face: { n: 1, judged: 1, bad: 1, words: 4 }, cats: { tense: 1 } });
    store.dismissWritingNote(r.note!.id);
    store.dismissWritingNote(r.note!.id);
    expect(today()).toMatchObject({ face: { n: 1, judged: 1, bad: 0 }, cats: { tense: 0 } });
  });
  it('cut off before the review: sent, not judged', async () => {
    const { store } = await send('{"reaction":"none","reply":"Oh nice.","mood":"ha', 'text');
    expect([...producedDays(store.loadProduced()).values()][0]).toEqual({ text: { n: 1, judged: 0, bad: 0, off: 0, words: 4 } });
  });
});
