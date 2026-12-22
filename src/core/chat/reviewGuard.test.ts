import { describe, expect, it } from 'vitest';
import { chatSystem, sanitizeChatTurn, type ChatContext } from './prompt';
import { changesWho, isRejected, rejectedFixes, undoPersonSwaps } from './reviewGuard';
import type { ChatMistake, WritingNote } from './types';

const mk = (wrong: string, right: string, cat = 'word-choice', kind = 'error', why = 'x'): ChatMistake => ({ wrong, right, cat, kind, why }) as ChatMistake;

/** One answer of the model, as a fixture: what the review said about `text`. */
const review = (text: string, fixed: string, mistakes: ChatMistake[], rejected: Parameters<typeof sanitizeChatTurn>[2] = []) =>
  sanitizeChatTurn({ reply: 'Okay!', mood: 'happy', review: { fixed, mistakes } }, text, rejected)!.review;

describe('a change of who they mean is never a correction', () => {
  it('the owner\'s case (2026-12-19): "let him sleep on my feet" is left alone', () => {
    const r = review('let him sleep on my feet', 'Let him sleep on your feet.', [mk('let him sleep on my feet', 'let him sleep on your feet', 'word-choice', 'style', 'The feet belong to you, so it must be "your feet".')]);
    expect(r.mistakes).toEqual([]);
    expect(r.fixed).toBe('let him sleep on my feet');
  });

  // fixtures: what a model has been seen to answer, or could; [their message, the model's fix, its mistakes, mistakes kept]
  const cases: [string, string, ChatMistake[], string[]][] = [
    ['can I borrow your car', 'Can I borrow my car?', [mk('your car', 'my car')], []],
    ['tell him I said hi', 'Tell her I said hi.', [mk('him', 'her')], []],
    ['my sister is sick, he stay home', 'My sister is sick, she stays home.', [mk('he', 'she', 'grammar'), mk('stay', 'stays', 'agreement')], ['she', 'stays']],
    ['let it sleep', 'Let him sleep.', [mk('it', 'him')], []],
    ['I like she', 'I like her.', [mk('she', 'her', 'grammar')], ['her']],
    ['me and him went to the park', 'He and I went to the park.', [mk('me and him', 'he and I', 'grammar')], ['he and I']],
    ['its raining', "It's raining.", [mk('its', "it's", 'spelling')], ["it's"]],
    ['him sleeps on my feet', 'He sleeps on your feet.', [mk('him sleeps on my feet', 'he sleeps on your feet', 'grammar')], ['he sleeps on my feet']],
    ['I go to park yesterday', 'I went to the park yesterday.', [mk('go', 'went', 'tense'), mk('to park', 'to the park', 'article')], ['went', 'to the park']],
    ['see you tomorrow', 'See you tomorrow.', [mk('see', 'See', 'spelling')], []],
  ];
  for (const [text, fixed, mistakes, kept] of cases) {
    it(`"${text}"`, () => expect(review(text, fixed, mistakes).mistakes.map((m) => m.right)).toEqual(kept));
  }

  it('the fix keeps their pronouns and the rest of the change', () => {
    expect(undoPersonSwaps('He sleeps on your feet.', 'him sleeps on my feet')).toBe('He sleeps on my feet.');
    expect(undoPersonSwaps('Can you come with us?', 'can I come with you')).toBe('Can I come with you?');
    expect(undoPersonSwaps('I went to the park with my dog.', 'I go to park with my dog')).toBe('I went to the park with my dog.');
  });

  it('he ↔ she only when the message says who it is about', () => {
    expect(changesWho('he', 'she', 'he is late')).toBe(true);
    expect(changesWho('he', 'she', 'my mom said he is late')).toBe(false);
    expect(changesWho('her', 'him', 'my brother, I told her')).toBe(false);
    expect(changesWho('my', 'your', 'my sister')).toBe(true);
    expect(changesWho('she', 'her', 'I like she')).toBe(false);
    expect(changesWho('go', 'went', 'I go')).toBe(false);
  });
});

describe('dismissed corrections', () => {
  const note = (id: string, gone: number | undefined, mistakes: ChatMistake[]): WritingNote => ({ id, at: 1, who: 'park', text: 'x', fixed: 'y', mistakes, ...(gone ? { gone } : {}) });
  const notes = {
    version: 1 as const,
    notes: [note('a', 5, [mk('on my feet', 'on your feet')]), note('b', undefined, [mk('go', 'went')]), note('c', 9, [mk('go', 'went'), mk('On my feet', 'on your feet.')])],
  };

  it('come from dismissed notes only, the newest first, each once', () => {
    expect(rejectedFixes(notes)).toEqual([
      { wrong: 'go', right: 'went' },
      { wrong: 'On my feet', right: 'on your feet.' },
    ]);
  });

  it('are named in the prompt and a phrase of two words or more is dropped from the answer', () => {
    const rejected = rejectedFixes(notes);
    const ctx = { who: 'park', name: 'Lily', persona: 'x', hearts: 3, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening', player: { name: 'Nam', gender: null }, rejected } as unknown as ChatContext;
    expect(chatSystem(ctx)).toContain('"On my feet" → "on your feet."');
    expect(isRejected(mk('on my feet', 'on your feet'), rejected)).toBe(true);
    // a single word can be right next time: left to the model
    expect(isRejected(mk('go', 'went'), rejected)).toBe(false);
    expect(review('I was going to wear my cap', 'I was going to wear my hat', [mk('wear my cap', 'wear my hat')], [{ wrong: 'wear my cap', right: 'wear my hat' }]).mistakes).toEqual([]);
  });
});

describe('the review prompt', () => {
  it('keeps who they mean, explains to them, and ignores capitals and end punctuation', () => {
    const ctx = { who: 'park', name: 'Lily', persona: 'x', hearts: 3, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening', player: { name: 'Nam', gender: null } } as unknown as ChatContext;
    const s = chatSystem(ctx);
    expect(s).toContain('"let him sleep on my feet" stays "my feet"');
    expect(s).toContain('never a guess at what they meant or who owns what');
    expect(s).toContain('a missing full stop or question mark at the end');
    expect(s).not.toContain('earlier corrections were wrong');
  });
});

describe('a fix is the whole message, explained, never worse', () => {
  // owner 2026-12-20: "process what, what wrong" to Lily came back as "what wrong", nothing under it
  const text = 'process what, what wrong';
  it('a piece of the message is no fix, and a rewrite with no mistake to explain it is not shown', () => {
    expect(review(text, 'what wrong', []).fixed).toBe(text);
    expect(review(text, 'what wrong', []).mistakes).toEqual([]);
    expect(review(text, "What's wrong?", [mk('what wrong', "what's wrong", 'missing-word')])).toEqual({ fixed: text, mistakes: [] });
    expect(review(text, 'Process what? What is going on with you?', [])).toEqual({ fixed: text, mistakes: [] });
  });
  it('the whole message put right is kept with its mistake', () => {
    const r = review(text, "Process what? What's wrong?", [mk('what wrong', "what's wrong", 'missing-word')]);
    expect(r.fixed).toBe("Process what? What's wrong?");
    expect(r.mistakes.map((m) => m.right)).toEqual(["what's wrong"]);
  });
  it('the prompt asks for the whole message and no unlisted change', () => {
    const ctx = { who: 'park', name: 'Lily', persona: 'x', hearts: 3, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening', player: { name: 'Nam', gender: null } } as unknown as ChatContext;
    const s = chatSystem(ctx);
    expect(s).toContain('never only a part of it');
    expect(s).toContain('never change anything you do not list');
    expect(s).toContain('"what wrong" → "what\'s wrong"');
  });

  // owner 2026-12-21: "i know nothing about your parents" was shown as a mistake, the comma splice was missed
  it('tells the model that a different correct wording is at most a suggestion and a comma splice is one', () => {
    const ctx = { who: 'park', name: 'Lily', persona: 'x', hearts: 3, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening', player: { name: 'Nam', gender: null } } as unknown as ChatContext;
    const s = chatSystem(ctx);
    expect(s).toContain('"error" only when a teacher would mark it wrong');
    expect(s).toContain('never "error" ("I know nothing about…" / "I don\'t know anything about…")');
    expect(s).toContain('comma splice');
    expect(s).toContain('for a "style" one say it is already correct');
  });
});
