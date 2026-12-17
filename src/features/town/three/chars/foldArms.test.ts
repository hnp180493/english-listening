import { describe, expect, it } from 'vitest';
import { armFK, armParts, handsOf, sulkArms, type FitSize, type SulkStyle } from './foldArms';

// bodies of different proportions (tiles): a slim shoulder with a long arm, a broad one, a short one, a tall one
const BODIES: Record<string, FitSize> = {
  slim: { up: 0.5, out: 0.033, len: 0.19 },
  longArm: { up: 0.46, out: 0.04, len: 0.23 },
  broad: { up: 0.52, out: 0.058, len: 0.2 },
  short: { up: 0.42, out: 0.045, len: 0.15 },
  tall: { up: 0.62, out: 0.05, len: 0.26 },
};
const STYLES: SulkStyle[] = ['fold', 'hug', 'hips', 'stop'];

describe('sulk arms fitted to the body', () => {
  for (const [name, size] of Object.entries(BODIES)) {
    const { chest } = armParts(size);
    it(`crossed arms: hands on the chest, not out to the sides or in it (${name})`, () => {
      const a = sulkArms('fold', size);
      const h = handsOf(size, a);
      for (const [hand, sign] of [[h.left, 1], [h.right, -1]] as const) {
        // the hand has crossed to the other side, over the upper arm, and does not stick out past the shoulder
        expect(hand[0] * sign).toBeLessThan(-size.out * 0.4);
        expect(Math.abs(hand[0])).toBeLessThan(size.out * 1.3);
        // in front of the chest, a hand's thickness off it at most
        expect(hand[2]).toBeGreaterThan(chest - 0.002);
        expect(hand[2]).toBeLessThan(chest + 0.16 * size.len);
        // at the chest's height, a forearm below the shoulder
        expect(hand[1]).toBeLessThan(size.up - 0.15 * size.len);
        expect(hand[1]).toBeGreaterThan(size.up - 0.55 * size.len);
      }
      // the elbows are in front of the torso or past its side
      for (const e of [h.elbowL, h.elbowR]) expect(Math.abs(e[0]) > size.out * 0.9 || e[2] > chest).toBe(true);
      // one forearm over the other, not through it
      expect(h.left[2]).toBeGreaterThan(h.right[2]);
    });
  }

  for (const style of STYLES) {
    it(`${style}: both arms' joints stay within what an arm can do and the hands are in front of the body`, () => {
      for (const size of Object.values(BODIES)) {
        const a = sulkArms(style, size);
        for (const arm of [a.left, a.right]) for (const v of [...arm.sh, ...arm.el]) expect(Math.abs(v)).toBeLessThan(2.9);
        const f = armFK(size, a.left);
        const total = armParts(size).upper + armParts(size).fore;
        // the wrist is never further from the shoulder than the arm is long
        const d = Math.hypot(f.wrist[0] - size.out, f.wrist[1] - size.up, f.wrist[2]);
        expect(d).toBeLessThanOrEqual(total + 1e-6);
      }
    });
  }

  it('the four styles are different poses', () => {
    const size = BODIES.slim;
    const seen = new Set(STYLES.map((s) => JSON.stringify(sulkArms(s, size).left.sh.map((v) => Math.round(v * 20)))));
    expect(seen.size).toBe(4);
  });

  it('hands on the hips: out to the sides, level with the hips', () => {
    for (const size of Object.values(BODIES)) {
      const h = handsOf(size, sulkArms('hips', size));
      expect(h.left[0]).toBeGreaterThan(size.out * 0.9);
      expect(h.right[0]).toBeLessThan(-size.out * 0.9);
      expect(h.left[1]).toBeLessThan(size.up - 0.6 * size.len);
    }
  });

  it('one palm up: that hand is held out in front, the other folded', () => {
    for (const size of Object.values(BODIES)) {
      const h = handsOf(size, sulkArms('stop', size, -1));
      expect(h.right[2]).toBeGreaterThan(armParts(size).chest + 0.4 * size.len);
      expect(h.left[2]).toBeLessThan(armParts(size).chest + 0.2 * size.len);
    }
  });
});
