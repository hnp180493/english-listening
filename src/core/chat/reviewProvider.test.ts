// Who looks over the learner's English (AiConfig.reviewProvider): the provider chosen for it, else the one that answers.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, OPENROUTER_KEY, stubStorage } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
import type { ChatContext } from './prompt';

const ctx: ChatContext = { who: 'park', name: 'Lily', persona: 'Lily, a designer with a dog.', player: { name: 'Nam', gender: null }, hearts: 8, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'Monday, 10:00' };

beforeEach(() => stubStorage());
afterEach(() => vi.unstubAllGlobals());

async function load() {
  vi.resetModules();
  const config = await import('../ai/config');
  const gemini = config.createProviderConfig('gemini', { id: 'quick', apiKey: GEMINI_KEY });
  const better = config.createProviderConfig('openrouter', { id: 'better', apiKey: OPENROUTER_KEY });
  config.saveAiConfig({ v: 1, providers: [gemini, better], defaultTextProvider: 'quick', defaultTtsProvider: 'quick' });
  return { config, better, send: await import('./send') };
}
const reply = () => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: '{"reaction":"none","reply":"Aww!","mood":"happy"}' }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
const found = (c: { url: string }) => {
  const text = '{"fixed":"I went to the park.","mistakes":[]}';
  const body = c.url.includes('openrouter') ? { choices: [{ index: 0, delta: { content: text }, finish_reason: 'stop' }] } : { candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }] };
  return new Response(`data: ${JSON.stringify(body)}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
};
const host = (url: string) => new URL(url).host;

describe('the provider that reviews', () => {
  it('is the one that answers until another is chosen; then only the review goes there', async () => {
    const { config, send } = await load();
    const calls = mockChat(reply, found);
    await (await send.sendChatMessage(ctx, 'I go to park')).reviewed;
    expect(host(calls.reviews[0].url)).toBe(host(calls.turns[0].url));
    config.setReviewProvider('better');
    await (await send.sendChatMessage(ctx, 'I go to park')).reviewed;
    expect(host(calls.turns[1].url)).toBe(host(calls.turns[0].url));
    expect(host(calls.reviews[1].url)).toBe('openrouter.ai');
  });

  it('one that is turned off or removed is not waited on: the review goes where the answer came from', async () => {
    const { config, better, send } = await load();
    config.setReviewProvider('better');
    const calls = mockChat(reply, found);
    config.upsertProvider({ ...better, enabled: false });
    await (await send.sendChatMessage(ctx, 'I go to park')).reviewed;
    config.removeProvider('better');
    expect(config.loadAiConfig().reviewProvider).toBeUndefined();
    await (await send.sendChatMessage(ctx, 'I go to park')).reviewed;
    for (const r of calls.reviews) expect(host(r.url)).toBe(host(calls.turns[0].url));
    expect(calls.reviews).toHaveLength(2);
  });
  it('what a situation got done and an old mistake are judged by it too, in that one request; when it fails, nobody is asked instead', async () => {
    const { config, send } = await load();
    const { addWritingNote, loadWritingNotes } = await import('./store');
    config.setReviewProvider('better');
    const now = Date.now();
    addWritingNote({ id: 'n-1', at: now - 9 * 86_400_000, who: 'park', text: 'I go out.', fixed: 'I went out.', mistakes: [{ wrong: 'I go', right: 'I went', cat: 'tense', kind: 'error', why: 'x' }] });
    const both: ChatContext = { ...ctx, medium: 'face', place: 'at your cart', task: { brief: 'B', twist: 'T', steps: [{ id: 'order', en: 'they have ordered' }], done: [] }, old: { id: 'n-1', wrong: 'I go', right: 'I went', cat: 'tense' } };
    const judged = JSON.stringify({ fixed: 'I went out, one small tea please', mistakes: [], done: [{ id: 'order', words: 'one small tea' }], old: { result: 'right', words: 'I went' } });
    let broken = false;
    const calls = mockChat(reply, () => (broken ? new Response('{}', { status: 400 }) : new Response(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: judged }, finish_reason: 'stop' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } })));
    const x = await (await send.sendChatMessage(both, 'I went out, one small tea please')).reviewed;
    expect(x).toMatchObject({ done: ['order'], old: { id: 'n-1', verdict: 'right' } });
    expect(loadWritingNotes().notes.find((n) => n.id === 'n-1')?.back).toHaveLength(1);
    expect([calls.turns.length, calls.reviews.length]).toEqual([1, 1]);
    expect(host(calls.reviews[0].url)).toBe('openrouter.ai');
    broken = true;
    const y = await (await send.sendChatMessage(both, 'I went out, one small tea please')).reviewed;
    expect(y).toEqual({ note: null, enrolled: false, failed: true });
    expect([calls.turns.length, calls.reviews.length]).toEqual([2, 2]);
  });

  it('it cannot open a talk by itself: with no provider for the answers there is none', async () => {
    const { config } = await load();
    config.setReviewProvider('better');
    config.setDefaultProvider('text', config.NO_TEXT_PROVIDER);
    const { aiStatus } = await import('../ai');
    expect(aiStatus().configured).toBe(false);
  });
});
