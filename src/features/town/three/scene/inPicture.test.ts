import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { InPicture } from './inPicture';

const cam = (w = 1.8) => {
  const c = new PerspectiveCamera(30, w, 0.5, 300);
  c.position.set(0, 18, 24);
  c.lookAt(0, 0, 0);
  c.updateMatrixWorld();
  return c;
};
const noon = { x: 0.2, y: 0.95, z: 0.2 };
const low = { x: -0.9, y: 0.25, z: 0.1 };

/** Whether the point lands in the picture. */
const seen = (c: PerspectiveCamera, x: number, y: number, z: number) => {
  const p = new Vector3(x, y, z).project(c);
  return Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && Math.abs(p.z) <= 1;
};

describe('InPicture', () => {
  it('leaves nobody out before it has seen a camera', () => {
    expect(new InPicture().misses(1000, 0, 1000)).toBe(false);
  });

  it('keeps who is in the picture and leaves out who is far beside or behind it', () => {
    const p = new InPicture();
    p.look(cam(), null);
    expect(p.misses(0, 0, 0)).toBe(false);
    expect(p.misses(40, 0, 0)).toBe(true);
    expect(p.misses(0, 0, 60)).toBe(true);
  });

  it('never leaves out a body or a shadow any point of which is in the picture', () => {
    let left = 0;
    let wrong = 0;
    for (const w of [0.46, 1.8]) {
      const c = cam(w);
      for (const light of [null, noon, low]) {
        const p = new InPicture();
        p.look(c, light);
        for (let x = -40; x <= 40; x += 1) {
          for (let z = -40; z <= 40; z += 1) {
            if (!p.misses(x, 0, z)) continue;
            left++;
            for (const [dx, h, dz] of [[0, 0, 0], [0, 1.9, 0], [0.9, 1, 0], [-0.9, 1, 0], [0, 1, 0.9], [0.8, 2.2, -0.8]]) {
              if (seen(c, x + dx, h, z + dz)) wrong++;
              // (its shadow on the ground, and on ground a step lower)
              if (light) for (const g of [0, -1]) if (seen(c, x + dx - (light.x / light.y) * (h - g), g, z + dz - (light.z / light.y) * (h - g))) wrong++;
            }
          }
        }
      }
    }
    expect(wrong).toBe(0);
    expect(left).toBeGreaterThan(10_000);
  });

  it('keeps somebody outside whose long shadow reaches in, and everybody under a light along the ground', () => {
    const p = new InPicture();
    const c = cam();
    // the first place to the right that is out of the picture without shadows
    p.look(c, null);
    let x = 0;
    while (!p.misses(x, 0, 0)) x += 0.25;
    p.look(c, { x: 0.9, y: 0.25, z: 0 });
    expect(p.misses(x, 0, 0)).toBe(false);
    p.look(c, { x: 1, y: 0, z: 0 });
    expect(p.misses(500, 0, 0)).toBe(false);
  });
});
