// The toon materials of an avatar, kept up to date only when something changed (docs/town.md §52). three-vrm asks for
// `material.update` every frame: it copies nine textures' placing into the shader's uniforms and moves the texture where
// a material scrolls. None of the residents' avatars scrolls, and their opacity and pictures hold from the day they are
// put on, so eight materials a person did this every frame for nothing.
// (imports nothing that runs: this file belongs to the town-people chunk, vite.config.ts)

import type { Material, Texture } from 'three';

type Toon = Material & {
  update?: (dt: number) => void;
  uvAnimationScrollXSpeedFactor?: number;
  uvAnimationScrollYSpeedFactor?: number;
  uvAnimationRotationSpeedFactor?: number;
  map?: Texture | null;
  shadeMultiplyTexture?: Texture | null;
  normalMap?: Texture | null;
  emissiveMap?: Texture | null;
  rimMultiplyTexture?: Texture | null;
  matcapTexture?: Texture | null;
};

const LOOK = ['opacity', 'alphaTest', 'map', 'shadeMultiplyTexture', 'normalMap', 'emissiveMap', 'rimMultiplyTexture', 'matcapTexture'] as const;

/**
 * What runs each frame in place of `vrm.materials.forEach(update)`. `bound`: the materials an expression changes (a
 * blush scrolled in): those go on every frame, as do the ones that scroll.
 */
export function toonUpkeep(materials: readonly Material[], bound: ReadonlySet<unknown>): (dt: number) => void {
  const lively: Toon[] = [];
  const quiet: { m: Toon; was: unknown[] }[] = [];
  for (const m of materials as readonly Toon[]) {
    if (!m.update) continue;
    if (bound.has(m) || m.uvAnimationScrollXSpeedFactor || m.uvAnimationScrollYSpeedFactor || m.uvAnimationRotationSpeedFactor) lively.push(m);
    else quiet.push({ m, was: [] });
  }
  return (dt) => {
    for (const m of lively) m.update!(dt);
    for (const { m, was } of quiet) {
      let same = was.length > 0;
      for (let i = 0; i < LOOK.length; i++) {
        const now = m[LOOK[i]];
        if (was[i] === now && i in was) continue;
        was[i] = now;
        same = false;
      }
      if (!same) m.update!(dt);
    }
  };
}
