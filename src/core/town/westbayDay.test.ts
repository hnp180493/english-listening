// Listening in Westbay counts for the town's daily tasks and titles (docs/town.md §53).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CITY_SCENES } from '../../data/city';
import { dailyTasks, fixDayTasks, noteWestbay } from './daily';
import { TOWN_LEVELS, townLevel } from './economy';
import { metToday } from './friendship';
import { dailyCount, emptyTownProgress, townDay, updateDaily, type TownProgress } from './progress';
import { openSimWorld, SIM_DEVICE } from './sim/world';
import { availableTitles, equip, lookView } from './wardrobe';
import { westbayXpOf, XP_JOB, XP_SCENE_ANSWER } from './westbayXp';

const NOW = new Date(2027, 0, 4, 20).getTime();
const DAY = townDay(NOW);
const DEV = 'dev-a';
/** A day whose three tasks are these. */
const withTasks = (...tasks: string[]): TownProgress => updateDaily(emptyTownProgress(), DAY, DEV, (c) => ({ ...c, tasks }), false);
const paid = (p: TownProgress) => dailyTasks(p, DAY, DEV).filter((t) => t.paid).map((t) => t.id);

describe('the daily tasks', () => {
  it('counts what was understood, first listens, whom it was with and a whole episode, and pays each task once', () => {
    let p = withTasks('talk', 'lines', 'episode');
    const one = noteWestbay(p, { who: 'tess', lines: 3, first: 3, episode: true }, NOW, DEV);
    expect(one.tasksPaid.map((t) => t.id)).toEqual(['episode']);
    p = one.progress;
    // the same person again is still one person; a job is nobody
    p = noteWestbay(p, { who: 'tess', lines: 1, first: 0 }, NOW, DEV).progress;
    p = noteWestbay(p, { lines: 3, first: 1 }, NOW, DEV).progress;
    expect(paid(p)).toEqual(['episode']);
    const last = noteWestbay(p, { who: 'rico', lines: 1, first: 0 }, NOW, DEV);
    expect(last.tasksPaid.map((t) => t.id).sort()).toEqual(['lines', 'talk']);
    expect(dailyCount(last.progress, DAY, DEV)).toMatchObject({ lines: 8, first: 4, eps: 1 });
    expect(noteWestbay(last.progress, { who: 'kit', lines: 9, first: 9, episode: true }, NOW, DEV).tasksPaid).toEqual([]);
  });

  it('never counts more first listens than answers understood, nor a broken number', () => {
    const p = fixDayTasks(emptyTownProgress(), DAY, DEV);
    expect(dailyCount(noteWestbay(p, { lines: 1, first: 5 }, NOW, DEV).progress, DAY, DEV)).toMatchObject({ lines: 1, first: 1 });
    expect(dailyCount(noteWestbay(p, { lines: NaN, first: -2 }, NOW, DEV).progress, DAY, DEV)).toMatchObject({ lines: 0, first: 0 });
  });

  it('a town resident heard in Westbay is not "met today" at home: their first talk there still pays its friendship', () => {
    const p = noteWestbay(emptyTownProgress(), { who: 'cafe', lines: 2, first: 2 }, NOW, DEV).progress;
    expect(metToday(p, 'cafe', NOW)).toBe(false);
  });
});

describe('the titles', () => {
  it('come from the answers of the scenes and the jobs by their best grade', () => {
    const h = (best: number) => ({ at: 1, best, times: 1, last: 1 });
    const j = (best: 'clean' | 'messy' | 'broken') => ({ first: 1, best, times: 1, last: 1, flags: [] });
    expect(westbayXpOf({ heard: {} }, { done: {} })).toBe(0);
    expect(westbayXpOf({ heard: { a: h(2), b: h(3) } }, { done: { x: j('clean'), y: j('messy'), z: j('broken') } })).toBe(5 * XP_SCENE_ANSWER + XP_JOB.clean + XP_JOB.messy);
    // a better grade never takes a point away
    expect(XP_JOB.clean).toBeGreaterThan(XP_JOB.messy);
    expect(XP_JOB.messy).toBeGreaterThan(XP_JOB.broken);
  });

  it('a title reached through Westbay can be worn, and is not shown to somebody who has not reached it', () => {
    const p = emptyTownProgress();
    const xp = TOWN_LEVELS[2].at;
    expect(townLevel(p).index).toBe(0);
    expect(townLevel(p, xp).index).toBe(2);
    expect(availableTitles(p, xp).map((t) => t.id)).toContain('level-2');
    expect(equip(p, 'title', 'level-2', NOW).ok).toBe(false);
    const worn = equip(p, 'title', 'level-2', NOW, xp);
    expect(worn.ok).toBe(true);
    expect(lookView(worn.progress, xp).title?.id).toBe('level-2');
    expect(lookView(worn.progress).title).toBeNull();
  });
});

describe('through the stores', () => {
  let close = () => undefined as void;
  beforeEach(() => vi.resetModules());
  afterEach(() => close());

  it('scenes heard in Westbay reach a task and a title, told once', async () => {
    close = openSimWorld(NOW, { 'nghe-noi-am:device-id': JSON.stringify(SIM_DEVICE) }).close;
    const { finishCityScene } = await import('./cityStore');
    const store = await import('./store');
    const { westbayXp } = await import('./westbayXp');
    const eps = CITY_SCENES.filter((s) => s.kind === 'episode').slice(0, 5);
    const tasks: string[] = [];
    const titles: string[] = [];
    for (const s of eps) {
      const e = finishCityScene(s, { right: s.questions.length, asked: s.questions.length, plays: 1 }, NOW);
      tasks.push(...e.tasksPaid.map((t) => t.id));
      if (e.newTitle) titles.push(e.newTitle);
    }
    expect(westbayXp()).toBe(eps.reduce((n, s) => n + XP_SCENE_ANSWER * s.questions.length, 0));
    expect(new Set(tasks).size).toBe(tasks.length);
    expect(tasks.some((t) => t === 'lines' || t === 'first')).toBe(true);
    expect(titles).toEqual([TOWN_LEVELS[1].title]);
    const { townLevel: level } = await import('./economy');
    expect(level(store.loadTownProgress(), westbayXp()).title).toBe(TOWN_LEVELS[1].title);
  });
});
