import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../data/cityWorld';
import { TOWN_WORLD } from '../../data/townWorld';
import { treesOf } from './colliders';
import { EMPTY_GROW, freshSteps, furnitureStepsOf, GROW_ALL, GROW_STEPS, growDrawn, grownSteps, growSeen, growStepNo, growTold, growWorldOf, HERO_STEP, nextGrowStep, parseGrowMemory, propStepsOf, SEA_STEP, sceneryStepsOf, standStep, treeStep, untoldCitySteps } from './grow';

const no = growStepNo;
const TOWN_STEPS = GROW_STEPS.flatMap((s, i) => (s.world === 'town' ? [i + 1] : []));
const CITY_STEPS = GROW_STEPS.flatMap((s, i) => (s.world === 'city' ? [i + 1] : []));

describe('the steps', () => {
  it('come in order of xu, the village growing in between Westbay, which starts from about what the bus station costs', () => {
    for (let k = 1; k < GROW_STEPS.length; k++) expect(GROW_STEPS[k].at).toBeGreaterThan(GROW_STEPS[k - 1].at);
    expect(new Set(GROW_STEPS.map((s) => s.id)).size).toBe(GROW_STEPS.length);
    // the first comes within the first session, the village has grown a few corners within the first days of study
    // (25 xu a day at most), all of it a little before Westbay's harbour; Westbay starts at the bus station
    expect(GROW_STEPS[0].at).toBeLessThanOrEqual(10);
    expect(GROW_STEPS.slice(0, 4).every((s) => s.world === 'town' && s.at <= 50)).toBe(true);
    expect(GROW_STEPS[CITY_STEPS[0] - 1].at).toBe(60);
    expect(GROW_STEPS[TOWN_STEPS[TOWN_STEPS.length - 1] - 1].at).toBeLessThan(GROW_STEPS[no('w-harbour') - 1].at);
    expect(TOWN_STEPS.length).toBe(10);
    expect(CITY_STEPS.length).toBe(10);
  });

  it('are counted from the xu earned in all', () => {
    expect(grownSteps(0)).toBe(0);
    expect(grownSteps(4)).toBe(0);
    expect(grownSteps(5)).toBe(1);
    expect(grownSteps(59)).toBe(no('w-station') - 1);
    expect(grownSteps(60)).toBe(no('w-station'));
    expect(grownSteps(100_000)).toBe(GROW_STEPS.length);
    expect(nextGrowStep(0)).toMatchObject({ step: 1, at: 5 });
    expect(nextGrowStep(100_000)).toBeNull();
    expect(GROW_STEPS[no('farm') - 1].id).toBe('farm');
  });
});

describe('what belongs to which step', () => {
  it('knows the two worlds apart', () => {
    expect(growWorldOf(TOWN_WORLD)).toBe('town');
    expect(growWorldOf(CITY_WORLD)).toBe('city');
  });

  it('the village: the boats and ducks, the umbrellas, the huts, the farm; the rest (the jetty, the lighthouse) always there', () => {
    const steps = sceneryStepsOf(TOWN_WORLD);
    const scenery = TOWN_WORLD.scenery ?? [];
    scenery.forEach((s, i) => {
      if (s.kind === 'boat' || s.kind === 'duck') expect(steps[i], `${s.kind} #${i}`).toBe(no('boats'));
      if (s.kind === 'umbrella') expect(steps[i], `${s.kind} #${i}`).toBe(no('umbrellas'));
      if (s.kind === 'hut') expect(steps[i], `${s.kind} #${i}`).toBe(no('huts'));
      if (s.kind === 'barn') expect(steps[i], `${s.kind} #${i}`).toBe(no('farm'));
      if (s.kind === 'jetty' || s.kind === 'lighthouse' || s.kind === 'hill' || s.kind === 'rock') expect(steps[i], `${s.kind} #${i}`).toBe(0);
      expect(steps[i] === 0 || GROW_STEPS[steps[i] - 1].world === 'town').toBe(true);
    });
  });

  it('the village: its trees, lanterns, stalls and street things come with its corners; the forests round it always there', () => {
    const trees = treesOf(TOWN_WORLD).map((t) => treeStep(TOWN_WORLD, t.x, t.y));
    const props = propStepsOf(TOWN_WORLD);
    const furniture = furnitureStepsOf(TOWN_WORLD);
    const scenery = sceneryStepsOf(TOWN_WORLD);
    // every village step brings something to see
    for (const k of TOWN_STEPS) {
      const n = [...trees, ...props, ...furniture, ...scenery].filter((s) => s === k).length;
      expect(n, GROW_STEPS[k - 1].id).toBeGreaterThan(0);
    }
    for (const s of [...trees, ...props, ...furniture]) expect(s === 0 || GROW_STEPS[s - 1].world === 'town').toBe(true);
    // the town starts green (the forest, the hills and the fields round it), never bare
    expect(trees.filter((s) => s === 0).length).toBeGreaterThan(trees.length / 2);
    // the benches, the pier, the farm field, the kiosk, the board, the inn: always there (what people sit and work at)
    TOWN_WORLD.props.forEach((p, i) => {
      if (!['lantern', 'planter', 'signpost', 'market'].includes(p.kind)) expect(props[i], `${p.kind} #${i}`).toBe(0);
    });
    // the market's stalls come with the market, its shoppers too
    TOWN_WORLD.props.forEach((p, i) => {
      if (p.kind === 'market' && p.tiles[0].y < 30) expect(props[i]).toBe(no('market'));
    });
    const stand = TOWN_WORLD.life!.shop[0].at;
    expect(standStep(TOWN_WORLD, stand)).toBe(no('market'));
    expect(standStep(TOWN_WORLD, { x: 0, y: 0 })).toBe(0);
  });

  it('Westbay has none of the village\'s steps', () => {
    expect(treesOf(CITY_WORLD).every((t) => treeStep(CITY_WORLD, t.x, t.y) === 0)).toBe(true);
    expect(propStepsOf(CITY_WORLD).every((s) => s === 0)).toBe(true);
    expect(furnitureStepsOf(CITY_WORLD).every((s) => s === 0)).toBe(true);
    expect(standStep(CITY_WORLD, { x: 29, y: 16 })).toBe(0);
  });

  it('Westbay: every block and warehouse comes with a district; the jetty and the taxi are always there', () => {
    const steps = sceneryStepsOf(CITY_WORLD);
    const scenery = CITY_WORLD.scenery ?? [];
    scenery.forEach((s, i) => {
      if (s.kind === 'block' || s.kind === 'warehouse') expect(steps[i], `${s.kind} #${i}`).toBeGreaterThanOrEqual(no('w-station'));
      if (s.kind === 'jetty' || s.kind === 'taxi') expect(steps[i]).toBe(0);
      expect(steps[i] === 0 || GROW_STEPS[steps[i] - 1].world === 'city').toBe(true);
    });
    // every district step has something to show
    for (const id of ['w-station', 'w-bay', 'w-market', 'w-arts', 'w-harbour', 'w-office', 'w-campus']) expect(steps.filter((s) => s === no(id)).length, id).toBeGreaterThan(0);
    // the warehouses come with the harbour
    scenery.forEach((s, i) => {
      if (s.kind === 'warehouse') expect(steps[i]).toBe(no('w-harbour'));
    });
  });

  it('the hero buildings and sea landmarks come with Westbay steps, the Needle last', () => {
    for (const k of [...Object.values(HERO_STEP), ...Object.values(SEA_STEP)]) expect(GROW_STEPS[k - 1].world).toBe('city');
    expect(HERO_STEP.needle).toBe(GROW_STEPS.length);
    // every step from the arts district on brings a landmark
    const marks = new Set([...Object.values(HERO_STEP), ...Object.values(SEA_STEP)]);
    for (const k of CITY_STEPS.filter((k) => k >= no('w-arts'))) expect(marks.has(k), GROW_STEPS[k - 1].id).toBe(true);
  });
});

describe('what this browser has watched', () => {
  it('reads anything stored', () => {
    expect(parseGrowMemory(null)).toEqual(EMPTY_GROW);
    expect(parseGrowMemory({ town: 2, city: 'x', told: 99, v: 2 })).toEqual({ town: 2, city: -1, told: -1, v: 2 });
    expect(parseGrowMemory({ town: 2, city: 3, told: 3, v: 2 })).toEqual({ town: 2, city: 3, told: 3, v: 2 });
    expect(parseGrowMemory([1])).toEqual(EMPTY_GROW);
  });

  it('carries what a browser watched before the village grew in steps over to the new steps, with no step shown twice', () => {
    // before: boats 5, umbrellas 15, huts 30, then Westbay's from 60; now the village's corners come in between
    expect(parseGrowMemory({ town: 2, city: -1, told: -1 })).toEqual({ town: grownSteps(15), city: -1, told: -1, v: 2 });
    expect(parseGrowMemory({ town: 3, city: 4, told: 4 })).toEqual({ town: grownSteps(30), city: grownSteps(60), told: grownSteps(60), v: 2 });
    expect(parseGrowMemory({ town: 13, city: 13, told: 13 })).toEqual({ town: GROW_ALL, city: GROW_ALL, told: GROW_ALL, v: 2 });
    expect(parseGrowMemory({ town: 0, city: -1, told: 99 })).toEqual({ town: 0, city: -1, told: -1, v: 2 });
    // a browser that had seen the whole old village has not seen the market's stalls: they rise, the boats do not
    const m = parseGrowMemory({ town: 3, city: -1, told: -1 });
    expect(freshSteps(m, 'town', grownSteps(30))).toEqual([]);
    expect(freshSteps(m, 'town', grownSteps(45))).toEqual([no('orchard')]);
  });

  it('a first look takes in silently whatever is there, in both worlds', () => {
    expect(freshSteps(EMPTY_GROW, 'town', 9)).toEqual([]);
    expect(growDrawn(EMPTY_GROW, 'town', 9)).toBe(9);
    expect(untoldCitySteps(EMPTY_GROW, 9)).toEqual([]);
    expect(growSeen(EMPTY_GROW, 'town', 9)).toEqual({ town: 9, city: 9, told: 9, v: 2 });
  });

  it('a step reached later rises on screen in its own world, once', () => {
    let m = growSeen(EMPTY_GROW, 'town', 0);
    expect(freshSteps(m, 'town', 2)).toEqual([1, 2]);
    // drawn up to just before the first fresh one, until it has risen
    expect(growDrawn(m, 'town', 2)).toBe(0);
    m = growSeen(m, 'town', 2);
    expect(freshSteps(m, 'town', 2)).toEqual([]);
    expect(growDrawn(m, 'town', 2)).toBe(2);
    // Westbay's steps wait for Westbay, the village's for the village
    const station = no('w-station');
    const farm = no('farm');
    const reached = grownSteps(80);
    expect(freshSteps(m, 'town', reached)).toEqual(TOWN_STEPS.filter((k) => k > 2 && k <= reached));
    expect(freshSteps(m, 'town', reached)).toContain(farm);
    expect(freshSteps(m, 'city', reached)).toEqual([station]);
    expect(growDrawn(m, 'city', reached)).toBe(station - 1);
  });

  it('the village mentions a Westbay step once, and not one Westbay has shown', () => {
    const station = no('w-station');
    const bay = no('w-bay');
    let m = growSeen(EMPTY_GROW, 'town', station - 1);
    expect(untoldCitySteps(m, bay)).toEqual([station, bay]);
    m = growTold(m, bay);
    expect(untoldCitySteps(m, bay)).toEqual([]);
    expect(untoldCitySteps(m, no('w-market'))).toEqual([no('w-market')]);
    m = growSeen(m, 'city', no('w-arts'));
    expect(untoldCitySteps(m, no('w-arts'))).toEqual([]);
  });
});
