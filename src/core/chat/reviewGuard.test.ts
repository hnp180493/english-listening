import { describe, expect, it } from 'vitest';
import { reviewSystem, sanitizeReview, type ReviewAsk } from './reviewPrompt';
import { changesWho, isRejected, rejectedFixes, undoPersonSwaps } from './reviewGuard';
import type { ChatMistake, WritingNote } from './types';

const mk = (wrong: string, right: string, cat = 'word-choice', kind = 'error', why = 'x'): ChatMistake => ({ wrong, right, cat, kind, why }) as ChatMistake;

/** One answer of the model, as a fixture: what the review said about `text`. */
const review = (text: string, fixed: string, mistakes: ChatMistake[], rejected: Parameters<typeof sanitizeReview>[3] = []) =>
  sanitizeReview({ fixed, mistakes }, text, 'Okay!', rejected)!;
const ctx: ReviewAsk = { you: 'Nam', name: 'Lily', text: 'hi there', before: [] };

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

describe('a fix is never left half undone', () => {
  const right = (text: string, fixed: string, wrong: string, to: string) => review(text, fixed, [mk(wrong, to, 'agreement')]);

  it('it ↔ they is one thing or more of them, not somebody else: the fix is kept whole', () => {
    const r = right('I bought new shoes, it is very nice', 'I bought new shoes, they are very nice', 'it is', 'they are');
    expect(r).toMatchObject({ fixed: 'I bought new shoes, they are very nice', mistakes: [{ right: 'they are' }] });
    expect(right('I love these flowers, it looks beautiful', 'I love these flowers, they look beautiful', 'it looks', 'they look').mistakes.map((m) => m.right)).toEqual(['they look']);
    expect(right('I have two cats and I love it', 'I have two cats and I love them', 'it', 'them').mistakes.map((m) => m.right)).toEqual(['them']);
    expect(right('Dogs love its owners', 'Dogs love their owners', 'its', 'their').mistakes.map((m) => m.right)).toEqual(['their']);
  });

  it('with their own pronoun back, the verb goes with it', () => {
    expect(right('I am late again', 'You are late again', 'I am', 'you are')).toEqual({ fixed: 'I am late again', mistakes: [] });
    // [what they wrote, a fix that swaps the person, what is left of it]
    for (const [from, fixed, left] of [
      ['am I late?', 'Are you late?', 'Am I late?'],
      ['I was tired', 'You were tired', 'I was tired'],
      ["I don't like tea", "He doesn't like tea", "I don't like tea"],
      ['she likes it', 'I like it', 'She likes it'],
      ['I always am late', 'You always are late', 'I always am late'],
      ['do you like tea', 'Does she like tea', 'Do you like tea'],
    ]) expect(undoPersonSwaps(fixed, from), from).toBe(left);
  });

  it('a real slip in that verb is still put right, for the person they meant', () => {
    for (const [from, fixed, left] of [
      ['she are late', 'I am late', 'She is late'],
      ['I goes home', 'You go home', 'I go home'],
      ['does he likes tea', 'Do you like tea', 'Does he like tea'],
      ['can he comes', 'Can you come', 'Can he come'],
      ['you and I am late', 'You and he are late', 'You and I are late'],
      ['I go home', 'You went home', 'I went home'],
      ['she love you', 'She loves me', 'She loves you'],
    ]) expect(undoPersonSwaps(fixed, from), from).toBe(left);
  });

  it('a tense put right together with the swap keeps the tense, in the form of the person they meant', () => {
    expect(right('I am sick yesterday', 'You were sick yesterday', 'I am', 'You were')).toMatchObject({ fixed: 'I was sick yesterday', mistakes: [{ wrong: 'I am', right: 'I was' }] });
    for (const [from, fixed, left] of [
      ['I am there', "You weren't there", "I wasn't there"],
      ['I am home', 'you were home', 'I was home'],
      ['you are late yesterday', 'I was late yesterday', 'you were late yesterday'],
      ['are you sick yesterday?', 'Was he sick yesterday?', 'Were you sick yesterday?'],
      ['she have a cold yesterday', 'I had a cold yesterday', 'she had a cold yesterday'],
      ['he make homework', 'I do homework', 'he does homework'],
      ['I always late', 'You always are late', 'I always am late'],
      // "I aren't" is no English; "aren't I" is
      ["I isn't late", "You aren't late", 'I am not late'],
      ["isn't I late?", "Aren't you late?", "Aren't I late?"],
      // "if I were you": a form that is not the fix's own agreement is not touched
      ['if I am you', 'if he were you', 'if I were you'],
    ]) expect(undoPersonSwaps(fixed, from).toLowerCase(), from).toBe(left.toLowerCase());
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
    expect(reviewSystem({ ...ctx, rejected })).toContain('"On my feet" → "on your feet."');
    expect(isRejected(mk('on my feet', 'on your feet'), rejected)).toBe(true);
    // a single word can be right next time: left to the model
    expect(isRejected(mk('go', 'went'), rejected)).toBe(false);
    expect(review('I was going to wear my cap', 'I was going to wear my hat', [mk('wear my cap', 'wear my hat')], [{ wrong: 'wear my cap', right: 'wear my hat' }]).mistakes).toEqual([]);
  });
});

describe('the review prompt', () => {
  it('keeps who they mean, explains to them, and ignores capitals and end punctuation', () => {
    const s = reviewSystem(ctx);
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
    const s = reviewSystem(ctx);
    expect(s).toContain('never only a part of it');
    expect(s).toContain('never change anything you do not list');
    expect(s).toContain('"what wrong" → "what\'s wrong"');
  });

  // owner 2026-12-21: "i know nothing about your parents" was shown as a mistake, the comma splice was missed
  it('tells the model that a different correct wording is at most a suggestion and a comma splice is one', () => {
    const s = reviewSystem(ctx);
    expect(s).toContain('"error" only when a teacher would mark it wrong');
    expect(s).toContain('never "error" ("I know nothing about…" / "I don\'t know anything about…")');
    expect(s).toContain('comma splice');
    expect(s).toContain('for a "style" one say it is already correct');
  });
});
