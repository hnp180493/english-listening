// Westbay's stage shows the same children behind the learner as the town's (core/town/home.ts kidsOut).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { kidsOut } from '../../core/town/home';
import { emptyTownLife, withEvent, withKid, withProfile, withStep, type TownLife } from '../../core/town/life';
import type { StageKid } from './engine/sim';
import { usePlayerOnStage } from './playerStage';
import { castLook } from './three/chars/looks';

const box = vi.hoisted(() => ({ life: null as unknown }));
vi.mock('../../core/town/lifeStore', async (orig) => ({ ...(await orig<object>()), useTownLife: () => box.life }));
vi.mock('../../core/town/gameStore', async (orig) => ({ ...(await orig<object>()), useTownGame: () => ({ look: {} }) }));

const DAY = 86_400_000;
const NOW = new Date(2026, 5, 15, 12).getTime();
const seen = (life: TownLife, at: number): readonly StageKid[] => {
  vi.useFakeTimers({ now: at });
  box.life = life;
  let kids: readonly StageKid[] = [];
  const Probe = () => {
    kids = usePlayerOnStage().kids ?? [];
    return null;
  };
  renderToStaticMarkup(createElement(Probe));
  return kids;
};

afterEach(() => vi.useRealTimers());

describe("the learner's children on Westbay's stage", () => {
  const married = () => {
    let life = withProfile(emptyTownLife(), { gender: 'male', name: 'P', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, NOW - 200 * DAY);
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, 'cafe', s, NOW - 190 * DAY + i * DAY);
    return withKid(life, 'Bin', 'boy', NOW - 180 * DAY)!.life;
  };

  it('follow a married learner every day', () => {
    const life = married();
    expect(kidsOut(life, NOW)).toHaveLength(1);
    expect(seen(life, NOW).map((k) => k.id)).toEqual(kidsOut(life, NOW).map((k) => k.id));
  });

  it("after a divorce follow on the learner's days only, with the hair of the parent they were born to", () => {
    const life = withEvent(married(), { kind: 'filed', who: 'cafe', at: NOW - 10 * DAY, o: 'you' });
    const days = Array.from({ length: 7 }, (_, d) => seen(life, NOW + d * DAY));
    expect(days.map((k) => k.length)).toEqual(Array.from({ length: 7 }, (_, d) => kidsOut(life, NOW + d * DAY).length));
    const out = days.flat();
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThan(7);
    for (const k of out) expect(k.hair).toBe(castLook('cafe').hair.color);
  });
});
