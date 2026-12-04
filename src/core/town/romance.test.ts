import { describe, expect, it } from 'vitest';
import { KID_LINES, SUITORS, suitorsFor } from '../../data/romance';
import { TOWN_PLACES } from '../../data/town';
import { emptyTownLife, withEvent, withKid, withProfile, withSeen, withStep, withTalked, type TownLife } from './life';
import { CONFESS_HEARTS, PROPOSE_HEARTS, fillLine, marriedLife, promiseSceneOn, romanceStatus, romanceSteps } from './romance';
import { promiseWhen, type MeetWhen } from './drama';
import { DRAMA_PACKS } from '../../data/romance/drama';
import { townDay } from './progress';
import type { RomanceScene } from './romanceTypes';

const T = new Date(2026, 10, 22, 10).getTime();
const DAY = 86400000;
const man = (life = emptyTownLife()) => withProfile(life, { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);
const woman = () => withProfile(emptyTownLife(), { gender: 'female', name: 'Lan', skin: '#f6d3b8', hair: 'long', hairColor: '#3b2a22' }, T);
const facts = (hearts: number, bouquets = 0, rings = 0) => ({ hearts, bouquets, rings });

describe('who courts whom (owner, 2026-11-22: by the character chosen)', () => {
  it('a man courts the six women (Zoe too, owner 2026-11-24), a woman the five men; Max and Grace are nobody\'s', () => {
    // the town's, then Westbay's first eight (data/city/romance, docs/marriage-plan.md §7)
    expect(suitorsFor('male').map((s) => s.placeId).sort()).toEqual(['amira', 'cafe', 'cinema', 'claire', 'clinic', 'friend', 'office', 'park', 'priya', 'tess']);
    expect(suitorsFor('female').map((s) => s.placeId).sort()).toEqual(['board', 'jonah', 'kit', 'marcus', 'rico', 'school', 'shop', 'square', 'station']);
    expect(romanceSteps(man(), 'cinema', facts(10, 1), T)[0]).toMatchObject({ kind: 'confess' });
    expect(romanceSteps(man(), 'phone', facts(10, 1), T)).toEqual([]);
    expect(romanceSteps(man(), 'home', facts(10, 1), T)).toEqual([]);
    expect(romanceSteps(woman(), 'cafe', facts(10, 1), T)).toEqual([]);
    // no character yet: nothing
    expect(romanceSteps(emptyTownLife(), 'cafe', facts(10, 1), T)).toEqual([]);
  });
});

describe('the way to a wedding', () => {
  it('confess at 8 hearts with a bouquet', () => {
    expect(romanceSteps(man(), 'cafe', facts(CONFESS_HEARTS - 1, 1), T)[0]).toMatchObject({ kind: 'confess', ready: false, need: 'Cần 8 tim (đang 7)' });
    expect(romanceSteps(man(), 'cafe', facts(CONFESS_HEARTS, 0), T)[0]).toMatchObject({ ready: false, need: 'Cần một bó hoa (Tiệm quà)' });
    expect(romanceSteps(man(), 'cafe', facts(CONFESS_HEARTS, 1), T)[0]).toMatchObject({ kind: 'confess', ready: true, records: 'dating' });
  });

  it('three dates, one a day; then the ring at 10 hearts; the wedding the day after', () => {
    let life: TownLife = withStep(man(), 'cafe', 'dating', T);
    // the same day: wait
    expect(romanceSteps(life, 'cafe', facts(9), T + 1000)[0]).toMatchObject({ kind: 'date', ready: false });
    expect(romanceSteps(life, 'cafe', facts(9), T + DAY)[0]).toMatchObject({ kind: 'date', label: 'Hẹn hò lần 1', ready: true, records: 'date1' });
    // somebody else while courting: allowed (docs/marriage-plan.md M5, ./confront.test.ts)
    expect(romanceSteps(life, 'park', facts(10, 1), T + DAY)[0]).toMatchObject({ kind: 'confess', ready: true });
    life = withStep(withStep(withStep(life, 'cafe', 'date1', T + DAY), 'cafe', 'date2', T + 2 * DAY), 'cafe', 'date3', T + 3 * DAY);
    expect(romanceStatus(life, 'cafe')).toBe('Đang hẹn hò · 3/3 buổi hẹn');
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS - 1, 0, 1), T + 4 * DAY)[0]).toMatchObject({ kind: 'proposal', ready: false });
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS, 0, 0), T + 4 * DAY)[0]).toMatchObject({ need: 'Cần một chiếc nhẫn (Tiệm quà)' });
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS, 0, 1), T + 4 * DAY)[0]).toMatchObject({ kind: 'proposal', ready: true });
    life = withStep(life, 'cafe', 'engaged', T + 4 * DAY);
    expect(romanceSteps(life, 'cafe', facts(10), T + 4 * DAY + 1000)[0]).toMatchObject({ kind: 'wedding', ready: false, need: 'Đám cưới vào ngày mai' });
    expect(romanceSteps(life, 'cafe', facts(10), T + 5 * DAY)[0]).toMatchObject({ kind: 'wedding', ready: true, records: 'married' });
    life = withStep(life, 'cafe', 'married', T + 5 * DAY);
    expect(romanceStatus(life, 'cafe')).toBe('Vợ của bạn');
  });

  it('married: a talk a day, a baby after three days, each child a play a day', () => {
    let life = withStep(withStep(man(), 'cafe', 'dating', T), 'cafe', 'married', T + 5 * DAY);
    const day6 = T + 6 * DAY;
    expect(romanceSteps(life, 'cafe', facts(10), day6).map((s) => s.kind)).toEqual(['daily']);
    life = withTalked(life, townDay(day6), 'spouse');
    expect(romanceSteps(life, 'cafe', facts(10), day6)[0]).toMatchObject({ ready: false });
    const day8 = T + 8 * DAY;
    expect(romanceSteps(life, 'cafe', facts(10), day8).map((s) => s.kind)).toEqual(['daily', 'baby']);
    life = withKid(life, 'Bin', 'boy', day8)!.life;
    const steps = romanceSteps(life, 'cafe', facts(10), day8 + DAY);
    expect(steps.map((s) => s.kind)).toEqual(['daily', 'kid']);
    expect(steps[1]).toMatchObject({ label: 'Chơi với Bin', ready: true });
    expect(KID_LINES.baby).toContain(steps[1].scene);
    // another baby only once the youngest is two weeks old
    expect(romanceSteps(life, 'cafe', facts(10), day8 + 14 * DAY).map((s) => s.kind)).toContain('baby');
    expect(romanceSteps(life, 'cafe', facts(10), day8 + 14 * DAY).find((s) => s.kind === 'kid')?.scene).toBeTruthy();
  });

  it('{name} and {kid} are filled in', () => {
    expect(fillLine('Hi {name}, where is {kid}?', 'Lan', 'Bin')).toBe('Hi Lan, where is Bin?');
  });
});

describe('the scenes (data/romance)', () => {
  const scenesOf = () => [
    ...SUITORS.flatMap((s) => [s.confess, ...s.dates, s.proposal, s.vows, ...s.daily].map((scene) => ({ scene, owner: s.placeId, daily: s.daily.includes(scene) }))),
    ...[...KID_LINES.baby, ...KID_LINES.toddler, ...KID_LINES.child].map((scene) => ({ scene, owner: 'kid', daily: false })),
  ];
  const check = (scene: RomanceScene, min: number, max: number) => {
    expect(scene.lines.length, scene.id).toBeGreaterThanOrEqual(min);
    expect(scene.lines.length, scene.id).toBeLessThanOrEqual(max);
    expect(scene.title.trim(), scene.id).not.toBe('');
    expect(scene.scene.trim(), scene.id).not.toBe('');
    for (const l of scene.lines) {
      expect(l.vi.trim(), scene.id).not.toBe('');
      if (l.who === 'narr') expect(l.en, scene.id).toBeUndefined();
      else expect(l.en?.trim(), scene.id).toBeTruthy();
    }
    if (scene.choice) {
      expect(scene.choice.after, scene.id).toBeLessThan(scene.lines.length);
      expect(scene.choice.options.length, scene.id).toBeGreaterThanOrEqual(2);
      for (const o of scene.choice.options) {
        expect(o.id.startsWith(scene.id + '-'), o.id).toBe(true);
        expect(o.reply.length, o.id).toBeGreaterThanOrEqual(1);
        expect(Math.abs(o.points), o.id).toBeLessThanOrEqual(30);
      }
    }
  };

  it('every courtable resident has the whole way and lives in this town', () => {
    const ids = new Set(TOWN_PLACES.map((p) => p.id));
    expect(SUITORS).toHaveLength(11);
    for (const s of SUITORS) {
      expect(ids.has(s.placeId), s.placeId).toBe(true);
      expect(s.dates).toHaveLength(3);
      expect(s.daily.length, s.placeId).toBeGreaterThanOrEqual(8);
      expect(s.confess.id).toBe(`${s.placeId}-confess`);
      expect(s.proposal.id).toBe(`${s.placeId}-proposal`);
      expect(s.dates.map((d) => d.id)).toEqual([1, 2, 3].map((n) => `${s.placeId}-date-${n}`));
      expect(s.dates.some((d) => !!d.choice), `${s.placeId}: a date with a choice`).toBe(true);
    }
  });

  it('every scene has the right length, a meaning for each line, a unique id; no child named before there is one', () => {
    const seen = new Set<string>();
    for (const { scene, owner, daily } of scenesOf()) {
      expect(seen.has(scene.id), scene.id).toBe(false);
      seen.add(scene.id);
      if (daily) check(scene, 3, 5);
      else check(scene, 5, 9);
      if (owner !== 'kid') expect(JSON.stringify(scene), scene.id).not.toContain('{kid}');
    }
    expect(KID_LINES.baby.length).toBeGreaterThanOrEqual(6);
    expect(KID_LINES.toddler.length).toBeGreaterThanOrEqual(8);
    expect(KID_LINES.child.length).toBeGreaterThanOrEqual(10);
  });
});

describe('where each scene happens (data/romance/places)', () => {
  it('every confession, date and proposal has a spot in this town; vows are on the plaza', async () => {
    const { SCENE_SPOTS, sceneSpot } = await import('../../data/romance/places');
    const { TOWN_WORLD } = await import('../../data/townWorld');
    const districts = new Set<string>((TOWN_WORLD.districts ?? []).map((d) => d.id));
    const places = new Set(TOWN_PLACES.map((p) => p.id));
    for (const s of SUITORS) {
      for (const scene of [s.confess, ...s.dates, s.proposal]) {
        const spot = SCENE_SPOTS[scene.id];
        expect(spot, scene.id).toBeDefined();
        if (spot.kind === 'place') expect(places.has(spot.id), scene.id).toBe(true);
        if (spot.kind === 'district') expect(districts.has(spot.id), scene.id).toBe(true);
      }
      expect(sceneSpot(s.vows.id)).toEqual({ kind: 'district', id: 'plaza' });
      expect(sceneSpot(s.daily[0].id)).toBeNull();
    }
  });

  it('a date at a place still an empty lot waits for it to be built', () => {
    const life = withStep(man(), 'cafe', 'dating', T);
    // Emma's second date is at the cinema
    const two = withStep(life, 'cafe', 'date1', T + DAY);
    const notYet = romanceSteps(two, 'cafe', { ...facts(9), built: (id) => id !== 'cinema' }, T + 2 * DAY)[0];
    expect(notYet).toMatchObject({ kind: 'date', ready: false, need: 'Cần xây Rạp phim trước', spot: { kind: 'place', id: 'cinema' } });
    expect(romanceSteps(two, 'cafe', { ...facts(9), built: () => true }, T + 2 * DAY)[0]).toMatchObject({ ready: true });
  });
});

describe('a meeting falls on the day its scene names (docs/marriage-plan.md §16)', () => {
  /** Every promise scene that names a day other than tomorrow; every other one says tomorrow (or names nothing). */
  const NAMED: Record<string, MeetWhen> = {
    'board-promise-2': 6, // "Saturday, after the volunteers, I'm free."
    'shop-promise-2': 4, // "Thursday, after work, meet me at the fishing pier."
    'clinic-promise-1': 0, // "So Sunday, around ten, meet me down by the lake."
    'tess-promise-2': 5, // "Friday at seven. The seafront."
    'priya-promise-2': 4, // "Thursday evening, at Gianna's."
    'amira-promise-2': 0, // "So, Sunday morning. Meet me at the ferry"
    'rico-promise-2': 'tonight', // "Theo's got the ferry tonight … I'm free at ten."
  };
  const VI_DAYS = ['chủ nhật', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'];
  const CODES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const promises = DRAMA_PACKS.flatMap((p) => p.promises);

  it('every promise scene reads to the day it names', () => {
    expect(promises.length).toBeGreaterThanOrEqual(38);
    for (const s of promises) expect(promiseWhen(s), s.id).toEqual(NAMED[s.id] ?? 'tomorrow');
    for (const id of Object.keys(NAMED)) expect(promises.some((s) => s.id === id), id).toBe(true);
  });

  it('what the learner is asked to note agrees with that day', () => {
    for (const s of promises) {
      const when = promiseWhen(s);
      const entries = s.blocks.flatMap((b) => (b.kind === 'notebook' ? b.entries : []));
      const place = entries.find((e) => e.key === 'place');
      expect(place, s.id).toBeDefined();
      const label = place!.label.toLowerCase();
      const named = VI_DAYS.findIndex((d) => label.includes(d));
      const saysTomorrow = /(^|\s)mai(\s|$)/.test(label);
      if (when === 'tomorrow') {
        expect(saysTomorrow, `${s.id}: "${place!.label}"`).toBe(true);
        expect(named, s.id).toBe(-1);
      } else if (when === 'tonight') {
        expect(label, s.id).toContain('nay');
      } else {
        expect(saysTomorrow, s.id).toBe(false);
        const dayEntry = entries.find((e) => e.key === 'when' && CODES.includes(e.answer));
        expect(named === when || dayEntry?.answer === CODES[when], `${s.id}: "${place!.label}"`).toBe(true);
      }
    }
  });

  it('Tom\'s "Saturday" heard on any day: the meeting on the Saturday after, never before', () => {
    let life: TownLife = woman();
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, 'board', s, T + i * DAY);
    // the birthday already told, so the day's talk can set a meeting
    life = withEvent(life, { kind: 'noted', who: 'board', at: T + 6 * DAY, o: 'birthday:01-01' });
    // past the honeymoon, the first day whose talk is Tom's "Saturday" scene
    let at = T + 14 * DAY;
    while (promiseSceneOn('board', at)?.id !== 'board-promise-2') at += DAY;
    const step = romanceSteps(life, 'board', facts(10), at).find((s) => s.kind === 'promise');
    expect(step?.drama?.id).toBe('board-promise-2');
    const heard = townDay(at);
    life = withEvent(withTalked(withSeen(life, heard), heard, 'spouse'), { kind: 'promise', who: 'board', at, o: 'woods-hill', ok: true });
    for (let n = 1; n <= 7; n++) {
      const now = at + n * DAY;
      const day = townDay(now);
      life = withTalked(withSeen(life, day), day, 'spouse');
      const meet = marriedLife(life, now)?.pending.meet ?? null;
      if (new Date(now).getDay() === 6) {
        expect(meet, day).toEqual({ noted: 'woods-hill', ok: true, due: day });
        expect(romanceSteps(life, 'board', facts(10), now).find((s) => s.kind === 'meet')).toMatchObject({ meetOk: true, ready: true });
        break;
      }
      expect(meet, day).toBeNull();
      expect(marriedLife(life, now)?.pending.quarrel ?? null, day).toBeNull();
    }
  });
});
