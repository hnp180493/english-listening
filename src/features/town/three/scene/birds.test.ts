import { describe, expect, it } from 'vitest';
import { flightHeight, nearFade } from './birds';

describe('birds keep out of the lens', () => {
  it('fly under half the camera height, as before when the camera is high', () => {
    expect(flightHeight(6, 30)).toBe(6);
    expect(flightHeight(7.5, 7.6)).toBeLessThan(7.6 * 0.5);
    expect(flightHeight(6, 1)).toBe(1.5);
  });

  it('shrink to nothing near the camera, whole a few units away', () => {
    expect(nearFade(0)).toBe(0);
    expect(nearFade(3)).toBe(0);
    expect(nearFade(8)).toBe(1);
    expect(nearFade(20)).toBe(1);
    let last = 0;
    for (let d = 3; d <= 8; d += 0.1) {
      const k = nearFade(d);
      expect(k).toBeGreaterThanOrEqual(last);
      last = k;
    }
  });
});
