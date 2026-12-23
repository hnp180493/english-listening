// The colours of the 3D town: GAME ART, not UI chrome (like engine/palette.ts). One soft pastel set for the whole
// town, lit by the scene's lights (day and night are lighting, not a second set of colours), plus the light rig's
// numbers for day and night, blended by `night` 0..1.

export const C = {
  // (2026-12-23: a meadow a step deeper and warmer than the lime it was, so the lanes and the houses sit on it)
  grass: '#84b963',
  grassDeep: '#6ba556',
  grassLight: '#a3c873',
  earth: '#c99b6d',
  earthDeep: '#9c7354',
  rock: '#a9a3b5',
  sand: '#f3deac',
  sandDeep: '#e2c690',
  path: '#dcc193',
  cobble: ['#d4bc94', '#ead4b0', '#c9ae88', '#e0c8a2'] as const,
  plazaA: '#f8e4c4',
  plazaB: '#e8c4a0',
  waterDeep: '#4fb8c4',
  waterShallow: '#bff0e8',
  pondBed: '#d9c48f',
  wood: '#c99163',
  woodDark: '#8d6245',
  woodLight: '#e2b98a',
  trim: '#fffaf0',
  stone: '#d8d2cc',
  stoneDark: '#b3aaa5',
  metal: '#5d6475',
  glass: '#a9d3ee',
  glow: '#ffcf73',
  door: '#a8735a',
  white: '#ffffff',
  red: '#ef6f6c',
  coral: '#f2907f',
  pink: '#f6b7c6',
  rose: '#ee8aa6',
  peach: '#ffd5bb',
  butter: '#fbe7a6',
  mustard: '#f2c45a',
  orange: '#f6a35b',
  mint: '#9ad8b6',
  teal: '#5fb5b0',
  sky: '#b9dcf3',
  blue: '#6f9fd8',
  navy: '#4b5d8c',
  lilac: '#cdb9ef',
  plum: '#9b7cc6',
  cream: '#fff2dc',
  leaf: '#8cc458',
  leafDeep: '#5c9e48',
  /** A round tree's crown: under it, its side, its top (foliage.ts). */
  crownDeep: '#528f47',
  crown: '#6ba84c',
  crownTop: '#93c25c',
  pine: '#5c9f63',
  pineDeep: '#3f7f57',
  blossom: '#f7b3c8',
  trunk: '#a0714f',
  soil: '#a8764f',
  soilDark: '#8a5d3d',
  crop: '#86cf5c',
  palmTrunk: '#c4986b',
  palmRing: '#a87b52',
  palmLeaf: '#6cc063',
  palmLeafDeep: '#4aa35a',
  coconut: '#7a5238',
} as const;

/** The light rig at one end of the day; `lightRig(night)` blends them. */
export interface Rig {
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  sunColor: string;
  sun: number;
  exposure: number;
  fog: string;
  /** Windows / bulbs glow, 0..1 of their full strength. */
  glow: number;
  /** The lamps' point lights, 0..1. */
  lamps: number;
}

/** Westbay's light (tuned to the owner's city references): the village's was changed on 2026-12-23, this one was not. */
export const CITY_DAY_RIG: Rig = {
  hemiSky: '#d2e6ff',
  hemiGround: '#9fc27c',
  hemi: 1.2,
  sunColor: '#ffe9c6',
  sun: 2.7,
  exposure: 0.9,
  fog: '#e9f5ea',
  glow: 0.12,
  lamps: 0,
};

export const CITY_NIGHT_RIG: Rig = {
  // lavender from above, a mauve bounce from the ground, the lamps' amber pools on top
  hemiSky: '#7c82c4',
  hemiGround: '#5c4658',
  hemi: 1.2,
  sunColor: '#b7c2ff',
  sun: 0.8,
  exposure: 1.08,
  fog: '#2c2752',
  glow: 1,
  lamps: 1,
};

export const DAY_RIG: Rig = {
  // a warm, clear afternoon: a honey sun, a lavender shade (the eye reads the two as sunlight), the bounce off a sandy
  // lane rather than off a green one
  hemiSky: '#d3dafa',
  hemiGround: '#cdbb8c',
  hemi: 1.4,
  sunColor: '#ffe6c0',
  sun: 2.7,
  exposure: 0.9,
  fog: '#e9f5ea',
  glow: 0.12,
  lamps: 0,
};

export const NIGHT_RIG: Rig = {
  // a clear blue night, not the day turned down: moonlight enough to read the trees and the lanes by, a mauve bounce
  // from the ground, the lamps' amber pools on top
  hemiSky: '#8794e6',
  hemiGround: '#5d4f78',
  hemi: 1.5,
  sunColor: '#c2ceff',
  sun: 1,
  exposure: 1.12,
  fog: '#2c2752',
  glow: 1,
  lamps: 1,
};

/** Blend two hex colours (sRGB, fine for a light's colour). */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => {
    const x = (pa >> s) & 255;
    const y = (pb >> s) & 255;
    return Math.round(x + (y - x) * t);
  };
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}

/** The light rig `night` of the way from day (0) to night (1): the village's, or Westbay's (`city`). */
export function lightRig(night: number, city = false): Rig {
  const t = Math.max(0, Math.min(1, night));
  const n = (a: number, b: number) => a + (b - a) * t;
  const [D, N] = city ? [CITY_DAY_RIG, CITY_NIGHT_RIG] : [DAY_RIG, NIGHT_RIG];
  return {
    hemiSky: mixHex(D.hemiSky, N.hemiSky, t),
    hemiGround: mixHex(D.hemiGround, N.hemiGround, t),
    hemi: n(D.hemi, N.hemi),
    sunColor: mixHex(D.sunColor, N.sunColor, t),
    sun: n(D.sun, N.sun),
    exposure: n(D.exposure, N.exposure),
    fog: mixHex(D.fog, N.fog, t),
    glow: n(D.glow, N.glow),
    // the lamps come on in the second half of dusk
    lamps: Math.max(0, Math.min(1, (t - 0.35) / 0.5)),
  };
}

/** The colours of the little flowers in the park's room (interiors/recipes/d.ts). */
export const FLOWERS = ['#ffffff', '#ffd8e4', '#ffe38a', '#f6a6c1', '#c9b6ff', '#ffb38a'] as const;

/** How brightly a place's windows glow at night for its share of lines understood (a faint glow from the first day). */
export function windowGlow(lit: number): number {
  const k = Math.max(0, Math.min(1, lit));
  return 0.35 + 0.65 * k;
}
