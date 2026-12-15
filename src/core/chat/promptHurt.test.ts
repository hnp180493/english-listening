import { describe, expect, it } from 'vitest';
import { chatSystem, type ChatContext } from './prompt';

const CTX: ChatContext = { who: 'lily', name: 'Lily', persona: 'A florist.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'evening' };

describe('feelings in a reply', () => {
  it('one general rule: how a real person would feel decides the reply, no list of cases to match', () => {
    const s = chatSystem(CTX);
    expect(s).toMatch(/how a real person in your place/);
    expect(s).toMatch(/rarely undoes something that really hurt/);
    expect(s).not.toMatch(/wrong person/);
  });
});

describe('the review fix of a message', () => {
  it('is never the person\'s own reply, nor a text that has nothing of the learner\'s words', async () => {
    const { sanitizeChatTurn, isFixOf } = await import('./prompt');
    const reply = "Oh... well, that's a relief, I guess. For a second I thought I was losing my mind.";
    const text = "i'm sorry, wrong person";
    expect(isFixOf(reply, text, reply)).toBe(false);
    expect(isFixOf("Oh well, that's a relief I guess. 🥰 For a second I thought I was losing my mind.", text, reply)).toBe(false);
    expect(isFixOf("I'm sorry, wrong person.", text, reply)).toBe(true);
    expect(isFixOf('Hi', 'hi', reply)).toBe(true);
    const turn = sanitizeChatTurn({ reply, review: { mistakes: [], fixed: "Oh well, that's a relief I guess. For a second I thought I was losing my mind." } }, text);
    expect(turn?.review.fixed).toBe(text);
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
