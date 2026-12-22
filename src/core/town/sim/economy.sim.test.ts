// The game played for a week or two by the simulator (./player.ts, docs/town.md §53), a few outcomes pinned: a content
// or number change that breaks the economy fails here. The bounds are wide on purpose (the targets of §53 with room for
// another path of dice), and nothing here says anything about a person: xu, hearts and titles are a game score.
import { afterEach, describe, expect, it, vi } from 'vitest';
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
const sum = (o: Record<string, number>): number => Object.values(o).reduce((a, b) => a + b, 0);
const lots = (r: SimResult): number[] => Object.entries(r.firsts).filter(([k]) => k.startsWith('build:')).map(([, v]) => v.day);

describe('the economy, played (30 minutes a day, three quarters understood)', () => {
  it('courting Emma: the first date within the first week and not on the first evening, the lots built within ten days, no xu or time left over', { timeout: 120_000 }, async () => {
    const r = await play({ minutes: 30, understood: 0.75, style: 'court', target: 'cafe' }, 9);
    expect(dayOf(r, 'step:date1')).toBeGreaterThanOrEqual(2);
    expect(dayOf(r, 'step:date1')).toBeLessThanOrEqual(7);
    // not married within the week: the ten dates take a game day each
    expect(dayOf(r, 'step:wedding')).toBeGreaterThan(7);
    // the whole town stands within ten days, never on the first two
    expect(r.end.built).toBeGreaterThanOrEqual(12);
    expect(Math.max(...lots(r))).toBeGreaterThanOrEqual(4);
    // what a day pays, and something always left to buy and to do
    const day = r.end.earned / r.days.length;
    expect(day).toBeGreaterThan(70);
    expect(day).toBeLessThan(180);
    expect(dayOf(r, 'out:shop')).toBe(Infinity);
    expect(sum(Object.fromEntries(r.days.map((d) => [d.day, d.idle])))).toBe(0);
    expect(r.deadTasks).toEqual({});
  });

  it('working in Westbay: the city within three days, the first job of the story within eight, and it pays about what the town does', { timeout: 120_000 }, async () => {
    const r = await play({ minutes: 30, understood: 0.75, style: 'jobs' }, 9);
    expect(dayOf(r, 'city')).toBeLessThanOrEqual(3);
    expect(dayOf(r, 'job:job-m2')).toBeLessThanOrEqual(8);
    expect(dayOf(r, 'job:job-live')).toBe(Infinity);
    const day = r.end.earned / r.days.length;
    expect(day).toBeGreaterThan(70);
    expect(day).toBeLessThan(200);
    // a scene or a chapter of Westbay heard for the first time is not listening for nothing (finding 2: it was 1.3 xu a minute)
    const got = r.days.reduce((n, d) => n + (d.earned.city ?? 0) + (d.earned.chapter ?? 0), 0);
    const took = r.days.reduce((n, d) => n + (d.minutes.city ?? 0) + (d.minutes.chapter ?? 0), 0);
    expect(got / took).toBeGreaterThan(1.8);
    // what is heard there counts for the day's tasks and the titles (findings 3 and 4)
    expect(r.tasksDone).toBeGreaterThanOrEqual(13);
    expect(dayOf(r, 'level:4')).toBeLessThanOrEqual(7);
  });

  it('the same seed plays the same game', { timeout: 60_000 }, async () => {
    const p: SimProfile = { minutes: 20, understood: 0.75, style: 'all', target: 'tess' };
    expect(await play(p, 2, 7)).toEqual(await play(p, 2, 7));
  });
});
