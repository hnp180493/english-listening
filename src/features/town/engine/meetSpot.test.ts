import { describe, expect, it } from 'vitest';
import { walkWorld } from '../../../core/town/colliders';
import { walkable } from '../../../core/town/map';
import { TOWN_WORLD, WORLD_DECORATIONS, WORLD_PLACES } from '../../../data/townWorld';
import { hiddenFromCamera, MEET_SIDES, meetSpot } from './meetSpot';

// everything built and bought: the admin's town, where every post stands
const WORLD = walkWorld(TOWN_WORLD, { built: WORLD_PLACES.map((p) => p.id), decorations: Object.keys(WORLD_DECORATIONS) });
/** Where the learner stands at each partner's own place for a scene held there (measured in the town, 2026-12-17). */
const PLAYER_AT: Record<string, { x: number; y: number }> = {
  cafe: { x: 39.5, y: 29.5 },
  friend: { x: 27.5, y: 43.5 },
  office: { x: 46.5, y: 39.5 },
  clinic: { x: 45.5, y: 46.5 },
  park: { x: 26.5, y: 33.5 },
  cinema: { x: 52.5, y: 47.5 },
  square: { x: 35.5, y: 31.5 },
  shop: { x: 41.5, y: 21.5 },
  station: { x: 56.5, y: 50.5 },
  board: { x: 50.5, y: 20.5 },
  school: { x: 44.5, y: 41.5 },
};
const firstOpen = (p: { x: number; y: number }) => MEET_SIDES.map((d) => ({ x: p.x + d.x, y: p.y + d.y })).find((c) => walkable({ x: Math.floor(c.x), y: Math.floor(c.y) }, WORLD));

describe('the resident beside the player for a scene on the spot', () => {
  it('stands where they always did, unless a post would hide them', () => {
    const moved: string[] = [];
    for (const [id, p] of Object.entries(PLAYER_AT)) {
      const got = meetSpot(WORLD, p)!;
      expect(walkable({ x: Math.floor(got.x), y: Math.floor(got.y) }, WORLD), id).toBe(true);
      if (hiddenFromCamera(WORLD, firstOpen(p)!)) {
        moved.push(id);
        expect(hiddenFromCamera(WORLD, got), id).toBe(false);
      } else expect(got, id).toEqual(firstOpen(p));
    }
    // the bus stop's own sign post and the notice board's own leg (right at Sam's and Tom's feet): nobody else changes
    expect(moved.sort()).toEqual(['board', 'station']);
  });

  it('with nothing open it is null', () => {
    expect(meetSpot(WORLD, { x: -50, y: -50 })).toBeNull();
  });
});
