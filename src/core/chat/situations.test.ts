// "Tình huống" (docs/chat.md §18): what the prompt says, what an answer may tick, and the record that pays once.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, stubStorage } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
import { chatSystem, type ChatContext } from './prompt';
import { reviewSchema, reviewSystem, type ReviewAsk } from './reviewPrompt';
import { doneNow, saysIt, type TalkTask } from './task';
import { emptySituations, mergeSituations, parseSituations, RUNS_MAX, situationsBetween, withFinished } from './situations';

const task: TalkTask = { brief: 'They are a customer at your cart.', twist: 'You are out of small cups.', steps: [{ id: 'order', en: 'they have ordered' }, { id: 'price', en: 'they have asked the price' }], done: ['order'] };
const face: ChatContext = { who: 'tess', name: 'Tess', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 0, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'morning', medium: 'face', place: 'at your cart' };

const ask: ReviewAsk = { you: 'Nam', name: 'Tess', text: 'How much is it?', before: [], face: true };

describe('the task in the two requests', () => {
  it('the person has their side and the twist, that it is acted out, and no list to tick', () => {
    const p = chatSystem({ ...face, task });
    for (const s of ['WHY NAM IS HERE NOW', task.brief, task.twist, 'an errand you two act out', '"memory" is always empty here']) expect(p).toContain(s);
    expect(p).not.toMatch(/"done"|they have asked the price/);
    expect(chatSystem({ ...face, medium: 'text', task })).toBe(chatSystem({ ...face, medium: 'text' }));
  });
  it('the review has what is still open, the answer, and asks for the words', () => {
    const p = reviewSystem({ ...ask, task, reply: 'Four dollars, love.' });
    for (const s of ['ALSO ("done")', '- "price": they have asked the price', 'Four dollars, love.', '"done": [{"id": "...", "words": "..."}]']) expect(p).toContain(s);
    expect(p).not.toContain('- "order"');
    expect(reviewSystem(ask)).not.toMatch(/"done"/);
    expect(Object.keys(reviewSchema({ task }).properties)).toEqual(['fixed', 'mistakes', 'done']);
  });
});

describe('a tick', () => {
  const open: TalkTask = { ...task, done: [] };
  const all = (words: string) => [{ id: 'order', words }, { id: 'price', words }];
  it('needs words of this message that say something: "Hi" and "yes" get nothing done, whatever the model says', () => {
    for (const t of ['Hi', 'Hi Tess', 'yes', 'Yes, please!', 'ok thank you', "That's right"]) expect(doneNow(open, all(t.replace(' Tess', '')), t, ''), t).toEqual([]);
    expect(doneNow(open, all('How much is it'), 'How much is it?', '')).toEqual(['order', 'price']);
    expect(doneNow(open, all('a small latte'), 'How much is it?', '')).toEqual([]);
    // small words, or one word, say nothing; a quote in pieces is as good as its pieces
    for (const [q, t] of [['to', 'I want to go'], ['how are you', 'Hi, how are you?'], ['nice to meet you', 'Nice to meet you'], ['for my', 'It is for my mom'], ['small', 'A small one, please'], ['Are you fine today', 'Are you fine today?'], ['a small … to fly', 'A small one to take away'], ['…', 'A small one']]) expect(saysIt(q, t), q).toBe(false);
    for (const [q, t] of [['a small one … to take away', 'Hi, a small one, please, to take away'], ['small one...take away', 'a small one to take away'], ['is it spicy', 'Is it spicy?'], ['how much', 'how much is it'], ['when do you close', 'When do you close?'], ['Where is it', 'Where is it?']]) expect(saysIt(q, t), q).toBe(true);
  });
  it('an unknown id, one done already, or a broken list ticks nothing', () => {
    expect(doneNow(task, [{ id: 'fly', words: 'how much' }, { id: 'order', words: 'how much' }], 'how much is it', '')).toEqual([]);
    for (const raw of [undefined, null, 'price', {}, [3], ['price'], [{ id: 'price' }]]) expect(doneNow(task, raw, 'how much is it', '')).toEqual([]);
  });
  it('one that waits for something the person must say does not come before it', () => {
    const safe: TalkTask = { ...task, done: [], steps: [{ id: 'safe', en: 'x', told: 'anchov' }] };
    const raw = [{ id: 'safe', words: 'which dishes are safe' }];
    expect(doneNow(safe, raw, 'Which dishes are safe?', 'The lasagne is lovely.')).toEqual([]);
    // said long before the messages that are still sent
    expect(doneNow({ ...safe, told: ['anchov'] }, raw, 'Which dishes are safe?', '')).toEqual(['safe']);
    expect(doneNow(safe, raw, 'Which dishes are safe?', 'Not that one: Anchovies in the sauce.')).toEqual(['safe']);
  });
});

describe('a talk with a goal', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  const sse = (o: unknown) => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const said = { reaction: 'none', reply: 'Oh no!', mood: 'hurt', forgive: 'no', memory: { notes: [{ ref: 'new', kind: 'fact', text: 'allergic to seafood', weight: 3 }], summary: 'S', story: 'T' }, photo: '' };
  const say = async (text: string, review: unknown, over: Partial<ChatContext> = {}) => {
    vi.resetModules();
    const config = await import('../ai/config');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    const calls = mockChat(() => sse(said), review === null ? undefined : () => sse(review));
    const store = await import('./store');
    const { heldTurns } = await import('./turns');
    const r = await (await import('./send')).sendChatMessage({ ...face, task, ...over }, text, { turns: heldTurns() });
    return { x: await r.reviewed, calls, memory: Object.keys(store.loadChatMemory().people) };
  };
  it('two requests; the ticks come with the review; nothing said in it is remembered as true', async () => {
    const { x, calls, memory } = await say("I'm allergic. How much is it?", { fixed: "I'm allergic. How much is it?", mistakes: [], done: [{ id: 'price', words: 'How much is it' }] });
    expect([calls.turns.length, calls.reviews.length]).toEqual([1, 1]);
    expect(x).toMatchObject({ note: null, done: ['price'] });
    expect(memory).toEqual([]);
    expect((await say("I'm allergic. How much is it?", null, { task: undefined })).memory).toEqual(['tess']);
  });
  it('a review that failed, or a message of one word, ticks nothing', async () => {
    expect((await say('How much is it?', null)).x).toEqual({ note: null, enrolled: false, failed: true });
    const one = await say('Price?', { fixed: '', mistakes: [], done: [{ id: 'price', words: 'Price' }] });
    expect(one.x).toEqual({ note: null, enrolled: false });
    expect(one.calls.reviews).toHaveLength(0);
  });
});

describe('the record', () => {
  it('pays the first time only, and once more after the town was started over', () => {
    const a = withFinished(emptySituations(), 'st-tess-1', true, 1000, 0);
    expect(a.pays).toBe(true);
    const b = withFinished(a.store, 'st-tess-1', false, 2000, 0);
    expect(b.pays).toBe(false);
    expect(b.store.done['st-tess-1']).toEqual({ first: 1000, paid: 1000, runs: [{ at: 1000, hint: true }, { at: 2000 }] });
    expect(withFinished(b.store, 'st-tess-1', false, 4000, 3000).pays).toBe(true);
    expect(withFinished(b.store, 'nonsense', false, 4000, 0)).toEqual({ store: b.store, pays: false });
  });
  it('two machines: the runs join, the first time is the earlier; the cap keeps the newest', () => {
    const a = withFinished(emptySituations(), 'st-tess-1', true, 1000, 0).store;
    const b = withFinished(emptySituations(), 'st-tess-1', false, 900, 0).store;
    expect(mergeSituations(a, b).done['st-tess-1']).toEqual({ first: 900, paid: 1000, runs: [{ at: 900 }, { at: 1000, hint: true }] });
    let s = emptySituations();
    for (let i = 1; i <= RUNS_MAX + 5; i++) s = withFinished(s, 'st-tess-1', false, i, 0).store;
    expect(s.done['st-tess-1'].runs).toHaveLength(RUNS_MAX);
    expect(s.done['st-tess-1'].first).toBe(1);
    expect(parseSituations(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('counts each situation once in a span, and whether it was ever done without a hint', () => {
    let s = withFinished(emptySituations(), 'st-tess-1', true, 1000, 0).store;
    s = withFinished(s, 'st-tess-1', true, 1500, 0).store;
    s = withFinished(s, 'st-jun-1', true, 1200, 0).store;
    s = withFinished(s, 'st-jun-1', false, 1300, 0).store;
    expect(situationsBetween(s, 0, 2000)).toEqual({ done: 2, unaided: 1 });
    expect(situationsBetween(s, 1400, 2000)).toEqual({ done: 1, unaided: 0 });
  });
});
