// Found by the state-consistency sim (core/town/stateConsistency.sim.test.ts, 2026-12-18): facts of Max's drama that outlived the
// courtship they belonged to. A deadline ("three days to end it") left open when the learner and Zoe broke up came back as the
// present when they got together again; and a break-up of the learner's own, after Zoe had come back, was blamed on Max's exposure.
import { describe, expect, it } from 'vitest';
import { emptyTownLife, relationsOf, withChoice, withEvent, withStep, type TownLife } from '../../core/town/life';
import { CODE, d3Pending, exposureLeft, leftOverExposure, maxChatNote, maxWrites, SCENE, ZOE } from '../../core/town/maxDrama';
import { realClock } from '../../core/town/maxDrama';
import { standingOf } from './context';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;

function datingBoth(): TownLife {
  let life = withStep(emptyTownLife(), ZOE, 'dating', T0);
  life = withStep(life, ZOE, 'date1', T0 + DAY);
  life = withStep(life, ZOE, 'date2', T0 + 2 * DAY);
  life = withStep(life, ZOE, 'date3', T0 + 3 * DAY);
  life = withStep(life, 'park', 'dating', T0 + 4 * DAY);
  return withEvent(life, { kind: 'scene', who: ZOE, at: T0 + 5 * DAY, o: SCENE.s8, other: 'park' });
}
function played(life: TownLife, picks: Record<string, string>): TownLife {
  for (const [k, id] of Object.entries(picks)) life = withChoice(life, k, id, T0 + 5 * DAY).life;
  maxWrites(SCENE.s8, picks, 'park').forEach((w, i) => {
    life = withEvent(life, { kind: w.kind, who: ZOE, at: T0 + 5 * DAY + 1 + i, o: w.o, ...(w.other ? { other: w.other } : {}) });
  });
  return life;
}
const TOLD = { [SCENE.s8]: 'cinema-max-8-a', [`${SCENE.s8}:a`]: 'cinema-max-8-a1' };
const LEFT = { [SCENE.s8]: 'cinema-max-8-b' };
const days = (): number => 0;

describe('a deadline does not outlive the courtship', () => {
  it('after a break-up the three days are settled, and a reunion starts clean', () => {
    let life = played(datingBoth(), TOLD);
    expect(d3Pending(life)).not.toBeNull();
    life = withEvent(life, { kind: 'broke-up', who: ZOE, at: T0 + 8 * DAY, o: 'you' });
    expect(d3Pending(life)).toBeNull();
    life = withStep(life, ZOE, 'dating', T0 + 20 * DAY);
    const now = T0 + 21 * DAY;
    expect(relationsOf(life, now).unions.filter((u) => u.who === ZOE).pop()?.stage).toBe('dating');
    const { standing, since } = standingOf(life, ZOE, now, days);
    expect(standing).toContain('got back together');
    expect(standing).not.toContain('to end it with the other one');
    expect(since).toMatchObject({ at: T0 + 20 * DAY, label: 'you got back together' });
    expect(maxChatNote(ZOE, life, now, realClock(now)) ?? '').not.toContain('three days');
  });
  it('while she waits for them (dating, nothing settled) it is still the present', () => {
    const life = played(datingBoth(), TOLD);
    const now = T0 + 6 * DAY;
    expect(standingOf(life, ZOE, now, days).standing).toContain('to end it with the other one');
    expect(maxChatNote(ZOE, life, now, realClock(now))).toContain('three days');
  });
});

describe('a break-up is blamed on the exposure only when it was that one', () => {
  it('her leaving over the street is the exposure; a later break-up of the learner\'s own is not', () => {
    let life = played(datingBoth(), LEFT);
    expect(leftOverExposure(life)).toBe(true);
    expect(exposureLeft(life)?.o).toBe('zoe-left-exposed');
    expect(standingOf(life, ZOE, T0 + 7 * DAY, days).standing).toContain('Max told you in the street');
    life = withStep(life, ZOE, 'dating', T0 + 30 * DAY);
    life = withEvent(life, { kind: 'broke-up', who: ZOE, at: T0 + 40 * DAY, o: 'you' });
    expect(leftOverExposure(life)).toBe(false);
    const { standing } = standingOf(life, ZOE, T0 + 41 * DAY, days);
    expect(standing).toContain('NOT together');
    expect(standing).not.toContain('Max told you in the street');
  });
});

describe('a reunion that meets a new deadline still dates the old notes', () => {
  it('broke up, got back together, then Max exposed her to the other: the deadline AND the reunion cut-off are told', () => {
    let life = withStep(emptyTownLife(), ZOE, 'dating', T0);
    life = withEvent(life, { kind: 'broke-up', who: ZOE, at: T0 + DAY, o: 'you' });
    life = withStep(life, ZOE, 'dating', T0 + 10 * DAY);
    life = withStep(life, 'park', 'dating', T0 + 11 * DAY);
    life = withEvent(life, { kind: 'scene', who: ZOE, at: T0 + 12 * DAY, o: SCENE.s8, other: 'park' });
    for (const [k, id] of Object.entries(TOLD)) life = withChoice(life, k, id, T0 + 12 * DAY).life;
    life = withEvent(life, { kind: 'scene', who: ZOE, at: T0 + 12 * DAY + 1, o: CODE.told, other: 'park' });
    const { standing, since } = standingOf(life, ZOE, T0 + 13 * DAY, days);
    expect(standing).toContain('to end it with the other one');
    expect(since).toMatchObject({ at: T0 + 10 * DAY, label: 'you got back together' });
  });
});
