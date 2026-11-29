// Where the learner's own house stands in the town ("Nhà riêng", docs/town.md; owner, 2026-11-29: "làm nhà riêng cho
// người chơi luôn đi"). The contract between the 3D side (the lot, the house, its room: features/town/home/) and the
// rules (data/townHome.ts, core/town/home.ts). Coordinates are the town's tiles (data/townWorld.ts TOWN_WORLD).
//
// The lot: at the foot of the residential lane, a few steps on from Mia's house (25, 42) and Grace's (28, 38), where
// the path to the meadow leaves the lane; the door on the +x face, opening on that path, and open ground in front of it
// towards the camera (a first choice by the boarding house sat behind a copse and could hardly be seen). Nothing else
// stands there:
// not a place, a prop, a tree, a decoration, a project, street furniture, a door, a resident's spot, a life spot or a
// walk's point (data/townHomeSite.test.ts checks it).

import type { ThingId, Tile } from './townWorld';
import type { TownHome } from '../core/town/homeLook';

export const HOME_SITE = {
  id: 'myhome',
  /** Footprint: tiles x..x+w-1, y..y+h-1 (what is drawn there blocks the way, see HOME_HALF). */
  x: 30,
  y: 46,
  w: 2,
  h: 2,
  /** The door's face: the +x face (the door tile at x + w), as WorldPlace.face. */
  face: 'x' as const,
  /** The walkable tile in front of the door (where the learner goes in, and comes out). */
  door: { x: 32, y: 46 } as Tile,
  /** Where the learner stands before the door, on the lane (a click on the house or the board walks here). */
  spot: { x: 33, y: 46 } as Tile,
} as const;

/** The thing clicked on the map (its box is the lot) and E beside its door: the FOR SALE board, later the house. */
export const HOME_THING: ThingId = 'thing:myhome';

/** The stage draws it as one of two projects (engine/extraDecor.ts): the lot for sale, or the house. */
export const HOME_FOR_SALE = 'myhome-sale';
export const HOME_BUILT = 'myhome-home';

/** Where its model stands: the middle of the lot (a project's ground point). */
export const HOME_AT: Tile = { x: HOME_SITE.x + HOME_SITE.w / 2, y: HOME_SITE.y + HOME_SITE.h / 2 };

/** Half its walls' size round HOME_AT (tiles): what blocks a walk (engine/sim.ts PROJECT_HALF). The lot for sale blocks nothing but its board. */
export const HOME_HALF = { x: HOME_SITE.w / 2 - 0.14, y0: -(HOME_SITE.h / 2 - 0.14), y1: HOME_SITE.h / 2 - 0.14 } as const;

/**
 * What the house's room shows (features/town/three/interiors/recipes/myhome.ts): the things bought (HOME_ITEMS ids of
 * data/townHome.ts), the wedding photo while married, a small bed for each child (0–3). An empty house still looks
 * like a room: floor, walls, windows, the door, a ceiling light.
 */
export interface HomeFurnish {
  owned: ReadonlySet<string>;
  married: boolean;
  kids: number;
  /** How the learner arranged it, the wall and the floor (core/town/homeLook.ts, synced `town-home`; none: as built). */
  look?: TownHome | null;
  /** While arranging: the thing picked up and where it would go, drawn there over a green (fits) or red (does not) mark. */
  pick?: { id: string; x: number; z: number; r: number; ok: boolean } | null;
}

/** The room's id for TownStageHandle.enterOwnRoom (not 'home': that is Grace's room). */
export const HOME_ROOM_ID = 'myhome';
