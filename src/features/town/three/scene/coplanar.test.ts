// No two faces of a building lie in one plane over the same patch (owner 2026-12-12, "mép nhà nó vẫn giật", "nhiều chỗ
// vẫn giật"): where they do the depth test cannot choose between them, each pixel takes one or the other, and the
// patch crawls with specks of both as the camera moves. Every tower silhouette and look, every mid-rise look, checked
// on the raw triangles: a point well inside one wall triangle must not lie inside another triangle facing the same way
// in the same plane.
import { describe, expect, it } from 'vitest';
import { Merge } from './merge';
import { addBlock } from './midrise';
import { addTower, Facades } from './towers';
import { flushPatches } from './flushFaces';
import { SHAPES } from './towerShapes';

describe('no flush faces (the depth test would flicker between them)', () => {
  it('every tower silhouette and look', () => {
    const bad: string[] = [];
    for (let shape = 0; shape < SHAPES; shape++) {
      for (let look = 0; look < 4; look++) {
        for (const [w, d, h] of [[3, 3, 16], [4, 3, 22], [3, 4, 28], [2, 2, 11], [5, 4, 14]] as const) {
          for (const seed of [1, 7, 23]) {
            const fx = new Facades();
            addTower(fx, new Merge(), { x0: 0, y0: 0, w, d, h, v: look + 4 * shape, seed }, 0, 0);
            const f = flushPatches(fx.build()?.getAttribute('position').array ?? [], 1);
            if (f.length) bad.push(`shape ${shape} look ${look} ${w}×${d}×${h} seed ${seed}: ${f[0]}`);
          }
        }
      }
    }
    expect(bad.slice(0, 12), `${bad.length} towers`).toEqual([]);
  });
  it('every mid-rise look and height', () => {
    const bad: string[] = [];
    for (let v = 0; v < 6; v++) {
      for (const [w, d, h] of [[2, 2, 3], [3, 3, 5], [4, 3, 9], [1, 2, 2], [3, 2, 6]] as const) {
        for (const seed of [2, 9, 31]) {
          const fx = new Facades();
          addBlock(fx, { x0: 0, y0: 0, w, d, h, v, seed }, 0, 0, { w: false, e: false, n: false, s: false });
          const f = flushPatches(fx.build()?.getAttribute('position').array ?? [], 1);
          if (f.length) bad.push(`look ${v} ${w}×${d}×${h} seed ${seed}: ${f[0]}`);
        }
      }
    }
    expect(bad.slice(0, 12), `${bad.length} blocks`).toEqual([]);
  });
});
