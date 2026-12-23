import { afterEach, describe, expect, it } from 'vitest';
import { ledgerClock, setStoryClock, steadyLedger } from './storyClock';
import { GAME_DAY_MS } from './clockMath';
import { KID_LINES, SUITORS, suitorsFor } from '../../data/romance';
import { TOWN_PLACES } from '../../data/town';
import { emptyTownLife, relationsOf, withChoice, withEvent, withKid, withProfile, withSeen, withStep, withTalked, type TownLife } from './life';
import { CONFESS_HEARTS, PROPOSE_HEARTS, fillLine, marriedLife, promiseSceneOn, romanceStatus, pastFact, romanceSteps } from './romance';
import { promiseWhen, type MeetWhen } from './drama';
import { DRAMA_PACKS } from '../../data/romance/drama';
import { townDay } from './progress';
import { badDateFlag, isMakeUpDate, remembered, suitorScenes, type RomanceScene } from './romanceTypes';
import { isBranching, routeFlags } from './romanceBranch';
import { DRAMA_DATES, dramaWritten } from './datesDrama.testkit';
import { SUITOR as LILY } from '../../data/romance/park';

const T = new Date(2026, 10, 22, 10).getTime();
const DAY = 86400000;
const man = (life = emptyTownLife()) => withProfile(life, { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);
const woman = () => withProfile(emptyTownLife(), { gender: 'female', name: 'Lan', skin: '#f6d3b8', hair: 'long', hairColor: '#3b2a22' }, T);
const facts = (hearts: number, bouquets = 0, rings = 0) => ({ hearts, bouquets, rings });
/** The dates after the first three (Suitor.moreDates) heard, one a day from `from`; the day after the last. */
const moreHeard = (life: TownLife, who: string, from: number) => {
  const more = SUITORS.find((s) => s.placeId === who)?.moreDates ?? [];
  return { life: more.reduce((l, d, i) => withEvent(l, { kind: 'scene', who, at: from + i * DAY, o: d.id }), life), at: from + more.length * DAY };
};

import { untoldEpisode } from './episodes';
import { emptyTownProgress, updateEpisode } from './progress';
import { MAX_DRAMA_SCENE_IDS } from '../../data/romance/maxDrama';
import { storiesOfPlace } from '../../data/townStories';

describe('remembered ifEx / unlessEx (any past ex)', () => {
  it('keeps ifEx only when hasEx, and unlessEx only when not', () => {
    const scene = {
      id: 'x',
      title: 't',
      scene: 's',
      lines: [
        { who: 'them' as const, en: 'A', vi: 'A', ifEx: true },
        { who: 'them' as const, en: 'B', vi: 'B', unlessEx: true },
        { who: 'them' as const, en: 'C', vi: 'C' },
      ],
    };
    expect(remembered(scene, new Set(), { hasEx: true }).lines.map((l) => l.en)).toEqual(['A', 'C']);
    expect(remembered(scene, new Set(), { hasEx: false }).lines.map((l) => l.en)).toEqual(['B', 'C']);
    expect(remembered(scene, new Set(), {}).lines.map((l) => l.en)).toEqual(['B', 'C']);
  });
});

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
  it("A confession waits for the story told by then (Zoe's: she is seeing Max); once together that news is past", () => {
    const heard = (who: string, n: number) => {
      let p = emptyTownProgress();
      for (let i = 1; i <= n; i++) p = updateEpisode(p, `${who}-${i}`, (e) => ({ ...e, stage: 1, at: T, okAt: T }));
      return untoldEpisode(p, who, CONFESS_HEARTS);
    };
    // the same for everybody who can be courted: every episode open by the confession's 8 hearts
    for (const s of SUITORS) {
      const open = storiesOfPlace(s.placeId).filter((e) => (e.requires?.hearts ?? 0) <= CONFESS_HEARTS).length;
      expect(open, s.placeId).toBeGreaterThanOrEqual(6);
      expect(heard(s.placeId, open - 1), s.placeId).toBe(open);
      expect(heard(s.placeId, open), s.placeId).toBeNull();
    }
    expect(romanceSteps(man(), 'cinema', { ...facts(10, 1), untold: heard('cinema', 5) }, T)[0]).toMatchObject({ kind: 'confess', ready: false, need: 'Nghe hết tập 6 của Zoe trước đã' });
    expect(romanceSteps(man(), 'cinema', { ...facts(10, 1), untold: heard('cinema', 6) }, T)[0]).toMatchObject({ kind: 'confess', ready: true });
    expect(pastFact(man(), 'cinema:date-with-max', T)).toBe(false);
    expect(pastFact(withStep(man(), 'cinema', 'dating', T), 'cinema:date-with-max', T)).toBe(true);
    expect(pastFact(withStep(man(), 'cinema', 'dating', T), 'cinema:makes-films', T)).toBe(false);
    // Mia's sister marries on their seventh date
    expect(pastFact(man(), 'friend:sister-wedding', T)).toBe(false);
    expect(pastFact(withStep(man(), 'friend', 'dating', T), 'friend:sister-wedding', T)).toBe(true);
  });

  it('confess at 8 hearts with a bouquet', () => {
    expect(romanceSteps(man(), 'cafe', facts(CONFESS_HEARTS - 1, 1), T)[0]).toMatchObject({ kind: 'confess', ready: false, need: 'Cần 8 tim (đang 7)' });
    expect(romanceSteps(man(), 'cafe', facts(CONFESS_HEARTS, 0), T)[0]).toMatchObject({ ready: false, need: 'Cần một bó hoa (Tiệm quà)' });
    expect(romanceSteps(man(), 'cafe', facts(CONFESS_HEARTS, 1), T)[0]).toMatchObject({ kind: 'confess', ready: true, records: 'dating' });
  });

  it('the dates, one a day; then the ring at 10 hearts; the wedding the day after', () => {
    let life: TownLife = withStep(man(), 'cafe', 'dating', T);
    // the same day: wait
    expect(romanceSteps(life, 'cafe', facts(9), T + 1000)[0]).toMatchObject({ kind: 'date', ready: false });
    expect(romanceSteps(life, 'cafe', facts(9), T + DAY)[0]).toMatchObject({ kind: 'date', label: 'Hẹn hò lần 1', ready: true, records: 'date1' });
    // somebody else while courting: allowed (docs/marriage-plan.md M5, ./confront.test.ts)
    expect(romanceSteps(life, 'park', facts(10, 1), T + DAY)[0]).toMatchObject({ kind: 'confess', ready: true });
    life = withStep(withStep(withStep(life, 'cafe', 'date1', T + DAY), 'cafe', 'date2', T + 2 * DAY), 'cafe', 'date3', T + 3 * DAY);
    expect(romanceStatus(life, 'cafe')).toBe('Đang hẹn hò · 3/10 buổi hẹn');
    // three dates are not enough: the fourth comes before the ring
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS, 0, 1), T + 4 * DAY)[0]).toMatchObject({ kind: 'date', label: 'Hẹn hò lần 4', heard: 'cafe-date-4' });
    const all = moreHeard(life, 'cafe', T + 4 * DAY);
    life = all.life;
    const at = all.at;
    expect(romanceStatus(life, 'cafe')).toBe('Đang hẹn hò · 10/10 buổi hẹn');
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS - 1, 0, 1), at)[0]).toMatchObject({ kind: 'proposal', ready: false });
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS, 0, 0), at)[0]).toMatchObject({ need: 'Cần một chiếc nhẫn (Tiệm quà)' });
    expect(romanceSteps(life, 'cafe', facts(PROPOSE_HEARTS, 0, 1), at)[0]).toMatchObject({ kind: 'proposal', ready: true });
    life = withStep(life, 'cafe', 'engaged', at);
    expect(romanceSteps(life, 'cafe', facts(10), at + 1000)[0]).toMatchObject({ kind: 'wedding', ready: false, need: 'Đám cưới vào ngày mai' });
    expect(romanceSteps(life, 'cafe', facts(10), at + DAY)[0]).toMatchObject({ kind: 'wedding', ready: true, records: 'married' });
    life = withStep(life, 'cafe', 'married', at + DAY);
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

const drama = (scene: RomanceScene): boolean => MAX_DRAMA_SCENE_IDS.has(scene.id);

describe('the scenes (data/romance)', () => {
  const scenesOf = () => [
    ...SUITORS.flatMap((s) =>
      suitorScenes(s).map((scene) => ({
        scene,
        daily: s.daily.includes(scene),
        // a scene that may name the child: the spouse's own baby scene, a chapter told once there is one
        kid: scene === s.baby || (s.story ?? []).some((c) => c === scene && c.kid === 'some'),
        // (and on a branching route, every flag it sets: core/town/romanceBranch routeFlags)
        options: new Set([...suitorScenes(s).flatMap((x) => x.choice?.options.map((o) => o.id) ?? []), ...routeFlags(s)]),
      })),
    ),
    ...[...KID_LINES.baby, ...KID_LINES.toddler, ...KID_LINES.child].map((scene) => ({ scene, daily: false, kid: true, options: new Set<string>() })),
  ];
  const check = (scene: RomanceScene, min: number, max: number, options: ReadonlySet<string> = new Set()) => {
    // a line that remembers a choice names one of this suitor's options; the scene is the right length either way
    for (const l of scene.lines) for (const o of [l.if, l.unless]) if (o) expect(options.has(o), `${scene.id}: ${o}`).toBe(true);
    // a branching scene's length is counted along each way through it (./romanceBranch.test.ts)
    for (const life of isBranching(scene) ? [] : ([{}, { hasEx: true }, { hasEx: false }] as const)) {
      for (const shown of [remembered(scene, new Set(), life), remembered(scene, options, life)]) {
        expect(shown.lines.length, scene.id).toBeGreaterThanOrEqual(min);
        expect(shown.lines.length, scene.id).toBeLessThanOrEqual(max);
        if (shown.choice) expect(shown.choice.after, scene.id).toBeLessThan(shown.lines.length);
      }
    }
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
      // everybody in the town has ten dates (docs/town.md §15)
      const numbered = (s.moreDates ?? []).filter((d) => !isMakeUpDate(d));
      expect(numbered.map((d) => d.id)).toEqual([4, 5, 6, 7, 8, 9, 10].map((n) => `${s.placeId}-date-${n}`));
      // a make-up date is one more: right after the date that can go badly, opened by that date's flag alone
      (s.moreDates ?? []).forEach((d, i, all) => {
        if (!isMakeUpDate(d)) return;
        expect(DRAMA_DATES[s.placeId]?.makeUp, d.id).toBe(d.id);
        expect(all[i - 1].id + 'b').toBe(d.id);
        expect(d.if, d.id).toBe(badDateFlag(s.placeId, Number(all[i - 1].id.split('-').at(-1))));
        expect(d.unless, d.id).toBeUndefined();
      });
      expect((s.story ?? []).map((d) => d.id)).toEqual((s.story ?? []).map((_, i) => `${s.placeId}-story-${i + 1}`));
      if (s.baby) expect(s.baby.id).toBe(`${s.placeId}-baby`);
    }
  });

  it('every scene has the right length, a meaning for each line, a unique id; no child named before there is one', () => {
    const seen = new Set<string>();
    for (const { scene, daily, kid, options } of scenesOf()) {
      expect(seen.has(scene.id), scene.id).toBe(false);
      seen.add(scene.id);
      if (daily) check(scene, 3, 5, options);
      else check(scene, drama(scene) ? 1 : 4, drama(scene) ? 18 : 9, options);
      if (!kid) expect(JSON.stringify(scene), scene.id).not.toContain('{kid}');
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
      for (const scene of [s.confess, ...s.dates, ...(s.moreDates ?? []), s.proposal]) {
        const spot = SCENE_SPOTS[scene.id];
        expect(spot, scene.id).toBeDefined();
        if (spot.kind === 'place') expect(places.has(spot.id), scene.id).toBe(true);
        if (spot.kind === 'district') expect(districts.has(spot.id), scene.id).toBe(true);
      }
      expect(sceneSpot(s.vows.id)).toEqual({ kind: 'district', id: 'plaza' });
      expect(sceneSpot(s.daily[0].id)).toBeNull();
      // a chapter of married life is played in a part of town, never at a place that could still be a lot
      for (const c of s.story ?? []) {
        const spot = sceneSpot(c.id);
        if (spot) expect(spot.kind === 'district' ? districts.has(spot.id) : spot.kind === 'activity', c.id).toBe(true);
      }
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
        expect(meet, day).toEqual({ noted: 'woods-hill', ok: true, due: day, set: at });
        expect(romanceSteps(life, 'board', facts(10), now).find((s) => s.kind === 'meet')).toMatchObject({ meetOk: true, ready: true });
        break;
      }
      expect(meet, day).toBeNull();
      expect(marriedLife(life, now)?.pending.quarrel ?? null, day).toBeNull();
    }
  });

  it.each(DRAMA_PACKS.map((p) => p.who))('%s: the meeting kept is the one that was promised, whatever day it falls on', (who) => {
    const pack = DRAMA_PACKS.find((p) => p.who === who)!;
    expect(pack.kept.length).toBe(pack.promises.length); // kept scene i is written for promise i: its place and what they brought
    let wed: TownLife = suitorsFor('male').some((s) => s.placeId === who) ? man() : woman();
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) wed = withStep(wed, who, s, T + i * DAY);
    pack.promises.forEach((promise, i) => {
      let at = T + 14 * DAY;
      while (promiseSceneOn(who, at)?.id !== promise.id) at += DAY;
      const life = withEvent(wed, { kind: 'promise', who, at, o: 'there', ok: true });
      const meet = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((n) => romanceSteps(withSeen(life, townDay(at + n * DAY)), who, facts(10), at + n * DAY).filter((s) => s.kind === 'meet'));
      expect(meet.map((s) => s.drama?.id), promise.id).toEqual([pack.kept[i].id]);
    });
  });
});

// (the old route's line; gone once her dates with drama are in: ./datesDrama.test.ts has theirs)
describe.skipIf(dramaWritten('cafe'))("Emma's dates 4-10 (data/romance/cafe.ts)", () => {
  it('turning her sign around for her on date 8 is spoken of on dates 9 and 10', () => {
    const emma = SUITORS.find((s) => s.placeId === 'cafe')!;
    const [nine, ten] = emma.moreDates!.slice(5);
    const told = (s: RomanceScene, flags: string[]) => remembered(s, new Set(flags)).lines.map((l) => l.en ?? '').join(' ');
    expect(told(nine, [])).toContain("How did you know I'd be here?");
    expect(told(nine, ['cafe-date-8-c'])).toContain('Even after I yelled at you.');
    expect(told(nine, ['cafe-date-8-c'])).not.toContain("How did you know I'd be here?");
    expect(told(ten, [])).not.toContain('Then turn the sign.');
    expect(told(ten, ['cafe-date-8-c'])).toContain('Then turn the sign.');
  });
});

describe("the others' longer routes (docs/town.md §15)", () => {
  it.each(['clinic', 'friend', 'office', 'square', 'shop', 'station', 'board', 'school'].filter((id) => !dramaWritten(id)))('%s: the hurtful answer on date 8 changes how date 9 opens', (id) => {
    const [eight, nine] = SUITORS.find((s) => s.placeId === id)!.moreDates!.slice(4, 6);
    const flag = `${id}-date-8-c`;
    // the third answer is the one that costs points
    expect(eight.choice?.options.find((o) => o.id === flag)?.points).toBeLessThan(0);
    const hurt = nine.lines.find((l) => l.if === flag)!.en!;
    const other = nine.lines.find((l) => l.unless === flag)!.en!;
    const told = (flags: string[]) => remembered(nine, new Set(flags)).lines.map((l) => l.en ?? '');
    expect(told([])).toContain(other);
    expect(told([])).not.toContain(hurt);
    expect(told([flag])).toContain(hurt);
    expect(told([flag])).not.toContain(other);
  });
});

describe("Ben's date 7 (data/romance/shop.ts)", () => {
  it('opens on the question about a real stage only when it was asked on date 5, the choice still after "eight years ago"', () => {
    const seven = SUITORS.find((s) => s.placeId === 'shop')!.moreDates![3];
    for (const [flags, first] of [
      [[], 'Remember the seagulls? You never asked if I did it for real.'],
      [['shop-date-5-a'], 'You asked if I ever did it on a real stage.'],
    ] as const) {
      const shown = remembered(seven, new Set<string>(flags));
      expect(shown.lines[0].en).toBe(first);
      expect(shown.lines[1].en).toContain('I did. In the city');
      expect(shown.lines[shown.choice!.after].en).toBe('That was eight years ago.');
    }
  });
});

describe("Lily's route: more dates, married life's story, memories (data/romance/park.ts)", () => {
  const lily = (life = man()) => withStep(life, 'park', 'dating', T);
  const heard = (life: TownLife, id: string, at: number) => withEvent(life, { kind: 'scene', who: 'park', at, o: id });
  const threeDates = (life: TownLife) => withStep(withStep(withStep(life, 'park', 'date1', T + DAY), 'park', 'date2', T + 2 * DAY), 'park', 'date3', T + 3 * DAY);
  const married = () => withStep(withStep(threeDates(lily()), 'park', 'engaged', T + 4 * DAY), 'park', 'married', T + 5 * DAY);
  const more = LILY.moreDates ?? [];
  const story = LILY.story ?? [];
  /** The day's talk with her (the story's chapter, or married life's telling a birthday, setting a meeting, a cool day). */
  const talk = (life: TownLife, at: number) => romanceSteps(life, 'park', facts(10), at).find((s) => ['daily', 'tell', 'promise', 'cool', 'anniv-tell'].includes(s.kind));
  /** Talked through: a chapter heard, a birthday noted. */
  const talked = (life: TownLife, step: NonNullable<ReturnType<typeof talk>>, at: number) => {
    let out = withTalked(withSeen(life, townDay(at)), townDay(at), 'spouse');
    if (step.heard) out = heard(out, step.heard, at);
    if (step.kind === 'tell') out = withEvent(out, { kind: 'noted', who: 'park', at, o: 'birthday:06-30' });
    if (step.kind === 'anniv-tell' && step.anniv) out = withEvent(out, { kind: 'noted', who: 'park', at, o: `anniv-${step.anniv.n}:${step.anniv.day}` });
    // a meeting set, and kept
    if (step.kind === 'promise') out = withEvent(withEvent(out, { kind: 'promise', who: 'park', at, o: 'lake', ok: true }), { kind: 'kept', who: 'park', at: at + 1000, ok: true });
    return out;
  };

  it('after the three dates come her more, in order, one a day; the proposal only after the last', () => {
    expect(more.length).toBeGreaterThanOrEqual(5);
    let life = threeDates(lily());
    let at = T + 4 * DAY;
    expect(romanceStatus(life, 'park', at)).toBe(`Đang hẹn hò · 3/${3 + more.length} buổi hẹn`);
    more.forEach((d, i) => {
      const step = romanceSteps(life, 'park', facts(10, 0, 1), at)[0];
      expect(step, d.id).toMatchObject({ kind: 'date', label: `Hẹn hò lần ${4 + i}`, ready: true, heard: d.id });
      expect(step.scene?.id).toBe(d.id);
      life = heard(life, d.id, at);
      // the same day: one step a day
      expect(romanceSteps(life, 'park', facts(10, 0, 1), at + 1000)[0], d.id).toMatchObject({ ready: false, need: 'Mai hẵng tiếp: mỗi ngày một bước' });
      at += DAY;
    });
    expect(romanceStatus(life, 'park', at)).toBe(`Đang hẹn hò · ${3 + more.length}/${3 + more.length} buổi hẹn`);
    expect(romanceSteps(life, 'park', facts(10, 0, 1), at)[0]).toMatchObject({ kind: 'proposal', ready: true });
  });

  describe('on game days (the story clock)', () => {
    afterEach(() => setStoryClock(null));
    it('one step a GAME day: a date heard today waits for the next game day, not the next real day', () => {
      let life = threeDates(lily());
      // early in a game day, so a minute later is still that day
      const at = Math.floor((T + 4 * DAY) / GAME_DAY_MS) * GAME_DAY_MS + 60_000;
      setStoryClock(ledgerClock(steadyLedger(at - 2 * GAME_DAY_MS, at + 5 * GAME_DAY_MS)));
      life = withEvent(life, { kind: 'scene', who: 'park', at, o: more[0].id });
      // the same game day: no more today
      expect(romanceSteps(life, 'park', facts(10, 0, 1), at + 60_000)[0]).toMatchObject({ ready: false, need: 'Mai hẵng tiếp: mỗi ngày một bước' });
      // the next game day, a quarter of an hour later and still the same real day: the next date is open
      expect(romanceSteps(life, 'park', facts(10, 0, 1), at + GAME_DAY_MS)[0]).toMatchObject({ kind: 'date', ready: true, heard: more[1].id });
    });
  });

  it('a second courtship of her: one date, none of the more', () => {
    let life = withEvent(lily(), { kind: 'broke-up', who: 'park', at: T + 4 * DAY });
    life = withEvent(life, { kind: 'dating', who: 'park', at: T + 20 * DAY });
    life = withStep(life, 'park', 'date1', T + 21 * DAY);
    expect(romanceSteps(life, 'park', facts(10, 0, 1), T + 22 * DAY)[0]).toMatchObject({ kind: 'proposal' });
    expect(romanceStatus(life, 'park', T + 22 * DAY)).toBe('Đang hẹn hò · 1/1 buổi hẹn');
  });

  it('a second courtship of Zoe after she ended it at the crisis: her own date (Suitor.again), not the first date again', () => {
    let life = withStep(man(), 'cinema', 'dating', T);
    life = withChoice(life, 'cinema-date-8:again', 'cinema-date-8-c2', T + 3 * DAY).life;
    life = withEvent(life, { kind: 'broke-up', who: 'cinema', at: T + 4 * DAY });
    life = withEvent(life, { kind: 'dating', who: 'cinema', at: T + 20 * DAY });
    const step = romanceSteps(life, 'cinema', facts(10, 0, 1), T + 21 * DAY)[0];
    expect(step).toMatchObject({ kind: 'date', label: 'Hẹn hò lần 1', records: 'date1' });
    expect(step.scene?.id).toBe('cinema-again-1');
    // she did not walk out: the first date, as before
    let plain = withEvent(withStep(man(), 'cinema', 'dating', T), { kind: 'broke-up', who: 'cinema', at: T + 4 * DAY });
    plain = withEvent(plain, { kind: 'dating', who: 'cinema', at: T + 20 * DAY });
    expect(romanceSteps(plain, 'cinema', facts(10, 0, 1), T + 21 * DAY)[0].scene?.id).toBe('cinema-date-1');
  });

  it("married: the day's talk tells the story in order, then the usual rotation; the child's chapters wait for a child", () => {
    let life = married();
    const told: string[] = [];
    let at = T + 6 * DAY;
    for (let n = 0; n < story.length * 3 && told.length < story.length; n++, at += DAY) {
      const step = talk(life, at);
      if (!step) break;
      if (step.kind === 'daily' && !step.heard) break;
      if (step.heard) told.push(step.heard);
      life = talked(life, step, at);
    }
    // without a child: every chapter but the child's, in order
    expect(told).toEqual(story.filter((c) => c.kid !== 'some').map((c) => c.id));
    const after = romanceSteps(life, 'park', facts(10), at).find((s) => s.kind === 'daily');
    expect(LILY.daily).toContain(after?.scene);
    // a child comes: their chapters now, naming the youngest
    life = withKid(life, 'Bin', 'boy', at)!.life;
    let next = talk(life, at);
    for (let n = 0; n < 10 && next && !next.heard; n++) {
      life = talked(life, next, at);
      at += DAY;
      next = talk(life, at);
    }
    expect(next?.heard).toBe(story.find((c) => c.kid === 'some')?.id);
    expect(next?.kidId).toBeTruthy();
  });

  it('married again to the same person, their child is still theirs: no "no child yet" chapter, no first-baby scene', () => {
    // (each marriage has its own id, and a child keeps the one it was born in)
    const again = (life: TownLife) => {
      let out = withEvent(life, { kind: 'filed', who: 'park', at: T + 60 * DAY, o: 'you' });
      (['dating', 'date1', 'engaged', 'married'] as const).forEach((s, i) => (out = withStep(out, 'park', s, T + (100 + i) * DAY)));
      return out;
    };
    const first = married();
    const union = relationsOf(first, T + 20 * DAY).current!.id;
    const none = story.filter((c) => c.kid === 'none').map((c) => c.id);
    // every chapter before the first of those heard in the new marriage
    const upTo = (life: TownLife) => story.slice(0, story.findIndex((c) => c.kid === 'none')).reduce((l, c, i) => heard(l, c.id, T + 104 * DAY + i), life);
    const offered = (life: TownLife) => {
      const ids = new Set<string | undefined>();
      for (let i = 0; i < 40; i++) for (const s of romanceSteps(life, 'park', facts(10), T + (105 + i) * DAY)) ids.add(s.scene?.id);
      return ids;
    };
    const withBin = offered(upTo(again(withKid(first, 'Bin', 'boy', T + 20 * DAY, union)!.life)));
    expect(none.filter((id) => withBin.has(id))).toEqual([]);
    expect(withBin.has(LILY.baby!.id)).toBe(false);
    expect(withBin.has(KID_LINES.baby[0].id)).toBe(true);
    // no child, or somebody else's: as before
    for (const life of [first, withKid(first, 'Bin', 'boy', T + 20 * DAY, 'u-cafe-1')!.life]) {
      const ids = offered(upTo(again(life)));
      expect(ids.has(none[0])).toBe(true);
      expect(ids.has(LILY.baby!.id)).toBe(true);
    }
  });

  it("a chapter only told before a child is passed over once there is one", () => {
    const none = story.find((c) => c.kid === 'none')!;
    let life = withKid(married(), 'Bin', 'boy', T + 9 * DAY)!.life;
    let at = T + 10 * DAY;
    for (let n = 0; n < story.length * 3; n++, at += DAY) {
      const step = talk(life, at);
      if (!step || (step.kind === 'daily' && !step.heard)) break;
      expect(step.heard).not.toBe(none.id);
      life = talked(life, step, at);
    }
  });

  it('her own scene for the first baby of the two', () => {
    const life = married();
    expect(romanceSteps(life, 'park', facts(10), T + 9 * DAY).find((s) => s.kind === 'baby')?.scene?.id).toBe('park-baby');
    const withBaby = withKid(life, 'Bin', 'boy', T + 9 * DAY)!.life;
    expect(romanceSteps(withBaby, 'park', facts(10), T + 30 * DAY).find((s) => s.kind === 'baby')?.scene).toBe(KID_LINES.baby[0]);
  });

  it('a line remembers an earlier choice: the night at the bus station is spoken of later', () => {
    let life = threeDates(lily());
    for (const [i, d] of more.slice(0, 5).entries()) life = heard(life, d.id, T + (4 + i) * DAY);
    const at = T + 12 * DAY;
    const eight = () => romanceSteps(life, 'park', facts(10), at)[0].scene!;
    const told = (s: RomanceScene) => s.lines.map((l) => l.en ?? '').join(' ');
    expect(eight().id).toBe('park-date-9');
    expect(told(eight())).toContain('a bag of dog treats');
    expect(told(eight())).not.toContain("I didn't think you would");
    life = withChoice(life, 'park-date-8', 'park-date-8-c', T + 11 * DAY).life;
    expect(told(eight())).toContain("I didn't think you would");
    expect(told(eight())).not.toContain('a bag of dog treats');
    // the choice still follows the same line
    const scene = eight();
    expect(scene.lines[scene.choice!.after].en).toBe('What did she say to you? She never whispers.');
  });
});
