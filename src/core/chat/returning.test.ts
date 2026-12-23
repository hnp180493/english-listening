// Old mistakes come back (docs/chat.md §19): which one, what the prompt says, which verdict is believed, and what it does to
// the note and its card. A fake key and a mocked fetch.
import { fragmentOf } from './returning';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, stubStorage } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
import { mergeWritingNotes, withMark } from './notes';
import { chatSystem, type ChatContext } from './prompt';
import { REVIEW_SCHEMA, reviewSchema, reviewSystem, type ReviewAsk } from './reviewPrompt';
import { chanceAfter, chanceNow, literalForm, marksOf, oldVerdict, pickOldMistake, returnedBetween, type OldMistake } from './returning';
import type { ChatMistake, WritingNote, WritingNotes } from './types';

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 22, 10).getTime();
const went: ChatMistake = { wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: '' };
const note = (id: string, days: number, m: Partial<ChatMistake> = {}, over: Partial<WritingNote> = {}): WritingNote => ({ id, at: NOW - days * DAY, who: 'park', text: 'I go to the park yesterday', fixed: 'I went to the park yesterday', mistakes: [{ ...went, ...m }], ...over });
const all = (...notes: WritingNote[]): WritingNotes => ({ version: 1, notes });
const none = new Set<string>();
const first = () => 0;
const old: OldMistake = { id: 'n-1', wrong: 'go', right: 'went', cat: 'tense' };

describe('which one comes back', () => {
  it('a real error of the last weeks; not a suggestion, a spelling, a dismissed one, or one of today', () => {
    expect(pickOldMistake(all(note('n-1', 5)), none, NOW, first)).toEqual({ id: 'n-1', wrong: 'go', right: 'went', cat: 'tense' });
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
  it('not one practised today, nor one whose slip was made again today in another message', () => {
    expect(pickOldMistake(all(note('n-1', 5)), new Set(['n-1']), NOW, first, new Set(['n-1']))).toBeNull();
    expect(pickOldMistake(all(note('n-1', 5), note('n-2', 0)), none, NOW, first)).toBeNull();
  });
  it('only the changed words and one on each side leave the note, never a name or a word that is not an everyday one', () => {
    const names = new Set(['max', 'lily']);
    const of = (wrong: string, right: string) => pickOldMistake(all(note('n-1', 5, { wrong, right })), none, NOW, first, none, names);
    const sent = (wrong: string, right: string) => fragmentOf({ ...went, wrong, right }, names);
    for (const [w, r, a, b] of [
      ['I kiss Max', 'I kissed Max', 'I kiss', 'I kissed'],
      ['i meet linh', 'i met linh', 'I meet', 'I met'],
      ['I meet Will', 'I met Will', 'I meet', 'I met'],
      ['go to Hanoi', 'went to Hanoi', 'go to', 'went to'],
      ['When my mother die in hospital', 'When my mother died in hospital', '', ''],
      ['I tell him that I hate', 'I told him that I hate', 'I tell him', 'I told him'],
    ]) expect(sent(w, r), w).toEqual(a ? { wrong: a, right: b } : null);
    // the change is itself a name, a word nobody can stand behind, or too long; or a small word with nothing beside it
    for (const [w, r] of [['linh', 'Linh'], ['meet lin', 'meet linh'], ['May', 'Will'], ['the max', 'max'], ['chlamydia', 'the chlamydia'], ['I tell him that I love', 'he said to me she was sick'], ['in Hanoi', 'at Hanoi']]) expect(sent(w, r), w).toBeNull();
    expect(of('in May', 'on May')).toBeNull();
    expect(of('in Monday', 'on Monday')).toEqual({ id: 'n-1', wrong: 'in Monday', right: 'on Monday', cat: 'tense' });
  });
});

describe('the prompt', () => {
  const ctx: ChatContext = { who: 'park', name: 'Lily', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 0, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'noon' };
  const ask: ReviewAsk = { you: 'Nam', name: 'Lily', text: 'I went out', before: [] };
  it('the person has it quietly, by text and face to face; the judgement is in the review alone', () => {
    for (const c of [ctx, { ...ctx, medium: 'face' as const, place: 'at the cart' }]) {
      expect(chatSystem({ ...c, old })).toContain('ONE QUIET THING');
      expect(chatSystem({ ...c, old })).toContain('never write it into "memory"');
      expect(chatSystem({ ...c, old })).not.toContain('"old"');
      expect(chatSystem({ ...c, old, oldQuiet: true })).toBe(chatSystem(c));
    }
    expect(reviewSystem({ ...ask, old })).toContain('ALSO ("old")');
    expect(reviewSystem(ask)).not.toContain('"old"');
    expect(reviewSchema({})).toBe(REVIEW_SCHEMA);
    expect(Object.keys(reviewSchema({ old }).properties)).toEqual(['fixed', 'mistakes', 'old']);
  });
  it('what is sent of it is the two fragments', () => {
    const picked = pickOldMistake(all(note('n-1', 5, {}, { text: 'I go with Max to the secret house', fixed: 'I went with Max to the secret house' })), none, NOW, first)!;
    expect(chatSystem({ ...ctx, old: picked }) + reviewSystem({ ...ask, old: picked })).not.toMatch(/secret house/);
  });
  it('is told for two answers; the message after them is still looked at, then it is over', () => {
    let c = { old: old as OldMistake | null, hints: 0 };
    const seen = [];
    for (let i = 0; i < 4; i++) {
      seen.push(chanceNow(c));
      c = chanceAfter(c, true);
    }
    expect(seen).toEqual([{ old }, { old }, { old, oldQuiet: true }, {}]);
    // (left out of a message: it does not count)
    expect(chanceAfter({ old, hints: 1 }, false)).toEqual({ old, hints: 1 });
  });
  it('is never in a text they write first', () => {
    expect(chatSystem({ ...ctx, old }, { since: 'yesterday', recent: [] })).not.toMatch(/QUIET THING|"old"/);
  });
});

describe('the verdict', () => {
  const v = (raw: unknown, text: string, mistakes: ChatMistake[] | null = [], theirs = 'How was your weekend?', o = old) => oldVerdict(o, raw, text, mistakes, theirs);
  const monday: OldMistake = { id: 'n-1', wrong: 'in Monday', right: 'on Monday', cat: 'preposition' };
  const drink: OldMistake = { id: 'n-1', wrong: 'want drink', right: 'want to drink', cat: 'grammar' };
  it('right: the corrected form itself is there', () => {
    expect(v({ result: 'right', words: 'I went' }, 'I went to the beach.')).toBe('right');
    expect(v({ result: 'right', words: 'on Monday' }, 'I saw him on Monday.', [], '', monday)).toBe('right');
    expect(v({ result: 'right', words: 'I want to drink' }, 'I want to drink tea.', [], '', drink)).toBe('right');
  });
  it('seen: the same structure in other words is only the AI\'s word for it', () => {
    expect(v({ result: 'right', words: 'on the bus' }, 'I saw him on the bus.', [], '', monday)).toBe('seen');
    expect(v({ result: 'right', words: 'I saw' }, 'I saw him.')).toBe('seen');
    expect(v({ result: 'right', words: 'want to eat' }, 'I want to eat.', [], '', drink)).toBe('seen');
  });
  it('a slip elsewhere takes nothing away; one on those words does, and so does the wrong form', () => {
    expect(v({ result: 'right', words: 'I went' }, 'I went to the park and I see a bear.', [{ ...went, wrong: 'see', right: 'saw' }])).toBe('right');
    expect(v({ result: 'right', words: 'I went' }, 'I went at the park.', [{ ...went, wrong: 'went at', right: 'went to', cat: 'preposition' }])).toBeNull();
    expect(v({ result: 'right', words: 'I went' }, 'I went out, then I go home.')).not.toBe('right');
    expect(v({ result: 'right', words: 'go' }, 'I go there.')).toBeNull();
  });
  it('an echo, words that are not there, a review without a verdict: nothing', () => {
    expect(v({ result: 'right', words: 'went' }, 'I went to the beach.', [], 'I went home early. You?')).toBeNull();
    expect(v({ result: 'right', words: 'I saw' }, 'I went to the beach.')).toBeNull();
    expect(v({ result: 'right', words: 'I went' }, 'I went to the beach.', null)).toBeNull();
  });
  it('what would prove it: the changed word, or the whole fragment when that is a small one, or nothing', () => {
    expect(literalForm(old)).toEqual(['went']);
    expect(literalForm(monday)).toEqual(['on', 'monday']);
    expect(literalForm({ wrong: 'in', right: 'on' })).toBeNull();
  });
  it('wrong: only what the review found too', () => {
    // another slip of the same kind is not this one
    expect(v({ result: 'wrong', words: 'see' }, 'Yesterday I see him.', [{ ...went, wrong: 'see', right: 'saw' }])).toBeNull();
    expect(v({ result: 'wrong', words: 'in the table' }, 'It is in the table.', [{ ...went, wrong: 'in the table', right: 'on the table', cat: 'preposition' }], '', monday)).toBeNull();
    // the same corrected form, missed in another way or with other words round it
    expect(v({ result: 'wrong', words: 'goed' }, 'Yesterday I goed home.', [{ ...went, wrong: 'goed', right: 'went' }])).toBe('wrong');
    expect(v({ result: 'no', words: '' }, 'We go there last week.', [{ ...went, wrong: 'We go there', right: 'We went there' }])).toBe('wrong');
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
    expect(returnedBetween(m, NOW, NOW + DAY)).toEqual({ ok: 1, seen: 0, again: 1 });
    const later = mergeWritingNotes(m, all(note('n-9', 0, {}, { at: NOW + 5, gone: NOW + 9 })));
    expect(marksOf(later.notes[0], later)).toHaveLength(1);
    expect(returnedBetween(later, NOW, NOW + DAY)).toEqual({ ok: 1, seen: 0, again: 0 });
  });
});

describe('a message', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  const answer = (o: unknown) => new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  const ctx: ChatContext = { who: 'tess', name: 'Tess', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 0, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'noon', medium: 'face', place: 'at your cart', old };
  async function setup(n: WritingNote = note('n-1', 9)) {
    vi.resetModules();
    const config = await import('../ai/config');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    const store = await import('./store');
    const review = await import('../review/api');
    const { sendChatMessage } = await import('./send');
    const { heldTurns } = await import('./turns');
    store.addWritingNote(n);
    review.recordReview('write:n-1', 'again', { ctx: 'practice', enrol: true, now: n.at });
    const card = () => review.readReviewStore(NOW).cards['write:n-1'];
    const marks = () => store.loadWritingNotes().notes.find((x) => x.id === 'n-1')?.back;
    const say = async (text: string, found: object, over: Partial<ChatContext> = {}, at = NOW) => {
      const calls = mockChat(() => answer({ reaction: 'none', reply: 'Nice!', mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '' }), () => answer({ fixed: text, mistakes: [], ...found }));
      const r = await sendChatMessage({ ...ctx, ...over }, text, { now: () => at, turns: heldTurns() });
      return { r, x: await r.reviewed, calls };
    };
    return { store, review, card, marks, say };
  }
  const RIGHT = { old: { result: 'right', words: 'I went' } };
  const AGAIN = { fixed: 'Yesterday I went home.', mistakes: [went], old: { result: 'wrong', words: 'go' } };

  it('used rightly with the card due: one good review, the same as in Câu trong game; no third request', async () => {
    const { card, marks, say } = await setup();
    const same = card();
    const { gradeAuto } = await import('../review/schedule');
    const { x, calls } = await say('I went to the beach.', RIGHT);
    expect([calls.turns.length, calls.reviews.length]).toEqual([1, 1]);
    expect(x.old).toEqual({ id: 'n-1', verdict: 'right', back: false });
    expect(marks()).toEqual([{ at: NOW, ok: true, said: true }]);
    expect(card()).toMatchObject({ interval: gradeAuto(same, 'good', NOW).interval, due: gradeAuto(same, 'good', NOW).due, lastGrade: 'good' });
  });
  it('only the AI saw it: marked as that, no grade', async () => {
    const { card, marks, say } = await setup();
    const before = card();
    const { x } = await say('I saw him there.', { old: { result: 'right', words: 'I saw' } });
    expect(x.old?.verdict).toBe('seen');
    expect(marks()).toEqual([{ at: NOW, ok: true, said: true, ai: true }]);
    expect(card()).toEqual(before);
  });
  it('one right use does not grade a sentence with two errors in it', async () => {
    const { card, marks, say } = await setup(note('n-1', 9, {}, { mistakes: [went, { ...went, wrong: 'to park', right: 'to the park', cat: 'article' }] }));
    const before = card();
    await say('I went to the beach.', RIGHT);
    expect(marks()).toHaveLength(1);
    expect(card()).toEqual(before);
  });
  it('used rightly before the card is due: marked, the card does not move', async () => {
    const { review, card, marks, say } = await setup();
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW - 2 * DAY });
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW - DAY });
    const before = card();
    expect(before.due).toBeGreaterThan(NOW);
    await say('I went to the beach.', RIGHT);
    expect(marks()).toHaveLength(1);
    expect(card()).toEqual(before);
  });
  it('made again, the card not due: due now, without a lapse', async () => {
    const { review, card, marks, say } = await setup();
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW - 1000 });
    const before = card();
    const { x } = await say('Yesterday I go home.', AGAIN);
    expect(x.old).toEqual({ id: 'n-1', verdict: 'wrong', back: true });
    expect(marks()).toEqual([{ at: NOW, ok: false, said: true }]);
    expect(card()).toMatchObject({ due: NOW, interval: before.interval, ease: before.ease, lapses: before.lapses });
  });
  it('made again, the card due and learned: the lapse of an ordinary miss, no softer', async () => {
    const { review, card, say } = await setup();
    let at = NOW - 9 * DAY;
    for (let i = 0; i < 4; i++) {
      at = Math.max(at + 1000, card().due);
      if (at >= NOW) break;
      review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: at });
    }
    const later = card().due + 60_000;
    const before = card();
    expect(before.interval).toBeGreaterThanOrEqual(1);
    const { applyReview } = await import('../review/schedule');
    const miss = applyReview(before, 'write:n-1', 'again', { ctx: 'practice', enrol: true, enrolLeft: 9, now: later });
    expect(miss.reason).toBe('lapsed');
    await say('Yesterday I go home.', AGAIN, {}, later);
    expect(card()).toEqual(miss.card);
  });
  it('a suspended card, or a note that is no card: marked, nothing made due and nothing promised', async () => {
    const { review, card, marks, say } = await setup();
    review.suspendCard('write:n-1', true);
    const { x } = await say('Yesterday I go home.', AGAIN);
    expect(x.old).toEqual({ id: 'n-1', verdict: 'wrong', back: false });
    expect(marks()).toHaveLength(1);
    expect(card()?.suspended).toBe(true);
  });
  it('wrong with one person, right with another the same day: not graded good', async () => {
    const { card, marks, say } = await setup();
    await say('Yesterday I go home.', AGAIN);
    const after = card();
    const { x } = await say('I went to the beach.', RIGHT, { who: 'park', name: 'Lily', medium: 'text' }, NOW + 60_000);
    expect(x.old).toBeUndefined();
    expect(marks()).toEqual([{ at: NOW, ok: false, said: true }]);
    expect(card()).toEqual(after);
  });
  it('a card practised since it was picked is not graded once more', async () => {
    const { review, card, marks, say } = await setup();
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW - 1000 });
    const before = card();
    await say('I went to the beach.', RIGHT);
    expect(marks()).toBeUndefined();
    expect(card()).toEqual(before);
  });
  it("the repeat's own card takes no place from the new mistake of the same message", async () => {
    const { store, review, say } = await setup();
    const { WRITE_ENROL_PER_DAY } = await import('./notes');
    // (the old note never got a card; the day has one place left)
    store.addWritingNote({ ...note('n-0', 8), id: 'n-0' });
    for (let i = 1; i < WRITE_ENROL_PER_DAY; i++) {
      store.addWritingNote({ ...note('x', 0, { wrong: `a${i}`, right: `b${i}` }), id: `new-${i}`, at: NOW - i });
      review.recordReview(`write:new-${i}`, 'again', { ctx: 'practice', enrol: true, now: NOW - i });
    }
    const { x } = await say('Yesterday I go home.', AGAIN, { old: { ...old, id: 'n-0' } });
    expect(x.enrolled).toBe(true);
    expect(review.readReviewStore(NOW).cards['write:n-0']).toMatchObject({ due: NOW });
    const { mayEnrol } = await import('./notes');
    const { writeCardBirths } = await import('./review');
    expect(writeCardBirths(NOW).filter((t) => t > NOW - DAY)).toHaveLength(WRITE_ENROL_PER_DAY);
    expect(mayEnrol(note('n-2', 0), writeCardBirths(NOW), NOW)).toBe(false);
  });
  it('two reviews that land in the other order: a mistake among them brings the card round again either way', async () => {
    const run = async (late: boolean) => {
      stubStorage();
      const { review, card, marks } = await setup();
      const open: (() => void)[] = [];
      const bodies = [AGAIN, { fixed: 'I went to the beach.', mistakes: [], ...RIGHT }];
      let k = 0;
      mockChat(() => answer({ reaction: 'none', reply: 'Nice!', mood: 'happy', forgive: 'no', memory: { notes: [], summary: '', story: '' }, photo: '' }), () => {
        const o = bodies[k++];
        return new Promise<Response>((r) => open.push(() => r(answer(o))));
      });
      const { sendChatMessage } = await import('./send');
      const { heldTurns } = await import('./turns');
      const turns = heldTurns();
      const one = await sendChatMessage(ctx, 'Yesterday I go home.', { now: () => NOW, turns });
      const two = await sendChatMessage(ctx, 'I went to the beach.', { now: () => NOW + 60_000, turns });
      await vi.waitFor(() => expect(open).toHaveLength(2));
      const both = [one, two];
      for (const i of late ? [1, 0] : [0, 1]) {
        open[i]();
        await both[i].reviewed;
      }
      return { marks: marks()?.map((b) => b.ok), grades: card().lapses ?? 0, due: card().due <= NOW + DAY, seen: review.readReviewStore(NOW).cards['write:n-1'].lastGrade };
    };
    const [asSaid, late] = [await run(false), await run(true)];
    // (a right use after a wrong one the same day is no sign; the wrong one still counts when its review is the late one)
    expect(asSaid.marks).toEqual([false]);
    expect(late.marks).toEqual([false, true]);
    // either way the sentence comes round again
    expect([asSaid, late].map(({ grades, due, seen }) => ({ grades, due, seen }))).toEqual(Array(2).fill({ grades: 0, due: true, seen: 'again' }));
  });
  it('nothing about it in a goodbye, nor with somebody who is cross or badly hurt', async () => {
    const { marks, say } = await setup();
    const bye = await say('Bye, see you tomorrow!', { old: { result: 'right', words: 'see you' } });
    const cross = await say('I went to the beach.', RIGHT, { feeling: { mood: 'jealous', strength: 1, why: null, reason: '', fix: null } as unknown as ChatContext['feeling'] });
    const feel = (mood: string, strength: number) => ({ feeling: { mood, strength, because: 'b', temper: 'soft', mend: false } as ChatContext['feeling'] });
    const hurt = [];
    for (const [mood, n] of [['heartbroken', 3], ['heartbroken', 2], ['sad', 3], ['angry', 1], ['hurt', 1], ['sulking', 1]] as const) hurt.push(await say('I went to the beach.', RIGHT, feel(mood, n)));
    for (const { r, x, calls } of [bye, cross, ...hurt]) {
      expect(JSON.stringify([calls.turns[0].body, calls.reviews[0].body])).not.toMatch(/QUIET THING|ALSO \(/);
      expect([r.old, x.old]).toEqual([false, undefined]);
    }
    expect(marks()).toBeUndefined();
    // a little sad is no reason
    expect((await say('I went to the beach.', RIGHT, feel('sad', 1))).r.old).toBe(true);
  });
});

describe('Nhắn tin: one a conversation', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());
  const MIN = 60_000;
  async function load() {
    vi.resetModules();
    return { store: await import('./store'), r: await import('./returningStore'), review: await import('../review/api') };
  }
  it('the same one while the messages go on, none after it came up, a new one after a pause', async () => {
    const { store, r } = await load();
    store.addWritingNote(note('n-1', 5));
    store.addWritingNote(note('n-2', 6, { wrong: 'eat', right: 'ate' }));
    const id = (who: string, at: number, rnd = first) => r.oldChanceInThread(who, at, rnd).old?.id;
    expect(id('park', NOW)).toBe('n-1');
    expect(id('park', NOW + 10 * MIN, () => 0.99)).toBe('n-1');
    r.doneInThread('park');
    expect(id('park', NOW + 20 * MIN)).toBeUndefined();
    expect(id('park', NOW + 40 * MIN)).toBeUndefined();
    expect(id('park', NOW + 80 * MIN)).toBe('n-1');
    // another person: another conversation
    expect(id('square', NOW)).toBe('n-1');
  });
  it('a conversation already going when the page was loaded gets none; one they began by a text of theirs gets one', async () => {
    const { store, r } = await load();
    store.addWritingNote(note('n-1', 5));
    store.appendMessages('park', [{ id: 'm-1', at: NOW - MIN, from: 'me', text: 'Hi' }]);
    store.appendMessages('square', [{ id: 'm-2', at: NOW - MIN, from: 'them', text: 'Are you up?' }]);
    expect(r.oldChanceInThread('park', NOW, first).old).toBeNull();
    expect(r.oldChanceInThread('square', NOW, first).old?.id).toBe('n-1');
    // (said an hour ago, placed after a message of a machine that is three hours ahead)
    store.appendMessages('cafe', [{ id: 'm-3', at: NOW + 180 * MIN, from: 'them', text: 'Hi' }]);
    store.appendMessages('cafe', [{ id: 'm-4', at: NOW - 60 * MIN, from: 'me', text: 'Hey' }]);
    expect(r.oldChanceInThread('cafe', NOW, first).old?.id).toBe('n-1');
  });
  it('one dismissed or practised in the middle of it is dropped; after the pause it is picked again', async () => {
    const { store, r, review } = await load();
    store.addWritingNote(note('n-1', 5));
    review.recordReview('write:n-1', 'again', { ctx: 'practice', enrol: true, now: NOW - 5 * DAY });
    expect(r.oldChanceInThread('park', NOW, first).old?.id).toBe('n-1');
    review.recordReview('write:n-1', 'good', { ctx: 'practice', enrol: false, now: NOW + MIN });
    expect(r.oldChanceInThread('park', NOW + 2 * MIN, first).old).toBeNull();
    store.addWritingNote(note('n-3', 4, { wrong: 'eat', right: 'ate' }));
    expect(r.oldChanceInThread('square', NOW, first).old?.id).toBe('n-3');
    store.dismissWritingNote('n-3');
    expect(r.oldChanceInThread('square', NOW + MIN, first).old).toBeNull();
  });
  it('two answers with it and no verdict: dropped', async () => {
    const { store, r } = await load();
    store.addWritingNote(note('n-1', 5));
    r.oldChanceInThread('park', NOW, first);
    for (let i = 0; i < 3; i++) r.chanceUsed('park', true);
    expect(r.oldChanceInThread('park', NOW + MIN, first).old).toBeNull();
  });
});
