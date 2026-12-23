// Sending a chat message: ONE request for the answer (no retry on 429, no repair round on a bad answer), nothing stored unless
// the reply is usable, then ONE for the review of what was written, kept as a note and made an Ôn tập card within the daily
// cap. A fake key and a mocked fetch: no real provider is ever called.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, json, stubStorage } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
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

const turn = () => ({ reply: 'Aww, did Pip love it?', mood: 'happy' });
const REVIEW = { fixed: 'I went to the park with Pip yesterday.', mistakes: [{ wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: 'Hôm qua: quá khứ.' }] };
const found = (r: object = REVIEW) => geminiStream(JSON.stringify(r));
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
  const t = body as { reply: string; mood?: string };
  return geminiStream(`${t.reply}\n@@REVIEW@@\n${JSON.stringify({ mood: t.mood })}`);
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
  it('one request for the answer, both messages kept; then one for the review, which becomes a note and a write card', async () => {
    const { send, store, review } = await load();
    const { turns: calls, reviews } = mockChat(() => gemini(turn()), () => found());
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
    // the answer is given back before the review has come
    expect(msgs[0].review).toBeUndefined();
    const seen = await r.reviewed;
    expect(seen).toMatchObject({ enrolled: true, note: { id: r.me.id } });
    expect(reviews).toHaveLength(1);
    expect(calls).toHaveLength(1);
    expect(JSON.stringify(reviews[0].body)).not.toContain(GEMINI_KEY);
    expect((reviews[0].body as { generationConfig: { temperature: number } }).generationConfig.temperature).toBe(0);
    expect(store.loadChatThreads().threads.park.msgs[0].review?.mistakes[0].right).toBe('went');
    expect(store.loadWritingNotes().notes.map((n) => n.id)).toEqual([r.me.id]);
    expect(Object.keys(review.readReviewStore().cards)).toContain(`write:${r.me.id}`);
  });

  it('the memory comes back in the same answer: notes and summary kept, sent with the next message; still one request each', async () => {
    const { send, store } = await load();
    const memory = { notes: [{ kind: 'thread', text: 'IELTS exam Friday, ask how it went', weight: 3 }], summary: 'Nam has an exam on Friday and is nervous.' };
    const { turns: calls } = mockChat(() => geminiStream(`Good luck! You'll do great.\n@@REVIEW@@\n${JSON.stringify({ mood: 'happy', memory })}`));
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

  it('"Quên hết" while the answer is on its way: what it remembers from before stays forgotten, the messages are kept', async () => {
    const { send, store } = await load();
    const T0 = Date.UTC(2026, 11, 20, 12);
    store.rememberTurn('park', [], 'Nam has an exam.', T0, () => 'note-x', 'They met at the park.');
    const memory = { notes: [{ kind: 'fact', text: 'has an exam on Friday', weight: 2 }], summary: 'Nam has an exam and is nervous.', story: 'They met at the park. Nam has an exam.' };
    const answer = () => geminiStream(`Good luck!\n@@REVIEW@@\n${JSON.stringify({ mood: 'happy', memory })}`);
    mockChat(() => {
      store.forgetAll('park', T0 + 1500);
      return answer();
    });
    const clock = (...at: number[]) => () => (at.length > 1 ? at.shift()! : at[0]);
    await send.sendChatMessage(ctx, 'Hello there', { now: clock(T0 + 1000, T0 + 2000) });
    expect(store.loadChatMemory().people.park).toMatchObject({ notes: [], summary: null, story: null });
    expect(store.loadChatThreads().threads.park.msgs.map((m) => m.from)).toEqual(['me', 'them']);
    // the next message is remembered as usual
    mockChat(answer);
    await send.sendChatMessage(ctx, 'I have an exam', { now: clock(T0 + 3000, T0 + 4000) });
    expect(store.loadChatMemory().people.park).toMatchObject({ notes: [{ text: 'has an exam on Friday' }], summary: { text: memory.summary }, story: { text: memory.story } });
  });

  it('"Quên hết" and "Xóa đoạn chat" by a clock that is behind take what is there, and the next talk is kept', async () => {
    const { send, store } = await load();
    const T0 = Date.UTC(2026, 11, 20, 12);
    const AHEAD = T0 + 300_000; // the other machine's clock is five minutes ahead
    store.rememberTurn('park', [{ kind: 'fact', text: 'Has a dog', weight: 2 }], 'You talked about dogs.', AHEAD, () => 'note-x', 'You met at the park.');
    store.appendMessages('park', [{ id: 'old-1', at: AHEAD, from: 'me', text: 'hi' }]);
    store.forgetAll('park', T0);
    store.clearChat('park', T0);
    expect(store.loadChatMemory().people.park).toMatchObject({ notes: [], summary: null, story: null });
    expect(store.loadChatThreads().threads.park.msgs).toEqual([]);
    const memory = { notes: [{ kind: 'fact', text: 'has an exam on Friday', weight: 2 }], summary: 'Nam has an exam.', story: 'Nam has an exam on Friday.' };
    const answer = () => geminiStream(`Good luck!\n@@REVIEW@@\n${JSON.stringify({ mood: 'happy', memory })}`);
    mockChat(answer);
    await send.sendChatMessage(ctx, 'I have an exam', { now: () => T0 + 1000 });
    const kept = () => store.loadChatMemory().people.park;
    expect(kept()).toMatchObject({ notes: [{ text: 'has an exam on Friday' }], summary: { text: memory.summary }, story: { text: memory.story } });
    expect(store.loadChatThreads().threads.park.msgs.map((m) => m.text)).toEqual(['I have an exam', 'Good luck!']);
    // forgotten again within those minutes, also while an answer is on its way
    mockChat(() => {
      store.forgetAll('park', T0 + 1500);
      return answer();
    });
    for (const before of ['something', 'nothing']) {
      await send.sendChatMessage(ctx, 'I have an exam', { now: () => T0 + 1400 });
      expect(kept(), before + ' was remembered').toMatchObject({ notes: [], summary: null, story: null });
    }
  });

  it('after messages of a clock that is ahead, cleared or not, what is said now comes last and in its order', async () => {
    const T0 = Date.UTC(2026, 11, 20, 12);
    for (const clear of [true, false]) {
      stubStorage();
      const { send, store } = await load();
      store.appendMessages('park', [{ id: 'old-1', at: T0 + 300_000, from: 'them', text: 'How are you?' }]);
      if (clear) store.clearChat('park', T0);
      let n = 0;
      mockChat(() => geminiStream(`Answer ${++n}\n@@REVIEW@@\n{"mood":"happy"}`));
      for (const k of [1, 2, 3]) await send.sendChatMessage(ctx, `Message ${k}`, { now: () => T0 + k * 1000 });
      // what they write first is kept as well (features/chat/partnerTexts.ts)
      store.appendMessages('park', [{ id: 'own-1', at: T0 + 60_000, from: 'them', text: 'Still there?' }]);
      const said = store.loadChatThreads().threads.park.msgs.map((m) => m.text);
      expect(said, String(clear)).toEqual([...(clear ? [] : ['How are you?']), 'Message 1', 'Answer 1', 'Message 2', 'Answer 2', 'Message 3', 'Answer 3', 'Still there?']);
    }
  });

  it('after messages of a clock that is ahead, an insult is felt at once, an apology ends it for good, and a reaction is told', async () => {
    const { send, store } = await load();
    const mood = await import('../town/moodStore');
    const { waitsForReply, threadBusy } = await import('./partnerText');
    const { quietLine } = send;
    const { saidAt } = await import('./threads');
    const T0 = Date.UTC(2026, 11, 20, 12);
    const MIN = 60_000;
    store.appendMessages('park', [{ id: 'old-1', at: T0 + 5 * MIN, from: 'them', text: 'How are you?', mood: 'neutral' }]);
    const answer = (face: string) => mockChat(() => geminiStream(`Answer\n@@REVIEW@@\n{"mood":"${face}"}`));
    answer('angry');
    const r = await send.sendChatMessage(ctx, 'You are stupid', { now: () => T0 + MIN });
    expect(mood.moodNow('park', T0 + MIN + 1000)).toMatchObject({ why: 'texts', decline: 'texts' });
    store.reactTo('park', r.them!.id, 'heart', T0 + MIN + 20_000);
    const { turns } = answer('hurt');
    const s = await send.sendChatMessage(ctx, 'I am so sorry', { now: () => T0 + 2 * MIN });
    expect(JSON.stringify(turns[0].body)).toContain('on your text');
    mood.noteSorry('park', 'ok', s.at + 1);
    for (const m of [2.1, 8, 60]) expect(mood.moodNow('park', T0 + m * MIN), String(m)).toMatchObject({ mood: 'happy', why: 'made-up', decline: null });
    // how long ago, and whether they already wait for an answer, go by when it was said
    const msgs = () => store.loadChatThreads().threads.park.msgs;
    expect(quietLine(saidAt(msgs().at(-1)!), T0 + 60 * MIN)).toBe(quietLine(T0 + 2 * MIN, T0 + 60 * MIN));
    store.appendMessages('park', [{ id: 'own-1', at: T0 + 4.5 * MIN, from: 'them', text: 'Still there?' }]);
    expect(msgs().at(-1)).toMatchObject({ id: 'own-1', said: T0 + 4.5 * MIN });
    expect(waitsForReply(msgs())).toBe(true);
    expect(threadBusy({ me: saidAt(msgs().find((m) => m.text === 'I am so sorry')!) }, T0 + 13 * MIN)).toBe(false);
  });

  it('made up on one machine, the texts of the other whose clock is ahead do not bring the quarrel back on either', async () => {
    const { send } = await load();
    const mood = await import('../town/moodStore');
    const T0 = Date.UTC(2026, 11, 20, 12);
    const MIN = 60_000;
    const AHEAD = 10 * MIN;
    const answer = (face: string) => mockChat(() => geminiStream(`Answer\n@@REVIEW@@\n{"mood":"${face}"}`));
    answer('angry');
    await send.sendChatMessage(ctx, 'You are stupid', { now: () => T0 + AHEAD });
    expect(mood.moodNow('park', T0 + AHEAD + 1000).decline).toBe('texts');
    // on the machine with the right clock: two warm answers
    answer('happy');
    for (const m of [2, 3]) await send.sendChatMessage(ctx, 'I love your new haircut', { now: () => T0 + m * MIN });
    for (const m of [4, 9, 11, 30, 100]) expect(mood.moodNow('park', T0 + m * MIN).decline, String(m)).toBeNull();
    expect(mood.moodNow('park', T0 + 5 * MIN + AHEAD).decline).toBeNull();
  });

  it('how long ago the last message was: right on the machine it was said on, and no "good while" on one that is ahead', async () => {
    const T0 = Date.UTC(2026, 11, 20, 12);
    const MIN = 60_000;
    for (const [at, long] of [[T0 + 63 * MIN, false], [T0 + 41 * MIN, true]] as const) {
      stubStorage();
      const { send, store } = await load();
      store.appendMessages('park', [{ id: 'old-1', at: T0 + 60 * MIN, from: 'them', text: 'How are you?' }]);
      const { turns } = mockChat(() => geminiStream('Sure!\n@@REVIEW@@\n{"mood":"happy"}'));
      await send.sendChatMessage(ctx, 'See you tonight at eight!', { now: () => T0 + MIN });
      await send.sendChatMessage(ctx, 'What will you wear?', { now: () => at });
      expect(JSON.stringify(turns[1].body).includes('is long past'), String(long)).toBe(long);
    }
  });

  it('a note deleted soon after a "Quên hết" that is ahead of this clock stays deleted', async () => {
    const { store } = await load();
    const T0 = Date.UTC(2026, 11, 20, 12);
    store.rememberTurn('park', [{ kind: 'fact', text: 'Has a dog', weight: 2 }], '', T0 + 300_000, () => 'note-x');
    store.forgetAll('park', T0);
    store.rememberTurn('park', [{ kind: 'fact', text: 'Has an exam on Friday', weight: 2 }], '', T0 + 1000, () => 'note-y');
    store.forgetNote('park', 'note-y', T0 + 2000);
    expect(store.loadChatMemory().people.park.notes.filter((n) => !n.gone)).toEqual([]);
  });

  it('"Xóa đoạn chat" while the answer is on its way: the message and its answer stay together, in order', async () => {
    const T0 = Date.UTC(2026, 11, 20, 12);
    // (the last clear is by another machine whose clock is ahead)
    for (const cleared of [T0 + 1500, T0 + 1999, T0 + 9000]) {
      stubStorage();
      const { send, store } = await load();
      store.appendMessages('park', [{ id: 'old-1', at: T0, from: 'me', text: 'hi' }]);
      mockChat(() => {
        store.clearChat('park', cleared);
        return geminiStream(JSON.stringify({ reaction: 'none', reply: 'Yes!\nWhere?', mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '' }));
      }, () => found());
      const at = [T0 + 1000, T0 + 2000];
      const r = await send.sendChatMessage(ctx, 'I go to park with Pip yesterday', { now: () => (at.length > 1 ? at.shift()! : at[0]) });
      await r.reviewed;
      const { msgs } = store.loadChatThreads().threads.park;
      expect(msgs.map((m) => m.text), String(cleared)).toEqual(['I go to park with Pip yesterday', 'Yes!', 'Where?']);
      expect(msgs.map((m) => m.id)).toEqual([r.me.id, ...r.parts.map((m) => m.id)]);
      expect(msgs[0].review?.mistakes).toHaveLength(1);
    }
  });

  it('a broken memory part changes nothing', async () => {
    const { send, store } = await load();
    mockChat(() => geminiStream('Nice!\n@@REVIEW@@\n{"mood":"happy","memory":"oops"}'));
    await send.sendChatMessage(ctx, 'hi');
    expect(store.loadChatMemory().people.park).toBeUndefined();
  });

  it('a clean message: no note, no card', async () => {
    const { send, store } = await load();
    mockChat(() => gemini(turn()), () => found({ fixed: 'Hi Lily!', mistakes: [] }));
    const r = await send.sendChatMessage(ctx, 'hi lily');
    expect(await r.reviewed).toEqual({ note: null, enrolled: false });
    expect(store.loadWritingNotes().notes).toHaveLength(0);
  });

  it('a contraction the AI calls a mistake is none anywhere: no note, no card', async () => {
    const { send, store } = await load();
    mockChat(() => gemini(turn()), () => found({ fixed: "you're so kind to me today", mistakes: [{ wrong: 'you are', right: "you're", cat: 'grammar', kind: 'error', why: 'x' }] }));
    const r = await send.sendChatMessage(ctx, 'you are so kind to me today');
    expect(await r.reviewed).toEqual({ note: null, enrolled: false });
    expect(store.loadWritingNotes().notes).toHaveLength(0);
  });

  it('no message at all: unusable, NOT asked again, nothing stored', async () => {
    const { send, store } = await load();
    const { turns: calls } = mockChat(() => gemini('@@REVIEW@@\n{"mood":"happy"}'));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toThrow(send.CHAT_UNUSABLE);
    expect(calls).toHaveLength(1);
    expect(store.loadChatThreads().threads).toEqual({});
  });

  it('a review that fails or cannot be read: said as failed, not asked again; the chat is untouched', async () => {
    for (const bad of [() => json(429, { error: { code: 429, message: 'Resource exhausted', status: 'RESOURCE_EXHAUSTED' } }), () => geminiStream('{"fixed": "I went'), () => geminiStream('Looks good to me!'), () => geminiStream('[]')]) {
      stubStorage();
      const { send, store } = await load();
      const { turns, reviews } = mockChat(() => gemini('Haha, same! What are you up to?\n@@REVIEW@@\n{"mood": "ha'), bad);
      const r = await send.sendChatMessage(ctx, 'I go to park');
      expect(r.them?.text).toBe('Haha, same! What are you up to?');
      expect(await r.reviewed).toEqual({ note: null, enrolled: false, failed: true });
      expect([turns.length, reviews.length]).toEqual([1, 1]);
      expect(store.loadChatThreads().threads.park.msgs).toHaveLength(2);
      expect(store.loadWritingNotes().notes).toEqual([]);
    }
  });

  it('one word is not reviewed, and nothing is reviewed when the answer failed', async () => {
    const { send } = await load();
    const { reviews } = mockChat(() => gemini(turn()), () => found());
    for (const t of ['haha', 'ok!!', "I'm", '😂 lol']) expect(await (await send.sendChatMessage(ctx, t)).reviewed, t).toEqual({ note: null, enrolled: false });
    expect(reviews).toHaveLength(0);
    const down = mockChat(() => json(500, {}), () => found());
    await expect(send.sendChatMessage(ctx, 'I go to park')).rejects.toMatchObject({ name: 'AiError' });
    expect(down.reviews).toHaveLength(0);
  });

  it('the review is told what was said before the message, never the character; a message cleared meanwhile keeps its note only', async () => {
    const { send, store } = await load();
    store.appendMessages('park', [{ id: 'aaa-1', at: 5, from: 'them', text: "Pip's asleep on my feet" }]);
    let land!: (r: Response) => void;
    const { reviews } = mockChat(() => gemini(turn()), () => new Promise<Response>((r) => (land = r)));
    const r = await send.sendChatMessage(ctx, 'I go to park with Pip yesterday');
    await vi.waitFor(() => expect(reviews).toHaveLength(1));
    const asked = JSON.stringify(reviews[0].body);
    expect(asked).toContain("Lily: Pip's asleep on my feet");
    expect(asked).not.toContain('a designer with a dog');
    store.clearChat('park');
    land(found());
    expect((await r.reviewed).note).not.toBeNull();
    expect(store.loadChatThreads().threads.park.msgs).toEqual([]);
    expect(store.loadWritingNotes().notes).toHaveLength(1);
  });

  it('a JSON answer cut off after its reply: the reply is kept, one request', async () => {
    const { send } = await load();
    const { turns: calls } = mockChat(() => gemini('{"reply": "Haha, \\"same\\"! Pip says hi.", "mood": "happy", "memory": {"no'));
    const r = await send.sendChatMessage(ctx, 'I go to park');
    expect(calls).toHaveLength(1);
    expect(r.them?.text).toBe('Haha, "same"! Pip says hi.');
  });

  it('an error event mid-stream is an AiError, nothing stored', async () => {
    const { send, store } = await load();
    mockChat(() => new Response('data: {"candidates":[{"content":{"parts":[{"text":"Hey"}]}}]}\n\ndata: {"error":{"code":503,"message":"overloaded","status":"UNAVAILABLE"}}\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } }));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toMatchObject({ name: 'AiError', retryable: false });
    expect(store.loadChatThreads().threads).toEqual({});
  });

  it('a 429 is not retried', async () => {
    const { send } = await load();
    const { turns: calls } = mockChat(() => json(429, { error: { code: 429, message: 'Resource exhausted', status: 'RESOURCE_EXHAUSTED' } }));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toMatchObject({ name: 'AiError' });
    expect(calls).toHaveLength(1);
  });

  it('without a key nothing is sent', async () => {
    vi.resetModules();
    const send = await import('./send');
    const { turns: calls } = mockChat(() => gemini(turn()));
    await expect(send.sendChatMessage(ctx, 'hello')).rejects.toMatchObject({ code: 'no-provider' });
    expect(calls).toHaveLength(0);
  });

  it('cards per day are capped', async () => {
    const { send, review } = await load();
    mockChat(() => gemini(turn()), () => found());
    let enrolled = 0;
    for (let i = 0; i < 7; i++) if ((await (await send.sendChatMessage(ctx, 'I go to park with Pip yesterday')).reviewed).enrolled) enrolled++;
    expect(enrolled).toBe(4);
    expect(Object.keys(review.readReviewStore().cards).filter((k) => k.startsWith('write:'))).toHaveLength(4);
  });

  // ── reactions and endings (docs/chat.md §14)
  const full = (over: Record<string, unknown>) =>
    geminiStream(JSON.stringify({ reaction: 'none', reply: '', mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '', ...over }));
  const told = (call: { body: unknown }) => (call.body as { systemInstruction: { parts: { text: string }[] } }).systemInstruction.parts[0].text;

  // (a clock that moves on: two sends in one millisecond would be sorted by their random ids)
  let tick = Date.now();
  const now = () => (tick += 1000);

  it('a reaction and a text: the reaction is on the learner\'s message, told before the text is whole, never in it', async () => {
    const { send, store } = await load();
    const { turns: calls } = mockChat(() => full({ reaction: 'laugh', reply: 'Stop it, Pip heard you.' }));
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

  it('a goodbye answered with a reaction only: no bubble, and the review, the card, the memory still kept', async () => {
    const { send, store, review } = await load();
    mockChat(() => full({ reply: 'Pip says hi.' }));
    await send.sendChatMessage(ctx, 'hello Pip', { now });
    const { turns: calls } = mockChat(
      () => full({ reaction: 'heart', memory: { notes: [{ ref: '', kind: 'fact', text: 'works late these days', weight: 1 }], summary: 'Nam went back to work.', story: '' } }),
      () => found({ mistakes: [{ wrong: 'i have to back to work now', right: 'I have to get back to work now', cat: 'missing-word', kind: 'error', why: 'x' }], fixed: 'Okay, I have to get back to work now, see you and Pip later' }),
    );
    const seen: string[] = [];
    const r = await send.sendChatMessage(ctx, 'okay, i have to back to work now, see you and Pip later', { now, onReply: (s) => seen.push(s), onReaction: (x) => seen.push('=' + x), onNoText: () => seen.push('!') });
    expect(calls).toHaveLength(1);
    expect(seen).toEqual(['=heart', '!']);
    expect(told(calls[0])).toContain('NAM IS SAYING GOODBYE');
    expect(r).toMatchObject({ them: null, parts: [], me: { ended: 'happy', react: { r: 'heart' } } });
    expect((await r.reviewed).enrolled).toBe(true);
    // (the review on the message leaves its reaction and its face alone)
    expect(store.loadChatThreads().threads.park.msgs.at(-1)).toMatchObject({ ended: 'happy', react: { r: 'heart' }, review: { mistakes: [{ right: 'I have to get back to work now' }] } });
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
    const { turns: calls } = mockChat(() => full({ reaction: 'heart' }));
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
    mockChat(() => full({ mood: 'angry' }));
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
    const { turns: calls } = mockChat(() => full({ reply: 'What.', mood: 'angry' }));
    await send.sendChatMessage(cross, 'hey there', { now });
    expect(told(calls[0])).toContain('You read their "ok bye" and did not answer it');
    expect(told(calls[0])).not.toContain('leave it read');
  });

  it('a learner reaction sends nothing by itself; the next message tells it', async () => {
    const { send, store } = await load();
    const { turns: calls } = mockChat(() => full({ reply: 'Pip is asleep on my feet.' }));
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
    const { turns: calls } = mockChat(() => full({ reaction: 'heart', forgive: 'yes', mood: 'relieved' }));
    const upset = { strength: 2, since: tick - 1000 };
    await expect(send.sendChatMessage(ctx, 'I am so sorry I left you waiting in the rain', { now, upset })).rejects.toThrow(send.CHAT_UNUSABLE);
    const r = await send.sendChatMessage(ctx, 'it was not okay and I will be there next time, good night', { now, upset });
    expect(r).toMatchObject({ them: null, mend: 'ok', me: { ended: 'relieved', react: { r: 'heart' } } });
    expect(calls).toHaveLength(2);
  });

  // ── voice messages (docs/chat.md §15)
  describe('a voice message', () => {
    const LINE = "I'm gonna be a bit late, save me a seat.";
    const started = [{ id: 'aaa-1', at: 5, from: 'them' as const, text: 'Hey' }];
    const yes = { voice: true, rnd: () => 0 };
    /** Everything the callbacks were given while the answer came in. */
    const watch = () => {
      const seen: string[] = [];
      return { seen, onReply: (s: string) => seen.push(s), onVoice: () => seen.push('=voice'), onReaction: (r: string) => seen.push('=' + r), onNoText: () => seen.push('!') };
    };
    /** The keys in the order the shape asks for (JSON.stringify keeps it). */
    const answer = (over: Record<string, unknown> = {}) => geminiStream(JSON.stringify({ reaction: 'none', voice: true, reply: LINE, mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '', ...over }));

    it('its words never reach the stream callback; kept as a message not opened yet; the review as always', async () => {
      const { send, store } = await load();
      store.appendMessages('park', started);
      const { turns: calls } = mockChat(() => answer(), () => found());
      const w = watch();
      const r = await send.sendChatMessage(ctx, 'I go to park with Pip yesterday', { now, ...yes, ...w });
      expect(calls).toHaveLength(1);
      expect(w.seen).toEqual(['=voice']);
      expect(told(calls[0])).toContain('ANSWER WITH A VOICE MESSAGE');
      expect(JSON.stringify(calls[0].body)).toContain('"voice"');
      expect(r.them).toMatchObject({ text: LINE, voice: { open: 0 }, mood: 'happy' });
      expect(r.parts).toHaveLength(1);
      expect((await r.reviewed).note?.mistakes[0].right).toBe('went');
      expect(store.loadChatThreads().threads.park.msgs.at(-1)?.voice).toEqual({ open: 0 });
      // the next one is never offered (two in a row), and is told the words were not opened; once they are, nothing is said
      await send.sendChatMessage(ctx, 'I had noodles', { now, ...yes });
      expect(told(calls[1])).toContain('was a voice message; Nam has only heard it');
      expect(told(calls[1])).not.toContain('ANSWER WITH A VOICE MESSAGE');
      expect(store.loadChatThreads().threads.park.msgs.at(-1)?.voice).toBeUndefined();
      expect(calls).toHaveLength(2);
      expect(store.openVoices('park', [r.them!.id], tick)).toBe(true);
      expect(store.openVoices('park', [r.them!.id], tick + 5)).toBe(false);
    });

    it('the model says no: a text that streams as before, once the flag has said so', async () => {
      const { send, store } = await load();
      store.appendMessages('park', started);
      mockChat(() => answer({ voice: false }));
      const w = watch();
      const r = await send.sendChatMessage(ctx, 'how was your day', { now, ...yes, ...w });
      expect(w.seen.length).toBeGreaterThan(1);
      expect(w.seen.at(-1)).toBe(LINE);
      expect(w.seen.every((s) => LINE.startsWith(s))).toBe(true);
      expect(r.them?.voice).toBeUndefined();
    });

    it('a flag behind the words, in a free-text tail, malformed or missing: no word is shown before the end', async () => {
      const cases: [string, boolean][] = [
        [`{"reaction":"none","reply":${JSON.stringify(LINE)},"voice":true,"mood":"happy"}`, true],
        [`{"reaction":"none","reply":${JSON.stringify(LINE)},"mood":"happy"}`, false],
        [`${LINE}\n@@REVIEW@@\n{"voice": true, "mood": "happy"}`, true],
        [`${LINE}\n@@REVIEW@@\n{"mood": "happy"}`, false],
        [`{"reaction":"none","voice":{"a":1},"reply":${JSON.stringify(LINE)},"mood":"happy"}`, false],
      ];
      for (const [text, voiced] of cases) {
        stubStorage();
        const { send, store } = await load();
        store.appendMessages('park', started);
        const { turns: calls } = mockChat(() => geminiStream(text));
        const w = watch();
        const r = await send.sendChatMessage(ctx, 'how was your day', { now, ...yes, ...w });
        expect(calls, text).toHaveLength(1);
        expect(w.seen.filter((s) => !s.startsWith('=')), text).toEqual([]);
        expect(r.them?.text, text).toBe(LINE);
        expect(!!r.them?.voice, text).toBe(voiced);
      }
    });

    it('turned off, nothing here can speak, or not this turn: the request and what is shown are as without voice messages', async () => {
      const { send, store } = await load();
      store.appendMessages('park', started);
      const { turns: calls } = mockChat(() => answer());
      for (const o of [{}, { voice: false, rnd: () => 0 }, { voice: true, rnd: () => 0.99 }]) {
        const w = watch();
        const r = await send.sendChatMessage(ctx, 'how was your day', { now, ...o, ...w });
        expect(w.seen.at(-1)).toBe(LINE);
        expect(w.seen).not.toContain('=voice');
        expect(r.them?.voice).toBeUndefined();
        expect(told(calls.at(-1)!)).not.toMatch(/voice message/i);
        expect(JSON.stringify(calls.at(-1)!.body)).not.toContain('"voice"');
      }
    });

    it('where nothing speaks the learner reads the words: the model is not told they only heard them', async () => {
      const { send, store } = await load();
      store.appendMessages('park', [...started, { id: 'vvv-1', at: 6, from: 'them', text: LINE, mood: 'happy', voice: { open: 0 } }]);
      const { turns: calls } = mockChat(() => answer({ voice: false }));
      await send.sendChatMessage(ctx, 'see you then', { now, voice: false });
      expect(told(calls[0])).not.toMatch(/voice message/i);
      // (and nothing is stored: another machine still has it to listen to)
      expect(store.loadChatThreads().threads.park.msgs.find((m) => m.id === 'vvv-1')?.voice).toEqual({ open: 0 });
    });

    it('a reaction alone, a photo, words nobody can follow by ear: never a voice message', async () => {
      const { send, store } = await load();
      store.appendMessages('park', started);
      mockChat(() => answer({ reaction: 'laugh', reply: '' }));
      const w = watch();
      expect(await send.sendChatMessage(ctx, 'Pip is my boss now', { now, ...yes, ...w })).toMatchObject({ them: null, me: { react: { r: 'laugh' } } });
      expect(w.seen.filter((s) => s !== '=voice')).toEqual(['=laugh', '!']);
      mockChat(() => answer({ photo: 'selfie at the shop' }));
      const p = await send.sendChatMessage({ ...ctx, photos: true }, 'how was your day', { now, ...yes });
      expect(p.them?.photo).toBeTruthy();
      expect(p.them?.voice).toBeUndefined();
      // the photo written as a line of the message: it is made, and the message is a text
      mockChat(() => answer({ reply: 'Hey look\nPhoto: me at the beach' }));
      const line = await send.sendChatMessage({ ...ctx, photos: true }, 'how was your day', { now, ...yes });
      expect(line.them).toMatchObject({ text: 'Hey look', photo: { desc: 'me at the beach' } });
      expect(line.them?.voice).toBeUndefined();
      mockChat(() => answer({ reply: 'and then we went home '.repeat(12) }));
      expect((await send.sendChatMessage(ctx, 'how was your day', { now, ...yes })).them?.voice).toBeUndefined();
    });
  });
});
