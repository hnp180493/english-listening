// What a resident wears on a date and at home in 3D (docs/town.md "Đồ hẹn hò và đồ ở nhà"), copied from the drawn
// portraits beside the dialogue (public/portraits/<place>-date*, <place>-home*; docs/portraits/*-date.md, *-home.md;
// owner, 2026-12-10: "nó phải map với hình avatar của nhân vật"). Only the people who have such drawings are here: a
// resident listed for no outfit keeps what they wear. The builder is ./vrmOutfits.ts.

import type { Outfit } from '../../../../core/town/outfit';

/** The two scenes' outfits the 3D body can wear (the portrait's outfit names: core/town/outfit). */
export type SceneOutfit = Extract<Outfit, 'date' | 'home'>;

/** What a person wears. Each kind is one drawn portrait's clothes. */
export type OutfitStyle =
  /** Lily's date: an oversized knit sweater slipping off a shoulder, over a white T-shirt. */
  | { kind: 'sweater'; color: string; tee: string; slip: 'left' | 'right' }
  /** Lily's home: a sundress with a small flower print on thin straps, a short cardigan over her shoulders. */
  | { kind: 'sundress'; color: string; print: string; cardigan: string; flower: string }
  /** Zoe's date: a satin blouse with a deep V and flutter sleeves, a pearl necklace. */
  | { kind: 'blouse'; color: string; pearls: boolean }
  /** Zoe's home: an oversized hoodie with a patch on the chest. */
  | { kind: 'hoodie'; color: string; patch: boolean };

/** By place id (the same ids the portraits use: park = Lily, cinema = Zoe). */
export const OUTFIT_OF: Readonly<Record<string, Partial<Record<SceneOutfit, OutfitStyle>>>> = {
  // Lily: lilac sweater slipping off a shoulder over a white tee; a pale yellow sundress with a sunflower print, a short
  // white cardigan, a sunflower in her flower band
  park: {
    date: { kind: 'sweater', color: '#c7b4e8', tee: '#fbf9f5', slip: 'left' },
    home: { kind: 'sundress', color: '#f7e8a4', print: '#f0b90b', cardigan: '#faf7f0', flower: '#f4c21f' },
  },
  // Zoe: a soft rose-pink satin blouse with flutter sleeves and a pearl necklace; an oversized cream hoodie
  cinema: {
    date: { kind: 'blouse', color: '#f0a6b6', pearls: true },
    home: { kind: 'hoodie', color: '#f1e5cc', patch: true },
  },
};

/** The outfit a person has for a scene, or null (they keep what they wear). */
export function outfitFor(who: string, scene: SceneOutfit): OutfitStyle | null {
  return OUTFIT_OF[who]?.[scene] ?? null;
}

/** Whether somebody has any 3D outfit for a scene. */
export function hasOutfit(who: string, scene: SceneOutfit): boolean {
  return outfitFor(who, scene) !== null;
}

/**
 * The scene outfit for a romance step's portrait outfit (core/town/outfit stepOutfit): 'date' and 'home' dress the body,
 * everything else leaves it as it is.
 */
export function sceneOutfitOf(o: Outfit): SceneOutfit | null {
  return o === 'date' || o === 'home' ? o : null;
}
