// Where Westbay's cinema opens (owner, 2026-12-11: "the far city never shows unless the camera is panned"): the view's
// middle, as a share of the map's size (and a height in tiles: aiming a little up leaves room above for the supertall
// and the towers' tops), the distance as a share too, and the tilt. From the south-east (the usual yaw) over the
// north-west part of the island, so the skyline, the hero buildings and the far city behind it fill the picture.
//
// Zoom continuum (owner 2026-12-11 "zoom thế nào cũng được" vs AFK): near reads facades/roofs, mid softens panes,
// far is bird's-eye city — pitch and FOV follow the wheel so every stop feels intentional.

/** Opening: already a city overview (AFK default camera). */
export const CITY_CINEMA_VIEW = { x: 0.42, z: 0.4, y: 28, dist: 3.35, pitch: 0.78 } as const;
/** Closest cinema pull-in as a multiple of map size (a few blocks, roofs readable). */
export const CITY_CINEMA_DIST_MIN = 0.42;
/** Furthest cinema pull-back as a multiple of map size (must be ≥ CITY_CINEMA_VIEW.dist). */
export const CITY_CINEMA_DIST_MAX = 5.2;
/** Base FOV at mid zoom; `cityCinemaFov` widens when far, tightens when near. */
export const CITY_CINEMA_FOV = 32;

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** 0 at closest cinema … 1 at furthest. */
export function cityCinemaZoomT(distOverSize: number): number {
  return clamp01((distOverSize - CITY_CINEMA_DIST_MIN) / (CITY_CINEMA_DIST_MAX - CITY_CINEMA_DIST_MIN));
}

/** FOV that tracks zoom: tighter near (detail), wider far (whole coast + fields). */
export function cityCinemaFov(distOverSize: number): number {
  return 24 + cityCinemaZoomT(distOverSize) * 14;
}

/**
 * How much pitch should move when cinema distance changes by `dDistOverSize` (× map size).
 * Zoom out → look down more; zoom in → more lateral (AFK orbit feel).
 */
export function cityCinemaPitchDelta(dDistOverSize: number): number {
  return dDistOverSize * 0.38;
}
