import { describe, expect, it } from 'vitest';
import { heatFromSaved, nextCallNumber, phoneFromSaved, PHONE_LOG_MAX } from './jobSaves';
import { COOL_EVERY } from './police';

// QA BUG-06: the heat and the phone survive a reload on this browser, strictly parsed, by their usual rules.

describe('heatFromSaved', () => {
  const at = 1_800_000_000_000;
  it('comes back as it was right after the write', () => {
    expect(heatFromSaved({ heat: 6, at }, at + 1000)).toBe(6);
  });
  it('cools one step for every COOL_EVERY seconds away, never below zero', () => {
    expect(heatFromSaved({ heat: 6, at }, at + COOL_EVERY * 1000 * 2 + 5)).toBe(4);
    expect(heatFromSaved({ heat: 3, at }, at + 3600_000)).toBe(0);
  });
  it('drops anything of the wrong shape', () => {
    for (const bad of [null, 5, 'x', [], { heat: 'hot', at }, { heat: 99, at }, { heat: -1, at }, { heat: 4 }, { heat: NaN, at }]) expect(heatFromSaved(bad, at)).toBe(0);
  });
});

describe('phoneFromSaved', () => {
  const missed = { id: 'call-3', kind: 'missed', from: 'rico', at: 10, jobId: 'job-half5', deadline: { minute: 600, at: 5000 }, status: 'new' };
  const vm = { id: 'call-2', kind: 'voicemail', from: 'nell', at: 9, jobId: 'job-delaney', lines: ['d-1', 'd-2'], status: 'heard' };

  it('keeps entries of the right shape, in order', () => {
    const p = phoneFromSaved({ log: [missed, vm], gone: {} }, 0);
    expect(p.log).toEqual([missed, vm]);
    expect(nextCallNumber(p.log)).toBe(3);
  });

  it('drops a bad entry, a missed call without a deadline, an id twice, and keeps the cap', () => {
    const bad = [{ ...missed, kind: 'sms' }, { ...missed, id: 'call-9', deadline: undefined }, { ...vm, lines: [1] }, { ...missed }, 'x', null];
    const many = Array.from({ length: 50 }, (_, i) => ({ ...vm, id: `call-${100 + i}` }));
    expect(phoneFromSaved({ log: [missed, ...bad], gone: {} }, 0).log).toEqual([missed]);
    expect(phoneFromSaved({ log: many }, 0).log).toHaveLength(PHONE_LOG_MAX);
  });

  it('a voice message keeps the time it says; a broken one is dropped, the message kept', () => {
    const timed = { ...vm, minute: 1290, clock: 'ten' };
    expect(phoneFromSaved({ log: [timed] }, 0).log).toEqual([timed]);
    expect(phoneFromSaved({ log: [{ ...vm, minute: 'x', clock: 'noon' }] }, 0).log).toEqual([vm]);
    expect(phoneFromSaved({ log: [{ ...vm, minute: 1440 }] }, 0).log).toEqual([vm]);
  });

  it('an offer gone until a game time already past is back', () => {
    const p = phoneFromSaved({ log: [], gone: { 'job-a': 100, 'job-b': 900, 'bad id!': 999, 'job-c': 'x' } }, 500);
    expect(p.gone).toEqual({ 'job-b': 900 });
  });

  it('anything else is an empty phone', () => {
    for (const bad of [null, [], 'x', 3]) expect(phoneFromSaved(bad, 0)).toEqual({ log: [], gone: {} });
  });
});
