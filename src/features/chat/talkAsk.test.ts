// The one turn in flight of a talk face to face (./talkAsk): one press, one answer and its review; what closing keeps and gives up. And its voice
// (./talkVoice): the browser's, always. A fake key and a mocked fetch.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, stubStorage } from '../../core/ai/aiTestUtils';
import { mockChat } from '../../core/chat/chatTestUtils';
import type { ChatContext } from '../../core/chat/prompt';
import src from './TalkPanel.tsx?raw';

const speak = vi.hoisted(() => vi.fn((_text: string, _opts?: Record<string, unknown>) => Promise.resolve()));
vi.mock('../../core/tts', async (orig) => ({ ...(await orig<typeof import('../../core/tts')>()), speak }));

const face: ChatContext = { who: 'tess', name: 'Tess', persona: 'Tess runs a coffee cart.', player: { name: 'Nam', gender: 'male' }, hearts: 4, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'morning', medium: 'face', place: 'at your cart' };
const ANSWER = JSON.stringify({
  reaction: 'none',
  reply: 'Do not talk to me like that.',
  mood: 'angry',
  forgive: 'no',
  memory: { notes: [{ ref: '', kind: 'fact', text: 'was rude at the cart', weight: 1 }], summary: '', story: '' },
  photo: '',
});

const REVIEW = JSON.stringify({ fixed: 'You are slow.', mistakes: [{ wrong: 'you is', right: 'you are', cat: 'agreement', kind: 'error', why: 'you đi với are.' }] });
const found = () => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: REVIEW }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });

/** An answer that comes when the test says so; aborting the request breaks it off. */
function slow() {
  let out!: ReadableStreamDefaultController<Uint8Array>;
  const seen: { signal?: AbortSignal | null } = {};
  const enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({ start: (c) => void (out = c) });
  const event = (text: string, end: boolean) => out.enqueue(enc.encode(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text }] }, ...(end ? { finishReason: 'STOP' } : {}) }] })}\r\n\r\n`));
  const cut = ANSWER.indexOf('talk to me');
  return {
    seen,
    answer: () => new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } }),
    begin: () => event(ANSWER.slice(0, cut), false),
    finish: () => {
      event(ANSWER.slice(cut), true);
      out.close();
    },
  };
}

async function load() {
  vi.resetModules();
  const config = await import('../../core/ai/config');
  config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
  const { talkAsks } = await import('./talkAsk');
  const { heldTurns } = await import('../../core/chat/turns');
  const { CALM_MOOD } = await import('../../core/town/mood');
  const store = await import('../../core/chat/store');
  const mood = await import('../../core/town/moodStore');
  const kept = () => ({ notes: store.loadWritingNotes().notes.length, memory: Object.keys(store.loadChatMemory().people), mood: Object.values(mood.loadMoodNotes().notes).map((n) => `${n.kind}:${n.o}`) });
  return { asks: talkAsks(heldTurns()), calm: CALM_MOOD, kept };
}
const hears = () => ({ said: vi.fn(), done: vi.fn(), failed: vi.fn(), reviewed: vi.fn() });
const settle = () => new Promise((r) => setTimeout(r, 30));

// (the first import of all this takes seconds on a busy machine: not on a test's own time)
beforeAll(async () => {
  stubStorage();
  await load();
}, 60_000);
beforeEach(() => stubStorage());
afterEach(() => vi.unstubAllGlobals());

describe('one request at a time', () => {
  it('a second press while one is in flight asks nothing; the next one may once it is over', async () => {
    const m = await load();
    const s = slow();
    const { turns: calls, reviews } = mockChat(() => s.answer(), found);
    const h = hears();
    expect(m.asks.ask(face, 'You is slow', m.calm, h)).toBe(true);
    expect(m.asks.ask(face, 'You is slow', m.calm, h)).toBe(false);
    s.begin();
    s.finish();
    await vi.waitFor(() => expect(h.done).toHaveBeenCalledTimes(1));
    expect(calls).toHaveLength(1);
    expect(h.said).toHaveBeenCalledTimes(1);
    expect(m.asks.busy()).toBe(false);
    // (its review comes by itself, after the box is open again)
    await vi.waitFor(() => expect(h.reviewed).toHaveBeenCalledTimes(1));
    expect(reviews).toHaveLength(1);
  });
});

describe('closing', () => {
  it('before a word of the answer: given up, nothing kept', async () => {
    const m = await load();
    const s = slow();
    const { turns: calls, reviews } = mockChat(() => s.answer(), found);
    const h = hears();
    m.asks.ask(face, 'You is slow', m.calm, h);
    await settle();
    m.asks.letGo();
    s.begin();
    s.finish();
    await settle();
    expect(calls).toHaveLength(1);
    expect(reviews).toHaveLength(0);
    expect(m.kept()).toEqual({ notes: 0, memory: [], mood: [] });
    for (const f of Object.values(h)) expect(f).not.toHaveBeenCalled();
  });

  it('once the answer has begun: it finishes unseen and leaves the mistake, the memory and the mood', async () => {
    const m = await load();
    const s = slow();
    const { turns: calls, reviews } = mockChat(() => s.answer(), found);
    const h = hears();
    m.asks.ask(face, 'You is slow', m.calm, h);
    s.begin();
    await settle();
    m.asks.letGo();
    s.finish();
    await vi.waitFor(() => expect(h.reviewed).toHaveBeenCalledTimes(1));
    expect([calls.length, reviews.length]).toEqual([1, 1]);
    expect(m.kept()).toEqual({ notes: 1, memory: ['tess'], mood: ['talk:angry'] });
    expect(h.said).not.toHaveBeenCalled();
    expect(h.done).not.toHaveBeenCalled();
  });
});

describe('a situation', () => {
  const task = { brief: 'B', twist: 'T', steps: [{ id: 'order', en: 'they have ordered' }], done: [] };
  const ticks = () => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify({ ...JSON.parse(REVIEW), fixed: 'You are slow, one tea please', done: [{ id: 'order', words: 'one tea' }] }) }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  it('leaves the mistake but no memory and no mood; the tick comes once, after closing too', async () => {
    const m = await load();
    const s = slow();
    mockChat(() => s.answer(), ticks);
    const h = hears();
    m.asks.ask({ ...face, task }, 'You is slow, one tea please', { ...m.calm }, h);
    s.begin();
    await settle();
    m.asks.letGo();
    s.finish();
    await vi.waitFor(() => expect(h.reviewed).toHaveBeenCalledTimes(1));
    expect(h.reviewed.mock.calls[0][0]).toMatchObject({ done: ['order'] });
    expect(m.kept()).toEqual({ notes: 1, memory: [], mood: [] });
  });
});

describe('a situation, with what it pays', () => {
  const review = (o: object) => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const go = async (text: string, words: string) => {
    const m = await load();
    const { situationById } = await import('../../data/city/situations');
    const { situationRun } = await import('./situationRun');
    const { finishSituation } = await import('../../core/chat/situationPay');
    const { loadSituations } = await import('../../core/chat/situationStore');
    const { loadTownProgress } = await import('../../core/town/store');
    const { balance } = await import('../../core/town/economy');
    const s = situationById('st-tess-1')!;
    const run = situationRun(s, finishSituation);
    const slowly = slow();
    mockChat(() => slowly.answer(), () => review({ fixed: text, mistakes: [], done: s.steps.map((x) => ({ id: x.id, words })) }));
    const before = balance(loadTownProgress());
    const paid: (number | null)[] = [];
    const task = run.task();
    const h = { ...hears(), reviewed: vi.fn((r: { done?: readonly string[] }) => void (r.done && paid.push(run.take(r.done, task).xu))) };
    m.asks.ask({ ...face, task }, text, { ...m.calm }, h);
    slowly.begin();
    await settle();
    m.asks.letGo();
    slowly.finish();
    await vi.waitFor(() => expect(h.reviewed).toHaveBeenCalledTimes(1));
    return { paid, got: balance(loadTownProgress()) - before, done: Object.keys(loadSituations().done), steps: s.steps.length };
  };
  it('the panel closed before the review came: written down and paid once all the same', async () => {
    const { paid, got, done } = await go('A small latte to take away, how much is it and when do you close', 'small latte');
    expect(paid).toHaveLength(1);
    expect(got).toBe(paid[0]);
    expect(got).toBeGreaterThan(0);
    expect(done).toEqual(['st-tess-1']);
  });
  it('a line that is not English ticks nothing and pays nothing', async () => {
    expect(await go('cho toi mot ly latte nho mang di', 'latte nho mang di')).toMatchObject({ got: 0, done: [] });
  });
});

describe('the voice of a talk', () => {
  it("is the browser's: the paid voice is never asked", async () => {
    const { speakTalk } = await import('./talkVoice');
    await speakTalk('tess', 'Morning, love!', {}, () => {});
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0][1]).toMatchObject({ browserOnly: true });
  });
  it('the panel speaks and asks through these two only', () => {
    expect(src).not.toMatch(/\bspeak\(|\bspeak\b[^'\n]*from|prefetchSpeech|aiSpeak|sendChatMessage/);
  });
});
