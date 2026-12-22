// The situations of Westbay (docs/chat.md §18): every person who can be talked with has some of each level, and each one is
// something the engine and the panel can hold.
import { describe, expect, it, vi } from 'vitest';
import { TALKERS } from '../../features/chat/access';
import { situationRun } from '../../features/chat/situationRun';
import { doneNow } from '../../core/chat/task';
import { situationById, SITUATIONS, situationsOf } from './situations';

describe('the situations', () => {
  it('five at each of the four who have them, on three levels, easy first; the others are talked with freely only', () => {
    for (const who of ['tess', 'okafor', 'jun', 'gianna']) {
      const levels = situationsOf(who).map((s) => s.level);
      expect(levels, who).toHaveLength(5);
      expect(new Set(levels), who).toEqual(new Set([1, 2, 3]));
      expect([...levels].sort(), who).toEqual(levels);
    }
    expect(SITUATIONS).toHaveLength(20);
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

describe('the clock', () => {
  // the prompt says what time and day it is; a brief that says so too would fight it
  const NOW_EN = /\b(this (morning|afternoon|evening)|tonight|noon|midnight|good (morning|evening)|it is (just )?(after|before|past)|today is|it is (mon|tues|wednes|thurs|fri|satur|sun)day)\b/i;
  const CLOCK = /\b(half past|quarter (past|to)|(ten|twenty|five) past|o'clock|at (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)( fifteen| thirty)?\b(?! dollars))/i;
  const OTHER_DAY = /tomorrow|saturday|friday|weekend|last one back/i;
  it('no brief says what time or what day it is now', () => {
    for (const s of SITUATIONS) {
      for (const line of [s.brief, s.twist, ...s.steps.map((x) => x.en)].flatMap((t) => t.split(/(?<=[.:;?!])\s/))) {
        expect(line, s.id).not.toMatch(NOW_EN);
        if (CLOCK.test(line) && !OTHER_DAY.test(line) && !['st-gianna-1', 'st-gianna-5', 'st-tess-5'].includes(s.id)) expect(line, s.id).toBe('no clock time without its day');
      }
      expect(`${s.want} ${s.title}`, s.id).not.toMatch(/sáng nay|trưa nay|chiều nay|tối nay/i);
    }
  });
});

describe('the allergy', () => {
  const s = situationById('st-gianna-3')!;
  it('no dish with the sauce is ever called safe, and the safe thing is not done before the anchovies are told', () => {
    expect(s.brief).toContain('Only the risotto and the bean soup have no fish');
    expect(s.brief).toMatch(/spaghetti AND in the lasagne: never call either of them safe/);
    expect(s.steps.find((x) => x.id === 'safe')?.told).toBe('anchov');
    expect(s.twist).toContain('anchovies');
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
    const sent = run.task();
    expect(run.take(['order'], sent)).toEqual({ done: ['order', 'price'], xu: null });
    expect(run.task().done).toEqual(['order', 'price']);
    expect(run.take(['order', 'price', 'close'])).toEqual({ done: ['order', 'price', 'close'], xu: 12 });
    run.hint();
    expect(run.take([])).toEqual({ done: ['order', 'price', 'close'], xu: null });
    expect(finish).toHaveBeenCalledTimes(1);
    expect(finish).toHaveBeenCalledWith('st-tess-1', 3, true);
  });
  it('a hint opened while the message that did the thing was on its way is no help to it', () => {
    const finish = vi.fn(() => 12);
    const run = situationRun(s, finish);
    const sent = run.task();
    run.hint();
    run.take(['order', 'price', 'close'], sent);
    expect(finish).toHaveBeenCalledWith('st-tess-1', 3, false);
  });
  it('a hint for one thing is none for another that was done instead', () => {
    const finish = vi.fn(() => 12);
    const run = situationRun(s, finish);
    run.hint();
    const sent = run.task();
    run.take(['price', 'close'], sent);
    run.take(['order'], run.task());
    expect(finish).toHaveBeenCalledWith('st-tess-1', 3, true);
  });
});

describe('what the person has told', () => {
  it('stays told for the whole go, however many messages ago it was', () => {
    const s = SITUATIONS.find((x) => x.steps.some((y) => y.told))!;
    const step = s.steps.find((x) => x.told)!;
    const run = situationRun(s, () => 0);
    const line = [{ id: step.id, words: 'which dishes are safe' }];
    expect(doneNow(run.task(), line, 'So which dishes are safe?', 'Hello.')).not.toContain(step.id);
    run.heard(`Well, there is ${step.told!.toUpperCase()} in it.`);
    for (let i = 0; i < 40; i++) run.heard('Mm.');
    expect(doneNow(run.task(), line, 'So which dishes are safe?', 'Hello.')).toContain(step.id);
  });
});
