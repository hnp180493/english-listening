// "Đồ họa" changed while the town is open (core/town/graphics.ts): the shadows of what already stands.
import type { DirectionalLight, Mesh, Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { TOWN_WORLD } from '../../../../data/townWorld';
import type { StageState } from '../../engine/sim';
import { TownScene } from './world3d';

const STATE: StageState = { built: ['square', 'cafe'], decorations: [], lit: {}, marker: {}, theme: 'day' };
const inside = (t: TownScene) => t as unknown as { dynamicGroup: Object3D; sun: DirectionalLight };
const casting = (t: TownScene) => {
  let n = 0;
  inside(t).dynamicGroup.traverse((o) => {
    if ((o as Mesh).isMesh && o.castShadow) n++;
  });
  return n;
};

describe('shadows switched while the town stands', { timeout: 30_000 }, () => {
  // (one town for both: making it is the slow part)
  const t = new TownScene(TOWN_WORLD);
  it('houses, trees and stones laid out without shadows cast them once the level has them', () => {
    t.setShadows(false, 1024);
    t.setLayout(STATE);
    expect(inside(t).sun.castShadow).toBe(false);
    t.setShadows(true, 2048);
    expect(inside(t).sun.castShadow).toBe(true);
    // (191 in a town laid out with shadows on, 2026-12-23)
    expect(casting(t)).toBeGreaterThan(100);
  });

  it('at night the sun casts none whatever is set, and by day it does again', () => {
    t.setNight(1);
    expect(inside(t).sun.castShadow).toBe(false);
    t.setShadows(true, 1024);
    expect(inside(t).sun.castShadow).toBe(false);
    t.setNight(0);
    expect(inside(t).sun.castShadow).toBe(true);
    t.setShadows(false, 1024);
    t.setNight(0.1);
    expect(inside(t).sun.castShadow).toBe(false);
  });
});
