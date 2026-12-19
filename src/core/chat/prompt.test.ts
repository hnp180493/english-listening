import { afterEach, describe, expect, it } from 'vitest';
import { setActiveLang as setLang } from '../../i18n/lang';
import { chatMessages, chatSystem, REVIEW_MARK, sanitizeChatTurn, splitTurn, visibleReply, type ChatContext } from './prompt';
import { CHAT_MOODS, type ChatMsg } from './types';

const ctx = (over: Partial<ChatContext> = {}): ChatContext => ({
  who: 'park',
  name: 'Lily',
  persona: 'Lily, a designer at Loom with a dog called Pip.',
  player: { name: 'Nam', gender: 'male' },
  hearts: 5,
  relation: 'dating',
  kids: [],
  known: ['Lily thích hoa hướng dương'],
  remembers: [],
  recent: ['went on a date yesterday'],
  when: 'Saturday evening',
  ...over,
});

afterEach(() => setLang('vi'));

describe('chat prompt', () => {
  it('stays in character, PG, never corrects in the reply, and reviews only the last message', () => {
    const s = chatSystem(ctx());
    expect(s).toContain('You are Lily');
    expect(s).toContain('dog called Pip');
    expect(s).toContain('You and Nam are dating');
    expect(s).toContain('Lily thích hoa hướng dương');
    expect(s).toContain('went on a date yesterday');
    expect(s).toContain('PG');
    expect(s).toMatch(/Never correct their English in your reply/);
    expect(s).toMatch(/LAST message/);
    expect(s).toContain('Vietnamese');
    expect(s).not.toContain('PRIVATE');
  });

  it('tells a secret only when the caller passes it, and asks for English explanations in English mode', () => {
    expect(chatSystem(ctx({ secret: 'Her mom left.' }))).toContain('PRIVATE');
    setLang('en');
    expect(chatSystem(ctx())).toContain('"why": plain English');
  });

  it('a stranger is a stranger; children are named', () => {
    expect(chatSystem(ctx({ relation: 'none', hearts: 0 }))).toContain('barely met');
    expect(chatSystem(ctx({ relation: 'married', kids: [{ name: 'Mai', gender: 'girl', age: 'toddler' }] }))).toContain('Mai (girl, a toddler)');
  });

  it('asks for one JSON object, the reply first, then the mood and the review', () => {
    const s = chatSystem(ctx());
    expect(s).not.toContain(REVIEW_MARK);
    expect(s).toContain('ONE JSON object');
    expect(s.indexOf('{"reply"')).toBeLessThan(s.indexOf('"mood": one of'));
    expect(s).toContain('"mood"');
    expect(s).toContain('word-choice');
  });

  it('the window alternates roles, starts with the learner and ends with the new message', () => {
    const m = (id: string, from: 'me' | 'them', text: string): ChatMsg => ({ id, at: 1, from, text });
    const out = chatMessages([m('a-1', 'them', 'Hey!'), m('b-1', 'me', 'hi'), m('c-1', 'me', 'how r u'), m('d-1', 'them', 'Good!')], 'I go park');
    expect(out).toEqual([
      { role: 'user', content: 'hi\nhow r u' },
      { role: 'assistant', content: 'Good!' },
      { role: 'user', content: 'I go park' },
    ]);
  });

});

describe('sanitizeChatTurn', () => {
  const text = 'I go to park with Pip yesterday';
  it('keeps mistakes that quote the learner and drops invented or empty ones', () => {
    const t = sanitizeChatTurn(
      {
        reply: 'Aww, how was it?',
        mood: 'happy',
        review: {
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
      },
      text,
    );
    expect(t?.reply).toBe('Aww, how was it?');
    expect(t?.mood).toBe('happy');
    expect(t?.review.mistakes.map((m) => m.wrong)).toEqual(['go', 'to park']);
  });

  it('no reply: unusable; an unknown mood is neutral; a missing fix is the text itself', () => {
    expect(sanitizeChatTurn({ reply: '  ', mood: 'happy', review: {} }, text)).toBeNull();
    expect(sanitizeChatTurn(null, text)).toBeNull();
    const t = sanitizeChatTurn({ reply: 'Cool!', mood: 'zzz' }, text);
    expect(t?.mood).toBe('neutral');
    expect(t?.review).toEqual({ fixed: text, mistakes: [] });
  });
});

describe('the review prompt', () => {
  it('says spoken questions ("So you want…?") are natural', () => {
    const ctx = { who: 'cinema', name: 'Zoe', persona: 'x', hearts: 3, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening', player: { name: 'Nam', gender: null } } as unknown as ChatContext;
    expect(chatSystem(ctx)).toContain('So you want to get back with Max?');
    expect(chatSystem(ctx)).toContain('a sentence starting with "And", "But" or "So"');
    expect(chatSystem(ctx)).toContain('fwb = friend with beer');
  });
});

describe('sanitizeChatTurn: a fix that changes the meaning', () => {
  const said = 'I will come faster';
  const turn = (fixed: string, right: string) =>
    sanitizeChatTurn({ reply: 'Please do not rush.', mood: 'sad', review: { fixed, mistakes: [{ wrong: 'I will come faster', right, cat: 'word', kind: 'style', why: 'You mean slower.' }] } }, said);
  it('drops a mistake the fix does not make, and every mistake when the fix is their own message', () => {
    expect(turn('I will come faster', "I'll come slower")?.review.mistakes).toEqual([]);
    expect(turn("I'll come faster", "I'll come slower")?.review.mistakes).toEqual([]);
    expect(turn("I'll come faster", "I'll come faster")?.review.mistakes.map((m) => m.right)).toEqual(["I'll come faster"]);
  });
});

describe('streamed answer', () => {
  const tail = JSON.stringify({ mood: 'happy', review: { mistakes: [{ wrong: 'go', right: 'went', cat: 'tense', kind: 'error', why: 'quá khứ' }], fixed: 'I went home.' } });
  it('shows only the message while it streams, never the start of the mark or of the JSON', () => {
    expect(visibleReply('Hey, how')).toBe('Hey, how');
    expect(visibleReply('Hey! See you soon.\n@@RE')).toBe('Hey! See you soon.');
    expect(visibleReply(`Hey!\n${REVIEW_MARK}\n{"mood"`)).toBe('Hey!');
    expect(visibleReply('Hey!\n{"mood": "happy"')).toBe('Hey!');
  });
  it('splits the message and the review; a broken or missing review is undefined, the message kept', () => {
    expect(splitTurn(`Nice! Did Pip like it?\n${REVIEW_MARK}\n${tail}`)).toEqual({ reply: 'Nice! Did Pip like it?', tail: JSON.parse(tail) });
    expect(splitTurn(`Nice!\n${REVIEW_MARK}\n\`\`\`json\n${tail}\n\`\`\``).tail).toEqual(JSON.parse(tail));
    expect(splitTurn(`Nice!\n${REVIEW_MARK}\n{"mood": "happy", "review": {`)).toEqual({ reply: 'Nice!', tail: undefined });
    expect(splitTurn('Nice!')).toEqual({ reply: 'Nice!', tail: undefined });
    expect(splitTurn(`Nice!\n${tail}`).tail).toEqual(JSON.parse(tail));
  });
});

describe('shared memories', () => {
  it('knows only what the notes say, asks instead of inventing, owns a mix-up without grovelling', () => {
    const s = chatSystem(ctx());
    expect(s).toContain('ONLY what the notes above say');
    expect(s).toMatch(/Never invent a shared memory/);
    expect(s).toMatch(/ask about it gently/);
    expect(s).toMatch(/Never contradict yourself inside one reply/);
    expect(s).toMatch(/own the mix-up in a few words/);
    expect(s).toContain("No grovelling");
  });
});

describe('not too easygoing', () => {
  const rels = ['none', 'dating', 'engaged', 'married', 'separated', 'ex'] as const;
  it('every relation carries the big-claims rule, the stand-by-your-words rule and a pace line', () => {
    for (const relation of rels) {
      const s = chatSystem(ctx({ relation }));
      expect(s).toMatch(/Big claims/);
      expect(s).toMatch(/Really\? Since when\?/);
      expect(s).toMatch(/Stand by your own words/);
      expect(s).toMatch(/do not apologise for something you never said/);
      expect(s).toMatch(/PACE:/);
      expect(s).toMatch(/Asking again does not change your answer/);
      expect(s).toContain('PG');
    }
  });
  it('the pace differs: a friend gets a clear no, dating is too soon, married is intimate but PG', () => {
    const friend = chatSystem(ctx({ relation: 'none', hearts: 5 }));
    const dating = chatSystem(ctx({ relation: 'dating' }));
    const married = chatSystem(ctx({ relation: 'married' }));
    expect(friend).toMatch(/NOT your partner/);
    expect(friend).toMatch(/clear, friendly, in-character "no, we're not there"/);
    expect(friend).toMatch(/never a soft maybe/i);
    expect(dating).toMatch(/dating Nam, not engaged/);
    expect(dating).toMatch(/too soon/);
    expect(married).toMatch(/married to Nam/);
    expect(married).toMatch(/no sexual detail/);
    expect(new Set([friend.match(/PACE:[^\n]*/)![0], dating.match(/PACE:[^\n]*/)![0], married.match(/PACE:[^\n]*/)![0]]).size).toBe(3);
    expect(chatSystem(ctx({ relation: 'engaged' }))).toMatch(/engaged to Nam/);
  });
});

describe('feelings', () => {
  it('feels what a real person would, shows it more the closer they are, is slow to forgive a real hurt, never swears, and uses only moods that exist', () => {
    for (const relation of ['none', 'dating', 'married'] as const) {
      const s = chatSystem(ctx({ relation }));
      expect(s).toMatch(/how a real person in your place/);
      expect(s).toMatch(/the closer you are, the more it shows/);
      expect(s).toMatch(/rarely undoes something that really hurt/);
      expect(s).toMatch(/Never swear, never lecture, stay PG/);
    }
    const s = chatSystem(ctx());
    for (const m of ['pout', 'sad', 'worried']) expect(CHAT_MOODS).toContain(m);
    expect(s).toContain('"pout" for annoyed');
  });
});

describe('memory in the prompt', () => {
  it('shows the notes and the summary, and asks to use them like a friend, never reciting them', () => {
    const s = chatSystem(ctx({ memory: { notes: [{ ref: '#1', kind: 'thread', text: 'IELTS exam Friday, ask how it went', ago: '3 days ago' }], summary: 'Nam is stressed about his exam.' } }));
    expect(s).toContain('#1 [thread] IELTS exam Friday, ask how it went (3 days ago)');
    expect(s).toContain('Lately you two talked about: Nam is stressed about his exam.');
    expect(s).toMatch(/follow up on an open thread naturally/);
    expect(s).toMatch(/Never recite your notes/);
    expect(s).toMatch(/As you told me on/);
    expect(s).toMatch(/ONLY from what they actually said/);
    expect(s).toContain('"memory": {"notes"');
  });
  it('the story so far is shown, asked for whole or empty, and never decides where the two stand', () => {
    const s = chatSystem(ctx({ memory: { notes: [], summary: '', story: 'Lily and Nam met at the park. They fought about Max.' } }));
    expect(s).toContain('THE STORY SO FAR between you two');
    expect(s).toContain('Lily and Nam met at the park. They fought about Max.');
    expect(s).toContain('that is ONLY what WHAT YOU SHARE says');
    expect(s).toContain('"summary": "...", "story": "..."');
    expect(s).toMatch(/Give "" when this message adds nothing/);
    expect(s).toMatch(/never drop a break-up, a reunion or a first/);
    expect(chatSystem(ctx({ memory: { notes: [], summary: '' } }))).not.toContain('THE STORY SO FAR between you two');
  });
  it('no memory yet: no memory section; a friend, not a therapist, and serious things get a gentle nudge to someone real', () => {
    const s = chatSystem(ctx());
    expect(s).not.toContain('WHAT YOU REMEMBER');
    expect(s).toMatch(/a friend, not a therapist/);
    expect(s).toMatch(/talk to someone real they trust or a local helpline/);
  });
});
