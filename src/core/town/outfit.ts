// What a resident wears in a drawn portrait (docs/portrait-prompts.md "Trang phục theo cảnh"), galgame style: one sheet
// of the nine base faces per outfit (Lily: docs/portraits/lily-work.md, lily-run.md …). 'everyday' is the picture they
// always had (with its extra face sheets); an outfit nobody drew falls back to it. The 3D people do not change clothes.

import type { RomanceKind } from './romance';

export const OUTFITS = ['everyday', 'work', 'run', 'date', 'home', 'wedding'] as const;

export type Outfit = (typeof OUTFITS)[number];

const KNOWN: ReadonlySet<string> = new Set(OUTFITS);

export function isOutfit(o: unknown): o is Outfit {
  return typeof o === 'string' && KNOWN.has(o);
}

/**
 * The outfit of a romance step when its lines name none: the wedding dress at the wedding, the date dress on a date
 * and at the proposal, home clothes for married life's everyday talk, a child's play and a new baby; everyday else.
 */
export function stepOutfit(kind: RomanceKind): Outfit {
  if (kind === 'wedding') return 'wedding';
  if (kind === 'date' || kind === 'proposal' || kind === 'anniversary') return 'date';
  if (kind === 'daily' || kind === 'kid' || kind === 'baby') return 'home';
  return 'everyday';
}

/**
 * The outfit worn at line `at` of a scene: the latest line up to it that names one (it holds for the rest of the
 * scene, until another line names another); null when none has yet (the scene's default: stepOutfit, else everyday).
 */
export function lineOutfit<L extends { outfit?: Outfit }>(lines: readonly L[], at: number): Outfit | null {
  for (let i = Math.min(at, lines.length - 1); i >= 0; i--) {
    const o = lines[i].outfit;
    if (o) return o;
  }
  return null;
}
