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
});
