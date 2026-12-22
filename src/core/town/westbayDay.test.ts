// Listening in Westbay counts for the town's daily tasks and titles (docs/town.md §53).
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { CITY_SCENES } from '../../data/city';
import type { CityScene } from './cityTypes';
import { dailyTasks, fixDayTasks, noteConversation, noteWestbay } from './daily';
import { TOWN_LEVELS, townLevel } from './economy';
import { metToday } from './friendship';
import { dailyCount, emptyTownProgress, townDay, updateDaily, type TownProgress } from './progress';
import { openSimWorld, SIM_DEVICE } from './sim/world';
import { availableTitles, equip, lookView } from './wardrobe';
import { westbayXpOf, XP_JOB, XP_SCENE_ANSWER } from './westbayXp';

const NOW = new Date(2027, 0, 4, 20).getTime();
const DAY = townDay(NOW);
const DAY_MS = 86_400_000;
const DEV = 'dev-a';
/** A day whose three tasks are these. */
const withTasks = (...tasks: string[]): TownProgress => updateDaily(emptyTownProgress(), DAY, DEV, (c) => ({ ...c, tasks }), false);
const paid = (p: TownProgress) => dailyTasks(p, DAY, DEV).filter((t) => t.paid).map((t) => t.id);

describe('the daily tasks', () => {
  it('counts what was understood, first listens, whom it was with and a whole episode, and pays each task once', () => {
    let p = withTasks('talk', 'lines', 'episode');
    const one = noteWestbay(p, { who: 'tess', asked: 9, lines: 3, first: 3, episode: true }, NOW, DEV);
    expect(one.tasksPaid.map((t) => t.id)).toEqual(['episode']);
    p = one.progress;
    // the same person again is still one person; a job is nobody
    p = noteWestbay(p, { who: 'tess', asked: 9, lines: 1, first: 0 }, NOW, DEV).progress;
    p = noteWestbay(p, { asked: 9, lines: 3, first: 1 }, NOW, DEV).progress;
    expect(paid(p)).toEqual(['episode']);
    const last = noteWestbay(p, { who: 'rico', asked: 9, lines: 1, first: 0 }, NOW, DEV);
    expect(last.tasksPaid.map((t) => t.id).sort()).toEqual(['lines', 'talk']);
    expect(dailyCount(last.progress, DAY, DEV)).toMatchObject({ lines: 8, first: 4, eps: 1 });
    expect(noteWestbay(last.progress, { who: 'kit', asked: 9, lines: 9, first: 9, episode: true }, NOW, DEV).tasksPaid).toEqual([]);
  });

  it('never counts more first listens than answers understood, nor a broken number', () => {
    const p = fixDayTasks(emptyTownProgress(), DAY, DEV);
    expect(dailyCount(noteWestbay(p, { asked: 9, lines: 1, first: 5 }, NOW, DEV).progress, DAY, DEV)).toMatchObject({ lines: 1, first: 1 });
    expect(dailyCount(noteWestbay(p, { asked: 9, lines: NaN, first: -2 }, NOW, DEV).progress, DAY, DEV)).toMatchObject({ lines: 0, first: 0 });
  });

  it('counts people, not places: Emma at home and Emma in Westbay are one', () => {
    let p = withTasks('talk', 'lines', 'episode');
    p = noteConversation(p, 'cafe', NOW, DEV).progress;
    const same = noteWestbay(p, { who: 'cafe', asked: 2, lines: 0, first: 0 }, NOW, DEV);
    expect(same.tasksPaid).toEqual([]);
    expect(dailyTasks(same.progress, DAY, DEV).find((t) => t.id === 'talk')).toMatchObject({ done: 1, reached: false });
    expect(noteWestbay(same.progress, { who: 'tess', asked: 2, lines: 0, first: 0 }, NOW, DEV).tasksPaid.map((t) => t.id)).toEqual(['talk']);
  });

  it('nothing heard, nothing counted: not even the day of the streak', () => {
    const p = emptyTownProgress();
    expect(noteWestbay(p, { asked: 0, lines: 0, first: 0 }, NOW, DEV)).toEqual({ progress: p, tasksPaid: [] });
    // heard and misunderstood is a day of listening, as in the town
    expect(noteWestbay(p, { asked: 1, lines: 0, first: 0 }, NOW, DEV).progress.days).toEqual([DAY]);
  });

  it('a town resident heard in Westbay is not "met today" at home: their first talk there still pays its friendship', () => {
    const p = noteWestbay(emptyTownProgress(), { who: 'cafe', asked: 9, lines: 2, first: 2 }, NOW, DEV).progress;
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
  // (a day with every kind of task on it, the game read once for all of these: each uses scenes of its own)
  let close = () => undefined as void;
  let set: (now: number) => void;
  let city: typeof import('./cityStore');
  let store: typeof import('./store');
  let dispatch: typeof import('./dispatchStore');
  let xp: () => number;
  beforeAll(async () => {
    vi.resetModules();
    ({ close, set } = openSimWorld(NOW, { 'nghe-noi-am:device-id': JSON.stringify(SIM_DEVICE) }));
    [city, store, dispatch, { westbayXp: xp }] = await Promise.all([import('./cityStore'), import('./store'), import('./dispatchStore'), import('./westbayXp')]);
  });
  afterAll(() => close());
  const all = (s: CityScene, right = s.questions.length) => ({ right, asked: s.questions.length, plays: 1 });
  const episodes = CITY_SCENES.filter((s) => s.kind === 'episode');

  it('a dispatch shift closed before any call was answered leaves the day alone', () => {
    const none = { results: [], right: 0, once: 0, repeated: 0, wrong: 0, stolen: 0, xu: 0 };
    expect(dispatch.endShift(none, [], NOW).tasksPaid).toEqual([]);
    expect(store.loadTownProgress().days).toEqual([]);
  });

  it('scenes heard in Westbay reach a task and a title, told once', () => {
    const tasks: string[] = [];
    const titles: string[] = [];
    const eps = episodes.slice(0, 5);
    for (const s of eps) {
      const e = city.finishCityScene(s, all(s), NOW);
      tasks.push(...e.tasksPaid.map((t) => t.id));
      if (e.newTitle) titles.push(e.newTitle);
    }
    expect(xp()).toBe(eps.reduce((n, s) => n + XP_SCENE_ANSWER * s.questions.length, 0));
    expect(new Set(tasks).size).toBe(tasks.length);
    expect(tasks.some((t) => t === 'lines' || t === 'first')).toBe(true);
    expect(titles).toEqual([TOWN_LEVELS[1].title]);
  });

  it('a scene heard again before it is due counts for nothing: no task, no title point, no day; when it is due it does', () => {
    const s = episodes[5];
    city.finishCityScene(s, all(s, 1), NOW);
    const points = xp();
    const tomorrow = NOW + DAY_MS;
    set(tomorrow);
    const early = city.finishCityScene(s, all(s), tomorrow);
    expect(early).toMatchObject({ xu: 0, counts: false, tasksPaid: [], newTitle: null });
    expect(xp()).toBe(points);
    const p = store.loadTownProgress();
    expect(p.days).toEqual([DAY]);
    expect(dailyCount(p, townDay(tomorrow), SIM_DEVICE)).toMatchObject({ lines: 0, first: 0, met: [] });
    const due = NOW + 3 * DAY_MS;
    set(due);
    expect(city.finishCityScene(s, all(s), due).counts).toBe(true);
    expect(xp()).toBe(points + XP_SCENE_ANSWER * (s.questions.length - 1));
    expect(dailyCount(store.loadTownProgress(), townDay(due), SIM_DEVICE)).toMatchObject({ lines: s.questions.length, eps: 1 });
  });
});
