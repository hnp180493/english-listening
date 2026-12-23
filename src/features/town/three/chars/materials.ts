// The few materials every character shares (one program for all of them): soft toon shading with a lifted shadow
// side (no harsh terminator, no specular), vertex colours, a faint rim light so figures read against the ground.

import { Color, DataTexture, LinearFilter, MeshToonMaterial, RedFormat, type Material, type Mesh, type Object3D, type Texture } from 'three';
import { faceAtlas } from './face';

let ramp: DataTexture | null = null;

/** Soft 4-step ramp, filtered linearly: the shadow side stays light and warm-ish, the turn is gentle. */
export function toonRamp(): Texture {
  if (ramp) return ramp;
  const data = new Uint8Array([120, 168, 215, 245, 255]);
  ramp = new DataTexture(data, data.length, 1, RedFormat);
  ramp.minFilter = LinearFilter;
  ramp.magFilter = LinearFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

/** The rim's strength (shared uniform: night turns it down, it is not lit by anything). */
const RIM_DAY = 0.35;
const rimUniform = { value: RIM_DAY };

/** Adds a soft rim (fresnel) light on top of the toon shading. */
function withRim(m: MeshToonMaterial): MeshToonMaterial {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.rimStrength = rimUniform;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float rimStrength;')
      .replace(
        '#include <opaque_fragment>',
        `{
  float rim = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
  rim = smoothstep(0.55, 1.0, rim) * rimStrength;
  outgoingLight += diffuseColor.rgb * rim * 0.55;
}
#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'chars-rim';
  return m;
}

export interface SharedMaterials {
  /** Bodies, hair, clothes, hats, props, pets (vertex colours). */
  body: MeshToonMaterial;
  /** Faces (the atlas, transparent, drawn over the head). */
  face: MeshToonMaterial;
  /** Every material, for night tint and dispose. */
  all: Material[];
}

let shared: SharedMaterials | null = null;

export function materials(): SharedMaterials {
  if (shared) return shared;
  const body = withRim(new MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp() }));
  const face = new MeshToonMaterial({
    map: faceAtlas(),
    gradientMap: toonRamp(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  shared = { body, face, all: [body, face] };
  return shared;
}

const NIGHT = new Color('#3a3f5c');

/**
 * Night tint 0 … 1. The materials are shared, so this is town-wide (every person gets the same value from the
 * scene): a faint cool self-light keeps faces readable under night lights.
 */
let tintNow = 0;

/** The night tint the shared materials have now (pictures drawn off the stage set 0 for a moment, then put it back). */
export function nightTint(): number {
  return tintNow;
}

export function setNightTint(amount: number): void {
  const m = materials();
  const k = Math.max(0, Math.min(1, amount));
  tintNow = k;
  for (const mat of [m.body, m.face]) {
    mat.emissive.copy(NIGHT);
    mat.emissiveIntensity = 0.12 * k;
  }
  rimUniform.value = RIM_DAY * (1 - 0.8 * k);
}

/** What else a stage draws and leaves for the next one (cloth painted once, a worn car's panels, a horse's parts). */
const kept = new Set<{ dispose: () => void }>();

/** `x` is made once and drawn by one stage after another: let go of with the shared materials (letGoSharedMaterials). */
export function keepForStages<T extends { dispose: () => void }>(x: T): T {
  kept.add(x);
  return x;
}

/** three's texture for its standard materials (DFG_LUT): one for the page and out of reach in the library. */
let lookup: Texture | null = null;

/**
 * Finds that texture through a material of `scene` that `renderer` drew, before the scene is disposed. It holds on to every
 * renderer that drew it as ours did, and with each to its page's canvases: let go of with the shared materials.
 */
export function keepLookupOf(renderer: { properties: { get: (m: object) => unknown } }, scene: Object3D): void {
  if (lookup) return;
  scene.traverse((o) => {
    for (const m of [(o as Mesh).material ?? []].flat()) lookup ??= (renderer.properties.get(m) as { uniforms?: { dfgLUT?: { value: Texture | null } } } | undefined)?.uniforms?.dfgLUT?.value ?? null;
  });
  if (lookup) keepForStages(lookup);
}

/**
 * A renderer is done with (the stage closed): each one that drew these listens on them for as long as they live, and that
 * keeps the dead renderer in memory. They stay as they are: the next to draw them sends them to the GPU again.
 */
export function letGoSharedMaterials(): void {
  ramp?.dispose();
  for (const x of kept) x.dispose();
  if (!shared) return;
  for (const m of shared.all) m.dispose();
  faceAtlas().dispose();
}

/** Free the shared materials and textures (only when no character is left, e.g. leaving the town page). */
export function disposeSharedMaterials(): void {
  letGoSharedMaterials();
  shared = null;
  ramp = null;
}
