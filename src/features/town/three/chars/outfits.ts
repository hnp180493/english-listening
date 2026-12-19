// What a resident wears on a date and at home in 3D (docs/town.md "Đồ hẹn hò và đồ ở nhà"), copied from the drawn
// portraits beside the dialogue (public/portraits/<place>-date*, <place>-home*; docs/portraits/*-date.md, *-home.md;
// owner, 2026-12-10: "nó phải map với hình avatar của nhân vật"). Only the people who have such drawings are here: a
// resident listed for no outfit keeps what they wear. The builder is ./vrmOutfits.ts.

import type { Outfit } from '../../../../core/town/outfit';

/** The two scenes' outfits the 3D body can wear (the portrait's outfit names: core/town/outfit). */
export type SceneOutfit = Extract<Outfit, 'date' | 'home'>;

/** What a person wears. Each kind is one drawn portrait's clothes. */
export type OutfitStyle =
  /** Lily's home: an oversized knit sweater slipping off a shoulder, over a white T-shirt. */
  | { kind: 'sweater'; color: string; tee: string; slip: 'left' | 'right' }
  /** Lily's date: a sundress with a small flower print on thin straps, a short cardigan over her shoulders. */
  | { kind: 'sundress'; color: string; print: string; cardigan: string; flower?: string }
  /** Zoe's date: a satin blouse with a deep V and flutter sleeves, a pearl necklace. */
  | { kind: 'blouse'; color: string; pearls: boolean }
  /** Zoe's home: an oversized hoodie with a patch on the chest. */
  | { kind: 'hoodie'; color: string; patch: boolean; scarf?: string }
  /** A round-neck ribbed pullover, long sleeves; maybe a chunky scarf round the neck (Emma, Sarah, Mia). */
  | { kind: 'pullover'; color: string; scarf?: string }
  /** An open cardigan over a top: a camisole with a square neckline or a collared blouse (Emma's and Sarah's dates). */
  | { kind: 'layers'; under: string; neck: 'square' | 'collar'; cardigan: string; pendant?: string; pin?: string }
  /** A loose V-neck wrap top with long sleeves (Kim's home). */
  | { kind: 'wrap'; color: string };

/** By place id (the same ids the portraits use: park = Lily, cinema = Zoe). */
export const OUTFIT_OF: Readonly<Record<string, Partial<Record<SceneOutfit, OutfitStyle>>>> = {
  // Lily: a pale yellow sundress with a sunflower print, a short white cardigan, a sunflower in her flower band; a lilac
  // sweater slipping off a shoulder over a white tee (owner, 2026-12-19: the two swapped, the sweater looked bad on a
  // date; the portraits park-date* / park-home* swapped with them)
  park: {
    date: { kind: 'sundress', color: '#f7e8a4', print: '#f0b90b', cardigan: '#faf7f0', flower: '#f4c21f' },
    home: { kind: 'sweater', color: '#c7b4e8', tee: '#fbf9f5', slip: 'left' },
  },
  // Zoe: a soft rose-pink satin blouse with flutter sleeves and a pearl necklace; an oversized cream hoodie
  cinema: {
    date: { kind: 'blouse', color: '#f0a6b6', pearls: true },
    home: { kind: 'hoodie', color: '#f1e5cc', patch: true },
  },
  // Emma (cafe): a pink open cardigan over a cream camisole with a gold pendant; a pink ribbed pullover
  cafe: {
    date: { kind: 'layers', under: '#f6ecd6', neck: 'square', cardigan: '#f1b4c0', pendant: '#e7b23c' },
    home: { kind: 'pullover', color: '#f0a9b8' },
  },
  // Mia (friend): a lilac sweater with a big cream knitted scarf; a lilac hoodie with a pink scarf
  friend: {
    date: { kind: 'pullover', color: '#b99ad8', scarf: '#f1e8d6' },
    home: { kind: 'hoodie', color: '#c4aee6', patch: false, scarf: '#f2a9c4' },
  },
  // Sarah (office): a teal cardigan over a cream collared blouse with a yellow duck pin; a grey pullover
  office: {
    date: { kind: 'layers', under: '#f5ead3', neck: 'collar', cardigan: '#2f7f7c', pin: '#f5cf3a' },
    home: { kind: 'pullover', color: '#b4b0ad' },
  },
  // Kim (clinic): a pale yellow sunflower sundress under a cream cardigan; a pale blue wrap top
  clinic: {
    date: { kind: 'sundress', color: '#f5e7a5', print: '#e6a91c', cardigan: '#f0e4cf' },
    home: { kind: 'wrap', color: '#9fbfe8' },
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
