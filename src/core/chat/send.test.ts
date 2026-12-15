// Sending a chat message: exactly ONE request per send (no retry on 429, no repair round on a bad answer), nothing
// stored unless the reply is usable, the review kept as a note and made an Ôn tập card within the daily cap. A fake
// key and a mocked fetch: no real provider is ever called.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, json, mockFetch, sequence, stubStorage } from '../ai/aiTestUtils';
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
/** A streamed Gemini answer (alt=sse): the message in a few pieces, then the mark and the review. */
function geminiStream(text: string): Response {
  const pieces: string[] = [];
  for (let i = 0; i < text.length; i += 7) pieces.push(text.slice(i, i + 7));
  const events = pieces.map((p, i) => ({
    candidates: [{ content: { role: 'model', parts: [{ text: p }] }, ...(i === pieces.length - 1 ? { finishReason: 'STOP' } : {}) }],
    ...(i === pieces.length - 1 ? { usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 } } : {}),
  }));
  return new Response(events.map((e) => `data: ${JSON.stringify(e)}\r\n\r\n`).join(''), { status: 200, headers: { 'content-type': 'text/event-stream' } });
}
const gemini = (body: unknown) => {
  if (typeof body === 'string') return geminiStream(body);
  const t = body as { reply: string; mood?: string; review?: unknown };
  return geminiStream(`${t.reply}\n@@REVIEW@@\n${JSON.stringify({ mood: t.mood, review: t.review })}`);
};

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
    const shown: string[] = [];
    const r = await send.sendChatMessage(ctx, '  I go to park with Pip yesterday ', { onReply: (s) => shown.push(s) });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain(':streamGenerateContent?alt=sse');
    // the reply grew piece by piece, never showing the mark or the review
    expect(shown.length).toBeGreaterThan(1);
    expect(shown[shown.length - 1]).toBe('Aww, did Pip love it?');
    expect(shown.every((s) => !s.includes('@@') && !s.includes('{'))).toBe(true);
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

  it('the memory comes back in the same answer: notes and summary kept, sent with the next message; still one request each', async () => {
    const { send, store } = await load();
    const memory = { notes: [{ kind: 'thread', text: 'IELTS exam Friday, ask how it went', weight: 3 }], summary: 'Nam has an exam on Friday and is nervous.' };
    const calls = mockFetch(() => geminiStream(`Good luck! You'll do great.\n@@REVIEW@@\n${JSON.stringify({ mood: 'happy', review: { mistakes: [], fixed: 'I have an exam on Friday.' }, memory })}`));
    await send.sendChatMessage(ctx, 'I have exam on Friday');
    expect(calls).toHaveLength(1);
    const mem = store.loadChatMemory().people.park;
    expect(mem.notes.map((n) => n.text)).toEqual(['IELTS exam Friday, ask how it went']);
    expect(mem.summary?.text).toBe('Nam has an exam on Friday and is nervous.');
    await send.sendChatMessage(ctx, 'hi');
    expect(calls).toHaveLength(2);
    const system = JSON.stringify(calls[1].body);
    expect(system).toContain('#1 [thread] IELTS exam Friday, ask how it went');
    expect(system).toContain('Nam has an exam on Friday and is nervous.');
  });

  it('a broken memory part changes nothing', async () => {
    const { send, store } = await load();
    mockFetch(() => geminiStream('Nice!\n@@REVIEW@@\n{"mood":"happy","review":{"mistakes":[],"fixed":"hi"},"memory":"oops"}'));
    await send.sendChatMessage(ctx, 'hi');
    expect(store.loadChatMemory().people.park).toBeUndefined();
  });

  it('a clean message: no note, no card', async () => {
    const { send, store } = await load();
    mockFetch(() => gemini(turn({ review: { fixed: 'Hi Lily!', mistakes: [] } })));
    const r = await send.sendChatMessage(ctx, 'hi lily');
    expect(r.note).toBeNull();
    expect(store.loadWritingNotes().notes).toHaveLength(0);
  });

  it('no message at all: unusable, NOT asked again, nothing stored', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => gemini('@@REVIEW@@\n{"mood":"happy"}'));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toThrow(send.CHAT_UNUSABLE);
    expect(calls).toHaveLength(1);
    expect(store.loadChatThreads().threads).toEqual({});
  });

  it('an answer without its review (a bare reply, or broken JSON): the review is asked alone, once, and kept', async () => {
    const { send, store } = await load();
    const review = { mood: 'pout', review: { fixed: 'I went to the park', mistakes: [{ wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: 'Quá khứ.' }] } };
    const calls = mockFetch(
      sequence(
        gemini('Haha, same! What are you up to?'),
        json(200, { candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(review) }] }, finishReason: 'STOP' }] }),
      ),
    );
    const r = await send.sendChatMessage(ctx, 'I go to park');
    expect(calls).toHaveLength(2);
    expect(calls[1].url).toContain('generateContent');
    expect(r.them.text).toBe('Haha, same! What are you up to?');
    expect(r.them.mood).toBe('pout');
    expect(r.me.review?.fixed).toBe('I went to the park');
    expect(store.loadChatThreads().threads.park.msgs).toHaveLength(2);
  });

  it('a review asked alone that fails too: the reply is kept, no review, two requests at most', async () => {
    const { send, store } = await load();
    const calls = mockFetch(sequence(gemini('Haha, same! What are you up to?\n@@REVIEW@@\n{"mood": "happy", "review": {"mistakes": [{"wro'), json(400, { error: { code: 400, message: 'bad', status: 'INVALID_ARGUMENT' } })));
    const r = await send.sendChatMessage(ctx, 'I go to park');
    expect(calls).toHaveLength(2);
    expect(r.them.text).toBe('Haha, same! What are you up to?');
    expect(r.me.review).toBeUndefined();
    expect(r.note).toBeNull();
    expect(store.loadChatThreads().threads.park.msgs).toHaveLength(2);
  });

  it('an error event mid-stream is an AiError, nothing stored', async () => {
    const { send, store } = await load();
    mockFetch(() => new Response('data: {"candidates":[{"content":{"parts":[{"text":"Hey"}]}}]}\n\ndata: {"error":{"code":503,"message":"overloaded","status":"UNAVAILABLE"}}\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } }));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toMatchObject({ name: 'AiError', retryable: false });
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
