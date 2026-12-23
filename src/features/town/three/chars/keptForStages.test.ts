// What a stage draws and leaves for the next one is let go of when the stage ends: a renderer listens for the 'dispose' of
// everything it draws, and stays in memory for as long as one of them never says it.
import { expect, it, vi } from 'vitest';
import { MeshBasicMaterial, type Mesh } from 'three';
import { makeCarWear } from '../scene/carWear3d';
import { makeHorse } from '../scene/horse3d';
import { letGoSharedMaterials } from './materials';

it("a worn car's panels and smoke, and a horse's parts, are let go of with the shared materials, and stay usable", () => {
  const shapes = (): Set<Mesh['geometry']> => {
    const out = new Set<Mesh['geometry']>();
    for (const root of [makeCarWear('car')!.group, makeHorse(0, new MeshBasicMaterial())]) root.traverse((o) => void ((o as Mesh).isMesh && out.add((o as Mesh).geometry)));
    return out;
  };
  // (the shared ones: a horse's reins are its own)
  const first = shapes();
  const drawn = [...shapes()].filter((g) => first.has(g));
  expect(drawn).toHaveLength(8);
  const gone = vi.fn();
  for (const g of drawn) g.addEventListener('dispose', gone);
  letGoSharedMaterials();
  expect(gone).toHaveBeenCalledTimes(8);
  // the next stage draws the very same ones, and lets go of them again
  expect([...shapes()].filter((g) => first.has(g))).toEqual(drawn);
  letGoSharedMaterials();
  expect(gone).toHaveBeenCalledTimes(16);
});
