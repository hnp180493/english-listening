import { describe, expect, it } from 'vitest';
import { alignCells, canvasPlan, CITY_PEOPLE, HARD_LAYOUT as SCRIPT_HARD, matchScale, measureFace, panelSpans, parseName, shiftBackground, SHEET_LAYOUT as SCRIPT_LAYOUT } from '../../../scripts/portraits.mjs';
import { CITY_PLACE_IDS } from '../../data/cityWorld';
import { BASE_MOODS, FACE_MOODS, plainFace, setRealFace } from '../../core/town/faceMood';
import { PORTRAIT_SHEETS } from './portraitFiles';
import { HARD_LAYOUT, MOOD_FALLBACK, SHEET_LAYOUT, hasHardFace, sheetCell, type PortraitMood, type SheetEntry } from './portraitSheet';

/** The pictures in public/portraits, by file name (only listed, never loaded). */
const PICTURES = new Set(Object.keys(import.meta.glob('../../../public/portraits/*.webp')).map((p) => p.split('/').pop()));

describe('drawn portraits: one 3 × 3 grid per resident', () => {
  it('the app reads the cells in the order the script writes them', () => {
    expect(SHEET_LAYOUT).toEqual(SCRIPT_LAYOUT);
    expect(new Set(SHEET_LAYOUT).size).toBe(27);
    // sheet 1 is every resident's nine, as it always was
    expect(SHEET_LAYOUT.slice(0, 9)).toEqual(['neutral', 'happy', 'sad', 'love', 'surprised', 'moved', 'pout', 'thinking', 'worried']);
    expect(SHEET_LAYOUT).toEqual(FACE_MOODS);
  });

  it('every mood tries itself first, has a cell and ends in a face of the first sheet', () => {
    expect(Object.keys(MOOD_FALLBACK).sort()).toEqual([...FACE_MOODS].sort());
    for (const [mood, chain] of Object.entries(MOOD_FALLBACK)) {
      expect(chain[0]).toBe(mood);
      for (const m of chain) expect(SHEET_LAYOUT).toContain(m);
      expect(BASE_MOODS as readonly string[]).toContain(chain[chain.length - 1]);
    }
  });

  it('a resident with only the first sheet shows a new mood as its nearest old one', () => {
    const one = { cafe: { v: 'v', has: [...BASE_MOODS] } };
    for (const m of FACE_MOODS) {
      const c = sheetCell('cafe', m, one);
      expect(c?.cell).toBeLessThan(9);
      expect(c?.rows).toBe(3);
    }
    expect(sheetCell('cafe', 'cry', one)?.cell).toBe(2); // cry → sad
    expect(sheetCell('cafe', 'flustered', one)?.cell).toBe(3); // flustered → love
    expect(sheetCell('cafe', 'angry', one)?.cell).toBe(6); // angry → pout
    expect(sheetCell('cafe', 'gentle', one)?.cell).toBe(0); // gentle → neutral
  });

  it('three sheets: the cell of a new mood is in the taller picture; a list that says it is shorter is believed', () => {
    const three = { park: { v: 'v', has: [...FACE_MOODS], rows: 9 } };
    expect(sheetCell('park', 'laugh', three)).toMatchObject({ cell: 9, rows: 9 });
    expect(sheetCell('park', 'hurt', three)).toMatchObject({ cell: 26, rows: 9 });
    // the second sheet only: sheet 3's moods fall back to what is drawn
    const two = { park: { v: 'v', has: FACE_MOODS.slice(0, 18), rows: 6 } };
    expect(sheetCell('park', 'hurt', two)?.cell).toBe(SHEET_LAYOUT.indexOf('cry'));
    expect(sheetCell('park', 'relieved', two)?.cell).toBe(SHEET_LAYOUT.indexOf('relieved'));
    expect(sheetCell('park', 'gentle', two)?.cell).toBe(0);
    // a mood listed beyond the picture's rows is not shown from outside it
    expect(sheetCell('park', 'laugh', { park: { v: 'v', has: [...FACE_MOODS] } })?.cell).toBe(1);
  });

  it('picks the cell of the mood, or of the nearest one drawn', () => {
    const sheets = { cafe: { v: 'abc', has: ['neutral', 'happy', 'sad', 'love'], bg: ['#111111', '#222222', '', '', '', '', '', '', ''] } };
    expect(sheetCell('cafe', 'happy', sheets)).toEqual({ src: 'portraits/cafe.webp?v=abc', cell: 1, bg: '#222222', lift: 0, rows: 3 });
    expect(sheetCell('cafe', 'happy', { cafe: { ...sheets.cafe, lift: 0.05 } })?.lift).toBe(0.05);
    expect(sheetCell('cafe', 'sad', sheets)?.bg).toBe('');
    expect(sheetCell('cafe', 'sad', { cafe: { v: 'x', has: ['sad'] } })?.bg).toBe('');
    expect(sheetCell('cafe', 'moved', sheets)?.cell).toBe(3); // moved → love
    expect(sheetCell('cafe', 'worried', sheets)?.cell).toBe(2); // worried → sad
    expect(sheetCell('cafe', 'thinking', sheets)?.cell).toBe(0); // thinking → neutral
    expect(sheetCell('park', 'happy', sheets)).toBeNull();
    expect(sheetCell('toString', 'happy', sheets)).toBeNull();
    expect(sheetCell('cafe', 'surprised', { cafe: { v: 'x', has: ['happy'] } })).toBeNull();
  });

  it('the list names only pictures that are there, with known moods', () => {
    for (const [id, s] of Object.entries(PORTRAIT_SHEETS)) {
      expect(PICTURES.has(`${id}.webp`)).toBe(true);
      expect(s.has.length).toBeGreaterThan(0);
      for (const m of s.has) expect(SHEET_LAYOUT).toContain(m as PortraitMood);
      // every mood drawn is inside the picture's rows (one sheet: 3, then 6, 9)
      const rows = s.rows ?? 3;
      expect([3, 6, 9]).toContain(rows);
      for (const m of s.has) expect(SHEET_LAYOUT.indexOf(m as PortraitMood)).toBeLessThan(rows * 3);
      // every drawn face has its background colour, for the round frame
      for (const m of s.has) expect(s.bg?.[SHEET_LAYOUT.indexOf(m as PortraitMood)]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("knows every one of Westbay's people, and none of them is a town resident's name or place", () => {
    expect([...CITY_PEOPLE].sort()).toEqual([...CITY_PLACE_IDS].sort());
    for (const id of CITY_PEOPLE) expect(parseName(`${id}.png`)?.id).toBe(id);
  });

  it('reads the owner’s file names', () => {
    expect(parseName('Zoe.PNG')).toEqual({ id: 'cinema', kind: 'auto' });
    expect(parseName('zoe-luoi.png')).toEqual({ id: 'cinema', kind: 'grid' });
    expect(parseName('Emma-Cười.jpg')).toEqual({ id: 'cafe', kind: 'cell', mood: 'happy' });
    expect(parseName('tom-suynghi.webp')).toEqual({ id: 'board', kind: 'cell', mood: 'thinking' });
    expect(parseName('kim_lolang.png')).toEqual({ id: 'clinic', kind: 'cell', mood: 'worried' });
    expect(parseName('cafe-pout.webp')).toEqual({ id: 'cafe', kind: 'cell', mood: 'pout' });
    expect(parseName('bob.png')).toBeNull();
    // Westbay's people by their id, a title before it allowed
    expect(parseName('rico.png')).toEqual({ id: 'rico', kind: 'auto' });
    expect(parseName('Mrs-Okafor.PNG')).toEqual({ id: 'okafor', kind: 'auto' });
    expect(parseName('dr osei-cuoi.webp')).toEqual({ id: 'osei', kind: 'cell', mood: 'happy' });
    expect(parseName('mrs-nobody.png')).toBeNull();
    expect(parseName('constructor.png')).toBeNull();
    expect(parseName('emma.txt')).toBeNull();
    // more sheets: a number after the name (1 is the first, as without one); a mood's own name is one face
    expect(parseName('lily-1.png')).toEqual({ id: 'park', kind: 'auto' });
    expect(parseName('Lily-2.PNG')).toEqual({ id: 'park', kind: 'auto', sheet: 2 });
    expect(parseName('lily 3.jpg')).toEqual({ id: 'park', kind: 'auto', sheet: 3 });
    expect(parseName('lily-3-luoi.png')).toEqual({ id: 'park', kind: 'grid', sheet: 3 });
    expect(parseName('lily-4.png')).toBeNull();
    expect(parseName('lily-khoc.png')).toEqual({ id: 'park', kind: 'cell', mood: 'cry' });
    expect(parseName('lily-Tổn-thương.png')).toEqual({ id: 'park', kind: 'cell', mood: 'hurt' });
    expect(parseName('lily-cuoi-to.png')).toEqual({ id: 'park', kind: 'cell', mood: 'laugh' });
    expect(parseName('lily-tonthuong.png')).toEqual({ id: 'park', kind: 'cell', mood: 'hurt' });
    expect(parseName('lily-wistful.webp')).toEqual({ id: 'park', kind: 'cell', mood: 'wistful' });
  });

  it('finds three panels between the gutters, else nothing', () => {
    const line = (pattern: string) => [...pattern].map((c) => c === '.');
    // margin, panel, gutter, panel, gutter, panel, margin
    expect(panelSpans(line('..xxxxxxxx..xxxxxxxx..xxxxxxxx..'))).toEqual([
      [2, 10],
      [12, 20],
      [22, 30],
    ]);
    // no outer margin: the panels run to the edges
    expect(panelSpans(line('xxxxxxxxxx.xxxxxxxxxx.xxxxxxxxxx'))).toEqual([
      [0, 10],
      [11, 21],
      [22, 32],
    ]);
    // a plain picture: background above the head, then one panel
    expect(panelSpans(line('....xxxxxxxxxxxxxxxxxxxxxxxxxxxx'))).toBeNull();
    // a speck in a gutter is not a panel
    expect(panelSpans(line('..xxxxxxxxxx..x..xxxxxxxxxx..xxxxxxxxxx.'))).toHaveLength(3);
    // three people in a wide background (no gutters found) are not three panels
    expect(panelSpans(line('...xxxxxx.....xxxxxx.....xxxxxx..'))).toBeNull();
  });
});

describe('more sheets: every face brought to where the first sheet has it', () => {
  const SIZE = 100;
  const SKY = [184, 216, 240];
  /** A picture three cells wide, `rows` rows, of background `bg[i]` per cell, a round "head" of radius r at (cx, cy). */
  const picture = (rows: number, heads: ({ cx: number; cy: number; r: number; arm?: boolean } | null)[], bg: (i: number) => number[] = () => SKY) => {
    const stride = SIZE * 3;
    const px = new Uint8ClampedArray(stride * SIZE * rows * 4);
    for (let i = 0; i < rows * 3; i++) {
      const x0 = (i % 3) * SIZE;
      const y0 = Math.floor(i / 3) * SIZE;
      const h = heads[i];
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const k = ((y0 + y) * stride + x0 + x) * 4;
          // a head (and with `arm` a hand raised above it, at the side)
          const inHead = h && (x - h.cx) ** 2 + (y - h.cy) ** 2 <= h.r * h.r;
          const inArm = h?.arm && x >= h.cx + h.r - 10 && x < h.cx + h.r + 6 && y >= h.cy - h.r - 14 && y < h.cy;
          const c = inHead || inArm ? [200, 140, 90] : bg(i);
          px[k] = c[0];
          px[k + 1] = c[1];
          px[k + 2] = c[2];
          px[k + 3] = 255;
        }
    }
    return { px, stride };
  };
  const measured = (rows: number, heads: Parameters<typeof picture>[1]) => {
    const { px, stride } = picture(rows, heads);
    return Array.from({ length: rows * 3 }, (_, i) => (heads[i] ? measureFace(px, stride, (i % 3) * SIZE, Math.floor(i / 3) * SIZE, SIZE, SKY) : null));
  };
  /** Where a point of cell i lands once its plan is applied. */
  const moved = (p: { k: number; dx: number; dy: number }, x: number, y: number) => [x * p.k + p.dx, y * p.k + p.dy];

  it('finds the top of the head, its middle and its width; nothing in an empty cell', () => {
    const m = measured(3, [{ cx: 50, cy: 40, r: 20 }, null, { cx: 30, cy: 60, r: 15 }]);
    // (the first row with a few pixels drawn: the very top of a circle is one)
    expect(m[0]!.top).toBeGreaterThanOrEqual(20);
    expect(m[0]!.top).toBeLessThanOrEqual(22);
    expect(m[0]?.cx).toBeCloseTo(50, 0);
    expect(m[0]!.w).toBeGreaterThan(25);
    expect(m[0]!.w).toBeLessThan(40);
    expect(m[1]).toBeNull();
    expect(Math.abs(m[2]!.top - 46)).toBeLessThanOrEqual(1);
    expect(m[2]?.cx).toBeCloseTo(30, 0);
  });

  it('one sheet whose faces are alike is left as it is', () => {
    const heads = Array.from({ length: 9 }, (_, i) => ({ cx: 50 + (i % 2), cy: 40, r: 20 }));
    expect(alignCells(measured(3, heads), SIZE)).toEqual(Array(9).fill({ k: 1, dx: 0, dy: 0 }));
  });

  it('a smaller head drawn lower and to the right on sheet 2 is scaled and moved onto sheet 1’s', () => {
    const one = Array.from({ length: 9 }, () => ({ cx: 50, cy: 40, r: 20 }));
    const two = Array.from({ length: 9 }, () => ({ cx: 60, cy: 50, r: 17 }));
    const m = measured(6, [...one, ...two]);
    const plan = alignCells(m, SIZE);
    for (let i = 0; i < 9; i++) expect(plan[i]).toEqual({ k: 1, dx: 0, dy: 0 });
    for (let i = 9; i < 18; i++) {
      const p = plan[i];
      expect(p.k).toBeGreaterThan(1.1);
      expect(p.k).toBeLessThan(1.25);
      // its head's top and middle land where sheet 1 has them
      const [x, y] = moved(p, m[i]!.cx, m[i]!.top);
      expect(x).toBeCloseTo(m[0]!.cx, 0);
      expect(y).toBeCloseTo(m[0]!.top, 0);
    }
  });

  it('a face whose measure is far off its sheet (a hand over the head) moves with the sheet, not by itself', () => {
    const one = Array.from({ length: 9 }, () => ({ cx: 50, cy: 40, r: 20 }));
    const two: { cx: number; cy: number; r: number; arm?: boolean }[] = Array.from({ length: 9 }, () => ({ cx: 44, cy: 46, r: 20 }));
    two[8] = { ...two[8], arm: true };
    const m = measured(6, [...one, ...two]);
    // the raised hand is taken for the top of the head
    expect(m[17]!.top).toBeLessThan(m[9]!.top - 10);
    const plan = alignCells(m, SIZE);
    expect(plan[17]).toEqual(plan[9]);
    expect(plan[9].k).toBe(1);
    expect(plan[9].dx).toBeCloseTo(6, 0);
    expect(plan[9].dy).toBeCloseTo(-6, 0);
  });

  it('a face a little off the others of its sheet is moved by its own measure', () => {
    const one: { cx: number; cy: number; r: number }[] = Array.from({ length: 9 }, () => ({ cx: 50, cy: 40, r: 20 }));
    one[4] = { cx: 56, cy: 40, r: 20 };
    const m = measured(6, [...one, ...one]);
    const plan = alignCells(m, SIZE);
    expect(plan[0]).toEqual({ k: 1, dx: 0, dy: 0 });
    expect(plan[4].dx).toBeCloseTo(-6, 0);
    expect(plan[13].dx).toBeCloseTo(-6, 0);
  });

  it('a sheet with nothing measured, or a measure past 0.8–1.25×, is not wrecked', () => {
    const one = Array.from({ length: 9 }, () => ({ cx: 50, cy: 40, r: 20 }));
    const m = measured(6, [...one, ...Array(9).fill(null)]);
    expect(alignCells(m, SIZE).slice(9)).toEqual(Array(9).fill({ k: 1, dx: 0, dy: 0 }));
    const huge = measured(6, [...one, ...Array.from({ length: 9 }, () => ({ cx: 50, cy: 49, r: 8 }))]);
    expect(alignCells(huge, SIZE)[9].k).toBe(1.25);
    expect(alignCells([], SIZE)).toEqual([]);
  });

  it('brings a background to the first sheet’s colour and leaves the face alone', () => {
    const other = [150, 200, 236];
    const { px, stride } = picture(3, [{ cx: 50, cy: 40, r: 20 }], () => other);
    shiftBackground(px, stride, 0, 0, SIZE, other, SKY);
    const at = (x: number, y: number) => Array.from(px.slice((y * stride + x) * 4, (y * stride + x) * 4 + 3));
    expect(at(5, 5)).toEqual(SKY);
    expect(at(50, 40)).toEqual([200, 140, 90]);
    // only its own cell
    expect(at(150, 5)).toEqual(other);
    // a colour within 3 of it: nothing done
    const { px: same } = picture(3, [null], () => [184, 216, 238]);
    const before = same.slice();
    shiftBackground(same, stride, 0, 0, SIZE, [184, 216, 238], SKY);
    expect(same).toEqual(before);
  });
});

describe('the last few per cent of a sheet’s size, picture against picture', () => {
  it('finds how much smaller a drawing of the same head is', () => {
    const SIZE = 120;
    const stride = SIZE * 2;
    const px = new Uint8ClampedArray(stride * SIZE * 4);
    // a head of rings (something to match), its top at (60, 20) in both cells: radius 30 in a, 30 × 0.95 in b
    const draw = (x0: number, k: number) => {
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const d = Math.hypot(x - 60, y - (20 + 30 * k)) / k;
          const v = d > 30 ? 230 : 120 + 80 * Math.sin(d / 2.2);
          const i = (y * stride + x0 + x) * 4;
          px[i] = px[i + 1] = px[i + 2] = v;
          px[i + 3] = 255;
        }
    };
    draw(0, 1);
    draw(SIZE, 0.95);
    // the anchor: the top of the head and its middle
    expect(matchScale(px, stride, [0, 0], [SIZE, 0], SIZE, { cx: 60, top: 20 })).toBeCloseTo(0.95, 2);
    expect(matchScale(px, stride, [0, 0], [0, 0], SIZE, { cx: 60, top: 20 })).toBe(1);
  });
});

describe('outfits and poses: one sheet of the base nine each, besides the everyday picture', () => {
  const dress = { v: 'w', has: ['neutral', 'happy', 'sad', 'love', 'moved'], bg: ['#111111', '#222222', '', '', '', '#666666', '', '', ''] };
  const park = { v: 'e', has: [...FACE_MOODS], rows: 9, front: { v: 'f', has: FACE_MOODS.slice(0, 18), rows: 6 }, outfits: { wedding: { side: dress }, work: { front: { v: 'k', has: [...BASE_MOODS] } } } };
  it('shows the outfit’s own face, its nearest base face for a mood it lacks, the everyday picture for an outfit not drawn', () => {
    expect(sheetCell('park', 'happy', { park }, 'wedding')).toEqual({ src: 'portraits/park-wedding.webp?v=w', cell: 1, bg: '#222222', lift: 0, rows: 3 });
    // moved: drawn in the dress
    expect(sheetCell('park', 'moved', { park }, 'wedding')?.cell).toBe(5);
    // a face of sheet 2 or 3: its nearest base face, in the dress
    expect(sheetCell('park', 'cry', { park }, 'wedding')).toMatchObject({ cell: 2, src: 'portraits/park-wedding.webp?v=w' });
    expect(sheetCell('park', 'flustered', { park }, 'wedding')?.cell).toBe(3);
    // surprised is not drawn in the dress: its fallback, neutral
    expect(sheetCell('park', 'surprised', { park }, 'wedding')?.cell).toBe(0);
    // an outfit without a picture: the everyday one, all its faces
    expect(sheetCell('park', 'cry', { park }, 'run')).toMatchObject({ src: 'portraits/park.webp?v=e', cell: 12, rows: 9 });
    expect(sheetCell('park', 'cry', { park })).toMatchObject({ src: 'portraits/park.webp?v=e', cell: 12 });
  });

  it('faces the viewer where that pose is drawn; the outfit and the pose hold before the face does', () => {
    expect(sheetCell('park', 'cry', { park }, 'everyday', 'front')).toMatchObject({ src: 'portraits/park-front.webp?v=f', cell: 12, rows: 6 });
    // sheet 3 is not drawn facing the viewer: its nearest face that is (hurt → cry), still facing the viewer
    expect(sheetCell('park', 'hurt', { park }, 'everyday', 'front')).toMatchObject({ src: 'portraits/park-front.webp?v=f', cell: 12 });
    // the dress has no front sheet: the dress in three-quarter view
    expect(sheetCell('park', 'happy', { park }, 'wedding', 'front')).toMatchObject({ src: 'portraits/park-wedding.webp?v=w' });
    // work is drawn only facing the viewer: asked in three-quarter view, it faces the viewer
    expect(sheetCell('park', 'happy', { park }, 'work', 'side')).toMatchObject({ src: 'portraits/park-work-front.webp?v=k', cell: 1 });
    // nobody else has a front picture: the three-quarter one
    const one = { cafe: { v: 'c', has: [...BASE_MOODS] } };
    expect(sheetCell('cafe', 'happy', one, 'everyday', 'front')).toMatchObject({ src: 'portraits/cafe.webp?v=c', cell: 1 });
  });

  it('the list names only pictures that are there, an outfit with base moods only', () => {
    for (const [id, s] of Object.entries(PORTRAIT_SHEETS)) {
      if (s.front) {
        expect(PICTURES.has(`${id}-front.webp`)).toBe(true);
        for (const m of s.front.has) expect(SHEET_LAYOUT.indexOf(m as PortraitMood)).toBeLessThan((s.front.rows ?? 3) * 3);
      }
      for (const [o, e] of Object.entries(s.outfits ?? {})) {
        for (const [pose, pic] of Object.entries(e ?? {})) {
          expect(PICTURES.has(`${id}-${o}${pose === 'front' ? '-front' : ''}.webp`)).toBe(true);
          for (const m of pic!.has) expect(BASE_MOODS as readonly string[]).toContain(m);
        }
      }
    }
  });

  it('reads outfit file names and lays each outfit under the everyday picture', () => {
    expect(parseName('lily-work.png')).toEqual({ id: 'park', kind: 'auto', outfit: 'work' });
    expect(parseName('Lily-Áo-Cưới.png')).toEqual({ id: 'park', kind: 'auto', outfit: 'wedding' });
    expect(parseName('lily-wedding-luoi.png')).toEqual({ id: 'park', kind: 'grid', outfit: 'wedding' });
    expect(parseName('lily-date-cuoi.png')).toEqual({ id: 'park', kind: 'cell', mood: 'happy', outfit: 'date' });
    expect(parseName('lily-chay-bo.png')).toEqual({ id: 'park', kind: 'auto', outfit: 'run' });
    expect(parseName('Lily-Hẹn-hò.png')).toEqual({ id: 'park', kind: 'auto', outfit: 'date' });
    // an outfit has the base nine only, one sheet
    expect(parseName('lily-run-khoc.png')).toBeNull();
    expect(parseName('lily-home-2.png')).toBeNull();
    // "cười" (smile) is not "cưới" (wedding) once the marks are gone: the wedding is "áo cưới" or "wedding"
    expect(parseName('lily-cuoi.png')).toEqual({ id: 'park', kind: 'cell', mood: 'happy' });
    // facing the viewer: the sheet's number then ".1" (the owner's names), or "thang"
    expect(parseName('lily-1.1.png')).toEqual({ id: 'park', kind: 'auto', front: true });
    expect(parseName('lily-2.1.png')).toEqual({ id: 'park', kind: 'auto', sheet: 2, front: true });
    expect(parseName('lily-date-1.1.png')).toEqual({ id: 'park', kind: 'auto', outfit: 'date', front: true });
    expect(parseName('lily-nhin-thang-khoc.png')).toEqual({ id: 'park', kind: 'cell', mood: 'cry', front: true });
    expect(canvasPlan({ side: 9, front: 6 }, { wedding: { side: true, front: true }, work: { front: true } })).toEqual({
      rows: 24,
      files: [
        { outfit: null, front: false, row0: 0, rows: 9 },
        { outfit: null, front: true, row0: 9, rows: 6 },
        { outfit: 'work', front: true, row0: 15, rows: 3 },
        { outfit: 'wedding', front: false, row0: 18, rows: 3 },
        { outfit: 'wedding', front: true, row0: 21, rows: 3 },
      ],
    });
    expect(canvasPlan({ side: 3, front: 0 })).toEqual({ rows: 3, files: [{ outfit: null, front: false, row0: 0, rows: 3 }] });
  });
});

describe('the hard sheet: nine faces that do not smile, its own picture', () => {
  const ALL = [...HARD_LAYOUT];
  const emma: Record<string, SheetEntry> = { cafe: { v: 'e', has: [...BASE_MOODS], hard: { v: 'h', has: ALL, bg: ALL.map((_, i) => `#00000${i}`), lift: 0.04 } } };
  // Lily: every older cell, her 'worried' / 'hurt' / 'sorry' grin among them
  const lily: Record<string, SheetEntry> = { park: { v: 'p', has: [...FACE_MOODS], rows: 9, hard: { v: 'h', has: ALL } } };

  it('the app and the script read the same nine cells, none of them twice', () => {
    expect(HARD_LAYOUT).toEqual(SCRIPT_HARD);
    expect(new Set(HARD_LAYOUT).size).toBe(9);
    expect(HARD_LAYOUT).toEqual(['angry', 'cry', 'scared', 'serious', 'sorry', 'hurt', 'worried', 'nervous', 'gentle']);
    for (const m of HARD_LAYOUT) expect(SHEET_LAYOUT).toContain(m);
  });

  it('its cells come before the older ones for those moods, in the hard picture', () => {
    expect(sheetCell('cafe', 'angry', emma)).toEqual({ src: 'portraits/cafe-hard.webp?v=h', cell: 0, bg: '#000000', lift: 0.04, rows: 3 });
    // worried was the sheepish grin of sheet 1: now the hard one
    expect(sheetCell('cafe', 'worried', emma)).toMatchObject({ src: 'portraits/cafe-hard.webp?v=h', cell: 6 });
    expect(sheetCell('cafe', 'gentle', emma)).toMatchObject({ cell: 8 });
    // Lily's own 'hurt' / 'sorry' (grins) and a mood both sheets have
    expect(sheetCell('park', 'hurt', lily)).toMatchObject({ src: 'portraits/park-hard.webp?v=h', cell: 5 });
    expect(sheetCell('park', 'sorry', lily)).toMatchObject({ src: 'portraits/park-hard.webp?v=h', cell: 4 });
    expect(sheetCell('park', 'cry', lily)).toMatchObject({ src: 'portraits/park-hard.webp?v=h', cell: 1 });
  });

  it('a mood it does not draw keeps the older cell: no change for what it has nothing for', () => {
    expect(sheetCell('cafe', 'happy', emma)).toMatchObject({ src: 'portraits/cafe.webp?v=e', cell: 1 });
    expect(sheetCell('park', 'laugh', lily)).toMatchObject({ src: 'portraits/park.webp?v=p', cell: 9, rows: 9 });
    // an older picture's nearer face wins over a farther one of the hard sheet (determined → serious is one step further)
    expect(sheetCell('park', 'determined', lily)).toMatchObject({ src: 'portraits/park.webp?v=p', cell: SHEET_LAYOUT.indexOf('determined') });
    // ...but for somebody with only sheet 1, determined → serious is the nearest drawn face
    expect(sheetCell('cafe', 'determined', emma)).toMatchObject({ src: 'portraits/cafe-hard.webp?v=h', cell: 3 });
    // wistful → sad: nothing hard about it
    expect(sheetCell('cafe', 'wistful', emma)).toMatchObject({ src: 'portraits/cafe.webp?v=e', cell: 2 });
  });

  it('a partial sheet (an empty cell) falls back as before; nobody without the sheet changes', () => {
    const partial: Record<string, SheetEntry> = { cafe: { ...emma.cafe, hard: { v: 'h', has: ['angry', 'cry'] } } };
    expect(sheetCell('cafe', 'angry', partial)?.cell).toBe(0);
    // hurt → cry (the hard cry), not the pout of the older sheet
    expect(sheetCell('cafe', 'hurt', partial)).toMatchObject({ src: 'portraits/cafe-hard.webp?v=h', cell: 1 });
    // serious: not drawn, not in the chain before neutral → the sheet-1 face as it was
    expect(sheetCell('cafe', 'serious', partial)).toMatchObject({ src: 'portraits/cafe.webp?v=e', cell: 0 });
    // worried with no hard cell: the old rule (sheet 1's own, the grin; plainFace hides it where it is meant)
    expect(sheetCell('cafe', 'worried', partial)).toMatchObject({ src: 'portraits/cafe.webp?v=e', cell: 8 });
    const none = { cafe: { v: 'e', has: [...BASE_MOODS] } };
    for (const m of FACE_MOODS) expect(sheetCell('cafe', m, none), m).toEqual(sheetCell('cafe', m, { cafe: { ...none.cafe, hard: undefined } }));
    expect(sheetCell('cafe', 'cry', none)?.cell).toBe(2);
  });

  it('an outfit keeps its own rule: its base faces first, the hard sheet only where the outfit is not drawn', () => {
    const wed: Record<string, SheetEntry> = { cafe: { ...emma.cafe, outfits: { wedding: { side: { v: 'w', has: [...BASE_MOODS] } } } } };
    expect(sheetCell('cafe', 'cry', wed, 'wedding')).toMatchObject({ src: 'portraits/cafe-wedding.webp?v=w', cell: 2 });
    expect(sheetCell('cafe', 'cry', wed, 'run')).toMatchObject({ src: 'portraits/cafe-hard.webp?v=h', cell: 1 });
    expect(sheetCell('cafe', 'cry', wed)).toMatchObject({ src: 'portraits/cafe-hard.webp?v=h', cell: 1 });
  });

  it('plainFace stops turning a serious mood into sad for a person who has the real face', () => {
    expect(hasHardFace('cafe', 'hurt', emma)).toBe(true);
    expect(hasHardFace('cafe', 'happy', emma)).toBe(false);
    expect(hasHardFace('nobody', 'hurt', emma)).toBe(false);
    // (the app's own list has no hard sheet yet: nobody is real, everybody is as before)
    for (const m of ['worried', 'nervous', 'sorry', 'scared', 'hurt'] as const) {
      expect(plainFace(m)).toBe('sad');
      expect(plainFace(m, 'nobody')).toBe('sad'); // (Emma, 'cafe', has her real sheet since 2026-12-18)
    }
    // somebody who has the sheet keeps the mood (the registry portraitSheet.ts fills; here for a list of this test's own)
    setRealFace((who, m) => hasHardFace(who, m, emma));
    try {
      for (const m of ['worried', 'nervous', 'sorry', 'scared', 'hurt'] as const) expect(plainFace(m, 'cafe')).toBe(m);
      expect(plainFace('hurt', 'park')).toBe('sad'); // another person, no sheet
      expect(plainFace('hurt')).toBe('sad');
    } finally {
      setRealFace((who, m) => hasHardFace(who, m));
    }
    expect(plainFace('angry', 'cafe')).toBe('angry');
    expect(plainFace(undefined, 'cafe')).toBeUndefined();
  });

  it('reads the file names: -nang is the whole sheet, -nang-<mood> one face of it; nothing else is mixed in', () => {
    expect(parseName('emma-nang.png')).toEqual({ id: 'cafe', kind: 'auto', hard: true });
    expect(parseName('Emma-Nặng.PNG')).toEqual({ id: 'cafe', kind: 'auto', hard: true });
    expect(parseName('emma-hard.webp')).toEqual({ id: 'cafe', kind: 'auto', hard: true });
    expect(parseName('emma-nang-luoi.png')).toEqual({ id: 'cafe', kind: 'grid', hard: true });
    expect(parseName('emma-nang-khoc.png')).toEqual({ id: 'cafe', kind: 'cell', mood: 'cry', hard: true });
    expect(parseName('emma-nang-gian.png')).toEqual({ id: 'cafe', kind: 'cell', mood: 'angry', hard: true });
    expect(parseName('mrs-okafor-nang.png')).toEqual({ id: 'okafor', kind: 'auto', hard: true });
    expect(parseName('rico-nang.png')).toEqual({ id: 'rico', kind: 'auto', hard: true });
    // not a face of the sheet, an outfit, a pose, a sheet number
    expect(parseName('emma-nang-cuoi.png')).toBeNull();
    expect(parseName('lily-wedding-nang.png')).toBeNull();
    expect(parseName('lily-nang-1.1.png')).toBeNull();
    expect(parseName('lily-nang-2.png')).toBeNull();
    // and the plain names are as they were
    expect(parseName('emma.png')).toEqual({ id: 'cafe', kind: 'auto' });
  });

  it('lays the hard sheet as three more rows after the other pictures', () => {
    expect(canvasPlan({ side: 3, front: 0 }, {}, true)).toEqual({ rows: 6, files: [{ outfit: null, front: false, row0: 0, rows: 3 }, { outfit: null, front: false, hard: true, row0: 3, rows: 3 }] });
    expect(canvasPlan({ side: 9, front: 0 }, { work: { front: true } }, true).files.map((f) => [f.row0, !!f.hard])).toEqual([[0, false], [9, false], [12, true]]);
  });

  it('the list names only hard pictures that are there, with the nine moods and their colours', () => {
    for (const [id, s] of Object.entries(PORTRAIT_SHEETS)) {
      if (!s.hard) continue;
      expect(PICTURES.has(`${id}-hard.webp`)).toBe(true);
      expect(s.hard.rows ?? 3).toBe(3);
      for (const m of s.hard.has) {
        expect(HARD_LAYOUT as readonly string[]).toContain(m);
        expect(s.hard.bg?.[HARD_LAYOUT.indexOf(m as (typeof HARD_LAYOUT)[number])]).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });
});
