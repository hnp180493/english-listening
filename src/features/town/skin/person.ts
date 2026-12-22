// A person's own colour in the game's look: the pastel behind their drawn portrait (portraitFiles.ts), so the plate with
// their name, their chip and their tile match their face. skin.css makes the edge and the ink out of it.

import type { CSSProperties } from 'react';
import { PORTRAIT_SHEETS } from '../portraitFiles';

/** The four people drawn in the approved pictures keep the colours chosen there. */
const CHOSEN: Readonly<Record<string, string>> = { cafe: '#a9e2c8', park: '#b9daf0', cinema: '#ffc3cc', square: '#ffd0a6' };

/** A drawing's ground may be dark (Gus's navy): towards white until dark ink reads on it (skin.test.ts). */
function pastel(hex: string): string {
  let c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = () => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
  while (light() < 0.74) c = c.map((n) => Math.min(255, Math.round(n + (255 - n) * 0.12) + 1));
  return '#' + c.map((n) => n.toString(16).padStart(2, '0')).join('');
}

/** Their colour, or null for somebody with no drawn portrait (skin.css has a default). */
export function personColor(id: string): string | null {
  if (Object.hasOwn(CHOSEN, id)) return CHOSEN[id];
  const s = Object.hasOwn(PORTRAIT_SHEETS, id) ? PORTRAIT_SHEETS[id] : undefined;
  const c = s?.bg?.[0];
  return c && /^#[0-9a-f]{6}$/i.test(c) ? pastel(c) : c || null;
}

/** The style that gives an element and what is in it this person's colour. */
export function personStyle(id: string): CSSProperties | undefined {
  const c = personColor(id);
  return c ? ({ '--who': c } as CSSProperties) : undefined;
}

/** Has this person a drawn face (a small tile of it may be shown without the 3D renderer)? */
export const hasFace = (id: string): boolean => Object.hasOwn(PORTRAIT_SHEETS, id);
