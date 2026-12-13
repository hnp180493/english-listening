import { describe, expect, it } from 'vitest';
import { CITY_CINEMA_DIST_MAX, CITY_CINEMA_DIST_MIN, CITY_CINEMA_VIEW, cityCinemaFov, cityCinemaPitchDelta, cityCinemaZoomT } from './cinemaView';

describe("Westbay's cinema zoom", () => {
  it('lets the wheel pull further out than the opening distance (owner: zoom xa không được)', () => {
    expect(CITY_CINEMA_DIST_MAX).toBeGreaterThan(CITY_CINEMA_VIEW.dist);
    expect(CITY_CINEMA_DIST_MAX).toBeGreaterThanOrEqual(2.5);
  });

  it('lets the wheel pull in closer than the opening (owner: zoom thế nào cũng được)', () => {
    expect(CITY_CINEMA_DIST_MIN).toBeLessThan(CITY_CINEMA_VIEW.dist);
    expect(CITY_CINEMA_DIST_MIN).toBeGreaterThan(0.2);
  });

  it('widens FOV when far and tightens when near', () => {
    expect(cityCinemaFov(CITY_CINEMA_DIST_MAX)).toBeGreaterThan(cityCinemaFov(CITY_CINEMA_DIST_MIN));
    expect(cityCinemaZoomT(CITY_CINEMA_DIST_MIN)).toBe(0);
    expect(cityCinemaZoomT(CITY_CINEMA_DIST_MAX)).toBe(1);
  });

  it('tips the pitch down when zooming out', () => {
    expect(cityCinemaPitchDelta(1)).toBeGreaterThan(0);
    expect(cityCinemaPitchDelta(-1)).toBeLessThan(0);
  });
});
