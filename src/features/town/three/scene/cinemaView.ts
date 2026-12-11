// Where Westbay's cinema opens (owner, 2026-12-11: "the far city never shows unless the camera is panned"): the view's
// middle, as a share of the map's size (and a height in tiles: aiming a little up leaves room above for the supertall
// and the towers' tops), the distance as a share too, and the tilt. From the south-east (the usual yaw) over the
// north-west part of the island, so the skyline, the hero buildings and the far city behind it fill the picture.
export const CITY_CINEMA_VIEW = { x: 0.33, z: 0.31, y: 12, dist: 1.9, pitch: 0.5 } as const;
/**
 * Westbay's cinema looks through a longer lens, from further back (round 4, 2026-12-11: AFK City's default view is a
 * telephoto, FOV 30, far and high, which flattens the city into a model): 21 degrees against the town's 28, and
 * the distance (2.0 of the map's size against 1.5) keeps the picture as wide as it was.
 */
export const CITY_CINEMA_FOV = 21;
