// The sky lanterns of "Học xây phố" (./motivation3d.ts): owner 2026-12-19 saw them as barrels floating by the café.
// Their paper glows (it is a bulb), so it must not be a red that the bulb shader pulses, and they float over the roofs.
import { describe, expect, it } from 'vitest';
import { Color } from 'three';
import { LANTERN_PAPER, lanternHeight } from './motivation3d';
import { isRedBulb } from './three/scene/materials';
import { LANTERNS_MAX } from '../../core/town/study';

describe('sky lanterns', () => {
  it('glow in a warm paper that never pulses like an aviation light', () => {
    for (const hex of LANTERN_PAPER) {
      const c = new Color(hex); // three's Color keeps linear values, as the vertex colours are
      expect(isRedBulb(c), hex).toBe(false);
      expect(c.g, hex).toBeGreaterThan(0.3);
    }
  });

  it('float over the heads of people, all of them', () => {
    for (let n = 1; n <= LANTERNS_MAX; n++) {
      expect(lanternHeight(n)).toBeGreaterThanOrEqual(2.4);
      expect(lanternHeight(n)).toBeLessThanOrEqual(3.2);
    }
  });
});
