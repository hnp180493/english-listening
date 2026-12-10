import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { bunGeometry, middleTone } from './vrmHair';

describe('hair up in a bun (vrmHair)', () => {
  it('draws the bun in a middle tone of the hair, not its shine nor its darkest', () => {
    // brightness = u * 100: the points' middle is near 0.5
    const uvs: number[] = [];
    for (let i = 0; i <= 100; i++) uvs.push(i / 100, 0.3);
    const [u, v] = middleTone(uvs, (uu) => uu * 100);
    expect(u).toBeGreaterThan(0.4);
    expect(u).toBeLessThan(0.7);
    expect(v).toBe(0.3);
    // (no picture to read: the first point)
    expect(middleTone(uvs, null)).toEqual([0, 0.3]);
  });

  it('sits on top of the head, behind the eyes, about half the head across', () => {
    const gap = 0.04;
    const crown = 0.16;
    const mid = new Vector3(0, 0.06, 0.03);
    const box = new Box3().setFromBufferAttribute(bunGeometry(mid, gap, crown).getAttribute('position') as never);
    expect(box.max.y).toBeGreaterThan(crown + gap * 0.8);
    expect(box.min.y).toBeGreaterThan(mid.y);
    expect((box.min.z + box.max.z) / 2).toBeLessThan(mid.z - gap);
    const across = box.max.x - box.min.x;
    expect(across).toBeGreaterThan(gap * 2.9 * 0.5);
    expect(across).toBeLessThan(gap * 2.9 * 1.2);
  });
});
