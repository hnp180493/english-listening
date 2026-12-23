// What a stage draws and leaves for the next one is let go of when the stage ends: a renderer listens for the 'dispose' of
// everything it draws, and stays in memory for as long as one of them never says it.
import { expect, it, vi } from 'vitest';
import { Group, Mesh as Mesh_, MeshBasicMaterial, MeshStandardMaterial, ShaderLib, Texture, type Mesh } from 'three';
import { makeCarWear } from '../scene/carWear3d';
import { makeHorse } from '../scene/horse3d';
import * as materials from './materials';

const { letGoSharedMaterials } = materials;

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

it("the flat colours that find the eyes on the learner's portrait are let go of too", async () => {
  vi.resetModules();
  const kept: unknown[] = [];
  vi.doMock('./materials', async (orig) => ({ ...(await orig<object>()), keepForStages: <T>(x: T) => (kept.push(x), x) }));
  await import('./portrait');
  const flat = kept.filter((m) => (m as MeshBasicMaterial).isMeshBasicMaterial).map((m) => (m as MeshBasicMaterial).color.getHex());
  expect(flat).toEqual(expect.arrayContaining([0xff00ff, 0x000000]));
  vi.doUnmock('./materials');
});

it("three's own lookup texture of its standard materials is found through one that was drawn, and let go of too", () => {
  // (the name three gives it: a new version that calls it something else must be looked at again)
  expect(ShaderLib.standard.uniforms).toHaveProperty('dfgLUT');
  const lut = new Texture();
  const gone = vi.fn();
  lut.addEventListener('dispose', gone);
  const drawn = new MeshStandardMaterial();
  const renderer = { properties: { get: (m: object) => (m === drawn ? { uniforms: { dfgLUT: { value: lut } } } : {}) } };
  const scene = new Group().add(new Mesh_(undefined, new MeshBasicMaterial()), new Mesh_(undefined, [new MeshBasicMaterial(), drawn]));
  materials.keepLookupOf(renderer, new Group());
  letGoSharedMaterials();
  expect(gone).not.toHaveBeenCalled();
  for (let stage = 1; stage <= 2; stage++) {
    materials.keepLookupOf(renderer, scene);
    letGoSharedMaterials();
    expect(gone).toHaveBeenCalledTimes(stage);
  }
});
