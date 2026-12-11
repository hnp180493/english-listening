import { describe, expect, it } from 'vitest';
import { GFX_LEVELS } from '../../../core/town/graphics';
import { motionFor } from './detail';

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
