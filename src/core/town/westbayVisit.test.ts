// A Westbay spouse down in the town on Saturdays, and married life's scenes played where they happen
// (docs/marriage-plan.md §7–§8; core/town/westbayVisit, data/romance/dramaPlaces, ./romance staged).
import { describe, expect, it } from 'vitest';
import { emptyTownLife, withEvent, withProfile, withStep, type TownLife } from './life';
import { romanceSteps } from './romance';
import { saturdayGuest, visitPlace, westbaySpouse } from './westbayVisit';
import { cityPerson } from './cityPeople';
import { DRAMA_PACKS, packScenes } from '../../data/romance/drama';
import { CITY_DRAMA_PACKS } from '../../data/city/romance';
import { CITY_NAMES, CITY_TASTES } from '../../data/city/romance/tastes';
import { notedSpot, ownSpot, type DramaMap } from '../../data/romance/dramaPlaces';
import type { SceneSpot } from '../../data/romance/places';
import { TOWN_PLACES } from '../../data/town';
import { TOWN_WORLD } from '../../data/townWorld';
import { CITY_PLACES, CITY_WORLD } from '../../data/cityWorld';

const DAY = 86400000;
// a Saturday morning and the Friday before it, on the learner's own clock
const SAT = new Date(2026, 10, 28, 10).getTime();
const FRI = SAT - DAY;
const man = () => withProfile(emptyTownLife(), { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, SAT - 60 * DAY);
const woman = () => withProfile(emptyTownLife(), { gender: 'female', name: 'Lan', skin: '#f6d3b8', hair: 'long', hairColor: '#3b2a22' }, SAT - 60 * DAY);
function married(life: TownLife, who: string, at = SAT - 30 * DAY): TownLife {
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, who, s, at + i * DAY);
  return life;
}
const facts = { hearts: 10, bouquets: 0, rings: 0 };
const isCity = (id: string) => !!cityPerson(id);

describe('a Westbay spouse in the town on Saturdays', () => {
  it('married to Tess: here on Saturday, not on Friday; the town as before otherwise', () => {
    const tess = married(man(), 'tess');
    expect(saturdayGuest(tess, SAT)).toBe('tess');
    expect(saturdayGuest(tess, FRI)).toBeNull();
    expect(new Date(SAT).getDay()).toBe(6);
    // married to Emma (a town resident), to nobody, only dating Tess, living apart: nobody comes down
    expect(saturdayGuest(married(man(), 'cafe'), SAT)).toBeNull();
    expect(saturdayGuest(man(), SAT)).toBeNull();
    expect(saturdayGuest(withStep(man(), 'tess', 'dating', SAT - DAY), SAT)).toBeNull();
    const apart = withEvent(tess, { kind: 'separated', who: 'tess', at: SAT - DAY });
    expect(saturdayGuest(apart, SAT)).toBeNull();
    expect(saturdayGuest(married(woman(), 'rico'), SAT)).toBe('rico');
  });

  it('NEW-H1: the Westbay spouse is the town’s guest every day of the visit, away but on Saturday', () => {
    const tess = married(man(), 'tess');
    expect(westbaySpouse(tess, FRI)).toBe('tess');
    expect(westbaySpouse(tess, SAT)).toBe('tess');
    expect(westbaySpouse(married(man(), 'cafe'), SAT)).toBeNull();
    expect(visitPlace('tess', true)).toMatchObject({ stay: true, away: true });
    expect(visitPlace('tess').away).toBeUndefined();
  });

  it('the day’s talk in person (not a call), and married life’s scenes playable in the town that day', () => {
    const life = married(man(), 'tess');
    // the day's talk: the usual one, or one that notes a meeting / the birthday (./drama marriedNow)
    const talk = (present: boolean, at: number) => romanceSteps(life, 'tess', { ...facts, present }, at).find((s) => ['daily', 'promise', 'tell', 'cool'].includes(s.kind));
    const sat = talk(true, SAT);
    expect(sat).toMatchObject({ ready: true });
    expect(sat?.phone).toBeUndefined();
    expect(sat?.away).toBeUndefined();
    // from the town on a weekday the usual talk is a call (the day after the wedding: nothing else to talk about yet)
    expect(talk(false, SAT - 24 * DAY)).toMatchObject({ kind: 'daily', phone: true });
    expect(new Date(SAT - 24 * DAY).getDay()).not.toBe(6);
    // a quarrel waiting: from the town on Friday it waits for Westbay, on Saturday it is played here
    const jealous = withEvent(life, { kind: 'jealous', who: 'tess', other: 'claire', o: 'gift', at: SAT - 3600000 });
    expect(romanceSteps(jealous, 'tess', facts, SAT).find((s) => s.kind === 'quarrel')).toMatchObject({ ready: false, away: 'city' });
    expect(romanceSteps(jealous, 'tess', { ...facts, present: true }, SAT).find((s) => s.kind === 'quarrel')).toMatchObject({ ready: true, spot: null });
  });
});

/** A spot is somewhere on the map: a place's door, an activity's spot, a district. */
function onMap(spot: SceneSpot, map: DramaMap): boolean {
  if (map === 'town') {
    if (spot.kind === 'place') return TOWN_PLACES.some((p) => p.id === spot.id);
    if (spot.kind === 'activity') return !!TOWN_WORLD.activities?.[spot.id];
    return !!TOWN_WORLD.districts?.some((d) => d.id === spot.id);
  }
  if (spot.kind === 'place') return CITY_PLACES.some((p) => (p.id as string) === spot.id);
  if (spot.kind === 'activity') return false;
  return !!CITY_WORLD.districts?.some((d) => d.id === spot.id);
}

describe('every married-life scene has a valid place to be played', () => {
  const westbay = new Set(CITY_DRAMA_PACKS.map((p) => p.who));
  it('every place a notebook can note reads into a spot on its partner’s map', () => {
    for (const pack of DRAMA_PACKS) {
      const map: DramaMap = westbay.has(pack.who) ? 'city' : 'town';
      for (const scene of packScenes(pack))
        for (const b of scene.blocks) {
          if (b.kind !== 'notebook') continue;
          for (const e of b.entries) {
            if (e.key !== 'place') continue;
            for (const o of e.options) {
              const spot = notedSpot(pack.who, o.value, map, isCity);
              expect(spot, `${scene.id}: "${o.value}"`).not.toBeNull();
              expect(onMap(spot!, map), `${scene.id}: "${o.value}" → ${JSON.stringify(spot)}`).toBe(true);
            }
          }
        }
    }
  });

  it('a scene’s own spot, the partner’s place and the mediator’s are on the map', () => {
    for (const pack of DRAMA_PACKS) {
      const map: DramaMap = westbay.has(pack.who) ? 'city' : 'town';
      const own = ownSpot(pack.who, map, isCity);
      expect(own && onMap(own, map), `${pack.who}'s own place`).toBe(true);
      for (const scene of packScenes(pack)) if (scene.spot) expect(onMap(scene.spot, map), scene.id).toBe(true);
      const med = ownSpot(pack.mediator, map, isCity);
      if (med) expect(onMap(med, map), `${pack.who}'s mediator ${pack.mediator}`).toBe(true);
    }
  });

  it('the Westbay names kept for the friendship rules are their names', () => {
    for (const id of Object.keys(CITY_TASTES)) expect(CITY_NAMES[id], id).toBe(cityPerson(id)?.name);
  });
});

describe('married life’s scenes are staged where they happen', () => {
  const emma = married(man(), 'cafe');
  /** A meeting noted yesterday at `place` (right or not): due today. */
  const promised = (life: TownLife, who: string, place: string, ok: boolean) => withEvent(life, { kind: 'promise', who, at: SAT - DAY, o: place, ok });

  it('a meeting kept at the place noted; one missed is the morning-after quarrel at the partner’s place', () => {
    const kept = romanceSteps(promised(emma, 'cafe', 'pier', true), 'cafe', facts, SAT).find((s) => s.kind === 'meet');
    expect(kept).toMatchObject({ meetOk: true, ready: true, spot: { kind: 'activity', id: 'fish' } });
    const missed = romanceSteps(promised(emma, 'cafe', 'park', false), 'cafe', facts, SAT).find((s) => s.kind === 'meet');
    expect(missed).toMatchObject({ meetOk: false, spot: { kind: 'place', id: 'cafe' } });
    // ("park" is the park, not Lily's door, though it is also her place's id)
    const park = romanceSteps(promised(emma, 'cafe', 'park', true), 'cafe', facts, SAT).find((s) => s.kind === 'meet');
    expect(park).toMatchObject({ meetOk: true, spot: { kind: 'district', id: 'park' } });
  });

  it('a noted place still an empty lot never makes the day’s meeting wait: it is played in front of the lot', () => {
    const life = promised(emma, 'cafe', 'cinema', true);
    const meet = romanceSteps(life, 'cafe', { ...facts, built: (id) => id !== 'cinema' }, SAT).find((s) => s.kind === 'meet');
    expect(meet).toMatchObject({ ready: true, spot: { kind: 'place', id: 'cinema' } });
  });

  it('a quarrel at the partner’s place; a mediation at the mediator’s; in Westbay at theirs', () => {
    const jealous = withEvent(emma, { kind: 'jealous', who: 'cafe', other: 'friend', o: 'gift', at: SAT - 3600000 });
    expect(romanceSteps(jealous, 'cafe', facts, SAT).find((s) => s.kind === 'quarrel')?.spot).toEqual({ kind: 'place', id: 'cafe' });
    // the partner's own place not built: where the player is (never a wait)
    expect(romanceSteps(jealous, 'cafe', { ...facts, built: () => false }, SAT).find((s) => s.kind === 'quarrel')).toMatchObject({ ready: true, spot: null });
    const tess = married(man(), 'tess');
    const tJealous = withEvent(tess, { kind: 'jealous', who: 'tess', other: 'claire', o: 'gift', at: SAT - 3600000 });
    expect(romanceSteps(tJealous, 'tess', { ...facts, where: 'city' }, SAT).find((s) => s.kind === 'quarrel')?.spot).toEqual({ kind: 'place', id: 'tess' });
    const tMeet = romanceSteps(promised(tess, 'tess', 'fay', true), 'tess', { ...facts, where: 'city' }, SAT).find((s) => s.kind === 'meet');
    expect(tMeet?.spot).toEqual({ kind: 'place', id: 'fay' });
    // a separation's mediation: Tess's mediator is Rico (data/city/romance/tess.ts)
    const apart = withEvent(tess, { kind: 'separated', who: 'tess', at: SAT - 3600000 });
    const med = romanceSteps(apart, 'tess', { ...facts, where: 'city' }, SAT).find((s) => s.kind === 'mediation');
    expect(med?.spot).toEqual({ kind: 'place', id: 'rico' });
  });
});
