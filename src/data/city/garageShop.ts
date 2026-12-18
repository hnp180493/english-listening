// The repair garage in Westbay ("Gara sửa xe", owner 2026-12-18: the cars take the damage now, core/town/carWear.ts, so
// the city needs a place to mend them): a small mechanic's workshop on the one free lot beside a street, three tiles wide
// and two deep, its door on the +y face. The learner taps it (or the map's pin) or walks to its door and the Gara panel
// opens (features/town/activities/GaragePanel.tsx): repair for xu, a tow for a wreck. The same panel as Chơi → Gara.
// Coordinates are Westbay's stretched map's (data/cityWorld.ts CITY_WORLD), as the sim and the stage use them.

import type { ThingId, Tile } from '../townWorld';

/** The lot it stands on (tiles). */
export const GARAGE_LOT = { x: 43, y: 55, w: 3, d: 2 } as const;

/** The tile in front of its door (where the player stands to go in). */
export const GARAGE_DOOR: Tile = { x: 44, y: 57 };

/** The thing clicked on the map and E beside its door. */
export const GARAGE_THING: ThingId = 'thing:garage-shop';

/** The stage draws it as one of Westbay's own pieces (engine/extraDecor.ts): always there. */
export const GARAGE_DECOR = 'garage-shop';

/** Where its model stands: the middle of the lot. */
export const GARAGE_AT: Tile = { x: GARAGE_LOT.x + GARAGE_LOT.w / 2, y: GARAGE_LOT.y + GARAGE_LOT.d / 2 };

/** Half its walls' size round GARAGE_AT (tiles): what blocks a walk (engine/sim.ts projectColliders). */
export const GARAGE_HALF = { x: GARAGE_LOT.w / 2 - 0.16, y0: -(GARAGE_LOT.d / 2 - 0.16), y1: GARAGE_LOT.d / 2 - 0.16 } as const;
