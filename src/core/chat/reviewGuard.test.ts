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

  it('after "and" the verb goes with the pronoun when a new clause starts there', () => {
    expect(right('I go home yesterday and I am tired', 'You went home yesterday and you are tired', 'go', 'went')).toMatchObject({ fixed: 'I went home yesterday and I am tired', mistakes: [{ right: 'went' }] });
    for (const [from, fixed, left] of [
      ['I was tired and I was hungry', 'You were tired and you were hungry', 'I was tired and I was hungry'],
      ['And I am late because I go shopping yesterday', 'And you are late because you went shopping yesterday', 'And I am late because I went shopping yesterday'],
      ['I go home, and I am sad', 'You went home, and you are sad', 'I went home, and I am sad'],
      ['I like tea and I like milk', 'He likes tea and he likes milk', 'I like tea and I like milk'],
      // a real slip in a clause of its own; the tense put right with it
      ['Lily is here, and I is happy', 'Lily is here, and you are happy', 'Lily is here, and I am happy'],
      ['I go home and I am tired yesterday', 'You went home and you were tired yesterday', 'I went home and I was tired yesterday'],
      // what stands before "and" is what the first verb is about, not half of the second one's subject
      ['I love it and I am happy', 'You love it and you are happy', 'I love it and I am happy'],
      ['I miss you and I am sad', 'I miss you and you are sad', 'I miss you and I am sad'],
      ['I miss you and I am sad', 'He misses you and he is sad', 'I miss you and I am sad'],
    ]) expect(undoPersonSwaps(fixed, from), from).toBe(left);
  });

  it('two people in one subject keep the verb for two', () => {
    for (const [from, fixed, left] of [
      ['you and I am late', 'You and we are late', 'You and I are late'],
      ['him and I was late', 'He and you were late', 'He and I were late'],
      ['my friend and I is late', 'My friend and you are late', 'My friend and I are late'],
      // a list with a comma before its "and": their own verb is the one for all of them
      ['my mom, my dad, and I are happy yesterday', 'My mom, my dad, and you were happy yesterday', 'My mom, my dad, and I were happy yesterday'],
      ['my mom, Tom, and she are at home yesterday', 'My mom, Tom, and you were at home yesterday', 'My mom, Tom, and she were at home yesterday'],
      // a sentence of its own is no list
      ['I go home. And I are tired yesterday', 'You went home. And you were tired yesterday', 'I went home. And I was tired yesterday'],
    ]) expect(undoPersonSwaps(fixed, from), from).toBe(left);
    expect(right('my mom, my dad, and I are happy yesterday', 'My mom, my dad, and you were happy yesterday', 'are', 'were')).toMatchObject({ fixed: 'My mom, my dad, and I were happy yesterday', mistakes: [{ wrong: 'are', right: 'were' }] });
  });

  it('is / was / do before the pronoun is no question when its own be follows it', () => {
    for (const [from, fixed, left] of [
      ['the problem is I am busy', 'The problem is you are busy', 'The problem is I am busy'],
      ['the problem is I always am busy', 'The problem is you always are busy', 'The problem is I always am busy'],
      ['the problem was I wasnt ready', "The problem was you weren't ready", "The problem was I wasn't ready"],
      ['what I do is I am late', 'What you do is you are late', 'What I do is I am late'],
      ['the problem is you are busy yesterday', 'The problem was he was busy yesterday', 'The problem was you were busy yesterday'],
      ['I know what to do I am ready', 'You know what to do you are ready', 'I know what to do I am ready'],
      ['I know where I was I was happy', 'You know where you were you were happy', 'I know where I was I was happy'],
      // questions: be after them is the next one's, or their verb is no be
      ['how am I? is it good?', 'How are you? Is it good?', 'How am I? Is it good?'],
      ['how am I is it good', 'How are you is it good', 'How am I is it good'],
      ['where am I am I late', 'Where are you are you late', 'Where am I am I late'],
      ['did he has a dog', 'Did you have a dog', 'Did he have a dog'],
      ['is he late', 'Are you late', 'Is he late'],
    ]) expect(undoPersonSwaps(fixed, from), from).toBe(left);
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
