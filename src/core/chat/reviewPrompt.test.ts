// The review's own prompt and what is kept of its answer (./reviewPrompt). The cases of who is meant and of a fix that is
// not one are in ./reviewGuard.test.
import { afterEach, describe, expect, it } from 'vitest';
import { setActiveLang as setLang } from '../../i18n/lang';
import { REVIEW_BEFORE, REVIEW_SCHEMA, reviewMessages, reviewSystem, sanitizeReview, saysSomething, worthReviewing, type ReviewAsk } from './reviewPrompt';
import type { ChatMsg } from './types';

const ask = (over: Partial<ReviewAsk> = {}): ReviewAsk => ({ you: 'Nam', name: 'Lily', text: 'I go to park', before: [], ...over });
const m = (from: 'me' | 'them', text: string): ChatMsg => ({ id: 'a-1', at: 1, from, text });

afterEach(() => setLang('vi'));

describe('the prompt', () => {
  it('writes the message put right before it lists what was wrong, in the prompt and in the shape', () => {
    const s = reviewSystem(ask());
    expect(Object.keys(REVIEW_SCHEMA.properties)).toEqual(['fixed', 'mistakes']);
    expect(REVIEW_SCHEMA.required).toEqual(['fixed', 'mistakes']);
    expect(s.indexOf('{"fixed"')).toBeGreaterThan(0);
    expect(s).toContain('First write "fixed"');
    expect(s).toContain('word-choice');
  });
  it('has one job: nobody to play, nothing to answer', () => {
    const s = reviewSystem(ask());
    expect(s).toContain('You do not answer the message');
    expect(s).not.toMatch(/your message|your reply|Stay in character|"mood"|You are Lily/);
  });
  it('explains in the interface language', () => {
    expect(reviewSystem(ask())).toContain('Vietnamese with full diacritics');
    setLang('en');
    expect(reviewSystem(ask())).toContain('"why": plain English');
  });
  it('spoken questions, "And…" and jokes are natural', () => {
    const s = reviewSystem(ask());
    expect(s).toContain('So you want to get back with Max?');
    expect(s).toContain('a sentence starting with "And", "But" or "So"');
    expect(s).toContain('fwb = friend with beer');
  });
  it('a tense is only changed for the time they mean: a bare present verb is often a plan', () => {
    const s = reviewSystem({ name: 'Lily', you: 'Nam', text: 'x', before: [] });
    expect(s).toMatch(/decide WHEN they mean/);
    expect(s).toMatch(/"I'm coming to see you".*never "I came"/);
  });

  it('said face to face is said, not texted', () => {
    expect(reviewSystem(ask({ name: 'Tess', face: true }))).toMatch(/talking face to face with Tess.*as a person would say it/s);
    expect(reviewSystem(ask())).toMatch(/texting with Lily.*as a person would text it/s);
  });
});

describe('what is handed over', () => {
  it('the last messages with their names, only to understand, and the one to review last', () => {
    const before = Array.from({ length: 9 }, (_, i) => m(i % 2 ? 'me' : 'them', `line-${i}.`));
    const [one, ...more] = reviewMessages(ask({ before }));
    expect(more).toEqual([]);
    expect(one.role).toBe('user');
    expect(one.content.match(/line-\d\./g)).toHaveLength(REVIEW_BEFORE);
    expect(one.content).toContain('Lily: line-8.');
    expect(one.content).toContain('Nam: line-7.');
    expect(one.content.endsWith("Nam's newest message, the one to review:\nI go to park")).toBe(true);
  });
  it('nothing before it: the message alone', () => {
    expect(reviewMessages(ask())[0].content).toBe("Nam's newest message, the one to review:\nI go to park");
  });
  it('one word has no sentence to look at', () => {
    for (const t of ['ok', 'haha!!', "I'm", '😂', '👍👍', '...', 'lol 123']) expect(worthReviewing(t), t).toBe(false);
    for (const t of ['I go', "what's wrong", 'good night']) expect(worthReviewing(t), t).toBe(true);
  });
});

describe('sanitizeReview', () => {
  const text = 'I go to park with Pip yesterday';
  it('keeps mistakes that quote the learner and drops invented or empty ones', () => {
    const r = sanitizeReview(
      {
        fixed: 'I went to the park with Pip yesterday.',
        mistakes: [
          { wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: 'Hôm qua: dùng quá khứ.' },
          { wrong: 'to park', right: 'to the park', cat: 'article', kind: 'error', why: 'Cần "the".' },
          { wrong: 'goed', right: 'went', cat: 'tense', kind: 'error', why: 'không có trong câu' },
          { wrong: 'Pip', right: 'pip', cat: 'spelling', kind: 'error', why: 'chỉ khác hoa thường' },
          { wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: 'trùng' },
          { wrong: 'yesterday', right: 'yesterday', cat: 'weird', kind: 'odd', why: '' },
        ],
      },
      text,
    );
    expect(r?.mistakes.map((x) => x.wrong)).toEqual(['go', 'to park']);
  });
  it('a clean message is a review; an answer that is none is null, so it can be told apart', () => {
    expect(sanitizeReview({ fixed: text, mistakes: [] }, text)).toEqual({ fixed: text, mistakes: [] });
    for (const raw of [undefined, null, 'fine', [], {}, { ok: true }]) expect(sanitizeReview(raw, text), JSON.stringify(raw)).toBeNull();
  });
  it('an extra word is a mistake too: it is shown with the word beside it, never as "→ nothing"', () => {
    const kept = (said: string, fixed: string, wrong: string) => {
      const raw = { fixed, mistakes: [{ wrong, right: '', cat: 'grammar', kind: 'error', why: 'x' }] };
      const r = sanitizeReview(raw, said)!;
      return [r.fixed, ...r.mistakes.map((x) => `${x.wrong} → ${x.right}`), saysSomething(raw, said, r)];
    };
    expect(kept('I must to go home now', 'I must go home now', 'to')).toEqual(['I must go home now', 'must to → must', true]);
    // the first word, and one whose neighbour is put right as well
    expect(kept('The Lily is nice', 'Lily is nice', 'The')).toEqual(['Lily is nice', 'The Lily → Lily', true]);
    expect(kept('she goes to home', 'she went home', 'to')).toEqual(['she went home', 'to home → home', true]);
    // said twice: the one the fix takes out; no comma is crossed for a neighbour
    expect(kept('I want to go to home', 'I want to go home', 'to')).toEqual(['I want to go home', 'go to → go', true]);
    expect(kept('Hi Lily, the my dog is sick', 'Hi Lily, my dog is sick', 'the')).toEqual(['Hi Lily, my dog is sick', 'the my → my', true]);
    // the fix still has the word: not a mistake it makes
    expect(kept('I must to go home now', 'I must to go home', 'to')).toEqual(['I must to go home now', false]);
  });
  it('the same extra word taken out in two places is two mistakes; listed twice for one place it is one', () => {
    const to = (why: string) => ({ wrong: 'to', right: '', cat: 'grammar', kind: 'error', why });
    const kept = (said: string, fixed: string, no: { wrong: string; right: string }[] = []) => {
      const raw = { fixed, mistakes: [to('a'), to('b')] };
      const r = sanitizeReview(raw, said, '', no)!;
      return [...r.mistakes.map((x) => `${x.wrong} → ${x.right} (${x.why})`), saysSomething(raw, said, r, no)];
    };
    expect(kept('I must to go to home', 'I must go home')).toEqual(['must to → must (a)', 'go to → go (b)', true]);
    expect(kept('I must to go home', 'I must go home')).toEqual(['must to → must (a)', true]);
    expect(kept('I must to go to school', 'I must go to school')).toEqual(['must to → must (a)', true]);
    // the first one dismissed before: the second is still told
    expect(kept('I must to go to home', 'I must go home', [{ wrong: 'must to', right: 'must' }])).toEqual(['go to → go (b)', true]);
  });
  it('one dismissed before is not shown again, however the extra word is quoted', () => {
    const said = 'I must to go home now';
    const raw = { fixed: 'I must go home now', mistakes: [{ wrong: 'to', right: '', cat: 'grammar', kind: 'error', why: 'x' }] };
    const no = [{ wrong: 'must to', right: 'must' }];
    const r = sanitizeReview(raw, said, '', no)!;
    expect(r.mistakes).toEqual([]);
    expect(saysSomething(raw, said, r, no)).toBe(true);
  });
  it('a contraction is no mistake, and takes no place of one', () => {
    const said = 'I am sure she go home yesterday, it is late';
    const short = (wrong: string, right: string) => ({ wrong, right, cat: 'grammar', kind: 'error', why: 'x' });
    const raw = { fixed: "I'm sure she went home yesterday, it's late", mistakes: [short('I am', "I'm"), short('it is', "it's"), short('go', 'went')] };
    const r = sanitizeReview(raw, said)!;
    expect(r).toMatchObject({ fixed: raw.fixed, mistakes: [{ wrong: 'go', right: 'went' }] });
    expect(saysSomething(raw, said, r)).toBe(true);
    // only contractions, listed or not: looked at, and clean. No verdict when one lost error stands beside them, or when the
    // fix puts right what is not listed
    const bare = { fixed: said, mistakes: [] };
    const both = raw.mistakes.slice(0, 2);
    const onlyShort = "I'm sure she go home yesterday, it's late";
    for (const [fixed, mistakes, looked] of [
      [onlyShort, both, true],
      [onlyShort, [], true],
      [raw.fixed, [both[0], short('she goes', 'she went')], false],
      [raw.fixed, both, false],
      [raw.fixed, [], false],
    ] as const) {
      expect(sanitizeReview({ fixed, mistakes }, said)).toEqual(bare);
      expect(saysSomething({ fixed, mistakes }, said, bare), `${fixed} ${mistakes.length}`).toBe(looked);
    }
  });
  it('drops a mistake the fix does not make, and every mistake when the fix is their own message', () => {
    const said = 'I will come faster';
    const kept = (fixed: string, right: string) => sanitizeReview({ fixed, mistakes: [{ wrong: said, right, cat: 'word', kind: 'style', why: 'You mean slower.' }] }, said)?.mistakes.map((x) => x.right);
    expect(kept(said, "I'll come slower")).toEqual([]);
    expect(kept("I'll come faster", "I'll come slower")).toEqual([]);
    expect(kept('I will come sooner', 'I will come sooner')).toEqual(['I will come sooner']);
  });
});
