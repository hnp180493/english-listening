// Sending a chat message: exactly ONE request per send (no retry on 429, no repair round on a bad answer), nothing
// stored unless the reply is usable, the review kept as a note and made an Ôn tập card within the daily cap. A fake
// key and a mocked fetch: no real provider is ever called.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, json, mockFetch, stubStorage } from '../ai/aiTestUtils';
import type { ChatContext } from './prompt';

const ctx: ChatContext = {
  who: 'park',
  name: 'Lily',
  persona: 'Lily, a designer with a dog called Pip.',
  player: { name: 'Nam', gender: 'male' },
  hearts: 4,
  relation: 'none',
  kids: [],
  known: [],
  remembers: [],
  recent: [],
  when: 'Saturday evening',
};

const turn = (over: Record<string, unknown> = {}) => ({
  reply: 'Aww, did Pip love it?',
  mood: 'happy',
  review: { fixed: 'I went to the park with Pip yesterday.', mistakes: [{ wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: 'Hôm qua: quá khứ.' }] },
  ...over,
});
const gemini = (body: unknown) => json(200, { candidates: [{ content: { parts: [{ text: typeof body === 'string' ? body : JSON.stringify(body) }] }, finishReason: 'STOP' }], usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 } });

async function load() {
  vi.resetModules();
  const config = await import('../ai/config');
  const send = await import('./send');
  const store = await import('./store');
  const review = await import('../review/api');
  config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
  return { send, store, review };
}

beforeEach(() => {
  stubStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sendChatMessage', () => {
  it('one request; both messages kept; the review becomes a note and a write card', async () => {
    const { send, store, review } = await load();
    const calls = mockFetch(() => gemini(turn()));
    const r = await send.sendChatMessage(ctx, '  I go to park with Pip yesterday ');
    expect(calls).toHaveLength(1);
    // the key travels only in the request's header, never in the prompt
    expect(JSON.stringify(calls[0].body)).not.toContain(GEMINI_KEY);
    expect(r.them.text).toBe('Aww, did Pip love it?');
    expect(r.me.text).toBe('I go to park with Pip yesterday');
    const msgs = store.loadChatThreads().threads.park.msgs;
    expect(msgs.map((m) => m.from)).toEqual(['me', 'them']);
    expect(msgs[0].review?.mistakes[0].right).toBe('went');
    expect(store.loadWritingNotes().notes.map((n) => n.id)).toEqual([r.me.id]);
    expect(r.enrolled).toBe(true);
    expect(Object.keys(review.readReviewStore().cards)).toContain(`write:${r.me.id}`);
  });

  it('a clean message: no note, no card', async () => {
    const { send, store } = await load();
    mockFetch(() => gemini(turn({ review: { fixed: 'Hi Lily!', mistakes: [] } })));
    const r = await send.sendChatMessage(ctx, 'hi lily');
    expect(r.note).toBeNull();
    expect(store.loadWritingNotes().notes).toHaveLength(0);
  });

  it('a bad answer is NOT repaired with a second request, and nothing is stored', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => gemini('{"mood":"happy"}'));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toThrow(send.CHAT_UNUSABLE);
    expect(calls).toHaveLength(1);
    expect(store.loadChatThreads().threads).toEqual({});
  });

  it('a 429 is not retried', async () => {
    const { send } = await load();
    const calls = mockFetch(() => json(429, { error: { code: 429, message: 'Resource exhausted', status: 'RESOURCE_EXHAUSTED' } }));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toMatchObject({ name: 'AiError' });
    expect(calls).toHaveLength(1);
  });

  it('without a key nothing is sent', async () => {
    vi.resetModules();
    const send = await import('./send');
    const calls = mockFetch(() => gemini(turn()));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toMatchObject({ code: 'no-provider' });
    expect(calls).toHaveLength(0);
  });

  it('cards per day are capped', async () => {
    const { send, review } = await load();
    mockFetch(() => gemini(turn()));
    let enrolled = 0;
    for (let i = 0; i < 7; i++) if ((await send.sendChatMessage(ctx, 'I go to park with Pip yesterday')).enrolled) enrolled++;
    expect(enrolled).toBe(4);
    expect(Object.keys(review.readReviewStore().cards).filter((k) => k.startsWith('write:'))).toHaveLength(4);
  });
});
