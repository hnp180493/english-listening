// Where everything stands in the learner's own house (recipes/myhome.ts; docs/town.md "Nhà riêng"): pure numbers, no
// three.js, so the rules' side can read the spots too (data/townHomeSite.ts HomeFurnish). Room units (1 = a tile, a
// grown-up 0.79 tall), the floor's centre at 0, the back wall at z = -D/2, the left wall at x = -W/2, the open sides
// towards +x +z (the camera looks in like a doll's house).
//
//        back wall:  [picture]  plant  [wardrobe] [shelf] [radio] [tapes]   window
//   left wall:  bed (double)                 sofa (facing the camera), lamp
//               kid bed 1                    rug                    table + 4 chairs
//               kid bed 2
//               kid bed 3   window

import type { RoomAnchor } from '../contracts';

/** The room's size: a place's standard room. */
export const HOME_ROOM_SIZE = { W: 5.4, D: 4.2, H: 1.7 } as const;

const L = -HOME_ROOM_SIZE.W / 2;
const B = -HOME_ROOM_SIZE.D / 2;

/** A thing's footprint: its middle and half sizes (x across, z deep). */
export interface HomeSpot {
  x: number;
  z: number;
  hx: number;
  hz: number;
}

/** Headings (radians from +x towards +z): facing the back wall, the left wall, the open sides. */
const TO_BACK = -Math.PI / 2;
const TO_LEFT = Math.PI;
const TO_RIGHT = 0;
const TO_FRONT = Math.PI / 2;

const stand = (x: number, z: number, heading: number): RoomAnchor => ({ x, z, heading, pose: 'stand' });

/** Where each thing that can be bought stands (data/townHome.ts HOME_ITEMS ids). */
export const HOME_PLACES = {
  // the double bed, its head against the left wall in the back corner
  'home-bed': { x: L + 0.72, z: B + 0.6, hx: 0.72, hz: 0.5 },
  // along the back wall, left to right
  'home-wardrobe': { x: -0.5, z: B + 0.22, hx: 0.36, hz: 0.22 },
  'home-shelf': { x: 0.25, z: B + 0.15, hx: 0.3, hz: 0.15 },
  'home-radio': { x: 0.95, z: B + 0.2, hx: 0.26, hz: 0.2 },
  'home-tapes': { x: 1.64, z: B + 0.2, hx: 0.32, hz: 0.2 },
  // the sofa in the middle, facing the camera, the lamp at its end, the rug in front
  'home-sofa': { x: 0.3, z: -0.55, hx: 0.53, hz: 0.21 },
  'home-lamp': { x: -0.45, z: -0.62, hx: 0.08, hz: 0.08 },
  'home-rug': { x: 0.35, z: 0.3, hx: 0.8, hz: 0.5 },
  // the dining table on the right, four chairs round it (the chairs are part of it)
  'home-table': { x: 1.75, z: 0.55, hx: 0.66, hz: 0.66 },
  // a plant in the gap between the bed and the wardrobe
  'home-plant': { x: -1.05, z: B + 0.25, hx: 0.11, hz: 0.11 },
} as const satisfies Readonly<Record<string, HomeSpot>>;

/** Things on the walls (no footprint): the picture over the kids' beds, the wedding photo over the plant. */
export const HOME_WALL = {
  'home-picture': { wall: 'left' as const, along: 0.05, y: 1.0, w: 0.62, h: 0.4 },
  'home-wedding-photo': { wall: 'back' as const, along: -1.05, y: 1.12, w: 0.3, h: 0.38 },
} as const;

/** The children's small beds along the left wall, in front of the double bed (the first child's nearest it). */
export const KID_BEDS: readonly HomeSpot[] = [-0.55, 0.05, 0.65].map((z) => ({ x: L + 0.45, z, hx: 0.45, hz: 0.24 }));

/** The most children the room shows (data/townHome.ts, core/town/life). */
export const MAX_KIDS = KID_BEDS.length;

/** Where the learner stands to use a thing: before it, facing it (the sofa's and the table's are seats). */
export const HOME_USE: Readonly<Record<'home-bed' | 'home-wardrobe' | 'home-radio' | 'home-tapes' | 'home-table' | 'home-sofa', RoomAnchor>> = {
  'home-bed': stand(L + 1.66, B + 0.95, TO_LEFT),
  'home-wardrobe': stand(-0.5, B + 0.78, TO_BACK),
  'home-radio': stand(0.95, B + 0.75, TO_BACK),
  'home-tapes': stand(1.64, B + 0.75, TO_BACK),
  // a chair at the table's back (its seat: recipes/myhome.ts gives the same) and the sofa's middle seat
  'home-table': { x: 1.5, z: 0.05 + 0.08, heading: TO_FRONT, pose: 'sit', seatY: 0.18 },
  'home-sofa': { x: 0.3, z: -0.53 + 0.08, heading: TO_FRONT, pose: 'sit', seatY: 0.18 },
};

/**
 * Who stands where when the learner is at home: the learner, the spouse (the room's host anchor), a guest (the
 * visitor), up to three children (the extras, in front of their beds). With nobody but the learner the room is still
 * framed on them.
 */
export const HOME_PEOPLE = {
  player: { x: 0.45, z: 0.9 },
  spouse: { x: -0.4, z: 0.55 },
  guest: { x: 1.05, z: 1.45 },
  kids: KID_BEDS.map((b) => stand(b.x + b.hx + 0.42, b.z, TO_RIGHT)),
} as const;

/** The headings, for the recipe. */
export const HOME_HEADING = { TO_BACK, TO_LEFT, TO_RIGHT, TO_FRONT } as const;
