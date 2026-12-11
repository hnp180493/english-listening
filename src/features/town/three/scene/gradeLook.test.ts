import { describe, expect, it } from 'vitest';
import { gradeNow } from './gradeLook';

describe('the colour grade by the hour', () => {
  it('is a gentle grade by day, warmer and richer at dusk, warm amber lights on deep blacks at night (AFK)', () => {
    const day = gradeNow(0, 0, 0);
    const dusk = gradeNow(0.5, 1, 0);
    const night = gradeNow(1, 0, 0);
    expect(day.sat).toBeLessThanOrEqual(1);
    expect(dusk.sat).toBeGreaterThan(day.sat);
    expect(dusk.hi.x).toBeGreaterThan(dusk.hi.z);
    // dusk lows lean violet (AFK evening shade)
    expect(dusk.lo.z).toBeGreaterThan(dusk.lo.y);
    // night: warm highlights (amber windows)
    expect(night.hi.x).toBeGreaterThan(night.hi.z);
    expect(night.lo.x).toBeLessThan(0);
  });

  it('greys and weakens under cloud, and never leaves a sane range', () => {
    const clear = gradeNow(0, 1, 0);
    const grey = gradeNow(0, 1, 1);
    expect(grey.sat).toBeLessThan(clear.sat);
    expect(Math.abs(grey.hi.x)).toBeLessThan(Math.abs(clear.hi.x));
    for (const n of [-1, 0, 0.3, 1, 3]) {
      for (const g of [-1, 0, 0.5, 1, 4]) {
        const r = gradeNow(n, g, 0.4);
        expect(r.sat).toBeGreaterThan(0.6);
        expect(r.sat).toBeLessThan(1.2);
        expect(r.contrast).toBeGreaterThan(0.95);
        expect(r.contrast).toBeLessThan(1.2);
        for (const c of [r.hi, r.lo]) for (const k of [c.x, c.y, c.z]) expect(Math.abs(k)).toBeLessThan(0.1);
      }
    }
  });
});
