// What the game's two pages draw off the stage is let go once, when the game is left, from whichever of them.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { faceAtlas } from './three/chars/face';
import { disposeSharedMaterials, letGoSharedMaterials, materials, toonRamp } from './three/chars/materials';
import { holdTownGraphics } from './townGraphics';

const F = vi.hoisted(() => ({ freed: 0 }));
vi.mock('./three/offscreen', async (orig) => ({ ...(await orig<object>()), disposeOffscreen: () => void F.freed++ }));

describe('leaving the game', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', { setTimeout });
    F.freed = 0;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('frees it, from the town or from Westbay, each time the game is left', () => {
    for (const visit of [1, 2]) {
      const leave = holdTownGraphics();
      vi.runAllTimers();
      expect(F.freed).toBe(visit - 1);
      leave();
      vi.runAllTimers();
      expect(F.freed).toBe(visit);
    }
  });

  it('the bus from one to the other keeps it, and so does strict mode mounting a page twice', () => {
    const town = holdTownGraphics();
    town();
    const city = holdTownGraphics();
    vi.runAllTimers();
    expect(F.freed).toBe(0);
    city();
    vi.runAllTimers();
    expect(F.freed).toBe(1);
  });
});

describe('the materials every person shares', () => {
  const heard = () => {
    const m = materials();
    const all = { body: m.body, face: m.face, ramp: toonRamp(), atlas: faceAtlas() };
    const gone: string[] = [];
    for (const [k, x] of Object.entries(all)) (x as { addEventListener: (t: 'dispose', f: () => void) => void }).addEventListener('dispose', () => gone.push(k));
    return { all, gone };
  };

  it('are let go by a stage that ends (its renderer hears it of each and holds on to none), and stay the same for the next', () => {
    const { all, gone } = heard();
    letGoSharedMaterials();
    expect(gone.sort()).toEqual(['atlas', 'body', 'face', 'ramp']);
    expect(materials().body).toBe(all.body);
    expect(faceAtlas()).toBe(all.atlas);
  });

  it('are freed with the game, twice without harm, and made again for the next visit', () => {
    const { all, gone } = heard();
    disposeSharedMaterials();
    disposeSharedMaterials();
    letGoSharedMaterials();
    expect(gone.sort()).toEqual(['atlas', 'body', 'face', 'ramp']);
    expect(materials().body).not.toBe(all.body);
  });
});
