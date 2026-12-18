import { describe, expect, it } from 'vitest';
import { Color } from 'three';
import { buildSeaLandmarks, CHAPEL_WHITE, CLOCK_BRICK, CRANE_RED, QUAY_LENGTH } from './seaLandmarks';

describe('the sea landmarks', () => {
  it('builds finite geometry east of the map, small enough to be free', () => {
    const g = buildSeaLandmarks(96)!;
    expect(g).not.toBeNull();
    const n = g.getAttribute('position').count;
    expect(n % 3).toBe(0);
    expect(n / 3).toBeLessThan(12000);
    for (const x of g.getAttribute('position').array) expect(Number.isFinite(x)).toBe(true);
    g.computeBoundingBox();
    expect(g.boundingBox!.min.x).toBeGreaterThan(96);
    expect(g.boundingBox!.min.z).toBeGreaterThan(0);
    expect(g.boundingBox!.max.z).toBeLessThan(96 * 1.1);
  });
  it('has a container quay with red cranes out on the east water, in the same mesh', () => {
    const g = buildSeaLandmarks(72)!;
    const pos = g.getAttribute('position');
    const col = g.getAttribute('color');
    const red = new Color(CRANE_RED);
    let n = 0, top = 0, minX = Infinity, maxX = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(col.getX(i) - red.r) + Math.abs(col.getY(i) - red.g) + Math.abs(col.getZ(i) - red.b) > 0.12) continue;
      n++;
      top = Math.max(top, pos.getY(i));
      minX = Math.min(minX, pos.getX(i));
      maxX = Math.max(maxX, pos.getX(i));
    }
    expect(n).toBeGreaterThan(200);
    // two cranes some way apart along the quay, standing well above the ships' stacks
    expect(maxX - minX).toBeGreaterThan(QUAY_LENGTH * 0.4);
    expect(minX).toBeGreaterThan(72);
    expect(top).toBeGreaterThan(3);
  });
  it('has an old islet with a white chapel and a brick clock tower, the tower the taller', () => {
    const g = buildSeaLandmarks(72)!;
    const pos = g.getAttribute('position');
    const col = g.getAttribute('color');
    const top = (hex: string) => {
      const c = new Color(hex);
      let n = 0, y = -Infinity;
      for (let i = 0; i < pos.count; i++) {
        if (Math.abs(col.getX(i) - c.r) + Math.abs(col.getY(i) - c.g) + Math.abs(col.getZ(i) - c.b) > 0.1) continue;
        n++;
        y = Math.max(y, pos.getY(i));
      }
      return { n, y };
    };
    const chapel = top(CHAPEL_WHITE), clock = top(CLOCK_BRICK);
    expect(chapel.n).toBeGreaterThan(40);
    expect(clock.n).toBeGreaterThan(20);
    expect(clock.y).toBeGreaterThan(chapel.y);
  });
});
