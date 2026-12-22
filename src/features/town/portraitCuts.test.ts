import { describe, expect, it } from 'vitest';
import { PORTRAIT_CUTS } from './portraitCuts';
import { PORTRAIT_SHEETS } from './portraitFiles';
import type { SheetPicture } from './portraitSheet';

const names = (files: Record<string, unknown>): string[] => Object.keys(files).map((p) => p.split('/').pop()!.replace(/\.webp$/, ''));
/** The pictures on disk, by name (only listed, never loaded). */
const CUTS = new Set(names(import.meta.glob('../../../public/portraits/cut/*.webp')));
const SOURCES = new Set(names(import.meta.glob('../../../public/portraits/*.webp')));

/** Every sheet the app knows → how many rows of three cells it has. */
const SHEET_ROWS = new Map<string, number>();
for (const [id, s] of Object.entries(PORTRAIT_SHEETS)) {
  const add = (name: string, pic: SheetPicture | undefined): void => {
    if (pic) SHEET_ROWS.set(name, pic.rows ?? 3);
  };
  add(id, s);
  add(`${id}-front`, s.front);
  add(`${id}-hard`, s.hard);
  for (const [outfit, worn] of Object.entries(s.outfits ?? {})) {
    add(`${id}-${outfit}`, worn?.side);
    add(`${id}-${outfit}-front`, worn?.front);
  }
}

describe('portraits with a transparent background (scripts/portraits-cut.mjs)', () => {
  it('every listed sheet has its picture, and no picture is left without a line', () => {
    expect(Object.keys(PORTRAIT_CUTS).length).toBeGreaterThan(0);
    expect(Object.keys(PORTRAIT_CUTS).filter((name) => !CUTS.has(name))).toEqual([]);
    expect([...CUTS].filter((name) => !Object.hasOwn(PORTRAIT_CUTS, name))).toEqual([]);
  });

  it('every listed sheet is the cut of a sheet the app knows', () => {
    expect(Object.keys(PORTRAIT_CUTS).filter((name) => !SOURCES.has(name) || !SHEET_ROWS.has(name))).toEqual([]);
  });

  it('a version is a short hash; skipped cells are cells of the sheet, each once, never all of them', () => {
    for (const [name, { v, skip }] of Object.entries(PORTRAIT_CUTS)) {
      expect(v, name).toMatch(/^[0-9a-f]{10}$/);
      if (!skip) continue;
      const cells = (SHEET_ROWS.get(name) ?? 0) * 3;
      expect(skip.filter((c) => !Number.isInteger(c) || c < 0 || c >= cells), name).toEqual([]);
      expect(new Set(skip).size, name).toBe(skip.length);
      expect(skip.length, name).toBeLessThan(cells);
    }
  });
});
