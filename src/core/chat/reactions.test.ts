// Reactions and endings (docs/chat.md §14): what a model's answer may look like, streamed at any cut, and what is made of it;
// which messages always need words; the learner's reaction in the thread and through a merge.
import { describe, expect, it } from 'vitest';
import { CHAT_SCHEMA, chatSystem, sanitizeChatTurn, splitTurn, streamedReaction, streamedReply, type ChatContext } from './prompt';
import { closingOf, needsWords, pullReactionTag, readReaction, REACTIONS, wordlessFor } from './reactions';
import { mergeChatThreads, parseThreads, threadOf, withCleared, withMessages, withReaction } from './threads';
import type { ChatMsg } from './types';

const ends = (wordless: 'no' | 'react' | 'read', closing: 'bye' | 'ack' | null = null, photos = false) => ({ wordless, closing, photos });

/** Everything shown while `text` streams in, cut after every character. */
const frames = (text: string) => Array.from({ length: text.length + 1 }, (_, i) => streamedReply(text.slice(0, i)));
const whole = (text: string, said = 'ok bye', wordless: 'no' | 'react' | 'read' = 'react', closing: 'bye' | 'ack' | null = null, photos = false) => {
  const { reply, tail, reaction } = splitTurn(text);
  return sanitizeChatTurn({ ...(tail ?? {}), reaction, reply }, said, [], ends(wordless, closing, photos));
};

describe('an answer with a reaction', () => {
  it('the schema holds it first, with no empty name (Gemini refuses one)', () => {
    expect(Object.keys(CHAT_SCHEMA.properties as object).slice(0, 2)).toEqual(['reaction', 'reply']);
    expect((CHAT_SCHEMA.properties as Record<string, { enum?: string[] }>).reaction.enum).toEqual([...REACTIONS, 'none']);
  });

  it('text only, reaction and text, reaction only', () => {
    const j = (o: object) => JSON.stringify({ reaction: 'none', reply: '', mood: 'happy', ...o });
    expect(whole(j({ reply: 'Hi!' }))).toMatchObject({ reply: 'Hi!', reaction: null });
    expect(whole(j({ reply: 'Hi!', reaction: 'wow' }))).toMatchObject({ reply: 'Hi!', reaction: 'wow' });
    expect(whole(j({ reaction: 'heart' }))).toMatchObject({ reply: '', reaction: 'heart', mood: 'happy' });
    expect(frames(j({ reaction: 'heart' })).every((f) => f === '')).toBe(true);
    expect(streamedReaction('{"reaction": "hea')).toMatchObject({ reaction: null, empty: false });
    expect(streamedReaction('{"reaction": "heart", "reply": "')).toMatchObject({ reaction: 'heart', empty: false });
    expect(streamedReaction('{"reaction": "heart", "reply": ""')).toMatchObject({ reaction: 'heart', empty: true });
    // broken off after the reply: the reaction is still read
    expect(whole('{"reaction": "sad", "reply": "Oh no.", "mood": "sa')).toMatchObject({ reply: 'Oh no.', reaction: 'sad' });
  });

  it('nothing at all is an answer only from somebody cross; never where words are needed, never instead of a photo', () => {
    const none = '{"reaction":"none","reply":"","mood":"angry"}';
    expect(whole(none)).toBeNull();
    expect(whole(none, 'ok bye', 'read')).toMatchObject({ reply: '', reaction: null });
    expect(whole('{"reaction":"heart","reply":""}', 'ok bye', 'no')).toBeNull();
    expect(whole('{"reaction":"heart","reply":"","photo":"selfie at the shop"}', 'ok bye', 'react', null, true)).toBeNull();
    // (photos are off: the photo part means nothing)
    expect(whole('{"reaction":"heart","reply":"","photo":"none"}')).toMatchObject({ reply: '', reaction: 'heart' });
  });

  it('a goodbye that got "none" and no text is a 👍, from somebody cross left on read; anything else is no answer', () => {
    const none = '{"reaction":"none","reply":"","mood":"happy"}';
    expect(whole(none, 'good night', 'react', 'bye')).toMatchObject({ reply: '', reaction: 'like' });
    expect(whole(none, 'good night', 'read', 'bye')).toMatchObject({ reply: '', reaction: null });
    expect(whole(none, 'I went to the park')).toBeNull();
  });

  it('a name nobody knows is nothing, never a text', () => {
    expect(whole('{"reaction":"party-parrot","reply":"Yay"}')).toMatchObject({ reply: 'Yay', reaction: null });
    expect(whole('{"reaction":"party-parrot","reply":""}')).toMatchObject({ reply: '', reaction: 'like' });
    expect(whole('{"reaction":"party-parrot","reply":""}', 'ok bye', 'read')).toMatchObject({ reply: '', reaction: null });
    expect(['HEART', ' thumbs up ', '❤️', '👍🏽', 'haha'].map(readReaction)).toEqual(['heart', 'like', 'heart', 'like', 'laugh']);
    expect([null, 3, '', 'none', '🦜', 'constructor'].map(readReaction)).toEqual([null, null, null, null, null, null]);
  });

  it('a tag written into the text is taken out, at every cut of the stream, in JSON and in free text', () => {
    for (const tag of ['[reaction: heart]', '(reacts with ❤️)', '*reacted with a heart*', '<reaction>heart</reaction>', '{"reaction":"heart"}', '[reaction: heart']) {
      const free = `Night night.\n${tag}`;
      for (const f of frames(free)) expect('Night night.'.startsWith(f), `${tag}: ${f}`).toBe(true);
      expect(whole(free), tag).toMatchObject({ reply: 'Night night.', reaction: 'heart' });
      const json = JSON.stringify({ reply: `Night night. ${tag}`, mood: 'happy' });
      for (const f of frames(json)) expect('Night night.'.startsWith(f), `${tag}: ${f}`).toBe(true);
      expect(whole(json), tag).toMatchObject({ reply: 'Night night.', reaction: 'heart' });
    }
    for (const f of frames('Reaction: like\nSee you!')) expect('See you!'.startsWith(f), f).toBe(true);
    expect(whole('Reaction: like\nSee you!')).toMatchObject({ reply: 'See you!', reaction: 'like' });
    expect(whole('Good one! [reaction: banana]')).toMatchObject({ reply: 'Good one!', reaction: null });
    // ordinary brackets and words stay
    for (const t of ['Fine (really).', 'I overreacted, sorry.', 'Haha [Pip barks]', 'My reaction was priceless', 'That face! (reaction to the movie, I guess)', '*reacts to thunder*', '(React Native)', 'Reaction: priceless']) expect(pullReactionTag(t)).toEqual({ text: t, tag: null });
  });

  it('a text that is only one of the emoji is the reaction; where words are needed it stays a text', () => {
    expect(whole('{"reaction":"none","reply":"❤️"}')).toMatchObject({ reply: '', reaction: 'heart' });
    expect(whole('{"reaction":"none","reply":"❤️"}', 'do you love me', 'no')).toMatchObject({ reply: '❤️' });
    expect(whole('{"reaction":"none","reply":"❤️ you"}')).toMatchObject({ reply: '❤️ you', reaction: null });
    // with a photo it goes with the photo
    expect(whole('{"reaction":"none","reply":"😍","photo":"selfie at the shop"}', 'ok', 'react', null, true)).toMatchObject({ reply: '😍', reaction: null, photo: 'selfie at the shop' });
  });
});

describe('when a chat may end without a text', () => {
  const them: ChatMsg[] = [{ id: 'aaa-1', at: 1, from: 'them', text: 'Hi' }];
  it('a question, an apology, something heavy always get words', () => {
    for (const t of ['good night?', 'what are you doing', 'ok. do you miss me', 'so are you mad at me', 'when will you come', 'sorry, good night', 'my bad', 'i was wrong to say that', 'xin lỗi em', 'my dog died today', "i can't sleep", 'tell me about your day', 'Lily, how are you', 'Lily how is Pip', 'baby are you free tomorrow', 'i miss you, are you free tonight', 'i miss you are you free tonight', 'want to go out tonight', 'you okay', 'My grandma is sick', 'my dad is very ill', 'good night, do you miss me', 'free tonight']) {
      expect(needsWords(t), t).toBe(true);
      expect(wordlessFor(t, them, { mood: 'angry', strength: 3 }), t).toBe('no');
      expect(closingOf(t), t).toBeNull();
    }
    for (const t of ['ok', 'good night', 'what a day, good night', 'have a good night', 'thanks for today', 'when I get home I will sleep', 'okay, i have to back to work now, see you and pip later', 'ill be back', 'you too', 'i have you in my heart']) expect(needsWords(t), t).toBe(false);
  });
  it('the first message ever gets words; only somebody cross may leave it read', () => {
    expect(wordlessFor('good night', [])).toBe('no');
    expect(wordlessFor('good night', them)).toBe('react');
    expect(wordlessFor('good night', them, { mood: 'angry', strength: 1 })).toBe('react');
    expect(wordlessFor('good night', them, { mood: 'missing', strength: 3 })).toBe('react');
    expect(wordlessFor('good night', them, { mood: 'hurt', strength: 2 })).toBe('read');
    // never twice in a row with nothing
    const left: ChatMsg = { id: 'aaa-2', at: 2, from: 'me', text: 'hey', ended: 'hurt' };
    expect(wordlessFor('good night', [...them, left], { mood: 'hurt', strength: 2 })).toBe('react');
    expect(wordlessFor('good night', [...them, { ...left, react: { r: 'like', at: 3 } }], { mood: 'hurt', strength: 2 })).toBe('read');
  });
  it('knows a goodbye and a last word', () => {
    for (const t of ['okay, i have to back to work now, see you and pip later', 'Good night', 'bye bye', 'see you', 'gotta go, take care', 'I have to go to sleep', 'talk to you later', 'good night my love', 'ok i have to go now see you later', "i'm tired good night", 'I have to go home now', 'gotta get back to work', 'it was fun today, bye Lily', 'have a good night']) expect(closingOf(t), t).toBe('bye');
    for (const t of ['ok', 'Okay, thank you so much', 'haha', 'thanks ❤️']) expect(closingOf(t), t).toBe('ack');
    for (const t of ['I went to the park today', 'I have to go to the market tomorrow', 'I want to see you', 'okay I like that song', "i didn't sleep well last night", 'i have to go home because my mom is sick', 'i got back to work and my boss yelled at me', 'I should leave my job', 'take care of Pip for me', 'I want to talk to you later about us', 'good night, do you miss me', 'my mom said good night', 'bye, my boss yelled at me today']) expect(closingOf(t), t).toBeNull();
    // the answer to a question of theirs is no last word
    const asked: ChatMsg[] = [{ id: 'aaa-1', at: 1, from: 'them', text: 'Dinner at my place?' }, { id: 'aaa-2', at: 2, from: 'them', text: 'I made soup' }];
    for (const t of ['yes', 'sure', 'ok']) {
      expect(closingOf(t, asked), t).toBeNull();
      expect(closingOf(t, them), t).toBe('ack');
    }
    expect(closingOf('good night', asked)).toBe('bye');
  });
  it('the prompt says it last', () => {
    const ctx: ChatContext = { who: 'park', name: 'Lily', persona: 'x', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'evening' };
    const end = (wordless: 'no' | 'react' | 'read', closing: 'bye' | 'ack' | null) => chatSystem({ ...ctx, ending: { wordless, closing } }).split('\n').slice(-1)[0];
    expect(end('no', null)).toContain('must not be empty');
    expect(end('react', 'bye')).toMatch(/GOODBYE.*repeats none of their words/);
    expect(end('react', 'bye')).not.toContain('leave it read');
    expect(end('read', 'ack')).toContain('leave it read');
    expect(chatSystem({ ...ctx, ending: { wordless: 'no', closing: null } }, { since: 'today', recent: [] })).not.toContain('REACTIONS AND ENDINGS');
  });
});

describe("the learner's reaction in the thread", () => {
  const T0 = 1_800_000_000_000;
  const base = withMessages(parseThreads(null), 'park', [
    { id: 'aaa-1', at: T0, from: 'me', text: 'hi' },
    { id: 'aaa-2', at: T0 + 1, from: 'them', text: 'Hey', mood: 'happy' },
  ]);
  const of = (t: ReturnType<typeof parseThreads>) => threadOf(t, 'park').msgs.find((m) => m.id === 'aaa-2')?.react;

  it('is put on, changed, taken off by the same one; never on their own message; survives a save', () => {
    const a = withReaction(base, 'park', 'aaa-2', 'heart', T0 + 10);
    expect(of(a)).toEqual({ r: 'heart', at: T0 + 10 });
    // (a clock that runs behind still makes the later change the later one)
    const b = withReaction(a, 'park', 'aaa-2', 'laugh', T0 + 2);
    expect(of(b)).toEqual({ r: 'laugh', at: T0 + 11 });
    const c = withReaction(b, 'park', 'aaa-2', 'laugh', T0 + 20);
    expect(of(c)).toEqual({ r: '', at: T0 + 20 });
    expect(withReaction(base, 'park', 'aaa-2', '', T0 + 10)).toBe(base);
    expect(withReaction(base, 'park', 'aaa-1', 'heart', T0 + 10)).toBe(base);
    expect(withReaction(base, 'cafe', 'aaa-2', 'heart', T0 + 10)).toBe(base);
    expect(parseThreads(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });

  it('two machines: the later change wins both ways round, one taken off does not come back, a cleared chat stays cleared', () => {
    const heart = withReaction(base, 'park', 'aaa-2', 'heart', T0 + 10);
    const like = withReaction(base, 'park', 'aaa-2', 'like', T0 + 30);
    const off = withReaction(heart, 'park', 'aaa-2', 'heart', T0 + 20);
    for (const [x, y, r] of [[heart, like, 'like'], [heart, off, ''], [off, like, 'like'], [heart, base, 'heart']] as const) {
      expect(of(mergeChatThreads(x, y))?.r).toBe(r);
      expect(mergeChatThreads(x, y)).toEqual(mergeChatThreads(y, x));
      expect(mergeChatThreads(mergeChatThreads(x, y), y)).toEqual(mergeChatThreads(x, y));
    }
    const cleared = withCleared(base, 'park', T0 + 5);
    expect(threadOf(mergeChatThreads(cleared, like), 'park')).toEqual({ msgs: [], cleared: T0 + 5 });
  });

  it('old threads load as they were; broken values are dropped', () => {
    expect(parseThreads(JSON.parse(JSON.stringify(base)))).toEqual(base);
    const bad = (o: object) => parseThreads({ threads: { park: { msgs: [{ id: 'aaa-9', at: T0, from: 'me', text: 'x', ...o }] } } }).threads.park.msgs[0];
    for (const o of [{ react: 'heart' }, { react: { r: 'party', at: 3 } }, { react: { r: 'heart' } }, { ended: 'nope' }]) expect(bad(o)).toEqual({ id: 'aaa-9', at: T0, from: 'me', text: 'x' });
    expect(bad({ ended: 'sad', react: { r: 'heart', at: 3 } })).toMatchObject({ ended: 'sad', react: { r: 'heart', at: 3 } });
  });
});
