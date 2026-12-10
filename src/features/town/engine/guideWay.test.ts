// The way drawn on the maps, from where the player is now (./guideWay.ts).
import { describe, expect, it } from 'vitest';
import { wayFromHere } from './guideWay';

const way = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 2, y: 0 },
  { x: 3, y: 0 },
  { x: 3, y: 1 },
  { x: 3, y: 2 },
];

describe('the way from here', () => {
  it('a walker barely moved: the way as found, from the player', () => {
    expect(wayFromHere({ x: 0.3, y: 0 }, way)).toEqual([{ x: 0.3, y: 0 }, ...way.slice(1)]);
  });

  it('a rider several tiles on: the points behind them dropped (no line back to where they were)', () => {
    expect(wayFromHere({ x: 2.6, y: 0 }, way)).toEqual([{ x: 2.6, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 3, y: 2 }]);
    expect(wayFromHere({ x: 3, y: 1.4 }, way)).toEqual([{ x: 3, y: 1.4 }, { x: 3, y: 2 }]);
  });

  it('off the way (a detour), nothing dropped; the end always stays', () => {
    expect(wayFromHere({ x: 2.5, y: 4 }, way)).toHaveLength(way.length);
    expect(wayFromHere({ x: 9, y: 2 }, way).at(-1)).toEqual({ x: 3, y: 2 });
  });
});
