import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../data/cityWorld';
import { TOWN_WORLD } from '../../data/townWorld';
import { EMPTY_GROW, freshSteps, GROW_STEPS, growDrawn, grownSteps, growSeen, growTold, growWorldOf, HERO_STEP, nextGrowStep, parseGrowMemory, SEA_STEP, sceneryStepsOf, untoldCitySteps } from './grow';

describe('the steps', () => {
  it('come in order of xu, the village first, Westbay from about what the bus station costs', () => {
    for (let k = 1; k < GROW_STEPS.length; k++) expect(GROW_STEPS[k].at).toBeGreaterThan(GROW_STEPS[k - 1].at);
    expect(GROW_STEPS.slice(0, 3).every((s) => s.world === 'town')).toBe(true);
    expect(GROW_STEPS.slice(3).every((s) => s.world === 'city')).toBe(true);
    // the first comes within the first session, the next within the first days of study (25 xu a day at most)
    expect(GROW_STEPS[0].at).toBeLessThanOrEqual(10);
    expect(GROW_STEPS[2].at).toBeLessThanOrEqual(50);
  });

  it('are counted from the xu earned in all', () => {
    expect(grownSteps(0)).toBe(0);
    expect(grownSteps(4)).toBe(0);
    expect(grownSteps(5)).toBe(1);
    expect(grownSteps(59)).toBe(3);
    expect(grownSteps(60)).toBe(4);
    expect(grownSteps(100_000)).toBe(GROW_STEPS.length);
    expect(nextGrowStep(0)).toMatchObject({ step: 1, at: 5 });
    expect(nextGrowStep(100_000)).toBeNull();
  });
});

describe('what belongs to which step', () => {
  it('knows the two worlds apart', () => {
    expect(growWorldOf(TOWN_WORLD)).toBe('town');
    expect(growWorldOf(CITY_WORLD)).toBe('city');
  });

  it('the village: the boats and ducks, the umbrellas, the huts; the rest (the jetty, the lighthouse) always there', () => {
    const steps = sceneryStepsOf(TOWN_WORLD);
    const scenery = TOWN_WORLD.scenery ?? [];
    scenery.forEach((s, i) => {
      const want = s.kind === 'boat' || s.kind === 'duck' ? 1 : s.kind === 'umbrella' ? 2 : s.kind === 'hut' ? 3 : 0;
      expect(steps[i], `${s.kind} #${i}`).toBe(want);
    });
    for (const k of [1, 2, 3]) expect(steps.filter((s) => s === k).length).toBeGreaterThan(0);
  });

  it('Westbay: every block and warehouse comes with a district; the jetty and the taxi are always there', () => {
    const steps = sceneryStepsOf(CITY_WORLD);
    const scenery = CITY_WORLD.scenery ?? [];
    scenery.forEach((s, i) => {
      if (s.kind === 'block' || s.kind === 'warehouse') expect(steps[i], `${s.kind} #${i}`).toBeGreaterThanOrEqual(4);
      if (s.kind === 'jetty' || s.kind === 'taxi') expect(steps[i]).toBe(0);
      expect(steps[i] === 0 || GROW_STEPS[steps[i] - 1].world === 'city').toBe(true);
    });
    // every district step has something to show
    for (let k = 4; k <= 10; k++) expect(steps.filter((s) => s === k).length, `step ${k}`).toBeGreaterThan(0);
    // the warehouses come with the harbour
    scenery.forEach((s, i) => {
      if (s.kind === 'warehouse') expect(steps[i]).toBe(8);
    });
  });

  it('the hero buildings and sea landmarks come with Westbay steps, the Needle last', () => {
    for (const k of [...Object.values(HERO_STEP), ...Object.values(SEA_STEP)]) expect(GROW_STEPS[k - 1].world).toBe('city');
    expect(HERO_STEP.needle).toBe(GROW_STEPS.length);
    // every step from the arts district on brings a landmark
    const marks = new Set([...Object.values(HERO_STEP), ...Object.values(SEA_STEP)]);
    for (let k = 7; k <= GROW_STEPS.length; k++) expect(marks.has(k), `step ${k}`).toBe(true);
  });
});

describe('what this browser has watched', () => {
  it('reads anything stored', () => {
    expect(parseGrowMemory(null)).toEqual(EMPTY_GROW);
    expect(parseGrowMemory({ town: 2, city: 'x', told: 99 })).toEqual({ town: 2, city: -1, told: -1 });
    expect(parseGrowMemory([1])).toEqual(EMPTY_GROW);
  });

  it('a first look takes in silently whatever is there, in both worlds', () => {
    expect(freshSteps(EMPTY_GROW, 'town', 9)).toEqual([]);
    expect(growDrawn(EMPTY_GROW, 'town', 9)).toBe(9);
    expect(untoldCitySteps(EMPTY_GROW, 9)).toEqual([]);
    expect(growSeen(EMPTY_GROW, 'town', 9)).toEqual({ town: 9, city: 9, told: 9 });
  });

  it('a step reached later rises on screen in its own world, once', () => {
    let m = growSeen(EMPTY_GROW, 'town', 0);
    expect(freshSteps(m, 'town', 2)).toEqual([1, 2]);
    // drawn up to just before the first fresh one, until it has risen
    expect(growDrawn(m, 'town', 2)).toBe(0);
    m = growSeen(m, 'town', 2);
    expect(freshSteps(m, 'town', 2)).toEqual([]);
    expect(growDrawn(m, 'town', 2)).toBe(2);
    // Westbay's steps wait for Westbay
    expect(freshSteps(m, 'town', 5)).toEqual([3]);
    expect(freshSteps(m, 'city', 5)).toEqual([4, 5]);
    expect(growDrawn(m, 'city', 5)).toBe(3);
  });

  it('the village mentions a Westbay step once, and not one Westbay has shown', () => {
    let m = growSeen(EMPTY_GROW, 'town', 3);
    expect(untoldCitySteps(m, 5)).toEqual([4, 5]);
    m = growTold(m, 5);
    expect(untoldCitySteps(m, 5)).toEqual([]);
    expect(untoldCitySteps(m, 6)).toEqual([6]);
    m = growSeen(m, 'city', 7);
    expect(untoldCitySteps(m, 7)).toEqual([]);
  });
});
