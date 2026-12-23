import { describe, expect, it } from 'vitest';
import { chatSystem, wornOut, type ChatContext } from './prompt';
import type { ChatMsg } from './types';

const CTX: ChatContext = { who: 'lily', name: 'Lily', persona: 'A florist.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'evening' };

describe('feelings in a reply', () => {
  it('one general rule: how a real person would feel decides the reply, no list of cases to match', () => {
    const s = chatSystem(CTX);
    expect(s).toMatch(/how a real person in your place/);
    expect(s).toMatch(/rarely undoes something that really hurt/);
    expect(s).not.toMatch(/wrong person/);
  });
});

describe('what the person keeps saying (owner 2026-12-16: "she needs space one billion times")', () => {
  const chat = (...texts: string[]): ChatMsg[] => texts.map((text, i) => ({ id: `m${i}`, at: i, from: i % 2 ? 'me' : 'them', text }));
  const lily = chat("Karn, I've been thinking about us. I still need space, so please don't come by.", 'Do you know Zoe?', 'Yes, I know Zoe from the cinema. Why do you ask, Karn? I need some space.', 'Do you know about our relationship?', "I know we were dating, Karn, but I'm not okay with it. Please stop asking me about us right now.");

  it('is told to the model last, whatever it is, with the name called every time', () => {
    const worn = wornOut(lily, 'Karn');
    expect(worn.said).toContain('need space');
    expect(worn.name).toBe(true);
    const s = chatSystem({ ...CTX, player: { name: 'Karn', gender: 'male' }, worn });
    expect(s.slice(s.lastIndexOf('BEFORE YOU WRITE'))).toMatch(/"need space".*Leave it out this time/s);
    expect(wornOut(chat('The roses came in.', 'a', 'My roses came in late today.'), 'Karn').said).toContain('roses came');
  });

  it('nothing said twice, nothing added', () => {
    expect(wornOut(chat('Hi there!', 'a', 'Busy day at the shop.'), 'Karn')).toEqual({ said: [], name: false });
    expect(chatSystem({ ...CTX, worn: { said: [], name: false } })).toBe(chatSystem(CTX));
  });
});

describe('the review fix of a message', () => {
  it('is never the person\'s own reply, nor a text that has nothing of the learner\'s words', async () => {
    const { sanitizeReview, isFixOf } = await import('./reviewPrompt');
    const reply = "Oh... well, that's a relief, I guess. For a second I thought I was losing my mind.";
    const text = "i'm sorry, wrong person";
    expect(isFixOf(reply, text, reply)).toBe(false);
    expect(isFixOf("Oh well, that's a relief I guess. 🥰 For a second I thought I was losing my mind.", text, reply)).toBe(false);
    expect(isFixOf("I'm sorry, wrong person.", text, reply)).toBe(true);
    expect(isFixOf('Hi', 'hi', reply)).toBe(true);
    const r = sanitizeReview({ mistakes: [], fixed: "Oh well, that's a relief I guess. For a second I thought I was losing my mind." }, text, reply);
    expect(r?.fixed).toBe(text);
  });
});

describe('a short message put right with a contraction', () => {
  it.each([
    ['I am go home', "I'm going home.", 'go', 'going'],
    ['She is cook rice', "She's cooking rice.", 'cook', 'cooking'],
    ['We are wait you', "We're waiting for you.", 'wait', 'waiting for'],
    ['I have went there', "I've been there.", 'went', 'been'],
  ])('%s → %s keeps its mistake', async (text, fixed, wrong, right) => {
    const { sanitizeReview } = await import('./reviewPrompt');
    const r = sanitizeReview({ mistakes: [{ wrong, right, cat: 'tense', kind: 'error', why: 'Sai dạng động từ.' }], fixed }, text, 'Where are you?');
    expect(r?.fixed).toBe(fixed);
    expect(r?.mistakes.map((m) => m.right)).toEqual([right]);
  });
});

describe('a JSON answer streamed', () => {
  it('shows only the reply as it comes, escapes read, half an escape held back', async () => {
    const { streamedReply, splitTurn } = await import('./prompt');
    expect(streamedReply('{"re')).toBe('');
    expect(streamedReply('{"reply": "Hi \\"you\\"')).toBe('Hi "you"');
    expect(streamedReply('{"reply": "Line\\nTwo \\u00e9')).toBe('Line\nTwo é');
    expect(streamedReply('{"reply": "Wait\\')).toBe('Wait');
    expect(streamedReply('{"reply": "Done.", "mood": "happy"')).toBe('Done.');
    expect(streamedReply('```json\n{"reply": "Fenced')).toBe('Fenced');
    expect(streamedReply('Plain text\n@@REVIEW@@\n{"mood":"happy"}')).toBe('Plain text');
    const t = splitTurn('{"reply": "Hi!", "mood": "pout", "review": {"mistakes": [], "fixed": "hey"}, "memory": {"notes": [], "summary": ""}, "photo": ""}');
    expect(t.reply).toBe('Hi!');
    expect(t.tail).toEqual({ mood: 'pout', review: { mistakes: [], fixed: 'hey' }, memory: { notes: [], summary: '' }, photo: '' });
  });
});

describe('reading closely', () => {
  it('asks to read every word of their message, what they call you included, not just the gist', async () => {
    const { chatSystem } = await import('./prompt');
    const s = chatSystem({ who: 'lily', name: 'Lily', persona: 'A florist.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening' });
    expect(s).toMatch(/every word, not just the gist, including what they call you/);
    // no copies of a note, feelings that fade, no repeating its own words (owner 2026-12-16: "lặp từ need some space nhiều vậy? … không hết giận được không?")
    expect(s).toMatch(/Each thing is remembered ONCE/);
    expect(s).toMatch(/Feelings fade with time/);
    expect(s).toMatch(/Never reuse the words or phrases of your own last replies/);
  });
});
