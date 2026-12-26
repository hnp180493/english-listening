import { describe, expect, it } from 'vitest';
import type { Annotation, Phenomenon } from '../types';
import { goalProgress, SESSION_GOAL, spotsOf, summarizeChecks, type SessionCheck } from './goal';

describe('goalProgress', () => {
  it('counts checks since the round start, capped at the goal', () => {
    expect(goalProgress(0, 0)).toEqual({ done: 0, goal: SESSION_GOAL, reached: false, pct: 0 });
    expect(goalProgress(4, 0).done).toBe(4);
    expect(goalProgress(13, 0)).toMatchObject({ done: 10, reached: true, pct: 100 });
    expect(goalProgress(13, 10)).toMatchObject({ done: 3, reached: false, pct: 30 });
  });
  it('handles odd input', () => {
    expect(goalProgress(2, 5).done).toBe(0);
    expect(goalProgress(5, 0, 0).goal).toBe(SESSION_GOAL);
  });
});

describe('where a sound was missed', () => {
  const ann = (id: string, type: Phenomenon, original: string, spoken: string): Annotation => ({ id, type, from: 0, to: 1, original, spoken, rule: '' });
  const him = { phenomenon: 'h-dropping' as const, original: 'tell him', spoken: 'tel-lim' };
  const get = { phenomenon: 'flap-t' as const, original: 'get it', spoken: 'ge-dit' };

  it('the places behind the missed annotations', () => {
    expect(spotsOf([ann('a', 'linking', 'come on', 'cu-mon'), ann('b', 'h-dropping', 'tell him', 'tel-lim')], ['b'])).toEqual([him]);
    expect(spotsOf([ann('a', 'linking', 'come on', 'cu-mon')], [])).toEqual([]);
  });
  it('the summary shows the learner their own sentence, a different one for each sound when there is one', () => {
    const both: SessionCheck = { id: 'a', text: 'Tell him to get it.', score: 0.5, seen: ['h-dropping', 'flap-t'], missed: ['h-dropping', 'flap-t'], spots: [him, get] };
    const second: SessionCheck = { id: 'b', text: 'Get it now.', score: 0.5, seen: ['flap-t'], missed: ['flap-t'], spots: [get] };
    const top = summarizeChecks([both, second]).topMissed;
    expect(top.map((m) => [m.phenomenon, m.where?.text])).toEqual([
      ['flap-t', 'Tell him to get it.'],
      ['h-dropping', 'Tell him to get it.'],
    ]);
    const other = summarizeChecks([both, second, { ...second, id: 'c', text: 'Tell him.', seen: ['h-dropping'], missed: ['h-dropping'], spots: [him] }]).topMissed;
    expect(new Set(other.map((m) => m.where?.text)).size).toBe(2);
  });
  it('without a kept place the summary has none to show', () => {
    expect(summarizeChecks([{ id: 'a', score: 0.5, seen: ['linking'], missed: ['linking'] }]).topMissed).toEqual([{ phenomenon: 'linking', missed: 1, seen: 1 }]);
  });
});

describe('summarizeChecks', () => {
  const c = (score: number, seen: SessionCheck['seen'], missed: SessionCheck['missed']): SessionCheck => ({ id: 'x', score, seen, missed });

  it('averages scores and counts perfect checks', () => {
    const s = summarizeChecks([c(1, [], []), c(0.5, [], []), c(0, [], [])]);
    expect(s.count).toBe(3);
    expect(s.avg).toBeCloseTo(0.5);
    expect(s.perfect).toBe(1);
  });
  it('ranks the most-missed phenomena', () => {
    const s = summarizeChecks([
      c(0.5, ['linking', 'flap-t'], ['flap-t']),
      c(0.6, ['flap-t', 'elision'], ['flap-t', 'elision']),
      c(0.8, ['linking', 'elision'], ['linking', 'linking']),
      c(1, ['weak-form'], []),
    ]);
    expect(s.topMissed.map((m) => m.phenomenon)).toEqual(['flap-t', 'linking', 'elision']);
    expect(s.topMissed[0]).toEqual({ phenomenon: 'flap-t', missed: 2, seen: 2 });
  });
  it('empty input gives an empty summary', () => {
    expect(summarizeChecks([])).toEqual({ count: 0, avg: 0, perfect: 0, topMissed: [], heard: 0, once: 0 });
  });
  it('counts sentences right after one listen among those that were played', () => {
    const s = summarizeChecks([
      { ...c(1, [], []), heard: true, once: true },
      { ...c(1, [], []), heard: true, once: false },
      { ...c(0.5, [], []), heard: true },
      { ...c(1, [], []), heard: false, once: true }, // not played: not part of the count
      c(1, [], []),
    ]);
    expect(s.heard).toBe(3);
    expect(s.once).toBe(1);
  });
});
