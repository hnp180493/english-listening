import { describe, expect, it } from 'vitest';
import { sheet } from './vrmGarments';

describe('a sheet of cloth on the body', () => {
  const rows = Array.from({ length: 11 }, (_, i) => ({ y: 1 - i * 0.05, w: 0.1 }));
  // a round body with a fuller middle at y 0.8
  const front = (x: number, y: number): number => 0.1 + 0.05 * Math.exp(-(((y - 0.8) / 0.06) ** 2)) - x * x * 2;

  it('never goes into the body, and does not stand off it at the edges', () => {
    const { z } = sheet(rows, front, 0.005);
    z.forEach((r, j) => r.forEach((c, i) => {
      const gap = c - front(0.1 * ((2 * i) / 12 - 1), rows[j].y);
      expect(gap).toBeGreaterThanOrEqual(0.005 - 1e-9);
      expect(gap).toBeLessThan(0.03);
    }));
  });
  it('falls from the fullest point when it hangs', () => {
    const { z } = sheet(rows, front, 0.005, true);
    expect(z[10][6]).toBeGreaterThan(0.125);
    expect(sheet(rows, front, 0.005).z[10][6]).toBeLessThan(0.115);
  });
});
