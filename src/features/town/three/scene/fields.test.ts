import { describe, expect, it } from 'vitest';
import { FAR_FRINGE } from './farCity';
import { FIELD_COLOURS, fieldAt, PLOT_D, PLOT_W } from './fields';

describe('fields round the far city', () => {
  it('none on the far city, a patchwork past its fringe', () => {
    expect(fieldAt(-10, 40, 10).k).toBe(0);
    expect(fieldAt(-FAR_FRINGE, 40, FAR_FRINGE).k).toBe(0);
    const seen = new Set<number>();
    let shown = 0;
    for (let x = -80; x < -40; x += 0.5) for (let z = 0; z < 60; z += 0.5) {
      const f = fieldAt(x, z, -x);
      expect(f.colour).toBeGreaterThanOrEqual(0);
      expect(f.colour).toBeLessThan(FIELD_COLOURS.length);
      if (f.k > 0.5) shown++;
      seen.add(f.colour);
    }
    expect(seen.size).toBeGreaterThanOrEqual(5);
    expect(shown / (80 * 120)).toBeGreaterThan(0.75);
  });
  it('plots are whole fields, not a pixel noise: neighbours a tile apart are mostly the same plot', () => {
    let same = 0, n = 0;
    for (let x = -90; x < -45; x += 1.3) for (let z = -30; z < 70; z += 1.1) {
      n++;
      if (fieldAt(x, z, 60).colour === fieldAt(x + 1, z, 60).colour) same++;
    }
    expect(same / n).toBeGreaterThan(1 - 2.5 / Math.min(PLOT_W, PLOT_D));
  });
});
