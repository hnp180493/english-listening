import { describe, expect, it } from 'vitest';
import { GFX_LEVELS } from '../../../core/town/graphics';
import { lighterMotion, motionFor, OFF_EVERY, poseEvery } from './detail';

describe("the people's share of Đồ họa", () => {
  it('never gets richer as the level goes down', () => {
    for (let i = 1; i < GFX_LEVELS.length; i++) {
      const lo = motionFor(GFX_LEVELS[i - 1]);
      const hi = motionFor(GFX_LEVELS[i]);
      expect(lo.fullMotion).toBeLessThanOrEqual(hi.fullMotion);
      expect(lo.shadowPeople).toBeLessThanOrEqual(hi.shadowPeople);
      expect(lo.farEvery).toBeGreaterThanOrEqual(hi.farEvery);
      if (lo.springs) expect(hi.springs).toBe(true);
    }
  });

  it('casts no shadow of people where the level draws none, and Rất cao poses everybody every frame', () => {
    expect(motionFor('low').shadowPeople).toBe(0);
    expect(motionFor('ultra').farEvery).toBe(1);
  });
});

describe('the software level\'s people', () => {
  it('are a small crowd, posed rarely at a distance, with no hair springs and no shadows', () => {
    const min = motionFor('min');
    const low = motionFor('low');
    expect(min.avatars).toBeLessThan(low.avatars);
    expect(min.drivers).toBeLessThan(low.drivers);
    expect(min.farEvery).toBeGreaterThan(low.farEvery);
    expect(min.fullMotion).toBeLessThan(low.fullMotion);
    expect(min.springs).toBe(false);
    expect(min.shadowPeople).toBe(0);
  });

  it('a slow-frame step never makes them heavier', () => {
    expect(lighterMotion('low', 'min')).toBe(motionFor('min'));
    expect(lighterMotion('low', 'high')).toBe(motionFor('low'));
  });
});

describe('how often a driver is posed', () => {
  const view = { x: 10, y: 10, reach: 20, fullD2: 64, farEvery: 3, springs: true };
  it('every frame near the middle of the view, less often further out, seldom off the picture', () => {
    expect(poseEvery(view, 12, 12)).toBe(1);
    expect(poseEvery(view, 20, 10)).toBe(3);
    expect(poseEvery(view, 40, 10)).toBe(OFF_EVERY);
  });
  it('seldom beside the picture, however near the middle of the view', () => {
    expect(poseEvery({ ...view, misses: (x) => x > 11 }, 12, 12)).toBe(OFF_EVERY);
    expect(poseEvery({ ...view, misses: (x) => x > 11 }, 10, 12)).toBe(1);
  });
  it('every frame in the whole picture where the level poses everybody every frame', () => {
    expect(poseEvery({ ...view, farEvery: 1 }, 29, 10)).toBe(1);
  });
});
