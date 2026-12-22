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
    expect(r.them?.text).toBe('Aww, did Pip love it?');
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

  it('a broken review: the reply is kept, the review dropped quietly, one request', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => gemini('Haha, same! What are you up to?\n@@REVIEW@@\n{"mood": "happy", "review": {"mistakes": [{"wro'));
    const r = await send.sendChatMessage(ctx, 'I go to park');
    expect(calls).toHaveLength(1);
    expect(r.them?.text).toBe('Haha, same! What are you up to?');
    expect(r.me.review).toBeUndefined();
    expect(r.note).toBeNull();
    expect(store.loadChatThreads().threads.park.msgs).toHaveLength(2);
  });

  it('a JSON answer cut off after its reply: the reply is kept, one request', async () => {
    const { send } = await load();
    const calls = mockFetch(() => gemini('{"reply": "Haha, \\"same\\"! Pip says hi.", "mood": "happy", "review": {"mista'));
    const r = await send.sendChatMessage(ctx, 'I go to park');
    expect(calls).toHaveLength(1);
    expect(r.them?.text).toBe('Haha, "same"! Pip says hi.');
    expect(r.me.review).toBeUndefined();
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

  // ── reactions and endings (docs/chat.md §14)
  const full = (over: Record<string, unknown>) =>
    geminiStream(JSON.stringify({ reaction: 'none', reply: '', mood: 'happy', forgive: 'no', review: { mistakes: [], fixed: '' }, memory: { notes: [], summary: '', story: '' }, photo: '', ...over }));
  const told = (call: { body: unknown }) => (call.body as { systemInstruction: { parts: { text: string }[] } }).systemInstruction.parts[0].text;

  // (a clock that moves on: two sends in one millisecond would be sorted by their random ids)
  let tick = Date.now();
  const now = () => (tick += 1000);

  it('a reaction and a text: the reaction is on the learner\'s message, told before the text is whole, never in it', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => full({ reaction: 'laugh', reply: 'Stop it, Pip heard you.' }));
    const seen: string[] = [];
    const r = await send.sendChatMessage(ctx, 'Pip is my boss now', { onReply: (s) => seen.push(s), onReaction: (x) => seen.push('=' + x), onNoText: () => seen.push('!') });
    expect(calls).toHaveLength(1);
    expect(seen[0]).toBe('=laugh');
    expect(seen).not.toContain('!');
    expect(seen.slice(1).every((s) => 'Stop it, Pip heard you.'.startsWith(s))).toBe(true);
    expect(r.me).toMatchObject({ react: { r: 'laugh' } });
    expect(r.me.ended).toBeUndefined();
    expect(store.loadChatThreads().threads.park.msgs.map((m) => [m.from, m.react?.r])).toEqual([['me', 'laugh'], ['them', undefined]]);
  });

  it('a goodbye answered with a reaction only: one request, no bubble, and the review, the card, the memory still kept', async () => {
    const { send, store, review } = await load();
    mockFetch(() => full({ reply: 'Pip says hi.' }));
    await send.sendChatMessage(ctx, 'hello Pip', { now });
    const calls = mockFetch(() =>
      full({
        reaction: 'heart',
        review: { mistakes: [{ wrong: 'i have to back to work now', right: 'I have to get back to work now', cat: 'missing-word', kind: 'error', why: 'x' }], fixed: 'Okay, I have to get back to work now, see you and Pip later' },
        memory: { notes: [{ ref: '', kind: 'fact', text: 'works late these days', weight: 1 }], summary: 'Nam went back to work.', story: '' },
      }),
    );
    const seen: string[] = [];
    const r = await send.sendChatMessage(ctx, 'okay, i have to back to work now, see you and Pip later', { now, onReply: (s) => seen.push(s), onReaction: (x) => seen.push('=' + x), onNoText: () => seen.push('!') });
    expect(calls).toHaveLength(1);
    expect(seen).toEqual(['=heart', '!']);
    expect(told(calls[0])).toContain('NAM IS SAYING GOODBYE');
    expect(r).toMatchObject({ them: null, parts: [], enrolled: true, me: { ended: 'happy', react: { r: 'heart' } } });
    expect(store.loadChatThreads().threads.park.msgs.map((m) => m.from)).toEqual(['me', 'them', 'me']);
    expect(store.loadWritingNotes().notes.map((n) => n.id)).toEqual([r.me.id]);
    expect(Object.keys(review.readReviewStore().cards)).toContain(`write:${r.me.id}`);
    expect(store.loadChatMemory().people.park.summary?.text).toBe('Nam went back to work.');
    // the next message is a turn of its own: the emoji stands as theirs between the two
    await send.sendChatMessage(ctx, 'morning!', { now });
    const sent = (calls[1].body as { contents: { role: string; parts: { text: string }[] }[] }).contents;
    expect(sent.slice(-3).map((c) => c.parts[0].text)).toEqual(['okay, i have to back to work now, see you and Pip later', '❤️', 'morning!']);
    expect(told(calls[1])).toContain('You put ❤️ (heart) on their "okay, i have to back');
  });

  it('no text to a question, an apology or a first message is not usable: said as an error, not asked again, nothing stored', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => full({ reaction: 'heart' }));
    await expect(send.sendChatMessage(ctx, 'good night')).rejects.toThrow(send.CHAT_UNUSABLE);
    expect(store.loadChatThreads().threads).toEqual({});
    store.appendMessages('park', [{ id: 'aaa-1', at: 5, from: 'them', text: 'Hey' }]);
    const silent = vi.fn();
    for (const t of ['good night, are you okay?', "i'm sorry i was late, good night"]) await expect(send.sendChatMessage(ctx, t, { onNoText: silent })).rejects.toThrow(send.CHAT_UNUSABLE);
    expect(silent).not.toHaveBeenCalled();
    expect(calls).toHaveLength(3);
    expect(told(calls[1])).toContain('THIS MESSAGE NEEDS WORDS');
    expect(store.loadChatThreads().threads.park.msgs).toHaveLength(1);
  });

  it('left on read: only when they are cross; the face they had still counts as an angry answer', async () => {
    const { send, store } = await load();
    const { textAnger } = await import('./upset');
    store.appendMessages('park', [{ id: 'aaa-1', at: 5, from: 'them', text: 'Hey' }]);
    mockFetch(() => full({ mood: 'angry' }));
    const cross: ChatContext = { ...ctx, feeling: { mood: 'angry', strength: 2, because: 'Nam forgot you', temper: 'quiet', mend: true } };
    // (from somebody who is not cross, a goodbye with "none" is a 👍, never an error, shown at once)
    const seen: string[] = [];
    const calm = await send.sendChatMessage(ctx, 'ok bye', { now, onReaction: (x) => seen.push(x), onNoText: () => seen.push('!') });
    expect(calm).toMatchObject({ them: null, me: { react: { r: 'like' } } });
    expect(seen).toEqual(['like', '!']);
    await expect(send.sendChatMessage(ctx, 'I went to the park')).rejects.toThrow(send.CHAT_UNUSABLE);
    const r = await send.sendChatMessage(cross, 'ok bye', { now });
    expect(r).toMatchObject({ them: null, me: { ended: 'angry' } });
    expect(r.me.react).toBeUndefined();
    expect(textAnger(store.loadChatThreads(), 'park', r.at + 1).strength).toBe(3);
    // their silence is told with the next message, which joins the unanswered one in the conversation
    const calls = mockFetch(() => full({ reply: 'What.', mood: 'angry' }));
    await send.sendChatMessage(cross, 'hey there', { now });
    expect(told(calls[0])).toContain('You read their "ok bye" and did not answer it');
    expect(told(calls[0])).not.toContain('leave it read');
  });

  it('a learner reaction sends nothing by itself; the next message tells it', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => full({ reply: 'Pip is asleep on my feet.' }));
    const r = await send.sendChatMessage(ctx, 'how is Pip?', { now });
    expect(store.reactTo('park', r.them!.id, 'heart', r.at + 5)).toBe(true);
    expect(store.reactTo('park', r.me.id, 'heart', r.at + 5)).toBe(false);
    await Promise.resolve();
    expect(calls).toHaveLength(1);
    await send.sendChatMessage(ctx, 'cute', { now });
    expect(calls).toHaveLength(2);
    expect(told(calls[1])).toContain('Nam put ❤️ (heart) on your text "Pip is asleep on my feet.", since their last message.');
    // once: not again with the message after that
    await send.sendChatMessage(ctx, 'so cute', { now });
    expect(told(calls[2])).not.toContain('Nam put');
  });

  it('making up can end in a reaction alone; an apology itself always gets words', async () => {
    const { send, store } = await load();
    store.appendMessages('park', [{ id: 'aaa-1', at: 5, from: 'them', text: 'You forgot me.' }, { id: 'aaa-2', at: tick, from: 'me', text: 'I am sorry I forgot you' }]);
    const calls = mockFetch(() => full({ reaction: 'heart', forgive: 'yes', mood: 'relieved' }));
    const upset = { strength: 2, since: tick - 1000 };
    await expect(send.sendChatMessage(ctx, 'I am so sorry I left you waiting in the rain', { now, upset })).rejects.toThrow(send.CHAT_UNUSABLE);
    const r = await send.sendChatMessage(ctx, 'it was not okay and I will be there next time, good night', { now, upset });
    expect(r).toMatchObject({ them: null, mend: 'ok', me: { ended: 'relieved', react: { r: 'heart' } } });
    expect(calls).toHaveLength(2);
  });
});
