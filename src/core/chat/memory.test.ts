import { describe, expect, it } from 'vitest';
import { fitStory, nextStory, STORY_MAX, emptyMemory, liveMemory, MEMORY_MAX, memoryOf, memoryRefs, mergeChatMemory, parseMemory, parseMemoryOps, withMemoryCleared, withNoteForgotten, withTurnMemory, type MemoryOp } from './memory';

const T0 = 1_800_000_000_000;
const DAY = 86_400_000;
const ids = (prefix: string) => (k: number) => `${prefix}-${k}aa`;
const op = (text: string, extra: Partial<MemoryOp> = {}): MemoryOp => ({ kind: 'fact', text, weight: 2, ...extra });

describe('chat memory', () => {
  it('adds notes from one answer (at most two) and keeps the summary', () => {
    const m = withTurnMemory(emptyMemory(), 'park', [op('sister Mai visits on weekends'), op('IELTS exam Friday, ask how it went', { kind: 'thread', weight: 3 }), op('a third one')], 'They talked about Mai and the exam.', T0, ids('a'));
    const p = memoryOf(m, 'park');
    expect(liveMemory(p).map((n) => n.text)).toEqual(['IELTS exam Friday, ask how it went', 'sister Mai visits on weekends']);
    expect(p.summary).toEqual({ text: 'They talked about Mai and the exam.', at: T0 });
  });

  it('an update by ref keeps the id and first time; an unknown ref is a new note; no summary keeps the old one', () => {
    let m = withTurnMemory(emptyMemory(), 'park', [op('IELTS exam Friday, ask how it went', { kind: 'thread' })], 'Exam talk.', T0, ids('a'));
    const refs = memoryRefs(memoryOf(m, 'park'));
    expect([...refs.keys()]).toEqual(['#1']);
    const parsed = parseMemoryOps({ notes: [{ ref: '#1', kind: 'fact', text: 'passed IELTS 6.5, happy', weight: 3 }, { ref: '#9', text: 'likes jazz' }] }, refs);
    expect(parsed.ops[0].ref).toBe('#1');
    expect(parsed.ops[1].ref).toBeUndefined();
    m = withTurnMemory(m, 'park', parsed.ops, parsed.summary, T0 + DAY, ids('b'));
    const notes = liveMemory(memoryOf(m, 'park'));
    const exam = notes.find((n) => n.text.startsWith('passed'));
    expect(exam).toMatchObject({ id: 'a-0aa', at: T0, up: T0 + DAY, kind: 'fact', weight: 3 });
    expect(notes.map((n) => n.text)).toContain('likes jazz');
    expect(memoryOf(m, 'park').summary?.text).toBe('Exam talk.');
  });

  it('an update goes to the note the model was shown, whatever the list looks like when the answer lands; a note gone by then stays gone', () => {
    let m = emptyMemory();
    ['one apple', 'two dogs', 'three exams', 'four cousins'].forEach((text, i) => (m = withTurnMemory(m, 'park', [op(text)], '', T0 + i, ids(`n${i}`))));
    const shown = memoryRefs(memoryOf(m, 'park'));
    const { ops } = parseMemoryOps({ notes: [{ ref: '#3', text: 'passed everything happily' }] }, shown);
    // the first note is deleted meanwhile: every number moves up by one
    const moved = withTurnMemory(withNoteForgotten(m, 'park', shown.get('#1')!, T0 + 10), 'park', ops, '', T0 + 20, ids('b'));
    const text = new Map(liveMemory(memoryOf(moved, 'park')).map((n) => [n.id, n.text]));
    expect(text.get(shown.get('#3')!)).toBe('passed everything happily');
    expect(text.get(shown.get('#4')!)).toBe('one apple');
    // the very note is deleted meanwhile: it does not come back as a new one
    const gone = withTurnMemory(withNoteForgotten(m, 'park', shown.get('#3')!, T0 + 10), 'park', ops, '', T0 + 20, ids('b'));
    expect(liveMemory(memoryOf(gone, 'park')).map((n) => n.text).sort()).toEqual(['four cousins', 'one apple', 'three exams']);
  });

  it(`keeps at most ${MEMORY_MAX} live notes: the least important and oldest go first`, () => {
    let m = emptyMemory();
    m = withTurnMemory(m, 'cafe', [op('very important', { weight: 3 })], '', T0, ids('big'));
    for (let i = 0; i < MEMORY_MAX + 5; i++) m = withTurnMemory(m, 'cafe', [op(`small ${i}`, { weight: 1 })], '', T0 + (i + 1) * 1000, ids(`s${i}`));
    const live = liveMemory(memoryOf(m, 'cafe'));
    expect(live).toHaveLength(MEMORY_MAX);
    expect(live[0].text).toBe('very important');
    expect(live.map((n) => n.text)).not.toContain('small 0');
    expect(live.map((n) => n.text)).toContain(`small ${MEMORY_MAX + 4}`);
  });

  it('a forgotten note stays forgotten through a merge with a copy that still has it', () => {
    const base = withTurnMemory(emptyMemory(), 'park', [op('felt lonely after moving', { kind: 'feeling' })], 'x', T0, ids('a'));
    const id = liveMemory(memoryOf(base, 'park'))[0].id;
    const forgot = withNoteForgotten(base, 'park', id, T0 + 5);
    expect(liveMemory(memoryOf(forgot, 'park'))).toHaveLength(0);
    expect(liveMemory(memoryOf(mergeChatMemory(base, forgot), 'park'))).toHaveLength(0);
    expect(liveMemory(memoryOf(mergeChatMemory(forgot, base), 'park'))).toHaveLength(0);
  });

  it('"Quên hết" drops every note and the summary until then, also from a copy that still has them', () => {
    const base = withTurnMemory(emptyMemory(), 'park', [op('a fact')], 'a summary', T0, ids('a'));
    const cleared = withMemoryCleared(base, 'park', T0 + 10);
    expect(memoryOf(cleared, 'park')).toMatchObject({ notes: [], summary: null, cleared: T0 + 10 });
    const merged = mergeChatMemory(base, cleared);
    expect(liveMemory(memoryOf(merged, 'park'))).toHaveLength(0);
    expect(memoryOf(merged, 'park').summary).toBeNull();
    const later = withTurnMemory(cleared, 'park', [op('new fact')], 'new', T0 + 20, ids('b'));
    expect(liveMemory(memoryOf(later, 'park')).map((n) => n.text)).toEqual(['new fact']);
  });

  it('parse drops junk; the model part is sanitized', () => {
    expect(parseMemory('x')).toEqual(emptyMemory());
    const p = parseMemory({ people: { park: { notes: [{ id: 'BAD', text: 'x', at: T0 }, { id: 'ok-1', text: 'fine', at: T0, kind: 'weird', weight: 9 }] }, 'Bad Who': { notes: [] } } });
    expect(Object.keys(p.people)).toEqual(['park']);
    expect(p.people.park.notes).toEqual([{ id: 'ok-1', text: 'fine', at: T0, up: T0, kind: 'fact', weight: 2 }]);
    expect(parseMemoryOps(null, new Map())).toEqual({ ops: [], summary: '', story: '' });
    expect(parseMemoryOps({ notes: [{ text: 'x' }, 'junk', { text: 'likes tea', kind: 'feeling', weight: 1 }], summary: 7 }, new Map()).ops).toEqual([{ kind: 'feeling', text: 'likes tea', weight: 1 }]);
  });
});

describe('the story so far', () => {
  const sentences = (n: number, tag = 'S') => Array.from({ length: n }, (_, i) => `${tag}${i} happened between them in the town.`).join(' ');

  it('data written before the story existed loads, with no story', () => {
    const m = parseMemory({ version: 1, people: { park: { cleared: 0, summary: { text: 'x', at: T0 }, notes: [] } } });
    expect(memoryOf(m, 'park').story).toBeNull();
  });

  it('a turn with no story leaves it as it is; a turn with one stores it with its time', () => {
    let m = withTurnMemory(emptyMemory(), 'park', [], '', T0, ids('a'), 'They met at the park. They had a first date.');
    expect(memoryOf(m, 'park').story).toEqual({ text: 'They met at the park. They had a first date.', at: T0 });
    m = withTurnMemory(m, 'park', [], 'summary', T0 + DAY, ids('b'), '');
    expect(memoryOf(m, 'park').story?.at).toBe(T0);
  });

  it('extends: a longer story replaces; the same text keeps its time', () => {
    const a = nextStory(null, 'They met. They dated.', T0);
    expect(nextStory(a, 'They met. They dated.', T0 + 5)).toBe(a);
    expect(nextStory(a, 'They met. They dated. They fought.', T0 + 5)).toEqual({ text: 'They met. They dated. They fought.', at: T0 + 5 });
  });

  it('a rewrite that lost most of the past is refused, unless the old one was near the cap (compressing)', () => {
    const old = nextStory(null, sentences(20), T0)!;
    expect(old.text.length).toBeLessThan(STORY_MAX * 0.85);
    expect(nextStory(old, 'They are fine.', T0 + 1)).toBe(old);
    const big = { text: sentences(45), at: T0 };
    expect(big.text.length).toBeGreaterThan(STORY_MAX * 0.85);
    expect(nextStory(big, sentences(10), T0 + 1)?.at).toBe(T0 + 1);
  });

  it('the cap: the oldest whole sentences go, the newest stay', () => {
    const t = fitStory(sentences(80));
    expect(t.length).toBeLessThanOrEqual(STORY_MAX);
    expect(t.endsWith('S79 happened between them in the town.')).toBe(true);
    expect(t.startsWith('S')).toBe(true);
    expect(fitStory('x'.repeat(STORY_MAX + 500)).length).toBe(STORY_MAX);
    expect(fitStory('  a   b ')).toBe('a b');
  });

  it('parseMemoryOps reads the story, a non-string is nothing', () => {
    expect(parseMemoryOps({ notes: [], summary: '', story: 'They met.' }, new Map()).story).toBe('They met.');
    expect(parseMemoryOps({ story: 5 }, new Map()).story).toBe('');
  });

  it('merges like the summary (later at wins) and "Quên hết" drops it', () => {
    const a = withTurnMemory(emptyMemory(), 'park', [], '', T0, ids('a'), 'Old story.');
    const b = withTurnMemory(emptyMemory(), 'park', [], '', T0 + 5, ids('b'), 'Newer story.');
    expect(memoryOf(mergeChatMemory(a, b), 'park').story?.text).toBe('Newer story.');
    expect(memoryOf(mergeChatMemory(b, a), 'park').story?.text).toBe('Newer story.');
    const cleared = withMemoryCleared(b, 'park', T0 + 10);
    expect(memoryOf(cleared, 'park').story).toBeNull();
    expect(memoryOf(mergeChatMemory(cleared, b), 'park').story).toBeNull();
  });
});

describe('"Quên hết" and a machine that had not seen it yet', () => {
  const start = withTurnMemory(emptyMemory(), 'park', [op('her cat died')], 'You talked about the cat.', T0, ids('a'), 'You met Lily. Her cat died.');
  const cleared = withMemoryCleared(start, 'park', T0 + 100);
  const id = liveMemory(memoryOf(start, 'park'))[0].id;
  // the other machine talks on: it extends the story it still holds, updates the note it still shows and adds one
  const talked = withTurnMemory(start, 'park', [{ ...op('the cat is still missed'), id }, op('bought a bike')], 'You talked about the cat and a bike.', T0 + 200, ids('b'), 'You met Lily. Her cat died. You bought a bike.');

  it('what it held from before does not come back, in the story, the summary or a note it updated; a new note stays', () => {
    for (const m of [mergeChatMemory(cleared, talked), mergeChatMemory(talked, cleared)]) {
      const p = memoryOf(m, 'park');
      expect([p.story, p.summary, liveMemory(p).map((n) => n.text)]).toEqual([null, null, ['bought a bike']]);
    }
  });

  it('what the machine that knows it said since is kept, however late the other one talked', () => {
    const since = withTurnMemory(cleared, 'park', [op('likes rain')], 'You talked about rain.', T0 + 150, ids('c'), 'You two talked about rain.');
    for (const m of [mergeChatMemory(since, talked), mergeChatMemory(talked, since)]) {
      const p = memoryOf(m, 'park');
      expect([p.story?.text, p.summary?.text, liveMemory(p).map((n) => n.text).sort()]).toEqual(['You two talked about rain.', 'You talked about rain.', ['bought a bike', 'likes rain']]);
    }
  });

  it('once it has seen it, what it writes counts again', () => {
    const later = withTurnMemory(mergeChatMemory(talked, cleared), 'park', [], 'Back to the bike.', T0 + 300, ids('d'), 'You bought a bike.');
    expect(memoryOf(mergeChatMemory(cleared, later), 'park')).toMatchObject({ story: { text: 'You bought a bike.' }, summary: { text: 'Back to the bike.' } });
  });
});

describe('"Quên hết" and a deleted note, whatever order the copies meet in', () => {
  const note = (text: string, up: number, gone?: number) => ({ id: 'n1-aa', kind: 'fact' as const, text, weight: 2 as const, at: T0, up, ...(gone ? { gone } : {}) });
  const mem = (cleared: number, n: ReturnType<typeof note>) => parseMemory({ version: 1, people: { park: { cleared, notes: [n] } } });
  it('is associative', () => {
    const a = mem(T0 + 4, note('x', T0 + 1));
    const b = mem(0, note('feeling words', T0));
    const c = mem(0, note('other words', T0, T0 + 20));
    expect(mergeChatMemory(mergeChatMemory(a, b), c)).toEqual(mergeChatMemory(a, mergeChatMemory(b, c)));
  });
});
