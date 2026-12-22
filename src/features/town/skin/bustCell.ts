// Which cell of which cut-out sheet stands on the talk panel (Bust.tsx): the face Portrait would show
// (portraitSheet.ts sheetCell), from the picture without its background (public/portraits/cut, portraitCuts.ts).

import { PORTRAIT_CUTS } from '../portraitCuts';

export interface BustCell {
  readonly src: string;
  readonly col: number;
  readonly row: number;
  readonly rows: number;
}

/** The cut-out for a portrait's cell, or null when that sheet or that face has none (a card with the picture instead). */
export function bustCell(drawn: { src: string; cell: number; rows: number } | null, cuts: Readonly<Record<string, { readonly v: string; readonly skip?: readonly number[] }>> = PORTRAIT_CUTS): BustCell | null {
  const file = drawn && /^portraits\/([a-z0-9-]+)\.webp/.exec(drawn.src)?.[1];
  if (!drawn || !file || !Object.hasOwn(cuts, file)) return null;
  const cut = cuts[file];
  if (cut.skip?.includes(drawn.cell)) return null;
  return { src: `portraits/cut/${file}.webp?v=${cut.v}`, col: drawn.cell % 3, row: Math.floor(drawn.cell / 3), rows: drawn.rows };
}
