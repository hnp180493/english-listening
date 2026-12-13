// The few real lamp lights of the night (world3d.ts LAMP_LIGHTS) follow the walker from lamp to lamp. They used to
// jump: every 0.3 s each light was moved to one of the lamps now nearest, at full strength at once, so a wall by a
// lamp the walker had just left went dark in one frame and another lit up in the next (owner, 2026-12-11: "nhân vật
// đi qua là nó lập loè thay đổi màu sắc"). Now a light keeps its lamp while that lamp is still among the nearest,
// fades out when it is not, and only then moves to a new lamp, where it fades in.

import type { Lamp } from './layout';

/** Seconds for a lamp light to fade fully in or out. */
export const LAMP_FADE_S = 0.6;

export interface LampSlot {
  /** The lamp this light hangs at (null: free). */
  lamp: Lamp | null;
  /** How far faded in, 0..1 (the light's strength is the lamp's own times this). */
  k: number;
}

export function emptySlots(n: number): LampSlot[] {
  return Array.from({ length: n }, () => ({ lamp: null, k: 0 }));
}

/**
 * One step of `dt` seconds towards the lamps in `near` (the nearest now, by identity). A light whose lamp is still near
 * fades in, one whose lamp is not fades out and is freed once dark, and a near lamp without a light takes a free one
 * (starting dark). Never moves a light that is still lit.
 */
export function stepLampSlots(slots: LampSlot[], near: readonly Lamp[], dt: number, fade: number = LAMP_FADE_S): void {
  const rate = fade > 0 ? Math.max(0, dt) / fade : 1;
  const wanted = new Set(near);
  for (const s of slots) {
    const keep = s.lamp !== null && wanted.has(s.lamp);
    s.k = keep ? Math.min(1, s.k + rate) : Math.max(0, s.k - rate);
    if (!keep && s.k === 0) s.lamp = null;
  }
  const held = new Set(slots.map((s) => s.lamp));
  for (const l of near) {
    if (held.has(l)) continue;
    const free = slots.find((s) => s.lamp === null);
    if (!free) break;
    free.lamp = l;
    free.k = 0;
    held.add(l);
  }
}
