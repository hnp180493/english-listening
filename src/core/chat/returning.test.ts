// Old mistakes come back (docs/chat.md §19): which one, what the prompt says, which verdict is believed, and what it does to
// the note and its card. A fake key and a mocked fetch.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, mockFetch, stubStorage } from '../ai/aiTestUtils';
import { mergeWritingNotes, withMark } from './notes';
import { chatSchema, chatSystem, type ChatContext } from './prompt';
import { around, marksOf, oldVerdict, pickOldMistake, returnedBetween, type OldMistake } from './returning';
import type { ChatMistake, WritingNote, WritingNotes } from './types';

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 22, 10).getTime();
const went: ChatMistake = { wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: '' };
const note = (id: string, days: number, m: Partial<ChatMistake> = {}, over: Partial<WritingNote> = {}): WritingNote => ({ id, at: NOW - days * DAY, who: 'park', text: 'I go to the park yesterday', fixed: 'I went to the park yesterday', mistakes: [{ ...went, ...m }], ...over });
const all = (...notes: WritingNote[]): WritingNotes => ({ version: 1, notes });
const none = new Set<string>();
const first = () => 0;
const old: OldMistake = { id: 'n-1', wrong: 'go', right: 'went', cat: 'tense', near: 'I went to the park' };

describe('which one comes back', () => {
  it('a real error of the last weeks; not a suggestion, a spelling, a dismissed one, or one of today', () => {
    expect(pickOldMistake(all(note('n-1', 5)), none, NOW, first)).toEqual({ id: 'n-1', wrong: 'go', right: 'went', cat: 'tense', near: 'I went to the park' });
    const no = [note('n-1', 5, { kind: 'style' }), note('n-2', 5, { cat: 'spelling' }), note('n-3', 5, {}, { gone: NOW - DAY }), note('n-4', 0), note('n-5', 60)];
    expect(pickOldMistake(all(...no), none, NOW, first)).toBeNull();
  });
  it('an old one when its card is due, and before the others', () => {
    expect(pickOldMistake(all(note('n-1', 5), note('n-2', 60)), new Set(['n-2']), NOW, () => 0.99)?.id).toBe('n-2');
  });
  it('one used rightly lately rests; one met today does not come twice', () => {
    const ok = note('n-1', 9, {}, { back: [{ at: NOW - 2 * DAY, ok: true }] });
    expect(pickOldMistake(all(ok), none, NOW, first)).toBeNull();
    expect(pickOldMistake(all(ok), new Set(['n-1']), NOW, first)?.id).toBe('n-1');
    expect(pickOldMistake(all(note('n-1', 9, {}, { back: [{ at: NOW - 1000, ok: false }] })), new Set(['n-1']), NOW, first)).toBeNull();
  });
  it('the words around the right ones', () => {
    expect(around('Yesterday, after lunch, I went to the park with him', 'went')).toBe('after lunch, I went to the park');
    expect(around('nothing here', 'went')).toBe('went');
  });
});

describe('the prompt', () => {
  const ctx: ChatContext = { who: 'park', name: 'Lily', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 0, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'noon' };
  it('has it quietly, by text and face to face; nothing changes without one', () => {
    for (const c of [ctx, { ...ctx, medium: 'face' as const, place: 'at the cart' }]) {
      expect(chatSystem({ ...c, old })).toContain('ONE QUIET THING');
      expect(chatSystem({ ...c, old })).toContain('"old": {"result"');
      expect(chatSystem(c)).not.toMatch(/QUIET THING|"old"/);
      expect(chatSystem({ ...c, old: undefined })).toBe(chatSystem(c));
    }
    expect(chatSchema(false, undefined, false)).toBe(chatSchema(false));
    expect(Object.keys(chatSchema(true, undefined, true).properties)).toContain('voice');
    const keys = Object.keys(chatSchema(false, undefined, true).properties);
    expect(keys.indexOf('old')).toBe(keys.indexOf('review') + 1);
  });
  it('is never in a text they write first', () => {
    expect(chatSystem({ ...ctx, old }, { since: 'yesterday', recent: [] })).not.toMatch(/QUIET THING|"old"/);
  });
});

describe('the verdict', () => {
  const v = (raw: unknown, text: string, mistakes: ChatMistake[] | null = [], theirs = 'How was your weekend?') => oldVerdict(old, raw, text, mistakes, theirs);
  it('right: their own words, in the message, with no error of that kind', () => {
    expect(v({ result: 'right', words: 'I went' }, 'I went to the beach.')).toBe('right');
    expect(v({ result: 'right', words: 'I saw' }, 'I went to the beach.')).toBeNull();
    expect(v({ result: 'right', words: 'went' }, 'I went to the beach.', [], 'I went home early. You?')).toBeNull();
    expect(v({ result: 'right', words: 'I went' }, 'I went out and see him.', [{ ...went, wrong: 'see', right: 'saw' }])).toBeNull();
    expect(v({ result: 'right', words: 'go' }, 'I go there.')).toBeNull();
    expect(v({ result: 'right', words: 'I went' }, 'I went to the beach.', null)).toBeNull();
  });
  it('wrong: only what the review of the same answer found too', () => {
    expect(v({ result: 'wrong', words: 'see' }, 'Yesterday I see him.', [{ ...went, wrong: 'see', right: 'saw' }])).toBe('wrong');
    expect(v({ result: 'wrong', words: 'see' }, 'Yesterday I see him.')).toBeNull();
    // the same slip again, though "old" missed it
    expect(v({ result: 'no', words: '' }, 'Yesterday I go home.', [went])).toBe('wrong');
  });
  it('junk is nothing', () => {
    for (const raw of [undefined, null, 'right', [], { result: 'right' }, { result: 'yes', words: 'went' }]) expect(v(raw, 'I went.')).toBeNull();
  });
});

describe('the marks', () => {
  it('join over two machines; a dismissed correction takes its "wrong again" back', () => {
    const base = all(note('n-1', 9));
    const a = withMark(base, 'n-1', { at: NOW, ok: true, said: true });
    const b = withMark(base, 'n-1', { at: NOW + 5, ok: false });
    const m = mergeWritingNotes(a, b);
    expect(m).toEqual(mergeWritingNotes(b, a));
    expect(m.notes[0].back).toEqual([{ at: NOW, ok: true, said: true }, { at: NOW + 5, ok: false }]);
    expect(returnedBetween(m, NOW, NOW + DAY)).toEqual({ ok: 1, again: 1 });
    const later = mergeWritingNotes(m, all(note('n-9', 0, {}, { at: NOW + 5, gone: NOW + 9 })));
    expect(marksOf(later.notes[0], later)).toHaveLength(1);
    expect(returnedBetween(later, NOW, NOW + DAY)).toEqual({ ok: 1, again: 0 });
  });
});

describe('a message', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  const answer = (o: unknown) => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const ctx: ChatContext = { who: 'tess', name: 'Tess', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 0, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'noon', medium: 'face', place: 'at your cart', old };
  async function setup(born: number) {
    vi.resetModules();
    const config = await import('../ai/config');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    const store = await import('./store');
    const review = await import('../review/api');
    const { sendChatMessage } = await import('./send');
    const { heldTurns } = await import('./turns');
    store.addWritingNote(note('n-1', 9));
    review.recordReview('write:n-1', 'again', { ctx: 'practice', enrol: true, now: born });
    const card = () => review.readReviewStore(NOW).cards['write:n-1'];
    const say = (text: string, o: unknown) => {
      const calls = mockFetch(() => answer({ reaction: 'none', reply: 'Nice!', mood: 'happy', forgive: 'no', review: { mistakes: [], fixed: text }, memory: { notes: [], summary: '', story: '' }, photo: '', ...(o as object) }));
      return sendChatMessage(ctx, text, { now: () => NOW, turns: heldTurns() }).then((r) => ({ r, calls }));
    };
    return { store, review, card, say };
  }

  it('used rightly with the card due: one good review, the same as in Câu trong game; one request', async () => {
    const { store, review, card, say } = await setup(NOW - 9 * DAY);
    const same = review.readReviewStore(NOW).cards['write:n-1'];
    const { gradeAuto } = await import('../review/schedule');
    const { r, calls } = await say('I went to the beach.', { old: { result: 'right', words: 'I went' } });
    expect(calls).toHaveLength(1);
    expect(r.old).toEqual({ id: 'n-1', verdict: 'right' });
    expect(store.loadWritingNotes().notes[0].back).toEqual([{ at: NOW, ok: true, said: true }]);
    expect(card()).toMatchObject({ interval: gradeAuto(same, 'good', NOW).interval, due: gradeAuto(same, 'good', NOW).due, lastGrade: 'good' });
  });
  it('used rightly before the card is due: marked, the card does not move', async () => {
    const { review, card, say } = await setup(NOW - 9 * DAY);
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW - 1000 });
    const before = card();
    expect(before.due).toBeGreaterThan(NOW);
    await say('I went to the beach.', { old: { result: 'right', words: 'I went' } });
    expect(card()).toEqual(before);
  });
  it('made again: marked, the card is due now, without a lapse', async () => {
    const { store, review, card, say } = await setup(NOW - 9 * DAY);
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW - 1000 });
    const before = card();
    const { r } = await say('Yesterday I go home.', { review: { mistakes: [went], fixed: 'Yesterday I went home.' }, old: { result: 'wrong', words: 'go' } });
    expect(r.old?.verdict).toBe('wrong');
    expect(store.loadWritingNotes().notes.find((n) => n.id === 'n-1')?.back).toEqual([{ at: NOW, ok: false, said: true }]);
    expect(card()).toMatchObject({ due: NOW, interval: before.interval, ease: before.ease, lapses: before.lapses });
  });
  it('nothing about it in a goodbye', async () => {
    const { say } = await setup(NOW - 9 * DAY);
    const { r, calls } = await say('Bye, see you tomorrow!', { old: { result: 'right', words: 'see you' } });
    expect(JSON.stringify(calls[0].body)).not.toContain('QUIET THING');
    expect(r.old).toBeUndefined();
  });
});

describe('Nhắn tin: one a conversation', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  it('the same one while the messages go on, none after it came up, a new one after a pause', async () => {
    vi.resetModules();
    const store = await import('./store');
    const r = await import('./returningStore');
    store.addWritingNote(note('n-1', 5));
    store.addWritingNote(note('n-2', 6));
    const MIN = 60_000;
    expect(r.oldMistakeInThread('park', NOW, first)?.id).toBe('n-1');
    expect(r.oldMistakeInThread('park', NOW + 10 * MIN, () => 0.99)?.id).toBe('n-1');
    r.doneInThread('park');
    expect(r.oldMistakeInThread('park', NOW + 20 * MIN, first)).toBeNull();
    expect(r.oldMistakeInThread('park', NOW + 40 * MIN, first)).toBeNull();
    expect(r.oldMistakeInThread('park', NOW + 80 * MIN, first)).not.toBeNull();
    // another person: another conversation
    expect(r.oldMistakeInThread('square', NOW, first)).not.toBeNull();
  });
  it('a conversation already going when the page was loaded gets none', async () => {
    vi.resetModules();
    const store = await import('./store');
    const r = await import('./returningStore');
    store.addWritingNote(note('n-1', 5));
    store.appendMessages('park', [{ id: 'm-1', at: NOW - 60_000, from: 'me', text: 'Hi' }]);
    expect(r.oldMistakeInThread('park', NOW, first)).toBeNull();
  });
});
