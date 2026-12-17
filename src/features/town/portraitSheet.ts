// A resident's drawn portraits are ONE picture (docs/portrait-prompts.md): nine faces in a 3 × 3 grid, made by
// scripts/portraits.mjs into public/portraits/<placeId>.webp and listed in portraitFiles.ts. A heroine may have more
// sheets of nine (Lily: lily-2.png, lily-3.png): the picture is then taller, sheet 2's nine under sheet 1's, sheet 3's
// under those (`rows` = 3 per sheet). This picks the cell a mood shows; Portrait (art.tsx) shows that cell of the one
// picture, so a new face never waits for a new file.

import { BASE_MOODS, FACE_MOODS, setRealFace, type FaceMood } from '../../core/town/faceMood';
import type { Outfit, Pose } from '../../core/town/outfit';
import { PORTRAIT_SHEETS } from './portraitFiles';

/**
 * A face in a portrait (core/town/faceMood.ts). Sheet 1, every resident: as it is, smiling (a right answer), sad (a
 * wrong one), 'love' = shy and blushing (more friendship, a warm answer on a date), 'surprised' (a proposal), 'moved' =
 * happy tears (a yes, the wedding), 'pout' = a little sulk (a gift they do not like, a clumsy answer), 'thinking' (a
 * witness remembering what they saw), 'worried' (a café customer whose patience runs low, a witness misheard). Sheets
 * 2 and 3 (a line's own `mood`): docs/portrait-prompts.md.
 */
export type PortraitMood = FaceMood;

/**
 * The cells, left to right, top to bottom, sheet after sheet (the same order as scripts/portraits.mjs SHEET_LAYOUT):
 * cell i is in column i % 3, row ⌊i / 3⌋ of the picture.
 */
export const SHEET_LAYOUT: readonly PortraitMood[] = FACE_MOODS;

/**
 * The hard sheet's cells (docs/portraits/VE-THEM.md, scripts/portraits.mjs HARD_LAYOUT): nine faces none of which smiles,
 * a picture of its own (<placeId>-hard.webp, 3 rows). Cell i is in column i % 3, row ⌊i / 3⌋ of THAT picture. Where a
 * person has the cell it is the face for the mood, before the older ones (it replaces the grinning 'worried', Lily's
 * 'hurt' / 'sorry', Zoe's 'nervous').
 */
export const HARD_LAYOUT = ['angry', 'cry', 'scared', 'serious', 'sorry', 'hurt', 'worried', 'nervous', 'gentle'] as const satisfies readonly PortraitMood[];

/** Which face stands in for a mood whose cell is empty, in order (each ends in a face of sheet 1). */
export const MOOD_FALLBACK: Readonly<Record<PortraitMood, readonly PortraitMood[]>> = {
  neutral: ['neutral', 'happy'],
  happy: ['happy', 'neutral'],
  sad: ['sad', 'neutral'],
  love: ['love', 'happy', 'neutral'],
  surprised: ['surprised', 'neutral'],
  moved: ['moved', 'love', 'happy', 'neutral'],
  pout: ['pout', 'sad', 'neutral'],
  thinking: ['thinking', 'neutral'],
  worried: ['worried', 'sad', 'neutral'],
  // sheet 2
  laugh: ['laugh', 'happy', 'neutral'],
  tease: ['tease', 'happy', 'neutral'],
  flustered: ['flustered', 'love', 'happy', 'neutral'],
  cry: ['cry', 'sad', 'neutral'],
  angry: ['angry', 'pout', 'sad', 'neutral'],
  // (never through 'worried': every resident's worried picture is a sheepish grin, a hand behind the head)
  scared: ['scared', 'surprised', 'sad', 'neutral'],
  excited: ['excited', 'laugh', 'happy', 'neutral'],
  determined: ['determined', 'serious', 'neutral'],
  relieved: ['relieved', 'gentle', 'happy', 'neutral'],
  // sheet 3
  gentle: ['gentle', 'neutral', 'happy'],
  wistful: ['wistful', 'sad', 'neutral'],
  sleepy: ['sleepy', 'neutral'],
  proud: ['proud', 'happy', 'neutral'],
  serious: ['serious', 'determined', 'neutral'],
  confused: ['confused', 'thinking', 'neutral'],
  sorry: ['sorry', 'sad', 'neutral'],
  nervous: ['nervous', 'thinking', 'neutral'],
  hurt: ['hurt', 'cry', 'sad', 'neutral'],
};

/** One picture of a resident: a grid of faces (3 rows a sheet of nine). */
export interface SheetPicture {
  /** A hash of the file: a new picture is fetched again. */
  readonly v: string;
  /** The moods drawn in it (an empty cell is left out). */
  readonly has: readonly string[];
  /** Each cell's background colour ('' = empty): a round frame fills round the face with it. */
  readonly bg?: readonly string[];
  /** How far a round frame moves the picture down (part of the frame) so the whole head is inside the circle. */
  readonly lift?: number;
  /** Rows of faces in the picture (3 a sheet); absent = 3, one sheet. */
  readonly rows?: number;
}

/**
 * A resident's drawn portraits: the everyday picture as three-quarter view (the entry itself, public/portraits/
 * <placeId>.webp), the same facing the viewer (`front`, <placeId>-front.webp), and other outfits (core/town/outfit.ts;
 * Lily: docs/portraits/lily-work.md …), each the nine base faces, three-quarter (<placeId>-<outfit>.webp) or front
 * (<placeId>-<outfit>-front.webp).
 */
export interface SheetEntry extends SheetPicture {
  readonly front?: SheetPicture;
  /** The hard sheet (<placeId>-hard.webp): `has` are HARD_LAYOUT's moods. Three-quarter view, everyday clothes. */
  readonly hard?: SheetPicture;
  readonly outfits?: Readonly<Partial<Record<Outfit, { readonly side?: SheetPicture; readonly front?: SheetPicture }>>>;
}

const BASE: ReadonlySet<string> = new Set(BASE_MOODS);

const PORTRAIT_DIR = 'portraits/';

/**
 * The drawn picture of a resident and the cell this mood shows (0–26, left to right, top to bottom, sheet after sheet),
 * or null when they have no picture or none of the mood's fallbacks is drawn. The URL is next to the page
 * (public/portraits, the portable build's portraits/ folder); `bg` is the cell's background colour ('' when not
 * measured), `lift` the round frame's move, `rows` the picture's rows of faces (3 per sheet).
 *
 * The picture: the `outfit` in the `pose` asked, else that outfit in the other pose, else the everyday clothes in the
 * pose, else in the other pose. Inside a picture the mood's own face or its nearest one drawn there (an outfit has only
 * the nine base faces): the clothes and the pose hold, the face gives way first.
 */
export function sheetCell(placeId: string, mood: PortraitMood, sheets: Readonly<Record<string, SheetEntry>> = PORTRAIT_SHEETS, outfit: Outfit = 'everyday', pose: Pose = 'side'): { src: string; cell: number; bg: string; lift: number; rows: number } | null {
  const s = Object.hasOwn(sheets, placeId) ? sheets[placeId] : undefined;
  if (!s) return null;
  const chain = Object.hasOwn(MOOD_FALLBACK, mood) ? MOOD_FALLBACK[mood] : MOOD_FALLBACK.neutral;
  const worn = outfit !== 'everyday' && s.outfits && Object.hasOwn(s.outfits, outfit) ? s.outfits[outfit] : undefined;
  const other: Pose = pose === 'front' ? 'side' : 'front';
  const everyday = (p: Pose): SheetPicture | undefined => (p === 'front' ? s.front : s);
  const tries: { pic: SheetPicture | undefined; file: string; base: boolean }[] = [
    { pic: worn?.[pose], file: `${placeId}-${outfit}${pose === 'front' ? '-front' : ''}`, base: true },
    { pic: worn?.[other], file: `${placeId}-${outfit}${other === 'front' ? '-front' : ''}`, base: true },
    { pic: everyday(pose), file: `${placeId}${pose === 'front' ? '-front' : ''}`, base: false },
    { pic: everyday(other), file: `${placeId}${other === 'front' ? '-front' : ''}`, base: false },
  ];
  // the outfit's own pictures keep their rule (their base faces); the hard sheet comes before the everyday ones...
  for (const t of tries.slice(0, 2)) {
    const r = pick(t, chain);
    if (r) return r.cell;
  }
  // ...and wins a tie with the older picture's own face of the same mood; an older picture's nearer face still beats a
  // farther one of the hard sheet (Lily's own 'determined' over the hard sheet's 'serious')
  const hard = hardCell(placeId, chain, s);
  const old = tries.slice(2).map((t) => pick(t, chain)).find(Boolean);
  if (hard && (!old || hard.at <= old.at)) return hard.cell;
  return old?.cell ?? null;
}

/** The first mood of `chain` this person's hard sheet has drawn, with its place in the chain. */
function hardCell(placeId: string, chain: readonly PortraitMood[], s: SheetEntry): { at: number; cell: Found } | null {
  const pic = s.hard;
  if (!pic) return null;
  for (let at = 0; at < chain.length; at++) {
    const i = HARD_LAYOUT.indexOf(chain[at] as (typeof HARD_LAYOUT)[number]);
    if (i < 0 || !pic.has.includes(chain[at])) continue;
    return { at, cell: { src: `${PORTRAIT_DIR}${placeId}-hard.webp?v=${pic.v}`, cell: i, bg: pic.bg?.[i] ?? '', lift: pic.lift ?? 0, rows: 3 } };
  }
  return null;
}

type Found = { src: string; cell: number; bg: string; lift: number; rows: number };

/** The first mood of `chain` drawn in one of the older pictures (the sheets of 27 cells), with its place in the chain. */
function pick(t: { pic: SheetPicture | undefined; file: string; base: boolean }, chain: readonly PortraitMood[]): { at: number; cell: Found } | null {
  const { pic, file, base } = t;
  if (!pic) return null;
  const rows = base ? 3 : Math.max(3, pic.rows ?? 3);
  for (let at = 0; at < chain.length; at++) {
    const m = chain[at];
    if ((base && !BASE.has(m)) || !pic.has.includes(m)) continue;
    const cell = SHEET_LAYOUT.indexOf(m);
    // (a cell beyond the picture's rows is not in it)
    if (Math.floor(cell / 3) >= rows) continue;
    return { at, cell: { src: `${PORTRAIT_DIR}${file}.webp?v=${pic.v}`, cell, bg: pic.bg?.[cell] ?? '', lift: pic.lift ?? 0, rows } };
  }
  return null;
}

/** Has this person the real (drawn, not smiling) face for a mood: a cell of the hard sheet. */
export function hasHardFace(placeId: string, mood: PortraitMood, sheets: Readonly<Record<string, SheetEntry>> = PORTRAIT_SHEETS): boolean {
  const pic = Object.hasOwn(sheets, placeId) ? sheets[placeId].hard : undefined;
  return !!pic && pic.has.includes(mood);
}
setRealFace((who, mood) => hasHardFace(who, mood));
