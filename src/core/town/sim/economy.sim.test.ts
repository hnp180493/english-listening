// The game played for a few days by the simulator (./player.ts, docs/town.md §53), a few outcomes pinned: a content
// or number change that breaks the economy fails here. The bounds are wide on purpose (the targets of §53 with room for
// another path of dice), and nothing here says anything about a person: xu, hearts and titles are a game score.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CITY_XU } from '../city';
import type { SimProfile, SimResult } from './player';
import { openSimWorld, SIM_DEVICE } from './world';

const START = new Date(2027, 0, 4, 20).getTime();
let close = () => undefined as void;
afterEach(() => close());

async function play(profile: SimProfile, days: number, seed = 1): Promise<SimResult> {
  vi.resetModules();
  const world = openSimWorld(START, { 'nghe-noi-am:device-id': JSON.stringify(SIM_DEVICE) });
  close = world.close;
  const { simulate } = await import('./player');
  return simulate(profile, seed, days, START, world.set);
}
const dayOf = (r: SimResult, id: string): number => r.firsts[id]?.day ?? Infinity;
const lots = (r: SimResult): number[] => Object.entries(r.firsts).filter(([k]) => k.startsWith('build:')).map(([, v]) => v.day);
const perDay = (r: SimResult): number => r.end.earned / r.days.length;
/** Nothing to do for a while, or a task on show that cannot be done: now and then, not as a rule. */
function rarelyStuck(r: SimResult, minutes: number): void {
  expect(r.days.reduce((n, d) => n + d.idle, 0)).toBeLessThan(0.1 * minutes * r.days.length);
  expect(Object.values(r.deadTasks).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(1);
}

describe('the economy, played (30 minutes a day, three quarters understood)', () => {
  it('courting Emma for six days: a first date, not on the first evening, no wedding yet; most lots built, not all at once; xu always wanted', { timeout: 120_000 }, async () => {
    const r = await play({ minutes: 30, understood: 0.75, style: 'court', target: 'cafe' }, 6);
    expect(dayOf(r, 'step:date1')).toBeGreaterThanOrEqual(2);
    expect(dayOf(r, 'step:date1')).toBeLessThanOrEqual(6);
    expect(dayOf(r, 'step:wedding')).toBe(Infinity);
    expect(r.end.built).toBeGreaterThanOrEqual(9);
    expect(Math.max(...lots(r))).toBeGreaterThanOrEqual(4);
    expect(perDay(r)).toBeGreaterThan(70);
    expect(perDay(r)).toBeLessThan(180);
    expect(dayOf(r, 'out:shop')).toBe(Infinity);
    rarelyStuck(r, 30);
  });

  it('working in Westbay for five days: the city within three, the first job of the story, about the pay of the town; and the same seed plays the same game', { timeout: 120_000 }, async () => {
    const profile: SimProfile = { minutes: 30, understood: 0.75, style: 'jobs' };
    const r = await play(profile, 5);
    expect(dayOf(r, 'city')).toBeLessThanOrEqual(3);
    expect(dayOf(r, 'job:job-m2')).toBeLessThanOrEqual(5);
    expect(dayOf(r, 'job:job-live')).toBe(Infinity);
    expect(perDay(r)).toBeGreaterThan(70);
    expect(perDay(r)).toBeLessThan(200);
    // what a scene or a chapter of Westbay pays a minute, against what one right answer pays: too few questions for its
    // length, or scenes that no longer pay, fail here (finding 2 is about CITY_XU itself)
    const got = r.days.reduce((n, d) => n + (d.earned.city ?? 0) + (d.earned.chapter ?? 0), 0);
    const took = r.days.reduce((n, d) => n + (d.minutes.city ?? 0) + (d.minutes.chapter ?? 0), 0);
    expect(got / took).toBeGreaterThan(0.45 * CITY_XU);
    rarelyStuck(r, 30);
    close();
    expect((await play(profile, 2)).days).toEqual(r.days.slice(0, 2));
  });
});
