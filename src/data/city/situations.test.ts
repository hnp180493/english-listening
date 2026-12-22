// The situations of Westbay (docs/chat.md §18): every person who can be talked with has some of each level, and each one is
// something the engine and the panel can hold.
import { describe, expect, it, vi } from 'vitest';
import { TALKERS } from '../../features/chat/access';
import { situationRun } from '../../features/chat/situationRun';
import { situationById, SITUATIONS, situationsOf } from './situations';

describe('the situations', () => {
  it('five at everybody who can be talked with, on three levels, easy first', () => {
    for (const who of TALKERS) {
      const levels = situationsOf(who).map((s) => s.level);
      expect(levels, who).toHaveLength(5);
      expect(new Set(levels), who).toEqual(new Set([1, 2, 3]));
      expect([...levels].sort(), who).toEqual(levels);
    }
    expect(SITUATIONS.every((s) => TALKERS.includes(s.who))).toBe(true);
  });
  it('ids are unique and well formed; two or three things to get done; short on a phone', () => {
    expect(new Set(SITUATIONS.map((s) => s.id)).size).toBe(SITUATIONS.length);
    for (const s of SITUATIONS) {
      expect(s.id).toMatch(new RegExp(`^st-${s.who}-\\d$`));
      expect(s.steps.length).toBeGreaterThanOrEqual(2);
      expect(s.steps.length).toBeLessThanOrEqual(3);
      expect(new Set(s.steps.map((x) => x.id)).size).toBe(s.steps.length);
      expect(s.title.length, s.title).toBeLessThanOrEqual(26);
      for (const x of s.steps) {
        expect(x.vi.length, x.vi).toBeLessThanOrEqual(46);
        // an opening, not the whole line
        expect(x.open, x.open).toMatch(/…/);
        expect(x.en, x.en).toMatch(/^(they have|the two of you have)/);
      }
      expect(s.brief).not.toMatch(/[\u00c0-\u1ef9]/);
      expect(s.twist).not.toMatch(/[\u00c0-\u1ef9]/);
    }
  });
});

describe('one go', () => {
  const s = situationById('st-tess-1')!;
  it('writes it down once, when the last thing is done, with whether a hint was opened', () => {
    const finish = vi.fn(() => 12);
    const run = situationRun(s, finish);
    expect(run.next()?.id).toBe('order');
    expect(run.take(['price'])).toEqual({ done: ['price'], xu: null });
    run.hint();
    expect(run.take(['order'])).toEqual({ done: ['order', 'price'], xu: null });
    expect(run.task().done).toEqual(['order', 'price']);
    expect(run.take(['order', 'price', 'close'])).toEqual({ done: ['order', 'price', 'close'], xu: 12 });
    run.hint();
    expect(run.take([])).toEqual({ done: ['order', 'price', 'close'], xu: null });
    expect(finish).toHaveBeenCalledTimes(1);
    expect(finish).toHaveBeenCalledWith('st-tess-1', 3, true);
  });
});
