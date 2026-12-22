// The people's share of "Đồ họa" (core/town/graphics.ts, the one graphics setting): how many residents move every frame,
// how many cast a shadow, whether hair and clothes swing. The engine takes it from the level (engine3d.ts setQuality:
// slow frames without shadows lighten the people to Thấp's share too). Pure (docs/town.md §38).

import type { GfxLevel } from '../../../core/town/graphics';

export interface PeopleLod {
  /**
   * How many people, the nearest the middle of the view, cast a shadow (the others none: the shadow pass draws every
   * caster again). Not how many wear their avatar: somebody without one falls back to the body built in code, which
   * costs more draw calls than the avatar (measured: Westbay 227 → 388 calls a frame with 14 avatars instead of 22).
   */
  shadowPeople: number;
  /** How many of the people drawn, the nearest, move every frame; the others every `farEvery` frames (their time kept). */
  fullMotion: number;
  farEvery: number;
  /** Hair and clothes swing on their spring bones (the nearest `fullMotion` only, at any level). */
  springs: boolean;
  /**
   * How many wear their avatar at once (chars/vrmPeople.ts setAvatarBudget): walkers, and the cars' drivers. With the
   * anime look somebody past the budget is not drawn (never the old body beside the avatars), so a busy street shows
   * fewer people on a lower level. Only the level sets it: the slow-frame steps never take people away in view.
   */
  avatars: number;
  drivers: number;
}

const LOD: Readonly<Record<GfxLevel, PeopleLod>> = {
  // the software renderer (graphics.ts 'min'): a small crowd, the two nearest posed every frame, the rest every fourth
  // (their faces and gaze with them: vrmBody updates expressions and lookAt in the same call), no swinging hair
  min: { shadowPeople: 0, fullMotion: 2, farEvery: 4, springs: false, avatars: 8, drivers: 2 },
  low: { shadowPeople: 0, fullMotion: 3, farEvery: 3, springs: false, avatars: 16, drivers: 4 },
  medium: { shadowPeople: 8, fullMotion: 6, farEvery: 2, springs: true, avatars: 22, drivers: 8 },
  high: { shadowPeople: 99, fullMotion: 12, farEvery: 2, springs: true, avatars: 28, drivers: 12 },
  ultra: { shadowPeople: 99, fullMotion: 99, farEvery: 1, springs: true, avatars: 36, drivers: 16 },
};

export function motionFor(level: GfxLevel): PeopleLod {
  return LOD[level];
}

/** What decides how often somebody drawn outside the engine's own people (a car's driver) is posed. */
export interface Posing {
  /** The middle of the view (tiles). */
  x: number;
  y: number;
  /** How far from it people are drawn (tiles): further is well off the picture. */
  reach: number;
  /** Within this (squared) somebody moves every frame, as the nearest people do. */
  fullD2: number;
  farEvery: number;
  springs: boolean;
  /** Nothing of somebody at (x, y) was in the last picture, nor of their shadow (scene/inPicture.ts). */
  misses?: (x: number, y: number) => boolean;
}

/** Somebody off the picture stays where they are (a driver in their seat), but is only posed again every this many frames. */
export const OFF_EVERY = 12;

/** Every how many frames somebody at (x, y) is posed: 1 near the middle of the view, less often further out. */
export function poseEvery(p: Posing, x: number, y: number): number {
  const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
  if (d2 > p.reach * p.reach || p.misses?.(x, y)) return Math.max(OFF_EVERY, p.farEvery);
  return d2 <= p.fullD2 ? 1 : p.farEvery;
}

/** The lighter of two levels' people (a slow-frame step never makes the software level's people heavier). */
export function lighterMotion(a: GfxLevel, b: GfxLevel): PeopleLod {
  return LOD[a].avatars <= LOD[b].avatars ? LOD[a] : LOD[b];
}
