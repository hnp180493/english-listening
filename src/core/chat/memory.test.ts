import { describe, expect, it } from 'vitest';
import { emptyMemory, liveMemory, MEMORY_MAX, memoryOf, memoryRefs, mergeChatMemory, parseMemory, parseMemoryOps, withMemoryCleared, withNoteForgotten, withTurnMemory, type MemoryOp } from './memory';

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
    expect(parseMemoryOps(null, new Map())).toEqual({ ops: [], summary: '' });
    expect(parseMemoryOps({ notes: [{ text: 'x' }, 'junk', { text: 'likes tea', kind: 'feeling', weight: 1 }], summary: 7 }, new Map()).ops).toEqual([{ kind: 'feeling', text: 'likes tea', weight: 1 }]);
  });
});
