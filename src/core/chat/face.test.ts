// Talking face to face (docs/chat.md §16): the engine of Nhắn tin with another medium and another place to keep the turns.
// The prompt loses every rule of texting and keeps the rest; the messages are stored nowhere, the memory, the note and the
// card are. A fake key and a mocked fetch.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, stubStorage } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
import { faceWords } from './face';
import { chatSystem, closedReply, type ChatContext } from './prompt';

const text: ChatContext = {
  who: 'tess',
  name: 'Tess',
  persona: 'Tess runs a coffee cart.',
  player: { name: 'Nam', gender: 'male' },
  hearts: 4,
  relation: 'none',
  kids: [],
  known: [],
  remembers: ['likes flat whites'],
  recent: ['met up as planned today'],
  when: 'morning',
};
const face: ChatContext = { ...text, medium: 'face', place: 'at your coffee cart on the station plaza' };

const answer = (over: Record<string, unknown> = {}) => ({
  reaction: 'love',
  reply: '*smiles* Morning! ☕\nFlat white again?',
  mood: 'happy',
  forgive: 'no',
  memory: { notes: [{ ref: '', kind: 'fact', text: 'drinks coffee every morning', weight: 1 }], summary: 'Nam came by for a coffee.', story: '' },
  photo: 'a cup of coffee',
  ...over,
});
const REVIEW = { fixed: 'I want to drink coffee.', mistakes: [{ wrong: 'want drink', right: 'want to drink', cat: 'missing-word', kind: 'error', why: 'want cần to.' }] };
function stream(body: string): Response {
  const events: string[] = [];
  for (let i = 0; i < body.length; i += 9) events.push(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: body.slice(i, i + 9) }] }, ...(i + 9 >= body.length ? { finishReason: 'STOP' } : {}) }] })}\r\n\r\n`);
  return new Response(events.join(''), { status: 200, headers: { 'content-type': 'text/event-stream' } });
}

describe('the prompt face to face', () => {
  const p = chatSystem(face);
  it('says where they stand and how to talk, and nothing of texting', () => {
    expect(p).toContain('talking face to face with Nam');
    expect(p).toContain('You are standing at your coffee cart on the station plaza right now');
    expect(p).toContain('one or two short spoken sentences');
    expect(p).not.toMatch(/You are texting|HOW YOU TEXT|as in Messenger|one to four short texts|Use emoji rarely|PHOTOS|separate text message/);
    expect(p).toContain('"reaction" is always "none"');
  });
  it('keeps the persona, what they share, the pace and the memory; the review is not her job', () => {
    for (const s of ['Tess runs a coffee cart.', 'likes flat whites', 'met up as planned today', 'PACE:', 'THE MEMORY', '"forgive"', '"story"']) expect(p).toContain(s);
    expect(p).not.toMatch(/"mistakes"|"fixed"|"review"/);
  });
  it('a feeling is something said, not a text', () => {
    const q = chatSystem({ ...face, feeling: { mood: 'angry', strength: 2, because: 'x', temper: 'fiery', mend: true } });
    expect(q).toContain('How you sound now: Very short and flat');
    expect(q).not.toMatch(/your texts look|in this text/);
  });
  it('a goodbye gets a goodbye, in words', () => {
    expect(chatSystem({ ...face, ending: { wordless: 'no', closing: 'bye' } })).toContain('NAM IS SAYING GOODBYE: one short goodbye');
  });
  it('without a medium: the texting prompt', () => {
    expect(chatSystem(text)).toBe(chatSystem({ ...text, medium: 'text' }));
    expect(chatSystem(text)).toContain('HOW YOU TEXT:');
  });
});

describe('faceWords', () => {
  it('one line, no emoji, no stage direction; emphasis keeps its word', () => {
    expect(faceWords('*smiles* Morning! ☕\nFlat white?')).toBe('Morning! Flat white?');
    expect(faceWords('Sure. (laughs)')).toBe('Sure.');
    expect(faceWords('I *really* like it.')).toBe('I really like it.');
    expect(faceWords('*Love* that cake.')).toBe('Love that cake.');
  });
  it('the reply is known whole before the rest has come', () => {
    expect(closedReply('{"reaction":"none","reply":"Mor')).toBeNull();
    expect(closedReply('{"reaction":"none","reply":"Morning!","mood":"ha')).toBe('Morning!');
  });
});

describe('sendChatMessage face to face', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  async function load() {
    vi.resetModules();
    const config = await import('../ai/config');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    return { ...(await import('./send')), ...(await import('./turns')), store: await import('./store'), review: await import('../review/api') };
  }

  it('no message stored; the memory, the note and the card are; the next line knows the last', async () => {
    const m = await load();
    const { turns: calls, reviews } = mockChat(() => stream(JSON.stringify(answer())), () => stream(JSON.stringify(REVIEW)));
    const turns = m.heldTurns();
    const said: string[] = [];
    const r = await m.sendChatMessage(face, 'I want drink coffee', { turns, onSaid: (w) => said.push(w), voice: true, rnd: () => 0 });
    expect(calls).toHaveLength(1);
    expect(said).toEqual(['Morning! Flat white again?']);
    expect(r.parts.map((x) => x.text)).toEqual(['Morning! Flat white again?']);
    expect(r.them?.photo).toBeUndefined();
    expect(r.them?.voice).toBeUndefined();
    expect(r.me.react).toBeUndefined();
    expect(m.store.loadChatThreads().threads).toEqual({});
    expect(m.store.loadChatMemory().people.tess.notes.map((n) => n.text)).toEqual(['drinks coffee every morning']);
    expect((await r.reviewed).enrolled).toBe(true);
    expect(JSON.stringify(reviews[0].body)).toContain('talking face to face with Tess');
    expect(m.store.loadWritingNotes().notes.map((n) => [n.who, n.fixed, n.said])).toEqual([['tess', 'I want to drink coffee.', true]]);
    expect(Object.keys(m.review.readReviewStore().cards)).toEqual([`write:${r.me.id}`]);
    await m.sendChatMessage(face, 'Yes please', { turns });
    expect(calls).toHaveLength(2);
    expect(JSON.stringify(calls[1].body)).toContain('Morning! Flat white again?');
    expect(turns.all('tess').map((x) => x.from)).toEqual(['me', 'them', 'me', 'them']);
  });

  it('at most the last 24 turns are sent', async () => {
    const m = await load();
    const { turns: calls } = mockChat(() => stream(JSON.stringify(answer())));
    const turns = m.heldTurns();
    for (let i = 0; i < 40; i++) turns.keep('tess', [{ id: `x${i}-aa`, at: i + 1, from: i % 2 ? 'them' : 'me', text: `line-${i}.` }]);
    await m.sendChatMessage(face, 'Hello', { turns });
    const body = JSON.stringify(calls[0].body);
    expect(body).toContain('line-16.');
    expect(body).not.toContain('line-15.');
  });

  it('an empty answer is unusable: words are always needed, asked once', async () => {
    const m = await load();
    const { turns: calls } = mockChat(() => stream(JSON.stringify(answer({ reply: '' }))));
    const turns = m.heldTurns();
    await expect(m.sendChatMessage(face, 'bye', { turns })).rejects.toThrow(m.CHAT_UNUSABLE);
    expect(calls).toHaveLength(1);
    expect(turns.all('tess')).toEqual([]);
  });

  it('a hurt answer given face to face leaves her hurt; a calm one leaves nothing', async () => {
    const m = await load();
    const mood = await import('../town/moodStore');
    const { textAnger } = await import('./upset');
    const now = Date.now();
    mood.noteTalk('tess', 'happy', now - 5);
    expect(mood.loadMoodNotes().notes).toEqual({});
    mood.noteTalk('tess', 'angry', now - 4);
    expect(textAnger(m.store.loadChatThreads(), 'tess', now, mood.loadMoodNotes()).strength).toBe(2);
    const m1 = mood.moodNow('tess', now);
    expect(m1).toMatchObject({ why: 'texts', said: true });
    // it was said, not written: neither the prompt nor the town's words speak of texts
    const { feelingOf } = await import('./moodPrompt');
    const { moodReason } = await import('../../features/town/moodText');
    const { MAKE_UP, SAID_SET } = await import('../../data/townMakeUp');
    expect(feelingOf(m1, 'tess', 'Nam', () => '', 'text', 'at your cart')!.because).toBe('of what Nam said to you at your cart');
    expect(feelingOf({ ...m1, said: undefined }, 'tess', 'Nam', () => '')!.because).toBe('of what Nam wrote to you in this chat');
    expect(moodReason(m1, now)).toBe('mấy câu bạn vừa nói');
    for (const o of MAKE_UP.texts[SAID_SET]) expect(`${o.text} ${o.vi}`).not.toMatch(/text|tin nhắn|nhắn/i);
    // …and a warm one after it ends it, as in Nhắn tin
    mood.noteTalk('tess', 'happy', now - 2);
    expect(textAnger(m.store.loadChatThreads(), 'tess', now, mood.loadMoodNotes()).strength).toBe(0);
  });
});
